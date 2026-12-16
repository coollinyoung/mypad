# Windows 雲端工具 0.1.28 驗收

文件修訂 2 核對了簡報總頁數和分組教學所在位置。雲端版兩款簡報各 106 頁，第 104 頁示範分組。本機版和板橋國小版兩款簡報各 47 頁，第 46 頁示範分組。程式、安裝檔、更新通道和資料格式不變。

雲端版、本機版與板橋國小版的分組功能共通過 1,434 項自動測試（801、103、263、267 項，含雲端工具）。正式發布後核對 129 項公開網頁與檔案，下載 33 個 Release 附件，大小和 SHA-256 全數相符。舊版可下載新版並核對快取，新版可正確辨識版本。更新測試使用隔離環境，未在授課主機執行覆蓋安裝。保留原網址與資料。海山國小版等待校方補齊權限，學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

看板自動測試 801 項通過。雲端工具另有 103 項通過。教師部署 ZIP 已核對 35 個檔案。分組測試涵蓋首次加入順序、亂數分配、總表標記及跨組投稿限制。

原 Google 看板從 v0.2.96 第 35 版更新至 v0.2.97 第 36 版。上傳回應中斷後比對已上傳內容並接續原工作。原網址、存取設定、授權範圍與 9 筆課程檔案及資料夾紀錄均一致。原網址回應 HTTP 200，腳本與樣式符合建置檔。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

39310544790508f61b2ce0e4fd63b9ff81006c592a0bf9999737ee6cb55e3cc8

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.28/MyPad-Cloud-Installer-0.1.28-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-Workshop-v0.2.97-docs-r2.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-Workshop-v0.2.97-docs-r2.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r1-publication.json)
