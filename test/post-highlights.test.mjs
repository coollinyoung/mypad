import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import * as core from '../src/core.js';
import {pinnedFirst,highlightRevision} from '../src/post-highlights.js';
import {setupPostHighlights} from '../src/post-highlights-client.js';
import {copyItem} from '../src/copying.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {courseSnapshot,validateCourse,buildCourseBoard} from '../src/course-package.js';
import {orderedVisiblePosts} from '../src/post-viewer.js';
import {shareSnapshot,orderedPosts,exportTables} from '../src/share-data.js';
import {postBlocks} from '../src/share-render.js';
import {createStudentViewAccess} from '../src/student-view.js';
import {harness} from './harness.mjs';

const teacher={sub:'teacher',name:'老師',email:'teacher@example.test'},student={sub:'student',name:'同學',email:'student@example.test'},colleague={sub:'colleague',name:'協同教師',email:'colleague@example.test'};
const now='2026-12-07T01:02:03.000Z';let seq=0;
const op=()=> 'highlight-operation-'+String(++seq).padStart(8,'0');
const error=code=>e=>e.code===code;
function fixture(){
 const b=core.createBoard(teacher,now);core.joinBoard(b,student,now);
 for(const [i,author]of [teacher,student,teacher].entries()){
  const {post}=core.submitPost(b,author,{operationId:op(),title:'作品 '+i,body:'原文',sectionId:'notice'},now);post.status='published';
 }
 b.coTeachers=[{email:colleague.email}];return b;
}
const request=(p,kind='pinned',value=true)=>({operationId:op(),postId:p.id,kind,value,baseRevision:highlightRevision(p)});
const mark=(b,p,kind='pinned',value=true,who=teacher)=>core.setPostHighlight(b,who,request(p,kind,value));
const move=(b,p,anchor=null,section=p.sectionId)=>({operationId:op(),postId:p.id,targetSectionId:section,beforePostId:anchor,baseRevision:p.revision,baseOrderRevision:core.postOrderRevision(b)});

test('teacher and co-teacher mark others posts; students and outsiders cannot mark or replay',()=>{
 const b=fixture(),p=b.posts[1],input=request(p);core.setPostHighlight(b,teacher,input);
 mark(b,p,'recommended',true,colleague);assert.equal(p.recommended,true);
 for(const who of [student,{sub:'outsider'}]){
  const before=JSON.stringify(b);assert.throws(()=>core.setPostHighlight(b,who,request(p)),error('FORBIDDEN'));
  assert.throws(()=>core.setPostHighlight(b,who,input),error('FORBIDDEN'));assert.equal(JSON.stringify(b),before);
 }
});
test('marks are independent and preserve content revision, exact timestamps, media and interactions',()=>{
 const b=fixture(),p=b.posts[1];p.comments=[{body:'留言'}];p.likes=['teacher'];p.attachments=[{id:'file'}];p.updatedAt=now;
 const original=structuredClone(p),order=core.postOrderRevision(b);mark(b,p);mark(b,p,'recommended');mark(b,p,'pinned',false);
 assert.deepEqual(p,{...original,pinned:false,recommended:true,highlightRevision:4});assert.equal(core.postOrderRevision(b),order+2);
});
test('stale teacher edits conflict; retries cannot undo subsequent changes or change their payload',()=>{
 const b=fixture(),p=b.posts[0],input=request(p),stale=request(p,'recommended');
 core.setPostHighlight(b,teacher,input);assert.throws(()=>core.setPostHighlight(b,colleague,stale),error('HIGHLIGHT_CONFLICT'));
 mark(b,p,'pinned',false);const before=JSON.stringify(b);
 assert.equal(core.setPostHighlight(b,teacher,input).changed,false);assert.equal(JSON.stringify(b),before);
 assert.throws(()=>core.setPostHighlight(b,teacher,{...input,value:false}),error('OPERATION_CONFLICT'));
});
test('invalid marks and deleted posts cannot be changed, while old boards default to unmarked',()=>{
 const b=fixture(),p=b.posts[0];const view=core.publicBoard(b,student).posts[0];
 assert.equal(view.pinned,false);assert.equal(view.recommended,false);assert.equal(view.highlightRevision,1);
 for(const change of [{kind:'authorSub'},{value:'true'},{baseRevision:0},{postId:42}])assert.throws(()=>core.setPostHighlight(b,teacher,{...request(p),...change}),error('INVALID_INPUT'));
 p.deletedAt=now;assert.throws(()=>mark(b,p),error('NOT_FOUND'));
});
test('post submission and editing ignore forged teacher marks',()=>{
 const b=fixture(),p=core.submitPost(b,student,{operationId:op(),title:'偽造',body:'內容',sectionId:'notice',pinned:true,recommended:true},now).post;
 assert.notEqual(p.pinned,true);assert.notEqual(p.recommended,true);mark(b,p);
 core.updatePost(b,student,{operationId:op(),postId:p.id,baseRevision:p.revision,title:p.title,body:'改內容',sectionId:p.sectionId,pinned:false,recommended:true},now);
 assert.equal(p.pinned,true);assert.notEqual(p.recommended,true);
});
test('pins form a stable band in board, reader and export; unpin restores saved ordinary order',()=>{
 const b=fixture(),raw=b.posts.map(p=>p.id);mark(b,b.posts[2]);mark(b,b.posts[1],'recommended');
 const view=core.publicBoard(b,student),snapshot=shareSnapshot(view),expected=[raw[2],raw[0],raw[1]];
 for(const posts of [pinnedFirst(view.posts),orderedVisiblePosts(view),orderedPosts(snapshot)])assert.deepEqual(posts.map(p=>p.id),expected);
 assert.deepEqual(b.posts.map(p=>p.id),raw);mark(b,b.posts[2],'pinned',false);assert.deepEqual(pinnedFirst(b.posts).map(p=>p.id),raw);
 const blocks=postBlocks(snapshot,snapshot.posts[2]);assert.ok(blocks.some(b=>b.text==='置頂'));
 const table=exportTables(snapshot).貼文;assert.deepEqual(table[0].slice(-2),['置頂','教師推薦']);assert.deepEqual(table[1].slice(-2),['是','否']);
});
test('marks never expose pending posts, private receipts or teacher management to students',()=>{
 const b=fixture();mark(b,b.posts[0]);b.posts[0].status='pending';
 const view=core.publicBoard(b,student);assert.equal(view.posts.some(p=>p.id===b.posts[0].id),false);assert.equal('postHighlightOperations' in view,false);
 assert.equal(core.publicStudentBoard(b,teacher).role,'student');
});
test('drag respects the pinned band, rejects stale plans, and retains marks across columns',()=>{
 const b=fixture(),[a,c,d]=b.posts,old=move(b,c,a.id);mark(b,a);mark(b,d);
 assert.throws(()=>core.movePost(b,student,old),error('POST_ORDER_CONFLICT'));
 assert.throws(()=>core.movePost(b,student,move(b,c,a.id)),error('POST_ORDER_CONFLICT'));
 core.movePost(b,teacher,move(b,d,a.id));assert.deepEqual(pinnedFirst(b.posts).map(p=>p.id),[d.id,a.id,c.id]);
 core.movePost(b,teacher,move(b,d,null,'share'));assert.equal(d.pinned,true);assert.equal(orderedVisiblePosts(core.publicBoard(b,student)).at(-1).id,d.id);
});
test('a student can still move their own pinned post within allowed sections, without changing its marks',()=>{
 const b=fixture(),p=b.posts[1];mark(b,p);mark(b,p,'recommended');
 core.movePost(b,student,move(b,p,null,'share'));assert.equal(p.pinned,true);assert.equal(p.recommended,true);assert.equal(p.sectionId,'share');
});
test('teacher copies preserve curation but student copies cannot self-award marks',()=>{
 const b=fixture(),p=b.posts[1];mark(b,p);mark(b,p,'recommended');
 for(const [who,digit]of [[teacher,'a'],[student,'b']]){
  const r=copyItem(b,who,{kind:'post',operationId:digit.repeat(64),sourceId:p.id,baseRevision:p.revision},now),copy=b.posts.find(x=>x.id===r.postId);
  assert.equal(copy.pinned,who===teacher);assert.equal(copy.recommended,who===teacher);
 }
 const next=cloneTeachingBoard(b,teacher,{operationId:'c'.repeat(64),title:'新看板',baseVersion:b.version},now);
 assert.equal(next.posts.find(x=>x.title===p.title).pinned,true);assert.equal(next.postHighlightOperations,undefined);
});
test('course sharing retains curation, accepts legacy manifests, and validates mark types',()=>{
 const b=fixture();mark(b,b.posts[0]);mark(b,b.posts[1],'recommended');const {manifest}=courseSnapshot(b,teacher);
 const imported=buildCourseBoard(manifest,b,teacher,'d'.repeat(64),'匯入課程',now);assert.equal(imported.posts[0].pinned,true);assert.equal(imported.posts[1].recommended,true);
 const old=structuredClone(manifest);old.posts.forEach(p=>{delete p.pinned;delete p.recommended;});assert.equal(validateCourse(old).posts[0].pinned,false);
 manifest.posts[0].pinned='yes';assert.throws(()=>validateCourse(manifest),error('COURSE_FORMAT'));
});
test('generated server RPC persists through reload and safely retries a lost successful response',()=>{
 const h=harness();h.init();const token=h.session('teacher','teacher@example.test');
 assert.equal(h.ctx.submitPost(token,{operationId:op(),title:'標記測試',body:'內容',sectionId:'notice'}).ok,true);
 const dataId=h.properties.get('MYPAD_DATA_ID'),read=()=>JSON.parse(h.files.get(dataId)),input=request(read().posts[0]);
 assert.equal(h.ctx.setPostHighlight('bad',input).error.code,'LOGIN_REQUIRED');
 h.failAfterWrite();assert.equal(h.ctx.setPostHighlight(token,input).ok,false);assert.equal(read().posts[0].pinned,true);const committed=JSON.stringify(read());
 assert.equal(h.ctx.setPostHighlight(token,input).value.saved,true);assert.equal(JSON.stringify(read()),committed);
 assert.equal(h.ctx.getBoard(token).value.posts[0].pinned,true);
 h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));
 assert.equal(h.ctx.setPostHighlight(token,request(read().posts[0],'recommended')).error.code,'FORBIDDEN');
});
test('student preview rejects highlight mutations before they reach the transport',async()=>{
 let calls=0;const access=createStudentViewAccess(async()=>{calls++;});access.set(true);
 await assert.rejects(access.call('setPostHighlight','token',{}),error('STUDENT_VIEW_READ_ONLY'));assert.equal(calls,0);
});

test('board-scoped RPC changes only the selected board and survives another board reload',()=>{
 const h=harness();h.init();const token=h.session('teacher','teacher@example.test');
 h.ctx.submitPost(token,{operationId:op(),title:'來源教材',body:'原始內容',sectionId:'notice'});
 const root=h.ctx.getBoard(token).value,copy=h.ctx.copyBoard(token,{operationId:'e'.repeat(64),title:'標記測試副本',baseVersion:root.version});
 assert.equal(copy.ok,true,JSON.stringify(copy));const boardId=copy.value.boardId;
 const view=h.ctx.boardRpc(boardId,'getBoard',[token]).value;
 const result=h.ctx.boardRpc(boardId,'setPostHighlight',[token,request(view.posts[0])]);assert.equal(result.ok,true,JSON.stringify(result));
 assert.equal(h.ctx.boardRpc(boardId,'getBoard',[token]).value.posts[0].pinned,true);
 assert.equal(h.ctx.getBoard(token).value.posts[0].pinned,false);
});

test('teacher controls render badges for all users, preserve retry IDs and wait for confirmed saving',async()=>{
 const win=new Window();globalThis.document=win.document;
 try{
  const b=fixture();let board=core.publicBoard(b,teacher),fail=true,calls=[],renderCount=0;
  const context=()=>({board,token:'teacher-token'}),ui=setupPostHighlights({context,id:op,render:()=>renderCount++,tell(){},handle(){},refresh:async()=>{},apply:v=>{board=v;},api:async(name,token,input)=>{
   calls.push(input);core.setPostHighlight(b,teacher,input);if(fail)throw Error('response lost');return{saved:true,board:core.publicBoard(b,teacher)};
  }});
  const card=()=>{const el=document.createElement('article');el.innerHTML='<h3>作品</h3>';ui.decorate(el,board.posts[0]);return el;};
  let el=card();el.querySelector('[data-highlight="pinned"]').click();await new Promise(r=>setTimeout(r,0));assert.equal(board.posts[0].pinned,false);
  el=card();assert.equal(el.querySelector('[data-highlight="pinned"]').disabled,true);fail=false;el.querySelector('.post-highlight-retry').click();await new Promise(r=>setTimeout(r,0));
  assert.deepEqual(calls[0],calls[1]);assert.equal(board.posts[0].pinned,true);el=card();assert.equal(el.querySelector('[data-highlight="pinned"]').textContent,'取消置頂');assert.equal(el.querySelector('.pin-badge').textContent,'📌 置頂');
  board={...board,role:'student'};el=card();assert.equal(el.querySelectorAll('.post-highlight-control').length,0);assert.ok(el.querySelector('.pin-badge'));
  board={...board,role:'teacher',studentView:true};el=card();assert.equal(el.querySelectorAll('.post-highlight-control').length,0);assert.ok(renderCount>=4);ui.reset();
 }finally{await win.happyDOM.abort();delete globalThis.document;}
});
