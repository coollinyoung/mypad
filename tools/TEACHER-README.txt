MyPad v0.2.79 — 貼文排程與看板外觀

老師新增或編輯自己的貼文時，展開主題下方的「顯示時間」，依臺北時間設定「開始顯示」和「停止顯示」。開始留白就立即顯示，停止留白就持續顯示。

設定未來的開始時間後按「排程發布」。貼文到期會自動隱藏，原文、留言與附件都會保留。在原欄展開「排程與已到期」，按「編輯貼文」修改或清除時間，再按「儲存變更」。

在「看板外觀」點選佈景、字型或貼文寬度，畫面立即套用並自動儲存。可選黑體、明體、楷體或預設字型。標準欄寬為 230 像素，寬版為 340 像素。舊看板未設定時保留寬版。

在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。
教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。

底列修正見 BOARD-HEADER-BACKGROUND.md；學生首頁操作見 TEACHER-HOME.md；教師可更新原部署啟用，不需重建課程。

新功能與操作見 PREVIEWS-ZOOM-QR.md。已使用 Google 直接入口的看板，只需替換正式程式並更新原部署，不需再次執行 Setup 或修改 OAuth 設定。

本版沿用 Apps Script＋Drive 直接入口。網頁、Google 登入回跳、分享與 QR 都使用教師自己的 /exec，不需 GitHub Pages、Cloudflare 或學校伺服器。Google OAuth 設定仍須完成；每個瀏覽器設定檔只登入一個 Google 帳號。不同學生可在不同電腦使用。

下載解壓縮後開啟 START.html；詳細操作見 INSTALL.html。

僅限仍使用舊外部入口、並要改用 Google 直接入口的看板：先更新原專案三個正式檔案並更新原部署，再於 Google OAuth 新增原 /exec 為重新導向 URI。從新版 START.html 第一步產生入口轉換程式，由部署擁有者執行 runMyPadGoogleOnlyUpgrade，刪除暫存檔並更新原部署。保留原 Drive、Script Properties 與部署 ID；不重跑新安裝。重新登入後再分享新連結與 QR。

師生從一般入口登入後先到「我的看板」，學生選已加入的課程；特定課程連結保留原目的地。自動測試使用模擬 Google 服務，線上結果見本版驗證紀錄。未切換既有 PCPS 外部入口。Google 學校政策與 OAuth 正式發布／驗證要求仍適用，不能保證不需網域驗證。250 人負載測試本次略過，不承諾 5 秒同步。

詳見 GOOGLE-ONLY-ENTRY.md、VALIDATION.txt、TEST-REPORT.txt。課程分享與既有功能仍保留；其他功能操作見 https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md

安裝排錯見 INSTALL.html 與 INSTALL-TROUBLESHOOTING.md：同包取用、Index 大寫及更新原部署。Google 藍色來源提示列可按 × 暫時關閉，並非安裝錯誤。
