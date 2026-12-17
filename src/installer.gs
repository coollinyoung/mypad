/**
 * 【繁體中文註解版】安裝精靈在教師 Apps Script 執行的設定端
 * 只允許教師在自己的編輯器執行。精靈產生的暫存 Setup.gs 呼叫這裡，把設定寫入 Script Properties 並核對私人 Drive 資料夾。
 * 驗證結果只輸出可核對的報告，不能把 client secret 或存取 token 放入紀錄。暫存 Setup.gs 用完須刪除。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
// Editor-only installer. Trailing underscores prevent google.script.run exposure.
// Never accept an owner identity, Drive ID or arbitrary property map from a web caller.
function setupMyPadFromWizard_(c) {
  const active = Session.getActiveUser().getEmail(),
    effective = Session.getEffectiveUser().getEmail();
  if (!active || active !== effective || !c || active.toLowerCase() !== c.email)
    throw Error('請在指定老師帳號的 Apps Script 編輯器執行安裝。');
  if (
    c.schema !== 1 ||
    ![
      '0.2.48',
      '0.2.49',
      '0.2.50',
      '0.2.51',
      '0.2.52',
      '0.2.53',
      '0.2.54',
      '0.2.55',
      '0.2.58',
      '0.2.59',
      '0.2.69',
    ].includes(c.version) ||
    !/^[a-f0-9]{32}$/.test(c.nonce || '') ||
    c.scriptId !== ScriptApp.getScriptId()
  )
    throw Error('安裝設定不屬於這個專案，請重新複製正確的編輯器網址。');
  verifyInstallerDeployment_(c.webAppUrl);
  const googleOnly = c.version === '0.2.69';
  if (googleOnly && (c.entryMode !== 'google' || c.publicAppUrl !== c.webAppUrl || c.oauthRedirectUrl !== c.webAppUrl))
    throw Error('Google 直接入口與回跳必須都是這個專案的正式 /exec 網址。');
  const entry = ['0.2.51', '0.2.52', '0.2.53', '0.2.54', '0.2.55', '0.2.58', '0.2.59'].includes(
    c.version,
  )
    ? hostedEntry_({
        MYPAD_PUBLIC_APP_URL: c.publicAppUrl,
        MYPAD_OAUTH_REDIRECT_URL: c.oauthRedirectUrl,
        MYPAD_WEB_APP_URL: c.webAppUrl,
      })
    : null;
  if (
    ['0.2.51', '0.2.52', '0.2.53', '0.2.54', '0.2.55', '0.2.58', '0.2.59'].includes(c.version) &&
    !entry
  )
    throw Error('新安裝需要登入入口，請從快速安裝精靈重新產生設定。');
  if (
    !/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(c.clientId || '') ||
    typeof c.clientSecret !== 'string' ||
    !c.clientSecret ||
    c.clientSecret.length > 1000 ||
    /[\r\n]/.test(c.clientSecret)
  )
    throw Error('Google 登入設定格式不正確。');
  if (
    typeof c.pickerEnabled !== 'boolean' ||
    (c.pickerEnabled &&
      (!/^\d{6,30}$/.test(c.pickerAppId || '') ||
        !/^[A-Za-z0-9_-]{20,200}$/.test(c.pickerKey || '') ||
        c.clientId.split('-')[0] !== c.pickerAppId))
  )
    throw Error('Drive 選檔必須使用與登入用戶端相同的專案編號及有效金鑰。');
  const p = PropertiesService.getScriptProperties(),
    token = ScriptApp.getIdentityToken();
  if (!token) throw Error('請完成老師基本身分與 Drive 授權。');
  const identity = JSON.parse(
    Utilities.newBlob(Utilities.base64DecodeWebSafe(token.split('.')[1])).getDataAsString(),
  );
  if (
    !identity.sub ||
    (p.getProperty('MYPAD_OWNER_SUB') && p.getProperty('MYPAD_OWNER_SUB') !== identity.sub)
  )
    throw Error('此程式已綁定其他老師，停止設定以保留既有資料。');
  // A fresh install wizard must never replace an existing login/deployment by accident.
  const settings = {
    MYPAD_WEB_APP_URL: c.webAppUrl,
    GOOGLE_CLIENT_ID: c.clientId,
    GOOGLE_CLIENT_SECRET: c.clientSecret,
  };
  if (googleOnly) {
    // 舊部署須先走專用轉換流程，不讓新安裝精靈靜默切換正在使用的入口。
    if ((p.getProperty('MYPAD_PUBLIC_APP_URL') || p.getProperty('MYPAD_OAUTH_REDIRECT_URL')) && p.getProperty('MYPAD_ENTRY_MODE') !== 'google')
      throw Error('既有看板請先依 Google 直接入口升級指引切換；本精靈不會覆寫舊入口。');
    settings.MYPAD_ENTRY_MODE = 'google';
  }
  if (entry) {
    settings.MYPAD_PUBLIC_APP_URL = entry.app;
    settings.MYPAD_OAUTH_REDIRECT_URL = entry.callback;
  }
  if (c.pickerEnabled) {
    settings.GOOGLE_PICKER_API_KEY = c.pickerKey;
    settings.GOOGLE_PICKER_APP_ID = c.pickerAppId;
  }
  for (const k of Object.keys(settings))
    if (p.getProperty(k) && p.getProperty(k) !== settings[k])
      throw Error('既有登入或選檔設定不同；本精靈不會覆寫。請確認是否選到舊專案。');
  if (
    !c.pickerEnabled &&
    (p.getProperty('GOOGLE_PICKER_API_KEY') || p.getProperty('GOOGLE_PICKER_APP_ID'))
  )
    throw Error('此專案已設定 Drive 選檔，請保留原設定或使用新專案。');
  initializeMyPad();
  return locked_(() => {
    const board = readBoard_(),
      root = storageMeta_(p.getProperty('MYPAD_ROOT_ID'));
    if (!board.storage?.folderId)
      throw Error('此看板尚未使用獨立資料夾，請先依升級指引整理既有資料。');
    const folder = storageMeta_(board.storage.folderId),
      data = storageMeta_(p.getProperty('MYPAD_DATA_ID'));
    if (
      board.ownerSub !== identity.sub ||
      root.mimeType !== 'application/vnd.google-apps.folder' ||
      folder.mimeType !== 'application/vnd.google-apps.folder' ||
      !folder.parents?.includes(root.id) ||
      !data.parents?.includes(folder.id)
    )
      throw Error('Drive 資料夾或保存資料核對未通過，尚未套用登入設定。');
    // Verify the Advanced Drive service required for word-cloud writes, without changing data.
    for (const item of [root, folder, data]) {
      const checked = Drive.Files.get(item.id, { fields: 'id,permissions(type,role)' });
      if (checked.id !== item.id) throw Error('Drive 進階服務未就緒，請檢查資訊清單與 Drive API。');
      if (
        !Array.isArray(checked.permissions) ||
        !checked.permissions.length ||
        checked.permissions.some((p) => p.type !== 'user' || p.role !== 'owner')
      )
        throw Error(
          'MyPad 資料夾或 board.json 並非私人。請在 Drive 將根資料夾、看板資料夾與 board.json 的一般存取權設為「受限制」，移除額外共用後，用相同設定重試；既有資料仍保留。',
        );
    }
    // Recheck under the lock before applying a fixed allowlist. No property deletion.
    for (const k of Object.keys(settings))
      if (p.getProperty(k) && p.getProperty(k) !== settings[k])
        throw Error('設定已由其他視窗修改，請重新確認。');
    p.setProperties(settings);
    for (const k of Object.keys(settings))
      if (p.getProperty(k) !== settings[k]) throw Error('設定尚未確認保存，請用同一份設定重試。');
    const report = {
      schema: 1,
      version: c.version,
      nonce: c.nonce,
      scriptId: c.scriptId,
      email: c.email,
      webAppUrl: c.webAppUrl,
      ...(googleOnly ? { entryMode: 'google', publicAppUrl: c.webAppUrl, oauthRedirectUrl: c.webAppUrl, entryConfigured: true } : {}),
      ...(entry
        ? { publicAppUrl: entry.app, oauthRedirectUrl: entry.callback, entryConfigured: true }
        : {}),
      clientId: c.clientId,
      pickerConfigured: c.pickerEnabled,
      pickerAppId: c.pickerEnabled ? c.pickerAppId : '',
      driveReadBack: true,
      independentFolder: true,
      configSaved: true,
      rootFolderId: root.id,
      boardFolderId: folder.id,
      checkedAt: new Date().toISOString(),
    };
    console.log('MYPAD_SETUP_REPORT:' + JSON.stringify(report));
    console.log(
      'MyPad 設定完成。請刪除暫存 Setup.gs、儲存並更新原部署為新版本，即可開啟看板使用；不需要回貼檢查報告或完成測試勾選。',
    );
    return report;
  });
}

/**
 * installerServiceUrl_：取得並正規化目前 Apps Script 的網頁部署網址。
 */
function installerServiceUrl_() {
  return String(ScriptApp.getService().getUrl() || '').replace(
    /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/]+\/s|a\/[^/]+\/macros\/s)\//,
    'https://script.google.com/macros/s/',
  );
}
/**
 * verifyInstallerDeployment_：檢查安裝網址確實對應此程式部署，避免設定到其他看板。
 */
function verifyInstallerDeployment_(url) {
  // 核對目標部署屬於本次安裝工作。部署網址可開啟只表示路徑存在，仍須確認回應的部署身分。
  const message =
    '無法確認正式部署屬於這個專案。請先將最新版 Code.gs 儲存並更新原部署，確認使用其 /exec 網址後重試；部署版本不得包含暫存 Setup.gs 的密鑰。';
  if (!validWebUrl_(url)) throw Error(message);
  const serviceUrl = installerServiceUrl_();
  if (serviceUrl === url) return;
  // V8 editor executions may return the HEAD /dev URL, whose ID is not the
  // production deployment ID. Prove the /exec endpoint shares this project's
  // cache, and require that endpoint's own runtime URL to match the candidate.
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/dev$/.test(serviceUrl))
    throw Error(message);
  const challenge = random_(),
    key = 'installer-probe:' + challenge,
    proof = random_(),
    cache = cache_();
  cache.put(key, JSON.stringify({ url, proof, expires: Date.now() + 60000 }), 60);
  try {
    const response = UrlFetchApp.fetch(url + '?mypadInstallCheck=' + challenge, {
      muteHttpExceptions: true,
      followRedirects: true,
    });
    if (response.getResponseCode() !== 200) throw Error(message);
    const value = JSON.parse(response.getContentText());
    if (!equal_(value.proof, proof)) throw Error(message);
  } catch (_) {
    throw Error(message);
  } finally {
    cache.remove(key);
  }
}
/**
 * installerDeploymentProof_：建立安裝部署核對所需的證明資料。
 */
function installerDeploymentProof_(challenge) {
  let proof = '';
  if (typeof challenge === 'string' && /^[a-f0-9]{64}$/.test(challenge)) {
    const record = jsonCache_('installer-probe:' + challenge);
    if (
      record &&
      record.expires > Date.now() &&
      validWebUrl_(record.url) &&
      record.url === installerServiceUrl_()
    )
      proof = record.proof;
  }
  // No teacher identity, credentials, Drive IDs or board data are exposed.
  return ContentService.createTextOutput(JSON.stringify({ proof })).setMimeType(
    ContentService.MimeType.JSON,
  );
}
