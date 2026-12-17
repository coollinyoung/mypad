/**
 * 【繁體中文註解版】每個看板獨立 Drive 資料夾、附件複製與舊資料遷移
 * Drive 檔案 ID 才是檔案身分；資料夾名稱只是方便老師辨識的顯示名稱。Script Properties 保存看板對應的資料夾與 board.json ID。
 * 大型複製分段完成並保存進度；新檔案驗證完成才切換引用。遷移失敗時保留原資料，不以刪除來源換取成功。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
// Board-owned storage v2. Legacy files are retained; active pointers change only after verification.
const MP_STORAGE_PREFIX = 'MYPAD_STORAGE_V2_';
/**
 * storageKey_：為每板資料夾與遷移狀態建立專屬設定鍵。
 */
function storageKey_(id) {
  return MP_STORAGE_PREFIX + (id || 'root');
}
/**
 * storageState_：讀取目前看板的儲存或遷移進度。
 */
function storageState_(id) {
  const raw = PropertiesService.getScriptProperties().getProperty(storageKey_(id));
  return raw ? JSON.parse(raw) : null;
}
/**
 * saveStorageState_：保存儲存作業進度，供下次請求接續。
 */
function saveStorageState_(id, state) {
  PropertiesService.getScriptProperties().setProperty(storageKey_(id), JSON.stringify(state));
}
/**
 * storageBoardId_：取得儲存操作的目標看板識別碼。
 */
function storageBoardId_() {
  return MP_BOARD_CONTEXT?.id || '';
}
/**
 * storageAssertWritable_：確認看板目前允許寫入，避免遷移中途產生不一致資料。
 */
function storageAssertWritable_(id) {
  const s = storageState_(id === undefined ? storageBoardId_() : id);
  if (s?.kind === 'migration' && s.phase === 'copying')
    MyPadCore.fail('STORAGE_MIGRATING', '老師正在整理此看板的資料夾，請保留草稿，完成後再保存。');
}
/**
 * storageLock_：以鎖定保護儲存或遷移狀態的更新。
 */
function storageLock_(fn) {
  const l = LockService.getScriptLock();
  if (!l.tryLock(1500)) MyPadCore.fail('BUSY', '目前有人正在保存，請稍後重試。');
  try {
    return fn();
  } finally {
    l.releaseLock();
  }
}
/**
 * storageIds_：收集看板資料、附件與背景引用的 Drive 識別碼。
 */
function storageIds_(count) {
  let ids = [];
  while (ids.length < count) {
    const n = Math.min(100, count - ids.length);
    ids = ids.concat(
      JSON.parse(
        drive_(
          'drive/v3/files/generateIds?count=' + n + '&space=drive&type=files',
        ).getContentText(),
      ).ids,
    );
  }
  return ids;
}
/**
 * storageMeta_：讀取檔案中判斷位置、容量或權限所需的中繼資料。
 */
function storageMeta_(id, optional) {
  const r = UrlFetchApp.fetch(
    'https://www.googleapis.com/drive/v3/files/' +
      encodeURIComponent(id) +
      '?fields=id,name,mimeType,parents,size,md5Checksum,trashed,appProperties',
    { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true },
  );
  if (optional && r.getResponseCode() === 404) return null;
  if (r.getResponseCode() !== 200)
    MyPadCore.fail(
      'STORAGE_FILE',
      '無法核對資料檔或附件，原資料仍保留。請檢查 Drive 權限、容量或稍後重試。',
    );
  const meta = JSON.parse(r.getContentText());
  if (meta.trashed) MyPadCore.fail('STORAGE_FILE', '附件位於 Drive 垃圾桶，請先還原後再整理。');
  return meta;
}
/**
 * storageCreate_ — 使用預先分配的 Drive ID 建立檔案並要求忽略網域預設可見性。若因重試已存在，仍讀回檔案核對類型與父資料夾，不能只看到 409 就當作成功。
 */
function storageCreate_(meta) {
  const r = UrlFetchApp.fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id&ignoreDefaultVisibility=true',
    {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(meta),
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true,
    },
  );
  if (![200, 201, 409].includes(r.getResponseCode()))
    MyPadCore.fail('DRIVE_ERROR', '獨立資料夾尚未完成建立，原資料保留，請重試。');
  const saved = storageMeta_(meta.id);
  if (saved.mimeType !== meta.mimeType || !(saved.parents || []).includes(meta.parents[0]))
    MyPadCore.fail('STORAGE_CONFLICT', '資料夾或檔案位置不一致，停止切換以保留原資料。');
}
/**
 * boardFolder_：取得目前看板的獨立 Drive 資料夾。
 */
function boardFolder_() {
  const id = storageBoardId_(),
    p = PropertiesService.getScriptProperties();
  let s = storageState_(id);
  if (s?.folderId && s.folderCreated) return s.folderId;
  if (!s) {
    s = { folderId: storageIds_(1)[0], phase: 'legacy', createdAt: new Date().toISOString() };
    saveStorageState_(id, s);
  }
  storageCreate_({
    id: s.folderId,
    name:
      'MyPad 看板 - ' +
      (MP_BOARD_CONTEXT?.title || '原始共學牆') +
      ' [' +
      (id ? id.slice(0, 8) : 'root') +
      ']',
    mimeType: 'application/vnd.google-apps.folder',
    parents: [p.getProperty('MYPAD_ROOT_ID')],
  });
  s.folderCreated = true;
  saveStorageState_(id, s);
  return s.folderId;
}
/**
 * storageRead_：讀取指定儲存項目的內容。
 */
function storageRead_(id, optional) {
  const r = UrlFetchApp.fetch(
    'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media',
    { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true },
  );
  if (optional && [200, 404].includes(r.getResponseCode()) && !r.getContentText()) return null;
  if (optional && r.getResponseCode() === 404) return null;
  if (r.getResponseCode() !== 200) MyPadCore.fail('DRIVE_ERROR', '無法讀取遷移進度，請稍後接續。');
  return r.getContentText();
}
/**
 * storageWrite_：寫入儲存項目，保留失敗時可恢復的狀態。
 */
function storageWrite_(id, board) {
  const text = JSON.stringify(board);
  if (text.length > MP.MAX_JSON * 2)
    MyPadCore.fail('PROTOTYPE_LIMIT', '看板與遷移紀錄超過可處理範圍。');
  drive_('upload/drive/v3/files/' + encodeURIComponent(id) + '?uploadType=media', {
    method: 'patch',
    contentType: 'application/json; charset=UTF-8',
    payload: text,
  });
}
/**
 * storagePrepare_ — 建立可恢復的複製／遷移計畫，記錄來源與目標檔案 ID。附件必須已完成上傳；尚未完成的傳輸不能當作可複製教材。
 */
function storagePrepare_(id, state, board) {
  // 移轉前保留原資料位置與進度。複製期間仍可能中斷，不能提早改變正式看板的讀取來源。
  storageCreate_({
    id: state.targetDataId,
    name: 'board.json',
    mimeType: 'application/json',
    parents: [state.folderId],
  });
  const existing = storageRead_(state.targetDataId, true);
  if (existing) return MyPadCore.checkBoard(JSON.parse(existing));
  if ((board.assets || []).some((a) => a.status !== 'ready'))
    MyPadCore.fail('UPLOAD_IN_PROGRESS', '此看板有尚未完成的附件，請先完成上傳，再整理資料夾。');
  const unique = [...new Set((board.assets || []).map((a) => a.fileId))];
  if (unique.some((id) => !id)) MyPadCore.fail('COPY_FILE', '附件識別資料不完整，原資料保留。');
  const ids = storageIds_(unique.length),
    plan = {
      job: state.targetDataId,
      files: unique.map((sourceId, i) => {
        const a = board.assets.find((a) => a.fileId === sourceId);
        return { sourceId, targetId: ids[i], name: a.name, size: a.size, done: false };
      }),
    };
  board._storagePlan = plan;
  storageWrite_(state.targetDataId, board);
  return board;
}
/**
 * storageCopyFile_ — 將來源附件實際複製到新看板資料夾，核對父層、大小、摘要及來源標記。禁止只把相同 fileId 填到兩個獨立看板。
 */
function storageCopyFile_(item, folderId) {
  const original = storageMeta_(item.sourceId);
  if (!original.md5Checksum || Number(original.size) !== item.size)
    MyPadCore.fail('FILE_INTEGRITY', '來源附件大小或校驗資料不一致，停止切換並保留原資料。');
  let copy = storageMeta_(item.targetId, true);
  if (!copy) {
    const r = UrlFetchApp.fetch(
      'https://www.googleapis.com/drive/v3/files/' +
        encodeURIComponent(item.sourceId) +
        '/copy?fields=id&ignoreDefaultVisibility=true',
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({
          id: item.targetId,
          name: item.name,
          parents: [folderId],
          appProperties: { mypadSource: item.sourceId },
        }),
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true,
      },
    );
    if (![200, 201, 409].includes(r.getResponseCode()))
      MyPadCore.fail('DRIVE_ERROR', '附件副本尚未確認保存，原檔保留；請接續同一筆操作。');
    copy = storageMeta_(item.targetId);
  }
  if (
    item.targetId === item.sourceId ||
    copy.md5Checksum !== original.md5Checksum ||
    copy.size !== original.size ||
    copy.appProperties?.mypadSource !== item.sourceId ||
    !(copy.parents || []).includes(folderId)
  )
    MyPadCore.fail('FILE_INTEGRITY', '附件副本未通過完整性檢查，尚未切換看板。');
  item.md5 = copy.md5Checksum;
  item.done = true;
}
/**
 * storageAdvance_ — 在每次執行的時間與件數上限內前進一段，並保存已完成進度。Apps Script 執行時間有限，呼叫端可用相同操作再續跑。
 */
function storageAdvance_(id, state) {
  // 一次只推進部分工作。重新接續要先檢查已處理的附件，避免超時後再建立一份相同檔案。
  const location = storageMeta_(state.targetDataId);
  if (!(location.parents || []).includes(state.folderId))
    MyPadCore.fail('STORAGE_CONFLICT', '新看板資料檔不在指定資料夾，未切換。');
  const board = MyPadCore.checkBoard(JSON.parse(storageRead_(state.targetDataId))),
    plan = board._storagePlan;
  if (!plan) {
    if (board.storage?.folderId !== state.folderId || board.storage?.schema !== 2)
      MyPadCore.fail('STORAGE_CONFLICT', '遷移資料格式不一致。');
    return { done: true, board };
  }
  if (plan.job !== state.targetDataId) MyPadCore.fail('STORAGE_CONFLICT', '遷移進度不一致。');
  const deadline = Date.now() + 12000;
  let processed = 0;
  for (const item of plan.files) {
    if (item.done) continue;
    storageCopyFile_(item, state.folderId);
    storageWrite_(state.targetDataId, board);
    if (++processed >= 3 || Date.now() >= deadline) break;
  }
  const done = plan.files.filter((f) => f.done).length;
  if (done !== plan.files.length) return { done: false, copied: done, total: plan.files.length };
  // Verification is also bounded, so boards with thousands of assets can resume safely.
  plan.verified = plan.verified || 0;
  let checked = 0;
  while (plan.verified < plan.files.length) {
    const item = plan.files[plan.verified],
      m = storageMeta_(item.targetId);
    if (
      m.md5Checksum !== item.md5 ||
      Number(m.size) !== item.size ||
      !(m.parents || []).includes(state.folderId)
    )
      MyPadCore.fail('FILE_INTEGRITY', '副本檢查失敗，請保留原檔並重試。');
    plan.verified++;
    if (++checked >= 10 || Date.now() >= deadline) break;
  }
  if (plan.verified < plan.files.length) {
    storageWrite_(state.targetDataId, board);
    return { done: false, copied: done, total: plan.files.length, phase: 'verify' };
  }
  for (const a of board.assets || []) {
    const item = plan.files.find((f) => f.sourceId === a.fileId);
    if (!item || a.size !== item.size) MyPadCore.fail('STORAGE_CONFLICT', '附件對照紀錄不完整。');
    a.fileId = item.targetId;
  }
  board.storage = {
    schema: 2,
    folderId: state.folderId,
    previousDataId: state.kind === 'migration' ? state.sourceDataId : null,
    completedAt: new Date().toISOString(),
    files: plan.files.map((f) => ({
      sourceId: f.sourceId,
      fileId: f.targetId,
      size: f.size,
      md5: f.md5,
    })),
  };
  delete board._storagePlan;
  if (JSON.stringify(board).length > MP.MAX_JSON)
    MyPadCore.fail('PROTOTYPE_LIMIT', '完整看板與檔案核對紀錄超過容量，原資料未切換。');
  storageWrite_(state.targetDataId, board);
  if (hash_(storageRead_(state.targetDataId)) !== hash_(JSON.stringify(board)))
    MyPadCore.fail('FILE_INTEGRITY', '看板資料尚未通過回讀檢查。');
  return { done: true, board, copied: done, total: plan.files.length };
}
/**
 * storageFinishMigration_ — 完成前再次確認原資料摘要未變；只有新附件與資料全部驗證後才切換看板指標，避免遷移期間的新作品遺失。
 */
function storageFinishMigration_(id, state, board) {
  // 核對完成才切換資料來源。若恢復原工作，要區分尚在複製和已切換但回應遺失的狀態。
  const p = PropertiesService.getScriptProperties(),
    current = id
      ? JSON.parse(p.getProperty(MP_BOARD_META_PREFIX + id)).dataId
      : p.getProperty('MYPAD_DATA_ID');
  if (current !== state.sourceDataId && current !== state.targetDataId)
    MyPadCore.fail('STORAGE_CONFLICT', '看板資料位置已變更，未覆寫現有設定。');
  if (current === state.sourceDataId && hash_(storageRead_(current)) !== state.sourceHash)
    MyPadCore.fail('STORAGE_CONFLICT', '整理期間來源資料已變更，未切換，原資料保留。');
  if (id) {
    const entry = JSON.parse(p.getProperty(MP_BOARD_META_PREFIX + id));
    entry.dataId = state.targetDataId;
    entry.folderId = state.folderId;
    p.setProperty(MP_BOARD_META_PREFIX + id, JSON.stringify(entry));
  } else p.setProperty('MYPAD_DATA_ID', state.targetDataId);
  state.phase = 'ready';
  state.completedAt = new Date().toISOString();
  saveStorageState_(id, state);
  invalidateSyncCache_(board, { ...requireConfig_(), MYPAD_DATA_ID: state.targetDataId });
  return {
    saved: true,
    done: true,
    boardId: id,
    folderUrl: 'https://drive.google.com/drive/folders/' + state.folderId,
    oldFilesRetained: true,
  };
}
/**
 * migrateBoardStorage：教師啟動或接續既有看板資料的獨立資料夾遷移。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function migrateBoardStorage(token, input) {
  return rpc_(() => {
    const identity = session_(token),
      p = PropertiesService.getScriptProperties(),
      id = input?.boardId;
    requireManagedBoard_(
      typeof id === 'string' && (!id || /^[a-f0-9]{64}$/.test(id)) ? id : storageBoardId_(),
      identity,
    );
    if (typeof id !== 'string' || (id && !/^[a-f0-9]{64}$/.test(id)))
      MyPadCore.fail('INVALID_INPUT', '請從我的看板選擇看板。');
    return storageLock_(() => {
      const previous = MP_BOARD_CONTEXT;
      try {
        MP_BOARD_CONTEXT = id ? registeredBoard_(id, true) : null;
        let state = storageState_(id);
        if (state?.phase === 'ready')
          return {
            saved: true,
            done: true,
            boardId: id,
            folderUrl: 'https://drive.google.com/drive/folders/' + state.folderId,
            oldFilesRetained: true,
          };
        if (!state || state.phase === 'legacy') {
          const config = requireConfig_(),
            text = storageRead_(config.MYPAD_DATA_ID),
            board = MyPadCore.checkBoard(JSON.parse(text));
          MyPadCore.requireTeacher(board, identity);
          if ((board.assets || []).some((a) => a.status !== 'ready'))
            MyPadCore.fail(
              'UPLOAD_IN_PROGRESS',
              '此看板有尚未完成的附件，請先完成上傳，再整理資料夾。',
            );
          const folderId = boardFolder_();
          state = {
            ...storageState_(id),
            kind: 'migration',
            phase: 'copying',
            sourceDataId: config.MYPAD_DATA_ID,
            sourceHash: hash_(text),
            targetDataId: storageIds_(1)[0],
            folderId,
          };
          saveStorageState_(id, state);
        }
        let draft = storageRead_(state.targetDataId, true);
        if (!draft) {
          const text = storageRead_(state.sourceDataId);
          if (hash_(text) !== state.sourceHash)
            MyPadCore.fail('STORAGE_CONFLICT', '來源資料已變更，未切換。');
          storagePrepare_(id, state, MyPadCore.checkBoard(JSON.parse(text)));
        }
        const step = storageAdvance_(id, state);
        return step.done
          ? storageFinishMigration_(id, state, step.board)
          : { saved: false, done: false, boardId: id, copied: step.copied, total: step.total };
      } finally {
        MP_BOARD_CONTEXT = previous;
      }
    });
  });
}
// Owner-only editor entry point for upgrades; bounded work, rerunnable without deleting sources.
/**
 * migrateMyPadFolders — 教師在編輯器執行的舊資料升級工具。分段遷移到每板獨立資料夾；原資料保留，重複執行可接續而非重新清空。
 */
function migrateMyPadFolders() {
  const active = Session.getActiveUser().getEmail();
  if (!active || active !== Session.getEffectiveUser().getEmail())
    throw Error('請由專案擁有者在 Apps Script 編輯器執行。');
  const token = random_(),
    key = 'session:' + hash_(token);
  cache_().put(
    key,
    JSON.stringify({ identity: { sub: requireConfig_().MYPAD_OWNER_SUB }, expires: now_() + 360 }),
    360,
  );
  try {
    const ids = [
        '',
        ...boardEntries_()
          .filter((e) => ['ready', 'deleted'].includes(e.status))
          .map((e) => e.id),
      ],
      deadline = Date.now() + 230000;
    for (const id of ids) {
      let r;
      do {
        r = migrateBoardStorage(token, { boardId: id });
        console.log(JSON.stringify(r));
        if (!r.ok) throw Error(r.error.message);
        if (Date.now() > deadline)
          return { done: false, resume: '再次執行 migrateMyPadFolders 接續。' };
      } while (!r.value.done);
    }
    return { done: true, boards: ids.length, oldFilesRetained: true };
  } finally {
    cache_().remove(key);
  }
}
// Abandon only the unfinished pointer switch; keep every source and partial copy.
/**
 * cancelBoardStorageMigration：取消未完成的遷移，避免刪除原始看板資料。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function cancelBoardStorageMigration(token, input) {
  return rpc_(() => {
    const p = PropertiesService.getScriptProperties(),
      identity = session_(token);
    requireManagedBoard_(
      typeof input?.boardId === 'string' && (!input.boardId || /^[a-f0-9]{64}$/.test(input.boardId))
        ? input.boardId
        : storageBoardId_(),
      identity,
    );
    const id = input?.boardId;
    if (typeof id !== 'string' || (id && !/^[a-f0-9]{64}$/.test(id)))
      MyPadCore.fail('INVALID_INPUT', '看板識別資料不正確。');
    return storageLock_(() => {
      if (id) registeredBoard_(id, true);
      const state = storageState_(id);
      if (
        !state ||
        state.kind !== 'migration' ||
        state.phase === 'ready' ||
        state.phase === 'legacy'
      )
        return { saved: true };
      const current = id
        ? JSON.parse(p.getProperty(MP_BOARD_META_PREFIX + id)).dataId
        : p.getProperty('MYPAD_DATA_ID');
      if (current !== state.sourceDataId)
        MyPadCore.fail('STORAGE_CONFLICT', '資料已完成切換，請接續整理以確認完成。');
      state.phase = 'legacy';
      state.abandonedTargetId = state.targetDataId;
      saveStorageState_(id, state);
      return { saved: true, originalActive: true, partialCopiesRetained: true };
    });
  });
}
/**
 * storageCanonical_：建立穩定的資料表示以核對遷移前後內容。
 */
function storageCanonical_(value) {
  if (Array.isArray(value)) return value.map(storageCanonical_);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, storageCanonical_(value[k])]),
    );
  return value;
}
/**
 * verifyMyPadFolders — 檢查各看板資料夾與附件歸屬，確認獨立看板不共用同一份實體附件。這是檢核工具，不是刪除工具。
 */
function verifyMyPadFolders() {
  // 資料夾名稱可以改動或重複。確認移轉結果時要核對檔案內容與實際引用，不能只比較名稱。
  const active = Session.getActiveUser().getEmail();
  if (!active || active !== Session.getEffectiveUser().getEmail())
    throw Error('請由專案擁有者在 Apps Script 編輯器執行。');
  const p = PropertiesService.getScriptProperties(),
    entries = [
      { id: '', dataId: p.getProperty('MYPAD_DATA_ID') },
      ...boardEntries_().filter((e) => ['ready', 'deleted'].includes(e.status)),
    ],
    used = new Map(),
    report = [];
  for (const entry of entries) {
    const state = storageState_(entry.id);
    if (state?.phase !== 'ready') throw Error('看板尚未整理完成：' + entry.id);
    const b = MyPadCore.checkBoard(JSON.parse(storageRead_(entry.dataId))),
      data = storageMeta_(entry.dataId);
    if (!(data.parents || []).includes(state.folderId)) throw Error('資料檔不在獨立資料夾。');
    let bytes = 0;
    const unique = new Set();
    for (const a of b.assets || []) {
      const m = storageMeta_(a.fileId),
        manifest = b.storage?.files?.find((f) => f.fileId === a.fileId);
      if (
        !(m.parents || []).includes(state.folderId) ||
        Number(m.size) !== a.size ||
        (manifest && m.md5Checksum !== manifest.md5)
      )
        throw Error('附件完整性或資料夾檢查失敗。');
      if (used.has(a.fileId) && used.get(a.fileId) !== entry.id)
        throw Error('不同看板仍共用附件。');
      used.set(a.fileId, entry.id);
      if (!unique.has(a.fileId)) {
        bytes += Number(m.size);
        unique.add(a.fileId);
      }
    }
    let originalPreserved = null,
      contentPreserved = null;
    if (state.kind === 'migration') {
      const original = storageRead_(state.sourceDataId);
      originalPreserved = hash_(original) === state.sourceHash;
      const normalized = JSON.parse(JSON.stringify(b)),
        old = JSON.parse(original);
      for (const a of normalized.assets || []) {
        const f = b.storage.files.find((f) => f.fileId === a.fileId);
        if (!f) throw Error('原檔對照缺漏。');
        a.fileId = f.sourceId;
      }
      if (old.storage) normalized.storage = old.storage;
      else delete normalized.storage;
      contentPreserved =
        JSON.stringify(storageCanonical_(normalized)) === JSON.stringify(storageCanonical_(old));
      if (!originalPreserved || !contentPreserved) throw Error('遷移前後內容或備份比對不一致。');
    }
    const row = {
      boardId: entry.id,
      title: b.title,
      folderId: state.folderId,
      dataId: entry.dataId,
      sections: b.sections.length,
      posts: b.posts.length,
      assets: unique.size,
      bytes,
      originalPreserved,
      contentPreserved,
    };
    report.push(row);
    console.log(JSON.stringify(row));
  }
  console.log(
    JSON.stringify({
      verified: true,
      boards: report.length,
      independentBinaryFiles: used.size,
      sharedAcrossBoards: 0,
    }),
  );
  return report;
}

/**
 * syncBoardFolderName_ — 看板更名後更新對應 Drive 資料夾名稱並讀回核對。若失敗，看板內容可能已保存，回報錯誤時應讓老師重試名稱同步而非丟掉資料。
 */
function syncBoardFolderName_(board) {
  const s = storageState_(storageBoardId_());
  if (!s?.folderId) return;
  const meta = storageMeta_(s.folderId);
  if (meta.name === board.title) return;
  drive_('drive/v3/files/' + encodeURIComponent(s.folderId) + '?fields=id', {
    method: 'patch',
    contentType: 'application/json',
    payload: JSON.stringify({ name: board.title }),
  });
  if (storageMeta_(s.folderId).name !== board.title)
    MyPadCore.fail('DRIVE_ERROR', '看板已保存，但資料夾名稱尚未同步，請重試儲存。');
}
