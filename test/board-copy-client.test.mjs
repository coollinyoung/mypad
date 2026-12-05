import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {readFileSync} from 'node:fs';
import {setupBoardCopies} from '../src/board-copy-client.js';
function setup(shared=new Map()){
 const window=new Window();window.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];
 globalThis.document=window.document;const $=id=>document.getElementById(id);for(const id of ['boardCopyDialog','boardsDialog','boardDeleteDialog']){$(id).showModal=function(){this.open=true;};$(id).close=function(){this.open=false;};}
 const state={token:'token',identity:{sub:'teacher'},board:{role:'teacher',title:'我的課程',version:7}},calls=[],jobs=[];
 const ui=setupBoardCopies({context:()=>state,id:()=> 'a'.repeat(64),store:{get:k=>shared.get(k),set:(k,v)=>shared.set(k,v),remove:k=>shared.delete(k)},handle(){},api:(...args)=>{calls.push(args);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));}});
 ui.sync();return{window,$,ui,state,calls,jobs,shared,submit:()=>{const e=new window.Event('submit',{cancelable:true});$('boardCopyForm').dispatchEvent(e);}};
}
const tick=()=>new Promise(r=>setTimeout(r,0));
test('teacher button opens named copy flow; duplicate click is blocked; success links to independent board',async()=>{
 const s=setup();assert.equal(s.$('copyBoardButton').hidden,false);s.$('copyBoardButton').click();assert.equal(s.$('boardCopyDialog').open,true);assert.equal(s.$('boardCopyTitleInput').value,'我的課程（副本）');s.submit();s.submit();assert.equal(s.calls.length,1);
 assert.equal(s.$('boardCopyClose').disabled,true);s.jobs[0].resolve({saved:true,title:'課程副本',sectionCount:3,postCount:4,joinCode:'000042',url:'https://example.test/?board=new'});await tick();
 assert.equal(s.shared.size,0);assert.equal(s.$('boardCopyOpen').hidden,false);assert.match(s.$('boardCopyStatus').textContent,/000042/);assert.equal(s.$('boardCopyCreate').hidden,true);assert.equal(s.$('boardCopyOpen').getAttribute('target'),'_top');
});
test('uncertain copy retains one operation across page reload and retries without changing source version',async()=>{
 const s=setup();s.$('copyBoardButton').click();s.submit();s.jobs[0].reject({message:'網路中斷'});await tick();assert.equal(s.shared.size,1);
 const n=setup(s.shared);n.state.board.version=10;n.$('copyBoardButton').click();n.submit();assert.deepEqual(n.calls[0][2],s.calls[0][2]);assert.equal(n.$('boardCopyTitleInput').disabled,true);n.jobs[0].resolve({saved:true,title:'副本',sectionCount:3,postCount:4,joinCode:'123456',url:'https://example.test/'});await tick();assert.equal(n.shared.size,0);
});
test('students, student preview and embeds cannot use board copy; reset discards late response',async()=>{
 for(const mode of ['student','preview','embed']){const s=setup();if(mode==='student')s.state.board.role='student';if(mode==='preview')s.state.board.studentView=true;if(mode==='embed')document.body.dataset.embed='board';s.ui.sync();s.$('copyBoardButton').click();s.submit();assert.equal(s.calls.length,0);assert.equal(s.$('copyBoardButton').hidden,true);}
 const s=setup();s.$('copyBoardButton').click();s.submit();s.ui.reset();s.state.token='other';s.jobs[0].resolve({saved:true,title:'副本',url:'https://example.test/'});await tick();assert.equal(s.$('boardCopyDialog').open,false);assert.equal(s.$('boardCopyOpen').hidden,true);
});
test('my boards lists current and original board through text-safe links',async()=>{
 const s=setup();s.$('myBoardsButton').click();assert.equal(s.calls[0][0],'listBoards');s.jobs[0].resolve({currentId:'copy',boards:[{id:'',title:'原看板',url:'https://example.test/'},{id:'copy',title:'<img src=x>副本',url:'https://example.test/?board=copy'}]});await tick();const links=s.$('boardsList').querySelectorAll('a');assert.equal(links.length,2);assert.equal(links[1].getAttribute('aria-current'),'page');assert.equal(s.$('boardsList').querySelector('img'),null);
});
test('large board copy waits for every attachment batch with the same operation ID',async()=>{
 const s=setup();s.$('copyBoardButton').click();s.submit();s.jobs[0].resolve({inProgress:true,copied:3,total:8});await tick();assert.equal(s.calls.length,2);assert.deepEqual(s.calls[0],s.calls[1]);assert.equal(s.$('boardCopyOpen').hidden,true);assert.match(s.$('boardCopyStatus').textContent,/3 \/ 8/);
 s.jobs[1].resolve({inProgress:true,copied:8,total:8,phase:'verify'});await tick();assert.equal(s.calls.length,3);assert.match(s.$('boardCopyStatus').textContent,/核對/);s.jobs[2].resolve({saved:true,title:'副本',sectionCount:3,postCount:4,joinCode:'123456',url:'https://example.test/'});await tick();assert.equal(s.$('boardCopyOpen').hidden,false);
});
test('folder migration resumes batches and failed work can be stopped without losing originals',async()=>{
 const s=setup();s.$('migrateBoardFolders').click();s.jobs[0].resolve({boards:[{id:'',title:'原板',storageReady:false}]});await tick();assert.equal(s.calls[1][0],'migrateBoardStorage');s.jobs[1].resolve({done:false,copied:3,total:4});await tick();assert.equal(s.calls[2][0],'migrateBoardStorage');s.jobs[2].reject({message:'容量不足'});await tick();assert.equal(s.$('cancelFolderMigration').hidden,false);
 s.$('cancelFolderMigration').click();assert.equal(s.calls[3][0],'cancelBoardStorageMigration');s.jobs[3].resolve({saved:true});await tick();assert.equal(s.$('cancelFolderMigration').hidden,true);assert.match(s.$('boardsStatus').textContent,/恢復使用原資料/);assert.equal(s.$('boardsClose').disabled,false);
});

test('student, preview and embed modes hide management on active and deleted boards and reject forced clicks',()=>{
 for(const deleted of [false,true])for(const mode of ['student','preview','embed']){
  const s=setup();s.state.board.deleted=deleted;
  if(mode==='student'){s.state.board.role='student';s.state.identity.sub='student';s.state.token='student-token';}
  if(mode==='preview')s.state.board.studentView=true;
  if(mode==='embed')document.body.dataset.embed='board';
  s.ui.sync();
  for(const buttonId of ['myBoardsButton','deletedMyBoards']){
   assert.equal(s.$(buttonId).hidden,true);s.$(buttonId).hidden=false;s.$(buttonId).click();
  }
  assert.equal(s.calls.length,0);assert.equal(s.$('boardsDialog').open,false);
 }
});
