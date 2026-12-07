# 快速安裝與部署

本指南對應這份 v0.2.68 程式及內建四步驟安裝精靈。Google 管理介面的名稱可能調整；實際執行身分與存取選項，請參照 [Apps Script 網頁應用程式官方說明](https://developers.google.com/apps-script/guides/web)。

## 先取得安裝精靈

老師可直接下載 [MyPad v0.2.68 教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.68/MyPad-v0.2.68.zip)，完整解壓縮，進入 `MyPad-v0.2.68` 資料夾，用電腦版 Chrome 或 Edge 開啟 `START.html`。不需要 Node.js、Git 或自行建置。版本說明與校驗檔在 [GitHub Releases](https://github.com/coollinyoung/mypad/releases/tag/v0.2.68)。

請下載明確命名的 `MyPad-v0.2.68.zip`；GitHub 自動提供的 `Source code` 壓縮檔是原始碼，不含建置好的精靈。

只有開發者修改原始碼後需要重新產生部署包時，才在專案目錄執行：

```sh
npm ci
npm run package
```

將 `release/MyPad-v0.2.68.zip` 交給老師，解壓縮後開啟 `START.html`。同一包可分給不同老師，但每位老師要建立自己的 Apps Script、Google 用戶端與 Drive 保存空間。ZIP 不包含任何既有教師的密鑰。

也可先執行 `npm run preview`，用 [本機安裝精靈](http://127.0.0.1:4173/START.html) 操作。預覽伺服器只綁定本機，不是給學生連線的正式服務。

## 四步驟

| 步驟 | 教師必要操作 | 精靈自動處理 |
| --- | --- | --- |
| 1. 建立 MyPad | 同一位老師登入 Google，建立 Apps Script，貼入三個部署檔，完成網頁應用程式部署 | 提供程式與資訊清單、整理網址、推導專屬入口 |
| 2. Google 登入 | 設定 Google Cloud／OAuth 品牌、使用對象、範圍與網頁用戶端，下載 JSON | 提供所需值、驗證 JSON、帶入 client ID 與專案編號 |
| 3. Drive 選檔 | 啟用 Picker／Drive API，建立並限制選檔 API key | 提供來源限制與專案對應檢查；亦可選稍後設定 |
| 4. 套用並開啟 | 貼入暫存 Setup.gs、執行授權、刪除暫存檔，再發布新版本 | 建立私人資料夾、綁定教師、保存設定及新入口，產生分享與 QR 的來源 |

### 1. 建立程式與第一次部署

精靈提供 `Code.gs`、`Index.html`、`appsscript.json`。把它們放入新的 Apps Script 專案，執行身分選老師自己，網頁存取依精靈要求選所有人／任何人，完成 Google 授權。將編輯器網址與正式 `/exec` 部署網址貼回精靈。

開放登入入口不等於公開 Drive 資料夾；MyPad 仍自行驗證 Google 身分及班級資格。若學校未提供必要存取選項，應由管理員處理政策限制，不能靠重複按部署解決。

### 2. 建立 Google 登入用戶端

使用網頁應用程式類型。重新導向 URI 應複製精靈產生的**完整 callback**，包含 `?deployment=…`。不要把 app.html、Apps Script 編輯器網址或另一位老師的 callback 放進去。Google 會核對設定的重新導向 URI，相關規則見 [OAuth Web Server 說明](https://developers.google.com/identity/protocols/oauth2/web-server)。

精靈提供基本身分與 `drive.file` 相關範圍。一般登入只取基本身分，使用 Drive 選檔時再取得對應授權。若 OAuth 專案仍處於測試狀態，測試使用者、發布或驗證要求須在 Google 專案中依實際情況完成；精靈不會替 Google 核准應用程式。

下載 OAuth JSON 後匯入精靈，勿貼入聊天、GitHub issue 或 README。JSON 中的 secret 僅留在此次精靈記憶體與老師主動產生的暫存設定程式。

### 3. 啟用 Drive 選檔

依精靈連結，在與 OAuth 用戶端相同的專案啟用 Google Picker API 與 Google Drive API。Picker 提供使用者選取自己的 Drive 檔案的介面，概念見 [Google Picker 官方說明](https://developers.google.com/workspace/drive/picker/guides/overview)。

目前程式指引 API key 限制為 Google Picker API，網站來源為：

```text
https://docs.google.com/*
https://script.google.com/*
https://*.googleusercontent.com/*
```

API key 供選檔使用，不是教師的 Drive OAuth token。精靈不會將它放入可匯出的安裝進度。略過選檔仍可使用一般上傳；作品仍保存於老師 Drive。

### 4. 套用設定與開啟

精靈產生 `Setup.gs`，在老師的 Apps Script 執行 `runMyPadSetup`。它會建立必要私人資料夾並保存設定，已有資料則保留。看到設定完成後刪除暫存 `Setup.gs`，儲存，再到既有部署選新版本發布。

完成後使用精靈提供的**看板入口**。不用逐項勾選檢核，也不必手動貼回成功報告。若 Google 回報錯誤，依錯誤處理；精靈顯示入口不等於已替您完成 Google 端操作。

## 公開入口與多帳號登入

輸入老師的部署網址後，`hosted-entry/routing.js` 推導：

```text
入口基底/app.html?deployment=這位老師的部署ID
入口基底/oauth.html?deployment=這位老師的部署ID
```

其他看板再加上 `board` 參數。這些網址由同一設定供登入、分享連結與 QR 使用，避免一處改新入口、另一處仍指向舊的錯誤頁。

預設基底為 `https://coollinyoung.github.io/Google-padlet/mypad-entry/v1/`，依賴該靜態站持續提供入口。要自行代管，將本包 `hosted-entry/` 檔案放到 HTTPS 資料夾，於精靈進階設定更換入口基底並同步 Google callback。此倉庫只是包含來源，不會自動替每個分支或 fork 發布 GitHub Pages。

## 重新整理、密鑰與進度

精靈保存步驟、Email、專案與網址等白名單進度；不保存 client secret 或 Picker key。重新整理後若需重新匯入憑證，是預期行為。

`Setup.gs` 是例外的暫存設定載體，內含密鑰，使用後應刪除。不要把完成個人設定後的工作資料夾整包分享出去，只使用 `npm run package` 白名單產生的 ZIP。

## 升級既有部署

使用 `INSTALL.html` 的升級段落，保留原專案及 Script Properties、看板索引與 Drive 資料，以新建置程式更新原部署版本。不要把首次安裝當成重設工具，不要刪除 board.json，也不要把新空白板資料覆寫舊板。

由 v0.2.66 或更早版本升級至 v0.2.67：將本包 Code.gs、Index.html、appsscript.json 更新至原 Apps Script 專案並儲存。由部署老師執行 initializeMyPad 一次，審閱 Google 新增的排程授權，成功後自動建立每分鐘背景補送工作。接著在「部署 → 管理部署作業」編輯原部署，版本選「新版本」發布，維持原網址。保留 Script Properties、Drive 資料與看板索引，不重跑 Setup.gs。學生不需新增授權。

## 問題定位

| 現象 | 先檢查 |
| --- | --- |
| 登入後出現 Google「無法開啟檔案」 | 是否使用精靈產生的新入口；分享／QR 是否仍是舊直連 |
| `redirect_uri_mismatch` | Google 用戶端 callback 是否完整且完全相符，包括部署參數 |
| 學校帳號無法用 Cloud 或開放所有人 | 學校管理員的服務及存取政策 |
| Picker 無法開啟 | 同專案 API 是否啟用、key 限制、數字專案編號與 OAuth 用戶端是否對應 |
| 刷新精靈後密鑰欄空白 | 預期設計；重新匯入，不從進度檔找密鑰 |
| 自動更新超過 5 秒 | Google RPC 延遲、配額、錯誤退避與背景分頁；不是只改輪詢常數即可保證 |

本流程未包含付費服務開通步驟；不代表 Google 配額、帳號政策或所有使用情境均無限制。

<a id="classroom"></a>
## 選用：Google Classroom 班級名單

1. 在同一個 OAuth 用戶端所屬 Cloud 專案啟用 Google Classroom API，不需另建 API 金鑰。
2. 到 Google Auth Platform → 資料存取權，新增以下三行；保留原有範圍。按「新增至資料表」→「更新」，再按主頁「儲存」。

```text
https://www.googleapis.com/auth/classroom.courses.readonly
https://www.googleapis.com/auth/classroom.rosters.readonly
https://www.googleapis.com/auth/classroom.profile.emails
```

3. 到 MyPad 齒輪 → 班級與資料 → 從 Google Classroom 匯入學生名單。連接目前教師帳號，親自完成唯讀授權。
4. 回看板載入班級，選擇授課班級、預覽學生及 Email，再匯入目前看板。

一般登入不要求這些額外授權。名單是匯入時的快照，相同 Email 合併，最多 250 名；重新匯入不移除舊名單中未出現的學生。學生仍須登入及加入看板。學校政策與 Google 的 OAuth 驗證要求仍適用；按「發布應用程式」不等於取得驗證核准。範圍用途已於 2026-12-07 核對 [Google Classroom 官方說明](https://developers.google.com/workspace/classroom/guides/auth) 與 [OAuth 正式使用要求](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance)。

## 升級後設定活動時間

1. 老師與學生重新整理自己的看板，確認回到原看板。
2. 老師開啟齒輪 → 活動時間，選「學生投稿」或個別活動。
3. 填寫開始與截止（臺北時間，精確到秒），選擇截止後是否保留留言／表情，再按「儲存時間」。
4. 舊看板沒有排程時保持不限時間。建議先用獨立測試活動確認，再設定正式課程。

完整規則與實作見 [教師操作手冊](TEACHER-GUIDE.md#activity-time)，已完成的線上驗證見 [活動時間實測](ACTIVITY-TIME-TEST.md)。

<a id="upgrade"></a>
## 升級至 v0.2.68：保留原課程與網址

已使用 v0.2.67：將 Code.gs、Index.html、appsscript.json 更新至原 Apps Script 專案並儲存，在「部署 → 管理部署作業」編輯原部署，選「新版本」發布，再重新整理原看板。保留原部署 ID、Script Properties 與 Drive 資料；不重跑 Setup.gs，本次不新增授權或觸發器。v0.2.66 或更早版本另須由部署老師執行一次 initializeMyPad，完成 v0.2.67 引入的背景補送排程授權。

本次不需新建 Cloud 專案或更換登入用戶端。新增欄位回傳最新看板，互評活動與全班功能開關分開控制。升級後可用測試欄位連續新增／更名，並檢查互評開關。

## 升級至 v0.2.67：啟用文字雲背景補送

1. 先備份原 Drive 看板資料夾，保留原 Apps Script、部署 ID、Script Properties 及看板索引。
2. 將本包 `Code.gs`、`Index.html`、`appsscript.json` 更新至原專案並儲存。
3. 在函式選單選 `initializeMyPad`，由部署教師執行一次並審閱 Google 新增的排程授權。這會保留既有看板資料並建立每分鐘背景補送工作。
4. 可在 Apps Script「觸發條件」確認 `flushWordCloudQueue_`。重複初始化不會重複建立相同工作。
5. 部署 → 管理部署作業 → 編輯原部署 → 新版本 → 部署。保持原執行身分與存取設定，重新整理原看板入口。
6. 用測試文字雲送出答案，等到「答案已存入 Drive」再結束。

此權限 `script.scriptapp` 屬於老師的 Apps Script，不加入學生 OAuth 範圍。新安裝精靈在 `runMyPadSetup` 已自動初始化。既有老師不必重建 Cloud 專案、不重跑 Setup.gs，也不需 Firestore 或信用卡。未安裝背景工作時保留同步保存；每分鐘是排程頻率，不保證一分鐘內完成。

### 課堂等待與同步限制

250 個虛擬學生線上實測：250／250 份答案完整存入 Drive，無缺漏或重複。收到保存確認的中位數 215.3 秒、P95 474.8 秒、最慢 587.8 秒（約 9 分 48 秒）。老師改題後全班最慢 25.4 秒更新，清空後最慢 21.2 秒更新；同步時間由教師操作起算。未達 5 秒同步，未涵蓋 250 個真實 Google 登入或完整瀏覽器繪圖。

學生送出後請保留分頁。重新整理可接續同一操作；尚未由伺服器收件時，關閉分頁或清除網站資料可能失去草稿。正式課程請先依實際規模試用，預留等待時間。詳見 [可靠保存與實測紀錄](WORD-CLOUD-RELIABILITY.md)。

## 安裝能否再自動化

官方 API 能支援授權後建立、上傳與發布程式，但安裝器需要另行取得管理權限，Google 本人驗證與適用的 OAuth 設定仍保留。詳見 [可行性、建議流程與驗收條件](INSTALLATION-AUTOMATION.md)。v0.2.68 尚未提供全自動安裝器。
