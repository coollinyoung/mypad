# MyPad 雲端版 v0.2.110（工具 0.1.42） · 文件修訂 1

## 共作白板關閉後仍可放大唯讀檢視

授課教師可在「功能與設定 → 功能開關 → 教學活動」切換「共作白板」，每個看板預設關閉。關閉後，原本看得到白板貼文的師生仍可點縮圖或「開啟白板 · 唯讀」放大檢視，按「關閉」返回。

關閉時，已開啟的作品也會轉為唯讀。師生都不能新增白板或修改筆跡，畫筆、橡皮擦、復原、清空及共作範圍等工具會隱藏。原有作品與貼文可見範圍不變。牆面畫筆仍可獨立使用。

要繼續共作，請由授課教師重新開啟功能。按「畫筆 → 共作白板」，選欄位及共作範圍，按「收回並發文」。指定小組的白板只讓該組和有權限的教師書寫，學生仍須符合投稿權限及活動時間。等「已儲存」再匯出課程 ZIP，匯入後核對作品並重新指定共作範圍。

## 安裝與更新

請在原工具選「軟體更新」，先更新 Windows 工具，再核對原 Google 帳號與部署網址，結束授課後更新原看板。勿建立新的部署。

下載後請先比對 SHA-256。離線包可在無網路時解壓與安裝，登入及使用 Google 服務需要網路。Windows 更新清單有數位簽章，安裝程式未加上 Authenticode 簽章。

## 發布前驗收

949 項自動測試通過。隔離教室中以兩位同組模擬成員同時書寫，步驟依序編號，其他組唯讀。關閉共作後可點貼文放大唯讀，已開啟的作品同步隱藏工具，禁止修改。重新開啟後作品保留，仍依原權限書寫。課程 ZIP 匯入後筆跡仍在，新班級由授課教師重新指定共作範圍。雲端驗證使用模擬 Apps Script 與 Drive。 本次未安排真人學生跨裝置測試。

## 下載與教學

- [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.110)
- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.42/MyPad-Cloud-Installer-0.1.42-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.110/MyPad-Cloud-Offline-v0.2.110.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.110/MyPad-Cloud-Offline-v0.2.110.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.110/MyPad-v0.2.110.zip)
- [教師包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.110/MyPad-v0.2.110.zip.sha256)
- [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.110/MyPad-Workshop-v0.2.110-docs-r1.zip)
- [教學包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.110/MyPad-Workshop-v0.2.110-docs-r1.zip.sha256)
- [研習網站](https://coollinyoung.github.io/mypad/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.42/MyPad-Cloud-Workshop-HTML-docs-r1.zip)
- [簡報 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.42/MyPad-Cloud-Workshop-HTML-docs-r1.zip.sha256)
- [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)
- [協同教師與授權](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)
- [發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.110-docs-r1-publication.json)
