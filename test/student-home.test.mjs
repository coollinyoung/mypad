import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const hex=n=>n.toString(16).padStart(64,'0');
const ok=r=>{assert.ok(r.ok,JSON.stringify(r));return r.value;};
function setup(){
 const h=harness();h.init();
 const make=n=>ok(h.ctx.createBlankBoard(h.session('teacher'),{operationId:hex(n),title:'課程 '+n}));
 return {h,a:make(80),b:make(81),privateBoard:make(82)};
}
function edit(h,id,fn){
 const dataId=id?JSON.parse(h.properties.get('MYPAD_BOARD_META_'+id)).dataId:h.properties.get('MYPAD_DATA_ID');
 const b=JSON.parse(h.files.get(dataId));fn(b);h.files.set(dataId,JSON.stringify(b));
}
function join(h,course){ok(h.ctx.boardRpc(course.boardId,'joinClass',[h.session('student'),course.joinCode]));}

test('student homepage lists two joined courses without root membership, in both RPC routes, without writes',()=>{
 const {h,a,b}=setup();join(h,a);join(h,b);
 edit(h,a.boardId,b=>{b.posts=[
   {id:hex(1),status:'draft',authorSub:'teacher'},
   {id:hex(2),status:'published',authorSub:'teacher'},
   {id:hex(3),status:'pending',authorSub:'student'},
   {id:hex(4),status:'published',authorSub:'student',deletedAt:'now'}];});
 const before=[...h.files],props=[...h.properties],token=h.session('student');
 for(const read of [()=>h.ctx.listMyBoards(token),()=>h.ctx.boardRpc(a.boardId,'listMyBoards',[token])]){
   const r=ok(read());assert.equal(r.canCreate,false);assert.deepEqual(Array.from(r.boards,b=>b.id).sort(),[a.boardId,b.boardId].sort());
   assert.equal(r.boards[0].postCount,2);assert.equal(r.deletedBoards.length,0);
   for(const c of r.boards){assert.equal(c.canManage,false);assert.equal(c.role,'student');
     for(const forbidden of ['folderUrl','storageReady','revision','joinCode','members','ownerSub','dataId'])assert.ok(!(forbidden in c));
   }
 }
 assert.deepEqual([...h.files],before);assert.deepEqual([...h.properties],props);
 assert.equal(h.ctx.getBoard(token).error.code,'JOIN_REQUIRED');
 assert.equal(h.ctx.listBoards(token).error.code,'FORBIDDEN');
 assert.equal(h.ctx.createBlankBoard(token,{operationId:hex(90),title:'拒絕',sourceBoardId:a.boardId}).error.code,'FORBIDDEN');
 assert.equal(h.ctx.deleteBoard(token,{boardId:a.boardId,expectedTitle:a.title,baseRevision:1,operationId:hex(91)}).error.code,'FORBIDDEN');
});
test('homepage rechecks removed members and deleted boards, and gives an empty list to a new student',()=>{
 const {h,a,b}=setup();join(h,a);join(h,b);
 assert.equal(ok(h.ctx.listMyBoards(h.session('student'))).boards.length,2);
 edit(h,a.boardId,b=>b.members[0].status='removed');
 ok(h.ctx.deleteBoard(h.session('teacher'),{boardId:b.boardId,expectedTitle:b.title,baseRevision:1,operationId:hex(92)}));
 for(const sub of ['student','new-student']){
   const r=ok(h.ctx.listMyBoards(h.session(sub)));assert.equal(r.boards.length,0);assert.equal(r.deletedBoards.length,0);assert.equal(r.canCreate,false);
 }
 assert.equal(h.ctx.listMyBoards('missing').error.code,'LOGIN_REQUIRED');
});
test('mixed teacher/student homepage retains per-course capabilities and no teacher trash for students',()=>{
 const {h,a,b}=setup();join(h,a);join(h,b);
 edit(h,a.boardId,b=>b.coTeachers=[{email:'student@example.test'}]);
 const r=ok(h.ctx.listMyBoards(h.session('student')));assert.equal(r.canCreate,true);
 assert.equal(r.boards.find(c=>c.id===a.boardId).canManage,true);
 assert.equal(r.boards.find(c=>c.id===b.boardId).canManage,false);
 assert.equal(ok(h.ctx.listBoards(h.session('student'))).boards.length,1);
});
test('student card background checks membership, active board and exact current asset on every read',()=>{
 const {h,a}=setup(),png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3ioAAAAASUVORK5CYII=','base64');
 const teacher=h.session('teacher'),asset=hex(93);
 ok(h.ctx.boardRpc(a.boardId,'uploadBoardBackground',[teacher,{id:asset,name:'背景.png',mime:'image/png',base64:png.toString('base64')} ]));
 ok(h.ctx.boardRpc(a.boardId,'setBoardAppearance',[teacher,{title:a.title,description:'',backgroundId:asset,backgroundTheme:{type:'upload'},baseRevision:1,operationId:hex(94)}]));
 assert.equal(h.ctx.getMyBoardBackground(h.session('student'),a.boardId,asset).error.code,'JOIN_REQUIRED');
 join(h,a);const student=h.session('student');
 assert.equal(ok(h.ctx.getMyBoardBackground(student,a.boardId,asset)).base64,png.toString('base64'));
 assert.equal(ok(h.ctx.boardRpc(a.boardId,'getMyBoardBackground',[student,a.boardId,asset])).base64,png.toString('base64'));
 assert.equal(h.ctx.getMyBoardBackground(student,a.boardId,hex(95)).error.code,'NOT_FOUND');
 edit(h,a.boardId,b=>b.members[0].status='removed');assert.equal(h.ctx.getMyBoardBackground(student,a.boardId,asset).error.code,'JOIN_REQUIRED');
 edit(h,a.boardId,b=>b.members[0].status='active');
 ok(h.ctx.deleteBoard(h.session('teacher'),{boardId:a.boardId,expectedTitle:a.title,baseRevision:1,operationId:hex(96)}));
 assert.equal(h.ctx.getMyBoardBackground(h.session('student'),a.boardId,asset).error.code,'NOT_FOUND');
});
