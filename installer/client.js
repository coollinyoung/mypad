/**
 * 【繁體中文註解版】安裝精靈的畫面控制
 * 將 Google 必要手動步驟連到對應頁面，其餘由預設值、JSON 匯入與設定產生器處理。
 * localStorage 保存可恢復的非密鑰進度；刷新後要求重新匯入密鑰是刻意的安全設計。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
import {
  VERSION,
  STEP_NAMES,
  newState,
  safeState,
  restoreState,
  scriptId,
  webUrl,
  entryFor,
  googleOnlyUpgradeSource,
  credentials,
  projectNumber,
  setupSource,
  parseReport,
  reportMatches,
  invalidate,
  stepError,
} from './core.js';
/**
 * startWizard：啟動四步安裝精靈，分離可恢復進度與僅存在記憶體的密鑰。
 */
export function startWizard(doc = globalThis.document, win = globalThis.window) {
  const $ = (id) => doc.getElementById(id),
    key = 'mypad-install-v1',
    nonce = () =>
      Array.from(win.crypto.getRandomValues(new Uint8Array(16)), (v) =>
        v.toString(16).padStart(2, '0'),
      ).join('');
  let state = newState(nonce()),
    secrets = { clientSecret: '', pickerKey: '' },
    setup = '',
    importGeneration = 0;
  try {
    const saved = win.localStorage.getItem(key);
    if (saved) state = restoreState(saved);
  } catch {}
  const say = (text, error = false) => {
    $('message').textContent = text;
    $('message').classList.toggle('error', error);
  };
  function persist() {
    try {
      win.localStorage.setItem(key, JSON.stringify(safeState(state)));
      $('saveStatus').textContent = '已自動保存進度；密鑰不保存。';
    } catch {
      $('saveStatus').textContent = '瀏覽器無法記住進度，請用「下載進度」。';
    }
  }
  function download(name, value) {
    const blob = new win.Blob([JSON.stringify(value, null, 2)], {
        type: 'application/json;charset=utf-8',
      }),
      url = win.URL.createObjectURL(blob),
      a = doc.createElement('a');
    a.href = url;
    a.download = name;
    doc.body.append(a);
    a.click();
    a.remove();
    win.setTimeout(() => win.URL.revokeObjectURL(url), 1000);
  }
  function clearSecrets() {
    // 匯入檔案可能仍在非同步讀取。清空畫面時也遞增 importGeneration，避免舊檔案稍後把已清除的密鑰填回來。
    secrets = { clientSecret: '', pickerKey: '' };
    $('clientSecret').value = '';
    $('pickerKey').value = '';
    setup = '';
    $('setupCode').value = '';
    $('setupDetails').hidden = true;
    $('setupDetails').open = false;
    $('copyFallback').value = '';
    $('oauthFile').value = '';
    importGeneration++;
  }
  function changed() {
    setup = '';
    $('setupCode').value = '';
    $('setupDetails').hidden = true;
    $('setupDetails').open = false;
    $('copyFallback').value = '';
    $('reportInput').value = '';
    $('reportStatus').textContent = '';
    invalidate(state);
    state.nonce = nonce();
    importGeneration++;
  }
  async function copy(text, label) {
    try {
      await win.navigator.clipboard.writeText(text);
      say('已複製' + label + '，可貼到 Google。');
    } catch {
      $('copyFallback').value = text;
      $('copyDialog').showModal();
      $('copyFallback').focus();
      $('copyFallback').select();
      say('請手動複製' + label + '。');
    }
  }
  function prepare() {
    // 設定程式可能包含密鑰，產生前先移除上一次的內容。即使這次驗證失敗，也不能讓使用者誤貼其他專案的程式。
    setup = '';
    $('setupCode').value = '';
    $('setupDetails').hidden = true;
    try {
      setup = setupSource(state, secrets);
      $('setupCode').value = setup;
      $('setupDetails').hidden = false;
      $('setupStatus').textContent =
        '設定已自動產生，直接複製即可。暫存程式含密鑰，只貼到自己的專案。';
    } catch (e) {
      $('setupStatus').textContent = reportMatches(state.report, state)
        ? '已讀取這個看板的設定保存紀錄；如需重新套用，請重新匯入密鑰。'
        : e.message;
    }
  }
  function links() {
    let editor = '',
      board = '',
      callback = '';
    try {
      editor = 'https://script.google.com/home/projects/' + scriptId(state.scriptUrl) + '/edit';
    } catch {}
    try {
      const entry = entryFor(state);
      board = entry.app;
      callback = entry.callback;
    } catch {}
    doc.querySelectorAll('[data-link]').forEach((a) => {
      const url = a.dataset.link === 'editor' ? editor : board;
      if (url) {
        a.href = url;
        a.removeAttribute('aria-disabled');
      } else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
      }
    });
    doc.querySelectorAll('[data-cloud]').forEach((a) => {
      const url = new URL('https://console.cloud.google.com/' + a.dataset.cloud);
      if (/^[a-z][a-z0-9-]{4,61}[a-z0-9]$/.test(state.cloudProjectId))
        url.searchParams.set('project', state.cloudProjectId);
      a.href = url.href;
    });
    $('redirectValue').textContent = callback || '先在第一步貼上 /exec 部署網址';
    $('teacherEmail').textContent = state.email || '老師信箱';
    $('entryValue').textContent = board || '貼上部署網址後自動產生';
    $('finalEntryValue').textContent = board || '尚未產生入口';
    $('scopeList').textContent = [
      'openid',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
      ...(state.pickerEnabled ? ['https://www.googleapis.com/auth/drive.file'] : []),
    ].join('\n');
    const reportOK = reportMatches(state.report, state);
    $('reportSummary').hidden = !reportOK;
    $('folderLink').hidden = true;
    $('finalStatus').textContent = reportOK
      ? '已讀取伺服器的設定與 Drive 保存紀錄。可以直接開啟看板；Google 登入與學生使用結果以實際畫面為準。'
      : '在 Google 執行套用並更新部署後，直接開啟看板。本頁不代替 Google 執行結果。';
    if (reportOK) {
      $('reportSummary').textContent = '設定已保存並回讀；資料位於老師的獨立私人看板資料夾。';
      if (/^[A-Za-z0-9_-]+$/.test(state.report.rootFolderId || '')) {
        $('folderLink').href =
          'https://drive.google.com/drive/folders/' + state.report.rootFolderId;
        $('folderLink').hidden = false;
      }
    }
    $('credentialStatus').textContent = state.clientId
      ? secrets.clientSecret
        ? '登入設定已讀取，其他欄位已自動帶入。'
        : reportOK
          ? '已讀取先前保存的設定紀錄。'
          : '已保留用戶端資料；密鑰請重新匯入。'
      : '尚未匯入 Google 設定檔。';
    $('pickerFields').hidden = !state.pickerEnabled;
    $('projectStatus').textContent = state.projectNumber
      ? '專案編號已帶入：' + state.projectNumber
      : '匯入登入用戶端後，會自動帶入專案編號。';
    $('setupSummary').textContent =
      (state.email || '老師帳號') +
      ' · MyPad 共學牆 · 私人 Drive · Google 直接入口 · 分享／QR 自動連動 · ' +
      (state.pickerEnabled ? '已選擇 Drive 選檔' : 'Drive 選檔稍後設定');
    if (state.step === 3) prepare();
  }
  function render(focus = false) {
    doc
      .querySelectorAll('[data-step]')
      .forEach((s) => (s.hidden = Number(s.dataset.step) !== state.step));
    for (const id of [
      'email',
      'scriptUrl',
      'webAppUrl',
      'cloudProjectId',
      'clientId',
      'projectNumber',
    ])
      $(id).value = state[id];
    $('pickerMode').value = state.pickerEnabled ? 'full' : 'later';
    $('steps').replaceChildren(
      ...STEP_NAMES.map((name, i) => {
        const b = doc.createElement('button'),
          n = doc.createElement('span');
        n.className = 'num';
        n.textContent = String(i + 1);
        b.append(n, doc.createTextNode(name));
        b.type = 'button';
        if (i === state.step) b.setAttribute('aria-current', 'step');
        b.onclick = () => go(i);
        return b;
      }),
    );
    $('stepCount').textContent = '步驟 ' + (state.step + 1) + ' / ' + STEP_NAMES.length;
    $('progress').value = state.step + 1;
    $('previous').disabled = state.step === 0;
    $('next').hidden = state.step === 3;
    links();
    if (focus) doc.querySelector('[data-step="' + state.step + '"] h2').focus();
  }
  function go(step) {
    state.step = Math.max(0, Math.min(3, step));
    say('');
    persist();
    render(true);
    win.scrollTo?.({ top: 0, behavior: 'instant' });
  }
  for (const id of [
    'email',
    'scriptUrl',
    'webAppUrl',
    'cloudProjectId',
    'clientId',
    'projectNumber',
  ])
    $(id).oninput = () => {
      const value = $(id).value.trim();
      if (value === state[id]) return;
      state[id] = value;
      changed();
      if (id === 'clientId') {
        state.projectNumber = projectNumber(value);
        $('projectNumber').value = state.projectNumber;
      }
      persist();
      links();
    };
  $('webAppUrl').addEventListener('blur', () => {
    try {
      state.webAppUrl = webUrl(state.webAppUrl);
      $('webAppUrl').value = state.webAppUrl;
      $('urlStatus').textContent = '已整理為正式看板網址。';
      persist();
      links();
    } catch (e) {
      $('urlStatus').textContent = state.webAppUrl ? e.message : '貼上網址後自動整理格式。';
    }
  });
  for (const id of ['clientSecret', 'pickerKey'])
    $(id).oninput = () => {
      const value = $(id).value.trim();
      if (value === secrets[id]) return;
      secrets[id] = value;
      changed();
      persist();
      links();
    };
  $('pickerMode').onchange = () => {
    state.pickerEnabled = $('pickerMode').value === 'full';
    changed();
    persist();
    render();
  };
  doc
    .querySelectorAll('[data-copy]')
    .forEach(
      (b) =>
        (b.onclick = () =>
          copy(
            $(b.dataset.copy).value,
            { code: '程式碼.gs', page: 'Index.html', manifest: 'appsscript.json' }[b.dataset.copy],
          )),
    );
  doc
    .querySelectorAll('[data-copy-text]')
    .forEach((b) => (b.onclick = () => copy(b.dataset.copyText, '內容')));
  $('copyEmail').onclick = () => {
    if (state.email) copy(state.email, '老師信箱');
    else say('請先填入老師信箱。', true);
  };
  $('copyScopes').onclick = () => copy($('scopeList').textContent, 'Google 授權範圍');
  $('copyRedirect').onclick = () => {
    try {
      copy(entryFor(state).callback, '重新導向網址');
    } catch {
      say('請先在第一步貼上正確的部署網址。', true);
    }
  };
  $('copyEntry').onclick = () => {
    try {
      copy(entryFor(state).app, '看板入口連結');
    } catch (e) {
      say(e.message, true);
    }
  };
  // 既有看板轉換不需要匯入密鑰；僅產生受伺服器擁有者檢查保護的入口設定。
  $('copyGoogleUpgrade').onclick = () => {
    try { copy(googleOnlyUpgradeSource(state), 'Google 直接入口轉換程式'); }
    catch (e) { say(e.message, true); }
  };
  $('closeCopy').onclick = () => $('copyDialog').close();
  $('copyDialog').addEventListener('close', () => {
    $('copyFallback').value = '';
  });
  $('previous').onclick = () => go(state.step - 1);
  $('next').onclick = () => {
    const error = stepError(state.step, state, secrets);
    if (error) say(error, true);
    else go(state.step + 1);
  };
  $('oauthFile').onchange = async () => {
    const file = $('oauthFile').files[0];
    if (!file) return;
    const generation = ++importGeneration;
    try {
      const expectedUrl = entryFor(state).callback;
      if (file.size > 65536) throw Error('OAuth JSON 檔案過大，請確認選對檔案。');
      const text = await file.text();
      if (generation !== importGeneration || expectedUrl !== entryFor(state).callback) return;
      const c = credentials(text, expectedUrl);
      changed();
      state.clientId = c.clientId;
      state.projectNumber = projectNumber(c.clientId);
      secrets.clientSecret = c.clientSecret;
      state.cloudProjectId = c.cloudProjectId;
      $('clientSecret').value = c.clientSecret;
      persist();
      render();
      say('Google 登入資料、專案編號與新入口已自動配對。');
    } catch (e) {
      if (generation === importGeneration) say(e.message, true);
    } finally {
      $('oauthFile').value = '';
    }
  };
  $('copySetup').onclick = () => {
    try {
      setup = setupSource(state, secrets);
      $('setupCode').value = setup;
      $('setupDetails').hidden = false;
      return copy(setup, '套用程式（含密鑰，只貼到自己的 Setup.gs）');
    } catch (e) {
      say(e.message, true);
    }
  };
  $('reportInput').oninput = () => {
    const text = $('reportInput').value.trim();
    if (!text) {
      $('reportStatus').textContent = '';
      return;
    }
    try {
      const report = parseReport(text, state);
      state.report = report;
      $('reportInput').value = '';
      $('reportStatus').textContent = '已讀取這個看板的保存紀錄。';
      persist();
      links();
    } catch (e) {
      $('reportStatus').textContent = e.message;
    }
  };
  $('clearSecrets').onclick = () => {
    clearSecrets();
    links();
    say('此頁密鑰已清除，進度保留。');
  };
  $('openBoard').onclick = (e) => {
    try {
      entryFor(state);
      clearSecrets();
      links();
      say('已使用新的多帳號登入入口；請在看板以 Google 登入。');
    } catch (error) {
      e.preventDefault();
      say(error.message, true);
    }
  };
  $('downloadRecord').onclick = () =>
    download('MyPad-設定紀錄.json', {
      ...safeState(state),
      exportedAt: new Date().toISOString(),
      evidence: reportMatches(state.report, state)
        ? 'server-config-and-drive-report'
        : 'settings-only-no-server-report',
      liveLoginVerified: false,
      studentTestVerified: false,
      credentialsIncluded: false,
    });
  $('exportProgress').onclick = () => download('MyPad-安裝進度.json', safeState(state));
  $('importProgress').onchange = async () => {
    const file = $('importProgress').files[0];
    if (!file) return;
    const generation = ++importGeneration;
    try {
      if (file.size > 32768) throw Error('進度檔過大。');
      const text = await file.text();
      if (generation !== importGeneration) return;
      const next = restoreState(text);
      clearSecrets();
      state = next;
      persist();
      render();
      say('已接續進度；尚未套用時，請重新匯入密鑰。');
    } catch (e) {
      if (generation === importGeneration) say(e.message, true);
    } finally {
      $('importProgress').value = '';
    }
  };
  $('reset').onclick = () => $('resetDialog').showModal();
  $('cancelReset').onclick = () => $('resetDialog').close();
  $('confirmReset').onclick = () => {
    clearSecrets();
    state = newState(nonce());
    $('reportInput').value = '';
    $('reportStatus').textContent = '';
    $('resetDialog').close();
    persist();
    render(true);
    say('已重新開始；Google 專案與資料保持不變。');
  };
  win.addEventListener('pagehide', () => {
    clearSecrets();
  });
  persist();
  render();
  return { getState: () => safeState(state), getSecrets: () => ({ ...secrets }), go };
}
if (typeof document !== 'undefined') startWizard();
