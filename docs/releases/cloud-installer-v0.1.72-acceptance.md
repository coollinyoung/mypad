# MyPad 雲端 v0.2.140 · 安裝與更新驗收

本次發布雲端看板 v0.2.140 與 Windows 雲端安裝及更新工具 v0.1.72，適用 Windows x64。安裝程式未簽署，Windows 可能顯示安全性警告。請先核對來源與 SHA-256，依學校規範安裝。更新清單使用原有數位簽章。

[更新工具](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.72/MyPad-Cloud-Installer-0.1.72-x64.exe) · [工具校驗檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.72/SHA256SUMS.txt) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.140/MyPad-Cloud-Offline-v0.2.140.zip) · [離線包校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.140/MyPad-Cloud-Offline-v0.2.140.zip.sha256) · [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)

## 教師首頁與看板工具、畫筆、共作白板及課程簡報

1. 先備份。使用原 Google 帳號和原電腦的雲端工具，在「軟體更新」更新至 0.1.72，重開工具核對原部署，於下課後按「結束授課並更新」。使用原網址重新整理，在「我的看板」確認 v0.2.140。只安裝工具不會改變線上的舊看板。

2. 從「我的看板」選課程卡片下方的「看板工具」。在看板頁首找齒輪旁的快捷工具，小螢幕請展開「更多」。

3. 按「畫筆」可直接在牆上標記、蓋章、復原或清除筆跡。若要全班或小組一起畫，由看板擁有者按「共作白板」，第一次先啟用對應的功能開關，再按「共作白板」，選擇欄位、範圍和標題，按「收回並發文」。學生從該貼文加入，仍依分組和投稿權限操作。共作白板與便利貼白板是兩種工具。

4. 在看板工具可從「Google Drive 管理」連接本次登入帳號的選檔授權。若尚未設定 Google Picker，先請部署者完成設定。教師可依權限使用文字雲、抽籤、AI 助教、學生參與統計與課程資料等功能。學生檢視、協同教學與擁有者可用項目不同。

5. 課程擁有者可選「課程簡報」，勾選可見欄位和配色後產生 PPTX、PDF 與教材 ZIP。學生作品、姓名、留言預設不選。檢查個資後另行勾選同意，才能把該 ZIP 放在部署者的 Drive，產生可分享的下載 QR 碼。任何持有連結的人都能下載，到分享紀錄可停止分享。學校限制公開分享時可改用私人下載。

6. 完整教師課程 ZIP 含學生名單、作品及歷程，僅供教師交接，請妥善保管。由擁有者匯出，在「我的看板」選「匯入教師課程 ZIP」，確認新名稱。完成後另建看板，原課程不變，協同教師須重新授權。原有一般分享包與備份功能保留。


## 自動驗收與限制

看板 926 項與工具 115 項自動測試通過，合計 1,041 項。另完成五組 iPhone WebKit 模擬各 3 次，共 15 次。Chrome 測試 14 種寬度、教師及學生角色、畫筆、蓋章、復原、清除、發表共作白板與重開筆跡、簡報及完整課程 ZIP。分享與撤銷使用模擬 Drive。已核對安裝程式內附看板與操作說明。

尚待實機安裝、真人 Google 登入、真實 Drive 授權與分享、校內受管 iPad、多人共作同步、實際雲端備份還原、真實 API 與正式部署驗收。250 人真實負載及 5 秒同步未驗收通過。沿用各項測試限制。

未代替老師修改 Google 正式部署。安裝新工具後仍須更新原看板。
