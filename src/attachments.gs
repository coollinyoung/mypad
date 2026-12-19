/**
 * 【繁體中文註解版】附件、背景圖片與 Google Picker 的服務端橋接
 * 瀏覽器使用附件的公開 id；真正的 Drive fileId 留在伺服器完整資料內。每次讀檔仍要確認目前身分能讀取對應貼文。
 * 本檔保留小檔／既有匯入路徑；大檔分塊傳輸請接著閱讀 transfers.gs。選取學生自己的 Drive 檔案時使用學生另行授權的 token。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
/* Attachments are private teacher-owned files. Every download rechecks post visibility. */
function uploadBoardBackground(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    MyPadCore.requireTeacher(readBoard_(), identity);
    if (
      !input ||
      typeof input.base64 !== 'string' ||
      input.base64.length % 4 ||
      input.base64.length > Math.ceil(MyPadCore.MAX_BACKGROUND_BYTES / 3) * 4 ||
      !/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64)
    )
      MyPadCore.fail('INVALID_IMAGE', '背景圖片內容不正確或超過 1 MB。');
    const bytes = Utilities.base64Decode(input.base64);
    MyPadCore.validateBackground(input, bytes);
    return saveAsset_(identity, input, bytes, 'background');
  });
}
/**
 * setBoardAppearance：核對教師身分與外觀版號後，保存名稱、說明、字型、貼文寬度及背景引用。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function setBoardAppearance(token, input) {
  // 外觀和背景檔分開傳送。先確認背景檔可供本看板使用，再以外觀版本處理不同分頁同時修改。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const b = readBoard_(),
        r = MyPadCore.setBoardAppearance(b, identity, input);
      if (r.changed) writeBoard_(b);
      syncBoardFolderName_(b);
      return { saved: true, board: MyPadCore.publicBoard(b, identity) };
    });
  });
}
/**
 * getBoardBackground：只讀取當前看板可見的背景圖片，不接受任意 Drive 檔案讀取要求。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getBoardBackground(token, assetId) {
  return rpc_(() => {
    const identity = session_(token),
      b = readBoardForSync_();
    MyPadCore.requireMember(b, identity);
    const a = MyPadCore.backgroundAsset(b);
    if (!a || a.id !== assetId) MyPadCore.fail('NOT_FOUND', '背景圖片已變更，請重新整理。');
    const bytes = drive_('drive/v3/files/' + encodeURIComponent(a.fileId) + '?alt=media')
      .getBlob()
      .getBytes();
    MyPadCore.validateBackground(a, bytes);
    return Object.assign(MyPadCore.publicAsset(a), { base64: Utilities.base64Encode(bytes) });
  });
}
/**
 * pickerSettings_：讀取並檢查此部署的 Google Picker 設定。
 */
function pickerSettings_() {
  const p = props_().getProperties();
  if (!p.GOOGLE_PICKER_API_KEY || !/^\d+$/.test(p.GOOGLE_PICKER_APP_ID || ''))
    MyPadCore.fail(
      'PICKER_SETUP',
      '老師尚未設定 Google Drive 選檔功能，請先使用上傳檔案或貼上連結。',
    );
  return { apiKey: p.GOOGLE_PICKER_API_KEY, appId: p.GOOGLE_PICKER_APP_ID };
}
/**
 * driveGrant_：取得目前身分另行授權的 Drive 存取資訊。
 */
function driveGrant_(token, identity) {
  const g = jsonCache_('drive:' + hash_(token));
  if (!g || g.sub !== identity.sub || g.expires <= now_())
    MyPadCore.fail('DRIVE_CONNECT', '請先連接目前帳號的 Google Drive。');
  return g;
}
/**
 * getDrivePickerConfig：向已授權的使用者提供開啟自己 Drive 選檔器所需的設定。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getDrivePickerConfig(token) {
  return rpc_(() => {
    const identity = session_(token);
    const b = readBoard_();
    MyPadCore.requireMember(b, identity);
    MyPadCore.requireInteraction(b, 'drive');
    const settings = pickerSettings_();
    try {
      const g = driveGrant_(token, identity);
      return Object.assign(settings, { connected: true, accessToken: g.accessToken });
    } catch (e) {
      if (e.code !== 'DRIVE_CONNECT') throw e;
      return { connected: false };
    }
  });
}
/**
 * assetFingerprint_：為附件內容建立摘要，用於辨識同一份檔案與重試。
 */
function assetFingerprint_(meta, bytes) {
  return hash_(
    JSON.stringify([
      meta.name,
      meta.mime,
      Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes)),
    ]),
  );
}
/**
 * saveAsset_：把完成的附件索引寫入看板，保存前仍需核對投稿身分。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function saveAsset_(identity, input, bytes, source) {
  // 檔案可能已寫入 Drive 但瀏覽器未收到回覆。重試時先辨識同一個上傳，再處理新增檔案。
  const meta = MyPadCore.fileMetadata(Object.assign({}, input, { size: bytes.length })),
    fingerprint = assetFingerprint_(meta, bytes);
  return locked_(() => {
    const b = readBoard_();
    MyPadCore.requireMember(b, identity);
    if (source === 'background') MyPadCore.requireTeacher(b, identity);
    b.assets = b.assets || [];
    let a = b.assets.find((x) => x.id === meta.id);
    if (a) {
      if (
        a.ownerSub !== identity.sub ||
        a.fingerprint !== fingerprint ||
        (a.source === 'background') !== (source === 'background')
      )
        MyPadCore.fail('FILE_CONFLICT', '附件識別碼重複或內容已變更。');
      if (a.status === 'ready') return MyPadCore.publicAsset(a);
    }
    MyPadCore.assertCanPost(b, identity);
    if (source !== 'background')
      MyPadCore.requireInteraction(b, source === 'drive' ? 'drive' : 'uploads');
    MyPadCore.checkMedia(b,identity,meta,!a);
    MyPadCore.checkHeader(meta,bytes);
    if (!a) {
      if (
        b.assets.length >= 2000 ||
        (source !== 'background' &&
          b.assets.filter(
            (x) => x.ownerSub === identity.sub && x.source !== 'background' && !x.postId,
          ).length >= MyPadCore.MAX_ALBUM_ITEMS)
      )
        MyPadCore.fail('FILE_LIMIT', '尚未發布的附件較多，請先發布既有草稿或聯絡老師。');
      if (
        source !== 'background' &&
        b.assets
          .filter((x) => x.ownerSub === identity.sub && x.source !== 'background' && !x.postId)
          .reduce((n, x) => n + x.size, 0) +
          meta.size >
          1024 * 1024 * 1024
      )
        MyPadCore.fail('FILE_SIZE', '尚未發布的附件合計最多 1 GB。');
      const ids = JSON.parse(
        drive_('drive/v3/files/generateIds?count=1&space=drive&type=files').getContentText(),
      );
      a = Object.assign({}, meta, {
        fileId: ids.ids[0],
        ownerSub: identity.sub,
        status: 'uploading',
        fingerprint,
        source: source || 'upload',
        createdAt: new Date().toISOString(),
      });
      if (source === 'background') a.backgroundTeacher = true;
      b.assets.push(a);
      b.version++;
      writeBoard_(b);
    }
    const metadata = { id: a.fileId, name: a.name, mimeType: a.mime, parents: [boardFolder_()] };
    const create = UrlFetchApp.fetch(
      'https://www.googleapis.com/drive/v3/files?fields=id&ignoreDefaultVisibility=true',
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(metadata),
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true,
      },
    );
    // A pre-generated file ID makes retries safe when Google saved a previous request but its response was lost.
    if (![200, 201, 409].includes(create.getResponseCode()))
      MyPadCore.fail('DRIVE_ERROR', '附件尚未完成建立，請保留草稿並重試。');
    drive_('upload/drive/v3/files/' + encodeURIComponent(a.fileId) + '?uploadType=media', {
      method: 'patch',
      contentType: a.mime,
      payload: Utilities.newBlob(bytes, a.mime, a.name),
    });
    a.status = 'ready';
    b.version++;
    writeBoard_(b);
    return MyPadCore.publicAsset(a);
  });
}
/**
 * uploadAttachment：處理小型附件上傳；較大的檔案由 transfers.gs 分塊傳輸。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function uploadAttachment(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    MyPadCore.assertCanPost(readBoard_(), identity);
    if (
      !input ||
      typeof input.base64 !== 'string' ||
      input.base64.length % 4 ||
      input.base64.length > Math.ceil((5 * 1024 * 1024) / 3) * 4 ||
      !/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64)
    )
      MyPadCore.fail('INVALID_FILE', '檔案內容不正確；超過 5 MB 請使用分段上傳。');
    const bytes = Utilities.base64Decode(input.base64);
    return saveAsset_(identity, input, bytes, input.source === 'camera' ? 'camera' : 'upload');
  });
}
/**
 * userDrive_：以投稿者的 Drive 授權呼叫 Google API，不改用老師的身分讀取學生私人檔案。
 */
function userDrive_(grant, path) {
  const r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/' + path, {
    headers: { Authorization: 'Bearer ' + grant.accessToken },
    muteHttpExceptions: true,
    followRedirects: false,
  });
  if (r.getResponseCode() === 401)
    MyPadCore.fail('DRIVE_CONNECT', 'Drive 授權已過期，請重新連接。');
  if (r.getResponseCode() !== 200)
    MyPadCore.fail('DRIVE_IMPORT', '無法讀取這個檔案，請重新選取並確認可下載。');
  return r;
}
/**
 * importDriveAttachment：匯入投稿者選取的 Drive 檔案，副本保存在本看板的資料夾。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function importDriveAttachment(token, input) {
  // 教師看板的儲存空間與登入者挑選的來源檔案可能屬於不同帳號，讀取及保存不能混用授權。
  return rpc_(() => {
    const identity = session_(token),
      b = readBoard_();
    MyPadCore.assertCanPost(b, identity);
    MyPadCore.requireInteraction(b, 'drive');
    const grant = driveGrant_(token, identity);
    if (
      !input ||
      !/^[-\w]{10,200}$/.test(input.fileId || '') ||
      !/^[a-f0-9]{32,64}$/.test(input.id || '')
    )
      MyPadCore.fail('INVALID_FILE', 'Drive 檔案識別碼不正確。');
    const id = encodeURIComponent(input.fileId),
      meta = JSON.parse(
        userDrive_(
          grant,
          'files/' + id + '?fields=id,name,mimeType,size,capabilities(canDownload),trashed',
        ).getContentText(),
      );
    if (meta.trashed || meta.capabilities?.canDownload === false)
      MyPadCore.fail('DRIVE_IMPORT', '這個檔案無法下載，請選擇其他檔案。');
    const native = [
      'application/vnd.google-apps.document',
      'application/vnd.google-apps.spreadsheet',
      'application/vnd.google-apps.presentation',
    ].includes(meta.mimeType);
    if (!native && String(meta.mimeType).startsWith('application/vnd.google-apps.'))
      MyPadCore.fail(
        'DRIVE_IMPORT',
        '目前支援一般檔案，以及 Google 文件、試算表、簡報；不支援資料夾或捷徑。',
      );
    if (Number(meta.size) > MyPadCore.MAX_FILE_BYTES)
      MyPadCore.fail('FILE_SIZE', '這個檔案超過 100 MB，請縮小後再匯入。');
    if (!native && Number(meta.size) > 5 * 1024 * 1024)
      MyPadCore.fail('FILE_SIZE', '請使用分段 Drive 匯入功能。');
    const response = userDrive_(
      grant,
      'files/' + id + (native ? '/export?mimeType=application%2Fpdf' : '?alt=media'),
    );
    return saveAsset_(
      identity,
      {
        id: input.id,
        name: native ? meta.name + '.pdf' : meta.name,
        mime: native ? 'application/pdf' : meta.mimeType,
      },
      response.getBlob().getBytes(),
      'drive',
    );
  });
}
/**
 * getAttachment：核對貼文可見性後回傳附件內容，避免以附件識別碼繞過看板權限。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getAttachment(token, postId, assetId) {
  return rpc_(() => {
    const asset = readableAttachment_(session_(token), postId, assetId);
    if (asset.size > MP_INLINE_BYTES)
      return Object.assign(MyPadCore.publicAsset(asset), { chunked: true });
    const bytes = drive_('drive/v3/files/' + encodeURIComponent(asset.fileId) + '?alt=media')
      .getBlob()
      .getBytes();
    if (bytes.length > MyPadCore.MAX_FILE_BYTES)
      MyPadCore.fail('FILE_SIZE', '附件超過目前可讀取範圍。');
    return Object.assign(MyPadCore.publicAsset(asset), { base64: Utilities.base64Encode(bytes) });
  });
}

function manageBoardStorage(token,input) {
  return rpc_(()=>locked_(()=>{
    const b=readBoard_(), result=MyPadCore.manageStorage(b,session_(token),input);
    if(input?.remove)writeBoard_(b);
    return result;
  }));
}
