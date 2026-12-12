# MyPad 雲端版 v0.2.81 · Windows 雲端工具 0.1.10 · 文件修訂 1｜最終交付清單

2026-12-12 正式版。在「看板外觀」點選背景時，設定視窗不再用遮罩或陰影壓暗看板。視窗旁看到的顏色和亮度，關閉後保持一致。

開啟看板右上角的齒輪，選「看板外觀」，往下捲到「背景設定」。先選分類，再點縮圖。勾號表示目前選用的背景，等「已保存」出現後即可關閉。

內建 42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。照片包含留白較多的海面、雲朵與霧山。舊看板會沿用原背景。

切換分類只會瀏覽，點選縮圖才會套用並自動儲存，全班同步。滑鼠停留可看名稱。也可在「純色」自訂顏色、在「自訂」上傳圖片，或按「恢復預設背景」。

老師新增或編輯自己的貼文時，展開主題下方的「顯示時間」，依臺北時間設定「開始顯示」和「停止顯示」。開始留白就立即顯示，停止留白就持續顯示。

設定未來的開始時間後按「排程發布」。貼文到期會自動隱藏，原文、留言與附件都會保留。在原欄展開「排程與已到期」，按「編輯貼文」修改或清除時間，再按「儲存變更」。

在「看板外觀」點選佈景、字型或貼文寬度，畫面立即套用並自動儲存。可選黑體、明體、楷體或預設字型。標準欄寬為 230 像素，寬版為 340 像素。舊看板未設定時保留寬版。

在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。

教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。

## 下載與教學

- [GitHub](https://github.com/coollinyoung/mypad)
- [正式發布](https://github.com/coollinyoung/mypad/releases/tag/v0.2.81)
- [Windows 工具發布](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.10)
- [Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.10/MyPad-Cloud-Installer-0.1.10-x64.exe)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.81/MyPad-v0.2.81.zip)
- [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/)
- [110 款背景圖庫教學](https://github.com/coollinyoung/mypad/blob/main/docs/BACKGROUND-GALLERY.md)
- [貼文排程與看板外觀](https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md)
- [欄位顯示教學](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-99)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-99)
- [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.81/MyPad-Workshop-v0.2.81-docs-r1.zip)
- [下載校驗碼](https://github.com/coollinyoung/mypad/releases/download/v0.2.81/SHA256SUMS.txt)
- [AI 接手提示詞](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md)
- [工作交接手冊](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md)
- [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.81-publication.json)
- [本版驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.81-validation.json)

雙配色簡報共 101 頁，第 96 頁說明隱藏欄位，第 97–98 頁介紹貼文排程與看板外觀，第 99 頁示範背景圖庫。請先完整解壓縮離線包，再開啟 START.html。登入及外部下載仍需網路。

## 已經在使用 MyPad 的老師

使用 0.1.5 至 0.1.9 的老師可在 Windows 雲端工具選「軟體更新」→「檢查更新」，下載並驗證，下課後按「結束授課並更新」。工具重新開啟後，確認將新版套用至原有看板。0.1.4 或更舊工具請先用相同 Windows 帳號覆蓋安裝 0.1.10。沿用原部署與網址，不要重新建立或執行首次設定。其他老師的獨立部署需各自更新。

「開啟看板」沿用 MyPad 專用瀏覽器，避免多個 Google 帳號互相干擾。

## 本次確認範圍

雲端程式 735 項自動測試通過，Google 服務採模擬。Windows 工具另有 73 項通過。已比對工具 0.1.10 內含的 v0.2.81 程式。以 Chrome 離線預覽核對 110 款背景、照片與插畫載入、鍵盤操作及窄螢幕排版。兩套 101 頁簡報均已檢查圖庫教學頁。原 Google 部署從第 19 版更新至第 20 版，先備份並讀回核對。原網址、存取設定、授權範圍及 9 個 Drive 項目一致。原網址回應 HTTP 200，讀回頁面的腳本與樣式符合本版。未重做正式帳號互動或 Windows 實機自動升級。另以 Chrome 在本地預覽比對淺色、深色、漸層、紋理、照片和插畫。每種取樣 12,240 個像素，開關「看板外觀」前後均無色差。

學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
