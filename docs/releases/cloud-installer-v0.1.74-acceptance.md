# Windows 雲端安裝工具 v0.1.74 驗收

看板 927 項和工具 121 項自動測試通過，共 1,048 項。另完成 5 組 iPhone WebKit 模擬各 3 次。解開 Windows x64 安裝程式，核對工具版號、內附說明與看板原始檔，並以 Chrome 在三種視窗尺寸驗證封裝內介面。

- 移除工作清單、切回舊版按鈕和桌面復原命令。舊紀錄仍保存在本機，不重播舊錯誤工作。
- 當次首次安裝若需完成 Google 授權，請回「首次安裝／更換看板」。原部署更新若中斷，回「軟體更新」重新檢查並確認。
- 還原資料請用「教學空間 → 資料與備份」。看板備份與整機備份都匯入為副本，整機限部署擁有者。自動測試使用模擬服務。
- 工具 v0.1.74 採簽章更新清單。Windows 安裝檔本身未簽署。雲端看板、教師部署 ZIP 和看板更新清單沿用 v0.2.141。原看板同版免部署。
- 真人 Google 登入、雲端備份與還原、實機覆蓋安裝、Drive 授權和分享、受管 iPad、跨機同步、實際 AI API、250 人負載及 5 秒同步均未列為通過。未改動學校正式部署。

[完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141-docs-r2.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141-docs-r2.zip.sha256) · [公開回讀與線上更新紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.141-docs-r2-publication.json)
