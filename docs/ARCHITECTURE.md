# 系統架構與資料流

新安裝採 Google 直接入口，`MYPAD_ENTRY_MODE=google`。`hosted-entry/` 僅保留舊部署相容性；教師包不包含外部網站。

## 執行位置

```mermaid
flowchart LR
  U[老師／學生瀏覽器] --> F[老師的 Apps Script /exec：Index.html + client.js]
  F -->|google.script.run| S[server.gs / boardRpc]
  S --> C[MyPadCore 純資料規則]
  S --> P[Script Properties：部署設定、看板索引及文字雲待保存日誌]
  S --> K[CacheService：短期 session 與快照]
  S --> D[老師私人 Drive：每板資料夾]
  U --> G[Google 帳號選擇與授權]
  G -->|原 /exec 的 OAuth callback| S
```

`src/*.js` 不一定都在瀏覽器執行。`bundle.js` 將核心規則打包成 `MyPadCore`，供 Apps Script 使用；瀏覽器也匯入部分共用規則。`*.gs` 只能在 Apps Script 執行，不能用 Node 直接當正式服務啟動。

## 一次投稿如何保存

```mermaid
sequenceDiagram
  participant B as 瀏覽器
  participant S as Apps Script
  participant C as 核心規則
  participant D as Drive
  B->>S: token、operationId、貼文草稿
  S->>S: 驗證 session，取得 Script Lock
  S->>D: 讀取目標 board.json
  S->>C: 身分／功能／欄位／附件／版號驗證
  C-->>S: 修改後資料、changed
  S->>D: 保存並依管線核對結果
  S->>S: 更新／失效快取，釋放鎖
  S-->>B: saved 或錯誤
  B->>B: 顯示保存結果並刷新看板
```

瀏覽器只能把操作請求送進來，不能指定自己是老師，也不能以任意 Drive fileId 下載資料。公開附件只有 MyPad 的附件識別，服務端再核對該附件是否仍附屬於可讀貼文。

## Google 直接登入與回跳

1. `login-client.js` 點擊時建立 verifier，保存後先等待 `flush`，確保導向後還能取回。
2. `beginLogin` 產生短期登入請求，Google 畫面讓使用者選 Gmail 或學校帳號。
3. Google 回到設定的 HTTPS `oauth.html`，外殼再交給相同 Apps Script 部署處理。
4. 服務端交換授權碼、驗證簽章及 token 聲明，產生短期交接碼。
5. 原看板以交接碼加 verifier 完成 `finishLogin`，取得 MyPad session。
6. 直接入口使用 Apps Script 網頁內的瀏覽器儲存接續 session；過期或儲存失效需重新登入。Google 驗證與頁面重新整理仍須真實帳號實測。

v0.2.69 的 google 模式不使用外部外殼；登入回跳與分享由 boardURL_、hostedEntry_ 統一取得原 /exec。舊部署未轉換時，仍可使用 credentialless 外殼；該相容路徑不代表新直接入口支援多帳號。每個瀏覽器設定檔只登入一個 Google 帳號。

## 更新速度從哪裡來

`board-polling.js` 前景以 3 秒為基準排程，只保留一個在途讀取；重複刷新合併成後續一次。開啟文字雲時暫停整板輪詢，`cloud-polling.js` 改為單一在途讀取，前次回應後等待約 10～15 秒；錯誤時延長間隔，避免全班反覆增加請求。

伺服器用短期快照減少重讀 Drive；版本不變可少傳資料。資料保存完成仍以 Drive 為準。這套設計降低延遲，但不把 Google 網路、配額與執行時間變成可保證的 5 秒服務承諾。

## 獨立資料夾與整板複製

```mermaid
flowchart TD
  A[教師提出複製，帶來源版號] --> B[建立 preparing 記錄與操作識別]
  B --> C[cloneTeachingBoard 重建資料 ID]
  C --> D[新資料夾與暫存複製計畫]
  D --> E[分段實體複製附件及背景]
  E --> F{每份檔案是否驗證完成}
  F -- 否 --> E
  F -- 是 --> G[替換來源 fileId，保存新 board.json]
  G --> H[標記完成，提供新看板網址]
```

單次 Apps Script 有執行時間限制，因此不能假設一次複製請求能完成所有大檔。進度保存在計畫中，重試接續。舊資料遷移還會比對來源摘要，確認準備期間原資料沒有改變才切換指標。

同一看板中的「複製貼文／欄位」和跨看板複製是兩個層級：跨板才必須取得完全獨立的實體附件。刪除看板為軟刪除，保留原附件供還原。

## 建置流程

`tools/build.mjs` 使用 esbuild 產生 MyPadCore 及瀏覽器程式，合併 `.gs` 為 `dist/Code.gs`，將 CSS、瀏覽器程式和 PDF.js 資源放入 `dist/Index.html`，再產生安裝精靈與示範頁。安裝精靈嵌入的是這次建置產物，並不是另一套獨立手工維護的 MyPad。

`tools/package.mjs` 執行測試後，使用 `teacher-package.mjs` 白名單封裝。這也是為何不能直接把整個工作目錄壓縮交給其他老師。

## 師生首頁與課程路由

師生完成登入後先到「我的看板」。Google 登入回跳帶有 `view=home`，子看板保留 `board` 以取得原登入驗證資料。前端先處理一次性驗證碼，再決定是否還原舊登入狀態。手動輸入驗證碼也會開啟首頁。清單讀取失敗時留在首頁供重試。

已有登入狀態時，`view=board` 開啟原始課程，`board` 指定子看板。從文字雲登入後，只有原課程的卡片會接續該活動。首頁只列出此部署內可管理或已加入的看板，清單與背景讀取均由伺服器核對權限。嵌入展示頁不列出私人課程。

## v0.2.67 文字雲可靠保存

`word-cloud-queue.gs` 先在 Script Properties 保存經身分與內容驗證的待辦，再共用 Script Lock 批次寫入 Drive。學生重試、讀取及每分鐘背景工作都可推進待辦；只有核對 Drive 寫入後，才回覆保存成功。操作編號與清空世代避免重複計算或復活已清空答案。

250 個虛擬學生實測全部保存，但最慢確認為 587.8 秒；改題與清空全班同步最慢為 25.4／21.2 秒。此結果不是 250 個真實 Google 登入或 5 秒服務保證。資料流、授權與測試細節見 [文字雲可靠保存報告](WORD-CLOUD-RELIABILITY.md)。
