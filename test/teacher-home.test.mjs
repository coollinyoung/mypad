import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {wantsTeacherHome,filterTeacherBoards} from '../src/teacher-home.js';
import {setupTeacherHome} from '../src/teacher-home-client.js';
import {frameURL} from '../hosted-entry/core.js';
import {canonicalURL} from '../src/share-data.js';
const hex=n=>n.toString(16).padStart(64,'0');

test('signed-in navigation preserves explicit boards and activities, while home takes priority outside embeds',()=>{
 assert.equal(wantsTeacherHome({view:'home',wordcloud:hex(2),boardId:hex(1)}),true);
 assert.equal(wantsTeacherHome({}),true);assert.equal(wantsTeacherHome({view:'home',boardId:hex(1)}),true);
 for(const params of [{view:'board'},{boardId:hex(1)},{wordcloud:hex(2)},{embed:'board',view:'home'}])assert.equal(wantsTeacherHome(params),false);
 const u=frameURL('https://script.google.com/macros/s/TEST/exec','https://example.test/app.html?view=board',hex(3));assert.equal(new URL(u).searchParams.get('view'),'board');
 assert.equal(new URL(canonicalURL('https://example.test/app.html?view=board#login=secret')).searchParams.get('view'),'board');assert.ok(!canonicalURL('https://example.test/app.html?view=home').includes('home'));
});
test('search/category/sort are deterministic and never mutate saved board order',()=>{
 const a=[{title:'自然課',description:'水循環',isOwner:true,canManage:true,createdAt:'2026-01-01'},{title:'資訊課',isOwner:false,canManage:true,createdAt:'2026-01-02'},{title:'舊自然課',deleted:true,isOwner:true}];
 assert.equal(filterTeacherBoards(a).length,2);assert.equal(filterTeacherBoards(a,{filter:'shared'})[0].title,'資訊課');assert.equal(filterTeacherBoards(a,{query:'水循環'})[0].title,'自然課');assert.equal(filterTeacherBoards(a,{filter:'trash'})[0].title,'舊自然課');assert.equal(a[0].title,'自然課');
});
test('gallery RPC exposes teacher cards only, separates trash and never exposes roster or Drive file IDs',()=>{
 const h=harness();h.init();const teacher=h.session('teacher');
 const made=h.ctx.createBlankBoard(teacher,{operationId:hex(50),title:'新課程'});assert.ok(made.ok);
 let r=h.ctx.listBoards(teacher);assert.ok(r.ok);assert.equal(r.value.boards.length,2);const card=r.value.boards.find(b=>b.id===hex(50));assert.equal(card.sectionCount,1);assert.equal(card.postCount,0);assert.equal(card.isOwner,true);
 assert.ok(!JSON.stringify(r.value).includes('ownerSub'));assert.ok(!JSON.stringify(r.value).includes('fileId'));assert.ok(!JSON.stringify(r.value).includes('members'));
 assert.equal(h.ctx.listBoards(h.session('student')).error.code,'FORBIDDEN');assert.equal(h.ctx.listBoards(h.session('other')).error.code,'FORBIDDEN');
 const deleted=h.ctx.deleteBoard(h.session('teacher'),{boardId:card.id,expectedTitle:card.title,baseRevision:card.revision,operationId:hex(51)});assert.ok(deleted.ok);r=h.ctx.listBoards(teacher);assert.equal(r.value.boards.length,1);assert.equal(r.value.deletedBoards.length,1);
 assert.equal(h.ctx.getBoardCardBackground(h.session('student'),'',hex(1)).error.code,'FORBIDDEN');
});
test('co-teacher landing lists only authorized boards and can create from one without root access',()=>{
 const h=harness();h.init();const owner=h.session('teacher'),copy=h.ctx.createBlankBoard(owner,{operationId:hex(60),title:'協作課程'}).value;
 const entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+copy.boardId)),b=JSON.parse(h.files.get(entry.dataId));b.coTeachers=[{email:'helper@example.test'}];h.files.set(entry.dataId,JSON.stringify(b));
 const co=h.session('helper','helper@example.test');const r=h.ctx.listBoards(co);assert.ok(r.ok,JSON.stringify(r));assert.equal(r.value.boards.length,1);assert.equal(r.value.boards[0].id,copy.boardId);assert.equal(r.value.boards[0].isOwner,false);
 assert.equal(h.ctx.createBlankBoard(co,{operationId:hex(61),title:'拒絕'}).error.code,'FORBIDDEN');
 const made=h.ctx.createBlankBoard(co,{operationId:hex(62),title:'協同教師的新課程',sourceBoardId:copy.boardId});assert.ok(made.ok,JSON.stringify(made));
 assert.equal(h.ctx.createBlankBoard(h.session('student'),{operationId:hex(63),title:'拒絕',sourceBoardId:copy.boardId}).error.code,'FORBIDDEN');
});
test('explicit board logins return to the board, home and legacy login requests return to home',()=>{
 for (const [sub, view] of [['teacher', undefined], ['student', 'board'], ['student', 'home'], ['student', 'https://example.invalid/']]) {
  const h=harness();h.init();
  const verifier=hex(9),r=h.ctx.beginLogin(h.ctx.hash_(verifier),view);
  const request=new URL(r.value.url).searchParams;
  h.postExchange=()=>({id_token:h.sign({iss:'https://accounts.google.com',aud:'test.apps.googleusercontent.com',sub,email:sub+'@example.test',email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+600,nonce:request.get('nonce')})});
  const page=h.ctx.doGet({parameter:{state:request.get('state'),code:'google-code'}});
  assert.ok(page.text.includes(view === 'board' ? 'view=board#login=' : 'view=home#login='));
  const handoff=page.text.match(/#login=([a-f0-9]{64})/)[1];
  const session=h.ctx.finishLogin(handoff,verifier);
  assert.ok(session.ok);
  const list=h.ctx.listMyBoards(session.value.token);
  assert.equal(list.value.canCreate,sub==='teacher');
  assert.equal(list.value.boards.length,sub==='teacher'?1:0);
 }
});
function ui(activityTarget,openInPlace){
 const win=new Window();globalThis.document=win.document;document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];
 const $=id=>document.getElementById(id);$('boardDeleteDialog').showModal=function(){this.open=true;};$('boardDeleteDialog').close=function(){this.open=false;};
 const state={token:'token',identity:{sub:'teacher',name:'老師',email:'teacher@example.test'},board:null},jobs=[],calls=[];
 const home=setupTeacherHome({activityTarget,openInPlace,api:(...args)=>{calls.push(args);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));},context:()=>state,id:()=>hex(100),onVisibility(){},onIdentity(i){state.identity=i;},onCreate(){calls.push(['create']);},onLogout(){},handle(){}});
 return{win,$,state,home,jobs,calls};
}
const cards={canCreate:true,boards:[{id:'',title:'<img src=x>自然',description:'探究課',sectionCount:3,postCount:4,isOwner:true,canManage:true,url:'https://example.test/?view=board'},{id:hex(2),title:'資訊',isOwner:false,canManage:true,url:'https://example.test/?board='+hex(2)}],deletedBoards:[]};
test('student card can open in the current tab without losing its normal URL or accepting stale clicks',async()=>{
 const opened=[],s=ui(undefined,id=>{opened.push(id);return true;});
 const pending=s.home.open();
 s.jobs.shift().resolve({boards:[{...cards.boards[1],canManage:false}],canCreate:false});
 await pending;
 const link=s.$('homeGrid').querySelector('a');
 assert.equal(link.href,cards.boards[1].url);
 const tap=()=>new s.win.MouseEvent('click',{cancelable:true});
 const first=tap();
 link.onclick(first);
 assert.ok(first.defaultPrevented);
 assert.deepEqual(opened,[hex(2)]);
 const modified=new s.win.MouseEvent('click',{cancelable:true,metaKey:true});
 link.onclick(modified);
 assert.equal(modified.defaultPrevented,false);
 s.home.reset();
 const stale=tap();
 link.onclick(stale);
 assert.ok(stale.defaultPrevented);
 assert.equal(opened.length,1);
});
test('only the authorized source card continues a word cloud after login, without auto-opening',async()=>{
 const s=ui(()=>hex(12));document.body.dataset.board=hex(2);
 const open=s.home.open();s.jobs.shift().resolve(cards);await open;
 const links=[...s.$('homeGrid').querySelectorAll('a')];
 assert.equal(links.length,2);
 assert.equal(links.filter(l=>l.href.includes('wordcloud')).length,1);
 const target=links.find(l=>l.href.includes('wordcloud'));
 assert.equal(target.href,cards.boards[1].url+'&wordcloud='+hex(12));
 assert.match(target.textContent,/文字雲活動/);
 assert.equal(s.calls.length,1);
 const reload=s.home.open();s.jobs.shift().resolve({boards:[],canCreate:false});await reload;
 assert.equal(s.$('homeGrid').querySelectorAll('a').length,0);
});
test('home displays counts, safe card text, category/search and explicit navigation',async()=>{
 const s=ui(),p=s.home.open();s.jobs.shift().resolve(cards);assert.equal(await p,true);assert.equal(s.$('homeTotal').textContent,'2');assert.equal(s.$('homeGrid').querySelectorAll('article').length,2);assert.equal(s.$('homeGrid').querySelectorAll('img').length,0);
 assert.equal(s.$('homeGrid').querySelector('a').href,'https://example.test/?view=board');s.$('homeSearch').value='探究';s.$('homeSearch').dispatchEvent(new s.win.Event('input'));assert.equal(s.$('homeGrid').querySelectorAll('article').length,1);
 s.$('homeCreate').click();assert.equal(s.calls.at(-1)[0],'create');s.home.reset();assert.equal(s.$('teacherHome').hidden,true);assert.equal(s.$('homeGrid').children.length,0);
});
test('logout discards in-flight gallery data; unavailable home offers retry instead of entering a course',async()=>{
 const s=ui(),p=s.home.open();s.home.reset();s.state.token='changed';s.jobs.shift().resolve(cards);assert.equal(await p,false);assert.equal(s.$('homeGrid').children.length,0);
 const n=ui(),q=n.home.open();n.jobs.shift().reject({code:'FORBIDDEN'});assert.equal(await q,true);assert.equal(n.$('teacherHome').hidden,false);assert.equal(n.home.authorized,false);
 assert.equal(n.$('homeRetry').hidden,false);assert.equal(n.$('homeGrid').children.length,0);
 const retry=n.$('homeRetry').onclick();n.jobs.shift().resolve({boards:[],canCreate:false});await retry;
 assert.equal(n.$('homeJoinCode').disabled,false);assert.equal(n.$('homeRetry').hidden,true);
});


test('student home lists joined courses, hides teacher actions and survives refresh',async()=>{
 const s=ui();s.state.identity={sub:'student',name:'同學',email:'student@example.test'};
 const studentCards={canCreate:false,boards:cards.boards.map(b=>({...b,isOwner:false,canManage:false,role:'student'})),deletedBoards:[]};
 const p=s.home.open();assert.equal(s.calls[0][0],'listMyBoards');s.jobs.shift().resolve(studentCards);assert.equal(await p,true);
 assert.equal(s.$('teacherHome').hidden,false);assert.equal(s.$('homeCreate').hidden,true);assert.equal(s.home.authorized,false);
 assert.equal(s.$('homeGrid').querySelectorAll('article').length,2);assert.equal(s.$('homeGrid').querySelectorAll('button').length,0);
 assert.equal(document.querySelector('[data-home-filter="trash"]').hidden,true);
 s.$('homeCreate').click();assert.ok(!s.calls.some(c=>c[0]==='create'));
 const q=s.home.open();s.jobs.shift().resolve(studentCards);await q;assert.equal(s.$('homeTotal').textContent,'2');
 s.home.reset();assert.equal(s.$('homeGrid').children.length,0);
});
test('empty student home explains joining through the teacher link',async()=>{
 const s=ui(),p=s.home.open();s.jobs.shift().resolve({boards:[],canCreate:false});assert.equal(await p,true);
 assert.equal(s.$('homeGrid').children.length,0);assert.match(s.$('homeEmpty').textContent,/班級代碼/);assert.equal(s.$('homeCreate').hidden,true);
});
test('teacher with joined courses can manage only teaching cards',async()=>{
 const s=ui(),p=s.home.open();s.jobs.shift().resolve({...cards,boards:[{id:hex(9),title:'旁聽課程',canManage:false,url:'https://example.test/'},...cards.boards]});await p;
 assert.equal(s.home.sourceBoardId,'');assert.equal(s.$('homeGrid').querySelectorAll('.board-delete-button').length,2);
 document.querySelector('[data-home-filter="joined"]').click();assert.equal(s.$('homeGrid').querySelectorAll('article').length,1);
 assert.equal(s.$('homeGrid').querySelector('.board-delete-button'),null);
});


test('homepage joins by code, suppresses duplicate submit and refreshes saved course list',async()=>{
 const s=ui(),p=s.home.open();s.jobs.shift().resolve({boards:[],canCreate:false});await p;
 assert.equal(s.$('homeJoinSubmit').disabled,false);s.$('homeJoinCode').value='001234';s.$('homeSearch').value='old search';
 const e={preventDefault(){}},pending=s.$('homeJoinForm').onsubmit(e);
 assert.deepEqual(s.calls.at(-1),['joinMyBoardByCode','token','001234']);assert.equal(s.$('homeJoinSubmit').disabled,true);
 await s.$('homeJoinForm').onsubmit(e);assert.equal(s.jobs.length,1);
 s.jobs.shift().resolve({saved:true,title:'新課程',alreadyJoined:false});await new Promise(r=>setTimeout(r,0));
 assert.equal(s.calls.at(-1)[0],'listMyBoards');s.jobs.shift().resolve({boards:[{id:hex(8),title:'新課程',canManage:false,url:'https://example.test/'}],canCreate:false});await pending;
 assert.equal(s.$('homeGrid').querySelectorAll('article').length,1);assert.equal(s.$('homeSearch').value,'');assert.equal(s.$('homeJoinCode').value,'');assert.match(s.$('homeJoinStatus').textContent,/已加入「新課程」/);
 assert.equal(s.$('homeCreate').hidden,true);assert.equal(s.$('homeJoinSubmit').disabled,false);
});
test('homepage wrong code stays editable and logout discards late join response',async()=>{
 const s=ui(),p=s.home.open();s.jobs.shift().resolve({boards:[],canCreate:false});await p;
 s.$('homeJoinCode').value='12';await s.$('homeJoinForm').onsubmit({preventDefault(){}});assert.equal(s.jobs.length,0);
 s.$('homeJoinCode').value='123456';const q=s.$('homeJoinForm').onsubmit({preventDefault(){}});s.jobs.shift().reject({code:'JOIN_CODE',message:'代碼不正確'});await q;
 assert.equal(s.$('homeJoinCode').value,'123456');assert.equal(s.$('homeJoinSubmit').disabled,false);assert.equal(s.$('homeJoinStatus').textContent,'代碼不正確');
 const pending=s.$('homeJoinForm').onsubmit({preventDefault(){}});s.home.reset();s.state.token='new-token';s.jobs.shift().resolve({saved:true,title:'私密課程'});await pending;
 assert.equal(s.jobs.length,0);assert.equal(s.$('homeJoinStatus').textContent,'');assert.equal(s.$('homeJoinCode').value,'');assert.equal(s.$('teacherHome').hidden,true);
});
test('join success with list failure offers reload without claiming a visible card',async()=>{
 const s=ui(),p=s.home.open();s.jobs.shift().resolve({boards:[],canCreate:false});await p;
 s.$('homeJoinCode').value='123456';const pending=s.$('homeJoinForm').onsubmit({preventDefault(){}});
 s.jobs.shift().resolve({saved:true,title:'新課程'});await new Promise(r=>setTimeout(r,0));s.jobs.shift().reject({message:'讀取失敗'});await pending;
 assert.match(s.$('homeJoinStatus').textContent,/重新讀取/);assert.equal(s.$('homeRetry').hidden,false);
});
