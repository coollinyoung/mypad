import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const post={operationId:'cl-post-000000001',title:'互相回應',body:'想法分享',sectionId:'notice'};
const comment={operationId:'cl-comment-000001',postId:post.operationId,body:'我認同這個想法'};
const like=(extra={})=>({operationId:'cl-like-000000001',postId:post.operationId,commentId:comment.operationId,liked:true,baseRevision:0,...extra});
const err=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'created');c.joinBoard(b,student,'joined');c.joinBoard(b,peer,'joined');const p=c.submitPost(b,teacher,post,'created').post;c.addComment(b,student,comment,'created');return{b,p,m:p.comments[0]};}
const view=(b,p,identity)=>c.publicResponses(b,p,identity).comments[0];
test('legacy comments start at zero likes and client-supplied likes/identities are ignored',()=>{
 const {b,p,m}=setup();assert.equal(view(b,p,teacher).likeCount,0);assert.equal(view(b,p,teacher).liked,false);assert.equal(view(b,p,teacher).likeRevision,0);
 c.addComment(b,teacher,{...comment,operationId:'cl-forged-0000001',likes:[{sub:'peer',liked:true}]},'created');assert.equal(p.comments[1].likes,undefined);
 c.setCommentLike(b,peer,like({sub:'teacher',authorSub:'teacher',likeCount:99}));assert.equal(m.likes.length,1);assert.equal(m.likes[0].sub,'peer');assert.equal(view(b,p,teacher).likeCount,1);
});
test('each teacher/student has one like per comment, can cancel and like again independently',()=>{
 const {b,p,m}=setup();c.setCommentLike(b,teacher,like());c.setCommentLike(b,student,like());c.setCommentLike(b,peer,like());assert.equal(view(b,p,teacher).likeCount,3);
 c.setCommentLike(b,student,like({liked:false,baseRevision:1,operationId:'cl-unlike-0000001'}));assert.equal(view(b,p,student).likeCount,2);assert.equal(view(b,p,student).liked,false);assert.equal(view(b,p,teacher).liked,true);
 c.setCommentLike(b,student,like({baseRevision:2,operationId:'cl-relike-0000001'}));assert.equal(view(b,p,student).likeCount,3);assert.equal(m.likes.length,3);
 c.addComment(b,student,{...comment,operationId:'cl-comment-000002'},'created');c.setCommentLike(b,teacher,like({commentId:'cl-comment-000002'}));assert.equal(p.comments[1].likes.length,1);assert.equal(m.likes.length,3);
});
test('safe like retries, no-op writes and revision checks prevent duplicates or old-tab reversals',()=>{
 const {b,p}=setup();c.setCommentLike(b,teacher,like());const snapshot=JSON.stringify(b);assert.equal(c.setCommentLike(b,teacher,like()).changed,false);assert.equal(JSON.stringify(b),snapshot);
 assert.throws(()=>c.setCommentLike(b,teacher,like({liked:false})),err('OPERATION_CONFLICT'));
 assert.equal(c.setCommentLike(b,teacher,like({baseRevision:1,operationId:'cl-noop-000000001'})).changed,false);
 c.setCommentLike(b,teacher,like({liked:false,baseRevision:1,operationId:'cl-unlike-0000001'}));assert.throws(()=>c.setCommentLike(b,teacher,like()),err('LIKE_CONFLICT'));assert.equal(view(b,p,teacher).likeCount,0);
 for(const extra of [{liked:1},{liked:null},{baseRevision:-1},{baseRevision:'0'},{operationId:'bad'}])assert.throws(()=>c.setCommentLike(b,peer,like(extra)),err('INVALID_INPUT'));
});
test('membership, parent post visibility, comment existence and deletion are enforced',()=>{
 const {b,p,m}=setup();assert.throws(()=>c.setCommentLike(b,{sub:'outsider'},like()),err('JOIN_REQUIRED'));b.members.find(m=>m.sub==='peer').status='removed';assert.throws(()=>c.setCommentLike(b,peer,like()),err('JOIN_REQUIRED'));
 assert.throws(()=>c.setCommentLike(b,teacher,like({commentId:'unknown'})),err('COMMENT_NOT_FOUND'));
 const other=c.submitPost(b,teacher,{...post,operationId:'cl-post-000000002'},'created').post;assert.throws(()=>c.setCommentLike(b,teacher,like({postId:other.id})),err('COMMENT_NOT_FOUND'));
 for(const status of ['pending','rejected']){p.status=status;assert.throws(()=>c.setCommentLike(b,teacher,like()),err('RESPONSE_UNAVAILABLE'));}p.status='published';p.deletedAt='deleted';assert.throws(()=>c.setCommentLike(b,teacher,like()),err('RESPONSE_UNAVAILABLE'));delete p.deletedAt;
 m.deletedAt='deleted';assert.throws(()=>c.setCommentLike(b,teacher,like()),err('COMMENT_DELETED'));assert.throws(()=>c.setCommentLike(b,teacher,like({liked:false})),err('COMMENT_DELETED'));
});
test('comment likes leave content/order/edited time/post likes/polls intact and do not invalidate open edits',()=>{
 const {b,p,m}=setup();c.setPostLike(b,teacher,{...like(),operationId:'cl-postlike-00001'});const before=structuredClone(p),order=c.postOrderRevision(b),version=b.version;
 c.setLocked(b,teacher,true);c.setCommentLike(b,teacher,like());assert.equal(m.revision,1);assert.equal(m.updatedAt,undefined);assert.equal(p.revision,1);assert.equal(c.postOrderRevision(b),order);assert.equal(b.version,version+2);
 const withoutCommentLikes=x=>({...x,comments:x.comments.map(({likes,...rest})=>rest)});assert.deepEqual(withoutCommentLikes(p),withoutCommentLikes(before));
 c.updateComment(b,student,{postId:p.id,commentId:m.id,operationId:'cl-edit-000000001',baseRevision:1,body:'補充想法'},'edited');assert.equal(view(b,p,teacher).likeCount,1);assert.equal(m.revision,2);assert.equal(m.updatedAt,'edited');
 c.deleteComment(b,teacher,{postId:p.id,commentId:m.id,operationId:'cl-delete-000001',baseRevision:2},'deleted');c.restoreComment(b,teacher,{postId:p.id,commentId:m.id,operationId:'cl-restore-00001',baseRevision:3},'restored');assert.equal(view(b,p,teacher).likeCount,1);assert.equal(view(b,p,teacher).liked,true);
});
test('public comment likes expose only total and own state, never liker identities or operation receipts',()=>{
 const {b,p}=setup();c.setCommentLike(b,student,like());c.setCommentLike(b,teacher,like());for(const identity of [teacher,student,peer]){const v=view(b,p,identity);assert.equal(v.likeCount,2);assert.equal(v.liked,identity!==peer);assert.equal(v.likeRevision,identity!==peer?1:0);const board=c.publicBoard(b,identity),raw=JSON.stringify(board);for(const privateKey of ['"sub"','"operationId"','cl-like-000000001'])assert.equal(raw.includes(privateKey),false);assert.equal(JSON.stringify(board.posts).includes('"likes"'),false);assert.equal(typeof board.settings.likes,'boolean');}
});
test('generated RPC persists comment likes/unlikes once after uncertain writes and enforces membership',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.ctx.submitPost(token,post);h.ctx.addComment(token,comment);assert.equal(h.ctx.setCommentLike('bad',like()).error.code,'LOGIN_REQUIRED');h.session('student');assert.equal(h.ctx.setCommentLike(token,like()).error.code,'JOIN_REQUIRED');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));
 for(const input of [like(),like({liked:false,baseRevision:1,operationId:'cl-unlike-0000001'})]){h.failAfterWrite();assert.equal(h.ctx.setCommentLike(token,input).ok,false);const file=h.properties.get('MYPAD_DATA_ID'),saved=JSON.parse(h.files.get(file));const retry=h.ctx.setCommentLike(token,input);assert.equal(retry.ok,true);assert.equal(retry.value.saved,true);assert.equal(JSON.parse(h.files.get(file)).version,saved.version);const v=h.ctx.getBoard(token).value.posts[0];assert.equal(v.responses.comments[0].liked,input.liked);assert.equal(v.responses.comments[0].likeCount,input.liked?1:0);assert.equal(v.responses.likeCount,0);assert.equal(v.responses.comments[0].revision,1);}
 h.session('teacher');assert.equal(h.ctx.setCommentLike(token,like()).ok,true);assert.equal(h.ctx.getBoard(token).value.posts[0].responses.comments[0].likeCount,1);
});
