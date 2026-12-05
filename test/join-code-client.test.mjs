import test from 'node:test';
import assert from 'node:assert/strict';
import {setupJoinCode} from '../src/join-code-client.js';
function setup(shared=new Map()){
 const button={},status={},cancel={focus(){this.focused=true;}},confirm={},dialog={open:false,showModal(){this.open=true;},close(){this.open=false;}},state={token:'token',identity:{sub:'teacher'},board:{role:'teacher',joinCode:'123456',joinCodeRevision:1}},jobs=[],calls=[];
 globalThis.document={body:{dataset:{}},getElementById:id=>({regenerateCodeButton:button,joinCodeStatus:status,joinCodeConfirmDialog:dialog,cancelJoinCodeChange:cancel,confirmJoinCodeChange:confirm})[id]};
 const s={button,status,cancel,confirm,dialog,state,jobs,calls,shared,refreshes:0};
 s.start=()=>{const result=button.onclick();return dialog.open?confirm.onclick():result;};
 s.ui=setupJoinCode({context:()=>state,id:()=> 'rotate-client-operation-0001',store:{get:k=>shared.get(k),set:(k,v)=>shared.set(k,v),remove:k=>shared.delete(k)},api:(...args)=>{calls.push(args);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));},apply:r=>{if(r.joinCodeRevision>=state.board.joinCodeRevision){state.board.joinCode=r.joinCode;state.board.joinCodeRevision=r.joinCodeRevision;}},refresh:async()=>{s.refreshes++;return true;},handle:()=>{}});s.ui.sync();return s;
}
test('rotation disables repeated clicks until saved and updates the shown code',async()=>{
 const s=setup(),pending=s.start();assert.equal(s.button.disabled,true);await s.button.onclick();assert.equal(s.calls.length,1);assert.equal(s.state.board.joinCode,'123456');
 s.jobs[0].resolve({saved:true,joinCode:'000042',joinCodeRevision:2});await pending;assert.equal(s.button.disabled,false);assert.equal(s.shared.size,0);assert.equal(s.state.board.joinCode,'000042');assert.match(s.status.textContent,/000042/);
 s.state.board.joinCode='654321';s.state.board.joinCodeRevision=3;s.ui.sync();assert.match(s.status.textContent,/654321/);
});
test('uncertain rotations survive page recreation and retry the same operation',async()=>{
 const first=setup(),pending=first.start();first.jobs[0].reject({message:'offline'});await pending;assert.equal(first.button.textContent,'確認／重試更換');
 const second=setup(first.shared),retry=second.button.onclick();assert.equal(second.dialog.open,false);assert.deepEqual(second.calls[0][2],first.calls[0][2]);second.jobs[0].resolve({saved:true,joinCode:'987654',joinCodeRevision:2});await retry;assert.equal(second.shared.size,0);
});
test('a stale window clears only its failed pending action and refreshes the current code',async()=>{
 const s=setup(),pending=s.start();s.jobs[0].reject({code:'JOIN_CODE_CONFLICT',message:'請查看最新代碼'});await pending;assert.equal(s.shared.size,0);assert.equal(s.refreshes,1);assert.equal(s.button.textContent,'重新產生班級代碼');
});
test('students cannot invoke the control and late responses after logout cannot update another session',async()=>{
 const s=setup();s.state.board.role='student';s.ui.sync();assert.equal(s.button.hidden,true);await s.button.onclick();assert.equal(s.calls.length,0);
 s.state.board.role='teacher';s.ui.sync();const pending=s.start();s.ui.reset();s.state.token='new-token';s.jobs[0].resolve({saved:true,joinCode:'987654',joinCodeRevision:2});await pending;assert.equal(s.state.board.joinCode,'123456');
});


test('opening and cancelling confirmation never creates a rotation request or pending operation',async()=>{
 const s=setup();await s.button.onclick();assert.equal(s.dialog.open,true);assert.equal(s.cancel.focused,true);assert.equal(s.calls.length,0);assert.equal(s.shared.size,0);
 s.cancel.onclick();assert.equal(s.dialog.open,false);assert.equal(s.state.board.joinCode,'123456');assert.equal(s.shared.size,0);
 await s.confirm.onclick();assert.equal(s.calls.length,0);
 await s.button.onclick();const saving=s.confirm.onclick();assert.equal(s.dialog.open,false);assert.equal(s.calls.length,1);
 s.jobs[0].resolve({saved:true,joinCode:'654321',joinCodeRevision:2});await saving;assert.equal(s.state.board.joinCode,'654321');
});

test('logout closes an unanswered confirmation and cannot confirm it afterwards',async()=>{
 const s=setup();await s.button.onclick();s.ui.reset();assert.equal(s.dialog.open,false);await s.confirm.onclick();assert.equal(s.calls.length,0);assert.equal(s.shared.size,0);
});
