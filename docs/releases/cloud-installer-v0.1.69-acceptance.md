# MyPad 雲端安裝工具 v0.1.69 搭配看板 v0.2.137

## AI 共用金鑰新增「查看 API 金鑰申請圖解」

教師開啟「功能與設定 → 看板工具 → AI 共用金鑰」，選 Gemini 或 OpenAI，按「查看 API 金鑰申請圖解」另開教學分頁。Gemini 從第 2 頁開始，OpenAI 從第 4 頁開始。切回原分頁即可繼續填寫或套用，已設定後也能查看。在同一分頁、同一看板與同一教師帳號下，AI 助教和 AI 學習評量共用這個設定。

兩個工具的「設定共用金鑰」都開啟同一個遮蔽欄位。金鑰只暫存在記憶體，切換服務或重新整理後須重新設定。請勿把金鑰貼到貼文、投影或傳給他人。設定時不呼叫模型，使用前請確認校方規範、預覽內容和費用。

[API 串接圖解 PDF](https://github.com/coollinyoung/mypad/blob/cloud-installer-v0.1.69/docs/MyPad-AI-API.pdf) · [操作說明](https://github.com/coollinyoung/mypad/blob/cloud-installer-v0.1.69/docs/AI-LEARNING.md) · [需求與驗收](https://github.com/coollinyoung/mypad/blob/cloud-installer-v0.1.69/docs/SDD-ACT-08.md)

## 原看板更新

先備份。Windows 工具未簽署 Authenticode，請比對 SHA-256。先更新工具至 0.1.69，再重開工具，使用原 Google 帳號核對原專案、部署 ID 和 /exec 網址。下課後確認更新原看板至 v0.2.137，同版免部署。保留原網址、帳號、課程與附件。請勿重跑首次設定。

[線上更新說明](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [研習網站](https://coollinyoung.github.io/mypad/)

- [Windows 雲端工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.69/MyPad-Cloud-Installer-0.1.69-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/MyPad-Cloud-Offline-v0.2.137.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/MyPad-Cloud-Offline-v0.2.137.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/MyPad-v0.2.137.zip)
- [教師包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/MyPad-v0.2.137.zip.sha256)
- [雙配色研習教材](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/MyPad-Workshop-v0.2.137-docs-r1.zip)
- [教材校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/MyPad-Workshop-v0.2.137-docs-r1.zip.sha256)
- [工具 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.69/SHA256SUMS.txt)
- [看板 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.137/SHA256SUMS.txt)

安裝檔 SHA-256　dacd339e43d2f56ef80bbc826bebd063d539e3f00af1fe1ef0b81b5e4506bd76

## 發布前驗收

本版通過 1,025 項自動測試，0 失敗、0 略過。另通過五組 iPhone WebKit 共 15 次模擬。雲端看板與工具分別驗證，核對內附看板、安裝說明及簽署的更新清單。未對學校的正式部署寫入。ACT-08 驗證圖解另開分頁、依服務定位及保留輸入。以合成資料和模擬回覆驗證共用金鑰設定、工具切換與清除，未使用真實 API 金鑰。

另列真實 Gemini 與 OpenAI API 授權、評量與費用、成人教師真人登入、校內受管 iPad、實機安裝與升級、Excel 開檔、跨裝置同步、Drive 真人授權及雲端備份還原。只用隔離教室，不測正式學生或既有部署。另測真實 Apps Script 部署、OAuth、Drive 及多人負載。
