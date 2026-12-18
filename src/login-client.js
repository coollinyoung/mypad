/**
 * 【繁體中文註解版】單一登入按鈕與登入狀態機
 * checking、idle、preparing、redirecting、finishing、signedIn 控制按鈕文字與可見性；登入成功後整個登入區隱藏。
 * generation 防止舊登入請求在登出後重新接管畫面。PKCE verifier 先保存並確認寫入，再前往 Google 選帳號頁。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
// Prefer a single click. A blocked popup gets a verified, user-activated link.
// A delayed request must never reopen login after logout or a newer attempt.
/**
 * setupLogin — 以注入的 api、pending、launch 等介面組成登入狀態機，便於測試而不必真的登入 Google。回傳控制方法供主程式處理既有 session、登出及回跳。
 */
export function setupLogin({
  document,
  api,
  pending,
  id,
  digest,
  launch,
  flush = async () => {},
  target = () => null,
  landing = 'home',
  accept,
  afterLogin,
  hasSession,
  tell,
  handle,
  now = Date.now,
}) {
  const $ = (id) => document.getElementById(id);
  // 代次 generation 每次新操作遞增，舊請求回來時即使成功也不能更動較新的狀態。
  let phase = 'checking',
    generation = 0,
    destination;
  function cancel() {
    destination?.cancel();
    destination = null;
  }
  function show(next) {
    phase = next;
    if (next !== 'idle' && $('loginPopupHelp')) {
      $('loginPopupHelp').hidden = true;
      $('loginPopupLink').removeAttribute('href');
    }
    const signedIn = next === 'signedIn',
      checking = next === 'checking';
    $('loginLoading').hidden = !checking;
    $('loginPanel').hidden = checking || signedIn;
    $('loginButton').hidden = checking || signedIn;
    $('loginButton').disabled = next !== 'idle';
    $('loginButton').textContent =
      next === 'preparing'
        ? '正在準備登入…'
        : next === 'redirecting'
          ? '正在前往 Google…'
          : next === 'finishing'
            ? '正在完成登入…'
            : '使用 Google 登入';
    $('finishButton').disabled = next === 'finishing' || next === 'preparing';
    if (signedIn) {
      $('handoffCode').value = '';
      $('loginFallback').open = false;
    }
  }
  function signedIn() {
    generation++;
    cancel();
    show('signedIn');
  }
  function reset() {
    generation++;
    cancel();
    pending.clear();
    show('idle');
    $('handoffCode').value = '';
    $('loginFallback').open = false;
  }
  /**
   * begin — 點一次就準備登入並導向 Google。先建立可導向目標，再保存 verifier、flush 儲存、向伺服器取得授權網址；每個 await 後核對代次以防取消後繼續。
   */
  async function begin() {
    if (phase !== 'idle' || hasSession()) return;
    const request = ++generation;
    show('preparing');
    try {
      // This must run before the first await for the direct-link popup fallback.
      destination = launch();
      const verifier = id();
      pending.set({ verifier, at: now(), wordcloud: target() });
      await flush();
      if (request !== generation) return;
      const challenge = await digest(verifier);
      if (request !== generation) return;
      const r = await api('beginLogin', challenge, landing);
      if (request !== generation) return;
      show('redirecting');
      await destination.navigate(r.url);
      if (request !== generation) return;
      destination = null;
      show('idle');
      if ($('loginPopupHelp')?.hidden === false) tell('');
      else tell('已開啟 Google 登入頁，請選擇帳戶。', false, { needsAction: true });
    } catch (e) {
      if (request === generation) {
        cancel();
        show('idle');
        handle(e);
      }
    }
  }
  /**
   * finish — 使用短期交接碼及原 verifier 交換 MyPad session，清除待登入資料後載入看板。不能只因回到頁面就假設已登入。
   */
  async function finish(code) {
    // 回跳後要找回這一次登入的分頁資料。重整或已取消的流程不能覆蓋另一個帳號的新工作階段。
    if (phase === 'finishing') return;
    const request = ++generation;
    cancel();
    show('finishing');
    try {
      const p = pending.get();
      if (!p || now() - p.at > 600000)
        throw { message: '請回到開始登入的原看板，或重新使用 Google 登入。' };
      const r = await api('finishLogin', code.trim(), p.verifier);
      if (request !== generation) return;
      pending.clear();
      accept(r, p);
      show('signedIn');
      tell('');
      await flush();
      if (request !== generation) return;
      await afterLogin();
    } catch (e) {
      if (request === generation) {
        show(hasSession() ? 'signedIn' : 'idle');
        handle(e);
      }
    }
  }
  $('loginButton').onclick = begin;
  $('finishButton').onclick = () => finish($('handoffCode').value);
  show('checking');
  return {
    begin,
    finish,
    reset,
    signedIn,
    showLogin: () => show('idle'),
    unavailable: () => show('unavailable'),
  };
}
