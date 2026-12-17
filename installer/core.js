/**
 * 【繁體中文註解版】快速安裝精靈的純資料規則
 * 建立四步驟狀態、正規化 Apps Script 網址、推導新入口與 OAuth callback，並產生暫存設定程式。
 * safeState 採白名單保存進度；密鑰獨立放在 secrets，只能存在記憶體及老師主動產生的暫存設定中。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */

// 安裝進度只保存在目前裝置；只有白名單內、不含密鑰的欄位能寫入儲存空間。
// 這是安裝設定資料的相容版本，並非產品版號；須與伺服器接受的格式一起調整。
export const VERSION = '0.2.69';
export const STEP_NAMES = ['建立 MyPad', 'Google 登入', 'Drive 選檔', '套用並開啟'];
const compatibleVersions = [
  '0.2.48',
  '0.2.49',
  '0.2.50',
  '0.2.51',
  '0.2.52',
  '0.2.53',
  '0.2.54',
  '0.2.55',
  '0.2.56',
  '0.2.58',
  '0.2.59',
  VERSION,
];
const strings = [
  'email',
  'scriptUrl',
  'webAppUrl',
  'cloudProjectId',
  'clientId',
  'projectNumber',
  'nonce',
];
/**
 * newState：建立全新安裝進度與預設入口，不填入其他教師的部署資料。
 */
export function newState(nonce) {
  return {
    schema: 3,
    version: VERSION,
    step: 0,
    nonce,
    email: '',
    scriptUrl: '',
    webAppUrl: '',
    cloudProjectId: '',
    clientId: '',
    projectNumber: '',
    pickerEnabled: true,
    report: null,
  };
}
/**
 * entryFor：Google 直接入口的看板與登入回跳都使用同一個正式 /exec 網址。
 * 不讀取舊進度中的 entryBase，避免誤連其他老師或舊共用網站。
 */

export function entryFor(s) {
  const url = webUrl(s.webAppUrl);
  return { app: url, callback: url };
}
/**
 * projectNumber：從 OAuth client ID 取得數字專案編號，減少重複手動輸入。
 */
export function projectNumber(value) {
  return (
    /^([0-9]{6,30})-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.exec(String(value || ''))?.[1] ||
    ''
  );
}
/**
 * scriptId：驗證並擷取 Apps Script 編輯器網址中的專案識別碼。
 */
export function scriptId(value) {
  const u = new URL(value.trim());
  const m = u.pathname.match(
    /^\/(?:u\/\d+\/)?home\/projects\/([A-Za-z0-9_-]+)(?:\/(?:edit|settings|executions))?\/?$/,
  );
  if (u.origin !== 'https://script.google.com' || !m || u.username || u.password)
    throw Error('請貼上 Apps Script 編輯器網址（包含 /home/projects/…/edit），不是看板網址。');
  return m[1];
}
/**
 * webUrl：驗證正式 /exec 部署網址，拒絕 /dev 或帶登入代碼的網址。
 */
export function webUrl(value) {
  const u = new URL(value.trim());
  const m = u.pathname.match(
    /^(?:\/a\/macros\/[^/]+\/s|\/a\/[^/]+\/macros\/s|\/macros\/s)\/([A-Za-z0-9_-]+)\/exec$/,
  );
  if (
    u.origin !== 'https://script.google.com' ||
    !m ||
    u.username ||
    u.password ||
    u.hash ||
    u.search
  )
    throw Error('請貼上部署完成的 /exec 網址；不要包含 /dev、看板參數或登入代碼。');
  return 'https://script.google.com/macros/s/' + m[1] + '/exec';
}
/**
 * clientId：檢查 Google OAuth 用戶端 ID 格式。
 */
export function clientId(value) {
  const s = String(value || '').trim();
  if (!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(s))
    throw Error('Google 用戶端 ID 應以 .apps.googleusercontent.com 結尾。');
  return s;
}
/**
 * credentials — 解析 Google 網頁應用程式 OAuth JSON，確認 client ID、secret 與重新導向 URI 符合這次安裝；拒絕桌面應用程式用戶端。
 */

export function credentials(text, url) {
  let x;
  try {
    x = JSON.parse(text);
  } catch {
    throw Error('無法讀取 JSON，請選擇從 Google 下載的 OAuth 用戶端 JSON。');
  }
  if (!x.web || x.installed)
    throw Error('請建立「網頁應用程式」OAuth 用戶端，不能使用桌面應用程式。');
  const w = x.web;
  clientId(w.client_id);
  if (typeof w.client_secret !== 'string' || !w.client_secret.trim())
    throw Error('JSON 中缺少用戶端密鑰。');
  if (!Array.isArray(w.redirect_uris) || !w.redirect_uris.includes(url))
    throw Error(
      'JSON 的重新導向 URI 與這個看板不同。請在 Google 用戶端加入精靈提供的完整 /exec 網址（不含參數）並重新下載。',
    );
  return {
    clientId: w.client_id,
    clientSecret: w.client_secret,
    cloudProjectId: typeof w.project_id === 'string' ? w.project_id : '',
  };
}
/**
 * configFor：結合非密鑰進度與記憶體密鑰，建立老師即將套用的設定。
 */
export function configFor(s, secrets) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))
    throw Error('請填寫這次部署使用的老師 Google 信箱。');
  const result = {
    schema: 1,
    version: VERSION,
    nonce: s.nonce,
    email: s.email.trim().toLowerCase(),
    scriptId: scriptId(s.scriptUrl),
    webAppUrl: webUrl(s.webAppUrl),
    clientId: clientId(s.clientId),
    clientSecret: String(secrets.clientSecret || '').trim(),
    pickerEnabled: !!s.pickerEnabled,
    entryMode: 'google',
  };
  const entry = entryFor(s);
  result.publicAppUrl = entry.app;
  result.oauthRedirectUrl = entry.callback;
  if (!/^[a-f0-9]{32}$/.test(result.nonce)) throw Error('安裝識別碼無效，請重新開始精靈。');
  if (
    !result.clientSecret ||
    result.clientSecret.length > 1000 ||
    /[\r\n]/.test(result.clientSecret)
  )
    throw Error('請重新匯入 Google 用戶端 JSON，或填入用戶端密鑰；密鑰不會隨進度保存。');
  if (result.pickerEnabled) {
    if (!/^\d{6,30}$/.test(s.projectNumber || ''))
      throw Error('請填寫 Google Cloud 的數字專案編號。');
    if (!/^[A-Za-z0-9_-]{20,200}$/.test(secrets.pickerKey || ''))
      throw Error('請填寫已限制 Google Picker API 與網站來源的 API 金鑰。');
    if (result.clientId.split('-')[0] !== s.projectNumber)
      throw Error('專案編號與用戶端 ID 不相符，請使用同一個 Google Cloud 專案。');
    result.pickerAppId = s.projectNumber;
    result.pickerKey = secrets.pickerKey;
  }
  return result;
}
/**
 * setupSource — 產生只供老師貼入自己編輯器的暫存 Setup.gs，內容含密鑰，不可放進 GitHub 或分送包；執行成功後刪除。
 */

export function setupSource(s, secrets) {
  const c = configFor(s, secrets);
  return (
    '// 僅貼入老師自己的 Apps Script；執行成功後刪除 Setup.gs，再建立新部署版本。\n// 勿將此暫存檔交給學生或放入分送包。\nfunction runMyPadSetup() {\n  setupMyPadFromWizard_(' +
    JSON.stringify(c, null, 2)
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029') +
    ');\n}\n'
  );
}
/**
 * reportMatches — 核對安裝結果確實對應本次 nonce、Email、部署網址及入口設定，而非接受其他專案的舊成功報告。
 */

export function reportMatches(r, s) {
  // 教師可能同時開著數個專案。確認回報屬於這次安裝、同一組網址與帳號後，才可把進度標為完成。
  try {
    const e = entryFor(s);
    return (
      r?.schema === 1 &&
      r.version === VERSION &&
      r.entryConfigured === true &&
      r.entryMode === 'google' &&
      r.publicAppUrl === e.app &&
      r.oauthRedirectUrl === e.callback &&
      r.nonce === s.nonce &&
      r.scriptId === scriptId(s.scriptUrl) &&
      r.webAppUrl === webUrl(s.webAppUrl) &&
      r.email === s.email.trim().toLowerCase() &&
      r.clientId === clientId(s.clientId) &&
      r.pickerConfigured === !!s.pickerEnabled &&
      (!s.pickerEnabled || r.pickerAppId === s.projectNumber) &&
      r.driveReadBack === true &&
      r.independentFolder === true &&
      r.configSaved === true
    );
  } catch {
    return false;
  }
}
/**
 * parseReport：解析服務端安裝結果，核對本次 nonce、帳號與部署是否相符。
 */
export function parseReport(text, s) {
  const marker = 'MYPAD_SETUP_REPORT:',
    line = text.split('\n').find((l) => l.includes(marker));
  let r;
  try {
    r = JSON.parse(line ? line.slice(line.indexOf(marker) + marker.length).trim() : text);
  } catch {
    throw Error('請貼上執行記錄中 MYPAD_SETUP_REPORT: 後的完整一行。');
  }
  if (!reportMatches(r, s))
    throw Error('檢查結果與目前安裝設定不同，或檢查未通過。請重新產生設定程式、執行後再貼上結果。');
  return cleanReport(r);
}
/**
 * cleanReport：只保留安裝報告允許保存的欄位，移除額外資料。
 */
function cleanReport(r) {
  const allowed = [
    'schema',
    'version',
    'nonce',
    'scriptId',
    'webAppUrl',
    'publicAppUrl',
    'oauthRedirectUrl',
    'entryConfigured',
    'entryMode',
    'email',
    'clientId',
    'pickerConfigured',
    'pickerAppId',
    'driveReadBack',
    'independentFolder',
    'configSaved',
    'rootFolderId',
    'boardFolderId',
    'checkedAt',
  ];
  return Object.fromEntries(
    allowed
      .filter((k) => ['string', 'number', 'boolean'].includes(typeof r[k]))
      .map((k) => [k, r[k]]),
  );
}
/**
 * safeState — 以明列欄位建立可保存的進度，不直接序列化整個執行狀態。client secret、Picker API key 等密鑰不得加入白名單。
 */

export function safeState(s) {
  // 只保留可攜帶的欄位，並把保存紀錄縮減為已核對的內容。增加表單欄位時先判斷它能否寫入進度檔。
  const out = newState('');
  for (const k of strings) out[k] = typeof s[k] === 'string' ? s[k].slice(0, 2000) : '';
  out.step = Number.isInteger(s.step) ? Math.max(0, Math.min(3, s.step)) : 0;
  out.pickerEnabled = s.pickerEnabled !== false;
  if (reportMatches(s.report, out)) out.report = cleanReport(s.report);
  return out;
}
/**
 * restoreState — 讀回非密鑰安裝進度並相容舊版狀態；格式或版本不符時拒絕，不把匯入的任意 JSON 原樣採用。
 */

export function restoreState(text) {
  let x;
  try {
    x = JSON.parse(text);
  } catch {
    throw Error('進度檔不是有效的 JSON。');
  }
  if (
    !x ||
    ![1, 2, 3].includes(x.schema) ||
    !compatibleVersions.includes(x.version) ||
    !/^[a-f0-9]{32}$/.test(x.nonce || '')
  )
    throw Error('進度檔版本不符，請選擇 MyPad 安裝進度檔。');
  if (x.schema === 1) x = { ...x, step: [0, 0, 0, 0, 1, 2, 3, 3][x.step] ?? 0 };
  // 舊安裝進度保留教師與專案資料，但必須重新設定 Google 的 /exec 回跳。
  if (x.version !== VERSION)
    x = { ...x, step: Math.min(x.step || 0, 1), report: null };
  if (!x.projectNumber) x.projectNumber = projectNumber(x.clientId);
  return safeState(x);
}
/**
 * invalidate：設定改變時使舊安裝結果失效，避免沿用別次成功狀態。
 */
export function invalidate(s) {
  s.report = null;
}
/**
 * googleOnlyUpgradeSource：既有部署只切換入口，不重設 OAuth 密鑰或建立 Drive 資料。
 * 產生前檢查網址；執行時伺服器還會核對專案、擁有者及原網址。
 */
export function googleOnlyUpgradeSource(s) {
  return '// 先在 Google OAuth 用戶端新增此 /exec 回跳網址，再執行。\n' +
    'function runMyPadGoogleOnlyUpgrade() {\n  configureGoogleOnlyEntry_(' +
    JSON.stringify(webUrl(s.webAppUrl)) + ');\n}\n';
}
/**
 * stepError：依目前步驟檢查必要輸入，回傳清楚的補填原因。
 */
export function stepError(step, s, secrets) {
  try {
    switch (step) {
      case 0:
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))
          return '請填入保存作品的老師 Google 信箱。';
        scriptId(s.scriptUrl);
        entryFor(s);
        break;
      case 1:
        clientId(s.clientId);
        if (!secrets.clientSecret && !reportMatches(s.report, s))
          return '密鑰不隨進度保存；請重新匯入 Google 用戶端 JSON。';
        break;
      case 2:
        if (!reportMatches(s.report, s)) configFor(s, secrets);
        break;
      case 3:
        entryFor(s);
        break;
    }
    return '';
  } catch (e) {
    return e.message.startsWith('Invalid URL')
      ? '網址格式不正確，請複製完整的 https:// 網址。'
      : e.message;
  }
}
