# Windows 雲端工具 驗收紀錄 · MyPad 雲端版 v0.2.99 · Windows 雲端工具 0.1.31 · 文件修訂 4

## 雲端教師研習 · 文件修訂 4

[研習首頁](https://coollinyoung.github.io/mypad/) · [藍白版](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠版](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) · [安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-Cloud-Installer-0.1.31-x64.exe) · [下載藍白 HTML](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-workshop-blue.html) · [下載墨綠 HTML](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-workshop-green.html) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r4.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r4.zip.sha256)

兩種配色各 109 頁，教學內容相同。從封面下載 Windows 11 x64 安裝程式，或在[第 6 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-6)選擇手動部署。跟著[第 86–93 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-86)完成首次設定與更新練習。已安裝的老師可以直接開啟教材。

點選封面的 QR 碼可放大投影、複製網址或另存 PNG。封面碼開啟研習首頁，安裝教學中的下載碼開啟[程式下載區](https://coollinyoung.github.io/mypad/#cloud-tool)。手機和平板可查看教學，請在 Windows 電腦安裝。

離線上課請先下載 ZIP 與同名校驗檔，核對 SHA-256 後完整解壓，開啟 START.html。簡報可離線播放，Windows 安裝程式與[教師手動部署 ZIP](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-v0.2.99.zip)另行下載。登入、Google 設定及雲端部署需要連線。

本次僅更新雲端研習教材及說明。看板 v0.2.99、Windows 工具 0.1.31、原網址、授權、課程和附件均沿用。工具 Release 中原先隨程式發行的同名 HTML 與校驗表保留。請由上方連結下載這次的教材。

[公開下載與 QR 碼驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r4-publication.json)　　

## 研習教材維護與驗收

僅在 coollinyoung/mypad 維護雲端教材。從 workshop/documentation-release.json 讀取文件修訂，以 docs/updates/tool-stable.json 的正式下載位置為準。執行 npm run workshop 後檢查兩色 HTML、安裝教學首頁、離線包 START.html 與逐檔校驗清單。保留原下載路徑和歷次附件。

公開回讀時，比對兩色 HTML、各下載入口、ZIP、獨立 SHA-256、操作說明與交接文件。解碼首頁和簡報內的 QR 碼，核對投影及下載的 PNG，並開啟目標頁確認能找到安裝檔。檢查桌面與窄螢幕的按鈕間距。整包校驗與發布後驗收另存包外，不為回填結果反覆封裝。歷次四版驗收數字沿用當時的版本與測試範圍。

---

## 歷次驗收與維護紀錄

## 測試學生獨立分組與移除、還原學生

按「測試學生」再選「測試學生分組」，或從「功能表」的「班級與資料」開啟「學生分組與欄位投稿權限」。選擇正式或測試名單。12 位測試學生可依序、亂數或手動分組，按「選擇測試學生」即可依組別試用，按「返回授課教師」結束。

在學生總表按姓名旁的「移除」，核對後再確認。移除正式學生會取消此看板資格及組別，保留帳號、作品與其他看板。在「已移除的學生」按「還原」後，請重新指定組別。測試名單的分組、欄位及移除只影響目前分頁。重新整理、清除練習或正式看板更新後再次進入即重設。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip.sha256) · [四版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [雙配色簡報](https://coollinyoung.github.io/mypad/cloud-installer/)

## 驗收

已通過看板自動測試 813 項。另通過雲端工具 106 項測試。Google 正式看板從第 37 版接續更新至第 38 版，原網址、存取、授權範圍及 9 筆課程項目皆一致。 本次未執行學生真人跨裝置測試，ilovecoollin 測試維持停止，海山版等待校方補齊權限。Windows 安裝檔未作 Authenticode 簽章，請核對下載來源與 SHA-256。

Windows 安裝檔 SHA-256

ef2e71150e929206fc414f25ead0dcc44afbd58ec4246d42e5d34c67f7628962

[發布後公開下載與更新核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r1-publication.json)

## MyPad 雲端版 v0.2.99 · Windows 雲端工具 0.1.31

一般教師用 Windows 工具安裝及更新。手動部署包供熟悉 Google Apps Script 的教師使用。 解壓縮後開啟 START.html。雙配色簡報各 109 頁。

- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-Cloud-Installer-0.1.31-x64.exe)
- [部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-v0.2.99.zip)
- [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip)
- [獨立 SHA-256 校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip.sha256)
- [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [藍色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-workshop-blue.html)
- [綠色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-workshop-green.html)
- [分組及移除學生教學](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md)
- [AI 助教](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md)
- [API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md#%E6%88%91%E8%A6%81%E8%AE%93%E5%A4%96%E9%83%A8%E5%B7%A5%E5%85%B7%E7%9B%B4%E6%8E%A5%E9%80%81%E7%A8%BF)
- [教師刪除操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md)
- [Safari](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md)


- [GitHub](https://github.com/coollinyoung/mypad)
- [發布後公開下載核對紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r1-publication.json)

保留原網址、帳號、課程、授權、看板、附件、分組及教學資料。禁止清空或重建正式環境，不在版本庫、部署包或輸出中包含金鑰及真實名冊。只修改本專案。海山版等待校方補齊權限，真人學生跨裝置測試略過，ilovecoollin 測試維持停止。

## 先前版本紀錄（沿用當時版本與驗收數據）

## 12 位測試學生與一鍵返回授課教師

開啟看板後按頁首「測試學生」，或從「功能表 → 班級與資料 → 測試學生名單」進入。點選任一位已登入的測試學生，即可體驗學生畫面。

試著發文、留言或投票，再按同一顆「返回授課教師」按鈕。若有分組專屬欄位，可模擬指定組別或未分組，檢查「＋」的顯示位置。12 人在同一分頁共用練習副本，不會混入正式名冊或寫入正式看板。重新整理或按「清除練習內容」可重設，練習附件每個上限 5 MB。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip.sha256) · [三版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [雙配色簡報](https://coollinyoung.github.io/mypad/cloud-installer/)

## 驗收

已通過看板自動測試 809 項。另通過雲端工具 106 項測試。Google 正式看板從第 36 版接續更新至第 37 版，原網址、存取、授權範圍及 9 筆課程項目皆一致。 本次未執行學生真人跨裝置測試，ilovecoollin 測試維持停止，海山版等待校方補齊權限。Windows 安裝檔未作 Authenticode 簽章，請核對下載來源與 SHA-256。

Windows 安裝檔 SHA-256

8958731289259c055707e453d7f3863dec464dc54e140f455b40b6fe6caaf6ad

[發布後公開下載與更新核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.98-docs-r1-publication.json)

## MyPad 雲端版 v0.2.98 · Windows 雲端工具 0.1.30

一般教師用 Windows 工具安裝及更新。手動部署包供熟悉 Google Apps Script 的教師使用。 解壓縮後開啟 START.html。雙配色簡報各 107 頁。

- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.30/MyPad-Cloud-Installer-0.1.30-x64.exe)
- [部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-v0.2.98.zip)
- [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip)
- [獨立 SHA-256 校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip.sha256)
- [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [藍色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.30/MyPad-workshop-blue.html)
- [綠色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.30/MyPad-workshop-green.html)
- [測試學生教學](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md)
- [AI 助教](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md)
- [API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md#%E6%88%91%E8%A6%81%E8%AE%93%E5%A4%96%E9%83%A8%E5%B7%A5%E5%85%B7%E7%9B%B4%E6%8E%A5%E9%80%81%E7%A8%BF)
- [教師刪除操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md)
- [Safari](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md)


- [GitHub](https://github.com/coollinyoung/mypad)
- [發布後公開下載核對紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.98-docs-r1-publication.json)

保留原網址、帳號、課程、授權、看板、附件、分組及教學資料。禁止清空或重建正式環境，不在版本庫、部署包或輸出中包含金鑰及真實名冊。只修改本專案。海山版等待校方補齊權限，真人學生跨裝置測試略過，ilovecoollin 測試維持停止。

## 先前版本紀錄（沿用當時版本與驗收數據）

Windows 雲端工具 0.1.29（文件修訂 3）修正安裝目錄內的「使用說明.md」版號，同步更新「使用說明.html」、離線包與下載連結。看板已是 v0.2.97 時只須更新工具，無須重新部署。原網址、授權、課程與附件保留。

本次雲端看板 801 項、Windows 工具 106 項測試通過。解開 x64 安裝檔後，resources 內的「使用說明.md」與「使用說明.html」分別與 cloud-installer/README.md 及 GUIDE.html 逐位元組相符。內附看板與原 v0.2.97 簽章清單的 SHA-256 相同。

本次公開下載與更新驗收請見 https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json 。

分組操作見兩款雲端簡報第 104 頁，各 106 頁。前次分組版的文件驗收見 https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r2-publication.json 。

前次三版驗收摘要　雲端版、本機版與板橋國小版的分組功能共通過 1,434 項自動測試（801、103、263、267 項，含雲端工具）。正式發布後核對 129 項公開網頁與檔案，下載 33 個 Release 附件，大小和 SHA-256 全數相符。舊版可下載新版並核對快取，新版可正確辨識版本。更新測試使用隔離環境，未在授課主機執行覆蓋安裝。保留原網址與資料。海山國小版等待校方補齊權限，學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

## MyPad 雲端版 v0.2.97 · Windows 雲端工具 0.1.29 · 文件修訂 3｜2026-12-16

在「功能表」的「班級與資料」中開啟「學生分組與欄位投稿權限」。等學生登入並加入看板，輸入組數，選「順序分組」或「亂數分組」，按「自動分組」。

36 人分 6 組時，每組 6 人。順序分組依首次加入看板的先後排列。學生總表在姓名旁顯示組別，可手動調整。預設補齊各組專屬欄位。學生只能在自己組和全班共用欄位新增貼文，其他組看不到「＋」。教師仍可在各組投稿。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Cloud-Installer-0.1.29-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json)

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [四種格式交付清單](https://coollinyoung.github.io/mypad/delivery/)

每次修改介面與發布前執行 node --test test/account-layout-ui.test.mjs，並執行完整 npm test。使用 Chrome 實測首頁帳號區、目前帳號、更名視窗與看板工具在 320、375、680、681、820、1440 像素的排版，含長姓名、長信箱及放大字級。可見按鈕間距不足 8 像素、互相重疊或超出邊界時須先修正。新增按鈕時一併擴充檢查。

看板自動測試 801 項通過，工具另有 106 項通過。前次看板發布時，教師部署 ZIP 已核對 35 個檔案。分組測試涵蓋首次加入順序、亂數分配、總表標記及跨組投稿限制。

上次看板發布紀錄　原 Google 看板從 v0.2.96 第 35 版更新至 v0.2.97 第 36 版。上傳回應中斷後比對已上傳內容並接續原工作。原網址、存取設定、授權範圍與 9 筆課程檔案及資料夾紀錄均一致。原網址回應 HTTP 200，腳本與樣式符合建置檔。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

60f78f00168aef290945d1ccac664ea4248e6a28539c897b3a08aef40067fa72

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。

## 歷史紀錄

## MyPad 雲端版 v0.2.96 · Windows 雲端工具 0.1.27 · 文件修訂 1｜2026-12-15

在「我的看板」或「功能表」→「我的帳號」按「更改顯示名稱」，輸入 1 至 20 個字後儲存，也可恢復原名。

帳號資料與操作按鈕分行排列，按鈕之間保留 14 像素。長姓名及信箱可換行，登入資料、名冊與原有權限不變。雲端首頁的更名與登出按鈕也已分開。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.27/MyPad-Cloud-Installer-0.1.27-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.96/MyPad-Workshop-v0.2.96-docs-r1.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.96/MyPad-Workshop-v0.2.96-docs-r1.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.96-docs-r1-publication.json)

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [四種格式交付清單](https://coollinyoung.github.io/mypad/delivery/)

每次修改介面與發布前執行 node --test test/account-layout-ui.test.mjs，並執行完整 npm test。使用 Chrome 實測首頁帳號區、目前帳號、更名視窗與看板工具在 320、375、680、681、820、1440 像素的排版，含長姓名、長信箱及放大字級。可見按鈕間距不足 8 像素、互相重疊或超出邊界時須先修正。新增按鈕時一併擴充檢查。

看板自動測試 796 項通過。雲端工具另有 103 項通過。教師部署 ZIP 已核對 35 個檔案。使用隔離帳號在 Chrome 與 WebKit 各驗證 6 種寬度，確認按鈕沒有相碰或溢出，涵蓋更名、取消、儲存、重新整理、恢復原名。

原 Google 看板從 v0.2.95 第 34 版更新至 v0.2.96 第 35 版。上傳回應中斷後比對已上傳內容並接續原工作。原網址、存取設定、授權範圍與 9 筆課程檔案及資料夾紀錄均一致。原網址回應 HTTP 200，腳本與樣式符合建置檔。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

3819e8c074c0eb7cbce52ea03a43d5494303a3adf9edbae0e54a525749ec40df

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。

## 歷史紀錄

## MyPad 雲端版 v0.2.95 · Windows 雲端工具 0.1.26 · 文件修訂 5｜2026-12-14



### 自訂帳號顯示名稱

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.26/MyPad-Cloud-Installer-0.1.26-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json)

在「我的看板」或「功能表」→「我的帳號」選「更改顯示名稱」，輸入 1 至 20 個字後按「儲存」。選「恢復原名」可改回登入姓名。

名稱跟著登入帳號保存在這個 MyPad 站台。所有看板的新舊貼文、留言和回覆會使用新名稱。登入姓名、教師名冊、作品歸屬與權限維持原樣。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

文件修訂 5 收錄文件修訂 4 正式發布後的 221 項公開回讀及 8 個 Release 附件下載驗收結果。原網址、資料、安裝程式、部署包與更新通道均保留，教師無須重新安裝。

[完整離線包（文件修訂 5）](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip.sha256) · [正式程式發布後驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r5-publication.json)

### 三版本最終交付清單與離線包

[雲端版清單首頁](https://coollinyoung.github.io/mypad/delivery/) · [PDF 列印版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.pdf) · [HTML 互動版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.html) · [TXT 純文字版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.zip)

[雲端版 v0.2.95（Windows 工具 0.1.26） 完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip.sha256) · [程式驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r5-publication.json)

[本機版清單首頁](https://coollinyoung.github.io/mypad-standalone/delivery/) · [PDF 列印版](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.pdf) · [HTML 互動版](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.html) · [TXT 純文字版](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.zip)

[本機版 v1.0.43 完整離線包](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.5.zip) · [SHA-256](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.5.sha256.txt) · [程式驗收](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-5-publication.json)

[板橋國小版清單首頁](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/) · [PDF 列印版](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.pdf) · [HTML 互動版](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.html) · [TXT 純文字版](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.zip)

[板橋國小版 v1.0.25 完整離線包](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.5.zip) · [SHA-256](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.5.sha256.txt) · [程式驗收](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-5-publication.json)

清單 ZIP 只含 PDF、HTML、TXT 三檔。完整離線包請選擇對應版本，解壓縮後開啟 START.html。

### 文件修訂 4 正式發布後驗收

文件修訂 4 在 2026-12-14 共通過 221 項公開回讀，包含 181 項 GitHub 檔案和 40 項 GitHub Pages 網址。三站合計 12 個清單下載已計入 221 項。另有 8 個 Release 附件下載通過大小與 SHA-256 核對。雲端看板及 Windows 工具兩個 Release 各提供同一組 ZIP 和校驗檔，兩個單機版各提供一組。

**雲端版 v0.2.95（工具 0.1.26）**

公開回讀 83 項（GitHub 檔案 63 項、GitHub Pages 20 項），另驗證 4 個 Release 附件。修訂 4 完整離線包共 221 個項目，ZIP 大小 14,226,271 位元組。

[修訂 4 驗收 JSON](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r4-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r4.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r4.zip.sha256) · [Windows 工具 Release 同版離線包](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.26/MyPad-Workshop-v0.2.95-docs-r4.zip) · [工具端校驗檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.26/MyPad-Workshop-v0.2.95-docs-r4.zip.sha256)

文件提交 `b5e53f1e56c413aa783b99eee02143751f15fdf7`

發布後驗收紀錄提交 `ddad71a8d8ec973919c3ad47082673d399728f98`

修訂 4 完整離線包 SHA-256 `439ef68e30342cea445398fe28d25f2235a4d169da09ea6659825028f3913c80`

**本機版 v1.0.43**

公開回讀 69 項（GitHub 檔案 59 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 4 完整離線包共 245 個項目，ZIP 大小 7,252,865 位元組。

[修訂 4 驗收 JSON](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-4-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.4.zip) · [校驗檔](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.4.sha256.txt)

文件提交 `eaac9b40fa126a28f91fa09e4c1d937906114cb8`

發布後驗收紀錄提交 `92469299a5fc3f2e1d565392997d0319490d92ce`

修訂 4 完整離線包 SHA-256 `33dfa0ad9817e993908ea61ad026598abd8b52621aa8b2f4fc43cbcdf26d2ad2`

**板橋國小版 v1.0.25**

公開回讀 69 項（GitHub 檔案 59 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 4 完整離線包共 202 個項目，ZIP 大小 7,129,610 位元組。

[修訂 4 驗收 JSON](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-4-publication.json) · [完整離線包](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.4.zip) · [校驗檔](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.4.sha256.txt)

文件提交 `4a00116c3ddc91e487f745d978cdbfab83c33b57`

發布後驗收紀錄提交 `221e77b4699097f6f5d636fbec53c6cbdfee9add`

修訂 4 完整離線包 SHA-256 `6943eae3cb29a9e7735a9c1709eef553aeccfe68ecc6708bdaeddc48707de7a5`

三份修訂 4 離線包內的驗收紀錄及最終交付清單與各自發布時的 GitHub 檔案相符。三站的 README 與安裝教學首頁均有交付清單連結。同格式檔案的 SHA-256 一致，清單 ZIP 內的 PDF、HTML、TXT 與分開下載的檔案相符。網站在 Chromium 和 WebKit 的 360、414、820、1280 像素寬度下通過顯示、複製及剪貼簿不可用時的替代操作檢查。

修訂 4 比修訂 3 的 216 項多了三份修訂 3 驗收 JSON，以及雲端修訂 4 離線包和校驗檔的兩個網站網址。三包共 668 個項目。雲端 ZIP 的 221 個項目與三站的 221 項公開回讀各自計算。以上僅為文件驗收，原程式測試另列。未在教師電腦重裝，未進行學生真人跨裝置測試。

本次同步前已逐一重新核對修訂 4 的 221 項公開內容與 8 個附件。修訂 5 收錄以上結果及本版修訂 4 驗收 JSON，供離線查閱。修訂 4 的網址和校驗檔繼續保留。比對歷史檔案時，請從該次 documentationCommit 讀取，避免把後續 main 的變動當作舊包錯誤。

每次封裝後才會產生該包的最終 SHA-256 與公開驗收紀錄。請由下列修訂 5 驗收 JSON 讀取 publicReadbackCount、publicAssetDownloads、publicDownloadSha256AndSizeMatch 與 sha256。delivery.threeSitePublicReadbacks 和 delivery.threeSiteReleaseDownloads 為三站合計，只讀一次。請將封裝內容與包外回執一併交接，不需要為了把同一包的最終結果寫回 ZIP 而重複升版。

[雲端版修訂 5 驗收 JSON](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r5-publication.json) · [本機版修訂 5 驗收 JSON](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-5-publication.json) · [板橋國小版修訂 5 驗收 JSON](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-5-publication.json)

[本版修訂 4 驗收紀錄（隨包收錄）](../docs/releases/v0.2.95-docs-r4-publication.json)

### 文件修訂 3 正式發布後驗收

依三份 GitHub 公開驗收紀錄，三版合計通過 216 項公開回讀，包含 178 項 GitHub 檔案及 38 項 GitHub Pages 網址。三站合計 12 個清單下載已包含在 216 項內。另核對 8 個 Release 附件下載，大小與 SHA-256 全部相符。雲端看板與 Windows 工具的兩個 Release 各提供同一組 ZIP 及校驗檔。

**雲端版 v0.2.95（工具 0.1.26）**

公開回讀 80 項（GitHub 檔案 62 項、GitHub Pages 18 項），另驗證 4 個 Release 附件。修訂 3 完整離線包共 220 個項目。

[修訂 3 驗收 JSON](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r3-publication.json) · [原離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r3.zip) · [原校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r3.zip.sha256)

文件提交 `0f235b622fd0160092823fea7f26a2e74ac4b3cc`

發布後驗收紀錄提交 `23bc315a9a0e2720f941896568e86f2915d085b8`

修訂 3 完整離線包 SHA-256 `c6b406b0eeb58b9c3a68378a3a85ad3bbc57347b9b70e9555364efc371d8501c`

**本機版 v1.0.43**

公開回讀 68 項（GitHub 檔案 58 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 3 完整離線包共 244 個項目。

[修訂 3 驗收 JSON](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-3-publication.json) · [原離線包](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.3.zip) · [原校驗檔](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.3.sha256.txt)

文件提交 `ac9c984bbf81cf9a9f5ca60cb0109d9a6ba378a2`

發布後驗收紀錄提交 `20955514fb3e1b0014248fa20a19eeb3468d9ebc`

修訂 3 完整離線包 SHA-256 `e7ba67a9ca2e2995e2ccd339cfc58b0b778fb0e74c5d6a8f490f6cbc191b9b1e`

**板橋國小版 v1.0.25**

公開回讀 68 項（GitHub 檔案 58 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 3 完整離線包共 201 個項目。

[修訂 3 驗收 JSON](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-3-publication.json) · [原離線包](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.3.zip) · [原校驗檔](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.3.sha256.txt)

文件提交 `4f57bdedb25e490cc355b141d3db1a4241992004`

發布後驗收紀錄提交 `907df2058f13e3bccc5d466cac220746179a3483`

修訂 3 完整離線包 SHA-256 `7961b8960f813393352b2c126e4d1316620ad04c945463ed9b99fa3ccbc6e55b`

三份離線包的驗收紀錄和交付清單均與修訂 3 發布時的 GitHub 檔案相符。三站同格式清單的 SHA-256 相同，ZIP 內 PDF、HTML 和 TXT 也與單獨下載的檔案一致。網站已用 Chromium、WebKit 在 360、414、820、1280 像素寬度檢查，包含複製及無法使用剪貼簿時的替代操作。

這些數字屬於文件修訂 3 的公開下載與檔案核對。原程式功能測試另列，未在教師電腦重裝，也未執行學生真人跨裝置測試。

文件修訂 4 已把上述結果與各版自己的修訂 3 驗收 JSON 收進離線包。修訂 3 的 ZIP 和校驗碼繼續有效，只能互相比對。核對修訂 4 時請使用各版修訂 4 的校驗檔與發布後驗收 JSON。

交接時，先讀對應版本的發布後驗收 JSON。引用 publicReadbackCount 及 publicAssetDownloads 時要註明版本與文件修訂，同一批清單下載不要重複加總。每份離線包的最終 SHA-256 與發布後結果在封裝完成後才產生，保存在包外。

[本版修訂 3 驗收紀錄（隨包收錄）](../docs/releases/v0.2.95-docs-r3-publication.json)

### 原始程式與文件修訂 2 驗收

原始程式發布時，雲端版下載 19 個附件並核對 43 項公開內容，本機版與板橋國小版各下載 7 個附件並核對 37 項公開內容。共 33 個附件及 117 項公開網頁、文件與原始碼。附件大小與 SHA-256 均相符。

雲端版文件修訂 2 通過 73 項公開回讀，另核對 4 個 ZIP 或校驗檔下載項目。原離線包有 218 個項目。雲端看板與工具兩個 Release 各提供一組相同的 ZIP 和校驗檔。 [文件修訂 2 回執](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r2-publication.json)

本版當時的離線包 SHA-256 為 `afe9264e46e1ea4123bce6cc4759cdf0cfd2cbfc4aec6562a39a79803aeff020`。

本版後續補登交付清單的提交為 `ba6b42c46b60fe5b1cee7f3e9bed373e2636fd53`，核對 13 個 GitHub 檔案和 7 個網站網址，含 4 個下載。

三版文件修訂 2 共通過 199 項公開回讀，另有 8 個離線包及校驗檔下載項目。之後補登四種格式的清單時，核對了 35 個 GitHub 檔案及 21 個 GitHub Pages 網址，其中包含 12 個清單下載。三站同格式檔案的 SHA-256 一致，合集內三個檔案與單獨下載的檔案相符。

這次同步只更新文件，程式發布驗收採用下方紀錄。依使用者指定範圍處理，未指定時預設只改本版。

### 顯示名稱與身分核對

登入後預設顯示帳號登記的姓名。教師和學生只能變更自己的名稱。拒絕空白、控制字元及不支援的符號，取消不寫入。重新整理或再次登入後，仍使用儲存的名稱。恢復原名只影響本人。

用已驗證的帳號識別碼判斷身分，不能用顯示名稱或 Email 合併帳號。兩名學生使用相同名稱時，仍不得編輯或刪除彼此的作品。只在顯示作者時套用新名稱，不改寫原始課程、會員或歷史作品，也不把整份帳號對照表傳給前端。

雲端版由 Apps Script 的 PropertiesService 保存每個帳號的設定。讀取看板時按作者識別碼取得顯示名稱，名稱改變也要觸發輪詢更新。

保留原 Google Apps Script 專案、部署 ID、/exec 網址、存取設定、授權範圍、課程及附件。上傳中斷時先讀回雲端狀態，再接續原工作，勿建立替代部署。

海山國小版 hsps-mypad-standalone 已保留修正，等待校方補齊 Google Drive 桌面 OAuth 所需權限，完成實際授權與備份還原驗收前暫不正式發布。不得代用其他版本的憑證或修改海山專案。

學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

### 正式發布後公開下載與更新驗收

2026-12-14 程式發布後，文件修訂 1 的 GitHub main 核對基準為 e4c2c10，程式標籤為 v0.2.95 與 cloud-installer-v0.1.26。接手時請先檢查有無更新版本，不可降版。後續變更須另外測試並記錄結果。

正式發布時已從 GitHub 公開下載 19 個附件（看板 9 個、Windows 工具 10 個），檔案大小與 SHA-256 全部相符。另核對 43 項公開網頁、文件與原始碼。Release 標籤及發布說明與程式發布提交一致。

看板及 Windows 工具兩個更新通道均通過簽章與快取重驗，最新版不重複提示。原部署已在第 34 版回讀，9 筆課程檔案與資料夾紀錄中，變更 0 筆、移除 0 筆。

另用模擬 Google 服務與兩個同名學生帳號，核對改名前後的貼文、留言、回覆及恢復原名。沒有修改教師正式課程或真實帳號。

本次只修訂文件。程式驗收採用 v0.2.95 發布時的測試結果，未在教師正式電腦執行安裝。原始文件修訂 1 的離線包有 217 個項目，驗收紀錄和三版本最終交付清單與當時 GitHub 的內容相符。當時的校驗碼只適用於該舊檔。

文件修訂 5 的公開驗收紀錄與校驗檔另存於包外。離線閱讀時可查閱隨包收錄的[原始發布驗收](../docs/releases/v0.2.95-docs-r1-publication.json)。

### 程式建置驗收範圍

原 Google 看板從 v0.2.94 第 33 版更新至 v0.2.95 第 34 版。原網址、存取設定與授權範圍均保留，9 筆課程檔案及資料夾紀錄一致。原網址回應 HTTP 200，腳本及樣式與建置檔相符。

看板自動測試 795 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。以虛構學生帳號在 Chrome 桌面與 WebKit 窄螢幕驗證首頁及功能表，涵蓋空白攔截、改名、重新整理、取消和恢復原名。雲端操作使用模擬 Google 服務。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

c184cd91ac60b4b5f3773c8e11ab6806ea9f18dd82eb1e098d1370e6521bccde

更新清單有簽章。安裝檔未加 Authenticode 簽章。

## 先前發布紀錄

## MyPad 雲端版 v0.2.94 · Windows 雲端工具 0.1.25 · 文件修訂 1｜2026-12-14



### 看板工具的圖示與文字對齊

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.25/MyPad-Cloud-Installer-0.1.25-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.94/MyPad-Workshop-v0.2.94-docs-r1.zip) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.94-docs-r1-publication.json)

開啟「功能表」→「看板工具」。九個選項使用等寬圖示欄，同一欄的圖示和文字起點一致。窄畫面自動排成單欄。

「指定同儕互評」切換為「我的互評與回饋」，或「欄位顯示設定」更新隱藏數量時，圖示仍保留。長文字換行從文字起點接續。按鈕依原權限顯示。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

### 驗收範圍

原 Google 看板從 v0.2.93 第 32 版更新至 v0.2.94 第 33 版。原網址、存取設定與授權範圍均保留，9 筆課程檔案及資料夾紀錄一致。原網址回應 HTTP 200，腳本及樣式與建置檔相符。

看板自動測試 792 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。以 Chromium 與 WebKit 進行 12 組版面檢查，涵蓋 320 至 1440 像素、150% 及 200% 字級。九個按鈕同欄對齊、無溢出，隱藏按鈕不佔位。角色與隱藏欄數變動後仍保留圖示。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

341106b25fe83852a7c61b197ca536252d8e7e703b05e7a2a8b658cb2d31543e

更新清單有簽章。安裝檔未加 Authenticode 簽章。

## 先前發布紀錄

## MyPad 雲端版 v0.2.93 · Windows 雲端工具 0.1.24 · 文件修訂 1｜2026-12-14



### iPad 與 MacBook 的 Safari 上課支援

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.24/MyPad-Cloud-Installer-0.1.24-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.93/MyPad-Workshop-v0.2.93-docs-r1.zip) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.93-docs-r1-publication.json)

學生使用 iPad 或 MacBook 的 Safari，免安裝 Windows 程式。用 iPad 掃描班級 QR 碼或在 MacBook 開啟原連結，使用 Safari 登入 Google。若沒有跳出視窗，點「繼續前往 Google 登入」，保留原分頁。從「我的看板」選課，第一次加入時輸入老師的六位數代碼。

輸入貼文後點一次「發布」即可送出。若無法預覽鏡頭，可用裝置相機或選取照片。裝置能讀取的 HEIC／HEIF 相片會先轉成 JPG，讀取失敗可重選 JPG 或 PNG。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

### 驗收範圍

原 Google 看板從 v0.2.92 第 31 版更新至 v0.2.93 第 32 版。上傳確認中斷後，比對程式摘要並接續原工作。沿用原網址、存取設定及授權範圍，9 筆課程檔案及資料夾紀錄一致。原網址回應 HTTP 200，瀏覽器腳本和樣式均與建置檔相符。

看板自動測試 791 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。WebKit 以直向、橫向、窄畫面及桌面視窗檢查貼文、選圖、留言和回覆。另以模擬身分驗證登入視窗受阻及瀏覽器儲存受限時的接續流程。

WebKit 測試使用模擬身分。未用實體 iPad 或 MacBook 驗收真人登入、相機和原生 HEIC 解碼。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

72e8793d5d8d1bab44ced89f7acb9ac8872b106bf16b588528f9552101c8ed03

更新清單有簽章。安裝檔未加 Authenticode 簽章。

## 先前發布紀錄

## MyPad 雲端版 v0.2.92 · Windows 雲端工具 0.1.23 · 文件修訂 3｜2026-12-14

### 教師刪除學生貼文、留言與回覆

授課教師與協同教師可按學生貼文上方的垃圾桶，或展開留言，按姓名旁的「刪除留言」或「刪除回覆」。請先核對作者和內容，再按確認視窗中的刪除按鈕。

確認視窗顯示作者與貼文標題或留言摘要。按「取消」保持原狀，只有確認後才刪除。欄位、電子牆、表格、時間軸與地圖都必須提供就地操作。

貼文移到原作者的回收區，只有原作者能還原，附件和討論會保留。刪除單則留言會保留下方的回覆。老師與原留言者可在「已刪留言」還原，仍須符合活動時間設定。

學生只能刪除自己的內容。老師不能代改學生的文字，也不能刪除另一位老師的貼文。學生檢視維持唯讀。

伺服器每次都要核對目前的教師資格、課程權限及內容版本。撤銷協同教師資格後，舊畫面送出的刪除要求也必須拒絕。若學生剛修改內容，請重新整理後再次核對，舊版號不得覆蓋新內容。外部 AI API 不提供刪除權限。

[操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [三版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.23/MyPad-Cloud-Installer-0.1.23-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json)

工具 0.1.5 以上請從「軟體更新」檢查、下載更新，下課後再確認更新。若先更新了工具，請重開工具，確認原看板也已更新。0.1.4 或更早的工具請先用原 Windows 帳號覆蓋安裝。保留原部署、網址、授權設定、課程和附件，不要建立新看板。

### 驗收範圍

原看板與 Windows 工具分開驗收。看板及工具合計 891 項自動測試通過。

雲端看板 788 項、Windows 工具 103 項自動測試通過。封裝內 26 個檔案比對一致，登入取消、逾時、關閉視窗、DPAPI 加密與更新紀錄復原測試通過。

在欄位、電子牆、表格、時間軸與地圖驗證貼文、留言及回覆的刪除入口、取消與操作結果。

原 Google 看板由 v0.2.91（第 30 版）更新至 v0.2.92（第 31 版）。先驗證加密備份，上傳回應中斷後比對內容，接續原工作。更新後核對原網址、存取設定、授權範圍及 9 個 Drive 項目，均與更新前相符。原網址回應 HTTP 200，前端程式與樣式比對一致。

已核對 Windows 安裝檔和封裝程式，未在教師日用電腦執行覆蓋安裝。更新清單已簽章，Windows 安裝檔未做 Authenticode 簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

雙配色簡報各 105 頁。第 60 頁為教師刪除操作，第 102 頁為 AI 助教。 [建置驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json)

### 正式發布後驗收與文件修訂 3

已公開下載並比對雲端看板 9 件與 Windows 工具 10 件附件，19 件大小與 SHA-256 均相符。另回讀 28 個網站與原始檔。雲端版 v0.2.91 與工具 0.1.22 均可查得新版，簽章、下載、快取重讀及最新版判斷均通過。教師刪除操作見雙配色簡報第 60 頁。

文件修訂 2 的完整離線包包含 198 個項目。已公開下載並核對 4 件文件附件，另完成 26 項公開回讀。[查看文件修訂 2 驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r2-publication.json)。

文件修訂 3 補齊教師刪除與還原規則、前次公開下載驗收結果。程式、安裝檔及更新通道不變，已更新程式的老師無須重新安裝。

[程式公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip.sha256) · [文件回讀](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r3-publication.json)

## 歷史紀錄

以下內容僅適用於各自標示的舊版本。

## MyPad 雲端版 v0.2.91 · Windows 雲端工具 0.1.22 · 文件修訂 2 · 2026-12-14

### 留言網址與縮圖

在留言或回覆貼上以 https://、http:// 或 www. 開頭的網址。送出後，點網址或下方的預覽卡即可另開分頁。舊留言重新載入就會套用，無須重新張貼。

展開留言並捲到連結時，系統才讀取公開網頁的封面、圖片或 YouTube 縮圖。同一則留言的相同目的網址只顯示一張卡片，最多顯示 8 張，其餘網址仍能點擊。網站未提供圖片、需要登入或讀取失敗時，保留網址與可用的網站資訊。

[操作方式與隱私說明](https://github.com/coollinyoung/mypad/blob/main/docs/COMMENT-LINKS.md)

在「軟體更新」檢查並下載，下課後更新原看板，保留原部署網址、登入設定、課程與附件。

[完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.91/MyPad-Workshop-v0.2.91-docs-r2.zip) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.91-docs-r1-publication.json)

### 本版驗收

雲端看板 782 項、Windows 工具 103 項自動化測試通過，合計 885 項，零失敗。工具封裝內 26 個檔案核對一致。隔離驗證登入取消、逾時、關閉視窗與更新紀錄。

原 Google 看板已從 v0.2.90（第 29 版）原址更新至 v0.2.91（第 30 版）。更新前已核對加密備份。上傳回應中斷後，先確認雲端內容符合簽章再接續原工作。原網址回應 HTTP 200，前端程式、樣式與留言預覽功能均核對通過。原網址、權限、授權範圍與 9 個 Drive 項目的資訊及可用校驗碼均保留。

使用雲端本機預覽與模擬服務，以虛構教師驗證留言、回覆、多網址、中文標點、重複連結、另開分頁、編輯後移除舊網址、重載、放大閱讀及 390 像素窄螢幕。未在正式課程張貼測試留言。未執行安裝精靈，EXE 未加 Windows 程式碼簽章，更新清單另有簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

### 正式發布後公開下載驗收（2026-12-14）

雲端看板與 Windows 工具各有 9 件及 10 件正式附件。合計 19 件公開下載的大小與 SHA-256 均相符，另核對 8 個 Pages 資源及 15 個 GitHub 原始檔。

看板 782 項、工具 103 項自動測試通過。兩套簡報各 105 頁，教師部署包 34 項，文件修訂 1 的完整離線包 189 項，清單內 188 項校驗通過。

已從舊版查到 v0.2.91 及工具 0.1.22，兩條線上更新通道的簽章、下載、快取重讀與最新版判定通過。Google 原看板另已原址更新至第 30 版，HTTP 200，網址、存取權限、授權範圍與 9 個 Drive 項目一致。

兩個單機版的 releaseLabel 修正不適用於雲端版。看板為 0.2.91，Windows 工具為 0.1.22，首次設定協定維持 0.2.69。原發布為文件修訂 1，本次只將文件更新至修訂 2。

GitHub 的驗收紀錄、置頂操作、留言連結與最終交付清單共 5 份文件均與離線包相符。

Windows 安裝精靈未在使用者電腦執行。本次不包含學生真人跨裝置、ilovecoollin 或正式課程寫入測試。

正式程式提交 9d0f86354075087db5e21eeec1b745e41881128d，更新通道提交 694aaf752146cc70dedc79126db4d93fecaecaf7，發布後驗收提交 bb58596af1b0bf12f1f7b54799e812a062411c5b。

前端從 src/responses-client.js、src/link-preview.js、src/link-preview-client.js、src/client.js、src/styles.css 追查，並核對 src/link-preview.gs 和 src/bundle.js。留言與回覆的回歸測試在 test/comment-links.test.mjs。

原發布的 MyPad-Workshop-v0.2.91-docs-r1.zip 僅供追溯，其 SHA-256 為 b831c03ddf1f7bcf9bed12f8705985774b2437677f15e8a197765ce48d5f973b。

[程式驗收原始紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.91-docs-r1-publication.json)

### 文件修訂 2

文件修訂 2 同步驗收紀錄、留言網址與縮圖、版號說明及正式發布後的公開下載驗收紀錄。這次只更新文件，保留原網址與資料，無須重新安裝或部署。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

完整離線包解壓後請開啟 START.html。原發布紀錄位於 docs/releases/v0.2.91-docs-r1-publication.json。新版 ZIP 請使用同名版本的獨立校驗檔，文件發布後的驗收紀錄另存於 GitHub。

[完整離線說明包（文件修訂 2）](https://github.com/coollinyoung/mypad/releases/download/v0.2.91/MyPad-Workshop-v0.2.91-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.91/MyPad-Workshop-v0.2.91-docs-r2.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.91-docs-r2-publication.json)



以下紀錄僅適用於所列舊版本。

## MyPad 雲端版 v0.2.90 · Windows 雲端工具 0.1.21 · 文件修訂 1 · 2026-12-14

有管理權限的老師可按貼文右上角的圖釘置頂，再按一次即可解除。學生可看到置頂標記。

在「欄位」版面拖曳貼文左上角的把手，可調整同一區內的順序或跨欄移動。也能聚焦把手後按上下鍵排序、左右鍵換欄，或在「⋯」選「移動貼文…」。移到另一欄時仍會置頂。若要排進一般貼文，請先解除置頂。

欄位和表格各欄置頂，電子牆將各欄的置頂貼文集中排在前面。時間軸各欄先列出置頂貼文，其餘依建立時間排列。地圖調整清單順序，保留地點座標。置頂不會改變隱藏、排程或審核規則。

在「軟體更新」檢查並下載，下課後按「結束授課並更新」。保留原 Google 看板網址、登入設定、課程與附件。請沿用原部署，不要新建看板。

[完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.90/MyPad-Workshop-v0.2.90-docs-r1.zip) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [發布後公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.90-docs-r1-publication.json)

### 本版驗收

雲端看板 778 項、Windows 工具 103 項自動化測試通過，合計 881 項，零失敗。工具封裝內 26 個檔案核對一致。隔離驗證登入取消、逾時、關閉視窗與更新紀錄。

原 Google 看板已從 v0.2.89（第 28 版）原址更新至 v0.2.90（第 29 版）。更新前已核對加密備份。上傳回應中斷後，確認雲端內容符合簽章再接續原工作。原網址回應 HTTP 200，前端程式、樣式與圖釘均核對通過。原網址、存取權限、授權範圍與 9 個 Drive 項目的資訊及可用校驗碼均保留。

以本機預覽和虛構教師測試圖釘切換、多篇置頂排序、跨欄移動、重新載入及 390 像素窄螢幕，均通過。未在正式課程新增測試貼文。未執行 Windows 安裝精靈，EXE 未加 Windows 程式碼簽章，線上更新清單另有簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

## MyPad 雲端版 v0.2.89 · Windows 雲端工具 0.1.20 · 文件修訂 2｜2026-12-14

在「設定」→「看板工具」→「AI 助教」選「欄位與貼文」，輸入欄位數、貼文總篇數及教學需求。也可選「只建欄位」或「只寫貼文」。

免金鑰練習可選「匯入」→「欄位與貼文範例」→「預覽貼文」。先改欄名、調整貼文歸屬，再按「確認發布」或「確認建立」。

同名可見欄位會沿用，隱藏欄位受保護。每批最多 20 篇，每個看板合計最多 50 欄。復原時貼文移至回收桶，只封存本批新建且未被修改、沒有其他貼文的欄位。

教師在預覽中改欄名時，貼文歸屬會跟著調整。外部工具可用 `create_posts` 同送 `sections` 與 `posts`，只建空欄時傳入 `posts: []`。預設送審，教師確認後才寫入。單欄操作 `create_section` 限明確授權直接發布的金鑰使用。

[AI 助教操作與 API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.20/MyPad-Cloud-Installer-0.1.20-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-v0.2.89.zip) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip) · [校驗碼](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip.sha256) · [發布後回讀紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

在「軟體更新」檢查並下載，下課後按「結束授課並更新」。工具升級後再確認原看板版本。已是 v0.2.89 的看板重新整理即可。0.1.4 或更舊的工具請用原 Windows 帳號覆蓋安裝。沿用原部署與資料，免重新設定。

[最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

### 本版驗收

雲端看板 774 項、Windows 工具 103 項自動化測試通過，合計 877 項，零失敗。工具封裝內 26 個檔案核對一致。隔離環境已驗證登入取消、逾時、關閉視窗及舊更新工作核對。

AI 助教支援建立空欄、批次建立欄位與貼文及沿用原有欄位。已驗證預覽與欄位分配、同名欄位沿用、隱藏欄位保護、送審與直接發布權限、批次操作與撤回保護。外部模型使用模擬回應。

原 Google 看板已從 v0.2.88（第 27 版）原址更新至 v0.2.89（第 28 版）。更新前讀回並驗證加密備份。上傳回應中斷後，先核對雲端內容與目標一致，再接續原工作。原網址回應 HTTP 200，前端程式、樣式及 AI 新選項均核對通過。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。未使用真人 ChatGPT、Gemini 帳號或付費模型。Windows 安裝檔未加 Authenticode 簽章，線上更新清單另有數位簽章。

Windows 安裝程式 MyPad-Cloud-Installer-0.1.20-x64.exe 共 127595560 bytes，SHA-256 為 280bfd18f84c24c60b53a5045e7f7c9cb0ae5c1939cca6d2e02c57fdf69d0794。Windows EXE 未加 Authenticode 簽章。看板與工具更新清單均使用 Ed25519 簽章。

### 程式正式發布後的公開下載驗收

看板 9 個、Windows 工具 10 個，共 19 個正式附件均已匿名下載並核對 SHA-256。另核對 8 項 GitHub Pages 資源、9 份 GitHub 原文，並在 main 核對 39 份相關檔案。教師部署包有 34 個檔案，3 個部署檔與簽章內容一致。文件修訂 1 的離線包共 176 個檔案，175 筆清單校驗通過，174 份對應 Git 檔案一致。

在公開教師部署包的示範環境建立 3 欄、3 篇貼文，驗證欄名調整及整批撤回，再只建 3 個空欄。隔離環境由 v0.2.88 與工具 0.1.19 檢查更新，驗證兩份 Ed25519 簽章、下載、快取重讀及最新版辨識。未在授課電腦覆蓋安裝工具，未在原看板新增測試貼文。

原版 [MyPad-Workshop-v0.2.89-docs-r1.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r1.zip) 的 SHA-256 為 `7055fbf5c26457e5cfdde3ff96d934a16b379dab207bf8284393145b5150a25f`。請用下方獨立校驗碼核對新版文件。

[正式發布驗收原始紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

### 文件修訂 2（2026-12-14）

文件修訂 2 收錄驗收紀錄及程式正式發布後的公開下載驗收紀錄。保留原網址與資料，無須重新安裝或部署。解壓後開啟 START.html。本次文件包的公開下載驗收另存於 GitHub，方便獨立核對 ZIP 的 SHA-256。

[完整離線說明包（文件修訂 2）](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r2-publication.json)

[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.20-validation.json) · [工具實測](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.20-acceptance.md) · [公開下載紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

## MyPad 雲端版 v0.2.88 · Windows 雲端工具 0.1.19 · 文件修訂 4｜2026-12-13

文件修訂 4 將修訂 3 發布後的 44 項公開回讀、兩筆提交、附件與交接文件校驗碼補入 版本驗收紀錄。保留 26 份必讀文件連結。看板仍為 v0.2.88，Windows 工具仍為 0.1.19。無須重裝或重新部署，原網址、登入設定、權限、課程與附件維持不變。

[完整離線說明包（文件修訂 4）](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip.sha256) · [修訂 4 公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r4-publication.json)

僅維護 coollinyoung/mypad。保留原 Google 專案、部署 ID、/exec 網址、授權和所有資料。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。本機版 mypad-standalone 與板橋國小版 pcps-mypad-standalone 均不得改動。未重做真人登入、付費模型或外部聊天帳號串接、正式課程試貼及 250 人負載測試。

### 功能表圖示對齊

在看板右上角按齒輪，開啟「功能與設定」。左側圖示排成一直線，選項文字從同一位置開始。「班級代碼與 QR 碼」維持單行。

手機上可左右滑動上方的分類列。教師可開啟「班級代碼與 QR 碼」，學生則會看到「看板 QR 碼」。

[藍白版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-103) · [墨綠版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-103)

在 Windows 雲端工具按「軟體更新」→「檢查更新」→「下載更新」。下課後按「結束授課並更新」。若先更新工具，重新開啟後請再確認原看板已是 v0.2.88。已更新者直接重新整理看板，免重跑首次設定。工具 0.1.4 或更舊版本請用同一 Windows 帳號覆蓋安裝 0.1.19。

[Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) · [完整離線說明包（文件修訂 4）](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip) · [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip.sha256)

藍白版與墨綠版簡報各 105 頁。第 92 頁介紹線上更新，第 101 頁示範地圖，第 102 頁示範 AI 助教，第 103 頁介紹功能表和班級 QR 碼。

[最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

### 功能表維護

維護 src/styles.css 的 .settings-nav 時，分類按鈕使用 justify-content: flex-start 靠左排列，圖示寬度固定為 1.375rem 且不得壓縮。QR 碼按鈕使用內框，與其他分類共用間距。681 像素以上垂直排列，680 像素以下左右滑動。test/board-zoom.test.mjs 檢查兩個臨界寬度。

### 文件修訂 3 發布後公開下載驗收

[44 項公開回讀明細](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r3-readback.json) · [修訂 3 附件回執](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r3-publication.json) · [修訂 3 原包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r3.zip) · [修訂 3 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r3.zip.sha256)

- [修訂 3 文件與離線包提交 8387fa77ba42cf84895c9ce762137c44e5760e71](https://github.com/coollinyoung/mypad/commit/8387fa77ba42cf84895c9ce762137c44e5760e71)
- [修訂 3 公開下載驗收提交 cfc59dce3e8253efc515851da0835c41c078bef2](https://github.com/coollinyoung/mypad/commit/cfc59dce3e8253efc515851da0835c41c078bef2)

修訂 3 的兩個發布頁各新增完整離線 ZIP 與校驗檔。原有 23 個附件全部保留，當時看板共 13 個、工具共 14 個，合計 27 個附件。新增 4 個附件都通過匿名下載、檔案大小與 SHA-256 驗證，兩份 ZIP 內容相同。

修訂 3 發布後有 44 項公開回讀通過，其中 GitHub 原始檔案 35 項、GitHub Pages 9 項，失敗 0 項，使用額外避開快取參數 0 項。修訂 4 封裝前已重新比對這 44 項，結果與修訂 3 交接時的檔案大小及 SHA-256 全部相同。

修訂 3 的 MyPad-Workshop-v0.2.88-docs-r3.zip 為 13596767 bytes，共 171 個檔案，170 筆清單校驗通過，169 個對應 Git 檔案一致。START.html 的內部連結與 OFFLINE-MANIFEST.json 均經核對。原包的驗收紀錄、版面和地圖教學均與封裝提交逐位元組相同。

| 修訂 3 封裝原檔 | SHA-256 |
|---|---|
| 完整離線 ZIP | 3c103dbe3a81ee32e0482c857f32849e62be2b436f7c7e3c6fcd3ab36e5ff6e4 |
| BOARD-LAYOUTS.md | 3b35acf6c5430392e0f70943b1e624daa95526227bfbdd1f17b68375573118e9 |
| MAP.md | 4658e6c92bf771a8e235f339ea518a91a05ca1966416119d3591b06f54e3406a |
| FINAL-DELIVERY.md | 683d03665fadfc46ed3fe9aa0dba81c0fd118c12f4970a8885e64a140b501696 |

藍白與墨綠簡報各 105 頁。離線與網站均以 1440、390 像素抽查第 6、47、49、52、86、89、92、101、102、103、104 頁，無 JavaScript 執行錯誤。第 104 頁的裝飾未遮住文字或連結。135 個模組符合結構基準。871 項測試是原程式發布時的紀錄。


本次完整離線包以[修訂 4 附件回執](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r4-publication.json)及[修訂 4 公開回讀明細](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r4-readback.json)為準。這兩份結果在發布後產生，獨立保存。避免為了把本包的雜湊寫回本包而反覆升版。

### 文件修訂 2 發布後公開下載驗收

[修訂 2 原包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r2.zip.sha256) · [修訂 2 公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r2-publication.json)

- [文件與離線包提交 50ad2e64c327308d4eabf088b61613c346d74546](https://github.com/coollinyoung/mypad/commit/50ad2e64c327308d4eabf088b61613c346d74546)
- [公開下載驗收提交 23c05b8192b4942d71652862dbc3301cbd1d6fda](https://github.com/coollinyoung/mypad/commit/23c05b8192b4942d71652862dbc3301cbd1d6fda)

修訂 2 在兩個正式發布頁各新增 ZIP 和校驗檔。原有 19 個附件均保留，當時看板 11 個、工具 12 個，合計 23 個附件。新增 4 個附件均通過匿名下載、大小與 SHA-256 驗證。兩份 ZIP 相同，40 項公開網址及檔案回讀全數通過，零失敗，無須加上避開快取的查詢參數。

修訂 2 的 MyPad-Workshop-v0.2.88-docs-r2.zip 為 13572483 bytes，共 169 個檔案。168 筆清單校驗全部通過，167 個對應 Git 檔案一致。START.html 內部連結均有效，原始提示詞及手冊與當時 GitHub 版本逐位元組相同。兩版簡報各 105 頁，離線與網站各以 1440 和 390 像素抽查第 6、47、49、52、86、89、92、101、102、103、104 頁，未出現 JavaScript 錯誤。

| 修訂 2 原檔 | SHA-256 |
|---|---|
| 完整離線 ZIP | c75c7573396ebbcdbe570f36f6ac6784bcccd51dc3fd18b9dcc23512a898b685 |

上述校驗碼只用於修訂 2 的封裝原檔。修訂 3 收錄發布後的前兩次驗收回執，並保留所有舊包。核對修訂 3 時請使用上一節的修訂 3 校驗檔及回執。

### 文件修訂 1 的正式發布結果

修訂 1 正式發布時，看板 9 個附件、工具 10 個附件，合計 19 個附件均已匿名下載並核對 SHA-256。GitHub Pages 8 項與 GitHub 原始文件 9 項均通過核對。發布回執提交後，另從 main 回讀 28 個公開檔案，內容一致。兩個正式標籤指向同一份程式提交。

原 Google 看板已從 v0.2.87（第 26 版）在原址更新至 v0.2.88（第 27 版）。更新前已讀回加密備份。上傳回應中斷後先核對雲端內容，再接續原工作。原網址回應 HTTP 200，程式與樣式符合建置結果，存取權限、授權範圍及 9 個 Drive 項目比對一致。

隔離環境從看板 v0.2.87、工具 0.1.18 檢查正式通道，成功取得 v0.2.88 和 0.1.19。兩份 Ed25519 簽章、下載檔案 SHA-256、快取重讀及最新版不再提示更新均通過。未在授課電腦覆蓋安裝，Windows EXE 尚無 Authenticode 簽章。

雲端看板 768 項、Windows 工具 103 項，合計 871 項自動化測試通過，零失敗。核對工具封裝內 26 個檔案，並在隔離環境測試取消登入、逾時、關閉視窗和舊工作核對。

以模擬師生身分在 320 至 1440 像素間測量 9 組視窗與字級，共 18 組畫面。教師 7 個、學生 4 個圖示中心線偏差均為 0 像素。放大至 150% 後，桌面文字起點一致，兩種 QR 碼標籤維持單行。正式網址讀回的前端搭配模擬登入和資料，與本機建置的量測結果相同。

| 修訂 1 發布步驟 | GitHub 提交 |
|---|---|
| 程式與交付內容 | [1a3955f314ff02734f65dea8c3618a6278610e4b](https://github.com/coollinyoung/mypad/commit/1a3955f314ff02734f65dea8c3618a6278610e4b) |
| 啟用更新通道 | [7e7a1d2c324acbe82eac774ce449a8f0e64034cb](https://github.com/coollinyoung/mypad/commit/7e7a1d2c324acbe82eac774ce449a8f0e64034cb) |
| 公開下載驗收 | [1f469aa8ea691e1b18b774d60b544f6ac564c970](https://github.com/coollinyoung/mypad/commit/1f469aa8ea691e1b18b774d60b544f6ac564c970) |

| 修訂 1 檔案 | 位元組 | SHA-256 |
|---|---:|---|
| [MyPad-Cloud-Installer-0.1.19-x64.exe](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) | 127591571 | d1f2689c8952fc3c26c5367ae744349e6e04d18b9ed6d5a436b899aebb632b24 |
| [MyPad-v0.2.88.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) | 18616197 | 8df3f71b6cc44ead765dfb47ff09cba352ba08681307927ff1f152133ec33d5d |
| [MyPad-Workshop-v0.2.88-docs-r1.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) | 13560020 | f458b5b7160b683de1947ba519236ed612734c6739939933d1253cb7e1737720 |

教師部署包有 34 個檔案，3 個部署檔與已簽章的更新內容一致。修訂 1 離線包有 168 個檔案，167 筆清單校驗通過，166 個對應的 Git 檔案一致。修訂 1 的驗收 JSON 已自修訂 2 起隨包提供。

[修訂 1 原包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) · [修訂 1 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip.sha256) · [原程式發布與線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.19-validation.json) · [原程式公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

## 先前版本驗收紀錄

## 雲端 v0.2.87 · Windows 工具 0.1.18 · 文件修訂 2

**文件修訂 4**　本次只更新交接文件、教學與離線包，無須重新安裝或部署。原網址、登入設定、權限、課程與附件維持不變。

[完整離線說明包（文件修訂 2）](https://github.com/coollinyoung/mypad/releases/download/v0.2.87/MyPad-Workshop-v0.2.87-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.87/MyPad-Workshop-v0.2.87-docs-r2.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.87-docs-r2-publication.json)

[原程式發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.87-docs-r1-publication.json)記錄當時的測試和附件。此包收錄原驗收紀錄，本次離線包的公開回讀結果另存於 GitHub，以免將檔案本身的雜湊放回包內。

開啟「設定」→「看板工具」→「AI 助教」。先選「匯入」→「載入範例」→「預覽貼文」。每批可編輯 1 至 20 篇，調整欄位、顏色、排程、圖釘與連結，再按「確認發布」。

使用 ChatGPT 或 Gemini 網頁可先複製提示詞，再匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

在「看板外觀」的「版面配置」選「地圖」。左側清單依欄位顯示貼文與縮圖。點清單會移到對應圖釘，點圖釘也會選取貼文。手機可從左下角展開清單。未設定地點的貼文集中在下方「未定位」區。

放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

雲端看板 767 項、Windows 工具 103 項自動化測試通過。Windows 工具 0.1.18 封裝內 26 個檔案核對一致，另以隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。未在原電腦覆蓋安裝 0.1.18。

以模擬教師在 Chrome 桌面與 390 像素窄螢幕驗證範例匯入、編輯、發布、整批撤回、API 送審、圖釘與排程，以及撤銷金鑰。模型回覆使用模擬資料，未使用付費模型或外部聊天帳號。另用原網址讀回的前端搭配模擬登入與資料測試，未在正式看板寫入測試貼文。

本次未用真人帳號重新授權登入。

原 Google 看板已從 v0.2.86（第 25 版）原址更新至 v0.2.87（第 26 版）。更新前核對加密備份。上傳回應中斷後，讀回確認內容與目標一致，接續原工作。原網址回應 HTTP 200，前端程式與樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。本機版 v1.0.33 與板橋國小版 v1.0.15 各自發布。

[驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.18-acceptance.md) · [公開下載校驗](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.87-docs-r1-publication.json)

## 歷史版本

## Windows 雲端工具 0.1.13 正式發布｜2026-12-13

工具 0.1.13 通過 103 項自動化測試，看板 v0.2.82 通過 737 項自動化測試，測試中的 Google 服務採模擬。已從 GitHub 匿名下載並核對更新清單簽章、檔案大小與 SHA-256。 2026-12-13 已在原 Windows 電腦從 0.1.11 經「軟體更新」下載並驗證 0.1.13。安裝完成後工具自動重開，安裝回條及程式內容相符，再次檢查未重複提供更新。更新前 31 個加密檔案皆有相符備份。重開後只有登入工作階段檔變動，其餘 30 個一致。

正式工具在等待 Google 登入時按「取消等待」，「開啟我的看板」和「重新連接／切換帳號」立即可按。取消前後全部 31 個加密檔案相符，未完成新帳號授權。另在相同封裝程式的隔離視窗模擬授權遭拒及登入無回應，實測取消按鈕、Esc、2 分鐘自動逾時、重試及等待時按右上角 × 關閉，測試帳號與設定未變。

原看板更新前後同一網址均回應 HTTP 200，頁面內容相符。以唯讀方式核對原 Google 第 21 版，程式、權限及授權範圍與 v0.2.82 發布紀錄一致。原課程資料夾的 9 個 Drive 項目與上次驗收清單相符，未寫入 Google 部署或課程。

[實測紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.13-acceptance.md) · [正式下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.82-docs-r2-publication.json)

## Windows 雲端工具 0.1.13 本機修正版｜2026-12-12

看板維持 v0.2.82。原電腦上的 0.1.11 在登入等待期間無法操作，逾時後「開啟我的看板」及「重新連接／切換帳號」恢復可用。此版可按「取消等待」或 Esc，Google 登入最長等待 2 分鐘。已送出部署變更時，關閉前會先詢問是否保留進度並關閉，下次須重新核對雲端狀態。

- 建置時 103 項工具測試全數通過。涵蓋登入取消、授權失敗、逾時、延遲回應、切換帳號失敗時保留原登入、中斷網路、停止回條輪詢、重新操作及部署寫入期間的關閉確認。
- 用隔離測試資料比對封裝內 26 個檔案及 v0.2.82 版本。實測本機登入回跳在取消、關閉及模擬逾時後都停止監聽，操作鎖解除。透過 Electron 隱藏視窗的 close() 驗證登入、檢查更新和下載等待均可關閉。兩組模擬部署回應均通過舊工作封存及重讀驗證。
- 本機產出未簽署的 Windows x64 安裝檔及 SHA-256 校驗檔，未覆蓋安裝或變更公開更新來源。未使用真人帳號切換登入或改動 Google 部署。學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

## Windows 雲端工具 0.1.12 本機修正版｜2026-12-12

看板維持 v0.2.82。已確認安裝工具 0.1.11 成功升級後，仍可能優先接續早於正式部署的舊工作。這次先核對同一位教師、相同專案、部署、網址、執行身分與存取權，再比對正式程式和編輯器內容。已被後續版本取代的舊工作保留加密原檔，不再提供接續或復原按鈕。正式部署已成功但未記錄完成的工作，確認版本與目標檔案一致後只補記本機狀態。

- 已在原電腦備份並封存一筆 v0.2.79 舊工作。原看板為 Google 第 21 版，網址、權限及程式指紋與 v0.2.82 發布紀錄相符。全程未寫入 Google，已在原工具按「檢查更新」並確認顯示最新版本與「開啟看板」。
- 87 項工具測試通過，涵蓋工作接續、帳號與部署隔離、草稿衝突、確認期間版本變更、加密原檔及介面。比對封裝程式內的 25 個檔案，內附看板為 v0.2.82。
- 用隔離資料與模擬 Google 回應，分別以後續完成紀錄、內附程式驗證第 17 版舊工作與第 21 版正式部署。兩次封存後重讀均無待接續工作。未在教師電腦覆蓋安裝，未更換公開更新來源。學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

## MyPad 雲端版 v0.2.82 · Windows 雲端工具 0.1.11 · 文件修訂 1｜2026-12-12

[四種版面教學](https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-LAYOUTS.md) · [簡報示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-100)

按右上角齒輪，選「看板外觀」→「版面配置」。點選版面即可預覽，等「已保存」出現，全班就會套用同一種版面。

「欄位」可拖曳整理貼文。「電子牆」把各欄貼文排在一起，卡片會標示欄名。「表格」依欄位分組，每篇貼文一列。「時間軸」依欄位展開，各欄按建立時間從左向右排列。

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

使用 0.1.5 至 0.1.10 的老師可在 Windows 雲端工具選「軟體更新」→「檢查更新」，下載並驗證，下課後按「結束授課並更新」。工具重新開啟後，確認將新版套用至原有看板。0.1.4 或更舊工具請先用相同 Windows 帳號覆蓋安裝 0.1.11。沿用原部署與網址，不要重新建立或執行首次設定。其他老師的獨立部署需各自更新。

雲端程式 737 項自動測試通過，Google 服務採模擬。Windows 雲端工具另有 73 項通過。工具 0.1.11 內含 v0.2.82。Chrome 已在 390、768、1130、1440 像素寬度檢查班級 QR 碼單行顯示與六個設定分類的定位。四種版面均可切換並放大閱讀，切回欄位後貼文順序不變。兩套 102 頁簡報的第 100 頁已在桌面與手機寬度檢查。原 Google 部署完成加密備份及讀回後，由第 20 版更新至第 21 版。首次讀回不一致，稍後再查已相符，沒有重複部署。原網址、存取設定、授權範圍及 9 個 Drive 項目一致。原網址回應 HTTP 200，讀回的網頁包含四種版面，腳本與樣式符合新版。本次未重做真人登入或在授課電腦執行安裝。

學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

[欄位操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [驗收報告](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.82-validation.json)

「看板外觀」開啟時，.function-drawer 的 ::backdrop 須透明，視窗外側不得投影。保留其他設定頁的遮罩、原有關閉操作、背景識別碼及自動儲存。請用開關視窗前後同一區域的像素比對預覽效果。

[正式發布後的下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.82-publication.json)

程式從 src/board-layout.js 產生各版面。boardLayout 僅接受 columns、wall、table、timeline，舊看板未指定時用 columns。時間軸以每欄建立時間排序顯示，缺少時間的貼文排在末尾。保留欄位、附件、排程與學生權限限制，並核對課程複製、ZIP 匯入與舊客戶端保存。

## 先前版本紀錄

以下依當時的版號與驗收範圍保存。現行版本及下載請以上方清單為準。

## 歷史版本：雲端 v0.2.77／工具 0.1.6（文件修訂 6）

按「開啟看板」自動使用 MyPad 專用 Chrome／Edge 視窗，與日常多帳號 Cookie 分開。首頁、更新完成與工作紀錄、私人安裝授權入口共用此流程。每位教師採獨立且持續保存的資料夾；首次登入原 Google 教師帳號，之後依有效期沿用。不能宣稱免 Google 登入或永久不過期。專用視窗只使用該教師帳號；學校強制共用瀏覽器目錄的政策仍須資訊組處理。

工具 0.1.5 可直接線上升級至 0.1.6；0.1.4 或更舊工具首次須覆蓋安裝。更新保留加密設定、原部署網址與資料，授課中不強制重啟。本次不重新部署 Google 程式，仍為雲端 0.2.77／Google 第 15 版，不重跑 Setup。

73 項自動測試通過。隔離設定副本已由工具按鈕開啟原 Google 看板登入頁，重新整理與關閉重開正常；沒有手動貼網址。教師本人已完成 Google 驗證，原 3 個看板及既有貼文數保留，整頁重新整理仍保持教師身分。關閉分頁後仍可能需按「使用 Google 登入」；接續登入後確認原 3 個看板仍在。


ilovecoollin 維持刪除／停止，兩個單機版不改動。學生真人跨裝置與 250 人測試本次未重跑。

## 發布後正式線上更新驗收補記

2026-12-12 已從正式安裝的工具 0.1.5 介面完成檢查、下載、確認安裝及自動重開為 0.1.6（EXE 0.1.6.0）；25 份加密授權、設定與工作紀錄及更新前備份逐檔一致，原網址、教師帳號及看板 v0.2.77 保留。更新後按鈕正常開啟專用 Chrome 的原 MyPad 登入頁，沒有人工啟動安裝程式或手動貼網址。

教師本人 Google 登入、原 3 個看板（貼文數 0／4／1）及重新整理保留教師身分，已在隔離設定副本完成；正式安裝工具的新專用瀏覽器資料夾僅驗收到登入頁，本次沒有在該資料夾再次完成真人登入。MyPad 關閉分頁後可能仍需按「使用 Google 登入」，不承諾永久免登入。

證據見 [工具公開回執](../docs/releases/cloud-installer-v0.1.6-publication.json)；本次為文件修訂 6 同步，沒有重新執行這些測試。最新完整離線包納入此回執；修訂 6 自己的公開下載核對另記 [文件回執](../docs/releases/v0.2.77-docs-r6-publication.json)。

## 歷史工具 0.1.5 統一更新流程驗收（2026-12-12）

67 項自動測試通過，涵蓋下載重試、逾時、檔案校驗、加密設定備份、Windows 接續安裝及雲端更新狀態。新更新模組透過隔離 HTTP 驗收程式，實際將這台 Windows 工具由 0.1.4 安裝至 0.1.5 並重新開啟；25 個加密設定／工作檔案 SHA-256 全部相同，原教師帳號與看板捷徑保留。

舊 0.1.4 介面沒有 Windows 自我更新，因此首次仍須覆蓋安裝 0.1.5。上述是新模組與真實安裝器的驗收，不是舊介面的自我更新，也不是第二台電腦驗收。Windows PowerShell 5.1 腳本編碼造成的啟動失敗已修正為 UTF-8 BOM，沒有變更系統安全設定。

雲端程式維持 0.2.77／既有 Google 第 15 版，本次未重跑 Setup 或重新部署。[本版驗收與限制](../docs/releases/cloud-installer-v0.1.5.md) · [驗收資料](../docs/releases/cloud-installer-v0.1.5-validation.json)。發布後完整公開下載核對另記於 GitHub 的 cloud-installer-v0.1.5-publication.json；該回執在離線包封裝後產生，不納入本身的 ZIP。

## 歷史工具 0.1.4 更新可靠性驗收（2026-12-12）

文件修訂 3 校正：工具 0.1.4 已完成 Google 第 14 → 15 版的同程式內容更新。先前文件修訂 2 及 EXE 內附 README 誤把暫時讀回的第 14 版當作最終版號，且誤記寫入方法；正確為 POST 建立版本、PUT 更新原部署，沒有內容 PUT。Windows EXE 程式未變，原附件保留供稽核；以本修訂及修正後驗收 JSON 為準。

工具 0.1.4 的 57 項測試通過：含實際 HTTP 串流在 99% 停滯／斷線、下載完成但本機保存失敗、Google 寫入後回應遺失與重開接續，以及瀏覽器啟動失敗。Google 故障情境使用替身，不等於本次重做真人跨版本或新安裝驗收。

[修正、測試範圍與 Windows 封裝核對](../docs/releases/cloud-installer-v0.1.4.md)。雲端維持 0.2.77；ilovecoollin 停止，兩個單機版不變動。

Windows 實際覆蓋安裝 0.1.1 → 0.1.4，退出碼 0；原 24 個加密設定與工作檔案 SHA-256 全部相同。已安裝程式實際啟動，顯示原教師帳號、原部署網址、工具 0.1.4／雲端 0.2.77，「檢查新版」完成後按鈕恢復可用。這是目前這台 Windows 的結果，沒有冒稱第二台電腦或全新帳號已驗收。

2026-12-12 使用工具 0.1.4 的實際更新引擎與既有教師授權，再次核對並套用原部署的 0.2.77。程式內容相同，工具省略內容上傳，實際建立 Google 第 15 版並更新原部署（第 14 → 15 版）。工作記錄與指定欄位的 API 查詢均確認第 15 版；剛完成時另一個讀回曾暫時回傳第 14 版，已另行核對。原網址、存取設定、OAuth 範圍及 9 個 Drive 項目比對一致，沒有重跑 Setup 或寫入課程。原教師視窗整頁重新整理後，登入、課程與 105% 縮放保留。這是同版本實際接續驗收，不是新的跨版本或首次登入測試。

實際開啟原網址時，Windows 已接受瀏覽器啟動請求，但預設 Chrome 的多帳號視窗轉到 /u/2 後顯示 Google「無法開啟檔案」；原教師無痕視窗則正常。當時須手動複製到單帳號視窗。此為歷史限制；工具 0.1.6 已改為按鈕直接開啟專用瀏覽器，不再要求手動複製。

[完整本次證據](../docs/releases/cloud-installer-v0.1.4-validation.json)。

# 0.1.3 歷史驗證（2026-12-11）

37 項自動測試通過，包含簽章、來源、截斷、離線、快取竄改與防降版，以及原部署更新／復原流程。Google API 使用替身；未重跑真人 Google 更新。完整結果見 [本版驗證](../docs/releases/v0.2.74-validation.json)。

以下為歷史紀錄，不當作 0.1.3 真人驗收。

# 雲端安裝與更新工具驗證紀錄

更新日期：2026-12-10（Asia/Taipei）。工具 0.1.2；內附雲端 0.2.73。最新本機測試與封裝核對結果見末節；其餘保留工具 0.1.0／0.1.1 的歷史紀錄，不代表本版重新進行 Google 線上驗收。

## 更新與資料保留

`npm test`：**29 通過、0 失敗**（2026-12-09 封裝前重跑）。

- 新增防護：未完成的私人安裝專案不能走一般更新，避免覆蓋初始化入口。
- 新增 Google 部署狀態延遲測試：只重讀已知版本，不重送部署更新；等待有上限，遇到他人修改立即停止。

- 更新使用同一 deploymentId 與原 `/exec`；保留執行身分、存取設定及額外客製來源。
- 加密備份失敗時不進行上傳；未發布草稿、非擁有者、其他人修改、缺少授權或殘留明文設定均停止。
- 上傳、建立版本、更新部署後回應丟失，接續時先核對已有結果，不建立第二個專案／版本／部署。
- 復原原程式版本時，不回溯更新後新增的課程資料。
- 更新引擎沒有寫入 Script Properties 或課程 Drive 檔案的 API；模擬狀態中的原設定、貼文與附件保持相同。

此組 Google API 使用測試替身，**不是線上課程備份還原或真實學生驗收**。

## 首次安裝

- 私人部署 → 匯入 Web OAuth → AES-GCM 密文設定 → 驗證安裝回條 → 同網址發布正式版本 → 移除 bootstrap。
- 錯誤／未完成回條不能切成公開部署。
- 另一項整合測試直接呼叫打包中的 `setupMyPadFromWizard_`，在模擬 Drive 建立 3 個正式資料項目及 1 個無秘密回條；讀回登入設定、資料夾／檔案與回條成功。重試沒有重建課程或資料夾。
- bootstrap 拒絕不同 Google 帳號與錯誤專案。

後續真實 Google 授權、安裝回條、教師登入、API 部署切換與測試課程保存已於 2026-12-09 完成，詳見下方紀錄；當時學生角色與程式復原待驗，現已補完，見末節。首次驗收請用獨立測試專案，不直接覆寫正式課程。

## OAuth 與 Windows 加密

- 真正建立 `127.0.0.1` 隨機埠 HTTP 服務，使用模擬 Google token 端點，驗證 PKCE、state、Host、錯誤 UTF-8 state、取消、逾時、缺少範圍與未驗證 Email。
- Windows 11 實際執行 Electron `safeStorage`：DPAPI 可用；虛構測試資料落盤不含明文；新 Vault 實例可解密讀回；原子覆寫後資料正確。
- 機密不進畫面摘要、Git、來源部署包或正常錯誤訊息。
- `npm audit --omit=dev` 回報 0 項依賴漏洞；這不等於第三方完整安全稽核。

## 安裝包與畫面

- NSIS x64 安裝包建置成功；目前未簽署 Windows 程式碼簽章。
- 本機執行安裝程式，退出碼 0；安裝至 `C:\Users\user\AppData\Local\Programs\MyPad Cloud Installer`。
- 建立桌面 `MyPad 雲端安裝與更新.lnk`，目標與工作目錄均指向新工具，不指向單機教學版。
- 由桌面捷徑實際啟動已安裝程式，確認首頁、版本、登入前禁用安裝／更新按鈕，以及「首次 Google 設定」頁正常顯示。
- 已比對安裝內的 7 個關鍵來源與封裝負載；最終交付安裝包另提供 SHA-256。最後的 OAuth 輸入防護補強有重新跑過全部 26 項測試與重新封裝。
- HTML 畫面測試另涵蓋帳號文字轉義、預設看板的一鍵更新按鈕、進度畫面。

初次封裝時尚未使用真實 Google 權杖或建立線上專案。以下另記錄後續線上驗收進度，不能將部分成功視為完整通過。

## 2026-12-08 真實 Google 驗收進度（歷史紀錄）

以下「尚未完成」描述 12 月 8 日當時狀態；12 月 9 日已完成的範圍與仍待驗收項目，請以下方最新結果為準。

- 已匯入 Google 下載的 Desktop OAuth JSON；重新啟動 Windows 工具後，設定仍能解密載入。
- 已確認個人 Apps Script API 存取、專案 Apps Script API、Drive API 均已啟用。
- 首次登入遇到 Google 403 access_denied：專案處於測試模式，測試使用者清單為空。教師親自加入自己的 Email 並儲存後，封鎖解除；已將此步驟移到工具主要指引，並補上排錯說明。
- 教師完成 Google 授權後，實際 loopback 頁面顯示「已連接 Google」，Windows 工具顯示已驗證的帳號並開放安裝按鈕。
- 工具已在該教師帳號建立「MyPad 雲端安裝更新實測 1208」獨立專案，完成正式來源上傳／讀回核對、版本 1 與私人部署，進入 `google-settings` 階段。
- 過程中另出現一筆同名但不同識別的測試工作；後續驗收固定使用第一筆，不以同名選取專案、不重複按「開始安裝」，也不刪除另一筆工作。兩筆均為獨立測試專案。
- 第一筆測試工作後續已完成 Web OAuth JSON 匯入、私人初始化授權與 Drive 保存回條。Google 部署 API 最初回傳舊版，稍後讀回已是版本 3、同一 `/exec` 與 `ANYONE_ANONYMOUS`；工具當時誤判為未完成，已加入有限次自動重讀修正。
- **尚未完成：** 正式看板登入、課程／附件基準、同網址更新及更新後資料保留。這些項目尚不可宣稱通過。
- 原正式看板未被本次安裝流程更新；尚未建立學生課程測試資料。

## 2026-12-09 重新設定後的驗收進度

- 使用者刪除前一 Cloud 專案的憑證後要求重新開始；舊工作紀錄保留，不將已刪除憑證視為仍可登入。
- 新電腦版 JSON 已匯入並完成教師登入；目前新 Cloud 專案與前一日不同。
- 工具曾因新 Cloud 專案未啟用 Apps Script API 而收到 403。畫面查核確認個人 API 存取已開啟，Drive API 已啟用；教師完成 Cloud Apps Script API 啟用後，接續既有失敗工作已成功建立獨立測試專案。
- 後續驗收固定接續工作識別前綴 `21d19859`，不重複建立新工作。新 Web OAuth JSON 的重新導向 URI 已核對與該工作完全一致，並透過已安裝工具的檔案選擇視窗實際匯入。
- 教師完成 Apps Script 本人授權後，首次回頁暫時仍顯示初始安裝內容；重新整理後已執行新版初始化，顯示「Google 設定已完成」。工具讀取真實 Drive 保存回條成功，自動移除初始化入口並完成正式發布。
- 2026-12-09 11:07（Asia/Taipei）以 Google API 獨立讀回確認：工作 `complete`、正式版本 3、部署 ID 與原 `/exec` 相同、執行身分 `USER_DEPLOYING`。正式登入頁可開啟，按一次登入即到 Google 選帳號頁。
- 已安裝程式的引擎、來源辨識、畫面及雲端負載均與修正版來源逐位元組相同；本次驗收後只補充說明文件並重新封裝，執行程式不變。
- 教師隨後完成看板登入；下節記錄本次課程／附件與同網址更新的實際結果。

## 2026-12-09 安裝與更新保存實測：通過本次範圍

本次使用獨立測試專案，未操作其他正式課程部署。教師在一般 Chrome 完成 Google 登入；私人安裝工作 `21d19859` 與更新工作 `89b12d3d` 均為 `complete`，沒有殘留錯誤。

| 查核項目 | 實際結果 |
| --- | --- |
| 安裝 | 真實 Drive 保存回條讀回成功，移除暫存初始化入口，正式發布版本 3。 |
| 更新前資料 | 建立「MyPad 雲端安裝更新保存實測 1209」，1 個欄位、1 篇「更新前保存基準 1209」，附件「ZIP還原_文字.txt」。重新整理後仍在。 |
| 一鍵更新 | 已安裝 Windows 工具執行「一鍵更新原看板」，更新前來源加密保存，Google 部署讀回版本 4。 |
| 網址與存取設定 | deploymentId、原 `/exec`、`USER_DEPLOYING` 與 `ANYONE_ANONYMOUS` 更新前後相同。 |
| 登入及教師權限 | 更新後重新整理仍顯示原教師姓名與 Email，可進入「我的看板」、建立看板及開啟管理選單。未要求重新匯入 Web JSON。 |
| 課程與貼文 | 「我的看板」仍有原始共學牆及測試課程，共 2 個；測試貼文標題、本文驗證字串、作者及投稿時間保留。 |
| 附件 | 從更新後看板下載成功，84 bytes，與更新前本機基準 SHA-256 相同。 |

附件 SHA-256：`D6B4A390BBBAEFD90091172A2087683C3C2F703100EC3E47D6C1FD7525F9DC17`。

本次的登入證據是**有效教師登入在更新與重新整理後保留**，未另外登出重走 Google 授權。更新引擎不讀寫 Script Properties；未為比對而匯出 OAuth 密鑰。本次使用相同 0.2.71 負載重新發布（來源雜湊相同，無須重傳相同來源），實際建立並切換 Google 部署版本 3 → 4；不代表跨版本資料遷移、全部檔案類型、學生操作或復原流程已完成線上實測。

## 當時後續驗收順序（已補完，見末節）

1. 已完成：Desktop OAuth 設定、API 啟用與工具登入。
2. 已完成：獨立專案私人安裝、Drive 回條及同網址正式發布。
3. 已完成：虛構課程／貼文／附件基準及下載完整性。
4. 已完成：同負載一鍵更新，核對 URL、有效教師登入、課程與附件；未更新其他正式專案。
5. 復原程式版本，確認更新後新增的課程資料仍保留。
6. 完成上述驗收後，才將此工具從測試版提升為正式發行。

## 2026-12-09 跨版本、學生角色與復原驗收：通過

使用同一個獨立專案；沒有更新其他正式課程。兩個真實成人 Google 帳號在一般 Chrome 分別擔任部署教師與學生角色。學生角色帳號本身是教師帳號，不能把本次記錄稱為未成年學生實測。

| 階段 | 實際證據 |
| --- | --- |
| 班級與學生 | 教師功能選單讀出測試課程六位數班級碼；學生已登入並加入，Drive 有 active member。學生新增「學生跨版本保存基準 1209」，教師審核後保存；重新整理不再要求加入。 |
| 舊版基準 | 從已發布且 SHA-256 核對的 0.2.70 ZIP 取得真正舊程式；僅在測試專案建立 Google 版本 5。與 0.2.71 的程式及 HTML 雜湊不同，授權範圍相同。 |
| 真正跨版本升級 | 已安裝工具按「一鍵更新原看板」，0.2.70 → 0.2.71，Google 版本 5 → 6；API 讀回來源雜湊與最新版相同。 |
| 升級後重整 | 師生身分保留，學生無教師管理控制，自己與老師貼文可見；課程 JSON 與升級前逐位元組相同。 |
| 新增復原基準 | 升級完成後，教師另外新增「升級後新增・復原仍須保留 1209」，使課程共有 3 篇貼文。 |
| 實際版本復原 | 工具「工作與版本復原」按最新更新工作「復原更新前版本」，顯示「已復原」。Google 6 → 5，程式 0.2.71 → 0.2.70；HEAD 與部署來源均符合舊版雜湊。 |
| 復原後課程 | 師生重新整理，3 篇貼文、原作者／時間／內容、學生資格與教師管理功能保留。復原前後課程 JSON SHA-256 完全相同；升級後新增貼文未消失。 |
| 學生附件 | 學生從原看板及復原後看板實際按附件下載；84 bytes 原文字檔，兩次均與原檔雜湊相同。 |
| 回到最新版 | 再次由工具一鍵更新至 0.2.71，Google 版本 5 → 7；師生重整後 3 篇貼文、有效登入、角色權限與班級資格仍在。API 核對 HEAD 與部署來源一致。 |
| 原始看板 | 獨立系統的另一個原始看板 JSON，前後 SHA-256 相同；沒有修改其他正式專案。 |

### 可複核摘要

- 升級前／0.2.70／升級後的 2 篇貼文課程 JSON：`51FC23370BEC50A4D392A25466A2D348390BACADC6D615CD2EABE1E9F15EAEC8`。
- 新增第 3 篇後，復原前／復原後 JSON：`7779B839DE502505B9AEDE9CB183C4DF9F3C3E1FDA4B2A356D75A0EB5346449B`。
- 回到最新版後課程 JSON 仍為上述雜湊；原始看板前後為 `4D6532F2D2F857673FBA823F25559EDB4B5EC5863DAC8BE457715145CD5510F5`。
- 學生下載文字附件 SHA-256：`D6B4A390BBBAEFD90091172A2087683C3C2F703100EC3E47D6C1FD7525F9DC17`。
- 所有階段沿用相同 deploymentId 與 /exec，執行身分 USER_DEPLOYING、存取 ANYONE_ANONYMOUS 不變。沒有重新匯入 Web JSON、初始化或改寫班級碼。
- 機密設定沒有為驗收匯出。引擎不讀寫 Script Properties；實際身分、班級資格與附件存取持續可用，作為保留設定的行為證據。

### 範圍與限制

本次通過的是 0.2.70 與 0.2.71 兩個真實版本之間的更新／復原及既有有效師生登入跨重整保留，並未在每次切版後登出重做 OAuth。其他版本的資料結構遷移、所有附件類型、其他學校政策都不能由此推定通過。此次沒有執行 250 人負載測試，也不承諾 5 秒同步。原始私人快照僅保留在本機，公開報告只提供去識別摘要與雜湊。

### 正式版 Windows 安裝檔查核

- 0.1.0 封裝前重新執行 29 項工具測試，全數通過。雲端及工具執行程式沿用上述實測來源，只更新正式版本號、說明及教材。
- 實際執行 0.1.0 NSIS 安裝檔更新已安裝 beta，退出碼 0。安裝前後 17 個加密設定／工作檔案 SHA-256 不變。
- 重開已安裝工具，畫面顯示「工具 0.1.0 · 雲端 0.2.71」，原 Google 帳號及原看板一鍵更新目標仍在，不必重匯 JSON。
- 已安裝 app.asar 的主程式、加密儲存、更新引擎、來源辨識、畫面程式與雲端負載，6 項均與來源逐位元組相同。
- 95 頁雙配色 HTML 已重建；新版第 93 頁與 HTML 指引經瀏覽器視覺查核，離線 ZIP 解包內容比對通過。

[去識別機器可讀驗收摘要](../docs/releases/cloud-installer-v0.1.0-acceptance.json)。公開下載與網站查核另存於 [發布核對紀錄](../docs/releases/cloud-installer-v0.1.0-publication.json)。

## 2026-12-09：工具 0.1.1 與雲端 0.2.72

2026-12-09 已在獨立 Google 看板實際更新 0.2.71 → 0.2.72（Google 版本 7 → 8），沿用原部署網址與存取設定。有效師生登入在重新整理後保留，原 3 篇貼文與文字附件仍可查看；另新增一篇公開連結與兩頁 PDF 測試貼文。Padlet 網站封面／標題／說明、另開分頁、PDF 第一頁縮圖、第二頁與 200% 放大、Esc 返回、60% 看板縮放及重新整理保留、主功能表第一項 QR 均已實測。沒有重跑 Setup 或變更 OAuth 設定。

- 工具更新引擎與 0.1.0 相同，內附負載改為 0.2.72；29 項工具測試通過。
- 已執行 0.1.1 Windows NSIS 安裝程式更新本機工具；安裝前後加密設定與工作檔案 SHA-256 全部相同。
- 初次 0.2.71 → 0.2.72 使用同一工具引擎的本機驗收程式。另在已安裝的 Windows 工具 0.1.1 按「一鍵更新原看板」，成功將同一份 0.2.72 程式發布為 Google 版本 9；API 讀回網址、存取設定與程式雜湊一致。這是同版本再次更新，沒有冒充另一個跨版本測試。舊版首次安裝／復原證據維持原歷史標示。
- 雙配色教材各 96 頁；第 94 頁說明縮圖、看板縮放與 QR 功能。

本次沿用有效師生登入，未重新登出授權；沒有重跑 250 人負載測試，不承諾 5 秒同步。網站若無公開預覽圖片、要求登入或拒絕讀取，仍使用名稱／類型卡；不保證所有網址、Office 格式或外部網站皆有縮圖。

## 0.1.2／雲端 0.2.73（2026-12-10）

更新固定負載與教學，不改更新引擎、授權與加密格式。重新執行 29 項模擬服務測試，核對 Windows 安裝包內三個正式檔案與 dist 相同。未執行安裝覆蓋、真人 Google 登入或線上部署；舊版證據維持歷史標示。ilovecoollin 測試依指示停止。
