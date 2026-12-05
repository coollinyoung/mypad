import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import * as cloud from '../src/word-cloud.js';
import {createStudentViewAccess} from '../src/student-view.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'Teacher'},student={sub:'student',name:'Student'},err=code=>e=>e.code===code,id=n=>n.toString(16).padStart(64,'0');
function fixture(){
 const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');
 for(const [n,who,status] of [[1,teacher,'published'],[2,teacher,'pending'],[3,teacher,'rejected'],[4,student,'pending'],[5,student,'published'],[6,teacher,'published']]){
  const p=core.submitPost(b,who,{operationId:id(n),title:'post '+n,body:'body',sectionId:'share'},'now').post;p.status=status;if(n===6)p.deletedAt='later';
 }
 const p=b.posts[0];p.poll={revision:1,options:[{id:'option',label:'Yes'}],votes:[{sub:'teacher',optionId:'option',revision:1}]};
 p.likes=[{sub:'teacher',liked:true,revision:1}];p.comments=[{id:'comment',body:'hello',authorSub:'teacher',authorName:'Teacher',revision:1,likes:p.likes},{id:'deleted',body:'secret',authorSub:'teacher',deletedAt:'later'}];
 cloud.createWordCloud(b,teacher,{operationId:id(20),title:'Question'},'now');cloud.submitWordCloud(b,teacher,{operationId:id(21),activityId:id(20),words:['hello'],baseRevision:0},'now');return b;
}
test('student preview excludes all unpublished content, own trash and private management flags without changing the board',()=>{
 const b=fixture(),before=JSON.stringify(b),view=core.publicStudentBoard(b,teacher);
 assert.equal(view.role,'student');assert.equal(view.studentView,true);assert.deepEqual(view.posts.map(p=>p.id),[id(1),id(5)]);
 assert.ok(view.posts.every(p=>!p.isMine));assert.deepEqual(view.trash,[]);assert.deepEqual(view.deletedSections,[]);assert.equal(view.memberCount,1);
 assert.equal(view.joinCode,undefined);assert.equal(view.driveUrl,undefined);assert.equal(JSON.stringify(b),before);
 assert.equal(core.publicBoard(b,teacher).role,'teacher');assert.equal(core.publicBoard(b,teacher).posts.length,5);
});
test('preview keeps published discussions and vote totals, removing teacher choices and comment privileges',()=>{
 const p=core.publicStudentBoard(fixture(),teacher).posts[0];assert.equal(p.poll.total,1);assert.equal(p.poll.options[0].count,1);assert.equal(p.poll.myOptionId,null);
 assert.equal(p.responses.likeCount,1);assert.equal(p.responses.liked,false);assert.equal(p.responses.comments[0].isMine,false);assert.equal(p.responses.comments[0].canManage,false);assert.equal(p.responses.comments[0].liked,false);assert.deepEqual(p.responses.deletedComments,[]);
});
test('word cloud preview aggregates answers without restoring the teachers answer as a student',()=>{
 const b=fixture(),view=cloud.publicStudentWordCloud(b,teacher,id(20));assert.equal(view.participants,1);assert.equal(view.terms[0].count,1);assert.deepEqual(view.myWords,[]);assert.equal(view.myRevision,0);assert.deepEqual(cloud.publicWordCloud(b,teacher,id(20)).myWords,['hello']);
});
test('students cannot request teacher preview projections',()=>{
 const b=fixture();assert.throws(()=>core.publicStudentBoard(b,student),err('FORBIDDEN'));assert.throws(()=>cloud.publicStudentWordCloud(b,student,id(20)),err('FORBIDDEN'));
});
test('RPC checks teacher authorization even for unchanged versions and does not expose teacher-only fields',()=>{
 const h=harness();h.init();const token=h.session('teacher'),b=fixture(),key=h.properties.get('MYPAD_DATA_ID');h.files.set(key,JSON.stringify(b));
 const before=h.files.get(key),view=h.ctx.getStudentBoard(token).value;assert.equal(view.studentView,true);assert.equal(view.joinCode,undefined);assert.equal(view.driveUrl,undefined);
 assert.equal(h.ctx.getStudentBoard(token,b.version).value.notModified,true);assert.equal(h.ctx.getStudentWordCloud(token,id(20)).value.myWords.length,0);assert.equal(h.files.get(key),before);
 h.session('student');assert.equal(h.ctx.getStudentBoard(token,b.version).error.code,'FORBIDDEN');assert.equal(h.ctx.getStudentWordCloud(token,id(20),b.wordClouds[0].revision).error.code,'FORBIDDEN');
 h.session('unknown');assert.equal(h.ctx.getStudentBoard(token).ok,false);
});
test('mode switching routes reads without replacing the Google session and restores normal methods',async()=>{
 const calls=[],a=createStudentViewAccess(async(...v)=>{calls.push(v);return {};});
 await a.call('getBoard','same-token');a.set(true);await a.call('getBoard','same-token');await a.call('getWordCloud','same-token','activity');a.set(false);await a.call('getBoard','same-token');
 assert.deepEqual(calls.map(c=>c[0]),['getBoard','getStudentBoard','getStudentWordCloud','getBoard']);assert.ok(calls.every(c=>c[1]==='same-token'));
});
test('preview rejects every mutation and unknown RPC before sending, but permits visible attachment reads',async()=>{
 const calls=[],a=createStudentViewAccess(async(...v)=>calls.push(v));a.set(true);
 for(const name of ['submitPost','setPostLike','addComment','castVote','submitWordCloud','setBoardAppearance','regenerateJoinCode','copyItem','exportBoard','getLotteryState','futureMutation'])await assert.rejects(a.call(name,'token'),err('STUDENT_VIEW_READ_ONLY'));
 assert.equal(calls.length,0);await a.call('getAttachment','token','post','asset');assert.equal(calls.length,1);
});
test('cannot switch during a pending write; switching is available again after failure',async()=>{
 let reject;const a=createStudentViewAccess(()=>new Promise((_,r)=>reject=r)),write=a.call('addComment');assert.equal(a.busy,true);assert.throws(()=>a.set(true),err('VIEW_BUSY'));reject(Error('offline'));await assert.rejects(write);assert.equal(a.busy,false);a.set(true);assert.equal(a.active,true);
});
test('late reads from the previous mode are discarded; failed preview reads can return to teacher mode',async()=>{
 let finish;const a=createStudentViewAccess(()=>new Promise(r=>finish=r)),read=a.call('getBoard');a.set(true);finish({role:'teacher'});await assert.rejects(read,err('VIEW_CHANGED'));
 const b=createStudentViewAccess(async()=>{throw Error('offline');});b.set(true);await assert.rejects(b.call('getBoard'));b.set(false);assert.equal(b.active,false);
});
test('logout reset clears preview state and invalidates pending reads',async()=>{
 let finish;const a=createStudentViewAccess(()=>new Promise(r=>finish=r));a.set(true);const read=a.call('getBoard');a.reset();finish({role:'student'});await assert.rejects(read,err('VIEW_CHANGED'));assert.equal(a.active,false);
});
