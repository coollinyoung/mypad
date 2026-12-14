# MyPad 雲端版 v0.2.93 · Windows 雲端工具 0.1.24 · 文件修訂 1｜最終交付清單

學生使用 iPad 或 MacBook 的 Safari，免安裝 Windows 程式。用 iPad 掃描班級 QR 碼或在 MacBook 開啟原連結，使用 Safari 登入 Google。若沒有跳出視窗，點「繼續前往 Google 登入」，保留原分頁。從「我的看板」選課，第一次加入時輸入老師的六位數代碼。

輸入貼文後點一次「發布」即可送出。若無法預覽鏡頭，可用裝置相機或選取照片。裝置能讀取的 HEIC／HEIF 相片會先轉成 JPG，讀取失敗可重選 JPG 或 PNG。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.93-docs-r1-publication.json)

已有看板請從「軟體更新」更新原部署，保留網址與資料。完整解壓縮說明包後，請開啟 `START.html`。

| 類別 | 下載與教學 |
| --- | --- |
| 安裝與部署 | [Windows 雲端工具 0.1.24（EXE）](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.24/MyPad-Cloud-Installer-0.1.24-x64.exe) · [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/) · [教師手動部署包（ZIP）](https://github.com/coollinyoung/mypad/releases/download/v0.2.93/MyPad-v0.2.93.zip) |
| 教學與簡報 | [完整離線說明包（修訂 1）](https://github.com/coollinyoung/mypad/releases/download/v0.2.93/MyPad-Workshop-v0.2.93-docs-r1.zip) · [藍白簡報（105 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠簡報（105 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) |
| AI 助教與串接 | [AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [AI 助教示範（第 102 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [MCP 轉接器原始碼](https://github.com/coollinyoung/mypad/blob/main/tools/mypad-mcp.mjs) |
| 交接與維護 | [完整 測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [操作驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/VALIDATION.md) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [GitHub 專案](https://github.com/coollinyoung/mypad) |
| 校驗與驗收 | [完整離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.93/MyPad-Workshop-v0.2.93-docs-r1.zip.sha256) · [安裝程式校驗清單](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.24/SHA256SUMS.txt) · [教師部署包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.93/MyPad-v0.2.93.zip.sha256) · [程式驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.93-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.93-docs-r1-publication.json) |

[教師刪除與還原](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md)

## 驗收

原 Google 看板從 v0.2.92 第 31 版更新至 v0.2.93 第 32 版。上傳確認中斷後，比對程式摘要並接續原工作。沿用原網址、存取設定及授權範圍，9 筆課程檔案及資料夾紀錄一致。原網址回應 HTTP 200，瀏覽器腳本和樣式均與建置檔相符。

看板自動測試 791 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。WebKit 以直向、橫向、窄畫面及桌面視窗檢查貼文、選圖、留言和回覆。另以模擬身分驗證登入視窗受阻及瀏覽器儲存受限時的接續流程。

WebKit 測試使用模擬身分。未用實體 iPad 或 MacBook 驗收真人登入、相機和原生 HEIC 解碼。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

72e8793d5d8d1bab44ced89f7acb9ac8872b106bf16b588528f9552101c8ed03

更新清單有簽章。安裝檔未加 Authenticode 簽章。
