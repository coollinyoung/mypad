# MyPad 雲端版 v0.2.84 · Windows 雲端工具 0.1.15 · 文件修訂 1｜AI 接手提示詞

複製以下整段到新對話，並填入本次需求。

```text
請使用繁體中文接手 MyPad 雲端版 v0.2.84 · Windows 雲端工具 0.1.15 · 文件修訂 1，基準日 2026-12-13。本次只處理 mypad 倉庫，其他版本須有使用者明確要求才可修改。學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

【倉庫與版本】
GitHub　https://github.com/coollinyoung/mypad
正式發布　https://github.com/coollinyoung/mypad/releases/tag/v0.2.84
Windows 工具發布　https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.15
Windows x64 安裝程式　https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.15/MyPad-Cloud-Installer-0.1.15-x64.exe
教師部署包　https://github.com/coollinyoung/mypad/releases/download/v0.2.84/MyPad-v0.2.84.zip
安裝教學　https://coollinyoung.github.io/mypad/cloud-installer/
四種版面教學　https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-LAYOUTS.md
背景圖庫教學　https://github.com/coollinyoung/mypad/blob/main/docs/BACKGROUND-GALLERY.md
排程與外觀教學　https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md
欄位顯示教學　https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md
藍色簡報　https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-100
綠色簡報　https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-100
完整離線說明包　https://github.com/coollinyoung/mypad/releases/download/v0.2.84/MyPad-Workshop-v0.2.84-docs-r1.zip
工具校驗碼　https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.15/SHA256SUMS.txt
下載校驗碼　https://github.com/coollinyoung/mypad/releases/download/v0.2.84/SHA256SUMS.txt
AI 接手提示詞　https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md
工作交接手冊　https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md
工具建置驗收　https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.15-validation.json
工具實測　https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.15-acceptance.md
選課教學　https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-47
登入異常處理簡報　https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-89
線上更新簡報　https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-92
原看板驗收　https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.84-validation.json
公開下載驗收　https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.84-docs-r1-publication.json
工作目錄　C:\Users\user\Desktop\Mypad\github-workshop-publish
先確認 git status、origin、main 及 Release。保護工作區原有修改，勿將私密資料或憑證提交。

【必讀文件】
https://github.com/coollinyoung/mypad/blob/main/README.md
https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md
https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md
https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md
https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md
https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-HOME.md
https://github.com/coollinyoung/mypad/blob/main/docs/ARCHITECTURE.md
https://github.com/coollinyoung/mypad/blob/main/docs/DATA-MODEL.md
https://github.com/coollinyoung/mypad/blob/main/docs/DEVELOPMENT.md
https://github.com/coollinyoung/mypad/blob/main/docs/WORKSHOP-PUBLISHING.md
https://github.com/coollinyoung/mypad/blob/main/docs/VALIDATION.md

【看板提示】
變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。
不可恢復白色長條或改成顯示兩秒。保留螢幕閱讀器提示、失敗時的操作指引與手動複製功能。

【本版教學與權限】
登入回跳保留 board 以核對原登入資料，view=home 先顯示首頁。先處理本次驗證碼，再考慮恢復既有工作階段。若原課程有文字雲目標，僅在同一課程的已授權卡片接續。不要讓分享網址或過期工作階段跳過登入首頁。
教師、協同教師和學生每次登入雲端版都先到「我的看板」。從課程連結或班級 QR 碼登入也一樣。還沒加入課程時，請在首頁輸入六位班級代碼，再點選課程卡片。從文字雲登入時，請點選標示「文字雲活動」的卡片。

已登入時，主動點選課程、開啟指定連結或重新整理課程，會保留原目的地。清單讀取失敗可在首頁按「重新讀取」。嵌入展示頁不顯示私人課程清單。

已有看板的老師請在「軟體更新」確認原看板升到 v0.2.84，無須重跑首次設定。原網址、Google 授權、課程與附件保留。
雙配色簡報各 102 頁。第 47 頁說明登入後如何選課，第 49 頁示範加入課程，第 89 頁說明取消等待，第 92 頁說明線上更新。 過去的真人帳號驗收屬歷史紀錄。
按右上角齒輪，選「看板外觀」→「版面配置」。點選版面即可預覽，等「已保存」出現，全班就會套用同一種版面。

「欄位」可拖曳整理貼文。「電子牆」把各欄貼文排在一起，卡片會標示欄名。「表格」依欄位分組，每篇貼文一列。「時間軸」依欄位展開，各欄按建立時間從左向右排列。

「班級代碼與 QR 碼」維持單行。電腦上的設定面板固定在右側，手機小螢幕改用全螢幕，可左右滑動上方分類。

原有看板預設沿用欄位版面。切換版面不會改寫貼文順序，也不會公開隱藏欄位或未到發布時間的貼文。

在「看板外觀」點選背景時，設定視窗不再用遮罩或陰影壓暗看板。視窗旁看到的顏色和亮度，關閉後保持一致。

開啟看板右上角的齒輪，選「看板外觀」，往下捲到「背景設定」。先選分類，再點縮圖。勾號表示目前選用的背景，等「已保存」出現後即可關閉。

內建 42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。照片包含留白較多的海面、雲朵與霧山。舊看板會沿用原背景。

切換分類只會瀏覽，點選縮圖才會套用並自動儲存，全班同步。滑鼠停留可看名稱。也可在「純色」自訂顏色、在「自訂」上傳圖片，或按「恢復預設背景」。

「看板外觀」開啟時，.function-drawer 的 ::backdrop 須透明，視窗外側不得投影。保留其他設定頁的遮罩、原有關閉操作、背景識別碼及自動儲存。請用開關視窗前後同一區域的像素比對預覽效果。

程式從 src/board-layout.js 產生各版面。boardLayout 僅接受 columns、wall、table、timeline，舊看板未指定時用 columns。時間軸以每欄建立時間排序顯示，缺少時間的貼文排在末尾。保留欄位、附件、排程與學生權限限制，並核對課程複製、ZIP 匯入與舊客戶端保存。

保留舊背景識別碼、自訂圖片、權限及自動儲存。內建照片和插畫隨程式提供，僅儲存預設選項識別碼。修改圖庫時核對 test/background-gallery.test.mjs、背景縮圖和照片來源標示。

老師新增或編輯自己的貼文時，展開主題下方的「顯示時間」，依臺北時間設定「開始顯示」和「停止顯示」。開始留白就立即顯示，停止留白就持續顯示。

設定未來的開始時間後按「排程發布」。貼文到期會自動隱藏，原文、留言與附件都會保留。在原欄展開「排程與已到期」，按「編輯貼文」修改或清除時間，再按「儲存變更」。

在「看板外觀」點選佈景、字型或貼文寬度，畫面立即套用並自動儲存。可選黑體、明體、楷體或預設字型。標準欄寬為 230 像素，寬版為 340 像素。舊看板未設定時保留寬版。

伺服器必須檢查教師身分，學生在顯示時段外不能讀取貼文、留言或附件。只允許作者編輯自己的貼文。到期只撤下，不能刪除內容。測試涵蓋新舊貼文、跨時段同步、學生活動及複製轉移。保留舊看板寬度和外觀自動儲存行為。

在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。
教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。
現有看板預設顯示所有尚未設定的欄位。先前已下載、另存或分享的檔案不會被收回。
看板擁有者及協同教師可設定，伺服器須檢查權限與版本。學生端不可取得隱藏內容或繞過限制直接操作。測試請使用獨立資料，涵蓋全部隱藏、恢復、同步、重整、附件權限和保留原順序。雙配色簡報各 102 頁。第 89 頁說明登入異常與取消，第 92 頁說明線上更新與關閉。第 96 頁說明隱藏欄位，第 97–98 頁介紹貼文排程與看板外觀，第 99 頁示範背景圖庫，第 100 頁介紹四種版面。

【更新、備份與驗收】
選錯帳號、關閉 Google 分頁或登入沒有回應時，回到工具按「取消等待」或 Esc，再按「重新連接／切換帳號」。登入最長等待 2 分鐘，未完成時保留原帳號與看板設定。登入、檢查或下載期間可直接按右上角 ×。若已送出雲端部署變更，請選「保留進度並關閉」，下次先檢查更新。
若工具顯示有舊工作，先核對原帳號與看板，再按「檢查更新」。工具比對原部署、網址、權限、正式程式及編輯器內容後，才會封存已失效的工作。加密備份仍保留。若有未發布的修改或權限差異，請先核對，勿強制覆寫或重跑首次設定。
0.1.5 以上工具請從「軟體更新」按「檢查更新」，下載並驗證後，下課時按「結束授課並更新」。若先安裝工具，重開後請再確認原看板版本。看板已是 v0.2.84 即可開啟，不必重複部署。0.1.4 或更舊工具請用同一 Windows 帳號覆蓋安裝。
維護 Google Apps Script 與 Drive 版。Windows 雲端工具 0.1.15 以 MyPad 專用 Chrome 或 Edge 視窗開啟原看板，毋須手動複製到無痕視窗。部署檔為 Code.gs、Index.html、appsscript.json。首次設定格式維持 0.2.69。保留部署 ID、/exec、Drive 資料與現有權限，更新前比對已部署版本及未發布修改，備份並驗證。程式備份無法取代課程資料備份。0.1.6 的真人更新紀錄僅屬歷史，請勿據此宣稱本次跑過相同實測。
雲端看板 742 項、Windows 工具 103 項自動化測試通過。Windows 工具 0.1.15 封裝內 26 個檔案核對一致，另以隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。未在原電腦覆蓋安裝 0.1.15。

Chrome 模擬桌面和手機，切換設定及發布貼文後都未出現白色長條，貼文位置不變，重新整理後仍保留。剪貼簿失敗時可手動複製並關閉提示。

Chrome 以模擬 Google 帳號測試 7 組情境，建置版及從原網址讀回的前端程式均通過。涵蓋教師、協同教師、學生、新舊帳號切換、清單重試、手動驗證碼、加入課程、選課與重新整理。兩個文字雲活動並存時，能接回指定活動。這次沒有用真人帳號重新授權登入。

原 Google 看板已從 v0.2.83（第 22 版）原址更新至 v0.2.84（第 23 版）。更新前已核對加密程式備份。首次回讀時編輯器與部署版本尚未一致，再次唯讀核對時，正式程式與已簽署的更新內容相符。原網址回應 HTTP 200，前端程式及樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的清單、檔案資訊與可用校驗碼均保留。
學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

【必須保留的功能與版權】
標題區 .hero 必須維持透明，不恢復固定米白底。
底列 .footer 同樣必須保持透明，不可加回米白背景；文字與標題共用配色及照片陰影，底部操作留白保持原樣。本修正由 v0.2.77 正式提供。
深色背景須調整文字配色，照片背景使用文字陰影；切板、重置與重新整理須同步。
相關來源：src/appearance-client.js、src/backgrounds.js、src/styles.css。

保留貼文連結／文件縮圖、版面縮放滑桿，以及主功能表第一項「班級代碼與 QR 碼」。
不要將沒有公開預覽圖的網站，宣稱為一定能產生縮圖。

版權固定兩行：
MyPad由板橋國小 楊凱文製作
Email:coollinyoung@gmail.com

Email 必須連結 mailto:coollinyoung@gmail.com。
看板、雲端工具、指引、雙配色簡報、離線包與 GitHub 都須保留。
不要改動第三方授權。

【不可違反的工作範圍與注意事項】
- ilovecoollin 測試維持刪除／停止，不得自行恢復專案或憑證、重啟測試，或將取消的驗收寫成通過。
- 本機版不要改動。原 mypad-standalone 與 PCPS 學校版 pcps-mypad-standalone 均不在本次工作範圍。
- 所有寫入測試使用獨立環境或獨立驗收課程，不能清空既有課程。
- Index.html 的 I 必須大寫。
- 產品版號與 Setup 協定版號不同；Setup 仍為 0.2.69。
- Google 來源提示列只能暫時關閉；不要混淆 OAuth 未驗證警告。
- 每個瀏覽器設定檔只登入一個 Google 帳號；不同學生可用不同電腦。
- 不要承諾消除 Apps Script 多帳號限制或 Google 網域驗證要求。
- 原 PCPS 外部入口未轉換，不能當成新安裝預設；雲端版沒有桌面版的新北 OpenID。
- 學生真人手機跨裝置及 250 人負載未在本次驗收，不承諾 5 秒同步。
- 歷史虛擬學生文字雲測試最慢約 9 分 48 秒，詳見 docs/WORD-CLOUD-RELIABILITY.md，不得冒稱本版重測。
- 不索取密碼，不公開 token、session、OAuth JSON、私人 Setup、真實班級代碼或瀏覽器 profile。
- 修改來源再建置；簡報來源在 workshop/，不要只改 docs/workshop 的產物。
- 教師 ZIP 與離線包採白名單封裝，不納入個人憑證或課程資料。
- 程式改版與文件修訂分開管理，不覆蓋固定舊版附件。
- 本機模擬、瀏覽器預覽、真人 Google 驗收與公開發布核對必須分別記錄。

【完成工作後】
依實際修改範圍同步說明、雙配色簡報、離線包、AI 交接與提示詞。
若修改應用程式，再同步相應教師包及簽章更新負載；純文件修訂不要無故重發 EXE。
提供修改內容、測試證據、版本、GitHub／Pages／Google 各自狀態及已知限制。
確認離線文件與同次 GitHub 文件一致。
不要把舊版實測重新寫成本次通過，也不要重新要求已取消的授權或測試。

【交付】
涉及發布時，同步更新安裝說明、雙配色 HTML、完整離線包、交接手冊、提示詞與交付清單，區分自動測試、真人實測與略過項目。核對 GitHub 公開檔案雜湊後再公告。

【本次需求】
請在此貼上本次要處理的事項。
```
