import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import {groupRoster,manageGroups,groupRevision} from '../src/groups.js';
import {studentKey} from '../src/group-access.js';
import {copyItem} from '../src/copying.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {courseSnapshot} from '../src/course-package.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'Teacher',email:'teacher@example.test'},a={sub:'a',name:'A',email:'a@example.test'},b={sub:'b',name:'B',email:'b@example.test'},c={sub:'c',name:'C',email:'c@example.test'};
let serial=0;const id=()=> (++serial).toString(16).padStart(64,'0');
const input=(board,action,extra={})=>({operationId:id(),baseRevision:groupRevision(board),action,...extra});
function fixture(){const board=core.createBoard(teacher,'now');board.moderationRequired=false;for(const s of [a,b,c])core.joinBoard(board,s,'now');const g1=input(board,'create',{name:'第一組'});manageGroups(board,teacher,g1);const g2=input(board,'create',{name:'第二組'});manageGroups(board,teacher,g2);manageGroups(board,teacher,input(board,'assign',{groupId:g1.operationId,studentKeys:[studentKey(a)]}));manageGroups(board,teacher,input(board,'assign',{groupId:g2.operationId,studentKeys:[studentKey(b)]}));manageGroups(board,teacher,input(board,'restrict',{groupId:g1.operationId,sectionId:'share'}));return{board,g1:g1.operationId,g2:g2.operationId};}
const post=(sectionId='share')=>({operationId:id(),sectionId,title:'測試',body:'內容'});
const mutation=p=>({operationId:id(),postId:p.id,baseRevision:p.revision});
const denies=(work,code='GROUP_POST_FORBIDDEN')=>assert.throws(work,e=>e.code===code);

test('grouped members post to their column; other groups/unassigned denied; teachers and open columns allowed',()=>{
 const{board}=fixture();assert.ok(core.submitPost(board,a,post(),'now').changed);
 for(const s of [b,c]){const before=JSON.stringify(board);denies(()=>core.submitPost(board,s,post(),'now'));assert.equal(JSON.stringify(board),before);assert.ok(core.submitPost(board,s,post('notice'),'now').changed);}
 assert.ok(core.submitPost(board,teacher,post(),'now').changed);board.coTeachers=[{email:'co@example.test'}];assert.ok(core.submitPost(board,{sub:'co',email:'co@example.test',name:'Co'},post(),'now').changed);
});
test('cross-group comments, replies and reactions remain independent from column posting permissions',()=>{
 const{board}=fixture(),p=core.submitPost(board,a,post(),'now').post;
 core.addComment(board,b,{operationId:id(),postId:p.id,body:'回應'},'now');const comment=p.comments[0];
 assert.equal(core.addComment(board,c,{operationId:id(),postId:p.id,parentId:comment.id,body:'回覆'},'now').changed,true);
 assert.equal(core.setPostLike(board,b,{operationId:id(),postId:p.id,liked:true,reaction:'heart',baseRevision:0}).changed,true);
 assert.equal(core.setCommentLike(board,a,{operationId:id(),postId:p.id,commentId:comment.id,liked:true,baseRevision:0}).changed,true);
 board.interactions={comments:false};denies(()=>core.addComment(board,b,{operationId:id(),postId:p.id,body:'回應'},'now'),'FEATURE_DISABLED');
});
test('editing, moving, copying and restoring cannot bypass a destination restriction or reassigning authors',()=>{
 const{board,g2}=fixture(),p=core.submitPost(board,b,post('notice'),'now').post;
 denies(()=>core.updatePost(board,b,{...mutation(p),title:p.title,body:p.body,sectionId:'share'},'later'));
 denies(()=>core.movePost(board,b,{...mutation(p),targetSectionId:'share',beforePostId:null,baseOrderRevision:core.postOrderRevision(board)}));
 const own=core.submitPost(board,a,post(),'now').post;
 manageGroups(board,teacher,input(board,'assign',{groupId:g2,studentKeys:[studentKey(a)]}));
 denies(()=>core.updatePost(board,a,{...mutation(own),title:own.title,body:own.body,sectionId:'notice'},'later'));
 denies(()=>copyItem(board,a,{kind:'post',sourceId:own.id,baseRevision:own.revision,operationId:id()},'later'));
 denies(()=>core.movePost(board,a,{...mutation(own),targetSectionId:'notice',beforePostId:null,baseOrderRevision:core.postOrderRevision(board)}));
 assert.equal(core.deletePost(board,a,mutation(own),'later').changed,true);
 denies(()=>core.restorePost(board,a,mutation(own),'later'));
 assert.ok(board.posts.find(x=>x.id===own.id).deletedAt);
});
test('Classroom pending students can be assigned before verified login and duplicate email rows merge',()=>{
 const{board,g1}=fixture();board.classroomRoster={students:[{name:'Imported A',email:'A@EXAMPLE.TEST'},{name:'Pending',email:'pending@example.test'}]};
 assert.equal(groupRoster(board,teacher).students.length,4);
 manageGroups(board,teacher,input(board,'assign',{groupId:g1,studentKeys:['email:pending@example.test']}));
 const pending={sub:'different-google-sub',email:'PENDING@example.test',name:'Pending'};
 denies(()=>core.submitPost(board,pending,post(),'now'),'JOIN_REQUIRED');core.joinBoard(board,pending,'now');assert.ok(core.submitPost(board,pending,post(),'now').changed);
});
test('student projection exposes per-column rights without roster, peer email or assignments; preview cannot impersonate',()=>{
 const{board}=fixture(),view=core.publicBoard(board,b);assert.equal(view.sections.find(s=>s.id==='share').canPost,false);assert.equal(view.sections.find(s=>s.id==='notice').canPost,true);
 const raw=JSON.stringify(view);for(const privateValue of [a.email,b.email,c.email,'assignments','studentGroups'])assert.ok(!raw.includes(privateValue));
 assert.equal(core.publicStudentBoard(board,teacher).sections.find(s=>s.id==='share').canPost,false);
 denies(()=>groupRoster(board,a),'FORBIDDEN');
});
test('teacher-only group management validates selection atomically and rejects stale changes and forged retries',()=>{
 const{board,g1}=fixture();for(const action of ['create','rename','delete','assign','restrict'])denies(()=>manageGroups(board,a,input(board,action,{groupId:g1,name:'改名',studentKeys:[studentKey(a)],sectionId:'share'})),'FORBIDDEN');
 const before=JSON.stringify(board);denies(()=>manageGroups(board,teacher,input(board,'assign',{groupId:g1,studentKeys:[studentKey(a),'email:unknown@example.test']})),'INVALID_STUDENT');assert.equal(JSON.stringify(board),before);
 const edit=input(board,'rename',{groupId:g1,name:'新組名'});manageGroups(board,teacher,edit);assert.equal(manageGroups(board,teacher,edit).changed,false);
 denies(()=>manageGroups(board,teacher,{...edit,name:'另一名'}),'OPERATION_CONFLICT');denies(()=>manageGroups(board,teacher,{...edit,operationId:id()}),'GROUP_CONFLICT');
});
test('group deletion is blocked while used; releasing a column allows deletion and unassignment',()=>{
 const{board,g1}=fixture();denies(()=>manageGroups(board,teacher,input(board,'delete',{groupId:g1})),'GROUP_IN_USE');
 manageGroups(board,teacher,input(board,'restrict',{sectionId:'share',groupId:null}));manageGroups(board,teacher,input(board,'delete',{groupId:g1}));
 assert.equal(groupRoster(board,teacher).students.find(s=>s.key===studentKey(a)).groupId,null);assert.ok(core.submitPost(board,a,post(),'now').changed);
});
test('section copies/restoration preserve restriction; whole-board copies retain group definitions without students',()=>{
 const{board,g1}=fixture();const copied=copyItem(board,teacher,{operationId:id(),kind:'section',sourceId:'share',baseSectionsRevision:core.sectionsRevision(board),sourcePosts:[]},'now');
 assert.equal(board.sections.find(s=>s.id===copied.sectionId).postingGroupId,g1);
 core.manageSection(board,teacher,{operationId:id(),action:'delete',sectionId:'share',targetId:'notice',baseRevision:core.sectionsRevision(board)},'now');
 core.manageSection(board,teacher,{operationId:id(),action:'restore',sectionId:'share',name:'還原',baseRevision:core.sectionsRevision(board)},'now');assert.equal(board.sections.find(s=>s.id==='share').postingGroupId,g1);
 const clone=cloneTeachingBoard(board,teacher,{operationId:id(),title:'副本',baseVersion:board.version},'now');assert.equal(clone.studentGroups.groups.length,2);assert.equal(clone.studentGroups.assignments.length,0);assert.equal(clone.sections.find(s=>s.name==='還原').postingGroupId,g1);
 assert.ok(!JSON.stringify(courseSnapshot(board,teacher)).includes('studentGroups'));
});
test('RPC isolation, lost acknowledgement retry, persistence and student denials on root and copied boards',()=>{
 const h=harness();h.init();const token=h.session('teacher',teacher.email);const blank=h.ctx.createBlankBoard(token,{operationId:id(),title:'群組測試'}).value;
 for(const boardId of ['',blank.boardId]){const call=(method,...args)=>boardId?h.ctx.boardRpc(boardId,method,[token,...args]):h.ctx[method](token,...args),r=call('getStudentGroups');assert.equal(r.ok,true);const create={action:'create',name:'第一組',operationId:id(),baseRevision:r.value.revision};h.failAfterWrite();assert.equal(call('manageStudentGroups',create).ok,false);assert.equal(call('manageStudentGroups',create).value.saved,true);assert.equal(call('getStudentGroups').value.groups.length,1);}
 h.session('student');for(const boardId of ['',blank.boardId])for(const method of ['getStudentGroups','manageStudentGroups']){const result=boardId?h.ctx.boardRpc(boardId,method,[token,{}]):h.ctx[method](token,{});assert.equal(result.error.code,'FORBIDDEN');}
});

test('雲端 RPC 自動分組一次寫入，舊分頁跨組發文失敗，老師可重新載入總表', () => {
 const h=harness();h.init();
 const as=(sub)=>h.session(sub,sub+'@example.test');
 const owner=as('teacher'), code=h.ctx.getBoard(owner).value.joinCode;
 for(let i=1;i<=36;i++)assert.ok(h.ctx.joinClass(as('member'+i),code).ok);
 const token=as('teacher'), before=h.ctx.getStudentGroups(token).value;
 assert.equal(before.students.length,36);
 const request={action:'auto',operationId:id(),baseRevision:before.revision,sectionsRevision:before.sectionsRevision,
   count:6,method:'sequential',joinedCount:36,createSections:true};
 h.failAfterWrite();
 assert.equal(h.ctx.manageStudentGroups(token,request).ok,false);
 const data=h.ctx.manageStudentGroups(token,request);
 assert.equal(data.ok,true,JSON.stringify(data.error));
 const saved=h.ctx.getStudentGroups(token).value;
 assert.equal(saved.groups.length,6);
 assert.equal(saved.students[0].groupName,'第1組');
 const second=saved.sections.find(s=>s.groupId===saved.groups[1].id);
 const s=as('member1');
 assert.equal(h.ctx.getBoard(s).value.sections.find(a=>a.id===second.id).canPost,false);
 assert.equal(h.ctx.submitPost(s,post(second.id)).error.code,'GROUP_POST_FORBIDDEN');
 assert.equal(h.ctx.getStudentGroups(s).error.code,'FORBIDDEN');
});

test('雲端移除學生後不能用原代碼加入，重送安全，還原後可繼續投稿', () => {
  const h = harness();
  h.init();
  const as = sub => h.session(sub,sub+'@example.test');
  const code = h.ctx.getBoard(as('teacher')).value.joinCode;
  assert.ok(h.ctx.joinClass(as('member'),code).ok);
  const token = as('teacher');
  const data = h.ctx.getStudentGroups(token).value;
  const row = data.students[0];
  const input = {action:'removeStudent', operationId:id(), baseRevision:data.revision,
    studentKey:row.key,studentStatus:row.status};
  h.failAfterWrite();
  assert.equal(h.ctx.manageStudentGroups(token,input).ok,false);
  const result = h.ctx.manageStudentGroups(token,input).value.roster;
  assert.equal(result.students.length,0);
  assert.equal(result.removedStudents.length,1);
  const removed = as('member');
  assert.equal(h.ctx.submitPost(removed,post('share')).error.code,'JOIN_REQUIRED');
  assert.equal(h.ctx.joinClass(removed,code).error.code,'MEMBER_REMOVED');
  const restored = h.ctx.manageStudentGroups(as('teacher'),{action:'restoreStudent', operationId:id(),
    baseRevision:result.revision,studentKey:row.key,studentStatus:'removed'}).value.roster;
  assert.equal(restored.removedStudents.length,0);
  assert.equal(restored.students[0].key,row.key);
  assert.ok(h.ctx.submitPost(as('member'),post('share')).ok);
});
