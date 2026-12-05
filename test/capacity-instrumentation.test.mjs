import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {harness} from './harness.mjs';
function setup(){const h=harness();h.init();vm.runInContext(readFileSync(new URL('../tools/capacity-server.gs',import.meta.url),'utf8'),h.ctx);return h;}
test('capacity fixture is owner-only and cannot consume real class membership',()=>{
 const h=setup(),file=h.properties.get('MYPAD_DATA_ID'),original=h.files.get(file);h.setActive('student@example.test');assert.throws(()=>h.ctx.capacityBegin(),/owner/);
 h.setActive('teacher@example.test');const r=h.ctx.capacityBegin();assert.equal(r.students.length,250);assert.equal(new Set(r.students.map(s=>s.token)).size,250);
 assert.equal(h.files.get(file),original);for(const v of h.properties.values())assert.ok(Buffer.byteLength(v)<9000);
 for(const s of r.students)assert.equal(h.ctx.getWordCloud(s.token,r.activityId).error.code,'JOIN_REQUIRED');
 assert.throws(()=>h.ctx.capacityBegin(),/already exists/);
});
test('250 distinct authenticated RPC identities preserve exact answers, rename and clear safely',()=>{
 const h=setup(),r=h.ctx.capacityBegin(),root=h.files.get(h.properties.get('MYPAD_DATA_ID')),call=(method,token,...args)=>h.ctx.boardRpc(r.id,method,[token,...args]);
 for(const s of r.students){const input={operationId:String(s.index+1).padStart(64,'0'),activityId:r.activityId,baseRevision:0,answerEpoch:1,words:h.ctx.capacityWords_(s.index)};assert.equal(call('submitWordCloud',s.token,input).value.saved,true);assert.equal(call('submitWordCloud',s.token,input).value.saved,true);}
 const before=h.ctx.capacityInspect(r.id);assert.equal(before.participants,250);assert.equal(before.uniqueStudents,250);assert.equal(before.matchingAnswers,250);
 for(const s of r.students){const a=call('getWordCloud',s.token,r.activityId).value;assert.equal(a.participants,250);assert.deepEqual([...a.myWords],[...h.ctx.capacityWords_(s.index)]);assert.equal(a.terms.find(t=>t.text==='合作').count,250);}
 const rename={operationId:'a'.repeat(64),activityId:r.activityId,baseRevision:before.settingsRevision,title:'250 人改題保存'};
 assert.equal(call('updateWordCloudTitle',r.students[0].token,rename).error.code,'FORBIDDEN');
 assert.equal(h.ctx.capacityTeacher(r.id,'updateWordCloudTitle',rename).value.saved,true);
 const renamed=h.ctx.capacityInspect(r.id);assert.equal(renamed.answersHash,before.answersHash);
 const clear={operationId:'b'.repeat(64),activityId:r.activityId,baseRevision:renamed.revision,confirm:true};
 assert.equal(h.ctx.capacityTeacher(r.id,'clearWordCloudResults',clear).value.saved,true);
 for(const s of r.students){const a=call('getWordCloud',s.token,r.activityId).value;assert.equal(a.participants,0);assert.equal(a.myWords.length,0);assert.equal(a.answerEpoch,2);assert.equal(call('submitWordCloud',s.token,{operationId:String(s.index+1).padStart(64,'0'),activityId:r.activityId,baseRevision:0,answerEpoch:1,words:h.ctx.capacityWords_(s.index)}).error.code,'CLOUD_RESET');}
 h.ctx.capacityFinish(r.id);for(const s of r.students)assert.equal(call('getWordCloud',s.token,r.activityId).error.code,'LOGIN_REQUIRED');assert.equal(h.files.get(h.properties.get('MYPAD_DATA_ID')),root);
});
test('read benchmark seed is explicit, isolated and does not count as concurrent answer saves',()=>{
 const h=setup(),r=h.ctx.capacityBegin();assert.equal(h.ctx.capacityInspect(r.id).participants,0);
 const seeded=h.ctx.capacitySeedForReadTest(r.id);assert.equal(seeded.seededForReadBenchmarkOnly,true);assert.equal(h.ctx.capacityInspect(r.id).matchingAnswers,250);
 assert.throws(()=>h.ctx.capacityTeacher(r.id,'deleteBoard',{activityId:r.activityId}),/Invalid/);
 h.setActive('student@example.test');assert.throws(()=>h.ctx.capacityInspect(r.id),/owner/);assert.throws(()=>h.ctx.capacitySeedForReadTest(r.id),/owner/);assert.throws(()=>h.ctx.capacityTeacher(r.id,'clearWordCloudResults',{activityId:r.activityId}),/owner/);assert.throws(()=>h.ctx.capacityFinish(r.id),/owner/);
});
