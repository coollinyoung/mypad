/**
 * 【繁體中文註解版】私人課程附件匯出與獨立匯入
 * 教師才能讀取課程快照及分塊附件；匯入建立 preparing 看板，完成所有檔案驗證才設為可用。
 * 傳輸工作與教師及目標板綁定，失敗可接續；不覆寫或刪除目前看板。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
// Course sharing uses a separate, private staging board. Only the initiating
// teacher can upload into it; ordinary boardRpc cannot open a preparing board.
// Carry the complete typed manifest as JSON across google.script.run. This
// avoids host RPC conversion of optional nulls and nested empty collections.
function exportCourse(token) {
  return rpc_(() => JSON.stringify(MyPadCore.courseSnapshot(readBoard_(), session_(token))));
}
/**
 * getCourseFile：讀取課程分享包引用的檔案，核對教師及來源看板權限。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getCourseFile(token, assetId, offset) {
  return rpc_(() => {
    const identity = session_(token),
      b = readBoard_();
    MyPadCore.requireTeacher(b, identity);
    const a = (b.assets || []).find((a) => a.id === assetId && a.status === 'ready');
    if (
      !a ||
      !(
        MyPadCore.backgroundAsset(b)?.id === assetId ||
        b.posts.some((p) => !p.deletedAt && (p.attachments || []).some((x) => x.id === assetId))
      )
    )
      MyPadCore.fail('COURSE_FILE', '附件已變更，請重新匯出課程分享包。');
    if (!Number.isInteger(offset) || offset < 0 || offset >= a.size || offset % MP_CHUNK_BYTES)
      MyPadCore.fail('INVALID_FILE', '附件讀取範圍不正確。');
    const end = Math.min(offset + MP_CHUNK_BYTES, a.size) - 1,
      r = drive_('drive/v3/files/' + encodeURIComponent(a.fileId) + '?alt=media', {
        headers: { Range: 'bytes=' + offset + '-' + end },
      });
    return {
      size: a.size,
      offset,
      base64: Utilities.base64Encode(rangedBytes_(r, offset, a.size)),
    };
  });
}
/**
 * beginCourseImport：建立課程匯入作業，保留原看板並準備獨立目的資料夾。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function beginCourseImport(token, input) {
  return startCourseImport_(token, input, false);
}
function beginTeacherCourseImport(token, json) {
  return startCourseImport_(token, json, true);
}
// 只有伺服器入口能決定模式。私人課程與一般教材共用準備、分塊、校驗和最後發布。
function startCourseImport_(token, raw, full) {
  // 課程清單先通過驗證，再建立暫存匯入工作。沿用工作識別才能在中斷後接著傳送原教材。
  return rpc_(() => {
    const identity = session_(token);
    const input = full ? JSON.parse(raw) : raw;
    const sourceId = full && input?.sourceBoardId !== undefined ? input.sourceBoardId : storageBoardId_();
    const source = full ? teacherImportSource_(sourceId, identity) : readBoard_();
    MyPadCore.requireTeacher(source, identity);
    const kind = full ? 'teacher-import' : 'course-import';
    const m = full ? MyPadCore.validateTeacherCourse(input?.manifest) : MyPadCore.validateCourse(input?.manifest),
      op = MyPadCore.boardCopyInput({ ...input, baseVersion: 1 }),
      now = new Date().toISOString();
    // Build/validate content before creating anything in Drive.
    const fresh = full ? MyPadCore.restoreTeacherCourse(m, identity, op.title, now) : MyPadCore.buildCourseBoard(m, source, identity, op.operationId, op.title, now);
    if (JSON.stringify(fresh).length > MP.MAX_JSON - 300000)
      MyPadCore.fail('PROTOTYPE_LIMIT', '課程內容過多，請分成多個分享包。');
    return storageLock_(() => {
      if (full) teacherImportSource_(sourceId, identity);
      else MyPadCore.requireTeacher(readBoard_(), identity);
      const p = PropertiesService.getScriptProperties(),
        key = MP_BOARD_META_PREFIX + op.operationId;
      const signature = hash_(JSON.stringify([sourceId, identity.sub, op.title, m]));
      let entry = JSON.parse(p.getProperty(key) || 'null');
      if (entry) {
        if (
          entry.kind !== kind ||
          entry.signature !== signature ||
          entry.importer !== identity.sub
        )
          MyPadCore.fail('OPERATION_CONFLICT', '匯入內容不同，請接續原本的分享包。');
        if (entry.status === 'deleted')
          MyPadCore.fail('BOARD_DELETED', '此匯入看板已刪除，請先還原。');
        if (entry.status === 'ready') return boardResult_(entry);
      }
      if (!entry) {
        if (boardEntries_().length >= 49)
          MyPadCore.fail('BOARD_LIMIT', '目前最多保存 50 個看板（含已刪除及尚未完成的看板）。');
        const ids = storageIds_(2);
        entry = {
          id: op.operationId,
          kind,
          importer: identity.sub,
          sourceBoard: sourceId,
          signature,
          status: 'preparing',
          dataId: ids[1],
          folderId: ids[0],
          title: op.title,
          joinCode: uniqueBoardJoinCode_(),
          sectionCount: fresh.sections.length,
          postCount: fresh.posts.length,
          createdAt: now,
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
        const ids = storageIds_(fresh.assets.length);
        fresh.assets.forEach((a, i) => (a.fileId = ids[i]));
        fresh.storage = { schema: 2, folderId: entry.folderId };
        storageWrite_(entry.dataId, fresh);
      }
      return { saved: false, boardId: entry.id };
    });
  });
}
/**
 * courseEntry_：查找課程匯入作業與目前檔案項目。
 */
function courseEntry_(identity, id) {
  if (!/^[a-f0-9]{64}$/.test(id || '')) MyPadCore.fail('FORBIDDEN', '無法接續這個匯入作業。');
  const raw = PropertiesService.getScriptProperties().getProperty(MP_BOARD_META_PREFIX + id),
    entry = raw && JSON.parse(raw);
  if (
    !entry ||
    !['course-import','teacher-import'].includes(entry.kind) ||
    entry.importer !== identity.sub ||
    (entry.kind === 'course-import' && entry.sourceBoard !== storageBoardId_())
  )
    MyPadCore.fail('FORBIDDEN', '只有開始匯入的老師可以接續這個作業。');
  if (entry.kind === 'teacher-import') teacherImportSource_(entry.sourceBoard, identity);
  else MyPadCore.requireTeacher(readBoard_(), identity);
  if (entry.status === 'deleted') MyPadCore.fail('BOARD_DELETED', '此匯入看板已刪除。');
  return entry;
}
/**
 * courseProgress_：組合課程包的檔案傳輸進度。
 */
function courseProgress_(a) {
  return {
    done: a.status === 'ready',
    offset: a.status === 'ready' ? a.size : a.transfer?.offset || 0,
    size: a.size,
  };
}
/**
 * courseTransferResponse_：把檔案續傳狀態轉成前端可繼續操作的回應。
 */
function courseTransferResponse_(entry, b, a, r) {
  const status = r.getResponseCode();
  if (status === 200 || status === 201) {
    const meta = storageMeta_(a.fileId);
    if (
      Number(meta.size) !== a.size ||
      meta.md5Checksum !== a.transferMd5 ||
      !(meta.parents || []).includes(entry.folderId)
    ) {
      delete a.transfer;
      a.status = 'awaiting';
      storageWrite_(entry.dataId, b);
      MyPadCore.fail('FILE_INTEGRITY', '附件完整性檢查失敗，請重新選擇原分享包接續。');
    }
    if (a.source === 'background') {
      const bytes = drive_('drive/v3/files/' + encodeURIComponent(a.fileId) + '?alt=media')
        .getBlob()
        .getBytes();
      MyPadCore.validateBackground(a, bytes);
    }
    a.status = 'ready';
    delete a.transfer;
    storageWrite_(entry.dataId, b);
    return courseProgress_(a);
  }
  if (status === 404 || status === 410) {
    delete a.transfer;
    storageWrite_(entry.dataId, b);
    MyPadCore.fail('UPLOAD_EXPIRED', '傳輸已過期，請重新選擇同一個分享包接續。');
  }
  if (status !== 308)
    MyPadCore.fail('UPLOAD_RETRY', 'Drive 尚未確認傳輸，請接續同一個分享包重試。');
  const range = transferHeader_(r, 'Range'),
    match = range.match(/^bytes=0-(\d+)$/i),
    offset = match ? Number(match[1]) + 1 : 0;
  if (
    (range && !match) ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset >= a.size ||
    offset % 262144
  )
    MyPadCore.fail('UPLOAD_RETRY', '檔案傳輸進度不一致。');
  a.transfer.offset = offset;
  storageWrite_(entry.dataId, b);
  return courseProgress_(a);
}
/**
 * uploadCourseFile：接收課程包檔案區塊，核對大小、位移與內容摘要。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function uploadCourseFile(token, id, key, input) {
  return rpc_(() => {
    const identity = session_(token);
    return storageLock_(() => {
      const entry = courseEntry_(identity, id);
      if (entry.status !== 'preparing')
        MyPadCore.fail('COURSE_COMPLETE', '此看板已匯入完成，不接受修改。');
      const b = MyPadCore.checkBoard(JSON.parse(storageRead_(entry.dataId))),
        a = b.assets.find((a) => a.courseKey === key);
      if (!a) MyPadCore.fail('INVALID_FILE', '分享包中沒有這個附件。');
      if (a.status === 'ready') return courseProgress_(a);
      if (!input) {
        if (a.transfer) {
          try {
            return courseTransferResponse_(
              entry,
              b,
              a,
              transferFetch_(a.transfer.url, {
                method: 'put',
                headers: { 'Content-Range': 'bytes */' + a.size },
                payload: '',
              }),
            );
          } catch (e) {
            if (e.code !== 'UPLOAD_EXPIRED') throw e;
          }
        }
        storageCreate_({ id: a.fileId, name: a.name, mimeType: a.mime, parents: [entry.folderId] });
        const r = transferFetch_(
            'https://www.googleapis.com/upload/drive/v3/files/' +
              encodeURIComponent(a.fileId) +
              '?uploadType=resumable',
            {
              method: 'patch',
              contentType: 'application/json',
              payload: '{}',
              headers: {
                'X-Upload-Content-Type': a.mime,
                'X-Upload-Content-Length': String(a.size),
              },
            },
          ),
          url = transferHeader_(r, 'Location');
        if (
          r.getResponseCode() !== 200 ||
          !/^https:\/\/www\.googleapis\.com\/upload\/drive\/v3\/files(?:\/[-\w]+)?\?/.test(url)
        )
          MyPadCore.fail('DRIVE_ERROR', '尚未建立傳輸連線，請重試。');
        a.status = 'uploading';
        a.transfer = { url, offset: 0 };
        storageWrite_(entry.dataId, b);
        return courseProgress_(a);
      }
      const offset = input.offset;
      if (
        !Number.isInteger(offset) ||
        offset < 0 ||
        offset >= a.size ||
        offset % MP_CHUNK_BYTES ||
        typeof input.base64 !== 'string' ||
        input.base64.length > Math.ceil(MP_CHUNK_BYTES / 3) * 4 ||
        !input.base64.length ||
        input.base64.length % 4 ||
        !/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64)
      )
        MyPadCore.fail('INVALID_FILE', '檔案分段格式不正確。');
      if (!a.transfer) MyPadCore.fail('UPLOAD_EXPIRED', '請重新選取分享包接續。');
      const state = courseTransferResponse_(
        entry,
        b,
        a,
        transferFetch_(a.transfer.url, {
          method: 'put',
          headers: { 'Content-Range': 'bytes */' + a.size },
          payload: '',
        }),
      );
      if (state.done || state.offset !== offset) return state;
      const bytes = Utilities.base64Decode(input.base64);
      if (bytes.length !== Math.min(MP_CHUNK_BYTES, a.size - offset))
        MyPadCore.fail('INVALID_FILE', '檔案分段長度不正確。');
      return courseTransferResponse_(
        entry,
        b,
        a,
        transferFetch_(a.transfer.url, {
          method: 'put',
          contentType: a.mime,
          headers: {
            'Content-Range': 'bytes ' + offset + '-' + (offset + bytes.length - 1) + '/' + a.size,
          },
          payload: Utilities.newBlob(bytes, a.mime, a.name),
        }),
      );
    });
  });
}
/**
 * finishCourseImport：確認所有檔案完成後建立新課程，避免半成品看板被使用。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function finishCourseImport(token, id) {
  // 最後才將新看板交給授課教師。新增附件類型時要確認完成條件會涵蓋它，避免匯入後出現空白引用。
  return rpc_(() => {
    const identity = session_(token);
    return storageLock_(() => {
      const entry = courseEntry_(identity, id);
      if (entry.status === 'ready') return boardResult_(entry);
      const b = MyPadCore.checkBoard(JSON.parse(storageRead_(entry.dataId)));
      if (b.assets.some((a) => a.status !== 'ready'))
        MyPadCore.fail('COURSE_INCOMPLETE', '附件尚未完整上傳，尚未公開新看板。');
      const start = entry.verified || 0,
        end = Math.min(start + 10, b.assets.length);
      for (let i = start; i < end; i++) {
        const a = b.assets[i],
          meta = storageMeta_(a.fileId);
        if (
          meta.md5Checksum !== a.transferMd5 ||
          Number(meta.size) !== a.size ||
          !(meta.parents || []).includes(entry.folderId)
        )
          MyPadCore.fail('FILE_INTEGRITY', '附件驗證失敗，尚未公開新看板。');
      }
      entry.verified = end;
      PropertiesService.getScriptProperties().setProperty(
        MP_BOARD_META_PREFIX + id,
        JSON.stringify(entry),
      );
      if (end < b.assets.length) return { saved: false, verified: end, total: b.assets.length };
      if (b.storage?.folderId !== entry.folderId || b.title !== entry.title)
        MyPadCore.fail('FILE_INTEGRITY', '新看板資料核對失敗。');
      saveStorageState_(id, {
        phase: 'ready',
        folderId: entry.folderId,
        folderCreated: true,
        dataId: entry.dataId,
      });
      return finishBoardCopy_(entry);
    });
  });
}
