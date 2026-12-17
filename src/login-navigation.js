/**
 * 【繁體中文註解版】登入時如何跳到 Google 頁面
 * 優先透過可信外殼頁作頂層導向；直接開啟 Apps Script 的情況則準備新視窗備援。
 * 需要彈出視窗時必須在使用者點擊事件內、第一次 await 之前建立，否則可能被瀏覽器擋下。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
import { googleLoginURL } from '../hosted-entry/core.js';

// Credentialless frames can open a destination but cannot retain a WindowProxy.
// A null return is also normal with noopener: never treat it as popup rejection.
// Call only synchronously inside a user click, with a URL prepared beforehand.
/**
 * openGoogleAuthorization：在使用者點擊後前往 Google 授權頁，避免多出第二個登入按鈕。
 */
export function openGoogleAuthorization(win, url) {
  win.open(googleLoginURL(url), '_blank', 'noopener,noreferrer');
}

/**
 * createLoginDestination：準備可導向 Google 的視窗或可信外殼路徑。
 */
export function createLoginDestination(win, host, fallback) {
  // 在點擊事件中先取得可導向的位置。授權網址可能稍後才回傳，平板瀏覽器可能攔截非使用者觸發的視窗。
  if (host?.canNavigateLogin)
    return { navigate: (url) => host.navigateLogin(googleLoginURL(url)), cancel() {} };
  // Older/self-hosted shells and direct Apps Script links: reserve a tab inside
  // the click event, before any asynchronous API call consumes user activation.
  let tab;
  try {
    tab = win.open('about:blank', '_blank');
  } catch (error) {
    if (!fallback) throw error;
  }
  // 若 Safari 阻擋彈窗，改由學生直接點擊同一筆、已核對來源的授權連結。
  if (!tab && fallback) return {
    navigate(url) { fallback(googleLoginURL(url)); },
    cancel() {},
  };
  if (!tab)
    throw Error('瀏覽器未開啟登入視窗。請允許此看板開啟彈出式視窗，再按「使用 Google 登入」。');
  let navigated = false;
  const cancel = () => {
    if (!navigated)
      try {
        tab.close();
      } catch {}
  };
  try {
    tab.opener = null;
    tab.document.title = 'MyPad · 正在前往 Google';
    tab.document.documentElement.lang = 'zh-Hant';
    tab.document.body.textContent = '正在前往 Google 帳戶選擇頁，請稍候…';
  } catch {
    cancel();
    throw Error('無法準備 Google 登入視窗，請重新登入。');
  }
  return {
    navigate(url) {
      if (tab.closed) throw Error('登入視窗已關閉，請重新登入。');
      tab.location.replace(googleLoginURL(url));
      navigated = true;
    },
    cancel,
  };
}
