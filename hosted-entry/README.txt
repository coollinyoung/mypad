MyPad v0.2.51 — 多帳號登入入口

一般安裝
開啟 START.html，貼上老師自己的 Apps Script /exec 部署網址。
精靈預設使用 MyPad 維護的共用 HTTPS 入口，不用另開網站或改這些檔案。
它自動產生 app.html?deployment=… 與 oauth.html?deployment=…，並在
套用時保存 MYPAD_PUBLIC_APP_URL 與 MYPAD_OAUTH_REDIRECT_URL。
Google OAuth 用戶端須加入精靈顯示的完整回跳網址，包含 deployment 參數。
分享連結、QR、複製看板與文字雲連結都沿用該教師的入口。

進階：學校自架入口
1. 將 app.html、oauth.html、app.js、oauth.js、core.js、routing.js、
   entry.css、config.js 上傳到同一個 HTTPS 資料夾。
2. 在 START.html 第一步的進階設定填此資料夾網址（以 / 結尾）。
3. 精靈自動更新入口、回跳與套用程式；在 Google 加入新的完整回跳 URI。
config.js 已支援從網址選擇部署，不必手動修改。config.example.js 僅供
仍使用單一固定部署入口的維護者參考，不要將其覆蓋到共用入口。

資料與相容性
入口使用 credentialless iframe 隔離 Google 多帳號 Cookie，須使用新版
Chrome 或 Edge；其他瀏覽器若不支援會顯示說明。Google 與學校政策仍適用。
作品、附件、背景與設定仍由各老師的 Apps Script／私人 Drive 管理。
每個部署使用獨立儲存前綴：分頁 sessionStorage 保存登入與草稿；
localStorage 只保留最多 10 分鐘的登入驗證資訊，供返回分頁使用，
逾期後在再次讀取時清除。OAuth 短期授權碼經過入口返回頁，清除網址列後
交由對應老師的 Apps Script 驗證；密鑰不放入網站檔案。
網站代管服務會處理網址與連線資訊。共用入口依賴 MyPad 維護網站的可用性；
需要自行管理時可採上方自架流程。Google 授權仍保留 state、PKCE、nonce、
登入瀏覽器綁定與一次性驗證。入口不共用教師憑證或擴大 Drive 權限。
