# MyPad 雲端版｜AI 接手提示詞

更新日期：2026-12-08。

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
4. docs/DEPLOYMENT.md：安裝、升級與部署。
5. docs/FUNCTIONAL-REVIEW-2026-12-07.md：功能查核與尚待驗收項目。
6. docs/releases/ 中最新版本的發布驗證紀錄。

【專案定位】
這是 Google Apps Script 雲端版，使用 Google 帳號登入，資料保存在部署教師的 Google Drive，每個看板有獨立資料夾。

既有 PCPS 看板入口：
https://coollinyoung.github.io/Google-padlet/mypad-pcps/app.html

研習網站：
https://coollinyoung.github.io/mypad/

交接基準為 v0.2.68；開始前請核對 GitHub 最新版本，不要假設版本一直不變。

【工作目錄】
若在原維護電腦，正確目錄是：
C:\Users\user\Desktop\Mypad\github-workshop-publish

外層 Mypad 的 src、dist、package.json，以及 annotated-source 是舊工作資料，不可當成最新來源。
原機工作分支可能仍叫 fix/word-cloud-capacity；遠端發布分支是 main，請先核對。
若在新環境，請 clone 上述倉庫，以實際 checkout 目錄為準。

【注意事項】
- 先查看 Git 狀態，保留未提交工作；不要覆蓋另一個桌面版專案。
- 維持既有課程、附件、背景、角色與權限。寫入測試使用獨立測試看板。
- 修改 src 後再建置，不要只修改 dist 或公開簡報的產物。
- GitHub、Apps Script 部署、登入外殼與研習網站是不同發布項目，請分別確認。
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
