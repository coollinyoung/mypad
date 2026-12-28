# MyPad 雲端版研習教材發布

## 工具 v0.1.74 改用備份匯入還原課程

這次只更新 Windows 雲端安裝工具。原看板已是 v0.2.141 時，請直接開啟原網址，不必重新部署。工具不再提供「工作與版本復原」。

要還原一堂課，請在「教學空間 → 資料與備份」選「匯入看板備份」，從 MyPad/Pad 選檔。部署擁有者也可選「匯入整機備份」，從 MyPad/Server 選檔。核對帳號、名稱和日期，按「確認匯入」，再到「我的看板」查看副本。原課程與原網址都會保留。

## OpenAI 與 Gemini 生成及預覽修正

在「看板工具 → AI 共用金鑰」選擇服務並套用金鑰。「已設定」只代表本分頁已暫存金鑰。開啟「AI 助教 → 生成貼文」，先試一篇不含個資的題目，按「生成並預覽」，核對後再發布。

展開「指定模型」，留白使用預設值。OpenAI 改用 gpt-6.1-terra，Gemini 使用 gemini-4-hydrogen。若專案無權使用，請改選可用型號。費率依模型而異。失敗會保留題目，請依提示核對權限、額度或服務狀態後再手動重試。

## 畫筆、步驟與蓋章後，背景維持滿版

在內容較少的看板開啟「畫筆」，畫第一筆、放置步驟編號或蓋章時，背景會持續覆蓋整個視窗。按「復原」「重做」或「完成」後，底部也不會露出底色。

若筆跡超出視窗，仍可用「移動」捲動查看。既有背景、貼文及畫記都會保留，無須重新設定。更新完成後，請先儲存工作再重新整理原看板。

## AI 共用金鑰新增「查看 API 金鑰申請圖解」

教師開啟「功能與設定 → 看板工具 → AI 共用金鑰」，選 Gemini 或 OpenAI，按「查看 API 金鑰申請圖解」另開教學分頁。Gemini 見第 2 頁，OpenAI 見第 4 頁。切回原分頁即可繼續設定。在同一分頁、同一看板與同一教師帳號下，AI 助教和 AI 學習評量共用這個設定。

兩個工具的「設定共用金鑰」都開啟同一個遮蔽欄位。金鑰只暫存在記憶體，切換服務或重新整理後須重新設定。請勿把金鑰貼到貼文、投影或傳給他人。設定時不呼叫模型，使用前請確認校方規範、預覽內容和費用。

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

[線上更新操作](https://github.com/coollinyoung/mypad/blob/main/docs/ONLINE-UPDATES.md) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141-docs-r2.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141-docs-r2.zip.sha256) · [修訂驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.141-docs-r2-publication.json)

雲端工具 0.1.74 內附看板 v0.2.141。先更新工具，僅在原看板版本較舊時才於下課後確認更新，保留原網址和資料。

## 先核對工具，再核對原看板

先在原 Windows 電腦開啟「軟體更新」，按「檢查更新」。若有工具更新，請先下載，通過驗證後於下課時確認安裝。重開工具，用原 Google 帳號核對原專案、部署 ID 和 /exec 網址，再檢查原看板的實際版本。

以通過簽章驗證的更新清單為準。看板同版免部署，只有原看板較舊時才下載並驗證，於下課後按「結束授課並更新」。版本較新、無法讀取、網址不符或驗證失敗時請停止，勿降版、建立新部署或重跑首次設定。

## 課程分享包的容量怎麼算

一般附件每檔上限 100 MiB，MP4、MP3 每檔上限 1 GiB。每篇貼文的附件合計最多 1 GiB，整份課程分享包的附件和看板背景合計最多 3 GiB。請依清單中的檔案大小加總，勿以壓縮後的 ZIP 大小判斷。

[完整離線部署包（含 Windows 安裝程式）](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Cloud-Offline-v0.2.141-docs-r2.zip.sha256) · [協同教師與 Google 授權說明](https://github.com/coollinyoung/mypad/blob/main/docs/CO-TEACHING-DRIVE.md)

## 畫筆與共作白板九種工具統一紫色指標

在畫筆或共作白板上，畫筆、螢光筆、步驟、直線、箭頭、圖形、蓋章、橡皮擦和框選擦除都使用紫色箭頭。

用箭頭尖端對準要畫、蓋章或擦除的位置。移動畫面時顯示手型，移動底圖時保留移動指標，切回繪圖工具就恢復紫色箭頭。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 登入帳號與 Google Drive 分列對齊

看板上方顯示姓名。連接 Google Drive 後，「登入帳號」與「Google Drive」上下分列，標籤與信箱起點各自對齊。

長信箱可從功能表查看完整內容。切換身分或中斷連接時會更新顯示，原有登入與授權方式不變。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 畫筆與共作白板直線及框選擦除

在看板畫筆或共作白板選「直線」，拖曳預覽，放開即畫出直線。可調整顏色與粗細。

選「框選擦除」並拖出矩形，放開後會整筆移除碰到選框範圍且有權刪除的筆跡與圖形。框在空心圖形內不碰邊線就會保留。原本的橡皮擦仍可擦除單筆。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 畫筆與共作白板幾何及文具圖形

按「畫筆」再選「圖形」。點選矩形、梯形、星形等 12 種幾何圖形，或鉛筆、橡皮擦、圓規、兩款三角板、量角器、直尺等 7 種文具圖形。

點一下放置，或拖曳預覽大小，放開完成。可換顏色和粗細。共作白板依權限同步，兩指平移不誤畫。文具是插圖，橡皮擦圖形不會擦除筆跡。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 看板分區捲動與共作白板多指平移

在長欄位上滾動滑鼠只捲該欄。要捲整頁，將游標移到視窗最右側再滾動。用兩指或三指左右拖曳，看板和下方捲軸會一起移動。

在共作白板上用兩指或三指向任意方向平移。滾輪以游標為中心縮放 10%～600%，按「回復原點」回到 100%。每人視角獨立，唯讀也可操作。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 共作白板縮放、手型平移與回復原點

所有共作者可用畫面滑桿縮放 10%～600%。選手型向四方拖曳，再選畫筆即可在原框外書寫。按「回復原點」回到初始 100%。

每人獨立檢視，底圖、筆跡一起移動。底圖本身仍可另調 10%～500%。唯讀可移動畫面，不可書寫。

網頁只備份單板 MyPad/Pad。整機由啟動程式或雲端工具操作，保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 看板首頁與選單全面移除整機備份

「我的看板」、齒輪「看板資料」、Drive 管理及貼文都不提供整機操作、前綴、結果或連結。保留 Drive 授權及教材。

看板資料只提供「備份看板」與「匯入看板」。只列自己擁有的看板，存入 MyPad/Pad，匯入建立副本。

整機僅用啟動程式或雲端工具「資料與備份」。保留 MyPad/Server、612-MyPad-YYYYMMDD-1 及舊備份。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 看板選單僅備份及匯入單一看板

齒輪「看板資料」只提供「備份看板」與「匯入看板」。只列登入帳號擁有的看板，匯入建立副本，原看板不變。

單一看板存入 MyPad/Pad。選單不顯示整機操作、前綴、狀態及連結。

整機請從啟動程式或雲端工具的「資料與備份」操作，MyPad/Server 和 612-MyPad-YYYYMMDD-1 等自訂命名保留。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 整機備份自訂檔名前綴

在「資料與備份」選整機備份，輸入班級或科目作為檔名前綴，留空沿用原名。存放位置為 MyPad/Server。

例如填入 612，第一份為 612-MyPad-YYYYMMDD-1，同日再備份為 -2。依臺灣日期及前綴分別編號。

看板資料仍存 MyPad/Pad，原備份可以繼續匯入。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 整機備份與看板資料分流

啟動程式「資料與備份」分為整機備份與看板備份。整機使用 MyPad/Server，名稱為 MyPad-YYYYMMDD-1。

看板選單開啟「看板資料」，按「備份看板」選擇自己擁有的看板，或按「匯入看板」選取備份另建副本。

單板存入 MyPad/Pad，以看板名稱-YYYYMMDD-1 命名。臺灣日期，同日序號遞增。雲端版保存於部署者 Drive，以原生資料夾另存，整機匯入保留原部署。

## 文字雲 QR 碼自動縮放

開啟「文字雲」並選擇活動，按「QR 碼／分享」。畫面會自動移到完整的 QR 碼，班級代碼及操作按鈕另行排列。

瀏覽器縮放、調整視窗或旋轉手機後，QR 碼會依可用寬高重新置中，保留四周白邊。

學生掃碼進入同一活動。按「下載 QR 碼圖片」可保存原解析度 PNG，顯示縮放不影響圖片或活動網址。

## 活動捷徑、試教補欄與看板備份

在齒輪的功能開關分別啟用文字雲和老師抽籤，即可從上方直接開啟。學生只能使用文字雲。

測試學生自動分組時勾選「補齊各組專屬欄位」，教師看板會補欄並限制各組投稿。測試身分不加入正式名冊。

看板擁有者從齒輪的「看板資料」選「備份看板」或「匯入看板」。匯入為獨立看板，保留原板。MyPad 下分「Server」及「Pad」，單板按看板名稱、臺灣日期及序號保存。由部署者的 Google Drive 保存，完整備份由部署者管理。

## 共作白板六款圖章按鈕

開啟可書寫的共作白板，按「蓋章」。工具列會直接顯示好寶寶、冠軍、皇冠、太棒了、加油、創意六款圖章。

點選圖案，綠框會標出目前選擇。點畫布即可蓋印，連續點按可重複使用。要換章，直接點另一款。

切回畫筆會收起圖章。原有作品和小組權限保留，唯讀時隱藏繪圖工具。

## 自動停板與版本更新說明

在「軟體更新」檢視各版更新說明。檢查、下載及取消安裝時仍可繼續上課。

先確認師生已儲存作品。確認更新後，工具會關閉本帳號的 MyPad 專用看板視窗，原網址及教材保留。

雲端看板自 v0.2.84 起列出同期更新，並標明對應的 Windows 工具版本。

## 清空回收桶

在「我的看板」選「已刪除看板」，清除搜尋條件後按「清空回收桶」。只會刪除您擁有的已刪除看板，包含其中所有人的作品與教材。

只想清理貼文時，進入該看板，從「整理與回收」開啟「我的回收區」，按「清空回收桶」。這裡只處理您在這個看板的已刪除貼文。

請先備份並核對數量。按「取消」可保留內容，按「永久刪除」後無法還原。尚在共用的檔案、原始 Drive 教材與既有備份會保留。

## iPhone Safari 登入與班級碼重試

用 iPhone 相機掃描老師投影的班級 QR 碼，在 Safari 依畫面提供的帳號選項登入。首次加入請輸入該看板的六位數班級代碼。

若輸入錯誤，提示會出現在表單內。核對代碼後直接再按「加入班級」，不必等提示消失或重新掃碼。

小螢幕也能看見便利貼張數。橫向使用時可滑動工具列選色。請勿公開班級連結或代碼。

## 共作白板底圖與單張便利貼刪除

授課教師在「功能開關」的「教學活動」開啟「共作白板」，按「畫筆」再選「共作白板」。按「上傳底圖」，選擇 100 MB 以內的 JPG、PNG、WebP、GIF 或 PDF。多頁 PDF 可預覽選頁，按「使用此頁」後只會上傳該頁的圖片。

滑桿可從 10% 調至 500%。按「移動底圖」拖曳，再按一次切回畫筆。「重設底圖」會置中並回到 100%。只有授課教師能設定底圖，更換或移除底圖會保留筆跡。按「收回並發文」後，組員依權限續畫。關閉共作仍可放大唯讀。

在貼文或便利貼白板按「刪除單張便利貼」，選取並核對內容，再按「確認刪除」。教師可以管理全部，學生只能刪除自己的便利貼。刪除最後一張仍保留原貼文、附件與留言。如需收起空白區，請編輯貼文並按「移除空白便利貼區」。

## 隱藏貼文與解除隱藏

備課時，按解答貼文上方的眼睛按鈕。授課教師與協同教師會看到霧化的卡片和「已隱藏」標示。

學生端同步後，整篇貼文會消失，原作者也看不到。已開啟的閱讀畫面會關閉，原附件連結暫時無法使用。

討論後，再按一次同一個按鈕。貼文會在原位恢復，保留留言、附件和便利貼。原有的審核與顯示時間仍然有效。

## 布景、貼文與便利貼的鮮豔配色

開啟「看板外觀」，在「純色」或「漸層」的鮮豔配色中各有 6 款可選。試試「南島晴空」漸層，讓作品在投影時更醒目。

編輯貼文時在顏色選單選擇「鮮豔配色」。便利貼也能選向日黃、莓果紅、亮海藍、鮮翠綠、電光紫和蜜橙橘。可用向日黃標示提問、亮海藍標示解法，並加上文字標籤。

原有布景和淡色仍可使用，更新不會改動舊作品。儲存後可重新整理核對顏色。搬移課程時，請在新電腦上先更新 MyPad，再匯入 ZIP。

## 共作白板關閉後仍可放大唯讀檢視

授課教師可在「功能與設定 → 功能開關 → 教學活動」切換「共作白板」，每個看板預設關閉。關閉後，原本看得到白板貼文的師生仍可點縮圖或「開啟白板 · 唯讀」放大檢視，按「關閉」返回。

關閉時，已開啟的作品也會轉為唯讀。師生都不能新增白板或修改筆跡，畫筆、橡皮擦、復原、清空及共作範圍等工具會隱藏。原有作品與貼文可見範圍不變。牆面畫筆仍可獨立使用。

要繼續共作，請由授課教師重新開啟功能。按「畫筆 → 共作白板」，選欄位及共作範圍，按「收回並發文」。指定小組的白板只讓該組和有權限的教師書寫，學生仍須符合投稿權限及活動時間。等「已儲存」再匯出課程 ZIP，匯入後核對作品並重新指定共作範圍。

## 單列工具列與全頁畫布

看板上方的功能按鈕排成一列。姓名在上、帳號在下。信箱太長時，將滑鼠停在帳號上或開啟功能選單，就能查看完整內容。窄螢幕會收起帳號，部分按鈕移到「⋯」選單。

按右上角「畫筆」，從頁首、標題到頁尾留白都能畫記。先在標題下畫線，再從標題旁拖曳箭頭指向貼文。按「移動」可捲動看板，按「完成」可收起工具列。

頁首和留白的筆跡跟著頁面捲動，貼文標記跟著貼文。等「已儲存」再離開。跨裝置接續教學或匯入含全頁筆跡的課程 ZIP 前，請先更新接收端。

## 電子白板畫筆

教師在看板功能表旁按「畫筆」，從下方選擇畫筆、螢光筆、步驟、箭頭或圖章。點一下放一個編號，拖曳可畫箭頭。六款圖章可重複蓋印。

iPad 可用 Apple Pencil。開啟「只用觸控筆書寫」後用手指捲動。授課教師可設定協同教師畫記與學生顯示。學生只能觀看，前景看板通常數秒內更新。

等候顯示「已儲存」再換頁。完整備份與課程 ZIP 都包含筆跡。暫時隱藏不會刪除，舊備份沒有筆跡仍可匯入。

### 課堂示範

1. 在功能表旁按「畫筆」。下方可選畫筆、螢光筆、顏色、粗細或橡皮擦。用「移動」捲動，按「完成」收起工具列。
2. 選「步驟」，每點一下自動加 1。需要重新編號時可從 1 開始。「箭頭」可單點或從起點拖至目標。選「蓋章」後點選好寶寶、冠軍、皇冠、太棒了、加油或創意，再點牆面。
3. iPad 使用 Safari。開啟畫筆設定的「只用觸控筆書寫」，用 Apple Pencil 畫記，手指移動。未開啟時可用手指或滑鼠。
4. 授課教師可在畫筆設定切換「允許協同教師畫記」及「學生端同步顯示」，兩項預設開啟。學生只有檢視權。每次放筆後自動儲存，學生端依看板重新整理頻率同步，前景通常約 3 秒，實際依網路而定。
5. 「此裝置顯示筆跡」只影響自己的畫面。可復原、重做，或確認後清除全部。每板上限 800 筆、24,000 個座標點及序列化資料 55 萬字元，先達者為準。
6. 等「已儲存」再切換看板或關閉。若提示未儲存，請連線後重試。兩位教師同時改動時，先寫入的內容保留，另一端會提示重新畫記。
7. 筆跡隨看板保存。課程 ZIP 可攜帶筆跡、編號與設定，匯入後會重新對應欄位及貼文。隱藏筆跡也會進入教師匯出檔，分享前請先核對內容。舊版備份可正常開啟。

## 影音貼文與看板容量

新增貼文時按「影音檔案」，選擇 MP4（建議 H.264／AAC）或 MP3，先預覽再發佈。按播放後可快轉、調速及全螢幕播放。

MP4、MP3 每檔最多 1 GiB，每個看板共用 3 GiB。教師可在「功能開關」查看容量、整理未引用的檔案或取消未完成的上傳。

預設允許教師上傳。學生上傳及下載須分別開啟，仍依原有分組及投稿權限。下載開關僅管理下載按鈕，無法防止錄製。

每篇附件合計最多 1 GB，非影音單檔維持 100 MB。1 GB 以 1,024³ 位元組計算。附件、背景、回收區和上傳預留共用看板額度。達 80% 及 90% 時提示，超額不接受新檔，既有資料保留。可按容量排序，確認後釋放未引用項目。釋放只取消看板引用，不會清除歷史備份、共用的原始檔或直接回收電腦及雲端硬碟空間。

搬移教材請匯出課程 ZIP，匯入時會檢查檔案大小及摘要，重建影音關聯和權限。舊課程未設定影音權限時，學生上傳和下載預設關閉。請保留原始檔，確認新看板能播放後再交接。課程分享包僅供教學交流，請勿公開含個資的檔案。

首次使用建議先試播一段短片。不同裝置可解碼的影片格式不同。若遇播放問題，請改用 H.264 影像與 AAC 音訊的 MP4，音訊可單獨使用 MP3。

雲端版沿用原部署，從教師的 Google Drive 按需讀取，同時受 Google 配額與瀏覽器資源限制。

## 看板與啟動程式的更新入口

授課教師在「我的看板」或「功能與設定」按「軟體更新」，再按「開啟工具並檢查更新」。

請在 Windows 允許開啟雲端工具 0.1.74 以上版本，只有原看板版本較舊時才按「結束授課並更新」。若未開啟，請從原電腦的工具選「軟體更新」。

更新時會核對檔案完整性。連線失敗請稍後重試，原有課程和附件保留。


## iPad 掃碼直達指定看板

老師開啟要上課的看板，從「功能與設定」開啟班級 QR 碼，投影或下載圖片、PDF。

學生用 iPad 相機掃碼，在 Safari 以Google帳號登入。第一次加入，請輸入該看板的六位數班級代碼。已加入的學生會直接看到看板。

從一般入口登入仍會看到「我的看板」。要改上其他課程，請回到「我的看板」選課。老師請用原部署更新看板，保留原網址與課程資料。

## 欄寬隨欄名自動調整

在「欄位」版面，開啟「看板外觀」，選「標準」（230 px）或「寬」（340 px）作為基本欄寬。短欄名維持設定的寬度。

在欄名旁按「⋯」選「修改名稱」。試把「提問」改成「結構化提示詞」。只有放不下文字的欄位會加寬，標題、貼文數與選單維持一行。改短後會回復原寬。

左右滑動、按底部箭頭或使用 Page Up 和 Page Down。放大看板後仍依各欄實際位置移動，超過畫面寬度的欄位會分段捲動。長貼文和分組提示不會撐寬欄位。

## 核對協同看板與 Google 部署專案

在「我的看板」開啟課程，進入「班級與資料 → 協同教師」。新增或移除前，請在名單和確認視窗核對「目前看板」及教師信箱。

在雲端工具按「連接 Google 帳號」或「重新連接／切換帳號」，以原專案擁有者授權。首頁和軟體更新頁只會隱藏經原安裝紀錄核對的工作碼。部署專案可有多個看板，請用原網址開啟，進入課程核對名稱。

若取消登入，回到工具重新連接。更新既有課程請選「軟體更新」並核對原網址，勿重建專案。

## 便利貼多人共貼與分組權限

老師在「功能表 → 功能開關 → 教學活動」開啟「多人共貼便利貼」。新增或打開一篇便利貼白板，確認「這篇開放多人共貼」已勾選。請同組學生各自打開同一篇白板，輸入想法並按「保存便利貼」。

指定組別的欄位只讓該組參與。共用欄位中，教師發的白板可供全班共貼，分組學生發的白板限本人和同組同學。已分組的看板上，未分組學生發的白板只限本人及教師操作。學生只能修改、移動、縮放或刪除自己的便利貼，教師可管理全部。

關閉單篇共貼後，僅教師和仍有投稿權的原作者可貼。關閉看板的「多人共貼便利貼」會套用到所有貼文。兩項預設開啟，仍受便利貼白板總開關、活動時間、欄位與投稿權限限制。

[專案](https://github.com/coollinyoung/mypad) · [正式版](https://github.com/coollinyoung/mypad/releases/tag/v0.2.141) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-Cloud-Installer-0.1.74-x64.exe) · [安裝檔校驗](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/SHA256SUMS.txt) · [教師部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-v0.2.141.zip) · [部署包校驗](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-v0.2.141.zip.sha256) · [離線教學包](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Workshop-v0.2.141-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Workshop-v0.2.141-docs-r2.zip.sha256) · [研習網站](https://coollinyoung.github.io/mypad/) · [藍色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [綠色簡報](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) · [雙配色 HTML 下載](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-Cloud-Workshop-HTML-docs-r2.zip) · [簡報校驗](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-Cloud-Workshop-HTML-docs-r2.zip.sha256) · [操作說明](https://github.com/coollinyoung/mypad/blob/main/docs/TEACHER-GUIDE.md) · [共貼教學](https://github.com/coollinyoung/mypad/blob/main/docs/STICKY-SHARING.md) · [公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.141-docs-r2-publication.json)

[本版驗收範圍](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.141.md) · [前一版原文](https://github.com/coollinyoung/mypad/blob/daa96a41c80f20e193fc3d2093bf43528cb7d66f/docs/WORKSHOP-PUBLISHING.md)

## 雲端教師研習 · 文件修訂 2

[研習首頁](https://coollinyoung.github.io/mypad/) · [藍白版](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html) · [墨綠版](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html) · [安裝說明](https://coollinyoung.github.io/mypad/cloud-installer/)

[Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-Cloud-Installer-0.1.74-x64.exe) · [下載藍白 HTML](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-workshop-blue.html) · [下載墨綠 HTML](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-workshop-green.html) · [完整離線部署包](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Workshop-v0.2.141-docs-r2.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-Workshop-v0.2.141-docs-r2.zip.sha256)

兩種配色各 109 頁，教學內容相同。從封面下載 Windows 11 x64 安裝程式，或在[第 6 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-6)選擇手動部署。跟著[第 86–93 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-86)完成首次設定與更新練習。已安裝的老師可以直接開啟教材。

點選封面的 QR 碼可放大投影、複製網址或另存 PNG。封面碼開啟研習首頁，安裝教學中的下載碼開啟[程式下載區](https://coollinyoung.github.io/mypad/#cloud-tool)。手機和平板可查看教學，請在 Windows 電腦安裝。

離線上課請先下載 ZIP 與同名校驗檔，核對 SHA-256 後完整解壓，開啟 START.html。簡報可離線播放，Windows 安裝程式與[教師手動部署 ZIP](https://github.com/coollinyoung/mypad/releases/download/v0.2.141/MyPad-v0.2.141.zip)另行下載。登入、Google 設定及雲端部署需要連線。

只更新工具至 v0.1.74，雲端看板維持 v0.2.141。驗收摘要請見本版發布紀錄。

[原程式公開下載與 QR 碼驗收紀錄](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.141-docs-r1-publication.json)　　

## 研習教材維護與驗收

僅在 coollinyoung/mypad 維護雲端教材。從 workshop/documentation-release.json 讀取文件修訂，以 docs/updates/tool-stable.json 的正式下載位置為準。執行 npm run workshop 後檢查兩色 HTML、安裝教學首頁、離線包 START.html 與逐檔校驗清單。保留原下載路徑和歷次附件。

公開回讀時，比對兩色 HTML、各下載入口、ZIP、獨立 SHA-256、操作說明與操作指引。解碼首頁和簡報內的 QR 碼，核對投影及下載的 PNG，並開啟目標頁確認能找到安裝檔。檢查桌面與窄螢幕的按鈕間距。整包校驗與發布後驗收另存包外，不為回填結果反覆封裝。歷次四版驗收數字沿用當時的版本與測試範圍。

> 雲端 v0.2.141 · Windows 工具 0.1.74 · 文件修訂 2｜登入選課與更新教學。

# MyPad 教師研習網站

在「設定」→「看板工具」→「AI 助教」選「欄位與貼文」，輸入欄位數、貼文總篇數及教學需求。也可選「只建欄位」或「只寫貼文」。免金鑰練習可選「匯入」→「欄位與貼文範例」→「預覽貼文」。先改欄名、調整貼文歸屬，再按「確認發布」或「確認建立」。

使用 ChatGPT 或 Gemini 網頁可先複製提示詞，再匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。

[AI 助教與 API 教學](https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md) · [藍色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-102) · [綠色版第 102 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-102)

在「看板外觀」的「版面配置」選「地圖」。左側清單依欄位顯示貼文與縮圖。點清單會移到對應圖釘，點圖釘也會選取貼文。手機可從左下角展開清單。未設定地點的貼文集中在下方「未定位」區。

放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。

[地圖貼文教學](https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md) · [藍白版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-101) · [墨綠版第 101 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-101)

公開網址：<https://coollinyoung.github.io/mypad/>

此網站是靜態研習教材。學員無須登入 GitHub、ChatGPT 或 Google，即可觀看簡報、操作簡報內的示範並下載離線 ZIP。實際部署 MyPad 時，Google 服務仍需要教師自行登入及授權。

## 檔案配置

| 路徑 | 用途 |
| --- | --- |
| `docs/index.html` | 藍白風格的公開研習首頁 |
| `docs/workshop/MyPad-workshop-blue.html` | 109 頁藍白版單檔簡報 |
| `docs/workshop/MyPad-workshop-green.html` | 相同內容的墨綠版 |
| `docs/workshop/使用說明.txt` | 操作方式、教學安排、實際截圖來源與版本差異 |
| `docs/downloads/MyPad-Teacher-Workshop-RealScreenshots.zip` | 兩版簡報及使用說明的離線包 |
| `docs/downloads/MyPad-Teacher-Workshop-RealScreenshots.zip.sha256` | 離線包完整性校驗 |
| `docs/workshop-preview.png` | 首頁使用的實際簡報預覽 |
| `docs/workshop-qr.svg` | 指向公開研習首頁的 QR 碼，保留完整白色留邊 |
| `docs/.nojekyll` | 讓 GitHub Pages 直接發布靜態檔案 |

## 目前文件修訂 2

工具 v0.1.74 內附最新說明。雙配色簡報第 93 頁示範備份匯入。看板保留原版，文件修訂 1 的附件與網址保留。

第 104 頁示範學生分組。第 60 頁說明授課教師與協同教師的刪除權限。離線包收錄驗收紀錄、顯示名稱與刪除操作說明、建置驗收及程式發布後的公開下載紀錄。文件修訂 2 的公開下載結果與校驗檔另存於 GitHub。

[完整離線說明包（文件修訂 2）](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-Workshop-v0.2.141-docs-r2.zip) · [獨立 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.74/MyPad-Workshop-v0.2.141-docs-r2.zip.sha256) · [文件下載驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.141-docs-r2-publication.json)

第 102 頁示範 AI 建立欄位與貼文。免金鑰練習可選「匯入」→「欄位與貼文範例」→「預覽貼文」。先改欄名、調整貼文歸屬，再按「確認發布」或「確認建立」。

在看板右上角按齒輪，開啟「功能與設定」。左側圖示排成一直線，選項文字從同一位置開始。「班級代碼與 QR 碼」維持單行。

手機上可左右滑動上方的分類列。教師可開啟「班級代碼與 QR 碼」，學生則會看到「看板 QR 碼」。

[藍白版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-blue.html#slide-103) · [墨綠版第 103 頁](https://coollinyoung.github.io/mypad/workshop/MyPad-workshop-green.html#slide-103)

雙配色簡報各 109 頁。第 47 頁說明登入後選課，第 49 頁示範加入課程。第 89 頁說明登入異常與取消，第 92 頁說明線上更新與關閉。教師包採 MyPad-v0.2.141.zip，原始附件繼續保留。第 101 頁介紹地圖，第 102 頁示範 AI 助教，第 103 頁介紹功能表與班級 QR 碼。固定離線檔名為 MyPad-Workshop-v0.2.141-docs-r2.zip。見[交付清單](FINAL-DELIVERY.md)及[正式版說明](releases/v0.2.141.md)。

文件版次由 `workshop/documentation-release.json` 管理；`publicationReceipt` 指定本包自身的公開回讀檔名，封裝時排除該檔，已完成的舊版工具回執可以納入。公開文件統一 LF，ZIP 內的 `OFFLINE-MANIFEST.json` 與來源 Git blob 逐檔核對。

## 歷史 v0.2.76 文件修訂 1

文件修訂 1（2026-12-11）：補齊對話中，核對驗收紀錄，並同步最新離線包與下載連結。文件修訂 1 的學生首頁加入教學與真人驗收完整保留；程式仍為 v0.2.76，Windows 工具仍為 0.1.3。 第 49 頁包含學生首頁加入步驟及真人帳號驗收；原有 97 頁與其他頁碼保持不變。

當時離線固定檔名為 `MyPad-Workshop-v0.2.76-docs-r1.zip`。`MyPad-Teacher-Workshop-RealScreenshots.zip` 僅作 Pages 相容下載別名，跟隨最新修訂；Release 原同名附件保留初次發行內容。現在請以最新 [交付清單](FINAL-DELIVERY.md)為準。

離線白名單包含 README、公開 Markdown 文件、驗收 JSON、雙配色簡報及 HTML 指引，另產生逐檔 SHA-256 清單。同一程式版本的先前文件修訂回讀紀錄可納入；本次及未來修訂的回讀紀錄不納入自身 ZIP，避免驗證檔包含自己雜湊而循環改包。修訂 1 納入 r1 回讀紀錄，合計 91 個檔案，其中 89 個來源檔與 Git 逐檔比對。

## 更新方式

1. 以新的單檔 HTML 取代兩種配色簡報，保留檔名以維持既有連結。
2. 修改 `workshop/` 教材來源及說明，使用 `npm run workshop` 產生兩版 HTML 與完整離線文件；新修訂使用新檔名，保留固定 Release 舊附件。
3. 重新產生 ZIP 的 SHA-256，更新首頁與 README 中的日期、檔案大小。
4. 提交並推送到 `main`。GitHub Pages 的發布來源為 `main` 的 `/docs`，會自動部署。
5. 等待 Pages 部署成功，再用未登入的瀏覽器檢查首頁、兩版簡報和 ZIP 下載；下載後校驗 SHA-256。

首頁與兩版簡報第一頁的 QR 碼統一指向 `https://coollinyoung.github.io/mypad/`。學員掃碼後可觀看簡報與下載離線包，不需要登入。簡報內的 QR 已直接嵌入 HTML，離線播放時也能顯示；開啟 QR 網址仍需網路。若日後更換公開網域或專案路徑，請同步重新產生首頁與兩版封面的 QR，並確認解碼結果及文字連結一致。部署教學與結尾頁的既有 QR 仍指向教師部署包，請勿一併替換。

點擊公開 QR 圖片會開啟全螢幕投影，Esc 或關閉按鈕可返回原頁。QR 投影的 CSS 與 JavaScript 已內嵌於首頁和兩版單檔簡報。瀏覽器不支援 Fullscreen API 時仍提供滿版網頁視窗；原本已全螢幕播放的簡報，按關閉按鈕後會維持播放模式。更新後請驗證開啟、Esc、關閉按鈕、原頁位置及離線使用。

投影畫面可下載高解析 PNG 與複製公開研習網址。PNG 由目前的 QR 圖形在瀏覽器內產生，尺寸 1480 × 1480，保留白色留邊，無須外部產圖服務。複製先使用 Clipboard API，受限時改用選取複製，仍失敗則顯示可手動複製的網址。更新後請實際下載並解碼 PNG，核對剪貼簿內容與離線使用結果。

這個目錄不包含教師 OAuth JSON、API 金鑰、安裝進度或班級作品。Google 實圖只供定位，畫面中的範例專案、帳號與網址不應照抄。

## 教材版本與來源

文件更新日期為 2026-12-22，雲端 MyPad 0.2.141、工具 0.1.74（文件修訂 2）。第 1–18 頁為研習導覽，第 19–46 頁為手動安裝帶做，第 47–85 頁為功能與排錯附錄，第 86–93 頁為 Windows 工具教學，第 94 頁為縮圖／縮放／QR，第 95 頁為透明標題與底列，第 96 頁為欄位顯示，第 97–98 頁介紹貼文排程與外觀，第 99 頁為背景圖庫與原色預覽，第 100 頁為四種基本版面，第 101 頁為地圖貼文，第 102 頁為 AI 助教，第 103 頁為功能表，第 104–109 頁為結語與資源。Google 操作使用先前實測截圖，不代表本版重新驗收；初次設定的補充圖取自 Google Codelabs、Nylas、Make 與 Capgo 文件。來源及版本差異列於各頁講師提示與 `docs/workshop/使用說明.txt`。

簡報中的互動是單人教學示範，不連線至正式班級看板。只有目前頁碼與研習勾選狀態保存在使用者自己的瀏覽器中。

## 從來源重建

`workshop/` 保存兩版共用教材、真實 Google 截圖、樣式及互動程式。執行 `npm ci` 後，使用 `npm run workshop` 重建單檔 HTML、離線 ZIP 與 SHA-256；第 19–46 頁順序固定，教師首頁位於第 47–49 頁，其他功能附錄順延。Google 圖片保留 2026-12-06 原始截圖，不改寫按鈕或宣稱為新擷取。

第83–85頁為v0.2.70新增的安裝排錯補充；來源在 workshop/install-troubleshooting-slides.mjs。訊息卡明示為文字重現。原精靈實圖仍是v0.2.69，不能把圖片中的版本號修成新版本冒充新截圖。

2026-12-09 Windows 工具教材更新
第 77 頁改為已提供的工具概覽；第 86–93 頁為下載、首次 API／電腦版 OAuth、匯入授權、新看板 Web OAuth、私人初始化、日後一鍵更新與實測界線。第 99 頁為背景圖庫與原色預覽，第 100 頁為四種版面配置，第 101–103 頁為地圖、AI 助教與功能表，第 104–109 頁為結語與資源。原第 19–46 頁手動安裝實圖仍保留，兩條路線擇一；不把舊 Google 圖片改字冒充新截圖。
工具 0.1.0 正式版：已通過 0.2.70↔0.2.71 跨版本更新與復原、師生角色加入／投稿／重整、原網址、課程及文字附件保留。學生角色使用成人帳號；沒有擴大至其他版本或所有附件類型。
工具下載：https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.0
HTML 安裝說明：https://coollinyoung.github.io/mypad/cloud-installer/
離線包另含 Cloud-Installer-Guide.html 與 Cloud-Installer-Validation.md，可離線閱讀；EXE 另從 Release 下載。

2026-12-10：雲端 v0.2.73／工具 0.1.2。兩版各 97 頁，第 94 頁縮圖／縮放／QR、第 95 頁標題透明背景、第 96–97 頁結語與資源。未更新正式 Google 部署，ilovecoollin 測試維持停止。
