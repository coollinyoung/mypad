# v0.2.69：Apps Script＋Drive 直接入口

MyPad 的網頁與服務端都由老師自己的 Apps Script 提供；每個看板的資料、附件及背景仍在老師的私人 Drive 子資料夾。登入、分享、QR、文字雲及教師首頁都使用同一部署的 `/exec` 網址。

不需要 GitHub 帳號、GitHub Pages、Cloudflare、Firebase、Firestore 或學校伺服器。GitHub 僅用於分送程式、部署包與研習教材；下載之後，看板不依賴該網站運作。Google 登入仍需要 Google Cloud 的 OAuth 設定；選用 Drive 選檔與 Classroom 時仍須對應 API 及授權。「只用 Apps Script＋Drive」不代表可以省略 Google 身分授權。

## 新安裝

1. 下載本版教師 ZIP，完整解壓縮，開啟 `START.html`。
2. 建立自己的 Apps Script 專案，貼入三個正式檔案並部署網頁應用程式。執行身分為老師，存取為「所有人／任何人」。
3. 把編輯器與 `/exec` 網址貼回精靈。看板入口與 OAuth 重新導向 URI 都會自動使用這個 `/exec`，不加 `?board`、`?view` 或其他參數。
4. 在 Google 建立網頁 OAuth 用戶端，加入精靈提供的重新導向 URI；匯入自己的 JSON。依需要設定 Drive 選檔。
5. 執行精靈產生的 `runMyPadSetup`，完成 Google 授權，刪除暫存 `Setup.gs` 後更新原部署為新版本。
6. 開啟自己的 `/exec`，以老師帳號登入。在「我的看板」選課程，再分享該課程的連結、六位代碼與 QR。

## 既有看板轉換（保留原資料）

1. 先保存原程式及 Script Properties 的私人備份；備份含密鑰，不上傳 GitHub。保留原 Drive 資料。
2. 在原 Apps Script 專案更新 `Code.gs`、`Index.html`、`appsscript.json`。更新原部署為新版本，保留部署 ID。此時舊入口繼續使用。
3. 在原 Google OAuth 用戶端的「已授權的重新導向 URI」**新增原 `/exec` 網址**並儲存，暫時保留舊 URI。不要填入 JavaScript 來源欄位。
4. 開啟新版 `START.html`，第一步貼上原 `/exec`。展開「既有看板：改成 Google 直接入口」，按「複製入口轉換程式」。此程式不含密鑰，不需再跑新安裝。
5. 在原專案新增暫存 `Upgrade.gs`，貼入後由部署擁有者執行 `runMyPadGoogleOnlyUpgrade`。成功後刪除暫存檔，再更新原部署為新版本。
6. 從 `/exec` 重新登入。確認教師首頁、原課程、附件與權限，再從課程內重新取得分享連結與 QR。**舊書籤、已下載或印出的 QR 圖片不會自行更新**。

轉換只設 `MYPAD_ENTRY_MODE=google`。不初始化、刪除或複製 Drive 資料，不更換班級碼、擁有者、OAuth 密鑰或協同教師。舊外部入口屬性保留供復原，但在 Google 模式下不使用。原外部網站的登入狀態不會搬到 Google 網站，首次轉換需重新登入。

若需復原入口，由擁有者在編輯器用原部署網址及原 `MYPAD_PUBLIC_APP_URL`、`MYPAD_OAUTH_REDIRECT_URL` 呼叫 `configureHostedEntry_`。這會改回 `hosted` 模式，前提是舊網站與原 Google 回跳設定仍可使用；同樣不修改 Drive 資料。

v0.2.66 或更早的部署還須依原保存功能升級指引，由老師執行一次 `initializeMyPad`，完成每分鐘文字雲補送排程授權。v0.2.67 以後不需重建排程。

## 學生與電腦的使用方式

不同學生在不同電腦，各自登入自己的 Google 帳號並加入同一課程，可以使用此架構；不要求全班共用老師帳號。同一電腦供多班使用時，離開前登出 MyPad，並切換到下一位學生自己的 Google 瀏覽器設定檔。

Google 官方說明：Apps Script 不支援同一瀏覽器的 Google 多帳號同時登入。這是同一瀏覽器 Cookie／帳號環境的限制，不是不同學生或不同電腦之間的衝突。請在該瀏覽器設定檔中只登入一個 Google 帳號；只切換右上角選取帳號不一定足夠。若已混用帳號，可使用獨立 Chrome 設定檔，無須依賴無痕模式。[Google 官方疑難排解](https://developers.google.com/apps-script/guides/support/troubleshooting#issues_with_multiple_google_accounts)

Google 的學校政策、OAuth 測試名單、發布與驗證要求仍適用。若正式公開服務所需的 Google 驗證要求可驗證網域，不能宣稱本版消除此要求，也不要把別人的網域填成自己的；可先與管理員確認同校內部使用政策。[Google 正式使用規則](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance)

## 驗證範圍

本版新增 Google 直接入口、兩個獨立部署、分享 QR 解碼、模擬師生 OAuth／PKCE 回跳、一次性交接碼、轉換權限、資料逐位元組保留、可重跑轉換、無密鑰進度及舊入口相容性回歸。

這些是本機模擬 Google 服務的自動測試，**不是本版真實 Google 帳號的線上安裝驗收**。沒有自動改動使用者既有 PCPS 線上專案或 Google 安全設定。實際轉換後仍需在單一帳號瀏覽器用師生帳號確認登入、重新整理、附件與分享。

本次不重跑 250 人負載測試；文字雲歷史結果與等待限制仍見 [可靠保存說明](WORD-CLOUD-RELIABILITY.md)。不承諾 250 人 5 秒同步。
