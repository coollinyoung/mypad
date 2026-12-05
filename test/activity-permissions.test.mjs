import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {setupWordCloud} from '../src/word-cloud-client.js';
import {setupLottery} from '../src/lottery-client.js';

function fixture(copied){
 const h=harness();h.init();let token=h.session('teacher'),boardId='',serial=400;
 const op=()=>String(++serial).padStart(64,'0'),ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return r.value;};
 if(copied){const b=ok(h.ctx.getBoard(token));boardId=ok(h.ctx.copyBoard(token,{operationId:op(),title:'活動權限測試',baseVersion:b.version})).boardId;}
 const as=sub=>{token=h.session(sub);};
 const callWith=(session,method,args)=>boardId?h.ctx.boardRpc(boardId,method,[session,...args]):h.ctx[method](session,...args);
 const call=(method,...args)=>callWith(token,method,args),view=()=>ok(call('getBoard'));
 const dataId=boardId?JSON.parse(h.properties.get('MYPAD_BOARD_META_'+boardId)).dataId:h.properties.get('MYPAD_DATA_ID'),raw=()=>JSON.parse(h.files.get(dataId)),code=view().joinCode;
 for(const sub of ['alice','bob']){as(sub);ok(call('joinClass',code));}as('teacher');
 const created={operationId:op(),title:'今天的收穫'},activity=ok(call('createWordCloud',created)).activity;
 const second=ok(call('createWordCloud',{operationId:op(),title:'另一個活動'})).activity;
 for(const sub of ['alice','bob']){as(sub);ok(call('submitWordCloud',{operationId:op(),activityId:activity.id,words:[sub+' 的答案'],baseRevision:0}));}as('teacher');
 const cloud=()=>raw().wordClouds.find(a=>a.id===activity.id);
 const denied=(sub,method,args,error='FORBIDDEN',session)=>{
  as(sub);const files=[...h.files],props=[...h.properties],result=callWith(session||token,method,args);
  assert.equal(result.ok,false,sub+' '+method);assert.equal(result.error.code,error,JSON.stringify(result));
  assert.deepEqual([...h.files],files,'Denied activity action changed Drive data');assert.deepEqual([...h.properties],props,'Denied activity action changed properties');
 };
 const reject=(method,args)=>{
  denied('alice',method,args);denied('bob',method,args);denied('outsider',method,args,/WordCloud/.test(method)?'JOIN_REQUIRED':'FORBIDDEN');denied('alice',method,args,'LOGIN_REQUIRED','invalid-session');
 };
 return{h,op,ok,as,call,view,raw,cloud,activity,second,created,boardId,denied,reject};
}
const spoof={sub:'teacher',ownerSub:'alice',role:'teacher',isOwner:true,identity:{sub:'teacher'}};
for(const copied of [false,true]){
 const route=copied?'copied-board RPC':'original-board RPC';
 test(route+': lottery roster, both draw styles and reset are teacher-only before execution and replay',()=>{
  const s=fixture(copied),beforeClouds=JSON.stringify(s.raw().wordClouds);
  s.reject('getLotteryState',[]);
  const save={operationId:s.op(),baseRevision:0,names:['01 小安','02 小晴','03 小宇'],withoutReplacement:true};
  s.reject('saveLotterySettings',[{...save,...spoof}]);s.as('teacher');s.ok(s.call('saveLotterySettings',save));s.reject('saveLotterySettings',[save]);
  for(const style of ['wheel','ring']){
   s.as('teacher');const input={operationId:s.op(),baseRevision:s.ok(s.call('getLotteryState')).revision,style};
   s.reject('drawLottery',[{...input,...spoof}]);s.as('teacher');const result=s.ok(s.call('drawLottery',input));assert.equal(result.result.style,style);s.reject('drawLottery',[input]);
  }
  s.as('teacher');const reset={operationId:s.op(),baseRevision:s.ok(s.call('getLotteryState')).revision};
  s.reject('resetLotteryRound',[{...reset,...spoof}]);s.as('teacher');const result=s.ok(s.call('resetLotteryRound',reset));assert.equal(result.state.drawCount,0);assert.equal(result.state.history.length,2);s.reject('resetLotteryRound',[reset]);
  s.as('alice');assert.equal(s.view().lottery,undefined);assert.equal(JSON.stringify(s.view()).includes('01 小安'),false);assert.equal(JSON.stringify(s.raw().wordClouds),beforeClouds);
 });
 test(route+': students cannot create, replace a question, open or close activities, including teacher receipts',()=>{
  const s=fixture(copied),answers=JSON.stringify(s.cloud().answers);
  for(const input of [{operationId:s.op(),title:'偽造新活動'},s.created,{...s.created,title:'改寫既有題目',answers:[]}])s.reject('createWordCloud',[{...input,...spoof}]);
  for(const open of [false,true]){
   const input={operationId:s.op(),activityId:s.activity.id,baseRevision:s.cloud().settingsRevision,open};
   s.reject('setWordCloudOpen',[{...input,...spoof,title:'改寫題目',answers:[],clear:true}]);
   s.as('teacher');const result=s.ok(s.call('setWordCloudOpen',input));assert.equal(result.activity.open,open);s.reject('setWordCloudOpen',[input]);
   assert.equal(s.cloud().title,s.created.title);assert.equal(JSON.stringify(s.cloud().answers),answers);
  }
 });
 test(route+': student answers update only their own words and cannot clear, retitle or reopen a cloud',()=>{
  const s=fixture(copied),before=s.cloud(),peer=before.answers.find(a=>a.sub==='bob'),other=s.raw().wordClouds.find(a=>a.id===s.second.id);
  s.as('alice');const input={operationId:s.op(),activityId:s.activity.id,baseRevision:1,words:['更新我的答案'],...spoof,sub:'bob',title:'修改題目',open:false,answers:[],wordClouds:[],clear:true,reset:true,settingsRevision:99};
  const result=s.ok(s.call('submitWordCloud',input));assert.deepEqual(Array.from(result.activity.myWords),input.words);assert.equal(result.activity.participants,2);
  const after=s.cloud();assert.equal(after.title,before.title);assert.equal(after.open,true);assert.equal(after.settingsRevision,before.settingsRevision);assert.deepEqual(after.answers.find(a=>a.sub==='bob'),peer);assert.deepEqual(s.raw().wordClouds.find(a=>a.id===s.second.id),other);
  assert.equal(result.activity.answers,undefined);assert.equal(result.activity.operations,undefined);assert.deepEqual(after.answers.find(a=>a.sub==='alice').words,['更新我的答案']);
  s.denied('alice','submitWordCloud',[{...input,operationId:s.op(),baseRevision:2,words:[]}],'INVALID_INPUT');
  s.denied('outsider','submitWordCloud',[input],'JOIN_REQUIRED');s.denied('alice','submitWordCloud',[input],'LOGIN_REQUIRED','invalid-session');
  s.as('teacher');const closed={operationId:s.op(),activityId:s.activity.id,baseRevision:s.cloud().settingsRevision,open:false};s.ok(s.call('setWordCloudOpen',closed));
  s.denied('alice','submitWordCloud',[{...input,operationId:s.op(),baseRevision:2,open:true,words:['繞過關閉']}],'CLOUD_CLOSED');
  s.as('alice');const disk=[...s.h.files];s.ok(s.call('submitWordCloud',input));assert.deepEqual([...s.h.files],disk);
 });
 test(route+': no callable question-edit, global-clear or private mutation dispatcher bypass exists',()=>{
  const s=fixture(copied);s.as('alice');
  for(const method of ['updateWordCloud','clearWordCloud','resetWordCloud','deleteWordCloud','wordCloudMutation_','lotteryMutation_']){
   const files=[...s.h.files],props=[...s.h.properties],r=s.h.ctx.boardRpc(s.boardId,method,[s.h.session('alice'),{activityId:s.activity.id,answers:[],title:'改題',...spoof}]);
   assert.equal(r.ok,false);assert.equal(r.error.code,copied?'INVALID_INPUT':'BOARD_NOT_FOUND');assert.deepEqual([...s.h.files],files);assert.deepEqual([...s.h.properties],props);
   if(!method.endsWith('_'))assert.equal(typeof s.h.ctx[method],'undefined');
  }
 });
}

const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('student UI offers cloud answers and blocks forced teacher controls',async()=>{
 const s=fixture(false);s.as('alice');const window=new Window();globalThis.document=window.document;globalThis.window=window;
 document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];
 const $=id=>document.getElementById(id);for(const d of document.querySelectorAll('dialog')){d.showModal=function(){this.open=true;};d.close=function(){this.open=false;};}
 window.HTMLCanvasElement.prototype.getContext=()=>({measureText:text=>({width:text.length*25})});
 const state={token:s.h.session('alice'),identity:{sub:'alice'},board:s.view()},calls=[],saved=new Map();
 const api=async(method,token,...args)=>{calls.push(method);const result=s.h.ctx[method](token,...args);if(!result.ok)throw result.error;return result.value;};
 const options={api,context:()=>state,id:s.op,store:{get:k=>saved.get(k),set:(k,v)=>saved.set(k,v),remove:k=>saved.delete(k)},refresh(){},handle(){}};
 const ui=setupWordCloud({...options,polling:{setTimer:()=>1,clearTimer:()=>{}}});ui.sync();$('wordCloudButton').onclick();await tick();$('cloudActivity').value=s.activity.id;$('cloudActivity').onchange();await tick();
 assert.equal($('cloudCreateForm').hidden,true);assert.equal($('cloudToggle').hidden,true);assert.equal($('cloudSubmit').disabled,false);
 const before=[...s.h.files];$('cloudTitleInput').value='學生改題';$('cloudCreateForm').onsubmit({preventDefault(){}});assert.equal(calls.includes('createWordCloud'),false);
 $('cloudToggle').onclick();await tick();assert.equal(calls.includes('setWordCloudOpen'),false);assert.deepEqual([...s.h.files],before);assert.equal(s.cloud().open,true);
 $('cloudWord1').value='介面填答';$('cloudAnswerForm').onsubmit({preventDefault(){}});await tick();assert.deepEqual(s.cloud().answers.find(a=>a.sub==='alice').words,['介面填答']);assert.equal(s.cloud().answers.find(a=>a.sub==='bob').words[0],'bob 的答案');
 setupLottery({...options,context:()=>({...state,role:state.board.role})});await $('lotteryButton').onclick();assert.equal($('lotteryDialog').open,false);assert.equal(calls.includes('getLotteryState'),false);
});
