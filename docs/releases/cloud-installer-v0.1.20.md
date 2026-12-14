# MyPad 雲端安裝與更新工具 0.1.20（內附 v0.2.89）｜AI 助教建立欄位與貼文

## 文件修訂 2（2026-12-14）

文件修訂 2 收錄驗收紀錄及程式正式發布後的公開下載驗收紀錄。保留原網址與資料，無須重新安裝或部署。解壓後開啟 START.html。

[完整離線說明包（文件修訂 2）](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r2-publication.json)

程式發布時的驗收已另行存檔。看板 9 個、Windows 工具 10 個，共 19 個正式附件均已匿名下載並核對 SHA-256。另核對 8 項 GitHub Pages 資源、9 份 GitHub 原文，並在 main 核對 39 份相關檔案。教師部署包有 34 個檔案，3 個部署檔與簽章內容一致。文件修訂 1 的離線包共 176 個檔案，175 筆清單校驗通過，174 份對應 Git 檔案一致。[查閱程式發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

在「設定」→「看板工具」→「AI 助教」選「欄位與貼文」，輸入欄位數、貼文總篇數及教學需求。也可選「只建欄位」或「只寫貼文」。

免金鑰練習可選「匯入」→「欄位與貼文範例」→「預覽貼文」。先改欄名、調整貼文歸屬，再按「確認發布」或「確認建立」。

同名可見欄位會沿用，隱藏欄位受保護。每批最多 20 篇，每個看板合計最多 50 欄。復原時貼文移至回收桶，只封存本批新建且未被修改、沒有其他貼文的欄位。

[AI 助教操作與 API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

## 下載與更新

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.20/MyPad-Cloud-Installer-0.1.20-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-v0.2.89.zip) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip) · [校驗碼](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r2.zip.sha256) · [發布後回讀紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

在「軟體更新」檢查並下載，下課後按「結束授課並更新」。工具升級後再確認原看板版本。已是 v0.2.89 的看板重新整理即可。0.1.4 或更舊的工具請用原 Windows 帳號覆蓋安裝。沿用原部署與資料，免重新設定。

## 本版驗收

雲端看板 774 項、Windows 工具 103 項自動化測試通過，合計 877 項，零失敗。工具封裝內 26 個檔案核對一致。隔離環境已驗證登入取消、逾時、關閉視窗及舊更新工作核對。

AI 助教支援建立空欄、批次建立欄位與貼文及沿用原有欄位。已驗證預覽與欄位分配、同名欄位沿用、隱藏欄位保護、送審與直接發布權限、批次操作與撤回保護。外部模型使用模擬回應。

原 Google 看板已從 v0.2.88（第 27 版）原址更新至 v0.2.89（第 28 版）。更新前讀回並驗證加密備份。上傳回應中斷後，先核對雲端內容與目標一致，再接續原工作。原網址回應 HTTP 200，前端程式、樣式及 AI 新選項均核對通過。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。未使用真人 ChatGPT、Gemini 帳號或付費模型。Windows 安裝檔未加 Authenticode 簽章，線上更新清單另有數位簽章。

Windows 安裝程式 MyPad-Cloud-Installer-0.1.20-x64.exe 共 127595560 bytes，SHA-256 為 280bfd18f84c24c60b53a5045e7f7c9cb0ae5c1939cca6d2e02c57fdf69d0794。Windows EXE 未加 Authenticode 簽章。看板與工具更新清單均使用 Ed25519 簽章。


[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.20-validation.json) · [工具實測](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.20-acceptance.md) · [公開下載紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
