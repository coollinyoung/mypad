/**
 * 【繁體中文註解版】多看板管理與 RPC 路由
 * 一個 Apps Script 部署可以管理多個共學牆，各自有資料夾、班級碼及教師名單。MP_BOARD_CONTEXT 只在一次同步 RPC 呼叫中暫時切換。
 * 新增、複製、刪除、還原都重新核對目標看板權限。刪除是標記狀態，並非把 Drive 檔案永久刪除。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；v0.2.67 文字雲可靠保存變更見 docs/WORD-CLOUD-RELIABILITY.md。
 */
// 看板上下文只在一次 RPC 內使用；呼叫者只能選擇已登錄看板，不能指定任意 Drive 檔案。
let MP_BOARD_CONTEXT = null;
const MP_BOARD_META_PREFIX = 'MYPAD_BOARD_META_',
  MP_BOARD_KEYS = ['MYPAD_DATA_ID', 'MYPAD_JOIN_CODE', 'MYPAD_JOIN_CODE_STATE'];
/**
 * scopedProps_：依目前看板上下文讀取專屬設定，讓同一部署中的多個看板相互隔離。
 */
function scopedProps_() {
  // 多個看板共用同一 Apps Script 專案。新增屬性時先區分全站登入設定與個別看板的儲存鍵。
  const base = PropertiesService.getScriptProperties(),
    entry = MP_BOARD_CONTEXT;
  if (!entry) return base;
  const key = (k) => 'MYPAD_BOARD_' + entry.id + '_' + k;
  return {
    getProperty(k) {
      return k === 'MYPAD_DATA_ID'
        ? entry.dataId
        : MP_BOARD_KEYS.includes(k)
          ? base.getProperty(key(k))
          : base.getProperty(k);
    },
    getProperties() {
      const p = base.getProperties();
      for (const k of MP_BOARD_KEYS) delete p[k];
      p.MYPAD_DATA_ID = entry.dataId;
      for (const k of MP_BOARD_KEYS.slice(1)) {
        const v = base.getProperty(key(k));
        if (v !== null) p[k] = v;
      }
      return p;
    },
    setProperty(k, v) {
      if (k === 'MYPAD_DATA_ID') MyPadCore.fail('FORBIDDEN', '看板資料位置不可修改。');
      base.setProperty(MP_BOARD_KEYS.includes(k) ? key(k) : k, v);
      return this;
    },
    setProperties(values) {
      for (const k of Object.keys(values)) this.setProperty(k, values[k]);
      return this;
    },
    deleteProperty(k) {
      if (k === 'MYPAD_DATA_ID') MyPadCore.fail('FORBIDDEN', '看板資料位置不可修改。');
      base.deleteProperty(MP_BOARD_KEYS.includes(k) ? key(k) : k);
    },
  };
}
/**
 * boardEntries_：讀取這個部署的看板登錄清單。
 */
function boardEntries_() {
  const p = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(p)
    .filter((k) => k.startsWith(MP_BOARD_META_PREFIX))
    .map((k) => JSON.parse(p[k]));
}
/**
 * registeredBoard_：核對看板是否已登錄，拒絕未知識別碼。
 */
function registeredBoard_(id, allowDeleted) {
  if (!/^[a-f0-9]{64}$/.test(id || ''))
    MyPadCore.fail('BOARD_NOT_FOUND', '找不到這個看板，請確認老師提供的網址。');
  const raw = PropertiesService.getScriptProperties().getProperty(MP_BOARD_META_PREFIX + id),
    entry = raw && JSON.parse(raw);
  if (entry?.status === 'deleted' && !allowDeleted)
    MyPadCore.fail('BOARD_DELETED', '老師已刪除此看板，目前無法開啟。');
  if (
    !entry ||
    entry.id !== id ||
    !['ready', ...(allowDeleted ? ['deleted'] : [])].includes(entry.status)
  )
    MyPadCore.fail('BOARD_NOT_FOUND', '看板尚未建立完成，請從原看板確認複製結果。');
  return entry;
}
/**
 * boardURL_ — 以設定的新公開入口產生看板網址，正確附加 board 參數。分享、QR 與登入後回跳都應使用這個路由來源。
 */
function boardURL_(id, view) {
  const p = authConfig_(),
    url = hostedEntry_(p)?.app || p.MYPAD_WEB_APP_URL;
  return (
    url +
    (id ? (url.includes('?') ? '&' : '?') + 'board=' + id : '') +
    (view === 'home'
      ? (id || url.includes('?') ? '&' : '?') + 'view=home'
      : !id
        ? (url.includes('?') ? '&' : '?') + 'view=board'
        : '')
  );
}
/**
 * currentBoardURL_：取得包含目前看板識別碼的正式入口。
 */
function currentBoardURL_() {
  return boardURL_(MP_BOARD_CONTEXT?.id || '');
}
/**
 * boardJoinCodes_：收集現有班級碼，供產生新碼時避免重複。
 */
function boardJoinCodes_() {
  const p = PropertiesService.getScriptProperties().getProperties();
  return Object.entries(p)
    .filter(
      ([k]) => k === 'MYPAD_JOIN_CODE' || /^MYPAD_BOARD_[a-f0-9]{64}_MYPAD_JOIN_CODE$/.test(k),
    )
    .map(([, v]) => v)
    .concat(boardEntries_().map((e) => e.joinCode));
}
/**
 * uniqueBoardJoinCode_：產生未被其他看板使用的六位數字班級碼。
 */
function uniqueBoardJoinCode_() {
  const used = new Set(boardJoinCodes_());
  for (let n = 0; n < 100; n++) {
    const code = newJoinCode_();
    if (!used.has(code)) return code;
  }
  MyPadCore.fail('BUSY', '暫時無法產生新代碼，請稍後重試。');
}
/**
 * syncBoardMetadata_：同步看板登錄摘要，讓首頁名稱等資訊跟隨已保存資料。
 */
function syncBoardMetadata_(board) {
  if (!MP_BOARD_CONTEXT || MP_BOARD_CONTEXT.title === board.title) return;
  MP_BOARD_CONTEXT = { ...MP_BOARD_CONTEXT, title: board.title };
  PropertiesService.getScriptProperties().setProperty(
    MP_BOARD_META_PREFIX + MP_BOARD_CONTEXT.id,
    JSON.stringify(MP_BOARD_CONTEXT),
  );
}
/**
 * boardResult_：組合建立或複製看板的進度與結果，讓前端判斷是否已可開啟。
 */
function boardResult_(entry) {
  const p = PropertiesService.getScriptProperties(),
    prefix = 'MYPAD_BOARD_' + entry.id + '_',
    state = p.getProperty(prefix + 'MYPAD_JOIN_CODE_STATE');
  return {
    saved: true,
    boardId: entry.id,
    title: entry.title,
    url: boardURL_(entry.id),
    joinCode: state
      ? JSON.parse(state).code
      : p.getProperty(prefix + 'MYPAD_JOIN_CODE') || entry.joinCode,
    sectionCount: entry.sectionCount,
    postCount: entry.postCount,
  };
}
/**
 * finishBoardCopy_：在附件複製完成後完成看板建立，避免提前公開未完成副本。
 */
function finishBoardCopy_(entry) {
  const p = PropertiesService.getScriptProperties(),
    codeKey = 'MYPAD_BOARD_' + entry.id + '_MYPAD_JOIN_CODE';
  if (!p.getProperty(codeKey)) p.setProperty(codeKey, entry.joinCode);
  entry.status = 'ready';
  p.setProperty(MP_BOARD_META_PREFIX + entry.id, JSON.stringify(entry));
  return boardResult_(entry);
}
/**
 * copyBoard — 啟動或接續整板複製，先複製資料結構，再實際複製附件與背景；全部驗證完成後才提供可使用的新板。
 */
function copyBoard(token, raw) {
  // 複製跨越多次 Drive 操作。處理重試時要沿用原複製工作，保留新舊看板及附件的對應。
  return rpc_(() => {
    const identity = session_(token),
      input = MyPadCore.boardCopyInput(raw),
      config = requireConfig_();
    return locked_(() => {
      const source = readBoard_();
      MyPadCore.requireTeacher(source, identity);
      const p = PropertiesService.getScriptProperties(),
        key = MP_BOARD_META_PREFIX + input.operationId,
        signature = JSON.stringify([
          storageBoardId_(),
          identity.sub,
          input.title,
          input.baseVersion,
        ]),
        legacySignatures = [config.MYPAD_DATA_ID, storageState_(storageBoardId_())?.sourceDataId]
          .filter(Boolean)
          .map((dataId) => JSON.stringify([dataId, identity.sub, input.title, input.baseVersion]));
      let entry = JSON.parse(p.getProperty(key) || 'null');
      if (entry) {
        if (entry.signature !== signature && !legacySignatures.includes(entry.signature))
          MyPadCore.fail('OPERATION_CONFLICT', '重試的複製內容不同，請接續原操作。');
        if (entry.status === 'deleted') MyPadCore.fail('BOARD_DELETED', '此副本已刪除，請先還原。');
        if (entry.status === 'ready') return boardResult_(entry);
      }
      let snapshot = entry?.dataId ? storageRead_(entry.dataId, true) : null;
      if (!entry) {
        if (boardEntries_().length >= 49)
          MyPadCore.fail('BOARD_LIMIT', '目前最多可保存 50 個看板（含已刪除看板）。');
        const copy = MyPadCore.cloneTeachingBoard(
            source,
            identity,
            input,
            new Date().toISOString(),
          ),
          ids = storageIds_(2);
        entry = {
          id: input.operationId,
          dataId: ids[1],
          folderId: ids[0],
          status: 'preparing',
          signature,
          title: copy.title,
          joinCode: uniqueBoardJoinCode_(),
          sectionCount: copy.sections.length,
          postCount: copy.posts.length,
          createdAt: copy.createdAt,
        };
        p.setProperty(key, JSON.stringify(entry));
        snapshot = JSON.stringify(copy);
      } else if (!entry.folderId) {
        const ids = storageIds_(2);
        entry.previousDataId = entry.dataId;
        entry.folderId = ids[0];
        entry.dataId = ids[1];
        p.setProperty(key, JSON.stringify(entry));
      }
      let state = storageState_(entry.id);
      if (!state) {
        state = {
          kind: 'copy',
          phase: 'copying',
          folderId: entry.folderId,
          targetDataId: entry.dataId,
        };
        saveStorageState_(entry.id, state);
      }
      storageCreate_({
        id: entry.folderId,
        name: entry.title,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [config.MYPAD_ROOT_ID],
      });
      state.folderCreated = true;
      saveStorageState_(entry.id, state);
      if (!storageRead_(entry.dataId, true)) {
        const copy = snapshot
          ? MyPadCore.checkBoard(JSON.parse(snapshot))
          : MyPadCore.cloneTeachingBoard(source, identity, input, new Date().toISOString());
        storagePrepare_(entry.id, state, copy);
      }
      const step = storageAdvance_(entry.id, state);
      if (!step.done)
        return {
          saved: false,
          inProgress: true,
          boardId: entry.id,
          copied: step.copied,
          total: step.total,
          phase: step.phase,
        };
      state.phase = 'ready';
      saveStorageState_(entry.id, state);
      return finishBoardCopy_(entry);
    });
  });
}
/**
 * managedBoardData_：取得管理操作的目標看板資料，包含必要的狀態核對。
 */
function managedBoardData_(id) {
  const p = PropertiesService.getScriptProperties(),
    entry = id ? registeredBoard_(id, true) : null;
  return MyPadCore.checkBoard(
    JSON.parse(storageRead_(entry ? entry.dataId : p.getProperty('MYPAD_DATA_ID'))),
  );
}
/**
 * requireManagedBoard_：驗證使用者有權管理指定看板，而非只在目前看板具有教師身分。
 */
function requireManagedBoard_(id, identity) {
  const b = managedBoardData_(id);
  MyPadCore.requireTeacher(b, identity);
  return b;
}
/**
 * listBoards — 逐板重新核對當前教師資格後列出可管理看板。知道某個 board ID 並不表示可列出或管理其內容。
 */
function listBoards(token) {
  return listBoardCards_(token, false);
}
/**
 * listMyBoards — 師生共用首頁；只列出逐板驗證後可管理或 active 成員已加入的看板。
 * 不依賴目前網址所指看板的成員資格，學生即使未加入預設牆也能看到其他已加入課程。
 */
function listMyBoards(token) {
  return listBoardCards_(token, true);
}
/**
 * joinMyBoardByCode：首頁以六位代碼加入同一部署的課程，不必預先知道看板網址。
 * 全程鎖定並讀取目前有效代碼，排除刪除／建立中的看板；不用可能過期的登錄摘要碼。
 * 沿用錯誤次數限制、移除資格及人數上限。重送不重複加入，成功後才回傳課程名稱。
 */
function joinMyBoardByCode(token, input) {
  return rpc_(() => {
    const identity = session_(token), previous = MP_BOARD_CONTEXT;
    try {
      return locked_(() => {
        const code = typeof input === 'string' ? input.trim() : '', matches = [];
        const entries = [boardState_(''), ...boardEntries_()].filter(e => e.status === 'ready');
        for (const entry of entries) {
          MP_BOARD_CONTEXT = entry.id ? entry : null;
          if (/^\d{6}$/.test(code) && equal_(joinCodeState_().code, code)) matches.push(entry);
        }
        // 重複舊碼也視為無效，不能任意把學生加入第一個相符的課程。
        checkJoinCode_(identity, matches.length === 1 ? code : '', input);
        const entry = matches[0];
        MP_BOARD_CONTEXT = entry.id ? entry : null;
        assertBoardActive_();
        const board = readBoard_();
        const joined = MyPadCore.joinBoard(board, identity, new Date().toISOString());
        if (joined) writeBoard_(board);
        return { saved: true, alreadyJoined: !joined, boardId: entry.id || '', title: board.title };
      });
    } finally {
      MP_BOARD_CONTEXT = previous;
    }
  });
}
/**
 * listBoardCards_：管理清單與首頁共用授權投影。學生不取得刪除狀態、班級碼、
 * Drive 位置或管理版號；貼文數只計算學生有權看到的內容，不透露教師未發布教材。
 */
function listBoardCards_(token, includeJoined) {
  // 首頁同時列出多門課，每張卡片的角色必須依該看板計算。管理甲班不會自動取得乙班權限。
  return rpc_(() => {
    const identity = session_(token),
      p = PropertiesService.getScriptProperties(),
      isDeploymentOwner = identity.sub === p.getProperty('MYPAD_OWNER_SUB');
    const all = [
        { ...boardState_(''), id: '' },
        ...boardEntries_().filter((e) => ['ready', 'deleted'].includes(e.status)),
      ],
      visible = [];
    if (isDeploymentOwner && Object.keys(p.getProperties()).some(k => k.startsWith("MYPAD_TRASH_JOB_"))) {
      try { locked_(() => finishTrash_(p)); } catch (error) { /* 留待下次開啟首頁 */ }
    }
    for (const entry of all) {
      if (entry.purged) continue;
      const b = managedBoardData_(entry.id),
        canManage = MyPadCore.isTeacher(b, identity);
      if (!canManage && (!includeJoined || entry.status === 'deleted' ||
          MyPadCore.memberOf(b, identity)?.status !== 'active')) continue;
      const state = canManage ? storageState_(entry.id) : null;
      visible.push({
        id: entry.id,
        title: b.title,
        description: b.description || '',
        isOwner: MyPadCore.isOwner(b, identity),
        canManage,
        role: canManage ? 'teacher' : 'student',
        createdAt: b.createdAt,
        ...MyPadCore.boardContentCounts(b, identity),
        appearance: MyPadCore.publicAppearance(b),
        url: boardURL_(entry.id),
        deleted: entry.status === 'deleted',
        ...(canManage ? {
          revision: entry.managementRevision || 1,
          storageReady: state?.phase === 'ready',
          folderUrl: isDeploymentOwner && state?.folderId
            ? 'https://drive.google.com/drive/folders/' + state.folderId : null,
        } : {}),
      });
    }
    if (!includeJoined && !visible.length) MyPadCore.fail('FORBIDDEN', '只有看板老師可以查看管理清單。');
    return {
      canBackupHost: isDeploymentOwner,
      canCreate: isDeploymentOwner || visible.some((b) => b.canManage),
      identity: { sub: identity.sub, name: identity.name, email: identity.email,
        ...(identity.displayNames?.get(identity.sub) ? { displayName: identity.displayNames.get(identity.sub) } : {}) },
      homeUrl: boardURL_('', 'home'),
      currentId: MP_BOARD_CONTEXT?.id || '',
      boards: visible.filter((e) => !e.deleted),
      deletedBoards: visible.filter((e) => e.deleted),
    };
  });
}
// 封面仍由 MyPad 權限保護，不公開 Drive 檔案，也不信任前端傳來的 Drive ID。
/**
 * getBoardCardBackground — 只允許此看板教師讀取目前使用中的背景附件；重新核對資產引用，不能以任意檔案 ID 讀取 Drive。
 */
function getBoardCardBackground(token, boardId, assetId) {
  return boardCardBackground_(token, boardId, assetId, false);
}
/**
 * getMyBoardBackground：首頁封面允許已加入的學生讀取；每次重新核對資格與目前資產，
 * 不能利用舊卡片、已移除資格或任意附件識別碼讀取私人 Drive。
 */
function getMyBoardBackground(token, boardId, assetId) {
  return boardCardBackground_(token, boardId, assetId, true);
}
function boardCardBackground_(token, boardId, assetId, includeJoined) {
  return rpc_(() => {
    const identity = session_(token);
    if (typeof boardId !== 'string' || (boardId !== '' && !/^[a-f0-9]{64}$/.test(boardId)))
      MyPadCore.fail('INVALID_INPUT', '看板識別碼不正確。');
    const b = managedBoardData_(boardId);
    if (includeJoined) MyPadCore.requireMember(b, identity);
    else MyPadCore.requireTeacher(b, identity);
    const a = MyPadCore.backgroundAsset(b);
    if (boardState_(boardId).status === 'deleted' || !a || a.id !== assetId)
      MyPadCore.fail('NOT_FOUND', '封面已變更，請重新整理。');
    const bytes = drive_('drive/v3/files/' + encodeURIComponent(a.fileId) + '?alt=media')
      .getBlob()
      .getBytes();
    MyPadCore.validateBackground(a, bytes);
    return { mime: a.mime, base64: Utilities.base64Encode(bytes) };
  });
}
/**
 * createBlankBoard — 教師建立一個空白牆及同名獨立 Drive 資料夾，先登記 preparing 與操作憑據再建立檔案，重試沿用同一計畫。
 */
function createBlankBoard(token, raw) {
  return rpc_(() => {
    const identity = session_(token),
      input = MyPadCore.boardCopyInput({ ...raw, baseVersion: 1 }),
      sourceId = raw?.sourceBoardId === undefined ? storageBoardId_() : raw.sourceBoardId;
    if (typeof sourceId !== 'string' || (sourceId !== '' && !/^[a-f0-9]{64}$/.test(sourceId)))
      MyPadCore.fail('INVALID_INPUT', '請重新開啟我的看板。');
    return storageLock_(() => {
      const source = requireManagedBoard_(sourceId, identity),
        p = PropertiesService.getScriptProperties(),
        key = MP_BOARD_META_PREFIX + input.operationId,
        signature = JSON.stringify(['blank', sourceId, identity.sub, input.title]);
      let entry = JSON.parse(p.getProperty(key) || 'null');
      if (entry) {
        if (entry.signature !== signature)
          MyPadCore.fail('OPERATION_CONFLICT', '請接續原本的新看板建立操作。');
        if (entry.status === 'deleted')
          MyPadCore.fail('BOARD_DELETED', '這個看板已刪除，請先還原。');
        if (entry.status === 'ready') return boardResult_(entry);
      }
      if (!entry) {
        if (boardEntries_().length >= 49)
          MyPadCore.fail('BOARD_LIMIT', '目前最多保存 50 個看板（含已刪除看板）。');
        const ids = storageIds_(2);
        entry = {
          id: input.operationId,
          dataId: ids[1],
          folderId: ids[0],
          status: 'preparing',
          signature,
          title: input.title,
          joinCode: uniqueBoardJoinCode_(),
          sectionCount: 1,
          postCount: 0,
          createdAt: new Date().toISOString(),
        };
        p.setProperty(key, JSON.stringify(entry));
      }
      storageCreate_({
        id: entry.folderId,
        name: entry.title,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [p.getProperty('MYPAD_ROOT_ID')],
      });
      storageCreate_({
        id: entry.dataId,
        name: 'board.json',
        mimeType: 'application/json',
        parents: [entry.folderId],
      });
      if (!storageRead_(entry.dataId, true)) {
        const b = MyPadCore.createBlankTeachingBoard(source, identity, input, entry.createdAt);
        b.storage = { schema: 2, folderId: entry.folderId };
        storageWrite_(entry.dataId, b);
      }
      const b = MyPadCore.checkBoard(JSON.parse(storageRead_(entry.dataId)));
      if (b.storage?.folderId !== entry.folderId || b.title !== entry.title)
        MyPadCore.fail('STORAGE_CONFLICT', '新看板尚未通過保存核對，請接續同一筆操作。');
      saveStorageState_(entry.id, {
        phase: 'ready',
        folderId: entry.folderId,
        folderCreated: true,
        dataId: entry.dataId,
      });
      return finishBoardCopy_(entry);
    });
  });
}
// Called only with a verified teacher session after board authorization. This
// profile contains a display name, never tokens; it grants no access by itself.
/**
 * rememberTeacherName_ — 在已通過看板教師權限後，保存 Google session 的可信姓名到私人 Script Properties；以 Email 雜湊為索引，不改寫 board.json。快取降低重複寫入，配額失敗不阻斷看板閱讀。
 */
function rememberTeacherName_(identity) {
  const email = MyPadCore.teacherEmail(identity),
    name =
      typeof identity.name === 'string'
        ? identity.name
            .replace(/[\x00-\x1f\x7f]/g, '')
            .trim()
            .slice(0, 80)
        : '';
  if (!email || !name) return;
  const key = 'MYPAD_TEACHER_NAME_' + hash_(email);
  try {
    if (cache_().get(key) === name) return;
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty(key) !== name) props.setProperty(key, name);
    cache_().put(key, name, 3600);
  } catch (e) {
    console.log('Teacher display name could not be cached.');
  }
}
/**
 * teacherRoster_ — 先檢查教師權限，再讀取名單所需的姓名快取；不讀取或列出其他未授權看板的教師資料。
 */
function teacherRoster_(board, identity) {
  MyPadCore.requireTeacher(board, identity);
  rememberTeacherName_(identity);
  const profiles = {},
    props = PropertiesService.getScriptProperties();
  for (const email of [board.ownerEmail, ...(board.coTeachers || []).map((t) => t.email)].filter(
    Boolean,
  ))
    profiles[email] = props.getProperty('MYPAD_TEACHER_NAME_' + hash_(email));
  return MyPadCore.teacherRoster(board, identity, profiles);
}
/**
 * getCoTeachers：取得本看板教師名單，僅允許已驗證的看板教師呼叫。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getCoTeachers(token) {
  return rpc_(() => {
    const identity = session_(token);
    return teacherRoster_(readBoard_(), identity);
  });
}
/**
 * setCoTeacher — 在伺服器核對目標板教師權限後，套用名單規則並保存。權限檢查必須在重送憑據判定之前，避免撤權後沿用舊請求。
 */
function setCoTeacher(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.changeCoTeacher(b, identity, input, new Date().toISOString());
      if (r.changed) writeBoard_(b);
      return {
        saved: true,
        roster: teacherRoster_(b, identity),
        board: MyPadCore.publicBoard(b, identity),
      };
    });
  });
}
/**
 * boardRpc — 多看板 RPC 路由只接受白名單內的方法，暫時切到指定看板後呼叫，最後復原上下文。不允許使用者傳任意函式名稱執行伺服器程式。
 */
function boardRpc(boardId, name, args) {
  // 用明確的方法清單分派請求。切換看板時暫存原執行環境，錯誤路徑也必須還原，避免讀錯資料檔。
  const previous = MP_BOARD_CONTEXT;
  try {
    return rpc_(() => {
      MP_BOARD_CONTEXT = registeredBoard_(
        boardId,
        [
          'getPublicInfo',
          'getBoard',
          'beginLogin',
          'finishLogin',
          'logout',
          'listBoards',
          'listMyBoards',
          'setDisplayName',
          'joinMyBoardByCode',
          'getMyBoardBackground',
          'emptyBoardTrash',
          'deleteBoard',
          'restoreBoard',
          'createBlankBoard',
        ].includes(name),
      );
      const methods = {
        aiAssistant,
        getBoardCardBackground,
        getMyBoardBackground,
        setDisplayName,
        listMyBoards,
        joinMyBoardByCode,
        getActivitySchedules,
        setActivitySchedule,
        getPeerReviews,
        getStudentPeerReviews,
        createPeerReview,
        setPeerReviewOpen,
        submitPeerReview,
        setPostHighlight,
        getStudentGroups,
        boardBackup,
        manageStudentGroups,
        beginClassroomConnect,
        getClassroomRoster,
        listClassroomCourses,
        previewClassroomRoster,
        importClassroomRoster,
        exportTeacherCourse, getTeacherCourseFile, beginTeacherCourseImport, cancelTeacherCourseImport,
        preparePresentation, listPresentations, beginPresentation, uploadPresentation, publishPresentation, stopPresentation,
        teacherDriveStatus, disconnectTeacherDrive,
        exportCourse,
        getCourseFile,
        beginCourseImport,
        uploadCourseFile,
        finishCourseImport,
        createBlankBoard,
        getCoTeachers,
        setCoTeacher,
        getStickyBoard,
        getStudentStickyBoard,
        saveStickyNote,
        getPublicInfo,
        getShareInfo,
        getBoard,
        getStudentBoard,
        getStudentWordCloud,
        getEmbedBoard,
        getWordCloud,
        createWordCloud,
        submitWordCloud,
        queueWordCloud,
        setWordCloudOpen,
        updateWordCloudTitle,
        clearWordCloudResults,
        beginLogin,
        finishLogin,
        beginDriveConnect,
        getDrivePickerConfig,
        logout,
        joinClass,
        submitPost,
        updatePost,
        deletePost,
        restorePost,
        castVote,
        moderatePost,
        lockBoard,
        setModeration,
        addSection,
        manageSection,
        movePost,
        setBoardSetting,
        copyItem,
        setPostLike,
        setCommentLike,
        addComment,
        deleteComment,
        restoreComment,
        updateComment,
        exportBoard,
        learningAssessment,
        getParticipation,
      lessonControl,
        getLotteryState,
        saveLotterySettings,
        resetLotteryRound,
        drawLottery,
        regenerateJoinCode,
        setBoardAppearance,
        uploadBoardBackground,
        getBoardBackground,
        uploadAttachment,
        importDriveAttachment,
        getAttachment,
        getLinkPreview,
        getAttachmentThumbnail,
        beginAttachmentUpload,
        uploadAttachmentChunk,
        beginDriveImport,
        importDriveAttachmentChunk,
        getAttachmentChunk,
        manageBoardStorage,
        saveWallInk,
        copyBoard,
        listBoards,
        emptyBoardTrash,
        emptyPostTrash,
        deleteBoard,
        restoreBoard,
        migrateBoardStorage,
        cancelBoardStorageMigration,
      };
      if (
        !Object.prototype.hasOwnProperty.call(methods, name) ||
        !Array.isArray(args) ||
        args.length > 8
      )
        MyPadCore.fail('INVALID_INPUT', '不支援這個看板操作。');
      const result = methods[name](...args);
      if (!result?.ok)
        MyPadCore.fail(
          result?.error?.code || 'SERVICE_ERROR',
          result?.error?.message || '操作未完成。',
        );
      return result.value;
    });
  } finally {
    MP_BOARD_CONTEXT = previous;
  }
}

// Logical deletion keeps immutable shared attachments and the private JSON available for restoration.
/**
 * boardState_：讀取看板啟用或軟刪除狀態。
 */
function boardState_(id) {
  if (id) return registeredBoard_(id, true);
  const p = PropertiesService.getScriptProperties(),
    raw = p.getProperty('MYPAD_ROOT_BOARD_STATE');
  return raw ? JSON.parse(raw) : { id: '', status: 'ready', managementRevision: 1 };
}
/**
 * currentBoardDeleted_：判斷目前看板是否在已刪除狀態。
 */
function currentBoardDeleted_() {
  return boardState_(MP_BOARD_CONTEXT?.id || '').status === 'deleted';
}
/**
 * assertBoardActive_：拒絕對已刪除看板進行一般操作。
 */
function assertBoardActive_() {
  if (currentBoardDeleted_()) MyPadCore.fail('BOARD_DELETED', '老師已刪除此看板，目前無法開啟。');
}
/**
 * deletedBoardView_：建立已刪除看板的受限畫面資料。
 */
function deletedBoardView_(identity) {
  const b = managedBoardData_(storageBoardId_());
  return {
    deleted: true,
    role: MyPadCore.isTeacher(b, identity) ? 'teacher' : 'student',
    version: 0,
    title: '看板已刪除',
    posts: [],
    sections: [],
  };
}
/**
 * changeBoardState_：在管理權限與版本核對後切換刪除或還原狀態，保留 Drive 內容。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 */
function changeBoardState_(token, input, deleting) {
  // 切換刪除狀態時要同時顧及首頁清單、舊分頁與還原入口。不可只從首頁移除卡片。
  return rpc_(() => {
    const identity = session_(token),
      p = PropertiesService.getScriptProperties();
    if (
      !input ||
      typeof input.boardId !== 'string' ||
      (input.boardId !== '' && !/^[a-f0-9]{64}$/.test(input.boardId)) ||
      !/^[a-f0-9]{64}$/.test(input.operationId || '') ||
      !Number.isSafeInteger(input.baseRevision) ||
      input.baseRevision < 1 ||
      typeof input.expectedTitle !== 'string' ||
      !input.expectedTitle ||
      input.expectedTitle.length > 120
    )
      MyPadCore.fail('INVALID_INPUT', '請重新開啟「我的看板」後操作。');
    return locked_(() => {
      if (!MyPadCore.isTeacher(managedBoardData_(input.boardId), identity))
        MyPadCore.fail('FORBIDDEN', '只有老師可以刪除或還原看板。');
      storageAssertWritable_(input.boardId);
      const entry = boardState_(input.boardId),
        revision = entry.managementRevision || 1,
        signature = hash_(
          JSON.stringify([input.boardId, input.expectedTitle, input.baseRevision, deleting]),
        ),
        receipt = (entry.managementOperations || []).find((r) => r.id === input.operationId),
        wanted = deleting ? 'deleted' : 'ready';
      if (entry.purged) MyPadCore.fail('BOARD_NOT_FOUND', '看板已永久刪除。');
      if (receipt) {
        if (receipt.signature !== signature)
          MyPadCore.fail('OPERATION_CONFLICT', '重試操作的內容不一致。');
        if (entry.status !== wanted)
          MyPadCore.fail('BOARD_STATE_CONFLICT', '看板狀態已被其他視窗變更，請重新查看清單。');
        return { saved: true, boardId: input.boardId, deleted: deleting, revision, replayed: true };
      }
      if (revision !== input.baseRevision || entry.status === wanted)
        MyPadCore.fail('BOARD_STATE_CONFLICT', '看板狀態已變更，請重新查看清單後確認。');
      const dataId = input.boardId ? entry.dataId : p.getProperty('MYPAD_DATA_ID'),
        board = MyPadCore.checkBoard(
          JSON.parse(
            drive_('drive/v3/files/' + encodeURIComponent(dataId) + '?alt=media').getContentText(),
          ),
        );
      MyPadCore.requireTeacher(board, identity);
      if (board.title !== input.expectedTitle)
        MyPadCore.fail('BOARD_STATE_CONFLICT', '看板名稱已變更，請重新查看名稱後確認。');
      const next = {
        ...entry,
        title: board.title,
        status: wanted,
        managementRevision: revision + 1,
        managementOperations: [
          ...(entry.managementOperations || []),
          { id: input.operationId, signature },
        ].slice(-20),
      };
      if (deleting) next.deletedAt = new Date().toISOString();
      else delete next.deletedAt;
      // One durable property contains both visibility and retry receipt; JSON/attachments are never removed.
      p.setProperty(
        input.boardId ? MP_BOARD_META_PREFIX + input.boardId : 'MYPAD_ROOT_BOARD_STATE',
        JSON.stringify(next),
      );
      return { saved: true, boardId: input.boardId, deleted: deleting, revision: revision + 1 };
    });
  });
}
/**
 * deleteBoard — 將目標看板設為刪除狀態並更新管理版號，學生隨後不能進入；資料及附件保留以便還原。
 */
function deleteBoard(token, input) {
  return changeBoardState_(token, input, true);
}
/**
 * restoreBoard — 核對教師權限與管理版本後取消刪除標記，重新開放既有內容，不重新建立一份空板。
 */
function restoreBoard(token, input) {
  return changeBoardState_(token, input, false);
}

// 清空前先在指令碼鎖內建立引用表。遷移或複製尚未完成時不得假定檔案已無人使用。
function trashInventory_() {
  const props = PropertiesService.getScriptProperties();
  return [{ ...boardState_(''), id: '' }, ...boardEntries_()].map(entry => {
    if (!['ready', 'deleted'].includes(entry.status))
      MyPadCore.fail('BUSY', '有看板正在建立，請稍後重試。');
    storageAssertWritable_(entry.id);
    const board = managedBoardData_(entry.id);
    const folder = storageState_(entry.id)?.folderId || entry.folderId ||
      board.storage?.folderId || props.getProperty('MYPAD_ROOT_ID');
    const file = entry.id ? entry.dataId : props.getProperty('MYPAD_DATA_ID');
    return {entry, board, folder, file};
  });
}

// 工作只含伺服器登記的附件及看板檔識別碼。每次重新核對父資料夾與全部引用，不遞迴刪資料夾。
function stageTrash_(props, row, files) {
  const ids = [...new Set(files.filter(id => typeof id === 'string' && id))];
  for (let i = 0; i < ids.length; i += 32) {
    const batch = {folder:row.folder, ids:ids.slice(i, i + 32)};
    props.setProperty('MYPAD_TRASH_JOB_' + Utilities.getUuid(), JSON.stringify(batch));
  }
}

function finishTrash_(props) {
  const jobs = props.getProperties();
  const keys = Object.keys(jobs).filter(k => k.startsWith('MYPAD_TRASH_JOB_'));
  if (!keys.length) return {pending:0, bytes:0};
  const used = new Set([jobs.MYPAD_DATA_ID, jobs.MYPAD_ROOT_ID]);
  for (const {file, board, folder} of trashInventory_()) {
    used.add(file);
    used.add(folder);
    used.add(board.storage?.previousDataId);
    for (const a of board.assets || []) used.add(a.fileId);
    for (const f of board.storage?.files || []) used.add(f.sourceId);
  }
  let pending = 0, bytes = 0;
  const started = Date.now();
  for (const key of keys) {
    const batch = JSON.parse(jobs[key]), retry = [];
    for (const id of batch.ids) {
      if (used.has(id)) continue;
      if (Date.now() - started > 15000) { retry.push(id); continue; }
      try {
        const meta = storageMeta_(id, true);
        if (!meta) continue;
        if (!batch.folder || meta.id !== id || !meta.parents?.includes(batch.folder) ||
            String(meta.mimeType).startsWith('application/vnd.google-apps.')) {
          retry.push(id);
          continue;
        }
        drive_('drive/v3/files/' + encodeURIComponent(id), {method:'delete'});
        bytes += Number(meta.size) || 0;
      } catch (error) { retry.push(id); }
    }
    if (retry.length) props.setProperty(key, JSON.stringify({folder:batch.folder, ids:retry}));
    else props.deleteProperty(key);
    pending += retry.length;
  }
  return {pending, bytes};
}

function purgeTrash_(token, input, wholeBoards) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const p = PropertiesService.getScriptProperties(), inventory = trashInventory_();
      if (wholeBoards) {
        const mine = inventory.filter(({entry, board}) => !entry.purged &&
          entry.status === 'deleted' && MyPadCore.isOwner(board, identity));
        MyPadCore.verifyTrash(input, mine.map(({entry, board}) =>
          [entry.id, entry.managementRevision || 1, board.title]));
        for (const row of mine) {
          const {entry, board, file} = row;
          const ids = (board.assets || []).map(a => a.fileId);
          if (entry.id) ids.push(file);
          stageTrash_(p, row, ids);
        }
        for (const {entry, file} of mine) {
          if (entry.id) {
            p.deleteProperty(MP_BOARD_META_PREFIX + entry.id);
            p.deleteProperty(storageKey_(entry.id));
            for (const key of MP_BOARD_KEYS.slice(1)) p.deleteProperty('MYPAD_BOARD_' + entry.id + '_' + key);
          } else {
            // 根看板也是部署初始化依據。只留下空的身分容器，不留下原作品或可還原入口。
            storageWrite_(file, MyPadCore.createBoard(identity, new Date().toISOString()));
            p.setProperty('MYPAD_ROOT_BOARD_STATE', JSON.stringify({id:'', status:'deleted',
              purged:true, managementRevision:(entry.managementRevision || 1) + 1}));
          }
        }
      } else {
        assertBoardActive_();
        const row = inventory.find(r => r.entry.id === storageBoardId_());
        const removed = MyPadCore.purgePostTrash(row.board, identity, input);
        stageTrash_(p, row, removed.map(a => a.fileId));
        writeBoard_(row.board);
      }
      const result = {saved:true, count:input.items.length};
      try { return {...result, ...finishTrash_(p)}; }
      catch (error) { return {...result, pending:1}; }
    });
  });
}
function emptyBoardTrash(token, input) { return purgeTrash_(token, input, true); }
function emptyPostTrash(token, input) { return purgeTrash_(token, input, false); }

// 分層備份。雲端版使用 Drive 原生副本，分段複製大檔，不把部署憑證、存取權杖或附件交給前端。
function vaultDir_(props, parent, name) {
  const key = 'MYPAD_VAULT_DIR_' + name;
  let id = props.getProperty(key);
  if (!id) {
    id = makeDriveFile_({name, mimeType:'application/vnd.google-apps.folder', parents:[parent]}).id;
    props.setProperty(key, id);
  }
  const dir = JSON.parse(drive_('drive/v3/files/' + encodeURIComponent(id) +
    '?fields=id,ownedByMe,shared,trashed,parents,name,mimeType').getContentText());
  if (!dir.ownedByMe || dir.shared || dir.trashed || dir.name !== name ||
      dir.mimeType !== 'application/vnd.google-apps.folder' || (parent !== 'root' && !dir.parents?.includes(parent)))
    MyPadCore.fail('DRIVE_FOLDER', '請確認 MyPad 資料夾為私人、未移動且可寫入。');
  return id;
}

function vaultPrefix_(name, day) {
  return (Array.from(name.normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim())
    .slice(0, 52).join('').replace(/[. ]+$/, '') || '看板') + '-' + day;
}

// 整機備份的班級或科目是檔名的一部分，不接受路徑或控制字元。
function serverLabel_(value = "") {
  if (typeof value !== "string" || /[<>:"/\\|?*\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value))
    MyPadCore.fail("INVALID_INPUT", "整機備份前綴含有無法使用的檔名字元，請改用班級或科目。");
  const label = value.trim().normalize("NFC");
  if (label.length > 40 || /^\.+$/.test(label) || /[\ud800-\udfff]/u.test(label))
    MyPadCore.fail("INVALID_INPUT", "請輸入 40 字以內的有效備份前綴，或留空沿用原名。");
  return label;
}

function vaultName_(props, folder, prefix) {
  const key = 'MYPAD_VAULT_SEQ_' + hash_(folder + prefix);
  let n = Number(props.getProperty(key) || 0), token = '';
  do {
    const q = "'" + folder + "' in parents and trashed=false and name contains '" + prefix.replace(/'/g,"\\'") + "'";
    const data = JSON.parse(drive_('drive/v3/files?q=' + encodeURIComponent(q) +
      '&fields=files(name),nextPageToken,incompleteSearch&pageSize=1000' + (token ? '&pageToken=' + encodeURIComponent(token) : '')).getContentText());
    if (!data.files || data.incompleteSearch || (token && data.nextPageToken === token))
      MyPadCore.fail('DRIVE_ERROR','無法確認備份序號。');
    for (const f of data.files) {
      const m = f.name.startsWith(prefix) && /^-(\d+)$/.exec(f.name.slice(prefix.length));
      if (m) n = Math.max(n, Number(m[1]));
    }
    token = data.nextPageToken;
  } while (token);
  if (!Number.isSafeInteger(n + 1)) MyPadCore.fail('INVALID_INPUT','序號已達上限。');
  props.setProperty(key, String(n + 1));
  return prefix + '-' + (n + 1);
}

// 作業清單只登記在伺服器。核對摘要後才採用其中的檔案識別碼。
function vaultRead_(props, key) {
  const ref = JSON.parse(props.getProperty(key) || 'null');
  if (!ref) return null;
  const raw = storageRead_(ref.file);
  if (hash_(raw) !== ref.digest) MyPadCore.fail('FILE_INTEGRITY','備份索引已變更，未匯入。');
  return JSON.parse(raw);
}
function vaultWrite_(props, key, job) {
  storageWrite_(job.file, job);
  const digest = hash_(JSON.stringify(job));
  if (hash_(storageRead_(job.file)) !== digest) MyPadCore.fail('FILE_INTEGRITY','備份索引讀回失敗。');
  props.setProperty(key, JSON.stringify({ file: job.file, digest, name: job.name, date: job.date, ready: !!job.result }));
}

function boardBackup(token, input) {
  return rpc_(() => {
    const who = session_(token);
    return locked_(() => {
      const props = PropertiesService.getScriptProperties();
      const host = input?.scope === 'host', restore = input?.action === 'restore';
      if (!['board','host'].includes(input?.scope) || !['list','save','restore','preview','check'].includes(input.action) ||
          typeof input.id !== 'string' || !/^[a-f0-9]{64}$/.test(input.id))
        MyPadCore.fail('INVALID_INPUT','備份項目錯誤。');
      const savingPad = !host && input.action === 'save';
      const scope = savingPad ? (Object.prototype.hasOwnProperty.call(input, 'boardId') ? input.boardId : storageBoardId_()) : '';
      if (typeof scope !== 'string' || (scope && !/^[a-f0-9]{64}$/.test(scope)))
        MyPadCore.fail('INVALID_INPUT','請選擇看板。');
      const deploymentOwner = who.sub === props.getProperty('MYPAD_OWNER_SUB');
      const entry = savingPad && boardState_(scope);
      if (savingPad && (entry.status !== 'ready' || entry.purged)) MyPadCore.fail('NOT_FOUND','看板已停用。');
      const current = savingPad && managedBoardData_(scope);
      const canImport = () => deploymentOwner || [{...boardState_(''), id:''}, ...boardEntries_()]
        .some(b => !b.purged && b.status === 'ready' && MyPadCore.isTeacher(managedBoardData_(b.id), who));
      if (host ? !deploymentOwner : savingPad ? !MyPadCore.isOwner(current, who) : !canImport())
        MyPadCore.fail('FORBIDDEN','請由擁有者管理備份。');
      const prefix = 'MYPAD_VAULT_' + input.scope + '_' + hash_(who.sub) + '_';
      if(input.action==='check'){
        const refDates=Object.entries(props.getProperties()).filter(([k])=>k.startsWith(prefix))
          .map(([,raw])=>JSON.parse(raw)).filter(ref=>ref.ready).map(ref=>ref.date);
        const file=storageMeta_(requireConfig_().MYPAD_DATA_ID);
        return {at:Math.max(0,...refDates),drive:!!file?.id,version:MP.VERSION};
      }
      if (input.action === 'list') {
        const all = props.getProperties();
        return {files: Object.keys(all).filter(k => k.startsWith(prefix)).map(k => {
          const ref = JSON.parse(all[k]);
          return ref.ready && {id:k.slice(prefix.length), name:ref.name, date:ref.date};
        }).filter(Boolean).sort((a,b) => b.date - a.date)};
      }
      // 預演只讀經簽入者本人索引的備份，不建立工作、看板或檔案。
      if (input.action === 'preview') {
        if (!/^[a-f0-9]{64}$/.test(input.source) || typeof input.source!=='string')
          MyPadCore.fail('INVALID_INPUT','請選擇備份。');
        const copy=vaultRead_(props,prefix+input.source);
        if(!copy?.result || !copy.items.length || (!host && copy.items.length!==1))
          MyPadCore.fail('NOT_FOUND','沒有已完成的備份。');
        if(boardEntries_().length+copy.items.length>49)MyPadCore.fail('BOARD_LIMIT','看板容量不足，原資料保留。');
        const {index,offset}=input;
        if(!Number.isSafeInteger(index)||index<0||!copy.items[index]||!Number.isSafeInteger(offset)||offset<0)
          MyPadCore.fail('INVALID_INPUT','無法核對備份進度。');
        const item=copy.items[index], raw=storageRead_(item.targetDataId);
        if(!item.digest||hash_(raw)!==item.digest)MyPadCore.fail('FILE_INTEGRITY','備份內容已變更。');
        const board=MyPadCore.checkBoard(JSON.parse(raw));
        if(!host&&!MyPadCore.isOwner(board,who))MyPadCore.fail('FORBIDDEN','限原擁有者使用。');
        const files=board.assets||[], end=Math.min(offset+10,files.length);
        if(offset>files.length)MyPadCore.fail('INVALID_INPUT','附件進度錯誤。');
        for(let i=offset;i<end;i++){
          const f=files[i], meta=f.fileId && storageMeta_(f.fileId,true);
          if(!meta?.md5Checksum||Number(meta.size)!==f.size||!meta.parents?.includes(item.folderId)||
             (f.md5&&meta.md5Checksum!==f.md5))
            MyPadCore.fail('FILE_INTEGRITY','第 '+(index+1)+' 個看板的第 '+(i+1)+' 個附件缺漏或已變更。');
        }
        return {total:copy.items.length, checked:end,
          summary:end===files.length?{boards:1,posts:board.posts.length,
            comments:board.posts.reduce((n,p)=>n+(p.comments?.length||0),0),files:files.length}:null,
          cursor:end<files.length?{index,offset:end}:index+1<copy.items.length?{index:index+1,offset:0}:null};
      }
      const label = host && !restore ? serverLabel_(input.label) : '';
      const key = (restore ? 'IMPORT_' : '') + prefix + input.id;
      let job = vaultRead_(props, key);
      if (job && ((job.label || '') !== label || job.scope !== scope || job.source !== (restore ? input.source : '')))
        MyPadCore.fail('OPERATION_CONFLICT','操作內容已變更。');
      if (job?.result) return job.result;
      if (!job) {
        let items, folder, name;
        if (restore) {
          if (typeof input.source !== 'string' || !/^[a-f0-9]{64}$/.test(input.source))
            MyPadCore.fail('INVALID_INPUT','請選擇備份。');
          const copy = vaultRead_(props, prefix + input.source);
          if (!copy?.result || !copy.items.length || (!host && copy.items.length !== 1))
            MyPadCore.fail('NOT_FOUND','備份不存在或尚未完成。');
          if (boardEntries_().length + copy.items.length > 49)
            MyPadCore.fail('BOARD_LIMIT','看板數量不足以另存此備份，原看板保留。');
          folder = props.getProperty('MYPAD_ROOT_ID');
          name = copy.name;
          items = copy.items.map(x => ({file:x.targetDataId, digest:x.digest, deleted:x.deleted}));
        } else {
          const root = vaultDir_(props, 'root', 'MyPad');
          const parent = vaultDir_(props, root, host ? 'Server' : 'Pad');
          const day = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMdd');
          name = vaultName_(props, parent, host ? (label ? label + '-' : '') + 'MyPad-' + day : vaultPrefix_(current.title, day));
          folder = makeDriveFile_({name, mimeType:'application/vnd.google-apps.folder', parents:[parent]}).id;
          const entries = host ? [{...boardState_(''),id:''}, ...boardEntries_()] : [boardState_(scope)];
          items = entries.map(entry => {
            if (!['ready','deleted'].includes(entry.status)) MyPadCore.fail('BUSY','請等看板建立完成。');
            storageAssertWritable_(entry.id);
            return {file:entry.id ? entry.dataId : props.getProperty('MYPAD_DATA_ID'), deleted:entry.status === 'deleted'};
          });
        }
        const file = makeDriveFile_({name:restore ? '匯入紀錄.json' : '備份索引.json', mimeType:'application/json', parents:[folder]}).id;
        job = {file, folder, name, label, date:Date.now(), items, index:0, scope, source:restore ? input.source : ''};
        vaultWrite_(props, key, job);
      }
      const item = job.items[job.index];
      if (item) {
        const raw = storageRead_(item.file);
        if (item.digest && item.digest !== hash_(raw)) MyPadCore.fail('FILE_INTEGRITY','來源資料已變更，未完成匯入。');
        const board = MyPadCore.checkBoard(JSON.parse(raw));
        if (!host && !MyPadCore.isOwner(board, who)) MyPadCore.fail('FORBIDDEN','只有原擁有者可以操作。');
        if (!item.folderId) {
          const ids = storageIds_(2);
          Object.assign(item, {folderId:ids[0],targetDataId:ids[1],kind:'copy',id:Utilities.getUuid().replace(/-/g,'') + Utilities.getUuid().replace(/-/g,'')});
          vaultWrite_(props,key,job);
        }
        storageCreate_({id:item.folderId, name:board.title, mimeType:'application/vnd.google-apps.folder', parents:[job.folder]});
        if (!storageRead_(item.targetDataId, true)) {
          delete board.storage;
          if (restore && !host) { board.coTeachers = []; board.teacherRevision = 1; }
          storagePrepare_(item.id, item, board);
        }
        const step = storageAdvance_(item.id,item);
        if (step.done) {
          const text = storageRead_(item.targetDataId);
          const checked = MyPadCore.checkBoard(JSON.parse(text));
          item.digest = hash_(text);
          item.summary = { title:checked.title, sectionCount:checked.sections.length, postCount:checked.posts.length };
          job.index++;
          vaultWrite_(props, key, job);
        }
        if (job.index < job.items.length) return {more:true,done:job.index,total:job.items.length};
      }
      if (restore) {
        // 全部副本及其附件就緒才一次登錄。既有看板、網址及登入設定均不覆寫。
        const codes = new Set(boardJoinCodes_()), add = {};
        const missing = job.items.filter(x => !props.getProperty(MP_BOARD_META_PREFIX + x.id));
        if (boardEntries_().length + missing.length > 49) MyPadCore.fail('BOARD_LIMIT','可用看板數不足。');
        for (const x of missing) {
          let joinCode;
          do { joinCode = newJoinCode_(); } while (codes.has(joinCode));
          codes.add(joinCode);
          const entry = {id:x.id,folderId:x.folderId,dataId:x.targetDataId,joinCode,
            ...x.summary, createdAt:new Date().toISOString(), managementRevision:1, status:x.deleted?'deleted':'ready'};
          add[MP_BOARD_META_PREFIX + x.id] = JSON.stringify(entry);
          add['MYPAD_BOARD_' + x.id + '_MYPAD_JOIN_CODE'] = joinCode;
        }
        props.setProperties(add);
      }
      job.result = {boards:job.items.length, name:job.name, folder:job.folder};
      vaultWrite_(props, key, job);
      return job.result;
    });
  });
}
