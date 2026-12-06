import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {zipSync,strToU8} from 'fflate';
import {harness} from './harness.mjs';
import {courseSnapshot,validateCourse,buildCourseBoard} from '../src/course-package.js';
import {createCourseArchive,openCourseArchive} from '../src/course-archive.js';
import {CHUNK_BYTES} from '../src/transfer-client.js';
const md5=b=>createHash('md5').update(b).digest('hex');
const plain=v=>JSON.parse(JSON.stringify(v));
const ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return plain(r.value);};
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j9l8AAAAASUVORK5CYII=','base64');
function fixture(){
 const h=harness();h.init();const token=h.session('teacher','teacher@example.test');
 const a=ok(h.ctx.uploadAttachment(token,{id:'a'.repeat(64),name:'課程圖片.png',mime:'image/png',base64:png.toString('base64')}));
 ok(h.ctx.submitPost(token,{operationId:'test-course-post-001',title:'我的課程',body:'教材說明',sectionId:'notice',attachmentIds:[a.id],links:['https://example.org/lesson'],photoLayout:'album'}));
 const dataId=h.properties.get('MYPAD_DATA_ID'),b=JSON.parse(h.files.get(dataId));
 b.posts[0].comments=[{id:'secret-comment',body:'不可以帶走的留言',likes:['private-student']}];b.posts[0].likes=['private-student'];
 b.posts[0].poll={options:[{id:'option111111111111',label:'A'},{id:'option222222222222',label:'B'}],votes:[{sub:'private-student'}]};
 b.posts[0].whiteboardEnabled=true;b.posts[0].stickyNotes=[{id:'private-note',body:'https://example.org/whiteboard',x:20,y:30,width:300,height:250,color:'blue',authorSub:'private-student',authorName:'Private'}];
 b.assets.push({...b.assets[0],id:'b'.repeat(64),postId:undefined,source:'background',backgroundTeacher:true});b.backgroundId='b'.repeat(64);b.backgroundTheme={type:'upload'};
 b.locked=true;b.interactions={comments:false};b.sections[0].name='長'.repeat(80);
 b.members=[{sub:'private-student',name:'Private',email:'private@example.org'}];b.coTeachers=[{email:'colleague@example.org'}];
 b.wordClouds=[{title:'課程問題',open:true,answers:[{words:['private-answer']}]}];
 b.lottery={entries:['private-student'],history:['private-student']};
 b.posts.push({...b.posts[0],id:'deleted',deletedAt:'2026-01-01',title:'已刪除貼文'});h.files.set(dataId,JSON.stringify(b));
 return{h,token,b,dataId};
}
function exported(f){const wire=ok(f.h.ctx.exportCourse(f.token));assert.equal(typeof wire,'string','export RPC carries the typed snapshot as JSON text');const s=JSON.parse(wire);s.manifest.files.forEach(a=>a.md5=md5(png));return s;}
function importStart(h,token,manifest,op='c'.repeat(64)){return ok(h.ctx.beginCourseImport(token,{operationId:op,title:'分享課程新看板',manifest}));}
function upload(h,token,op,key,bytes=png){let s=ok(h.ctx.uploadCourseFile(token,op,key,null));while(!s.done){s=ok(h.ctx.uploadCourseFile(token,op,key,{offset:s.offset,base64:bytes.subarray(s.offset,s.offset+CHUNK_BYTES).toString('base64')}));}return s;}

test('portable export contains teaching data only, no private references or interaction histories',()=>{
 const f=fixture(),rawBefore=f.h.files.get(f.dataId),s=exported(f),text=JSON.stringify(s.manifest);
 assert.equal(s.manifest.posts.length,1);assert.equal(s.manifest.posts[0].notes[0].width,300);
 assert.equal(s.manifest.files.length,2);assert.equal(s.manifest.wordClouds[0].title,'課程問題');
 for(const value of ['private-student','private-answer','secret-comment','不可以帶走','teacher@example','colleague@example','authorSub','ownerSub','fileId','votes','members','joinCode'])assert.ok(!text.includes(value),value);
 assert.equal(s.manifest.posts[0].comments,undefined);assert.equal(s.manifest.posts[0].likes,undefined);assert.equal(f.h.files.get(f.dataId),rawBefore);
});
test('cross-teacher import owns independent files, keeps status/order/media/notes and resets interactions',()=>{
 const f=fixture(),s=exported(f),original=f.h.files.get(f.dataId),h=harness();h.init();
 const data=h.properties.get('MYPAD_DATA_ID'),destination=JSON.parse(h.files.get(data));destination.ownerSub='receiving-teacher';destination.ownerEmail='other@example.org';h.files.set(data,JSON.stringify(destination));
 const token=h.session('receiving-teacher','other@example.org'),op='c'.repeat(64);importStart(h,token,s.manifest,op);
 assert.equal(h.ctx.boardRpc(op,'getBoard',[token]).error.code,'BOARD_NOT_FOUND');
 assert.equal(h.ctx.finishCourseImport(token,op).error.code,'COURSE_INCOMPLETE');
 for(const a of s.manifest.files)upload(h,token,op,a.key);
 const result=ok(h.ctx.finishCourseImport(token,op));assert.equal(result.saved,true);assert.match(result.joinCode,/^\d{6}$/);
 assert.deepEqual(ok(h.ctx.finishCourseImport(token,op)),result);assert.deepEqual(importStart(h,token,s.manifest,op),result);
 const entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+op)),b=JSON.parse(h.files.get(entry.dataId));
 assert.equal(b.locked,true);assert.equal(b.interactions.comments,false);assert.equal(b.sections[0].name.length,80);assert.equal(b.ownerSub,'receiving-teacher');assert.equal(b.posts[0].authorSub,'receiving-teacher');assert.equal(b.assets.length,2);assert.equal(b.posts[0].photoLayout,'album');
 assert.equal(b.posts[0].stickyNotes[0].width,300);assert.equal(b.posts[0].stickyNotes[0].authorSub,'receiving-teacher');
 assert.deepEqual(b.members,[]);assert.deepEqual(b.posts[0].poll.votes,[]);assert.equal(b.posts[0].comments,undefined);assert.equal(b.posts[0].likes,undefined);assert.deepEqual(b.wordClouds[0].answers,[]);
 for(const a of b.assets){assert.deepEqual(h.fileMetadata.get(a.fileId).parents,[entry.folderId]);assert.deepEqual(Buffer.from(h.files.get(a.fileId)),png);}
 assert.equal(h.fileMetadata.get(entry.folderId).name,'分享課程新看板');
 assert.equal(ok(h.ctx.boardRpc(op,'getAttachment',[token,b.posts[0].id,b.assets.find(a=>a.source!=='background').id])).base64,png.toString('base64'));
 h.files.set(b.assets[0].fileId,Buffer.from('changed'));assert.equal(f.h.files.get(f.dataId),original);assert.deepEqual(Buffer.from(f.h.files.get(f.b.assets[0].fileId)),png);assert.deepEqual(h.files.get(data),JSON.stringify(destination));
});
test('students cannot export, read course files, start, upload or finish even with a known job ID',()=>{
 const f=fixture(),m=exported(f).manifest,op='d'.repeat(64);importStart(f.h,f.token,m,op);
 const student=f.h.session('private-student','private@example.org');
 for(const r of [f.h.ctx.exportCourse(student),f.h.ctx.getCourseFile(student,'a'.repeat(64),0),f.h.ctx.beginCourseImport(student,{operationId:'e'.repeat(64),title:'Hacked',manifest:m}),f.h.ctx.uploadCourseFile(student,op,'f0',null),f.h.ctx.finishCourseImport(student,op)])assert.equal(r.error.code,'FORBIDDEN');
});
test('validation rejects unsafe content and ignores injected ownership / comments / permissions',()=>{
 const f=fixture(),m=exported(f).manifest;
 for(const mutate of [m=>m.posts[0].links=['javascript:alert(1)'],m=>m.posts[0].section=999,m=>m.posts[0].notes[0].width=-1,m=>m.files[0].md5='x',m=>m.files[0].size=101*1024*1024,m=>m.sections=[],m=>m.posts[0].attachments.push('f0')]){
  const input=structuredClone(m);mutate(input);const before=f.h.files.size;assert.equal(f.h.ctx.beginCourseImport(f.token,{operationId:'f'.repeat(64),title:'bad',manifest:input}).ok,false);assert.equal(f.h.files.size,before);
 }
 const clean=validateCourse({...m,ownerSub:'attacker',coTeachers:[{email:'attacker@evil.com'}],members:['attacker'],comments:['hidden']});assert.equal(clean.ownerSub,undefined);assert.equal(clean.comments,undefined);
 const next=buildCourseBoard(clean,f.b,{sub:'teacher',name:'Teacher',email:'teacher@example.test'},'f'.repeat(64),'safe','now');assert.equal(next.ownerSub,'teacher');assert.equal(next.coTeachers,undefined);
});
test('lost upload acknowledgement resumes the same private files, and wrong bytes cannot publish',()=>{
 const f=fixture(),m=exported(f).manifest,op='e'.repeat(64);importStart(f.h,f.token,m,op);ok(f.h.ctx.uploadCourseFile(f.token,op,'f0',null));f.h.failChunkAfterSave=true;
 assert.equal(f.h.ctx.uploadCourseFile(f.token,op,'f0',{offset:0,base64:png.toString('base64')}).ok,false);
 assert.equal(ok(f.h.ctx.uploadCourseFile(f.token,op,'f0',null)).done,true);
 ok(f.h.ctx.uploadCourseFile(f.token,op,'f1',null));const wrong=Buffer.from(png);wrong[30]^=1;
 assert.equal(f.h.ctx.uploadCourseFile(f.token,op,'f1',{offset:0,base64:wrong.toString('base64')}).error.code,'FILE_INTEGRITY');
 assert.equal(f.h.ctx.finishCourseImport(f.token,op).error.code,'COURSE_INCOMPLETE');assert.equal(f.h.ctx.boardRpc(op,'getBoard',[f.token]).ok,false);
});
test('archive round trip validates file hashes; rejects corrupt, truncated, compressed or extra paths',async()=>{
 const f=fixture(),snapshot=JSON.parse(ok(f.h.ctx.exportCourse(f.token)));
 const blob=await createCourseArchive(snapshot,async()=>new Uint8Array(png));const parsed=await openCourseArchive(blob);
 assert.equal(parsed.manifest.posts[0].title,'我的課程');assert.deepEqual(Buffer.from(await parsed.blobs.get('f0').arrayBuffer()),png);
 const contents={'manifest.json':strToU8(JSON.stringify(parsed.manifest)),...Object.fromEntries(parsed.manifest.files.map(f=>['files/'+f.key,png]))};
 await assert.rejects(openCourseArchive(blob.slice(0,blob.size-1)));
 await assert.rejects(openCourseArchive(new Blob([zipSync({...contents,'../unsafe':strToU8('x')},{level:0})])));
 await assert.rejects(openCourseArchive(new Blob([zipSync(contents,{level:6})])));
 const corrupt=Buffer.from(png);corrupt[30]^=1;
 await assert.rejects(openCourseArchive(new Blob([zipSync({...contents,'files/f0':corrupt},{level:0})])),/損壞/);
});
test('large course files use bounded chunks and survive a retry without duplicate boards',async()=>{
 const f=fixture(),m=exported(f).manifest,big=Buffer.alloc(CHUNK_BYTES+321,42);
 m.background=null;m.backgroundTheme={type:'gradient',preset:'ocean'};m.posts[0].attachments=['f0'];m.posts[0].photoLayout='list';m.files=[{key:'f0',name:'large.bin',mime:'application/octet-stream',size:big.length,md5:md5(big)}];
 const op='9'.repeat(64);importStart(f.h,f.token,m,op);const size=f.h.files.size;importStart(f.h,f.token,m,op);assert.equal(f.h.files.size,size);
 upload(f.h,f.token,op,'f0',big);assert.deepEqual(f.h.transferSizes,[CHUNK_BYTES,321]);ok(f.h.ctx.finishCourseImport(f.token,op));
 const entry=JSON.parse(f.h.properties.get('MYPAD_BOARD_META_'+op)),b=JSON.parse(f.h.files.get(entry.dataId));assert.deepEqual(Buffer.from(f.h.files.get(b.assets[0].fileId)),big);
});
