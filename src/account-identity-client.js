/**
 * 【繁體中文註解版】登入者姓名與 Email 顯示
 * 把目前 session 的身分放入頁首，方便教師分辨同名的 Gmail 與學校帳號。
 * 以文字節點輸出，不把姓名或信箱當成 HTML；未登入時清空 Email，避免殘留上個使用者的身分。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.58 的應用程式行為。
 */
// Show only the current signed-in user's identity; never a board owner's email.
export function showAccountIdentity(nameElement, emailElement, identity, placeholder = '尚未登入') {
  nameElement.textContent = identity?.name || identity?.email || placeholder;
  if (emailElement) {
    emailElement.textContent = identity?.email || '';
    emailElement.hidden = !identity?.email;
  }
}
