# MyPad 雲端版 v0.2.92 · Windows 雲端工具 0.1.23 · 文件修訂 3｜最終交付清單

授課教師與協同教師可按學生貼文上方的垃圾桶，或展開留言，按姓名旁的「刪除留言」或「刪除回覆」。請先核對作者和內容，再按確認視窗中的刪除按鈕。

貼文移到原作者的回收區，只有原作者能還原，附件和討論會保留。刪除單則留言會保留下方的回覆。老師與原留言者可在「已刪留言」還原，仍須符合活動時間設定。

學生只能刪除自己的內容。老師不能代改學生的文字，也不能刪除另一位老師的貼文。學生檢視維持唯讀。

已有看板請從「軟體更新」更新原部署，保留網址與資料。完整解壓縮說明包後，請開啟 `START.html`。

| 類別 | 下載與教學 |
| --- | --- |
| 安裝與部署 | [Windows 雲端工具 0.1.23（EXE）](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.23/MyPad-Cloud-Installer-0.1.23-x64.exe) · [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/) · [教師手動部署包（ZIP）](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-v0.2.92.zip) |
| 教學與簡報 | [完整離線說明包（修訂 3）](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip) · [藍白簡報（105 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠簡報（105 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) |
| AI 助教與串接 | [AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [AI 助教示範（第 102 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [MCP 轉接器原始碼](https://github.com/coollinyoung/mypad/blob/main/tools/mypad-mcp.mjs) |
| 交接與維護 | [完整 測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [操作驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/VALIDATION.md) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [GitHub 專案](https://github.com/coollinyoung/mypad) |
| 校驗與驗收 | [完整離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip.sha256) · [安裝程式校驗清單](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.23/SHA256SUMS.txt) · [教師部署包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-v0.2.92.zip.sha256) · [程式驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json) |

[教師刪除與還原](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md)

## 安裝與更新

工具 0.1.5 以上請從「軟體更新」檢查、下載更新，下課後再確認更新。若先更新了工具，請重開工具，確認原看板也已更新。0.1.4 或更早的工具請先用原 Windows 帳號覆蓋安裝。保留原部署、網址、授權設定、課程和附件，不要建立新看板。

## 驗收

雲端看板 788 項、Windows 工具 103 項自動測試通過。封裝內 26 個檔案比對一致，登入取消、逾時、關閉視窗、DPAPI 加密與更新紀錄復原測試通過。 在欄位、電子牆、表格、時間軸與地圖驗證貼文、留言及回覆的刪除入口、取消與操作結果。

原 Google 看板由 v0.2.91（第 30 版）更新至 v0.2.92（第 31 版）。先驗證加密備份，上傳回應中斷後比對內容，接續原工作。更新後核對原網址、存取設定、授權範圍及 9 個 Drive 項目，均與更新前相符。原網址回應 HTTP 200，前端程式與樣式比對一致。

已核對 Windows 安裝檔和封裝程式，未在教師日用電腦執行覆蓋安裝。更新清單已簽章，Windows 安裝檔未做 Authenticode 簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

正式發布後，請用下列公開下載驗收紀錄核對安裝程式、部署包、雙配色簡報、離線包與線上更新。紀錄另外保存在 GitHub，避免把離線包自己的雜湊寫回包內。 [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json)

MyPad由板橋國小 楊凱文製作　Email:coollinyoung@gmail.com

### 正式發布後驗收與文件修訂 3

已公開下載並比對雲端看板 9 件與 Windows 工具 10 件附件，19 件大小與 SHA-256 均相符。另回讀 28 個網站與原始檔。雲端版 v0.2.91 與工具 0.1.22 均可查得新版，簽章、下載、快取重讀及最新版判斷均通過。教師刪除操作見雙配色簡報第 60 頁。

文件修訂 2 的完整離線包包含 198 個項目。已公開下載並核對 4 件文件附件，另完成 26 項公開回讀。[查看文件修訂 2 驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r2-publication.json)。

文件修訂 3 補齊教師刪除與還原規則、完整 測試學生操作及前次公開下載驗收結果。程式、安裝檔及更新通道不變，已更新程式的老師無須重新安裝。

[程式公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip.sha256) · [文件回讀](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r3-publication.json)
