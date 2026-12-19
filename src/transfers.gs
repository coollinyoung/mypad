/**
 * 【繁體中文註解版】大型附件的可續傳上傳與分塊下載
 * 單檔上限由共用規則決定。瀏覽器將資料分塊交給 Apps Script，伺服器再寫入 Drive resumable upload，不將整個 100 MB 檔案塞進一次 RPC。
 * 傳輸進度、擁有者與目的檔案綁定；上傳完成後查核大小與摘要才把附件標為 ready。遇到重試先查詢 Drive 已接受的位移。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
/* Private resumable Drive transfer. Session URLs and teacher credentials stay on the server. */
const MP_CHUNK_BYTES = 4 * 1024 * 1024,
  MP_INLINE_BYTES = 5 * 1024 * 1024;
/**
 * transferHeader_：以不區分大小寫的方式取得傳輸回應標頭。
 */
function transferHeader_(response, name) {
  const headers = response.getAllHeaders();
  const key = Object.keys(headers).find((k) => k.toLowerCase() === name.toLowerCase());
  return key ? String(headers[key]) : '';
}
/**
 * transferFetch_：向檔案傳輸服務發送請求並統一處理回應。
 */
function transferFetch_(url, options) {
  if (!/^https:\/\/www\.googleapis\.com\/upload\/drive\/v3\/files(?:\/[-\w]+)?\?/.test(url))
    MyPadCore.fail('UPLOAD_RETRY', '上傳連線不正確，請重新開始。');
  return UrlFetchApp.fetch(
    url,
    Object.assign({}, options, {
      headers: Object.assign({}, options.headers, {
        Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      }),
      muteHttpExceptions: true,
      followRedirects: false,
    }),
  );
}
/**
 * transferAsset_：查找此傳輸對應的附件，確認擁有者與狀態。
 */
function transferAsset_(b, identity, id) {
  MyPadCore.assertCanPost(b, identity);
  const a = (b.assets || []).find((x) => x.id === id);
  if (!a || a.ownerSub !== identity.sub || !a.transferMd5)
    MyPadCore.fail('FORBIDDEN', '目前無法繼續這個附件。');
  MyPadCore.checkMedia(b,identity,a);
  if (a.status !== 'ready')
    MyPadCore.requireInteraction(b, a.source === 'drive' ? 'drive' : 'uploads');
  return a;
}
/**
 * transferProgress_：整理已接收位移與總大小，供瀏覽器顯示進度。
 */
function transferProgress_(a) {
  return {
    done: a.status === 'ready',
    offset: a.status === 'ready' ? a.size : a.transfer?.offset || 0,
    size: a.size,
    ...(a.status === 'ready' ? { asset: MyPadCore.publicAsset(a) } : {}),
  };
}
/**
 * finishTransfer_ — 完整檔案驗證通過後才轉為 ready 並保存附件資料，避免貼文引用尚未完成或大小不符的檔案。
 */
function finishTransfer_(b, a) {
  const meta = JSON.parse(
    drive_(
      'drive/v3/files/' + encodeURIComponent(a.fileId) + '?fields=id,size,md5Checksum',
    ).getContentText(),
  );
  if (
    Number(meta.size) !== a.size ||
    String(meta.md5Checksum || '').toLowerCase() !== a.transferMd5
  )
    MyPadCore.fail('FILE_INTEGRITY', '檔案校驗不一致，請重新選取原檔案後上傳。');
  a.status = 'ready';
  delete a.transfer;
  b.version++;
  writeBoard_(b);
  return transferProgress_(a);
}
/**
 * acceptTransferResponse_：解讀 Drive 續傳回應，確認已保存位移或完成狀態。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function acceptTransferResponse_(b, a, r) {
  const status = r.getResponseCode();
  if (status === 200 || status === 201) return finishTransfer_(b, a);
  if (status === 404 || status === 410) {
    delete a.transfer;
    writeBoard_(b);
    MyPadCore.fail('UPLOAD_EXPIRED', '上傳連線已過期，請按發布重新開始。');
  }
  if (status !== 308)
    MyPadCore.fail(
      status === 403 || status === 429 ? 'DRIVE_LIMIT' : 'UPLOAD_RETRY',
      'Drive 尚未確認傳輸，請保留草稿重試；若持續失敗，請老師檢查容量與配額。',
    );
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
    MyPadCore.fail('UPLOAD_RETRY', 'Drive 回傳的進度不正確，請稍後重試。');
  a.transfer.offset = offset;
  return transferProgress_(a);
}
/**
 * probeTransfer_ — 詢問 Drive resumable session 實際收到的位元組範圍，解決網路中斷後不知道上一塊是否成功的情況。
 */
function probeTransfer_(b, a) {
  // 連線失敗時 Google 可能已收下這段資料。先查對方確認的進度，才能判斷下一次從哪個位元組開始。
  return acceptTransferResponse_(
    b,
    a,
    transferFetch_(a.transfer.url, {
      method: 'put',
      headers: { 'Content-Range': 'bytes */' + a.size },
      payload: '',
    }),
  );
}
/**
 * beginTransfer_：建立可接續的傳輸工作並綁定帳號與目的看板。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function beginTransfer_(identity, input, source, importFileId) {
  const meta = MyPadCore.fileMetadata(input),
    checksum = String(input.md5 || '').toLowerCase();
  if (!/^[a-f0-9]{32}$/.test(checksum)) MyPadCore.fail('INVALID_FILE', '檔案校驗資料不正確。');
  return locked_(() => {
    const b = readBoard_();
    MyPadCore.assertCanPost(b, identity);
    b.assets = b.assets || [];
    let a = b.assets.find((x) => x.id === meta.id);
    const signature = hash_(
      JSON.stringify([meta.name, meta.mime, meta.size, checksum, source, importFileId || null]),
    );
    if (a) {
      if (a.ownerSub !== identity.sub || a.fingerprint !== signature)
        MyPadCore.fail('FILE_CONFLICT', '附件識別碼重複或檔案已變更。');
      if (a.status === 'ready') return transferProgress_(a);
    }
    MyPadCore.requireInteraction(b, source === 'drive' ? 'drive' : 'uploads');
    MyPadCore.checkMedia(b,identity,meta,!a);
    if (!a) {
      const pending = b.assets.filter(
        (x) => x.ownerSub === identity.sub && x.source !== 'background' && !x.postId,
      );
      if (b.assets.length >= 2000 || pending.length >= MyPadCore.MAX_ALBUM_ITEMS)
        MyPadCore.fail('FILE_LIMIT', '尚未發布的附件較多，請先發布既有草稿或聯絡老師。');
      if (pending.reduce((n, x) => n + x.size, 0) + meta.size > 1024 * 1024 * 1024)
        MyPadCore.fail('FILE_SIZE', '尚未發布的附件合計最多 1 GB。');
      const ids = JSON.parse(
        drive_('drive/v3/files/generateIds?count=1&space=drive&type=files').getContentText(),
      );
      a = Object.assign({}, meta, {
        fileId: ids.ids[0],
        ownerSub: identity.sub,
        status: 'uploading',
        fingerprint: signature,
        transferMd5: checksum,
        source,
        importFileId: importFileId || null,
        createdAt: new Date().toISOString(),
      });
      b.assets.push(a);
      writeBoard_(b);
    }
    if (a.transfer) {
      try {
        return probeTransfer_(b, a);
      } catch (e) {
        if (e.code !== 'UPLOAD_EXPIRED') throw e;
      }
    }
    const create = UrlFetchApp.fetch(
      'https://www.googleapis.com/drive/v3/files?fields=id&ignoreDefaultVisibility=true',
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({
          id: a.fileId,
          name: a.name,
          mimeType: a.mime,
          parents: [boardFolder_()],
        }),
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true,
      },
    );
    if (![200, 201, 409].includes(create.getResponseCode()))
      MyPadCore.fail('DRIVE_ERROR', '附件尚未完成建立，請保留草稿重試。');
    const r = transferFetch_(
      'https://www.googleapis.com/upload/drive/v3/files/' +
        encodeURIComponent(a.fileId) +
        '?uploadType=resumable',
      {
        method: 'patch',
        contentType: 'application/json',
        payload: '{}',
        headers: { 'X-Upload-Content-Type': a.mime, 'X-Upload-Content-Length': String(a.size) },
      },
    );
    const url = transferHeader_(r, 'Location');
    if (
      r.getResponseCode() !== 200 ||
      !/^https:\/\/www\.googleapis\.com\/upload\/drive\/v3\/files(?:\/[-\w]+)?\?/.test(url)
    )
      MyPadCore.fail('DRIVE_ERROR', '尚未建立上傳連線，請稍後重試。');
    a.transfer = { url, offset: 0 };
    writeBoard_(b);
    return transferProgress_(a);
  });
}
/**
 * beginAttachmentUpload — 建立與登入者、看板及附件中繼資料綁定的可續傳工作，回傳前端後續分塊需要的識別資訊。
 */
function beginAttachmentUpload(token, input) {
  return rpc_(() =>
    beginTransfer_(session_(token), input, input?.source === 'camera' ? 'camera' : 'upload'),
  );
}
/**
 * sendTransferChunk_：提交目前區塊，失敗重試時核對 Drive 已接收位移。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function sendTransferChunk_(b, a, offset, bytes) {
  if (!offset) MyPadCore.checkHeader(a,bytes);
  // 本機已送出的長度不等於遠端已保存的長度。確認回覆後才可更新傳輸紀錄。
  const expected = Math.min(MP_CHUNK_BYTES, a.size - offset);
  if (bytes.length !== expected) MyPadCore.fail('INVALID_FILE', '分段檔案大小不正確。');
  const r = transferFetch_(a.transfer.url, {
    method: 'put',
    contentType: a.mime,
    headers: {
      'Content-Range': 'bytes ' + offset + '-' + (offset + bytes.length - 1) + '/' + a.size,
    },
    payload: Utilities.newBlob(bytes, a.mime, a.name),
  });
  const result = acceptTransferResponse_(b, a, r);
  if (!result.done) {
    if (result.offset < offset || result.offset > offset + bytes.length)
      MyPadCore.fail('UPLOAD_RETRY', '上傳進度不一致，請重試。');
    writeBoard_(b);
  }
  return result;
}
/**
 * uploadAttachmentChunk — 檢查目前上傳工作及位移後送出一塊；以 Drive 確認的進度為準，不直接相信瀏覽器說已上傳多少。
 */
function uploadAttachmentChunk(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    if (
      !input ||
      !Number.isInteger(input.offset) ||
      input.offset < 0 ||
      input.offset % 262144 ||
      typeof input.base64 !== 'string' ||
      !input.base64.length ||
      input.base64.length % 4 ||
      input.base64.length > Math.ceil(MP_CHUNK_BYTES / 3) * 4 ||
      !/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64)
    )
      MyPadCore.fail('INVALID_FILE', '分段檔案內容不正確。');
    return locked_(() => {
      const b = readBoard_(),
        a = transferAsset_(b, identity, input.id);
      if (a.source === 'drive') MyPadCore.fail('FORBIDDEN', 'Drive 匯入不接受其他檔案內容。');
      if (a.status === 'ready') return transferProgress_(a);
      if (!a.transfer) MyPadCore.fail('UPLOAD_EXPIRED', '請按發布重新開始上傳。');
      const p = probeTransfer_(b, a);
      if (p.done || p.offset !== input.offset) return p;
      return sendTransferChunk_(b, a, input.offset, Utilities.base64Decode(input.base64));
    });
  });
}
/**
 * rangedBytes_：讀取指定範圍的檔案位元組。
 */
function rangedBytes_(r, offset, size) {
  const expected = Math.min(MP_CHUNK_BYTES, size - offset),
    bytes = r.getBlob().getBytes(),
    status = r.getResponseCode();
  if (status === 401) MyPadCore.fail('DRIVE_CONNECT', 'Drive 授權已過期，請重新連接。');
  if (status !== 206 && !(status === 200 && offset === 0 && size <= MP_CHUNK_BYTES))
    MyPadCore.fail('DRIVE_ERROR', '無法分段讀取附件，請稍後重試。');
  if (
    status === 206 &&
    transferHeader_(r, 'Content-Range') !==
      'bytes ' + offset + '-' + (offset + expected - 1) + '/' + size
  )
    MyPadCore.fail('FILE_INTEGRITY', '附件內容已變更或讀取範圍不正確。');
  if (bytes.length !== expected) MyPadCore.fail('FILE_INTEGRITY', '附件讀取不完整，請重試。');
  return bytes;
}
/**
 * beginDriveImport — 以投稿者的 Drive 授權取得所選檔案，準備匯入老師的獨立資料夾；Google 原生文件依匯出格式處理。
 */
function beginDriveImport(token, input) {
  return rpc_(() => {
    const identity = session_(token),
      b = readBoard_();
    MyPadCore.assertCanPost(b, identity);
    MyPadCore.requireInteraction(b, 'drive');
    const grant = driveGrant_(token, identity);
    if (!input || !/^[-\w]{10,200}$/.test(input.fileId || ''))
      MyPadCore.fail('INVALID_FILE', 'Drive 檔案識別碼不正確。');
    const meta = JSON.parse(
      userDrive_(
        grant,
        'files/' +
          encodeURIComponent(input.fileId) +
          '?fields=id,name,mimeType,size,md5Checksum,capabilities(canDownload),trashed',
      ).getContentText(),
    );
    if (meta.trashed || meta.capabilities?.canDownload === false)
      MyPadCore.fail('DRIVE_IMPORT', '這個檔案無法下載。');
    if (
      String(meta.mimeType).startsWith('application/vnd.google-apps.') ||
      Number(meta.size) <= MP_INLINE_BYTES
    ) {
      const r = importDriveAttachment(token, input);
      if (!r.ok) MyPadCore.fail(r.error.code, r.error.message);
      return { done: true, asset: r.value };
    }
    return beginTransfer_(
      identity,
      {
        id: input.id,
        name: meta.name,
        mime: meta.mimeType,
        size: Number(meta.size),
        md5: meta.md5Checksum,
      },
      'drive',
      input.fileId,
    );
  });
}
/**
 * importDriveAttachmentChunk：處理一段 Drive 匯入資料並更新續傳進度。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 */
function importDriveAttachmentChunk(token, input) {
  return rpc_(() => {
    const identity = session_(token),
      grant = driveGrant_(token, identity);
    return locked_(() => {
      const b = readBoard_(),
        a = transferAsset_(b, identity, input?.id);
      if (a.source !== 'drive' || !a.importFileId)
        MyPadCore.fail('FORBIDDEN', '這不是 Drive 匯入附件。');
      if (a.status === 'ready') return transferProgress_(a);
      if (!a.transfer) MyPadCore.fail('UPLOAD_EXPIRED', '請按發布重新開始匯入。');
      const p = probeTransfer_(b, a);
      if (p.done) return p;
      const offset = p.offset,
        end = Math.min(offset + MP_CHUNK_BYTES, a.size) - 1;
      const r = UrlFetchApp.fetch(
        'https://www.googleapis.com/drive/v3/files/' +
          encodeURIComponent(a.importFileId) +
          '?alt=media',
        {
          headers: {
            Authorization: 'Bearer ' + grant.accessToken,
            Range: 'bytes=' + offset + '-' + end,
          },
          muteHttpExceptions: true,
          followRedirects: false,
        },
      );
      return sendTransferChunk_(b, a, offset, rangedBytes_(r, offset, a.size));
    });
  });
}
/**
 * readableAttachment_：核對附件所屬貼文的可見性與下載資格。
 */
function readableAttachment_(identity, postId, assetId, stream=false) {
  // 分段下載也必須檢查當下是否能閱讀原貼文，不能把知道附件 ID 視為持有下載權。
  const b = readBoard_(),
    post = b.posts.find((p) => p.id === postId);
  if (
    !post ||
    !MyPadCore.canReadPost(b, identity, post) ||
    !(post.attachments || []).some((a) => a.id === assetId)
  )
    MyPadCore.fail('FORBIDDEN', '目前無法查看這個附件。');
  const a = (b.assets || []).find(
    (a) => a.id === assetId && a.status === 'ready' && a.postId === post.id,
  );
  if (!a) MyPadCore.fail('NOT_FOUND', '附件不存在或尚未保存。');
  MyPadCore.readMedia(b,identity,a,stream);
  return a;
}
/**
 * getAttachmentChunk — 再次核對貼文可見性，依範圍讀取私人附件；回傳分塊而非暴露教師的 Drive token。
 */
function getAttachmentChunk(token, postId, assetId, offset, mode) {
  return rpc_(() => {
    const asset = readableAttachment_(session_(token), postId, assetId, mode==='play');
    if (!Number.isInteger(offset) || offset < 0 || offset >= asset.size || offset % MP_CHUNK_BYTES)
      MyPadCore.fail('INVALID_FILE', '附件讀取範圍不正確。');
    const r = drive_('drive/v3/files/' + encodeURIComponent(asset.fileId) + '?alt=media', {
      headers: {
        Range: 'bytes=' + offset + '-' + (Math.min(offset + MP_CHUNK_BYTES, asset.size) - 1),
      },
      followRedirects: false,
    });
    return {
      offset,
      size: asset.size,
      base64: Utilities.base64Encode(rangedBytes_(r, offset, asset.size)),
    };
  });
}
