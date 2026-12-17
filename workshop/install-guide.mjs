import {zipName,releaseURL} from './workshop-share.mjs';
const packageName = zipName.slice(0,-4);
const packageVersion = packageName.slice('MyPad-'.length);
// 圖解教學：實際操作截圖上的 1 / 2 / 3 對應右側步驟。
import {googleScreenshots,captureGallery,captureSources} from './google-screenshots.mjs';
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const text=(x,y,s,size=20,color='#2a405e',weight=400)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${e(s)}</text>`;
const rect=(x,y,w,h,fill='#fff',stroke='#d8e2ee',rx=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const pin=(n,x,y)=>`<circle cx="${x}" cy="${y}" r="19" fill="#245cc2" stroke="white" stroke-width="4"/>${text(x-6,y+7,n,20,'#fff',700)}`;
function diagram({app='Google Cloud',title,side=[],rows=[],footer='',kind='form'}) {
 let content=rect(1,1,958,538,'#f5f8fd','#cfdaeb',10)+rect(1,1,958,49,'#edf2fa','#cfdaeb',10)+text(27,32,app,20,'#365a8b',700)+text(690,31,'介面定位圖 · 非即時畫面',14,'#7c8fa8');
 content+=rect(18,70,184,451,'#fff','#e0e8f3',5)+text(37,103,'導覽',15,'#7b8fa8');
 side.forEach((s,i)=>{if(i===0)content+=rect(28,122+i*48,164,36,'#e8f0fe','#e8f0fe',4);content+=text(39,146+i*48,s,17,i?'#7589a4':'#315f9f',i?400:700)});
 content+=text(230,106,title,26,'#193c6b',700);
 if(kind==='editor'){
  content+=rect(229,126,704,41,'#edf4ff','#d6e3f4',4)+text(245,153,'儲存     執行     偵錯     函式選單',17,'#5e7fa9');
 }
 rows.forEach((r,i)=>{const y=(kind==='editor'?184:132)+i*(kind==='editor'?96:111);content+=rect(232,y,698,93,'#fff','#b9d0f0',5)+pin(i+1,250,y+19)+text(282,y+28,r[0],18,'#51749f',600);content+=text(282,y+64,r[1],r[1].length>37?15:21,'#173c6f',600);});
 if(footer)content+=text(235,509,footer,16,'#7187a4');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" role="img" aria-label="${e(title)}，圖中 1、2、3 對應右側步驟" style="font-family:'Microsoft JhengHei','Noto Sans TC',sans-serif">${content}</svg>`;
}
const source='https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md';
const googleWeb='https://developers.google.com/apps-script/guides/web';
const googleAuth='https://developers.google.com/identity/protocols/oauth2/web-server';
const guide=(number,{phase,title,where,steps,done,tip='',image,ui,links=[],notes=''})=>({
 chapter:2,type:'install',kicker:`圖解安裝 ${String(number).padStart(2,'0')} / ${phase}`,title,lead:where,
 body:`<div class="install-visual">${googleScreenshots[number]?captureGallery(number,title):`<button class="install-figure" data-zoom-title="${e(title)}" aria-label="放大圖解：${e(title)}">${image?`<img data-tutorial-asset="${image}" alt="MyPad 安裝精靈實際畫面（擷取自 v0.2.69），藍色 1、2、3 對應操作步驟">`:diagram(ui)}<span class="zoom-label">放大圖解</span></button><p class="figure-note">${image?'實際精靈畫面 · 使用虛構示範資料':'介面定位示意 · 依目前畫面操作'}</p>`}${tip?`<p class="install-tip">${tip}</p>`:''}</div><ol class="install-actions">${steps.map((s,i)=>`<li ${Array.isArray(googleScreenshots[number])?`data-capture-action="${i}" tabindex="0" role="button" aria-label="步驟 ${i+1}：${e(s[0])}，顯示對應截圖" aria-pressed="${i===0}"`:''}><span class="action-number">${i+1}</span><div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}</ol><div class="install-done"><span>完成畫面</span><p>${done}</p>${links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')}</div>`,
 notes:`圖中 1、2、3 依序對應右側文字。可點圖放大，再按 Esc 返回。${notes} ${tip}`,
 sources:[['MyPad 部署指引',source],...captureSources(number),...(phase.includes('Google')?[['Google OAuth 官方說明',googleAuth]]:phase.includes('程式')||phase.includes('部署')?[['Apps Script 官方說明',googleWeb]]:[])]
});
export const installSlides=[
 guide(1,{phase:'取得部署包',title:'下載手動安裝用的教師部署包',where:`所在位置：GitHub → coollinyoung/mypad → Releases → ${packageVersion}`,
  ui:{app:'GitHub Releases',title:`MyPad ${packageVersion}`,side:['Releases','版本說明'],rows:[['展開下載檔案','Assets'],['下載教師部署包',zipName],['確認瀏覽器已下載完成','下載項目中出現 ZIP 檔']]},
  steps:[['展開 Assets','若已下載 ZIP，可直接到下一頁。也可開啟下方下載頁，找到 Assets。'],['點教師 ZIP',`選 ${zipName}，不選 Source code。`],['等下載完成','到瀏覽器的下載項目或電腦「下載」資料夾查看。']],done:`電腦中有 ${zipName}。`,links:[['開啟下載頁',releaseURL]],tip:'這是已建置的教師包，不需要 Node.js 或 Git。'}),
 guide(2,{phase:'開啟安裝精靈',title:'完整解壓縮，再開啟 START.html。',where:`所在位置：電腦「下載」資料夾 → 解壓縮後的 ${packageName}`,
  ui:{app:'檔案總管／Finder',title:packageName,side:['下載','文件','桌面'],rows:[['Windows：ZIP 右鍵','全部解壓縮'],['進入解壓縮後的資料夾',packageName],['用 Chrome 或 Edge 開啟','START.html']]},
  steps:[['解壓縮整個 ZIP','Windows 選「全部解壓縮」；Mac 可雙擊 ZIP。'],['進入資料夾','找到 START.html、INSTALL.html 等檔案。'],['開啟 START.html','以 Chrome 或 Edge 開啟，先保留這個分頁。']],done:'看到「設定一次，開始共學。」與四步驟導覽。',tip:'不要在 ZIP 預覽內直接開啟 HTML；其餘檔案也要一起保留。'}),
 guide(3,{phase:'精靈步驟 1',title:'填自己的信箱，建立程式專案。',where:'所在位置：START.html → 1 建立 MyPad',image:'wizard-start.png',
  steps:[['填教師 Email','輸入日後保存教材與作品的 Google 信箱。'],['開啟 Google','按「登入 Google，建立程式」，用同一個教師帳號登入。'],['保留三個複製按鈕','下一頁開始逐一複製程式碼、網頁、資訊清單。']],done:'精靈分頁保留；另一個分頁開啟 Apps Script。',tip:'圖中的 teacher@example.edu 只是示範，請填自己的信箱。'}),
 guide(4,{phase:'程式檔案',title:'建立專案，貼入第一個程式檔。',where:'所在位置：Apps Script → 新增專案 → 編輯器',
  ui:{app:'Google Apps Script',title:'MyPad 共學牆',side:['程式碼.gs','＋ 新增檔案','專案設定'],kind:'editor',rows:[['點上方專案名稱','未命名專案 → MyPad 共學牆'],['選原有的程式碼.gs','Ctrl+A 全選 → 貼上完整程式'],['按儲存圖示／Ctrl+S','儲存目前專案']]},
  steps:[['命名專案','將「未命名專案」改成 MyPad 共學牆。'],['完整取代範例程式','回精靈按「複製程式碼」，再到程式碼.gs 全選並貼上。'],['儲存','按工具列儲存，或 Ctrl+S；Mac 用 Command+S。']],done:'原本的 myFunction 範例已換成完整 MyPad 程式。',tip:'只貼一次完整內容，不能接在原範例程式的下方。'}),
 guide(5,{phase:'程式檔案',title:'新增 HTML 檔，名稱只輸入 Index。',where:'所在位置：Apps Script → 左側「檔案」旁的 ＋',
  ui:{app:'Google Apps Script',title:'新增網頁檔案',side:['檔案 ＋','程式碼.gs','Index.html'],kind:'editor',rows:[['檔案旁的 ＋','選擇 HTML'],['新增檔案名稱','Index'],['精靈：複製網頁','Index.html 全選貼上，再儲存']]},
  steps:[['點檔案旁的 ＋','打開新增檔案選單。'],['選 HTML、命名 Index','I 必須大寫；Google 自動加上 .html，不要重複輸入副檔名。'],['到 Index.html 貼上','回精靈按「複製網頁」，在此檔全選貼上並儲存。']],done:'左側檔案清單同時有程式碼.gs 與 Index.html。',tip:'若顯示找不到 Index，依第84頁改名並更新原部署。截圖為既有實測專案。'}),
 guide(6,{phase:'程式檔案',title:'顯示資訊清單，貼入第三個檔案。',where:'所在位置：Apps Script → 專案設定 → 一般設定',
  ui:{app:'Google Apps Script',title:'專案設定／資訊清單',side:['專案設定','編輯器','appsscript.json'],rows:[['一般設定：勾選','在編輯器中顯示 appsscript.json 資訊清單檔'],['回到編輯器，選取','appsscript.json'],['精靈：複製資訊清單','全選貼上 → 儲存']]},
  steps:[['點左側齒輪','開啟「專案設定」，找到一般設定。'],['勾選顯示資訊清單','勾選「在編輯器中顯示 appsscript.json 資訊清單檔案」。'],['回編輯器貼上','開啟 appsscript.json，貼入精靈的「複製資訊清單」內容並儲存。']],done:'三個檔案都已貼上並儲存，尚不必執行初始化。',tip:'圖中選項已勾選；若您的也已勾選，保持原狀即可。'}),
 guide(7,{phase:'第一次部署',title:'新增「網頁應用程式」部署。',where:'所在位置：Apps Script 右上角 → 部署 → 新增部署作業',
  ui:{app:'Google Apps Script',title:'新增部署作業',side:['部署','新增部署作業','管理部署作業'],rows:[['選取類型旁的齒輪','網頁應用程式'],['執行身分','我（自己的教師信箱）'],['誰可以存取','所有人／任何人 → 部署']]},
  steps:[['選網頁應用程式','開新增部署作業，從類型齒輪選「網頁應用程式」。'],['執行身分選我','核對括號中的 Email 是這位授課教師。'],['存取選所有人','選「所有人／任何人」，再按「部署」。']],done:'Google 可能要求授權，或顯示部署結果視窗。',tip:'若學校沒有「所有人／任何人」，請由管理員處理；不要改用另一種部署類型。'}),
 guide(8,{phase:'Google 授權',title:'親自完成 Google 授權與驗證。',where:'所在位置：Google 開啟的權限或登入視窗',
  ui:{app:'Google 帳戶',title:'授權您剛建立的 MyPad 專案',side:['選擇帳戶','審閱權限','返回專案'],rows:[['核對帳號與應用程式','自己的教師帳號／MyPad 共學牆'],['閱讀 Google 顯示的權限','確認同意後完成授權'],['如要求本人驗證','在 Google 頁面或手機上完成']]},
  steps:[['核對教師帳號','確認這是自己的教師信箱，不要照抄圖中的帳號。'],['只在 Google 輸入','若要求密碼或手機驗證，親自在 Google 頁面完成。'],['按下一步繼續','依 Google 後續畫面審閱權限，完成後回 Apps Script。']],done:'完成必要驗證與授權後，回部署結果複製網址。',tip:'實圖為 Google 本人驗證畫面；您的流程可能先出現權限審閱，依當下提示完成。'}),
 guide(9,{phase:'精靈步驟 1',title:'把兩種網址，貼回正確欄位。',where:'所在位置：START.html → 1 建立 MyPad → 網址欄位',image:'wizard-urls.png',
  steps:[['填編輯器網址','複製 Apps Script 編輯器網址列，貼入「Apps Script 編輯器網址」。'],['填 /exec 部署網址','從部署結果複製網頁應用程式網址，貼入第二欄。'],['確認新入口出現','下方顯示同一個 /exec，這就是您的看板入口，再按「繼續」。']],done:'精靈進入「2 Google 登入」，且已產生這位老師的新入口。',tip:'圖中的 EXAMPLE 是示範值；請複製自己專案的網址，不用手打。'}),
 guide(10,{phase:'Google 登入專案',title:'建立專用 Google Cloud 專案。',where:'所在位置：精靈 2 Google 登入 → 建立 MyPad 登入專案',
  ui:{app:'Google Cloud',title:'新增專案',side:['專案選擇器','新增專案'],rows:[['確認右上角 Google 帳號','與 Apps Script 使用相同教師帳號'],['專案名稱','MyPad 共學牆'],['完成建立，選取新專案','之後 OAuth 與 API 都在這個專案']]},
  steps:[['用精靈連結前往','按「建立 MyPad 登入專案」，核對登入的教師帳號。'],['命名並建立','可用 MyPad 共學牆；學校帳號的組織選項依政策處理。'],['選取新專案','等建立完成，確認上方專案選擇器已切到它。']],done:'Google Cloud 上方顯示剛建立的 MyPad 專案。',tip:'本研習流程不需要開通付費帳單；無法建立專案時請洽學校管理員。'}),
 guide(11,{phase:'Google 品牌設定',title:'建立應用程式品牌與聯絡資料。',where:'所在位置：Google Auth Platform → 概覽／開始使用',
  ui:{app:'Google Auth Platform',title:'應用程式資訊',side:['品牌','目標對象','用戶端','資料存取權'],rows:[['應用程式名稱','MyPad 共學牆'],['使用者支援電子郵件','自己的教師 Google 信箱'],['聯絡資訊','自己的聯絡信箱 → 下一步']]},
  steps:[['填 MyPad 名稱','在品牌設定填「MyPad 共學牆」。'],['選教師支援信箱','使用這次部署的 Google 帳號。'],['填聯絡信箱','完成精靈要求的聯絡資訊，再進入目標對象。']],done:'Google 顯示選擇「內部／外部」使用對象的步驟。',tip:'第一次建立時可能是分頁式設定精靈；已有品牌則由左側「品牌」進入。'}),
 guide(12,{phase:'Google 使用對象',title:'需要 Gmail 與學校帳號，就選外部。',where:'所在位置：Google Auth Platform → 目標對象／建立品牌精靈',
  ui:{app:'Google Auth Platform',title:'目標對象',side:['目標對象','品牌','資料存取權'],rows:[['選擇使用者類型','外部'],['完成聯絡資訊與政策確認','閱讀 Google 顯示的必要條款'],['完成品牌建立','建立／儲存']]},
  steps:[['選 External／外部','首次建立品牌時選外部，讓 Gmail 與不同學校帳號都能使用。'],['按 Next／下一步','填聯絡信箱，閱讀並同意 Google 必要條款後，完成建立。'],['確認顯示「外部」','建立後到「目標對象」核對。若已是外部，保持原狀。']],done:'品牌已建立，目標對象顯示「外部」。',tip:'圖 1、2 是 Nylas 文件的初次設定實圖；圖 3 是本次實測專案的完成畫面。'}),
 guide(13,{phase:'Google 授權範圍',title:'新增四項範圍，主頁還要按 Save。',where:'所在位置：精靈「複製所需範圍」→ Google「資料存取權」',
  ui:{app:'Google Auth Platform',title:'資料存取權',side:['資料存取權','目標對象','用戶端'],rows:[['新增或移除範圍','開啟「更新所選範圍」側欄'],['手動新增範圍','貼精靈清單 → 新增至資料表 → 更新'],['回到主頁，再按','Save／儲存']]},
  steps:[['複製精靈清單','精靈按「複製所需範圍」，到 Google 新增或移除範圍。'],['加入並更新','手動貼上，按「新增至資料表」，再按「更新」。'],['主頁按 Save','回主頁最下方儲存，確認四項範圍仍在表格中。']],done:'openid、userinfo.email、userinfo.profile、drive.file 四項已保存。',tip:'只按側欄「更新」還不夠；必須完成主頁 Save／儲存。'}),
 guide(14,{phase:'Google 登入用戶端',title:'複製精靈給的完整回跳網址。',where:'所在位置：START.html → 2 Google 登入 → 重新導向網址',image:'wizard-json.png',
  steps:[['找到完整 callback','網址為自己的完整 /exec；不加 board、view 或其他參數。'],['先不要匯入任意 JSON','下方匯入區留待 Google 用戶端建立後使用。'],['接著建立用戶端','到 Google Auth Platform 的「用戶端」，選建立用戶端。']],done:'已複製完整的重新導向網址，準備貼到 Google。',tip:'同一網址供 Google 回跳與看板使用；不要手動加入參數。'}),
 guide(15,{phase:'Google 登入用戶端',title:'類型選「網頁應用程式」。',where:'所在位置：Google Auth Platform → 用戶端 → 建立用戶端',
  ui:{app:'Google Auth Platform',title:'建立 OAuth 用戶端',side:['用戶端','品牌','目標對象'],rows:[['應用程式類型／名稱','網頁應用程式 ／ MyPad'],['已授權的重新導向 URI','新增 URI → 貼入精靈的完整 callback'],['完成建立','建立 → 立即下載 JSON']]},
  steps:[['選類型、填名稱','類型選「網頁應用程式」，名稱可填 MyPad。'],['新增重新導向 URI','把剛複製的完整網址貼到「已授權的重新導向 URI」。'],['建立並下載 JSON','建立成功後，立即下載設定檔並妥善保存。']],done:'電腦下載一個 OAuth 用戶端 JSON 設定檔。',tip:'不要貼到「已授權的 JavaScript 來源」；也不能選桌面應用程式。'}),
 guide(16,{phase:'精靈步驟 2',title:'匯入 JSON，讓精靈自動配對。',where:'所在位置：START.html → 2 Google 登入 → 匯入 Google 設定檔',image:'wizard-json.png',
  steps:[['再次核對回跳網址','Google 的 URI 必須與精靈顯示的完整網址相同。'],['選剛下載的 JSON','按「匯入 Google 設定檔」，選 OAuth 用戶端 JSON。'],['看到已讀取訊息','確認「登入設定已讀取，其他欄位已自動帶入」，再按繼續。']],done:'用戶端、Cloud 專案與數字編號已帶入，進入 Drive 選檔步驟。',tip:'不要選安裝進度 JSON。OAuth JSON 含密鑰，不可發給學員或上傳 GitHub。'}),
 guide(17,{phase:'Google 測試使用者',title:'先讓研習帳號能完成登入與選檔。',where:'所在位置：Google Auth Platform → 目標對象 → 測試使用者',
  ui:{app:'Google Auth Platform',title:'測試使用者',side:['目標對象','品牌','用戶端'],rows:[['發布狀態：測試中','測試使用者 → 新增使用者'],['輸入要測試的 Google Email','老師一個、同伴／學生一個'],['每個 Email 按 Enter，再按','儲存 → 名單確實顯示兩個帳號']]},
  steps:[['點 Add users／新增使用者','「目標對象」往下找 Test users。已正式發布者可跳過這一步。'],['逐一輸入 Email','每輸入一個按 Enter，加入老師與測試學生的帳號。'],['儲存並核對名單','按「儲存」（舊版 ADD），返回後確認兩個 Email 都出現。']],done:'測試中的專案，老師與學生帳號都已列入測試名單。',tip:'補充實圖取自 Make／Capgo 文件。側欄舊版按鈕叫 ADD，新版叫「儲存」；不要將正式專案改回測試。'}),
 guide(18,{phase:'Google 正式使用',title:'先確認學校政策與 Google 發布要求。',where:'所在位置：Google Auth Platform → 品牌／目標對象／驗證中心',
  ui:{app:'Google Auth Platform',title:'從研習測試到正式使用',side:['品牌','目標對象','驗證中心'],rows:[['品牌資訊與公開頁面','依 Google 要求填介紹／隱私權等網址'],['目標對象','發布應用程式 → 完成 Google 確認'],['查看目前狀態與要求','已正式發布；若要求驗證則繼續處理']]},
  steps:[['先看 Google 要求','若要求介紹、隱私權或網域驗證，使用自己有權管理的資料。'],['完成發布確認','到目標對象按發布應用程式，完成確認。'],['核對實際狀態','不能只按一次就離開；確認狀態改變，依提示完成所需驗證。']],done:'Google 發布狀態及必要驗證已處理；未完成者先維持小組測試。',tip:'不需外部網站不代表免除 Google 驗證。若要求可驗證網域，須另行處理或確認同校內部政策。',links:[['Google 發布說明','https://developers.google.com/identity/protocols/oauth2/production-readiness/overview']]}),
 guide(19,{phase:'精靈步驟 3',title:'同一專案，啟用兩個 API。',where:'所在位置：START.html → 3 Drive 選檔',image:'wizard-picker.png',
  steps:[['分別開啟兩個連結','進入 Google Picker API、Google Drive API 頁，依序按啟用。'],['保留網站來源清單','下一頁會將這三個來源貼入 API 金鑰限制。'],['金鑰欄先留空','完成金鑰建立與限制後，再回此欄貼上。']],done:'兩個 API 都在同一個 MyPad Cloud 專案啟用。',tip:'若 Google 頁顯示「管理」而非「啟用」，通常表示已啟用；仍要核對上方專案。'}),
 guide(20,{phase:'Google API 金鑰',title:'建立選檔金鑰，限制網站來源。',where:'所在位置：Google Cloud → API 和服務 → 憑證',
  ui:{app:'Google Cloud',title:'建立／編輯 API 金鑰',side:['憑證','程式庫','已啟用的 API'],rows:[['建立憑證','API 金鑰 → 名稱 MyPad'],['應用程式限制','網站'],['網站限制：新增項目','貼入精靈提供的三個網站來源']]},
  steps:[['建立 API 金鑰','從「建立憑證」選 API 金鑰；若先直接產生，開啟編輯限制。'],['限制選網站','在應用程式限制選「網站」。'],['加入三個來源','回精靈複製來源清單，逐筆加入網站限制。']],done:'網站限制包含 docs.google.com、script.google.com、*.googleusercontent.com。',tip:'來源的 https://、萬用字元及結尾 /* 都要保留；用精靈清單最不易漏字。'}),
 guide(21,{phase:'Google API 金鑰',title:'API 限制選 Picker，再貼回精靈。',where:'所在位置：同一把 API 金鑰 → API 限制',
  ui:{app:'Google Cloud',title:'API 金鑰限制',side:['憑證','API 限制'],rows:[['選取 API 限制','Google Picker API'],['按 Google 頁面的儲存','等待儲存完成'],['複製 API 金鑰，回精靈貼上','3 Drive 選檔 → API 金鑰 → 繼續']]},
  steps:[['選 Google Picker API','在 API 限制中選取它；不要保留「未選取任何 API」。'],['儲存限制','確認網站與 API 兩種限制都已保存。'],['顯示、複製自己的金鑰','按「顯示金鑰」後複製，回精靈步驟 3 貼入 API 金鑰欄，再繼續。']],done:'精靈進入「4 套用並開啟」，沒有專案不相符錯誤。',tip:'投影時不要顯示金鑰值。若找不到 Picker API，先確認同一專案已啟用。'}),
 guide(22,{phase:'精靈步驟 4',title:'複製這位老師專用的套用程式。',where:'所在位置：START.html → 4 套用並開啟',image:'wizard-setup.png',
  steps:[['核對摘要','教師信箱、MyPad、私人 Drive 與新入口設定應正確。'],['複製套用程式','按「複製套用程式」。若瀏覽器不允許，依視窗提示手動複製。'],['回原 Apps Script 專案','接著新增 Setup 指令碼，下一頁逐項操作。']],done:'套用程式已複製，尚未執行或建立新資料夾。',tip:'這段程式含您的設定與密鑰，只貼到自己的 Apps Script。'}),
 guide(23,{phase:'套用程式',title:'新增 Setup.gs，執行 runMyPadSetup。',where:'所在位置：Apps Script → 編輯器',
  ui:{app:'Google Apps Script',title:'套用安裝設定',side:['程式碼.gs','Index.html','appsscript.json','Setup.gs'],kind:'editor',rows:[['檔案 ＋ → 指令碼','名稱輸入 Setup'],['貼入剛才複製的內容','儲存'],['工具列函式選單','runMyPadSetup → 執行']]},
  steps:[['新增指令碼 Setup','按檔案旁 ＋，選「指令碼」，名稱輸入 Setup。'],['貼入並儲存','將套用程式完整貼入您新增的 Setup.gs，按工具列儲存。'],['改選 runMyPadSetup','圖示為既有專案的工具列；務必改選 runMyPadSetup，再按執行。']],done:'完成 Google 授權（含背景補送排程），執行記錄出現 MyPad 設定完成才繼續。',tip:'若顯示「安裝設定不屬於這個專案」，依第83頁排錯。截圖不包含密鑰，請選 runMyPadSetup。'}),
 guide(24,{phase:'Drive 保存空間',title:'確認資料夾已建立，不必公開分享。',where:'所在位置：Google Drive → 我的雲端硬碟',
  ui:{app:'Google Drive',title:'MyPad 自動建立的保存空間',side:['我的雲端硬碟','最近使用','垃圾桶'],rows:[['老師帳號的根資料夾','MyPad 教學作品 …'],['每個看板的獨立子資料夾','對應看板名稱的資料夾'],['內容隨使用增加','board.json、附件與背景相關檔案']]},
  steps:[['用同一帳號開 Drive','找 MyPad 教學作品資料夾；名稱後可能有識別字。'],['開啟看板子資料夾','每個共學牆有獨立保存空間。'],['確認資料在自己帳號','初次安裝通常只有基本資料；附件與背景會在使用後出現。']],done:'自己的 Drive 中已有 MyPad 根資料夾及看板資料。',tip:'學生從 MyPad 入口參與，不需要將 Drive 資料夾改成公開。'}),
 guide(25,{phase:'清除暫存設定',title:'刪除 Setup.gs，保留三個正式檔。',where:'設定成功後：Setup.gs 更多選單 → 刪除 → 確認 → 儲存',
  ui:{app:'Google Apps Script',title:'保留正式程式，移除暫存設定',side:['程式碼.gs','Index.html','appsscript.json','Setup.gs'],kind:'editor',rows:[['先確認執行結果','MyPad 設定完成'],['Setup.gs 旁的更多選單','刪除 → 確認'],['儲存專案','保留另外三個正式檔案']]},
  steps:[['保留 appsscript.json','這是必要的資訊清單，不能刪。'],['保留程式碼.gs','這是看板主程式；名稱也可能是 Code.gs。'],['保留 Index.html','這是看板網頁。確認三個檔案仍在，再儲存專案。']],done:'Setup.gs 已移除，只留下圖中三個正式程式檔。',tip:'先確認 runMyPadSetup 成功，再從 Setup.gs 更多選單刪除。圖為清理後狀態，標示的三個檔案不可刪除。'}),
 guide(26,{phase:'更新部署',title:'更新原部署，版本選「新版本」。',where:'所在位置：Apps Script → 部署 → 管理部署作業',
  ui:{app:'Google Apps Script',title:'管理部署作業',side:['現有網頁應用程式','編輯（鉛筆）'],rows:[['選剛建立的網頁應用程式','按編輯鉛筆'],['版本下拉選單','新版本'],['確認原執行身分與存取方式','部署 → 等待更新完成']]},
  steps:[['編輯原部署','在管理部署作業選現有的網頁應用程式，按鉛筆。'],['選新版本','版本下拉選「新版本」，不要只停在舊版本。'],['按部署完成更新','等待結果視窗顯示完成；原 /exec 網址應保留。']],done:'原部署已指向最新程式，可回精靈開啟正式入口。',tip:'只儲存不會更新 /exec。使用「管理部署作業」，保留原部署 ID。'}),
 guide(27,{phase:'開啟正式看板',title:'從精靈新入口，登入自己的 MyPad。',where:'所在位置：START.html → 4 套用並開啟 → 完成操作後開啟',image:'wizard-entry.png',
  steps:[['確認入口網址','使用自己 script.google.com 的 /exec 網址。'],['複製／收藏入口','可先按「複製看板入口」，日後從這裡進入。'],['開啟並 Google 登入','按「開啟我的 MyPad」，選原授課教師帳號完成登入。']],done:'顯示「我的看板」、老師姓名與 Email；點課程卡片後才進入有齒輪的課程畫面。',tip:'Google 藍色來源提示列不是錯誤，可按 × 關閉；詳見第85頁。'}),
 guide(28,{phase:'完成與學生試用',title:'分享入口與六位代碼，完成第一次加入。',where:'所在位置：MyPad 齒輪 → 分享／QR 碼',
  ui:{app:'MyPad',title:'邀請一位同伴，確認完整流程',side:['齒輪設定','分享／QR 碼','我的看板'],rows:[['老師：分享視窗','複製看板連結與六位數班級碼'],['同伴：開連結／掃 QR','Google 登入 → 輸入班級碼'],['發布一則練習貼文','重新整理 → 作品與身分仍正確']]},
  steps:[['先選課程再分享','從「我的看板」點入課程，再從齒輪分享視窗取得連結與目前班級碼。'],['另一台電腦加入','請同伴在自己的電腦以單一 Google 帳號開啟，輸入代碼加入。'],['投稿並重新整理','送出一則練習文字或小圖片，確認內容仍在、Email 正確。']],done:'老師與學生都能開啟同一面牆，作品重新整理後仍保留。',tip:'若尚未完成 Google 正式發布，先用測試名單中的帳號。下頁起保留課堂功能附錄。'})
];
