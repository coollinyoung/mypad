import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {setupResponses} from '../src/responses-client.js';

// Exercise the generated server artifact with distinct authenticated subjects.
// The harness gives all identities the same display name, so names cannot grant ownership.
function fixture(copied){
 const h=harness();h.init();let token=h.session('teacher'),boardId='',code=h.properties.get('MYPAD_JOIN_CODE'),serial=100;
 const op=()=>String(++serial).padStart(64,'0');
 const ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return r.value;};
 if(copied){const original=ok(h.ctx.getBoard(token)),copy=ok(h.ctx.copyBoard(token,{operationId:op(),title:'權限測試副本',baseVersion:original.version}));boardId=copy.boardId;code=copy.joinCode;}
 const as=subject=>{token=h.session(subject);};
 const call=(method,...args)=>boardId?h.ctx.boardRpc(boardId,method,[token,...args]):h.ctx[method](token,...args);
 const initialBoard=ok(call('getBoard')),sectionId=initialBoard.sections[0].id;
 ok(call('setModeration',false,initialBoard.moderationRevision));
 for(const subject of ['alice','bob']){as(subject);ok(call('joinClass',code));}
 const posts={},comments={};
 for(const subject of ['alice','bob','teacher']){as(subject);posts[subject]=ok(call('submitPost',{operationId:op(),title:subject+' 的貼文',body:'原始內容',sectionId})).id;}
 // All comments live on Alice's post. Owning a post does not confer ownership of comments.
 for(const subject of ['teacher','alice','bob']){as(subject);comments[subject]=op();ok(call('addComment',{operationId:comments[subject],postId:posts.alice,body:subject+' 的留言',...(subject==='bob'?{parentId:comments.teacher}:{})}));}
 const raw=()=>JSON.parse(h.files.get(boardId?JSON.parse(h.properties.get('MYPAD_BOARD_META_'+boardId)).dataId:h.properties.get('MYPAD_DATA_ID')));
 const post=id=>raw().posts.find(p=>p.id===id);
 const comment=id=>post(posts.alice).comments.find(c=>c.id===id);
 const request=(kind,id,body='修改內容')=>kind==='post'?{operationId:op(),postId:id,baseRevision:post(id).revision,title:'修改標題',body,sectionId}:{operationId:op(),postId:posts.alice,commentId:id,baseRevision:comment(id).revision,body};
 const denied=(subject,method,input,code='FORBIDDEN')=>{
  as(subject);const files=[...h.files],props=[...h.properties],r=call(method,input);
  assert.equal(r.ok,false,subject+' '+method);assert.equal(r.error.code,code,JSON.stringify(r));
  assert.deepEqual([...h.files],files,'Rejected mutations must preserve all Drive bytes');
  assert.deepEqual([...h.properties],props,'Rejected mutations must preserve board metadata');
 };
 return{h,as,call,ok,op,posts,comments,raw,post,comment,request,denied};
}

for(const copied of [false,true]){
 const route=copied?'copied-board RPC':'original-board RPC';
 test(route+': students cannot edit/delete/restore others posts or comments, even their own post discussion',()=>{
  const s=fixture(copied);
  for(const [kind,owners] of [['post',['bob','teacher']],['comment',['bob','teacher']]])for(const owner of owners){
   const id=(kind==='post'?s.posts:s.comments)[owner],suffix=kind==='post'?'Post':'Comment';
   for(const deleted of [false,true]){
    if(deleted){s.as(owner);s.ok(s.call('delete'+suffix,s.request(kind,id)));}
    for(const method of ['update','delete','restore']){
     const input={...s.request(kind,id),authorSub:'alice',authorName:'Student',isMine:true,canManage:true,role:'teacher',identity:{sub:owner}};
     s.denied('alice',method+suffix,input);
     s.denied('outsider',method+suffix,input,'JOIN_REQUIRED');
    }
    s.as('alice');const view=s.ok(s.call('getBoard'));
    if(kind==='post'){
     assert.equal(view.trash.some(p=>p.id===id),false);
     if(!deleted)assert.equal(view.posts.find(p=>p.id===id).isMine,false);
    }else{
     const responses=view.posts.find(p=>p.id===s.posts.alice).responses;
     assert.equal(responses.deletedComments.some(c=>c.id===id),false);
     if(!deleted){const c=responses.comments.find(c=>c.id===id);assert.equal(c.isMine,false);assert.equal(c.canManage,false);}
     else{const placeholder=responses.comments.find(c=>c.id===id);if(placeholder)assert.deepEqual(Object.keys(placeholder).sort(),['deleted','id','parentId']);}
    }
   }
   s.as(owner);const restore=s.request(kind,id);s.ok(s.call('restore'+suffix,restore));
   s.denied('alice','restore'+suffix,restore); // A successful owner's receipt cannot authorize another user.
  }
 });


 test(route+': teacher can remove student replies, comments and posts without taking ownership',()=>{
  const s=fixture(copied);
  s.as('teacher');
  const read=()=>s.ok(s.call('getBoard')).posts.find(p=>p.id===s.posts.alice);
  assert.equal(read().canDelete,true);
  for(const who of ['bob','alice']){
   s.ok(s.call('deleteComment',s.request('comment',s.comments[who])));
   assert.ok(s.comment(s.comments[who]).deletedAt);
  }
  assert.equal(read().responses.comments.length,1);
  const request=s.request('post',s.posts.alice);
  assert.equal(s.ok(s.call('deletePost',request)).deleted,true);
  assert.equal(read(),undefined);
  assert.equal(s.post(s.posts.alice).authorSub,'alice');
  s.as('alice');assert.ok(s.ok(s.call('getBoard')).trash.some(p=>p.id===s.posts.alice));
 });

 test(route+': authors can complete all six operations without changing other content or reply ownership',()=>{
  const s=fixture(copied);
  for(const kind of ['post','comment']){
   const id=(kind==='post'?s.posts:s.comments).alice,suffix=kind==='post'?'Post':'Comment';
   for(const method of ['update','delete','restore']){
    const othersBefore=kind==='post'?s.raw().posts.filter(p=>p.id!==id):s.post(s.posts.alice).comments.filter(c=>c.id!==id);
    const request={...s.request(kind,id),authorSub:'bob',authorName:'偽造姓名',createdAt:'fake'};
    s.as('alice');s.ok(s.call(method+suffix,request));
    const own=kind==='post'?s.post(id):s.comment(id);assert.equal(own.authorSub,'alice');assert.equal(own.authorName,'Student');assert.notEqual(own.createdAt,'fake');
    const othersAfter=kind==='post'?s.raw().posts.filter(p=>p.id!==id):s.post(s.posts.alice).comments.filter(c=>c.id!==id);
    assert.deepEqual(othersAfter,othersBefore);
    s.denied('bob',method+suffix,request);
    s.as('alice');const view=s.ok(s.call('getBoard'));
    if(kind==='post')assert.equal(view.trash.some(p=>p.id===id),method==='delete');
    else assert.equal(view.posts.find(p=>p.id===s.posts.alice).responses.deletedComments.some(c=>c.id===id),method==='delete');
   }
  }
  assert.equal(s.comment(s.comments.bob).parentId,s.comments.teacher);
  s.as('alice');s.ok(s.call('deleteComment',s.request('comment',s.comments.alice)));
  s.as('bob');s.ok(s.call('deletePost',s.request('post',s.posts.bob)));s.ok(s.call('deleteComment',s.request('comment',s.comments.bob)));
  s.as('alice');const view=s.ok(s.call('getBoard')),post=view.posts.find(p=>p.id===s.posts.alice),responses=post.responses;
  assert.equal(view.trash.some(p=>p.id===s.posts.bob),false);
  assert.deepEqual(Array.from(responses.deletedComments,c=>c.id),[s.comments.alice]);
  const window=new Window();globalThis.document=window.document;
  const ui=setupResponses({context:()=>({token:'student',identity:{sub:'alice'},board:view}),api:()=>{throw Error('Rendering must not mutate');},id:s.op,apply(){},refresh(){},render(){},tell(){},handle(){},store:{get(){return null;},set(){}}});
  const card=document.createElement('article');document.body.append(card);ui.decorate(card,post);
  for(const comment of [...responses.comments,...responses.deletedComments]){
   if(comment.deleted)continue;const row=card.querySelector('[data-comment-id="'+comment.id+'"]');assert.ok(row);
   const controls=Array.from(row.querySelectorAll('button'),b=>b.textContent);
   assert.equal(controls.includes('編輯留言'),comment.isMine&&!comment.deletedAt);
   assert.equal(controls.includes(comment.deletedAt?'還原留言':'刪除留言'),comment.isMine);
  }
  assert.equal(card.querySelector('[data-comment-id="'+s.comments.bob+'"]'),null);
 });
}
