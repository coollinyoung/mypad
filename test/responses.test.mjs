import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const postInput={operationId:'response-post-0001',title:'一起回應',body:'分享想法',sectionId:'notice'};
const err=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'now');c.joinBoard(b,student,'now');c.joinBoard(b,peer,'now');const p=c.submitPost(b,teacher,postInput,'now').post;return{b,p};}
const like=(p,extra={})=>({postId:p.id,operationId:'response-like-0001',liked:true,baseRevision:0,...extra});
const comment=(p,extra={})=>({postId:p.id,operationId:'response-comment1',body:'謝謝分享！',...extra});
const mutation=(p,commentId,extra={})=>({postId:p.id,commentId,operationId:'response-delete01',baseRevision:1,...extra});
test('legacy posts have empty responses and forged response fields cannot create likes/comments',()=>{
 const {b,p}=setup();assert.deepEqual(c.publicResponses(b,p,student),{likeCount:0,liked:false,likeRevision:0,reaction:null,reactionCounts:{like:0,heart:0,cheer:0,laugh:0},comments:[],deletedComments:[]});
 const forged=c.submitPost(b,teacher,{...postInput,operationId:'response-forged01',likes:[{sub:'peer',liked:true}],comments:[{body:'forged'}]},'now').post;assert.equal(forged.likes,undefined);assert.equal(forged.comments,undefined);
});
test('one like per identity, cancellable, independent from content/order revisions and votes',()=>{
 const {b,p}=setup(),order=c.postOrderRevision(b),version=b.version;
 c.setPostLike(b,student,like(p));c.setPostLike(b,peer,like(p));assert.equal(c.publicResponses(b,p,teacher).likeCount,2);assert.equal(c.publicResponses(b,p,student).liked,true);
 c.setPostLike(b,student,like(p,{liked:false,baseRevision:1,operationId:'response-unlike01'}));assert.equal(c.publicResponses(b,p,student).likeCount,1);assert.equal(c.publicResponses(b,p,student).likeRevision,2);assert.equal(p.revision,1);assert.equal(c.postOrderRevision(b),order);assert.equal(b.version,version+3);
});
test('like retry is idempotent; stale changes and mismatched retries cannot undo latest state',()=>{
 const {b,p}=setup(),v=like(p);c.setPostLike(b,student,v);const version=b.version;assert.equal(c.setPostLike(b,student,v).changed,false);assert.equal(b.version,version);
 assert.throws(()=>c.setPostLike(b,student,{...v,liked:false}),err('OPERATION_CONFLICT'));
 c.setPostLike(b,student,like(p,{liked:false,baseRevision:1,operationId:'response-unlike02'}));assert.throws(()=>c.setPostLike(b,student,v),err('LIKE_CONFLICT'));
 assert.equal(c.setPostLike(b,student,like(p,{liked:false,baseRevision:2,operationId:'response-noop0001'})).changed,false);
 for(const extra of [{liked:1},{baseRevision:-1},{baseRevision:'0'}])assert.throws(()=>c.setPostLike(b,peer,like(p,extra)),err('INVALID_INPUT'));
});
test('comments use authenticated identity, plain text and validated length, with idempotent creation',()=>{
 const {b,p}=setup(),input=comment(p,{body:' <img src=x onerror=alert(1)> ',authorSub:'teacher',authorName:'偽造老師'});c.addComment(b,student,input,'now');const first=p.comments[0];assert.equal(first.authorSub,'student');assert.equal(first.authorName,'學生');assert.equal(first.body,'<img src=x onerror=alert(1)>');assert.equal(p.revision,1);
 assert.equal(c.addComment(b,student,input,'later').changed,false);assert.equal(p.comments.length,1);
 assert.throws(()=>c.addComment(b,peer,input,'now'),err('OPERATION_CONFLICT'));assert.throws(()=>c.addComment(b,student,{...input,body:'different'},'now'),err('OPERATION_CONFLICT'));
 for(const body of ['', '  ',null,42,'x'.repeat(1001)])assert.throws(()=>c.addComment(b,student,comment(p,{operationId:'response-invalid1',body}),'now'),err('INVALID_INPUT'));
 c.addComment(b,peer,comment(p,{operationId:'response-valid001',body:'x'.repeat(1000)}),'now');assert.equal(p.comments.length,2);
});
test('only comment authors and teachers can delete/restore, including on other authors posts',()=>{
 const {b,p}=setup(),input=comment(p);c.addComment(b,student,input,'now');const m=mutation(p,input.operationId);assert.throws(()=>c.deleteComment(b,peer,m,'later'),err('FORBIDDEN'));
 c.deleteComment(b,teacher,m,'later');assert.equal(c.publicResponses(b,p,peer).comments.length,0);assert.equal(c.publicResponses(b,p,peer).deletedComments.length,0);assert.equal(c.publicResponses(b,p,student).deletedComments.length,1);
 assert.equal(c.deleteComment(b,teacher,m,'later').changed,false);assert.throws(()=>c.restoreComment(b,student,{...m,operationId:'response-restore1'},'later'),err('COMMENT_CONFLICT'));
 c.restoreComment(b,student,{...m,baseRevision:2,operationId:'response-restore1'},'later');assert.equal(c.publicResponses(b,p,peer).comments[0].body,input.body);assert.equal(p.comments[0].revision,3);
 assert.throws(()=>c.deleteComment(b,teacher,m,'later'),err('COMMENT_CONFLICT'));assert.equal(p.revision,1);
});
test('comment retries after deletion never resurrect or duplicate the comment',()=>{
 const {b,p}=setup(),input=comment(p);c.addComment(b,student,input,'now');c.deleteComment(b,student,mutation(p,input.operationId),'later');const version=b.version;
 assert.equal(c.addComment(b,student,input,'later').changed,false);assert.equal(p.comments.length,1);assert.equal(b.version,version);assert.ok(p.comments[0].deletedAt);
});
test('outsiders/removed members and pending/rejected/deleted posts cannot be interacted with',()=>{
 const {b,p}=setup();c.addComment(b,student,comment(p),'now');const calls=[()=>c.setPostLike(b,student,like(p)),()=>c.addComment(b,student,comment(p),'now'),()=>c.deleteComment(b,student,mutation(p,'response-comment1'),'now')];
 for(const identity of [{sub:'outsider'},peer]){if(identity===peer)b.members.find(m=>m.sub==='peer').status='removed';assert.throws(()=>c.setPostLike(b,identity,like(p)),err('JOIN_REQUIRED'));assert.throws(()=>c.addComment(b,identity,comment(p),'now'),err('JOIN_REQUIRED'));}
 for(const status of ['pending','rejected']){p.status=status;for(const fn of calls)assert.throws(fn,err('RESPONSE_UNAVAILABLE'));}p.status='published';p.deletedAt='now';for(const fn of calls)assert.throws(fn,err('RESPONSE_UNAVAILABLE'));
});
test('public responses expose counts, own state and permitted trash without account IDs or receipts',()=>{
 const {b,p}=setup();c.setPostLike(b,student,like(p));c.addComment(b,student,comment(p),'now');
 for(const identity of [teacher,student,peer]){const view=c.publicBoard(b,identity),raw=JSON.stringify(view);assert.equal(raw.includes('"sub"'),false);assert.equal(raw.includes('authorSub'),false);assert.equal(raw.includes('operationId'),false);assert.equal(raw.includes('response-like-0001'),false);assert.equal(view.posts[0].responses.comments[0].canManage,identity!==peer);}
});
test('post editing, moving, deletion and restoration preserve all interactions',()=>{
 const {b,p}=setup();c.setPostLike(b,student,like(p));c.addComment(b,student,comment(p),'now');const saved=JSON.stringify([p.likes,p.comments]);
 c.updatePost(b,teacher,{...postInput,operationId:'response-edit0001',postId:p.id,baseRevision:p.revision,title:'更新標題'},'later');
 c.movePost(b,teacher,{postId:p.id,operationId:'response-move0001',targetSectionId:'share',beforePostId:null,baseRevision:p.revision,baseOrderRevision:c.postOrderRevision(b)});
 c.deletePost(b,teacher,{postId:p.id,operationId:'response-postdel1',baseRevision:p.revision},'later');c.restorePost(b,teacher,{postId:p.id,operationId:'response-postres1',baseRevision:p.revision},'later');assert.equal(JSON.stringify([p.likes,p.comments]),saved);
});
test('posting pause still allows responses to published work, consistently with polls',()=>{
 const {b,p}=setup();c.setLocked(b,teacher,true);c.setPostLike(b,student,like(p));c.addComment(b,student,comment(p),'now');assert.equal(c.publicResponses(b,p,teacher).comments.length,1);assert.equal(b.locked,true);
});
test('comment storage limits count archived comments and still acknowledge saved retries',()=>{
 const {b,p}=setup();for(let i=0;i<500;i++)c.addComment(b,student,comment(p,{operationId:'response-limit-'+String(i).padStart(4,'0')}),'now');p.comments[0].deletedAt='later';assert.throws(()=>c.addComment(b,student,comment(p),'now'),err('COMMENT_LIMIT'));assert.equal(c.addComment(b,student,comment(p,{operationId:'response-limit-0000'}),'now').changed,false);
 const other={...p,id:'another',comments:Array(4501).fill(p.comments[0])};b.posts.push(other);p.comments.pop();assert.throws(()=>c.addComment(b,student,comment(p),'now'),err('COMMENT_LIMIT'));
});
test('generated RPC persists two identities, authenticates and safely retries uncertain writes',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.ctx.submitPost(token,postInput);h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));const p={id:postInput.operationId};
 assert.equal(h.ctx.addComment('invalid',comment(p)).error.code,'LOGIN_REQUIRED');
 for(const [name,input]of [['addComment',comment(p)],['setPostLike',like(p)],['deleteComment',mutation(p,'response-comment1')],['restoreComment',mutation(p,'response-comment1',{baseRevision:2,operationId:'response-restore1'})]]){
   h.failAfterWrite();assert.equal(h.ctx[name](token,input).ok,false);const file=h.properties.get('MYPAD_DATA_ID'),before=JSON.parse(h.files.get(file));const retry=h.ctx[name](token,input);assert.equal(retry.ok,true);assert.equal(retry.value.saved,true);assert.equal(JSON.parse(h.files.get(file)).version,before.version);
 }
 h.session('teacher');h.ctx.addComment(token,comment(p,{operationId:'response-teacher1',body:'老師回應'}));const view=h.ctx.getBoard(token).value.posts[0];assert.equal(view.responses.likeCount,1);assert.equal(view.responses.comments.length,2);assert.equal(view.revision,1);
});
