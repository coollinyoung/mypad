import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const post={operationId:'edit-post-00000001',title:'留言編輯測試',body:'分享內容',sectionId:'notice'};
const added={operationId:'edit-comment-00001',postId:post.operationId,body:'原本留言'};
const edit=(extra={})=>({operationId:'edit-change-000001',postId:post.operationId,commentId:added.operationId,baseRevision:1,body:'修改後的留言',...extra});
const err=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'created');c.joinBoard(b,student,'joined');c.joinBoard(b,peer,'joined');const p=c.submitPost(b,teacher,post,'created').post;c.addComment(b,student,added,'created');return{b,p,comment:p.comments[0]};}
test('only original comment authors may edit, including teacher; server ignores forged identity fields',()=>{
 const {b,p,comment}=setup();for(const identity of [teacher,peer])assert.throws(()=>c.updateComment(b,identity,edit(),'edited'),err('FORBIDDEN'));
 c.updateComment(b,student,edit({authorSub:'teacher',authorName:'偽造姓名',createdAt:'fake'}),'edited');assert.equal(comment.body,'修改後的留言');assert.equal(comment.authorName,'學生');assert.equal(comment.authorSub,'student');assert.equal(comment.createdAt,'created');
 c.addComment(b,teacher,{...added,operationId:'edit-teacher-00001'},'created');c.updateComment(b,teacher,edit({commentId:'edit-teacher-00001'}),'edited');assert.equal(p.comments[1].body,'修改後的留言');
});
test('editing changes only comment content/revision/time, preserving post order, likes and creation receipt',()=>{
 const {b,p,comment}=setup();c.setPostLike(b,peer,{postId:p.id,operationId:'edit-like-00000001',liked:true,baseRevision:0});const before=structuredClone(p),order=c.postOrderRevision(b),version=b.version;
 c.updateComment(b,student,edit(),'edited');assert.equal(comment.revision,2);assert.equal(comment.updatedAt,'edited');assert.equal(comment.initialBody,'原本留言');assert.equal(b.version,version+1);assert.equal(c.postOrderRevision(b),order);
 const withoutComments=({comments,...rest})=>rest;assert.deepEqual(withoutComments(p),withoutComments(before));
 const visible=c.publicBoard(b,peer).posts[0].responses.comments[0];assert.equal(visible.updatedAt,'edited');assert.equal(visible.body,'修改後的留言');assert.equal('initialBody' in visible,false);assert.equal('lastMutation' in visible,false);assert.equal('authorSub' in visible,false);
 assert.equal(c.addComment(b,student,added,'retry').changed,false);assert.equal(p.comments.length,1);
});
test('edit retries are idempotent while changed retries and stale writes are rejected',()=>{
 const {b,comment}=setup();c.updateComment(b,student,edit(),'edited');const snapshot=JSON.stringify(b);assert.equal(c.updateComment(b,student,edit(),'later').changed,false);assert.equal(JSON.stringify(b),snapshot);
 assert.throws(()=>c.updateComment(b,student,edit({body:'不同重送'}),'later'),err('OPERATION_CONFLICT'));
 c.updateComment(b,student,edit({baseRevision:2,operationId:'edit-change-000002',body:'最新留言'}),'later');assert.throws(()=>c.updateComment(b,student,edit(),'again'),err('COMMENT_CONFLICT'));assert.equal(comment.body,'最新留言');
 assert.equal(c.updateComment(b,student,edit({baseRevision:3,operationId:'edit-change-000003',body:' 最新留言 '}),'again').changed,false);assert.equal(comment.revision,3);
});
test('empty/oversized/invalid comment edits are rejected; text stays plain and max length is accepted',()=>{
 const {b,comment}=setup(),snapshot=JSON.stringify(b);for(const body of ['', '  ',null,12,'x'.repeat(1001)])assert.throws(()=>c.updateComment(b,student,edit({body}),'edited'),err('INVALID_INPUT'));
 for(const baseRevision of [0,-1,'1',null])assert.throws(()=>c.updateComment(b,student,edit({baseRevision}),'edited'),err('INVALID_INPUT'));assert.equal(JSON.stringify(b),snapshot);
 c.updateComment(b,student,edit({body:'<script>alert(1)</script>'}),'edited');assert.equal(comment.body,'<script>alert(1)</script>');c.updateComment(b,student,edit({body:'x'.repeat(1000),baseRevision:2,operationId:'edit-change-000002'}),'later');assert.equal(comment.body.length,1000);
});
test('nonmembers and removed members cannot edit; pending/rejected/deleted posts remain unavailable',()=>{
 const {b,p}=setup();assert.throws(()=>c.updateComment(b,{sub:'outsider'},edit(),'edited'),err('JOIN_REQUIRED'));
 const member=b.members.find(m=>m.sub===student.sub);member.status='removed';assert.throws(()=>c.updateComment(b,student,edit(),'edited'),err('JOIN_REQUIRED'));member.status='active';
 for(const status of ['pending','rejected']){p.status=status;assert.throws(()=>c.updateComment(b,student,edit(),'edited'),err('RESPONSE_UNAVAILABLE'));}p.status='published';p.deletedAt='deleted';assert.throws(()=>c.updateComment(b,student,edit(),'edited'),err('RESPONSE_UNAVAILABLE'));
});
test('deletion/restore invalidate an open edit; editing cannot resurrect a removed comment',()=>{
 const {b,comment}=setup();const del={...edit(),operationId:'edit-delete-000001'};c.deleteComment(b,teacher,del,'deleted');assert.throws(()=>c.updateComment(b,student,edit(),'edited'),err('COMMENT_DELETED'));assert.equal(comment.body,'原本留言');
 c.restoreComment(b,teacher,{...del,operationId:'edit-restore-00001',baseRevision:2},'restored');assert.throws(()=>c.updateComment(b,student,edit(),'edited'),err('COMMENT_CONFLICT'));c.updateComment(b,student,edit({baseRevision:3}),'edited');assert.equal(comment.revision,4);
 c.deleteComment(b,teacher,{...del,operationId:'edit-delete-000002',baseRevision:4},'deleted');c.restoreComment(b,teacher,{...del,operationId:'edit-restore-00002',baseRevision:5},'restored');assert.equal(comment.body,'修改後的留言');assert.equal(comment.updatedAt,'edited');
});
test('legacy comments without revision and posting pause support author editing',()=>{
 const {b,comment}=setup();delete comment.revision;c.setLocked(b,teacher,true);c.updateComment(b,student,edit(),'edited');assert.equal(comment.revision,2);assert.equal(comment.body,'修改後的留言');
});
test('generated RPC authenticates and enforces ownership; uncertain edits persist once and survive reload',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.ctx.submitPost(token,post);h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));h.ctx.addComment(token,added);
 assert.equal(h.ctx.updateComment('bad',edit()).error.code,'LOGIN_REQUIRED');h.session('teacher');assert.equal(h.ctx.updateComment(token,edit()).error.code,'FORBIDDEN');h.session('student');
 h.failAfterWrite();assert.equal(h.ctx.updateComment(token,edit()).ok,false);const file=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(file));const retry=h.ctx.updateComment(token,edit());assert.equal(retry.ok,true);assert.equal(retry.value.saved,true);assert.equal(JSON.parse(h.files.get(file)).version,saved.version);
 const view=h.ctx.getBoard(token).value.posts[0];assert.equal(view.responses.comments[0].body,'修改後的留言');assert.equal(view.responses.comments[0].revision,2);assert.ok(view.responses.comments[0].updatedAt);assert.equal(view.revision,1);
 assert.equal(h.ctx.addComment(token,added).ok,true);assert.equal(h.ctx.getBoard(token).value.posts[0].responses.comments.length,1);
});
