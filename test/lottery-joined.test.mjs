import test from 'node:test';
import assert from 'node:assert/strict';
import {createBoard,joinBoard,publicBoard} from '../src/core.js';
import {getLotteryState,saveLotterySettings,drawLottery,normalizeLotteryNames} from '../src/lottery.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'授課老師',email:'teacher@example.test'};
test('joined lottery roster excludes teachers, removed and unjoined Classroom pupils without changing saved state',()=>{
 const b=createBoard(teacher,'now');
 b.coTeachers=[{email:'co@example.test'}];
 b.members=[{...teacher,status:'active'},{sub:'co',email:'co@example.test',name:'協同',status:'active'},
 {sub:'a',name:'小安',status:'active'},{sub:'b',name:'小安',status:'active'},
 {sub:'removed',name:'已移除',status:'removed'},{sub:'a',name:'重複身分',status:'active'}];
 b.classroomRoster={students:[{name:'尚未加入',email:'pending@example.test'}]};
 const before=JSON.stringify(b),state=getLotteryState(b,teacher);
 assert.deepEqual(state.joinedNames,['小安','小安（名單 2）']);
 assert.deepEqual(normalizeLotteryNames(state.joinedNames),state.joinedNames);
 assert.equal(JSON.stringify(b),before);assert.equal(b.lottery,undefined);
 assert.equal(publicBoard(b,{sub:'a'}).joinedNames,undefined);
 assert.throws(()=>getLotteryState(b,{sub:'a'}),e=>e.code==='FORBIDDEN');
 assert.equal(getLotteryState(b,{sub:'co',email:'co@example.test'}).joinedNames.length,2);
});
test('joined names stay valid for 250 same-name, long, control-character and missing-name students',()=>{
 const b=createBoard(teacher,'now');
 for(let i=0;i<250;i++)joinBoard(b,{sub:'s'+i,name:i===0?'':i===1?'甲\n乙':('同'.repeat(70))},'now');
 const names=getLotteryState(b,teacher).joinedNames;
 assert.equal(normalizeLotteryNames(names).length,250);assert.equal(new Set(names).size,250);
 assert.equal(names[0],'未命名學生');assert.equal(names[1],'甲 乙');
});
test('membership refresh preserves custom lottery entries, exclusions, history and independent courses',()=>{
 const b=createBoard(teacher,'now'),other=createBoard(teacher,'now');
 joinBoard(b,{sub:'a',name:'學生甲'},'now');joinBoard(other,{sub:'z',name:'另班學生'},'now');
 saveLotterySettings(b,teacher,{operationId:'save-lottery-joined-01',baseRevision:0,names:['自訂一','自訂二'],withoutReplacement:true});
 drawLottery(b,teacher,{operationId:'draw-lottery-joined-01',baseRevision:1,style:'wheel'},'now',()=>0);
 const old=JSON.stringify(b.lottery);
 joinBoard(b,{sub:'b',name:'學生乙'},'now');
 assert.deepEqual(getLotteryState(b,teacher).joinedNames,['學生甲','學生乙']);assert.equal(JSON.stringify(b.lottery),old);
 assert.deepEqual(getLotteryState(other,teacher).joinedNames,['另班學生']);
});
test('cloud generated RPC returns persisted membership after join, keeps roster teacher-only and refreshes it',()=>{
 const h=harness();h.init();const token=h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));
 assert.equal(h.ctx.getLotteryState(token).error.code,'FORBIDDEN');
 h.session('teacher');const state=h.ctx.getLotteryState(token);assert.equal(state.ok,true);assert.equal(state.value.joinedNames.length,1);
 const before=[...h.files];h.ctx.getLotteryState(token);assert.deepEqual([...h.files],before);
 h.session('student2','second@example.test');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));h.session('teacher');
 assert.equal(h.ctx.getLotteryState(token).value.joinedNames.length,2);
});
