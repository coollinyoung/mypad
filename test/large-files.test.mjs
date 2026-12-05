import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {harness} from './harness.mjs';
import * as core from '../src/core.js';
import {MAX_POST_BYTES,attachmentProblem} from '../src/photo-album.js';
import {uploadFile,attachmentBlob,fileChecksum,CHUNK_BYTES} from '../src/transfer-client.js';
const MiB=1024*1024,assetId='c'.repeat(64),md5=b=>createHash('md5').update(b).digest('hex');
function setup(){const h=harness();h.init();const token=h.session();h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));return{h,token};}
const input=bytes=>({id:assetId,name:'large-test.bin',mime:'application/octet-stream',size:bytes.length,md5:md5(bytes)});
function ok(r){assert.equal(r.ok,true,JSON.stringify(r.error));return r.value;}
function chunk(h,token,bytes,offset){return h.ctx.uploadAttachmentChunk(token,{id:assetId,offset,base64:bytes.subarray(offset,offset+CHUNK_BYTES).toString('base64')});}
function publish(h,token){return ok(h.ctx.submitPost(token,{operationId:'large-file-post-00001',title:'大檔案測試',body:'',sectionId:'share',attachmentIds:[assetId]}));}
test('100 MB is accepted, 100 MB + 1 byte rejected, and an exact 1 GB post is enforceable in both UI and server',()=>{
 assert.equal(core.MAX_FILE_BYTES,100*MiB);assert.equal(MAX_POST_BYTES,1024*MiB);assert.equal(core.fileMetadata({...input(Buffer.from('x')),size:100*MiB}).size,100*MiB);assert.throws(()=>core.fileMetadata({...input(Buffer.from('x')),size:100*MiB+1}),{code:'FILE_SIZE'});
 const b=core.createBoard({sub:'teacher'},'now');b.assets=Array.from({length:11},(_,i)=>({id:String(i+1).padStart(64,'0'),ownerSub:'teacher',status:'ready',name:'file'+i,mime:'application/octet-stream',size:(i===10?24:100)*MiB}));
 const post={operationId:'one-gb-post-000001',title:'1 GB',body:'',sectionId:'share',attachmentIds:b.assets.map(a=>a.id)};
 assert.equal(attachmentProblem(b.assets),'');assert.equal(core.submitPost(b,{sub:'teacher'},post,'now').changed,true);
 const c=core.createBoard({sub:'teacher'},'now');c.assets=b.assets.map(a=>({...a,postId:undefined,size:a.size+(a.id===b.assets[10].id?1:0)}));assert.match(attachmentProblem(c.assets),/1 GB/);assert.throws(()=>core.submitPost(c,{sub:'teacher'},post,'now'),{code:'FILE_SIZE'});
});
test('100 MB upload and private ranged download round trip without any transfer exceeding 4 MB',async()=>{
 const {h,token}=setup(),bytes=Buffer.alloc(100*MiB,117),meta=input(bytes);let state=ok(h.ctx.beginAttachmentUpload(token,meta));
 for(let offset=0;offset<bytes.length;offset+=CHUNK_BYTES)state=ok(chunk(h,token,bytes,offset));assert.equal(state.done,true);assert.equal(state.asset.size,bytes.length);assert.ok(!JSON.stringify(state).includes('googleapis'));assert.equal(Math.max(...h.transferSizes),CHUNK_BYTES);
 const p=publish(h,token),info=ok(h.ctx.getAttachment(token,p.id,assetId));assert.equal(info.chunked,true);assert.equal('base64' in info,false);
 const result=await attachmentBlob(async(name,...args)=>ok(h.ctx[name](...args)),token,p.id,assetId);assert.equal(result.size,bytes.length);assert.equal(md5(Buffer.from(await result.arrayBuffer())),meta.md5);
 h.session('peer');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getAttachmentChunk(token,p.id,assetId,0).error.code,'FORBIDDEN');
 h.session('teacher');h.ctx.moderatePost(token,p.id,'published',1);h.session('peer');assert.equal(h.ctx.getAttachmentChunk(token,p.id,assetId,0).ok,true);
 h.session();h.ctx.deletePost(token,{postId:p.id,baseRevision:2,operationId:'large-file-delete-001'});assert.equal(h.ctx.getAttachmentChunk(token,p.id,assetId,CHUNK_BYTES).error.code,'FORBIDDEN');
});
test('lost chunk acknowledgements, final acknowledgements and expired sessions retry without duplicate files',()=>{
 const {h,token}=setup(),bytes=Buffer.alloc(6*MiB,3),meta=input(bytes);ok(h.ctx.beginAttachmentUpload(token,meta));h.failChunkAfterSave=true;assert.equal(chunk(h,token,bytes,0).ok,false);
 assert.equal(ok(chunk(h,token,bytes,0)).offset,CHUNK_BYTES);h.failChunkAfterSave=true;assert.equal(chunk(h,token,bytes,CHUNK_BYTES).ok,false);
 const done=ok(h.ctx.beginAttachmentUpload(token,meta));assert.equal(done.done,true);assert.equal(h.transferSizes.length,2);assert.equal(JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID'))).assets.length,1);
 const fresh=setup();ok(fresh.h.ctx.beginAttachmentUpload(fresh.token,meta));fresh.h.uploads.clear();assert.equal(ok(fresh.h.ctx.beginAttachmentUpload(fresh.token,meta)).offset,0);assert.equal(JSON.parse(fresh.h.files.get(fresh.h.properties.get('MYPAD_DATA_ID'))).assets.length,1);
});
test('tampering, mixed files, wrong owners, oversized chunks and final checksum mismatches never publish an asset',()=>{
 const {h,token}=setup(),bytes=Buffer.alloc(6*MiB,5),meta=input(bytes);ok(h.ctx.beginAttachmentUpload(token,meta));
 assert.equal(h.ctx.beginAttachmentUpload(token,{...meta,md5:'a'.repeat(32)}).error.code,'FILE_CONFLICT');
 assert.equal(h.ctx.uploadAttachmentChunk(token,{id:assetId,offset:1,base64:'YQ=='}).error.code,'INVALID_FILE');
 assert.equal(h.ctx.uploadAttachmentChunk(token,{id:assetId,offset:0,base64:Buffer.alloc(CHUNK_BYTES+1).toString('base64')}).error.code,'INVALID_FILE');
 h.session('peer');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(chunk(h,token,bytes,0).error.code,'FORBIDDEN');h.session();
 ok(chunk(h,token,bytes,0));const altered=Buffer.from(bytes);altered[CHUNK_BYTES]=4;assert.equal(chunk(h,token,altered,CHUNK_BYTES).error.code,'FILE_INTEGRITY');assert.equal(h.ctx.submitPost(token,{operationId:'invalid-file-post-001',title:'invalid',body:'',sectionId:'share',attachmentIds:[assetId]}).error.code,'INVALID_FILE');
});
test('large Drive imports use the selected user grant and copy validated chunks into private teacher storage',()=>{
 const {h,token}=setup(),bytes=Buffer.alloc(6*MiB,42),sha=s=>createHash('sha256').update(s).digest('base64url');h.cache.set('drive:'+sha(token),JSON.stringify({sub:'student',accessToken:'student-file-token',expires:Date.now()/1000+1000}));
 h.userFiles.set('large-document-12345',{meta:{id:'large-document-12345',name:'drive.bin',mimeType:'application/octet-stream',size:String(bytes.length),md5Checksum:md5(bytes),capabilities:{canDownload:true}},bytes});
 let state=ok(h.ctx.beginDriveImport(token,{id:assetId,fileId:'large-document-12345'}));assert.equal(state.done,false);assert.equal(chunk(h,token,bytes,0).error.code,'FORBIDDEN');while(!state.done)state=ok(h.ctx.importDriveAttachmentChunk(token,{id:assetId}));assert.equal(state.asset.source,'drive');assert.equal(state.asset.size,bytes.length);
});
test('browser computes a streaming checksum, resumes at the acknowledged offset and reports real progress',async()=>{
 const bytes=Buffer.alloc(6*MiB,17),file=new Blob([bytes]),a={...input(bytes),file,source:'upload'},calls=[],progress=[];assert.equal(await fileChecksum(file),md5(bytes));
 const result=await uploadFile(async(name,token,arg)=>{calls.push([name,arg]);if(name==='beginAttachmentUpload')return{done:false,offset:CHUNK_BYTES,size:bytes.length};assert.equal(arg.offset,CHUNK_BYTES);assert.equal(Buffer.from(arg.base64,'base64').length,2*MiB);return{done:true,asset:{id:assetId,size:bytes.length}};},'session',a,{progress:(n,total)=>progress.push([n,total])});
 assert.equal(result.size,bytes.length);assert.equal(calls.length,2);assert.equal(calls[0][1].md5,md5(bytes));assert.deepEqual(progress.at(-1),[bytes.length,bytes.length]);
});
