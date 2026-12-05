import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import {mutateStickyNote,publicStickyBoard} from '../src/sticky-board.js';
import {copyItem} from '../src/copying.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'Teacher'},student={sub:'student',name:'Student'},other={sub:'other',name:'Other'},id=n=>n.toString(16).padStart(64,'0'),err=code=>e=>e.code===code;
function fixture(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');core.joinBoard(b,other,'now');const p=core.submitPost(b,teacher,{operationId:id(1),title:'Sticky board',body:'',sectionId:'share',whiteboardEnabled:true},'now').post;return{b,p};}
const add=(p,n=2)=>({kind:'add',postId:p.id,operationId:id(n),body:'Idea https://example.com',color:'yellow',x:40,y:60});
test('whiteboard-only posts save, expose summary without identities, and old posts remain compatible',()=>{
 const {b,p}=fixture();mutateStickyNote(b,student,add(p),'now');const view=core.publicBoard(b,other).posts[0];assert.equal(view.whiteboardEnabled,true);assert.equal(view.stickyCount,1);assert.equal(view.stickyNotes,undefined);
 const publicNote=publicStickyBoard(b,other,p.id).notes[0];assert.equal(publicNote.canManage,false);assert.equal(publicNote.authorSub,undefined);assert.equal(publicNote.initialSignature,undefined);
 assert.throws(()=>core.submitPost(b,teacher,{operationId:id(3),title:'Empty',body:'',sectionId:'share'},'now'),err('INVALID_INPUT'));
});
test('students can edit move delete only their own notes; teacher can manage all',()=>{
 const {b,p}=fixture();mutateStickyNote(b,student,add(p),'now');
 for(const kind of ['edit','move','delete']){const input={...add(p,3),kind,noteId:id(2),baseRevision:1};assert.throws(()=>mutateStickyNote(b,other,input,'later'),err('FORBIDDEN'));}
 mutateStickyNote(b,student,{...add(p,4),kind:'edit',noteId:id(2),baseRevision:1,body:'Changed'},'later');
 mutateStickyNote(b,teacher,{...add(p,5),kind:'move',noteId:id(2),baseRevision:2,x:900,y:700},'later');
 assert.equal(p.stickyNotes[0].body,'Changed');assert.equal(p.stickyNotes[0].x,900);
 mutateStickyNote(b,teacher,{kind:'delete',postId:p.id,noteId:id(2),baseRevision:3,operationId:id(6)},'later');assert.equal(publicStickyBoard(b,student,p.id).notes.length,0);
});
test('per-note revisions permit simultaneous distinct notes and reject stale overwrite',()=>{
 const {b,p}=fixture();mutateStickyNote(b,student,add(p),'now');mutateStickyNote(b,other,add(p,3),'now');
 const edit={...add(p,4),kind:'edit',noteId:id(2),baseRevision:1,body:'New'};mutateStickyNote(b,student,edit,'later');
 mutateStickyNote(b,other,{...edit,noteId:id(3),operationId:id(5)},'later');
 assert.throws(()=>mutateStickyNote(b,student,{...edit,operationId:id(6),body:'Stale'},'later'),err('NOTE_CONFLICT'));
 assert.equal(publicStickyBoard(b,student,p.id).notes.length,2);
});
test('lost replies are idempotent, including retried creation after edit and delete',()=>{
 const {b,p}=fixture(),input=add(p);mutateStickyNote(b,student,input,'now');const edit={...input,kind:'edit',noteId:id(2),baseRevision:1,operationId:id(3),body:'Updated'};
 mutateStickyNote(b,student,edit,'later');const version=b.version;assert.equal(mutateStickyNote(b,student,edit,'later').changed,false);assert.equal(mutateStickyNote(b,student,input,'later').changed,false);assert.equal(b.version,version);
 assert.throws(()=>mutateStickyNote(b,student,{...edit,body:'different'},'later'),err('OPERATION_CONFLICT'));
 mutateStickyNote(b,student,{kind:'delete',postId:p.id,noteId:id(2),baseRevision:2,operationId:id(4)},'later');mutateStickyNote(b,student,input,'later');assert.equal(publicStickyBoard(b,student,p.id).notes.length,0);
});
test('membership, moderation, locking, deletion and student preview protect reads and writes',()=>{
 const {b,p}=fixture();assert.throws(()=>publicStickyBoard(b,{sub:'unknown'},p.id),err('JOIN_REQUIRED'));
 p.status='pending';assert.throws(()=>publicStickyBoard(b,student,p.id),err('WHITEBOARD_UNAVAILABLE'));assert.throws(()=>publicStickyBoard(b,teacher,p.id,true),err('WHITEBOARD_UNAVAILABLE'));p.status='published';
 mutateStickyNote(b,student,add(p),'now');const preview=publicStickyBoard(b,teacher,p.id,true);assert.equal(preview.canWrite,false);assert.equal(preview.notes[0].canManage,false);assert.throws(()=>publicStickyBoard(b,student,p.id,true),err('FORBIDDEN'));
 b.locked=true;assert.throws(()=>mutateStickyNote(b,student,add(p,3),'now'),err('BOARD_LOCKED'));assert.equal(publicStickyBoard(b,student,p.id).canWrite,false);b.locked=false;
 p.deletedAt='later';assert.throws(()=>publicStickyBoard(b,student,p.id),err('WHITEBOARD_UNAVAILABLE'));delete p.deletedAt;assert.equal(publicStickyBoard(b,student,p.id).notes.length,1);
});
test('validation rejects invalid text color coordinates and cannot discard existing notes from editor',()=>{
 const {b,p}=fixture();for(const patch of [{body:''},{body:'x'.repeat(1001)},{color:'url(evil)'},{x:-1},{y:2000},{x:1.5}])assert.throws(()=>mutateStickyNote(b,student,{...add(p),...patch},'now'),err('INVALID_INPUT'));
 mutateStickyNote(b,student,add(p),'now');assert.throws(()=>core.updatePost(b,teacher,{operationId:id(4),postId:p.id,baseRevision:p.revision,title:p.title,body:'hello',sectionId:'share',whiteboardEnabled:false},'now'),err('WHITEBOARD_HAS_NOTES'));
});
test('post, column and whole-board copies own independent sticky content',()=>{
 const {b,p}=fixture();mutateStickyNote(b,student,add(p),'now');const copy=copyItem(b,teacher,{kind:'post',sourceId:p.id,operationId:id(3),baseRevision:p.revision},'now');
 const duplicate=b.posts.find(p=>p.id===copy.postId);assert.notEqual(duplicate.stickyNotes[0].id,p.stickyNotes[0].id);duplicate.stickyNotes[0].body='Copy changed';assert.equal(p.stickyNotes[0].body,'Idea https://example.com');
 const next=cloneTeachingBoard(b,teacher,{operationId:id(5),baseVersion:b.version,title:'Copy'},'now');next.posts[0].stickyNotes[0].x=1500;assert.equal(p.stickyNotes[0].x,40);assert.equal(next.posts[0].stickyNotes[0].authorSub,'teacher');
 const section=copyItem(b,teacher,{kind:'section',sourceId:'share',operationId:id(6),baseSectionsRevision:core.sectionsRevision(b),sourcePosts:b.posts.map(p=>({id:p.id,revision:p.revision}))},'now');assert.equal(b.posts.filter(p=>p.sectionId===section.sectionId)[0].stickyNotes.length,1);
});
test('Apps Script RPC persists data to Drive; refresh, response loss, unauthorized access and preview are enforced',()=>{
 const h=harness();h.init();let token=h.session('teacher');const created=h.ctx.submitPost(token,{operationId:id(1),title:'Whiteboard',body:'',sectionId:'share',whiteboardEnabled:true});assert.equal(created.ok,true);
 const key=h.properties.get('MYPAD_DATA_ID');let b=JSON.parse(h.files.get(key));core.joinBoard(b,student,'now');core.joinBoard(b,other,'now');h.files.set(key,JSON.stringify(b));h.cache.clear();token=h.session('student');
 h.failAfterWrite();const input=add({id:id(1)});h.ctx.saveStickyNote(token,input);assert.equal(h.ctx.saveStickyNote(token,input).ok,true);h.cache.clear();token=h.session('student');
 const read=h.ctx.getStickyBoard(token,id(1));assert.equal(read.ok,true);assert.equal(read.value.notes.length,1);assert.equal(read.value.notes[0].body,input.body);assert.equal(JSON.parse(h.files.get(key)).posts[0].stickyNotes.length,1);
 token=h.session('other');assert.equal(h.ctx.saveStickyNote(token,{...input,kind:'delete',operationId:id(4),noteId:id(2),baseRevision:1}).error.code,'FORBIDDEN');assert.equal(h.ctx.getStudentStickyBoard(token,id(1)).error.code,'FORBIDDEN');
 token=h.session('teacher');assert.equal(h.ctx.getStudentStickyBoard(token,id(1)).value.canWrite,false);
});
test('copied-board RPC routes whiteboard operations to its own data and rejects access after board deletion',()=>{
 const h=harness();h.init();const token=h.session('teacher');h.ctx.submitPost(token,{operationId:id(1),title:'Source',body:'',sectionId:'share',whiteboardEnabled:true});
 h.ctx.saveStickyNote(token,add({id:id(1)}));const source=h.ctx.getBoard(token).value;
 const copied=h.ctx.copyBoard(token,{operationId:id(20),title:'Copy',baseVersion:source.version});assert.equal(copied.ok,true);
 const view=h.ctx.boardRpc(id(20),'getBoard',[token]).value,post=view.posts[0];
 const read=h.ctx.boardRpc(id(20),'getStickyBoard',[token,post.id]);assert.equal(read.ok,true);assert.equal(read.value.notes.length,1);
 const note=read.value.notes[0],changed=h.ctx.boardRpc(id(20),'saveStickyNote',[token,{kind:'edit',postId:post.id,noteId:note.id,baseRevision:1,operationId:id(22),body:'Copy only',color:'blue'}]);assert.equal(changed.ok,true);
 assert.equal(h.ctx.getStickyBoard(token,id(1)).value.notes[0].body,'Idea https://example.com');assert.equal(h.ctx.boardRpc(id(20),'getStudentStickyBoard',[token,post.id]).value.canWrite,false);
 const listing=h.ctx.listBoards(token).value.boards.find(b=>b.id===id(20));assert.equal(h.ctx.deleteBoard(token,{operationId:id(23),boardId:id(20),baseRevision:listing.revision,expectedTitle:listing.title}).ok,true);
 assert.equal(h.ctx.boardRpc(id(20),'getStickyBoard',[token,post.id]).error.code,'BOARD_DELETED');
});

test('resize persists all edges, limits dimensions, uses ownership and revision checks, and survives copies',()=>{
 const {b,p}=fixture();mutateStickyNote(b,student,{...add(p),color:'orange'},'now');
 const input={kind:'resize',postId:p.id,noteId:id(2),operationId:id(3),baseRevision:1,x:30,y:50,width:480,height:360};
 assert.throws(()=>mutateStickyNote(b,other,input,'later'),err('FORBIDDEN'));
 for(const patch of [{width:159},{height:139},{width:1201},{height:1001},{width:NaN},{x:2200},{y:1400},{width:undefined}])assert.throws(()=>mutateStickyNote(b,student,{...input,...patch},'later'),err('INVALID_INPUT'));
 mutateStickyNote(b,student,input,'later');assert.equal(mutateStickyNote(b,student,input,'later').changed,false);
 assert.throws(()=>mutateStickyNote(b,student,{...input,operationId:id(4)},'later'),err('NOTE_CONFLICT'));
 const note=publicStickyBoard(b,teacher,p.id).notes[0];assert.equal(note.width,480);assert.equal(note.height,360);assert.equal(note.color,'orange');
 assert.throws(()=>mutateStickyNote(b,student,{...add(p,5),kind:'move',noteId:id(2),baseRevision:2,x:2000},'later'),err('INVALID_INPUT'));
 const copy=cloneTeachingBoard(b,teacher,{operationId:id(6),baseVersion:b.version,title:'Copy'},'now');assert.equal(copy.posts[0].stickyNotes[0].width,480);assert.equal(copy.posts[0].stickyNotes[0].height,360);
});

test('whiteboard draft publishes atomically with notes, idempotent retry and safe public thumbnail',()=>{
 const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');
 const draft=[{id:id(22),body:'Orange https://example.com',color:'orange',x:100,y:200,width:400,height:280,authorSub:'teacher',canManage:true}];
 const input={operationId:id(20),title:'Draft board',body:'',sectionId:'share',whiteboardEnabled:true,whiteboardDraft:draft};
 const p=core.submitPost(b,student,input,'now').post;assert.equal(p.status,'pending');assert.equal(p.stickyNotes.length,1);assert.equal(p.stickyNotes[0].authorSub,'student');assert.equal(p.stickyNotes[0].width,400);
 assert.equal(core.submitPost(b,student,input,'now').changed,false);assert.throws(()=>core.submitPost(b,student,{...input,whiteboardDraft:[{...draft[0],body:'Different'}]},'now'),err('OPERATION_CONFLICT'));
 const view=core.publicBoard(b,student).posts[0].stickyPreview[0];assert.equal(view.body,draft[0].body);assert.equal(view.width,400);assert.equal(view.authorSub,undefined);assert.equal(view.canManage,undefined);
 assert.throws(()=>core.updatePost(b,student,{...input,operationId:id(21),postId:p.id,baseRevision:p.revision,whiteboardDraft:[]},'now'),err('WHITEBOARD_HAS_NOTES'));
 const before=JSON.stringify(b);assert.throws(()=>core.submitPost(b,student,{...input,operationId:id(23),whiteboardDraft:[{...draft[0],width:9000}]},'now'),err('INVALID_INPUT'));assert.equal(JSON.stringify(b),before);
});

test('existing text post can enable a draft once; retry cannot reset later notes',()=>{
 const b=core.createBoard(teacher,'now'),p=core.submitPost(b,teacher,{operationId:id(30),title:'Text',body:'Original',sectionId:'share'},'now').post;
 const input={operationId:id(31),postId:p.id,baseRevision:p.revision,title:p.title,body:p.body,sectionId:'share',whiteboardEnabled:true,whiteboardDraft:[{id:id(32),body:'Draft note',color:'green',x:0,y:0}]};
 core.updatePost(b,teacher,input,'later');assert.equal(p.stickyNotes.length,1);assert.equal(core.updatePost(b,teacher,input,'later').changed,false);
 mutateStickyNote(b,teacher,{kind:'edit',postId:p.id,noteId:id(32),operationId:id(33),baseRevision:1,body:'Later edit',color:'green'},'later');
 core.updatePost(b,teacher,input,'later');assert.equal(p.stickyNotes[0].body,'Later edit');
});

test('Drive RPC publishes a complete draft once and persists resized geometry across reload',()=>{
 const h=harness();h.init();const token=h.session('teacher'),input={operationId:id(40),title:'Draft RPC',body:'',sectionId:'share',whiteboardEnabled:true,whiteboardDraft:[{id:id(41),body:'Saved together',color:'orange',x:80,y:90,width:320,height:280}]};
 h.failAfterWrite();h.ctx.submitPost(token,input);assert.equal(h.ctx.submitPost(token,input).ok,true);
 const resize={kind:'resize',postId:id(40),noteId:id(41),operationId:id(42),baseRevision:1,x:60,y:70,width:500,height:400};assert.equal(h.ctx.saveStickyNote(token,resize).ok,true);
 h.cache.clear();const restoredToken=h.session('teacher'),reloaded=h.ctx.getStickyBoard(restoredToken,id(40));assert.equal(reloaded.ok,true);assert.equal(reloaded.value.notes.length,1);assert.equal(reloaded.value.notes[0].width,500);assert.equal(reloaded.value.notes[0].x,60);
 const persisted=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')));assert.equal(persisted.posts[0].stickyNotes[0].height,400);assert.equal(h.ctx.getBoard(restoredToken).value.posts[0].stickyPreview[0].width,500);
});
