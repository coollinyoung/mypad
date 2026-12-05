import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'};
const error=code=>e=>e.code===code;
let serial=0;
function setup(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');return b;}
const input=(b,action,fields={})=>({action,operationId:'section-change-'+String(++serial).padStart(8,'0'),baseRevision:core.sectionsRevision(b),...fields});
const run=(b,action,fields={})=>core.manageSection(b,teacher,input(b,action,fields),'later');

test('renames preserve section identity and posts; students see the new label',()=>{
 const b=setup(),version=b.version,sections=b.sections.map(s=>s.id);
 run(b,'rename',{sectionId:'share',name:' 成果分享 '});
 assert.equal(b.sections[1].name,'成果分享');assert.deepEqual(b.sections.map(s=>s.id),sections);
 assert.equal(b.version,version+1);assert.equal(core.sectionsRevision(b),2);
 assert.equal(core.publicBoard(b,student).sections[1].name,'成果分享');
});
test('section management rejects students and nonmembers for every action without mutation',()=>{
 const b=setup(),before=JSON.stringify(b);
 for(const who of [student,{sub:'outsider'}])for(const action of ['rename','reorder','delete','restore'])assert.throws(()=>core.manageSection(b,who,input(b,action),'later'),error('FORBIDDEN'));
 assert.equal(JSON.stringify(b),before);
});
test('invalid names and duplicate names do not change the board',()=>{
 const b=setup(),before=JSON.stringify(b);
 for(const name of ['',null,'x'.repeat(81),'一\n二','一\x00二'])assert.throws(()=>run(b,'rename',{sectionId:'share',name}),error('INVALID_INPUT'));
 assert.throws(()=>run(b,'rename',{sectionId:'share',name:b.sections[0].name}),error('SECTION_EXISTS'));
 assert.equal(JSON.stringify(b),before);
});
test('rename retries are idempotent, changed payloads and stale windows cannot overwrite',()=>{
 const b=setup(),request=input(b,'rename',{sectionId:'share',name:'新名稱'}),old=input(b,'rename',{sectionId:'share',name:'舊視窗'});
 core.manageSection(b,teacher,request,'now');const before=JSON.stringify(b);
 assert.equal(core.manageSection(b,teacher,request,'now').changed,false);
 assert.throws(()=>core.manageSection(b,teacher,{...request,name:'不同內容'},'now'),error('OPERATION_CONFLICT'));
 assert.throws(()=>core.manageSection(b,teacher,old,'now'),error('SECTION_CONFLICT'));assert.equal(JSON.stringify(b),before);
});
test('reorder requires an exact permutation, preserves contents and detects concurrent additions',()=>{
 const b=setup(),before=JSON.stringify(b);
 for(const order of [['notice','share'],['notice','notice','question'],['notice','share','missing']])assert.throws(()=>run(b,'reorder',{order}),error('INVALID_INPUT'));
 assert.equal(JSON.stringify(b),before);run(b,'reorder',{order:['question','notice','share']});assert.deepEqual(b.sections.map(s=>s.id),['question','notice','share']);
 const request=input(b,'reorder',{order:['share','question','notice']});core.addSection(b,teacher,{operationId:'added-section-00001',name:'新增'});
 assert.throws(()=>core.manageSection(b,teacher,request,'now'),error('SECTION_CONFLICT'));assert.equal(b.sections.length,4);
});
test('delete moves every post including hidden/trash and preserves authors, votes, assets and status',()=>{
 const b=setup();
 b.posts=['published','pending','rejected','published'].map((status,i)=>({id:'post'+i,sectionId:'share',status,authorSub:'student',title:'作品',body:'內容',revision:4,...(i===3?{deletedAt:'yesterday'}:{}),attachments:[{id:'file'}],poll:{options:[],votes:[{sub:'student',optionId:'one'}]}}));
 const before=structuredClone(b.posts);
 run(b,'delete',{sectionId:'share',targetId:'notice'});
 for(let i=0;i<4;i++)assert.deepEqual(b.posts[i],{...before[i],sectionId:'notice',revision:5});
 assert.equal(b.sections.some(s=>s.id==='share'),false);assert.equal(b.deletedSections[0].id,'share');
 assert.equal(core.publicBoard(b,student).deletedSections.length,0);assert.equal(core.publicBoard(b,teacher).deletedSections.length,1);
 assert.equal('sectionOperations' in core.publicBoard(b,teacher),false);
});
test('new submissions before deletion move too, and stale authors cannot overwrite moved content',()=>{
 const b=setup(),request=input(b,'delete',{sectionId:'share',targetId:'notice'}),postInput={operationId:'student-post-00001',title:'作品',body:'內容',sectionId:'share'};
 const p=core.submitPost(b,student,postInput,'now').post,revision=core.postRevision(p);
 core.manageSection(b,teacher,request,'now');assert.equal(p.sectionId,'notice');
 assert.throws(()=>core.updatePost(b,student,{...postInput,operationId:'student-edit-00001',postId:p.id,baseRevision:revision,sectionId:'notice'},'now'),error('POST_CONFLICT'));
 assert.throws(()=>core.submitPost(b,student,{...postInput,operationId:'student-post-00002'},'now'),error('INVALID_INPUT'));
});
test('delete refuses last section and invalid destinations before any mutation',()=>{
 const b=setup(),before=JSON.stringify(b);
 for(const targetId of ['share','missing',null])assert.throws(()=>run(b,'delete',{sectionId:'share',targetId}),error('INVALID_INPUT'));
 assert.equal(JSON.stringify(b),before);run(b,'delete',{sectionId:'share',targetId:'notice'});run(b,'delete',{sectionId:'question',targetId:'notice'});
 const one=JSON.stringify(b);assert.throws(()=>run(b,'delete',{sectionId:'notice',targetId:'question'}),error('LAST_SECTION'));assert.equal(JSON.stringify(b),one);
});
test('restoration uses the original ID/position and does not move works back',()=>{
 const b=setup();b.posts=[{id:'p',sectionId:'share',revision:1,status:'published'}];run(b,'delete',{sectionId:'share',targetId:'notice'});
 run(b,'restore',{sectionId:'share',name:'還原的分享'});assert.deepEqual(b.sections.map(s=>s.id),['notice','share','question']);assert.equal(b.sections[1].name,'還原的分享');assert.equal(b.posts[0].sectionId,'notice');assert.equal(b.deletedSections.length,0);
});
test('restore enforces uniqueness and capacity, and old delete retries never delete restored columns',()=>{
 const b=setup(),request=input(b,'delete',{sectionId:'share',targetId:'notice'});core.manageSection(b,teacher,request,'now');
 assert.throws(()=>run(b,'restore',{sectionId:'share',name:b.sections[0].name}),error('SECTION_EXISTS'));
 run(b,'restore',{sectionId:'share',name:'還原'});assert.equal(core.manageSection(b,teacher,request,'now').changed,false);assert.ok(b.sections.some(s=>s.id==='share'));
 run(b,'delete',{sectionId:'share',targetId:'notice'});for(let i=b.sections.length;i<50;i++)core.addSection(b,teacher,{operationId:'capacity-section-'+String(i).padStart(4,'0'),name:'欄位'+i});
 assert.throws(()=>run(b,'restore',{sectionId:'share',name:'還原'}),error('SECTION_LIMIT'));
});
test('retrying creation of an archived section cannot silently recreate it',()=>{
 const b=setup(),add={operationId:'add-then-delete-001',name:'測試'},section=core.addSection(b,teacher,add).section;
 run(b,'delete',{sectionId:section.id,targetId:'notice'});assert.throws(()=>core.addSection(b,teacher,add),error('SECTION_DELETED'));
});
test('generated RPC authenticates, persists and safely retries uncertain writes for all operations',()=>{
 const h=harness();h.init();const token=h.session('teacher');assert.equal(h.ctx.manageSection('bad',{}).error.code,'LOGIN_REQUIRED');
 const fileId=h.properties.get('MYPAD_DATA_ID'),read=()=>JSON.parse(h.files.get(fileId));
 for(const [action,fields] of [['rename',{sectionId:'share',name:'新版分享'}],['reorder',{order:['question','share','notice']}],['delete',{sectionId:'share',targetId:'notice'}],['restore',{sectionId:'share',name:'還原分享'}]]){
  const request=input(read(),action,fields);h.failAfterWrite();assert.equal(h.ctx.manageSection(token,request).ok,false);const saved=JSON.stringify(read());const retry=h.ctx.manageSection(token,request);assert.equal(retry.value.saved,true);assert.equal(JSON.stringify(read()),saved);
 }
 h.session('student');assert.equal(h.ctx.manageSection(token,input(read(),'delete',{sectionId:'share',targetId:'notice'})).error.code,'FORBIDDEN');
});
