# MyPad 雲端安裝工具 v0.1.70 搭配看板 v0.2.138

## 畫筆、步驟與蓋章後，背景維持滿版

在內容較少的看板開啟「畫筆」，畫第一筆、放置步驟編號或蓋章時，背景會持續覆蓋整個視窗。按「復原」「重做」或「完成」後，底部也不會露出底色。

若筆跡超出視窗，仍可用「移動」捲動查看。既有背景、貼文及畫記都會保留，無須重新設定。更新完成後，請先儲存工作再重新整理原看板。

[API 串接圖解 PDF](https://github.com/coollinyoung/mypad/blob/cloud-installer-v0.1.70/docs/MyPad-AI-API.pdf) · [操作說明](https://github.com/coollinyoung/mypad/blob/cloud-installer-v0.1.70/docs/TEACHER-GUIDE.md) · [需求與驗收](https://github.com/coollinyoung/mypad/blob/cloud-installer-v0.1.70/docs/SDD-INK-01.md)

## 原看板更新

先備份。Windows 工具未簽署 Authenticode，請比對 SHA-256。先更新工具至 0.1.70，再重開工具，使用原 Google 帳號核對原專案、部署 ID 和 /exec 網址。下課後確認更新原看板至 v0.2.138，同版免部署。保留原網址、帳號、課程與附件。請勿重跑首次設定。

[線上更新說明](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [研習網站](https://coollinyoung.github.io/mypad/)

- [Windows 雲端工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.70/MyPad-Cloud-Installer-0.1.70-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/MyPad-Cloud-Offline-v0.2.138.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/MyPad-Cloud-Offline-v0.2.138.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/MyPad-v0.2.138.zip)
- [教師包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/MyPad-v0.2.138.zip.sha256)
- [雙配色研習教材](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/MyPad-Workshop-v0.2.138-docs-r1.zip)
- [教材校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/MyPad-Workshop-v0.2.138-docs-r1.zip.sha256)
- [工具 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.70/SHA256SUMS.txt)
- [看板 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.138/SHA256SUMS.txt)

安裝檔 SHA-256　884398b5a9d1197000513b7a7fbc91f0da224f7837685ea185b3e4cfdb5870ab

## 發布前驗收

本版通過 1,026 項自動測試，0 失敗、0 略過。另通過五組 iPhone WebKit 共 15 次模擬。雲端看板與工具分別驗證，核對內附看板、安裝說明及簽署的更新清單。未對學校的正式部署寫入。INK-01 使用空白「向陽草丘」看板，核對首筆、步驟與蓋章。Chrome 和 WebKit 在 1080 像素高的視窗中維持滿版，並檢查底部像素、復原、重做、縮放視窗與捲動。另以觸控模擬檢查背景，儲存後從隔離資料重新載入確認畫記仍在。

另列真實 Gemini 與 OpenAI API 授權、評量與費用、成人教師真人登入、校內受管 iPad、實機安裝與升級、Excel 開檔、跨裝置同步、Drive 真人授權及雲端備份還原。只用隔離教室，不測正式學生或既有部署。另測真實 Apps Script 部署、OAuth、Drive 及多人負載。
