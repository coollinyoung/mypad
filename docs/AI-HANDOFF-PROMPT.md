# MyPad 雲端版｜AI 接手提示詞

更新：2026-12-11，雲端 v0.2.76、文件修訂 2。已補齊對話中「文件修訂 1」完整提示詞；以下保留全部交接事項，並更新本次文件修訂及離線包網址。整段複製下方文字，填寫末尾需求即可。

```text
請接手維護 MyPad 雲端版，先閱讀文件與 Git 狀態，再依本次需求工作。

【GitHub 與版本】
https://github.com/coollinyoung/mypad

目前雲端 v0.2.76（文件修訂 2；補齊文件修訂 1 的完整接手提示詞）。
Windows 雲端安裝與更新工具：0.1.3。

雲端 Release：
https://github.com/coollinyoung/mypad/releases/tag/v0.2.76

Windows 雲端工具 Release：
https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.3

完整離線說明包（文件修訂 2）：
https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-Workshop-v0.2.76-docs-r2.zip

離線包 SHA-256 校驗檔：
https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-Workshop-v0.2.76-docs-r2.zip.sha256

上述版本是交接快照，開始前請核對 main、tag 及未提交工作。

【必讀文件】
1. README
https://github.com/coollinyoung/mypad/blob/main/README.md

2. AI 工作交接手冊
https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md

3. AI 接手提示詞原文
https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md

4. 師生首頁與加入課程操作
https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-HOME.md

5. v0.2.76 驗證紀錄
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-validation.json

6. 學生首頁加入課程真人驗收
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-student-live.md

7. 文件修訂 1 公開下載與同步核對紀錄（歷史快照）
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

15. 標題透明背景規則
https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-HEADER-BACKGROUND.md

16. 最終交付清單
https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md

17. v0.2.76 初次發布核對紀錄
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-publication.json

18. 文件修訂 2 公開下載與逐檔核對紀錄
https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-docs-r2-publication.json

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

【學生首頁加入課程的真人實測結果】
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
715 項雲端自動測試為本版發布時結果，不能寫成文件修訂時重新執行。
37 項工具測試也是既有驗收結果，請依文件辨識版本與日期。

【文件修訂 1 與公開同步結果（歷史快照）】
安裝說明、雙配色 HTML 簡報、README、最終交付清單、真人驗收報告、AI 工作交接手冊與接手提示詞已同步。

雙配色簡報各 97 頁：
- 第 19–46 頁：手動安裝。
- 第 47–49 頁：師生首頁。
- 第 49 頁：學生從首頁加入課程與本次真人驗收。
- 第 83–85 頁：版本不一致、Index 大小寫及 Google 提示列排錯。
- 第 86–93 頁：Windows 雲端工具。
- 第 94 頁：貼文縮圖、版面縮放與班級 QR。
- 第 95 頁：透明標題背景。
- 第 96–97 頁：結語與資源。

文件修訂 1 的完整離線包共有 90 個檔案。
該版公開下載 ZIP 與 SHA-256 已核對，88 個來源檔案與當次 GitHub 提交內容一致。
公開研習首頁、兩份簡報、安裝指引及下載檔均已回讀核對。
逐檔校驗記錄在 ZIP 的 OFFLINE-MANIFEST.json。
發布後回讀紀錄另存於 v0.2.76-docs-r1-publication.json，未納入 r1 自身 ZIP，避免雜湊循環。

【文件修訂 2：補齊完整提示詞並同步離線交接】
本次發現：先前對話貼出的完整提示詞比 GitHub／r1 離線包內的版本更詳細。
已補齊完整必讀文件、12 項真人驗收結果、更新與資料保留規則、版權及工作範圍；同步工作交接手冊。
最新下載使用本提示詞上方的 docs-r2.zip；r1 附件與其公開驗證紀錄保留歷史原樣。
r2 離線包收錄完整提示詞、交接手冊、README、安裝說明、兩份 97 頁簡報與 r1 公開驗證紀錄，共 91 個檔案；89 個來源檔案須與同次 GitHub 提交逐檔一致。
逐檔 SHA-256 見 OFFLINE-MANIFEST.json；r2 發布後公開下載結果見必讀文件第 18 項，該回讀紀錄不納入自身 ZIP。
簡報第 49 頁的操作與真人驗收不變；本次只更新教材文件修訂標示，不宣稱重新進行真人測試。

文件修訂沒有修改雲端應用程式、重新部署 Google 看板或重發 Windows EXE。
新離線包使用修訂檔名；既有固定 Release 附件與簽章負載不覆蓋。
不要把初次發布或文件修訂 1 的舊離線包誤當成文件修訂 2。

【線上更新與資料保留】
Windows 雲端工具 0.1.3 已發布 EXE 內附雲端 0.2.74。
先「檢查新版」，再「下載並驗證」取得 0.2.76，由原擁有者選擇原專案與原部署更新。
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
