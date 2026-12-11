# MyPad 雲端 v0.2.77 最終交付清單

雲端 v0.2.77（文件修訂 1）：看板底列改為透明，與標題區一同透出原背景；深色及照片背景沿用對比文字與陰影，保留底部操作留白。Windows 雲端工具維持 0.1.3，從簽章通道取得 0.2.77 後更新原部署。

| 資源 | 下載與說明 |
| --- | --- |
| GitHub | [coollinyoung/mypad](https://github.com/coollinyoung/mypad) |
| 正式 Release | [雲端 v0.2.77](https://github.com/coollinyoung/mypad/releases/tag/v0.2.77) |
| Windows 雲端安裝與更新工具 | [下載 0.1.3 EXE](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.3/MyPad-Cloud-Installer-0.1.3-x64.exe) |
| 教師部署包 | [MyPad-v0.2.77.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.77/MyPad-v0.2.77.zip) |
| 安裝指引 | [首次 Google 設定](https://coollinyoung.github.io/mypad/cloud-installer/) · [安裝與升級](https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md) |
| 研習首頁 | [觀看及下載](https://coollinyoung.github.io/mypad/) |
| 藍白簡報 | [觀看 97 頁簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) |
| 墨綠簡報 | [觀看 97 頁簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) |
| 完整離線包（文件修訂 1） | [下載 MyPad-Workshop-v0.2.77-docs-r1.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.77/MyPad-Workshop-v0.2.77-docs-r1.zip) |
| 離線包校驗 | [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.77/MyPad-Workshop-v0.2.77-docs-r1.zip.sha256) |
| 發布檔校驗 | [SHA256SUMS.txt](https://github.com/coollinyoung/mypad/releases/download/v0.2.77/SHA256SUMS.txt) |
| AI 接手提示詞 | [可整段複製](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF-PROMPT.md) |
| AI 工作交接手冊 | [維護與驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/AI-HANDOFF.md) |

## 更新原看板

工具 0.1.3 已發布 EXE 內附 0.2.74，先「檢查新版 → 下載並驗證」取得 0.2.77，再由原擁有者選原專案與原部署更新。保留原 /exec、登入設定、課程與附件，不重跑 Setup。下載不會自動切換部署；其他教師須自行選擇更新時間。

離線包解壓縮後開啟 START.html；它含說明與簡報，Windows EXE 及教師部署包另行下載。

## 本次驗收與範圍

本次雲端自動測試 715 項、Windows 雲端工具測試 37 項全部通過；註解基準 114 模組核對通過。隔離瀏覽器以 1920／390 寬度檢查預設、海洋、暮色、紋理、深色、照片及上傳圖片背景，共 14 個情境通過；雙配色簡報各 97 頁，第 95 頁同步透明底列教學。模擬與隔離測試不等同真人 Google 驗收。

2026-12-12 已由原教師本人完成 Google 登入驗收：原正式部署從實際讀回的 v0.2.72／Google 第 13 版更新至 v0.2.77／第 14 版，沿用原 /exec。部署更新後，原存取設定、OAuth 範圍及 9 個 Drive 項目（3 個資料夾、6 個檔案，含 3 份 board.json）的中繼資料與檔案雜湊比對一致；部署工具未寫入 Script Properties 或課程檔案、未重跑 Setup。登入後「我的看板」仍有 3 個課程，原驗收課程 4 篇貼文及文字／PDF 附件入口仍在；整頁重新整理後教師身分、內容與透明底列保留。正式頁面 footer 背景讀值為 rgba(0, 0, 0, 0)，已目視確認黃底連續透出。不同背景的 14 項檢查屬隔離測試；瀏覽器另完成黃底及既存綠底的唯讀檢查。

部署完成、尚未進行瀏覽器驗收時，9 個 Drive 項目完全一致。後續唯讀核對發現獨立學生驗收課程於 00:09 儲存了綠色背景 #d6e5d6；以 Google Drive 檢視器內容及更新前後 SHA-256 交叉比對，確認唯一差異為背景欄位、外觀操作紀錄與版本數，課程內容和學生名單不變，其餘 8 項完全一致。沒有覆蓋或復原這個背景設定。正式頁面另以已儲存的綠底重新整理驗收，背景與透明底列均保留。

ilovecoollin 測試維持刪除／停止；兩個單機版未改動。學生真人手機跨裝置與 250 人負載沒有重測，不得冒稱通過。

[驗收紀錄](releases/v0.2.77-validation.json) · [發布後公開下載核對](releases/v0.2.77-docs-r1-publication.json)。先前 v0.2.76 成人 Google 帳號擔任學生角色的加入課程結果保留於 [歷史報告](releases/v0.2.76-student-live.md)，不當成本次重測。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
