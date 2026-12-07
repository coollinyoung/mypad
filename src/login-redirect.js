/**
 * 【繁體中文註解版】接回 OAuth 登入後的看板流程
 * 解析回跳參數，將短期交接代碼交給登入控制器，保留原本看板或文字雲活動的目標。
 * 交接代碼不是永久登入 token；真正的 session 仍由伺服器完成交換與驗證。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.66 的應用程式行為。
 */
// Apps Script replaces query parameters when given {}; null preserves them.
// Keep the board/activity route when removing the one-use login fragment.
export function finishLoginRedirect(script, finish) {
  if (!script?.url) return;
  script.url.getLocation((location) => {
    const hash = new URLSearchParams(location.hash || ''),
      code = hash.get('login');
    if (!code) return;
    hash.delete('login');
    try {
      script.history.replace({}, null, hash.toString());
    } catch {}
    finish(code);
  });
}
