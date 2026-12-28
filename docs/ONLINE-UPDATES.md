# 雲端程式線上更新

## OpenAI 與 Gemini 生成及預覽修正

在「看板工具 → AI 共用金鑰」選擇服務並套用金鑰。「已設定」只代表本分頁已暫存金鑰。開啟「AI 助教 → 生成貼文」，先試一篇不含個資的題目，按「生成並預覽」，核對後再發布。

展開「指定模型」，留白使用預設值。OpenAI 改用 gpt-6.1-terra，Gemini 使用 gemini-4-hydrogen。若專案無權使用，請改選可用型號。費率依模型而異。失敗會保留題目，請依提示核對權限、額度或服務狀態後再手動重試。

## 畫筆、步驟與蓋章後，背景維持滿版

在內容較少的看板開啟「畫筆」，畫第一筆、放置步驟編號或蓋章時，背景會持續覆蓋整個視窗。按「復原」「重做」或「完成」後，底部也不會露出底色。

若筆跡超出視窗，仍可用「移動」捲動查看。既有背景、貼文及畫記都會保留，無須重新設定。更新完成後，請先儲存工作再重新整理原看板。

## AI 共用金鑰新增「查看 API 金鑰申請圖解」

教師開啟「功能與設定 → 看板工具 → AI 共用金鑰」，選 Gemini 或 OpenAI，按「查看 API 金鑰申請圖解」另開教學分頁。Gemini 見第 2 頁，OpenAI 見第 4 頁。切回原分頁即可繼續設定。在同一分頁、同一看板與同一教師帳號下，AI 助教和 AI 學習評量共用這個設定。

兩個工具的「設定共用金鑰」都開啟同一個遮蔽欄位。金鑰只暫存在記憶體，切換服務或重新整理後須重新設定。請勿把金鑰貼到貼文、投影或傳給他人。設定時不呼叫模型，使用前請確認校方規範、預覽內容和費用。

## AI 學習評量與 AI 即時學習引導

教師從「功能與設定」→「看板工具」→「學生參與統計」開啟「AI 學習評量」。設定學習目標、選擇作品，預覽送出內容後再執行。模型預設關閉，使用外部模型會傳送預覽文字，請先依校方規範核對資料與費用。

檢視每件作品的 1～10 分建議、總評語與異常標記。教師可定位原文、調整分數、確認或撤回，選擇只給學生本人查看。修改後重新讀取並重評，可匯出 Excel。缺乏評分依據時請人工檢視。

「即時學習引導」預設為課後分析。可改為溫和提醒或提醒並列入教師檢視。送出前只用裝置上的規則提醒，不外送草稿，學生可修改或照常送出。標記供教師覆核，請勿直接用來處分學生。

[教師操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/AI-LEARNING.md) · [ACT-08 需求與驗收](https://github.com/coollinyoung/mypad/blob/main/docs/SDD-ACT-08.md)

## 學生參與統計

教師開啟「功能與設定」→「看板工具」→「學生參與統計」，即可查看全班的貼文、便利貼、按讚、留言及收到的讚與留言。零參與的學生也會列出。

停在數字上預覽明細，點選可定位原貼文、回覆或便利貼。觸控裝置先點數字，再選「查看原文」。可依姓名、組別或次數排序，依欄位、活動、指定貼文和表情篩選。

按「匯出 Excel」下載統計、明細與範圍。投影前先開啟「匿名投影」，只顯示代號與數字，匯出也會隱藏姓名、組別和原文。報表限授課與協同教師查閱，按「重新整理」可更新資料。

## 尚未儲存內容的離開提醒

貼文還沒發布、附件尚未上傳，或留言、白板和活動內容還沒儲存時，離開看板前會提醒。按「取消」可留在原畫面繼續編輯。

縮小貼文框可保留草稿。儲存失敗時仍會提醒，儲存成功或復原原文後不再提醒。重新整理、關閉分頁時由瀏覽器決定是否顯示警告，手機強制關閉可能無法提醒。未上傳的附件離開後可能要重新選取，請先確認送出成功。

## 雲端 v0.2.139 · Windows 工具 0.1.71 · 文件修訂 1

雲端工具 0.1.71 內附看板 v0.2.139。先更新工具，再於下課後確認更新原看板，保留原網址和資料。

授課教師在「我的看板」或「功能與設定」選「軟體更新」→「開啟工具並檢查更新」。若沒有開啟，請在原 Windows 電腦手動開啟 MyPad 雲端工具。

1. **先檢查 Windows 工具。** 0.1.5 以上可從「軟體更新」按「檢查更新」。如有新版，按「下載更新」，待工具核對簽章、大小及 SHA-256，下課後再按「結束授課並更新」。0.1.4 或更早版本請使用原 Windows 帳號[覆蓋安裝工具 0.1.71](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.71/MyPad-Cloud-Installer-0.1.71-x64.exe)。
2. **重開工具，再查原看板。** 使用原 Google 帳號，核對原專案、部署 ID、/exec 網址及正式看板的實際版本。安裝工具不會自動更新 Google 部署。
3. **決定是否套用。** 以通過簽章驗證的更新清單為準。看板同版免部署，只有原看板較舊時才下載並驗證，於下課後按「結束授課並更新」。版本較新、無法讀取、網址不符或驗證失敗時請停止，勿降版、建立新部署或重跑首次設定。
4. **確認更新結果。** 按「開啟看板」，從原網址確認課程與附件仍在，再檢查一次更新。若工具和看板都已達清單版本，無須重複操作。

[看板更新清單](https://coollinyoung.github.io/mypad/updates/stable.json) · [工具更新清單](https://coollinyoung.github.io/mypad/updates/tool-stable.json) · [工具 0.1.71 說明](releases/cloud-installer-v0.1.71-acceptance.md) · [本次公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.139-docs-r1-publication.json)

## 登入等待、舊工作與下載

選錯帳號、關閉 Google 分頁或登入沒有回應時，回到工具按「取消等待」或 Esc，再按「重新連接／切換帳號」。登入最長等待 2 分鐘，未完成時保留原帳號與看板設定。登入、檢查或下載期間可直接按右上角 ×。若已送出雲端部署變更，請選「保留進度並關閉」，下次先檢查更新。

若工具顯示有舊工作，先核對原帳號與看板，再按「檢查更新」。工具比對原部署、網址、權限、正式程式及編輯器內容後，才會封存已失效的工作。加密備份仍保留。若有未發布的修改或權限差異，請先核對，勿強制覆寫或重跑首次設定。

首次選原專案與部署移到「首次安裝／更換看板」，選定本身不修改程式。過期授權仍須教師本人重新登入。

Windows 更新來源為 `https://coollinyoung.github.io/mypad/updates/tool-stable.json`。安裝檔位於 `%APPDATA%\mypad-cloud-installer\tool-updates\版本\MyPad-Cloud-Setup.exe`；可從更新頁開啟下載資料夾。本機備份在 `tool-backups`，含加密授權，不可公開分享。獨立安裝程序核對雜湊、等待舊程序正常退出、覆蓋原安裝位置，再核對 EXE 版本與重新開啟工具。不刪除原設定，不強迫結束其他 MyPad 程序。

工具 EXE 使用 4 MiB 分段，每段 45 秒上限、最多 3 次嘗試。驗證前不顯示 100% 或可安裝。安裝結果保存於 `tool-updates/install-result.json`，失敗顯示未完成，不冒稱成功。

## 直接開啟原看板

按「開啟看板」會自動開啟 MyPad 專用 Chrome／Edge 視窗，與平常的多帳號視窗分開。首次登入原教師 Google 帳號後，依 Google 登入有效期沿用，不必手動複製到無痕視窗。請在專用視窗只使用該教師帳號。

專用資料夾位於 `%APPDATA%\mypad-cloud-installer\board-browser\教師識別雜湊\chrome或edge`。每位工具登入教師獨立，關閉視窗及工具更新不清除。瀏覽器 Cookie 與看板登入由 Chrome／Edge 管理，不是工具的 Google API token；工具登出也不代表瀏覽器已登出。共用電腦離席前請從看板與 Google 登出。不要複製或公開分享這個資料夾。學校若強制指定共用 UserDataDir，須由資訊組檢查政策，工具不會修改政策。

## 下載或開啟失敗

- 下載中顯示百分比；收到全部資料後改顯示「正在驗證」，簽章、SHA-256 與快取保存完成才顯示可套用。雲端程式下載逾時為 60 秒，失敗後可重試。
- 雲端程式下載在 `%APPDATA%\mypad-cloud-installer\cloud-bundles`，不是 Windows 的「下載」資料夾。
- Google 上傳或部署讀回延遲，最多重讀 16 次、間隔 4 秒；仍未確認便保留工作供接續。陌生改動仍立即停止。每個 Google 請求另有 45 秒上限。
- 部署已核對完成，但瀏覽器不能開啟：確認 Chrome／Edge 可正常啟動，再按「開啟 MyPad」重試；不退回原多帳號視窗，也不重建看板。
- 上傳、版本建立、發布回應遺失時，重開工具在原工作按「繼續／重新核對」，不要另建新工作。

## 歷史工具 0.1.4 驗收

工具 0.1.4 的 57 項測試通過：含實際 HTTP 串流在 99% 停滯／斷線、下載完成但本機保存失敗、Google 寫入後回應遺失與重開接續，以及瀏覽器啟動失敗。Google 故障情境使用替身，不等於本次重做真人跨版本或新安裝驗收。

2026-12-12 使用工具 0.1.4 的實際更新引擎與既有教師授權，再次核對並套用原部署的 0.2.77。程式內容相同，工具省略內容上傳，實際建立 Google 第 15 版並更新原部署（第 14 → 15 版）。工作記錄與指定欄位的 API 查詢均確認第 15 版；剛完成時另一個讀回曾暫時回傳第 14 版，已另行核對。原網址、存取設定、OAuth 範圍及 9 個 Drive 項目比對一致，沒有重跑 Setup 或寫入課程。原教師視窗整頁重新整理後，登入、課程與 105% 縮放保留。這是同版本實際接續驗收，不是新的跨版本或首次登入測試。

實際開啟原網址時，Windows 已接受瀏覽器啟動請求，但預設 Chrome 的多帳號視窗轉到 /u/2 後顯示 Google「無法開啟檔案」；原教師無痕視窗則正常。當時須手動複製到單帳號視窗。此為歷史限制；工具 0.1.6 已改為按鈕直接開啟專用瀏覽器，不再要求手動複製。

Google 官方說明：[多帳號登入限制](https://developers.google.com/apps-script/guides/support/troubleshooting#issues_with_multiple_google_accounts)。

[工具驗收紀錄](releases/cloud-installer-v0.1.4-validation.json) · [發布後公開下載核對](releases/cloud-installer-v0.1.4-publication.json)

## 保留與備份範圍

- 原部署 ID、`/exec` 網址及存取設定保持不變。
- 更新不讀寫既有 Script Properties、Google 登入設定或課程 Drive 檔案，不重跑 Setup。
- 本機加密備份是**程式與部署設定備份**，不等於完整課程 ZIP 備份；需要課程備份時請另行匯出。
- 復原只切回程式與編輯器來源，不刪除更新後新增的課程作品。
- 偵測到未發布草稿、其他人同時修改、備份失敗、新增權限或正式看板版本較新時停止更新。
- 已開始的工作固定使用當時的版本，下載其他版本不會改掉正在進行的安裝。重開工具後快取須再次通過簽章與雜湊核對。

## 其他教學參考

在看板右上角按齒輪，開啟「功能與設定」。左側圖示排成一直線，選項文字從同一位置開始。「班級代碼與 QR 碼」維持單行。

手機上可左右滑動上方的分類列。教師可開啟「班級代碼與 QR 碼」，學生則會看到「看板 QR 碼」。

[藍白版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-103) · [墨綠版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-103)

在「設定」→「看板工具」→「AI 助教」選「欄位與貼文」，輸入欄位數、貼文總篇數及教學需求。也可選「只建欄位」或「只寫貼文」。免金鑰練習可選「匯入」→「欄位與貼文範例」→「預覽貼文」。先改欄名、調整貼文歸屬，再按「確認發布」或「確認建立」。

使用 ChatGPT 或 Gemini 網頁可先複製提示詞，再匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

在「看板外觀」的「版面配置」選「地圖」。左側清單依欄位顯示貼文與縮圖。點清單會移到對應圖釘，點圖釘也會選取貼文。手機可從左下角展開清單。未設定地點的貼文集中在下方「未定位」區。

放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

一般入口登入後顯示「我的看板」。從課程連結或班級 QR 碼登入可直達指定看板，首次加入請輸入該看板的六位數代碼。文字雲活動連結保留指定活動。

已登入時，主動點選課程、開啟指定連結或重新整理課程，會保留原目的地。清單讀取失敗可在首頁按「重新讀取」。嵌入展示頁不顯示私人課程清單。

## 維護者發布

Windows 工具另以 `node tools/sign-tool-update.mjs` 簽署 EXE 的固定 URL／大小／SHA-256，產品識別為 `mypad-cloud-installer`。公開 Release 下載核對後，才將 `release/cloud-installer-v版本/tool-stable.json` 同步至 `docs/updates/tool-stable.json`。工具與雲端負載的產品識別分開驗證，不可互換。

雲端看板的更新來源是 `https://coollinyoung.github.io/mypad/updates/stable.json`；程式負載限定此倉庫的固定版本 Release。下載沒有 Google token 或個人資料，使用 Ed25519 簽章及 SHA-256 核對。Apps Script 與學生登入仍使用教師自己的 Google 網址。

1. 更新版本及來源，執行根目錄建置與測試，再 `npm run prepare:bundle --prefix cloud-installer`。
2. `node tools/sign-cloud-update.mjs` 產生公開負載及簽章清單。私鑰由 `MYPAD_CLOUD_SIGNING_KEY` 指定，原機預設位於忽略的 `artifacts/cloud-update-signing-key.pem`；私鑰需另外安全保存，不能上傳 GitHub、離線包或安裝檔。
3. 發布固定版本的 `MyPad-Cloud-Bundle-版本.json`，匿名下載核對後，才把產生的 `stable.json` 放進 `docs/updates/` 並發布 Pages。
4. 以工具核對公開更新清單。不要覆蓋已發布的固定版本附件；私鑰遺失時需發布含新公鑰的 Windows 工具，不能靜默替換信任根。

程式位置：`cloud-installer/lib/online-bundles.mjs`、`lib/update-key.mjs`、`desktop/main.cjs`、`ui/`。既有部署引擎在 `lib/engine.mjs`。

工具 0.1.3 初次發布測試包含模擬 Google 服務與真實本機檔案下載／快取驗證。雲端 v0.2.77 已另行完成原部署更新、原教師登入、透明底列與資料保存核對，見 [歷史驗收](releases/v0.2.77-validation.json)。學生真人手機與新安裝未在本次重測；ilovecoollin 測試仍停止。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)

MyPad 目前以分頁保存工作階段：關閉後重開可能仍需按「使用 Google 登入」。專用瀏覽器保留 Google 登入環境，避免多帳號錯誤；不擴張網站工作階段期限，也不承諾永久免登入。2026-12-12 教師本人登入後，原 3 個看板與貼文數保留，整頁重整仍保持教師身分；關閉重開後接續登入也正常。
