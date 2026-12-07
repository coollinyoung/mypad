/**
 * 【繁體中文註解版】快速安裝精靈的純資料規則
 * 建立四步驟狀態、正規化 Apps Script 網址、推導新入口與 OAuth callback，並產生暫存設定程式。
 * safeState 採白名單保存進度；密鑰獨立放在 secrets，只能存在記憶體及老師主動產生的暫存設定中。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.64 的應用程式行為。
 */
/**
 * 【繁體中文註解版】快速安裝精靈的純資料規則
 * 建立四步驟狀態、正規化 Apps Script 網址、推導新入口與 OAuth callback，並產生暫存設定程式。
 * safeState 採白名單保存進度；密鑰獨立放在 secrets，只能存在記憶體及老師主動產生的暫存設定中。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.62 的應用程式行為。
 */
// Installer data stays on this device. Only explicit, non-secret fields may persist.
import { DEFAULT_ENTRY_BASE, entryBase, entryURLs } from '../hosted-entry/routing.js';
export { DEFAULT_ENTRY_BASE };
export const VERSION = '0.2.59';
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
  'entryBase',
];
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
    entryBase: DEFAULT_ENTRY_BASE,
    pickerEnabled: true,
    report: null,
  };
}
/**
 * entryFor — 由部署 /exec 網址及入口基底推導 app、callback，讓其他教師不用手動改寫 PCPS 專用網址。
 */
/**
 * entryFor — 由部署 /exec 網址及入口基底推導 app、callback，讓其他教師不用手動改寫 PCPS 專用網址。
 */
export function entryFor(s) {
  return entryURLs(webUrl(s.webAppUrl), entryBase(s.entryBase || DEFAULT_ENTRY_BASE));
}
export function projectNumber(value) {
  return (
    /^([0-9]{6,30})-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.exec(String(value || ''))?.[1] ||
    ''
  );
}
export function scriptId(value) {
  const u = new URL(value.trim());
  const m = u.pathname.match(
    /^\/(?:u\/\d+\/)?home\/projects\/([A-Za-z0-9_-]+)(?:\/(?:edit|settings|executions))?\/?$/,
  );
  if (u.origin !== 'https://script.google.com' || !m || u.username || u.password)
    throw Error('請貼上 Apps Script 編輯器網址（包含 /home/projects/…/edit），不是看板網址。');
  return m[1];
}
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
export function clientId(value) {
  const s = String(value || '').trim();
  if (!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(s))
    throw Error('Google 用戶端 ID 應以 .apps.googleusercontent.com 結尾。');
  return s;
}
/**
 * credentials — 解析 Google 網頁應用程式 OAuth JSON，確認 client ID、secret 與重新導向 URI 符合這次安裝；拒絕桌面應用程式用戶端。
 */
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
      'JSON 的重新導向 URI 與這個看板不同。請在 Google 用戶端加入精靈提供的完整 oauth.html 網址（含 ?deployment=…）並重新下載。',
    );
  return {
    clientId: w.client_id,
    clientSecret: w.client_secret,
    cloudProjectId: typeof w.project_id === 'string' ? w.project_id : '',
  };
}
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
/**
 * reportMatches — 核對安裝結果確實對應本次 nonce、Email、部署網址及入口設定，而非接受其他專案的舊成功報告。
 */
export function reportMatches(r, s) {
  try {
    const e = entryFor(s);
    return (
      r?.schema === 1 &&
      r.version === VERSION &&
      r.entryConfigured === true &&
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
/**
 * safeState — 以明列欄位建立可保存的進度，不直接序列化整個執行狀態。client secret、Picker API key 等密鑰不得加入白名單。
 */
export function safeState(s) {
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
  if (!['0.2.51', '0.2.52', '0.2.53', '0.2.54', '0.2.55', '0.2.56', VERSION].includes(x.version))
    x = { ...x, step: Math.min(x.step || 0, 1), report: null, entryBase: DEFAULT_ENTRY_BASE };
  if (!x.projectNumber) x.projectNumber = projectNumber(x.clientId);
  return safeState(x);
}
export function invalidate(s) {
  s.report = null;
}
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
