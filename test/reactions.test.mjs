import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {reactionView} from '../src/reactions.js';
import {courseSnapshot} from '../src/course-package.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
const post={operationId:'reaction-post-00001',title:'表情測試',sectionId:'notice',body:'課堂分享'};
function setup(){const b=c.createBoard(teacher,'now');c.joinBoard(b,student,'now');c.joinBoard(b,peer,'now');const p=c.submitPost(b,teacher,post,'now').post;c.addComment(b,student,{postId:p.id,operationId:'reaction-comment-01',body:'一起努力'},'now');return{b,p};}
const input=(p,reaction,baseRevision=0,extra={})=>({postId:p.id,commentId:'reaction-comment-01',operationId:'reaction-operation-'+baseRevision,liked:!!reaction,reaction,baseRevision,...extra});
const err=code=>e=>e.code===code;

test('legacy likes retain their counts and personal revisions without rewriting stored data',()=>{
 const old=[{sub:'student',liked:true,revision:7},{sub:'peer',liked:false,revision:3}],before=JSON.stringify(old);
 assert.deepEqual(reactionView(old,student),{likeCount:1,liked:true,likeRevision:7,reaction:'like',reactionCounts:{like:1,heart:0,cheer:0,laugh:0}});assert.equal(JSON.stringify(old),before);
});
test('post and comment reactions can change and cancel; each identity has exactly one response',()=>{
 for(const method of ['setPostLike','setCommentLike']){
  const{b,p}=setup(),get=()=>method==='setPostLike'?c.publicResponses(b,p,student):c.publicResponses(b,p,student).comments[0];
  for(const [i,key]of ['like','heart','cheer','laugh'].entries()){c[method](b,student,input(p,key,i));assert.equal(get().reaction,key);assert.equal(get().likeCount,1);assert.equal(get().reactionCounts[key],1);}
  c[method](b,peer,input(p,'heart',0));assert.equal(get().likeCount,2);
  c[method](b,student,input(p,null,4));assert.equal(get().reaction,null);assert.equal(get().likeCount,1);assert.equal(get().reactionCounts.laugh,0);
  assert.equal((method==='setPostLike'?p:p.comments[0]).likes.length,2);assert.equal(p.revision,1);assert.equal(p.comments[0].revision,1);
 }
});
test('retries preserve selected reaction, prevent stale overwrites and reject forged types',()=>{
 const{b,p}=setup(),first=input(p,'heart');c.setPostLike(b,student,first);const v=b.version;
 assert.equal(c.setPostLike(b,student,first).changed,false);assert.equal(b.version,v);
 assert.throws(()=>c.setPostLike(b,student,{...first,reaction:'laugh'}),err('OPERATION_CONFLICT'));
 c.setPostLike(b,student,input(p,'cheer',1));assert.throws(()=>c.setPostLike(b,student,first),err('LIKE_CONFLICT'));
 for(const value of ['bad','<svg>',{},1,undefined,null])assert.throws(()=>c.setPostLike(b,peer,input(p,value,0,{liked:true,reaction:value===undefined?false:value})),err('INVALID_INPUT'));
 assert.throws(()=>c.setPostLike(b,peer,input(p,'heart',0,{liked:false})),err('INVALID_INPUT'));
});
test('teacher switch and membership rules apply to all four reactions',()=>{
 const{b,p}=setup();c.setPostLike(b,student,input(p,'heart'));b.interactions={likes:false};
 for(const reaction of ['like','heart','cheer','laugh'])assert.throws(()=>c.setPostLike(b,peer,input(p,reaction)),err('FEATURE_DISABLED'));
 assert.throws(()=>c.setPostLike(b,student,input(p,null,1)),err('FEATURE_DISABLED'));
 assert.equal(c.setPostLike(b,student,input(p,'heart',1)).changed,false);
});
test('reaction views reveal only aggregate counts and your own choice; course export excludes all reactions',()=>{
 const{b,p}=setup();c.setPostLike(b,student,input(p,'laugh'));c.setCommentLike(b,peer,input(p,'cheer'));
 const visible=JSON.stringify(c.publicResponses(b,p,teacher));assert.ok(!visible.includes('"sub"'));assert.ok(!visible.includes('operationId'));assert.equal(c.publicResponses(b,p,teacher).reaction,null);
 const exported=JSON.stringify(courseSnapshot(b,teacher).manifest.posts);for(const key of ['reaction','likes','comments','student','peer'])assert.ok(!exported.includes('"'+key+'"'));
 assert.throws(()=>c.setCommentLike(b,{sub:'outsider'},input(p,'heart')),err('JOIN_REQUIRED'));
});
test('Drive save/reload and lost-ack retry preserve a non-like reaction on copied-board RPC',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.ctx.submitPost(token,post);
 const plan={operationId:'a'.repeat(64),title:'表情獨立看板',baseVersion:h.ctx.getBoard(token).value.version};
 let result=h.ctx.copyBoard(token,plan);while(result.ok&&!result.value.saved)result=h.ctx.copyBoard(token,plan);assert.equal(result.ok,true);
 const boardId=result.value.boardId||result.value.id;
 const view=h.ctx.boardRpc(boardId,'getBoard',[token]).value,p=view.posts[0],payload=input(p,'cheer');
 h.failAfterWrite();assert.equal(h.ctx.boardRpc(boardId,'setPostLike',[token,payload]).ok,false);
 const retry=h.ctx.boardRpc(boardId,'setPostLike',[token,payload]);assert.equal(retry.ok,true);
 const saved=h.ctx.boardRpc(boardId,'getBoard',[token]).value.posts[0].responses;assert.equal(saved.reaction,'cheer');assert.equal(saved.likeCount,1);assert.equal(saved.likeRevision,1);
 assert.equal(h.ctx.getBoard(token).value.posts[0].responses.likeCount,0);
});
