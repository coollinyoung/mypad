/**
 * 【繁體中文註解版】接回 OAuth 登入後的看板流程
 * 先檢查登入回跳，再決定是否還原舊工作階段。原課程識別碼沿用同一組登入驗證資料。
 * 交接代碼不是永久登入 token；真正的 session 仍由伺服器完成交換與驗證。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
export async function finishLoginRedirect(script, finish) {
  // 交接資料只屬於這次回跳。修改成功頁時要保留原本的分頁導向與一次性處理。
  if (!script?.url?.getLocation) return false;
  const location = await new Promise((resolve) => {
    // 嵌入環境若未回覆，仍可使用原登入按鈕或手動輸入驗證碼。遲到的回覆不再切換帳號。
    const timer = setTimeout(() => resolve(null), 5000);
    const done = (value) => {
      clearTimeout(timer);
      resolve(value);
    };
    try {
      script.url.getLocation(done);
    } catch {
      done(null);
    }
  });
  const hash = new URLSearchParams(location?.hash || ''),
    code = hash.get('login');
  if (!code) return false;
  hash.delete('login');
  try {
    // Apps Script 的第二個參數傳 null 才會保留 board、view 等既有參數。
    script.history.replace({}, null, hash.toString());
  } catch {}
  await finish(code);
  return true;
}
