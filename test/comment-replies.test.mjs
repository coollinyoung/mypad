import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const post={operationId:'reply-post-000001',title:'回覆討論',body:'分享想法',sectionId:'notice'};
const original={operationId:'reply-root-000001',postId:post.operationId,body:'原留言'};
const reply=(extra={})=>({operationId:'reply-child-00001',postId:post.operationId,parentId:original.operationId,body:'針對原留言回覆',...extra});
const err=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'created');c.joinBoard(b,student,'joined');c.joinBoard(b,peer,'joined');const p=c.submitPost(b,teacher,post,'created').post;c.addComment(b,student,original,'created');return{b,p,root:p.comments[0]};}
const mutate=(commentId,extra={})=>({postId:post.operationId,commentId,operationId:'reply-mutation01',baseRevision:1,...extra});
test('legacy comments stay top level; replies and replies to replies retain precise parent and authenticated author',()=>{
 const {b,p}=setup();assert.equal(c.publicResponses(b,p,teacher).comments[0].parentId,null);
 c.addComment(b,teacher,reply({authorSub:'peer',authorName:'偽造'}),'later');c.addComment(b,peer,reply({operationId:'reply-grand-00001',parentId:'reply-child-00001'}),'later');
 const comments=c.publicResponses(b,p,student).comments;assert.deepEqual(comments.map(c=>c.parentId),[null,original.operationId,'reply-child-00001']);assert.equal(p.comments[1].authorSub,'teacher');assert.equal(p.comments[1].authorName,'老師');assert.equal(p.comments[2].authorSub,'peer');assert.equal(p.revision,1);
});
test('parents must exist in the same post and be active; no self-reference or malformed target is accepted',()=>{
 const {b,p,root}=setup();for(const parentId of [2,{},'', 'short','x'.repeat(101)])assert.throws(()=>c.addComment(b,teacher,reply({parentId}),'later'),err('INVALID_INPUT'));
 for(const parentId of ['reply-missing-001','reply-child-00001'])assert.throws(()=>c.addComment(b,teacher,reply({parentId}),'later'),err('COMMENT_NOT_FOUND'));
 const other=c.submitPost(b,teacher,{...post,operationId:'reply-post-000002'},'created').post;assert.throws(()=>c.addComment(b,teacher,reply({postId:other.id}),'later'),err('COMMENT_NOT_FOUND'));
 c.deleteComment(b,student,mutate(root.id),'deleted');assert.throws(()=>c.addComment(b,teacher,reply(),'later'),err('COMMENT_DELETED'));assert.equal(p.comments.length,1);
});
test('replies require membership and a published undeleted parent post, and obey existing size limits',()=>{
 const {b,p}=setup();assert.throws(()=>c.addComment(b,{sub:'outsider'},reply(),'later'),err('JOIN_REQUIRED'));b.members.find(m=>m.sub==='peer').status='removed';assert.throws(()=>c.addComment(b,peer,reply(),'later'),err('JOIN_REQUIRED'));
 for(const status of ['pending','rejected']){p.status=status;assert.throws(()=>c.addComment(b,teacher,reply(),'later'),err('RESPONSE_UNAVAILABLE'));}p.status='published';p.deletedAt='deleted';assert.throws(()=>c.addComment(b,teacher,reply(),'later'),err('RESPONSE_UNAVAILABLE'));delete p.deletedAt;
 for(const body of ['', ' ',null,'x'.repeat(1001)])assert.throws(()=>c.addComment(b,teacher,reply({body}),'later'),err('INVALID_INPUT'));
 c.setLocked(b,teacher,true);c.addComment(b,student,reply(),'later');assert.equal(p.comments.length,2);
});
test('reply retries cannot duplicate, switch parent, change original body or resurrect deleted replies',()=>{
 const {b,p,root}=setup();c.addComment(b,teacher,reply(),'later');const version=b.version;assert.equal(c.addComment(b,teacher,reply(),'again').changed,false);assert.equal(b.version,version);
 c.addComment(b,student,{...original,operationId:'reply-root-000002'},'later');for(const extra of [{parentId:null},{parentId:'reply-root-000002'},{body:'different'}])assert.throws(()=>c.addComment(b,teacher,reply(extra),'again'),err('OPERATION_CONFLICT'));
 c.deleteComment(b,student,mutate(root.id),'deleted');assert.equal(c.addComment(b,teacher,reply(),'again').changed,false);
 c.deleteComment(b,teacher,mutate('reply-child-00001',{operationId:'reply-delete-001'}),'deleted');assert.equal(c.addComment(b,teacher,reply(),'again').changed,false);assert.ok(p.comments[1].deletedAt);assert.equal(p.comments.length,3);
});
test('deleting a parent preserves descendant content with a private tombstone and restoration reconnects it',()=>{
 const {b,p,root}=setup();c.addComment(b,teacher,reply(),'later');c.addComment(b,peer,reply({operationId:'reply-grand-00001',parentId:'reply-child-00001'}),'later');
 c.deleteComment(b,student,mutate(root.id),'deleted');c.deleteComment(b,teacher,mutate('reply-child-00001',{operationId:'reply-delete-001'}),'deleted');
 const view=c.publicResponses(b,p,peer);assert.deepEqual(view.comments.slice(0,2),[{id:root.id,parentId:null,deleted:true},{id:'reply-child-00001',parentId:root.id,deleted:true}]);assert.equal(view.comments[2].body,'針對原留言回覆');assert.equal(view.deletedComments.length,0);assert.equal(JSON.stringify(view).includes('原留言"'),false);
 c.addComment(b,student,reply({operationId:'reply-great-00001',parentId:'reply-grand-00001'}),'later');assert.equal(p.comments.length,4);
 c.restoreComment(b,student,mutate(root.id,{baseRevision:2,operationId:'reply-restore-01'}),'restored');assert.equal(c.publicResponses(b,p,peer).comments[0].body,'原留言');assert.equal(p.comments[2].parentId,'reply-child-00001');
});
test('leaf deletion does not create a public placeholder or expose hidden branches',()=>{
 const {b,p,root}=setup();c.addComment(b,teacher,reply(),'later');c.deleteComment(b,teacher,mutate('reply-child-00001'),'deleted');assert.equal(c.publicResponses(b,p,peer).comments.length,1);
 c.deleteComment(b,student,mutate(root.id,{operationId:'reply-rootdel-01'}),'deleted');assert.deepEqual(c.publicResponses(b,p,peer).comments,[]);assert.equal(c.publicResponses(b,p,peer).deletedComments.length,0);assert.equal(c.publicResponses(b,p,teacher).deletedComments.length,2);
});
test('reply editing/likes/delete/restore use existing permissions and never reparent or alter the root',()=>{
 const {b,p,root}=setup();const before=JSON.stringify(root),order=c.postOrderRevision(b);c.addComment(b,peer,reply(),'later');const child=p.comments[1];
 assert.throws(()=>c.updateComment(b,teacher,mutate(child.id,{body:'改寫學生回覆'}),'edited'),err('FORBIDDEN'));
 c.setCommentLike(b,teacher,{...mutate(child.id),baseRevision:0,liked:true});c.updateComment(b,peer,mutate(child.id,{body:'補充回覆',parentId:null}),'edited');assert.equal(child.parentId,root.id);assert.equal(child.likes.length,1);
 c.deleteComment(b,teacher,mutate(child.id,{baseRevision:2,operationId:'reply-delete-001'}),'deleted');c.restoreComment(b,peer,mutate(child.id,{baseRevision:3,operationId:'reply-restore-01'}),'restored');assert.equal(child.body,'補充回覆');assert.equal(child.parentId,root.id);assert.equal(JSON.stringify(root),before);assert.equal(c.postOrderRevision(b),order);assert.equal(p.revision,1);
 assert.equal(c.addComment(b,peer,reply(),'retry').changed,false);
});
test('reply storage shares the existing per-post limit, including deleted replies',()=>{
 const {b,p}=setup();for(let i=0;i<499;i++)c.addComment(b,teacher,reply({operationId:'reply-limit-'+String(i).padStart(5,'0')}),'later');p.comments[1].deletedAt='deleted';assert.throws(()=>c.addComment(b,teacher,reply(),'later'),err('COMMENT_LIMIT'));assert.equal(p.comments.length,500);
});
test('generated RPC stores replies exactly once after uncertain writes and preserves the thread on parent deletion',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.ctx.submitPost(token,post);h.ctx.addComment(token,original);h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));
 h.failAfterWrite();assert.equal(h.ctx.addComment(token,reply()).ok,false);const file=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(file));const retry=h.ctx.addComment(token,reply());assert.equal(retry.value.saved,true);assert.equal(JSON.parse(h.files.get(file)).version,saved.version);const comments=h.ctx.getBoard(token).value.posts[0].responses.comments;assert.equal(comments[1].parentId,original.operationId);assert.equal(comments[1].isMine,true);
 h.session('teacher');h.ctx.deleteComment(token,mutate(original.operationId));h.session('student');const visible=h.ctx.getBoard(token).value.posts[0].responses.comments;assert.equal(visible.length,2);assert.equal(visible[0].deleted,true);assert.equal('body' in visible[0],false);assert.equal(visible[1].body,reply().body);
 assert.equal(h.ctx.addComment(token,reply()).ok,true);assert.equal(h.ctx.addComment(token,reply({operationId:'reply-new-000001'})).error.code,'COMMENT_DELETED');
});
