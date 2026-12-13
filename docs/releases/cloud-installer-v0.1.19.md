# MyPad Windows 雲端工具 0.1.19

[下載 Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe)

工具內附 v0.2.88 看板，供首次安裝與既有看板更新使用。

在看板右上角按齒輪，開啟「功能與設定」。左側圖示排成一直線，選項文字從同一位置開始。「班級代碼與 QR 碼」維持單行。

手機上可左右滑動上方的分類列。教師可開啟「班級代碼與 QR 碼」，學生則會看到「看板 QR 碼」。

[藍白版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-103) · [墨綠版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-103)

保留原看板網址、登入設定、課程和附件。已經是 v0.2.88 的看板只要重新整理頁面。

## 取得新版

[Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) · [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip.sha256)

在 Windows 雲端工具按「軟體更新」→「檢查更新」→「下載更新」。下課後按「結束授課並更新」。若先更新工具，重新開啟後請再確認原看板已是 v0.2.88。已更新者直接重新整理看板，免重跑首次設定。工具 0.1.4 或更舊版本請用同一 Windows 帳號覆蓋安裝 0.1.19。

藍白版與墨綠版簡報各 105 頁。第 92 頁介紹線上更新，第 101 頁示範地圖，第 102 頁示範 AI 助教，第 103 頁介紹功能表和班級 QR 碼。

[最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

## 驗收結果

雲端看板 768 項、Windows 工具 103 項自動化測試通過，合計 871 項，零失敗。工具封裝內 26 個檔案核對一致。隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。

以模擬教師和學生身分檢查 9 組視窗與字級，共 18 組畫面。教師 7 個、學生 4 個圖示的中心線偏差均為 0 像素。桌面文字起點一致，放大字級至 150% 仍然對齊。兩種 QR 碼標籤均為單行，未裁切。

原 Google 看板已從 v0.2.87（第 26 版）原址更新至 v0.2.88（第 27 版）。更新前核對加密備份。上傳回應中斷後，讀回確認內容與目標一致，接續原工作。原網址回應 HTTP 200，前端程式與樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

本次未在授課電腦覆蓋安裝 Windows 工具，未重新進行真人 Google 登入或在正式課程試貼。學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。兩個單機版均未改動。

本次看板 9 個附件、工具 10 個附件。公開下載、SHA-256、簽章、更新快取與最新版辨識結果以 GitHub 發布後驗收紀錄為準。回執獨立保存，避免更動已驗證的離線包。

[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.19-validation.json) · [發布後公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

Windows 安裝程式 MyPad-Cloud-Installer-0.1.19-x64.exe 共 127591571 bytes，SHA-256 為 d1f2689c8952fc3c26c5367ae744349e6e04d18b9ed6d5a436b899aebb632b24。Windows EXE 未加 Authenticode 簽章。看板與工具更新清單均使用 Ed25519 簽章。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
