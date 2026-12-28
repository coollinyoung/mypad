# MyPad 雲端版 v0.2.139（工具 v0.1.71）

## 教師研習｜校園裡，哪裡最涼快？

五年級自然課比較樹下與操場的氣溫。教師選用 OpenAI 或 Gemini，從設定金鑰、預覽三欄六篇，到改寫第一題並核對發布紀錄。沒有金鑰也能匯入範例練習。

[下載 PowerPoint](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Teacher-Workshop.pptx) · [三欄六篇操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/AI-LESSON.md) · [霧藍簡報](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-workshop-blue.html) · [森林綠簡報](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-workshop-green.html) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Cloud-Offline-v0.2.139.zip) · [部署包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Cloud-Offline-v0.2.139.zip.sha256)

PowerPoint 第 14～27 頁是五版共用課例。前 13 頁示範 Windows 免啟用碼版的登入操作。文件修訂 2 沿用原安裝檔、程式版本、網址與資料。研習請使用成人教師練習板，範例畫面採模擬回覆。真實 API 可能收費。

## OpenAI 與 Gemini 生成及預覽修正

在「看板工具 → AI 共用金鑰」選擇服務並套用金鑰。「已設定」只代表本分頁已暫存金鑰。開啟「AI 助教 → 生成貼文」，先試一篇不含個資的題目，按「生成並預覽」，核對後再發布。

展開「指定模型」，留白使用預設值。OpenAI 改用 gpt-6.1-terra，Gemini 使用 gemini-4-hydrogen。若專案無權使用，請改選可用型號。費率依模型而異。失敗會保留題目，請依提示核對權限、額度或服務狀態後再手動重試。

[API 串接圖解 PDF](https://github.com/coollinyoung/mypad/blob/main/docs/MyPad-AI-API.pdf) · [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md) · [需求與驗收](https://github.com/coollinyoung/mypad/blob/main/docs/SDD-ACT-08.md)

## 原看板更新

先備份。Windows 工具未簽署 Authenticode，請比對 SHA-256。先更新工具至 0.1.71，再重開工具，使用原 Google 帳號核對原專案、部署 ID 和 /exec 網址。下課後確認更新原看板至 v0.2.139，同版免部署。保留原網址、帳號、課程與附件。請勿重跑首次設定。

[線上更新說明](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [研習網站](https://coollinyoung.github.io/mypad/)

- [Windows 雲端工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.71/MyPad-Cloud-Installer-0.1.71-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Cloud-Offline-v0.2.139.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Cloud-Offline-v0.2.139.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-v0.2.139.zip)
- [教師包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-v0.2.139.zip.sha256)
- [雙配色研習教材](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Workshop-v0.2.139-docs-r2.zip)
- [教材校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/MyPad-Workshop-v0.2.139-docs-r2.zip.sha256)
- [工具 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.71/SHA256SUMS.txt)
- [看板 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.139/SHA256SUMS.txt)

安裝檔 SHA-256　85772f4d7e2ab0ed090df22b6347b95ebb931dc2e69d68fc30ce985b6a3c7fe7

## 發布前驗收

本版通過 1,034 項自動測試，0 失敗、0 略過。另通過五組 iPhone WebKit 共 15 次模擬。雲端看板與工具分別驗證，核對內附看板、安裝說明及簽署的更新清單。未對學校的正式部署寫入。ACT-08 在 Chrome 及行動版 WebKit 驗證生成操作。另以模擬方式核對兩項服務共 20 次請求及 4 次評量格式檢查，未使用真實金鑰。

另列真實 Gemini 與 OpenAI API 授權、評量與費用、成人教師真人登入、校內受管 iPad、實機安裝與升級、Excel 開檔、跨裝置同步、Drive 真人授權及雲端備份還原。只用隔離教室，不測正式學生或既有部署。另測真實 Apps Script 部署、OAuth、Drive 及多人負載。
