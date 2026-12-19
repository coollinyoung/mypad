# MyPad 雲端版 v0.2.109（工具 0.1.41） · 文件修訂 1

## 共作白板

授課教師在「功能與設定 → 功能開關 → 教學活動」開啟「共作白板」。每個看板預設關閉，停用後保留作品，原本的牆面畫筆仍可使用。

按「畫筆 → 共作白板」，選發文欄位和共作範圍。指定小組欄位可讓同組一起畫，其他組唯讀。共用欄位可選「全班共作」，也能只開放教師書寫。學生只能擦除自己的筆跡，仍須符合投稿權限和活動時間。

在白板畫圖或留白，按「收回並發文」。點貼文縮圖可放大續畫，已發布的筆跡會逐筆儲存。等「已儲存」再收回。匯出課程 ZIP 前先完成儲存，匯入時請用支援共作白板的版本，核對作品並由授課教師重新指定共作範圍。

## 安裝與更新

請在原工具選「軟體更新」，先更新 Windows 工具，再核對原 Google 帳號與部署網址，結束授課後更新原看板。勿建立新的部署。

下載後請先比對 SHA-256。離線包可在無網路時解壓與安裝，登入及使用 Google 服務需要網路。Windows 更新清單有數位簽章，安裝程式未加上 Authenticode 簽章。

## 發布前驗收

948 項自動測試通過。隔離教室中以兩位同組模擬成員同時書寫，步驟依序編號，其他組唯讀。教師關閉開關後共作停止，重開後作品保留。課程 ZIP 匯入後筆跡仍在，新班級由授課教師重新指定共作範圍。雲端驗證使用模擬 Apps Script 與 Drive。 本次未安排真人學生跨裝置測試。

## 下載與教學

- [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.109)
- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.41/MyPad-Cloud-Installer-0.1.41-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.109/MyPad-Cloud-Offline-v0.2.109.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.109/MyPad-Cloud-Offline-v0.2.109.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.109/MyPad-v0.2.109.zip)
- [教師包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.109/MyPad-v0.2.109.zip.sha256)
- [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.109/MyPad-Workshop-v0.2.109-docs-r1.zip)
- [教學包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.109/MyPad-Workshop-v0.2.109-docs-r1.zip.sha256)
- [研習網站](https://coollinyoung.github.io/mypad/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.41/MyPad-Cloud-Workshop-HTML-docs-r1.zip)
- [簡報 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.41/MyPad-Cloud-Workshop-HTML-docs-r1.zip.sha256)
- [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)
- [協同教師與授權](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)
- [發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.109-docs-r1-publication.json)
