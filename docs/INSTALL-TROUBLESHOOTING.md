# MyPad 安裝排錯：版本、Index 檔名與 Google 提示列

適用於 v0.2.70 教師部署包；沿用 Apps Script＋Drive 直接入口。遇到問題先對照下面訊息，不必重建專案或刪除課程資料。

## 先用同一份部署包

下載 [MyPad-v0.2.70.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.70/MyPad-v0.2.70.zip)，完整解壓縮到新的資料夾。從這個資料夾開啟 **START.html**，並使用它提供的 **Code.gs、Index.html、appsscript.json**。不要混用其他資料夾、舊下載或舊精靈分頁的檔案。

精靈右上角與主程式 `MP.VERSION` 是產品版本。本包均為 **0.2.70**；暫存 Setup 設定中的 `version` 是設定格式版本，本版仍為 **0.2.69**，這是正常的。不要手動把所有版本字串改成相同數字。

## 1. 執行 runMyPadSetup：安裝設定不屬於這個專案

**畫面訊息：**「安裝設定不屬於這個專案，請重新複製正確的編輯器網址。」

這個訊息不一定代表網址填錯。程式會一起檢查設定格式、版本、識別碼與專案 ID；舊主程式搭配新精靈，也可能出現相同訊息。這次已在本機重現舊主程式拒絕新版設定的情況，不能只看錯誤行號就判定線上版本。

1. 回到要安裝的 Apps Script 專案，確認目前登入的是保存作品的教師帳號。複製**這個專案**的編輯器網址，填入精靈第一步；不要填 Google Cloud 專案 ID 或 `/exec` 網址。
2. 從同一份新版精靈重新複製三個正式檔案，完整取代原專案對應內容，按儲存。程式碼檔可保留名稱「程式碼.gs」；HTML 名稱須為 `Index.html`。
3. 依下方「更新原部署」步驟發布這三個檔案。回到同一份精靈，保留自己的設定，重新匯入自己的 OAuth JSON（密鑰不保存於進度），重新產生並取代暫存 `Setup.gs`，再執行 `runMyPadSetup`。
4. 看到「MyPad 設定完成」後，刪除暫存 `Setup.gs`、儲存，再次更新原部署，開啟原 `/exec` 網址。

**預期結果：**安裝設定完成，老師可登入自己的看板。若仍失敗，先比對專案 ID、教師帳號與同包來源；不要刪除檢查條件、只改 Setup 的版本數字，或重新初始化既有課程。

已經安裝成功、只是更新說明文件的老師，不必重跑 Setup；尚未完成的新安裝才按以上步驟續做。既有外部入口轉換另見 [資料保留升級](GOOGLE-ONLY-ENTRY.md#既有看板轉換保留原資料)。

## 2. 開啟看板：找不到名為「Index」的 HTML 檔案

**畫面訊息：**`Exception: 找不到名為「Index」的 HTML 檔案`。

MyPad 以 `HtmlService.createTemplateFromFile('Index')` 載入網頁。`index.html` 的小寫 i 與 `Index.html` 不同。

1. 在 Apps Script 左側找 HTML 檔。如果是 `index.html`，從檔案旁的選單重新命名，名稱輸入 **Index**（大寫 I）；Google 會加上 `.html`，不要輸入成 `Index.html.html`。
2. 如果沒有 HTML 檔，按 **＋ → HTML**，名稱輸入 **Index**，再貼入同包精靈的「複製網頁」內容。不要建立成 `Index.gs` 指令碼。確認清單顯示 `Index.html` 並儲存。
3. **更新原部署為新版本**，再重新整理原 `/exec`。只按儲存，已發布的網址仍可能執行舊版。

**預期結果：**網頁顯示 MyPad 登入頁或看板，不再出現找不到 Index。單純修正 HTML 名稱不需要重跑 `runMyPadSetup`，也不需要重建 Drive 資料夾。

## 每次改程式後：更新原部署

1. 先儲存專案，按 **部署 → 管理部署作業**，選擇正在使用的網頁應用程式。
2. 按 **鉛筆／編輯**，在「版本」選 **新版本**。
3. 按 **部署**，等待完成，再開啟原本結尾為 `/exec` 的網址並重新整理。

這裡是編輯原部署，不是再次「新增部署作業」。保留原部署 ID、網址、Script Properties 與 Drive 資料夾。Google 的「版本 1、2、3」是部署版本編號，不必等於 MyPad 產品版號；`/dev` 測試網址也不能取代學生使用的 `/exec`。

## 3. 頂端藍色 Google 提示列

**畫面文字：**「這個應用程式是由 Google Apps Script 的使用者建立」。

這是 Google 提供的來源資訊列，不是 MyPad 安裝失敗，也不是「Google 尚未驗證這個應用程式」的 OAuth 授權警告。兩者處理方式不同。

1. 若下方已正常顯示 MyPad，可直接使用；無須因這一列重新安裝或更改授權設定。
2. 若要騰出投影空間，點提示列最右側 **×**。重新整理或下次開啟時，提示列可能再次出現。
3. 關閉提示列後，可按 MyPad 的 **全螢幕** 進行教學，按 **Esc** 返回。這不會永久更改 Google 提示列。

截至 2026-12-08，Google 的公開 Apps Script 設定與 HTML Service 文件沒有提供永久移除此列的開關。MyPad 位於 Google 的隔離框架內，不能靠自身 CSS／JavaScript 直接移除外層內容；本版維持 Apps Script＋Drive，不以外部入口或遮蓋手法處理。OAuth 驗證也不等於移除這個來源提示列。

## 若是「目前無法開啟這個檔案」

這是另一種問題，不能當成 Index 檔名錯誤。使用同一位教師、單一 Google 帳號的 Chrome 設定檔，從原專案「管理部署作業」重新複製完整 `/exec`；核對部署仍有效及其存取設定。不同學生可在不同電腦用自己的帳號，不必共用老師帳號。詳見 [直接入口限制](GOOGLE-ONLY-ENTRY.md)。

## 求助時提供什麼

提供錯誤文字、發生步驟、精靈顯示的產品版本及是否已更新原部署即可。截圖請只擷取錯誤區；不要分享完整 Setup 程式、OAuth JSON、用戶端密鑰、API 金鑰或登入權杖。

## 教材與查證範圍

雙配色研習簡報第 **83–85 頁**依序示範這三種狀況，原第 **19–46 頁**安裝流程保留。新增頁的錯誤訊息卡是教學文字重現，不是真實 Google 截圖；既有 Google 操作截圖保留來源。這次使用者最後提供的畫面可確認教師已登入並顯示看板，不代表已重新驗收學生登入或全部功能。

- [Google：建立與更新部署](https://developers.google.com/apps-script/concepts/deployments)
- [Google：HTML 檔案與 Index 範例](https://developers.google.com/apps-script/guides/html)
- [Google：HTML Service 隔離限制](https://developers.google.com/apps-script/guides/html/restrictions)
- [Google：多帳號限制](https://developers.google.com/apps-script/guides/support/troubleshooting#issues_with_multiple_google_accounts)
