# 0.1.4 更新可靠性修正

雲端 v0.2.77（文件修訂 3），Windows 雲端工具 0.1.4：內附 0.2.77，補強下載／驗證狀態、Google 延遲讀回與中斷接續。部署確認完成後開啟原看板；瀏覽器無法啟動時保留完成狀態與可複製網址。原網址、登入設定及課程資料沿用。

工具 0.1.4 的 57 項測試通過：含實際 HTTP 串流在 99% 停滯／斷線、下載完成但本機保存失敗、Google 寫入後回應遺失與重開接續，以及瀏覽器啟動失敗。Google 故障情境使用替身，不等於本次重做真人跨版本或新安裝驗收。

首次請覆蓋安裝 0.1.4，保留原 Windows 使用者的加密設定。下載的雲端程式存於 `%APPDATA%\mypad-cloud-installer\cloud-bundles`；它不是 Windows 安裝 EXE。

2026-12-12 使用工具 0.1.4 的實際更新引擎與既有教師授權，再次核對並套用原部署的 0.2.77。程式內容相同，工具省略內容上傳，實際建立 Google 第 15 版並更新原部署（第 14 → 15 版）。工作記錄與指定欄位的 API 查詢均確認第 15 版；剛完成時另一個讀回曾暫時回傳第 14 版，已另行核對。原網址、存取設定、OAuth 範圍及 9 個 Drive 項目比對一致，沒有重跑 Setup 或寫入課程。原教師視窗整頁重新整理後，登入、課程與 105% 縮放保留。這是同版本實際接續驗收，不是新的跨版本或首次登入測試。

實際開啟原網址時，Windows 已接受瀏覽器啟動請求，但預設 Chrome 的多帳號視窗轉到 /u/2 後顯示 Google「無法開啟檔案」；原教師無痕視窗則正常。工具不能判定外部瀏覽器的登入狀態。若遇此情況，請複製原網址，貼到只登入原教師帳號的視窗，不要重建部署或課程。

## 0.1.3 線上更新與版權

> 雲端 v0.2.77（文件修訂 3），Windows 雲端工具 0.1.4：內附 0.2.77，補強下載／驗證狀態、Google 延遲讀回與中斷接續。部署確認完成後開啟原看板；瀏覽器無法啟動時保留完成狀態與可複製網址。原網址、登入設定及課程資料沿用。 [交付清單](../docs/FINAL-DELIVERY.md) · [本版驗收](../docs/releases/v0.2.77-validation.json)。

歷史雲端 v0.2.74／Windows 雲端工具 0.1.3：加入製作者聲明及可點擊 Email，工具新增簽章驗證的線上雲端程式下載。下載不會套用正式部署，老師須另按更新。原網址、登入設定與課程資料保留；該次 Google 服務使用替身，未重做正式部署或真人授權。v0.2.77 的正式部署與教師驗收另見上方本版報告。

完整操作、備份範圍、簽章來源與維護流程見 [ONLINE-UPDATES.md](../docs/ONLINE-UPDATES.md)。內附負載仍可離線選用；線上下載只接受已簽署的固定來源，不載入任意更新網址。

# MyPad 雲端安裝與更新工具

Windows 11 x64 工具 **0.1.4**，內附 MyPad 雲端 **0.2.77**。用來部署及更新 Google Apps Script＋Drive 雲端版；不是需要教師電腦保持開機的單機教學版。

首次完成 Google 必要設定後，工具會保存原專案與部署。下次開啟按「一鍵更新原看板」，自動備份程式、上傳、核對、建立版本並更新原部署。學生繼續使用原 `/exec` 網址。

**歷史 0.1.0 驗證範圍（未在本版重做）：** 2026-12-09 獨立 Google 專案已完成首次安裝、學生身分加入及投稿、雲端 0.2.70 → 0.2.71 更新與復原至 0.2.70。原網址及存取設定不變，師生重新整理後保留登入與權限；升級後新增貼文在復原後仍在，課程 JSON 與下載附件 SHA-256 比對一致。工具 29 項自動測試通過。本次使用兩個真實成人 Google 帳號分別擔任教師與學生角色，並非真實在學學生或所有版本遷移驗收。 詳見 [驗證紀錄](VALIDATION.md)。

## 0.1.3 更新內容

內附雲端 0.2.74：看板名稱與說明區改為透明，背景直接透出，深色背景及照片調整文字配色。更新引擎、登入與加密保存格式未變；不需要重新初始化課程。此次完成本機預覽與自動測試、封裝核對，未進行正式 Google 更新／真人登入。ilovecoollin 測試仍停止。

## 下載與教學

- [Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.4/MyPad-Cloud-Installer-0.1.4-x64.exe)
- [Release、驗證紀錄與 SHA-256](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.4)
- [線上 HTML 安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/)
- [雙配色研習簡報：第 86 頁起](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-86)

下載不需 GitHub 帳號；首次 Google 設定與本人授權仍需完成。此為工具正式版；既有教師 ZIP 手動部署路線仍保留。

## 教師使用

1. 執行 `MyPad-Cloud-Installer-0.1.4-x64.exe`，安裝至個人電腦。可選目錄並建立桌面捷徑。
2. 開啟桌面「MyPad 雲端安裝與更新」。左側「首次 Google 設定」會逐步引導。
3. 完成以下一次性設定並匯入 JSON，按「連接 Google 帳號」親自選帳號及允許權限。
4. 新老師使用「建立新的 MyPad」；已有看板的老師使用「更新原有 MyPad」。後者不需重做看板的登入用戶端。
5. 完成一項安裝或更新後，首頁會記住此帳號的看板，日後可直接按「一鍵更新原看板」。需要換專案時仍可從下方清單選擇。

工具先使用安裝包內附的雲端版本，也可透過「檢查新版」取得已簽章的後續版本；不從任意網址下載程式。本機登入與工作記錄保留。網路中斷可從「工作與版本復原」接續；切換 Windows 使用者或移到另一台電腦時，需重新授權，不能搬用原機加密權杖。

## 首次必要 Google 設定

### A. 讓 Windows 工具取得管理權限（每位教師一次）

1. 在 [Apps Script 使用者設定](https://script.google.com/home/usersettings) 開啟 **Google Apps Script API** 存取。
2. 在自己可管理的 Google Cloud 專案啟用 **Apps Script API** 與 **Google Drive API**。可沿用原 MyPad Cloud 專案，不必刪除原用戶端。
3. 在 Google Auth Platform 完成品牌／使用對象。若發布狀態是「測試」，到「目標對象」→「測試使用者」→「新增使用者」，輸入要登入工具的老師 Email → 按 Enter → 儲存，確認名單出現信箱；即使是專案擁有者也要加入。資料存取權加入：

   ```text
   openid
   https://www.googleapis.com/auth/userinfo.email
   https://www.googleapis.com/auth/script.projects
   https://www.googleapis.com/auth/script.deployments
   https://www.googleapis.com/auth/drive.metadata.readonly
   ```

4. 建立 OAuth **「電腦版應用程式」** 用戶端，下載 JSON，按工具的「匯入電腦版 OAuth JSON」。這個類型使用臨時 localhost 回跳，不需填網頁 URI。
5. 按「連接 Google 帳號」，在系統瀏覽器親自完成 Google 授權，回到工具。

工具只讀取 Drive **檔案中繼資料**，用來列出老師的 Apps Script 專案與核對安裝回條，不讀取課程檔案內容。學校政策可能禁止 API 或 OAuth 範圍；這類限制需管理員處理。Google 撤銷／到期時需重新登入，不能保證永久不再授權。

### 登入顯示 403 access_denied（只允許測試人員）

若 Google 明確顯示應用程式處於測試階段、只允許核准的測試人員，先核對**電腦版 JSON 所屬的 Cloud 專案**，將本次登入的完整 Email 加到該專案測試名單並儲存。重新啟動工具的登入請求；舊的等待若已逾時，按「連接 Google 帳號」重試。完成標準是瀏覽器顯示「已連接 Google」，且 Windows 工具右上方顯示帳號、安裝按鈕已啟用；只在 Cloud 設定頁看到自己的 Email 不代表工具已授權。無須為此刪除 JSON、重建專案或公開發布應用程式。其他 403 錯誤須依 Google 文字另外判斷。

### B. 建立全新 MyPad 的登入用戶端（每個獨立系統一次）

1. 按「開始安裝」，工具自動建立私人專案、上傳完整程式、建立只有老師可開啟的安裝部署並取得 `/exec`。
2. 畫面會停在「需要首次 Google 設定」。複製重新導向 URI；在 Google 建立 OAuth **「網頁應用程式」** 用戶端，將完整 URI 加到「已授權的重新導向 URI」，下載 JSON 並匯入工具。不要誤填到 JavaScript 來源。
3. 看板登入所需基本範圍為 `openid`、`userinfo.email`、`userinfo.profile`。授權畫面與使用對象須依 Google 政策設定；測試模式需加入實測帳號。工具不會代替教師接受政策或調整組織限制。
4. 工具開啟 Google 私人安裝頁。老師親自完成要求的 Google 授權後，程式自動建立私人 Drive 資料夾、保存看板登入設定並產生回條。
5. 工具讀回成功回條後，移除暫存安裝程式，以**相同部署 ID／網址**發布正式看板並開啟。

看板的網站、登入回跳、分享連結與 QR 均使用老師自己的 Apps Script `/exec`。不需 GitHub Pages、Cloudflare、學校伺服器或 Firestore。Google 的藍色來源提示列仍由 Google 控制。多 Google 帳號環境仍依雲端版直接入口限制處理，本工具不會取消 Google 的限制。

初次自動安裝預設不啟用 Drive 選檔器及 Classroom，減少初始 API／金鑰設定；一般附件上傳仍保留。之後可依雲端文件選配。**更新既有看板時會沿用原選配功能與設定。**

## 已有看板如何更新

連接原擁有者 Google 帳號 → 載入專案 → 選擇原正式部署 →「備份並更新原看板」。首次選定後，後續按首頁「一鍵更新原看板」。

工具自動執行：

1. 核對擁有者、MyPad 程式與原正式版本，拒絕未發布草稿或暫存密鑰程式。
2. 將原始碼及部署設定加密備份在本機，備份成功才上傳。
3. 更新主程式、`Index.html` 與必要 manifest；保留其他客製檔案、既有額外範圍及資料庫依賴。
4. 上傳後逐檔 SHA-256 比對，再建立不可變版本並讀回核對。
5. 更新原 `deploymentId`，核對網址、執行身分與存取設定沿用。

**不重新初始化，不讀寫既有 Script Properties、Drive 課程、附件或背景。** 這也是更新保留原 OAuth 登入設定與課程資料的做法；程式備份不是完整課程備份。未來版本若需要額外 Google 範圍，會先停下來要求必要授權。

按「復原更新前版本」可恢復程式與部署版本；新收到的學生作品不回溯。若其他人同時修改程式／部署，工具會停止，避免覆寫。Apps Script API 沒有跨檔案及部署的原子交易，更新期間請勿同時在編輯器或其他工具修改同一專案。

## 機密與本機檔案

- OAuth JSON、權杖、工作記錄及來源備份，使用 Electron `safeStorage`／Windows DPAPI 加密。加密不可用時不會降級成明文。
- 本機位置一般為 `%APPDATA%\mypad-cloud-installer\vault`；實際以 Electron 的 `app.getPath('userData')` 為準。每個檔案為 `.bin`，不同 Google 帳號的工作與預設看板分開。
- 首次設定上傳的暫存來源只有 AES-GCM 密文，解密金鑰放私人安裝頁 URL fragment，不進入 HTTP 查詢字串。正式部署不含暫存安裝入口。
- 不要將 Google 下載的 JSON 或帶 fragment 的私人安裝連結分享給學生／上傳 GitHub。JSON 是老師自行下載的原始檔，工具不會自動刪除它。
- 安裝檔目前未購買 Windows 程式碼簽章；發行時需明確標示版本與 SHA-256。若 Windows 顯示安全提示，應由教師自行確認來源，工具不會代為略過。

## 開發與建置

```powershell
# 先在雲端 repo 根目錄建置與安裝依賴
npm ci
npm run build
cd cloud-installer
npm ci
npm run prepare:bundle
npm test
npm run dist
```

安裝檔輸出：`release/MyPad-Cloud-Installer-0.1.4-x64.exe`。`release/`、`payload/`、`node_modules/` 不進 Git。產出物須保留 Electron 第三方授權與雲端套件授權。

- `desktop/main.cjs`：Electron 特權層，驗證 IPC 來源、串行工作、檔案匯入及 DPAPI。
- `lib/auth.mjs`：系統瀏覽器 OAuth PKCE、一次性 state 與 loopback callback。
- `lib/google.mjs`：Google REST API 包裝，不將權杖寫入訊息。
- `lib/engine.mjs`：可接續工作、更新、私人安裝回條與復原。
- `lib/bootstrap.mjs`：暫時的私人安裝頁，正式發布前移除。
- `lib/model.mjs`：部署／來源驗證及合併規則。
- `ui/`：繁體中文介面，sandbox＋contextIsolation，不接收機密。

## 為什麼仍有少量手動步驟

Google 不提供程式化建立 OAuth 用戶端的正式方式；本人登入、同意權限、使用對象及組織政策仍需在 Google 完成。官方依據：[OAuth 最佳實務](https://developers.google.com/identity/protocols/oauth2/resources/best-practices)、[啟用 Apps Script API 與帳號存取](https://developers.google.com/apps-script/api/how-tos/enable)、[桌面 OAuth 與 loopback](https://developers.google.com/identity/protocols/oauth2/native-app)。

此工具使用 REST 建立與更新專案／部署，沒有使用需要共用標準 Cloud 專案的 `scripts.run`。私人安裝階段透過 Apps Script 自己的授權頁執行初始化。獨立專案已驗證 Google 實際授權、Drive 回條、同網址發布及測試課程保存；已補驗學生角色投稿與 0.2.70／0.2.71 升級、復原；其他帳號政策、版本遷移與附件類型仍需分別驗證。

## 製作與聯絡

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
