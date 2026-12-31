# MyPad 雲端版 v0.2.144（Windows 工具 v0.1.77）

## 第三階段課堂教學與學習回饋

[安裝檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.77/MyPad-Cloud-Installer-0.1.77-x64.exe) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.144/MyPad-Cloud-Offline-v0.2.144.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.144/MyPad-Cloud-Offline-v0.2.144.zip.sha256)

1. **備課**　建立「我的觀察」「小組推論」「我想再問」三欄。在「教學階段」選「課前準備」。若要分組，先在學生分組中指定組員及對應討論欄。
2. **獨立作答**　選「學生作答」，再到「作品公開與分組」設定「我的觀察」。選「同欄先交再看」，學生交出通過審核的作品後才能看該欄其他學生的內容。教師教材仍可見。若原本有審核、隱藏或時間限制，仍然有效。定時公開使用臺北時間。
3. **設倒數**　在「課堂倒數」選「投稿」，按「3 分鐘」。也能選留言與按讚、投票、白板、同儕互評或離堂回饋。剩 30 秒會變色，提示音依裝置播放權限而定。到期後先保留草稿。老師可延長 1 分鐘或按「解除倒數限制」。暫停倒數時仍可作答。
4. **追蹤進度**　在「全班進度」點選欄位，查看完成率、待審及未交學生。點座號欄可填寫，點作品標題可定位，按「提醒未完成者」會在學生看板顯示提醒。投影時選「匿名投影」，結束投影後可匯出 Excel。近期連線反映兩分鐘內看板回應，不能作為出缺席證明。
5. **小組與分享**　選「小組討論」，確認受限欄位已指定組別。學生可看自己的討論欄及共用欄。「公開各組成果」解除小組閱讀限制，原有分組投稿規則仍保留。若要評閱同學作品，先建立互評任務，在「教學階段」選擇任務再按「同儕互評」。
6. **退回與重交**　選學生作品，填寫退回原因與具體建議，按「私下退回給作者」。學生按「修改並重交」，在原欄編輯後送出。老師可對照文字及時間，視需要先核准，開啟「AI 重新評量」，最後確認 1 至 10 分。原先未保存的舊稿無法回溯。
7. **收課**　開啟匿名或記名「離堂回饋」。學生填寫所學、疑惑、理解程度及提問。匿名模式分開保存完成名單和無署名答案，仍應提醒學生不要在回答中填入個資。教師可檢視歷次回饋。使用「AI 下堂課建議」前，請先設定本分頁共用金鑰並自行摘要概念。確認後才會把摘要和理解度統計送到所選服務，可能產生費用。最後選「課程結束」並備份。

請先備份，在原電腦更新 Windows 雲端安裝工具至 v0.1.77。用原教師帳號核對部署 ID，下課後選「結束授課並更新」，重新整理原網址。實際 Google 部署與 250 人負載另測。

真人登入、真實 Google Drive 備份還原、外部 AI 服務、校內網路、實體手機與多人負載仍待補測。自動測試採合成資料。

## 自動驗收

自動測試 1078 項通過，另完成 15 次 iPhone WebKit 模擬。其中看板 957 項、Windows 雲端工具 121 項。首次比對時仍是前版清單，套用本版兩份簽署清單後整組重跑通過。Google 服務採模擬回應。

以合成資料在 Chromium 與行動版 WebKit 檢查進度、匿名投影、Excel、先交再看、階段切換與復原、退回重交、倒數及離堂回饋。另以 100 名合成學生依序檢查定時公開、截止後延長、匿名回饋去重與讀取隔離。這些檢查不代表多人實機同時上線。

---

# 前版驗收與持續適用的限制

# MyPad 雲端版 v0.2.143（Windows 工具 v0.1.76）

## 課堂操作 B01–B06

[安裝檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.76/MyPad-Cloud-Installer-0.1.76-x64.exe) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.143/MyPad-Cloud-Offline-v0.2.143.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.143/MyPad-Cloud-Offline-v0.2.143.zip.sha256)

- 備課時開啟「齒輪 → 看板工具 → 上課前檢查」。用另一台裝置掃碼進入教室，再發給全班。複製診斷結果時會移除識別資訊。
- 匯入備份前核對看板、貼文、留言和附件。單板匯入會新增副本，教師完整課程 ZIP 不含 AI 評量紀錄。整機還原會取代目前資料，確認前請先另存備份。
- 協同教師可各自復原筆畫。若斷線，請保留原分頁，重連後等筆畫儲存完成再離開。
- 在「AI 共用金鑰」選擇模型，按「測試 API 連線」。確認後才會傳送不含學生資料的短文，服務商可能計費。全班評量前請核對預估請求次數。
- 在「看板工具」選擇基礎、教學或進階模式，以星號收藏，再拖曳或按上下移動排序。偏好依教師和看板分開保存。

文字雲會顯示待保存的答案數，學生送出後請等候確認，無須重複送出。請先備份，在原電腦更新 Windows 雲端安裝工具至 v0.1.76。用原教師帳號核對部署 ID，下課後選「結束授課並更新」，重新整理原網址。實際 Google 部署與 250 人負載另測。

真人登入、真實 Google Drive 備份還原、外部 AI 服務、校內網路、實體手機與多人負載仍待補測。自動測試採合成資料。

## 自動驗收

自動測試 1063 項通過，另完成 15 次 iPhone WebKit 模擬。其中看板 942 項、Windows 雲端工具 121 項。Google 服務採模擬回應。

以合成資料在 Chromium 與行動版 WebKit 確認課前檢查、工具收藏與看板切換、AI 測試取消及確認、共同畫記與重連後不重複寫入。未確認的筆畫只暫存在原分頁。以 15、30、60、100、250 人模擬作答，檢查佇列與保存，尚未實測 Google 多人延遲。

---

# 前版驗收與持續適用的限制

# MyPad 雲端版 v0.2.142（Windows 工具 v0.1.75）

## 課堂操作 A01–A08

[安裝檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.75/MyPad-Cloud-Installer-0.1.75-x64.exe) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.142/MyPad-Cloud-Offline-v0.2.142.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.142/MyPad-Cloud-Offline-v0.2.142.zip.sha256)

- 白板暫停投稿時，可以複製便利貼文字或選「保留草稿並關閉」。回到同一白板核對後再儲存。AI 助教按 × 或 Esc 可繼續編輯、保留草稿或放棄內容。草稿只在同一分頁，換板、登出或重新整理前請先另存。
- 「學習評量」與 Excel 分列繳交狀態。待審核、隱藏及尚未開放等作品不會提供給模型。其他人按讚不妨礙覆核，作品或評語變更時請先複製自己的評語再重新讀取。
- 開啟即時引導後，貼文標題與內文都會檢查。修改引導模式及提醒詞後請按「儲存引導設定」。
- 課程 ZIP 清單上限為 10 MiB，附件容量限制維持不變。過大時可先複製看板，再於副本分單元整理。
- 複製整板時預設清除時間限制，也可沿用或平移日期。手動隱藏及鎖定維持不變。發出班級代碼前請先檢查學生可見內容。

請先備份，在原電腦更新 Windows 雲端安裝工具至 v0.1.75。用原教師帳號核對部署 ID，下課後選「結束授課並更新」，重新整理原網址。實際 Google 部署與 250 人負載另測。

真人登入、真實 Google Drive 備份還原、外部 AI 服務、校內網路、實體手機與多人負載仍待補測。自動測試採合成資料。

## 自動驗收

自動測試 1053 項通過，另完成 15 次 iPhone WebKit 模擬。其中看板 932 項、Windows 雲端工具 121 項。Google 服務採模擬回應。

另以合成課程確認兩種 ZIP 各一千篇中文貼文可往返，並用隔離瀏覽器測試唯讀草稿、AI 預覽、即時引導及評量設定。雲端高負載的五秒同步目標仍未通過。

---

# 前版驗收與持續適用的限制

# MyPad 雲端版 v0.2.141（工具 0.1.74） · 文件修訂 2

## Windows 工具 v0.1.74

[測試與限制](releases/cloud-installer-v0.1.74-acceptance.md) · [公開下載與更新紀錄](releases/v0.2.141-docs-r2-publication.json)

這次只更新 Windows 雲端安裝工具。原看板已是 v0.2.141 時，請直接開啟原網址，不必重新部署。工具不再提供「工作與版本復原」。 真人 Google 備份還原另列補測。

## 前次看板驗收 v0.2.141（工具 v0.1.73）

[教師側欄聯絡信箱](SDD-CLOUD-TOOLS.md) · [交付清單](FINAL-DELIVERY-v0.2.141.md) · [驗收報告](releases/v0.2.141-validation.json)

看板 927 項與工具 115 項自動測試通過，共 1,042 項。另完成五組 iPhone WebKit 模擬各 3 次，共 15 次。另以 Chrome 與 WebKit 檢查兩個側欄與 12 組視窗配置，共 48 次，地址均完整單行顯示且保留原 mailto 連結。以縮放後的可用視窗尺寸模擬瀏覽器縮放。已核對安裝程式內附看板與操作說明。

尚待實機安裝、真人 Google 登入、真實 Drive 授權與分享、校內受管 iPad、多人共作同步、實際雲端備份還原、真實 API 與正式部署驗收。250 人真實負載及 5 秒同步未驗收通過。沿用各項測試限制。

## 上一版驗收 v0.2.140

[看板工具與共作白板](SDD-CLOUD-TOOLS.md) · [交付清單](FINAL-DELIVERY-v0.2.140.md) · [驗收報告](releases/v0.2.140-validation.json)

看板 926 項與工具 115 項自動測試通過，合計 1,041 項。另完成五組 iPhone WebKit 模擬各 3 次，共 15 次。Chrome 測試 14 種寬度、教師及學生角色、畫筆、蓋章、復原、清除、發表共作白板與重開筆跡、簡報及完整課程 ZIP。分享與撤銷使用模擬 Drive。已核對安裝程式內附看板與操作說明。

尚待實機安裝、真人 Google 登入、真實 Drive 授權與分享、校內受管 iPad、多人共作同步、實際雲端備份還原、真實 API 與正式部署驗收。250 人真實負載及 5 秒同步未驗收通過。沿用各項測試限制。

## 教師首頁與工具驗收

檢查從「我的看板」進入正確課程、齒輪旁的畫筆、共作白板、快捷工具及窄螢幕「更多」。測試簡報、PDF、教師 ZIP、權限與撤銷分享。Google 服務使用隔離模擬，校內真實帳號、跨裝置同步、實機更新及課堂負載另測。既有測試限制不變。

## 教師研習文件驗收

[AI 助教實作與下載校驗](releases/v0.2.141-docs-r1-publication.json) · [三欄六篇操作說明](AI-LESSON.md)

以下保留程式發布當日的驗收紀錄。

## v0.2.141 本次驗收

[本版測試與待驗項目](releases/v0.2.141-validation.json) · [正式下載與更新驗收](releases/v0.2.141-docs-r1-publication.json)

## OpenAI 與 Gemini 生成及預覽修正

在「看板工具 → AI 共用金鑰」選擇服務並套用金鑰。「已設定」只代表本分頁已暫存金鑰。開啟「AI 助教 → 生成貼文」，先試一篇不含個資的題目，按「生成並預覽」，核對後再發布。

展開「指定模型」，留白使用預設值。OpenAI 改用 gpt-6.1-terra，Gemini 使用 gemini-4-hydrogen。若專案無權使用，請改選可用型號。費率依模型而異。失敗會保留題目，請依提示核對權限、額度或服務狀態後再手動重試。

## 畫筆、步驟與蓋章後，背景維持滿版

在內容較少的看板開啟「畫筆」，畫第一筆、放置步驟編號或蓋章時，背景會持續覆蓋整個視窗。按「復原」「重做」或「完成」後，底部也不會露出底色。

若筆跡超出視窗，仍可用「移動」捲動查看。既有背景、貼文及畫記都會保留，無須重新設定。更新完成後，請先儲存工作再重新整理原看板。

## AI 共用金鑰新增「查看 API 金鑰申請圖解」

教師開啟「功能與設定 → 看板工具 → AI 共用金鑰」，選 Gemini 或 OpenAI，按「查看 API 金鑰申請圖解」另開教學分頁。Gemini 見第 2 頁，OpenAI 見第 4 頁。切回原分頁即可繼續設定。在同一分頁、同一看板與同一教師帳號下，AI 助教和 AI 學習評量共用這個設定。

兩個工具的「設定共用金鑰」都開啟同一個遮蔽欄位。金鑰只暫存在記憶體，切換服務或重新整理後須重新設定。請勿把金鑰貼到貼文、投影或傳給他人。設定時不呼叫模型，使用前請確認校方規範、預覽內容和費用。

## 歷次功能與驗收紀錄

以下舊版紀錄僅適用於各次驗收，請以頁首連結核對本版結果。

## AI 學習評量與 AI 即時學習引導

教師從「功能與設定」→「看板工具」→「學生參與統計」開啟「AI 學習評量」。設定學習目標、選擇作品，預覽送出內容後再執行。模型預設關閉，使用外部模型會傳送預覽文字，請先依校方規範核對資料與費用。

檢視每件作品的 1～10 分建議、總評語與異常標記。教師可定位原文、調整分數、確認或撤回，選擇只給學生本人查看。修改後重新讀取並重評，可匯出 Excel。缺乏評分依據時請人工檢視。

「即時學習引導」預設為課後分析。可改為溫和提醒或提醒並列入教師檢視。送出前只用裝置上的規則提醒，不外送草稿，學生可修改或照常送出。標記供教師覆核，請勿直接用來處分學生。

[教師操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/AI-LEARNING.md) · [ACT-08 需求與驗收](https://github.com/coollinyoung/mypad/blob/main/docs/SDD-ACT-08.md)

## 學生參與統計

教師開啟「功能與設定」→「看板工具」→「學生參與統計」，即可查看全班的貼文、便利貼、按讚、留言及收到的讚與留言。零參與的學生也會列出。

停在數字上預覽明細，點選可定位原貼文、回覆或便利貼。觸控裝置先點數字，再選「查看原文」。可依姓名、組別或次數排序，依欄位、活動、指定貼文和表情篩選。

按「匯出 Excel」下載統計、明細與範圍。投影前先開啟「匿名投影」，只顯示代號與數字，匯出也會隱藏姓名、組別和原文。報表限授課與協同教師查閱，按「重新整理」可更新資料。

## 尚未儲存內容的離開提醒

貼文還沒發布、附件尚未上傳，或留言、白板和活動內容還沒儲存時，離開看板前會提醒。按「取消」可留在原畫面繼續編輯。

縮小貼文框可保留草稿。儲存失敗時仍會提醒，儲存成功或復原原文後不再提醒。重新整理、關閉分頁時由瀏覽器決定是否顯示警告，手機強制關閉可能無法提醒。未上傳的附件離開後可能要重新選取，請先確認送出成功。

## 本版驗收

ACT-08 以合成貼文、留言和模擬模型檢查權限、文字預覽、加權、異常標記、教師確認與撤回、內容異動、重新評量、送出前提醒及 Excel 匯出。真實 AI 模型、真人及實機另列補測。

ACT-07 驗收涵蓋教師及協同教師查閱、學生拒絕、同名與零參與、篩選、排序、編輯刪除還原、匿名投影、觸控定位和 Excel 明細。各版最終測試數及公開下載校驗見本版發布紀錄。真人與實機另列補測。

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.132（工具 0.1.64） · 文件修訂 1

992 項自動測試通過。兩面畫布九種工具的紫色箭頭在 Chrome 與 WebKit 通過切換、點選中心、拖曳起點、手型切換、唯讀與平移後 10%、100%、600% 座標驗證。登入帳號與 Google Drive 上下對齊，長信箱、切換身分與登出通過隔離驗證。直線拖曳、框選擦除及共作同步通過。畫筆及共作白板 12 種幾何、7 種文具圖形，點放、拖曳、同步與還原通過隔離驗證。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.132-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.131（工具 0.1.63） · 文件修訂 1

992 項自動測試通過。紫色圖形指標在 Chrome 與 WebKit 通過點選中心、拖曳起點、手型切換、唯讀與平移後 10%、100%、600% 座標驗證。登入帳號與 Google Drive 上下對齊，長信箱、切換身分與登出通過隔離驗證。直線拖曳、框選擦除及共作同步通過。畫筆及共作白板 12 種幾何、7 種文具圖形，點放、拖曳、同步與還原通過隔離驗證。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.131-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.130（工具 0.1.62） · 文件修訂 1

990 項自動測試通過。登入帳號與 Google Drive 上下對齊，長信箱、切換身分與登出通過隔離驗證。直線拖曳、框選擦除及共作同步通過。畫筆及共作白板 12 種幾何、7 種文具圖形，點放、拖曳、同步與還原通過隔離驗證。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.130-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.129（工具 0.1.61） · 文件修訂 1

988 項自動測試通過。直線拖曳、框選擦除、共作權限及同步通過隔離驗證。畫筆及共作白板 12 種幾何、7 種文具圖形，點放、拖曳、同步與還原通過隔離驗證。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.129-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.128（工具 0.1.60） · 文件修訂 1

985 項自動測試通過。畫筆及共作白板 12 種幾何、7 種文具圖形，點放、拖曳、同步與還原通過隔離驗證。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.128-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.127（工具 0.1.59） · 文件修訂 1

982 項自動測試通過。Chrome 與 WebKit 隔離測試通過。長欄滾輪、右緣整頁捲動、二至三指換指橫移與底部滑桿同步。共作白板支援雙指與三指平移、滾輪以游標為中心縮放 10%～600%，各人視角獨立。未使用實體大屏。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.127-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.126（工具 0.1.58） · 文件修訂 1

981 項自動測試通過。所有共作者都能用手型平移與滑桿縮放 10%～600%，回復原點會還原初始 100%。延伸筆跡可同步、收回發文及以課程 ZIP 還原。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.126-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.125（工具 0.1.57） · 文件修訂 1

980 項自動測試通過。「我的看板」與齒輪只保留單板操作，無整機表單、前綴、結果與連結。三主機另測 Drive 管理與教材，雲端版隔離工具指令。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.125-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.124（工具 0.1.56） · 文件修訂 1

979 項自動測試通過。隔離驗證齒輪「看板資料」只提供「備份看板」與「匯入看板」，整機功能、前綴、狀態與連結不出現在此選單。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.124-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.123（工具 0.1.55） · 文件修訂 1

978 項自動測試通過。隔離驗證整機自訂檔名前綴、612 和 613 分別編號、留空沿用舊名及拒絕無效輸入。Drive 採模擬測試。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.123-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.122（工具 0.1.54） · 文件修訂 1

977 項自動測試通過。隔離驗證教師選板、匯入備份、帳號權限與 Server、Pad 分流及序號。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.122-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.121（工具 0.1.53） · 文件修訂 1

976 項自動測試通過。隔離驗證文字雲 QR 碼在桌機、投影、手機直橫向及縮放時完整顯示，畫面與下載圖均解碼至同一活動。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.121-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.120（工具 0.1.52） · 文件修訂 1

975 項自動測試通過。隔離驗證活動捷徑、分組補欄與備份範圍。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.120-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.119（工具 0.1.51） · 文件修訂 1

971 項自動測試通過。驗證共作白板圖章按鈕、選取狀態、連續蓋印及唯讀模式。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.119-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.118（工具 0.1.50） · 文件修訂 1

970 項自動測試通過。隔離驗證更新確認、取消及各版修正說明。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.118-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.117（工具 0.1.49） · 文件修訂 1

966 項自動測試通過。隔離驗證清空回收桶、權限、還原衝突及共用附件保護。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.117-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.116（工具 0.1.48） · 文件修訂 1

964 項自動測試通過。以 Playwright WebKit 模擬五種 iPhone 直橫向設定，驗證看板 QR 解碼、模擬身分回傳、錯碼後直接重試及貼文操作。未使用實體 iPhone、相機或真實帳號授權。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.116-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.115（工具 0.1.47） · 文件修訂 1

963 項自動測試通過。驗證授課教師直接從自己的貼文卡片取消及確認整區刪除、保留原文、單張操作、學生權限與版本衝突。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.115-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.114（工具 0.1.46） · 文件修訂 1

962 項自動測試通過。驗證教師整區移除、學生越權拒絕、唯讀與版號衝突、重送保護、保留原貼文及單張刪除。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.114-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.113（工具 0.1.45） · 文件修訂 1

960 項自動測試通過。已驗證教師設定底圖、PDF 選頁、10% 至 500% 縮放、移動、唯讀權限、整板複製及課程 ZIP 還原。單張便利貼刪除涵蓋取消、作者權限、衝突及保留貼文。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.113-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.112（工具 0.1.44） · 文件修訂 1

957 項自動測試通過。以教師與模擬學生分別登入，驗證單篇貼文隱藏、霧化、解除隱藏、學生閱讀器關閉與草稿保留。欄位、電子牆、表格、時間軸和地圖均通過。另核對附件權限、排程、課程 ZIP 還原及複製後的隱藏狀態。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.112-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.111（工具 0.1.43） · 文件修訂 1

952 項自動測試通過。以測試課程建立六色貼文與便利貼，匯出 ZIP 再匯入，核對鮮豔漸層及六色作品。檢查新布景文字對比及舊色相容性。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.111-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.110（工具 0.1.42） · 文件修訂 1

949 項自動測試通過。隔離教室中以兩位同組模擬成員同時書寫，步驟依序編號，其他組唯讀。關閉共作後可點貼文放大唯讀，已開啟的作品同步隱藏工具，禁止修改。重新開啟後作品保留，仍依原權限書寫。課程 ZIP 匯入後筆跡仍在，新班級由授課教師重新指定共作範圍。雲端驗證使用模擬 Apps Script 與 Drive。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.110-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.109（工具 0.1.41） · 文件修訂 1

948 項自動測試通過。隔離教室中以兩位同組模擬成員同時書寫，步驟依序編號，其他組唯讀。教師關閉開關後共作停止，重開後作品保留。課程 ZIP 匯入後筆跡仍在，新班級由授課教師重新指定共作範圍。雲端驗證使用模擬 Apps Script 與 Drive。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.109-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.108（工具 0.1.40） · 文件修訂 1

942 項自動測試通過。在隔離看板以 Chromium 檢查 32 種視窗寬度，核對單列功能按鈕和兩列帳號、四角畫記、從頁面指向貼文的箭頭、捲動、儲存重載及模擬師生端筆跡顯示與隱藏。雲端版模擬 Apps Script 與 Drive，檢查學生端不可寫和課程快照。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.108-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.107（工具 0.1.39） · 文件修訂 1

941 項自動測試通過。在隔離看板用 Chrome 測試畫筆、連續步驟、跨欄箭頭、六款圖章、復原重做、保存重載及模擬觸控筆和手指分流。權限測試含拒絕學生寫入、撤銷協同教師、隱藏筆跡與舊版號衝突。課程 ZIP 測試包含新舊格式、編號與貼文重新定位。未使用實體 iPad、真人學生或正式教室。雲端版透過模擬 Apps Script 和 Drive 讀寫，核對學生可讀、不可寫及匯出的課程快照。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.107-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.106（工具 0.1.38） · 文件修訂 1

936 項自動測試通過。新增影音容量、功能開關及課程 ZIP 往返測試。Chrome 以模擬分段回傳測試 MP3 及 MP4，包含索引位於檔尾的影片。Apps Script 測試環境另驗證學生可播放、預設無法下載或上傳，也不能管理空間。本次未連接正式教室、真人 Google 帳號或實體 iPad。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.106-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.105（工具 0.1.37） · 文件修訂 1

932 項自動測試通過。授課教師從首頁及課程看板點擊更新連結，檢查送出的部署代號。另向解出的 Windows 工具傳入相同格式的請求，確認首次開啟、再次喚起及部署不符時停止。未改動 Windows 預設通訊協定。以 WebKit 模擬 iPad Mini，從全新瀏覽器掃指定與預設看板，核對畫面、投影、PNG 和 PDF 內的 QR 碼。使用模擬登入，錯誤代碼遭拒，正確加入後重新整理仍在原看板。未使用實體 iPad。已核對工具內建看板、操作說明、更新清單簽章與版本。未覆蓋既有 Google 部署。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.105-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.104（工具 0.1.36） · 文件修訂 1

929 項自動測試通過。已檢查啟動程式、內附說明及看板更新入口，保留版本查詢及更新功能。以 WebKit 模擬 iPad Mini，從全新瀏覽器掃指定與預設看板，核對畫面、投影、PNG 和 PDF 內的 QR 碼。使用模擬登入，錯誤代碼遭拒，正確加入後重新整理仍在原看板。未使用實體 iPad。已核對工具內建看板、操作說明、更新清單簽章與版本。未覆蓋既有 Google 部署。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.104-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.103（工具 0.1.35） · 文件修訂 1

928 項自動測試通過。以 WebKit 模擬 iPad Mini，從全新瀏覽器掃指定與預設看板，核對畫面、投影、PNG 和 PDF 內的 QR 碼。使用模擬登入，錯誤代碼遭拒，正確加入後重新整理仍在原看板。未使用實體 iPad。已核對工具內建看板、操作說明、更新清單簽章與版本。未覆蓋既有 Google 部署。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.103-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.102（工具 0.1.34） · 文件修訂 1

927 項自動測試通過。已驗證標準、寬版、短欄名、單行長標題、改短復原、窄螢幕放大至 150% 的翻頁定位和超長欄名分段捲動。已核對工具內建看板、操作說明、更新清單簽章與版本。未覆蓋既有 Google 部署。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.102-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 v0.2.101（工具 0.1.33） · 文件修訂 1

926 項自動測試通過。以原擁有者既有 Google 授權讀取指定驗收部署及 Drive 資料，確認更新前加密備份可讀。雲端工具使用部署授權，課程仍由原專案管理。 本次未安排真人學生跨裝置測試。

[公開下載和線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.101-docs-r1-publication.json)

## 歷次驗收紀錄

# MyPad 雲端版 驗收紀錄 · MyPad 雲端版 v0.2.100 · Windows 雲端工具 0.1.32 · 文件修訂 3

## 便利貼多人共貼與分組權限

老師在「功能表 → 功能開關 → 教學活動」開啟「多人共貼便利貼」。新增或打開一篇便利貼白板，確認「這篇開放多人共貼」已勾選。請同組學生各自打開同一篇白板，輸入想法並按「保存便利貼」。

指定組別的欄位只讓該組參與。共用欄位中，教師發的白板可供全班共貼，分組學生發的白板限本人和同組同學。已分組的看板上，未分組學生發的白板只限本人及教師操作。學生只能修改、移動、縮放或刪除自己的便利貼，教師可管理全部。

關閉單篇共貼後，僅教師和仍有投稿權的原作者可貼。關閉看板的「多人共貼便利貼」會套用到所有貼文。兩項預設開啟，仍受便利貼白板總開關、活動時間、欄位與投稿權限限制。

[專案](https://github.com/coollinyoung/mypad) · [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.100) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.32/MyPad-Cloud-Installer-0.1.32-x64.exe) · [安裝檔校驗](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.32/SHA256SUMS.txt) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-v0.2.100.zip) · [部署包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-v0.2.100.zip.sha256) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-Workshop-v0.2.100-docs-r3.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-Workshop-v0.2.100-docs-r3.zip.sha256) · [研習網站](https://coollinyoung.github.io/mypad/) · [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) · [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.32/MyPad-Cloud-Workshop-HTML-docs-r1.zip) · [簡報校驗](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.32/MyPad-Cloud-Workshop-HTML-docs-r1.zip.sha256) · [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md) · [共貼教學](https://github.com/coollinyoung/mypad/blob/main/docs/STICKY-SHARING.md) · [公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.100-docs-r1-publication.json)

[本版驗收範圍](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.100.md) · [前一版原文](https://github.com/coollinyoung/mypad/blob/daa96a41c80f20e193fc3d2093bf43528cb7d66f/docs/VALIDATION.md)

## 雲端教師研習 · 文件修訂 3

[研習首頁](https://coollinyoung.github.io/mypad/) · [藍白版](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠版](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) · [安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.32/MyPad-Cloud-Installer-0.1.32-x64.exe) · [下載藍白 HTML](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-workshop-blue.html) · [下載墨綠 HTML](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-workshop-green.html) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-Workshop-v0.2.100-docs-r3.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-Workshop-v0.2.100-docs-r3.zip.sha256)

兩種配色各 109 頁，教學內容相同。從封面下載 Windows 11 x64 安裝程式，或在[第 6 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-6)選擇手動部署。跟著[第 86–93 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-86)完成首次設定與更新練習。已安裝的老師可以直接開啟教材。

點選封面的 QR 碼可放大投影、複製網址或另存 PNG。封面碼開啟研習首頁，安裝教學中的下載碼開啟[程式下載區](https://coollinyoung.github.io/mypad/#cloud-tool)。手機和平板可查看教學，請在 Windows 電腦安裝。

離線上課請先下載 ZIP 與同名校驗檔，核對 SHA-256 後完整解壓，開啟 START.html。簡報可離線播放，Windows 安裝程式與[教師手動部署 ZIP](https://github.com/coollinyoung/mypad/releases/download/v0.2.100/MyPad-v0.2.100.zip)另行下載。登入、Google 設定及雲端部署需要連線。

雲端看板 v0.2.100 與工具 0.1.32 同步更新。免啟用碼版 共用登入 16 項、看板 33 項、Windows 43 項，雲端版 Apps Script 模擬 819 項、Windows 雲端工具 106 項，本機版 278 項，板橋國小版 282 項，共 1577 項通過。四版均以 Chrome、WebKit 的教師、兩名同組學生及一名他組學生模擬工作階段檢查權限。雲端共貼使用模擬 Google 服務，未以真人學生或實體 iPad 驗收。

[公開下載與 QR 碼驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.100-docs-r1-publication.json)　　

## 研習教材維護與驗收

僅在 coollinyoung/mypad 維護雲端教材。從 workshop/documentation-release.json 讀取文件修訂，以 docs/updates/tool-stable.json 的正式下載位置為準。執行 npm run workshop 後檢查兩色 HTML、安裝教學首頁、離線包 START.html 與逐檔校驗清單。保留原下載路徑和歷次附件。

公開回讀時，比對兩色 HTML、各下載入口、ZIP、獨立 SHA-256、操作說明與交接文件。解碼首頁和簡報內的 QR 碼，核對投影及下載的 PNG，並開啟目標頁確認能找到安裝檔。檢查桌面與窄螢幕的按鈕間距。整包校驗與發布後驗收另存包外，不為回填結果反覆封裝。歷次四版驗收數字沿用當時的版本與測試範圍。

---



## 歷次驗收與維護紀錄

## 四版本最終交付清單與 75 項公開回讀

2026 年 12 月 17 日同步手冊、交付清單與離線文件。免啟用碼版為文件修訂 1，雲端版、本機版及板橋國小版為文件修訂 3。沿用正式程式、網址、資料及安裝檔，舊附件繼續保留。

[分享首頁](https://coollinyoung.github.io/mypad/delivery/) · [PDF 列印版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261216.pdf) · [HTML 網頁版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261216.html) · [TXT 網址清單](https://coollinyoung.github.io/mypad/delivery/MyPad-20261216.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/mypad/delivery/MyPad-20261216.zip)

[四版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [逐項回讀紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/2026-12-16-delivery-75.json) · [本次文件核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r3-handoff.json) · [前次文件核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r1-handoff.json)

四版交付清單同步後，75 項公開回讀全部相符，差異 0 項。免啟用碼版 12 項、雲端版 23 項、本機版 20 項、板橋國小版 20 項。按來源分為 GitHub main 檔案 47 項、GitHub Pages 21 項、學生操作說明 4 項、舊版 HTML 入口 3 項。四版共 16 份清單檔案與當時原檔一致。Chrome 與 WebKit 檢查 13 個 HTML 頁面，新增按鈕未見重疊。

這 75 項屬於前次清單同步，與程式發布及本次文件核對分開計算。清單 ZIP 只收錄 PDF、HTML 與 TXT。安裝程式及完整離線部署包請依版本下載並使用同修訂的獨立 SHA-256 校驗檔。

## 雲端版文件修訂 3｜四版交接同步

[完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip.sha256)

[分組、移除與還原操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [原正式發布驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r1-publication.json) · [文件同步核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r3-handoff.json)

按「測試學生」→「測試學生分組」，或開啟「功能表」→「班級與資料」→「學生分組與欄位投稿權限」，選擇正式學生或測試學生。12 位測試學生使用獨立名單，可手動、順序或亂數分組。用「選擇測試學生」依分組名單試用，按「返回授課教師」結束。練習僅留於目前分頁，與正式名冊及作品隔離。

在學生總表按姓名旁的「移除」，核對身分與影響範圍後按「確認移除」。正式學生退出本看板及組別，不能以原班級代碼重加，帳號、作品與其他看板保留。測試學生只從本分頁練習名單移除，無法切換且不參與自動分組。展開「已移除的學生」或「已移除的測試學生」，按「還原」並確認，還原後為未分組，請重新指定組別。

### 原正式發布與文件修訂分開核對

919 項自動測試通過，52 項公開回讀相符，19 個 Release 附件下載、大小及 SHA-256 核對通過。看板 813 項、工具 106 項。附件分別為 9 及 10 個。原離線包 245 個檔案。Google Apps Script 第 37 版更新至第 38 版。上傳連線中斷後核對備份與雲端實況，接續同筆部署，網址、存取權限、授權範圍與 9 筆課程檔案核對一致。v0.2.98 至 v0.2.99、工具 0.1.30 至 0.1.31 的公開更新清單簽章、下載、快取重讀與最新版辨識通過。

免啟用碼版 v1.0.9　自動測試 89 項，公開回讀 46 項，Release 附件 5 個。
雲端版 v0.2.99（工具 0.1.31）　自動測試 919 項，公開回讀 52 項，Release 附件 19 個。
本機版 v1.0.47　自動測試 275 項，公開回讀 46 項，Release 附件 7 個。
板橋國小版 v1.0.29　自動測試 279 項，公開回讀 46 項，Release 附件 7 個。

四版原正式發布合計 1,562 項自動測試通過，190 項公開回讀相符，38 個 Release 附件下載及 SHA-256 校驗通過。
這些數字屬於 2026 年 12 月 16 日原正式發布。文件修訂追加的附件與回讀另計，不重複累加。Windows 升級測試使用隔離資料，未在教師現場電腦執行覆蓋安裝。安裝檔未作 Authenticode 簽章，請核對來源及 SHA-256，保留原有更新驗證機制。

保留原網址與資料。海山版等待校方補齊權限，學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

本次僅更新交接文件及相關封裝，保留原標籤、下載網址、安裝檔及更新機制。新 ZIP 請使用同修訂號的獨立校驗檔，追加核對見包外紀錄。


## 測試學生獨立分組與移除、還原學生

按「測試學生」再選「測試學生分組」，或從「功能表」的「班級與資料」開啟「學生分組與欄位投稿權限」。選擇正式或測試名單。12 位測試學生可依序、亂數或手動分組，按「選擇測試學生」即可依組別試用，按「返回授課教師」結束。

在學生總表按姓名旁的「移除」，核對後再確認。移除正式學生會取消此看板資格及組別，保留帳號、作品與其他看板。在「已移除的學生」按「還原」後，請重新指定組別。測試名單的分組、欄位及移除只影響目前分頁。重新整理、清除練習或正式看板更新後再次進入即重設。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip.sha256) · [四版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [雙配色簡報](https://coollinyoung.github.io/mypad/cloud-installer/)

## 驗收

已通過看板自動測試 813 項。另通過雲端工具 106 項測試。Google 正式看板從第 37 版接續更新至第 38 版，原網址、存取、授權範圍及 9 筆課程項目皆一致。 本次未執行學生真人跨裝置測試，ilovecoollin 測試維持停止，海山版等待校方補齊權限。Windows 安裝檔未作 Authenticode 簽章，請核對下載來源與 SHA-256。

Windows 安裝檔 SHA-256

ef2e71150e929206fc414f25ead0dcc44afbd58ec4246d42e5d34c67f7628962

[發布後公開下載與更新核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r1-publication.json)

## MyPad 雲端版 v0.2.99 · Windows 雲端工具 0.1.31

一般教師用 Windows 工具安裝及更新。手動部署包供熟悉 Google Apps Script 的教師使用。 解壓縮後開啟 START.html。雙配色簡報各 109 頁。

- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-Cloud-Installer-0.1.31-x64.exe)
- [部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-v0.2.99.zip)
- [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip)
- [獨立 SHA-256 校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.99/MyPad-Workshop-v0.2.99-docs-r3.zip.sha256)
- [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [藍色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-workshop-blue.html)
- [綠色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.31/MyPad-workshop-green.html)
- [分組及移除學生教學](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md)
- [AI 助教](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md)
- [API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md#%E6%88%91%E8%A6%81%E8%AE%93%E5%A4%96%E9%83%A8%E5%B7%A5%E5%85%B7%E7%9B%B4%E6%8E%A5%E9%80%81%E7%A8%BF)
- [教師刪除操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md)
- [Safari](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md)


- [GitHub](https://github.com/coollinyoung/mypad)
- [發布後公開下載核對紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.99-docs-r1-publication.json)

保留原網址、帳號、課程、授權、看板、附件、分組及教學資料。禁止清空或重建正式環境，不在版本庫、部署包或輸出中包含金鑰及真實名冊。只修改本專案。海山版等待校方補齊權限，真人學生跨裝置測試略過，ilovecoollin 測試維持停止。

## 先前版本紀錄（沿用當時版本與驗收數據）

## 12 位測試學生與一鍵返回授課教師

開啟看板後按頁首「測試學生」，或從「功能表 → 班級與資料 → 測試學生名單」進入。點選任一位已登入的測試學生，即可體驗學生畫面。

試著發文、留言或投票，再按同一顆「返回授課教師」按鈕。若有分組專屬欄位，可模擬指定組別或未分組，檢查「＋」的顯示位置。12 人在同一分頁共用練習副本，不會混入正式名冊或寫入正式看板。重新整理或按「清除練習內容」可重設，練習附件每個上限 5 MB。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[測試學生操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip.sha256) · [三版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [雙配色簡報](https://coollinyoung.github.io/mypad/cloud-installer/)

## 驗收

已通過看板自動測試 809 項。另通過雲端工具 106 項測試。Google 正式看板從第 36 版接續更新至第 37 版，原網址、存取、授權範圍及 9 筆課程項目皆一致。 本次未執行學生真人跨裝置測試，ilovecoollin 測試維持停止，海山版等待校方補齊權限。Windows 安裝檔未作 Authenticode 簽章，請核對下載來源與 SHA-256。

Windows 安裝檔 SHA-256

8958731289259c055707e453d7f3863dec464dc54e140f455b40b6fe6caaf6ad

[發布後公開下載與更新核對](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.98-docs-r1-publication.json)

## MyPad 雲端版 v0.2.98 · Windows 雲端工具 0.1.30

一般教師用 Windows 工具安裝及更新。手動部署包供熟悉 Google Apps Script 的教師使用。 解壓縮後開啟 START.html。雙配色簡報各 107 頁。

- [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.30/MyPad-Cloud-Installer-0.1.30-x64.exe)
- [部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-v0.2.98.zip)
- [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip)
- [獨立 SHA-256 校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.98/MyPad-Workshop-v0.2.98-docs-r1.zip.sha256)
- [安裝教學](https://coollinyoung.github.io/mypad/cloud-installer/)
- [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html)
- [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html)
- [藍色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.30/MyPad-workshop-blue.html)
- [綠色簡報下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.30/MyPad-workshop-green.html)
- [測試學生教學](https://github.com/coollinyoung/mypad/blob/main/docs/TEST-STUDENTS.md)
- [AI 助教](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md)
- [API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md#%E6%88%91%E8%A6%81%E8%AE%93%E5%A4%96%E9%83%A8%E5%B7%A5%E5%85%B7%E7%9B%B4%E6%8E%A5%E9%80%81%E7%A8%BF)
- [教師刪除操作](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md)
- [Safari](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md)


- [GitHub](https://github.com/coollinyoung/mypad)
- [發布後公開下載核對紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.98-docs-r1-publication.json)

保留原網址、帳號、課程、授權、看板、附件、分組及教學資料。禁止清空或重建正式環境，不在版本庫、部署包或輸出中包含金鑰及真實名冊。只修改本專案。海山版等待校方補齊權限，真人學生跨裝置測試略過，ilovecoollin 測試維持停止。

## 先前版本紀錄（沿用當時版本與驗收數據）

Windows 雲端工具 0.1.29（文件修訂 3）修正安裝目錄內的「使用說明.md」版號，同步更新「使用說明.html」、離線包與下載連結。看板已是 v0.2.97 時只須更新工具，無須重新部署。原網址、授權、課程與附件保留。

本次雲端看板 801 項、Windows 工具 106 項測試通過。解開 x64 安裝檔後，resources 內的「使用說明.md」與「使用說明.html」分別與 cloud-installer/README.md 及 GUIDE.html 逐位元組相符。內附看板與原 v0.2.97 簽章清單的 SHA-256 相同。

本次公開下載與更新驗收請見 https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json 。

分組操作見兩款雲端簡報第 104 頁，各 106 頁。前次分組版的文件驗收見 https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r1-publication.json 。

前次三版驗收摘要　雲端版、本機版與板橋國小版的分組功能共通過 1,434 項自動測試（801、103、263、267 項，含雲端工具）。正式發布後核對 129 項公開網頁與檔案，下載 33 個 Release 附件，大小和 SHA-256 全數相符。舊版可下載新版並核對快取，新版可正確辨識版本。更新測試使用隔離環境，未在授課主機執行覆蓋安裝。保留原網址與資料。海山國小版等待校方補齊權限，學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

## MyPad 雲端版 v0.2.97 · Windows 雲端工具 0.1.29 · 文件修訂 3｜2026-12-16

在「功能表」的「班級與資料」中開啟「學生分組與欄位投稿權限」。等學生登入並加入看板，輸入組數，選「順序分組」或「亂數分組」，按「自動分組」。

36 人分 6 組時，每組 6 人。順序分組依首次加入看板的先後排列。學生總表在姓名旁顯示組別，可手動調整。預設補齊各組專屬欄位。學生只能在自己組和全班共用欄位新增貼文，其他組看不到「＋」。教師仍可在各組投稿。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Cloud-Installer-0.1.29-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json)

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [四種格式交付清單](https://coollinyoung.github.io/mypad/delivery/)

每次修改介面與發布前執行 node --test test/account-layout-ui.test.mjs，並執行完整 npm test。使用 Chrome 實測首頁帳號區、目前帳號、更名視窗與看板工具在 320、375、680、681、820、1440 像素的排版，含長姓名、長信箱及放大字級。可見按鈕間距不足 8 像素、互相重疊或超出邊界時須先修正。新增按鈕時一併擴充檢查。

看板自動測試 801 項通過，工具另有 106 項通過。前次看板發布時，教師部署 ZIP 已核對 35 個檔案。分組測試涵蓋首次加入順序、亂數分配、總表標記及跨組投稿限制。

歷史部署驗收僅適用於當時的版本。本次未更新真人部署，教師請先備份，在原工具確認專案、部署 ID 與 /exec 網址後再更新。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

60f78f00168aef290945d1ccac664ea4248e6a28539c897b3a08aef40067fa72

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。

## 歷史紀錄

## MyPad 雲端版 v0.2.96 · Windows 雲端工具 0.1.27 · 文件修訂 1｜2026-12-15

在「我的看板」或「功能表」→「我的帳號」按「更改顯示名稱」，輸入 1 至 20 個字後儲存，也可恢復原名。

帳號資料與操作按鈕分行排列，按鈕之間保留 14 像素。長姓名及信箱可換行，登入資料、名冊與原有權限不變。雲端首頁的更名與登出按鈕也已分開。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.27/MyPad-Cloud-Installer-0.1.27-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.96/MyPad-Workshop-v0.2.96-docs-r1.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.96/MyPad-Workshop-v0.2.96-docs-r1.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.96-docs-r1-publication.json)

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [四種格式交付清單](https://coollinyoung.github.io/mypad/delivery/)

每次修改介面與發布前執行 node --test test/account-layout-ui.test.mjs，並執行完整 npm test。使用 Chrome 實測首頁帳號區、目前帳號、更名視窗與看板工具在 320、375、680、681、820、1440 像素的排版，含長姓名、長信箱及放大字級。可見按鈕間距不足 8 像素、互相重疊或超出邊界時須先修正。新增按鈕時一併擴充檢查。

看板自動測試 796 項通過。雲端工具另有 103 項通過。教師部署 ZIP 已核對 35 個檔案。使用隔離帳號在 Chrome 與 WebKit 各驗證 6 種寬度，確認按鈕沒有相碰或溢出，涵蓋更名、取消、儲存、重新整理、恢復原名。

歷史部署驗收僅適用於當時的版本。本次未更新真人部署，教師請先備份，在原工具確認專案、部署 ID 與 /exec 網址後再更新。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

3819e8c074c0eb7cbce52ea03a43d5494303a3adf9edbae0e54a525749ec40df

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。

## 歷史紀錄

## MyPad 雲端版 v0.2.95 · Windows 雲端工具 0.1.26 · 文件修訂 5｜2026-12-14



### 自訂帳號顯示名稱

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.26/MyPad-Cloud-Installer-0.1.26-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json)

在「我的看板」或「功能表」→「我的帳號」選「更改顯示名稱」，輸入 1 至 20 個字後按「儲存」。選「恢復原名」可改回登入姓名。

名稱跟著登入帳號保存在這個 MyPad 站台。所有看板的新舊貼文、留言和回覆會使用新名稱。登入姓名、教師名冊、作品歸屬與權限維持原樣。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

文件修訂 5 收錄文件修訂 4 正式發布後的 221 項公開回讀及 8 個 Release 附件下載驗收結果。原網址、資料、安裝程式、部署包與更新通道均保留，教師無須重新安裝。

[完整離線包（文件修訂 5）](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip.sha256) · [正式程式發布後驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r5-publication.json)

### 三版本最終交付清單與離線包

[雲端版清單首頁](https://coollinyoung.github.io/mypad/delivery/) · [PDF 列印版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.pdf) · [HTML 互動版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.html) · [TXT 純文字版](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/mypad/delivery/MyPad-20261214.zip)

[雲端版 v0.2.95（Windows 工具 0.1.26） 完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r5.zip.sha256) · [程式驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r5-publication.json)

[本機版清單首頁](https://coollinyoung.github.io/mypad-standalone/delivery/) · [PDF 列印版](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.pdf) · [HTML 互動版](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.html) · [TXT 純文字版](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/mypad-standalone/delivery/MyPad-20261214.zip)

[本機版 v1.0.43 完整離線包](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.5.zip) · [SHA-256](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.5.sha256.txt) · [程式驗收](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-5-publication.json)

[板橋國小版清單首頁](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/) · [PDF 列印版](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.pdf) · [HTML 互動版](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.html) · [TXT 純文字版](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.txt) · [ZIP 三檔合集](https://coollinyoung.github.io/pcps-mypad-standalone/delivery/MyPad-20261214.zip)

[板橋國小版 v1.0.25 完整離線包](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.5.zip) · [SHA-256](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.5.sha256.txt) · [程式驗收](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-publication.json) · [文件修訂 5 驗收](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-5-publication.json)

清單 ZIP 只含 PDF、HTML、TXT 三檔。完整離線包請選擇對應版本，解壓縮後開啟 START.html。

### 文件修訂 4 正式發布後驗收

文件修訂 4 在 2026-12-14 共通過 221 項公開回讀，包含 181 項 GitHub 檔案和 40 項 GitHub Pages 網址。三站合計 12 個清單下載已計入 221 項。另有 8 個 Release 附件下載通過大小與 SHA-256 核對。雲端看板及 Windows 工具兩個 Release 各提供同一組 ZIP 和校驗檔，兩個單機版各提供一組。

**雲端版 v0.2.95（工具 0.1.26）**

公開回讀 83 項（GitHub 檔案 63 項、GitHub Pages 20 項），另驗證 4 個 Release 附件。修訂 4 完整離線包共 221 個項目，ZIP 大小 14,226,271 位元組。

[修訂 4 驗收 JSON](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r4-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r4.zip) · [校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r4.zip.sha256) · [Windows 工具 Release 同版離線包](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.26/MyPad-Workshop-v0.2.95-docs-r4.zip) · [工具端校驗檔](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.26/MyPad-Workshop-v0.2.95-docs-r4.zip.sha256)

文件提交 `b5e53f1e56c413aa783b99eee02143751f15fdf7`

發布後驗收紀錄提交 `ddad71a8d8ec973919c3ad47082673d399728f98`

修訂 4 完整離線包 SHA-256 `439ef68e30342cea445398fe28d25f2235a4d169da09ea6659825028f3913c80`

**本機版 v1.0.43**

公開回讀 69 項（GitHub 檔案 59 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 4 完整離線包共 245 個項目，ZIP 大小 7,252,865 位元組。

[修訂 4 驗收 JSON](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-4-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.4.zip) · [校驗檔](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.4.sha256.txt)

文件提交 `eaac9b40fa126a28f91fa09e4c1d937906114cb8`

發布後驗收紀錄提交 `92469299a5fc3f2e1d565392997d0319490d92ce`

修訂 4 完整離線包 SHA-256 `33dfa0ad9817e993908ea61ad026598abd8b52621aa8b2f4fc43cbcdf26d2ad2`

**板橋國小版 v1.0.25**

公開回讀 69 項（GitHub 檔案 59 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 4 完整離線包共 202 個項目，ZIP 大小 7,129,610 位元組。

[修訂 4 驗收 JSON](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-4-publication.json) · [完整離線包](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.4.zip) · [校驗檔](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.4.sha256.txt)

文件提交 `4a00116c3ddc91e487f745d978cdbfab83c33b57`

發布後驗收紀錄提交 `221e77b4699097f6f5d636fbec53c6cbdfee9add`

修訂 4 完整離線包 SHA-256 `6943eae3cb29a9e7735a9c1709eef553aeccfe68ecc6708bdaeddc48707de7a5`

三份修訂 4 離線包內的驗收紀錄及最終交付清單與各自發布時的 GitHub 檔案相符。三站的 README 與安裝教學首頁均有交付清單連結。同格式檔案的 SHA-256 一致，清單 ZIP 內的 PDF、HTML、TXT 與分開下載的檔案相符。網站在 Chromium 和 WebKit 的 360、414、820、1280 像素寬度下通過顯示、複製及剪貼簿不可用時的替代操作檢查。

修訂 4 比修訂 3 的 216 項多了三份修訂 3 驗收 JSON，以及雲端修訂 4 離線包和校驗檔的兩個網站網址。三包共 668 個項目。雲端 ZIP 的 221 個項目與三站的 221 項公開回讀各自計算。以上僅為文件驗收，原程式測試另列。未在教師電腦重裝，未進行學生真人跨裝置測試。

本次同步前已逐一重新核對修訂 4 的 221 項公開內容與 8 個附件。修訂 5 收錄以上結果及本版修訂 4 驗收 JSON，供離線查閱。修訂 4 的網址和校驗檔繼續保留。比對歷史檔案時，請從該次 documentationCommit 讀取，避免把後續 main 的變動當作舊包錯誤。

每次封裝後才會產生該包的最終 SHA-256 與公開驗收紀錄。請由下列修訂 5 驗收 JSON 讀取 publicReadbackCount、publicAssetDownloads、publicDownloadSha256AndSizeMatch 與 sha256。delivery.threeSitePublicReadbacks 和 delivery.threeSiteReleaseDownloads 為三站合計，只讀一次。請將封裝內容與包外回執一併交接，不需要為了把同一包的最終結果寫回 ZIP 而重複升版。

[雲端版修訂 5 驗收 JSON](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r5-publication.json) · [本機版修訂 5 驗收 JSON](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-5-publication.json) · [板橋國小版修訂 5 驗收 JSON](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-5-publication.json)

[本版修訂 4 驗收紀錄（隨包收錄）](releases/v0.2.95-docs-r4-publication.json)

### 文件修訂 3 正式發布後驗收

依三份 GitHub 公開驗收紀錄，三版合計通過 216 項公開回讀，包含 178 項 GitHub 檔案及 38 項 GitHub Pages 網址。三站合計 12 個清單下載已包含在 216 項內。另核對 8 個 Release 附件下載，大小與 SHA-256 全部相符。雲端看板與 Windows 工具的兩個 Release 各提供同一組 ZIP 及校驗檔。

**雲端版 v0.2.95（工具 0.1.26）**

公開回讀 80 項（GitHub 檔案 62 項、GitHub Pages 18 項），另驗證 4 個 Release 附件。修訂 3 完整離線包共 220 個項目。

[修訂 3 驗收 JSON](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r3-publication.json) · [原離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r3.zip) · [原校驗檔](https://github.com/coollinyoung/mypad/releases/download/v0.2.95/MyPad-Workshop-v0.2.95-docs-r3.zip.sha256)

文件提交 `0f235b622fd0160092823fea7f26a2e74ac4b3cc`

發布後驗收紀錄提交 `23bc315a9a0e2720f941896568e86f2915d085b8`

修訂 3 完整離線包 SHA-256 `c6b406b0eeb58b9c3a68378a3a85ad3bbc57347b9b70e9555364efc371d8501c`

**本機版 v1.0.43**

公開回讀 68 項（GitHub 檔案 58 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 3 完整離線包共 244 個項目。

[修訂 3 驗收 JSON](https://github.com/coollinyoung/mypad-standalone/blob/main/docs/releases/v1.0.43-docs-3-publication.json) · [原離線包](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.3.zip) · [原校驗檔](https://github.com/coollinyoung/mypad-standalone/releases/download/v1.0.43/MyPad-Standalone-Guide-1.0.43.docs.3.sha256.txt)

文件提交 `ac9c984bbf81cf9a9f5ca60cb0109d9a6ba378a2`

發布後驗收紀錄提交 `20955514fb3e1b0014248fa20a19eeb3468d9ebc`

修訂 3 完整離線包 SHA-256 `e7ba67a9ca2e2995e2ccd339cfc58b0b778fb0e74c5d6a8f490f6cbc191b9b1e`

**板橋國小版 v1.0.25**

公開回讀 68 項（GitHub 檔案 58 項、GitHub Pages 10 項），另驗證 2 個 Release 附件。修訂 3 完整離線包共 201 個項目。

[修訂 3 驗收 JSON](https://github.com/coollinyoung/pcps-mypad-standalone/blob/main/docs/releases/v1.0.25-docs-3-publication.json) · [原離線包](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.3.zip) · [原校驗檔](https://github.com/coollinyoung/pcps-mypad-standalone/releases/download/v1.0.25/MyPad-PCPS-Guide-1.0.25.docs.3.sha256.txt)

文件提交 `4f57bdedb25e490cc355b141d3db1a4241992004`

發布後驗收紀錄提交 `907df2058f13e3bccc5d466cac220746179a3483`

修訂 3 完整離線包 SHA-256 `7961b8960f813393352b2c126e4d1316620ad04c945463ed9b99fa3ccbc6e55b`

三份離線包的驗收紀錄和交付清單均與修訂 3 發布時的 GitHub 檔案相符。三站同格式清單的 SHA-256 相同，ZIP 內 PDF、HTML 和 TXT 也與單獨下載的檔案一致。網站已用 Chromium、WebKit 在 360、414、820、1280 像素寬度檢查，包含複製及無法使用剪貼簿時的替代操作。

這些數字屬於文件修訂 3 的公開下載與檔案核對。原程式功能測試另列，未在教師電腦重裝，也未執行學生真人跨裝置測試。

文件修訂 4 已把上述結果與各版自己的修訂 3 驗收 JSON 收進離線包。修訂 3 的 ZIP 和校驗碼繼續有效，只能互相比對。核對修訂 4 時請使用各版修訂 4 的校驗檔與發布後驗收 JSON。

交接時，先讀對應版本的發布後驗收 JSON。引用 publicReadbackCount 及 publicAssetDownloads 時要註明版本與文件修訂，同一批清單下載不要重複加總。每份離線包的最終 SHA-256 與發布後結果在封裝完成後才產生，保存在包外。

[本版修訂 3 驗收紀錄（隨包收錄）](releases/v0.2.95-docs-r3-publication.json)

### 原始程式與文件修訂 1 驗收

原始程式發布時，雲端版下載 19 個附件並核對 43 項公開內容，本機版與板橋國小版各下載 7 個附件並核對 37 項公開內容。共 33 個附件及 117 項公開網頁、文件與原始碼。附件大小與 SHA-256 均相符。

雲端版文件修訂 1 通過 73 項公開回讀，另核對 4 個 ZIP 或校驗檔下載項目。原離線包有 218 個項目。雲端看板與工具兩個 Release 各提供一組相同的 ZIP 和校驗檔。 [文件修訂 1 回執](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.95-docs-r1-publication.json)

本版當時的離線包 SHA-256 為 `afe9264e46e1ea4123bce6cc4759cdf0cfd2cbfc4aec6562a39a79803aeff020`。

本版後續補登交付清單的提交為 `ba6b42c46b60fe5b1cee7f3e9bed373e2636fd53`，核對 13 個 GitHub 檔案和 7 個網站網址，含 4 個下載。

三版文件修訂 1 共通過 199 項公開回讀，另有 8 個離線包及校驗檔下載項目。之後補登四種格式的清單時，核對了 35 個 GitHub 檔案及 21 個 GitHub Pages 網址，其中包含 12 個清單下載。三站同格式檔案的 SHA-256 一致，合集內三個檔案與單獨下載的檔案相符。

這次同步只更新文件，程式發布驗收採用下方紀錄。依使用者指定範圍處理，未指定時預設只改本版。

### 顯示名稱與身分核對

登入後預設顯示帳號登記的姓名。教師和學生只能變更自己的名稱。拒絕空白、控制字元及不支援的符號，取消不寫入。重新整理或再次登入後，仍使用儲存的名稱。恢復原名只影響本人。

用已驗證的帳號識別碼判斷身分，不能用顯示名稱或 Email 合併帳號。兩名學生使用相同名稱時，仍不得編輯或刪除彼此的作品。只在顯示作者時套用新名稱，不改寫原始課程、會員或歷史作品，也不把整份帳號對照表傳給前端。

雲端版由 Apps Script 的 PropertiesService 保存每個帳號的設定。讀取看板時按作者識別碼取得顯示名稱，名稱改變也要觸發輪詢更新。

保留原 Google Apps Script 專案、部署 ID、/exec 網址、存取設定、授權範圍、課程及附件。上傳中斷時先讀回雲端狀態，再接續原工作，勿建立替代部署。

海山國小版 hsps-mypad-standalone 已保留修正，等待校方補齊 Google Drive 桌面 OAuth 所需權限，完成實際授權與備份還原驗收前暫不正式發布。不得代用其他版本的憑證或修改海山專案。

學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

### 正式發布後公開下載與更新驗收

2026-12-14 程式發布後，文件修訂 1 的 GitHub main 核對基準為 e4c2c10，程式標籤為 v0.2.95 與 cloud-installer-v0.1.26。接手時請先檢查有無更新版本，不可降版。後續變更須另外測試並記錄結果。

正式發布時已從 GitHub 公開下載 19 個附件（看板 9 個、Windows 工具 10 個），檔案大小與 SHA-256 全部相符。另核對 43 項公開網頁、文件與原始碼。Release 標籤及發布說明與程式發布提交一致。

看板及 Windows 工具兩個更新通道均通過簽章與快取重驗，最新版不重複提示。原部署已在第 34 版回讀，9 筆課程檔案與資料夾紀錄中，變更 0 筆、移除 0 筆。

另用模擬 Google 服務與兩個同名學生帳號，核對改名前後的貼文、留言、回覆及恢復原名。沒有修改教師正式課程或真實帳號。

本次只修訂文件。程式驗收採用 v0.2.95 發布時的測試結果，未在教師正式電腦執行安裝。原始文件修訂 1 的離線包有 217 個項目，驗收紀錄和三版本最終交付清單與當時 GitHub 的內容相符。當時的校驗碼只適用於該舊檔。

文件修訂 5 的公開驗收紀錄與校驗檔另存於包外。離線閱讀時可查閱隨包收錄的[原始發布驗收](releases/v0.2.95-docs-r1-publication.json)。

### 程式建置驗收範圍

歷史部署驗收僅適用於當時的版本。本次未更新真人部署，教師請先備份，在原工具確認專案、部署 ID 與 /exec 網址後再更新。

雲端看板測試 819 項、工具 106 項通過。原部署網址與資料須沿用，請從原工具執行更新。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

c184cd91ac60b4b5f3773c8e11ab6806ea9f18dd82eb1e098d1370e6521bccde

更新清單有簽章。安裝檔未加 Authenticode 簽章。

## 先前發布紀錄

## MyPad 雲端版 v0.2.94 · Windows 雲端工具 0.1.25 · 文件修訂 1｜2026-12-14



### 看板工具的圖示與文字對齊

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.25/MyPad-Cloud-Installer-0.1.25-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.94/MyPad-Workshop-v0.2.94-docs-r1.zip) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.94-docs-r1-publication.json)

開啟「功能表」→「看板工具」。九個選項使用等寬圖示欄，同一欄的圖示和文字起點一致。窄畫面自動排成單欄。

「指定同儕互評」切換為「我的互評與回饋」，或「欄位顯示設定」更新隱藏數量時，圖示仍保留。長文字換行從文字起點接續。按鈕依原權限顯示。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

### 驗收範圍

歷史部署驗收僅適用於當時的版本。本次未更新真人部署，教師請先備份，在原工具確認專案、部署 ID 與 /exec 網址後再更新。

看板自動測試 792 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。以 Chromium 與 WebKit 進行 12 組版面檢查，涵蓋 320 至 1440 像素、150% 及 200% 字級。九個按鈕同欄對齊、無溢出，隱藏按鈕不佔位。角色與隱藏欄數變動後仍保留圖示。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

341106b25fe83852a7c61b197ca536252d8e7e703b05e7a2a8b658cb2d31543e

更新清單有簽章。安裝檔未加 Authenticode 簽章。

## 先前發布紀錄

## MyPad 雲端版 v0.2.93 · Windows 雲端工具 0.1.24 · 文件修訂 1｜2026-12-14



### iPad 與 MacBook 的 Safari 上課支援

[Safari 上課說明](https://github.com/coollinyoung/mypad/blob/main/docs/SAFARI.md) · [安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.24/MyPad-Cloud-Installer-0.1.24-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.93/MyPad-Workshop-v0.2.93-docs-r1.zip) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.93-docs-r1-publication.json)

學生使用 iPad 或 MacBook 的 Safari，免安裝 Windows 程式。用 iPad 掃描班級 QR 碼或在 MacBook 開啟原連結，使用 Safari 登入 Google。若沒有跳出視窗，點「繼續前往 Google 登入」，保留原分頁。從「我的看板」選課，第一次加入時輸入老師的六位數代碼。

輸入貼文後點一次「發布」即可送出。若無法預覽鏡頭，可用裝置相機或選取照片。裝置能讀取的 HEIC／HEIF 相片會先轉成 JPG，讀取失敗可重選 JPG 或 PNG。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認版本與原看板網址。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

### 驗收範圍

歷史部署驗收僅適用於當時的版本。本次未更新真人部署，教師請先備份，在原工具確認專案、部署 ID 與 /exec 網址後再更新。

看板自動測試 791 項通過。雲端工具 103 項通過，另核對教師部署包 35 個檔案、工具封裝、Windows 加密儲存與登入取消。WebKit 以直向、橫向、窄畫面及桌面視窗檢查貼文、選圖、留言和回覆。另以模擬身分驗證登入視窗受阻及瀏覽器儲存受限時的接續流程。

WebKit 測試使用模擬身分。未用實體 iPad 或 MacBook 驗收真人登入、相機和原生 HEIC 解碼。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝檔 SHA-256

72e8793d5d8d1bab44ced89f7acb9ac8872b106bf16b588528f9552101c8ed03

更新清單有簽章。安裝檔未加 Authenticode 簽章。

## 先前發布紀錄

## MyPad 雲端版 v0.2.92 · Windows 雲端工具 0.1.23 · 文件修訂 3｜2026-12-14

### 教師刪除學生貼文、留言與回覆

授課教師與協同教師可按學生貼文上方的垃圾桶，或展開留言，按姓名旁的「刪除留言」或「刪除回覆」。請先核對作者和內容，再按確認視窗中的刪除按鈕。

確認視窗顯示作者與貼文標題或留言摘要。按「取消」保持原狀，只有確認後才刪除。欄位、電子牆、表格、時間軸與地圖都必須提供就地操作。

貼文移到原作者的回收區，只有原作者能還原，附件和討論會保留。刪除單則留言會保留下方的回覆。老師與原留言者可在「已刪留言」還原，仍須符合活動時間設定。

學生只能刪除自己的內容。老師不能代改學生的文字，也不能刪除另一位老師的貼文。學生檢視維持唯讀。

伺服器每次都要核對目前的教師資格、課程權限及內容版本。撤銷協同教師資格後，舊畫面送出的刪除要求也必須拒絕。若學生剛修改內容，請重新整理後再次核對，舊版號不得覆蓋新內容。外部 AI API 不提供刪除權限。

[操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-DELETION.md) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [三版本交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.23/MyPad-Cloud-Installer-0.1.23-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json)

工具 0.1.5 以上請從「軟體更新」檢查、下載更新，下課後再確認更新。若先更新了工具，請重開工具，確認原看板也已更新。0.1.4 或更早的工具請先用原 Windows 帳號覆蓋安裝。保留原部署、網址、授權設定、課程和附件，不要建立新看板。

### 驗收範圍

原看板與 Windows 工具分開驗收。看板及工具合計 891 項自動測試通過。

雲端看板 788 項、Windows 工具 103 項自動測試通過。封裝內 26 個檔案比對一致，登入取消、逾時、關閉視窗、DPAPI 加密與更新紀錄復原測試通過。

在欄位、電子牆、表格、時間軸與地圖驗證貼文、留言及回覆的刪除入口、取消與操作結果。

原 Google 看板由 v0.2.91（第 30 版）更新至 v0.2.92（第 31 版）。先驗證加密備份，上傳回應中斷後比對內容，接續原工作。更新後核對原網址、存取設定、授權範圍及 9 個 Drive 項目，均與更新前相符。原網址回應 HTTP 200，前端程式與樣式比對一致。

已核對 Windows 安裝檔和封裝程式，未在教師日用電腦執行覆蓋安裝。更新清單已簽章，Windows 安裝檔未做 Authenticode 簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

雙配色簡報各 105 頁。第 60 頁為教師刪除操作，第 102 頁為 AI 助教。 [建置驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-validation.json) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json)

### 正式發布後驗收與文件修訂 3

已公開下載並比對雲端看板 9 件與 Windows 工具 10 件附件，19 件大小與 SHA-256 均相符。另回讀 28 個網站與原始檔。雲端版 v0.2.91 與工具 0.1.22 均可查得新版，簽章、下載、快取重讀及最新版判斷均通過。教師刪除操作見雙配色簡報第 60 頁。

文件修訂 1 的完整離線包包含 198 個項目。已公開下載並核對 4 件文件附件，另完成 26 項公開回讀。[查看文件修訂 1 驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json)。

前版檔案 [MyPad-Workshop-v0.2.92-docs-r1.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r1.zip) 的 SHA-256 為 `f5f9c6fa895f5d94c0c5597e13f138bb07b9eeb19104637f497bc50aa025f676`。請用下方獨立校驗檔核對本次修訂。

文件修訂 3 補齊教師刪除與還原規則、前次公開下載驗收結果。程式、安裝檔及更新通道不變，已更新程式的老師無須重新安裝。

[程式公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r1-publication.json) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.92/MyPad-Workshop-v0.2.92-docs-r3.zip.sha256) · [文件回讀](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.92-docs-r3-publication.json)

## 歷史紀錄

以下內容僅適用於各自標示的舊版本。

## MyPad 雲端版 v0.2.91 · Windows 雲端工具 0.1.22 · 文件修訂 1 · 2026-12-14

### 留言網址與縮圖

在留言或回覆貼上以 https://、http:// 或 www. 開頭的網址。送出後，點網址或下方的預覽卡即可另開分頁。舊留言重新載入就會套用，無須重新張貼。

展開留言並捲到連結時，系統才讀取公開網頁的封面、圖片或 YouTube 縮圖。同一則留言的相同目的網址只顯示一張卡片，最多顯示 8 張，其餘網址仍能點擊。網站未提供圖片、需要登入或讀取失敗時，保留網址與可用的網站資訊。

[操作方式與隱私說明](https://github.com/coollinyoung/mypad/blob/main/docs/COMMENT-LINKS.md)

在「軟體更新」檢查並下載，下課後更新原看板，保留原部署網址、登入設定、課程與附件。

[完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.91/MyPad-Workshop-v0.2.91-docs-r1.zip) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.91-docs-r1-publication.json)

### 本版驗收

雲端看板 782 項、Windows 工具 103 項自動化測試通過，合計 885 項，零失敗。工具封裝內 26 個檔案核對一致。隔離驗證登入取消、逾時、關閉視窗與更新紀錄。

原 Google 看板已從 v0.2.90（第 29 版）原址更新至 v0.2.91（第 30 版）。更新前已核對加密備份。上傳回應中斷後，先確認雲端內容符合簽章再接續原工作。原網址回應 HTTP 200，前端程式、樣式與留言預覽功能均核對通過。原網址、權限、授權範圍與 9 個 Drive 項目的資訊及可用校驗碼均保留。

使用雲端本機預覽與模擬服務，以虛構教師驗證留言、回覆、多網址、中文標點、重複連結、另開分頁、編輯後移除舊網址、重載、放大閱讀及 390 像素窄螢幕。未在正式課程張貼測試留言。未執行安裝精靈，EXE 未加 Windows 程式碼簽章，更新清單另有簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

### 正式發布後公開下載驗收（2026-12-14）

雲端看板與 Windows 工具各有 9 件及 10 件正式附件。合計 19 件公開下載的大小與 SHA-256 均相符，另核對 8 個 Pages 資源及 15 個 GitHub 原始檔。

看板 782 項、工具 103 項自動測試通過。兩套簡報各 105 頁，教師部署包 34 項，文件修訂 1 的完整離線包 189 項，清單內 188 項校驗通過。

已從舊版查到 v0.2.91 及工具 0.1.22，兩條線上更新通道的簽章、下載、快取重讀與最新版判定通過。Google 原看板另已原址更新至第 30 版，HTTP 200，網址、存取權限、授權範圍與 9 個 Drive 項目一致。

兩個單機版的 releaseLabel 修正不適用於雲端版。看板為 0.2.91，Windows 工具為 0.1.22，首次設定協定維持 0.2.69。原發布為文件修訂 1，本次只將文件更新至修訂 2。

GitHub 的驗收紀錄、置頂操作、留言連結與最終交付清單共 5 份文件均與離線包相符。

Windows 安裝精靈未在使用者電腦執行。本次不包含學生真人跨裝置、ilovecoollin 或正式課程寫入測試。

正式程式提交 9d0f86354075087db5e21eeec1b745e41881128d，更新通道提交 694aaf752146cc70dedc79126db4d93fecaecaf7，發布後驗收提交 bb58596af1b0bf12f1f7b54799e812a062411c5b。

前端從 src/responses-client.js、src/link-preview.js、src/link-preview-client.js、src/client.js、src/styles.css 追查，並核對 src/link-preview.gs 和 src/bundle.js。留言與回覆的回歸測試在 test/comment-links.test.mjs。

原發布的 MyPad-Workshop-v0.2.91-docs-r1.zip 僅供追溯，其 SHA-256 為 b831c03ddf1f7bcf9bed12f8705985774b2437677f15e8a197765ce48d5f973b。

[程式驗收原始紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.91-docs-r1-publication.json)

### 文件修訂 1

文件修訂 1 同步驗收紀錄、留言網址與縮圖、版號說明及正式發布後的公開下載驗收紀錄。這次只更新文件，保留原網址與資料，無須重新安裝或部署。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

完整離線包解壓後請開啟 START.html。原發布紀錄位於 docs/releases/v0.2.91-docs-r1-publication.json。新版 ZIP 請使用同名版本的獨立校驗檔，文件發布後的驗收紀錄另存於 GitHub。

[完整離線說明包（文件修訂 1）](https://github.com/coollinyoung/mypad/releases/download/v0.2.91/MyPad-Workshop-v0.2.91-docs-r1.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.91/MyPad-Workshop-v0.2.91-docs-r1.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.91-docs-r1-publication.json)



以下紀錄僅適用於所列舊版本。

## MyPad 雲端版 v0.2.90 · Windows 雲端工具 0.1.21 · 文件修訂 1 · 2026-12-14

有管理權限的老師可按貼文右上角的圖釘置頂，再按一次即可解除。學生可看到置頂標記。

在「欄位」版面拖曳貼文左上角的把手，可調整同一區內的順序或跨欄移動。也能聚焦把手後按上下鍵排序、左右鍵換欄，或在「⋯」選「移動貼文…」。移到另一欄時仍會置頂。若要排進一般貼文，請先解除置頂。

欄位和表格各欄置頂，電子牆將各欄的置頂貼文集中排在前面。時間軸各欄先列出置頂貼文，其餘依建立時間排列。地圖調整清單順序，保留地點座標。置頂不會改變隱藏、排程或審核規則。

在「軟體更新」檢查並下載，下課後按「結束授課並更新」。保留原 Google 看板網址、登入設定、課程與附件。請沿用原部署，不要新建看板。

[完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.90/MyPad-Workshop-v0.2.90-docs-r1.zip) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [發布後公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.90-docs-r1-publication.json)

### 本版驗收

雲端看板 778 項、Windows 工具 103 項自動化測試通過，合計 881 項，零失敗。工具封裝內 26 個檔案核對一致。隔離驗證登入取消、逾時、關閉視窗與更新紀錄。

原 Google 看板已從 v0.2.89（第 28 版）原址更新至 v0.2.90（第 29 版）。更新前已核對加密備份。上傳回應中斷後，確認雲端內容符合簽章再接續原工作。原網址回應 HTTP 200，前端程式、樣式與圖釘均核對通過。原網址、存取權限、授權範圍與 9 個 Drive 項目的資訊及可用校驗碼均保留。

以本機預覽和虛構教師測試圖釘切換、多篇置頂排序、跨欄移動、重新載入及 390 像素窄螢幕，均通過。未在正式課程新增測試貼文。未執行 Windows 安裝精靈，EXE 未加 Windows 程式碼簽章，線上更新清單另有簽章。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

## MyPad 雲端版 v0.2.89 · Windows 雲端工具 0.1.20 · 文件修訂 1｜2026-12-14

在「設定」→「看板工具」→「AI 助教」選「欄位與貼文」，輸入欄位數、貼文總篇數及教學需求。也可選「只建欄位」或「只寫貼文」。

免金鑰練習可選「匯入」→「欄位與貼文範例」→「預覽貼文」。先改欄名、調整貼文歸屬，再按「確認發布」或「確認建立」。

同名可見欄位會沿用，隱藏欄位受保護。每批最多 20 篇，每個看板合計最多 50 欄。復原時貼文移至回收桶，只封存本批新建且未被修改、沒有其他貼文的欄位。

教師在預覽中改欄名時，貼文歸屬會跟著調整。外部工具可用 `create_posts` 同送 `sections` 與 `posts`，只建空欄時傳入 `posts: []`。預設送審，教師確認後才寫入。單欄操作 `create_section` 限明確授權直接發布的金鑰使用。

[AI 助教操作與 API 串接](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.20/MyPad-Cloud-Installer-0.1.20-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-v0.2.89.zip) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r1.zip) · [校驗碼](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r1.zip.sha256) · [發布後回讀紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

在「軟體更新」檢查並下載，下課後按「結束授課並更新」。工具升級後再確認原看板版本。已是 v0.2.89 的看板重新整理即可。0.1.4 或更舊的工具請用原 Windows 帳號覆蓋安裝。沿用原部署與資料，免重新設定。

[最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md)

### 本版驗收

雲端看板 774 項、Windows 工具 103 項自動化測試通過，合計 877 項，零失敗。工具封裝內 26 個檔案核對一致。隔離環境已驗證登入取消、逾時、關閉視窗及舊更新工作核對。

AI 助教支援建立空欄、批次建立欄位與貼文及沿用原有欄位。已驗證預覽與欄位分配、同名欄位沿用、隱藏欄位保護、送審與直接發布權限、批次操作與撤回保護。外部模型使用模擬回應。

原 Google 看板已從 v0.2.88（第 27 版）原址更新至 v0.2.89（第 28 版）。更新前讀回並驗證加密備份。上傳回應中斷後，先核對雲端內容與目標一致，再接續原工作。原網址回應 HTTP 200，前端程式、樣式及 AI 新選項均核對通過。網址、存取權限、授權範圍及 9 個 Drive 項目的資訊與可用校驗碼均保留。

學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。未使用真人 ChatGPT、Gemini 帳號或付費模型。Windows 安裝檔未加 Authenticode 簽章，線上更新清單另有數位簽章。

Windows 安裝程式 MyPad-Cloud-Installer-0.1.20-x64.exe 共 127595560 bytes，SHA-256 為 280bfd18f84c24c60b53a5045e7f7c9cb0ae5c1939cca6d2e02c57fdf69d0794。Windows EXE 未加 Authenticode 簽章。看板與工具更新清單均使用 Ed25519 簽章。

### 程式正式發布後的公開下載驗收

看板 9 個、Windows 工具 10 個，共 19 個正式附件均已匿名下載並核對 SHA-256。另核對 8 項 GitHub Pages 資源、9 份 GitHub 原文，並在 main 核對 39 份相關檔案。教師部署包有 34 個檔案，3 個部署檔與簽章內容一致。文件修訂 1 的離線包共 176 個檔案，175 筆清單校驗通過，174 份對應 Git 檔案一致。

在公開教師部署包的示範環境建立 3 欄、3 篇貼文，驗證欄名調整及整批撤回，再只建 3 個空欄。隔離環境由 v0.2.88 與工具 0.1.19 檢查更新，驗證兩份 Ed25519 簽章、下載、快取重讀及最新版辨識。未在授課電腦覆蓋安裝工具，未在原看板新增測試貼文。

原版 [MyPad-Workshop-v0.2.89-docs-r1.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r1.zip) 的 SHA-256 為 `7055fbf5c26457e5cfdde3ff96d934a16b379dab207bf8284393145b5150a25f`。請用下方獨立校驗碼核對新版文件。

[正式發布驗收原始紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

### 文件修訂 1（2026-12-14）

文件修訂 1 收錄驗收紀錄及程式正式發布後的公開下載驗收紀錄。保留原網址與資料，無須重新安裝或部署。解壓後開啟 START.html。本次文件包的公開下載驗收另存於 GitHub，方便獨立核對 ZIP 的 SHA-256。

[完整離線說明包（文件修訂 1）](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r1.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.89/MyPad-Workshop-v0.2.89-docs-r1.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.20-validation.json) · [工具實測](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.20-acceptance.md) · [公開下載紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.89-docs-r1-publication.json)

## MyPad 雲端版 v0.2.88 · Windows 雲端工具 0.1.19 · 文件修訂 4｜2026-12-13

文件修訂 4 將修訂 3 發布後的 44 項公開回讀、兩筆提交、附件與交接文件校驗碼補入 版本驗收紀錄。保留 26 份必讀文件連結。看板仍為 v0.2.88，Windows 工具仍為 0.1.19。無須重裝或重新部署，原網址、登入設定、權限、課程與附件維持不變。

[完整離線說明包（文件修訂 4）](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip.sha256) · [修訂 4 公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r4-publication.json)

僅維護 coollinyoung/mypad。保留原 Google 專案、部署 ID、/exec 網址、授權和所有資料。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。本機版 mypad-standalone 與板橋國小版 pcps-mypad-standalone 均不得改動。未重做真人登入、付費模型或外部聊天帳號串接、正式課程試貼及 250 人負載測試。

### 功能表圖示對齊

在看板右上角按齒輪，開啟「功能與設定」。左側圖示排成一直線，選項文字從同一位置開始。「班級代碼與 QR 碼」維持單行。

手機上可左右滑動上方的分類列。教師可開啟「班級代碼與 QR 碼」，學生則會看到「看板 QR 碼」。

[藍白版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-103) · [墨綠版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-103)

在 Windows 雲端工具按「軟體更新」→「檢查更新」→「下載更新」。下課後按「結束授課並更新」。若先更新工具，重新開啟後請再確認原看板已是 v0.2.88。已更新者直接重新整理看板，免重跑首次設定。工具 0.1.4 或更舊版本請用同一 Windows 帳號覆蓋安裝 0.1.19。

[Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) · [完整離線說明包（文件修訂 4）](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip) · [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip.sha256)

藍白版與墨綠版簡報各 105 頁。第 92 頁介紹線上更新，第 101 頁示範地圖，第 102 頁示範 AI 助教，第 103 頁介紹功能表和班級 QR 碼。

[最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md)

### 功能表維護

維護 src/styles.css 的 .settings-nav 時，分類按鈕使用 justify-content: flex-start 靠左排列，圖示寬度固定為 1.375rem 且不得壓縮。QR 碼按鈕使用內框，與其他分類共用間距。681 像素以上垂直排列，680 像素以下左右滑動。test/board-zoom.test.mjs 檢查兩個臨界寬度。

### 文件修訂 3 發布後公開下載驗收

[44 項公開回讀明細](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r3-readback.json) · [修訂 3 附件回執](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r3-publication.json) · [修訂 3 原包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r3.zip) · [修訂 3 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r3.zip.sha256)

- [修訂 3 文件與離線包提交 93ed4654274785362058d8801e154bbf26835745](https://github.com/coollinyoung/mypad/commit/93ed4654274785362058d8801e154bbf26835745)
- [修訂 3 公開下載驗收提交 5a12c98060359e7eff436eeb0ea86c7c8e30b5ae](https://github.com/coollinyoung/mypad/commit/5a12c98060359e7eff436eeb0ea86c7c8e30b5ae)

修訂 3 的兩個發布頁各新增完整離線 ZIP 與校驗檔。原有 23 個附件全部保留，當時看板共 13 個、工具共 14 個，合計 27 個附件。新增 4 個附件都通過匿名下載、檔案大小與 SHA-256 驗證，兩份 ZIP 內容相同。

修訂 3 發布後有 44 項公開回讀通過，其中 GitHub 原始檔案 35 項、GitHub Pages 9 項，失敗 0 項，使用額外避開快取參數 0 項。修訂 4 封裝前已重新比對這 44 項，結果與修訂 3 交接時的檔案大小及 SHA-256 全部相同。

修訂 3 的 MyPad-Workshop-v0.2.88-docs-r3.zip 為 13596767 bytes，共 171 個檔案，170 筆清單校驗通過，169 個對應 Git 檔案一致。START.html 的內部連結與 OFFLINE-MANIFEST.json 均經核對。原包的驗收紀錄、版面和地圖教學均與封裝提交逐位元組相同。

| 修訂 3 封裝原檔 | SHA-256 |
|---|---|
| 完整離線 ZIP | 3c103dbe3a81ee32e0482c857f32849e62be2b436f7c7e3c6fcd3ab36e5ff6e4 |
| BOARD-LAYOUTS.md | 3b35acf6c5430392e0f70943b1e624daa95526227bfbdd1f17b68375573118e9 |
| MAP.md | 4658e6c92bf771a8e235f339ea518a91a05ca1966416119d3591b06f54e3406a |
| FINAL-DELIVERY.md | 683d03665fadfc46ed3fe9aa0dba81c0fd118c12f4970a8885e64a140b501696 |

藍白與墨綠簡報各 105 頁。離線與網站均以 1440、390 像素抽查第 6、47、49、52、86、89、92、101、102、103、104 頁，無 JavaScript 執行錯誤。第 104 頁的裝飾未遮住文字或連結。135 個模組符合結構基準。871 項測試是原程式發布時的紀錄。


本次完整離線包以[修訂 4 附件回執](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r4-publication.json)及[修訂 4 公開回讀明細](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r4-readback.json)為準。這兩份結果在發布後產生，獨立保存。避免為了把本包的雜湊寫回本包而反覆升版。

### 文件修訂 1 發布後公開下載驗收

[修訂 2 原包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip.sha256) · [修訂 2 公開下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

- [文件與離線包提交 077b28821067a89cd43b6bf6c4e682e780f7b166](https://github.com/coollinyoung/mypad/commit/077b28821067a89cd43b6bf6c4e682e780f7b166)
- [公開下載驗收提交 745062c5deede5fdda8514b5a2d53ef9d98ebc2c](https://github.com/coollinyoung/mypad/commit/745062c5deede5fdda8514b5a2d53ef9d98ebc2c)

修訂 2 在兩個正式發布頁各新增 ZIP 和校驗檔。原有 19 個附件均保留，當時看板 11 個、工具 12 個，合計 23 個附件。新增 4 個附件均通過匿名下載、大小與 SHA-256 驗證。兩份 ZIP 相同，40 項公開網址及檔案回讀全數通過，零失敗，無須加上避開快取的查詢參數。

修訂 2 的 MyPad-Workshop-v0.2.88-docs-r1.zip 為 13572483 bytes，共 169 個檔案。168 筆清單校驗全部通過，167 個對應 Git 檔案一致。START.html 內部連結均有效，原始提示詞及手冊與當時 GitHub 版本逐位元組相同。兩版簡報各 105 頁，離線與網站各以 1440 和 390 像素抽查第 6、47、49、52、86、89、92、101、102、103、104 頁，未出現 JavaScript 錯誤。

| 修訂 2 原檔 | SHA-256 |
|---|---|
| 完整離線 ZIP | c75c7573396ebbcdbe570f36f6ac6784bcccd51dc3fd18b9dcc23512a898b685 |

上述校驗碼只用於修訂 2 的封裝原檔。修訂 3 收錄發布後的前兩次驗收回執，並保留所有舊包。核對修訂 3 時請使用上一節的修訂 3 校驗檔及回執。

### 文件修訂 1 的正式發布結果

修訂 1 正式發布時，看板 9 個附件、工具 10 個附件，合計 19 個附件均已匿名下載並核對 SHA-256。GitHub Pages 8 項與 GitHub 原始文件 9 項均通過核對。發布回執提交後，另從 main 回讀 28 個公開檔案，內容一致。兩個正式標籤指向同一份程式提交。

原 Google 看板已從 v0.2.87（第 26 版）在原址更新至 v0.2.88（第 27 版）。更新前已讀回加密備份。上傳回應中斷後先核對雲端內容，再接續原工作。原網址回應 HTTP 200，程式與樣式符合建置結果，存取權限、授權範圍及 9 個 Drive 項目比對一致。

隔離環境從看板 v0.2.87、工具 0.1.18 檢查正式通道，成功取得 v0.2.88 和 0.1.19。兩份 Ed25519 簽章、下載檔案 SHA-256、快取重讀及最新版不再提示更新均通過。未在授課電腦覆蓋安裝，Windows EXE 尚無 Authenticode 簽章。

雲端看板 768 項、Windows 工具 103 項，合計 871 項自動化測試通過，零失敗。核對工具封裝內 26 個檔案，並在隔離環境測試取消登入、逾時、關閉視窗和舊工作核對。

以模擬師生身分在 320 至 1440 像素間測量 9 組視窗與字級，共 18 組畫面。教師 7 個、學生 4 個圖示中心線偏差均為 0 像素。放大至 150% 後，桌面文字起點一致，兩種 QR 碼標籤維持單行。正式網址讀回的前端搭配模擬登入和資料，與本機建置的量測結果相同。

| 修訂 1 發布步驟 | GitHub 提交 |
|---|---|
| 程式與交付內容 | [b5d6d198b00a9e7ccc29d16583fb1aed05111779](https://github.com/coollinyoung/mypad/commit/b5d6d198b00a9e7ccc29d16583fb1aed05111779) |
| 啟用更新通道 | [d7b92da92d944a91e843fd3e4690c81ad71bfd4f](https://github.com/coollinyoung/mypad/commit/d7b92da92d944a91e843fd3e4690c81ad71bfd4f) |
| 公開下載驗收 | [2fed4ee9590397c974d92b8015c19cb292a10543](https://github.com/coollinyoung/mypad/commit/2fed4ee9590397c974d92b8015c19cb292a10543) |

| 修訂 1 檔案 | 位元組 | SHA-256 |
|---|---:|---|
| [MyPad-Cloud-Installer-0.1.19-x64.exe](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) | 127591571 | d1f2689c8952fc3c26c5367ae744349e6e04d18b9ed6d5a436b899aebb632b24 |
| [MyPad-v0.2.88.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) | 18616197 | 8df3f71b6cc44ead765dfb47ff09cba352ba08681307927ff1f152133ec33d5d |
| [MyPad-Workshop-v0.2.88-docs-r1.zip](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) | 13560020 | f458b5b7160b683de1947ba519236ed612734c6739939933d1253cb7e1737720 |

教師部署包有 34 個檔案，3 個部署檔與已簽章的更新內容一致。修訂 1 離線包有 168 個檔案，167 筆清單校驗通過，166 個對應的 Git 檔案一致。修訂 1 的驗收 JSON 已自修訂 2 起隨包提供。

[修訂 1 原包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip) · [修訂 1 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r1.zip.sha256) · [原程式發布與線上更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

[看板驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-validation.json) · [工具驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.19-validation.json) · [原程式公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

開啟「設定」→「看板工具」→「AI 助教」。先選「匯入」→「載入範例」→「預覽貼文」。每批可編輯 1 至 20 篇，調整欄位、顏色、排程、圖釘與連結，再按「確認發布」。

使用 ChatGPT 或 Gemini 網頁可先複製提示詞，再匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

在「看板外觀」的「版面配置」選「地圖」。左側清單依欄位顯示貼文與縮圖。點清單會移到對應圖釘，點圖釘也會選取貼文。手機可從左下角展開清單。未設定地點的貼文集中在下方「未定位」區。

放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

變更設定、發布貼文、留言或按讚時，看板上方不再出現白色長條，貼文位置也不會被往下推。一般結果仍可用螢幕閱讀器聽取。操作失敗或需要手動處理時，請查看左下角的提示。按「×」即可關閉。

教師、協同教師和學生每次登入雲端版都先到「我的看板」。從課程連結或班級 QR 碼登入也一樣。還沒加入課程時，請在首頁輸入六位班級代碼，再點選課程卡片。從文字雲登入時，請點選標示「文字雲活動」的卡片。

已登入時，主動點選課程、開啟指定連結或重新整理課程，會保留原目的地。清單讀取失敗可在首頁按「重新讀取」。嵌入展示頁不顯示私人課程清單。

已有看板的老師請在「軟體更新」確認原看板升到 v0.2.88，無須重跑首次設定。原網址、Google 授權、課程與附件保留。

選錯帳號、關閉 Google 分頁或登入沒有回應時，回到工具按「取消等待」或 Esc，再按「重新連接／切換帳號」。登入最長等待 2 分鐘，未完成時保留原帳號與看板設定。登入、檢查或下載期間可直接按右上角 ×。若已送出雲端部署變更，請選「保留進度並關閉」，下次先檢查更新。

若更新中斷，先核對原帳號與看板，到「軟體更新」按「檢查更新」。工具比對原部署、網址、權限、正式程式及編輯器內容後，才會封存已失效的工作。加密備份仍保留。若有未發布的修改或權限差異，請先核對，勿強制覆寫或重跑首次設定。

[安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.19/MyPad-Cloud-Installer-0.1.19-x64.exe) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-v0.2.88.zip) · [完整離線包](https://github.com/coollinyoung/mypad/releases/download/v0.2.88/MyPad-Workshop-v0.2.88-docs-r4.zip) · [更新實測](https://github.com/coollinyoung/mypad/blob/main/docs/releases/cloud-installer-v0.1.19-acceptance.md)

[五種版面教學](https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-LAYOUTS.md) · [簡報示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-100)

按右上角齒輪，選「看板外觀」→「版面配置」。點選版面即可預覽，等「已保存」出現，全班就會套用同一種版面。

「欄位」可拖曳整理貼文。「電子牆」把各欄貼文排在一起，卡片會標示欄名。「表格」依欄位分組，每篇貼文一列。「時間軸」依欄位展開，各欄按建立時間從左向右排列。「地圖」依地點呈現貼文，未設定座標的貼文保留在「未定位」區。

「班級代碼與 QR 碼」維持單行。電腦上的設定面板固定在右側，手機小螢幕改用全螢幕，可左右滑動上方分類。

原有看板預設沿用欄位版面。切換版面不會改寫貼文順序，也不會公開隱藏欄位或未到發布時間的貼文。

在「看板外觀」點選背景時，設定視窗不再用遮罩或陰影壓暗看板。視窗旁看到的顏色和亮度，關閉後保持一致。

開啟看板右上角的齒輪，選「看板外觀」，往下捲到「背景設定」。先選分類，再點縮圖。勾號表示目前選用的背景，等「已保存」出現後即可關閉。

內建 42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。照片包含留白較多的海面、雲朵與霧山。舊看板會沿用原背景。

切換分類只會瀏覽，點選縮圖才會套用並自動儲存，全班同步。滑鼠停留可看名稱。也可在「純色」自訂顏色、在「自訂」上傳圖片，或按「恢復預設背景」。

[110 款背景圖庫教學](https://github.com/coollinyoung/mypad/blob/main/docs/BACKGROUND-GALLERY.md) · [簡報操作示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-100)

老師新增或編輯自己的貼文時，展開主題下方的「顯示時間」，依臺北時間設定「開始顯示」和「停止顯示」。開始留白就立即顯示，停止留白就持續顯示。

設定未來的開始時間後按「排程發布」。貼文到期會自動隱藏，原文、留言與附件都會保留。在原欄展開「排程與已到期」，按「編輯貼文」修改或清除時間，再按「儲存變更」。

在「看板外觀」點選佈景、字型或貼文寬度，畫面立即套用並自動儲存。可選黑體、明體、楷體或預設字型。標準欄寬為 230 像素，寬版為 340 像素。舊看板未設定時保留寬版。

[貼文排程與看板外觀](https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md) · [簡報操作示範](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-97)

在欄位標題旁按「⋯」→「隱藏欄位」，即可暫時收起整欄。要逐欄開放或一次調整多欄，請選齒輪 →「看板工具」→「欄位顯示設定」，勾選要顯示的欄位，再按「套用設定」。

教師投影與學生看板同步顯示已開放的欄位。隱藏會保留原來的貼文、留言、投票與附件。全部隱藏時，教師可從看板中央的「欄位顯示設定」重新開放，學生暫時無法投稿。

0.1.5 以上工具請從「軟體更新」按「檢查更新」，下載並驗證後，下課時按「結束授課並更新」。若先安裝工具，重開後請再確認原看板版本。看板已是 v0.2.88 即可開啟，不必重複部署。0.1.4 或更舊工具請用同一 Windows 帳號覆蓋安裝。

[欄位操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md) · [最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-v0.2.141.md) · [驗收報告](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-validation.json)

「看板外觀」開啟時，.function-drawer 的 ::backdrop 須透明，視窗外側不得投影。保留其他設定頁的遮罩、原有關閉操作、背景識別碼及自動儲存。請用開關視窗前後同一區域的像素比對預覽效果。

[修訂 1 的下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.88-docs-r1-publication.json)

程式從 src/board-layout.js 產生各版面。版面設定 `boardLayout` 支援五種值，分別是欄位 `columns`、電子牆 `wall`、表格 `table`、時間軸 `timeline` 和地圖 `map`。舊看板未指定時沿用 `columns`。時間軸以各欄內的貼文建立時間排序顯示，缺少時間的貼文排在末尾。保留欄位、附件、排程與學生權限限制，並核對課程複製、ZIP 匯入與舊客戶端保存。

## 先前版本紀錄

以下依當時的版號與驗收範圍保存。現行版本及下載請以上方清單為準。

雲端 v0.2.77（文件修訂 1）：看板底列改為透明，與標題區一同透出原背景；深色及照片背景沿用對比文字與陰影，保留底部操作留白。Windows 雲端工具維持 0.1.3，從簽章通道取得 0.2.77 後更新原部署。

本次雲端自動測試 715 項、Windows 雲端工具測試 37 項全部通過；註解基準 114 模組核對通過。隔離瀏覽器以 1920／390 寬度檢查預設、海洋、暮色、紋理、深色、照片及上傳圖片背景，共 14 個情境通過；雙配色簡報各 97 頁，第 95 頁同步透明底列教學。模擬與隔離測試不等同真人 Google 驗收。

2026-12-12 已由原教師本人完成 Google 登入驗收：原正式部署從實際讀回的 v0.2.72／Google 第 13 版更新至 v0.2.77／第 14 版，沿用原 /exec。部署更新後，原存取設定、OAuth 範圍及 9 個 Drive 項目（3 個資料夾、6 個檔案，含 3 份 board.json）的中繼資料與檔案雜湊比對一致；部署工具未寫入 Script Properties 或課程檔案、未重跑 Setup。登入後「我的看板」仍有 3 個課程，原驗收課程 4 篇貼文及文字／PDF 附件入口仍在；整頁重新整理後教師身分、內容與透明底列保留。正式頁面 footer 背景讀值為 rgba(0, 0, 0, 0)，已目視確認黃底連續透出。不同背景的 14 項檢查屬隔離測試；瀏覽器另完成黃底及既存綠底的唯讀檢查。

部署完成、尚未進行瀏覽器驗收時，9 個 Drive 項目完全一致。後續唯讀核對發現獨立學生驗收課程於 00:09 儲存了綠色背景 #d6e5d6；以 Google Drive 檢視器內容及更新前後 SHA-256 交叉比對，確認唯一差異為背景欄位、外觀操作紀錄與版本數，課程內容和學生名單不變，其餘 8 項完全一致。沒有覆蓋或復原這個背景設定。正式頁面另以已儲存的綠底重新整理驗收，背景與透明底列均保留。

ilovecoollin 測試維持刪除／停止；兩個單機版未改動。學生真人手機跨裝置與 250 人負載沒有重測，不得冒稱通過。

[結構化驗收](releases/v0.2.77-validation.json)

---

# v0.2.70 驗證範圍

本版自動測試使用模擬 Google 服務，並以本機 Chrome 檢查精靈與簡報；未重新完成真實師生 Google 登入或切換既有 PCPS 線上設定。Google 學校政策與 OAuth 正式發布／驗證要求仍適用，不能保證不需網域驗證。250 人負載測試本次略過，不承諾 5 秒同步。

[本版機器可讀記錄](releases/v0.2.70-validation.json) · [轉換指引](GOOGLE-ONLY-ENTRY.md)。

歷史各功能實測見 [v0.2.68 檢查](FUNCTIONAL-REVIEW-2026-12-07.md)，不表示本版重新執行。

本次為安裝排錯教材與部署包更新，沒有修改登入流程。使用者提供的教師登入畫面是補充證據，不等於新的完整線上驗收。
