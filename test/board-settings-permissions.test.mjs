import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {setupAppearance} from '../src/appearance-client.js';
import {setupJoinCode} from '../src/join-code-client.js';
import {setupMenu} from '../src/menu-client.js';

const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3ioAAAAASUVORK5CYII=';
const spoof={ownerSub:'student',authorSub:'student',role:'teacher',isOwner:true,identity:{sub:'teacher'}};
function fixture(copied){
 const h=harness();h.init();let token=h.session('teacher'),boardId='',serial=300;
 const op=()=>String(++serial).padStart(64,'0'),ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return r.value;};
 if(copied){const b=ok(h.ctx.getBoard(token));boardId=ok(h.ctx.copyBoard(token,{operationId:op(),title:'設定權限測試',baseVersion:b.version})).boardId;}
 const as=sub=>{token=h.session(sub);};
 const callWith=(session,method,args)=>boardId?h.ctx.boardRpc(boardId,method,[session,...args]):h.ctx[method](session,...args);
 const call=(method,...args)=>callWith(token,method,args),view=()=>ok(call('getBoard'));
 const dataId=boardId?JSON.parse(h.properties.get('MYPAD_BOARD_META_'+boardId)).dataId:h.properties.get('MYPAD_DATA_ID');
 const raw=()=>JSON.parse(h.files.get(dataId)),code=view().joinCode;
 as('student');ok(call('joinClass',code));as('teacher');
 const post=ok(call('submitPost',{operationId:op(),title:'既有作品',body:'保留的內容',sectionId:view().sections[0].id}));
 as('student');ok(call('addComment',{postId:post.id,operationId:op(),body:'保留的留言'}));as('teacher');
 const denied=(sub,method,args,error='FORBIDDEN',session)=>{
  as(sub);const files=[...h.files],props=[...h.properties];const result=callWith(session||token,method,args);
  assert.equal(result.ok,false,sub+' '+method);assert.equal(result.error.code,error,JSON.stringify(result));
  assert.deepEqual([...h.files],files,'Denied request changed persisted files');assert.deepEqual([...h.properties],props,'Denied request changed properties or class code');
 };
 const rejectUnprivileged=(method,args)=>{
  for(const sub of ['student','outsider'])denied(sub,method,args.map(a=>a&&typeof a==='object'?{...a,...spoof}:a));
  denied('student',method,args,'LOGIN_REQUIRED','invalid-session');
 };
 return{h,op,ok,as,call,view,raw,denied,rejectUnprivileged};
}

for(const copied of [false,true]){
 const route=copied?'copied-board RPC':'original-board RPC';
 test(route+': title, description and every background mode require the teacher, including uploads and replay',()=>{
  const s=fixture(copied),image={id:s.op(),name:'背景.png',mime:'image/png',base64:png};
  s.rejectUnprivileged('uploadBoardBackground',[image]);s.as('teacher');s.ok(s.call('uploadBoardBackground',image));
  s.denied('student','uploadBoardBackground',[image]);
  const changes=[{title:'老師修改名稱'},{description:'老師修改說明\n第二行'},...[
   {type:'solid',color:'#123456'},{type:'texture',preset:'dots'},{type:'gradient',preset:'ocean'},{type:'photo',preset:'alpine-lake'},{type:'upload'},{type:'default'}
  ].map(backgroundTheme=>({backgroundTheme,backgroundId:backgroundTheme.type==='upload'?image.id:null}))];
  for(const change of changes){
   s.as('teacher');const b=s.view(),content=JSON.stringify({posts:s.raw().posts,members:s.raw().members,sections:s.raw().sections});
   const input={operationId:s.op(),title:b.title,description:b.description,backgroundId:b.appearance.background?.id||null,backgroundTheme:b.appearance.theme||{type:'default'},baseRevision:b.appearance.revision,...change};
   s.rejectUnprivileged('setBoardAppearance',[input]);s.as('teacher');s.ok(s.call('setBoardAppearance',input));s.denied('student','setBoardAppearance',[input]);
   s.as('student');const visible=s.view();assert.equal(visible.title,input.title);assert.equal(visible.description,input.description);assert.equal(JSON.stringify(visible.appearance.theme),JSON.stringify(input.backgroundTheme));
   if(input.backgroundId)assert.equal(s.ok(s.call('getBoardBackground',input.backgroundId)).base64,png);
   assert.equal(JSON.stringify({posts:s.raw().posts,members:s.raw().members,sections:s.raw().sections}),content);
  }
 });
 test(route+': students cannot change any feature switch through current or legacy APIs',()=>{
  const s=fixture(copied),posts=JSON.stringify(s.raw().posts);
  for(const key of ['posting','moderation','comments','likes','polls','uploads','drive','links','whiteboard','wordCloud','lottery'])for(const enabled of [false,true]){
   s.as('teacher');const input={key,enabled,operationId:s.op(),baseRevision:s.view().settingRevisions[key]};
   s.rejectUnprivileged('setBoardSetting',[input]);s.as('teacher');s.ok(s.call('setBoardSetting',input));s.denied('student','setBoardSetting',[input]);
   s.as('student');assert.equal(s.view().settings[key],enabled);assert.equal(JSON.stringify(s.raw().posts),posts);
  }
  for(const enabled of [false,true]){
   s.as('teacher');const moderation=[enabled,s.view().moderationRevision];s.rejectUnprivileged('setModeration',moderation);s.as('teacher');s.ok(s.call('setModeration',...moderation));s.denied('student','setModeration',moderation);
   s.rejectUnprivileged('lockBoard',[enabled]);s.as('teacher');s.ok(s.call('lockBoard',enabled));s.denied('student','lockBoard',[enabled]);
  }
  assert.equal(JSON.stringify(s.raw().posts),posts);
 });
 test(route+': only teacher can rotate class code; student replay cannot rotate or expose it',()=>{
  const s=fixture(copied),old=s.view().joinCode,input={operationId:s.op(),baseRevision:s.view().joinCodeRevision},board=JSON.stringify(s.raw());
  s.rejectUnprivileged('regenerateJoinCode',[input]);s.as('teacher');const saved=s.ok(s.call('regenerateJoinCode',input));
  assert.match(saved.joinCode,/^\d{6}$/);assert.notEqual(saved.joinCode,old);assert.equal(JSON.stringify(s.raw()),board);
  s.denied('student','regenerateJoinCode',[input]);s.as('student');assert.equal(s.view().joinCode,undefined);assert.equal(s.view().joinCodeRevision,undefined);
  s.as('new-student');assert.equal(s.call('joinClass',old).error.code,'JOIN_CODE');s.ok(s.call('joinClass',saved.joinCode));
 });
 test(route+': a student attachment cannot become a background through a forged source field',()=>{
  const s=fixture(copied);s.as('student');const asset={id:s.op(),name:'學生作品.png',mime:'image/png',base64:png,source:'background',ownerSub:'teacher'};
  s.ok(s.call('uploadAttachment',asset));const stored=s.raw().assets.find(a=>a.id===asset.id);assert.equal(stored.source,'upload');assert.equal(stored.ownerSub,'student');
  s.as('teacher');const input={operationId:s.op(),baseRevision:s.view().appearance.revision,title:s.view().title,description:s.view().description,backgroundId:asset.id,backgroundTheme:{type:'upload'}};
  s.denied('student','setBoardAppearance',[input]);s.denied('teacher','setBoardAppearance',[input],'INVALID_IMAGE');
 });
}

function clientFixture(role,{pending=false}={}){
 const window=new Window();window.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];globalThis.document=window.document;
 const $=id=>document.getElementById(id);for(const dialog of document.querySelectorAll('dialog')){dialog.showModal=function(){this.open=true;};dialog.close=function(){this.open=false;};}
 const settings={posting:true,moderation:true,comments:true,likes:true,polls:true},state={identity:{sub:'student',name:'Student'},token:'token',board:{role,title:'看板',description:'說明',appearance:{revision:1,background:null},joinCode:'123456',joinCodeRevision:1,settings,settingRevisions:Object.fromEntries(Object.keys(settings).map(k=>[k,1]))}},saved=new Map(),calls=[];
 if(pending){saved.set('mypad:appearance:student',JSON.stringify({title:'未保存名稱',description:'未保存說明',backgroundId:null,backgroundTheme:{type:'upload'},baseRevision:1,operationId:'a'.repeat(64),dirty:true,pending:true,file:{id:'b'.repeat(64),name:'背景.png',mime:'image/png',base64:png}}));saved.set('mypad:join-code-change:student',JSON.stringify({operationId:'c'.repeat(64),baseRevision:1}));saved.set('mypad:setting:student',JSON.stringify({key:'comments',enabled:false,operationId:'d'.repeat(64),baseRevision:1}));}
 const options={context:()=>state,id:()=> 'e'.repeat(64),store:{get:k=>saved.get(k),set:(k,v)=>saved.set(k,v),remove:k=>saved.delete(k)},api:(...args)=>{calls.push(args);return new Promise(()=>{});},apply(){},refresh(){},handle(){},tell(){},addSection(){},newPost(){}};
 const appearance=setupAppearance(options),joinCode=setupJoinCode(options),menu=setupMenu(options),sync=()=>{appearance.sync();joinCode.sync();menu.sync();};sync();return{window,$,state,calls,sync};
}
for(const pending of [false,true])test('student UI rejects forced settings actions'+(pending?' with stored unfinished teacher operations':''),async()=>{
 const s=clientFixture('student',{pending});assert.equal(s.$('appearanceSection').hidden,true);assert.equal(s.$('menuSettings').hidden,true);assert.equal(s.$('regenerateCodeButton').hidden,true);
 s.$('appearanceSection').hidden=false;s.$('appearanceName').value='強制修改';s.$('appearanceName').oninput();await s.$('appearanceForm').onsubmit({preventDefault(){}});
 for(const button of document.querySelectorAll('[data-setting]')){assert.equal(button.disabled,true);button.disabled=false;button.click();}
 s.$('settingRetry').hidden=false;s.$('settingRetry').click();s.$('regenerateCodeButton').disabled=false;s.$('regenerateCodeButton').click();
 assert.equal(s.$('joinCodeConfirmDialog').open,false);s.$('joinCodeConfirmDialog').showModal();s.$('confirmJoinCodeChange').disabled=false;s.$('confirmJoinCodeChange').click();
 assert.equal(s.calls.length,0);
});
test('a teacher settings form or code confirmation cannot save after switching to student role',async()=>{
 const s=clientFixture('teacher');assert.equal(s.$('appearanceSection').hidden,false);assert.equal(s.$('menuSettings').hidden,false);s.$('regenerateCodeButton').click();assert.equal(s.$('joinCodeConfirmDialog').open,true);
 s.$('appearanceName').value='老師未保存草稿';s.$('appearanceName').oninput();s.state.board.role='student';s.sync();
 assert.equal(s.$('joinCodeConfirmDialog').open,false);await s.$('appearanceForm').onsubmit({preventDefault(){}});s.$('confirmJoinCodeChange').onclick();
 for(const button of document.querySelectorAll('[data-setting]'))button.onclick();assert.equal(s.calls.length,0);
});
