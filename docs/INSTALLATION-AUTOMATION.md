> **v0.2.69 更新：** 本版改為 Apps Script＋Drive 直接入口。網頁、Google 登入回跳、分享與 QR 都使用教師自己的 /exec，不需 GitHub Pages、Cloudflare 或學校伺服器。Google OAuth 設定仍須完成；每個瀏覽器設定檔只登入一個 Google 帳號。不同學生可在不同電腦使用。 [最新安裝與轉換指引](GOOGLE-ONLY-ENTRY.md)。下方較早的實測與研究保留其歷史範圍；外部入口描述僅適用舊部署。

> **2026-12-09 交付更新：** 已提供 [Windows 雲端安裝與更新工具](https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.0)，內附雲端 0.2.71。首次必要 Google 設定後自動安裝，日後更新同一部署；[獨立專案實測](../cloud-installer/VALIDATION.md)已完成跨版本更新、學生角色投稿及版本復原，並發布工具 0.1.0 正式版。Google 授權、安全設定與政策限制不能省略。以下為 2026-12-07 的歷史可行性研究；「尚未提供」描述當時版本，不是目前狀態。

# 安裝流程簡化與授權後自動化研究

研究日期：2026-12-07。這份文件區分目前已提供的功能與下一階段方案，**v0.2.66 尚未提供全自動雲端部署器**。

## 結論

可以再簡化。建議把「老師同意這次安裝」與「程式執行安裝」分開：老師選擇帳號、完成 Google 授權並確認新專案後，安裝器自動上傳程式、建立版本與部署、產生入口及 QR。遇到 Google 本人驗證、授權或學校政策限制才暫停，不逐項詢問已同意的例行步驟。

但單純登入 Google 只代表身分已確認，不代表安裝器具有管理 Apps Script 或 Cloud 專案的權限。Google 的 Apps Script API 預設不能管理使用者的程式，使用者需要開啟 API 存取並授權安裝器。[Google：啟用與授權](https://developers.google.com/apps-script/api/how-tos/enable)

## 現有精靈已自動處理

- 從部署網址產生正確的公開入口及 OAuth 回跳網址，分享連結與 QR 沿用這份設定。
- 匯入 OAuth JSON 後帶入 client ID、Cloud 專案與數字專案編號。
- 產生安裝設定程式，套用後建立私人 Drive 根資料夾與看板子資料夾，保存並回讀檢查。
- 保存非密鑰進度，重新整理可接續。密鑰不放入安裝進度、公開網站或分送包。

教師目前仍需建立 Google 設定、貼入程式、執行設定與更新部署。這些步驟不能因研究確認 API 可行，就宣稱已在此版自動完成。

## 哪些操作可以改由官方 API 完成

| 操作 | 可行性與必要條件 |
| --- | --- |
| 建立 Apps Script 專案 | `projects.create`，需 `script.projects` 權限。[文件](https://developers.google.com/apps-script/api/reference/rest/v1/projects/create) |
| 上傳三個程式檔 | `projects.updateContent`。它會取代專案內容，升級時必須先備份並核對目標，不能只送修改的一個檔案。[文件](https://developers.google.com/apps-script/api/reference/rest/v1/projects/updateContent) |
| 建立版本與部署 | Apps Script API 支援版本及部署管理，部署需 `script.deployments`。成功後可取得入口，不必請老師複製長網址。[總覽](https://developers.google.com/apps-script/api/concepts)、[部署文件](https://developers.google.com/apps-script/api/reference/rest/v1/projects.deployments/create) |
| 啟用 Drive、Picker 等 API | Service Usage 支援啟用服務，需該 Cloud 專案的管理權限，不能只有基本登入。[文件](https://docs.cloud.google.com/service-usage/docs/enable-disable) |
| 建立限制用途的 Picker API key | API Keys API 支援建立與限制金鑰，需相應 Cloud 權限；建立是非同步作業，需等待完成。[文件](https://docs.cloud.google.com/api-keys/docs/create-manage-api-keys) |
| 執行初始化函式 | `scripts.run` 有額外限制：呼叫端與腳本須使用同一個標準 Cloud 專案，並部署為 API executable，不能直接套用在所有新建預設專案。[文件](https://developers.google.com/apps-script/api/how-tos/execute) |
| 登入品牌、OAuth 網頁用戶端、使用對象及驗證 | 本次查閱的官方流程仍指引在 Console 設定。未找到足以支援目前 MyPad 所需全部設定的公開通用 API；保留引導操作，不用非公開 Console 介面冒充穩定 API。[Cloud 專案設定](https://developers.google.com/apps-script/guides/cloud-platform-projects) |

API 可呼叫不等於每間學校都允許。組織政策、權限、配額、同意範圍及 Google 驗證仍適用。公開安裝器若請求敏感或受限制範圍，需依實際用途完成適用的驗證；發布應用程式本身不等於通過驗證。[Google OAuth 正式使用政策](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance)

## 建議下一版的使用流程

1. **選擇教師帳號**：使用系統瀏覽器進入 Google，密碼與驗證碼只交給 Google。
2. **同意安裝範圍**：清楚列出要建立的專案、保存位置、會使用的權限。新安裝預設建立新專案，不碰舊課程。
3. **一次自動執行**：上傳完整程式、驗證檔案、建立版本與部署。畫面顯示進度，重試沿用同一工作與專案。
4. **只處理必要 Google 步驟**：OAuth 用戶端、範圍與發布等沒有穩定自動化路徑的部分，直接帶到相應頁面，準備好可複製的值。完成後繼續。
5. **完成並開啟首頁**：取得正式入口與 QR，驗證教師身分和 Drive 保存後顯示成功。錯誤時保留進度，不冒報安裝完成。

這是建議設計，不是已完成的實測步數。未量測全新教師帳號的自動安裝時間，因此不承諾幾分鐘完成。

## 先做哪一條路

**建議先做「保留每位教師獨立部署的 API 安裝器」**。它能減少貼碼與更新版本的操作，維持目前資料歸屬。安裝器本身要有合法 OAuth 用戶端、必要範圍與權限說明；不能把密鑰塞進公開的 START.html。可採本機程式搭配適合桌面應用程式的 OAuth 流程，或有安全後端的網頁安裝器，先用另一個教師帳號端到端驗證。

**集中共用登入服務**可以進一步減少每位老師建立 OAuth 用戶端的步驟，但這是架構改變：需維運共用認證服務、處理故障與撤銷授權，並重新驗證 Drive、Picker、Classroom 的帳號隔離。此方案列為後續選項，不在這次註解與教材發行中改動。

純靜態 GitHub Pages 沒有可保密的後端，不能在 HTML 或公開 JavaScript 放入所有教師共用的 client secret。[Google Web Server OAuth 流程](https://developers.google.com/identity/protocols/oauth2/web-server)

## 自動化版本上線前的驗收

- 首次授權、拒絕授權、過期及撤銷都能正確停止或接續，不保存 token 到可下載進度。
- 授權後只建立使用者選定的專案。中斷或重試不重複建板、部署或產生金鑰。
- 更新先核對擁有者、專案與部署，保存原版本，可返回原部署版本。
- 完成後移除暫存含密鑰程式，紀錄遮蔽密鑰；不得把秘密留在公開版本或日誌。
- 新教師的 Drive 資料夾獨立且受限制；原教師的課程、附件與設定維持完整。
- Gmail 與學校帳號在一般 Chrome 登入、刷新、分享與 QR 均回到正確課程。

這份研究沒有替任何老師建立新 OAuth 憑證、增加 Cloud 權限或改動現有部署。
