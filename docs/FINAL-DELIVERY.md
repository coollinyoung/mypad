# MyPad 雲端 v0.2.77 最終交付清單

雲端 v0.2.77（文件修訂 6），Windows 雲端工具 0.1.6：改為「檢查更新 → 下載更新 → 結束授課並更新 → 開啟看板」。Windows 工具與雲端看板共用更新頁；首次安裝／更換看板獨立放在功能表。原網址、Google 登入設定、課程及附件保留。

| 資源 | 下載與說明 |
| --- | --- |
| GitHub | [coollinyoung/mypad](https://github.com/coollinyoung/mypad) |
| 正式 Release | [雲端 v0.2.77](https://github.com/coollinyoung/mypad/releases/tag/v0.2.77) |
| Windows 雲端安裝與更新工具 | [下載 0.1.6 EXE](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.6/MyPad-Cloud-Installer-0.1.6-x64.exe) |
| 教師部署包 | [MyPad-v0.2.77.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.77/MyPad-v0.2.77.zip) |
| 安裝指引 | [首次 Google 設定](https://coollinyoung.github.io/mypad/cloud-installer/) · [安裝與升級](https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md) |
| 研習首頁 | [觀看及下載](https://coollinyoung.github.io/mypad/) |
| 藍白簡報 | [觀看 97 頁簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) |
| 墨綠簡報 | [觀看 97 頁簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) |
| 完整離線包（文件修訂 6） | [下載 MyPad-Workshop-v0.2.77-docs-r6.zip](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.6/MyPad-Workshop-v0.2.77-docs-r6.zip) |
| 離線包校驗 | [SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.6/MyPad-Workshop-v0.2.77-docs-r6.zip.sha256) |
| 雲端程式發布檔校驗 | [SHA256SUMS.txt](https://github.com/coollinyoung/mypad/releases/download/v0.2.77/SHA256SUMS.txt) |
| AI 接手提示詞 | [可整段複製](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md) |
| AI 工作交接手冊 | [維護與驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md) |

工具 0.1.5 可直接從「軟體更新」升級至 0.1.6；0.1.4 或更舊工具首次須覆蓋安裝 0.1.6，保留原 Windows 使用者與加密設定。之後在「軟體更新」按「檢查更新」，有新版時下載並驗證，再於下課時按「結束授課並更新」。需要升級工具時會先備份加密授權、啟動安裝並重新開啟工具，自動接續檢查看板；看板有新版時再確認套用。雲端程式已備妥則免重複下載。

文件修訂 6 完整收錄上次提示詞與工具 0.1.6 正式升級驗收，修正交接手冊過期敘述。修訂 5 固定附件保留，程式與 EXE 不重發。[本次文件說明](releases/v0.2.77-docs-r6.md) · [離線包公開核對](releases/v0.2.77-docs-r6-publication.json)。

2026-12-12 已從正式安裝的工具 0.1.5 介面完成檢查、下載、確認安裝及自動重開為 0.1.6（EXE 0.1.6.0）；25 份加密授權、設定與工作紀錄及更新前備份逐檔一致，原網址、教師帳號及看板 v0.2.77 保留。更新後按鈕正常開啟專用 Chrome 的原 MyPad 登入頁，沒有人工啟動安裝程式或手動貼網址。

教師本人 Google 登入、原 3 個看板（貼文數 0／4／1）及重新整理保留教師身分，已在隔離設定副本完成；正式安裝工具的新專用瀏覽器資料夾僅驗收到登入頁，本次沒有在該資料夾再次完成真人登入。MyPad 關閉分頁後可能仍需按「使用 Google 登入」，不承諾永久免登入。

## 更新原看板

工具 0.1.6 內附 0.2.77；0.1.5 可直接線上升級，0.1.4 或更舊版先覆蓋安裝，之後從「軟體更新」檢查、下載及更新工具與原看板。保留原 /exec、登入設定、課程與附件，不重跑 Setup。下載不會自動切換部署；其他教師須自行選擇更新時間。

離線包解壓縮後開啟 START.html；它含說明與簡報，Windows EXE 及教師部署包另行下載。

修訂 3 校正 Google 最終部署版號為第 15 版；工具 EXE 與資料保留規則不變。

本次 73 項測試通過；已在隔離設定副本從工具按鈕開啟原 Google 看板登入頁，重新整理與關閉重開正常。教師本人已完成登入，原 3 個看板及貼文數保留，重整後仍為教師身分。關閉分頁後可能需按「使用 Google 登入」，接續後仍可正常進入原看板。[工具 0.1.6 驗收與限制](releases/cloud-installer-v0.1.6.md) · [發布後公開下載核對](releases/cloud-installer-v0.1.6-publication.json)。

## 歷史工具 0.1.4 驗收

Windows 實際覆蓋安裝 0.1.1 → 0.1.4，退出碼 0；原 24 個加密設定與工作檔案 SHA-256 全部相同。已安裝程式實際啟動，顯示原教師帳號、原部署網址、工具 0.1.4／雲端 0.2.77，「檢查新版」完成後按鈕恢復可用。這是目前這台 Windows 的結果，沒有冒稱第二台電腦或全新帳號已驗收。

2026-12-12 使用工具 0.1.4 的實際更新引擎與既有教師授權，再次核對並套用原部署的 0.2.77。程式內容相同，工具省略內容上傳，實際建立 Google 第 15 版並更新原部署（第 14 → 15 版）。工作記錄與指定欄位的 API 查詢均確認第 15 版；剛完成時另一個讀回曾暫時回傳第 14 版，已另行核對。原網址、存取設定、OAuth 範圍及 9 個 Drive 項目比對一致，沒有重跑 Setup 或寫入課程。原教師視窗整頁重新整理後，登入、課程與 105% 縮放保留。這是同版本實際接續驗收，不是新的跨版本或首次登入測試。

實際開啟原網址時，Windows 已接受瀏覽器啟動請求，但預設 Chrome 的多帳號視窗轉到 /u/2 後顯示 Google「無法開啟檔案」；原教師無痕視窗則正常。當時須手動複製到單帳號視窗。此為歷史限制；工具 0.1.6 已改為按鈕直接開啟專用瀏覽器，不再要求手動複製。

[工具驗收紀錄](releases/cloud-installer-v0.1.4-validation.json) · [發布後公開下載核對](releases/cloud-installer-v0.1.4-publication.json)

## 先前底列驗收與範圍

先前 v0.2.77 底列發布時，雲端自動測試 715 項、Windows 雲端工具測試 37 項全部通過；註解基準 114 模組核對通過。隔離瀏覽器以 1920／390 寬度檢查預設、海洋、暮色、紋理、深色、照片及上傳圖片背景，共 14 個情境通過；雙配色簡報各 97 頁，第 95 頁同步透明底列教學。模擬與隔離測試不等同真人 Google 驗收。

2026-12-12 已由原教師本人完成 Google 登入驗收：原正式部署從實際讀回的 v0.2.72／Google 第 13 版更新至 v0.2.77／第 14 版，沿用原 /exec。部署更新後，原存取設定、OAuth 範圍及 9 個 Drive 項目（3 個資料夾、6 個檔案，含 3 份 board.json）的中繼資料與檔案雜湊比對一致；部署工具未寫入 Script Properties 或課程檔案、未重跑 Setup。登入後「我的看板」仍有 3 個課程，原驗收課程 4 篇貼文及文字／PDF 附件入口仍在；整頁重新整理後教師身分、內容與透明底列保留。正式頁面 footer 背景讀值為 rgba(0, 0, 0, 0)，已目視確認黃底連續透出。不同背景的 14 項檢查屬隔離測試；瀏覽器另完成黃底及既存綠底的唯讀檢查。

部署完成、尚未進行瀏覽器驗收時，9 個 Drive 項目完全一致。後續唯讀核對發現獨立學生驗收課程於 00:09 儲存了綠色背景 #d6e5d6；以 Google Drive 檢視器內容及更新前後 SHA-256 交叉比對，確認唯一差異為背景欄位、外觀操作紀錄與版本數，課程內容和學生名單不變，其餘 8 項完全一致。沒有覆蓋或復原這個背景設定。正式頁面另以已儲存的綠底重新整理驗收，背景與透明底列均保留。

ilovecoollin 測試維持刪除／停止；兩個單機版未改動。學生真人手機跨裝置與 250 人負載沒有重測，不得冒稱通過。

[驗收紀錄](releases/v0.2.77-validation.json) · [發布後公開下載核對](releases/v0.2.77-docs-r1-publication.json)。先前 v0.2.76 成人 Google 帳號擔任學生角色的加入課程結果保留於 [歷史報告](releases/v0.2.76-student-live.md)，不當成本次重測。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
