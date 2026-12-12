# 地圖貼文及原址更新驗收

在「看板外觀」的「版面配置」選「地圖」。放大到街區可看到路名、學校與地標。點空白處或拖放彩色圖釘，選附近地名，或按「查附近門牌」選地址。

選名稱會保留原落點。請用公共地標練習，避免分享住家位置。「街道」會連線載入附近圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

2026-12-13 · 雲端 v0.2.85 · Windows 工具 0.1.16 · 文件修訂 1

雲端看板 755 項、Windows 工具 103 項自動化測試通過。Windows 工具 0.1.16 封裝內 26 個檔案核對一致，另以隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。未在原電腦覆蓋安裝 0.1.16。

Chrome 使用模擬身分測試建置版與原網址讀回的前端。載入板橋國小附近的即時街道圖，驗證選取學校、路名、門牌、重新整理、取消查詢及離線操作。門牌回歸測試使用先前實際取得的 Photon 回應。

Chrome 以模擬 Google 帳號測試 7 組情境，建置版及從原網址讀回的前端程式均通過。涵蓋教師、協同教師、學生、新舊帳號切換、清單重試、手動驗證碼、加入課程、選課與重新整理。兩個文字雲活動並存時，能接回指定活動。這次沒有用真人帳號重新授權登入。

原 Google 看板已從 v0.2.84（第 23 版）原址更新至 v0.2.85（第 24 版）。更新前核對加密備份。上傳回應中斷後，讀回內容與已簽署的目標版本一致，沿用原工作完成部署。原網址回應 HTTP 200，前端程式及樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。本機版 v1.0.31 與板橋國小版 v1.0.13 各自發布。

更新清單使用 Ed25519 簽章。Windows EXE 未加上 Authenticode 簽章。

[看板測試與部署比對](v0.2.85-validation.json) · [工具封裝檢查](cloud-installer-v0.1.16-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.85-docs-r1-publication.json)

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
