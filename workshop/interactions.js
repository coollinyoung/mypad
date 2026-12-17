/* 本簡報僅保存頁碼與勾選進度。互動示範不連接 MyPad 或 Google。 */
(() => {
  'use strict';
  const data = JSON.parse(document.getElementById('deckData').textContent);
  const slides = [...document.querySelectorAll('.slide')];
  const $ = id => document.getElementById(id);
  const storageKey = 'mypad-workshop-v058' + (document.body.dataset.edition === 'blue' ? '-blue' : '');
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch {}
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  if (!saved.checks || typeof saved.checks !== 'object') saved.checks = {};
  let current = 0;
  let toastTimeout;
  const plain = str => str.replace(/<br\s*\/?\s*>/g, ' ').replace(/<[^>]*>/g, '');
  const persist = () => { try { localStorage.setItem(storageKey, JSON.stringify({slide: current, checks: saved.checks})); } catch {} };
  function toast(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    clearTimeout(toastTimeout); toastTimeout = setTimeout(() => $('toast').hidden = true, 3500);
  }
  function resizeStage() {
    const mobile = matchMedia('(max-width:760px)').matches;
    const scale = mobile ? 1 : Math.max(.1, Math.min((innerWidth-40)/1280, (innerHeight-170)/720, 1.35));
    document.documentElement.style.setProperty('--scale', scale);
  }
  function updateNotes() {
    $('notesTitle').textContent = plain(data.slides[current].title);
    $('notesText').textContent = data.slides[current].notes;
    const sources = data.slides[current].sources || [['MyPad 雲端版說明', 'https://github.com/coollinyoung/mypad#readme']];
    $('notesSources').replaceChildren(...sources.map(([label, href]) => {
      const a = document.createElement('a'); a.textContent = label; a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
    }));
  }
  function go(index, fromHistory = false) {
    current = Math.min(slides.length-1, Math.max(0, index));
    slides.forEach((slide, i) => slide.hidden = i !== current);
    document.querySelectorAll('[data-progress]').forEach((button, i) => {
      button.setAttribute('aria-current', String(i === current)); button.classList.toggle('done', i < current);
    });
    document.querySelectorAll('[data-chapter]').forEach(button => button.setAttribute('aria-current', String(+button.dataset.chapter === data.slides[current].chapter)));
    document.querySelectorAll('.overview-link').forEach(button => button.setAttribute('aria-current', String(+button.dataset.go === current)));
    $('pageCount').textContent = `${String(current+1).padStart(2,'0')} / ${slides.length}`;
    $('currentLabel').textContent = data.chapters[data.slides[current].chapter];
    $('previousSlide').disabled = current === 0; $('nextSlide').disabled = current === slides.length-1;
    $('slideAnnouncement').textContent = `第 ${current+1} 頁，共 ${slides.length} 頁。${plain(data.slides[current].title)}`;
    document.title = `${plain(data.slides[current].title)}｜MyPad 教師研習`;
    if (!fromHistory) { try { history.replaceState(null,'',`#slide-${current+1}`); } catch {} }
    persist(); updateNotes();
    if (matchMedia('(max-width:760px)').matches) scrollTo({top:0, behavior:'instant'});
  }
  function openDialog(id) { if (!$(id).open) $(id).showModal(); }
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => {
    button.closest('dialog[open]')?.close();
    go(+button.dataset.go);
  }));
  document.querySelectorAll('[data-chapter]').forEach(button => button.addEventListener('click', () => go(data.slides.findIndex(s => s.chapter === +button.dataset.chapter))));
  document.querySelectorAll('[data-progress]').forEach(button => button.addEventListener('click', () => go(+button.dataset.progress)));
  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => go(current+1)));
  $('previousSlide').addEventListener('click', () => go(current-1));
  $('nextSlide').addEventListener('click', () => go(current+1));
  $('overviewButton').addEventListener('click', () => { openDialog('overviewDialog'); $('overviewFilter').focus(); });
  $('notesButton').addEventListener('click', () => openDialog('notesDialog'));
  $('helpButton').addEventListener('click', () => openDialog('helpDialog'));
  const manual = $('manualInstaller');
  $('downloadButton').addEventListener('click', () => {
    manual.hidden = true;
    $('copyStatus').textContent = '';
    openDialog('downloadDialog');
    $('downloadDialog').scrollTop = 0;
  });
  $('copyInstaller').addEventListener('click', async () => {
    const url = $('downloadDialog').querySelector('.exe-link').href;
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      // 以 file:// 開啟或瀏覽器拒絕剪貼簿時，仍能選取原始網址。
      manual.value = url;
      manual.hidden = false;
      manual.focus();
      manual.select();
      manual.setSelectionRange(0, url.length);
      try { copied = document.execCommand('copy'); } catch {}
    }
    manual.hidden = copied;
    if (copied) $('copyInstaller').focus({preventScroll:true});
    $('copyStatus').textContent = copied ? '已複製安裝檔連結。' : '請手動複製上方網址。';
  });
  // 教學圖面放大：保留頁碼，關閉後回到原來的操作步驟。
  const diagramDialog=document.createElement('dialog');diagramDialog.id='diagramDialog';diagramDialog.className='diagram-dialog';diagramDialog.setAttribute('aria-labelledby','diagramTitle');
  diagramDialog.innerHTML='<div class="dialog-head"><h2 id="diagramTitle"></h2><button class="close-dialog" data-close="diagramDialog" aria-label="關閉圖解">×</button></div><div class="zoom-content" id="diagramContent"></div>';document.body.append(diagramDialog);
  // 每張操作實圖對應一個步驟；不把不同頁面的控制項拼成假的 Google 表單。
  document.querySelectorAll('[data-capture-gallery]').forEach(gallery=>{
    const slide=gallery.closest('.slide');
    function selectCapture(index){
      gallery.querySelectorAll('[data-capture-pane]').forEach(p=>p.hidden=+p.dataset.capturePane!==index);
      gallery.querySelectorAll('[data-capture-select]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.captureSelect===index)));
      slide.querySelectorAll('[data-capture-action]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.captureAction===index)));
      gallery.querySelector('[data-capture-note]').textContent=gallery.querySelector(`[data-capture-pane="${index}"]`).dataset.captureCaption;
    }
    gallery.querySelectorAll('[data-capture-select]').forEach(b=>b.addEventListener('click',()=>selectCapture(+b.dataset.captureSelect)));
    slide.querySelectorAll('[data-capture-action]').forEach(b=>{
      b.addEventListener('click',()=>selectCapture(+b.dataset.captureAction));
      b.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();event.stopPropagation();selectCapture(+b.dataset.captureAction);}});
    });
  });
  document.querySelectorAll('[data-zoom-title]').forEach(button=>button.addEventListener('click',()=>{const figure=button.querySelector('img,svg').cloneNode(true);$('diagramTitle').textContent=button.dataset.zoomTitle;const note=document.createElement('p');note.className='zoom-caption';note.textContent=(button.dataset.captureCaption?button.dataset.captureCaption+'。':'')+'藍色編號對應本頁步驟。按 Esc 或右上角關閉返回。';$('diagramContent').replaceChildren(figure,note);openDialog('diagramDialog');}));
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => $(b.dataset.close).close()));
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', event => {
    if (event.target === d) { const r=d.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) d.close(); }
  }));
  $('overviewFilter').addEventListener('input', event => {
    const q=event.target.value.trim().toLowerCase();
    document.querySelectorAll('.overview-link').forEach(b => b.hidden = !(b.textContent+' '+data.slides[+b.dataset.go].notes).toLowerCase().includes(q));
    document.querySelectorAll('.overview-group').forEach(group => group.hidden = !group.querySelector('.overview-link:not([hidden])'));
  });
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); else toast('此瀏覽器不支援全螢幕 API；可使用瀏覽器的全螢幕功能。'); }
    catch { toast('目前瀏覽環境未允許全螢幕；請在獨立瀏覽器分頁開啟。'); }
  }
  $('fullscreenButton').addEventListener('click', fullscreen);
  document.addEventListener('fullscreenchange', () => {
    const active=!!document.fullscreenElement;
    $('fullscreenButton').setAttribute('aria-pressed',String(active));
    $('fullscreenButton').setAttribute('aria-label',active?'返回一般畫面':'全螢幕播放');
    $('fullscreenButton').title=active?'返回一般畫面（Esc）':'全螢幕播放（F）';
    resizeStage();
  });
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.target.closest('input,textarea,select,[contenteditable=true]') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown' || (event.key === 'Enter' && event.target === document.body)) {event.preventDefault(); go(current+1);}
    else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {event.preventDefault(); go(current-1);}
    else if (event.key === 'Home') {event.preventDefault(); go(0);}
    else if (event.key === 'End') {event.preventDefault(); go(slides.length-1);}
    else if (event.key.toLowerCase() === 'f') fullscreen();
    else if (event.key.toLowerCase() === 'o') openDialog('overviewDialog');
    else if (event.key.toLowerCase() === 'n') openDialog('notesDialog');
    else if (event.key === '?') openDialog('helpDialog');
  });
  addEventListener('resize', resizeStage);
  addEventListener('hashchange', () => { const n=/^#slide-(\d+)$/.exec(location.hash); if(n) go(+n[1]-1,true); });
  $('printButton').addEventListener('click', () => { $('helpDialog').close(); window.print(); });
  document.querySelectorAll('[data-check]').forEach(input => {
    input.checked = !!saved.checks[input.dataset.check];
    input.addEventListener('change', () => { saved.checks[input.dataset.check] = input.checked; persist(); });
  });
  $('resetProgress').addEventListener('click', () => {
    saved.checks = {}; document.querySelectorAll('[data-check]').forEach(i=>i.checked=false); go(0); $('helpDialog').close(); toast('已回到首頁並重設本機勾選進度。');
  });
  let vote = -1;
  function renderVote() {
    const values = [8,5,3].map((n,i)=>n+(i===vote?1:0)); const total=values.reduce((a,b)=>a+b,0);
    values.forEach((n,i)=> { const p=Math.round(n/total*100); $(`vote-count-${i}`).textContent=`${n} 票 · ${p}%`; $(`vote-bar-${i}`).style.width=p+'%'; });
    document.querySelectorAll('[data-vote]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.vote===vote)));
    $('vote-status').textContent=vote<0?'示範起始共 16 票；選擇一個選項試試看。':`已加入你的示範選擇，共 ${total} 票。點其他選項可改票。`;
  }
  document.querySelectorAll('[data-vote]').forEach(b=>b.addEventListener('click',()=>{vote=+b.dataset.vote;renderVote();}));
  $('resetVote').addEventListener('click',()=>{vote=-1;renderVote();});renderVote();
  const words = new Map([['分享',6],['觀察',3],['一起思考',4],['提問',3],['回應',2],['探索',2],['合作',5],['證據',1]]);
  function renderCloud() { $('wordCloud').replaceChildren(...[...words].map(([word,count])=>{const el=document.createElement('span');el.textContent=word;el.title=`${count} 次示範`;el.style.fontSize=Math.min(60,22+count*6)+'px';return el;})); }
  $('cloudForm').addEventListener('submit',event=>{event.preventDefault();const word=$('cloudWord').value.trim();if(!word)return;if(!words.has(word)&&words.size>=14){$('cloudStatus').textContent='示範最多 14 個詞；可輸入既有詞增加次數。';return;}words.set(word,(words.get(word)||0)+1);renderCloud();$('cloudWord').value='';$('cloudStatus').textContent=`已加入「${word}」，重複的詞會更大。`;});renderCloud();
  document.querySelectorAll('[data-toggle]').forEach(b=>b.addEventListener('click',()=>{const enabled=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',String(enabled));$('toggleStatus').textContent=`${b.getAttribute('aria-label').replace('示範：','')}已在示範中${enabled?'開啟':'關閉'}。正式看板設定不受影響。`;}));
  const colors=[['檸檬黃','#f4e9a4'],['嫩綠','#d9e9aa'],['天空藍','#c6e0e6'],['柔粉','#eed0cf'],['薰衣草','#ddd2eb'],['蜜桃','#f0d5ad']];
  const canvas=$('stickyCanvas');let noteCount=0,topNoteZ=1;const noteObservers=new Set();
  colors.forEach(([name,color])=>{const b=document.createElement('button');b.style.backgroundColor=color;b.title=`新增${name}便利貼`;b.setAttribute('aria-label',`新增${name}便利貼`);b.addEventListener('click',()=>addNote(color,'',40+(noteCount%5)*40,30+(noteCount%3)*25,true));$('stickyColors').append(b);});
  function canvasSize() { return {w:canvas.clientWidth||800,h:canvas.clientHeight||300}; }
  function addNote(color,text,x,y,focus=false) {
    noteCount++;const note=document.createElement('article');note.className='sticky-note';note.style.backgroundColor=color;note.style.zIndex=String(++topNoteZ);note.addEventListener('pointerdown',()=>note.style.zIndex=String(++topNoteZ),{capture:true});note.addEventListener('focusin',()=>note.style.zIndex=String(++topNoteZ));
    const size=canvasSize();note.style.width=Math.min(215,size.w-24)+'px';note.style.height='165px';note.style.left=Math.max(0,Math.min(x,size.w-220))+'px';note.style.top=Math.max(0,Math.min(y,size.h-170))+'px';
    const grip=document.createElement('div');grip.className='note-grip';grip.append(document.createTextNode('拖曳此處'));
    const del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','移除這張示範便利貼');del.addEventListener('click',()=>{observer.disconnect();noteObservers.delete(observer);note.remove();});grip.append(del);
    const input=document.createElement('textarea');input.value=text;input.placeholder='寫下你的想法……';input.maxLength=300;input.setAttribute('aria-label','便利貼內容');
    const link=document.createElement('a');link.hidden=true;link.target='_blank';link.rel='noopener noreferrer';
    function updateLink(){const match=input.value.match(/https?:\/\/[^\s<>"，。]+/);if(match){try{const url=new URL(match[0]);if(!['https:','http:'].includes(url.protocol))throw Error();link.href=url.href;link.textContent='開啟連結：'+url.hostname;link.hidden=false;}catch{link.hidden=true;}}else link.hidden=true;}
    const resizeGrip=document.createElement('button');resizeGrip.className='note-resize';resizeGrip.type='button';resizeGrip.setAttribute('aria-label','調整便利貼大小');resizeGrip.title='拖曳縮放；方向鍵可微調';
    function resizeNote(width,height){const bounds=canvasSize();note.style.width=Math.min(Math.max(145,width),bounds.w-note.offsetLeft)+'px';note.style.height=Math.min(Math.max(110,height),bounds.h-note.offsetTop)+'px';}
    resizeGrip.addEventListener('pointerdown',e=>{e.preventDefault();resizeGrip.setPointerCapture(e.pointerId);const startX=e.clientX,startY=e.clientY,width=note.offsetWidth,height=note.offsetHeight,scale=canvas.getBoundingClientRect().width/canvas.offsetWidth||1;
      const move=ev=>resizeNote(width+(ev.clientX-startX)/scale,height+(ev.clientY-startY)/scale);
      const up=()=>{resizeGrip.removeEventListener('pointermove',move);resizeGrip.removeEventListener('pointerup',up);resizeGrip.removeEventListener('pointercancel',up);};resizeGrip.addEventListener('pointermove',move);resizeGrip.addEventListener('pointerup',up);resizeGrip.addEventListener('pointercancel',up);
    });
    resizeGrip.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow'))return;e.stopPropagation();e.preventDefault();resizeNote(note.offsetWidth+({ArrowRight:10,ArrowLeft:-10}[e.key]||0),note.offsetHeight+({ArrowDown:10,ArrowUp:-10}[e.key]||0));});
    input.addEventListener('input',updateLink);note.append(grip,input,link,resizeGrip);canvas.append(note);updateLink();
    grip.addEventListener('pointerdown',e=>{
      if(e.target.closest('button'))return;e.preventDefault();grip.setPointerCapture(e.pointerId);const startX=e.clientX,startY=e.clientY,left=note.offsetLeft,top=note.offsetTop;
      const scale=canvas.getBoundingClientRect().width/canvas.offsetWidth||1;
      const move=ev=>{const bounds=canvasSize();note.style.left=Math.min(Math.max(0,left+(ev.clientX-startX)/scale),Math.max(0,bounds.w-note.offsetWidth))+'px';note.style.top=Math.min(Math.max(0,top+(ev.clientY-startY)/scale),Math.max(0,bounds.h-note.offsetHeight))+'px';};
      const up=()=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',up);grip.removeEventListener('pointercancel',up);};grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up);
    });
    const observer=new ResizeObserver(()=>{if(canvas.clientWidth){note.style.maxWidth=Math.max(145,canvas.clientWidth-note.offsetLeft)+'px';note.style.maxHeight=Math.max(110,canvas.clientHeight-note.offsetTop)+'px';}});observer.observe(note);noteObservers.add(observer);
    if(focus)input.focus();return note;
  }
  function resetSticky(){noteObservers.forEach(o=>o.disconnect());noteObservers.clear();canvas.replaceChildren();noteCount=0;const narrow=canvasSize().w<600;addNote(colors[0][1],'我觀察到……',narrow?15:45,28);addNote(colors[1][1],'我想知道……',narrow?70:305,narrow?100:85);addNote(colors[5][1],'MyPad 資源\nhttps://github.com/coollinyoung/mypad',narrow?115:565,narrow?165:35);}
  new ResizeObserver(()=>{if(!canvas.clientWidth)return;const {w,h}=canvasSize();canvas.querySelectorAll('.sticky-note').forEach(note=>{note.style.left=Math.max(0,Math.min(note.offsetLeft,w-note.offsetWidth))+'px';note.style.top=Math.max(0,Math.min(note.offsetTop,h-note.offsetHeight))+'px';note.style.maxWidth=Math.max(120,w-note.offsetLeft)+'px';note.style.maxHeight=Math.max(95,h-note.offsetTop)+'px';});}).observe(canvas);
  // 先顯示實際投影片再建示範，避免隱藏元素的寬度為零。
  let stickyReady=false;
  const stickySlide=canvas.closest('.slide');
  const stickyVisibility=new MutationObserver(()=>{if(!stickySlide.hidden&&!stickyReady){stickyReady=true;resetSticky();}});stickyVisibility.observe(stickySlide,{attributes:true,attributeFilter:['hidden']});
  $('resetSticky').addEventListener('click',resetSticky);
  let remaining=300,deadline=0,timer=null;
  function paintTimer(){if(deadline)remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('timerDisplay').textContent=`${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;if(remaining===0&&deadline){clearInterval(timer);deadline=0;$('timerToggle').textContent='重新開始';toast('5 分鐘到了，邀請同伴分享成果。');}}
  $('timerToggle').addEventListener('click',()=>{if(deadline){paintTimer();deadline=0;clearInterval(timer);$('timerToggle').textContent='繼續計時';}else{if(!remaining)remaining=300;deadline=Date.now()+remaining*1000;timer=setInterval(paintTimer,250);$('timerToggle').textContent='暫停計時';paintTimer();}});
  $('timerReset').addEventListener('click',()=>{clearInterval(timer);deadline=0;remaining=300;paintTimer();$('timerToggle').textContent='開始 5 分鐘';});
  // 列印所有頁面；平常只顯示一頁。互動示範也有可閱讀的初始內容。
  addEventListener('beforeprint',()=>{if(!stickyReady){stickyReady=true;resetSticky();}});
  resizeStage();const hash=/^#slide-(\d+)$/.exec(location.hash);go(hash?+hash[1]-1:Number.isInteger(saved.slide)?saved.slide:0);
  window.workshop={get page(){return current+1;},get slideCount(){return slides.length;}};
})();
