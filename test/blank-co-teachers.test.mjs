import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
import * as core from '../src/core.js';
import {changeCoTeacher,teacherRoster} from '../src/co-teachers.js';
import {createBlankTeachingBoard,cloneTeachingBoard} from '../src/board-copy.js';
const op=n=>n.toString(16).padStart(64,'0'),owner={sub:'teacher',email:'teacher@example.test',name:'原老師'},co={sub:'coteacher',email:'co@example.test',name:'協同老師'},student={sub:'student',email:'student@example.test',name:'學生'};
const plain=x=>JSON.parse(JSON.stringify(x));
function setup(){const h=harness();h.init();h.token=h.session(owner.sub,owner.email);h.root=h.properties.get('MYPAD_DATA_ID');return h;}
function person(h,p){h.token=h.session(p.sub,p.email);}
function call(h,b,name,...args){return b?h.ctx.boardRpc(b,name,[h.token,...args]):h.ctx[name](h.token,...args);}
function blank(h,n=1){const r=h.ctx.createBlankBoard(h.token,{title:'新班共學牆',operationId:op(n)});assert.equal(r.ok,true,JSON.stringify(r));return r.value;}
function grant(h,b='',n=20,action='add'){const list=call(h,b,'getCoTeachers');assert.equal(list.ok,true,JSON.stringify(list));const r=call(h,b,'setCoTeacher',{email:co.email,action,baseRevision:list.value.revision,operationId:op(n)});assert.equal(r.ok,true,JSON.stringify(r));return r;}

test('blank board has one empty column and independent same-named private folder, JSON and join code',()=>{
 const h=setup(),before=h.files.get(h.root),r=blank(h),entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+r.boardId)),b=JSON.parse(h.files.get(entry.dataId));
 assert.equal(h.fileMetadata.get(entry.folderId).name,r.title);assert.deepEqual(h.fileMetadata.get(entry.folderId).parents,[h.properties.get('MYPAD_ROOT_ID')]);assert.deepEqual(h.fileMetadata.get(entry.dataId).parents,[entry.folderId]);assert.equal(h.fileMetadata.get(entry.dataId).name,'board.json');
 assert.equal(b.sections.length,1);for(const key of ['posts','members','assets'])assert.equal(b[key].length,0);assert.equal(b.description,'');assert.equal(b.backgroundId,undefined);assert.equal(b.wordClouds,undefined);assert.notEqual(r.joinCode,h.properties.get('MYPAD_JOIN_CODE'));assert.match(r.joinCode,/^\d{6}$/);assert.equal(h.files.get(h.root),before);
 assert.equal(call(h,r.boardId,'getShareInfo').value.url,r.url);assert.equal(call(h,r.boardId,'getBoard').value.driveUrl,'https://drive.google.com/drive/folders/'+entry.folderId);
 assert.equal(h.fileMetadata.get(entry.folderId).permissions.length,1);assert.equal(h.ctx.listBoards(h.token).value.boards.length,2);
});
test('uncertain blank creation resumes without duplicate files or rewriting subsequent posts',()=>{
 const h=setup(),input={title:'中斷仍可接續',operationId:op(2)};h.failAfterWrite();assert.equal(h.ctx.createBlankBoard(h.token,input).ok,false);const count=h.files.size;
 const r=h.ctx.createBlankBoard(h.token,input);assert.equal(r.ok,true);assert.equal(h.files.size,count);assert.equal(call(h,r.value.boardId,'submitPost',{operationId:op(12),title:'保存教材',body:'內容',sectionId:'notice'}).ok,true);
 assert.equal(h.ctx.createBlankBoard(h.token,input).ok,true);assert.equal(call(h,r.value.boardId,'getBoard').value.posts.length,1);assert.equal(h.ctx.createBlankBoard(h.token,{...input,title:'不同'}).error.code,'OPERATION_CONFLICT');
});
test('students and uninvited teachers cannot create blank boards or spoof management identity',()=>{
 const h=setup(),r=blank(h),before=[...h.files];for(const p of [student,co]){person(h,p);for(const b of ['',r.boardId]){assert.equal(call(h,b,'createBlankBoard',{title:'不應建立',operationId:op(3),identity:owner,role:'teacher'}).error.code,'FORBIDDEN');assert.equal(call(h,b,'getCoTeachers').error.code,'FORBIDDEN');assert.equal(call(h,b,'setCoTeacher',{email:p.email,action:'add',operationId:op(4),baseRevision:1,identity:owner}).error.code,'FORBIDDEN');}}assert.deepEqual([...h.files],before);
});
test('co-teacher invitation is per board, exact case-insensitive Google email, and allows direct entry without class code',()=>{
 const h=setup(),r=blank(h);grant(h,r.boardId);person(h,{...co,email:'CO@EXAMPLE.TEST'});assert.equal(call(h,r.boardId,'getBoard').value.role,'teacher');assert.equal(call(h,r.boardId,'joinClass','wrong').ok,true);assert.equal(h.ctx.getBoard(h.token).error.code,'JOIN_REQUIRED');
 const list=call(h,r.boardId,'listBoards').value;assert.deepEqual(plain(list.boards.map(b=>b.id)),[r.boardId]);assert.equal(list.boards[0].folderUrl,null);assert.equal(call(h,r.boardId,'getBoard').value.driveUrl,undefined);
 person(h,{...co,email:'other@example.test'});assert.equal(call(h,r.boardId,'getBoard').error.code,'JOIN_REQUIRED');
});
test('co-teacher can configure, add columns, moderate, change codes, manage activities and delete/restore only the invited board',()=>{
 const h=setup(),r=blank(h);grant(h,r.boardId);person(h,co);let view=call(h,r.boardId,'getBoard').value;
 assert.equal(call(h,r.boardId,'addSection',{name:'協同設計',operationId:op(30)}).ok,true);
 assert.equal(call(h,r.boardId,'setBoardSetting',{key:'comments',enabled:false,baseRevision:view.settingRevisions.comments,operationId:op(31)}).ok,true);
 assert.equal(call(h,r.boardId,'regenerateJoinCode',{operationId:op(32),baseRevision:1}).ok,true);
 assert.equal(call(h,r.boardId,'createWordCloud',{title:'共同題目',operationId:op(33)}).ok,true);
 assert.equal(call(h,r.boardId,'getLotteryState').ok,true);assert.equal(call(h,r.boardId,'getStudentBoard').ok,true);
 person(h,student);assert.equal(call(h,r.boardId,'joinClass',h.properties.get('MYPAD_BOARD_'+r.boardId+'_MYPAD_JOIN_CODE')).ok,true);
 const post=call(h,r.boardId,'submitPost',{operationId:op(34),title:'學生作品',body:'內容',sectionId:'notice'});assert.equal(post.ok,true);
 person(h,co);const pending=call(h,r.boardId,'getBoard').value.posts.find(p=>p.id===op(34));assert.equal(call(h,r.boardId,'moderatePost',pending.id,'published',pending.revision).ok,true);
 const current=call(h,r.boardId,'listBoards').value.boards[0],request={boardId:r.boardId,expectedTitle:current.title,baseRevision:current.revision,operationId:op(35)};
 assert.equal(call(h,r.boardId,'deleteBoard',request).ok,true);assert.equal(call(h,r.boardId,'getBoard').value.role,'teacher');assert.equal(call(h,r.boardId,'restoreBoard',{...request,baseRevision:2,operationId:op(36)}).ok,true);
 assert.equal(call(h,r.boardId,'deleteBoard',{...request,boardId:'',expectedTitle:'我的班級共學牆',operationId:op(37)}).error.code,'FORBIDDEN');assert.equal(h.ctx.getBoard(h.token).error.code,'JOIN_REQUIRED');
});
test('co-teacher uploads a persistent background, and rename synchronizes the same folder without moving any files',()=>{
 const h=setup(),r=blank(h);grant(h,r.boardId);person(h,co);const png=Buffer.alloc(24);Buffer.from([137,80,78,71,13,10,26,10]).copy(png);
 const asset=call(h,r.boardId,'uploadBoardBackground',{id:op(40),name:'共同背景.png',mime:'image/png',base64:png.toString('base64')});assert.equal(asset.ok,true,JSON.stringify(asset));
 const b=call(h,r.boardId,'getBoard').value,result=call(h,r.boardId,'setBoardAppearance',{title:'共同備課教室',description:'說明',backgroundId:op(40),backgroundTheme:{type:'upload'},baseRevision:b.appearance.revision,operationId:op(41)});assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.value.board.appearance.background.id,op(40));
 const entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+r.boardId));assert.equal(h.fileMetadata.get(entry.folderId).name,'共同備課教室');assert.deepEqual(h.fileMetadata.get(entry.dataId).parents,[entry.folderId]);
 person(h,owner);grant(h,r.boardId,42,'remove');assert.equal(call(h,r.boardId,'getBoardBackground',op(40)).ok,true);
});
test('co-teacher creation/copy retains original owner and grants only creator on new boards',()=>{
 const h=setup(),r=blank(h);grant(h,r.boardId);person(h,co);const b=call(h,r.boardId,'getBoard').value;
 for(const [method,input] of [['createBlankBoard',{title:'新看板',operationId:op(50)}],['copyBoard',{title:'副本',operationId:op(51),baseVersion:b.version}]]){const out=call(h,r.boardId,method,input);assert.equal(out.ok,true,JSON.stringify(out));const entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+out.value.boardId)),data=JSON.parse(h.files.get(entry.dataId));assert.equal(data.ownerSub,owner.sub);assert.equal(core.isTeacher(data,co),true);assert.equal(core.isTeacher(data,owner),true);assert.equal(data.coTeachers.length,1);}
});
test('removal invalidates cached access and denies old requests before receipt replay, preserving content',()=>{
 const h=setup(),r=blank(h);grant(h,r.boardId);person(h,co);const operation={title:'保留課程',operationId:op(60)};assert.equal(call(h,r.boardId,'createWordCloud',operation).ok,true);assert.equal(call(h,r.boardId,'getWordCloud',op(60)).ok,true);assert.equal(call(h,r.boardId,'getBoard').value.role,'teacher');
 person(h,owner);grant(h,r.boardId,61,'remove');const entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+r.boardId)),saved=h.files.get(entry.dataId);person(h,co);
 assert.equal(call(h,r.boardId,'getBoard').error.code,'JOIN_REQUIRED');assert.equal(call(h,r.boardId,'getWordCloud',op(60)).error.code,'JOIN_REQUIRED');assert.equal(call(h,r.boardId,'createWordCloud',operation).ok,false);assert.equal(call(h,r.boardId,'setBoardSetting',{key:'posting',enabled:false,baseRevision:1,operationId:op(62)}).error.code,'FORBIDDEN');assert.equal(h.files.get(entry.dataId),saved);
});
test('student upgraded then removed returns to student role, never keeps cached teacher privileges',()=>{
 const h=setup(),r=blank(h);person(h,co);assert.equal(call(h,r.boardId,'joinClass',r.joinCode).ok,true);person(h,owner);grant(h,r.boardId);person(h,co);assert.equal(call(h,r.boardId,'getBoard').value.role,'teacher');assert.equal(call(h,r.boardId,'getBoard').value.memberCount,0);
 person(h,owner);grant(h,r.boardId,70,'remove');person(h,co);assert.equal(call(h,r.boardId,'getBoard').value.role,'student');assert.equal(call(h,r.boardId,'getCoTeachers').error.code,'FORBIDDEN');assert.equal(call(h,r.boardId,'getStudentBoard').error.code,'FORBIDDEN');
});
test('roster confirmation revisions and retry receipts prevent lost updates, and owner cannot be removed',()=>{
 const b=core.createBoard(owner,'now'),input={action:'add',email:co.email,baseRevision:1,operationId:op(80)};changeCoTeacher(b,owner,input,'now');const saved=JSON.stringify(b);changeCoTeacher(b,owner,input,'later');assert.equal(JSON.stringify(b),saved);
 assert.throws(()=>changeCoTeacher(b,owner,{...input,email:'new@example.test',operationId:op(81)},'now'),e=>e.code==='TEACHER_CONFLICT');
 assert.throws(()=>changeCoTeacher(b,co,{action:'remove',email:owner.email,baseRevision:2,operationId:op(82)},'now'),e=>e.code==='TEACHER_SELF');assert.equal(core.isOwner(b,co),false);assert.equal(core.isTeacher(b,co),true);assert.equal(teacherRoster(b,co).isOwner,false);
 const clone=cloneTeachingBoard(b,owner,{title:'新班',baseVersion:b.version,operationId:op(83)},'now');assert.equal(core.isTeacher(clone,co),false);
 const empty=createBlankTeachingBoard(b,owner,{title:'空白',operationId:op(84)},'now');assert.equal(core.isTeacher(empty,co),false);
});
