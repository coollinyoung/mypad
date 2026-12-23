import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import * as core from '../src/core.js';
import {manageGroups,groupRoster} from '../src/groups.js';
import {createStudentLab} from '../src/student-lab.js';
const id=()=>randomBytes(32).toString('hex');
const teacher={sub:'teacher',name:'教師'}, person={sub:'real',name:'已加入'};
const fresh=()=>core.createBoard(teacher,new Date().toISOString());
const options=(baseRevision=1,sectionsRevision=1)=>({action:'practiceSections',count:3,method:'sequential',joinedCount:0,createSections:true,baseRevision,sectionsRevision,operationId:id()});

test('OPS-02 補齊三組與正式投稿權限，重送及重做不重複',()=>{
 const board=fresh();
 core.joinBoard(board,person,new Date().toISOString());
 const before=board.sections.length;
 const input=options();
 assert.throws(()=>manageGroups(board,person,input));
 manageGroups(board,teacher,input);
 assert.equal(manageGroups(board,teacher,input).changed,false);
 manageGroups(board,teacher,options(2,2));
 assert.equal(board.sections.length,before+3);
 assert.equal(new Set(board.sections.slice(-3).map(s=>s.postingGroupId)).size,3);
 assert.deepEqual(board.studentGroups.assignments,[]);
 assert.equal(board.members.filter(m=>m.sub.startsWith('practice')).length,0);
});
test('OPS-02 超過欄位上限、過期和異常參數都不部分寫入',()=>{
 const b=fresh();
 b.sections=Array.from({length:49},(_,i)=>({id:'s'+i,name:'欄位'+i}));
 const before=JSON.stringify(b);
 for(const args of [options(),options(1,33),{...options(),count:13},{...options(),joinedCount:1}])
   assert.throws(()=>manageGroups(b,teacher,args));
 assert.equal(JSON.stringify(b),before);
});
test('OPS-02 試教的 12 人分成三組，只有自己的專屬欄可以投稿',async()=>{
 const b=fresh(),studentView=()=>core.publicStudentBoard(b,teacher);
 const state={identity:teacher,board:core.publicBoard(b,teacher),token:'teacher'};
 const lab=createStudentLab(()=>assert.fail('不應送出試教學生資料'));
 const roster=lab.openGroups(state,studentView());
 const input=options();
 manageGroups(b,teacher,input);
 state.board=core.publicBoard(b,teacher);
 const data=lab.assignSections(state,studentView(),groupRoster(b,teacher).groups,
   {...input,action:'auto',baseRevision:roster.revision,joinedCount:12});
 assert.deepEqual(data.roster.groups.map(g=>data.roster.students.filter(s=>s.groupId===g.id).length),[4,4,4]);
 const columns=b.sections.filter(s=>s.postingGroupId);
 for(let i=0;i<12;i++){
   lab.enter(state,i,undefined,studentView());
   const post=k=>lab.call('submitPost',state.token,{title:'試教',body:'答案',sectionId:columns[k].id,operationId:id()});
   assert.ok((await post(Math.floor(i/4))).saved);
   await assert.rejects(async()=>post((Math.floor(i/4)+1)%3));
   lab.leave(state);
 }
 assert.equal(b.posts.length,0);
});
test('OPS-02 未勾選時分組只留在分頁',()=>{
 const b=fresh(),state={identity:teacher,board:core.publicBoard(b,teacher),token:'teacher'};
 const lab=createStudentLab(()=>assert.fail());
 const before=JSON.stringify(b);
 lab.openGroups(state,core.publicStudentBoard(b,teacher));
 lab.updateGroups(state,{...options(),action:'auto',joinedCount:12,createSections:false});
 assert.equal(JSON.stringify(b),before);
});
