MyPad v0.2.71 — Google 直接入口

本版改為 Apps Script＋Drive 直接入口。網頁、Google 登入回跳、分享與 QR 都使用教師自己的 /exec，不需 GitHub Pages、Cloudflare 或學校伺服器。Google OAuth 設定仍須完成；每個瀏覽器設定檔只登入一個 Google 帳號。不同學生可在不同電腦使用。

下載解壓縮後開啟 START.html；詳細操作見 INSTALL.html。

既有看板先更新原專案三個正式檔案並更新原部署，再於 Google OAuth 新增原 /exec 為重新導向 URI。從新版 START.html 第一步產生入口轉換程式，由部署擁有者執行 runMyPadGoogleOnlyUpgrade，刪除暫存檔並更新原部署。保留原 Drive、Script Properties 與部署 ID；不重跑新安裝。重新登入後再分享新連結與 QR。

本版自動測試使用模擬 Google 服務，並以本機 Chrome 檢查精靈與簡報；未重新完成真實師生 Google 登入或切換既有 PCPS 線上設定。Google 學校政策與 OAuth 正式發布／驗證要求仍適用，不能保證不需網域驗證。250 人負載測試本次略過，不承諾 5 秒同步。

詳見 GOOGLE-ONLY-ENTRY.md、VALIDATION.txt、TEST-REPORT.txt。課程分享與既有功能仍保留；其他功能操作見 https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md

安裝排錯見 INSTALL.html 與 INSTALL-TROUBLESHOOTING.md：同包取用、Index 大寫及更新原部署。Google 藍色來源提示列可按 × 暫時關閉，並非安裝錯誤。
