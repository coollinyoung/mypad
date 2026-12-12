# 登入首頁及原址更新驗收

2026-12-13 · 雲端 v0.2.83 · Windows 工具 0.1.14 · 文件修訂 1

雲端看板 740 項、Windows 工具 103 項自動化測試通過。Windows 工具 0.1.14 封裝內 26 個檔案核對一致，另以隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。未在原電腦覆蓋安裝 0.1.14。

Chrome 以模擬 Google 帳號測試 7 組情境，建置版及從原網址讀回的前端程式均通過。涵蓋教師、協同教師、學生、新舊帳號切換、清單重試、手動驗證碼、加入課程、選課與重新整理。兩個文字雲活動並存時，能接回指定活動。這次沒有用真人帳號重新授權登入。

原 Google 看板已從 v0.2.82（第 21 版）原址更新至 v0.2.83（第 22 版）。更新前已核對加密程式備份。首次回讀時編輯器與部署版本尚未一致，再次唯讀核對時，正式程式與已簽署的更新內容相符。原網址回應 HTTP 200，前端程式及樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的清單、檔案資訊與可用校驗碼均保留。

學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。兩個單機版未改動。

更新清單使用 Ed25519 簽章。Windows EXE 未加上 Authenticode 簽章。

[看板測試與部署比對](v0.2.83-validation.json) · [工具封裝檢查](cloud-installer-v0.1.14-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.83-docs-r1-publication.json)

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
