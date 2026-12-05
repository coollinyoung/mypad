import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const input={operationId:'mode-test-post-0001',title:'學生作品',body:'內容',sectionId:'share'};
const error=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'now');c.joinBoard(b,student,'now');c.joinBoard(b,peer,'now');return b;}
const change=(b,value)=>c.setModeration(b,teacher,value,c.moderationRevision(b));
test('new and legacy boards require review by default; only explicit false enables direct posting',()=>{
 const b=setup();assert.equal(c.publicBoard(b,student).moderationRequired,true);delete b.moderationRequired;delete b.moderationRevision;assert.equal(c.publicBoard(b,student).moderationRevision,1);
 for(const value of [undefined,null,'false',0]){b.moderationRequired=value;assert.equal(c.requiresModeration(b),true);}
 assert.equal(c.submitPost(b,student,input,'now').post.status,'pending');
});
test('only teacher can change mode, boolean/revision validation is strict and no-op saves do not write',()=>{
 const b=setup();assert.throws(()=>c.setModeration(b,student,false,1),error('FORBIDDEN'));for(const value of ['false',0,null])assert.throws(()=>c.setModeration(b,teacher,value,1),error('INVALID_INPUT'));assert.throws(()=>c.setModeration(b,teacher,false,undefined),error('INVALID_INPUT'));
 const before=b.version;change(b,false);assert.equal(b.version,before+1);assert.equal(c.moderationRevision(b),2);assert.equal(c.setModeration(b,teacher,false,1),false);assert.equal(b.version,before+1);
});
test('turning review off publishes new student work immediately to peers',()=>{
 const b=setup();change(b,false);const p=c.submitPost(b,student,input,'now').post;assert.equal(p.status,'published');assert.equal(c.publicBoard(b,peer).posts[0].title,'學生作品');assert.equal(c.canReadPost(b,peer,p),true);
});
test('edits and restore follow the current server mode; turning review back on affects later writes',()=>{
 const b=setup(),p=c.submitPost(b,student,input,'now').post;change(b,false);c.updatePost(b,student,{...input,postId:p.id,operationId:'mode-edit-00000001',baseRevision:p.revision,body:'修改'},'later');assert.equal(p.status,'published');
 c.deletePost(b,student,{postId:p.id,operationId:'mode-delete-000001',baseRevision:p.revision},'later');c.restorePost(b,student,{postId:p.id,operationId:'mode-restore-00001',baseRevision:p.revision},'later');assert.equal(p.status,'published');
 change(b,true);assert.equal(p.status,'published');c.updatePost(b,student,{...input,postId:p.id,operationId:'mode-edit-00000002',baseRevision:p.revision},'later');assert.equal(p.status,'pending');assert.equal(c.publicBoard(b,peer).posts.length,0);
});
test('switching modes does not bulk publish pending/rejected/deleted posts or reinterpret saved retries',()=>{
 const b=setup(),pending=c.submitPost(b,student,input,'now').post,rejected=c.submitPost(b,student,{...input,operationId:'mode-rejected-0001'},'now').post,deleted=c.submitPost(b,student,{...input,operationId:'mode-deleted-00001'},'now').post;
 c.moderate(b,teacher,rejected.id,'rejected',rejected.revision);c.deletePost(b,student,{postId:deleted.id,operationId:'mode-delete-000002',baseRevision:deleted.revision},'later');const before=JSON.stringify(b.posts);change(b,false);assert.equal(JSON.stringify(b.posts),before);assert.equal(c.submitPost(b,student,input,'retry').post.status,'pending');assert.equal(c.publicBoard(b,peer).posts.length,0);assert.equal(pending.revision,1);
 const direct=c.submitPost(b,student,{...input,operationId:'mode-direct-00001'},'now').post;change(b,true);assert.equal(c.submitPost(b,student,{...input,operationId:direct.id},'retry').post.status,'published');
});
test('direct mode still enforces membership/locking and client-supplied status cannot bypass review',()=>{
 const b=setup();change(b,false);assert.throws(()=>c.submitPost(b,{sub:'outsider'},input,'now'),error('JOIN_REQUIRED'));c.setLocked(b,teacher,true);assert.throws(()=>c.submitPost(b,student,input,'now'),error('BOARD_LOCKED'));c.setLocked(b,teacher,false);change(b,true);assert.equal(c.submitPost(b,student,{...input,status:'published',moderationRequired:false},'now').post.status,'pending');
});
test('generated RPC persists mode, denies students and allows published attachments to classmates',()=>{
 const h=harness();h.init();const token=h.session();h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.setModeration('bad',false,1).error.code,'LOGIN_REQUIRED');assert.equal(h.ctx.setModeration(token,false,1).error.code,'FORBIDDEN');h.session('teacher');assert.equal(h.ctx.setModeration(token,false,1).value.saved,true);assert.equal(JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID'))).moderationRequired,false);
 h.session();assert.equal(h.ctx.getBoard(token).value.moderationRequired,false);const a={id:'f'.repeat(64),name:'mode.txt',mime:'text/plain',base64:Buffer.from('direct-file').toString('base64')};h.ctx.uploadAttachment(token,a);const result=h.ctx.submitPost(token,{...input,attachmentIds:[a.id]});assert.equal(result.value.status,'published');h.session('peer');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getAttachment(token,result.value.id,a.id).value.base64,a.base64);
});
test('uncertain mode writes retry safely; a stale teacher window cannot undo a later mode change',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.failAfterWrite();assert.equal(h.ctx.setModeration(token,false,1).ok,false);const id=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(id));assert.equal(h.ctx.setModeration(token,false,1).value.saved,true);assert.equal(JSON.parse(h.files.get(id)).version,saved.version);assert.equal(h.ctx.setModeration(token,true,2).value.saved,true);assert.equal(h.ctx.setModeration(token,false,1).error.code,'SETTINGS_CONFLICT');assert.equal(h.ctx.getBoard(token).value.moderationRequired,true);
});
