import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {readFileSync} from 'node:fs';
import {setupBoardDeletion} from '../src/board-delete-client.js';
function setup(){
 const window=new Window();window.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];globalThis.document=window.document;
 const $=id=>document.getElementById(id),dialog=$('boardDeleteDialog');dialog.showModal=function(){this.open=true;};dialog.close=function(){this.open=false;};
 const state={token:'teacher-token',allowed:true},calls=[],jobs=[],done=[],errors=[];const ui=setupBoardDeletion({context:()=>state,canManage:()=>state.allowed,id:()=> 'a'.repeat(64),onDone:async r=>done.push(r),handle:e=>errors.push(e),api:(...args)=>{calls.push(args);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));}});
 const row=document.createElement('div');document.body.append(row);ui.decorate(row,{id:'b'.repeat(64),title:'課程 <b>不是 HTML</b>',revision:4});return{window,$,dialog,state,calls,jobs,done,errors,ui,button:row.querySelector('button')};
}
const tick=()=>new Promise(r=>setTimeout(r,0));
test('delete requires a separate named confirmation; Cancel and Escape never send a delete request',()=>{
 const s=setup();s.button.click();assert.equal(s.dialog.open,true);assert.match(s.$('boardDeleteName').textContent,/不是 HTML/);assert.equal(s.$('boardDeleteName').querySelector('b'),null);assert.equal(s.window.document.activeElement.id,'boardDeleteCancel');assert.equal(s.calls.length,0);
 s.$('boardDeleteCancel').click();assert.equal(s.dialog.open,false);s.button.click();s.dialog.dispatchEvent(new s.window.Event('cancel',{cancelable:true}));assert.equal(s.dialog.open,false);assert.equal(s.calls.length,0);
});
test('confirmation sends exact board identity once; busy Escape cannot conceal the operation',async()=>{
 const s=setup();s.button.click();s.$('boardDeleteConfirm').click();s.$('boardDeleteConfirm').click();assert.equal(s.calls.length,1);assert.deepEqual(s.calls[0].slice(0,2),['deleteBoard','teacher-token']);assert.equal(s.calls[0][2].baseRevision,4);
 s.dialog.dispatchEvent(new s.window.Event('cancel',{cancelable:true}));assert.equal(s.dialog.open,true);s.jobs[0].resolve({saved:true,deleted:true,boardId:'b'.repeat(64)});await tick();assert.equal(s.dialog.open,false);assert.equal(s.done.length,1);
});
test('uncertain failure keeps the same deletion operation and returns safely to refreshed listing',async()=>{
 const s=setup();s.button.click();s.$('boardDeleteConfirm').click();s.jobs[0].reject(Error('網路中斷'));await tick();assert.equal(s.dialog.open,true);s.$('boardDeleteConfirm').click();assert.deepEqual(s.calls[1],s.calls[0]);s.jobs[1].reject(Error('網路中斷'));await tick();s.$('boardDeleteCancel').click();assert.equal(s.dialog.open,false);assert.deepEqual(s.done,[null]);
});
test('a stale-name conflict requires closing and confirming the new listing instead of retrying blindly',async()=>{
 const s=setup();s.button.click();s.$('boardDeleteConfirm').click();s.jobs[0].reject({code:'BOARD_STATE_CONFLICT',message:'看板已改名'});await tick();assert.equal(s.$('boardDeleteConfirm').hidden,true);s.$('boardDeleteConfirm').click();assert.equal(s.calls.length,1);s.$('boardDeleteCancel').click();assert.deepEqual(s.done,[null]);s.button.click();assert.equal(s.$('boardDeleteConfirm').hidden,false);
});
test('students cannot delete, and logout invalidates late responses',async()=>{
 const s=setup();s.state.allowed=false;s.button.click();assert.equal(s.dialog.open,false);s.state.allowed=true;s.button.click();s.$('boardDeleteConfirm').click();s.ui.reset();s.state.token='different-user';s.jobs[0].resolve({saved:true,deleted:true});await tick();assert.equal(s.done.length,0);assert.equal(s.dialog.open,false);
});
test('deleted rows offer restoration with separate IDs and state revisions',async()=>{
 const s=setup(),row=document.createElement('div');s.ui.decorate(row,{id:'',title:'原看板',revision:3,deleted:true});row.querySelector('button').click();assert.equal(s.calls[0][0],'restoreBoard');assert.equal(s.calls[0][2].boardId,'');assert.equal(s.calls[0][2].baseRevision,3);s.jobs[0].resolve({saved:true,deleted:false,boardId:''});await tick();assert.equal(s.done.length,1);
});

test('students cannot restore a retained row or submit a teacher confirmation after losing permission',()=>{
 const s=setup(),row=document.createElement('div');
 s.ui.decorate(row,{id:'b'.repeat(64),title:'已刪除課程',revision:5,deleted:true});
 s.state.allowed=false;row.querySelector('button').click();assert.equal(s.calls.length,0);
 s.state.allowed=true;s.button.click();assert.equal(s.dialog.open,true);
 s.state.allowed=false;s.state.token='student-token';s.$('boardDeleteConfirm').click();
 assert.equal(s.calls.length,0);
});
