# MyPad 雲端版 v0.2.97 · Windows 雲端工具 0.1.29 · 文件修訂 3｜最終交付清單

Windows 雲端工具 0.1.29（文件修訂 3）修正安裝目錄內的「使用說明.md」版號，同步更新「使用說明.html」、離線包與下載連結。看板已是 v0.2.97 時只須更新工具，無須重新部署。原網址、授權、課程與附件保留。

本次雲端看板 801 項、Windows 工具 106 項測試通過。解開 x64 安裝檔後，resources 內的「使用說明.md」與「使用說明.html」分別與 cloud-installer/README.md 及 GUIDE.html 逐位元組相符。內附看板與原 v0.2.97 簽章清單的 SHA-256 相同。

本次公開下載與更新驗收請見 https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json 。

分組操作見兩款雲端簡報第 104 頁，各 106 頁。前次分組版的文件驗收見 https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r2-publication.json 。

前次三版驗收摘要　雲端版、本機版與板橋國小版的分組功能共通過 1,434 項自動測試（801、103、263、267 項，含雲端工具）。正式發布後核對 129 項公開網頁與檔案，下載 33 個 Release 附件，大小和 SHA-256 全數相符。舊版可下載新版並核對快取，新版可正確辨識版本。更新測試使用隔離環境，未在授課主機執行覆蓋安裝。保留原網址與資料。海山國小版等待校方補齊權限，學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

在「功能表」的「班級與資料」中開啟「學生分組與欄位投稿權限」。等學生登入並加入看板，輸入組數，選「順序分組」或「亂數分組」，按「自動分組」。

36 人分 6 組時，每組 6 人。順序分組依首次加入看板的先後排列。學生總表在姓名旁顯示組別，可手動調整。預設補齊各組專屬欄位。學生只能在自己組和全班共用欄位新增貼文，其他組看不到「＋」。教師仍可在各組投稿。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Cloud-Installer-0.1.29-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json)

[PDF、HTML、TXT、ZIP 交付清單](https://coollinyoung.github.io/mypad/delivery/)

已有看板請從「軟體更新」更新原部署，保留網址與資料。完整解壓縮說明包後，請開啟 `START.html`。

| 類別 | 下載與教學 |
| --- | --- |
| 安裝與部署 | [Windows 雲端工具 0.1.29（EXE）](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Cloud-Installer-0.1.29-x64.exe) · [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/) · [教師手動部署包（ZIP）](https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-v0.2.97.zip) |
| 教學與簡報 | [完整離線說明包（修訂 3）](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip) · [藍白簡報（106 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠簡報（106 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) |
| 另存簡報 | [藍白簡報 HTML](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-workshop-blue.html) · [墨綠簡報 HTML](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-workshop-green.html) |
| 教師刪除與還原 | [教師刪除學生貼文、留言與回覆](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md) · [刪除示範（第 60 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-60) |
| AI 助教與串接 | [AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [API 串接步驟](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md#%E6%88%91%E8%A6%81%E8%AE%93%E5%A4%96%E9%83%A8%E5%B7%A5%E5%85%B7%E7%9B%B4%E6%8E%A5%E9%80%81%E7%A8%BF) · [AI 助教示範（第 102 頁）](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [MCP 轉接器原始碼](https://github.com/coollinyoung/mypad/blob/main/tools/mypad-mcp.mjs) |
| 交接與維護 | [完整 測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [操作驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/VALIDATION.md) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [GitHub 專案](https://github.com/coollinyoung/mypad) |
| 校驗與驗收 | [完整離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip.sha256) · [安裝程式校驗清單](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/SHA256SUMS.txt) · [教師部署包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-v0.2.97.zip.sha256) · [程式驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-validation.json) · [程式發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json) |

## 驗收

看板自動測試 801 項通過，工具另有 106 項通過。前次看板發布時，教師部署 ZIP 已核對 35 個檔案。分組測試涵蓋首次加入順序、亂數分配、總表標記及跨組投稿限制。

上次看板發布紀錄　原 Google 看板從 v0.2.96 第 35 版更新至 v0.2.97 第 36 版。上傳回應中斷後比對已上傳內容並接續原工作。原網址、存取設定、授權範圍與 9 筆課程檔案及資料夾紀錄均一致。原網址回應 HTTP 200，腳本與樣式符合建置檔。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

60f78f00168aef290945d1ccac664ea4248e6a28539c897b3a08aef40067fa72

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。
