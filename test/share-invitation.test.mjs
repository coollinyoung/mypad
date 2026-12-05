import test from 'node:test';
import assert from 'node:assert/strict';
import {setupShareInvitation} from '../src/share-invitation.js';

function setup(){
 const nodes=Object.fromEntries(['shareInvitation','shareJoinCode','shareInvitationText','copyInvitation','shareInvitationStatus'].map(id=>[id,{hidden:false,value:'',textContent:'',focus(){this.focused=true;},select(){this.selected=true;}}]));
 const state={token:'teacher-token',identity:{sub:'teacher'},board:{role:'teacher',title:'自然共學牆',joinCode:'000042',joinCodeRevision:1,version:10}},writes=[],jobs=[];
 globalThis.document={body:{dataset:{}},getElementById:id=>nodes[id]};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:text=>{writes.push(text);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));}}}});
 const ui=setupShareInvitation({context:()=>state,getURL:()=> 'https://script.google.com/macros/s/TEST/exec?token=private#login=private'});ui.sync();return{nodes,state,writes,jobs,ui};
}
test('teacher copies a complete invitation with six digits, leading zeros and a canonical URL',async()=>{
 const s=setup(),n=s.nodes;assert.equal(n.shareJoinCode.textContent,'000042');assert.equal(n.shareInvitation.hidden,false);
 const pending=n.copyInvitation.onclick();assert.equal(n.copyInvitation.disabled,true);await n.copyInvitation.onclick();assert.equal(s.writes.length,1);
 assert.equal(s.writes[0],'自然共學牆\n看板連結：https://script.google.com/macros/s/TEST/exec\n班級代碼：000042\n請使用自己的 Google 帳號登入，再輸入班級代碼加入。');
 s.jobs[0].resolve();await pending;assert.equal(n.copyInvitation.disabled,false);assert.match(n.shareInvitationStatus.textContent,/已複製/);
});
test('a code-only polling update refreshes an open invitation and the next copy without changing board version',async()=>{
 const s=setup(),n=s.nodes;s.state.board.joinCode='654321';s.state.board.joinCodeRevision=2;s.ui.sync();assert.equal(s.state.board.version,10);assert.equal(n.shareJoinCode.textContent,'654321');assert.match(n.shareInvitationText.value,/654321/);assert.ok(!n.shareInvitationText.value.includes('000042'));assert.match(n.shareInvitationStatus.textContent,/重新複製/);
 const pending=n.copyInvitation.onclick();assert.match(s.writes[0],/654321/);s.jobs[0].resolve();await pending;
});
test('code changes while copying warn to copy again and clipboard denial selects the latest text',async()=>{
 const s=setup(),n=s.nodes;const pending=n.copyInvitation.onclick();s.state.board.joinCode='654321';s.ui.sync();s.jobs[0].resolve();await pending;assert.match(n.shareInvitationStatus.textContent,/重新複製/);
 const retry=n.copyInvitation.onclick();s.jobs[1].reject(Error('denied'));await retry;assert.equal(n.shareInvitationText.selected,true);assert.equal(n.shareInvitationText.focused,true);assert.match(n.shareInvitationText.value,/654321/);assert.match(n.shareInvitationStatus.textContent,/Ctrl\+C/);
});
test('student, embedded and logged-out views clear teacher invitation data and cannot copy it',async()=>{
 const s=setup(),n=s.nodes;s.state.board.role='student';s.ui.sync();await n.copyInvitation.onclick();assert.equal(n.shareInvitation.hidden,true);assert.equal(n.shareJoinCode.textContent,'');assert.equal(n.shareInvitationText.value,'');assert.equal(s.writes.length,0);
 s.state.board.role='teacher';document.body.dataset.embed='board';s.ui.sync();await n.copyInvitation.onclick();assert.equal(n.shareInvitation.hidden,true);assert.equal(s.writes.length,0);
 delete document.body.dataset.embed;s.ui.sync();const pending=n.copyInvitation.onclick();s.state.token=null;s.state.identity=null;s.ui.reset();s.jobs[0].resolve();await pending;assert.equal(n.shareInvitationText.value,'');assert.equal(n.shareInvitationStatus.textContent,'');assert.equal(n.shareInvitation.hidden,true);
});
test('missing or invalid codes never enable copying an incomplete invitation',async()=>{
 const s=setup(),n=s.nodes;for(const value of [undefined,'12345','ABC123','1234567']){s.state.board.joinCode=value;s.ui.sync();assert.equal(n.copyInvitation.disabled,true);assert.equal(n.shareInvitationText.value,'');await n.copyInvitation.onclick();}assert.equal(s.writes.length,0);
});
