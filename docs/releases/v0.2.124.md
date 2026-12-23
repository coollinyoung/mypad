# MyPad 雲端版 v0.2.124（工具 0.1.56） · 文件修訂 1

## 看板選單僅備份及匯入單一看板

齒輪「看板資料」只提供「備份看板」與「匯入看板」。只列登入帳號擁有的看板，匯入建立副本，原看板不變。

單一看板存入 MyPad/Pad。選單不顯示整機操作、前綴、狀態及連結。

整機請從啟動程式或雲端工具的「資料與備份」操作，MyPad/Server 和 612-MyPad-YYYYMMDD-1 等自訂命名保留。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 安裝與更新

請在原工具選「軟體更新」，先更新 Windows 工具，再核對原 Google 帳號與部署網址，結束授課後更新原看板。勿建立新的部署。

下載後請先比對 SHA-256。離線包可在無網路時解壓與安裝，登入及使用 Google 服務需要網路。Windows 更新清單有數位簽章，安裝程式未加上 Authenticode 簽章。

## 發布前驗收

979 項自動測試通過。隔離驗證齒輪「看板資料」只提供「備份看板」與「匯入看板」，整機功能、前綴、狀態與連結不出現在此選單。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

## 下載與教學

- [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.124)
- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.56/MyPad-Cloud-Installer-0.1.56-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.124/MyPad-Cloud-Offline-v0.2.124.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.124/MyPad-Cloud-Offline-v0.2.124.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.124/MyPad-v0.2.124.zip)
- [教師包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.124/MyPad-v0.2.124.zip.sha256)
- [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.124/MyPad-Workshop-v0.2.124-docs-r1.zip)
- [教學包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.124/MyPad-Workshop-v0.2.124-docs-r1.zip.sha256)
- [研習網站](https://coollinyoung.github.io/mypad/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.56/MyPad-Cloud-Workshop-HTML-docs-r1.zip)
- [簡報 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.56/MyPad-Cloud-Workshop-HTML-docs-r1.zip.sha256)
- [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)
- [協同教師與授權](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)
- [發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.124-docs-r1-publication.json)
