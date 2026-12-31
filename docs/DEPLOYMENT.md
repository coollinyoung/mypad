# MyPad 雲端 0.2.142 安裝與升級

## 用備份匯入還原課程

請先備份，在原電腦更新 Windows 雲端安裝工具至 v0.1.75。用原教師帳號核對部署 ID，下課後選「結束授課並更新」，重新整理原網址。實際 Google 部署與 250 人負載另測。工具不再提供「工作與版本復原」。

要還原一堂課，請在「教學空間 → 資料與備份」選「匯入看板備份」，從 MyPad/Pad 選檔。部署擁有者也可選「匯入整機備份」，從 MyPad/Server 選檔。核對帳號、名稱和日期，按「確認匯入」，再到「我的看板」查看副本。原課程與原網址都會保留。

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

雲端工具 0.1.75 內附看板 v0.2.142。先更新工具，僅在原看板版本較舊時才於下課後確認更新，保留原網址和資料。

先在原 Windows 電腦開啟「軟體更新」，按「檢查更新」。若有工具更新，請先下載，通過驗證後於下課時確認安裝。重開工具，用原 Google 帳號核對原專案、部署 ID 和 /exec 網址，再檢查原看板的實際版本。

以通過簽章驗證的更新清單為準。看板同版免部署，只有原看板較舊時才下載並驗證，於下課後按「結束授課並更新」。版本較新、無法讀取、網址不符或驗證失敗時請停止，勿降版、建立新部署或重跑首次設定。

[線上更新操作](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.142/MyPad-Cloud-Offline-v0.2.142.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.142/MyPad-Cloud-Offline-v0.2.142.zip.sha256) · [修訂驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.142-docs-r1-publication.json)

## 教師管理學生貼文與討論

授課教師與協同教師可按學生貼文上方的垃圾桶，或展開留言，按姓名旁的「刪除留言」或「刪除回覆」。請先核對作者和內容，再按確認視窗中的刪除按鈕。

貼文移到原作者的回收區，只有原作者能還原，附件和討論會保留。刪除單則留言會保留下方的回覆。老師與原留言者可在「已刪留言」還原，仍須符合活動時間設定。

學生只能刪除自己的內容。老師不能代改學生的文字，也不能刪除另一位老師的貼文。學生檢視維持唯讀。

[刪除與還原操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md)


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

雲端 v0.2.142（文件修訂 1），Windows 雲端工具 0.1.75：工具與看板共用「檢查更新 → 下載更新 → 結束授課並更新 → 開啟看板」流程，保留原網址、Google 授權、課程與附件。

選錯帳號、關閉 Google 分頁或登入沒有回應時，回到工具按「取消等待」或 Esc，再按「重新連接／切換帳號」。登入最長等待 2 分鐘，未完成時保留原帳號與看板設定。登入、檢查或下載期間可直接按右上角 ×。若已送出雲端部署變更，請選「保留進度並關閉」，下次先檢查更新。

若更新中斷，先核對原帳號與看板，到「軟體更新」按「檢查更新」。工具比對原部署、網址、權限、正式程式及編輯器內容後，才會封存已失效的工作。加密備份仍保留。若有未發布的修改或權限差異，請先核對，勿強制覆寫或重跑首次設定。

[學生首頁加入操作](TEACHER-HOME.md) · [2026-12-11 真人驗收](releases/v0.2.76-student-live.md) · [最新完整交付清單](FINAL-DELIVERY.md)

ilovecoollin 測試維持刪除／停止，不恢復。

按「開啟看板」會自動開啟 MyPad 專用 Chrome／Edge 視窗，與平常的多帳號視窗分開。首次登入原教師 Google 帳號後，依 Google 登入有效期沿用，不必手動複製到無痕視窗。請在專用視窗只使用該教師帳號。下載與套用狀態、失敗接續見 [線上更新排錯](ONLINE-UPDATES.md)。

## 看板外觀與課堂操作

按右上角齒輪，選「看板外觀」→「版面配置」。點選版面即可預覽，等「已保存」出現，全班就會套用同一種版面。

「欄位」可拖曳整理貼文。「電子牆」把各欄貼文排在一起，卡片會標示欄名。「表格」依欄位分組，每篇貼文一列。「時間軸」依欄位展開，各欄按建立時間從左向右排列。「地圖」依地點呈現貼文，未設定座標的貼文保留在「未定位」區。

「班級代碼與 QR 碼」維持單行。電腦上的設定面板固定在右側，手機小螢幕改用全螢幕，可左右滑動上方分類。

原有看板預設沿用欄位版面。切換版面不會改寫貼文順序，也不會公開隱藏欄位或未到發布時間的貼文。

在「看板外觀」點選背景時，設定視窗不再用遮罩或陰影壓暗看板。視窗旁看到的顏色和亮度，關閉後保持一致。

開啟看板右上角的齒輪，選「看板外觀」，往下捲到「背景設定」。先選分類，再點縮圖。勾號表示目前選用的背景，等「已保存」出現後即可關閉。

內建 42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。照片包含留白較多的海面、雲朵與霧山。舊看板會沿用原背景。

切換分類只會瀏覽，點選縮圖才會套用並自動儲存，全班同步。滑鼠停留可看名稱。也可在「純色」自訂顏色、在「自訂」上傳圖片，或按「恢復預設背景」。

[110 款背景圖庫教學](https://github.com/coollinyoung/mypad/blob/main/docs/BACKGROUND-GALLERY.md) · [簡報操作示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-100)

老師新增或編輯自己的貼文時，展開主題下方的「顯示時間」，依臺北時間設定「開始顯示」和「停止顯示」。開始留白就立即顯示，停止留白就持續顯示。

設定未來的開始時間後按「排程發布」。貼文到期會自動隱藏，原文、留言與附件都會保留。在原欄展開「排程與已到期」，按「編輯貼文」修改或清除時間，再按「儲存變更」。

在「看板外觀」點選佈景、字型或貼文寬度，畫面立即套用並自動儲存。可選黑體、明體、楷體或預設字型。標準欄寬為 230 像素，寬版為 340 像素。舊看板未設定時保留寬版。

[貼文排程與看板外觀](https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md) · [簡報操作示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-97)

在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。

教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。

現有看板預設顯示所有尚未設定的欄位。先前已下載、另存或分享的檔案不會被收回。

[圖文說明](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md) · [簡報示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-96) · [下載與交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.142.md)

## 歷史 2026-12-10 更新：雲端 0.2.73／工具 0.1.2

雲端 v0.2.73／Windows 雲端工具 0.1.2：標題區透明背景，與純色、紋理、漸層及照片連動。更新保留原資料格式；本次驗證為本機預覽、模擬 Google 服務及封裝核對，未更新正式 Google 看板或重跑真人登入。

操作與保留原網址的更新步驟見 [標題背景修正](BOARD-HEADER-BACKGROUND.md)。ilovecoollin 原正式部署後續測試仍依 2026-12-09 指示停止，不得自行恢復憑證、重啟測試或將取消驗收寫成通過。

本版改為 Apps Script＋Drive 直接入口。網頁、Google 登入回跳、分享與 QR 都使用教師自己的 /exec，不需 GitHub Pages、Cloudflare 或學校伺服器。Google OAuth 設定仍須完成；每個瀏覽器設定檔只登入一個 Google 帳號。不同學生可在不同電腦使用。

## Windows 自動安裝與更新工具（正式版）

[下載 0.1.75 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.75/MyPad-Cloud-Installer-0.1.75-x64.exe) · [完整 HTML 指引](https://coollinyoung.github.io/mypad/cloud-installer/) · [工具驗證紀錄](releases/cloud-installer-v0.1.75-acceptance.md)

1. 安裝 EXE，從桌面開啟「MyPad 雲端安裝與更新」。
2. 首次啟用個人 Apps Script API 存取及 Cloud 專案的 Apps Script／Drive API；建立電腦版 OAuth 用戶端，匯入 JSON 並完成 Google 授權。工具「首次 Google 設定」列有完整五項範圍，測試模式也須加入教師 Email。
3. 新安裝：工具自動建立私人部署；依它提供的 URI 建立 Web OAuth 用戶端，匯入 Web JSON，再完成私人安裝頁授權。回條核對成功後，同網址自動發布正式看板。
4. 已有看板：在「首次安裝／更換看板」選原專案與正式部署並記住，日後使用「軟體更新」。不重建資料夾、不重設登入設定與班級碼。

目前工具 0.1.75 內附雲端 0.2.142；0.1.5 以上可在線上檢查更新，0.1.4 或更舊版先覆蓋安裝，日後統一從「軟體更新」操作。新安裝預設不啟用 Picker／Classroom，一般附件上傳不受影響；更新保留原設定。本機加密程式備份不等於完整課程備份，移機需重新授權。

2026-12-09 獨立 Google 專案已完成首次安裝、學生身分加入及投稿、雲端 0.2.70 → 0.2.71 更新與復原至 0.2.70。原網址及存取設定不變，師生重新整理後保留登入與權限；升級後新增貼文在復原後仍在，課程 JSON 與下載附件 SHA-256 比對一致。工具 29 項自動測試通過。本次使用兩個真實成人 Google 帳號分別擔任教師與學生角色，並非真實在學學生或所有版本遷移驗收。

## 手動安裝替代方案

以下保留不安裝 Windows 工具的 HTML 精靈流程；兩條路線擇一即可。

### 下載

[教師部署包 MyPad-v0.2.142.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.142/MyPad-v0.2.142.zip) · [版本與校驗檔](https://github.com/coollinyoung/mypad/releases/tag/v0.2.142)

完整解壓縮後開啟 START.html，不需 Node.js、Git 或自行建置。這是雲端版部署精靈，不是 Windows 桌面版安裝 EXE。

## 四步快速安裝

1. **建立 MyPad**：以老師帳號在 Apps Script 新建專案，從同一份精靈複製 Code.gs、Index.html、appsscript.json。HTML 名稱只輸入 Index（大寫 I），Google 會自動加上 .html。部署網頁應用程式，執行身分選「我」，存取選「所有人／任何人」。完成 Google 授權，將編輯器與正式 /exec 網址貼回精靈。
2. **Google 登入**：建立 Google Cloud 專案與 OAuth 品牌，依學校政策選內部或外部。基本登入範圍為 openid、userinfo.email、userinfo.profile。網頁應用程式用戶端的「已授權的重新導向 URI」貼入精靈產生的完整 /exec（不含參數）。下載自己的 JSON，匯入精靈，自動帶入其餘設定。
3. **Drive 選檔**：預設啟用。啟用 Picker API 與 Drive API，API 金鑰限制 Google Picker API，網站來源使用精靈列出的 docs.google.com、script.google.com、*.googleusercontent.com。選檔需 drive.file 授權；也可在進階選項稍後設定，檔案上傳與老師 Drive 保存照常使用。
4. **套用並開啟**：複製套用程式到暫存 Setup.gs，執行 runMyPadSetup 並授權。系統建立私人 Drive 資料夾及每分鐘文字雲補送工作。成功後刪除 Setup.gs，更新原部署為新版本。開啟 /exec、登入、選擇課程；從課程內取得學生連結與 QR。

Google 本人登入、權限授予、OAuth 安全設定與發布確認須由老師完成。精靈會自動填寫可推導欄位、產生設定並保留非密鑰進度；不用逐項勾選或回貼報告。密鑰不存進度、不上傳 GitHub。Google Cloud 是登入管理介面，並未額外架設伺服器或資料庫。

## 安裝遇到問題

[完整排錯步驟：版本不一致、Index 大小寫、Google 提示列](INSTALL-TROUBLESHOOTING.md)。請先讀對應錯誤，不必重建專案或刪除課程資料。

- 精靈與三個正式檔案使用同一份部署包；產品 v0.2.70 的 Setup 設定格式仍為 0.2.69，屬正常相容設定。
- HTML 名稱須為 Index；修改後要更新原部署的新版本，只有儲存不會更新 /exec。
- Google 藍色來源列不是安裝失敗，可按 × 暫時關閉；沒有公開的永久隱藏開關。

## 學生使用

1. 老師從課程齒輪第一項「班級代碼與 QR 碼」取得入口與六位代碼。
2. 學生以自己的 Google 帳號登入一般入口，在「我的看板」的「加入課程」輸入代碼，按「加入課程」。
3. 成功後點新課程卡片進入；按上方「我的看板」返回選課。重新整理後，已加入課程仍在。
4. 教師重新整理後，到「學生分組與欄位投稿權限」確認新成員。

2026-12-11，以兩個真實成人 Google 帳號分任教師與學生角色：學生從首頁輸入六位班級代碼，課程數由 1 增為 2，能進入新課程；課程與首頁重新整理後保留。教師重新整理後仍看到 1 名學生。原兩個課程與附件的 7 個 Drive 項目（5 檔案、2 資料夾）比對一致，原網址與程式內容不變。此結果不代表實際在學學生、手機跨裝置或 250 人負載已驗收。 [完整操作與排錯](TEACHER-HOME.md) · [驗收證據](releases/v0.2.76-student-live.md)。

老師選定課程後分享連結與六位代碼；學生在自己的電腦，以自己的 Google 帳號登入加入。每個瀏覽器設定檔請只登入一個 Google 帳號。若共用電腦，使用分開的 Chrome 設定檔；多帳號切換及學校政策限制請見 [直接入口說明](GOOGLE-ONLY-ENTRY.md)。

## Google 發布與學校政策

測試中的專案按 Google 提示加入實測帳號；全班使用前依實際授權範圍完成發布、驗證及管理員核准。若驗證要求擁有可驗證網域，不可用本版免除要求，也不可填別人的網域。同校內部使用能否適用例外須依學校政策確認。

<a id="upgrade"></a>
## 升級

已使用 Google /exec 直接入口的看板：工具選原專案與部署，只在看板低於已驗簽的清單版本時下載驗證並更新；手動方式則替換同包三個正式檔案，在原部署選「新版本」。不重跑 Setup，不重設登入或課程。

僅仍使用舊外部入口的看板才需下列轉換：先更新原專案三個正式檔案並更新原部署，再於 Google OAuth 新增原 /exec 為重新導向 URI。從新版 START.html 第一步產生入口轉換程式，由部署擁有者執行 runMyPadGoogleOnlyUpgrade，刪除暫存檔並更新原部署。保留原 Drive、Script Properties 與部署 ID；不重跑新安裝。重新登入後再分享新連結與 QR。

[完整轉換、復原與不遺失資料的步驟](GOOGLE-ONLY-ENTRY.md#既有看板轉換保留原資料)。v0.2.66 或更早版本須由老師另執行 initializeMyPad 完成背景補送排程授權。不要刪除 board.json，不要重設班級碼或憑證。

## Classroom（選用）

啟用 Google Classroom API；新增 classroom.courses.readonly、classroom.rosters.readonly、classroom.profile.emails 三項範圍。在齒輪「班級與資料」連接老師帳號、選擇授課班級、預覽並匯入。只讀取名單，不修改 Classroom；Google 可能要求額外驗證或管理員批准。

## 保存與驗證

每個看板有自己的 Drive 子資料夾，保存 board.json、附件及背景；複製看板會複製附件。Drive 不需設為公開。

雲端程式自動測試使用模擬 Google 服務；Windows 工具另有上方所列的獨立專案真人驗收。此次工具發行未切換其他既有 PCPS 正式部署。Google 學校政策與 OAuth 正式發布／驗證要求仍適用，不能保證不需網域驗證。250 人負載測試本次略過，不承諾 5 秒同步。

[本版驗證](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.142-docs-r1-publication.json) · [歷史文字雲等待時間](WORD-CLOUD-RELIABILITY.md) · [教師操作手冊](TEACHER-GUIDE.md)

## 官方資料

- [Apps Script 網頁應用程式](https://developers.google.com/apps-script/guides/web)
- [多 Google 帳號限制](https://developers.google.com/apps-script/guides/support/troubleshooting#issues_with_multiple_google_accounts)
- [OAuth 精確回跳規則](https://developers.google.com/identity/protocols/oauth2/web-server)
- [正式發布與驗證規則](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance)

## 製作與聯絡

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)

## 歷史紀錄 · MyPad 雲端版 v0.2.92 · Windows 雲端工具 0.1.23 · 文件修訂 1｜2026-12-14

在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。

教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。

目前的更新步驟請見 [雲端程式線上更新](ONLINE-UPDATES.md)。

雲端看板 788 項、Windows 工具 103 項自動測試通過。封裝內 26 個檔案比對一致，登入取消、逾時、關閉視窗、DPAPI 加密與更新紀錄復原測試通過。 在欄位、電子牆、表格、時間軸與地圖驗證貼文、留言及回覆的刪除入口、取消與操作結果。

AI 助教支援建立空欄、批次建立欄位與貼文及沿用原有欄位。已驗證預覽與欄位分配、同名欄位沿用、隱藏欄位保護、送審與直接發布權限、批次操作與撤回保護。外部模型使用模擬回應。

本次未用真人帳號重新授權登入。

原 Google 看板由 v0.2.91（第 30 版）更新至 v0.2.92（第 31 版）。先驗證加密備份，上傳回應中斷後比對內容，接續原工作。更新後核對原網址、存取設定、授權範圍及 9 個 Drive 項目，均與更新前相符。原網址回應 HTTP 200，前端程式與樣式比對一致。

學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

[欄位操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.142.md) · [驗收報告](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-validation.json)
