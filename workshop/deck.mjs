import {backgroundHeaderSlides} from './background-header-slides.mjs';
import {previewZoomSlides} from './preview-zoom-slides.mjs';
import {cloudInstallerSlides,toolDownloadURL,toolGuideURL} from './cloud-installer-slides.mjs';
import {installTroubleshootingSlides} from './install-troubleshooting-slides.mjs';
import {release69Slides} from './release69-slides.mjs';
import {reliabilitySlides} from './reliability-slides.mjs';
import {coTeacherSlides, installationRoadmapSlides} from './maintenance-slides.mjs';
import {teacherHomeSlides} from './teacher-home-slides.mjs';
import {activitySlides} from './activity-slides.mjs';
import {releaseSlides} from './release-slides.mjs';
// 研習內容與畫面分離：調整標題、講師提示或教學順序，從這裡開始。
import {installSlides} from './install-guide.mjs';
export const releaseURL = 'https://github.com/coollinyoung/mypad/releases/tag/v0.2.97';
export const zipURL = 'https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-v0.2.97.zip';
export const repoURL = 'https://github.com/coollinyoung/mypad';
export const chapters = ['從第一面牆開始', '一起完成部署', '逐步安裝圖解', '課堂功能附錄', '延伸與資源'];
const ext = (url, text, cls='text-link') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const tag = text => `<span class="tag">${text}</span>`;
const item = (n,title,body) => `<div class="instruction"><span class="step-no">${n}</span><div><h3>${title}</h3><p>${body}</p></div></div>`;
const callout = (title,body) => `<div class="callout"><strong>${title}</strong><p>${body}</p></div>`;
const strip = (label,body) => `<div class="success-strip"><span class="check-mark">✓</span><div><b>${label}</b><span>${body}</span></div></div>`;
const plant = `<svg class="plant" viewBox="0 0 320 220" aria-hidden="true"><path fill="#dbe8cb" d="M0 0h320v220H0z"/><circle cx="256" cy="46" r="26" fill="#f4e2a1"/><path d="M0 182q80-70 165-10t155-17v65H0" fill="#b7cc99"/><path d="M161 195V70m0 70q-57-3-70-55 53-5 70 55m0-24q55-5 64-54-51 0-64 54" stroke="#335740" fill="#648b58" stroke-width="5"/><path d="M128 176h67l-10 44h-47z" fill="#ce794f"/></svg>`;
export const board = (hero=false) => `<div class="mini-board ${hero?'hero-board':''}"><div class="board-top"><span class="board-brand">▦ MyPad</span><span>自然探究・植物的秘密</span><span>⚙</span></div><div class="board-columns"><div><h4>我觀察到</h4><div class="sample-post">${plant}<b>葉子的紋路，像一張地圖。</b><p>沿著葉脈，水分走到哪裡？</p><small>小安 · ♥ 6　留言 2</small></div></div><div><h4>我的好問題</h4><div class="sample-post warm"><span class="post-chip">提問</span><b>為什麼窗邊的植物<br>會向著光生長？</b><p>一起找出證據。</p><small>小宇 · ♥ 8</small></div><div class="sample-post pale"><b>今天的觀察</b><p>拍一張葉子的照片，記錄一個新發現。</p><small>林老師</small></div></div><div><h4>我們的發現</h4><div class="sample-post dark-post"><span class="post-chip">文字雲</span><div class="tiny-cloud"><b>陽光</b><span>水分</span><strong>生長</strong><span>葉脈</span></div></div><div class="sample-post"><b>從一個問題開始</b><p>觀察、分享，再一起想一想。</p><small>共學紀錄</small></div></div></div><span class="board-caption">教學情境示意</span></div>`;
const file = (ext,name,body) => `<div class="file-row"><span class="file-icon">${ext}</span><div><strong>${name}</strong><p>${body}</p></div><span class="file-check">✓</span></div>`;
const sourceRepo = 'https://github.com/coollinyoung/mypad/blob/main/';
const overviewSlides = [
 {chapter:0,type:'cover',title:'讓每個想法，<br>都有位置。',lead:'MyPad 教師實作研習',body:`<p class="cover-copy">從自己的第一面共學牆，<br>走進一堂人人都能參與的課。</p><button class="primary" data-next>開始研習 <span class="key-hint">Enter</span></button><div class="cover-meta"><span>TEACHER WORKSHOP</span><span>部署 × 互動 × 教學設計</span></div>`,visual:board(true),notes:'開場先問：如果全班同時回答一個問題，您通常怎麼收集？說明今天會親手建立自己的共學牆。右側是教學示意，不是正在接收學生投稿的正式看板。'},
 {chapter:0,kicker:'今天帶走什麼',title:'帶走一面牆，<br>也帶走一堂課。',lead:'不需要先會寫程式；我們從一個可完成的教學任務開始。',type:'outcomes',body:`<div class="outcome"><span class="large-symbol">▦</span><h3>自己的共學牆</h3><p>用自己的 Google 帳號部署，<br>作品保存在自己的 Drive。</p></div><div class="outcome"><span class="large-symbol">⌗</span><h3>全班都能加入</h3><p>分享連結或 QR 碼，<br>以 Google 帳號與班級碼加入。</p></div><div class="outcome"><span class="large-symbol">✳</span><h3>一堂可用的活動</h3><p>收集觀察、回應想法，<br>把成果整理成下次能用的教材。</p></div>`,notes:'先建立共同期待：部署與授權會花時間，但精靈已整理需要貼上的內容。若學校帳號被政策限制，可先跟著看功能示範，課後由管理員處理。'},
 {chapter:0,kicker:'研習路線',title:'先搭好空間，再設計互動。',lead:'預設 120 分鐘，可依現場的 Google 授權進度調整。',type:'agenda',body:`<div class="agenda-row"><span>認識 MyPad</span><b>15 <small>分鐘</small></b><p>準備帳號、理解資料保存</p></div><div class="agenda-row featured"><span>一起完成部署</span><b>50 <small>分鐘</small></b><p>選擇 Windows 工具或手動精靈</p></div><div class="agenda-row"><span>操作與課堂設計</span><b>40 <small>分鐘</small></b><p>貼文、互動、文字雲與便利貼</p></div><div class="agenda-row"><span>實作與帶走</span><b>15 <small>分鐘</small></b><p>完成活動、分享與問題整理</p></div>`,notes:'建議事前把部署包提供給學員。Google 的服務政策、授權與發布要求無法承諾在固定時間內完成；卡關者可先使用講師的練習看板參與。'},
 {chapter:0,kicker:'一張圖看懂',title:'你的 Google 帳號，<br>你的教學空間。',lead:'老師建立程式與保存空間；學生從看板入口參與。',type:'architecture',body:`<div class="arch-account"><span class="avatar">師</span><h3>授課教師</h3><p>Google 帳號</p></div><div class="arch-middle"><div class="arch-box"><span>APPS SCRIPT</span><h3>運作 MyPad</h3><p>驗證身分、處理互動與保存</p></div><div class="arch-box tinted"><span>GOOGLE DRIVE</span><h3>每個看板，獨立資料夾</h3><p>看板資料 · 附件 · 背景圖片</p></div></div><div class="arch-account"><span class="avatar lime">生</span><h3>學生</h3><p>Google 登入＋班級資格</p></div><div class="arch-bottom">Apps Script 提供老師自己的入口；資料保存在私人 Drive，不需外部網站。</div>`,notes:'Apps Script 是讓程式運作的地方，Drive 是保存作品的地方。老師不用手動開放整個資料夾給學生。協同教師是在指定看板取得管理權，資料仍由原授課教師持有。'},
 {chapter:0,kicker:'動手前的準備',title:'準備好這四樣，就能開始。',lead:'這份清單只幫助研習準備，不會連線檢查您的帳號。',type:'checklist',body:`<div class="check-list">${[['一台電腦與新版瀏覽器','建議 Chrome 或 Edge；部署操作以電腦進行。'],['自己的教師 Google 帳號','接下來的 Apps Script、Cloud 與 Drive 都用同一帳號。'],['可使用 Google 相關服務','學校帳號需能使用 Apps Script、Google Cloud 與必要存取設定。'],['一份練習教材','準備小型圖片或 PDF，之後用來發布第一則貼文。']].map((v,i)=>`<label class="check-item"><input type="checkbox" data-check="prep${i}"><span class="box-check"></span><span><b>${v[0]}</b><small>${v[1]}</small></span></label>`).join('')}</div><div class="aside-note"><span>事前提醒</span><h3>先確認服務能用，<br>研習更順暢。</h3><p>學校服務受限時，請洽管理員。安裝流程不包含開通付費帳單。</p></div>`,notes:'請學員確認右上角帳號。避免只看姓名，應核對 Email。不要在研習共用文件收集密碼、OAuth JSON 或金鑰。'},
 {chapter:1,kicker:'選擇安裝路線',title:'Windows 工具，<br>或手動安裝精靈。',lead:'Windows 工具第 86 頁起；手動圖解第 19–46 頁。兩條路線擇一。',type:'download',body:`<div class="download-sheet"><span class="tag dark-tag">教師部署包 · v0.2.97</span><h3>MyPad-v0.2.97.zip</h3><div class="file-stack">${file('HTML','START.html','從這個檔案開始')}${file('HTML','INSTALL.html','詳細安裝與升級說明')}${file('HTML','PREVIEW.html','先體驗示範介面')}</div>${ext(zipURL,'下載教師部署包','primary')}</div><div class="qr-card"><div class="qr-slot" data-qr></div><b>掃碼取得下載頁</b><p>此 QR 為手動部署包。<br>Windows 可選自動安裝工具。</p><button class="text-button" data-go="85">前往 Windows 工具教學 →</button></div>`,notes:'投影示範從 Releases 的 Assets 選 MyPad-v0.2.97.zip。Windows 先用「全部解壓縮」，再從資料夾開啟 START.html。不要在壓縮檔預覽中操作。'},
 {chapter:1,kicker:'手動路線 / 安裝精靈全貌',title:'四個步驟，各有一個目的。',lead:'複製精靈提供的值，回到 Google 完成必要操作。',type:'wizard-map',body:`<div class="wizard-stations">${[['01','建立 MyPad','把程式放進<br>老師帳號'],['02','Google 登入','讓師生能以<br>Google 帳號登入'],['03','Drive 選檔','選取自己 Drive<br>中的檔案'],['04','套用並開啟','建立保存空間<br>與正式看板入口']].map((x,i)=>`<button data-go="${[7,10,13,14][i]}" class="station"><span>${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p><small>查看操作</small></button>`).join('')}</div>${strip('進度可以接續','精靈會保留非密鑰進度；重新整理後可能需要重新匯入憑證。')}`,notes:'先建立全貌，再依序帶做。快速精靈已預設完整 MyPad。Google 的登入、授權、安全設定及部署確認仍由帳號本人操作。'},
 {chapter:1,kicker:'步驟 1 / 建立 MyPad',title:'三個檔案，放對三個位置。',lead:'在 Apps Script 建立新專案，命名「MyPad 共學牆」。',type:'split',body:`<div>${item('1','程式碼.gs','用精靈「複製程式碼」的內容，完整取代原有範例。')}${item('2','Index.html','按「＋」選 HTML，名稱輸入 Index，再貼上網頁內容。')}${item('3','appsscript.json','專案設定開啟「顯示資訊清單檔」，回到編輯器貼上資訊清單。')}</div><div class="editor-figure"><div class="window-label">APPS SCRIPT · 操作示意</div><div class="editor-body"><aside><b>檔案</b><span>程式碼.gs</span><span>Index.html</span><span>appsscript.json</span></aside><div class="code-art"><em>// MyPad 共學牆</em><b>程式已由精靈準備好</b><i></i><i></i><i></i><i></i><p>複製完整內容<br>貼入對應檔案<br>儲存</p></div></div></div>`,notes:'逐一確認檔名，不要重複貼到同一個檔案。Index 是 HTML 檔案，輸入檔名時不要再加一次 .html。appsscript.json 包含必要範圍與執行設定，不能略過。'},
 {chapter:1,kicker:'步驟 1 / 第一次部署',title:'部署成一個可以開啟的網站。',lead:'Apps Script：「部署」→「新增部署作業」→「網頁應用程式」。',type:'split',body:`<div class="setting-figure"><div class="window-label">部署設定 · 操作示意</div><div class="setting-row"><span>執行身分</span><b>我（老師帳號）</b></div><div class="setting-row"><span>誰可以存取</span><b>所有人／任何人</b></div><div class="setting-row"><span>部署完成</span><b>取得 /exec 網址</b></div><span class="mock-button">部署</span></div><div><h3 class="large-sub">授權後，把網址貼回精靈。</h3><p class="body-large">Google 的本人驗證與授權，請老師親自完成。</p>${callout('入口開放，資料仍受管理','「所有人」是讓使用者能到達登入入口。MyPad 仍檢查身分與班級資格，Drive 不需設為公開。')}${strip('看不到所需選項？','先檢查學校管理政策，不必反覆重建專案。')}</div>`,notes:'說明 execute as me 的用途：Apps Script 以部署老師身分存取資料，MyPad 的服務端再驗證每次操作權限。學校介面可能叫「所有人」或「任何人」。請勿替學員按帳號授權。',sources:[['Apps Script 網頁應用程式','https://developers.google.com/apps-script/guides/web']]},
 {chapter:1,kicker:'最容易混淆的地方',title:'同一個 /exec，登入、分享與回跳。',lead:'不要靠記憶重打網址；直接用精靈產生與複製的內容。',type:'url-map',body:`<div class="url-row"><span class="url-label">編輯器網址</span><div><code>script.google.com/home/projects/…/edit</code><p>用來修改程式，貼到精靈「Apps Script 編輯器網址」。</p></div><b>老師維護</b></div><div class="url-row"><span class="url-label">部署網址</span><div><code>script.google.com/macros/s/…/exec</code><p>Google 部署完成後提供，貼回精靈，不是 /dev。</p></div><b>設定來源</b></div><div class="url-row selected"><span class="url-label">看板入口</span><div><code>script.google.com/macros/s/…/exec</code><p>就是自己的部署網址；登入、分享及 QR 都使用它。</p></div><b>日常使用</b></div>`,notes:'省略號只是教學示意，不能直接複製成真實網址。每個瀏覽器設定檔只登入一個 Google 帳號。不同學生可在不同電腦使用；同一瀏覽器混用多個 Google 帳號仍受 Apps Script 限制。'},
 {chapter:1,kicker:'步驟 2 / Google 登入',title:'建立 MyPad 的 Google 登入身分。',lead:'跟著精靈的連結，進入 Google Cloud 與 Google Auth Platform。',type:'split',body:`<div>${item('1','建立 Google Cloud 專案','使用同一位教師帳號，保留這個專案供後續登入與選檔。')}${item('2','設定品牌與聯絡信箱','名稱可用「MyPad 共學牆」，信箱使用自己的教師帳號。')}${item('3','選擇使用對象','要支援 Gmail 與不同學校帳號，選「外部」。')}</div><div class="audience-figure"><span class="eyebrow">使用對象</span><div class="audience selected"><span class="radio-dot"></span><div><h3>外部</h3><p>Gmail 與其他學校的 Google 帳號</p></div></div><div class="audience"><span class="radio-dot hollow"></span><div><h3>內部</h3><p>適用於組織內部、依學校政策設定</p></div></div>${callout('測試中 ≠ 已開放全班','先將實測帳號加入測試使用者。正式開放前，依 Google 畫面完成所需發布與驗證。')}</div>`,notes:'Google 品牌頁可能要求首頁、隱私權政策、網域與其他資訊，依當時畫面及專案狀態辦理，不要填不屬於自己的網域。發布與 Google 驗證是不同步驟，精靈無法代替審核。',sources:[['Google OAuth 正式環境準備','https://developers.google.com/identity/protocols/oauth2/production-readiness/overview']]},
 {chapter:1,kicker:'步驟 2 / 授權範圍',title:'直接複製範圍，記得按主頁儲存。',lead:'資料存取權 → 新增或移除範圍 → 手動新增範圍。',type:'split',body:`<div class="scope-sheet"><span class="window-label">由精靈提供的四項範圍</span><code>openid</code><code>https://www.googleapis.com/auth/userinfo.email</code><code>https://www.googleapis.com/auth/userinfo.profile</code><code>https://www.googleapis.com/auth/drive.file</code></div><div>${item('1','貼入精靈的範圍清單','不要自行猜選其他 Drive 全權限。')}${item('2','新增至資料表，再按更新','確認選定的範圍出現在清單。')}${item('3','回到主頁，按 Save／儲存','只按側欄「更新」可能還沒完成保存。')}<p class="fine">一般登入使用基本身分；Drive 選檔時另取得對應授權。</p></div>`,notes:'請學員使用 START.html 的「複製所需範圍」，不用從投影幕手打。drive.file 用於程式建立或使用者明確選取的檔案。保存後回頭確認清單；UI 名稱可能調整。'},
 {chapter:1,kicker:'步驟 2 / 用戶端與 JSON',title:'回跳網址要完整，JSON 只匯入精靈。',lead:'用戶端類型選「網頁應用程式」。',type:'split',body:`<div>${item('1','複製完整重新導向網址','從精靈複製完整 /exec，不加任何參數，貼入「已授權的重新導向 URI」。')}${item('2','建立後，立即下載 JSON','它包含登入設定與密鑰，保管在自己的電腦。')}${item('3','回到 START.html 匯入','精靈會帶入用戶端 ID、專案資料與密鑰。')}</div><div class="json-art"><div class="json-document"><span>{ }</span><h3>Google 設定檔</h3><p>client_… .json</p><div class="redacted"></div><div class="redacted short"></div><span class="json-stamp">匯入精靈</span></div><p>不貼到聊天、不上傳 GitHub、<br>不交給其他學員。</p></div>`,notes:'回跳 URI 必須與應用程式請求完全一致。不要填編輯器網址，也不要把其他教師 /exec 貼進來。重新整理精靈不保留密鑰，尚未套用時再匯入原 JSON 即可。',sources:[['Google OAuth 重新導向規則','https://developers.google.com/identity/protocols/oauth2/web-server']]},
 {chapter:1,kicker:'步驟 3 / Drive 選檔',title:'讓師生選取自己 Drive 裡的檔案。',lead:'所有設定都放在剛才的同一個 Google Cloud 專案。',type:'split',body:`<div>${item('1','啟用兩個 API','Google Picker API ＋ Google Drive API。')}${item('2','建立並限制 API 金鑰','API 限制選 Google Picker API；應用程式限制選「網站」。')}${item('3','貼回精靈','輸入選檔金鑰；專案編號由登入設定帶入。')}</div><div><div class="scope-sheet compact"><span class="window-label">網站來源 · 依 v0.2.71 精靈</span><code>https://docs.google.com/*</code><code>https://script.google.com/*</code><code>https://*.googleusercontent.com/*</code></div>${callout('今天時間不夠，可以稍後設定','略過 Drive 選檔仍能一般上傳，作品依然保存在老師的 Drive。')}</div>`,notes:'Picker 是「選取自己 Drive 檔案」的操作窗。這不是把整個 Drive 開放給別人。設定限制後按儲存，再回精靈；若清單沒有 Picker，先確認 API 已啟用且專案正確。',sources:[['Google Picker','https://developers.google.com/workspace/drive/picker/guides/overview']]},
 {chapter:1,kicker:'步驟 4 / 套用設定',title:'執行一次，把設定交給 MyPad。',lead:'精靈的「複製套用程式」會產生暫存設定。',type:'split',body:`<div class="setup-steps">${item('1','建立 Setup.gs','Apps Script 按「＋ → 指令碼」，命名 Setup，貼上並儲存。')}${item('2','執行 runMyPadSetup','選擇函式，按「執行」，完成 Google 授權。')}${item('3','看到「MyPad 設定完成」','私人資料夾、教師與登入設定由程式處理。')}</div><div class="drive-tree"><span class="eyebrow">GOOGLE DRIVE · 結構示意</span><div class="folder root">▱ MyPad 教學作品</div><div class="folder child">▱ 我的第一面共學牆<div class="tree-leaf">看板資料 · board.json</div><div class="tree-leaf">教材附件與學生作品</div><div class="tree-leaf">自訂背景圖片</div></div><div class="folder child muted">▱ 下一堂課的共學牆</div><p>每板獨立保存<br>不用手動建立這些資料夾</p></div>`,notes:'請等待設定完成，先不要直接關掉執行器。如果程式發現舊設定不同而停止，先排錯，不要重設或覆蓋原有資料。示意資料夾名稱可能帶有識別資訊。'},
 {chapter:1,kicker:'步驟 4 / 正式開啟',title:'刪除暫存設定，再發布新版本。',lead:'最後這一步，讓設定好的版本成為正式看板。',type:'finish-deploy',body:`<div class="finish-flow"><div><span>清理暫存</span><h3>刪除 Setup.gs</h3><p>保留正式程式、Index.html<br>與 appsscript.json。</p></div><div><span>更新部署</span><h3>選「新版本」</h3><p>部署 → 管理部署作業<br>→ 編輯 → 新版本 → 部署。</p></div><div class="finish-highlight"><span>開始使用</span><h3>開啟我的 MyPad</h3><p>使用精靈提供的新入口，<br>登入後確認自己的 Email。</p></div></div>${strip('之後分享哪個網址？','從正式看板「分享」複製連結或下載 QR，會採用設定好的入口。')}`,notes:'Setup.gs 內含個人設定密鑰，完成後刪除。不是刪除正式 Code 或 Index。更新現有部署版本可以保留既有部署入口，不要每次都新增不相關部署。'},
 {chapter:1,kicker:'第一次開啟',title:'完成這三件事，才算真的能上課。',lead:'用小型、虛構的教材確認流程，不需要先上傳全班作品。',type:'verification',body:`<div class="verify-item"><span>✓</span><h3>教師身分正確</h3><p>查看姓名與 Email。<br>能開啟齒輪與教師設定。</p></div><div class="verify-item"><span>✓</span><h3>保存與重整正常</h3><p>建立測試貼文並重新整理。<br>貼文與附件仍能開啟。</p></div><div class="verify-item"><span>✓</span><h3>學生實際能加入</h3><p>另一個帳號開分享連結。<br>登入、輸入班級碼並投稿。</p></div><div class="foot-callout">「學生檢視」是老師的唯讀預覽；仍應以另一個帳號測試真正的學生登入。</div>`,notes:'把正式 Google 授權測試與畫面預覽分開。兩人一組，一位分享、一位加入。之後交換角色；不要交換密碼或登入憑證。'},
 {chapter:1,kicker:'卡住時先看這裡',title:'找到卡住的位置，不必重做全部。',lead:'點選情況，展開對應處理。',type:'troubleshooting',body:`<div class="faq-list">${[['登入後出現「無法開啟檔案」','改用精靈產生的新看板入口，並從正式分享功能重新取得連結或 QR。不要混用舊的 Apps Script 直連。'],['出現 redirect_uri_mismatch','比對 Google 用戶端的重新導向 URI：必須完整包含 deployment 參數，並與精靈產生的 callback 完全一致。'],['學校帳號無法建立 Cloud 或選「所有人」','這通常需要學校管理員檢查服務或存取政策。保留現有進度；反覆重建專案不能解除管理政策。'],['Drive 選檔開不起來','確認 Picker／Drive API 已啟用、API 金鑰限制正確，且 OAuth、數字專案編號與金鑰都屬同一個 Cloud 專案。'],['重新整理精靈後，密鑰欄位空白','這是刻意的設計。精靈只保存非密鑰進度；尚未套用前，重新匯入自己的 JSON 或貼上選檔金鑰。']].map((v,i)=>`<details ${i===0?'open':''}><summary>${v[0]}<span>＋</span></summary><p>${v[1]}</p></details>`).join('')}</div>`,notes:'避免把錯誤畫面中的授權碼、密鑰直接貼到研習群組。可以提供錯誤名稱、目前步驟與非敏感畫面。Google 政策或用戶端發布要求以當時介面為準。'},
 {chapter:2,kicker:'功能導覽 / 空間',title:'先替一堂課，安排三個位置。',lead:'以「觀察、提問、發現」組成課堂流程，學生一眼就知道貼在哪裡。',type:'board-demo',body:`${board()}<div class="inline-features"><span>按圖釘置頂或解除</span><span>可拖曳換欄</span><span>留言網址附縮圖</span></div>`,notes:'在留言或回覆貼上以 https://、http:// 或 www. 開頭的網址。送出後，點網址或下方的預覽卡即可另開分頁。舊留言重新載入就會套用，無須重新張貼。老師按貼文圖釘即可置頂或解除。拖曳把手可調整置頂順序，換欄仍會置頂。老師可在最後一欄右側新增欄位，從欄位選單改名、複製或刪除；也能拖曳改順序。學生只能拖曳自己的貼文，不能調整欄位。'},
 {chapter:2,kicker:'功能導覽 / 貼文',title:'按一下 ＋，讓想法被看見。',lead:'發布後直接查看貼文，畫面不再出現白色長條。',type:'split',body:`<div class="composer-art"><div class="composer-head"><span>新增貼文</span><b>發布</b></div><h3>今天，我發現……</h3><div class="composer-tools"><span>↑<small>檔案</small></span><span>◎<small>相機</small></span><span>∞<small>連結</small></span><span>△<small>Drive</small></span><span>▧<small>相片集</small></span></div><p>用一句話說出觀察，<br>再附上一張照片作為證據。</p><div class="composer-footer">發布到：我觀察到</div></div><div>${item('1','先寫清楚任務','標題交代主題，內文說明要分享的內容。')}${item('2','選擇作品形式','檔案、相機、網址、Drive 檔案或相片集。')}${item('3','操作失敗時','查看左下角提示，處理後按「×」關閉。')}<p class="fine">若老師啟用審核，學生投稿須通過後才公開。</p></div>`,notes:'正式程式支援每個附件 100 MB、每篇合計 1 GB，這是介面上限，不代表 Google 配額保證。研習先使用小檔案。學生不能修改其他人的貼文。'},
 {chapter:2,kicker:'功能導覽 / 教材閱讀',title:'教材放大，討論不離開課堂。',lead:'PDF、YouTube、相片集，各有適合的閱讀方式。',type:'media',body:`<div class="media-card"><div class="media-visual pdf"><div class="paper"><b>觀察紀錄</b><i></i><i></i><i></i><span>1 / 2</span></div><span class="media-badge">PDF</span></div><h3>PDF 放大閱讀</h3><p>翻頁、縮放；關閉後回到原看板。</p></div><div class="media-card"><div class="media-visual video"><span class="play-icon">▷</span><span class="media-badge">YouTube</span></div><h3>連結預覽與觀看</h3><p>YouTube 貼文可預覽，再放大觀看。</p></div><div class="media-card"><div class="media-visual album">${plant}<span class="album-count">1 / 20</span></div><h3>相片集整理歷程</h3><p>最多 20 張；用影像呈現觀察與改變。</p></div><div class="foot-callout">一般附件上限：單檔 100 MB、每篇合計 1 GB（介面標示）；仍受 Drive 空間與 Google 配額影響。</div>`,notes:'可從看板旁的全螢幕按鈕投影。YouTube 是否可嵌入仍取決於影片本身與瀏覽器。從 Drive 匯入的 Google 文件／試算表／簡報先轉為 PDF；一般檔案保留格式。'},
 {chapter:2,kicker:'功能導覽 / 對話',title:'讓回應，有內容、有來回。',lead:'用留言延伸思考，用回覆追問，用按讚表示認同。',type:'split',body:`<div class="conversation"><div class="comment"><span class="avatar">師</span><div><b>林老師</b><p>你從哪一個細節看出植物朝向陽光？</p><small>回覆　♡ 3</small></div></div><div class="comment nested"><span class="avatar lime">安</span><div><b>小安</b><p>我比較兩天的照片，莖的方向不一樣。</p><small>回覆　♡ 5</small></div></div><div class="comment nested"><span class="avatar peach">宇</span><div><b>小宇</b><p>如果換一個窗邊，會再改變方向嗎？</p><small>回覆　♡ 2</small></div></div></div><div class="teaching-prompt"><span class="eyebrow">給學生一個回應句型</span><h3>「我注意到……」<br>「我的證據是……」<br>「我還想知道……」</h3><p>作者能修改自己的留言；再次按讚可取消。回覆顯示在原留言下方。</p></div>`,notes:'畫面為教學示意。可要求先回應內容，再按讚，避免只留下「好棒」。學生只能修改自己的內容，教師管理可處理全板內容。'},
 {chapter:2,kicker:'互動示範 / 投票',title:'用一次選擇，看見全班的想法。',lead:'投票適合暖身、預測與決策；先選，再請學生說明理由。',type:'poll',body:`<div class="poll-question"><span class="tag">在簡報中試試看</span><h3>下一次觀察，<br>你想改變哪個條件？</h3><div class="poll-options"><button data-vote="0">日照時間</button><button data-vote="1">澆水頻率</button><button data-vote="2">土壤種類</button></div><p class="fine">教學示範票數，僅在本頁操作，不連接 MyPad。</p></div><div class="poll-results" aria-live="polite">${['日照時間','澆水頻率','土壤種類'].map((x,i)=>`<div class="poll-result"><div><b>${x}</b><span id="vote-count-${i}"></span></div><div class="bar-track"><span id="vote-bar-${i}"></span></div></div>`).join('')}<p id="vote-status">選擇一個選項，觀察比例變化。</p><button class="text-button" id="resetVote">重設示範</button></div>`,notes:'正式 MyPad 支援投票與改票，教師可決定是否開放。這頁只有一位瀏覽者的教學示範，預設 8、5、3 票；不代表真實學生作答，也不會寫入 Google。'},
 {chapter:2,kicker:'互動示範 / 文字雲',title:'把零散答案，匯成全班的關鍵字。',lead:'老師建立題目與活動 QR；學生掃碼、登入並填答。',type:'cloud',body:`<div class="cloud-stage" id="wordCloud" aria-label="文字雲示範"></div><div class="cloud-input"><h3>你想到的「共學」是什麼？</h3><form id="cloudForm"><label class="sr-only" for="cloudWord">輸入一個關鍵字</label><input id="cloudWord" maxlength="12" placeholder="例如：分享" required><button class="primary">加入文字雲</button></form><p id="cloudStatus" class="fine" aria-live="polite">本頁示範，不會傳送到班級活動。</p><div class="small-rules"><b>老師可以</b><span>修改題目，保留答案</span><span>確認後清空全班結果</span><b>學生可以</b><span>參與填答，不能管理活動</span></div></div>`,notes:'讓現場先用講師正式看板的活動 QR 填答，再回這頁解釋用途。清空前有確認視窗；取消不會清除。同步受網路、Google 配額與背景分頁影響，不承諾全班固定在 5 秒內完成。'},
 {chapter:2,kicker:'互動示範 / 便利貼白板',title:'把想法貼上去，再一起整理。',lead:'六色便利貼、任意移動與邊緣縮放，適合分類、腦力激盪和概念連結。',type:'sticky',body:`<div class="sticky-demo-head"><div id="stickyColors" class="color-options" aria-label="新增便利貼顏色"></div><span>點選顏色新增 · 拖曳上緣移動 · 右下角縮放</span><button class="quiet" id="resetSticky">重設</button></div><div class="sticky-canvas" id="stickyCanvas" aria-label="便利貼互動示範"></div><div class="foot-callout">正式 MyPad 點便利貼功能即滿版開啟；Esc／返回後縮成貼文預覽。貼內連結另開分頁。</div>`,notes:'這是簡報內的操作練習，便利貼只存在此頁，不寫入正式看板。拖曳只抓上緣，避免與文字輸入衝突。正式便利貼白板會保存內容、位置與大小。'},
 {chapter:2,kicker:'功能導覽 / 課堂節奏',title:'換一種方式，邀請學生開口。',lead:'圓盤與外圈方塊抽籤，讓課堂點名有清楚的視覺焦點。',type:'raffle',body:`<div class="raffle-visual"><div class="raffle-wheel"><span>第 1 組</span><span>第 2 組</span><span>第 3 組</span><span>第 4 組</span><span>第 5 組</span><span>第 6 組</span><div>輪到你了</div></div></div><div><span class="tag">教師管理功能</span><h3 class="large-sub">用於分享、分工，<br>也用於輪流回應。</h3><p class="body-large">抽籤由老師管理。學生不能修改名單、操作管理或清除全班結果。</p><div class="mini-ring"><span>1</span><span>2</span><span>3</span><span class="active">4</span><span>5</span><span>6</span><span>7</span><span>8</span></div><p class="fine">外圈方塊形式示意；此頁不進行真實抽籤。</p></div>`,notes:'教學用途可先給討論時間，再抽組分享，減少沒有思考準備就被點名的焦慮。抽籤不是評量分數。依教學需要在齒輪功能表開放或關閉。'},
 {chapter:2,kicker:'功能導覽 / 教師設定',title:'需要的功能打開，課堂節奏自己決定。',lead:'從右上角齒輪進入功能與設定；可調整看板外觀與班級互動。',type:'settings-demo',body:`<div class="win-settings"><aside><strong>⚙ 功能與設定</strong><span>看板外觀</span><span class="active">功能開關</span><span>班級與資料</span></aside><div><h3>功能開關</h3>${[['學生投稿','讓學生提交作品'],['留言與回覆','讓師生延伸討論'],['按讚','表達認同與回饋'],['投票','開放選擇與改票']].map((x,i)=>`<div class="toggle-row"><span><b>${x[0]}</b><small>${x[1]}</small></span><button class="switch" role="switch" aria-checked="true" aria-label="示範：${x[0]}" data-toggle="${i}"><span></span></button></div>`).join('')}</div></div><p class="demo-status" id="toggleStatus" aria-live="polite">操作示意：這些開關只影響本頁示範。</p><div class="foot-callout">正式看板關閉功能會保留紀錄。除「學生投稿」外，關閉後老師與學生都暫停使用該功能。</div>`,notes:'另外可設定審核：關閉審核時，學生投稿可直接公開；開啟時，等待教師通過。外觀支援名稱、說明與純色、紋理、漸層、照片、自訂上傳背景。'},
 {chapter:3,kicker:'一起教，分工更輕鬆',title:'邀請協同教師，共同管理這面牆。',lead:'齒輪 → 班級與資料 → 協同教師，輸入對方 Google Email。',type:'roles',body:`<div class="role-table"><div class="role-head"><span>操作</span><b>授課／協同教師</b><b>學生</b></div>${[['外觀、欄位、班級碼、功能開關','可以','不可以'],['審核、抽籤與文字雲管理','可以','不可以'],['刪除學生貼文、留言與回覆','可以','限自己的內容'],['拖曳貼文','管理全板','僅自己的貼文'],['協同教師名單、看板刪除與還原','可以','不可以']].map(x=>`<div class="role-row"><span>${x[0]}</span><b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>${callout('刪除前先核對作者與內容','按貼文上方的垃圾桶，或按姓名旁的「刪除留言」「刪除回覆」。只有原作者能還原貼文。')}`,notes:'刪除留言會保留下方的回覆。教師與原留言者可在「已刪留言」還原。教師不能代改學生的貼文。請慎選協同教師，這是完整的指定看板管理權。請對方用指定 Email 登入看板，確認姓名下的 Email。新建或複製看板後，重新核對該板的協同教師名單與班級代碼。'},
 {chapter:3,kicker:'讓教學持續累積',title:'精心設計一次，下次接著使用。',lead:'從一則貼文、一個欄位，到一整面看板，都能逐層重用。',type:'reuse',body:`<div class="reuse-level"><span class="reuse-art post-art">▤</span><h3>複製貼文</h3><p>重用教材格式，<br>再改成新的任務。</p></div><div class="reuse-level"><span class="reuse-art column-art">▤ ▤</span><h3>複製欄位</h3><p>保留一整組活動，<br>減少重複建置。</p></div><div class="reuse-level"><span class="reuse-art board-art">▤ ▤ ▤</span><h3>複製整個看板</h3><p>附件與背景一併建立副本，<br>新看板使用獨立資料夾。</p></div><div class="foot-callout">想從零開始，按「＋ 空白看板」。在「我的看板」刪除前會先確認，刪除後也可還原。</div>`,notes:'複製整板適合新班級、新單元或下一學期。實體複製會使用更多 Drive 空間，刪改副本不應影響原板。複製完成後仍要檢查是否有上一班的個人內容需要處理。'},
 {chapter:3,kicker:'分享與保存成果',title:'把入口交給學生，把成果留下來。',lead:'齒輪功能表第一項「班級代碼與 QR 碼」，按一下即可投影。',type:'split',body:`<div class="share-figure"><div class="window-label">分享此看板 · 操作示意</div><div class="share-icons"><span>∞<small>複製連結</small></span><span>⌗<small>QR 碼</small></span><span>⌘<small>嵌入</small></span></div><div class="demo-code">123456<small>示意班級碼，不能加入</small></div><div class="share-footer">一鍵複製看板連結與代碼</div></div><div>${item('1','分享新入口與六位數班級碼','老師更換代碼後，分享與 QR 的代碼同步更新。')}${item('2','QR 全螢幕投影','把 QR 與班級碼放大，方便教室後排掃描。')}${item('3','依用途匯出成果','圖片、PDF、CSV／Excel、附件下載與資料索引。')}<p class="fine">更換代碼後舊碼失效，已加入的學生不受影響。</p></div>`,notes:'QR 下載圖片包含班級代碼。要投影的是自己看板的 QR，而非本研習下載頁的 QR。匯出不等於完整可還原備份；升級前保留原專案與 Drive 資料。'},
 {chapter:3,kicker:'一堂課的設計',title:'把功能串成學習，而不是逐一展示。',lead:'示例：植物會如何回應光線？',type:'lesson',body:`<div class="lesson-step"><span>課前</span><h3>用問題暖身</h3><p>投票預測哪個條件會影響生長。</p><b>投票</b></div><div class="lesson-step"><span>課中</span><h3>找證據、說理由</h3><p>上傳觀察照片，留言追問同學。</p><b>相片集＋留言</b></div><div class="lesson-step"><span>統整</span><h3>整理共同發現</h3><p>把便利貼分類，再用文字雲收束。</p><b>便利貼＋文字雲</b></div><div class="lesson-step"><span>課後</span><h3>留下下一次起點</h3><p>匯出成果，複製活動到下一堂課。</p><b>匯出＋複製</b></div>`,notes:'可以替換成國語的觀點與證據、社會的地方觀察、英語的情境句型。先決定學生要做的思考，再選兩三項功能即可，不需要一次把所有功能打開。'},
 {chapter:3,kicker:'現在，換你來設計',title:'完成你的第一個共學活動。',lead:'兩人一組。一位當老師，一位用自己的帳號當學生。',type:'exercise',body:`<div class="exercise-list">${[['建立三個欄位','依教學流程命名，不只寫第 1 組、第 2 組。'],['發布一則有任務的貼文','附一張圖片或 PDF，說清楚學生要做什麼。'],['邀請同伴加入並回應','分享新入口＋班級碼；用留言或投票互動。'],['重新整理，再交換角色','確認作品仍在、身分正確，再完成另一位老師的體驗。']].map((x,i)=>`<label class="check-item"><input type="checkbox" data-check="practice${i}"><span class="box-check"></span><span><b>${x[0]}</b><small>${x[1]}</small></span></label>`).join('')}</div><div class="timer-block"><span class="eyebrow">自主實作</span><div id="timerDisplay">05:00</div><button id="timerToggle" class="primary">開始 5 分鐘</button><button id="timerReset" class="text-button">重設計時</button><p>完成後分享：<br>你最想在哪一堂課使用？</p></div>`,notes:'若學員尚未完成部署，可以先在講師練習牆投稿並設計活動流程，部署設定課後接續。觀察學員是否能說出學習目的，避免只以功能數量當作成果。'},
 {chapter:3,kicker:'帶著這三件事離開',title:'你的下一堂課，<br>從這面牆開始。',lead:'先選一個問題、開兩項互動，讓學生留下第一個想法。',type:'closing',body:`<div class="closing-links">${ext(toolDownloadURL,'下載 Windows 雲端工具','primary')}${ext(toolGuideURL,'工具首次設定說明','quiet')}${ext(repoURL+'#readme','閱讀安裝與功能說明','quiet')}${ext(sourceRepo+'docs/DEPLOYMENT.md','查閱部署排錯指南','quiet')}</div><div class="closing-reminders"><span>保管自己的登入設定</span><span>從正式入口分享</span><span>從小班活動開始</span></div><p class="closing-note">依 MyPad v0.2.97 製作 · 文件修訂 3<br>Google 介面與政策可能調整，以精靈及當時畫面為準。</p>`,visual:'<div class="closing-qr"><div class="qr-slot" data-qr></div><span>把第一面牆帶回教室</span></div>',notes:'請學員書籤保存自己的新看板入口。250 個虛擬學生線上實測：250／250 份答案完整存入 Drive，無缺漏或重複。收到保存確認的中位數 215.3 秒、P95 474.8 秒、最慢 587.8 秒（約 9 分 48 秒）。老師改題後全班最慢 25.4 秒更新，清空後最慢 21.2 秒更新；同步時間由教師操作起算。未達 5 秒同步，未涵蓋 250 個真實 Google 登入或完整瀏覽器繪圖。 正式課程應先用適當規模測試。不要分享自己的 OAuth JSON 或設定後資料夾。'},
 {chapter:3,kicker:'附錄 / 講師與自學資源',title:'需要時，再往下查一層。',lead:'教學以 v0.2.97 部署包與程式為準，Google 設定以官方文件核對。',type:'resources',body:`<div class="resource-grid">${[['MyPad 教師部署包',releaseURL,'可直接解壓縮開啟安裝精靈'],['安裝排錯三步驟',sourceRepo+'docs/INSTALL-TROUBLESHOOTING.md','版本、Index 大小寫與 Google 提示列'],['Apps Script 網頁應用程式','https://developers.google.com/apps-script/guides/web','部署、執行身分與存取方式'],['Google OAuth 網頁登入','https://developers.google.com/identity/protocols/oauth2/web-server','用戶端與重新導向網址'],['Google Picker','https://developers.google.com/workspace/drive/picker/guides/overview','Drive 檔案選擇介面'],['Google 正式發布準備','https://developers.google.com/identity/protocols/oauth2/production-readiness/overview','測試與正式使用的準備事項']].map(x=>`<a href="${x[1]}" target="_blank" rel="noopener noreferrer"><span>參考資料</span><h3>${x[0]}</h3><p>${x[2]}</p></a>`).join('')}</div><p class="fine">本簡報的票數、帳號、班級碼與介面圖均為教學示意；互動示範不會傳送至 Google Drive。</p>`,notes:'簡報以本機非敏感資料保存目前頁碼與勾選進度。投票、文字雲與便利貼是單頁模擬，不具多人同步功能。正式功能請在 MyPad 看板實作。'}
];
// 前 18 頁內容保留；第 19–46 頁為圖解帶做。原課堂功能移到附錄。
const visibilitySlide = {
  "chapter": 3,
  "kicker": "課堂操作 / 隱藏欄位",
  "title": "先讓學生猜，再揭曉實驗結果",
  "lead": "教師與協同教師可控制欄位，投影和學生看板一起更新。",
  "type": "split",
  "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>先收起答案</h3><p>在「實驗結果」欄按「⋯」→「隱藏欄位」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>討論後再揭曉</h3><p>按齒輪 →「看板工具」→「欄位顯示設定」，勾選「實驗結果」並按「套用設定」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>一次調整多欄</h3><p>可全部顯示或全部隱藏。貼文、留言與附件都會保留。</p></div></div></div><div><div style=\"border:1px solid #bbcfc5;background:#fffefa;color:#18382f;border-radius:18px;padding:22px 24px;text-align:left;line-height:1.5\"><div style=\"font-size:21px;font-weight:700\">欄位顯示設定</div><div style=\"font-size:15px;margin:4px 0 12px\">顯示 2 / 3 欄</div><div style=\"font-size:19px;border:1px solid #cadbd4;border-radius:10px;overflow:hidden\"><div style=\"padding:10px 14px;background:#eaf6ef\">☑　觀察種子</div><div style=\"padding:10px 14px;background:#eaf6ef;border-top:1px solid #cadbd4\">☑　小組猜想</div><div style=\"padding:10px 14px;color:#66716c\">☐　實驗結果</div></div><div style=\"text-align:right;margin-top:14px\"><span style=\"display:inline-block;border-radius:9px;padding:8px 16px;background:#146c70;color:white;font-size:16px\">套用設定</span></div></div><p class=\"fine\">操作示意 · 取消勾選的欄位暫時不顯示</p></div>",
  "notes": "在「我的看板」更改顯示名稱。更名與登出按鈕分開排列，名冊維持原樣。眼睛圖示代表欄位顯示設定。全部隱藏後可按教師看板中央的「欄位顯示設定」恢復。",
  "sources": [
    [
      "欄位顯示說明",
      "https://github.com/coollinyoung/mypad/blob/main/docs/SECTION-VISIBILITY.md"
    ]
  ]
};
const timeAndStyleSlides = [
  {
    "chapter": 3,
    "kicker": "課堂操作 / 貼文排程",
    "title": "讓解答在討論後自動出現",
    "lead": "用臺北時間設定開始與停止。兩欄都留白，就維持原本的發布方式。",
    "type": "split",
    "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>先寫好解答</h3><p>老師新增貼文，在主題下展開「顯示時間」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>設定公開時段</h3><p>開始選 08:40，停止選 09:20，按「排程發布」。學生看板會自動同步。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>到期後再次使用</h3><p>在原欄展開「排程與已到期」，編輯貼文並修改或清除時間，再儲存變更。</p></div></div></div><div style=\"background:#eff6f4;border:1px solid #c7dfd7;color:#133e3a;border-radius:18px;padding:24px;font-size:18px;line-height:1.5\"><strong style=\"font-size:23px\">第二節課 · 公布解答</strong><div style=\"margin:16px 0 6px\">開始顯示　<span style=\"font-size:16px\">臺北時間</span></div><div style=\"background:white;padding:9px 14px;border-radius:8px\">12 月 14 日　08:40</div><div style=\"margin:12px 0 6px\">停止顯示</div><div style=\"background:white;padding:9px 14px;border-radius:8px\">12 月 14 日　09:20</div><div style=\"text-align:right;margin-top:20px\"><strong style=\"border-radius:24px;padding:8px 18px;background:#6843c9;color:white\">排程發布</strong></div></div>",
    "notes": "用臺北時間設定開始與停止。兩欄都留白，就維持原本的發布方式。",
    "sources": [
      [
        "貼文排程與看板外觀",
        "https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md"
      ]
    ]
  },
  {
    "chapter": 3,
    "kicker": "課堂操作 / 看板外觀",
    "title": "依教材調整欄寬和字型",
    "lead": "在「看板外觀」點選選項，畫面立即套用，系統自動儲存。",
    "type": "split",
    "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>想多看幾組作品</h3><p>選「標準」，每欄 230 像素，方便同時比較各組的想法。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>想看清楚圖片</h3><p>選「寬」，每欄 340 像素。窄螢幕會配合可用空間調整。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>配合教室投影</h3><p>切換佈景，試用黑體、明體或楷體。實際字型依裝置而定。</p></div></div></div><div style=\"background:#eef4f9;color:#193d50;padding:22px;border-radius:18px;font-size:18px\"><strong style=\"font-size:23px\">貼文寬度</strong><div style=\"padding:16px 0\">標準　230 px</div><div style=\"height:48px;width:67.65%;background:#8abdb6;border-radius:9px\"></div><div style=\"padding:16px 0\">寬　340 px</div><div style=\"height:48px;background:#196b72;border-radius:9px\"></div><div style=\"margin-top:18px\">字型　預設　黑體　明體　楷體</div></div>",
    "notes": "在「看板外觀」點選選項，畫面立即套用，系統自動儲存。",
    "sources": [
      [
        "貼文排程與看板外觀",
        "https://github.com/coollinyoung/mypad/blob/main/docs/POST-TIME.md"
      ]
    ]
  }
];
const gallerySlides = [
  {
    "chapter": 3,
    "kicker": "課堂操作 / 看板外觀",
    "title": "從 110 款背景挑一張",
    "lead": "42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。",
    "type": "split",
    "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>打開背景設定</h3><p>點齒輪，選「看板外觀」，往下找到「背景設定」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>直接看實際顏色</h3><p>選好分類，再點縮圖。看板的顏色和亮度跟關閉選單後一樣。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>確認已保存</h3><p>點選縮圖後，全班會看見新背景。勾號標示目前選項，等「已保存」出現即可關閉。</p></div></div></div><img data-tutorial-asset=\"background-gallery.png\" alt=\"背景設定中的照片縮圖與勾選標記\" style=\"display:block;width:100%;height:100%;max-height:390px;object-fit:contain\">",
    "notes": "42 個純色、18 個漸層、18 個紋理、20 張照片與 12 幅插畫。",
    "sources": [
      [
        "110 款看板背景",
        "https://github.com/coollinyoung/mypad/blob/main/docs/BACKGROUND-GALLERY.md"
      ]
    ]
  }
];
const boardLayoutsSlide = {
  "chapter": 3,
  "kicker": "課堂操作 / 版面配置",
  "title": "用四種版面帶動課堂討論",
  "lead": "齒輪 → 看板外觀 → 版面配置。點選後自動儲存，全班同步。",
  "type": "split",
  "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>整理教材或瀏覽作品</h3><p>選「欄位」拖曳排序，或切到「電子牆」一次看各組貼文。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>比對作業或回顧進度</h3><p>用「表格」看作者、附件與留言。「時間軸」按各欄發文時間從左到右排列。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>邀請學生加入</h3><p>設定集中在右側，點「班級代碼與 QR 碼」即可顯示。手機可左右滑動上方分類。</p></div></div></div><img data-tutorial-asset=\"board-layouts.png\" alt=\"看板外觀中的四種版面，已選取電子牆\" style=\"display:block;width:100%;height:100%;max-height:390px;object-fit:contain\">",
  "notes": "原有看板預設沿用欄位版面。切換版面不會改寫貼文順序，也不會公開隱藏欄位或未到發布時間的貼文。",
  "sources": [
    [
      "四種版面配置",
      "https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-LAYOUTS.md"
    ]
  ]
};
const mapPostSlide = {
  "chapter": 3,
  "kicker": "課堂操作 / 地圖貼文",
  "title": "從貼文清單找到圖釘",
  "lead": "點貼文就能查看地點。按「查附近門牌」才會把約略座標送到 Photon。",
  "type": "split",
  "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>開啟地圖</h3><p>在「看板外觀」選「版面配置」→「地圖」。手機點左下角展開貼文清單。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>從清單找圖釘</h3><p>依欄位看標題與縮圖。點貼文移到圖釘，點圖釘也能選取清單中的貼文。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>標記地點</h3><p>點地圖或拖放圖釘。需要地址時按「查附近門牌」。沒有地點的貼文可從下方「未定位」開啟。</p></div></div></div><img data-tutorial-asset=\"map-streets.png\" alt=\"左側清單與彩色圖釘相互對應，下方顯示未定位貼文\" style=\"display:block;width:100%;height:100%;max-height:390px;object-fit:contain\">",
  "notes": "放大看路名、學校與地標。點空白處或拖放彩色圖釘選地點，選名稱會保留原落點。請用公共場所練習，避免分享住家位置。「街道」會連線載入圖資，按「查附近門牌」才會把約略座標送到 Photon。關閉「街道」仍可用內建地圖及自訂名稱。",
  "sources": [
    [
      "地圖貼文教學",
      "https://github.com/coollinyoung/mypad/blob/main/docs/MAP.md"
    ],
    [
      "OpenFreeMap",
      "https://openfreemap.org/"
    ],
    [
      "OpenStreetMap",
      "https://www.openstreetmap.org/copyright"
    ],
    [
      "Photon",
      "https://github.com/komoot/photon"
    ]
  ]
};
const aiSlide = {
  "chapter": 3,
  "kicker": "課堂操作 / AI 助教",
  "title": "用 AI 建立欄位與貼文",
  "lead": "選「欄位與貼文」、「只建欄位」或「只寫貼文」",
  "type": "split",
  "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>開啟 AI 助教</h3><p>在「設定」→「看板工具」開啟助教，匯入不含個資的「欄位與貼文範例」</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>預覽與編輯</h3><p>按「預覽貼文」，試改新欄名或移動貼文，核對各欄篇數</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>確認發布</h3><p>同名可見欄位會沿用。只建空欄時按「確認建立」</p></div></div></div><img data-tutorial-asset=\"ai-preview.png\" alt=\"AI 助教預覽新欄位與貼文歸屬\" style=\"display:block;width:100%;height:100%;max-height:390px;object-fit:contain\">",
  "notes": "只提供不含個資的課堂題目給 ChatGPT 或 Gemini，再把結果匯入 JSON。直接生成需自備模型 API 金鑰，可能產生費用。請勿輸入學生個資。外部串接預設先送審，看板金鑰限七天，可隨時撤銷，請勿貼入 AI 對話。",
  "sources": [
    [
      "助教操作與 API 教學",
      "https://github.com/coollinyoung/mypad/blob/main/docs/AI-ASSISTANT.md"
    ]
  ]
};
const settingsMenuSlide = {
  "chapter": 3,
  "kicker": "課堂操作 / 功能與設定",
  "title": "從功能表開啟班級 QR 碼",
  "lead": "電腦版的圖示和文字分別對齊，手機版可左右滑動分類列",
  "type": "split",
  "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>開啟設定</h3><p>按看板右上角的齒輪，在右側面板找到「功能與設定」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>顯示班級代碼</h3><p>按「班級代碼與 QR 碼」，向全班展示六位數代碼和 QR 碼。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>在手機上切換分類</h3><p>左右滑動分類列。學生可按「看板 QR 碼」查看分享碼。</p></div></div></div><img data-tutorial-asset=\"settings-menu.png\" alt=\"雲端版教師功能表，左側七個圖示垂直對齊，班級代碼與 QR 碼排在第一項\" style=\"display:block;width:100%;height:100%;max-height:390px;object-fit:contain\">",
  "notes": "請教師切換「功能開關」與「看板外觀」，再回到第一項。學生看到的是看板 QR 碼，班級代碼由教師提供。",
  "sources": [
    [
      "看板版面與功能表",
      "https://github.com/coollinyoung/mypad/blob/main/docs/BOARD-LAYOUTS.md"
    ]
  ]
};
const groupSlide = {
  "chapter": 3,
  "kicker": "課堂操作 / 學生分組",
  "title": "把 36 位學生分成 6 組",
  "lead": "順序分組依加入先後排列，亂數分組適合跨桌交流。",
  "type": "split",
  "body": "<div><div class=\"instruction\"><span class=\"step-no\">1</span><div><h3>確認 36 人已加入</h3><p>在「班級與資料」開啟「學生分組與欄位投稿權限」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">2</span><div><h3>輸入 6 組</h3><p>選順序或亂數，保留「補齊各組專屬欄位」，按「自動分組」。</p></div></div><div class=\"instruction\"><span class=\"step-no\">3</span><div><h3>核對學生總表</h3><p>姓名旁會顯示組別。學生只能在自己組和共用欄位投稿。</p></div></div></div><div style=\"align-self:center;padding:1.1em;border:1px solid currentColor;border-radius:1em\"><h3>順序分組 · 每組 6 人</h3><div style=\"display:grid;grid-template-columns:1fr 1fr;gap:.6em;margin-block:1em\"><div style=\"padding:.45em;background:rgba(65,155,178,.14);border-radius:.4em\"><b>第 1 組</b>　1–6</div><div style=\"padding:.45em;background:rgba(65,155,178,.14);border-radius:.4em\"><b>第 2 組</b>　7–12</div><div style=\"padding:.45em;background:rgba(65,155,178,.14);border-radius:.4em\"><b>第 3 組</b>　13–18</div><div style=\"padding:.45em;background:rgba(65,155,178,.14);border-radius:.4em\"><b>第 4 組</b>　19–24</div><div style=\"padding:.45em;background:rgba(65,155,178,.14);border-radius:.4em\"><b>第 5 組</b>　25–30</div><div style=\"padding:.45em;background:rgba(65,155,178,.14);border-radius:.4em\"><b>第 6 組</b>　31–36</div></div><p>數字代表首次加入看板的順序。亂數分組會先打亂名單。</p></div>",
  "notes": "請確認學生的其他組欄位沒有「＋」。教師仍可跨組投稿。",
  "sources": [
    [
      "學生分組",
      "https://github.com/coollinyoung/mypad/blob/main/docs/STUDENT-GROUPS.md"
    ]
  ]
};
export const slides=[...overviewSlides.slice(0,18),...installSlides,...teacherHomeSlides,...coTeacherSlides,...overviewSlides.slice(18,-2).map(s=>({...s,chapter:s.chapter+1})),...releaseSlides,...activitySlides,...installationRoadmapSlides,...reliabilitySlides,...release69Slides,...installTroubleshootingSlides,...cloudInstallerSlides,...previewZoomSlides,...backgroundHeaderSlides,visibilitySlide,...timeAndStyleSlides,...gallerySlides,boardLayoutsSlide,mapPostSlide,aiSlide,settingsMenuSlide,groupSlide,...overviewSlides.slice(-2).map(s=>({...s,chapter:s.chapter+1}))];
