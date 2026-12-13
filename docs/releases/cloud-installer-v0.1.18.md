# MyPad Windows 雲端工具 0.1.18｜AI 助教與批次發文

[完整離線說明包（文件修訂 2）](https://github.com/coollinyoung/mypad/releases/download/v0.2.87/MyPad-Workshop-v0.2.87-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.87/MyPad-Workshop-v0.2.87-docs-r2.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.87-docs-r2-publication.json)

本次只更新交接文件、教學與離線包，無須重新安裝或部署。原網址、登入設定、權限、課程與附件維持不變。 原程式發布的附件與校驗碼繼續保留。

開啟「設定」→「看板工具」→「AI 助教」。先選「匯入」→「載入範例」→「預覽貼文」。每批可編輯 1 至 20 篇，調整欄位、顏色、排程、圖釘與連結，再按「確認發布」。

使用 ChatGPT 或 Gemini 網頁可先複製提示詞，再匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

在「看板外觀」的「版面配置」選「地圖」。左側清單依欄位顯示貼文與縮圖。點清單會移到對應圖釘，點圖釘也會選取貼文。手機可從左下角展開清單。未設定地點的貼文集中在下方「未定位」區。

放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.18/MyPad-Cloud-Installer-0.1.18-x64.exe) · [安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.87/MyPad-v0.2.87.zip) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.87/MyPad-Workshop-v0.2.87-docs-r2.zip)

[師生首頁教學](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-HOME.md) · [藍白簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-47) · [墨綠簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-49) · [交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

教師、協同教師和學生每次登入雲端版都先到「我的看板」。從課程連結或班級 QR 碼登入也一樣。還沒加入課程時，請在首頁輸入六位班級代碼，再點選課程卡片。從文字雲登入時，請點選標示「文字雲活動」的卡片。

已登入時，主動點選課程、開啟指定連結或重新整理課程，會保留原目的地。清單讀取失敗可在首頁按「重新讀取」。嵌入展示頁不顯示私人課程清單。

## 更新原看板

已有看板的老師請在「軟體更新」確認原看板升到 v0.2.87，無須重跑首次設定。原網址、Google 授權、課程與附件保留。

0.1.5 以上工具請從「軟體更新」按「檢查更新」，下載並驗證後，下課時按「結束授課並更新」。若先安裝工具，重開後請再確認原看板版本。看板已是 v0.2.87 即可開啟，不必重複部署。0.1.4 或更舊工具請用同一 Windows 帳號覆蓋安裝。

## 驗收

雲端看板 767 項、Windows 工具 103 項自動化測試通過。Windows 工具 0.1.18 封裝內 26 個檔案核對一致，另以隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。未在原電腦覆蓋安裝 0.1.18。

以模擬教師在 Chrome 桌面與 390 像素窄螢幕驗證範例匯入、編輯、發布、整批撤回、API 送審、圖釘與排程，以及撤銷金鑰。模型回覆使用模擬資料，未使用付費模型或外部聊天帳號。另用原網址讀回的前端搭配模擬登入與資料測試，未在正式看板寫入測試貼文。

本次未用真人帳號重新授權登入。

原 Google 看板已從 v0.2.86（第 25 版）原址更新至 v0.2.87（第 26 版）。更新前核對加密備份。上傳回應中斷後，讀回確認內容與目標一致，接續原工作。原網址回應 HTTP 200，前端程式與樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。本機版 v1.0.33 與板橋國小版 v1.0.15 各自發布。

[驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.18-acceptance.md) · [公開下載校驗](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.87-docs-r1-publication.json)

更新清單使用 Ed25519 簽章。Windows EXE 未加上 Authenticode 簽章。

[SHA-256 校驗清單](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.18/SHA256SUMS.txt)

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
