# MyPad 雲端版 v0.2.134（工具 v0.1.66）

## 學生參與統計

教師開啟「功能與設定」→「看板工具」→「學生參與統計」，即可查看全班的貼文、便利貼、按讚、留言及收到的讚與留言。零參與的學生也會列出。

停在數字上預覽明細，點選可定位原貼文、回覆或便利貼。觸控裝置先點數字，再選「查看原文」。可依姓名、組別或次數排序，依欄位、活動、指定貼文和表情篩選。

按「匯出 Excel」下載統計、明細與範圍。投影前先開啟「匿名投影」，只顯示代號與數字，匯出也會隱藏姓名、組別和原文。報表限授課與協同教師查閱，按「重新整理」可更新資料。

[統計操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/STUDENT-PARTICIPATION.md) · [需求與驗收](https://github.com/coollinyoung/mypad/blob/main/docs/SDD-ACT-07.md)

## 原看板更新

先備份。Windows 工具未簽署 Authenticode，請比對 SHA-256。先更新工具至 0.1.66，再重開工具，使用原 Google 帳號核對原專案、部署 ID 和 /exec 網址。下課後確認更新原看板至 v0.2.134，同版免部署。保留原網址、帳號、課程與附件。請勿重跑首次設定。

[線上更新說明](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [研習網站](https://coollinyoung.github.io/mypad/)

- [Windows 雲端工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.66/MyPad-Cloud-Installer-0.1.66-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/MyPad-Cloud-Offline-v0.2.134.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/MyPad-Cloud-Offline-v0.2.134.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/MyPad-v0.2.134.zip)
- [教師包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/MyPad-v0.2.134.zip.sha256)
- [雙配色研習教材](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/MyPad-Workshop-v0.2.134-docs-r1.zip)
- [教材校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/MyPad-Workshop-v0.2.134-docs-r1.zip.sha256)
- [工具 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.66/SHA256SUMS.txt)
- [看板 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.134/SHA256SUMS.txt)

安裝檔 SHA-256　083992ea13a6095bc2a8daa39db33659cff272d1a79292835ef63f15cdc3e3aa

## 發布前驗收

本版通過 1,007 項自動測試，0 失敗、0 略過。另通過五組 iPhone WebKit 共 15 次模擬。雲端看板 892 項、安裝工具 115 項。解包比對工具、內附看板、說明及兩份簽署更新清單，Google 服務採模擬。ACT-07 涵蓋同名分辨與零參與、給出及收到的互動、篩選與排序、明細與原文定位、匿名投影及 Excel 匯出。每版另驗證 Chrome 7 個及 WebKit 觸控 6 個操作，核對 4 份 Excel 的數值、明細、文字安全和匿名欄位。

另列成人教師真人登入、校內受管 iPad、實機安裝與升級、Excel 開檔、跨裝置同步、Drive 真人授權及雲端備份還原。只用隔離教室，不測正式學生或既有部署。雲端版不變更原部署 ID、權限或自訂檔，高負載五秒同步尚未達標。
