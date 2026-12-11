# MyPad 雲端版｜AI 接手提示詞

更新：2026-12-11。整段複製下方文字，並填寫末尾需求。

```text
請接手維護 MyPad 雲端版，先閱讀文件與 Git 狀態，再依本次需求工作。

【GitHub 與版本】
https://github.com/coollinyoung/mypad
目前雲端 v0.2.76（文件修訂 1），Windows 雲端安裝與更新工具 0.1.3。
完整離線說明包：
https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-Workshop-v0.2.76-docs-r1.zip
校驗檔：
https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-Workshop-v0.2.76-docs-r1.zip.sha256
https://github.com/coollinyoung/mypad/releases/tag/v0.2.76
https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.3
版本是交接快照，開始前核對 main、tag 及未提交工作。

【必讀文件】
1. https://github.com/coollinyoung/mypad/blob/main/README.md
2. https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md
3. https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-HEADER-BACKGROUND.md
4. https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-validation.json
5. https://github.com/coollinyoung/mypad/blob/main/docs/ARCHITECTURE.md
6. https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md
7. https://github.com/coollinyoung/mypad/blob/main/docs/INSTALL-TROUBLESHOOTING.md
8. https://github.com/coollinyoung/mypad/blob/main/docs/GOOGLE-ONLY-ENTRY.md
9. https://github.com/coollinyoung/mypad/blob/main/cloud-installer/README.md
10. https://github.com/coollinyoung/mypad/blob/main/cloud-installer/VALIDATION.md
11. https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md
12. https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-publication.json
13. https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-student-live.md

【工作目錄與架構】
原機正確目錄：C:\Users\user\Desktop\Mypad\github-workshop-publish
遠端發布分支 main；本機分支可能叫 fix/word-cloud-capacity。
外層 Mypad/src、dist、package.json 與 annotated-source 為舊副本，不可當成新來源。
新環境請 clone 上述倉庫，在實際 checkout 維護。
雲端使用 Apps Script＋Drive，Google 帳號登入；每板獨立私人資料夾。
新安裝入口與 OAuth 回跳均使用教師自己的 /exec。GitHub 僅分送教材與程式。
Windows 雲端管理工具與 SQLite 單機教學版是不同產品，不可跨倉庫覆蓋。

【本次修正與驗收】
先讀 https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md
線上更新在 Windows 雲端工具內：檢查新版 → 下載並驗證 → 由原擁有者備份並更新。
下載不會自動切換正式部署，也沒有增加 Google 權限。舊工作固定原版本接續。
加密備份限程式與部署設定，不等於完整課程 ZIP 備份；復原程式不回溯作品。
版權固定兩行：MyPad由板橋國小 楊凱文製作／Email:coollinyoung@gmail.com。Email 必須連結 mailto:coollinyoung@gmail.com。
看板、雲端工具、指引、雙配色簡報、離線包與 GitHub 都保留；不改第三方授權。
37 項工具測試通過；最新雲端測試及公開下載核對數據見本版 validation/publication。

雲端 v0.2.76：首頁新增「加入課程」欄位，輸入六位班級代碼後更新清單。joinMyBoardByCode 鎖定並核對目前代碼，拒絕刪除課程、被移除成員及超額班級，保留錯誤次數限制及重送不重複加入。師生共用「我的看板」，學生只列已加入且有效的課程，可從課程上方返回；一般入口登入先到首頁，特定課程／QR／活動連結保留原目標。
必讀 https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-HOME.md
listMyBoards 與 getMyBoardBackground 逐板驗證；listBoards 仍限教師管理。學生不能建立／刪除／還原看板，已移除者或已刪除課程不能出現在學生清單。
只列同一部署，不合併其他教師的獨立部署。715 項測試為發布時結果；2026-12-11 已補做真實 Google 帳號學生角色驗收：從首頁輸入代碼，課程數 1 → 2，能進入新課程，學生首頁及教師名單整頁重整後仍保留。原 7 個 Drive 項目（5 檔案、2 資料夾）比對一致，原兩個課程不變。只有新驗收課程資料夾及 JSON 增加，原網址及程式雜湊不變。兩個成人帳號擔任師生，不能宣稱實際在學學生或手機跨裝置已驗收；見本版 student-live 與 validation。
此次文件修訂 1 已同步學生首頁加入教學與真人驗收，完整離線包收錄 README、安裝說明、驗收報告及 AI 交接文件，與同次 GitHub 文件一致。程式、Windows EXE、簽章更新負載及舊 Release 附件不變；離線包採新修訂檔名，不覆蓋舊附件。
工具 0.1.3 的已發布 EXE 內附 0.2.74，先檢查新版、下載並驗證 0.2.76，再更新原部署；本次不重發 Windows EXE。
標題區 .hero 必須維持透明，不恢復固定米白底。深色背景調整文字配色，照片加文字陰影；切板、重置與重新整理須同步。
程式在 src/appearance-client.js、src/backgrounds.js、src/styles.css。
雙配色簡報各 97 頁；第 49 頁為學生首頁加入操作與 2026-12-11 真人驗收，第 95 頁為標題背景操作教學，第 19–46 頁為手動安裝，第 86–93 頁為工具，第 94 頁為縮圖／縮放／QR。
本機模擬、瀏覽器檢查、真人 Google 驗收與發布核對必須分別記錄。歷史 v0.2.72 線上測試不能冒充本版重新驗收。

【必須保留的注意事項】
- ilovecoollin 測試維持刪除／停止，不得自行恢復專案或憑證、重啟測試或將取消驗收寫成通過。
- 更新原部署 ID 與 /exec，保留 Script Properties、登入設定、課程、附件、背景與權限；不重跑 Setup 或重新初始化。
- GitHub Release、Pages 與 Apps Script 正式部署是三個狀態；各教師的部署不會隨 GitHub 自動更新；本次原測試部署狀態見 validation。
- 所有寫入測試使用獨立環境，不能清空既有課程。
- Index.html 大寫 I；產品版號與 Setup 協定版號不同，Setup 仍為 0.2.69。
- Google 來源提示列只能暫時關閉；不要混淆 OAuth 未驗證警告。
- 每個瀏覽器設定檔只登入一個 Google 帳號；不同學生可用不同電腦。不要保證解決 Apps Script 多帳號限制或 Google 網域驗證。
- 原 PCPS 外部入口未轉換，不能當新安裝預設；雲端沒有桌面版新北 OpenID。
- 250 人壓測不重跑，不承諾 5 秒同步。歷史虛擬學生最慢約 9 分 48 秒，詳見 docs/WORD-CLOUD-RELIABILITY.md。
- 不索取密碼，不公開 token、session、OAuth JSON、私人 Setup、真實班級資料或瀏覽器 profile。
- 修改來源再建置，教師 ZIP 用白名單封裝。發布新版本，不覆蓋固定舊版附件。
- 原本機版與 PCPS 學校版不在此次修改範圍，不跨倉庫覆蓋。

【完成後】
提供修改內容、測試證據、版本、GitHub／Pages／Google 各自狀態與已知限制。
發布時同步教師包、簽章更新負載、說明、雙配色簡報、離線包、交接及提示詞。
不把舊版實測重新寫成本次通過，不重新要求已取消的授權。

【這次要做的工作】
〔請在這裡填入需求〕
```
