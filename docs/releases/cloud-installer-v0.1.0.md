# MyPad 雲端安裝與更新工具 0.1.0 正式版

發布日期：2026-12-09（Asia/Taipei）。Windows 11 x64，內附 MyPad 雲端 0.2.71。這是管理 Apps Script＋Drive 的工具，與 mypad-standalone 單機教學版不同。

## 下載與使用

- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.0/MyPad-Cloud-Installer-0.1.0-x64.exe)
- [Release 與 SHA-256 校驗檔](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.0)
- [圖文安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/)
- [藍白簡報第 86 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-86) · [墨綠簡報第 86 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-86)
- [雙配色離線簡報與工具說明 ZIP](https://coollinyoung.github.io/mypad/downloads/MyPad-Teacher-Workshop-RealScreenshots.zip)

下載 EXE 後安裝，開啟桌面「MyPad 雲端安裝與更新」。首次依「首次 Google 設定」完成 API、電腦版 OAuth JSON 及本人授權。新安裝另需 Web OAuth JSON 與私人安裝頁授權，其餘建立、上傳、核對及發布自動完成。

已有看板的老師選原專案與正式部署，後續按「一鍵更新原看板」。網址、登入設定與課程沿用；教師電腦可關閉，學生仍直接使用 Google 看板。已裝 beta 的老師可安裝本版更新工具，本機加密工作記錄保留。

## 正式版驗收

使用獨立專案及兩個真實成人 Google 帳號，分別擔任教師與學生角色。本次沒有更新其他正式課程。

| 項目 | 結果 |
| --- | --- |
| 學生角色 | 登入、班級碼加入、投稿、教師審核與重新整理保留通過。 |
| 真正跨版本更新 | 0.2.70 → 0.2.71，Google 部署版本 5 → 6，來源檔確實不同。 |
| 版本復原 | 0.2.71 → 0.2.70，Google 6 → 5，工具顯示「已復原」。 |
| 復原後新資料 | 升級後新增的第 3 篇貼文仍保留，課程 JSON 復原前後逐位元組相同。 |
| 附件 | 學生從復原看板下載 84 bytes 文字附件，SHA-256 與原檔相同。 |
| 最終狀態 | 再更新回 0.2.71（Google 版本 7），師生登入、三篇貼文及權限保留。 |
| 原網址與設定 | 全程相同 deploymentId、/exec、執行身分與存取設定；未重匯 Web JSON 或初始化。 |
| 自動檢查 | 29 項工具測試通過；包含 API 模擬故障及接續防護，與上述真實 Google 驗收分別記錄。 |

詳細步驟與雜湊見 [驗證紀錄](../../cloud-installer/VALIDATION.md)。本版沿用已驗收的執行程式與雲端負載，更新正式版本號、文件及教材。

## 使用範圍

- 本次學生角色由成人教師帳號擔任，非真實在學學生驗收；確認的是有效登入跨更新／重新整理保留，未在每個版本都登出重做 Google OAuth。
- 實測限 0.2.70／0.2.71 與一個文字附件，不代表其他版本資料遷移、全部檔案類型或所有學校政策皆通過。
- 工具內附固定雲端負載；日後先安裝新版工具，再更新原看板。Google 必要設定、到期重新授權與組織限制仍適用。
- 程式復原不回溯學生作品；本機加密程式備份不等於完整課程備份。更新時不要同步用其他工具修改相同專案。
- 新安裝預設不啟用 Picker／Classroom，之後可選配；更新保留原選配設定。手動教師 ZIP 部署方式仍保留。
- Windows 安裝檔尚未簽署程式碼簽章，請由本 Release 下載並比對 SHA-256。
- 本次未重跑 250 人負載，不承諾 5 秒同步，沿用 [歷史同步限制](../WORD-CLOUD-RELIABILITY.md)。
