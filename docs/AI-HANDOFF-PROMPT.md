# MyPad 雲端版｜AI 接手提示詞

更新：2026-12-12，雲端 v0.2.77、文件修訂 6。完整原文如下，請整段複製後填入末尾需求。

```text
請接手維護 MyPad 雲端版，先閱讀文件與 Git 狀態，再依本次需求工作。

【GitHub 與版本】
https://github.com/coollinyoung/mypad

目前雲端 v0.2.77（文件修訂 6，底列透明正式版）。
Windows 雲端安裝與更新工具：0.1.6。

雲端 Release：
https://github.com/coollinyoung/mypad/releases/tag/v0.2.77

Windows 雲端工具 Release：
https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.6

Windows 工具 0.1.6 安裝程式：
https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.6/MyPad-Cloud-Installer-0.1.6-x64.exe

完整離線說明包（v0.2.77 文件修訂 6）：
https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.6/MyPad-Workshop-v0.2.77-docs-r6.zip

離線包 SHA-256 校驗檔：
https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.6/MyPad-Workshop-v0.2.77-docs-r6.zip.sha256

上述版本是交接快照，開始前請核對 main、tag 及未提交工作。

【目前工具 0.1.6：直接開啟專用瀏覽器】
老師按「開啟看板」，工具會直接啟動 MyPad 專用 Chrome／Edge 視窗，避免沿用日常 Chrome 多 Google 帳號的 Cookie。原 /exec、課程參數與安裝授權片段保留；移除舊視窗 /u/2 等帳號索引。首頁、更新完成後、工作紀錄及私人安裝授權入口都共用此流程。
每位工具登入教師使用獨立持續保存的資料夾。首次必須登入原 Google 教師帳號；之後依 Google 登入有效期沿用，不能宣稱永久免登入。MyPad 本身目前以分頁保存工作階段，關閉後可能仍須按「使用 Google 登入」；專用瀏覽器保留的是 Google 登入環境，不擴張 MyPad 工作階段期限。專用視窗只使用該教師帳號，不複製平常 Chrome 的 Cookie，不把 API token 放入啟動參數，不改學校政策。缺少瀏覽器或啟動失敗會提示，不退回有多帳號衝突的日常視窗。
工具 0.1.5 可從原更新頁直接升級至 0.1.6；0.1.4 或更舊工具首次須覆蓋安裝 0.1.6。
統一流程保持「檢查更新 → 下載更新 → 結束授課並更新 → 開啟看板」。更新前備份加密設定，不強制上課中重啟；保留原網址、授權、課程及附件。
73 項自動測試通過，含教師隔離與重開、Chrome／Edge 選擇、啟動錯誤、網址限制、既有更新重試及資料保留。
隔離設定副本已由工具按鈕直接開啟原 Google 看板登入頁，重新整理正常，沒有手動貼網址。使用者本人已完成教師 Google 驗證，確認原 3 個看板與既有貼文數仍在，整頁重新整理保留教師身分。關閉重開能正常載入 MyPad，接續登入後仍是原 3 個看板；沒有重建部署或課程。
本次不部署 Google 程式：雲端仍 v0.2.77、Google 第 15 版，不重跑 Setup。
發布與驗收：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.6.md
驗收資料：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.6-validation.json
公開下載回執：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.6-publication.json
工具 0.1.6 公開回執在修訂 5 封裝後產生；修訂 6 已將這份既有回執納入離線包。修訂 6 自己的發布回執另存必讀文件第 19 項，不納入自身 ZIP，避免雜湊循環。完整提示詞、交接手冊、說明及雙配色簡報與封裝 Git 版本逐檔核對。
專用瀏覽器資料夾：%APPDATA%\mypad-cloud-installer\board-browser\教師識別雜湊\chrome或edge。由瀏覽器管理登入資料，不公開、不放入離線包或 GitHub；工具登出不等於瀏覽器登出。共用電腦離席時需從 MyPad 與 Google 登出。
學校若以政策強制共用 UserDataDir，須資訊組處理；本次沒有測所有學校政策、第二台 Windows 或 Edge 真人登入。

【補充：0.1.6 發布後正式線上更新驗收】
驗收日期：2026-12-12。
證據來源：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.6-publication.json

這次確實從正式安裝的 Windows 工具 0.1.5 介面操作：
「檢查更新 → 下載工具 0.1.6 → 結束授課並更新 → 確認安裝」。

已確認：
1. 從公開更新通道取得 0.1.6，下載完成並通過更新清單簽章、檔案大小與 SHA-256 校驗。
2. 安裝程式共 125,129,047 bytes。
3. 另以實際更新下載模組完成匿名下載，使用 30 次分段請求，依序完成 download、verify、ready；快取重新載入校驗通過。
4. 更新前自動備份 25 份加密授權、設定與工作紀錄，備份逐檔核對一致。
5. 更新程序自行關閉舊工具、執行安裝並自動重新開啟，不是人工另外啟動安裝程式。
6. 安裝結果為 ok=true、stage=installed、code=OK。
7. 實際 EXE ProductVersion 為 0.1.6.0，工具介面顯示 0.1.6。
8. 已安裝 app.asar 與本次公開發布建置內容一致。
9. 更新後原 25 份加密檔案 SHA-256 全部相同。
10. 原教師帳號與看板設定保留，工具重開後自動檢查原看板，確認仍為 v0.2.77。
11. 從更新後正式工具按「開啟看板」，會直接開啟專用 Chrome，正常顯示原 MyPad Google 登入頁；沒有手動複製網址，也沒有再出現 Google「無法開啟檔案」頁面。
12. 原部署網址與資料保留，這次工具升級沒有重新部署 Google 程式。

必須區分兩種驗收環境：
- 教師本人完成 Google 登入、原 3 個看板與貼文數 0／4／1、重新整理保留教師身分，是在隔離設定副本的專用瀏覽器完成。
- 正式安裝工具升級後另有自己的專用瀏覽器資料夾。本次確認其按鈕可正常開啟原 MyPad 登入頁，但沒有將隔離測試的 Cookie 複製到正式資料夾，也沒有在該正式資料夾重新完成教師 Google 登入。
- 不得把隔離環境的真人登入，寫成正式新資料夾已登入或所有電腦均已驗收。
- 首次使用正式專用視窗仍須由教師本人登入；關閉分頁後可能需再按 MyPad「使用 Google 登入」。

公開發布核對：
- 9 個 Release 附件公開下載與雜湊核對通過。
- 9 個 GitHub Pages 資源與倉庫內容一致。
- 9 份 GitHub 文件核對一致。
- 完整離線包包含 101 個 ZIP 項目，其中 99 份檔案與封裝來源 Git blob 比對一致。
- 藍、綠兩份簡報各 97 頁，第 92 頁更新流程已目視核對。
- 公開下載回執在離線包封裝後產生，不放入自己的 ZIP，避免自身雜湊循環。

更新安裝程式快取：
%APPDATA%\mypad-cloud-installer\tool-updates\0.1.6\MyPad-Cloud-Setup.exe

正式工具安裝位置（本次驗收電腦）：
%LOCALAPPDATA%\Programs\MyPad Cloud Installer\MyPad Cloud Installer.exe

避免誤開隔離測試：
原機 artifacts/browser-016-lab 為隔離驗收設定副本，不是正式使用資料夾。
不要以測試 profile 取代正式工具；不要複製或公開其中的授權、Cookie 或瀏覽器資料。
發布後驗收回執提交為 b3d249c；開始工作前仍須重新核對最新 Git 狀態。

【文件修訂 6：同步本次完整交接】
本修訂完整收錄上次對話的文件修訂 5 提示詞及上述正式升級驗收；目前文件版次與離線包網址改為修訂 6，軟體仍為雲端 v0.2.77／工具 0.1.6。上方「公開發布核對」的 9 個附件、9 個網站資源、9 份文件及 101／99 項數量均是修訂 5 的歷史結果，不冒充修訂 6 的封裝數量。修訂 6 的實際公開下載與逐檔核對結果另見必讀文件第 19 項。
本次只同步文件與離線包，沒有重新執行升級或真人登入，不重新部署 Google、不重發 EXE；r5 固定附件保持原樣。工作交接手冊已更正教師登入「尚待完成」的過期敘述，並區分隔離副本與正式新瀏覽器資料夾。

【歷史工具 0.1.5：統一更新流程驗收】
雲端 v0.2.77（文件修訂 4），Windows 雲端工具 0.1.5：改為「檢查更新 → 下載更新 → 結束授課並更新 → 開啟看板」。Windows 工具與雲端看板共用更新頁；首次安裝／更換看板獨立放在功能表。原網址、Google 登入設定、課程及附件保留。
先覆蓋安裝工具 0.1.5 一次，沿用原 Windows 使用者與加密設定。之後在「軟體更新」按「檢查更新」，有新版時下載並驗證，再於下課時按「結束授課並更新」。需要升級工具時會先備份加密授權、啟動安裝並重新開啟工具，自動接續檢查看板；看板有新版時再確認套用。雲端程式已備妥則免重複下載。
67 項自動測試通過，含實際 HTTP 分段重試、逾時、竄改拒絕、加密授權備份與畫面流程。Google 模擬不等於真人重測。
新更新模組透過隔離 HTTP 驗收程式，實際安裝 Windows 工具 0.1.4 → 0.1.5 並重新開啟，25 個加密設定／工作檔案 SHA-256 全部相同，原教師帳號與看板捷徑保留。舊 0.1.4 介面沒有自我更新，不能將這次模組驗收描述為舊介面自行升級。首次仍須覆蓋安裝 0.1.5。已修正 Windows PowerShell 5.1 的繁中腳本編碼，未變更安全設定。
驗收：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.5-validation.json
發布後完整公開下載回執：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.5-publication.json
回執在離線包封裝後產生，因此 ZIP 不包含自己的發布回執；交接文件、指引及簡報則與本次 GitHub 封裝版本逐檔核對。
必讀：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.5.md
操作：
https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md
雲端程式仍 0.2.77，不能將 Windows 工具版本當作看板已更新。原教師看板為 Google 第 15 版；本次流程修改不重跑 Setup。

【歷史工具 0.1.4 更新可靠性驗收】
文件修訂 3 校正：工具 0.1.4 已完成 Google 第 14 → 15 版的同程式內容更新。先前文件修訂 2 及 EXE 內附 README 誤把暫時讀回的第 14 版當作最終版號，且誤記寫入方法；正確為 POST 建立版本、PUT 更新原部署，沒有內容 PUT。Windows EXE 程式未變，原附件保留供稽核；以本修訂及修正後驗收 JSON 為準。

工具 0.1.4 的 57 項測試通過：含實際 HTTP 串流在 99% 停滯／斷線、下載完成但本機保存失敗、Google 寫入後回應遺失與重開接續，以及瀏覽器啟動失敗。Google 故障情境使用替身，不等於本次重做真人跨版本或新安裝驗收。
Windows 實際覆蓋安裝 0.1.1 → 0.1.4，退出碼 0；原 24 個加密設定與工作檔案 SHA-256 全部相同。已安裝程式實際啟動，顯示原教師帳號、原部署網址、工具 0.1.4／雲端 0.2.77，「檢查新版」完成後按鈕恢復可用。這是目前這台 Windows 的結果，沒有冒稱第二台電腦或全新帳號已驗收。

2026-12-12 使用工具 0.1.4 的實際更新引擎與既有教師授權，再次核對並套用原部署的 0.2.77。程式內容相同，工具省略內容上傳，實際建立 Google 第 15 版並更新原部署（第 14 → 15 版）。工作記錄與指定欄位的 API 查詢均確認第 15 版；剛完成時另一個讀回曾暫時回傳第 14 版，已另行核對。原網址、存取設定、OAuth 範圍及 9 個 Drive 項目比對一致，沒有重跑 Setup 或寫入課程。原教師視窗整頁重新整理後，登入、課程與 105% 縮放保留。這是同版本實際接續驗收，不是新的跨版本或首次登入測試。

實際開啟原網址時，Windows 已接受瀏覽器啟動請求，但預設 Chrome 的多帳號視窗轉到 /u/2 後顯示 Google「無法開啟檔案」；原教師無痕視窗則正常。當時須手動複製到單帳號視窗。此為歷史限制；目前工具 0.1.6 已改為專用瀏覽器直接開啟。

必讀：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.4.md
驗收：
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.4-validation.json

當時需覆蓋安裝工具 0.1.4；目前請使用上方 0.1.6。單獨下載雲端負載不會修正舊 EXE 的更新引擎。

【v0.2.77 底列透明修正與驗收】
雲端 v0.2.77（文件修訂 3），Windows 雲端工具 0.1.4：內附 0.2.77，補強下載／驗證狀態、Google 延遲讀回與中斷接續。部署確認完成後開啟原看板；瀏覽器無法啟動時保留完成狀態與可複製網址。原網址、登入設定及課程資料沿用。

先前 v0.2.77 底列發布時，雲端自動測試 715 項、Windows 雲端工具測試 37 項全部通過；註解基準 114 模組核對通過。隔離瀏覽器以 1920／390 寬度檢查預設、海洋、暮色、紋理、深色、照片及上傳圖片背景，共 14 個情境通過；雙配色簡報各 97 頁，第 95 頁同步透明底列教學。模擬與隔離測試不等同真人 Google 驗收。

2026-12-12 已由原教師本人完成 Google 登入驗收：原正式部署從實際讀回的 v0.2.72／Google 第 13 版更新至 v0.2.77／第 14 版，沿用原 /exec。部署更新後，原存取設定、OAuth 範圍及 9 個 Drive 項目（3 個資料夾、6 個檔案，含 3 份 board.json）的中繼資料與檔案雜湊比對一致；部署工具未寫入 Script Properties 或課程檔案、未重跑 Setup。登入後「我的看板」仍有 3 個課程，原驗收課程 4 篇貼文及文字／PDF 附件入口仍在；整頁重新整理後教師身分、內容與透明底列保留。正式頁面 footer 背景讀值為 rgba(0, 0, 0, 0)，已目視確認黃底連續透出。不同背景的 14 項檢查屬隔離測試；瀏覽器另完成黃底及既存綠底的唯讀檢查。

部署完成、尚未進行瀏覽器驗收時，9 個 Drive 項目完全一致。後續唯讀核對發現獨立學生驗收課程於 00:09 儲存了綠色背景 #d6e5d6；以 Google Drive 檢視器內容及更新前後 SHA-256 交叉比對，確認唯一差異為背景欄位、外觀操作紀錄與版本數，課程內容和學生名單不變，其餘 8 項完全一致。沒有覆蓋或復原這個背景設定。正式頁面另以已儲存的綠底重新整理驗收，背景與透明底列均保留。

ilovecoollin 測試維持刪除／停止；兩個單機版未改動。學生真人手機跨裝置與 250 人負載沒有重測，不得冒稱通過。

【必讀文件】
1. README
https://github.com/coollinyoung/mypad/blob/main/README.md

2. AI 工作交接手冊
https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md

3. AI 接手提示詞原文
https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md

4. 師生首頁與加入課程操作
https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-HOME.md

5. v0.2.77 驗證紀錄
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.77-validation.json

6. 學生首頁加入課程真人驗收
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-student-live.md

7. v0.2.76 文件修訂 1 公開下載與同步核對紀錄（歷史快照）
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-docs-r1-publication.json

8. 系統架構
https://github.com/coollinyoung/mypad/blob/main/docs/ARCHITECTURE.md

9. 安裝與升級
https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md

10. 安裝排錯
https://github.com/coollinyoung/mypad/blob/main/docs/INSTALL-TROUBLESHOOTING.md

11. Apps Script＋Drive 直接入口
https://github.com/coollinyoung/mypad/blob/main/docs/GOOGLE-ONLY-ENTRY.md

12. Windows 雲端工具說明
https://github.com/coollinyoung/mypad/blob/main/cloud-installer/README.md

13. Windows 雲端工具驗收紀錄
https://github.com/coollinyoung/mypad/blob/main/cloud-installer/VALIDATION.md

14. 線上更新操作與備份範圍
https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md

15. 標題與底列透明背景規則
https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-HEADER-BACKGROUND.md

16. 最終交付清單
https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md

17. v0.2.77 發布說明
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.77.md

18. 工具 0.1.6／雲端 v0.2.77 文件修訂 5 公開下載與正式升級驗收紀錄（既有證據）
https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.6-publication.json

19. 文件修訂 6 完整提示詞、交接手冊與離線包公開核對紀錄
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.77-docs-r6-publication.json

【工作目錄與架構】
原機正確工作目錄：
C:\Users\user\Desktop\Mypad\github-workshop-publish

遠端發布分支為 main；本機分支可能叫 fix/word-cloud-capacity。
外層 Mypad/src、dist、package.json 與 annotated-source 為舊副本，不可當成最新來源。
新環境請 clone 上述雲端倉庫，在實際 checkout 維護。

雲端使用 Apps Script＋Drive，採 Google 帳號登入，每個看板使用獨立私人資料夾。
新安裝入口與 OAuth 回跳均使用教師自己的 /exec。
GitHub 僅分送教材與程式，不是新安裝看板執行時必要的入口。

Windows 雲端管理工具與 SQLite 本機教學版是不同產品，不可跨倉庫覆蓋。

【v0.2.76 學生首頁加入課程】
師生從一般入口登入後，先到「我的看板」。
學生在首頁「加入課程」欄位輸入老師提供的六位班級代碼，按「加入課程」。
保存成功後，課程卡片立即更新，再由學生點卡片進入。
從課程上方按「我的看板」，可返回並選擇其他已加入課程。

特定課程連結、班級 QR 與活動連結仍保留原目的地。
首頁只列同一個 Apps Script 部署內的課程，不會合併其他教師獨立部署的看板。

joinMyBoardByCode 會鎖定並核對目前代碼，拒絕已刪除課程、被移除成員及超額班級，保留錯誤次數限制，重送不會重複加入。
listMyBoards 與 getMyBoardBackground 逐板驗證資格；listBoards 仍限教師管理。
學生不能建立、刪除或還原看板。
已移除的成員或已刪除的課程，不得出現在學生清單。

【歷史 v0.2.76 學生首頁加入課程的真人實測結果】
驗收日期：2026-12-11。
雲端程式：v0.2.76，Google 部署第 12 版。

使用兩個真實成人 Google 帳號，由使用者本人完成官方登入，一個擔任教師，另一個擔任 MyPad 學生角色。

已確認：
1. 教師在獨立驗收課程建立班級，不修改原課程。
2. 學生在「我的看板」實際輸入六位班級代碼並加入。
3. 學生首頁課程數由 1 增為 2。
4. 點新課程卡片可以正常進入。
5. 新課程整頁重新整理後仍可進入。
6. 返回「我的看板」再重新整理，原課程與新課程仍在，不需再次輸入代碼。
7. 教師名單顯示 1 名新學生，整頁重新整理後仍保留。
8. 學生仍可進入原課程，原 4 篇貼文與文字／PDF 附件入口仍在。
9. 原兩個課程及附件的 7 個 Drive 項目（5 個檔案、2 個資料夾）比對一致，差異為 0。
10. 僅新增驗收課程資料夾與 board.json。
11. 原 /exec 網址與程式內容雜湊不變。
12. 學生沒有取得教師建立、刪除或還原看板權限。

這是成人 Google 帳號擔任學生角色的真人瀏覽器驗收，不得寫成實際在學學生或手機跨裝置測試已通過。
沒有以模擬身分、直接修改資料或偽造登入取代此流程。
歷史驗收不代表本次重新執行真人學生登入。

【教材與公開發布核對】
兩版 HTML 簡報各 97 頁：第 19–46 頁手動安裝、第 47–49 頁師生首頁、第 83–85 頁安裝排錯、第 86–93 頁雲端工具、第 94 頁縮圖／縮放／QR、第 95 頁標題與底列透明、第 96–97 頁結語與資源。
完整離線包以本提示詞上方 v0.2.77 docs-r6.zip 為準；OFFLINE-MANIFEST.json 記錄逐檔 SHA-256。
修訂 6 發布後回讀結果另存必讀文件第 19 項，不放入自身 ZIP，避免雜湊循環；第 18 項既有工具驗收回執已納入本包。既有 v0.2.76 及舊修訂附件保留原樣，不得冒稱包含底列修正。

【線上更新與資料保留】
Windows 雲端工具 0.1.6 內附雲端 0.2.77。
0.1.5 可直接升級至 0.1.6，0.1.4 或更舊版首次覆蓋安裝；日後「檢查更新 → 下載更新 → 結束授課並更新 → 開啟看板」。工具先升級並重開，再接續檢查看板，雲端套用仍由教師確認。
下載不會自動切換正式部署，由老師決定更新時間。
舊工作固定原版本接續。

更新必須保留原部署 ID、/exec、Script Properties、登入設定、課程、附件、背景與權限。
不要重跑 Setup、重新初始化或建立新部署取代原網址。
工具加密備份限程式與部署設定，不等於完整課程 ZIP 備份。
復原程式版本不回溯學生作品。

GitHub Release、GitHub Pages 與 Apps Script 正式部署是不同狀態，必須分別記錄。
其他教師的看板不會因 GitHub 更新而自動升級。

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

【這次要做的工作】
〔請在這裡填入新的需求〕
```
