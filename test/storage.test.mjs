import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const op=n=>n.toString(16).padStart(64,'0');
function setup(){const h=harness();h.init();h.token=h.session('teacher');h.original=h.properties.get('MYPAD_DATA_ID');return h;}
function asset(h,n=1){const a={id:op(n),name:'教材'+n+'.pdf',mime:'application/pdf',base64:Buffer.from('%PDF-1.4 test '+n).toString('base64')};assert.equal(h.ctx.uploadAttachment(h.token,a).ok,true);h.ctx.submitPost(h.token,{operationId:'storage-post-'+String(n).padStart(16,'0'),title:'教材'+n,body:'完整內容',sectionId:'notice',attachmentIds:[a.id]});return a;}
function legacy(h,id=''){h.properties.delete(h.ctx.storageKey_(id));const file=id?JSON.parse(h.properties.get('MYPAD_BOARD_META_'+id)).dataId:h.original;const b=JSON.parse(h.files.get(file));delete b.storage;h.files.set(file,JSON.stringify(b));h.fileMetadata.get(file).parents=[h.properties.get('MYPAD_ROOT_ID')];return h.files.get(file);}
function migrate(h,id=''){let r;for(let n=0;n<50;n++){r=h.ctx.migrateBoardStorage(h.token,{boardId:id});assert.equal(r.ok,true,JSON.stringify(r));if(r.value.done)return r.value;}assert.fail('migration did not finish');}
function copy(h,n=900){const input={operationId:op(n),title:'獨立副本',baseVersion:h.ctx.getBoard(h.token).value.version};let r;for(let i=0;i<50;i++){r=h.ctx.copyBoard(h.token,input);assert.equal(r.ok,true,JSON.stringify(r));if(r.value.saved)return{...r.value,input};}assert.fail('copy did not finish');}
test('new installations place JSON, uploads, camera and background in the board folder',()=>{
 const h=setup(),folder=h.ctx.storageState_('').folderId;assert.notEqual(folder,h.properties.get('MYPAD_ROOT_ID'));assert.deepEqual(h.fileMetadata.get(h.original).parents,[folder]);asset(h);
 const b=JSON.parse(h.files.get(h.original));assert.deepEqual(h.fileMetadata.get(b.assets[0].fileId).parents,[folder]);assert.equal(h.ctx.getBoard(h.token).value.driveUrl,'https://drive.google.com/drive/folders/'+folder);
});
test('legacy migration preserves every field, recycles nothing and verifies independent file bytes',()=>{
 const h=setup();asset(h);const b=JSON.parse(h.files.get(h.original));b.customLegacy={answers:['不可遺失']};b.posts[0].comments=[{id:'old',body:'保留的留言',deletedAt:'before'}];h.files.set(h.original,JSON.stringify(b));const before=legacy(h),old=JSON.parse(before),oldFile=old.assets[0].fileId;
 const r=migrate(h),file=h.properties.get('MYPAD_DATA_ID'),after=JSON.parse(h.files.get(file));assert.notEqual(file,h.original);assert.equal(h.files.get(h.original),before);assert.notEqual(after.assets[0].fileId,oldFile);assert.deepEqual(Buffer.from(h.files.get(after.assets[0].fileId)),Buffer.from(h.files.get(oldFile)));
 const normalized=structuredClone(after);delete normalized.storage;normalized.assets[0].fileId=oldFile;assert.deepEqual(normalized,old);assert.deepEqual(h.fileMetadata.get(file).parents,[after.storage.folderId]);assert.equal(r.oldFilesRetained,true);
 const count=h.files.size;assert.equal(migrate(h).done,true);assert.equal(h.files.size,count);
});
test('lost copy acknowledgement resumes the allocated target without duplicate bytes or premature switch',()=>{
 const h=setup();asset(h);const before=legacy(h);h.failCopyAfterSave=true;const failed=h.ctx.migrateBoardStorage(h.token,{boardId:''});assert.equal(failed.ok,false);assert.equal(h.properties.get('MYPAD_DATA_ID'),h.original);assert.equal(h.files.get(h.original),before);
 const count=h.files.size;migrate(h);assert.equal(h.files.size,count);assert.equal(h.files.get(h.original),before);
});
test('quota failure leaves original readable and blocks writes until the same migration resumes',()=>{
 const h=setup();asset(h);const before=legacy(h);h.failCopyBeforeSave=true;assert.equal(h.ctx.migrateBoardStorage(h.token,{boardId:''}).ok,false);assert.equal(h.ctx.getBoard(h.token).ok,true);
 assert.equal(h.ctx.submitPost(h.token,{operationId:'storage-blocked-post-01',title:'不應寫入',body:'',sectionId:'notice'}).error.code,'STORAGE_MIGRATING');assert.equal(h.files.get(h.original),before);migrate(h);assert.equal(h.ctx.getBoard(h.token).ok,true);
});
test('lost staging JSON acknowledgement preserves the snapshot and resumes',()=>{
 const h=setup();asset(h);const before=legacy(h);h.failAfterWrite();assert.equal(h.ctx.migrateBoardStorage(h.token,{boardId:''}).ok,false);assert.equal(h.properties.get('MYPAD_DATA_ID'),h.original);migrate(h);assert.equal(h.files.get(h.original),before);
});
test('atomic pointer acknowledgement loss recovers without replacing migrated content',()=>{
 const h=setup();asset(h);legacy(h);const set=h.properties.set.bind(h.properties);let fail=true;h.properties.set=(k,v)=>{set(k,v);if(fail&&k==='MYPAD_DATA_ID'&&v!==h.original){fail=false;throw Error('lost pointer ack');}return h.properties;};
 assert.equal(h.ctx.migrateBoardStorage(h.token,{boardId:''}).ok,false);const changed=h.properties.get('MYPAD_DATA_ID');assert.notEqual(changed,h.original);migrate(h);assert.equal(h.properties.get('MYPAD_DATA_ID'),changed);assert.equal(h.ctx.storageState_('').phase,'ready');
});
test('missing, size-changed or trashed attachments stop migration without losing originals',()=>{
 for(const mode of ['missing','changed','trashed']){const h=setup();asset(h);const before=legacy(h),a=JSON.parse(before).assets[0];if(mode==='missing')h.files.delete(a.fileId);if(mode==='changed')h.files.set(a.fileId,'different bytes with a different length');if(mode==='trashed')h.fileMetadata.get(a.fileId).trashed=true;
  const r=h.ctx.migrateBoardStorage(h.token,{boardId:''});assert.equal(r.ok,false,mode);assert.equal(h.properties.get('MYPAD_DATA_ID'),h.original);assert.equal(h.files.get(h.original),before);}
});
test('pending uploads remain resumable and are never silently discarded',()=>{
 const h=setup();asset(h);const b=JSON.parse(h.files.get(h.original));b.assets[0].status='uploading';h.files.set(h.original,JSON.stringify(b));const before=legacy(h);assert.equal(h.ctx.migrateBoardStorage(h.token,{boardId:''}).error.code,'UPLOAD_IN_PROGRESS');assert.equal(h.files.get(h.original),before);assert.equal(h.ctx.storageState_(''),null);
});
test('migration is bounded, includes deleted boards, and every legacy board gets separate copies',()=>{
 const h=setup();for(let i=1;i<=4;i++)asset(h,i);const copied=copy(h),entry=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+copied.boardId));legacy(h);legacy(h,copied.boardId);entry.status='deleted';h.properties.set('MYPAD_BOARD_META_'+copied.boardId,JSON.stringify(entry));
 const first=h.ctx.migrateBoardStorage(h.token,{boardId:''});assert.equal(first.value.done,false);assert.equal(first.value.copied,3);migrate(h);migrate(h,copied.boardId);
 const dest=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+copied.boardId));assert.equal(dest.status,'deleted');const root=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID'))),other=JSON.parse(h.files.get(dest.dataId));assert.notEqual(root.storage.folderId,other.storage.folderId);assert.equal(root.assets.some(a=>other.assets.some(b=>a.fileId===b.fileId)),false);
});
test('whole-board copies physically separate backgrounds and attachments, including a 100 MiB binary',()=>{
 const h=setup();asset(h);const b=JSON.parse(h.files.get(h.original)),a=b.assets[0],large=Buffer.alloc(100*1024*1024,53);h.files.set(a.fileId,large);a.size=large.length;b.posts[0].attachments[0].size=large.length;
 b.assets.push({...a,id:op(500),name:'背景.png',source:'background',postId:undefined});b.backgroundId=op(500);b.backgroundTheme={type:'upload'};h.files.set(h.original,JSON.stringify(b));const before=h.files.get(h.original),r=copy(h),target=JSON.parse(h.files.get(JSON.parse(h.properties.get('MYPAD_BOARD_META_'+r.boardId)).dataId));
 assert.equal(h.files.get(h.original),before);for(const f of target.assets){assert.notEqual(f.fileId,a.fileId);assert.equal(Buffer.compare(h.files.get(f.fileId),large),0);assert.deepEqual(h.fileMetadata.get(f.fileId).parents,[target.storage.folderId]);}
 h.files.set(a.fileId,Buffer.from('source edited externally'));assert.equal(h.files.get(target.assets[0].fileId).length,large.length);
});
test('students cannot migrate another board, and editor-only entry points reject nonowners',()=>{
 const h=setup();asset(h);const r=copy(h);legacy(h);h.session('student');for(const id of ['',r.boardId,'arbitrary'])assert.equal(h.ctx.migrateBoardStorage(h.token,{boardId:id}).error.code,'FORBIDDEN');h.setActive('student@example.test');assert.throws(()=>h.ctx.migrateMyPadFolders(),/專案擁有者/);
});
test('all byte copies are verified before a copied board is listed or opened',()=>{
 const h=setup();asset(h);const input={operationId:op(998),title:'中斷測試',baseVersion:h.ctx.getBoard(h.token).value.version};h.failCopyAfterSave=true;assert.equal(h.ctx.copyBoard(h.token,input).ok,false);assert.equal(h.ctx.boardRpc(input.operationId,'getBoard',[h.token]).error.code,'BOARD_NOT_FOUND');assert.equal(h.ctx.listBoards(h.token).value.boards.length,1);
 const count=h.files.size;assert.equal(h.ctx.copyBoard(h.token,input).value.saved,true);assert.equal(h.files.size,count);assert.equal(h.ctx.listBoards(h.token).value.boards.length,2);
});
test('teacher can stop a failed migration, save to the original and migrate the new snapshot later',()=>{
 const h=setup();asset(h);legacy(h);h.failCopyBeforeSave=true;assert.equal(h.ctx.migrateBoardStorage(h.token,{boardId:''}).ok,false);
 const target=h.ctx.storageState_('').targetDataId;assert.equal(h.ctx.cancelBoardStorageMigration(h.token,{boardId:''}).value.originalActive,true);assert.equal(h.properties.get('MYPAD_DATA_ID'),h.original);assert.equal(h.files.has(target),true);
 assert.equal(h.ctx.submitPost(h.token,{operationId:'storage-resume-new-post',title:'停止後新增',body:'保留這筆',sectionId:'notice'}).ok,true);const before=h.files.get(h.original);migrate(h);assert.equal(h.files.get(h.original),before);const b=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')));assert.ok(b.posts.some(p=>p.title==='停止後新增'));assert.notEqual(h.properties.get('MYPAD_DATA_ID'),target);
 h.session('student');assert.equal(h.ctx.cancelBoardStorageMigration(h.token,{boardId:''}).error.code,'FORBIDDEN');h.session('teacher');assert.equal(h.ctx.cancelBoardStorageMigration(h.token,{boardId:''}).ok,true);
});
