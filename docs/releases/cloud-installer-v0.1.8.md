# Windows 雲端工具 0.1.8 · 內含 MyPad v0.2.79

老師新增或編輯自己的貼文時，展開主題下方的「顯示時間」，依臺北時間設定「開始顯示」和「停止顯示」。開始留白就立即顯示，停止留白就持續顯示。

設定未來的開始時間後按「排程發布」。貼文到期會自動隱藏，原文、留言與附件都會保留。在原欄展開「排程與已到期」，按「編輯貼文」修改或清除時間，再按「儲存變更」。

在「看板外觀」點選佈景、字型或貼文寬度，畫面立即套用並自動儲存。可選黑體、明體、楷體或預設字型。標準欄寬為 230 像素，寬版為 340 像素。舊看板未設定時保留寬版。

[貼文排程與看板外觀](https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md) · [簡報操作示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-97) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

## 如何更新

使用 0.1.5 至 0.1.7 的老師可在 Windows 雲端工具選「軟體更新」→「檢查更新」，下載並驗證，下課後按「結束授課並更新」。工具重新開啟後，確認將新版套用至原有看板。0.1.4 或更舊工具請先用相同 Windows 帳號覆蓋安裝 0.1.8。沿用原部署與網址，不要重新建立或執行首次設定。其他老師的獨立部署需各自更新。

Windows 安裝檔未加上 Authenticode 簽章。線上更新會核對更新清單簽章及檔案雜湊。

## 驗收

雲端程式 732 項自動測試通過，Google 服務採模擬。Windows 工具另有 73 項通過。已比對工具 0.1.8 內含的 v0.2.79 程式。以 Chrome 離線預覽驗證貼文定時出現、到期隱藏、清除時間後重現及學生檢視。原 Google 部署從第 17 版更新至第 18 版，先備份並讀回核對。原網址、存取設定、授權範圍及 9 個 Drive 項目一致。原網址回應 HTTP 200，讀回頁面的腳本與樣式符合本版。未重做正式帳號互動或 Windows 實機自動升級。

學生真人跨裝置測試略過。ilovecoollin 測試維持停止。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
