# MyPad 雲端安裝與更新工具 0.1.0-beta.1

發布日期：2026-12-09（Asia/Taipei）。Windows 11 x64；內附雲端 MyPad 0.2.71。此為 **Prerelease／測試版**，與 `mypad-standalone` 單機教學版不同。

## 下載與開始使用

- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.0-beta.1/MyPad-Cloud-Installer-0.1.0-beta.1-x64.exe)
- [完整 Release 與校驗檔](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.0-beta.1)
- [HTML 安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/)
- [公開研習首頁](https://coollinyoung.github.io/mypad/) · [藍白版第 86 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-86) · [墨綠版第 86 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-86)
- [雙配色離線簡報與工具說明 ZIP](https://coollinyoung.github.io/mypad/downloads/MyPad-Teacher-Workshop-RealScreenshots.zip)

下載 EXE 後安裝，開啟桌面「MyPad 雲端安裝與更新」。在「首次 Google 設定」依指引啟用 API、建立電腦版 OAuth 用戶端、匯入 JSON 並由教師親自授權。新安裝另需依工具提供的網址建立 Web OAuth 用戶端及完成私人安裝頁授權。其餘建立、上傳、核對及發布由工具完成。下載不需 GitHub 帳號；工具仍需網路與 Google 授權。

既有看板第一次選定原專案與正式部署，日後按首頁「一鍵更新原看板」。更新先加密備份程式，再建立版本與切換原部署，沿用原網址與登入設定。工具不讀寫既有課程 Drive 檔案或 Script Properties。學生繼續使用原 Apps Script＋Drive 看板，教師電腦可關閉。

## 本次修正

- 未完成的私人安裝工作不會被一般更新流程覆蓋。
- Google 部署短暫回傳舊狀態時，有限次重讀已知版本，不重複送出更新；若偵測他人修改則停止。
- 首次設定主要流程加入測試使用者及 403 access_denied 排錯，區分電腦版與網頁版 JSON。
- README、安裝指引、公開網站及雙配色簡報同步；95 頁簡報保留原第 19–46 頁手動安裝實圖，新增第 86–93 頁工具教學。

## 獨立專案的實測結果

2026-12-09 以真實教師 Google 帳號及已安裝的 Windows 工具完成：

| 項目 | 結果 |
| --- | --- |
| 首次安裝 | 讀回 Drive 成功回條，移除暫存初始化入口，同網址正式發布。 |
| 更新 | 相同雲端 0.2.71 負載重新發布，Google 部署版本 3 → 4。 |
| 原網址與存取設定 | deploymentId、`/exec`、執行身分與存取設定不變。 |
| 登入與教師權限 | 更新後重新整理仍保留有效教師登入、姓名、Email 及管理功能。 |
| 課程與貼文 | 2 個看板保留；測試課程的貼文標題、本文、作者與時間保留。 |
| 附件 | 84 bytes 文字檔下載成功，更新前後 SHA-256 相同。 |
| 工具自動測試 | 29 通過、0 失敗；Google API 部分使用測試替身。 |

附件雜湊：`D6B4A390BBBAEFD90091172A2087683C3C2F703100EC3E47D6C1FD7525F9DC17`。未公開私人專案識別、OAuth JSON 或權杖。完整歷程見 [驗證紀錄](../../cloud-installer/VALIDATION.md)。

## 使用界線

- 本次是同負載的真實部署切換，不是跨版本資料遷移；來源相同所以不需重傳。
- 已驗證有效教師登入保留，未另行登出重走登入；學生帳號、所有附件類型及線上程式復原尚未驗收。先在獨立測試專案使用。
- 安裝包內附固定雲端版本；下次需先安裝新版工具，才能將新負載更新到原看板。
- 新安裝預設不啟用 Picker／Classroom；一般附件上傳保留，之後可選配。更新沿用原選配設定。
- 本機備份是程式與部署設定備份，不是完整課程資料備份。Google 必要設定、撤銷後重新授權、學校政策與驗證要求仍適用。
- Windows 安裝檔目前未簽署程式碼簽章。請從本 Release 下載，核對 `SHA256SUMS.txt`。
- 250 人負載測試本次未重跑；不承諾 5 秒同步，沿用 [歷史實測限制](../WORD-CLOUD-RELIABILITY.md)。
