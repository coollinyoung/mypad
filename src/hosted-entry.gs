/**
 * 【繁體中文註解版】外部 HTTPS 入口的 Apps Script 設定
 * 公開外殼頁負責隔離 Google 多帳號 cookie 的導向問題；真正的班級資料與權限仍由這個 Apps Script 管理。
 * app 與 callback 必須成對且對應同一個部署。設定入口不會搬移或公開 Drive 資料。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.66 的應用程式行為。
 */
// The public shell isolates Google's multi-login cookies. It never owns Drive data.
function hostedEntry_(config) {
  const p = config || props_().getProperties(),
    app = p.MYPAD_PUBLIC_APP_URL,
    callback = p.MYPAD_OAUTH_REDIRECT_URL;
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
  p.setProperties({ MYPAD_PUBLIC_APP_URL: appUrl, MYPAD_OAUTH_REDIRECT_URL: callbackUrl });
  console.log('MyPad 新登入入口已設定；Drive、班級及作品保持不變。');
}
