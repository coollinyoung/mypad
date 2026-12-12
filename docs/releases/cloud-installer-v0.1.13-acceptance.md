# Windows 雲端工具 0.1.13 實測紀錄

2026-12-13，雲端看板維持 v0.2.82。

工具 0.1.13 通過 103 項自動化測試，看板 v0.2.82 通過 737 項自動化測試，測試中的 Google 服務採模擬。已從 GitHub 匿名下載並核對更新清單簽章、檔案大小與 SHA-256。

2026-12-13 已在原 Windows 電腦從 0.1.11 經「軟體更新」下載並驗證 0.1.13。安裝完成後工具自動重開，安裝回條及程式內容相符，再次檢查未重複提供更新。更新前 31 個加密檔案皆有相符備份。重開後只有登入工作階段檔變動，其餘 30 個一致。

正式工具在等待 Google 登入時按「取消等待」，「開啟我的看板」和「重新連接／切換帳號」立即可按。取消前後全部 31 個加密檔案相符，未完成新帳號授權。另在相同封裝程式的隔離視窗模擬授權遭拒及登入無回應，實測取消按鈕、Esc、2 分鐘自動逾時、重試及等待時按右上角 × 關閉，測試帳號與設定未變。

原看板更新前後同一網址均回應 HTTP 200，頁面內容相符。以唯讀方式核對原 Google 第 21 版，程式、權限及授權範圍與 v0.2.82 發布紀錄一致。原課程資料夾的 9 個 Drive 項目與上次驗收清單相符，未寫入 Google 部署或課程。

程式更新使用簽署清單，安裝程式未加上 Windows Authenticode 簽章。程式備份無法替代課程備份。

原看板在 2026-12-12 已更新為 Google 第 21 版。當時 9 個 Drive 項目一致，詳見[看板版本紀錄](v0.2.82-validation.json)。本次沒有重跑部署、重設授權或修改 Google 課程。學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

[建置檢查](cloud-installer-v0.1.13-validation.json) · [安裝與取消測試](cloud-installer-v0.1.13-installed.json) · [本次下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.82-docs-r2-publication.json) · [交付清單](../FINAL-DELIVERY.md)

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
