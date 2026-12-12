# Windows 雲端工具 0.1.10 · 內含 MyPad v0.2.81

在「看板外觀」點選背景時，設定視窗不再用遮罩或陰影壓暗看板。視窗旁看到的顏色和亮度，關閉後保持一致。

開啟看板右上角的齒輪，選「看板外觀」，往下捲到「背景設定」。先選分類，再點縮圖。勾號表示目前選用的背景，等「已保存」出現後即可關閉。

內建 42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。照片包含留白較多的海面、雲朵與霧山。舊看板會沿用原背景。

點選縮圖會立即套用並自動儲存。切換分類不會改變背景，其他功能頁仍保留原有遮罩。

[背景設定教學](https://github.com/coollinyoung/mypad/blob/main/docs/BACKGROUND-GALLERY.md) · [簡報示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-99) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

## 如何更新

使用 0.1.5 至 0.1.9 的老師可在 Windows 雲端工具選「軟體更新」→「檢查更新」，下載並驗證，下課後按「結束授課並更新」。工具重新開啟後，確認將新版套用至原有看板。0.1.4 或更舊工具請先用相同 Windows 帳號覆蓋安裝 0.1.10。沿用原部署與網址，不要重新建立或執行首次設定。其他老師的獨立部署需各自更新。

Windows 安裝檔未加上 Authenticode 簽章。線上更新會核對更新清單簽章及檔案雜湊。

## 驗收

雲端程式 735 項自動測試通過，Google 服務採模擬。Windows 工具另有 73 項通過。已比對工具 0.1.10 內含的 v0.2.81 程式。以 Chrome 離線預覽核對 110 款背景、照片與插畫載入、鍵盤操作及窄螢幕排版。兩套 101 頁簡報均已檢查圖庫教學頁。原 Google 部署從第 19 版更新至第 20 版，先備份並讀回核對。原網址、存取設定、授權範圍及 9 個 Drive 項目一致。原網址回應 HTTP 200，讀回頁面的腳本與樣式符合本版。未重做正式帳號互動或 Windows 實機自動升級。另以 Chrome 在本地預覽比對淺色、深色、漸層、紋理、照片和插畫。每種取樣 12,240 個像素，開關「看板外觀」前後均無色差。

學生真人跨裝置測試略過。ilovecoollin 測試維持停止。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
