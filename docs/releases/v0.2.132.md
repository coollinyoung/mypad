# MyPad 雲端版 v0.2.132（工具 0.1.64） · 文件修訂 2

本次只更新說明與離線教材。已使用雲端 v0.2.132 和工具 0.1.64 的老師可沿用原網址與資料，無須重裝或重新部署。原安裝程式和教師部署包保持不變，請以修訂 2 的外附操作說明為準。

一般附件每檔上限 100 MiB，MP4、MP3 每檔上限 1 GiB。每篇貼文的附件合計最多 1 GiB，整份課程分享包的附件和看板背景合計最多 3 GiB。請依清單中的檔案大小加總，勿以壓縮後的 ZIP 大小判斷。

[更新步驟](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-Cloud-Offline-v0.2.132-docs-r2.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-Cloud-Offline-v0.2.132-docs-r2.zip.sha256) · [工具操作說明 HTML](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.64/MyPad-Cloud-Installer-Guide-docs-r2.html) · [文件修訂 2 驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.132-docs-r2-publication.json)

## 畫筆與共作白板九種工具統一紫色指標

在畫筆或共作白板上，畫筆、螢光筆、步驟、直線、箭頭、圖形、蓋章、橡皮擦和框選擦除都使用紫色箭頭。

用箭頭尖端對準要畫、蓋章或擦除的位置。移動畫面時顯示手型，移動底圖時保留移動指標，切回繪圖工具就恢復紫色箭頭。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 安裝與更新

先在原 Windows 電腦開啟「軟體更新」，按「檢查更新」。若有工具更新，請先下載，通過驗證後於下課時確認安裝。重開工具，用原 Google 帳號核對原專案、部署 ID 和 /exec 網址，再檢查原看板的實際版本。

以通過簽章驗證的更新清單為準。看板同版免部署，只有原看板較舊時才下載並驗證，於下課後按「結束授課並更新」。版本較新、無法讀取、網址不符或驗證失敗時請停止，勿降版、建立新部署或重跑首次設定。

下載後請先比對 SHA-256。離線包可在無網路時解壓與安裝，登入及使用 Google 服務需要網路。Windows 更新清單有數位簽章，安裝程式未加上 Authenticode 簽章。

## 原程式發布前驗收

992 項自動測試通過。兩面畫布九種工具的紫色箭頭在 Chrome 與 WebKit 通過切換、點選中心、拖曳起點、手型切換、唯讀與平移後 10%、100%、600% 座標驗證。登入帳號與 Google Drive 上下對齊，長信箱、切換身分與登出通過隔離驗證。直線拖曳、框選擦除及共作同步通過。畫筆及共作白板 12 種幾何、7 種文具圖形，點放、拖曳、同步與還原通過隔離驗證。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

## 下載與教學

- [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.132)
- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.64/MyPad-Cloud-Installer-0.1.64-x64.exe)
- [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-Cloud-Offline-v0.2.132-docs-r2.zip)
- [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-Cloud-Offline-v0.2.132-docs-r2.zip.sha256)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-v0.2.132.zip)
- [教師包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-v0.2.132.zip.sha256)
- [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-Workshop-v0.2.132-docs-r2.zip)
- [教學包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.132/MyPad-Workshop-v0.2.132-docs-r2.zip.sha256)
- [研習網站](https://coollinyoung.github.io/mypad/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.64/MyPad-Cloud-Workshop-HTML-docs-r2.zip)
- [簡報 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.64/MyPad-Cloud-Workshop-HTML-docs-r2.zip.sha256)
- [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md)
- [協同教師與授權](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)
- [原程式發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.132-docs-r1-publication.json)
