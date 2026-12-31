# MyPad 雲端版 v0.2.143（Windows 工具 v0.1.76）

## 課堂操作 B01–B06

[安裝檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.76/MyPad-Cloud-Installer-0.1.76-x64.exe) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.143/MyPad-Cloud-Offline-v0.2.143.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.143/MyPad-Cloud-Offline-v0.2.143.zip.sha256)

- 備課時開啟「齒輪 → 看板工具 → 上課前檢查」。用另一台裝置掃碼進入教室，再發給全班。複製診斷結果時會移除識別資訊。
- 匯入備份前核對看板、貼文、留言和附件。單板匯入會新增副本，教師完整課程 ZIP 不含 AI 評量紀錄。整機還原會取代目前資料，確認前請先另存備份。
- 協同教師可各自復原筆畫。若斷線，請保留原分頁，重連後等筆畫儲存完成再離開。
- 在「AI 共用金鑰」選擇模型，按「測試 API 連線」。確認後才會傳送不含學生資料的短文，服務商可能計費。全班評量前請核對預估請求次數。
- 在「看板工具」選擇基礎、教學或進階模式，以星號收藏，再拖曳或按上下移動排序。偏好依教師和看板分開保存。

文字雲會顯示待保存的答案數，學生送出後請等候確認，無須重複送出。請先備份，在原電腦更新 Windows 雲端安裝工具至 v0.1.76。用原教師帳號核對部署 ID，下課後選「結束授課並更新」，重新整理原網址。實際 Google 部署與 250 人負載另測。

真人登入、真實 Google Drive 備份還原、外部 AI 服務、校內網路、實體手機與多人負載仍待補測。自動測試採合成資料。

## 自動驗收

自動測試 1063 項通過，另完成 15 次 iPhone WebKit 模擬。其中看板 942 項、Windows 雲端工具 121 項。Google 服務採模擬回應。

以合成資料在 Chromium 與行動版 WebKit 確認課前檢查、工具收藏與看板切換、AI 測試取消及確認、共同畫記與重連後不重複寫入。未確認的筆畫只暫存在原分頁。以 15、30、60、100、250 人模擬作答，檢查佇列與保存，尚未實測 Google 多人延遲。
