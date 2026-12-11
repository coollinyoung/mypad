# MyPad 雲端版｜最終交付清單

整理日期：2026-12-11（Asia/Taipei），文件修訂 2。

目前雲端 **v0.2.76**，新增「我的看板」班級代碼加入課程欄位。Windows 雲端工具維持 **0.1.3**；已發布 EXE 內附 0.2.74，先「檢查新版／下載並驗證」取得 0.2.76，再更新原看板。學生清單只涵蓋同一部署的已加入課程。[操作說明](TEACHER-HOME.md) · [驗證紀錄](releases/v0.2.76-validation.json)。

ilovecoollin 測試維持刪除／停止，不恢復；原本機版與 PCPS 本機版不變動。

## 公開網址與下載

| 項目 | 公開網址 | 用途 |
| --- | --- | --- |
| GitHub 專案 | [coollinyoung/mypad](https://github.com/coollinyoung/mypad) | 原始碼、README、維護文件與歷史版本。 |
| 正式版 Release | [工具 0.1.3 正式版](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.3) | 發布說明、實測範圍、安裝檔與 SHA-256 校驗檔。 |
| Windows 雲端安裝工具 | [下載 MyPad-Cloud-Installer-0.1.3-x64.exe](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.3/MyPad-Cloud-Installer-0.1.3-x64.exe) | Windows 11 x64 安裝程式，免自行建置。 |
| 手動教師部署包 | [下載 MyPad-v0.2.76.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-v0.2.76.zip) | 解壓縮後開啟 START.html，供手動部署使用。 |
| 逐步安裝說明 | [開啟圖文安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/) | 首次 Google 設定、匯入 JSON、授權、新安裝與日後更新。 |
| 研習首頁 | [觀看簡報與下載教材](https://coollinyoung.github.io/mypad/) | 建議分享給參加研習老師的統一入口。 |
| 藍白配色研習簡報 | [開啟藍白版 HTML 簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) | 97 頁教材，適合部署與基本課堂操作研習。 |
| 墨綠配色研習簡報 | [開啟墨綠版 HTML 簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) | 與藍白版內容相同，提供另一種投影配色。 |
| 完整離線說明包（文件修訂 2） | [下載雙配色簡報、安裝與 AI 交接 ZIP](https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-Workshop-v0.2.76-docs-r2.zip) | 已包含學生首頁加入操作與真人驗收，解壓縮後開啟 START.html；Windows EXE 另行下載。 |
| 文件修訂 2 校驗 | [下載離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.76/MyPad-Workshop-v0.2.76-docs-r2.zip.sha256) | 核對新版離線說明包；下列原 SHA256SUMS 保留初次發行附件的校驗。 |
| 下載檔案校驗 | [下載 SHA256SUMS.txt](https://github.com/coollinyoung/mypad/releases/download/v0.2.76/SHA256SUMS.txt) | 比對本次雲端 Release 的教師包、簽章負載、驗證紀錄及離線包；EXE 校驗見工具 Release。 |

上述 EXE 固定指向工具 **0.1.3**，教師包指向雲端 **v0.2.76**，最新離線 ZIP 使用 **v0.2.76 文件修訂 2**，方便日後查找相同交付版本；研習網站及線上說明會隨後續維護更新。

## 製作與聯絡

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)

[線上更新操作與備份範圍](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md)：Windows 工具內檢查新版、下載並驗證，再由老師按更新。

## 老師開始使用

1. 下載 EXE 並完成安裝，開啟桌面「MyPad 雲端安裝與更新」。
2. 依工具的「首次 Google 設定」完成必要 API 設定、電腦版 OAuth JSON 匯入及本人授權。
3. 新老師選「建立新的 MyPad」，依指引完成看板 Web OAuth 與私人安裝頁授權；其餘建立、核對及部署由工具完成。
4. 已有看板的老師選「更新原有 MyPad」，核對原專案與正式部署；後續使用「一鍵更新原看板」。

這是管理 Google 雲端看板的 Windows 工具。看板與課程資料仍在教師自己的 Apps Script＋Drive；部署完成後，教師電腦可關閉。課程的學生入口由各位教師部署後取得，研習首頁用於教材分享。

公開教材與下載不需要登入 GitHub；實際部署仍需要網路、自己的 Google 帳號及必要授權。安裝程式目前未簽署 Windows 程式碼簽章，可使用上方校驗檔核對下載內容。

## 離線使用與研習分享

下載離線 ZIP → 完整解壓縮 → 用 Chrome 或 Edge 開啟 `MyPad-workshop-blue.html` 或 `MyPad-workshop-green.html`。兩版簡報各有 97 頁；第 86–93 頁為 Windows 雲端工具安裝與更新教學。Google 操作及外部連結仍需要網路。

研習首頁與簡報第一頁的 QR 碼可點擊放大，並提供下載 QR 圖片及複製研習網址，方便教室投影與轉分享。

以下文字可直接複製給其他老師：

```text
MyPad 雲端共學牆：教師可使用自己的 Google 帳號建立課程看板。

研習首頁（簡報、教學與下載，免登入 GitHub）：
https://coollinyoung.github.io/mypad/

最終交付清單（安裝工具、雙配色簡報與離線包）：
https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md

Windows 雲端安裝與更新工具 0.1.3 正式版：
https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.3

逐步安裝說明：
https://coollinyoung.github.io/mypad/cloud-installer/

先閱讀教學，再下載 Windows 安裝工具；首次 Google 設定與本人授權仍需完成。
```

## 本次 v0.2.76 驗證

2026-12-11，以兩個真實成人 Google 帳號分任教師與學生角色：學生從首頁輸入六位班級代碼，課程數由 1 增為 2，能進入新課程；課程與首頁重新整理後保留。教師重新整理後仍看到 1 名學生。原兩個課程與附件的 7 個 Drive 項目（5 檔案、2 資料夾）比對一致，原網址與程式內容不變。此結果不代表實際在學學生、手機跨裝置或 250 人負載已驗收。 詳見[真人驗收報告](releases/v0.2.76-student-live.md)及[本版驗證](releases/v0.2.76-validation.json)。

文件修訂 2（2026-12-11）：補齊對話中完整 AI 接手提示詞，核對工作交接手冊，並同步最新離線包與下載連結。文件修訂 1 的學生首頁加入教學與真人驗收完整保留；程式仍為 v0.2.76，Windows 工具仍為 0.1.3。 第 49 頁包含操作與結果。原發行附件不覆蓋，請以上方文件修訂 2 ZIP 為最新離線版本。

## 歷史 v0.2.72 與工具 0.1.0／0.1.1 驗證紀錄

2026-12-09 已在獨立 Google 看板實際更新 0.2.71 → 0.2.72（Google 版本 7 → 8），沿用原部署網址與存取設定。有效師生登入在重新整理後保留，原 3 篇貼文與文字附件仍可查看；另新增一篇公開連結與兩頁 PDF 測試貼文。Padlet 網站封面／標題／說明、另開分頁、PDF 第一頁縮圖、第二頁與 200% 放大、Esc 返回、60% 看板縮放及重新整理保留、主功能表第一項 QR 均已實測。沒有重跑 Setup 或變更 OAuth 設定。

本次沿用有效師生登入，未重新登出授權；沒有重跑 250 人負載測試，不承諾 5 秒同步。網站若無公開預覽圖片、要求登入或拒絕讀取，仍使用名稱／類型卡；不保證所有網址、Office 格式或外部網站皆有縮圖。

獨立專案已完成學生角色加入／投稿、0.2.70 → 0.2.71 更新、復原至 0.2.70，最後再回到 0.2.71（歷史驗收）。原網址、有效登入、課程與文字附件保留，升級後新增的貼文未因復原消失；工具 29 項自動測試通過。

上述歷史驗收以兩個成人 Google 帳號分任師生角色，附件驗證為一個文字檔；其他版本遷移、所有附件類型與 250 人負載不在本次驗收範圍。詳細證據請參閱：

- [工具驗證紀錄](https://github.com/coollinyoung/mypad/blob/main/cloud-installer/VALIDATION.md)
- [本版本機驗證與發布檔案雜湊](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-validation.json)
- [公開下載與研習網站核對紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.76-publication.json)
- [v0.2.72 最終驗收範圍](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.72-validation.json)
- [AI 工作交接手冊](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md) · [可直接複製的 AI 接手提示詞](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md)

文件修訂 2 的公開下載、逐檔與網站同步核對見 [發布回讀紀錄](releases/v0.2.76-docs-r2-publication.json)。r1 與原版附件保留歷史內容，請分享上方 r2 網址。
