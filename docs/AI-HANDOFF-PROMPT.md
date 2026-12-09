# MyPad 雲端版｜AI 接手提示詞

更新日期：2026-12-09。

開啟新的 AI 對話，複製下方整段文字，再將最後的「這次要做的工作」換成您的需求。GitHub 程式碼區塊右上角有複製按鈕。

完整背景請見 [雲端版 AI 工作交接手冊](AI-HANDOFF.md)；另一版本請使用 [Windows 桌面版提示詞](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/AI-HANDOFF-PROMPT.md)。版本與實測數據是交接快照，接手時仍須核對最新文件。

```text
請接手維護 MyPad 雲端版。先閱讀交接文件及目前程式，再依本次需求繼續工作。

【GitHub】
https://github.com/coollinyoung/mypad

【必讀文件】
1. README.md
   https://github.com/coollinyoung/mypad/blob/main/README.md
2. docs/AI-HANDOFF.md
   https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md
3. docs/ARCHITECTURE.md：程式架構。
4. docs/DEPLOYMENT.md、docs/INSTALL-TROUBLESHOOTING.md 與 docs/GOOGLE-ONLY-ENTRY.md：新安裝、三項排錯、原部署轉換與復原。
5. docs/FUNCTIONAL-REVIEW-2026-12-07.md：功能查核與尚待驗收項目。
6. docs/releases/ 中最新版本的發布驗證紀錄。
7. cloud-installer/README.md、VALIDATION.md：Windows 雲端管理工具（非 SQLite 單機版）；安裝、更新、安全模型與真人驗收界線。

【專案定位】
這是 Google Apps Script 雲端版，使用 Google 帳號登入，資料保存在部署教師的 Google Drive，每個看板有獨立資料夾。v0.2.69 起，新安裝只用老師自己的 Apps Script /exec 作入口及 OAuth 回跳；不需 GitHub Pages、Cloudflare 或學校伺服器。GitHub 僅分送程式與教材。

既有 PCPS 舊入口（本次未轉換，不能作為新安裝預設）：
https://coollinyoung.github.io/Google-padlet/mypad-pcps/app.html

研習網站：
https://coollinyoung.github.io/mypad/

交接基準為雲端 v0.2.72、Windows 雲端工具 0.1.1；開始前請核對 GitHub 最新版本，不要假設版本一直不變。

工具 Release：
https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.1
工具 0.1.1 內附 0.2.72，工具 29 項、雲端 698 項測試通過。最新縮圖、縮放、QR 與 Google 同網址更新結果見 docs/releases/v0.2.72-validation.json。以下為 0.1.0 歷史驗收：獨立專案已完成學生角色加入／投稿、0.2.70→0.2.71→0.2.70 並回到 0.2.71；原網址、有效師生登入、課程、貼文、文字附件保留，升級後新貼文不因復原消失。學生角色使用成人帳號；其他版本遷移、所有附件類型與250人負載不在本次範圍。教材96頁，86–93頁為工具路線，第94頁為本次三項功能。

【工作目錄】
若在原維護電腦，正確目錄是：
C:\Users\user\Desktop\Mypad\github-workshop-publish

外層 Mypad 的 src、dist、package.json，以及 annotated-source 是舊工作資料，不可當成最新來源。
原機工作分支可能仍叫 fix/word-cloud-capacity；遠端發布分支是 main，請先核對。
若在新環境，請 clone 上述倉庫，以實際 checkout 目錄為準。

【注意事項】
- 2026-12-09 使用者已取消 ilovecoollin 原正式部署的後續測試。本次程式已更新至 0.2.72／Google 第 5 版，但 OAuth deleted_client、登入及課程附件查核沒有通過紀錄。不要自行還原憑證、重啟測試或繼續要求使用者完成先前授權；只有新指示才續做。發布與交付已按此範圍結案。
- 先查看 Git 狀態，保留未提交工作；不要覆蓋另一個桌面版專案。
- 維持既有課程、附件、背景、角色與權限。寫入測試使用獨立測試看板。
- 修改 src 後再建置，不要只修改 dist 或公開簡報的產物。
- 歷史 v0.2.70 的程式、Release、教師包、兩版 87 頁簡報與離線包已公開，678 項本機測試通過。尚未切換 PCPS 正式部署或完成本版真實 Google 登入驗收。
- v0.2.70新增安裝排錯；產品版號與Setup設定格式不同，後者仍為0.2.69。Index大小寫與更新原部署步驟見排錯文件；Google來源列只能暫時關閉。使用者教師登入截圖不能當成完整師生驗收。
- GitHub 發布、Apps Script 部署與研習網站是不同項目，請分別確認；不再把外部入口當作新安裝必要條件。
- 每個瀏覽器設定檔只登入一個 Google 帳號；不同學生可在不同電腦登入。同一瀏覽器多 Google 帳號仍受 Apps Script 限制。
- 既有入口用受保護的 configureGoogleOnlyEntry_ 轉換，只設 MYPAD_ENTRY_MODE=google。先在原 OAuth 加入 /exec，保留原資料與密鑰；新安裝精靈不可覆寫既有設定。
- Google OAuth、學校政策與發布／驗證要求仍須遵守；不要保證免網域驗證。
- 更新既有看板時保留原部署 ID、Script Properties 與 Drive 資料。
- 雲端版目前沒有桌面版的新北 OpenID 登入，不可混淆。
- 文字雲採 Apps Script／Drive；使用者暫不要求五秒達標，也未同意改用 Firestore。涉及文字雲時先讀 docs/WORD-CLOUD-RELIABILITY.md。
- 250 個虛擬學生曾完整保存，但等待時間最長約 9 分 48 秒，不能宣稱五秒同步或真人 250 人驗收通過。
- 本機模擬、真人測試、使用者回報及尚未驗收，必須分開記錄。
- 不索取密碼或驗證碼，不公開 OAuth 密鑰、token、session 或真實班級資料。必要官方授權由本人完成。
- 已授權且必要的工作直接完成，不必逐項重新詢問；需要本人操作時清楚說明原因。

【完成後】
說明修改內容、測試結果、限制、版本及部署狀態。
若本次包含發布，同步相關文件、部署包及教材，並核對公開下載。
更新交接手冊中的新增資訊，不把歷史驗收寫成本次重新測試。

【這次要做的工作】
〔請在這裡填入需求〕
```
