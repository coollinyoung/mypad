import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import * as cloud from '../src/word-cloud.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher'},student={sub:'student'},peer={sub:'peer'},id=n=>n.toString(16).padStart(64,'0'),error=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'now');c.joinBoard(b,student,'now');c.joinBoard(b,peer,'now');cloud.createWordCloud(b,teacher,{operationId:id(1),title:'原題目'},'now');cloud.createWordCloud(b,teacher,{operationId:id(2),title:'另一活動'},'now');for(const [n,who]of [[3,student],[4,peer],[5,teacher]])cloud.submitWordCloud(b,who,{activityId:id(1),operationId:id(n),words:['合作',who.sub],baseRevision:0},'now');return b;}
const rename=(a,extra={})=>({activityId:a.id,operationId:id(10),baseRevision:a.settingsRevision,title:'新題目',...extra});
const clear=(a,extra={})=>({activityId:a.id,operationId:id(11),baseRevision:a.revision,confirm:true,...extra});

test('rename retains every answer, aggregate, open state, ID and other activity, including concurrent answers',()=>{
 const b=setup(),a=b.wordClouds[0],request=rename(a),before=structuredClone(a),other=JSON.stringify(b.wordClouds[1]);
 cloud.submitWordCloud(b,student,{activityId:a.id,operationId:id(6),baseRevision:1,words:['更新答案']},'later');const answers=JSON.stringify(a.answers),terms=cloud.publicWordCloud(b,student,a.id).terms;
 cloud.updateWordCloudTitle(b,teacher,request);assert.equal(a.title,'新題目');assert.equal(a.id,before.id);assert.equal(a.open,before.open);assert.equal(JSON.stringify(a.answers),answers);assert.deepEqual(cloud.publicWordCloud(b,student,a.id).terms,terms);assert.equal(JSON.stringify(b.wordClouds[1]),other);
 assert.equal(cloud.createWordCloud(b,teacher,{operationId:id(1),title:'原題目'}).changed,false);assert.equal(a.title,'新題目');
 const saved=JSON.stringify(b);assert.equal(cloud.updateWordCloudTitle(b,teacher,request).changed,false);assert.equal(JSON.stringify(b),saved);
 assert.throws(()=>cloud.updateWordCloudTitle(b,teacher,rename(a,{operationId:id(12),baseRevision:1})),error('CLOUD_CONFLICT'));
});
test('clear removes selected activity answers including teacher, preserves title/state/other activity, resets counts',()=>{
 for(const open of [true,false]){const b=setup(),a=b.wordClouds[0];a.open=open;const other=JSON.stringify(b.wordClouds[1]),title=a.title;
  cloud.clearWordCloudResults(b,teacher,clear(a));const view=cloud.publicWordCloud(b,student,a.id);
  assert.equal(a.open,open);assert.equal(a.title,title);assert.equal(view.participants,0);assert.deepEqual(view.terms,[]);assert.deepEqual(view.myWords,[]);assert.equal(view.myRevision,0);assert.equal(view.answerEpoch,2);assert.equal(JSON.stringify(b.wordClouds[1]),other);
 }
});
test('clear requires explicit confirmation and rejects any answers or settings received since confirmation',()=>{
 for(const confirm of [undefined,false,'true',1]){const b=setup(),a=b.wordClouds[0],before=JSON.stringify(b);assert.throws(()=>cloud.clearWordCloudResults(b,teacher,clear(a,{confirm})),error('INVALID_INPUT'));assert.equal(JSON.stringify(b),before);}
 for(const change of ['answer','title','toggle']){const b=setup(),a=b.wordClouds[0],request=clear(a);if(change==='answer')cloud.submitWordCloud(b,student,{activityId:a.id,operationId:id(7),words:['新答案'],baseRevision:1},'later');if(change==='title')cloud.updateWordCloudTitle(b,teacher,rename(a));if(change==='toggle')cloud.setWordCloudOpen(b,teacher,{activityId:a.id,operationId:id(8),open:false,baseRevision:1});const saved=JSON.stringify(b);assert.throws(()=>cloud.clearWordCloudResults(b,teacher,request),error('CLOUD_CONFLICT'));assert.equal(JSON.stringify(b),saved);}
});
test('a clear retry never erases new answers, and pre-clear clients cannot resurrect deleted answers',()=>{
 const b=setup(),a=b.wordClouds[0],request=clear(a);cloud.clearWordCloudResults(b,teacher,request);
 for(const baseRevision of [0,1])for(const answerEpoch of [undefined,1]){const before=JSON.stringify(b);assert.throws(()=>cloud.submitWordCloud(b,student,{activityId:a.id,operationId:id(3),words:['舊答案'],baseRevision,answerEpoch},'later'),error('CLOUD_RESET'));assert.equal(JSON.stringify(b),before);}
 cloud.submitWordCloud(b,student,{activityId:a.id,operationId:id(15),words:['新一輪'],baseRevision:0,answerEpoch:2},'later');const saved=JSON.stringify(b);assert.equal(cloud.clearWordCloudResults(b,teacher,request).changed,false);assert.equal(JSON.stringify(b),saved);
 for(let i=0;i<9;i++)cloud.updateWordCloudTitle(b,teacher,rename(a,{operationId:id(20+i),title:'題目 '+i}));const latest=JSON.stringify(b);assert.throws(()=>cloud.clearWordCloudResults(b,teacher,request),error('CLOUD_CONFLICT'));assert.equal(JSON.stringify(b),latest);
});
test('management always checks teacher identity before receipt replay and validates question text',()=>{
 const b=setup(),a=b.wordClouds[0];for(const [method,input]of [['updateWordCloudTitle',rename(a)],['clearWordCloudResults',clear(a)]])for(const who of [student,peer,{sub:'outsider'}]){const before=JSON.stringify(b);assert.throws(()=>cloud[method](b,who,{...input,role:'teacher',identity:teacher,ownerSub:who.sub}),error(who.sub==='outsider'?'JOIN_REQUIRED':'FORBIDDEN'));assert.equal(JSON.stringify(b),before);}
 for(const title of ['',null,'x'.repeat(121),'題目\n換行'])assert.throws(()=>cloud.updateWordCloudTitle(b,teacher,rename(a,{title})),error('INVALID_INPUT'));
});
for(const copied of [false,true])test((copied?'copied':'original')+' generated RPC persists management, rejects students and safely retries lost acknowledgements',()=>{
 const h=harness();h.init();let token=h.session('teacher'),bid='',seq=100;const op=()=>id(++seq),ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return r.value;};
 if(copied)bid=ok(h.ctx.copyBoard(token,{operationId:op(),title:'管理測試',baseVersion:ok(h.ctx.getBoard(token)).version})).boardId;
 const call=(method,...args)=>bid?h.ctx.boardRpc(bid,method,[token,...args]):h.ctx[method](token,...args);
 const code=ok(call('getBoard')).joinCode,activity=ok(call('createWordCloud',{operationId:op(),title:'測試題目'})).activity;token=h.session('student');ok(call('joinClass',code));ok(call('submitWordCloud',{activityId:activity.id,operationId:op(),words:['作品'],baseRevision:0}));
 for(const method of ['updateWordCloudTitle','clearWordCloudResults']){
  token=h.session('teacher');const a=ok(call('getWordCloud',activity.id)),request=method==='updateWordCloudTitle'?{...rename(a),operationId:op()}:{...clear(a),operationId:op()};
  token=h.session('student');const files=[...h.files],props=[...h.properties];assert.equal(call(method,{...request,role:'teacher',identity:{sub:'teacher'}}).error.code,'FORBIDDEN');assert.deepEqual([...h.files],files);assert.deepEqual([...h.properties],props);
  token=h.session('teacher');h.failAfterWrite();assert.equal(call(method,request).ok,false);const saved=[...h.files];ok(call(method,request));assert.deepEqual([...h.files],saved);
  token=h.session('student');assert.equal(call(method,request).error.code,'FORBIDDEN');assert.deepEqual([...h.files],saved);
 }
 const a=ok(call('getWordCloud',activity.id));assert.equal(a.title,'新題目');assert.equal(a.participants,0);assert.equal(a.answerEpoch,2);
 assert.equal(call('submitWordCloud',{activityId:a.id,operationId:op(),words:['舊頁面'],baseRevision:0}).error.code,'CLOUD_RESET');
 ok(call('submitWordCloud',{activityId:a.id,operationId:op(),words:['重新填答'],baseRevision:0,answerEpoch:2}));assert.equal(ok(call('getWordCloud',a.id)).participants,1);
});
