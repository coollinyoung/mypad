import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';
import {copyItem} from '../src/copying.js';
import {shareSnapshot} from '../src/share-data.js';
import {isPhoto,albumPhotos,movePhoto,attachmentProblem} from '../src/photo-album.js';
import {harness} from './harness.mjs';

const owner={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},peer={sub:'peer',name:'同學'};
function setup(n=3){const b=core.createBoard(owner,'now');core.joinBoard(b,student,'now');core.joinBoard(b,peer,'now');b.assets=Array.from({length:n},(_,i)=>({id:String(i+1).padStart(64,'0'),ownerSub:student.sub,status:'ready',name:'photo-'+i+'.jpg',mime:'image/jpeg',size:100,source:'upload'}));const input={operationId:'album-operation-001',title:'相片集',body:'',sectionId:'share',photoLayout:'album',attachmentIds:b.assets.map(a=>a.id)};return{b,input};}

test('twenty photos preserve order and album mode through save, moderation and public/export views',()=>{
 const {b,input}=setup(20),{post}=core.submitPost(b,student,input,'now');assert.equal(post.status,'pending');assert.equal(core.publicBoard(b,peer).posts.length,0);core.moderate(b,owner,post.id,'published',1);
 const visible=core.publicBoard(b,peer).posts[0];assert.equal(visible.photoLayout,'album');assert.deepEqual(albumPhotos(visible).map(a=>a.id),input.attachmentIds);assert.equal(shareSnapshot(core.publicBoard(b,peer)).posts[0].attachments.length,20);assert.equal(shareSnapshot(core.publicBoard(b,peer)).posts[0].photoLayout,'album');
});

test('server enforces attachment count, byte limit, valid layout and at least one album photo',()=>{
 let s=setup(21);assert.throws(()=>core.submitPost(s.b,student,s.input,'now'),{code:'INVALID_INPUT'});
 s=setup(20);assert.throws(()=>core.submitPost(s.b,student,{...s.input,links:['https://example.com']},'now'),{code:'INVALID_INPUT'});
 s=setup(21);assert.throws(()=>core.submitPost(s.b,student,{...s.input,photoLayout:'list'},'now'),{code:'INVALID_INPUT'});
 s=setup(6);s.b.assets.slice(1).forEach(a=>a.mime='application/pdf');assert.equal(core.submitPost(s.b,student,s.input,'now').changed,true);
 s=setup(1);s.b.assets[0].mime='application/pdf';assert.throws(()=>core.submitPost(s.b,student,s.input,'now'),{code:'INVALID_ALBUM'});
 s=setup(11);s.b.assets.forEach(a=>a.size=100*1024*1024);assert.throws(()=>core.submitPost(s.b,student,s.input,'now'),{code:'FILE_SIZE'});
 s=setup(1);assert.throws(()=>core.submitPost(s.b,student,{...s.input,photoLayout:'arbitrary'},'now'),{code:'INVALID_INPUT'});
});

test('reordering or changing layout cannot reuse a saved operation; edits retain permissions and moderation',()=>{
 const {b,input}=setup(3),{post}=core.submitPost(b,student,input,'now');assert.equal(core.submitPost(b,student,input,'now').changed,false);
 assert.throws(()=>core.submitPost(b,student,{...input,attachmentIds:[...input.attachmentIds].reverse()},'now'),{code:'OPERATION_CONFLICT'});
 assert.throws(()=>core.submitPost(b,student,{...input,photoLayout:'list'},'now'),{code:'OPERATION_CONFLICT'});
 const edit={...input,postId:post.id,baseRevision:1,operationId:'album-edit-operation-01',attachmentIds:[...input.attachmentIds].reverse()};assert.throws(()=>core.updatePost(b,peer,edit,'later'),{code:'FORBIDDEN'});
 core.updatePost(b,student,edit,'later');assert.equal(post.attachments[0].id,input.attachmentIds[2]);assert.equal(post.photoLayout,'album');assert.equal(post.status,'pending');assert.equal(core.updatePost(b,student,edit,'later').changed,false);
});

test('copies have independent ordered photo bindings and retain album mode; legacy posts remain lists',()=>{
 const {b,input}=setup(20),{post}=core.submitPost(b,student,input,'now');const result=copyItem(b,student,{kind:'post',sourceId:post.id,baseRevision:1,operationId:'a'.repeat(64)},'later');const copy=b.posts.find(p=>p.id===result.postId);
 assert.equal(copy.photoLayout,'album');assert.deepEqual(copy.attachments.map(a=>a.name),post.attachments.map(a=>a.name));assert.notEqual(copy.attachments[0].id,post.attachments[0].id);
 delete post.photoLayout;assert.equal(core.publicBoard(b,student).posts.find(p=>p.id===post.id).photoLayout,'list');
});

test('cover and previous/next reorder only photo slots, without mutating files or non-photo order',()=>{
 const a={id:'a',mime:'image/png'},b={id:'b',mime:'image/jpeg'},c={id:'c',mime:'image/webp'},pdf={id:'pdf',mime:'application/pdf'},items=[a,pdf,b,c];
 assert.deepEqual(movePhoto(items,'c','cover'),[c,pdf,a,b]);assert.deepEqual(movePhoto(items,'b',-1),[b,pdf,a,c]);assert.deepEqual(movePhoto(items,'a',1),[b,pdf,a,c]);assert.deepEqual(items,[a,pdf,b,c]);assert.equal(movePhoto(items,'a',-1),items);assert.equal(movePhoto(items,'pdf','cover'),items);
 assert.ok(isPhoto({type:'image/png'}));assert.equal(isPhoto({mime:'image/svg+xml'}),false);assert.equal(attachmentProblem(Array(20).fill(a),'album'),'');assert.match(attachmentProblem(Array(21).fill(a),'album'),/20/);assert.equal(attachmentProblem([a,...Array(5).fill(pdf)],'album'),'');
});

test('twenty upload RPCs bind private assets; the 21st upload is rejected, retries and edit downloads remain authorized',()=>{
 const h=harness();h.init();const token=h.session();h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));const ids=[];
 const upload=i=>({id:String(i).padStart(64,'0'),name:'photo-'+i+'.png',mime:'image/png',base64:Buffer.from('test-photo-'+i).toString('base64')});
 for(let i=1;i<=20;i++){const a=upload(i);assert.equal(h.ctx.uploadAttachment(token,a).ok,true);ids.push(a.id);}
 assert.equal(h.ctx.uploadAttachment(token,upload(21)).error.code,'FILE_LIMIT');
 assert.equal(h.ctx.uploadAttachment(token,upload(20)).ok,true);
 const input={operationId:'album-rpc-operation-01',title:'二十張照片',body:'',sectionId:'share',photoLayout:'album',attachmentIds:ids};const saved=h.ctx.submitPost(token,input);assert.equal(saved.ok,true);assert.equal(h.ctx.submitPost(token,input).ok,true);
 h.session('peer');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getAttachment(token,saved.value.id,ids[0]).error.code,'FORBIDDEN');
 h.session('teacher');h.ctx.moderatePost(token,saved.value.id,'published',1);h.session('peer');assert.equal(h.ctx.getAttachment(token,saved.value.id,ids[0]).ok,true);
 h.session();assert.equal(h.ctx.uploadAttachment(token,upload(21)).ok,true);assert.equal(h.ctx.updatePost(token,{...input,operationId:'album-rpc-edit-00001',postId:saved.value.id,baseRevision:2,attachmentIds:[upload(21).id,...ids.slice(1)]}).ok,true);assert.equal(h.ctx.getAttachment(token,saved.value.id,ids[0]).error.code,'FORBIDDEN');assert.equal(h.ctx.getAttachment(token,saved.value.id,upload(21).id).ok,true);
});
