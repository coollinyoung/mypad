import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const options=[{id:'poll-option-000001',label:'戶外觀察'},{id:'poll-option-000002',label:'小組討論'}];
const input={operationId:'poll-post-00000001',title:'下次想選哪種活動？',body:'',sectionId:'notice',poll:{options}};
const err=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'now');c.joinBoard(b,student,'now');c.joinBoard(b,peer,'now');const p=c.submitPost(b,teacher,structuredClone(input),'now').post;return{b,p};}
function vote(p,extra={}){return{postId:p.id,optionId:options[0].id,pollRevision:p.poll.revision,baseRevision:0,operationId:'poll-vote-00000001',...extra};}
function edit(p,extra={}){return{...structuredClone(input),postId:p.id,baseRevision:p.revision,operationId:'poll-edit-00000001',...extra};}

test('poll-only posts work, caller-supplied votes are discarded and legacy posts remain compatible',()=>{
 const {b,p}=setup();assert.equal(p.poll.votes.length,0);assert.equal(c.publicBoard(b,student).posts[0].poll.total,0);
 const forged=c.submitPost(b,teacher,{...input,operationId:'poll-forged-000001',poll:{options,votes:[{sub:'student',optionId:options[0].id}],revision:99}},'now').post;assert.equal(forged.poll.votes.length,0);assert.equal(forged.poll.revision,1);
 const legacy=c.submitPost(b,teacher,{...input,operationId:'poll-legacy-000001',body:'文字',poll:undefined},'now').post;assert.equal(c.publicBoard(b,student).posts.find(p=>p.id===legacy.id).poll,null);
});
test('poll requires 2–6 unique nonempty options with bounded labels and IDs',()=>{
 const {b}=setup();for(const bad of [[],[options[0]],Array(7).fill(options[0]),[options[0],options[0]],[options[0],{...options[1],label:' 戶外觀察 '}],[options[0],{...options[1],label:' '}],[options[0],{...options[1],label:'x'.repeat(81)}],[options[0],{id:'bad',label:'選項'}]])assert.throws(()=>c.submitPost(b,teacher,{...input,operationId:'poll-invalid-00001',poll:{options:bad}},'now'));
});
test('one vote per Google identity; changing a choice moves the count without adding a voter',()=>{
 const {b,p}=setup(),before=b.version;c.castVote(b,student,vote(p));c.castVote(b,peer,vote(p));let view=c.publicPoll(p,student);assert.deepEqual(view.options.map(o=>o.count),[2,0]);assert.equal(view.total,2);assert.equal(p.revision,1);assert.equal(b.version,before+2);
 c.castVote(b,student,vote(p,{optionId:options[1].id,baseRevision:1,operationId:'poll-vote-00000002'}));view=c.publicPoll(p,student);assert.deepEqual(view.options.map(o=>o.count),[1,1]);assert.equal(view.total,2);assert.equal(view.myOptionId,options[1].id);assert.equal(view.myRevision,2);
});
test('saved retries are idempotent, repeated current choices do not write, and mismatched retries fail',()=>{
 const {b,p}=setup(),v=vote(p);c.castVote(b,student,v);const version=b.version;assert.equal(c.castVote(b,student,v).changed,false);assert.equal(c.castVote(b,student,vote(p,{baseRevision:1,operationId:'poll-repeat-000001'})).changed,false);assert.equal(b.version,version);assert.throws(()=>c.castVote(b,student,{...v,optionId:options[1].id}),err('OPERATION_CONFLICT'));
});
test('late requests from another tab cannot undo a newer vote',()=>{
 const {b,p}=setup(),first=vote(p);c.castVote(b,student,first);c.castVote(b,student,vote(p,{optionId:options[1].id,baseRevision:1,operationId:'poll-change-000001'}));assert.throws(()=>c.castVote(b,student,first),err('VOTE_CONFLICT'));assert.equal(c.publicPoll(p,student).myOptionId,options[1].id);
});
test('published polls require membership; removed members, invalid options/revisions and fake identity fields are handled',()=>{
 const {b,p}=setup();assert.throws(()=>c.castVote(b,{sub:'outsider'},vote(p)),err('JOIN_REQUIRED'));b.members.find(m=>m.sub==='peer').status='removed';assert.throws(()=>c.castVote(b,peer,vote(p)),err('JOIN_REQUIRED'));
 for(const extra of [{optionId:'unknown'},{baseRevision:-1},{baseRevision:'0'}])assert.throws(()=>c.castVote(b,student,vote(p,extra)),err('INVALID_VOTE'));
 assert.throws(()=>c.castVote(b,student,vote(p,{pollRevision:99})),err('POLL_CONFLICT'));c.castVote(b,student,vote(p,{sub:'teacher',authorSub:'teacher'}));assert.equal(p.poll.votes[0].sub,'student');
});
test('pending, rejected and deleted polls cannot receive votes; restoring preserves existing votes',()=>{
 const {b,p}=setup();c.castVote(b,student,vote(p));p.status='pending';assert.throws(()=>c.castVote(b,teacher,vote(p)),err('POLL_UNAVAILABLE'));p.status='rejected';assert.throws(()=>c.castVote(b,student,vote(p)),err('POLL_UNAVAILABLE'));p.status='published';c.deletePost(b,teacher,edit(p),'later');assert.throws(()=>c.castVote(b,peer,vote(p)),err('POLL_UNAVAILABLE'));c.restorePost(b,teacher,edit(p,{operationId:'poll-restore-00001'}),'later');assert.equal(c.publicPoll(p,student).total,1);
});
test('public payload exposes counts and own choice only, including for the teacher',()=>{
 const {b,p}=setup();c.castVote(b,student,vote(p));for(const identity of [student,peer,teacher]){const view=c.publicBoard(b,identity);const raw=JSON.stringify(view);assert.equal(raw.includes('"sub"'),false);assert.equal(raw.includes('"votes"'),false);assert.equal(raw.includes('poll-vote-00000001'),false);assert.equal(view.posts[0].poll.myOptionId,identity===student?options[0].id:null);}
});
test('first vote freezes labels, order, option IDs and removal, while other post edits preserve votes',()=>{
 const {b,p}=setup();c.castVote(b,student,vote(p));for(const poll of [null,{options:[...options].reverse()},{options:[options[0],{...options[1],label:'不同內容'}]}])assert.throws(()=>c.updatePost(b,teacher,edit(p,{body:'內容',poll}),'later'),err('POLL_HAS_VOTES'));
 c.updatePost(b,teacher,edit(p,{title:'補充問題說明',body:'新內文'}),'later');assert.equal(c.publicPoll(p,student).total,1);assert.equal(p.poll.revision,1);assert.equal(p.revision,2);assert.equal(c.submitPost(b,teacher,{...input,title:'補充問題說明',body:'新內文'},'retry').changed,false);
});
test('poll changes before first vote invalidate old voting forms; remove/recreate does not reuse a revision',()=>{
 const {b,p}=setup(),stale=vote(p);c.updatePost(b,teacher,edit(p,{poll:{options:[options[0],{...options[1],label:'閱讀分享'}]}}),'later');assert.throws(()=>c.castVote(b,student,stale),err('POLL_CONFLICT'));const newer=p.poll.revision;c.updatePost(b,teacher,edit(p,{operationId:'poll-remove-00001',body:'暫時移除',poll:null}),'later');c.updatePost(b,teacher,edit(p,{operationId:'poll-readd-0000001'}),'later');assert.ok(p.poll.revision>newer);assert.throws(()=>c.castVote(b,student,vote(p,{pollRevision:newer})),err('POLL_CONFLICT'));
});
test('a draft prepared before the first vote cannot erase votes; legacy edits retain poll configuration',()=>{
 const {b,p}=setup(),draft=edit(p,{poll:{options:[options[0],{...options[1],label:'變更'}]}});c.castVote(b,student,vote(p));assert.throws(()=>c.updatePost(b,teacher,draft,'later'),err('POLL_HAS_VOTES'));c.updatePost(b,teacher,edit(p,{poll:undefined,body:'舊介面更新'}),'later');assert.equal(c.publicPoll(p,student).total,1);
});
test('teacher and students can vote while posting is paused, without bypassing review',()=>{
 const {b,p}=setup();c.setLocked(b,teacher,true);c.castVote(b,student,vote(p));c.castVote(b,teacher,vote(p));assert.equal(c.publicPoll(p,teacher).total,2);assert.equal(b.locked,true);
});
test('student poll creation obeys review mode; voting on another poll does not change post review revision',()=>{
 const {b,p}=setup(),pending=c.submitPost(b,student,{...input,operationId:'poll-student-00001'},'now').post;assert.equal(pending.status,'pending');assert.throws(()=>c.castVote(b,student,vote(pending)),err('POLL_UNAVAILABLE'));c.setModeration(b,teacher,false,1);const direct=c.submitPost(b,peer,{...input,operationId:'poll-direct-000001'},'now').post;assert.equal(direct.status,'published');c.castVote(b,student,vote(p));assert.equal(p.revision,1);
});
test('generated RPC authenticates, serializes votes, persists to Drive and safely retries uncertain writes',()=>{
 const h=harness();h.init();const token=h.session('teacher'),created=h.ctx.submitPost(token,input);assert.equal(created.ok,true);h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));const v={postId:created.value.id,optionId:options[0].id,pollRevision:1,baseRevision:0,operationId:'poll-rpc-vote-0001'};
 assert.equal(h.ctx.castVote('bad',v).error.code,'LOGIN_REQUIRED');h.failAfterWrite();assert.equal(h.ctx.castVote(token,v).ok,false);const fileId=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(fileId));const retry=h.ctx.castVote(token,v);assert.equal(retry.value.saved,true);assert.equal(retry.value.poll.total,1);assert.equal(JSON.parse(h.files.get(fileId)).version,saved.version);
 h.session('peer');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.castVote(token,{...v,optionId:options[1].id}).value.poll.total,2);h.session('student');const changed=h.ctx.castVote(token,{...v,optionId:options[1].id,baseRevision:1,operationId:'poll-rpc-vote-0002'});assert.deepEqual(Array.from(changed.value.poll.options,o=>o.count),[0,2]);assert.equal(changed.value.poll.total,2);assert.equal(h.ctx.getBoard(token).value.posts[0].revision,1);
 const final=JSON.parse(h.files.get(fileId));assert.equal(final.posts[0].poll.votes.length,2);assert.equal(final.posts[0].poll.votes.filter(v=>v.sub==='student').length,1);
});
