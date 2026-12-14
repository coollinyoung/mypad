# MyPad 雲端版 v0.2.94 · Windows 雲端工具 0.1.25 · 文件修訂 1｜最終交付清單

開啟「功能表」→「看板工具」。九個選項使用等寬圖示欄，同一欄的圖示和文字起點一致。窄畫面自動排成單欄。

「指定同儕互評」切換為「我的互評與回饋」，或「欄位顯示設定」更新隱藏數量時，圖示仍保留。長文字換行從文字起點接續。按鈕依原權限顯示。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.94-docs-r1-publication.json)

已有看板請從「軟體更新」更新原部署，保留網址與資料。完整解壓縮說明包後，請開啟 `START.html`。

| 類別 | 下載與教學 |
| --- | --- |
| 安裝與部署 | [Windows 雲端工具 0.1.25（EXE）](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.25/MyPad-Cloud-Installer-0.1.25-x64.exe) · [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/) · [教師手動部署包（ZIP）](https://github.com/coollinyoung/mypad/releases/download/v0.2.94/MyPad-v0.2.94.zip) |
| 教學與簡報 | [完整離線說明包（修訂 1）](https://github.com/coollinyoung/mypad/releases/download/v0.2.94/MyPad-Workshop-v0.2.94-docs-r1.zip) · [藍白簡報（105 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠簡報（105 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) |
| AI 助教與串接 | [AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [AI 助教示範（第 102 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [MCP 轉接器原始碼](https://github.com/coollinyoung/mypad/blob/main/tools/mypad-mcp.mjs) |
| 交接與維護 | [完整 測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [操作驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/VALIDATION.md) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [GitHub 專案](https://github.com/coollinyoung/mypad) |
| 校驗與驗收 | [完整離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.94/MyPad-Workshop-v0.2.94-docs-r1.zip.sha256) · [安裝程式校驗清單](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.25/SHA256SUMS.txt) · [教師部署包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.94/MyPad-v0.2.94.zip.sha256) · [程式驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.94-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.94-docs-r1-publication.json) |

[教師刪除與還原](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md)

## 驗收

原 Google 看板從 v0.2.93 第 32 版更新至 v0.2.94 第 33 版。原網址、存取設定與授權範圍均保留，9 筆課程檔案及資料夾紀錄一致。原網址回應 HTTP 200，腳本及樣式與建置檔相符。

看板自動測試 792 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。以 Chromium 與 WebKit 進行 12 組版面檢查，涵蓋 320 至 1440 像素、150% 及 200% 字級。九個按鈕同欄對齊、無溢出，隱藏按鈕不佔位。角色與隱藏欄數變動後仍保留圖示。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

341106b25fe83852a7c61b197ca536252d8e7e703b05e7a2a8b658cb2d31543e

更新清單有簽章。安裝檔未加 Authenticode 簽章。
