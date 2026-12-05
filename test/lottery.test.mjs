import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import * as l from '../src/lottery.js';
import {wheelTarget,ringPath,rosterLines} from '../src/lottery-view.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},names=['01 小安','02 小晴','03 小宇'];
const err=code=>e=>e.code===code;
const save={operationId:'lottery-save-000001',baseRevision:0,names,withoutReplacement:true};
function setup(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');l.saveLotterySettings(b,teacher,save);return b;}
function draw(b,extra={}){return{operationId:'lottery-draw-000001',baseRevision:b.lottery.revision,style:'wheel',...extra};}

test('legacy boards start empty and the teacher-only roster is absent from public board data',()=>{
 const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');assert.equal(l.getLotteryState(b,teacher).revision,0);assert.equal(b.lottery,undefined);l.saveLotterySettings(b,teacher,save);assert.equal(JSON.stringify(core.publicBoard(b,student)).includes('小安'),false);assert.equal(core.publicBoard(b,teacher).lottery,undefined);
});
test('students and outsiders cannot read, save, draw or reset the teacher lottery',()=>{
 const b=setup(),before=JSON.stringify(b);for(const identity of [student,{sub:'outsider'}])for(const call of [()=>l.getLotteryState(b,identity),()=>l.saveLotterySettings(b,identity,save),()=>l.drawLottery(b,identity,draw(b),'now'),()=>l.resetLotteryRound(b,identity,draw(b))])assert.throws(call,err('FORBIDDEN'));assert.equal(JSON.stringify(b),before);
});
test('roster accepts 1–250 entries and rejects duplicate, empty, oversized and malformed names',()=>{
 assert.equal(l.normalizeLotteryNames(Array.from({length:250},(_,i)=>String(i))).length,250);assert.deepEqual(l.normalizeLotteryNames([' 1 號 ']),['1 號']);
 for(const bad of [[],Array(251).fill('a'),[null],[''],['a\nb'],['x'.repeat(41)]])assert.throws(()=>l.normalizeLotteryNames(bad),err('INVALID_ROSTER'));
 assert.throws(()=>l.normalizeLotteryNames(['同名',' 同名 ']),err('DUPLICATE_NAME'));assert.deepEqual(rosterLines(' 01 小安\r\n\n 02 小晴 '),names.slice(0,2));
});
test('non-repeating draws exhaust all 250 entries exactly once, then refuse another draw',()=>{
 const b=setup();l.saveLotterySettings(b,teacher,{...save,operationId:'lottery-250-save01',baseRevision:1,names:Array.from({length:250},(_,i)=>(i+1)+' 號')});const selected=new Set();
 for(let i=0;i<250;i++){const r=l.drawLottery(b,teacher,draw(b,{operationId:'draw-operation-'+String(i).padStart(4,'0')}),'now',()=>.5);assert.equal(selected.has(r.result.entryId),false);selected.add(r.result.entryId);}
 assert.equal(selected.size,250);assert.equal(b.lottery.excluded.length,250);assert.equal(b.lottery.drawCount,250);assert.equal(b.lottery.history.length,100);assert.throws(()=>l.drawLottery(b,teacher,draw(b),'now'),err('DRAW_EMPTY'));
});
test('repeat mode permits repeat winners; wheel and ring use the same eligible roster',()=>{
 const b=setup();l.saveLotterySettings(b,teacher,{...save,operationId:'lottery-repeat-001',baseRevision:1,withoutReplacement:false});const a=l.drawLottery(b,teacher,draw(b),'now',()=>0),z=l.drawLottery(b,teacher,draw(b,{operationId:'lottery-draw-000002',style:'ring'}),'now',()=>0);assert.equal(a.result.label,z.result.label);assert.equal(b.lottery.excluded.length,0);assert.equal(l.lotteryCandidates(b.lottery).length,3);
});
test('every random interval selects its matching candidate and ignores caller-provided winner fields',()=>{
 for(let i=0;i<3;i++){const b=setup(),r=l.drawLottery(b,teacher,draw(b,{winnerId:'forged',index:2,label:'forged'}),'now',()=>(i+.5)/3);assert.equal(r.result.label,names[i]);}
 for(const random of [()=>-1,()=>1,()=>NaN,()=>Infinity]){const b=setup(),before=JSON.stringify(b);assert.throws(()=>l.drawLottery(b,teacher,draw(b),'now',random),err('DRAW_FAILED'));assert.equal(JSON.stringify(b),before);}
});
test('draw retries return the saved winner even after another draw or a round reset',()=>{
 const b=setup(),input=draw(b),first=l.drawLottery(b,teacher,input,'now',()=>0);l.drawLottery(b,teacher,draw(b,{operationId:'lottery-draw-000002'}),'later',()=>0);l.resetLotteryRound(b,teacher,{operationId:'lottery-reset-0001',baseRevision:b.lottery.revision});const before=JSON.stringify(b),retry=l.drawLottery(b,teacher,input,'retry',()=>{throw Error('must not reroll');});assert.equal(retry.changed,false);assert.equal(retry.result.entryId,first.result.entryId);assert.equal(JSON.stringify(b),before);assert.throws(()=>l.drawLottery(b,teacher,{...input,style:'ring'},'now'),err('OPERATION_CONFLICT'));
});
test('stale windows cannot draw, replace the roster or reset after a newer operation',()=>{
 const b=setup(),stale=draw(b);l.drawLottery(b,teacher,stale,'now',()=>0);assert.throws(()=>l.drawLottery(b,teacher,{...stale,operationId:'lottery-stale-0001'},'now'),err('LOTTERY_CONFLICT'));assert.throws(()=>l.saveLotterySettings(b,teacher,{...save,baseRevision:1}),err('LOTTERY_CONFLICT'));assert.throws(()=>l.resetLotteryRound(b,teacher,{...stale,operationId:'lottery-reset-0001'}),err('LOTTERY_CONFLICT'));assert.equal(b.lottery.drawCount,1);
});
test('reset and roster changes start a new round, retain history and support safe retries',()=>{
 const b=setup();l.drawLottery(b,teacher,draw(b),'now',()=>0);const input={operationId:'lottery-reset-0001',baseRevision:b.lottery.revision};l.resetLotteryRound(b,teacher,input);assert.equal(l.resetLotteryRound(b,teacher,input).changed,false);assert.equal(l.lotteryCandidates(b.lottery).length,3);assert.equal(b.lottery.drawCount,0);assert.equal(b.lottery.history.length,1);assert.equal(l.getLotteryState(b,teacher).lastResult,null);
 const next={...save,names:['新名單'],operationId:'lottery-save-000002',baseRevision:b.lottery.revision};l.saveLotterySettings(b,teacher,next);assert.equal(l.saveLotterySettings(b,teacher,next).changed,false);assert.equal(b.lottery.round,3);assert.equal(b.lottery.history[0].label,names[0]);assert.throws(()=>l.saveLotterySettings(b,teacher,{...next,names:['不同']}),err('OPERATION_CONFLICT'));
});
test('teacher lottery does not alter posts, votes, moderation mode or public board version',()=>{
 const b=setup(),version=b.version;const p=core.submitPost(b,student,{operationId:'unchanged-post-0001',title:'保留貼文',body:'內容',sectionId:'share'},'now').post;const text=JSON.stringify(p),before=b.version;l.drawLottery(b,teacher,draw(b),'now',()=>0);assert.equal(b.version,before);assert.equal(b.moderationRequired,true);assert.equal(JSON.stringify(p),text);assert.ok(before>version);
});
test('invalid operations, mode, revisions and styles cannot mutate saved data',()=>{
 const b=setup(),before=JSON.stringify(b);for(const extra of [{operationId:'bad'},{baseRevision:-1},{baseRevision:'1'},{style:'other'}])assert.throws(()=>l.drawLottery(b,teacher,draw(b,extra),'now'),err('INVALID_INPUT'));assert.throws(()=>l.saveLotterySettings(b,teacher,{...save,withoutReplacement:'true'}),err('INVALID_INPUT'));assert.equal(JSON.stringify(b),before);
});
test('generated lottery RPC enforces sessions/teacher role and persists real bundle results in Drive',()=>{
 const h=harness();h.init();const token=h.session();h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getLotteryState(token).error.code,'FORBIDDEN');assert.equal(h.ctx.drawLottery(token,{...save,style:'wheel'}).error.code,'FORBIDDEN');assert.equal(h.ctx.saveLotterySettings(token,save).error.code,'FORBIDDEN');assert.equal(h.ctx.resetLotteryRound(token,save).error.code,'FORBIDDEN');assert.equal(h.ctx.getLotteryState('bad').error.code,'LOGIN_REQUIRED');h.session('teacher');assert.equal(h.ctx.saveLotterySettings(token,save).value.saved,true);const result=h.ctx.drawLottery(token,{operationId:'lottery-rpc-draw01',baseRevision:1,style:'ring'});assert.equal(result.value.saved,true);assert.ok(names.includes(result.value.result.label));const saved=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')));assert.equal(saved.lottery.history.length,1);assert.equal(saved.lottery.history[0].style,'ring');h.session('student');assert.equal(h.ctx.getBoard(token).value.lottery,undefined);
});
test('uncertain Drive writes retry one save, one draw and one reset without duplicate outcomes',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.failAfterWrite();assert.equal(h.ctx.saveLotterySettings(token,save).ok,false);assert.equal(h.ctx.saveLotterySettings(token,save).value.state.revision,1);const input={operationId:'lottery-rpc-draw01',baseRevision:1,style:'wheel'};h.failAfterWrite();assert.equal(h.ctx.drawLottery(token,input).ok,false);const fileId=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(fileId));const retry=h.ctx.drawLottery(token,input);assert.equal(retry.value.result.label,saved.lottery.history[0].label);assert.equal(retry.value.state.history.length,1);assert.equal(retry.value.state.revision,2);const reset={operationId:'lottery-rpc-reset1',baseRevision:2};h.failAfterWrite();assert.equal(h.ctx.resetLotteryRound(token,reset).ok,false);assert.equal(h.ctx.resetLotteryRound(token,reset).value.state.round,2);assert.equal(h.ctx.resetLotteryRound(token,reset).value.state.revision,3);
});
test('wheel animation lands at the server winner for 1–250 entries and arbitrary starting angles',()=>{
 for(let count=1;count<=250;count++)for(const index of [0,Math.floor(count/2),count-1])for(const start of [0,58,741]){const target=wheelTarget(start,index,count),pointerAngle=(360-target%360)%360;assert.ok(target>=start+1800);assert.equal(Math.floor((pointerAngle+1e-8)/(360/count)),index);}
});
test('square ring path travels around the perimeter without duplicate corners or center cells',()=>{
 for(let side=3;side<=7;side++){const cells=ringPath(side);assert.equal(cells.length,4*(side-1));assert.equal(new Set(cells.map(c=>c.join(','))).size,cells.length);cells.forEach(([x,y],i)=>{assert.ok(x===0||y===0||x===side-1||y===side-1);const next=cells[(i+1)%cells.length];assert.equal(Math.abs(x-next[0])+Math.abs(y-next[1]),1);});}
});
