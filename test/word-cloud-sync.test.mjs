import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const id=n=>String(n).padStart(64,'0');
function setup(){const h=harness();h.init();h.token=h.session('teacher');h.file=h.properties.get('MYPAD_DATA_ID');h.prefix=h.ctx.syncCachePrefix_();assert.equal(h.ctx.createWordCloud(h.token,{operationId:id(1),title:'同步活動'}).ok,true);h.session('student');h.ctx.joinClass(h.token,h.properties.get('MYPAD_JOIN_CODE'));h.ctx.submitWordCloud(h.token,{operationId:id(2),activityId:id(1),words:['合作'],baseRevision:0});return h;}
const read=h=>h.ctx.getWordCloud(h.token,id(1));
test('activity reads use a lightweight shared snapshot even when the full board exceeds cache limits',()=>{
 const h=setup(),b=JSON.parse(h.files.get(h.file));b.description='字'.repeat(40000);h.ctx.writeBoard_(b);assert.equal(read(h).value.participants,1);const reads=h.driveReads;
 for(let i=0;i<10;i++)assert.equal(read(h).value.participants,1);assert.equal(h.driveReads,reads);
 const snap=JSON.parse(h.cache.get(h.prefix+'cloud:'+id(1)));assert.equal(snap.epoch,h.cache.get(h.prefix+'epoch'));assert.equal(snap.board.description,undefined);assert.equal(snap.board.wordClouds[0].answers[0].operations,undefined);
});
test('rename and clear publish durable results immediately, preserving answer isolation',()=>{
 const h=setup();h.session('teacher');const a=read(h).value;assert.deepEqual([...a.myWords],[]);
 assert.equal(h.ctx.updateWordCloudTitle(h.token,{operationId:id(3),activityId:id(1),baseRevision:a.settingsRevision,title:'新題目'}).value.saved,true);const reads=h.driveReads;
 h.session('student');const next=read(h).value;assert.equal(next.title,'新題目');assert.equal(next.myWords[0],'合作');assert.equal(h.driveReads,reads);
 h.session('teacher');assert.equal(h.ctx.clearWordCloudResults(h.token,{operationId:id(4),activityId:id(1),baseRevision:next.revision,confirm:true}).value.saved,true);const after=h.driveReads;
 h.session('student');const cleared=read(h).value;assert.equal(cleared.participants,0);assert.equal(cleared.answerEpoch,2);assert.deepEqual([...cleared.myWords],[]);assert.equal(h.driveReads,after);
});
test('cached activity reads still reject nonmembers, revoked members, expired sessions and deleted boards',()=>{
 const h=setup();read(h);h.session('stranger');assert.equal(read(h).error.code,'JOIN_REQUIRED');h.session('student');const b=JSON.parse(h.files.get(h.file));b.members[0].status='removed';h.ctx.writeBoard_(b);assert.equal(read(h).error.code,'JOIN_REQUIRED');
 h.session('teacher');read(h);assert.equal(h.ctx.getWordCloud('invalid',id(1)).error.code,'LOGIN_REQUIRED');h.properties.set('MYPAD_ROOT_BOARD_STATE',JSON.stringify({status:'deleted'}));assert.equal(read(h).error.code,'BOARD_DELETED');
});
test('uncertain saves and concurrent readers never republish an old activity under the new epoch',()=>{
 const h=setup();h.session('teacher');const old=read(h).value;h.failAfterWrite();assert.equal(h.ctx.updateWordCloudTitle(h.token,{operationId:id(3),activityId:id(1),baseRevision:old.settingsRevision,title:'保存已發生'}).ok,false);assert.equal(read(h).value.title,'保存已發生');
 for(const key of [...h.cache.keys()])if(key.startsWith(h.prefix))h.cache.delete(key);
 h.onBoardRead=()=>{const b=JSON.parse(h.files.get(h.file));b.wordClouds[0].title='同時保存的新題目';b.wordClouds[0].revision++;h.ctx.writeBoard_(b);};read(h);assert.equal(read(h).value.title,'同時保存的新題目');
});
test('expired or evicted activity snapshots fall back to Drive without blocking results',()=>{
 const h=setup();read(h);for(const [key,value]of h.cache){if(!key.startsWith(h.prefix)||key.endsWith('epoch'))continue;const s=JSON.parse(value);s.expiresAt=0;h.cache.set(key,JSON.stringify(s));}const reads=h.driveReads;assert.equal(read(h).value.participants,1);assert.equal(h.driveReads,reads+1);
});

test('batch cache publication rejects mismatched epochs and never publishes an unconfirmed clear',()=>{
 const h=setup(),key=h.prefix+'cloud:'+id(1),old=h.cache.get(key);h.session('teacher');const before=read(h).value;
 h.failAfterWrite();const r=h.ctx.clearWordCloudResults(h.token,{operationId:id(8),activityId:id(1),baseRevision:before.revision,confirm:true});assert.equal(r.ok,false);
 h.cache.set(key,old);assert.notEqual(JSON.parse(old).epoch,h.cache.get(h.prefix+'epoch'));
 h.session('student');assert.equal(read(h).value.participants,0);
});

test('local UTF-8 sizing enforces the cache limit for Chinese, emoji and mixed text',()=>{
 const h=setup();for(const value of ['字'.repeat(30000),'字'.repeat(30001),'😀'.repeat(22500),'😀'.repeat(22501),'é'.repeat(45000),'a'.repeat(90001),'a字😀é'.repeat(9000)])assert.equal(h.ctx.cacheFits_(value),Buffer.byteLength(value)<=90000);
});

test('save timing is teacher-only and each mutation still reads fresh Drive content',()=>{
 const h=setup();h.session('teacher');const b=JSON.parse(h.files.get(h.file));b.title='直接保存於 Drive 的標題';h.files.set(h.file,JSON.stringify(b));const a=read(h).value;
 const r=h.ctx.updateWordCloudTitle(h.token,{operationId:id(9),activityId:id(1),baseRevision:a.settingsRevision,title:'較快保存'});assert.ok(r.value.timing);assert.equal(JSON.parse(h.files.get(h.file)).title,b.title);
 h.session('student');const s=h.ctx.submitWordCloud(h.token,{operationId:id(10),activityId:id(1),words:['同學'],baseRevision:1});assert.equal(s.value.timing,undefined);
});

test('word cloud reads and saves do not load browser or PDF resources into the RPC execution',()=>{
 const h=setup();h.ctx.HtmlService.createTemplateFromFile=()=>{throw Error('RPC must not load the page');};h.session('teacher');const a=read(h).value;
 assert.equal(h.ctx.updateWordCloudTitle(h.token,{operationId:id(11),activityId:id(1),baseRevision:a.settingsRevision,title:'獨立資源測試'}).value.saved,true);
 assert.equal(read(h).value.title,'獨立資源測試');
});

test('a rejected Advanced Drive upload never reports success or publishes the proposed cloud',()=>{
 const h=setup();h.session('teacher');const before=read(h).value;h.ctx.Drive.Files.update=()=>{throw Error('Permission or quota failure');};
 const r=h.ctx.updateWordCloudTitle(h.token,{operationId:id(12),activityId:id(1),baseRevision:before.settingsRevision,title:'不可發布的題目'});
 assert.equal(r.ok,false);assert.equal(r.error.code,'DRIVE_ERROR');assert.equal(read(h).value.title,before.title);
});
