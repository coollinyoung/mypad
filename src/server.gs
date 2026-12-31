/**
 * 【繁體中文註解版】Apps Script 網路入口與應用服務
 * 瀏覽器透過 google.script.run 呼叫公開函式；結尾為底線的函式是伺服器內部輔助程式。MyPadCore 由 build.mjs 打包而來。
 * 本檔處理登入、session、Script Lock、JSON 保存與快取；權限及內容規則交給 core.js 等純資料模組。請沿「session_ → locked_ → readBoard_ → 規則函式 → writeBoard_」閱讀寫入流程。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；文字雲批次保存另見 WORD-CLOUD-RELIABILITY.md。
 */
/* MyPad first milestone. Functions ending in _ are not RPC entry points. */
const MP = { VERSION: '0.2.144', SESSION_SECONDS: 7200, AUTH_SECONDS: 600, MAX_JSON: 4000000 };

/**
 * rpc_ — 公開 RPC 的統一回傳包裝：成功是 {ok:true,value}，失敗是 {ok:false,error}。非預期例外不把 Google 內部細節直接暴露給學生。
 */
function rpc_(work) {
  try {
    return { ok: true, value: work() };
  } catch (e) {
    return {
      ok: false,
      error: {
        code: e.code || 'SERVICE_ERROR',
        message: e.code
          ? e.message
          : 'Google 服務暫時無法完成操作。請稍後重試；未成功的草稿會保留。',
      },
    };
  }
}
/**
 * props_：取得目前看板使用的 Script Properties 設定介面。
 */
function props_() {
  return scopedProps_();
}
/**
 * cache_：取得短期快取服務；快取可被移除，不能取代 Drive 保存。
 */
function cache_() {
  return CacheService.getScriptCache();
}
/**
 * now_：取得伺服器目前時間。
 */
function now_() {
  return Math.floor(Date.now() / 1000);
}
/**
 * random_：產生登入及操作所需的隨機識別資料。
 */
function random_() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
}
/**
 * newJoinCode_ — 產生六位數字字串；保留前導零並避免直接取餘數造成不均勻抽樣。唯一性由看板管理層再核對。
 */
function newJoinCode_() {
  let n;
  do {
    n = parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16);
  } while (n >= 4294000000);
  return String(n % 1000000).padStart(6, '0');
}
/**
 * joinCodeState_：讀取目前班級碼與其版本。
 */
function joinCodeState_() {
  const raw = props_().getProperty('MYPAD_JOIN_CODE_STATE');
  if (!raw) return { code: props_().getProperty('MYPAD_JOIN_CODE'), revision: 1, operations: [] };
  let state;
  try {
    state = JSON.parse(raw);
  } catch (_) {}
  if (
    !state ||
    !/^\d{6}$/.test(state.code || '') ||
    !Number.isSafeInteger(state.revision) ||
    state.revision < 1 ||
    !Array.isArray(state.operations) ||
    state.operations.length > 50
  )
    MyPadCore.fail('JOIN_CODE_STATE', '班級代碼設定無法讀取，請老師檢查設定。');
  return state;
}
/**
 * numericJoinCode_：沿用現有六位數字班級碼；只有舊格式才在鎖定後轉換並保存新碼。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 */
function numericJoinCode_() {
  const current = joinCodeState_();
  if (/^\d{6}$/.test(current.code || ''))
    return { code: current.code, revision: current.revision, changed: false };
  return locked_(() => {
    const p = props_(),
      state = joinCodeState_();
    const changed = !/^\d{6}$/.test(state.code || '');
    if (changed) {
      state.code = newJoinCode_();
      p.setProperty('MYPAD_JOIN_CODE', state.code);
    }
    return { code: state.code, revision: state.revision, changed };
  });
}
/**
 * regenerateJoinCode — 教師更換班級碼，將新碼與操作憑據一起保存。相同請求重送不能產生第二個新碼，使先前看到的碼立即失效。
 */
function regenerateJoinCode(token, input) {
  // 確認視窗開啟後可能已有其他教師換碼。鎖內要核對當時看到的版號，並辨認前次成功但回覆遺失的操作。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      MyPadCore.requireTeacher(readBoard_(), identity);
      if (
        !input ||
        typeof input.operationId !== 'string' ||
        !/^[A-Za-z0-9_-]{16,100}$/.test(input.operationId) ||
        !Number.isSafeInteger(input.baseRevision) ||
        input.baseRevision < 1
      )
        MyPadCore.fail('INVALID_INPUT', '更換班級代碼的操作資料不正確。');
      const state = joinCodeState_(),
        receipt = state.operations.find((r) => r.id === input.operationId),
        p = props_();
      if (receipt) {
        if (receipt.baseRevision !== input.baseRevision)
          MyPadCore.fail('OPERATION_CONFLICT', '重試的更換操作不一致。');
        p.setProperty('MYPAD_JOIN_CODE', state.code);
        return {
          saved: true,
          joinCode: state.code,
          joinCodeRevision: state.revision,
          replayed: true,
        };
      }
      if (state.revision !== input.baseRevision)
        MyPadCore.fail('JOIN_CODE_CONFLICT', '其他視窗已更換班級代碼，請查看最新代碼後再操作。');
      let code;
      do {
        code = uniqueBoardJoinCode_();
      } while (code === state.code);
      const next = {
        code,
        revision: state.revision + 1,
        operations: [
          ...state.operations,
          { id: input.operationId, baseRevision: input.baseRevision },
        ].slice(-50),
      };
      // Code and retry receipt are one durable property, so a lost response cannot rotate twice.
      p.setProperty('MYPAD_JOIN_CODE_STATE', JSON.stringify(next));
      p.setProperty('MYPAD_JOIN_CODE', code);
      return { saved: true, joinCode: code, joinCodeRevision: next.revision };
    });
  });
}
/**
 * checkJoinCode_ — 檢查班級代碼並限制同一身分短時間內的錯誤嘗試。代碼是加入資格，不是可用來取代 Google 登入的密碼。
 */
function checkJoinCode_(identity, expected, input) {
  // 錯誤計數依登入者區分。同一間教室共用網路出口，若以 IP 累計，一人輸錯就可能使全班暫時無法加入。
  const key = 'join-attempts:' + hash_(identity.sub),
    now = now_(),
    previous = jsonCache_(key),
    attempts = previous && previous.until > now ? previous : { count: 0, until: now + 60 };
  if (attempts.count >= 5)
    MyPadCore.fail('JOIN_RATE_LIMIT', '班級代碼已連續輸入錯誤，請稍候一分鐘再試。');
  const code = typeof input === 'string' ? input.trim() : '';
  if (!/^\d{6}$/.test(code) || !equal_(code, expected)) {
    attempts.count++;
    cache_().put(key, JSON.stringify(attempts), 60);
    MyPadCore.fail('JOIN_CODE', '請輸入老師提供的 6 位數字班級代碼。');
  }
  cache_().remove(key);
}
/**
 * hash_：產生 SHA-256 摘要，用於索引、內容比對或隨機識別處理。
 */
function hash_(value) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8),
  ).replace(/=+$/, '');
}
/**
 * equal_：比較敏感字串，避免直接依第一個不相同字元提前返回。
 */
function equal_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let n = 0;
  for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return n === 0;
}
/**
 * jsonCache_：讀取 JSON 快取，無效或已失效時交由來源重建。
 */
function jsonCache_(key) {
  const v = cache_().get(key);
  if (!v) return null;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
}
/**
 * requireConfig_：核對必要部署設定，缺少時回傳可理解的安裝錯誤。
 */
function requireConfig_() {
  const p = props_().getProperties();
  if (!p.MYPAD_DATA_ID || !p.MYPAD_OWNER_SUB)
    MyPadCore.fail('SETUP_REQUIRED', '老師尚未完成 MyPad 初始化。');
  return p;
}
/**
 * validWebUrl_：驗證 Apps Script 網頁部署網址格式。
 */
function validWebUrl_(url) {
  return (
    typeof url === 'string' &&
    /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)
  );
}
/**
 * authConfig_ — 從 Script Properties 取登入設定並驗證格式。這裡讀到的 client secret 僅限伺服器使用，不可加入 getPublicInfo 或前端 HTML。
 */
function authConfig_() {
  const p = requireConfig_();
  if (
    !/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(p.GOOGLE_CLIENT_ID || '') ||
    !p.GOOGLE_CLIENT_SECRET ||
    !validWebUrl_(p.MYPAD_WEB_APP_URL)
  )
    MyPadCore.fail('LOGIN_SETUP', '老師尚未完成 Google 登入設定。');
  return p;
}
/**
 * locked_ — 對修改流程取得 Script Lock，將「讀取 → 驗證 → 修改 → 保存」放在同一個臨界區。無論成功或失敗都在 finally 釋放，避免後續課堂操作卡住。
 */
function locked_(fn) {
  // 鎖的範圍必須包含讀取、權限檢查與回寫。若把讀取移到鎖外，兩位同學會各自從過期副本寫回。
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1500)) MyPadCore.fail('BUSY', '目前有人正在保存，請稍後重試。');
  try {
    storageAssertWritable_();
    return fn();
  } finally {
    lock.releaseLock();
  }
}
/**
 * drive_ — 以部署教師的服務端 OAuth token 呼叫 Drive API；統一處理權限、配額及網路錯誤。學生瀏覽器不會收到這個 token。
 */
function drive_(path, options) {
  const o = Object.assign({ muteHttpExceptions: true }, options || {});
  o.headers = Object.assign({}, o.headers || {}, {
    Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
  });
  const r = UrlFetchApp.fetch('https://www.googleapis.com/' + path, o),
    status = r.getResponseCode();
  if (status < 200 || status >= 300) {
    if (status === 401) MyPadCore.fail('DRIVE_AUTH', '老師需要重新授權 Drive。');
    if (status === 403 || status === 429)
      MyPadCore.fail('DRIVE_LIMIT', 'Drive 權限、容量或配額暫時無法完成操作。請老師檢查後重試。');
    MyPadCore.fail('DRIVE_ERROR', 'Drive 尚未確認保存，請保留草稿並重試。');
  }
  return r;
}
/**
 * readBoard_ — 先檢查目標看板狀態，再讀取私人 board.json 並驗證結構與容量。這份資料才是保存依據，快取只用於減少讀取延遲。
 */
function readBoard_(config) {
  assertBoardActive_();
  const id = (config || requireConfig_()).MYPAD_DATA_ID;
  const text = drive_('drive/v3/files/' + encodeURIComponent(id) + '?alt=media').getContentText();
  if (text.length > MP.MAX_JSON)
    MyPadCore.fail('PROTOTYPE_LIMIT', '資料超過原型可處理範圍，請老師備份。');
  return MyPadCore.checkBoard(JSON.parse(text));
}
/**
 * syncCachePrefix_：為同步快取建立包含看板身分的鍵前綴。
 */
function syncCachePrefix_(config) {
  return 'sync:' + MP.VERSION + ':' + (config || requireConfig_()).MYPAD_DATA_ID + ':';
}
// Count UTF-8 locally; Utilities.newBlob().getBytes() adds a service round trip.
/**
 * cacheFits_：確認序列化資料未超過快取大小限制。
 */
function cacheFits_(text) {
  let n = 0;
  for (let i = 0; i < text.length && n <= 90000; i++) {
    const c = text.charCodeAt(i);
    n += c < 128 ? 1 : c < 2048 ? 2 : 3;
    if (
      c >= 0xd800 &&
      c <= 0xdbff &&
      text.charCodeAt(i + 1) >= 0xdc00 &&
      text.charCodeAt(i + 1) <= 0xdfff
    ) {
      n++;
      i++;
    }
  }
  return n <= 90000;
}
/**
 * cacheBoardSnapshot_ — 把可用大小內的快照放入短期快取，配合版本／失效標記避免讀到寫入前的資料。快取放不下時必須允許回到 Drive 讀取。
 */
function cacheBoardSnapshot_(key, board) {
  const snapshot = JSON.stringify({ expiresAt: Date.now() + 4000, board });
  // CacheService limits each value to 100 KB. Large boards fall back to Drive.
  if (cacheFits_(snapshot)) cache_().put(key, snapshot, 4);
}
/**
 * invalidateSyncCache_ — 保存或管理狀態改變時使舊的輪詢快照失效，避免學生短時間內看見已被刪除或撤權的資料。
 */
function invalidateSyncCache_(board, config, activityId) {
  try {
    const prefix = syncCachePrefix_(config),
      epoch = random_(),
      values = { [prefix + 'epoch']: epoch };
    if (board) {
      const snapshot = JSON.stringify({ expiresAt: Date.now() + 4000, board });
      if (cacheFits_(snapshot)) values[prefix + epoch] = snapshot;
      if (activityId) {
        const cloud = wordCloudSnapshot_(epoch, board, activityId);
        if (cloud) values[prefix + 'cloud:' + activityId] = cloud;
      }
    }
    // A snapshot carries its epoch, so partial eviction/publication is always a cache miss.
    cache_().putAll(values, 30);
  } catch (_) {
    /* Cache is optional; Drive remains authoritative. */
  }
}
/**
 * readBoardForSync_ — 輪詢讀取優先使用短期快取，缺失或失效時讀 Drive。快取不是永久資料庫，也不能當作學生取得權限的依據。
 */
function readBoardForSync_(config) {
  // epoch 代表這一輪快取。從 Drive 讀取期間若有人寫入，舊讀取結果不能再放進新一輪快取。
  assertBoardActive_();
  const prefix = syncCachePrefix_(config);
  let epoch = null;
  try {
    epoch = cache_().get(prefix + 'epoch');
    if (!epoch) {
      epoch = random_();
      cache_().put(prefix + 'epoch', epoch, 600);
    }
    const cached = jsonCache_(prefix + epoch);
    if (cached && cached.expiresAt > Date.now() && cache_().get(prefix + 'epoch') === epoch)
      return MyPadCore.checkBoard(cached.board);
  } catch (_) {
    /* Evicted, unavailable or malformed cache: read the private Drive file. */
  }
  const board = readBoard_(config);
  try {
    if (epoch && cache_().get(prefix + 'epoch') === epoch)
      cacheBoardSnapshot_(prefix + epoch, board);
  } catch (_) {}
  return board;
}
/**
 * writeBoard_ — 將修改後的完整看板寫回 Drive，依呼叫選項處理驗證及快取更新。只有寫入確認後才可向使用者回報 saved。
 */
function writeBoard_(board, config, activityId, timing) {
  // 這是整份看板的保存點。增加新型態的寫入時，需連同同步快照及相關活動快取一起處理。
  assertBoardActive_();
  const body = JSON.stringify(board);
  if (body.length > MP.MAX_JSON) MyPadCore.fail('PROTOTYPE_LIMIT', '資料超過原型限制，請先匯出。');
  let confirmed = false;
  const started = Date.now();
  try {
    const fileId = (config || requireConfig_()).MYPAD_DATA_ID;
    if (activityId) {
      // The enabled Advanced Drive service avoids the external UrlFetch upload hop.
      try {
        const saved = Drive.Files.update(
          {},
          fileId,
          Utilities.newBlob(body, 'application/json; charset=UTF-8'),
          { fields: 'id' },
        );
        if (saved.id !== fileId) throw Error('Unconfirmed Drive file');
      } catch (error) {
        MyPadCore.fail('DRIVE_ERROR', 'Drive 尚未確認保存，請保留草稿並重試。');
      }
    } else
      drive_('upload/drive/v3/files/' + encodeURIComponent(fileId) + '?uploadType=media', {
        method: 'patch',
        contentType: 'application/json; charset=UTF-8',
        payload: body,
      });
    confirmed = true;
  } finally {
    if (timing) timing.driveWriteMs = Date.now() - started;
    const publish = Date.now();
    invalidateSyncCache_(confirmed ? board : null, config, activityId);
    if (timing) timing.publishMs = Date.now() - publish;
    if (confirmed) {
      try {
        syncBoardMetadata_(board);
      } catch (_) {
        /* Content remains saved; retry sync on the next write. */
      }
    }
  }
}
/**
 * makeDriveFile_：建立新的 Drive 檔案並套用私人儲存處理。
 */
function makeDriveFile_(metadata) {
  return JSON.parse(
    drive_('drive/v3/files?fields=id,webViewLink&ignoreDefaultVisibility=true', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(metadata),
    }).getContentText(),
  );
}

// Run from the Apps Script editor as the owner. Never authorized by effective-user alone.
/**
 * initializeMyPad — 教師初次在編輯器執行的初始化入口。建立自己的根資料夾、看板資料與必要設定；已存在的安裝不能被當成空資料覆寫。
 */
function initializeMyPad() {
  const active = Session.getActiveUser().getEmail(),
    effective = Session.getEffectiveUser().getEmail();
  if (!active || active !== effective)
    throw new Error('請由程式擁有者在 Apps Script 編輯器執行初始化。');
  return locked_(() => {
    const p = props_();
    ensureWordCloudWorker_();
    if (p.getProperty('MYPAD_DATA_ID')) {
      console.log('MyPad 已初始化；既有資料保持不變。');
      return { initialized: true };
    }
    const token = ScriptApp.getIdentityToken();
    if (!token) throw new Error('請確認 manifest 含 openid 與 userinfo.email，並完成授權。');
    // This token comes directly from the trusted Apps Script runtime, not a caller.
    const identity = JSON.parse(
      Utilities.newBlob(Utilities.base64DecodeWebSafe(token.split('.')[1])).getDataAsString(),
    );
    if (!identity.sub) throw new Error('無法取得程式擁有者身分。');
    const install = p.getProperty('MYPAD_INSTALLATION_ID') || Utilities.getUuid();
    p.setProperty('MYPAD_INSTALLATION_ID', install);
    let folder = p.getProperty('MYPAD_ROOT_ID');
    if (!folder) {
      folder = makeDriveFile_({
        name: 'MyPad 教學作品 ' + install.slice(0, 8),
        mimeType: 'application/vnd.google-apps.folder',
      }).id;
      p.setProperty('MYPAD_ROOT_ID', folder);
    }
    let file = p.getProperty('MYPAD_PENDING_DATA_ID');
    if (!file) {
      file = makeDriveFile_({
        name: 'board.json',
        mimeType: 'application/json',
        parents: [boardFolder_()],
      }).id;
      p.setProperty('MYPAD_PENDING_DATA_ID', file);
    }
    const board = MyPadCore.createBoard(identity, new Date().toISOString());
    board.storage = { schema: 2, folderId: boardFolder_() };
    drive_('upload/drive/v3/files/' + encodeURIComponent(file) + '?uploadType=media', {
      method: 'patch',
      contentType: 'application/json',
      payload: JSON.stringify(board),
    });
    p.setProperties({
      MYPAD_OWNER_SUB: identity.sub,
      MYPAD_DATA_ID: file,
      MYPAD_JOIN_CODE: newJoinCode_(),
    });
    saveStorageState_('', { ...storageState_(''), phase: 'ready', dataId: file });
    p.deleteProperty('MYPAD_PENDING_DATA_ID');
    console.log('MyPad 初始化完成。資料夾：https://drive.google.com/drive/folders/' + folder);
    console.log(
      '下一步：發布網頁應用，設定 MYPAD_WEB_APP_URL、GOOGLE_CLIENT_ID、GOOGLE_CLIENT_SECRET。',
    );
    return { initialized: true };
  });
}

/**
 * doGet — 依請求種類回傳看板 HTML、OAuth callback 或新入口內容；不是每一次 GET 都是看板資料讀取。所有敏感資料仍由登入後 RPC 取得。
 */
function doGet(e) {
  const q = (e && e.parameter) || {};
  if (Object.prototype.hasOwnProperty.call(q, 'mypadInstallCheck'))
    return installerDeploymentProof_(q.mypadInstallCheck);
  if (q.state && (q.code || q.error)) {
    const output = loginCallback_(q);
    if (q.entryCallback === '1' && hostedEntry_())
      output.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    return output;
  }
  const boardId = q.board || '';
  if (boardId) {
    try {
      registeredBoard_(boardId, true);
    } catch (error) {
      return callbackPage_('看板尚未開啟', '<p>' + escape_(error.message) + '</p>');
    }
  }
  const hosted = hostedEntry_(),
    attrs = [];
  // 已設定的直接入口也傳入教師首頁網址；尚未安裝時保留原來的設定提示。
  // 外部入口可能改寫首頁網址。傳遞原 /exec 的公開部署代號，工具只用它比對目前目標。
  const updateTarget = String(props_().getProperty('MYPAD_WEB_APP_URL') || '').match(/\/s\/([A-Za-z0-9_-]{8,256})\/exec\/?$/);
  if (updateTarget) attrs.push('data-update-deployment="' + updateTarget[1] + '"');
  if (props_().getProperty('MYPAD_WEB_APP_URL')) attrs.push('data-home-url="' + escape_(boardURL_('', 'home')) + '"');
  if (q.view === 'home' && ['save','load','hostsave','hostload'].includes(q.vault))
    attrs.push('data-vault="' + q.vault + '"');
  if (['home', 'board'].includes(q.view)) attrs.push('data-view="' + q.view + '"');
  if (q.tools === '1') attrs.push('data-tools="1"');
  if (boardId) attrs.push('data-board="' + boardId + '"');
  if (q.syncDebug === '1') attrs.push('data-sync-debug="1"');
  if (hosted && q.entry !== '1') {
    const url = boardURL_(
      boardId,
      q.view === 'home' || (!boardId && !q.wordcloud && !q.embed && q.view !== 'board')
        ? 'home'
        : 'board',
    );
    return callbackPage_(
      '開啟 MyPad',
      '<p>請使用新的看板入口，以 Gmail 或學校帳號登入。</p><a href="' +
        escape_(
          url +
            (q.view === 'home' && ['save','load','hostsave','hostload'].includes(q.vault)
              ? (url.includes('?') ? '&' : '?') + 'vault=' + q.vault : '') +
            (q.wordcloud && /^[a-f0-9]{64}$/.test(q.wordcloud)
              ? (url.includes('?') ? '&' : '?') + 'wordcloud=' + q.wordcloud
              : ''),
        ) +
        '">開啟看板</a>',
    );
  }
  if (q.entry === '1') {
    if (!hosted || !/^[a-f0-9]{64}$/.test(q.entryNonce || ''))
      return callbackPage_('入口尚未就緒', '<p>請從老師提供的看板連結重新開啟。</p>');
    attrs.push(
      'data-entry-origin="' + hosted.origin + '"',
      'data-entry-nonce="' + q.entryNonce + '"',
    );
  }
  if (['board', 'preview', 'slides'].includes(q.embed))
    attrs.push(
      'data-embed="' + q.embed + '"',
      'data-autoplay="' + (q.autoplay === '1' ? '1' : '0') + '"',
    );
  if (typeof q.wordcloud === 'string' && /^[a-f0-9]{64}$/.test(q.wordcloud))
    attrs.push('data-wordcloud="' + q.wordcloud + '"');
  const html = HtmlService.createTemplateFromFile('Index')
    .getRawContent()
    .replace('<body>', '<body' + (attrs.length ? ' ' + attrs.join(' ') : '') + '>');
  const output = HtmlService.createHtmlOutput(html)
    .setTitle('MyPad 共學牆')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  if (q.entry === '1' || ['board', 'preview', 'slides'].includes(q.embed))
    output.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  return output;
}
/**
 * getPublicInfo — 提供尚未登入也需要的最小公開資訊。不要為了方便前端把 owner token、Drive ID 或 OAuth secret 加進這個回應。
 */
function getPublicInfo() {
  return rpc_(() => {
    let ready = true;
    try {
      authConfig_();
    } catch {
      ready = false;
    }
    return { version: MP.VERSION, ready, pollSeconds: 3 };
  });
}
/**
 * getShareInfo — 取得目前看板的正式公開入口及班級分享資訊；新外殼入口設定後，分享與 QR 應使用同一來源。
 */
function getShareInfo(token) {
  return rpc_(() => {
    const identity = session_(token);
    MyPadCore.requireMember(readBoardForSync_(), identity);
    return { url: currentBoardURL_() };
  });
}
// Cache only one activity and its access list, not posts, attachments or answer retry receipts.
// The board epoch changes after every durable write; deleted boards and sessions are checked on every read.
/**
 * wordCloudSnapshot_：建立文字雲同步需要的快照。
 */
function wordCloudSnapshot_(epoch, board, id) {
  const a = (board.wordClouds || []).find((a) => a.id === id);
  if (!a || !epoch) return;
  const light = {
    schemaVersion: 1,
    version: board.version,
    activitySchedules: {
      wordCloud: board.activitySchedules?.wordCloud,
      ['wordCloud:' + id]: board.activitySchedules?.['wordCloud:' + id],
    },
    interactions: board.interactions,
    ownerSub: board.ownerSub,
    coTeachers: board.coTeachers,
    members: board.members.map((m) => ({ sub: m.sub, email: m.email, status: m.status })),
    posts: [],
    sections: [],
    wordClouds: [
      {
        id: a.id,
        title: a.title,
        open: a.open,
        revision: a.revision,
        settingsRevision: a.settingsRevision,
        answerEpoch: a.answerEpoch || 1,
        answers: a.answers.map((r) => ({ sub: r.sub, words: r.words, revision: r.revision })),
      },
    ],
  };
  const snapshot = JSON.stringify({ epoch, expiresAt: Date.now() + 30000, board: light });
  return cacheFits_(snapshot) ? snapshot : null;
}
/**
 * cacheWordCloudSnapshot_：保存文字雲短期快照，降低每次輪詢讀取 Drive 的成本。
 */
function cacheWordCloudSnapshot_(prefix, epoch, board, id) {
  const snapshot = wordCloudSnapshot_(epoch, board, id);
  if (snapshot && cache_().get(prefix + 'epoch') === epoch)
    cache_().put(prefix + 'cloud:' + id, snapshot, 30);
}
/**
 * readWordCloudForSync_：先核對身分，再從有效快照或 Drive 取得文字雲同步資料。
 */
function readWordCloudForSync_(id) {
  assertBoardActive_();
  if (typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id))
    MyPadCore.fail('INVALID_INPUT', '活動代碼不正確。');
  const config = requireConfig_(),
    prefix = syncCachePrefix_(config);
  let epoch = null;
  try {
    const values = cache_().getAll([prefix + 'epoch', prefix + 'cloud:' + id]);
    epoch = values[prefix + 'epoch'];
    const raw = values[prefix + 'cloud:' + id],
      cached = raw && JSON.parse(raw);
    if (epoch && cached?.epoch === epoch && cached.expiresAt > Date.now())
      return MyPadCore.checkBoard(cached.board);
  } catch (_) {}
  const board = readBoardForSync_(config);
  // A concurrent writer may have changed the epoch while Drive was being read. Never republish that older snapshot.
  try {
    if (epoch) cacheWordCloudSnapshot_(prefix, epoch, board, id);
  } catch (_) {}
  return board;
}
/**
 * getWordCloud：取得目前身分可見的文字雲結果與本人答案。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getWordCloud(token, activityId, knownRevision) {
  return rpc_(() => {
    const identity = session_(token);
    // 先核對閱讀權限，再嘗試批次保存。讀取失敗不刪除待辦，也不阻止查看既有結果。
    let source = readWordCloudForSync_(activityId);
    let a = MyPadCore.publicWordCloud(source, identity, activityId);
    let written = 0;
    try { written = drainCloudBoard_(false,cloudBatchDelay_(source.members?.length??250)); } catch (_) {}
    if (written) {
      source = readWordCloudForSync_(activityId);
      a = MyPadCore.publicWordCloud(source, identity, activityId);
    }
    if (MyPadCore.isTeacher(source, identity)) {
      try { a.waitingCount = cloudWaiting_(requireConfig_().MYPAD_DATA_ID,activityId,a.answerEpoch); }
      catch (_) { a.waitingCount = null; }
    }
    return knownRevision === a.revision
      ? {
          notModified: true,
          revision: a.revision,
          ...(a.waitingCount !== undefined ? {waitingCount:a.waitingCount} : {}),
          serverNow: a.serverNow,
          timeWindow: a.timeWindow,
          open: a.open,
          activityOpen: a.activityOpen,
          enabled: a.enabled,
        }
      : a;
  });
}
/**
 * wordCloudMutation_ — 文字雲寫入共用管線：驗證 session、鎖定、載入活動、套用純資料規則、保存並回傳更新結果。
 */
function wordCloudMutation_(kind, token, input) {
  return rpc_(() => {
    const started = Date.now(),
      identity = session_(token),
      timing = { authMs: Date.now() - started },
      waiting = Date.now();
    return locked_(() => {
      timing.lockMs = Date.now() - waiting;
      let t = Date.now();
      const config = requireConfig_();
      timing.configMs = Date.now() - t;
      t = Date.now();
      const b = readBoard_(config);
      timing.driveReadMs = Date.now() - t;
      const r = MyPadCore[kind](b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b, config, r.activity.id, timing);
      else
        try {
          const prefix = syncCachePrefix_(config);
          cacheWordCloudSnapshot_(prefix, cache_().get(prefix + 'epoch'), b, r.activity.id);
        } catch (_) {}
      timing.totalMs = Date.now() - started;
      timing.appVersion = MP.VERSION;
      const result = {
        saved: true,
        activity: MyPadCore.publicWordCloud(b, identity, r.activity.id),
        version: b.version,
      };
      if (identity.sub === b.ownerSub) result.timing = timing;
      return result;
    });
  });
}
/**
 * createWordCloud：教師建立新的文字雲題目與活動。
 */
function createWordCloud(token, input) {
  return wordCloudMutation_('createWordCloud', token, input);
}
/**
 * submitWordCloud：保存學生自己的答案，核對活動時間與清空世代以拒絕過期重送。
 */
function submitWordCloud(token, input) {
  return wordCloudMutation_('submitWordCloud', token, input);
}
/**
 * setWordCloudOpen：教師切換文字雲是否接受填答，保留既有答案。
 */
function setWordCloudOpen(token, input) {
  return wordCloudMutation_('setWordCloudOpen', token, input);
}
/**
 * updateWordCloudTitle：教師修改題目文字，既有答案保持不變。
 */
function updateWordCloudTitle(token, input) {
  return wordCloudMutation_('updateWordCloudTitle', token, input);
}
/**
 * clearWordCloudResults：教師確認後清空全班答案並更新世代，阻止舊視窗把舊答案補回。
 */
function clearWordCloudResults(token, input) {
  return wordCloudMutation_('clearWordCloudResults', token, input);
}
/**
 * getEmbedBoard：回傳嵌入模式可見的看板資料，不授予寫入或教師權限。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getEmbedBoard(token, knownVersion) {
  return rpc_(() => {
    const identity = session_(token),
      b = readBoardForSync_();
    MyPadCore.requireMember(b, identity);
    if (MyPadCore.boardUnchanged(b, knownVersion, identity.displayNames?.revision))
      return { notModified: true, version: b.version, serverNow: new Date().toISOString() };
    return MyPadCore.shareSnapshot(MyPadCore.publicBoard(b, identity));
  });
}
/**
 * beginLogin：建立包含 state、nonce 與 PKCE 的 Google 登入流程。
 */
function beginLogin(verifierHash, landing) {
  // 只記錄兩種目的地，回跳的主機與課程仍由部署設定和原看板決定。
  return beginOAuth_(verifierHash, null, null, landing === 'board' ? 'board' : 'home');
}
/**
 * beginDriveConnect：建立額外 Drive 授權流程，讓使用者選取自己的檔案。
 */
function beginDriveConnect(token, verifierHash, sourceId) {
  return beginOAuth_(verifierHash, token, null, null, sourceId);
}
/**
 * beginOAuth_ — 為一次登入／Drive 額外授權建立短期 state、nonce 與挑戰資料，組合 Google 授權網址。完成時必須回到相同請求。
 */
function beginOAuth_(verifierHash, driveSession, grantKind, landing, sourceId) {
  // 一般登入、Drive 選檔及 Classroom 授權共用入口。追加授權要先確認現有身分，再依用途檢查教師或成員資格。
  return rpc_(() => {
    const p = authConfig_();
    let driveIdentity = null;
    grantKind = grantKind === 'classroom' ? 'classroom' : 'drive';
    if (driveSession) {
      driveIdentity = session_(driveSession);
      if (grantKind === 'classroom') MyPadCore.requireTeacher(readBoard_(), driveIdentity);
      else {
        if (sourceId !== undefined) teacherImportSource_(sourceId,driveIdentity);
        else MyPadCore.requireMember(readBoard_(), driveIdentity);
        pickerSettings_();
      }
    }
    if (typeof verifierHash !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(verifierHash))
      MyPadCore.fail('LOGIN_INVALID', '瀏覽器登入驗證碼不正確。');
    const state = random_(),
      nonce = random_(),
      pkce = random_(),
      redirectUri = hostedEntry_(p)?.callback || p.MYPAD_WEB_APP_URL;
    locked_(() => {
      const minute = Math.floor(now_() / 60),
        key = 'auth:rate:' + minute,
        count = Number(cache_().get(key) || 0);
      if (count >= 300) MyPadCore.fail('BUSY', '登入人數較多，請稍後重試。');
      cache_().put(key, String(count + 1), 120);
      cache_().put(
        'oauth:' + hash_(state),
        JSON.stringify({
          boardId: MP_BOARD_CONTEXT?.id || '',
          landing,
          redirectUri,
          nonce,
          pkce,
          verifierHash,
          expires: now_() + MP.AUTH_SECONDS,
          kind: driveIdentity ? grantKind : 'login',
          expectedSub: driveIdentity && driveIdentity.sub,
          sessionKey: driveIdentity && hash_(driveSession),
        }),
        MP.AUTH_SECONDS,
      );
    });
    const params = {
      client_id: p.GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope:
        'openid email profile' +
        (driveIdentity
          ? ' ' +
            (grantKind === 'classroom'
              ? MyPadCore.CLASSROOM_SCOPES.join(' ')
              : 'https://www.googleapis.com/auth/drive.file')
          : ''),
      state,
      nonce,
      code_challenge: hash_(pkce),
      code_challenge_method: 'S256',
      prompt: 'select_account',
      access_type: 'online',
    };
    return {
      url:
        'https://accounts.google.com/o/oauth2/v2/auth?' +
        Object.keys(params)
          .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
          .join('&'),
    };
  });
}
/**
 * googleKeys_：取得並快取 Google JWT 驗證所需的公開金鑰。
 */
function googleKeys_(force) {
  const cached = !force && jsonCache_('google:keys');
  if (cached) return cached;
  const r = UrlFetchApp.fetch('https://www.googleapis.com/oauth2/v3/certs', {
    muteHttpExceptions: true,
  });
  if (r.getResponseCode() !== 200)
    MyPadCore.fail('LOGIN_UNAVAILABLE', '暫時無法取得 Google 驗證金鑰。');
  const text = r.getContentText(),
    keys = JSON.parse(text);
  if (!Array.isArray(keys.keys) || !keys.keys.length)
    MyPadCore.fail('LOGIN_UNAVAILABLE', 'Google 驗證金鑰不完整。');
  cache_().put('google:keys', text, 3600);
  return keys;
}
/**
 * escape_：將文字轉義為安全 HTML，避免回跳頁插入未處理內容。
 */
function escape_(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
/**
 * callbackPage_：建立 Google 登入完成後的回跳頁，交接短期代碼並保留目標看板。
 */
function callbackPage_(title, body) {
  return HtmlService.createHtmlOutput(
    '<!doctype html><html lang="zh-Hant"><head><base target="_top"><meta name="referrer" content="no-referrer"><style>body{font:17px/1.8 system-ui;margin:0;background:#f1f5f9;color:#172b39}main{max-width:640px;margin:8vh auto;padding:32px;background:white;border-radius:18px}h1{font-size:26px}a{display:inline-block;padding:12px 24px;background:#176b70;color:white;border-radius:8px;text-decoration:none}input{width:95%;padding:12px;font-size:14px}</style></head><body><main><h1>' +
      escape_(title) +
      '</h1>' +
      body +
      '</main></body></html>',
  )
    .setTitle(title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
/**
 * loginCallback_ — 接收 Google 授權結果，核對短期 state、交換授權碼並驗證 Google JWT。成功後只產生短期交接碼，不能把教師服務端憑證送到網址列。
 */
function loginCallback_(q) {
  // 回呼負責認證，原看板分頁才負責兌換登入結果。重整回呼頁面時不能再次替其他分頁建立登入。
  try {
    const p = authConfig_();
    if (!/^[a-f0-9]{64}$/.test(q.state)) MyPadCore.fail('LOGIN_INVALID', '登入請求不正確。');
    const entry = locked_(() => {
      const key = 'oauth:' + hash_(q.state),
        v = jsonCache_(key);
      cache_().remove(key);
      return v;
    });
    if (!entry || entry.expires <= now_())
      MyPadCore.fail('LOGIN_EXPIRED', '登入已逾時或使用過，請回原看板重新登入。');
    if (q.error) MyPadCore.fail('LOGIN_CANCELLED', '您已取消 Google 登入。');
    if (typeof q.code !== 'string' || q.code.length > 4000)
      MyPadCore.fail('LOGIN_INVALID', '登入代碼不正確。');
    const response = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
      method: 'post',
      muteHttpExceptions: true,
      payload: {
        code: q.code,
        client_id: p.GOOGLE_CLIENT_ID,
        client_secret: p.GOOGLE_CLIENT_SECRET,
        redirect_uri: entry.redirectUri || p.MYPAD_WEB_APP_URL,
        grant_type: 'authorization_code',
        code_verifier: entry.pkce,
      },
    });
    if (response.getResponseCode() !== 200)
      MyPadCore.fail('LOGIN_FAILED', 'Google 尚未完成登入交換，請回原看板重新登入。');
    const tokens = JSON.parse(response.getContentText()),
      options = { audience: p.GOOGLE_CLIENT_ID, nonce: entry.nonce, now: now_() };
    let identity;
    try {
      identity = MyPadCore.verifyGoogleJwt(tokens.id_token, googleKeys_(false), options);
    } catch (error) {
      if (error.code !== 'KEY_UNKNOWN') throw error;
      identity = MyPadCore.verifyGoogleJwt(tokens.id_token, googleKeys_(true), options);
    }
    if (entry.kind === 'classroom') {
      const original = jsonCache_('session:' + entry.sessionKey);
      if (
        identity.sub !== entry.expectedSub ||
        !original ||
        original.expires <= now_() ||
        original.identity.sub !== identity.sub
      )
        MyPadCore.fail(
          'CLASSROOM_ACCOUNT',
          '請使用與目前 MyPad 相同的老師 Google 帳號連接 Classroom。',
        );
      const scopes = String(tokens.scope || '').split(' ');
      if (
        typeof tokens.access_token !== 'string' ||
        !MyPadCore.CLASSROOM_SCOPES.every((scope) => scopes.includes(scope))
      )
        MyPadCore.fail('CLASSROOM_CONSENT', '尚未允許讀取班級、名單與 Email，請回看板重新連接。');
      const seconds = Math.min(3500, Number(tokens.expires_in) || 0, original.expires - now_());
      if (seconds < 60)
        MyPadCore.fail('LOGIN_EXPIRED', '登入即將過期，請重新登入後連接 Classroom。');
      cache_().put(
        'classroom:' + entry.sessionKey,
        JSON.stringify({
          sub: identity.sub,
          accessToken: tokens.access_token,
          expires: now_() + seconds - 30,
        }),
        seconds,
      );
      return callbackPage_(
        'Google Classroom 已連接',
        '<p>已連接：' +
          escape_(identity.email) +
          '</p><p>請關閉此分頁，回到原本的 MyPad「Classroom 學生名單」，按「已完成授權，載入班級」。僅讀取您授課的班級、學生姓名與 Email，不修改 Classroom 資料。</p>',
      );
    }
    if (entry.kind === 'drive') {
      const original = jsonCache_('session:' + entry.sessionKey);
      if (
        identity.sub !== entry.expectedSub ||
        !original ||
        original.expires <= now_() ||
        original.identity.sub !== identity.sub
      )
        MyPadCore.fail('DRIVE_ACCOUNT', '請使用與目前 MyPad 相同的 Google 帳號連接 Drive。');
      if (
        typeof tokens.access_token !== 'string' ||
        !String(tokens.scope || '')
          .split(' ')
          .includes('https://www.googleapis.com/auth/drive.file')
      )
        MyPadCore.fail('DRIVE_CONSENT', '尚未允許選取 Drive 檔案，請回貼文框重新連接。');
      const seconds = Math.min(3500, Number(tokens.expires_in) || 0, original.expires - now_());
      if (seconds < 60) MyPadCore.fail('LOGIN_EXPIRED', '登入即將過期，請重新登入後連接 Drive。');
      cache_().put(
        'drive:' + entry.sessionKey,
        JSON.stringify({
          sub: identity.sub,
          accessToken: tokens.access_token,
          expires: now_() + seconds - 30,
        }),
        seconds,
      );
      return callbackPage_(
        'Google Drive 已連接',
        '<p>已連接目前投稿帳號的 Drive。只有您透過選檔視窗授權的檔案可供匯入。</p><p>請關閉此分頁，回到原本的貼文框，按「已完成授權，選取檔案」。</p>',
      );
    }
    // Discard Google's access/id tokens; only one-time handoff data remains, bound to the original browser verifier.
    const code = random_();
    cache_().put(
      'handoff:' + hash_(code),
      JSON.stringify({ identity, verifierHash: entry.verifierHash, expires: now_() + 120 }),
      120,
    );
    return callbackPage_(
      'Google 登入已完成',
      '<p>登入帳號：' +
        escape_(identity.email) +
        '</p><p>請回到剛才的看板完成登入。驗證碼僅能在開始登入的瀏覽器使用，請勿提供給其他人。</p><a rel="noreferrer" href="' +
        escape_(
          // 用原看板識別碼找回登入驗證資料。未指定課程的舊登入流程仍回首頁。
          boardURL_(entry.boardId || '', entry.landing === 'board' ? 'board' : 'home') + '#login=' + code,
        ) +
        '">回到 MyPad</a><p>若看板沒有自動接續，請複製下方驗證碼，貼回原看板：</p><input aria-label="一次性登入驗證碼" readonly value="' +
        escape_(code) +
        '"><p>驗證碼 2 分鐘後失效。</p>',
    );
  } catch (error) {
    return callbackPage_(
      '未完成登入',
      '<p>' +
        escape_(error.code ? error.message : 'Google 登入暫時無法完成，請回原看板重試。') +
        '</p>',
    );
  }
}
/**
 * finishLogin — 以交接碼與原瀏覽器保存的 verifier 完成登入。交接碼有期限且僅供本次流程使用，成功後發出 MyPad 自己的 session。
 */
function finishLogin(code, verifier) {
  // 回呼頁帶回交接碼，原分頁保留 verifier。驗證兩者後在鎖內取走一次性紀錄，避免多個分頁各自建立工作階段。
  return rpc_(() =>
    locked_(() => {
      if (!/^[a-f0-9]{64}$/.test(code || '') || !/^[a-f0-9]{64}$/.test(verifier || ''))
        MyPadCore.fail('LOGIN_INVALID', '登入驗證碼格式不正確。');
      const key = 'handoff:' + hash_(code),
        entry = jsonCache_(key);
      if (!entry || entry.expires <= now_() || !equal_(hash_(verifier), entry.verifierHash))
        MyPadCore.fail('LOGIN_EXPIRED', '請回到開始登入的看板完成登入，或重新登入。');
      cache_().remove(key);
      const token = random_(),
        expires = now_() + MP.SESSION_SECONDS;
      cache_().put(
        'session:' + hash_(token),
        JSON.stringify({ identity: entry.identity, expires }),
        MP.SESSION_SECONDS,
      );
      return { token, identity: MyPadCore.accountProfile(displayIdentity_(entry.identity)), expires };
    }),
  );
}
/**
 * session_ — 由伺服器 session 快取解析可信 identity；過期、缺失或格式錯誤一律要求重新登入，不接受請求自行宣稱的角色。
 */
function session_(token) {
  if (!/^[a-f0-9]{64}$/.test(token || ''))
    MyPadCore.fail('LOGIN_REQUIRED', '請先使用 Google 登入。');
  const session = jsonCache_('session:' + hash_(token));
  if (!session || session.expires <= now_())
    MyPadCore.fail('LOGIN_REQUIRED', '登入已過期，請重新登入；作品仍保存在老師 Drive。');
  return displayIdentity_(session.identity);
}

// 設定屬於此部署中的登入帳號，與所選課程無關。名稱只在需要投影片或看板資料時讀取。
function displayIdentity_(identity) {
  const props = PropertiesService.getScriptProperties();
  const revision = props.getProperty('MYPAD_DISPLAY_REVISION');
  let entries;
  return MyPadCore.withDisplayNames(identity, revision, (sub) => {
    if (!entries) entries = props.getProperties();
    return entries['MYPAD_DISPLAY_' + hash_(sub)];
  });
}

function setDisplayName(token, value) {
  // 只變更顯示層，不修改 Google 身分。更新後要讓不同看板的輪詢都能察覺名稱變動。
  return rpc_(() => locked_(() => {
    const identity = session_(token), name = MyPadCore.normalizeDisplayName(value);
    const props = PropertiesService.getScriptProperties();
    const key = 'MYPAD_DISPLAY_' + hash_(identity.sub);
    if ((props.getProperty(key) || '') !== name) {
      // 版號也供其他已開啟的看板輪詢，不必逐一改寫課程或貼文。
      props.setProperties({ [key]: name, MYPAD_DISPLAY_REVISION: random_() });
    }
    return { displayName: name };
  }));
}

/**
 * logout：使目前 MyPad session 失效，不登出整個瀏覽器的 Google 帳號。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function logout(token) {
  return rpc_(() => {
    session_(token);
    cache_().remove('session:' + hash_(token));
    cache_().remove('drive:' + hash_(token));
    cache_().remove('classroom:' + hash_(token));
    return true;
  });
}
/**
 * getBoard — 讀取此身分可見的看板。knownVersion 相同時可以回傳 notModified，省去重複傳輸與重畫，但仍須維持身分及班級碼狀態正確。
 */
function getBoard(token, knownVersion, deltaFrom) {
  // 可見內容也會受排程與改名影響。只比較資料檔內的 version 可能使已到期貼文留在學生畫面。
  return rpc_(() => {
    const identity = session_(token);
    if (currentBoardDeleted_()) return deletedBoardView_(identity);
    const board = readBoardForSync_();
    MyPadCore.requireMember(board, identity);
    const teacher = MyPadCore.isTeacher(board, identity),
      join = teacher ? numericJoinCode_() : null;
    // Keep display names separate from course files: reading a board must not
    // rewrite coursework, trigger a storage migration, or depend on Drive quota.
    if (teacher) rememberTeacherName_(identity);
    else {try {cache_().put('lesson:'+storageBoardId_()+':'+identity.sub,'1',120)}catch(_){} }
    if (MyPadCore.boardUnchanged(board, knownVersion, identity.displayNames?.revision) && !join?.changed)
      return Object.assign(
        { notModified: true, version: board.version, serverNow: new Date().toISOString() },
        teacher ? { joinCode: join.code, joinCodeRevision: join.revision } : {},
      );
    if (Number.isSafeInteger(deltaFrom) && deltaFrom >= board.answerBaseVersion &&
        deltaFrom < board.version && board.answerLastVersion === board.version &&
        MyPadCore.boardUnchanged({...board,version:deltaFrom},knownVersion,identity.displayNames?.revision)) {
      return { answerDelta:true, version:board.version, serverNow:new Date().toISOString(),
        wordClouds:(board.wordClouds || []).map(a=>({id:a.id,title:a.title,open:a.open,
          revision:a.revision,participants:a.answers.length})),
        ...(teacher?{joinCode:join.code,joinCodeRevision:join.revision}:{}) };
    }
    const view = MyPadCore.publicBoard(board, identity);
    if (teacher) {
      const p = requireConfig_();
      view.canBackupHost = identity.sub === p.MYPAD_OWNER_SUB;
      view.joinCode = join.code;
      view.joinCodeRevision = join.revision;
      if (identity.sub === p.MYPAD_OWNER_SUB)
        view.driveUrl =
          'https://drive.google.com/drive/folders/' +
          (storageState_(storageBoardId_())?.folderId || p.MYPAD_ROOT_ID);
    }
    return view;
  });
}
/**
 * getStudentBoard — 老師的學生檢視使用獨立讀取入口，服務端確認是老師後只輸出學生可見投影。
 */
function getStudentBoard(token, knownVersion) {
  return rpc_(() => {
    const identity = session_(token),
      board = readBoardForSync_();
    MyPadCore.requireStudentPreview(board, identity);
    return MyPadCore.boardUnchanged(board, knownVersion, identity.displayNames?.revision)
      ? { notModified: true, version: board.version, serverNow: new Date().toISOString() }
      : MyPadCore.publicStudentBoard(board, identity);
  });
}
/**
 * getStudentWordCloud：提供教師唯讀學生檢視用的文字雲資料。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getStudentWordCloud(token, activityId, knownRevision) {
  return rpc_(() => {
    const identity = session_(token),
      view = MyPadCore.publicStudentWordCloud(
        readWordCloudForSync_(activityId),
        identity,
        activityId,
      );
    return knownRevision === view.revision
      ? {
          notModified: true,
          revision: view.revision,
          serverNow: view.serverNow,
          timeWindow: view.timeWindow,
          open: view.open,
          activityOpen: view.activityOpen,
          enabled: view.enabled,
        }
      : view;
  });
}
/**
 * joinClass：使用正確班級碼將已驗證的帳號加入目前看板。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function joinClass(token, joinCode) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_();
      if (!MyPadCore.isTeacher(b, identity))
        checkJoinCode_(identity, joinCodeState_().code, joinCode);
      if (MyPadCore.joinBoard(b, identity, new Date().toISOString())) writeBoard_(b);
      return true;
    });
  });
}
/**
 * submitPost：驗證投稿內容、權限與活動時間後保存貼文。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function submitPost(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.submitPost(b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return { id: r.post.id, status: r.post.status, saved: true, version: b.version };
    });
  });
}
/**
 * mutatePost_：統一貼文及留言變更的 session、鎖定與持久化處理。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function mutatePost_(kind, token, input) {
  // 由共用規則檢查原作者、教師代刪與內容版號，再決定是否回寫。重送既有操作不應重做副作用。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore[kind](b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return {
        id: r.post.id,
        status: r.post.status,
        revision: MyPadCore.postRevision(r.post),
        deleted: !!r.post.deletedAt,
        saved: true,
      };
    });
  });
}
/**
 * updatePost：保存作者有權修改的貼文，檢查版本防止覆蓋他人更新。
 */
function updatePost(token, input) {
  return mutatePost_('updatePost', token, input);
}
/**
 * deletePost：依作者及教師權限軟刪除貼文，保留還原所需內容。
 */
function deletePost(token, input) {
  return mutatePost_('deletePost', token, input);
}
/**
 * restorePost：依目前權限還原已刪除貼文，重新核對欄位投稿與活動限制。
 */
function restorePost(token, input) {
  return mutatePost_('restorePost', token, input);
}
/**
 * castVote：保存目前使用者的選項，再次改票取代先前選擇。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function castVote(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.castVote(b, identity, input);
      if (r.changed) writeBoard_(b);
      return {
        saved: true,
        postId: r.post.id,
        poll: MyPadCore.publicPoll(r.post, identity),
        version: b.version,
      };
    });
  });
}
/**
 * moderatePost：教師核准或退回待審貼文。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function moderatePost(token, id, decision, revision) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_();
      if (MyPadCore.moderate(b, identity, id, decision, revision)) writeBoard_(b);
      return true;
    });
  });
}
/**
 * lockBoard：教師切換看板鎖定狀態。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function lockBoard(token, locked) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_();
      if (MyPadCore.setLocked(b, identity, locked)) writeBoard_(b);
      return true;
    });
  });
}
/**
 * setModeration：切換學生貼文審核模式並保留既有作品。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function setModeration(token, required, baseRevision) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_();
      if (MyPadCore.setModeration(b, identity, required, baseRevision)) writeBoard_(b);
      return {
        saved: true,
        moderationRequired: MyPadCore.requiresModeration(b),
        moderationRevision: MyPadCore.moderationRevision(b),
      };
    });
  });
}
/**
 * addSection：驗證教師權限後新增欄位並更新看板版本。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function addSection(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.addSection(b, identity, input);
      if (r.changed) writeBoard_(b);
        // 新欄位與欄位版號必須一起回傳，讓下一次更名／排序直接使用已保存的版本。
        return { saved: true, section: r.section, version: b.version, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * manageSection：教師修改、刪除或調整欄位順序，使用版本避免衝突。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function manageSection(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.manageSection(b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return { saved: true, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * setPostHighlight：教師設定置頂或推薦標記，使用專用版號避免衝突。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function setPostHighlight(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.setPostHighlight(b, identity, input);
      if (r.changed) writeBoard_(b);
      return { saved: true, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * movePost：核對來源與目的欄位資格後移動貼文，學生只可移動自己的作品。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function movePost(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.movePost(b, identity, input);
      if (r.changed) writeBoard_(b);
      return { saved: true, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * setBoardSetting：教師切換指定功能開關，既有紀錄不因此刪除。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function setBoardSetting(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.setBoardSetting(b, identity, input);
      if (r.changed) writeBoard_(b);
      return { saved: true, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * copyItem：驗證欄位或貼文複製的權限、版本與重送憑據後建立副本。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function copyItem(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.copyItem(b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return { saved: true, result: r, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * responseMutation_ — 留言與按讚共用的保存管線；具體作者、版號及回覆規則由 MyPadCore 決定。
 */
function responseMutation_(kind, token, input) {
  // 留言及回覆使用同一條寫入路徑。新增互動類型時，須在讀取最新貼文後重新確認可見性與操作權限。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore[kind](b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return { saved: true, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * setPostLike：切換貼文表情，支援再次點擊取消與改選。
 */
function setPostLike(token, input) {
  return responseMutation_('setPostLike', token, input);
}
/**
 * setCommentLike：切換留言表情，沿用留言可見性與全班互動限制。
 */
function setCommentLike(token, input) {
  return responseMutation_('setCommentLike', token, input);
}
/**
 * addComment：保存貼文留言或針對原留言的回覆。
 */
function addComment(token, input) {
  return responseMutation_('addComment', token, input);
}
/**
 * deleteComment：核對作者或教師管理權後軟刪除留言。
 */
function deleteComment(token, input) {
  return responseMutation_('deleteComment', token, input);
}
/**
 * restoreComment：依作者與教師權限還原留言，重新檢查互動限制。
 */
function restoreComment(token, input) {
  return responseMutation_('restoreComment', token, input);
}
/**
 * updateComment：只允許具資格的作者修改自己的留言內容。
 */
function updateComment(token, input) {
  return responseMutation_('updateComment', token, input);
}
/**
 * exportBoard：輸出教師可取得的完整資料索引，與跨教師課程分享包用途不同。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function exportBoard(token) {
  return rpc_(() => {
    const identity = session_(token),
      board = readBoard_();
    if (!MyPadCore.isTeacher(board, identity))
      MyPadCore.fail('FORBIDDEN', '只有老師可以完整匯出。');
    return JSON.stringify(board, null, 2);
  });
}
/**
 * getParticipation：驗證目前工作階段，再由核心核對本板教師權限。
 */
function learningAssessment(token,input) {
  return rpc_(()=>{
    const who=session_(token);
    if(input?.action==='model'){
      const job=MyPadCore.prepareLearning(readBoard_(),who,input);
      if(job.provider==='ollama') MyPadCore.fail('AI_DENIED','本機模型須在教師電腦使用。');
      const req=job.request;
      let response;
      try{
        response=UrlFetchApp.fetch(req.url,{method:'post',contentType:'application/json',headers:req.headers,
          payload:JSON.stringify(req.payload),followRedirects:false,muteHttpExceptions:true});
      }catch(_){MyPadCore.fail('AI_PROVIDER','模型未回應，請稍後重試。');}
      const checked=MyPadCore.prepareLearning(readBoard_(),session_(token),input);
      return MyPadCore.finishLearning(checked,response.getResponseCode(),response.getContentText());
    }
    return locked_(()=>{
      const board=readBoard_(), version=board.version, value=MyPadCore.learning(board,who,input);
      if(board.version!==version) writeBoard_(board);
      return value;
    });
  });
}
function lessonControl(token,input) {
  return rpc_(()=>{
    const execute=()=>{
      const who=session_(token), board=readBoard_(), version=board.version;
      const online=new Set();
      if(input?.action==='read' && MyPadCore.isTeacher(board,who)){
        try {
          const prefix='lesson:'+storageBoardId_()+':';
          const keys=board.members.map(m=>prefix+m.sub);
          const items=keys.length?cache_().getAll(keys):{};
          board.members.forEach(m=>{if(items[prefix+m.sub])online.add(m.sub)});
        } catch(_) { /* 快取不影響課程讀取 */ }
      }
      const result=MyPadCore.lessonControl(board,who,input,online);
      if(version!==board.version) writeBoard_(board);
      return result;
    };
    return ['read','history'].includes(input?.action)?execute():locked_(execute);
  });
}
function getParticipation(token) {
  return rpc_(() => {
    const identity = session_(token);
    return MyPadCore.getParticipation(readBoard_(), identity);
  });
}
/**
 * getLotteryState：回傳教師可見的抽籤名單、設定與歷史。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getLotteryState(token) {
  return rpc_(() => {
    const identity = session_(token);
    return MyPadCore.getLotteryState(readBoard_(), identity);
  });
}
/**
 * lotteryMutation_ — 教師抽籤修改共用管線；結果須進入正式看板資料，動畫只是呈現已保存的結果。
 */
function lotteryMutation_(kind, token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore[kind](b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return {
        saved: true,
        state: MyPadCore.getLotteryState(b, identity),
        result: r.result
          ? {
              entryId: r.result.entryId,
              label: r.result.label,
              round: r.result.round,
              number: r.result.number,
              createdAt: r.result.createdAt,
              style: r.result.style,
            }
          : null,
      };
    });
  });
}
/**
 * saveLotterySettings：保存抽籤名單與模式，確認操作版本以避免覆蓋。
 */
function saveLotterySettings(token, input) {
  return lotteryMutation_('saveLotterySettings', token, input);
}
/**
 * resetLotteryRound：開始新的抽籤輪次，重設本輪候選狀態。
 */
function resetLotteryRound(token, input) {
  return lotteryMutation_('resetLotteryRound', token, input);
}
/**
 * drawLottery：從可抽候選中決定結果並保存，動畫只呈現這個結果。
 */
function drawLottery(token, input) {
  return lotteryMutation_('drawLottery', token, input);
}

/**
 * getStickyBoard：取得目前身分可見的便利貼白板資料。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getStickyBoard(token, postId) {
  return rpc_(() => {
    const identity = session_(token);
    return MyPadCore.publicStickyBoard(readBoardForSync_(), identity, postId);
  });
}
/**
 * getStudentStickyBoard：提供唯讀學生檢視所需的便利貼投影。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getStudentStickyBoard(token, postId) {
  return rpc_(() => {
    const identity = session_(token);
    return MyPadCore.publicStickyBoard(readBoardForSync_(), identity, postId, true);
  });
}
/**
 * saveStickyNote — 保存一張便利貼的新增、修改、移動、縮放或刪除，經過身分與板內權限檢查再回寫。
 */
function saveStickyNote(token, input) {
  // 白板採增量指令，Drive 卻儲存整個看板。鎖內重讀才能保留先到的便利貼，重送則回傳現況。
  // 測試請同時開兩個同組身分，確認回傳的 whiteboard 都依各自的權限產生。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.mutateStickyNote(b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      if (r.removed) return { saved: true, removed: true, postRevision: r.postRevision };
      return { saved: true, whiteboard: MyPadCore.publicStickyBoard(b, identity, input.postId) };
    });
  });
}

// 學生只透過投影讀取筆跡。保存前在鎖內重新檢查這一版看板的授權與筆跡版號。
function saveWallInk(token,input) {
  return rpc_(() => {
    const identity=session_(token);
    return locked_(() => {
      const board=readBoard_();
      const result=MyPadCore.saveWallInk(board,identity,input);
      if(result.saved)writeBoard_(board);
      return result;
    });
  });
}
