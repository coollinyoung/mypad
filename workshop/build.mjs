import { withTeacherGuide } from './teacher-guide.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {copyrightHTML,copyrightCSS} from '../tools/copyright.mjs';
import {createRequire} from 'node:module';
import {slides,chapters} from './deck.mjs';
import {workshopURL,installURL,downloadPanel,arrow} from './workshop-share.mjs';
const lesson = (await readFile(new URL('../docs/MyPad-AI-Lesson.html', import.meta.url),'utf8')).replace(/\r\n/g,'\n');
const teacherGuide = await readFile(new URL('../docs/MyPad-AI-API.html', import.meta.url));
const require=createRequire(import.meta.url);
const QRCode=require('qrcode');
// 公開研習 QR 使用四個模組的白色留邊與高對比，直接嵌入 HTML，不依賴第三方服務。
const makeQR = async (url,label) => (await QRCode.toString(url,{type:'svg',margin:4,errorCorrectionLevel:'M',color:{dark:'#102848',light:'#ffffff'}})).replace('<svg ',`<svg role="img" aria-label="${label}" `);
const workshopQR = await makeQR(workshopURL,'研習教材網址');
const installerQR = await makeQR(installURL,'雲端工具下載頁');
// 直接使用 Windows 安裝工具原有圖示中的 64px PNG。
const icons = await readFile(new URL('../cloud-installer/resources/icon.ico',import.meta.url));
const entry = Array.from({length:icons.readUInt16LE(4)},(_,i)=>6+i*16).find(i=>icons[i]===64);
if (entry===undefined) throw Error('找不到安裝程式的 64px 圖示');
const start = icons.readUInt32LE(entry+12);
const logo = 'data:image/png;base64,'+icons.subarray(start,start+icons.readUInt32LE(entry+8)).toString('base64');
const workshopCSS=(await readFile(new URL('./workshop-share.css',import.meta.url),'utf8'))+'\n'+await readFile(new URL('./qr-projector.css',import.meta.url),'utf8');
const projectorJS=await readFile(new URL('./qr-projector.js',import.meta.url),'utf8');
// 教材保留原有頁碼，投影片順序改變時阻止發布指向錯誤章節的捷徑。
if (slides[5]?.type!=='download' || slides[18]?.type!=='install' || !slides[85]?.type.includes('windows-start')) throw Error('請核對安裝教學頁碼');
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const plain=s=>s.replace(/<br\s*\/?\s*>/g,' ').replace(/<[^>]*>/g,'');
const [css,js,installCSS]=await Promise.all([readFile(new URL('./design.css',import.meta.url),'utf8'),readFile(new URL('./interactions.js',import.meta.url),'utf8'),readFile(new URL('./install-guide.css',import.meta.url),'utf8')]);
// 圖片嵌入單檔 HTML：分享或離線開啟時，不需要額外 assets 資料夾。
for(const slide of slides){if(!slide.body.includes('data-tutorial-asset='))continue;const filenames=[...slide.body.matchAll(/data-tutorial-asset="([^"]+)"/g)].map(m=>m[1]);for(const file of filenames){const bytes=await readFile(new URL('./tutorial-assets/'+file,import.meta.url));slide.body=slide.body.replace(`data-tutorial-asset="${file}"`,`src="data:image/png;base64,${bytes.toString('base64')}"`);}}
// Google 實際畫面使用 SVG 裁切與標號；影像仍為原始截圖，沒有重繪表單。
for(const slide of slides){const filenames=[...slide.body.matchAll(/data-tutorial-svg-asset="([^"]+)"/g)].map(m=>m[1]);for(const file of filenames){const bytes=await readFile(new URL('./tutorial-assets/'+file,import.meta.url));const mime=bytes[0]===255&&bytes[1]===216?'image/jpeg':'image/png';slide.body=slide.body.replace(`data-tutorial-svg-asset="${file}"`,`href="data:${mime};base64,${bytes.toString('base64')}"`);}}
const render=(s,i)=>s.type==='cover'||s.type==='closing'?`<section class="slide ${s.type}" data-slide="${i}" aria-label="${i+1}. ${escape(plain(s.title))}" ${i?'hidden':''}><div class="cover-content"><div class="cover-label">${s.type==='cover'?s.lead:s.kicker}</div><${i?'h2':'h1'}>${s.title}</${i?'h2':'h1'}>${i?`<p class="lead">${s.lead}</p>`:``}${s.body}${copyrightHTML}</div><div class="cover-visual">${s.visual}</div></section>`:`<section class="slide ${s.type}" data-slide="${i}" aria-label="${i+1}. ${escape(plain(s.title))}" hidden><header class="slide-head"><div class="kicker">${s.kicker}</div><h2>${s.title}</h2><p class="lead">${s.lead}</p></header><div class="slide-body">${s.body}</div><footer class="slide-footer">${copyrightHTML}<span class="footer-right"><span>${chapters[s.chapter]}</span><span>${String(i+1).padStart(2,'0')}</span></span></footer></section>`;
const icon={overview:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',notes:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',fullscreen:'<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17v1"/>'};
const tool=(id,label,type)=>`<button id="${id}" class="icon-button" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[type]}</svg></button>`;
const close=id=>`<button class="close-dialog" data-close="${id}" aria-label="關閉">×</button>`;
const html=`<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="MyPad 教師實作研習：用 2 小時從部署精靈走到第一堂共學課。繁體中文 HTML 簡報，含逐步部署、功能互動、講師提示與課堂練習。"><meta name="theme-color" content="#173d35"><title>MyPad 教師研習｜從第一面牆開始</title><style>${css}
${copyrightCSS}
.cover-content>.maker-credit{margin-top:20px}.slide-footer .maker-credit{font-size:11px}
.closing .cover-label{margin-bottom:18px}.closing .lead{margin:16px 0}.closing .closing-reminders{margin-top:18px;gap:7px}.closing .closing-note{margin-top:14px}.closing .cover-content>.maker-credit{margin-top:10px}</style></head><body>
<header class="site-header"><a href="#slide-1" class="wordmark" aria-label="MyPad 研習首頁"><img src="${logo}" alt="" width="31" height="31">MyPad</a><span class="header-caption">雲端版</span><nav class="chapter-nav" aria-label="研習章節">${chapters.map((c,i)=>`<button data-chapter="${i}">${c}</button>`).join('')}</nav><div class="header-tools"><button id="downloadButton" aria-haspopup="dialog" aria-controls="downloadDialog">${arrow}程式下載</button>${tool('overviewButton','全部投影片（O）','overview')}${tool('notesButton','講師提示（N）','notes')}${tool('fullscreenButton','全螢幕播放（F）','fullscreen')}${tool('helpButton','操作說明與下載','help')}</div></header>
<main class="stage-area" id="main"><div class="stage-shell">${slides.map(render).join('\n')}</div></main>
<footer class="site-footer"><span class="current-label" id="currentLabel"></span><nav class="page-progress" aria-label="投影片頁碼">${slides.map((s,i)=>`<button data-progress="${i}" aria-label="第 ${i+1} 頁：${escape(plain(s.title))}" title="${i+1} · ${escape(plain(s.title))}"></button>`).join('')}</nav><span class="page-count" id="pageCount"></span><div class="nav-actions"><button id="previousSlide">上一頁</button><button id="nextSlide">下一頁</button></div></footer>
<span class="sr-only" aria-live="polite" id="slideAnnouncement"></span><div class="toast" id="toast" role="status" hidden></div>
<dialog id="downloadDialog" aria-labelledby="downloadTitle"><div class="dialog-head"><h2 id="downloadTitle">下載 MyPad 雲端版</h2>${close("downloadDialog")}</div>${downloadPanel}</dialog>
<dialog id="overviewDialog" class="overview-dialog" aria-labelledby="overviewTitle"><div class="dialog-head"><h2 id="overviewTitle">研習全覽</h2>${close('overviewDialog')}</div><div class="dialog-body"><label class="sr-only" for="overviewFilter">搜尋投影片</label><input class="overview-filter" id="overviewFilter" type="search" placeholder="搜尋部署、投票、分享……">${chapters.map((chapter,c)=>`<section class="overview-group"><h3>${chapter}</h3><div class="overview-list">${slides.map((s,i)=>s.chapter===c?`<button class="overview-link" data-go="${i}"><span>${String(i+1).padStart(2,'0')}</span>${plain(s.title)}</button>`:'').join('')}</div></section>`).join('')}</div></dialog>
<dialog id="notesDialog" class="notes-dialog" aria-labelledby="notesLabel"><div class="dialog-head"><h2 id="notesLabel">講師提示</h2>${close('notesDialog')}</div><div class="dialog-body"><h3 id="notesTitle"></h3><p id="notesText"></p><div class="notes-source" id="notesSources"></div><p class="fine">提示會顯示在目前畫面；投影分享時，請視需要開啟。</p></div></dialog>
<dialog id="helpDialog" class="help-dialog" aria-labelledby="helpTitle"><div class="dialog-head"><h2 id="helpTitle">把簡報用得更順手</h2>${close('helpDialog')}</div><div class="dialog-body"><dl class="shortcuts"><dt>← / →</dt><dd>上一頁／下一頁</dd><dt>Home / End</dt><dd>第一頁／最後一頁</dd><dt>F / Esc</dt><dd>開啟／退出全螢幕</dd><dt>O / N</dt><dd>全部投影片／講師提示</dd><dt>?</dt><dd>開啟這份操作說明</dd></dl><p class="fine">頁碼與勾選進度保存在這個瀏覽器。示範投票、文字雲與便利貼不傳送至 Google，重新開啟後會重設。</p><div class="utility-links"><button id="printButton">列印／另存 PDF</button><a href="MyPad-workshop.html" download>下載單檔 HTML</a><button id="resetProgress">重設研習進度</button></div></div></dialog>
<script type="application/json" id="deckData">${JSON.stringify({chapters,slides:slides.map(({title,notes,chapter,sources})=>({title,notes,chapter,sources}))}).replace(/</g,'\\u003c')}</script>
<script>${js}</script><script>${projectorJS}</script></body></html>`;
// 兩版共用相同教學內容，下載檔皆包含 CSS / JS / QR，可直接離線開啟。
const embedded = html
  .replaceAll('data-workshop-qr></span>',`data-workshop-qr>${workshopQR}</span>`)
  .replaceAll('data-installer-qr></span>',`data-installer-qr>${installerQR}</span>`);
const green=embedded
  .replace('</style>',`${installCSS}\n${workshopCSS}</style>`)
  .replace('<body>','<body data-edition="green">')
  .replace('href="MyPad-workshop.html" download','href="MyPad-workshop-green.html" download')
  .replace('<button id="resetProgress">','<a href="MyPad-workshop-blue.html">切換藍白版</a><button id="resetProgress">');
function coolPalette(color){
 const hex=color.slice(1),alpha=hex.slice(6);if(hex.length!==6&&hex.length!==8)return color;
 const [r,g,b]=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 if(!d)return color;let h=max===r?((g-b)/d+(g<b?6:0)):max===g?((b-r)/d+2):((r-g)/d+4);h*=60;
 if(h<35||h>180)return color;
 const s=Math.min(.58,Math.max(.15,d/(1-Math.abs(2*l-1))));const hh=215/360;
 const hue=(p,q,t)=>{if(t<0)t++;if(t>1)t--;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
 const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
 return '#'+[hue(p,q,hh+1/3),hue(p,q,hh),hue(p,q,hh-1/3)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')+alpha;
}
const blueOverrides=await readFile(new URL('./blue.css',import.meta.url),'utf8');
const blueCSS=css.replace(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi,coolPalette)+'\n'+blueOverrides+'\n'+installCSS+'\n'+workshopCSS;
const blue=embedded.replace(`<style>${css}`,`<style>${blueCSS}`)
  .replace('<body>','<body data-edition="blue">')
  .replace('content="#173d35"','content="#255fc7"')
  .replace('href="MyPad-workshop.html" download','href="MyPad-workshop-blue.html" download')
  .replace('<button id="resetProgress">','<a href="MyPad-workshop-green.html">切換墨綠版</a><button id="resetProgress">');
await mkdir(new URL('./dist/',import.meta.url),{recursive:true});
await Promise.all([['index.html',blue],['MyPad-workshop-blue.html',blue],['MyPad-workshop-green.html',green],['MyPad-workshop.html',green]].map(([f,content])=>writeFile(new URL('./dist/'+f,import.meta.url),withTeacherGuide(content.replace(/\r\n/g,'\n'),teacherGuide,'cloud',lesson))));
console.log(JSON.stringify({slides:slides.length,blueBytes:Buffer.byteLength(blue),greenBytes:Buffer.byteLength(green),output:'dist/index.html',editions:['MyPad-workshop-blue.html','MyPad-workshop-green.html']}));
