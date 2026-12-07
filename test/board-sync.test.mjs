import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const post={operationId:'sync-post-0000001',title:'同步測試',body:'內容',sectionId:'notice'};
function setup(){const h=harness();h.init();h.token=h.session('teacher');h.file=h.properties.get('MYPAD_DATA_ID');h.prefix=h.ctx.syncCachePrefix_();return h;}
const clearSync=h=>{for(const key of h.cache.keys())if(key.startsWith(h.prefix))h.cache.delete(key);};
test('shared snapshots reduce Drive reads and unchanged versions return only a lightweight response',()=>{
 const h=setup();clearSync(h);const first=h.ctx.getBoard(h.token);assert.equal(first.ok,true);const reads=h.driveReads,version=first.value.version;assert.equal(h.ctx.getBoard(h.token).ok,true);assert.equal(h.driveReads,reads);
 const unchanged=h.ctx.getBoard(h.token,version);assert.ok(Number.isFinite(Date.parse(unchanged.value.serverNow)));const {serverNow,...unchangedData}=JSON.parse(JSON.stringify(unchanged.value));assert.deepEqual(unchangedData,{notModified:true,version,joinCode:first.value.joinCode,joinCodeRevision:first.value.joinCodeRevision});assert.equal(h.driveReads,reads);assert.ok(h.ctx.getBoard(h.token,'invalid').value.posts);
});
test('cached reads and unchanged responses always authenticate and check current board membership',()=>{
 const h=setup(),view=h.ctx.getBoard(h.token).value;assert.equal(h.ctx.getBoard('invalid',view.version).error.code,'LOGIN_REQUIRED');h.session('student');assert.equal(h.ctx.getBoard(h.token,view.version).error.code,'JOIN_REQUIRED');h.ctx.joinClass(h.token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getBoard(h.token).value.role,'student');
 const b=JSON.parse(h.files.get(h.file));b.members[0].status='removed';b.version++;h.ctx.writeBoard_(b);assert.equal(h.ctx.getBoard(h.token,b.version).error.code,'JOIN_REQUIRED');
});
test('confirmed saves immediately publish a fresh snapshot, preserving per-user visibility',()=>{
 const h=setup();h.session('student');h.ctx.joinClass(h.token,h.properties.get('MYPAD_JOIN_CODE'));const old=h.ctx.getBoard(h.token).value.version;const created=h.ctx.submitPost(h.token,post);assert.equal(created.ok,true);const reads=h.driveReads;assert.equal(h.ctx.getBoard(h.token,old).value.posts.length,1);assert.equal(h.driveReads,reads);
 h.session('peer');h.ctx.joinClass(h.token,h.properties.get('MYPAD_JOIN_CODE'));assert.equal(h.ctx.getBoard(h.token).value.posts.length,0);h.session('teacher');assert.equal(h.ctx.getBoard(h.token).value.posts.length,1);
});
test('uncertain Drive writes invalidate old snapshots and do not hide a committed write',()=>{
 const h=setup(),old=h.ctx.getBoard(h.token).value.version;h.failAfterWrite();assert.equal(h.ctx.submitPost(h.token,post).ok,false);const next=h.ctx.getBoard(h.token,old);assert.equal(next.value.posts.length,1);assert.equal(next.value.posts[0].title,post.title);assert.equal(h.ctx.submitPost(h.token,post).value.saved,true);assert.equal(h.ctx.getBoard(h.token).value.posts.length,1);
});
test('a slow reader that captured old Drive data cannot overwrite the cache published by a newer save',()=>{
 const h=setup();clearSync(h);h.onBoardRead=()=>{const b=JSON.parse(h.files.get(h.file));b.title='較新的看板';b.version++;h.ctx.writeBoard_(b);};const old=h.ctx.getBoard(h.token);assert.notEqual(old.value.title,'較新的看板');const latest=h.ctx.getBoard(h.token);assert.equal(latest.value.title,'較新的看板');assert.ok(latest.value.version>old.value.version);
});
test('expired, evicted and malformed snapshots fall back to Drive, while mutations always read Drive',()=>{
 const h=setup();h.ctx.getBoard(h.token);const key=h.prefix+h.cache.get(h.prefix+'epoch'),snap=JSON.parse(h.cache.get(key));snap.expiresAt=0;h.cache.set(key,JSON.stringify(snap));let reads=h.driveReads;h.ctx.getBoard(h.token);assert.equal(h.driveReads,reads+1);
 h.cache.set(key,'broken');reads=h.driveReads;h.ctx.getBoard(h.token);assert.equal(h.driveReads,reads+1);h.cache.delete(key);reads=h.driveReads;h.ctx.getBoard(h.token);assert.equal(h.driveReads,reads+1);
 const b=JSON.parse(h.files.get(h.file));b.title='Drive 的新內容';b.version++;h.files.set(h.file,JSON.stringify(b));h.ctx.submitPost(h.token,post);assert.equal(JSON.parse(h.files.get(h.file)).title,'Drive 的新內容');
});
test('snapshots above conservative UTF-8 cache size limits are skipped without blocking reads or writes',()=>{
 const h=setup(),b=JSON.parse(h.files.get(h.file));b.description='字'.repeat(40000);b.version++;h.ctx.writeBoard_(b);const key=h.prefix+h.cache.get(h.prefix+'epoch');assert.equal(h.cache.has(key),false);const reads=h.driveReads;assert.equal(h.ctx.getBoard(h.token).value.description.length,40000);assert.equal(h.driveReads,reads+1);assert.equal(h.cache.has(key),false);
});
test('optional cache service failures never turn a confirmed Drive save into a failed write',()=>{
 const h=setup(),put=h.cache.set;h.cache.set=function(key,value){if(key.startsWith(h.prefix))throw new Error('cache unavailable');return put.call(this,key,value);};assert.equal(h.ctx.submitPost(h.token,post).value.saved,true);assert.equal(h.ctx.getBoard(h.token).value.posts.length,1);h.cache.set=put;
});
