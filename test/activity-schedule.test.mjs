import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import * as core from '../src/core.js';
import {activityWindow,requireActivityTime,windowState,windowLabel,inputInstant,taipeiInput,syncActivityClock,activityNow} from '../src/activity-time.js';
import {setActivitySchedule,activityScheduleState} from '../src/activity-schedule.js';
import {setupActivitySchedules} from '../src/activity-schedule-client.js';
import * as cloud from '../src/word-cloud.js';
import * as peer from '../src/peer-review.js';
import {mutateStickyNote,publicStickyBoard} from '../src/sticky-board.js';
import {copyItem} from '../src/copying.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {courseSnapshot,buildCourseBoard} from '../src/course-package.js';
import {studentKey,mayPostToSection} from '../src/group-access.js';
import {createStudentViewAccess} from '../src/student-view.js';
import {harness} from './harness.mjs';

const teacher={sub:'teacher',name:'老師',email:'teacher@example.test'},student={sub:'student',name:'學生',email:'student@example.test'},other={sub:'other',name:'同學',email:'other@example.test'},co={sub:'co',name:'協同教師',email:'co@example.test'};
const before='2026-12-07T00:59:59.999Z',start='2026-12-07T01:00:00.000Z',end='2026-12-07T02:00:00.000Z',past='2001-01-01T00:00:00.000Z',future='2090-01-01T00:00:00.000Z';
let n=0;const id=()=> (++n).toString(16).padStart(64,'0'),err=code=>e=>e.code===code;
function fixture(){const b=core.createBoard(teacher,start);b.moderationRequired=false;b.coTeachers=[{email:co.email}];for(const s of [student,other])core.joinBoard(b,s,start);return b;}
function post(b,who=teacher){return core.submitPost(b,who,{operationId:id(),title:'作品',body:'內容',sectionId:'share',whiteboardEnabled:true,poll:{options:[{id:id(),label:'甲'},{id:id(),label:'乙'}]}},start).post;}
const config=(b,key,changes={})=>({operationId:id(),key,startAt:null,endAt:null,baseRevision:b.activitySchedules?.[key]?.revision||0,...(key==='posting'||key.startsWith('section:')?{afterDeadline:{comments:true,likes:true}}:{}),...changes});
const set=(b,key,changes={},who=teacher)=>setActivitySchedule(b,who,config(b,key,changes));

test('time boundaries are inclusive start / exclusive end, with empty and open-ended ranges',()=>{
 const b={activitySchedules:{posting:{startAt:start,endAt:end}}};
 assert.equal(activityWindow(b,'posting','',before).status,'upcoming');assert.equal(activityWindow(b,'posting','',start).open,true);assert.equal(activityWindow(b,'posting','',end).status,'ended');
 assert.throws(()=>requireActivityTime(b,'posting','',end),err('ACTIVITY_TIME_CLOSED'));
 assert.equal(windowState({endAt:end},start).open,true);assert.equal(windowState({startAt:start},end).open,true);assert.equal(windowState({},end).configured,false);
 assert.equal(activityWindow({schedules:{posting:{startAt:end},'section:share':{endAt:start}}},'posting','share',end).status,'empty');
});
test('Taipei date conversion is independent of computer timezone and rejects rollover dates',()=>{
 assert.equal(taipeiInput(start),'2026-12-07T09:00:00');assert.equal(inputInstant('2026-12-07T09:00'),start);assert.equal(inputInstant('2026-12-07T09:00:01'),'2026-12-07T01:00:01.000Z');
 for(const bad of ['2026-02-30T09:00:00','2026-12-07T25:00','x','2026-12-07T09:00:00Z'])assert.throws(()=>inputInstant(bad));
 assert.equal(inputInstant(''),null);assert.match(windowLabel({startAt:start,endAt:end},start),/臺北/);
 syncActivityClock(start);assert.ok(Math.abs(activityNow()-Date.parse(start))<1000);syncActivityClock(new Date().toISOString());
});
test('only teachers and co-teachers manage schedules; invalid input is atomic and retries are durable',()=>{
 const b=fixture();set(b,'posting',{startAt:start,endAt:end},co);assert.equal(b.activitySchedules.posting.revision,1);
 assert.throws(()=>set(b,'posting',{},student),err('FORBIDDEN'));assert.throws(()=>activityScheduleState(b,student),err('FORBIDDEN'));
 for(const changes of [{startAt:'2026-02-30T01:00:00.000Z'},{startAt:end,endAt:start},{startAt:start,endAt:start},{startAt:'tomorrow'},{afterDeadline:{comments:'yes',likes:true}},{key:'unknown'},{key:'wordCloud:missing'},{baseRevision:-1}]){const saved=JSON.stringify(b);assert.throws(()=>setActivitySchedule(b,teacher,config(b,'posting',changes)));assert.equal(JSON.stringify(b),saved);}
 const input=config(b,'posting',{startAt:null,endAt:future});setActivitySchedule(b,teacher,input);const saved=JSON.stringify(b);assert.equal(setActivitySchedule(b,teacher,input).changed,false);assert.equal(JSON.stringify(b),saved);
 assert.throws(()=>setActivitySchedule(b,teacher,{...input,endAt:null}),err('OPERATION_CONFLICT'));
 assert.throws(()=>setActivitySchedule(b,co,{...input,operationId:id()}),err('SCHEDULE_CONFLICT'));set(b,'posting');assert.equal(b.activitySchedules.posting.startAt,null);assert.equal(b.activitySchedules.posting.endAt,null);
});
test('submission and column schedules compose; teachers can prepare while students cannot post/edit/restore/copy/move',()=>{
 const b=fixture(),p=post(b,student),q=post(b);set(b,'section:share',{endAt:past});
 assert.throws(()=>post(b,student),err('ACTIVITY_TIME_CLOSED'));assert.equal(post(b).status,'published');
 assert.throws(()=>core.updatePost(b,student,{operationId:id(),postId:p.id,baseRevision:p.revision,title:p.title,body:'改',sectionId:'share'},start),err('ACTIVITY_TIME_CLOSED'));
 assert.throws(()=>copyItem(b,student,{operationId:id(),kind:'post',sourceId:p.id,baseRevision:p.revision},start),err('ACTIVITY_TIME_CLOSED'));
 assert.throws(()=>core.movePost(b,student,{operationId:id(),postId:p.id,baseRevision:p.revision,baseOrderRevision:core.postOrderRevision(b),targetSectionId:'notice',beforePostId:null}),err('ACTIVITY_TIME_CLOSED'));
 core.deletePost(b,student,{operationId:id(),postId:p.id,baseRevision:p.revision},start);assert.throws(()=>core.restorePost(b,student,{operationId:id(),postId:p.id,baseRevision:p.revision},start),err('ACTIVITY_TIME_CLOSED'));
 const s=core.publicBoard(b,student);assert.equal(mayPostToSection(s,'share'),false);assert.equal(mayPostToSection(s,'notice'),true);assert.equal(mayPostToSection(core.publicBoard(b,teacher),'share'),true);
 assert.ok(s.posts.some(x=>x.id===q.id));set(b,'posting',{endAt:past});assert.equal(mayPostToSection(core.publicBoard(b,student),'notice'),false);
});
test('post deadline keeps discussion by default, optional flags close it, and independent windows still apply',()=>{
 const b=fixture(),p=post(b);set(b,'posting',{endAt:past});
 core.addComment(b,student,{operationId:id(),postId:p.id,body:'期限後仍可討論'},end);
 core.setPostLike(b,student,{operationId:id(),postId:p.id,liked:true,baseRevision:0});
 set(b,'section:share',{endAt:past,afterDeadline:{comments:false,likes:false}});
 const saved=JSON.stringify(b.posts);assert.throws(()=>core.addComment(b,student,{operationId:id(),postId:p.id,body:'不能送出'},end),err('ACTIVITY_TIME_CLOSED'));
 assert.throws(()=>core.setCommentLike(b,other,{operationId:id(),postId:p.id,commentId:p.comments[0].id,liked:true,baseRevision:0}),err('ACTIVITY_TIME_CLOSED'));
 assert.throws(()=>core.updateComment(b,student,{operationId:id(),postId:p.id,commentId:p.comments[0].id,baseRevision:1,body:'修改'},end),err('ACTIVITY_TIME_CLOSED'));assert.equal(JSON.stringify(b.posts),saved);
 core.deleteComment(b,student,{operationId:id(),postId:p.id,commentId:p.comments[0].id,baseRevision:1},end);
 assert.throws(()=>core.restoreComment(b,student,{operationId:id(),postId:p.id,commentId:p.comments[0].id,baseRevision:2},end),err('ACTIVITY_TIME_CLOSED'));
 set(b,'section:share');set(b,'comments',{startAt:future});assert.throws(()=>core.addComment(b,student,{operationId:id(),postId:p.id,body:'還沒開始'},end),err('ACTIVITY_TIME_CLOSED'));
});
test('successful submissions retry after the deadline without duplicating content; uncommitted ones reject',()=>{
 const b=fixture(),input={operationId:id(),title:'作業',body:'內容',sectionId:'share'};core.submitPost(b,student,input,start);const p=b.posts[0];
 const comment={operationId:id(),postId:p.id,body:'意見'};core.addComment(b,student,comment,start);
 set(b,'posting',{endAt:past,afterDeadline:{comments:false,likes:false}});assert.equal(core.submitPost(b,student,input,end).changed,false);assert.equal(core.addComment(b,student,comment,end).changed,false);
 assert.throws(()=>core.submitPost(b,student,{...input,operationId:id()},end),err('ACTIVITY_TIME_CLOSED'));assert.equal(b.posts.length,1);assert.equal(p.comments.length,1);
});
test('votes and whiteboard contributions use their own time windows and preserve results',()=>{
 const b=fixture(),p=post(b),vote={operationId:id(),postId:p.id,pollRevision:p.poll.revision,optionId:p.poll.options[0].id,baseRevision:0};core.castVote(b,student,vote);
 set(b,'polls:'+p.id,{endAt:past});assert.equal(core.castVote(b,student,vote).changed,false);assert.throws(()=>core.castVote(b,other,{...vote,operationId:id()}),err('ACTIVITY_TIME_CLOSED'));assert.equal(core.publicPoll(p,student).total,1);
 const note={operationId:id(),postId:p.id,kind:'add',body:'想法',color:'yellow',x:0,y:0};mutateStickyNote(b,student,note,start);
 set(b,'whiteboard:'+p.id,{endAt:past});assert.equal(mutateStickyNote(b,student,note,end).changed,false);assert.throws(()=>mutateStickyNote(b,other,{...note,operationId:id()},end),err('ACTIVITY_TIME_CLOSED'));assert.equal(publicStickyBoard(b,student,p.id).canWrite,false);assert.equal(p.stickyNotes.length,1);
 set(b,'whiteboard:'+p.id);set(b,'posting',{endAt:past});assert.equal(mutateStickyNote(b,student,{...note,operationId:id()},end).changed,true);
});
test('word cloud and review management remains available outside time; answers are readonly and retained',()=>{
 const b=fixture(),p=post(b),cid=id();cloud.createWordCloud(b,teacher,{operationId:cid,title:'問題'},start);
 const answer={operationId:id(),activityId:cid,words:['觀察'],baseRevision:0};cloud.submitWordCloud(b,student,answer,start);set(b,'wordCloud:'+cid,{endAt:past});
 assert.equal(cloud.submitWordCloud(b,student,answer,end).changed,false);assert.throws(()=>cloud.submitWordCloud(b,other,{...answer,operationId:id()},end),err('ACTIVITY_TIME_CLOSED'));assert.equal(cloud.publicWordCloud(b,student,cid).open,false);assert.equal(cloud.publicWordCloud(b,student,cid).participants,1);
 cloud.updateWordCloudTitle(b,teacher,{operationId:id(),activityId:cid,title:'新問題',baseRevision:1});assert.equal(b.wordClouds[0].answers.length,1);
 const rid=id();peer.createPeerReview(b,teacher,{operationId:rid,title:'互評',mode:'individual',shareWithAuthor:true,assigneeIds:[studentKey(student)],postIds:[p.id]},start);
 const task=b.peerReviews[0].tasks[0],feedback={operationId:id(),activityId:rid,taskId:task.id,baseRevision:0,strengths:'觀察',questions:'',suggestions:'比較'};peer.submitPeerReview(b,student,feedback,start);set(b,'peerReview:'+rid,{endAt:past});
 assert.equal(peer.submitPeerReview(b,student,feedback,end).changed,false);assert.throws(()=>peer.submitPeerReview(b,student,{...feedback,operationId:id(),baseRevision:1},end),err('ACTIVITY_TIME_CLOSED'));
 assert.equal(peer.peerReviewState(b,student).activities[0].tasks[0].canSubmit,false);assert.equal(task.feedback.suggestions,'比較');peer.setPeerReviewOpen(b,teacher,{operationId:id(),activityId:rid,open:false,baseRevision:1});
});
test('manual switches override open schedules; copied and imported boards have fresh unscheduled activities',()=>{
 const b=fixture(),p=post(b);set(b,'polls',{startAt:past,endAt:future});core.setBoardSetting(b,teacher,{operationId:id(),key:'polls',enabled:false,baseRevision:1});
 assert.throws(()=>core.castVote(b,student,{operationId:id(),postId:p.id,pollRevision:1,optionId:p.poll.options[0].id,baseRevision:0}),err('FEATURE_DISABLED'));
 assert.equal(cloneTeachingBoard(b,teacher,{operationId:id(),title:'副本',baseVersion:b.version},start).activitySchedules,undefined);
 const {manifest}=courseSnapshot(b,teacher);assert.equal(manifest.activitySchedules,undefined);assert.equal(buildCourseBoard(manifest,b,teacher,id(),'匯入',end).activitySchedules,undefined);
});
test('student projection excludes private reviews, lottery schedules and unpublished titles',()=>{
 const b=fixture(),p=post(b);p.status='pending';set(b,'polls:'+p.id,{endAt:end});set(b,'lottery',{endAt:end});b.peerReviews=[{id:id(),title:'私密互評',open:true,tasks:[]}];set(b,'peerReview:'+b.peerReviews[0].id,{endAt:end});
 const visible=core.publicBoard(b,student);assert.deepEqual(visible.schedules,{});assert.equal(Object.keys(activityScheduleState(b,co).schedules).length,3);
});
test('RPC saves schedules in the correct board, rejects students and survives a lost Drive reply',()=>{
 const h=harness();h.init();const token=h.session('teacher','teacher@example.test');const root=h.ctx.getBoard(token).value,copy=h.ctx.copyBoard(token,{operationId:id(),title:'時間設定測試',baseVersion:root.version}).value;
 const rpc=(name,...args)=>h.ctx.boardRpc(copy.boardId,name,[token,...args]),input=config({},'posting',{endAt:past});h.failAfterWrite();assert.equal(rpc('setActivitySchedule',input).ok,false);assert.equal(rpc('setActivitySchedule',input).value.saved,true);
 assert.equal(rpc('getActivitySchedules').value.schedules.posting.revision,1);assert.deepEqual(JSON.parse(JSON.stringify(h.ctx.getActivitySchedules(token).value.schedules)),{});
 h.session(student.sub,student.email);rpc('joinClass',copy.joinCode);assert.equal(rpc('setActivitySchedule',input).error.code,'FORBIDDEN');assert.equal(rpc('getActivitySchedules').error.code,'FORBIDDEN');assert.equal(rpc('submitPost',{operationId:id(),title:'逾期',body:'內容',sectionId:rpc('getBoard').value.sections[0].id}).error.code,'ACTIVITY_TIME_CLOSED');
});
test('cloud snapshot and not-modified reads advance deadlines without changing board revision or writing Drive',()=>{
 const h=harness();h.init();const token=h.session('teacher'),cid=id();h.ctx.createWordCloud(token,{operationId:cid,title:'時間同步'});const current=Date.now(),cutoff=new Date(current+30000).toISOString();h.ctx.setActivitySchedule(token,config({},'wordCloud:'+cid,{endAt:cutoff}));
 const first=h.ctx.getWordCloud(token,cid).value;assert.equal(first.open,true);const version=h.ctx.getBoard(token).value.version,dataBefore=h.files.get(h.properties.get('MYPAD_DATA_ID'));
 h.ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[current+31000]));}static now(){return current+31000;}};
 const next=h.ctx.getWordCloud(token,cid,first.revision).value;assert.equal(next.notModified,true);assert.equal(next.open,false);assert.equal(next.timeWindow.status,'ended');assert.equal(h.ctx.getBoard(token,version).value.notModified,true);assert.equal(h.files.get(h.properties.get('MYPAD_DATA_ID')),dataBefore);
});
test('student preview denies scheduling reads and writes before transport',async()=>{
 const calls=[],access=createStudentViewAccess(async name=>calls.push(name));access.set(true);for(const name of ['getActivitySchedules','setActivitySchedule'])await assert.rejects(access.call(name,'token',{}),err('STUDENT_VIEW_READ_ONLY'));assert.deepEqual(calls,[]);
});

async function uiFixture(run){
 const win=new Window();globalThis.document=win.document;globalThis.confirm=()=>true;
 try{document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8');const b=fixture(),storage=new Map();let identity=teacher,current=core.publicBoard(b,teacher),fail=false,tick=null,renders=0;const calls=[];
  const ui=setupActivitySchedules({document,context:()=>({token:identity.sub,identity,board:current}),id,store:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v),remove:k=>storage.delete(k)},api:async(name,token,input)=>{if(name==='getActivitySchedules')return activityScheduleState(b,identity);calls.push(structuredClone(input));setActivitySchedule(b,identity,input);if(fail)throw Error('lost reply');return{saved:true,state:activityScheduleState(b,identity),board:core.publicBoard(b,identity)};},apply:next=>{current=next;},render:()=>renders++,handle(){},setTimer:fn=>{tick=fn;return 1;},clearTimer(){tick=null;}});
  ui.sync();document.querySelector('[data-settings-page="schedule"]').click();await new Promise(r=>setTimeout(r,0));
  await run({win,b,ui,calls,storage,$:key=>document.getElementById(key),switchStudent(){identity=student;current=core.publicBoard(b,student);ui.sync();},fail(value){fail=value;},tick:()=>tick?.(),renders:()=>renders,updateBoard(){current=core.publicBoard(b,identity);}});ui.reset();
 }finally{syncActivityClock(new Date().toISOString());delete globalThis.document;delete globalThis.confirm;await win.happyDOM.abort();}
}
test('teacher form stores seconds, presets and deadline policy; lost replies retry same operation',async()=>uiFixture(async({win,b,ui,calls,$,fail})=>{
 assert.equal($('scheduleKeepComments').checked,true);assert.equal($('scheduleKeepLikes').checked,true);assert.ok($('scheduleTarget').options.length>8);
 $('scheduleStart').value='2026-12-07T09:00:01';$('scheduleEnd').value='2026-12-07T10:00:02';$('scheduleKeepComments').checked=false;fail(true);
 $('scheduleForm').dispatchEvent(new win.Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,0));assert.equal($('scheduleRetry').hidden,false);assert.equal(b.activitySchedules.posting.revision,1);
 fail(false);$('scheduleRetry').click();await new Promise(r=>setTimeout(r,0));assert.deepEqual(calls[0],calls[1]);assert.equal(calls[0].startAt,'2026-12-07T01:00:01.000Z');assert.equal(calls[0].afterDeadline.comments,false);assert.equal($('scheduleRetry').hidden,true);
 $('scheduleClear').click();assert.equal($('scheduleStart').value,'');assert.equal(b.activitySchedules.posting.endAt,'2026-12-07T02:00:02.000Z');
 document.querySelector('[data-duration="5"]').click();assert.equal(Date.parse(inputInstant($('scheduleEnd').value))-Date.parse(inputInstant($('scheduleStart').value)),300000);
}));
test('draft remains during sync; account switch clears teacher-only form; local deadline timer requires no RPC',async()=>uiFixture(async({win,b,ui,$,switchStudent,updateBoard,tick,renders})=>{
 $('scheduleEnd').value='2030-12-07T10:00:02';$('scheduleEnd').dispatchEvent(new win.Event('input'));ui.sync();assert.equal($('scheduleEnd').value,'2030-12-07T10:00:02');
 set(b,'posting',{endAt:end});updateBoard();syncActivityClock(start);tick();const before=renders();syncActivityClock(end);tick();assert.ok(renders()>before);
 switchStudent();assert.equal($('schedulePanel').hidden,true);assert.equal($('scheduleTarget').options.length,0);assert.equal($('scheduleOverview').textContent,'');
}));
