# MyPad 雲端版 驗收紀錄

## MyPad 雲端版 v0.2.88 · Windows 雲端工具 0.1.19 · 文件修訂 1｜2026-12-13

### 功能表圖示對齊

在看板右上角按齒輪，開啟「功能與設定」。左側圖示排成一直線，選項文字從同一位置開始。「班級代碼與 QR 碼」維持單行。

手機上可左右滑動上方的分類列。教師可開啟「班級代碼與 QR 碼」，學生則會看到「看板 QR 碼」。

[藍白版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-103) · [墨綠版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-103)

在 Windows 雲端工具按「軟體更新」→「檢查更新」→「下載更新」。下課後按「結束授課並更新」。若先更新工具，重新開啟後請再確認原看板已是 v0.2.88。已更新者直接重新整理看板，免重跑首次設定。工具 0.1.4 或更舊版本請用同一 Windows 帳號覆蓋安裝 0.1.19。

[Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) · [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip.sha256)

藍白版與墨綠版簡報各 105 頁。第 92 頁介紹線上更新，第 101 頁示範地圖，第 102 頁示範 AI 助教，第 103 頁介紹功能表和班級 QR 碼。

[最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

### 驗收與維護

維護 src/styles.css 的 .settings-nav 時，分類按鈕靠左排列，圖示寬度固定為 1.375rem 且不得壓縮。QR 碼按鈕使用內框，與其他分類共用間距。681 像素以上垂直排列，680 像素以下左右滑動。test/board-zoom.test.mjs 檢查兩個臨界寬度。

Windows 安裝程式 MyPad-Cloud-Installer-0.1.19-x64.exe 共 127591571 bytes，SHA-256 為 d1f2689c8952fc3c26c5367ae744349e6e04d18b9ed6d5a436b899aebb632b24。Windows EXE 未加 Authenticode 簽章。看板與工具更新清單均使用 Ed25519 簽章。

本次看板 9 個附件、工具 10 個附件。公開下載、SHA-256、簽章、更新快取與最新版辨識結果以 GitHub 發布後驗收紀錄為準。回執獨立保存，避免更動已驗證的離線包。

[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.19-validation.json) · [發布後公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

本次未在授課電腦覆蓋安裝 Windows 工具，未重新進行真人 Google 登入或在正式課程試貼。學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。兩個單機版均未改動。

開啟「設定」→「看板工具」→「AI 助教」。先選「匯入」→「載入範例」→「預覽貼文」。每批可編輯 1 至 20 篇，調整欄位、顏色、排程、圖釘與連結，再按「確認發布」。

使用 ChatGPT 或 Gemini 網頁可先複製提示詞，再匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

在「看板外觀」的「版面配置」選「地圖」。左側清單依欄位顯示貼文與縮圖。點清單會移到對應圖釘，點圖釘也會選取貼文。手機可從左下角展開清單。未設定地點的貼文集中在下方「未定位」區。

放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

教師、協同教師和學生每次登入雲端版都先到「我的看板」。從課程連結或班級 QR 碼登入也一樣。還沒加入課程時，請在首頁輸入六位班級代碼，再點選課程卡片。從文字雲登入時，請點選標示「文字雲活動」的卡片。

已登入時，主動點選課程、開啟指定連結或重新整理課程，會保留原目的地。清單讀取失敗可在首頁按「重新讀取」。嵌入展示頁不顯示私人課程清單。

已有看板的老師請在「軟體更新」確認原看板升到 v0.2.88，無須重跑首次設定。原網址、Google 授權、課程與附件保留。

選錯帳號、關閉 Google 分頁或登入沒有回應時，回到工具按「取消等待」或 Esc，再按「重新連接／切換帳號」。登入最長等待 2 分鐘，未完成時保留原帳號與看板設定。登入、檢查或下載期間可直接按右上角 ×。若已送出雲端部署變更，請選「保留進度並關閉」，下次先檢查更新。

若工具顯示有舊工作，先核對原帳號與看板，再按「檢查更新」。工具比對原部署、網址、權限、正式程式及編輯器內容後，才會封存已失效的工作。加密備份仍保留。若有未發布的修改或權限差異，請先核對，勿強制覆寫或重跑首次設定。

[安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) · [更新實測](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.19-acceptance.md)

[五種版面教學](https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-LAYOUTS.md) · [簡報示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-100)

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

0.1.5 以上工具請從「軟體更新」按「檢查更新」，下載並驗證後，下課時按「結束授課並更新」。若先安裝工具，重開後請再確認原看板版本。看板已是 v0.2.88 即可開啟，不必重複部署。0.1.4 或更舊工具請用同一 Windows 帳號覆蓋安裝。

雲端看板 768 項、Windows 工具 103 項自動化測試通過，合計 871 項，零失敗。工具封裝內 26 個檔案核對一致。隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。

以模擬教師和學生身分檢查 9 組視窗與字級，共 18 組畫面。教師 7 個、學生 4 個圖示的中心線偏差均為 0 像素。桌面文字起點一致，放大字級至 150% 仍然對齊。兩種 QR 碼標籤均為單行，未裁切。

本次未用真人帳號重新授權登入。

原 Google 看板已從 v0.2.87（第 26 版）原址更新至 v0.2.88（第 27 版）。更新前核對加密備份。上傳回應中斷後，讀回確認內容與目標一致，接續原工作。原網址回應 HTTP 200，前端程式與樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

[欄位操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [驗收報告](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-validation.json)

「看板外觀」開啟時，.function-drawer 的 ::backdrop 須透明，視窗外側不得投影。保留其他設定頁的遮罩、原有關閉操作、背景識別碼及自動儲存。請用開關視窗前後同一區域的像素比對預覽效果。

[正式發布後的下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

程式從 src/board-layout.js 產生各版面。版面設定 `boardLayout` 支援五種值，分別是欄位 `columns`、電子牆 `wall`、表格 `table`、時間軸 `timeline` 和地圖 `map`。舊看板未指定時沿用 `columns`。時間軸以各欄內的貼文建立時間排序顯示，缺少時間的貼文排在末尾。保留欄位、附件、排程與學生權限限制，並核對課程複製、ZIP 匯入與舊客戶端保存。

## 先前版本紀錄

以下依當時的版號與驗收範圍保存。現行版本及下載請以上方清單為準。

雲端 v0.2.77（文件修訂 1）：看板底列改為透明，與標題區一同透出原背景；深色及照片背景沿用對比文字與陰影，保留底部操作留白。Windows 雲端工具維持 0.1.3，從簽章通道取得 0.2.77 後更新原部署。

本次雲端自動測試 715 項、Windows 雲端工具測試 37 項全部通過；註解基準 114 模組核對通過。隔離瀏覽器以 1920／390 寬度檢查預設、海洋、暮色、紋理、深色、照片及上傳圖片背景，共 14 個情境通過；雙配色簡報各 97 頁，第 95 頁同步透明底列教學。模擬與隔離測試不等同真人 Google 驗收。

2026-12-12 已由原教師本人完成 Google 登入驗收：原正式部署從實際讀回的 v0.2.72／Google 第 13 版更新至 v0.2.77／第 14 版，沿用原 /exec。部署更新後，原存取設定、OAuth 範圍及 9 個 Drive 項目（3 個資料夾、6 個檔案，含 3 份 board.json）的中繼資料與檔案雜湊比對一致；部署工具未寫入 Script Properties 或課程檔案、未重跑 Setup。登入後「我的看板」仍有 3 個課程，原驗收課程 4 篇貼文及文字／PDF 附件入口仍在；整頁重新整理後教師身分、內容與透明底列保留。正式頁面 footer 背景讀值為 rgba(0, 0, 0, 0)，已目視確認黃底連續透出。不同背景的 14 項檢查屬隔離測試；瀏覽器另完成黃底及既存綠底的唯讀檢查。

部署完成、尚未進行瀏覽器驗收時，9 個 Drive 項目完全一致。後續唯讀核對發現獨立學生驗收課程於 00:09 儲存了綠色背景 #d6e5d6；以 Google Drive 檢視器內容及更新前後 SHA-256 交叉比對，確認唯一差異為背景欄位、外觀操作紀錄與版本數，課程內容和學生名單不變，其餘 8 項完全一致。沒有覆蓋或復原這個背景設定。正式頁面另以已儲存的綠底重新整理驗收，背景與透明底列均保留。

ilovecoollin 測試維持刪除／停止；兩個單機版未改動。學生真人手機跨裝置與 250 人負載沒有重測，不得冒稱通過。

[結構化驗收](releases/v0.2.77-validation.json)

---

# v0.2.70 驗證範圍

本版自動測試使用模擬 Google 服務，並以本機 Chrome 檢查精靈與簡報；未重新完成真實師生 Google 登入或切換既有 PCPS 線上設定。Google 學校政策與 OAuth 正式發布／驗證要求仍適用，不能保證不需網域驗證。250 人負載測試本次略過，不承諾 5 秒同步。

[本版機器可讀記錄](releases/v0.2.70-validation.json) · [轉換指引](GOOGLE-ONLY-ENTRY.md)。

歷史各功能實測見 [v0.2.68 檢查](FUNCTIONAL-REVIEW-2026-12-07.md)，不表示本版重新執行。

本次為安裝排錯教材與部署包更新，沒有修改登入流程。使用者提供的教師登入畫面是補充證據，不等於新的完整線上驗收。
