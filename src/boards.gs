/**
 * 【繁體中文註解版】多看板管理與 RPC 路由
 * 一個 Apps Script 部署可以管理多個共學牆，各自有資料夾、班級碼及教師名單。MP_BOARD_CONTEXT 只在一次同步 RPC 呼叫中暫時切換。
 * 新增、複製、刪除、還原都重新核對目標看板權限。刪除是標記狀態，並非把 Drive 檔案永久刪除。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.65 的應用程式行為。
 */
// Context is set for one RPC only. Callers can select a registered board, never a Drive file.
let MP_BOARD_CONTEXT = null;
const MP_BOARD_META_PREFIX = 'MYPAD_BOARD_META_',
  MP_BOARD_KEYS = ['MYPAD_DATA_ID', 'MYPAD_JOIN_CODE', 'MYPAD_JOIN_CODE_STATE'];
function scopedProps_() {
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
function boardEntries_() {
  const p = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(p)
    .filter((k) => k.startsWith(MP_BOARD_META_PREFIX))
    .map((k) => JSON.parse(p[k]));
}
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
function currentBoardURL_() {
  return boardURL_(MP_BOARD_CONTEXT?.id || '');
}
function boardJoinCodes_() {
  const p = PropertiesService.getScriptProperties().getProperties();
  return Object.entries(p)
    .filter(
      ([k]) => k === 'MYPAD_JOIN_CODE' || /^MYPAD_BOARD_[a-f0-9]{64}_MYPAD_JOIN_CODE$/.test(k),
    )
    .map(([, v]) => v)
    .concat(boardEntries_().map((e) => e.joinCode));
}
function uniqueBoardJoinCode_() {
  const used = new Set(boardJoinCodes_());
  for (let n = 0; n < 100; n++) {
    const code = newJoinCode_();
    if (!used.has(code)) return code;
  }
  MyPadCore.fail('BUSY', '暫時無法產生新代碼，請稍後重試。');
}
function syncBoardMetadata_(board) {
  if (!MP_BOARD_CONTEXT || MP_BOARD_CONTEXT.title === board.title) return;
  MP_BOARD_CONTEXT = { ...MP_BOARD_CONTEXT, title: board.title };
  PropertiesService.getScriptProperties().setProperty(
    MP_BOARD_META_PREFIX + MP_BOARD_CONTEXT.id,
    JSON.stringify(MP_BOARD_CONTEXT),
  );
}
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
function managedBoardData_(id) {
  const p = PropertiesService.getScriptProperties(),
    entry = id ? registeredBoard_(id, true) : null;
  return MyPadCore.checkBoard(
    JSON.parse(storageRead_(entry ? entry.dataId : p.getProperty('MYPAD_DATA_ID'))),
  );
}
function requireManagedBoard_(id, identity) {
  const b = managedBoardData_(id);
  MyPadCore.requireTeacher(b, identity);
  return b;
}
/**
 * listBoards — 逐板重新核對當前教師資格後列出可管理看板。知道某個 board ID 並不表示可列出或管理其內容。
 */
function listBoards(token) {
  return rpc_(() => {
    const identity = session_(token),
      p = PropertiesService.getScriptProperties(),
      isDeploymentOwner = identity.sub === p.getProperty('MYPAD_OWNER_SUB');
    const all = [
        { ...boardState_(''), id: '' },
        ...boardEntries_().filter((e) => ['ready', 'deleted'].includes(e.status)),
      ],
      visible = [];
    for (const entry of all) {
      const b = managedBoardData_(entry.id);
      if (!MyPadCore.isTeacher(b, identity)) continue;
      const state = storageState_(entry.id);
      visible.push({
        id: entry.id,
        title: b.title,
        description: b.description || '',
        isOwner: MyPadCore.isOwner(b, identity),
        createdAt: b.createdAt,
        sectionCount: b.sections.length,
        postCount: b.posts.filter((p) => !p.deletedAt).length,
        appearance: MyPadCore.publicAppearance(b),
        url: boardURL_(entry.id),
        revision: entry.managementRevision || 1,
        deleted: entry.status === 'deleted',
        storageReady: state?.phase === 'ready',
        folderUrl:
          isDeploymentOwner && state?.folderId
            ? 'https://drive.google.com/drive/folders/' + state.folderId
            : null,
      });
    }
    if (!visible.length) MyPadCore.fail('FORBIDDEN', '只有看板老師可以查看我的看板。');
    return {
      identity: { sub: identity.sub, name: identity.name, email: identity.email },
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
  return rpc_(() => {
    const identity = session_(token);
    if (typeof boardId !== 'string' || (boardId !== '' && !/^[a-f0-9]{64}$/.test(boardId)))
      MyPadCore.fail('INVALID_INPUT', '看板識別碼不正確。');
    const b = requireManagedBoard_(boardId, identity),
      a = MyPadCore.backgroundAsset(b);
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
function getCoTeachers(token) {
  return rpc_(() => {
    const identity = session_(token);
    return MyPadCore.teacherRoster(readBoard_(), identity);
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
        roster: MyPadCore.teacherRoster(b, identity),
        board: MyPadCore.publicBoard(b, identity),
      };
    });
  });
}
/**
 * boardRpc — 多看板 RPC 路由只接受白名單內的方法，暫時切到指定看板後呼叫，最後復原上下文。不允許使用者傳任意函式名稱執行伺服器程式。
 */
function boardRpc(boardId, name, args) {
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
          'deleteBoard',
          'restoreBoard',
          'createBlankBoard',
        ].includes(name),
      );
      const methods = {
        getBoardCardBackground,
        getActivitySchedules,
        setActivitySchedule,
        getPeerReviews,
        getStudentPeerReviews,
        createPeerReview,
        setPeerReviewOpen,
        submitPeerReview,
        setPostHighlight,
        getStudentGroups,
        manageStudentGroups,
        beginClassroomConnect,
        getClassroomRoster,
        listClassroomCourses,
        previewClassroomRoster,
        importClassroomRoster,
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
        beginAttachmentUpload,
        uploadAttachmentChunk,
        beginDriveImport,
        importDriveAttachmentChunk,
        getAttachmentChunk,
        copyBoard,
        listBoards,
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
function boardState_(id) {
  if (id) return registeredBoard_(id, true);
  const p = PropertiesService.getScriptProperties(),
    raw = p.getProperty('MYPAD_ROOT_BOARD_STATE');
  return raw ? JSON.parse(raw) : { id: '', status: 'ready', managementRevision: 1 };
}
function currentBoardDeleted_() {
  return boardState_(MP_BOARD_CONTEXT?.id || '').status === 'deleted';
}
function assertBoardActive_() {
  if (currentBoardDeleted_()) MyPadCore.fail('BOARD_DELETED', '老師已刪除此看板，目前無法開啟。');
}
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
function changeBoardState_(token, input, deleting) {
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
