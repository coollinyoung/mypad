# 修改與測試指南

## 來源與產物分開

閱讀及修改 `src/`、`installer/`、`hosted-entry/`。`dist/Code.gs`、`dist/Index.html` 由建置重建，直接改它們會在下次 build 遺失。Google Apps Script 使用的是這兩份建置產物，不是逐一貼入所有來源模組。

## 修改功能的順序

以新增一個互動開關為例：

1. 在 `feature-settings.js` 定義鍵、名稱、分類與說明。
2. 在對應核心規則加入 `requireInteraction` 或必要權限檢查。
3. 在 `.gs` RPC 確認只接受已驗證身分，並走既有鎖定及保存流程。
4. 在畫面控制器加入設定與回饋，處理忙碌、失敗、登出及切換身分。
5. 測試學生不能直接呼叫管理 RPC，測試關閉後舊資料仍保留。

只改按鈕的 `hidden`／`disabled` 只能改善畫面，不能當作權限保護。也不要讓前端直接傳入 `role:'teacher'` 就取得管理資格。

## 修改保存規則時

- 先讀現有 operationId、signature、revision 的用法；同一次重試保留識別，內容改變才開始新操作。
- 保持同一鎖內的讀取、檢查及寫入，不要在取鎖之前用舊資料計算後再整份覆蓋。
- 新欄位應給舊資料合理預設；不要因舊板缺欄位就清空整板。
- 對完整資料寫入後，再產生使用者可見的投影。不可用學生快照回寫 board.json。
- 釋放 Blob URL、相機 stream、計時器及 PDF 工作；關閉視窗不會自動清理所有非同步作業。

## 測試命令

```sh
npm run verify:annotations
npm run build
npm test
```

原有 559 項測試涵蓋權限、貼文／留言、排序、複製、獨立儲存、登入、學生檢視、傳輸及控制器等。Apps Script 服務透過模擬物件測試；不會因此登入真實教師帳號或向正式 Drive 建檔。

只跑一組測試也要先完成需要的 build，例如：

```sh
node --test test/word-cloud.test.mjs
```

先在 `test/` 確認實際檔名。不要把完整測試通過解讀為所有瀏覽器、Google 權限政策或 250 人容量都已實測。

`tools/verify-annotations.mjs` 以 Babel 解析 AST，再移除註解與位置資料，核對 `docs/annotation-baseline.json`。它用來證明這次註解版沒有改動被追蹤模組的語法結構，不是禁止日後功能修改。您日後真的改功能時，此檢查應出現差異；先審查變更並補相應測試，不要為了通過而盲目替換基準。

## 本機預覽

```sh
npm run preview
```

預設為 `http://127.0.0.1:4173/`。需要不同連接埠時可使用 `MYPAD_PREVIEW_PORT`。示範的 `MYPAD_DEMO` RPC 只用虛構資料，畫面操作成功不會保存在老師的 Drive。

## 封裝與公開版本

`npm run package` 執行建置與測試，再按白名單封裝 ZIP；檔案摘要寫入 SHA256SUMS。可分發包不包含 node_modules、實際憑證、Setup.gs、線上診斷報告或班級資料。

本註解版本相對原工作目錄的封裝差異：

- `tools/build.mjs` 不複製個人的線上操作報告，改輸出公開版 build-info。
- 提供通用驗證說明，取代包含實際帳號或部署資訊的安裝報告。
- 增加 Babel parser、AST 檢查命令及文件；原應用依賴的鎖定版本保持不變。
- 樣式展開排版，HTML 僅加入說明註解；應用 JavaScript／Apps Script 不改運算邏輯。

## 容量測試工具

`tools/capacity-server.gs`、`capacity-test.html`、`build-capacity-test.mjs` 是選用開發工具，不在正式 Code.gs 的建置清單。它們的存在不代表測試已完成；不要將測試入口併入一般教師部署，也不要對正式班級直接執行壓力測試。

本次工作只做本機驗證與 GitHub 發布，沒有修改既有 Google 部署或重新執行暫停的負載測試。
