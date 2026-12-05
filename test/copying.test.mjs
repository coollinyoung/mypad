import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {copyItem,copyName} from '../src/copying.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'學生'};
const err=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'before');c.joinBoard(b,student,'before');c.joinBoard(b,peer,'before');const p=c.submitPost(b,student,{operationId:'copy-original-post-01',title:'觀察',body:'原作品',sectionId:'share',color:'mint',links:['https://example.org'],poll:{options:[{id:'original-option-0001',label:'甲'},{id:'original-option-0002',label:'乙'}]}},'before').post;return{b,p};}
const plan=(p,n=1)=>({kind:'post',sourceId:p.id,baseRevision:c.postRevision(p),operationId:n.toString(16).padStart(64,'0')});
const sectionPlan=(b,n=2)=>({kind:'section',sourceId:'share',baseSectionsRevision:c.sectionsRevision(b),sourcePosts:b.posts.filter(p=>p.sectionId==='share'&&!p.deletedAt).map(p=>({id:p.id,revision:c.postRevision(p)})),operationId:n.toString(16).padStart(64,'0')});
function snapshot(b){return JSON.stringify(b);}
test('post copy is inserted immediately after source, with independent content and fresh poll options',()=>{
 const{b,p}=setup();c.moderate(b,teacher,p.id,'published',1);c.castVote(b,peer,{postId:p.id,optionId:p.poll.options[0].id,pollRevision:1,baseRevision:0,operationId:'original-vote-0001'});c.setPostLike(b,peer,{postId:p.id,liked:true,baseRevision:0,operationId:'original-like-0001'});c.addComment(b,peer,{postId:p.id,body:'回應',operationId:'original-comment-01'},'before');
 const before=snapshot(p),r=copyItem(b,teacher,plan(p),'after'),q=b.posts[1];
 assert.equal(r.postId,q.id);assert.equal(q.title,'觀察（副本）');assert.equal(q.body,p.body);assert.equal(q.color,p.color);assert.deepEqual(q.links,p.links);assert.notEqual(q.links,p.links);assert.equal(q.authorSub,'teacher');assert.equal(q.copiedFromName,'學生');assert.equal(q.createdAt,'after');assert.equal(q.revision,1);assert.equal(q.comments,undefined);assert.equal(q.likes,undefined);assert.deepEqual(q.poll.votes,[]);assert.notEqual(q.poll.options[0].id,p.poll.options[0].id);assert.equal(snapshot(p),before);
 c.updatePost(b,teacher,{postId:q.id,operationId:'copy-edit-operation1',baseRevision:1,title:'只改副本',body:'新內容',sectionId:'question',color:'rose',links:[],attachmentIds:[],poll:null},'later');assert.equal(p.title,'觀察');assert.equal(p.sectionId,'share');assert.equal(p.poll.votes.length,1);
});
test('student copies own post with current moderation policy; cannot copy classmates even with identical name',()=>{
 const{b,p}=setup();assert.throws(()=>copyItem(b,peer,plan(p),'now'),err('FORBIDDEN'));assert.throws(()=>copyItem(b,{sub:'outsider'},plan(p),'now'),err('JOIN_REQUIRED'));
 c.moderate(b,teacher,p.id,'published',1);const r=copyItem(b,student,plan(p),'now');assert.equal(b.posts.find(x=>x.id===r.postId).status,'pending');assert.equal(c.publicBoard(b,peer).posts.length,1);
 c.setModeration(b,teacher,false,c.moderationRevision(b));const r2=copyItem(b,student,plan(p,3),'now');assert.equal(b.posts.find(x=>x.id===r2.postId).status,'published');
});
test('teacher copies never silently publish pending or rejected source posts',()=>{
 const{b,p}=setup();let r=copyItem(b,teacher,plan(p),'now');assert.equal(b.posts.find(x=>x.id===r.postId).status,'pending');c.moderate(b,teacher,p.id,'rejected',1);r=copyItem(b,teacher,plan(p,3),'now');assert.equal(b.posts.find(x=>x.id===r.postId).status,'rejected');assert.equal(c.publicBoard(b,peer).posts.length,0);
});
test('column copy appears immediately right of source with ordered posts; trash is excluded',()=>{
 const{b,p}=setup();const p2=c.submitPost(b,teacher,{operationId:'copy-second-post-001',title:'第二篇',body:'測試內容',sectionId:'share'},'before').post;
 const trash=c.submitPost(b,teacher,{operationId:'copy-trashed-post-01',title:'已刪除',body:'測試內容',sectionId:'share'},'before').post;c.deletePost(b,teacher,{postId:trash.id,baseRevision:1,operationId:'copy-delete-original'},'now');
 const before=snapshot(b.posts),order=b.sections.findIndex(s=>s.id==='share'),r=copyItem(b,teacher,sectionPlan(b),'after'),copies=b.posts.filter(p=>p.sectionId===r.sectionId);
 assert.equal(b.sections[order+1].id,r.sectionId);assert.equal(r.count,2);assert.deepEqual(copies.map(p=>p.title),[p.title,p2.title]);assert.deepEqual(copies.map(p=>p.status),['pending','published']);assert.equal(snapshot(b.posts.slice(0,3)),before);assert.equal(c.publicBoard(b,peer).posts.filter(p=>p.sectionId===r.sectionId).length,1);
});
test('empty columns duplicate and students cannot duplicate columns',()=>{
 const{b}=setup(),input={...sectionPlan(b),sourceId:'question',sourcePosts:[]};assert.throws(()=>copyItem(b,student,input,'now'),err('FORBIDDEN'));const order=c.postOrderRevision(b),r=copyItem(b,teacher,input,'now');assert.equal(r.count,0);assert.equal(c.postOrderRevision(b),order);assert.equal(b.sections.length,4);
});
test('copy names are unique and respect UTF-16 length without cutting surrogate pairs',()=>{
 assert.equal(copyName('A',['A（副本）','A（副本 2）'],80),'A（副本 3）');const name=copyName('🙂'.repeat(80),[],80);assert.ok(name.length<=80);assert.equal(name.includes('\uFFFD'),false);assert.equal(/\ud83d[（]/.test(name),false);
 const{b,p}=setup();copyItem(b,teacher,plan(p),'now');copyItem(b,teacher,plan(p,4),'now');assert.deepEqual(b.posts.slice(1).map(p=>p.title),['觀察（副本 2）','觀察（副本）']);
});
test('copy is idempotent even after original changes and copy is deleted',()=>{
 const{b,p}=setup(),input=plan(p),r=copyItem(b,student,input,'now'),q=b.posts.find(p=>p.id===r.postId);c.deletePost(b,student,{postId:q.id,baseRevision:1,operationId:'copy-delete-new-0001'},'later');p.title='改過';p.revision++;const before=snapshot(b);assert.equal(copyItem(b,student,input,'again').changed,false);assert.equal(snapshot(b),before);assert.throws(()=>copyItem(b,peer,input,'now'),err('OPERATION_CONFLICT'));assert.throws(()=>copyItem(b,student,{...input,baseRevision:2},'now'),err('OPERATION_CONFLICT'));
});
test('locked board blocks fresh student copy but confirms a committed retry',()=>{
 const{b,p}=setup(),input=plan(p);copyItem(b,student,input,'now');c.setLocked(b,teacher,true);assert.equal(copyItem(b,student,input,'again').changed,false);assert.throws(()=>copyItem(b,student,plan(p,3),'now'),err('BOARD_LOCKED'));assert.equal(copyItem(b,teacher,plan(p,4),'now').changed,true);
});
test('stale post, column order or changed column contents are rejected without partial copies',()=>{
 for(const kind of ['post','section-order','section-content','section-reorder']){const{b,p}=setup();let input=kind==='post'?plan(p):sectionPlan(b);if(kind==='post'||kind==='section-content')p.revision++;else if(kind==='section-order')b.sectionsRevision=c.sectionsRevision(b)+1;else {const q=c.submitPost(b,teacher,{operationId:'additional-post-0001',title:'次篇',body:'測試內容',sectionId:'share'},'now').post;input=sectionPlan(b);b.posts.reverse();assert.ok(q);}
 const before=snapshot(b);assert.throws(()=>copyItem(b,teacher,input,'now'),err('COPY_CONFLICT'));assert.equal(snapshot(b),before);}
});
test('votes and likes while copying do not cause content conflicts',()=>{const{b,p}=setup();c.moderate(b,teacher,p.id,'published',1);const input=sectionPlan(b);c.setPostLike(b,peer,{postId:p.id,liked:true,baseRevision:0,operationId:'unrelated-like-001'});assert.equal(copyItem(b,teacher,input,'now').count,1);});
test('deleted/missing sources cannot duplicate',()=>{const{b,p}=setup();p.deletedAt='now';assert.throws(()=>copyItem(b,student,plan(p),'now'),err('NOT_FOUND'));assert.throws(()=>copyItem(b,teacher,{...sectionPlan(b),sourceId:'missing'},'now'),err('SECTION_NOT_FOUND'));});
test('post, asset and section limits are checked before any mutation',()=>{
 for(const type of ['posts','assets','sections']){const{b,p}=setup();if(type==='posts')b.posts=Array.from({length:1000},(_,i)=>({...p,id:i===0?p.id:'existing-'+i}));if(type==='assets'){b.assets=Array.from({length:2000},(_,i)=>({id:'asset-'+i,postId:p.id,status:'ready'}));p.attachments=[{id:'asset-0'}];}if(type==='sections')b.sections=Array.from({length:50},(_,i)=>({id:i===0?'share':'s-'+i,name:'名稱'+i}));const input=type==='sections'?sectionPlan(b):plan(p),before=snapshot(b);assert.throws(()=>copyItem(b,teacher,input,'now'),err(type==='posts'?'PROTOTYPE_LIMIT':type==='assets'?'FILE_LIMIT':'SECTION_LIMIT'));assert.equal(snapshot(b),before);}
});
test('invalid later attachment fails whole column without a partial earlier copy',()=>{const{b,p}=setup();c.submitPost(b,teacher,{operationId:'last-invalid-file-01',title:'最後',body:'測試內容',sectionId:'share'},'before').post.attachments=[{id:'missing'}];const before=snapshot(b);assert.throws(()=>copyItem(b,teacher,sectionPlan(b),'now'),err('COPY_FILE'));assert.equal(snapshot(b),before);});
test('forged payload is rejected and private copy receipts never appear in public board',()=>{const{b,p}=setup();for(const input of [{...plan(p),operationId:'x'},{...plan(p),baseRevision:'1'},{...sectionPlan(b),sourcePosts:[null]}])assert.throws(()=>copyItem(b,teacher,input,'now'),err('INVALID_INPUT'));copyItem(b,teacher,plan(p),'now');const pub=c.publicBoard(b,teacher);assert.equal('copyOperations' in pub,false);assert.equal('authorSub' in pub.posts[1],false);});
test('server uncertain save retries once and preserves receipt after subsequent deletion',()=>{
 const h=harness();h.init();const token=h.session('teacher'),p=h.ctx.submitPost(token,{operationId:'server-copy-source1',title:'測試',body:'測試內容',sectionId:'share'}).value;
 const input=plan({id:p.id,revision:1});h.failAfterWrite();assert.equal(h.ctx.copyItem(token,input).ok,false);let r=h.ctx.copyItem(token,input);assert.equal(r.ok,true);assert.equal(r.value.result.changed,false);assert.equal(r.value.board.posts.length,2);const q=r.value.board.posts[1];assert.equal(h.ctx.deletePost(token,{postId:q.id,operationId:'server-delete-copy1',baseRevision:1}).ok,true);r=h.ctx.copyItem(token,input);assert.equal(r.ok,true);assert.equal(r.value.board.posts.length,1);assert.equal(r.value.board.trash.length,1);
});
test('copied attachment has its own binding and remains readable after original deletion and edits',()=>{
 const h=harness();h.init();const token=h.session('teacher'),a={id:'a'.repeat(64),name:'test.png',mime:'image/png',base64:Buffer.from('test bytes').toString('base64')};assert.equal(h.ctx.uploadAttachment(token,a).ok,true);const p=h.ctx.submitPost(token,{operationId:'copy-attachment-001',title:'附件',body:'測試內容',sectionId:'share',attachmentIds:[a.id]}).value;
 let r=h.ctx.copyItem(token,plan({id:p.id,revision:1}));assert.equal(r.ok,true);const q=r.value.board.posts[1],aid=q.attachments[0].id;assert.notEqual(aid,a.id);assert.equal('fileId' in q.attachments[0],false);
 assert.equal(h.ctx.deletePost(token,{postId:p.id,operationId:'remove-original-001',baseRevision:1}).ok,true);assert.equal(h.ctx.getAttachment(token,q.id,aid).value.base64,a.base64);assert.equal(h.ctx.getAttachment(token,p.id,a.id).ok,false);
 assert.equal(h.ctx.updatePost(token,{postId:q.id,operationId:'edit-copy-file-0001',baseRevision:1,title:'副本已改',body:'測試內容',sectionId:'share',attachmentIds:[aid]}).ok,true);assert.equal(h.ctx.getAttachment(token,q.id,aid).value.base64,a.base64);
 h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getAttachment(token,q.id,aid).ok,true);assert.equal(h.ctx.copyItem(token,plan({id:q.id,revision:2},7)).error.code,'FORBIDDEN');
});
