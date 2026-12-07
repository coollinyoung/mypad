import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {readFileSync} from 'node:fs';
import {setupBlankBoards} from '../src/board-create-client.js';
import {setupCoTeachers} from '../src/co-teachers-client.js';
const tick=()=>new Promise(r=>setTimeout(r,0));
function setup(type='blank',shared=new Map(),extra={}){
 const window=new Window();window.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];globalThis.document=window.document;
 const $=id=>document.getElementById(id);for(const d of document.querySelectorAll('dialog')){d.showModal=function(){this.open=true;};d.close=function(){this.open=false;};}
 const state={token:'teacher-token',identity:{sub:'teacher'},board:{role:'teacher'}},calls=[],jobs=[];
 const options={context:()=>state,id:()=> 'b'.repeat(64),store:{get:k=>shared.get(k),set:(k,v)=>shared.set(k,v),remove:k=>shared.delete(k)},apply:b=>{state.board={...state.board,...b};},handle(){},api:(...args)=>{calls.push(args);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));}};
 const ui=type==='blank'?setupBlankBoards({...options,...extra}):setupCoTeachers(options);ui.sync();return{window,$,state,calls,jobs,shared,ui,submit:id=>$(id).dispatchEvent(new window.Event('submit',{cancelable:true}))};
}

test('home refresh waits until the teacher closes the successful creation dialog',async()=>{
 for(const method of ['button','escape']){const saved=[],s=setup('blank',new Map(),{onCreated:r=>saved.push(r)});s.state.board=null;s.state.home={authorized:true,active:true,sourceBoardId:'c'.repeat(64)};s.ui.open();s.submit('blankBoardForm');assert.equal(s.calls[0][2].sourceBoardId,'c'.repeat(64));const r={saved:true,title:'新課程',joinCode:'012345',url:'https://example.test/?board=new'};s.jobs[0].resolve(r);await tick();assert.equal(s.$('blankBoardDialog').open,true);assert.equal(s.$('blankBoardOpen').hidden,false);assert.equal(saved.length,0);if(method==='button')s.$('blankBoardClose').click();else s.$('blankBoardDialog').dispatchEvent(new s.window.Event('cancel',{cancelable:true}));assert.deepEqual(saved,[r]);assert.equal(s.$('blankBoardDialog').open,false);s.$('blankBoardClose').click();assert.equal(saved.length,1);}
});
test('blank creation can retry after reload without duplicate operation, then links to saved wall',async()=>{
 const s=setup();s.$('newBoardButton').click();s.$('blankBoardName').value='自然課';s.submit('blankBoardForm');s.submit('blankBoardForm');assert.equal(s.calls.length,1);s.jobs[0].reject(Error('連線中斷'));await tick();
 const n=setup('blank',s.shared);n.$('menuNewBoard').click();n.submit('blankBoardForm');assert.deepEqual(n.calls[0],s.calls[0]);n.jobs[0].resolve({saved:true,title:'自然課',joinCode:'012345',url:'https://example.test/?board=new'});await tick();assert.equal(n.$('blankBoardCreate').hidden,true);assert.equal(n.$('blankBoardOpen').hidden,false);assert.equal(n.$('blankBoardOpen').target,'_top');assert.equal(n.shared.size,0);assert.match(n.$('blankBoardStatus').textContent,/012345/);
});
test('blank creation denies students and previews, and logout discards late response without disabling next login',async()=>{
 for(const mode of ['student','preview','embed']){const s=setup();if(mode==='student')s.state.board.role='student';if(mode==='preview')s.state.board.studentView=true;if(mode==='embed')document.body.dataset.embed='board';s.ui.sync();for(const button of ['newBoardButton','menuNewBoard','boardsNewBoard']){assert.equal(s.$(button).hidden,true);s.$(button).click();}s.submit('blankBoardForm');assert.equal(s.calls.length,0);}
 const s=setup();s.$('newBoardButton').click();s.submit('blankBoardForm');s.ui.reset();s.state.token='new-token';s.jobs[0].resolve({saved:true,url:'https://example.test/'});await tick();assert.equal(s.$('blankBoardOpen').hidden,true);s.$('newBoardButton').click();assert.equal(s.$('blankBoardCreate').disabled,false);
});
async function roster(s){s.$('coTeachersButton').click();s.jobs[0].resolve({revision:1,ownerEmail:'owner@example.test',teachers:[]});s.jobs[1].resolve({url:'https://example.test/?board=scoped'});await tick();}
test('co-teacher confirmation cancel never saves; accept grants the named email once and retains hosted link',async()=>{
 const s=setup('co');await roster(s);s.$('coTeacherEmail').value='TEACHER@EXAMPLE.TEST';s.submit('coTeacherForm');assert.equal(s.$('coTeacherConfirm').open,true);assert.equal(s.calls.length,2);s.$('coTeacherConfirmNo').click();assert.equal(s.calls.length,2);assert.equal(s.shared.size,0);
 s.submit('coTeacherForm');s.$('coTeacherConfirmYes').click();s.$('coTeacherConfirmYes').click();assert.equal(s.calls.length,3);assert.equal(s.calls[2][2].email,'teacher@example.test');s.jobs[2].resolve({saved:true,roster:{revision:2,teachers:[{email:'teacher@example.test'}]},board:{role:'teacher'}});await tick();assert.equal(s.shared.size,0);assert.equal(s.$('coTeacherLink').value,'https://example.test/?board=scoped');assert.match(s.$('coTeachersList').textContent,/teacher@example.test/);
});
test('co-teacher uncertain save keeps operation across reload; revoked teacher cannot confirm old dialog',async()=>{
 const s=setup('co');await roster(s);s.$('coTeacherEmail').value='teacher@example.test';s.submit('coTeacherForm');s.$('coTeacherConfirmYes').click();s.jobs[2].reject(Error('timeout'));await tick();const n=setup('co',s.shared);await roster(n);n.$('coTeacherRetry').click();assert.deepEqual(n.calls[2],s.calls[2]);
 const r=setup('co');await roster(r);r.$('coTeacherEmail').value='teacher@example.test';r.submit('coTeacherForm');r.state.board.role='student';r.ui.sync();assert.equal(r.$('coTeachersDialog').open,false);assert.equal(r.$('coTeacherConfirm').open,false);r.$('coTeacherConfirmYes').click();assert.equal(r.calls.length,2);
});
test('student and student preview cannot force co-teacher management requests',()=>{
 for(const mode of ['student','preview','embed']){const s=setup('co');if(mode==='student')s.state.board.role='student';if(mode==='preview')s.state.board.studentView=true;if(mode==='embed')document.body.dataset.embed='board';s.ui.sync();s.$('coTeachersButton').click();s.submit('coTeacherForm');s.$('coTeacherConfirmYes').click();assert.equal(s.calls.length,0);assert.equal(s.$('coTeachersButton').hidden,true);}
});

test('teacher roster shows separate name, email and role, with safe text and an unknown-name fallback',async()=>{
 const s=setup('co');s.$('coTeachersButton').click();
 s.jobs[0].resolve({revision:1,ownerEmail:'owner@example.test',ownerName:'林老師',isOwner:true,teachers:[{email:'co@example.test',name:'王老師'},{email:'pending@example.test'},{email:'self@example.test',name:'<img src=x onerror=alert(1)>',isMe:true}]});s.jobs[1].resolve({url:'https://example.test/'});await tick();
 const list=s.$('coTeachersList'),rows=list.querySelectorAll('.co-teacher-row');assert.equal(rows.length,4);
 assert.equal(rows[0].querySelector('.co-teacher-name').textContent,'林老師');assert.equal(rows[0].querySelector('.co-teacher-email').textContent,'owner@example.test');assert.match(rows[0].textContent,/原授課教師 · 您/);
 assert.equal(rows[1].querySelector('.co-teacher-name').textContent,'王老師');assert.equal(rows[1].querySelector('.co-teacher-email').textContent,'co@example.test');assert.equal(rows[2].querySelector('.co-teacher-name').textContent,'尚未取得姓名');
 assert.equal(list.querySelector('img'),null);assert.equal(rows[3].querySelector('button'),null);
 rows[1].querySelector('button').click();s.$('coTeacherConfirmYes').click();assert.equal(s.calls[2][2].email,'co@example.test');
 s.jobs[2].resolve({saved:true,board:{role:'teacher'},roster:{revision:2,ownerEmail:'owner@example.test',ownerName:'林老師',teachers:[]}});await tick();assert.equal(list.querySelectorAll('.co-teacher-row').length,1);assert.match(list.textContent,/目前尚未加入協同教師/);
});

test('reopening reloads names without displaying stale accounts; logout discards late roster responses',async()=>{
 const s=setup('co');await roster(s);assert.match(s.$('coTeachersList').textContent,/目前尚未加入協同教師/);
 s.$('coTeachersClose').click();s.$('coTeachersButton').click();assert.match(s.$('coTeachersList').textContent,/正在載入/);assert.doesNotMatch(s.$('coTeachersList').textContent,/owner@example/);assert.equal(s.$('coTeacherCopyLink').disabled,true);
 s.ui.reset();s.jobs[2].resolve({revision:2,ownerName:'舊帳號',ownerEmail:'old@example.test',teachers:[]});s.jobs[3].resolve({url:'https://example.test/old'});await tick();
 assert.equal(s.$('coTeachersList').textContent,'');assert.equal(s.$('coTeacherLink').value,'');assert.equal(s.$('coTeachersDialog').open,false);
});
