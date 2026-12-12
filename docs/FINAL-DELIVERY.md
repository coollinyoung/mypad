# MyPad 雲端版 v0.2.78 · Windows 雲端工具 0.1.7 · 文件修訂 1｜最終交付清單

2026-12-12 正式版。在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。

教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。

## 下載與教學

- [GitHub](https://github.com/coollinyoung/mypad)
- [正式發布](https://github.com/coollinyoung/mypad/releases/tag/v0.2.78)
- [Windows 工具發布](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.7)
- [Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.7/MyPad-Cloud-Installer-0.1.7-x64.exe)
- [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.78/MyPad-v0.2.78.zip)
- [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/)
- [欄位顯示教學](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-96)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-96)
- [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.78/MyPad-Workshop-v0.2.78-docs-r1.zip)
- [下載校驗碼](https://github.com/coollinyoung/mypad/releases/download/v0.2.78/SHA256SUMS.txt)
- [AI 接手提示詞](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md)
- [工作交接手冊](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md)
- [本版驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.78-validation.json)

雙配色簡報共 98 頁，欄位教學在第 96 頁。請先完整解壓縮離線包，再開啟 START.html。登入及外部下載仍需網路。

## 已經在使用 MyPad 的老師

使用 0.1.5 或 0.1.6 的老師可在 Windows 雲端工具選「軟體更新」→「檢查更新」，下載並驗證，下課後按「結束授課並更新」。工具重新開啟後，確認將新版套用至原有看板。0.1.4 或更舊工具請先用相同 Windows 帳號覆蓋安裝 0.1.7。沿用原部署與網址，不要重新建立或執行首次設定。其他老師的獨立部署需各自更新。

「開啟看板」沿用 MyPad 專用瀏覽器，避免多個 Google 帳號互相干擾。

## 本次確認範圍

雲端程式 719 項自動測試通過，Google 服務採模擬。Windows 工具另有 73 項通過。已檢查封裝工具 0.1.7 內含 v0.2.78 程式，並在 Chrome 檢查欄位操作與兩套離線簡報。原 Google 部署由第 16 版更新至第 17 版，已先讀回核對加密的程式與設定備份。更新前後的 /exec 網址、存取設定、授權範圍和 9 個 Drive 項目比對一致。原網址回應 HTTP 200，已讀回新版頁面及欄位設定入口。未重做正式帳號互動驗收或 Windows 實機自動升級。

學生真人跨裝置測試依要求略過。ilovecoollin 測試維持停止。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
