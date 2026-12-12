# MyPad Windows 雲端工具 0.1.15｜移除看板白色訊息列

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.15/MyPad-Cloud-Installer-0.1.15-x64.exe) · [安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.84/MyPad-v0.2.84.zip) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.84/MyPad-Workshop-v0.2.84-docs-r1.zip)

[師生首頁教學](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-HOME.md) · [藍白簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-47) · [墨綠簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-49) · [交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md)

教師、協同教師和學生每次登入雲端版都先到「我的看板」。從課程連結或班級 QR 碼登入也一樣。還沒加入課程時，請在首頁輸入六位班級代碼，再點選課程卡片。從文字雲登入時，請點選標示「文字雲活動」的卡片。

已登入時，主動點選課程、開啟指定連結或重新整理課程，會保留原目的地。清單讀取失敗可在首頁按「重新讀取」。嵌入展示頁不顯示私人課程清單。

## 更新原看板

已有看板的老師請在「軟體更新」確認原看板升到 v0.2.84，無須重跑首次設定。原網址、Google 授權、課程與附件保留。

0.1.5 以上工具請從「軟體更新」按「檢查更新」，下載並驗證後，下課時按「結束授課並更新」。若先安裝工具，重開後請再確認原看板版本。看板已是 v0.2.84 即可開啟，不必重複部署。0.1.4 或更舊工具請用同一 Windows 帳號覆蓋安裝。

## 驗收

雲端看板 742 項、Windows 工具 103 項自動化測試通過。Windows 工具 0.1.15 封裝內 26 個檔案核對一致，另以隔離環境驗證登入取消、逾時、關閉視窗及舊更新工作核對。未在原電腦覆蓋安裝 0.1.15。

Chrome 模擬桌面和手機，切換設定及發布貼文後都未出現白色長條，貼文位置不變，重新整理後仍保留。剪貼簿失敗時可手動複製並關閉提示。

Chrome 以模擬 Google 帳號測試 7 組情境，建置版及從原網址讀回的前端程式均通過。涵蓋教師、協同教師、學生、新舊帳號切換、清單重試、手動驗證碼、加入課程、選課與重新整理。兩個文字雲活動並存時，能接回指定活動。這次沒有用真人帳號重新授權登入。

原 Google 看板已從 v0.2.83（第 22 版）原址更新至 v0.2.84（第 23 版）。更新前已核對加密程式備份。首次回讀時編輯器與部署版本尚未一致，再次唯讀核對時，正式程式與已簽署的更新內容相符。原網址回應 HTTP 200，前端程式及樣式符合建置結果。網址、存取權限、授權範圍及 9 個 Drive 項目的清單、檔案資訊與可用校驗碼均保留。

學生真人跨裝置測試仍略過，ilovecoollin 測試維持停止。本機版 v1.0.30 與板橋國小版 v1.0.12 各自發布。

[AI 接手提示詞](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md) · [工作交接手冊](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md) · [驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.15-acceptance.md) · [公開下載校驗](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.84-docs-r1-publication.json)

更新清單使用 Ed25519 簽章。Windows EXE 未加上 Authenticode 簽章。

[SHA-256 校驗清單](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.15/SHA256SUMS.txt)

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
