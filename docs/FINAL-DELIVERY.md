# MyPad 雲端版 v0.2.105（工具 0.1.37） · 文件修訂 1

## 看板與啟動程式的更新入口

授課教師在「我的看板」或「功能與設定」按「軟體更新」，再按「開啟工具並檢查更新」。

請在 Windows 允許開啟雲端工具 0.1.37 以上版本，核對原看板後再按「結束授課並更新」。若未開啟，請從原電腦的工具選「軟體更新」。

更新時會核對檔案完整性。連線失敗請稍後重試，原有課程和附件保留。

## 安裝與更新

請在原工具選「軟體更新」，先更新 Windows 工具，再核對原 Google 帳號與部署網址，結束授課後更新原看板。勿建立新的部署。

下載後請先比對 SHA-256。離線包可在無網路時解壓與安裝，登入及使用 Google 服務需要網路。Windows 更新清單有數位簽章，安裝程式未加上 Authenticode 簽章。

## 發布前驗收

932 項自動測試通過。授課教師從首頁及課程看板點擊更新連結，檢查送出的部署代號。另向解出的 Windows 工具傳入相同格式的請求，確認首次開啟、再次喚起及部署不符時停止。未改動 Windows 預設通訊協定。以 WebKit 模擬 iPad Mini，從全新瀏覽器掃指定與預設看板，核對畫面、投影、PNG 和 PDF 內的 QR 碼。使用模擬登入，錯誤代碼遭拒，正確加入後重新整理仍在原看板。未使用實體 iPad。已核對工具內建看板、操作說明、更新清單簽章與版本。未覆蓋既有 Google 部署。 本次未安排真人學生跨裝置測試。

## 下載與教學

- [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.105)
- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.37/MyPad-Cloud-Installer-0.1.37-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.105/MyPad-Cloud-Offline-v0.2.105.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.105/MyPad-Cloud-Offline-v0.2.105.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.105/MyPad-v0.2.105.zip)
- [教師包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.105/MyPad-v0.2.105.zip.sha256)
- [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.105/MyPad-Workshop-v0.2.105-docs-r1.zip)
- [教學包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.105/MyPad-Workshop-v0.2.105-docs-r1.zip.sha256)
- [研習網站](https://coollinyoung.github.io/mypad/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.37/MyPad-Cloud-Workshop-HTML-docs-r1.zip)
- [簡報 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.37/MyPad-Cloud-Workshop-HTML-docs-r1.zip.sha256)
- [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)
- [協同教師與授權](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)
- [發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.105-docs-r1-publication.json)
