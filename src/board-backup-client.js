import {archiveScope,restorePreview} from './course-archive.js';
/** 齒輪只處理單一看板。每次開啟重新取得清單，匯入一定另做確認。 */
export function setupBoardBackup({ context, api, id, handle }) {
  const $ = key => document.getElementById(key);
  const dialog = document.createElement('dialog');
  dialog.id = 'boardVault';
  dialog.className = 'small-dialog';
  dialog.setAttribute('aria-labelledby', 'vaultTitle');
  dialog.innerHTML = '<div class="dialog-heading"><h2 id="vaultTitle"></h2><button id="vaultClose" type="button" class="secondary">關閉</button></div>' +
    '<p id="vaultHint"></p><select id="vaultFiles" aria-label="備份檔案" hidden></select>' +
    '<div class="vault-actions"><button id="vaultStart" type="button"></button>' +
    '</div>' +
    '<p id="vaultStatus" role="status"></p><a id="vaultLink" target="_blank" rel="noopener noreferrer" hidden>開啟備份資料夾 ↗</a>';
  document.body.append(dialog);
  // 只有雲端工具指定的首頁能啟動整機操作。舊分頁暫存不可觸發整機操作。
  const intentKey = 'mypad:backup-intent';
  const query = new URLSearchParams(document.location?.search);
  const single = ['save', 'load'];
  let intent = document.body.dataset.vault || (query.get('view') === 'home' ? query.get('vault') : null);
  try {
    const previous = sessionStorage.getItem(intentKey);
    sessionStorage.removeItem(intentKey);
    if (single.includes(intent)) {
      sessionStorage.setItem(intentKey, JSON.stringify({intent, until:Date.now()+600000}));
    } else if (!intent && previous) {
      const prior = JSON.parse(previous);
      if (prior?.until > Date.now() && single.includes(prior.intent)) intent = prior.intent;
    }
  } catch {}
  let home = null;
  const isHome = () => $('teacherHome')?.hidden === false && home?.token === context().token;
  const allowed = () => isHome() ? home.canCreate : enabled;
  const hostAllowed = () => isHome() && home.canBackupHost;
  let hostDialog = false;
  let serial = 0, enabled = false, busy = false;
  const msg = s => { $('vaultStatus').textContent = s; };
  const controls = lock => {
    busy = lock;
    for (const el of dialog.querySelectorAll('button,select')) el.disabled = lock;
  };
  const close = () => {
    serial++; dialog.close(); controls(false); msg('');
    $('vaultFiles').replaceChildren();
    $('vaultLabelBox')?.remove();
    $('vaultLink').removeAttribute('href');
    $('vaultLink').hidden = true;
    $('vaultTitle').textContent = $('vaultHint').textContent = '';
    $('vaultStart').onclick = null;
    hostDialog = false;
  };
  $('vaultClose').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); if (!busy) close(); };
  async function open(load, host = false) {
    if (!allowed() || busy || (host && !hostAllowed())) return;
    const run = ++serial, { token } = context(), operation = id();
    hostDialog = host;
    const valid = () => serial === run && token === context().token && allowed() && (!host || hostAllowed());
    const scope = host ? 'host' : 'board', folder = host ? 'Server' : 'Pad';
    const select = $('vaultFiles'), start = $('vaultStart');
    $('functionDrawer').close();
    $('padOptions').close();
    $('vaultTitle').textContent = load ? host ? '匯入整機備份' : '匯入看板' : host ? '整機備份' : '備份看板';
    $('vaultHint').textContent = (load
      ? (host ? '匯入全部看板為獨立副本，保留現有部署。' : '匯入為新看板，保留原看板。') +
        '請選擇備份。'
      : (host ? '保存全部看板與附件。' : '請選擇您擁有的看板。') +
        '存至部署者的 Google Drive。') +
      ' 位置為 MyPad/' + folder + '。';
    $('vaultLabelBox')?.remove();
    if (host && !load) {
      select.insertAdjacentHTML('afterend', '<div id="vaultLabelBox"><label for="hostPrefix">整機備份檔名前綴（選填）</label> <input type="text" id="hostPrefix" maxlength="40" autocomplete="off" placeholder="例如 612" aria-describedby="hostPrefixHelp"><p class="hint" id="hostPrefixHelp">輸入 612 可存為 612-MyPad-YYYYMMDD-1。留空沿用原名，同日各班分別編號。</p></div>');
    }
    const input = $('hostPrefix');
    select.setAttribute('aria-label', load ? '備份檔案' : '選擇看板');
    $('vaultLink').hidden = true;
    select.hidden = true;
    select.replaceChildren();
    start.hidden = load || !host;
    start.textContent = load ? '檢查並預演' : '開始備份';
    msg('');
    dialog.showModal();
    const rpc = (action, extra = {}) => api('boardBackup', token, { action, scope, id: operation, ...extra });
    async function task(fn) {
      if (busy || !valid()) return;
      controls(true);
      try { await fn(); }
      catch (e) {
        if (valid()) {
          msg((load?'檢查或匯入失敗。':'備份失敗。')+(e.message || '操作未完成，請重試。'));
          if (e.code === 'LOGIN_REQUIRED') handle(e);
        }
      } finally { if (valid()) controls(false); }
    }
    $('vaultHint').textContent += ' '+archiveScope;
    let files = [];
    if (!load && !host) await task(async () => {
      msg('正在核對可備份的看板…');
      const result = await api('listMyBoards', token);
      if (!valid()) return;
      files = result.boards.filter(b => b.isOwner && !b.deleted);
      const current = document.body.dataset.board || '';
      for (const f of files) {
        const duplicate = files.filter(b => b.title === f.title).length > 1;
        const label = (f.title || '未命名看板') + (duplicate ? ' · ' + (f.id ? f.id.slice(0,8) : '預設') : '');
        select.add(new Option(label, f.id, false, f.id === current));
      }
      select.hidden = start.hidden = !files.length;
      msg(files.length ? '' : '目前帳號沒有可備份的自有看板。');
    });
    if (!valid()) return;
    start.onclick = () => task(async () => {
      msg(load ? '正在讀取及核對備份…' : '正在建立備份，請保持視窗開啟…');
      const item = files[select.selectedIndex];
      if ((load || !host) && !item) return;
      if (load) {
        const summary = {boards:0,posts:0,comments:0,files:0};
        let cursor={index:0,offset:0}, step;
        do {
          step = await rpc('preview', {source:item.id,...cursor});
          if (!valid()) return;
          if(step.summary) for(const field of Object.keys(summary))summary[field]+=step.summary[field];
          cursor=step.cursor;
          msg('預演核對中 · 看板 '+summary.boards+' / '+step.total+'，已核對 '+step.checked+' 個附件');
        } while(cursor);
        const preview=restorePreview(summary);
        msg(preview);
        if(!confirm(preview+'\n確定匯入備份？') || !valid())return;
      }
      const label = input?.value;
      if (input) input.disabled = true;
      let result;
      try { do {
        result = await rpc(load ? 'restore' : 'save', load ? { source: item.id } : host ? { label } : { boardId: item.id });
        if (!valid()) return;
        if (result.more) msg('正在核對看板及附件… ' + result.done + ' / ' + result.total);
      } while (result.more); } finally { if (input && valid()) input.disabled = false; }
      start.hidden = select.hidden = true;
      msg(load ? '已匯入 ' + result.boards + ' 個看板。請到「我的看板」重新整理。'
        : '已保存 ' + result.name + '\n' + 'Google Drive' +
          '／MyPad／' + folder + (result.warning ? '\n' + result.warning : ''));
      if (result.folder && /^[a-zA-Z0-9_-]+$/.test(result.folder)) {
        $('vaultLink').href = 'https://drive.google.com/drive/folders/' + result.folder;
        $('vaultLink').hidden = false;
      }
    });
    if (load) await task(async () => {
      msg('正在讀取備份清單…');
      const result = await rpc('list');
      if (!valid()) return;
      files = result.files;
      for (const f of files) select.add(new Option(f.name, f.id));
      select.hidden = start.hidden = !files.length;
      msg(result.warning || (files.length ? '' : '尚無可選的備份。'));
    });
  }
  $('saveBoardBackup').onclick = () => open(false);
  $('loadBoardBackup').onclick = () => open(true);
  function syncButtons() {
    $('saveBoardBackup').hidden = $('loadBoardBackup').hidden = !allowed();
    $('padMenu').hidden = !enabled;
    $('homePadMenu').hidden = !isHome() || !home.canCreate;
  }
  $('homePadMenu').onclick = $('padMenu').onclick = () => {
    if (!allowed()) return;
    $('functionDrawer').close();
    syncButtons();
    $('padOptions').showModal();
  };
  document.addEventListener('vault-home', e => {
    home = {token:context().token, canCreate:e.detail.canCreate, canBackupHost:e.detail.canBackupHost};
    if (hostDialog) close();
    syncButtons();
    const request = intent;
    intent = null;
    try { sessionStorage.removeItem(intentKey); } catch {}
    if (!['save','load','hostsave','hostload'].includes(request)) return;
    if (!home.canCreate || (request.startsWith('host') && !home.canBackupHost)) {
      $('homeStatus').textContent = '請改用有權限的教師帳號。';
      return;
    }
    void open(request.endsWith('load'), request.startsWith('host'));
  });
  return {
    sync(ok) {
      enabled = !!ok;
      syncButtons();
      if (dialog.open && (!allowed() || (hostDialog && !hostAllowed()))) close();
      if (!allowed() && $('padOptions').open) $('padOptions').close();
    },
  };
}
