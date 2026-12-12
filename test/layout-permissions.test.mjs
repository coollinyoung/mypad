import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {setupPostMovement} from '../src/post-move-client.js';
import {setupSections} from '../src/section-client.js';
import {setupCopying} from '../src/copy-client.js';

// Run authorization against the generated server artifact, including copied-board routing.
function fixture(copied){
 const h=harness();h.init();let token=h.session('teacher'),boardId='',code=h.properties.get('MYPAD_JOIN_CODE'),serial=200;
 const op=()=>String(++serial).padStart(64,'0'),ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return r.value;};
 if(copied){const b=ok(h.ctx.getBoard(token)),copy=ok(h.ctx.copyBoard(token,{operationId:op(),title:'版面權限測試',baseVersion:b.version}));boardId=copy.boardId;code=copy.joinCode;}
 const as=subject=>{token=h.session(subject);};
 const call=(method,input,session=token)=>boardId?h.ctx.boardRpc(boardId,method,input===undefined?[session]:[session,input]):h.ctx[method](session,input);
 const dataId=boardId?JSON.parse(h.properties.get('MYPAD_BOARD_META_'+boardId)).dataId:h.properties.get('MYPAD_DATA_ID');
 const raw=()=>JSON.parse(h.files.get(dataId)),view=()=>ok(call('getBoard'));
 const b=view(),sections=b.sections.map(s=>s.id);
 ok(boardId?h.ctx.boardRpc(boardId,'setModeration',[token,false,b.moderationRevision]):h.ctx.setModeration(token,false,b.moderationRevision));
 for(const who of ['alice','bob']){as(who);ok(call('joinClass',code));}
 const posts={};
 for(const who of ['teacher','alice','bob']){as(who);posts[who]=ok(call('submitPost',{operationId:op(),title:who,body:'保留原內容',sectionId:sections[0]})).id;}
 const request=(postId,targetSectionId=sections[1],beforePostId=null)=>({operationId:op(),postId,targetSectionId,beforePostId,baseRevision:raw().posts.find(p=>p.id===postId).revision,baseOrderRevision:view().postOrderRevision});
 const denied=(who,method,input,error='FORBIDDEN',session)=>{
  as(who);const files=[...h.files],props=[...h.properties],r=call(method,input,session);
  assert.equal(r.ok,false,who+' '+method);assert.equal(r.error.code,error,JSON.stringify(r));
  assert.deepEqual([...h.files],files,'Denied request changed Drive data');assert.deepEqual([...h.properties],props,'Denied request changed metadata');
 };
 return{h,op,ok,as,call,raw,view,sections,posts,request,denied};
}
const spoof={authorSub:'alice',ownerSub:'alice',isMine:true,role:'teacher',identity:{sub:'teacher'}};

for(const copied of [false,true]){
 const route=copied?'copied-board RPC':'original-board RPC';
 test(route+': only authors or the board owner can move posts, regardless of forged roles or replay',()=>{
  const s=fixture(copied);s.as('alice');
  for(const owner of ['bob','teacher'])for(const target of s.sections){
   const input={...s.request(s.posts[owner],target),...spoof};
   s.denied('alice','movePost',input);s.denied('outsider','movePost',input,'JOIN_REQUIRED');
   s.denied('alice','movePost',input,'LOGIN_REQUIRED','invalid-session');
  }
  for(const owner of ['bob','teacher']){
   s.as(owner);const input=s.request(s.posts[owner]);s.ok(s.call('movePost',input));
   s.denied('alice','movePost',input);
  }
 });
 test(route+': student can reorder and move own post without changing other content or relative order',()=>{
  const s=fixture(copied);s.as('alice');
  for(const [target,anchor]of [[s.sections[0],s.posts.teacher],[s.sections[1],null]]){
   const before=s.raw(),others=before.posts.filter(p=>p.id!==s.posts.alice),own=before.posts.find(p=>p.id===s.posts.alice);
   const input={...s.request(s.posts.alice,target,anchor),authorSub:'bob',role:'teacher'};s.ok(s.call('movePost',input));
   const after=s.raw();assert.deepEqual(after.posts.filter(p=>p.id!==s.posts.alice),others);
   assert.deepEqual(after.posts.find(p=>p.id===s.posts.alice),{...own,sectionId:target,revision:own.revision+1});
   if(anchor)assert.equal(after.posts[0].id,s.posts.alice);
   s.denied('bob','movePost',input);s.as('alice');
  }
  s.as('teacher');s.ok(s.call('movePost',s.request(s.posts.alice,s.sections[2])));
  assert.equal(s.raw().posts.find(p=>p.id===s.posts.alice).sectionId,s.sections[2]);
 });
 test(route+': all column operations require the board owner before execution and receipt replay',()=>{
  const s=fixture(copied),source=s.sections[0];
  const jobs=[
   ()=>['addSection',{operationId:s.op(),name:'老師新增'}],
   ()=>['manageSection',{operationId:s.op(),action:'rename',sectionId:source,name:'老師修改',baseRevision:s.view().sectionsRevision}],
   ()=>['copyItem',{operationId:s.op(),kind:'section',sourceId:source,baseSectionsRevision:s.view().sectionsRevision,sourcePosts:s.raw().posts.filter(p=>p.sectionId===source&&!p.deletedAt).map(p=>({id:p.id,revision:p.revision}))}],
   ()=>['manageSection',{operationId:s.op(),action:'reorder',order:s.raw().sections.map(s=>s.id).reverse(),baseRevision:s.view().sectionsRevision}],
   ()=>['manageSection',{operationId:s.op(),action:'delete',sectionId:source,targetId:s.sections[1],baseRevision:s.view().sectionsRevision}],
   ()=>['manageSection',{operationId:s.op(),action:'restore',sectionId:source,name:'老師還原',baseRevision:s.view().sectionsRevision}]
  ];
  for(const job of jobs){
   s.as('teacher');const[method,input]=job();
   for(const who of ['alice','bob','outsider'])s.denied(who,method,{...input,...spoof},who==='outsider'&&method==='copyItem'?'JOIN_REQUIRED':'FORBIDDEN');
   s.denied('alice',method,input,'LOGIN_REQUIRED','invalid-session');
   s.as('teacher');s.ok(s.call(method,input));
   for(const who of ['alice','bob'])s.denied(who,method,input);
   if(input.action==='delete'){s.as('teacher');assert.equal(s.view().deletedSections.length,1);s.as('alice');assert.equal(s.view().deletedSections.length,0);}
  }
  s.as('alice');assert.equal(s.view().deletedSections.length,0);
 });
}

function clientFixture(role){
 const window=new Window();window.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];
 globalThis.window=window;globalThis.document=window.document;globalThis.cancelAnimationFrame=()=>{};
 const $=id=>document.getElementById(id);for(const dialog of document.querySelectorAll('dialog')){dialog.showModal=function(){this.open=true;};dialog.close=function(){this.open=false;};}
 const state={token:'token',identity:{sub:'alice'},board:{role,locked:false,sectionsRevision:1,postOrderRevision:1,sections:[{id:'a',name:'第一欄'},{id:'b',name:'第二欄'}],posts:[{id:'mine',title:'我的作品',isMine:true,sectionId:'a',revision:1},{id:'other',title:'他人的作品',isMine:false,sectionId:'a',revision:1}]}},calls=[];
 const options={context:()=>state,api:(...args)=>{calls.push(args);return new Promise(()=>{});},id:()=> 'a'.repeat(64),apply(){},refresh(){},render(){},tell(){},handle(){},store:{get(){return null;},set(){},remove(){}}};
 const movement=setupPostMovement(options),sections=setupSections(options),copy=setupCopying(options);sections.sync();
 return{window,$,state,calls,movement,sections,copy};
}
test('student UI attaches drag and keyboard movement only to own posts',()=>{
 const s=clientFixture('student');
 for(const p of s.state.board.posts){
  const card=document.createElement('article');card.className='card';const title=document.createElement('h3');title.textContent=p.title;card.append(title);document.body.append(card);card.setPointerCapture=()=>{};card.hasPointerCapture=()=>false;
  s.movement.decorate(card,p);assert.equal(!!card.querySelector('.post-drag-handle'),p.isMine);assert.equal(!!card.querySelector('.post-menu'),p.isMine);
  const event=new s.window.PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0,pointerId:1,pointerType:'mouse'});title.dispatchEvent(event);
  assert.equal(s.movement.isDragging(),p.isMine);assert.equal(event.defaultPrevented,p.isMine);
  if(p.isMine){s.movement.reset();card.querySelector('.post-drag-handle').dispatchEvent(new s.window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));assert.equal(s.calls.length,1);assert.equal(s.calls[0][0],'movePost');assert.equal(s.calls[0][2].postId,p.id);}
 }
 assert.equal(s.calls.length,1);
});
test('column edit, copy, delete, reorder and archive controls are teacher-only',()=>{
 for(const role of ['student','teacher']){
  const s=clientFixture(role),col=document.createElement('section'),head=document.createElement('div');col.className='column';head.innerHTML='<h2>第一欄</h2>';col.append(head);s.$('board').append(col);
  s.sections.decorate(head,col,s.state.board.sections[0],0);s.copy.section(head,s.state.board.sections[0]);
  assert.equal(!!head.querySelector('.column-drag-handle'),role==='teacher');assert.equal(!!head.querySelector('.column-menu'),role==='teacher');
  for(const label of ['修改名稱','隱藏欄位','複製欄位','刪除欄位','向左移動','向右移動'])assert.equal(Array.from(head.querySelectorAll('button'),b=>b.textContent).includes(label),role==='teacher');
  assert.equal(s.$('sectionVisibilityButton').hidden,role!=='teacher');
  assert.equal(s.$('sectionArchiveButton').hidden,role!=='teacher');
  if(role==='student'){s.$('sectionArchiveButton').hidden=false;s.$('sectionArchiveButton').click();assert.equal(s.$('sectionArchiveDialog').open,false);}
  assert.equal(s.calls.length,0);
 }
});
