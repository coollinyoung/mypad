import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import * as core from '../src/core.js';
import * as peer from '../src/peer-review.js';
import {setupPeerReview} from '../src/peer-review-client.js';
import {setupMenu} from '../src/menu-client.js';
import {studentKey} from '../src/group-access.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {courseSnapshot,validateCourse,buildCourseBoard} from '../src/course-package.js';
import {createStudentViewAccess} from '../src/student-view.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師',email:'teacher@example.test'},a={sub:'a',name:'小安',email:'a@example.test'},b={sub:'b',name:'小明',email:'b@example.test'},c={sub:'c',name:'小晴',email:'c@example.test'},co={sub:'co',name:'協同教師',email:'co@example.test'};
const now='2026-12-07T01:02:03.000Z',later='2026-12-07T02:03:04.000Z';let seq=0;const id=()=> (++seq).toString(16).padStart(64,'0'),error=code=>e=>e.code===code;
function fixture(){const board=core.createBoard(teacher,now);board.moderationRequired=false;board.coTeachers=[{email:co.email}];for(const who of [a,b,c])core.joinBoard(board,who,now);for(const who of [teacher,a,b,c])core.submitPost(board,who,{operationId:id(),title:who.name+'作品',body:'作品內容',sectionId:'share'},now);return board;}
function create(board,overrides={},who=teacher){const input={operationId:id(),title:'作品互評',instructions:'請給具體建議',mode:'individual',shareWithAuthor:true,assigneeIds:[studentKey(a)],postIds:[board.posts[0].id],...overrides};peer.createPeerReview(board,who,input,now);return board.peerReviews.find(x=>x.id===input.operationId);}
const answer=(activity,task=activity.tasks[0],extra={})=>({operationId:id(),activityId:activity.id,taskId:task.id,baseRevision:task.revision,strengths:'具體觀察',questions:'如何測量？',suggestions:'增加比較圖',...extra});
const toggle=(activity,open)=>({operationId:id(),activityId:activity.id,baseRevision:activity.revision,open});

test('teachers and co-teachers assign selected works; students cannot manage or impersonate',()=>{
 const board=fixture(),activity=create(board,{},co);assert.equal(activity.tasks.length,1);
 assert.throws(()=>create(board,{},a),error('FORBIDDEN'));
 assert.throws(()=>peer.setPeerReviewOpen(board,a,toggle(activity,false)),error('FORBIDDEN'));
 for(const who of [teacher,co,b,c])assert.throws(()=>peer.submitPeerReview(board,who,answer(activity),now),error('FORBIDDEN'));
 assert.equal(peer.submitPeerReview(board,a,answer(activity),now).changed,true);
 peer.setPeerReviewOpen(board,co,toggle(activity,false));assert.equal(activity.open,false);
});
test('individual and group assignments exclude own and group member works; groups snapshot members',()=>{
 const board=fixture(),all=board.posts.map(p=>p.id),individual=create(board,{postIds:all});assert.equal(individual.tasks.length,3);assert.ok(!individual.tasks.some(t=>t.postId===board.posts[1].id));
 const gid=id();board.studentGroups={groups:[{id:gid,name:'第一組'}],assignments:[{key:studentKey(a),groupId:gid},{key:studentKey(b),groupId:gid}]};
 const group=create(board,{mode:'group',assigneeIds:[gid],postIds:all});assert.equal(group.tasks.length,2);assert.ok(group.tasks.every(t=>[board.posts[0].id,board.posts[3].id].includes(t.postId)));
 board.studentGroups.assignments=[{key:studentKey(c),groupId:gid}];
 assert.equal(peer.peerReviewState(board,c).activities.length,0);assert.throws(()=>peer.submitPeerReview(board,c,answer(group),now),error('FORBIDDEN'));
 peer.submitPeerReview(board,b,answer(group),now);assert.equal(peer.peerReviewState(board,a).activities.find(x=>x.id===group.id).tasks[0].feedback.strengths,'具體觀察');
});
test('Classroom pre-join students must join with verified identity before accessing or submitting',()=>{
 const board=fixture(),newStudent={sub:'new-sub',email:'NEW@example.test',name:'新同學'};board.classroomRoster={students:[{email:'new@example.test',name:'新同學'}]};
 const activity=create(board,{assigneeIds:['email:new@example.test']});
 assert.throws(()=>peer.peerReviewState(board,newStudent),error('JOIN_REQUIRED'));assert.throws(()=>peer.submitPeerReview(board,newStudent,answer(activity),now),error('JOIN_REQUIRED'));
 core.joinBoard(board,newStudent,now);peer.submitPeerReview(board,newStudent,answer(activity),now);
 board.members.find(m=>m.sub===newStudent.sub).status='removed';assert.throws(()=>peer.peerReviewState(board,newStudent),error('JOIN_REQUIRED'));
});
test('privacy projections hide other assignments, emails, receipts, and selectively share received feedback',()=>{
 const board=fixture(),activity=create(board,{postIds:[board.posts[2].id]}),privateActivity=create(board,{postIds:[board.posts[2].id],shareWithAuthor:false});
 for(const x of [activity,privateActivity])peer.submitPeerReview(board,a,answer(x),now);
 const student=peer.peerReviewState(board,a),author=peer.peerReviewState(board,b),outsider=peer.peerReviewState(board,c);
 assert.equal(student.activities.length,2);assert.equal(author.activities.length,1);assert.equal(author.activities[0].received.length,1);assert.equal(author.activities[0].tasks.length,0);assert.equal(outsider.activities.length,0);
 assert.equal(author.activities[0].received[0].canSubmit,false);
 const serialized=JSON.stringify(student);for(const value of ['memberKeys','createSignature','operations',a.email,b.email,'roster','createdBy'])assert.ok(!serialized.includes(value));
 assert.ok(!JSON.stringify(core.publicBoard(board,teacher)).includes('具體觀察'));assert.ok(!JSON.stringify(core.publicBoard(board,b)).includes('peerReviews'));
 assert.equal(peer.studentPeerReviewState(board,teacher).activities.length,0);assert.throws(()=>peer.studentPeerReviewState(board,a),error('FORBIDDEN'));
});
test('group concurrent edits reject stale writes; revisions and second-precision timestamps survive edits',()=>{
 const board=fixture(),gid=id();board.studentGroups={groups:[{id:gid,name:'小組'}],assignments:[{key:studentKey(a),groupId:gid},{key:studentKey(b),groupId:gid}]};
 const activity=create(board,{mode:'group',assigneeIds:[gid]}),first=answer(activity),stale=answer(activity);
 peer.submitPeerReview(board,a,first,now);assert.throws(()=>peer.submitPeerReview(board,b,stale,later),error('REVIEW_CONFLICT'));
 peer.submitPeerReview(board,b,answer(activity,activity.tasks[0],{strengths:'組員補充'}),later);
 const task=activity.tasks[0];assert.equal(task.revision,2);assert.equal(task.submittedAt,now);assert.equal(task.updatedAt,later);assert.equal(task.lastEditorName,b.name);
 assert.equal(peer.submitPeerReview(board,a,first,later).changed,false);assert.equal(task.feedback.strengths,'組員補充');
 assert.throws(()=>peer.submitPeerReview(board,a,{...first,strengths:'重送內容被換掉'},later),error('OPERATION_CONFLICT'));
});
test('closed/global disabled/deleted or unpublished work reject edits while preserving previous feedback',()=>{
 const board=fixture(),activity=create(board),submitted=answer(activity);peer.submitPeerReview(board,a,submitted,now);const before=JSON.stringify(activity.tasks);
 peer.setPeerReviewOpen(board,teacher,toggle(activity,false));assert.throws(()=>peer.submitPeerReview(board,a,answer(activity),later),error('REVIEW_CLOSED'));assert.equal(peer.submitPeerReview(board,a,submitted,later).changed,false);
 peer.setPeerReviewOpen(board,teacher,toggle(activity,true));board.interactions={peerReview:false};assert.throws(()=>peer.submitPeerReview(board,a,answer(activity),later),error('FEATURE_DISABLED'));assert.throws(()=>create(board),error('FEATURE_DISABLED'));assert.equal(peer.peerReviewState(board,a).activities[0].tasks[0].canSubmit,false);
 board.interactions.peerReview=true;board.posts[0].deletedAt=later;assert.throws(()=>peer.submitPeerReview(board,a,answer(activity),later),error('POST_NOT_FOUND'));assert.equal(peer.peerReviewState(board,a).activities[0].tasks[0].postTitle,'作品目前無法開啟');delete board.posts[0].deletedAt;board.posts[0].status='pending';assert.throws(()=>peer.submitPeerReview(board,a,answer(activity),later),error('POST_NOT_FOUND'));assert.equal(JSON.stringify(activity.tasks),before);
});
test('creation validates atomically, excludes empty self-reviews, and retries without duplicates',()=>{
 const board=fixture(),before=JSON.stringify(board);
 for(const input of [{postIds:[board.posts[1].id]},{assigneeIds:['email:fake@test']},{postIds:['missing']},{assigneeIds:[]},{assigneeIds:[studentKey(a),studentKey(a)]}])assert.throws(()=>create(board,input));
 assert.equal(JSON.stringify(board),before);
 const input={operationId:id(),title:'相同請求',instructions:'',mode:'individual',shareWithAuthor:true,assigneeIds:[studentKey(a)],postIds:[board.posts[0].id]};peer.createPeerReview(board,teacher,input,now);const saved=JSON.stringify(board);assert.equal(peer.createPeerReview(board,teacher,input,later).changed,false);assert.equal(JSON.stringify(board),saved);
 assert.throws(()=>peer.createPeerReview(board,teacher,{...input,title:'變更'},later),error('OPERATION_CONFLICT'));
});
test('empty groups, unpublished targets, text limits and activity capacity fail without partial assignments',()=>{
 const board=fixture(),gid=id();board.studentGroups={groups:[{id:gid,name:'空組'}],assignments:[]};
 assert.throws(()=>create(board,{mode:'group',assigneeIds:[gid]}),error('INVALID_STUDENT'));
 board.posts[0].status='pending';assert.throws(()=>create(board),error('POST_NOT_FOUND'));board.posts[0].status='published';
 const activity=create(board);assert.throws(()=>peer.submitPeerReview(board,a,answer(activity,activity.tasks[0],{strengths:'x'.repeat(1001)}),now),error('INVALID_INPUT'));assert.equal(activity.tasks[0].feedback,null);
 for(let i=1;i<20;i++)create(board);const saved=JSON.stringify(board);assert.throws(()=>create(board),error('REVIEW_LIMIT'));assert.equal(JSON.stringify(board),saved);
});
test('activity settings use an independent revision and reject stale teacher writes and modified retries',()=>{
 const board=fixture(),activity=create(board),close=toggle(activity,false);peer.submitPeerReview(board,a,answer(activity),now);
 peer.setPeerReviewOpen(board,teacher,close);const version=board.version;assert.equal(peer.setPeerReviewOpen(board,teacher,close).changed,false);assert.equal(board.version,version);
 assert.throws(()=>peer.setPeerReviewOpen(board,co,{...close,operationId:id()}),error('REVIEW_CONFLICT'));
 assert.throws(()=>peer.setPeerReviewOpen(board,teacher,{...close,open:true}),error('OPERATION_CONFLICT'));
});
test('copies and course sharing omit assigned reviews and answers; legacy courses remain importable',()=>{
 const board=fixture(),activity=create(board);peer.submitPeerReview(board,a,answer(activity),now);
 const copy=cloneTeachingBoard(board,teacher,{operationId:id(),baseVersion:board.version,title:'副本'},now);assert.equal(copy.peerReviews,undefined);
 const {manifest}=courseSnapshot(board,teacher);assert.equal(manifest.peerReviews,undefined);assert.ok(!JSON.stringify(manifest).includes('具體觀察'));
 delete manifest.interactions.peerReview;assert.equal(validateCourse(manifest).interactions.peerReview,true);const imported=buildCourseBoard(manifest,board,teacher,id(),'匯入',now);assert.equal(imported.peerReviews,undefined);
 manifest.interactions.peerReview='false';assert.throws(()=>validateCourse(manifest),error('COURSE_FORMAT'));
});
test('student preview maps private reads but denies all review writes before transport',async()=>{
 const names=[],access=createStudentViewAccess(async name=>{names.push(name);return{};});access.set(true);await access.call('getPeerReviews','token');assert.deepEqual(names,['getStudentPeerReviews']);
 for(const name of ['createPeerReview','setPeerReviewOpen','submitPeerReview'])await assert.rejects(access.call(name,'token',{}),error('STUDENT_VIEW_READ_ONLY'));
});
test('Drive RPC persists assignments and responses, survives lost reply, and scopes to copied board',()=>{
 const h=harness();h.init();const token=h.session('teacher','teacher@example.test');h.ctx.submitPost(token,{operationId:id(),title:'教師作品',body:'內容',sectionId:'notice'});
 const root=h.ctx.getBoard(token).value,copy=h.ctx.copyBoard(token,{operationId:id(),title:'互評副本',baseVersion:root.version});assert.equal(copy.ok,true);const boardId=copy.value.boardId,rpc=(name,...args)=>h.ctx.boardRpc(boardId,name,[token,...args]);
 h.session(a.sub,a.email);assert.equal(rpc('joinClass',copy.value.joinCode).ok,true);h.session('teacher','teacher@example.test');
 const input={operationId:id(),title:'線上持久化測試',instructions:'',mode:'individual',shareWithAuthor:true,assigneeIds:[studentKey(a)],postIds:[rpc('getBoard').value.posts[0].id]};
 h.failAfterWrite();assert.equal(rpc('createPeerReview',input).ok,false);assert.equal(rpc('createPeerReview',input).value.state.activities.length,1);assert.equal(h.ctx.getPeerReviews(token).value.activities.length,0);
 h.session(a.sub,a.email);const activity=rpc('getPeerReviews').value.activities[0],submission=answer(activity);
 h.failAfterWrite();assert.equal(rpc('submitPeerReview',submission).ok,false);assert.equal(rpc('submitPeerReview',submission).value.saved,true);
 assert.equal(rpc('getPeerReviews').value.activities[0].tasks[0].feedback.suggestions,'增加比較圖');assert.equal(rpc('createPeerReview',{...input,operationId:id()}).error.code,'FORBIDDEN');
 h.session('teacher','teacher@example.test');assert.equal(rpc('getPeerReviews').value.activities[0].tasks[0].revision,1);
});

test('student UI preserves drafts during sync, blocks stale group overwrite and safely retries lost saves',async()=>{
 const win=new Window();globalThis.document=win.document;globalThis.confirm=()=>true;
 try{
  document.body.innerHTML=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
  const board=fixture(),activity=create(board),storage=new Map();let fail=false,calls=[],identity=a,current=core.publicBoard(board,a);
  const ui=setupPeerReview({api:async(name,token,input)=>{if(name==='getPeerReviews')return peer.peerReviewState(board,identity);calls.push(input);peer[name](board,identity,input,now);if(fail)throw Error('lost reply');return{saved:true,activityId:input.activityId,state:peer.peerReviewState(board,identity),board:core.publicBoard(board,identity)};},context:()=>({token:'token',identity,board:current}),id,store:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v),remove:k=>storage.delete(k)},apply:b=>{current=b;},handle(){},openPost(){}});
  ui.sync();await ui.open();assert.equal(document.getElementById('peerReviewCreate').hidden,true);
  const field=document.getElementById('peerReviewStrengths'),suggestion=document.getElementById('peerReviewSuggestions');field.value='<img src=x onerror=alert(1)> 觀察';field.dispatchEvent(new win.Event('input'));suggestion.value='加入圖表';suggestion.dispatchEvent(new win.Event('input'));
  document.getElementById('peerReviewReload').click();await new Promise(r=>setTimeout(r,0));assert.equal(field.value,'<img src=x onerror=alert(1)> 觀察');assert.equal(document.querySelector('#peerReviewDetail img'),null);
  fail=true;document.getElementById('peerReviewFeedbackForm').dispatchEvent(new win.Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,0));assert.equal(document.getElementById('peerReviewRetry').hidden,false);
  fail=false;document.getElementById('peerReviewRetry').click();await new Promise(r=>setTimeout(r,0));assert.deepEqual(calls[0],calls[1]);assert.equal(activity.tasks[0].revision,1);assert.equal(document.getElementById('peerReviewFresh').hidden,true);
  field.value='未送出草稿';field.dispatchEvent(new win.Event('input'));peer.submitPeerReview(board,a,answer(activity,activity.tasks[0],{strengths:'別處新回饋'}),later);
  document.getElementById('peerReviewReload').click();await new Promise(r=>setTimeout(r,0));assert.equal(field.value,'未送出草稿');assert.equal(field.readOnly,true);assert.equal(document.getElementById('peerReviewSubmit').disabled,true);
  document.getElementById('peerReviewFresh').click();assert.equal(field.value,'別處新回饋');assert.equal(field.readOnly,false);ui.reset();
 }finally{await win.happyDOM.abort();delete globalThis.document;delete globalThis.confirm;}
});
test('teacher UI creates selected assignments, tracks completed feedback, and cannot edit answers',async()=>{
 const win=new Window();globalThis.document=win.document;
 try{
  document.body.innerHTML=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');const board=fixture();let current=core.publicBoard(board,teacher);const storage=new Map();
  const ui=setupPeerReview({api:async(name,token,input)=>{if(name==='getPeerReviews')return peer.peerReviewState(board,teacher);const r=peer[name](board,teacher,input,now);return{saved:true,activityId:r.activityId||input.activityId,state:peer.peerReviewState(board,teacher),board:core.publicBoard(board,teacher)};},context:()=>({token:'t',identity:teacher,board:current}),id,store:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v),remove:k=>storage.delete(k)},apply:b=>{current=b;},handle(){},openPost(){}});
  ui.sync();await ui.open();document.getElementById('peerReviewTitle').value='測試互評';
  const student=[...document.querySelectorAll('#peerReviewPeople input')].find(e=>e.value===studentKey(a));student.click();document.querySelector('#peerReviewPosts input').click();
  assert.equal(document.getElementById('peerReviewCreateSubmit').disabled,false);document.getElementById('peerReviewCreateForm').dispatchEvent(new win.Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,0));
  assert.equal(board.peerReviews.length,1);assert.equal(document.getElementById('peerReviewProgress').textContent,'0 / 1 份已完成 · 開放填寫');assert.equal(document.getElementById('peerReviewSubmit').hidden,true);assert.equal(document.getElementById('peerReviewStrengths').readOnly,true);
  peer.submitPeerReview(board,a,answer(board.peerReviews[0]),now);document.getElementById('peerReviewReload').click();await new Promise(r=>setTimeout(r,0));assert.equal(document.getElementById('peerReviewProgress').textContent,'1 / 1 份已完成 · 開放填寫');assert.equal(document.getElementById('peerReviewStrengths').value,'具體觀察');
  document.getElementById('peerReviewActivityToggle').click();await new Promise(r=>setTimeout(r,0));assert.equal(board.peerReviews[0].open,false);ui.reset();
 }finally{await win.happyDOM.abort();delete globalThis.document;}
});
// 使用真正頁面同時掛載兩個控制器，覆蓋「單獨測試都成功、組合後 ID 衝突」的情境。
test('menu feature switch and activity switch remain independent through creation and board refresh',async()=>{
 const win=new Window();globalThis.document=win.document;
 let review;
 try{
  document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8');
  const board=fixture(),storage=new Map(),errors=[],calls=[];
  let current=core.publicBoard(board,teacher),menu;
  const context=()=>({token:'t',identity:teacher,board:current});
  const store={get:k=>storage.get(k),set:(k,v)=>storage.set(k,v),remove:k=>storage.delete(k)};
  const apply=next=>{current=next;menu.sync();review.sync();};
  const api=async(name,token,input)=>{
   if(name==='getPeerReviews')return peer.peerReviewState(board,teacher);
   calls.push(name);
   if(name==='setBoardSetting'){core.setBoardSetting(board,teacher,input);return{saved:true,board:core.publicBoard(board,teacher)};}
   const result=peer[name](board,teacher,input,now);
   return{saved:true,activityId:result.activityId||input.activityId,state:peer.peerReviewState(board,teacher),board:core.publicBoard(board,teacher)};
  };
  menu=setupMenu({context,api,id,store,apply,refresh:async()=>apply(core.publicBoard(board,teacher)),tell(){},handle:e=>errors.push(e),addSection(){},newPost(){}});
  review=setupPeerReview({context,api,id,store,apply,handle:e=>errors.push(e),openPost(){}});
  menu.sync();review.sync();
  const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
  assert.equal(new Set(ids).size,ids.length,'靜態控制項與動態功能選單不得重複 ID');
  const feature=document.getElementById('peerReviewToggle'),activityButton=document.getElementById('peerReviewActivityToggle');
  assert.notEqual(feature,activityButton);
  await review.open();
  document.getElementById('peerReviewTitle').value='整合互評';
  [...document.querySelectorAll('#peerReviewPeople input')].find(e=>e.value===studentKey(a)).click();
  document.querySelector('#peerReviewPosts input').click();
  document.getElementById('peerReviewCreateForm').dispatchEvent(new win.Event('submit',{cancelable:true}));
  await new Promise(r=>setTimeout(r,0));
  assert.match(document.getElementById('peerReviewStatus').textContent,/互評已建立/);
  assert.equal(feature.querySelector('.setting-value').textContent,'開啟');
  assert.equal(activityButton.textContent,'結束本次互評');
  activityButton.click();await new Promise(r=>setTimeout(r,0));
  assert.equal(board.peerReviews[0].open,false);
  assert.equal(current.settings.peerReview,true);
  assert.equal(activityButton.textContent,'重新開放互評');
  feature.click();await new Promise(r=>setTimeout(r,0));
  assert.equal(current.settings.peerReview,false);
  assert.equal(board.peerReviews[0].open,false);
  assert.equal(feature.querySelector('.setting-value').textContent,'關閉');
  assert.equal(activityButton.textContent,'重新開放互評');
  feature.click();await new Promise(r=>setTimeout(r,0));
  activityButton.click();await new Promise(r=>setTimeout(r,0));
  assert.equal(board.peerReviews[0].open,true);
  assert.equal(current.settings.peerReview,true);
  assert.deepEqual(calls,['createPeerReview','setPeerReviewOpen','setBoardSetting','setBoardSetting','setPeerReviewOpen']);
  assert.deepEqual(errors,[]);
 }finally{review?.reset();await win.happyDOM.abort();delete globalThis.document;}
});

test('a definite board capacity rejection unlocks editing and retains the student draft',async()=>{
 const win=new Window();globalThis.document=win.document;
 try{
  document.body.innerHTML=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');const board=fixture();create(board);const storage=new Map();
  const ui=setupPeerReview({api:async name=>{if(name==='getPeerReviews')return peer.peerReviewState(board,a);throw{code:'PROTOTYPE_LIMIT',message:'看板容量不足'};},context:()=>({token:'t',identity:a,board:core.publicBoard(board,a)}),id,store:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v),remove:k=>storage.delete(k)},apply(){},handle(){},openPost(){}});
  ui.sync();await ui.open();const field=document.getElementById('peerReviewStrengths');field.value='保留草稿';field.dispatchEvent(new win.Event('input'));document.getElementById('peerReviewSuggestions').value='縮短回饋';document.getElementById('peerReviewSuggestions').dispatchEvent(new win.Event('input'));
  document.getElementById('peerReviewFeedbackForm').dispatchEvent(new win.Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,0));assert.equal(field.disabled,false);assert.equal(field.readOnly,false);assert.equal(field.value,'保留草稿');assert.equal(document.getElementById('peerReviewRetry').hidden,true);assert.ok([...storage.keys()].some(k=>k.includes('draft:')));assert.ok(![...storage.keys()].some(k=>k.endsWith('pending')));ui.reset();
 }finally{await win.happyDOM.abort();delete globalThis.document;}
});
test('account switch clears teacher-private DOM before a failed student read',async()=>{
 const win=new Window();globalThis.document=win.document;
 try{
  document.body.innerHTML=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');const board=fixture();create(board);let identity=teacher,fail=false;
  const ui=setupPeerReview({api:async()=>{if(fail)throw Error('offline');return peer.peerReviewState(board,identity);},context:()=>({token:identity.sub,identity,board:core.publicBoard(board,identity)}),id,store:{get(){},set(){},remove(){}},apply(){},handle(){},openPost(){}});
  ui.sync();await ui.open();assert.ok(document.getElementById('peerReviewPeople').textContent.includes(b.email));
  identity=c;fail=true;ui.sync();await ui.open();assert.equal(document.getElementById('peerReviewCreate').hidden,true);assert.equal(document.getElementById('peerReviewTeacherActions').hidden,true);assert.equal(document.getElementById('peerReviewPeople').textContent,'');assert.equal(document.getElementById('peerReviewTasks').textContent,'');assert.equal(document.getElementById('peerReviewDetail').hidden,true);assert.equal(document.getElementById('peerReviewButton').hidden,false);ui.reset();
 }finally{await win.happyDOM.abort();delete globalThis.document;}
});
