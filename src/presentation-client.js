import {zipSync} from 'fflate';
import QRCode from 'qrcode';
import {generatePresentation, presentationImage} from './presentation-render.js';
import {safeFilename} from './share-data.js';
import {bytesToBase64} from './course-archive.js';
import {fileChecksum, CHUNK_BYTES} from './transfer-client.js';

// 先產生本機檔案。只有教師另行確認才建立獨立的 Drive 下載連結。
export function setupPresentation({api,context}) {
  const $ = id => document.getElementById('presentation'+id);
  const dialog=$('Dialog'), status=t=>$('Status').textContent=t;
  const available=()=>{
    const {board,home,token}=context();
    return token && board?.isBoardOwner && board.role==='teacher' && !board.studentView &&
      !home.active && !board.deleted && !document.body.dataset.embed;
  };
  let epoch=0, result, busy=false;
  function discard(){
    for(const a of $('Downloads').querySelectorAll('a')) URL.revokeObjectURL(a.href);
    $('Downloads').replaceChildren();
    $('Preview').hidden=$('Local').hidden=true;
    $('Preview').removeAttribute('src');
    $('Consent').checked=false;
    result=null;
  }
  function reset(){
    epoch++;
    discard();
    $('Result').hidden=true;
    $('History').replaceChildren();
    $('QR').removeAttribute('src');
    $('URL').value='';
    $('Open').removeAttribute('href');
    status('');
    dialog.close();
    lock(false);
  }
  function sync(){
    $('Button').hidden=$('MenuButton').hidden=!available();
    if(!available() && dialog.open) reset();
  }
  function lock(value){
    busy=value;
    for(const el of dialog.querySelectorAll('input,select,button:not(#presentationClose)')) el.disabled=busy;
    $('Publish').disabled=busy || !$('Consent').checked || !result;
  }
  async function run(task){
    if(!available() || busy || !dialog.open) return;
    const n=++epoch, {token,boardId}=context();
    function check(){
      if(!dialog.open || n!==epoch || token!==context().token || context().boardId!==boardId || !available())
        throw Error('已停止操作。');
    }
    async function call(method,...args){
      check();
      const r=await api(method,token,...args);
      check();
      return r;
    }
    lock(true);
    try {await task(call,check);}
    catch(e){if(n===epoch) status(e.message || '操作未完成，請稍後再試。');}
    finally {if(n===epoch)lock(false);}
  }
  async function show(item,check){
    if(!/^https:\/\/drive\.google\.com\//.test(item.url)) throw Error('請重新確認下載網址。');
    const data=await QRCode.toDataURL(item.url,{width:300,margin:3});
    check();
    $('QR').src=data;
    $('URL').value=$('Open').href=item.url;
    $('Result').hidden=false;
    $('Result').scrollIntoView({block:'nearest'});
  }
  async function history(call){
    const entries=await call('listPresentations');
    $('History').replaceChildren();
    for(const item of entries){
      const row=document.createElement('div');
      row.className='presentation-actions';
      row.textContent=new Date(item.createdAt).toLocaleString('zh-TW')+' · '+item.pages+' 頁';
      const action=(text,fn)=>{
        const button=document.createElement('button');
        button.type='button'; button.className='secondary'; button.textContent=text;
        button.onclick=()=>run(fn);
        row.append(button);
      };
      if(item.status==='ready') action('下載 QR 碼',(_,check)=>show(item,check));
      action(item.status==='ready'?'停止分享':'清除未完成分享',async call=>{
        await call('stopPresentation',item.id);
        $('Result').hidden=true;
        status('已停止該份下載分享。');
        await history(call);
      });
      $('History').append(row);
    }
    if(!entries.length) $('History').textContent='尚無分享紀錄。';
  }
  $('Button').onclick=$('MenuButton').onclick=()=>{
    if(!available())return;
    document.getElementById('functionDrawer').close();
    $('Sections').replaceChildren();
    for(const section of context().board.sections.filter(s=>!s.hidden)){
      const input=document.createElement('input'), label=document.createElement('label');
      input.type='checkbox';input.value=section.id;input.checked=true;
      label.append(input,section.name);$('Sections').append(label);
    }
    for(const id of ['Participants','Names','Comments','Consent']) $(id).checked=false;
    dialog.showModal();
    run(history);
  };
  $('Close').onclick=()=>dialog.close();
  dialog.addEventListener('close',reset);
  $('Consent').onchange=()=>lock(busy);
  $('Generate').onclick=()=>run(async(call,check)=>{
    discard();$('Result').hidden=true;
    status('正在整理可匯出的教材…');
    const prepared=await call('preparePresentation',{
      sections:[...$('Sections').querySelectorAll('input:checked')].map(el=>el.value),
      participants:$('Participants').checked,names:$('Names').checked,comments:$('Comments').checked
    });
    const {snapshot,version}=prepared, images=new Map(), linkCards=new Map(), files=Object.create(null);
    let warnings=0, count=0;
    for(const a of snapshot.posts.flatMap(post=>post.attachments)){
      status('正在讀取附件 '+(++count)+' · '+a.name);
      const bytes=new Uint8Array(a.size);
      for(let offset=0; offset<a.size; offset+=CHUNK_BYTES){
        const part=await call('getTeacherCourseFile',version,a.assetId,offset);
        const block=Uint8Array.from(atob(part.base64),c=>c.charCodeAt(0));
        if(offset!==part.offset || block.length!==Math.min(CHUNK_BYTES,a.size-offset)) throw Error('附件不完整，請重試。');
        bytes.set(block,offset);
      }
      files['教材/'+count+'-'+safeFilename(a.name)]=bytes;
      if(/^image\/(jpeg|jpg|png|webp|gif)$/i.test(a.mime)){
        try{images.set(a.key,await presentationImage(a.mime,bytesToBase64(bytes)));}
        catch{warnings++;}
      }
    }
    if($('LinkImages').checked){
      const refs=new Map(prepared.previewReferences.flatMap(p=>p.urls.map(url=>[url,p.postId])));
      for(const [url,id] of [...refs].slice(0,12)){
        status('讀取連結封面，無法取得時保留原網址…');
        try{
          const meta=await call('getLinkPreview',id,url);
          const match=/^data:(image\/(?:png|jpeg|gif|webp));base64,(.+)$/.exec(meta.image || '');
          if(match) linkCards.set(url,{title:String(meta.title || '').slice(0,100),image:await presentationImage(match[1],match[2])});
        }catch{check();}
      }
    }
    const out=await generatePresentation(snapshot,images,{theme:$('Theme').value,linkCards,check,progress:status});
    check();
    const name=safeFilename(snapshot.title);
    files[name+'.pptx']=out.pptx;files[name+'.pdf']=out.pdf;
    const zip=new Blob([zipSync(files,{level:0})],{type:'application/zip'});
    for(const [ext,blob] of [['pptx',new Blob([out.pptx])],['pdf',new Blob([out.pdf],{type:'application/pdf'})],['zip',zip]]){
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download=name+'.'+ext;
      link.className='share-download';link.textContent='下載 '+ext.toUpperCase();
      $('Downloads').append(link);
    }
    $('Preview').src=out.preview;
    $('Preview').hidden=$('Local').hidden=false;
    result={zip,pages:out.pages};
    status('已產生 '+out.pages+' 頁。尚未公開。'+(warnings?warnings+' 張圖片僅保留原檔。':''));
  });
  $('Publish').onclick=()=>run(async(call,check)=>{
    if(!result || !$('Consent').checked)return;
    const {zip,pages}=result;
    status('正在上傳獨立教材 ZIP…');
    const {id}=await call('beginPresentation',{consent:true,size:zip.size,md5:await fileChecksum(zip,check),pages});
    try{
      for(let offset=0;offset<zip.size;offset+=CHUNK_BYTES){
        const bytes=new Uint8Array(await zip.slice(offset,offset+CHUNK_BYTES).arrayBuffer());
        const r=await call('uploadPresentation',id,offset,bytesToBase64(bytes));
        if(r.offset!==offset+bytes.length)throw Error('上傳不完整，請重試。');
      }
      const record=await call('publishPresentation',id,true);
      await show(record,check);
      status('已開放持有連結的人下載這份 ZIP，可從分享紀錄停止。');
    }finally{
      check();$('Consent').checked=false;await history(call);
    }
  });
  $('Copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('URL').value);status('已複製下載網址。');}
    catch{$('URL').select();status('請手動複製已選取的網址。');}
  };
  return {sync,reset};
}

