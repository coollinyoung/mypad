# 雲端程式線上更新

雲端 v0.2.74／Windows 雲端工具 0.1.3 起，工具能透過網路取得後續雲端程式，不必每次為了換雲端版本重新下載 Windows 工具。這是 Windows 工具內的操作；目前不在看板內直接執行自我更新。

## 老師操作

1. 初次安裝工具 0.1.3，沿用原本已匯入的電腦版 OAuth 設定及 Google 授權。
2. 按「檢查新版」。如果有新版，按「下載並驗證」。下載不會改動正式看板。
3. 選擇方便更新的時間，以原部署擁有者登入，選原專案與正式部署，按「備份並更新原看板」。之後可用「一鍵更新原看板」。
4. 工具先加密保存原程式與部署設定，再上傳、建立版本並更新相同部署 ID。學生不必更換網址；工具不會強迫學生重新整理。
5. 中斷時從「工作與版本復原」接續；需要回到舊程式時使用該工作的「復原更新前版本」。

工具 0.1.3 的既有安裝檔內附 0.2.74；請先「檢查新版／下載並驗證」取得雲端 0.2.77，再更新原看板。若將來新版需要不同授權或較新的 Windows 工具，會停止並提示必要設定，不會自行擴大權限。

## 保留與備份範圍

- 原部署 ID、`/exec` 網址及存取設定保持不變。
- 更新不讀寫既有 Script Properties、Google 登入設定或課程 Drive 檔案，不重跑 Setup。
- 本機加密備份是**程式與部署設定備份**，不等於完整課程 ZIP 備份；需要課程備份時請另行匯出。
- 復原只切回程式與編輯器來源，不刪除更新後新增的課程作品。
- 偵測到未發布草稿、其他人同時修改、備份失敗、新增權限或正式看板版本較新時停止更新。
- 已開始的工作固定使用當時的版本，下載其他版本不會改掉正在進行的安裝。重開工具後快取須再次通過簽章與雜湊核對。

## 維護者發布

唯一更新來源是 `https://coollinyoung.github.io/mypad/updates/stable.json`；程式負載限定此倉庫的固定版本 Release。下載沒有 Google token 或個人資料，使用 Ed25519 簽章及 SHA-256 核對。Apps Script 與學生登入仍使用教師自己的 Google 網址。

1. 更新版本及來源，執行根目錄建置與測試，再 `npm run prepare:bundle --prefix cloud-installer`。
2. `node tools/sign-cloud-update.mjs` 產生公開負載及簽章清單。私鑰由 `MYPAD_CLOUD_SIGNING_KEY` 指定，原機預設位於忽略的 `artifacts/cloud-update-signing-key.pem`；私鑰需另外安全保存，不能上傳 GitHub、離線包或安裝檔。
3. 發布固定版本的 `MyPad-Cloud-Bundle-版本.json`，匿名下載核對後，才把產生的 `stable.json` 放進 `docs/updates/` 並發布 Pages。
4. 以工具核對公開更新清單。不要覆蓋已發布的固定版本附件；私鑰遺失時需發布含新公鑰的 Windows 工具，不能靜默替換信任根。

程式位置：`cloud-installer/lib/online-bundles.mjs`、`lib/update-key.mjs`、`desktop/main.cjs`、`ui/`。既有部署引擎在 `lib/engine.mjs`。

工具 0.1.3 初次發布測試包含模擬 Google 服務與真實本機檔案下載／快取驗證。雲端 v0.2.77 已另行完成原部署更新、原教師登入、透明底列與資料保存核對，見 [本版驗收](releases/v0.2.77-validation.json)。學生真人手機與新安裝未在本次重測；ilovecoollin 測試仍停止。

MyPad由板橋國小 楊凱文製作<br>
[Email:coollinyoung@gmail.com](mailto:coollinyoung@gmail.com)
