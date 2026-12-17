/**
 * 【繁體中文註解版】Google 直接入口與舊 HTTPS 入口的相容切換
 * v0.2.69 新安裝使用 google 模式，網頁、分享與登入回跳都在原 /exec。
 * 沒有模式屬性的舊部署仍遵守原成對 app/callback，直到擁有者明確轉換。
 * 閱讀索引：docs/GOOGLE-ONLY-ENTRY.md；切換入口不會搬移或公開 Drive 資料。
 */
// The public shell isolates Google's multi-login cookies. It never owns Drive data.
function hostedEntry_(config) {
  const p = config || props_().getProperties(),
    app = p.MYPAD_PUBLIC_APP_URL,
    callback = p.MYPAD_OAUTH_REDIRECT_URL;
  // Google 直接入口優先於保留作復原用途的舊網址；不搬動任何 Drive 資料。
  if (p.MYPAD_ENTRY_MODE === 'google') {
    if (!validWebUrl_(p.MYPAD_WEB_APP_URL))
      MyPadCore.fail('LOGIN_SETUP', '請設定老師自己的正式 /exec 網址。');
    return null;
  }
  if (!app && !callback) return null;
  try {
    return MyPadCore.configuredEntry(app, callback, p.MYPAD_WEB_APP_URL);
  } catch (e) {
    MyPadCore.fail('LOGIN_SETUP', e.message);
  }
}
/**
 * configureHostedEntry_：保存此部署的成對 HTTPS 入口及 OAuth 回跳設定。
 */
function configureHostedEntry_(expectedWebAppUrl, appUrl, callbackUrl) {
  const active = Session.getActiveUser().getEmail(),
    effective = Session.getEffectiveUser().getEmail();
  if (!active || active !== effective) throw Error('請由老師在 Apps Script 編輯器設定入口。');
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty('MYPAD_WEB_APP_URL') !== expectedWebAppUrl)
    throw Error('看板網址不同，未修改任何設定。');
  hostedEntry_({
    MYPAD_PUBLIC_APP_URL: appUrl,
    MYPAD_OAUTH_REDIRECT_URL: callbackUrl,
    MYPAD_WEB_APP_URL: expectedWebAppUrl,
  });
  p.setProperties({ MYPAD_ENTRY_MODE: 'hosted', MYPAD_PUBLIC_APP_URL: appUrl, MYPAD_OAUTH_REDIRECT_URL: callbackUrl });
  console.log('MyPad 新登入入口已設定；Drive、班級及作品保持不變。');
}

/**
 * configureGoogleOnlyEntry_：既有看板的非破壞入口轉換，只能由部署擁有者在編輯器執行。
 * 先在 OAuth 用戶端加入原 /exec 回跳；此處不改 Google 安全設定、不搬移資料、不更換密鑰。
 * 保留舊入口屬性供復原，但 google 模式不使用它們。重跑亦不會建立新看板。
 */
function configureGoogleOnlyEntry_(expectedWebAppUrl) {
  // 目前正式雲端入口沿用教師自己的部署。調整舊版外部入口設定時，要保留這條直接登入路徑。
  const active = Session.getActiveUser().getEmail(),
    effective = Session.getEffectiveUser().getEmail(),
    p = PropertiesService.getScriptProperties();
  if (!active || active !== effective)
    throw Error('請由部署擁有者在 Apps Script 編輯器切換入口。');
  const token = ScriptApp.getIdentityToken();
  const identity = token && JSON.parse(
    Utilities.newBlob(Utilities.base64DecodeWebSafe(token.split('.')[1])).getDataAsString(),
  );
  if (!identity?.sub || identity.sub !== p.getProperty('MYPAD_OWNER_SUB'))
    throw Error('只有原部署擁有者可切換入口，未修改任何設定。');
  verifyInstallerDeployment_(expectedWebAppUrl);
  return locked_(() => {
    if (p.getProperty('MYPAD_WEB_APP_URL') !== expectedWebAppUrl)
      throw Error('看板網址不同，未修改任何設定。');
    p.setProperties({ MYPAD_ENTRY_MODE: 'google' });
    if (p.getProperty('MYPAD_ENTRY_MODE') !== 'google') throw Error('入口設定尚未確認保存。');
    console.log('MyPad 已切換為 Google 直接入口：' + expectedWebAppUrl);
    console.log('資料、附件、權限及密鑰均保留。請更新原部署為新版本並重新分享連結與 QR；舊 QR 圖片不會自行改變。');
    return { entryMode: 'google', publicAppUrl: expectedWebAppUrl, oauthRedirectUrl: expectedWebAppUrl };
  });
}
