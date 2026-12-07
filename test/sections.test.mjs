import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'};
const input={operationId:'section-operation-0001',name:'學習成果'};
const err=code=>e=>e.code===code;
function setup(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');return b;}

test('teacher appends a section without changing existing sections or posts; all members see it',()=>{
 const b=setup(),before=structuredClone(b.sections),version=b.version;const r=core.addSection(b,teacher,input);assert.equal(r.changed,true);assert.deepEqual(b.sections.slice(0,3),before);assert.equal(b.sections.at(-1).name,'學習成果');assert.equal(b.version,version+1);assert.equal(core.publicBoard(b,student).sections.at(-1).id,r.section.id);assert.equal(b.posts.length,0);
});
test('student and nonmember cannot create sections even when posting is unrestricted',()=>{
 const b=setup();core.setModeration(b,teacher,false,1);const before=JSON.stringify(b);for(const who of [student,{sub:'outsider'}])assert.throws(()=>core.addSection(b,who,input),err('FORBIDDEN'));assert.equal(JSON.stringify(b),before);
});
test('saved retries do not duplicate sections; changed payloads and duplicate names are rejected',()=>{
 const b=setup();core.addSection(b,teacher,input);const version=b.version;assert.equal(core.addSection(b,teacher,{...input,name:' 學習成果 '}).changed,false);assert.equal(b.version,version);assert.throws(()=>core.addSection(b,teacher,{...input,name:'其他欄位'}),err('OPERATION_CONFLICT'));assert.throws(()=>core.addSection(b,teacher,{...input,operationId:'section-operation-0002'}),err('SECTION_EXISTS'));assert.equal(b.sections.length,4);
});
test('section names are bounded and required, and names/operation IDs are validated before changes',()=>{
 const b=setup(),before=JSON.stringify(b);for(const name of [null,'','   ','x'.repeat(81),'一\n二','一\x00二'])assert.throws(()=>core.addSection(b,teacher,{...input,name}),err('INVALID_INPUT'));assert.throws(()=>core.addSection(b,teacher,{...input,operationId:'bad'}),err('INVALID_INPUT'));assert.equal(JSON.stringify(b),before);
});
test('appends from separate teacher windows preserve order and existing content',()=>{
 const b=setup();core.submitPost(b,student,{operationId:'existing-post-000001',title:'作品',body:'內容',sectionId:'share'},'now');const posts=JSON.stringify(b.posts);core.addSection(b,teacher,input);core.addSection(b,teacher,{operationId:'section-operation-0002',name:'第二組'});assert.deepEqual(b.sections.slice(-2).map(s=>s.name),['學習成果','第二組']);assert.equal(JSON.stringify(b.posts),posts);
});
test('new sections accept student posts with current review/lock policies',()=>{
 const b=setup(),section=core.addSection(b,teacher,input).section,post={operationId:'new-column-post-0001',title:'新欄作品',body:'分享內容',sectionId:section.id};assert.equal(core.submitPost(b,student,post,'now').post.status,'pending');core.setModeration(b,teacher,false,1);assert.equal(core.submitPost(b,student,{...post,operationId:'new-column-post-0002'},'now').post.status,'published');core.setLocked(b,teacher,true);assert.throws(()=>core.submitPost(b,student,{...post,operationId:'new-column-post-0003'},'now'),err('BOARD_LOCKED'));assert.equal(core.addSection(b,teacher,{operationId:'section-operation-0003',name:'老師補充'}).changed,true);
});
test('section limit is enforced while allowing a saved request retry at the limit',()=>{
 const b=setup();let last;for(let i=3;i<50;i++){last={operationId:'section-limit-'+String(i).padStart(4,'0'),name:'欄位 '+i};core.addSection(b,teacher,last);}assert.equal(b.sections.length,50);assert.equal(core.addSection(b,teacher,last).changed,false);assert.throws(()=>core.addSection(b,teacher,input),err('SECTION_LIMIT'));
});
test('generated Apps Script RPC persists sections, rejects students and retries uncertain writes safely',()=>{
 const h=harness();h.init();const token=h.session('teacher');assert.equal(h.ctx.addSection('bad',input).error.code,'LOGIN_REQUIRED');h.failAfterWrite();assert.equal(h.ctx.addSection(token,input).ok,false);const fileId=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(fileId));const retry=h.ctx.addSection(token,input);assert.equal(retry.value.saved,true);assert.equal(JSON.parse(h.files.get(fileId)).version,saved.version);assert.equal(JSON.parse(h.files.get(fileId)).sections.length,4);h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.addSection(token,{...input,operationId:'section-student-0001'}).error.code,'FORBIDDEN');assert.equal(h.ctx.getBoard(token).value.sections.at(-1).name,'學習成果');assert.equal(h.ctx.submitPost(token,{operationId:'rpc-column-post-0001',title:'作品',body:'內容',sectionId:retry.value.section.id}).value.saved,true);
});

// 不依賴下一輪背景更新，直接使用新增回應的版號完成更名及排序。
test('add response carries the saved board revision for immediate rename and reorder',()=>{
 const h=harness();h.init();const token=h.session('teacher');
 const added=h.ctx.addSection(token,input);assert.equal(added.ok,true);
 const {section,board}=added.value;assert.equal(board.sections.at(-1).id,section.id);
 assert.equal(board.version,added.value.version);
 assert.equal(board.sectionsRevision,h.ctx.getBoard(token).value.sectionsRevision);
 const renamed=h.ctx.manageSection(token,{operationId:'rename-new-section-001',action:'rename',sectionId:section.id,name:'立即更名',baseRevision:board.sectionsRevision});
 assert.equal(renamed.ok,true);assert.equal(renamed.value.board.sections.at(-1).name,'立即更名');
 const order=renamed.value.board.sections.map(s=>s.id).reverse();
 const moved=h.ctx.manageSection(token,{operationId:'move-new-section-0001',action:'reorder',order,baseRevision:renamed.value.board.sectionsRevision});
 assert.equal(moved.ok,true);assert.deepEqual(Array.from(moved.value.board.sections,s=>s.id),order);
 assert.equal(h.ctx.getBoard(token).value.sections[0].name,'立即更名');
});
