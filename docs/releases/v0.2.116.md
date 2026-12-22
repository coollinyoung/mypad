# MyPad 雲端版 v0.2.116（工具 0.1.48） · 文件修訂 1

## iPhone Safari 登入與班級碼重試

用 iPhone 相機掃描老師投影的班級 QR 碼，在 Safari 依畫面提供的帳號選項登入。首次加入請輸入該看板的六位數班級代碼。

若輸入錯誤，提示會出現在表單內。核對代碼後直接再按「加入班級」，不必等提示消失或重新掃碼。

小螢幕也能看見便利貼張數。橫向使用時可滑動工具列選色。請勿公開班級連結或代碼。

## 安裝與更新

請在原工具選「軟體更新」，先更新 Windows 工具，再核對原 Google 帳號與部署網址，結束授課後更新原看板。勿建立新的部署。

下載後請先比對 SHA-256。離線包可在無網路時解壓與安裝，登入及使用 Google 服務需要網路。Windows 更新清單有數位簽章，安裝程式未加上 Authenticode 簽章。

## 發布前驗收

964 項自動測試通過。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

## 下載與教學

- [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.116)
- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.48/MyPad-Cloud-Installer-0.1.48-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.116/MyPad-Cloud-Offline-v0.2.116.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.116/MyPad-Cloud-Offline-v0.2.116.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.116/MyPad-v0.2.116.zip)
- [教師包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.116/MyPad-v0.2.116.zip.sha256)
- [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.116/MyPad-Workshop-v0.2.116-docs-r1.zip)
- [教學包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.116/MyPad-Workshop-v0.2.116-docs-r1.zip.sha256)
- [研習網站](https://coollinyoung.github.io/mypad/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.48/MyPad-Cloud-Workshop-HTML-docs-r1.zip)
- [簡報 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.48/MyPad-Cloud-Workshop-HTML-docs-r1.zip.sha256)
- [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)
- [協同教師與授權](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)
- [發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.116-docs-r1-publication.json)
