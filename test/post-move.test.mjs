import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},other={sub:'other',name:'同學'};
const err=code=>e=>e.code===code;let sequence=0;
function setup(){
 const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');core.joinBoard(b,other,'now');
 for(const [id,who,sectionId] of [['first',teacher,'notice'],['mine',student,'notice'],['last',other,'notice'],['target',teacher,'share']])core.submitPost(b,who,{operationId:'move-test-post-'+id,title:id,body:'原始內容',sectionId},'now');
 return b;
}
const post=(b,id)=>b.posts.find(p=>p.id==='move-test-post-'+id);
const plan=(b,p,targetSectionId=p.sectionId,beforePostId=null)=>({operationId:'move-operation-'+String(++sequence).padStart(8,'0'),postId:p.id,targetSectionId,beforePostId,baseRevision:core.postRevision(p),baseOrderRevision:core.postOrderRevision(b)});
const ids=(b,s)=>b.posts.filter(p=>p.sectionId===s).map(p=>p.title);

test('same-column movement changes only the requested post position and preserves other relative order',()=>{
 const b=setup(),p=post(b,'mine'),others=b.posts.filter(x=>x!==p).map(x=>x.id);core.movePost(b,student,plan(b,p,'notice',post(b,'first').id));
 assert.deepEqual(ids(b,'notice'),['mine','first','last']);assert.deepEqual(b.posts.filter(x=>x!==p).map(x=>x.id),others);
 assert.equal(core.publicBoard(b,student).posts[0].id,p.id);
});
test('cross-column movement preserves content, author, moderation, attachments and poll votes',()=>{
 const b=setup(),p=post(b,'mine');p.status='published';p.attachments=[{id:'private-file',name:'作品.pdf'}];p.poll={revision:1,options:[{id:'option-000000001',label:'A'}],votes:[{sub:'other',optionId:'option-000000001',revision:1}]};const before=structuredClone(p);
 core.movePost(b,student,plan(b,p,'share',post(b,'target').id));assert.deepEqual(ids(b,'share'),['mine','target']);assert.deepEqual(p,{...before,sectionId:'share',revision:before.revision+1});
 core.movePost(b,teacher,plan(b,p,'question'));assert.deepEqual(ids(b,'question'),['mine']);assert.equal(p.poll.votes.length,1);
});
test('teacher can organize another author but still cannot edit their content',()=>{
 const b=setup(),p=post(b,'mine');core.movePost(b,teacher,plan(b,p,'share'));assert.equal(p.sectionId,'share');
 assert.throws(()=>core.updatePost(b,teacher,{operationId:'teacher-edit-attempt',postId:p.id,baseRevision:p.revision,title:'改寫',body:'改寫',sectionId:'share'},'later'),err('FORBIDDEN'));
});
test('students cannot move classmates posts and nonmembers cannot use move operations',()=>{
 const b=setup(),p=post(b,'first'),before=JSON.stringify(b);assert.throws(()=>core.movePost(b,student,plan(b,p)),err('FORBIDDEN'));
 assert.throws(()=>core.movePost(b,{sub:'outsider'},plan(b,p)),err('JOIN_REQUIRED'));assert.equal(JSON.stringify(b),before);
});
test('paused posting blocks student movement while teacher organization remains available',()=>{
 const b=setup(),p=post(b,'mine');core.setLocked(b,teacher,true);assert.throws(()=>core.movePost(b,student,plan(b,p,'share')),err('BOARD_LOCKED'));
 core.movePost(b,teacher,plan(b,p,'share'));assert.equal(p.sectionId,'share');
});
test('inaccessible, deleted, foreign-column and self anchors cannot be used',()=>{
 const b=setup(),p=post(b,'mine'),before=JSON.stringify(b);
 for(const anchor of [post(b,'last').id,p.id,post(b,'target').id,'unknown'])assert.throws(()=>core.movePost(b,student,plan(b,p,'notice',anchor)),err('POST_ORDER_CONFLICT'));
 assert.equal(JSON.stringify(b),before);
 const anchor=post(b,'first');core.deletePost(b,teacher,{operationId:'delete-anchor-00001',postId:anchor.id,baseRevision:anchor.revision},'now');
 assert.throws(()=>core.movePost(b,teacher,plan(b,p,'notice',anchor.id)),err('POST_ORDER_CONFLICT'));
});
test('invalid revisions, destinations and source IDs leave data untouched',()=>{
 const b=setup(),p=post(b,'mine'),before=JSON.stringify(b);
 for(const patch of [{baseRevision:0},{baseOrderRevision:0},{beforePostId:{}},{postId:null},{targetSectionId:null}])assert.throws(()=>core.movePost(b,student,{...plan(b,p),...patch}),err('INVALID_INPUT'));
 assert.throws(()=>core.movePost(b,student,plan(b,p,'missing')),err('SECTION_NOT_FOUND'));
 assert.throws(()=>core.movePost(b,student,{...plan(b,p),postId:'missing'}),err('NOT_FOUND'));assert.equal(JSON.stringify(b),before);
});
test('idempotent retry cannot duplicate or reapply an old move after a later move',()=>{
 const b=setup(),p=post(b,'mine'),request=plan(b,p,'share');core.movePost(b,student,request);const once=JSON.stringify(b);
 assert.equal(core.movePost(b,student,request).changed,false);assert.equal(JSON.stringify(b),once);
 assert.throws(()=>core.movePost(b,student,{...request,targetSectionId:'question'}),err('OPERATION_CONFLICT'));
 core.movePost(b,teacher,plan(b,p,'question'));const later=JSON.stringify(b);assert.equal(core.movePost(b,student,request).changed,false);assert.equal(JSON.stringify(b),later);
});
test('concurrent additions or other movement reject stale ordering without overwriting',()=>{
 const b=setup(),p=post(b,'mine'),request=plan(b,p,'share');
 core.submitPost(b,teacher,{operationId:'new-concurrent-post',title:'新作品',body:'內容',sectionId:'share'},'now');assert.throws(()=>core.movePost(b,student,request),err('POST_ORDER_CONFLICT'));
 const newer=plan(b,p,'share');core.movePost(b,teacher,plan(b,post(b,'first'),'question'));assert.throws(()=>core.movePost(b,student,newer),err('POST_ORDER_CONFLICT'));
});
test('vote changes do not invalidate ordering; moved posts reject stale author edits',()=>{
 const b=setup(),p=post(b,'mine');p.status='published';p.poll={revision:1,options:[{id:'vote-option-00001',label:'A'},{id:'vote-option-00002',label:'B'}],votes:[]};const request=plan(b,p,'share'),revision=p.revision;
 core.castVote(b,other,{postId:p.id,optionId:'vote-option-00001',pollRevision:1,baseRevision:0,operationId:'vote-concurrent-001'});core.movePost(b,student,request);assert.equal(p.poll.votes.length,1);
 assert.throws(()=>core.updatePost(b,student,{operationId:'stale-author-edit-1',postId:p.id,baseRevision:revision,title:p.title,body:p.body,sectionId:'notice'},'later'),err('POST_CONFLICT'));
});
test('layout revision tracks visibility, restored work, editing destination and removed columns',()=>{
 const b=setup(),p=post(b,'mine'),first=core.postOrderRevision(b);core.moderate(b,teacher,p.id,'published',p.revision);assert.ok(core.postOrderRevision(b)>first);
 let rev=core.postOrderRevision(b);core.updatePost(b,student,{operationId:'edit-destination-001',postId:p.id,baseRevision:p.revision,title:p.title,body:p.body,sectionId:'share'},'later');assert.ok(core.postOrderRevision(b)>rev);
 rev=core.postOrderRevision(b);core.deletePost(b,student,{operationId:'delete-own-post-001',postId:p.id,baseRevision:p.revision},'later');assert.ok(core.postOrderRevision(b)>rev);
 assert.throws(()=>core.movePost(b,student,plan(b,p)),err('POST_DELETED'));
 rev=core.postOrderRevision(b);core.restorePost(b,student,{operationId:'restore-own-post-01',postId:p.id,baseRevision:p.revision},'later');assert.ok(core.postOrderRevision(b)>rev);
 rev=core.postOrderRevision(b);core.manageSection(b,teacher,{operationId:'delete-source-column',action:'delete',sectionId:'share',targetId:'question',baseRevision:core.sectionsRevision(b)},'later');assert.ok(core.postOrderRevision(b)>rev);
});
test('legacy order is preserved until a move and no-op movement does not write',()=>{
 const b=setup();delete b.postOrderRevision;const before=JSON.stringify(b),p=post(b,'target');assert.equal(core.publicBoard(b,teacher).postOrderRevision,1);
 assert.equal(core.movePost(b,teacher,plan(b,p)).changed,false);assert.equal(JSON.stringify(b),before);
 core.movePost(b,teacher,plan(b,p,'notice'));assert.equal(core.postOrderRevision(b),2);assert.deepEqual(ids(b,'notice'),['first','mine','last','target']);
});
test('public responses expose visible ordered posts, never private receipts or hidden anchors',()=>{
 const b=setup(),p=post(b,'mine');core.movePost(b,student,plan(b,p,'share'));
 const view=core.publicBoard(b,student);assert.equal('postMoveOperations' in view,false);assert.equal(view.posts.some(x=>x.id===post(b,'last').id),false);
 assert.equal(view.posts.find(x=>x.id===p.id).sectionId,'share');
});
test('generated move RPC saves, denies unauthorized moves and retries committed-but-unconfirmed writes once',()=>{
 const h=harness();h.init();const token=h.session('teacher');for(const suffix of ['one','two'])h.ctx.submitPost(token,{operationId:'rpc-move-post-'+suffix,title:suffix,body:'內容',sectionId:'notice'});
 const fileId=h.properties.get('MYPAD_DATA_ID'),read=()=>JSON.parse(h.files.get(fileId)),b=read(),p=b.posts[0],request=plan(b,p,'share');
 assert.equal(h.ctx.movePost('bad',request).error.code,'LOGIN_REQUIRED');h.failAfterWrite();assert.equal(h.ctx.movePost(token,request).ok,false);const committed=JSON.stringify(read());
 const retry=h.ctx.movePost(token,request);assert.equal(retry.value.saved,true);assert.equal(JSON.stringify(read()),committed);assert.equal(read().posts.length,2);
 h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.movePost(token,plan(read(),read().posts[0],'question')).error.code,'FORBIDDEN');
});
