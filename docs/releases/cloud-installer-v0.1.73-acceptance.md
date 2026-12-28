# MyPad 雲端 v0.2.141 · 安裝與更新驗收

本次發布雲端看板 v0.2.141 與 Windows 雲端安裝及更新工具 v0.1.73，適用 Windows x64。安裝程式未簽署，Windows 可能顯示安全性警告。請先核對來源與 SHA-256，依學校規範安裝。更新清單使用原有數位簽章。

[更新工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.73/MyPad-Cloud-Installer-0.1.73-x64.exe) · [工具校驗檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.73/SHA256SUMS.txt) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141.zip) · [離線包校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141.zip.sha256) · [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)

## 教師首頁與設定側欄的 Email 顯示修正

教師首頁和設定側欄現在會完整顯示製作者信箱。空間不足時，信箱可在「Email:」之後另起一行，避免最後一個字母單獨換行。點選信箱仍可開啟郵件程式。

請先備份，在原電腦將雲端工具更新至 v0.1.73。重開後使用原 Google 帳號核對部署 ID 與網址，下課後按「結束授課並更新」，再用原網址重新整理，確認看板為 v0.2.141。


## 自動驗收與限制

看板 927 項與工具 115 項自動測試通過，共 1,042 項。另完成五組 iPhone WebKit 模擬各 3 次，共 15 次。另以 Chrome 與 WebKit 檢查兩個側欄與 12 組視窗配置，共 48 次，地址均完整單行顯示且保留原 mailto 連結。以縮放後的可用視窗尺寸模擬瀏覽器縮放。已核對安裝程式內附看板與操作說明。

尚待實機安裝、真人 Google 登入、真實 Drive 授權與分享、校內受管 iPad、多人共作同步、實際雲端備份還原、真實 API 與正式部署驗收。250 人真實負載及 5 秒同步未驗收通過。沿用各項測試限制。

未代替老師修改 Google 正式部署。安裝新工具後仍須更新原看板。
