# MyPad 雲端版 v0.2.135（工具 v0.1.67）

## AI 學習評量與 AI 即時學習引導

教師從「功能與設定」→「看板工具」→「學生參與統計」開啟「AI 學習評量」。設定學習目標、選擇作品，預覽送出內容後再執行。模型預設關閉，使用外部模型會傳送預覽文字，請先依校方規範核對資料與費用。

檢視每件作品的 1～10 分建議、總評語與異常標記。教師可定位原文、調整分數、確認或撤回，選擇只給學生本人查看。修改後重新讀取並重評，可匯出 Excel。缺乏評分依據時請人工檢視。

「即時學習引導」預設為課後分析。可改為溫和提醒或提醒並列入教師檢視。送出前只用裝置上的規則提醒，不外送草稿，學生可修改或照常送出。標記供教師覆核，請勿直接用來處分學生。

[評量操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/AI-LEARNING.md) · [需求與驗收](https://github.com/coollinyoung/mypad/blob/main/docs/SDD-ACT-08.md)

## 原看板更新

先備份。Windows 工具未簽署 Authenticode，請比對 SHA-256。先更新工具至 0.1.67，再重開工具，使用原 Google 帳號核對原專案、部署 ID 和 /exec 網址。下課後確認更新原看板至 v0.2.135，同版免部署。保留原網址、帳號、課程與附件。請勿重跑首次設定。

[線上更新說明](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [研習網站](https://coollinyoung.github.io/mypad/)

- [Windows 雲端工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.67/MyPad-Cloud-Installer-0.1.67-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/MyPad-Cloud-Offline-v0.2.135.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/MyPad-Cloud-Offline-v0.2.135.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/MyPad-v0.2.135.zip)
- [教師包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/MyPad-v0.2.135.zip.sha256)
- [雙配色研習教材](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/MyPad-Workshop-v0.2.135-docs-r1.zip)
- [教材校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/MyPad-Workshop-v0.2.135-docs-r1.zip.sha256)
- [工具 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.67/SHA256SUMS.txt)
- [看板 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.135/SHA256SUMS.txt)

安裝檔 SHA-256　c7692dde48fb7c49a6707d8fdc8911129db25c93718c34a1c3e768e26318aa04

## 發布前驗收

本版通過 1,007 項自動測試，0 失敗、0 略過。另通過五組 iPhone WebKit 共 15 次模擬。雲端看板 892 項、安裝工具 115 項。解包比對工具、內附看板、說明及兩份簽署更新清單，Google 服務採模擬。ACT-07 涵蓋同名分辨與零參與、給出及收到的互動、篩選與排序、明細與原文定位、匿名投影及 Excel 匯出。每版另驗證 Chrome 7 個及 WebKit 觸控 6 個操作，核對 4 份 Excel 的數值、明細、文字安全和匿名欄位。

另列成人教師真人登入、校內受管 iPad、實機安裝與升級、Excel 開檔、跨裝置同步、Drive 真人授權及雲端備份還原。只用隔離教室，不測正式學生或既有部署。雲端版不變更原部署 ID、權限或自訂檔，高負載五秒同步尚未達標。

## 發布前驗收

本版通過 1,020 項自動測試，0 失敗、0 略過。另通過五組 iPhone WebKit 共 15 次模擬。雲端看板 905 項、安裝工具 115 項。解包比對工具、內附看板、說明及兩份簽署更新清單，Google 服務採模擬。ACT-08 以合成資料及模擬模型驗證權限、資料預覽、分項計分、標記、教師覆核、撤回、重評、提醒及匯出。每版另檢查 Chrome 和 WebKit 觸控各 11 個操作，驗證 2 份 Excel 的內容及公式安全。

另列真實模型評量與費用、成人教師真人登入、校內受管 iPad、實機安裝與升級、Excel 開檔、跨裝置同步、Drive 真人授權及雲端備份還原。只用隔離教室，不測正式學生或既有部署。雲端版不變更原部署 ID、權限或自訂檔，高負載五秒同步尚未達標。
