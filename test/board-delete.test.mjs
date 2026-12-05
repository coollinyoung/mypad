import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const op=n=>n.toString(16).padStart(64,'0');
function setup(){const h=harness();h.init();h.token=h.session('teacher');h.ctx.submitPost(h.token,{operationId:'delete-board-source01',title:'保留的教材',body:'原內容',sectionId:'notice'});h.root=h.properties.get('MYPAD_DATA_ID');return h;}
function copy(h,n=1){const request={operationId:op(n),title:'課程副本 '+n,baseVersion:h.ctx.getBoard(h.token).value.version},r=h.ctx.copyBoard(h.token,request);assert.equal(r.ok,true);return{...r.value,request};}
const call=(h,b,name,...args)=>h.ctx.boardRpc(b,name,[h.token,...args]);
function input(h,id,n=20,deleted=false){const list=h.ctx.listBoards(h.token).value,entry=(deleted?list.deletedBoards:list.boards).find(b=>b.id===id);assert.ok(entry);return{boardId:id,expectedTitle:entry.title,baseRevision:entry.revision,operationId:op(n)};}
test('deleting a copied board removes active listing, blocks cached reads and mutations, and preserves all Drive bytes',()=>{
 const h=setup(),b=copy(h),before=[...h.files];call(h,b.boardId,'getBoard');const r=h.ctx.deleteBoard(h.token,input(h,b.boardId));assert.equal(r.ok,true,JSON.stringify(r));
 assert.deepEqual([...h.files],before);assert.equal(h.ctx.listBoards(h.token).value.boards.length,1);assert.equal(h.ctx.listBoards(h.token).value.deletedBoards[0].id,b.boardId);
 assert.equal(call(h,b.boardId,'getBoard').value.deleted,true);assert.equal(call(h,b.boardId,'submitPost',{}).error.code,'BOARD_DELETED');assert.equal(call(h,b.boardId,'getEmbedBoard').error.code,'BOARD_DELETED');
 assert.equal(h.ctx.getBoard(h.token).value.posts.length,1);h.session('student');const view=call(h,b.boardId,'getBoard').value;assert.equal(view.role,'student');assert.equal(view.posts.length,0);assert.equal(call(h,b.boardId,'joinClass',b.joinCode).error.code,'BOARD_DELETED');
});
test('deletion and restoration require the teacher even through the deleted board route',()=>{
 const h=setup(),b=copy(h),request=input(h,b.boardId);h.session('student');for(const fn of ['deleteBoard','restoreBoard'])assert.equal(h.ctx[fn](h.token,request).error.code,'FORBIDDEN');
 h.session('teacher');assert.equal(h.ctx.deleteBoard(h.token,request).ok,true);h.session('student');for(const fn of ['deleteBoard','restoreBoard','listBoards'])assert.equal(call(h,b.boardId,fn,request).error.code,'FORBIDDEN');
});

test('members, outsiders and another teacher cannot manage root or copied boards through either RPC route',()=>{
 const h=setup(),b=copy(h);h.session('student');
 assert.equal(h.ctx.joinClass(h.token,h.properties.get('MYPAD_JOIN_CODE')).ok,true);
 assert.equal(call(h,b.boardId,'joinClass',b.joinCode).ok,true);
 let operation=100;
 for(const boardId of ['',b.boardId]){
  h.session('teacher');const deletion=input(h,boardId,operation++);
  for(const deleted of [false,true]){
   h.session('teacher');if(deleted)assert.equal(h.ctx.deleteBoard(h.token,deletion).ok,true);
   const request=input(h,boardId,operation++,deleted),properties=[...h.properties],files=[...h.files];
   for(const subject of ['student','outsider','another-teacher']){
    h.session(subject);
    const spoofed={...request,role:'teacher',ownerSub:'teacher',identity:{sub:'teacher'}};
    for(const method of ['deleteBoard','restoreBoard']){
     for(const result of [h.ctx[method](h.token,spoofed),call(h,b.boardId,method,spoofed)]){
      assert.equal(result.ok,false);assert.equal(result.error.code,'FORBIDDEN');
      assert.equal(result.error.message,'只有老師可以刪除或還原看板。');
     }
    }
    assert.equal(h.ctx.listBoards(h.token).error.code,'FORBIDDEN');
    assert.equal(call(h,b.boardId,'listBoards').error.code,'FORBIDDEN');
   }
   for(const method of ['deleteBoard','restoreBoard']){
    assert.equal(h.ctx[method]('invalid-session',request).error.code,'LOGIN_REQUIRED');
    assert.equal(h.ctx.boardRpc(b.boardId,method,['invalid-session',request]).error.code,'LOGIN_REQUIRED');
   }
   assert.deepEqual([...h.properties],properties,'Rejected requests must not change board metadata');
   assert.deepEqual([...h.files],files,'Rejected requests must not change Drive content');
  }
  h.session('teacher');const restoration=input(h,boardId,operation++,true);
  assert.equal(h.ctx.restoreBoard(h.token,restoration).ok,true);
  const restoredProperties=[...h.properties],restoredFiles=[...h.files];h.session('student');
  assert.equal(h.ctx.deleteBoard(h.token,deletion).error.code,'FORBIDDEN');
  assert.equal(h.ctx.restoreBoard(h.token,restoration).error.code,'FORBIDDEN');
  assert.deepEqual([...h.properties],restoredProperties,'Teacher operation receipts must not authorize a student replay');
  assert.deepEqual([...h.files],restoredFiles);
 }
});
test('root and final board may be deleted; teacher can still sign in, list and restore without data or code changes',()=>{
 const h=setup(),before=h.files.get(h.root),code=h.properties.get('MYPAD_JOIN_CODE');assert.equal(h.ctx.deleteBoard(h.token,input(h,'')).ok,true);
 assert.equal(h.ctx.getBoard(h.token).value.deleted,true);assert.equal(h.ctx.getPublicInfo().value.ready,true);assert.ok(h.ctx.doGet({parameter:{}}).text.includes('deletedBoardPanel'));
 const list=h.ctx.listBoards(h.token).value;assert.equal(list.boards.length,0);assert.equal(list.deletedBoards.length,1);
 assert.equal(h.ctx.submitPost(h.token,{}).error.code,'BOARD_DELETED');assert.equal(h.ctx.copyBoard(h.token,{operationId:op(9),title:'不得複製',baseVersion:1}).error.code,'BOARD_DELETED');
 assert.equal(h.ctx.restoreBoard(h.token,input(h,'',21,true)).ok,true);assert.equal(h.files.get(h.root),before);assert.equal(h.properties.get('MYPAD_JOIN_CODE'),code);assert.equal(h.ctx.getBoard(h.token).value.posts[0].title,'保留的教材');
});
test('confirmation checks current board name and management revision before state changes',()=>{
 const h=setup(),b=copy(h),request=input(h,b.boardId),view=call(h,b.boardId,'getBoard').value;
 call(h,b.boardId,'setBoardAppearance',{operationId:'rename-before-delete01',title:'改名後的課程',description:'',backgroundId:null,baseRevision:view.appearance.revision});
 assert.equal(h.ctx.deleteBoard(h.token,request).error.code,'BOARD_STATE_CONFLICT');assert.equal(h.ctx.listBoards(h.token).value.boards.length,2);
 const next=input(h,b.boardId,22);assert.equal(h.ctx.deleteBoard(h.token,next).ok,true);assert.equal(h.ctx.restoreBoard(h.token,{...next,operationId:op(23)}).error.code,'BOARD_STATE_CONFLICT');
 for(const changed of [{boardId:'arbitrary-file'},{boardId:null},{expectedTitle:''},{baseRevision:0},{operationId:'x'}])assert.equal(h.ctx.deleteBoard(h.token,{...next,...changed}).error.code,'INVALID_INPUT');
});
test('lost acknowledgement replays one deletion; an old operation cannot delete a restored board or resurrect a removed copy',()=>{
 const h=setup(),b=copy(h),request=input(h,b.boardId),set=h.properties.set.bind(h.properties);let fail=true;
 h.properties.set=(k,v)=>{set(k,v);if(fail&&k==='MYPAD_BOARD_META_'+b.boardId){fail=false;throw Error('lost property acknowledgement');}return h.properties;};
 assert.equal(h.ctx.deleteBoard(h.token,request).ok,false);const retry=call(h,b.boardId,'deleteBoard',request);assert.equal(retry.ok,true);assert.equal(retry.value.revision,2);assert.equal(retry.value.replayed,true);
 assert.equal(h.ctx.copyBoard(h.token,b.request).error.code,'BOARD_DELETED');assert.equal(h.ctx.listBoards(h.token).value.deletedBoards.length,1);
 const restore=input(h,b.boardId,30,true);assert.equal(call(h,b.boardId,'restoreBoard',restore).ok,true);assert.equal(h.ctx.deleteBoard(h.token,request).error.code,'BOARD_STATE_CONFLICT');assert.equal(call(h,b.boardId,'getBoard').value.deleted,undefined);
 assert.equal(h.ctx.restoreBoard(h.token,restore).value.replayed,true);
});
test('deleting a source board never removes shared attachments from its copies; restoring keeps student membership',()=>{
 const h=setup(),asset={id:op(60),name:'教材.pdf',mime:'application/pdf',base64:Buffer.from('%PDF-1.4 shared').toString('base64')};h.ctx.uploadAttachment(h.token,asset);h.ctx.submitPost(h.token,{operationId:'delete-board-file001',title:'附件教材',body:'',sectionId:'notice',attachmentIds:[asset.id]});
 const b=copy(h),post=call(h,b.boardId,'getBoard').value.posts.find(p=>p.attachments.length);h.session('student');call(h,b.boardId,'joinClass',b.joinCode);h.session('teacher');
 assert.equal(h.ctx.deleteBoard(h.token,input(h,'')).ok,true);assert.equal(call(h,b.boardId,'getAttachment',post.id,post.attachments[0].id).value.base64,asset.base64);
 assert.equal(call(h,b.boardId,'deleteBoard',input(h,b.boardId,31)).ok,true);assert.equal(call(h,b.boardId,'getAttachment',post.id,post.attachments[0].id).error.code,'BOARD_DELETED');
 assert.equal(call(h,b.boardId,'restoreBoard',input(h,b.boardId,32,true)).ok,true);h.session('student');assert.equal(call(h,b.boardId,'getAttachment',post.id,post.attachments[0].id).value.base64,asset.base64);
});
test('deleted copied board still serves login shell, but no student preview, activity or export routes',()=>{
 const h=setup(),b=copy(h);h.ctx.deleteBoard(h.token,input(h,b.boardId));assert.ok(h.ctx.doGet({parameter:{board:b.boardId}}).text.includes('data-board="'+b.boardId+'"'));
 assert.equal(h.ctx.boardRpc(b.boardId,'beginLogin',['b'.repeat(43)]).ok,true);
 for(const method of ['getStudentBoard','getWordCloud','getShareInfo','exportBoard','getBoardBackground'])assert.equal(call(h,b.boardId,method,op(1)).error.code,'BOARD_DELETED');
 assert.equal(h.ctx.getBoard(h.token).value.deleted,undefined);
});
