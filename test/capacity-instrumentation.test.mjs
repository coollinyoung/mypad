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
 assert.equal(before.independentFolder,true);assert.equal(before.missingStudents.length,0);assert.equal(h.ctx.capacityArchive(r.id).answers,250);
 for(const s of r.students){const a=call('getWordCloud',s.token,r.activityId).value;assert.equal(a.participants,250);assert.deepEqual([...a.myWords],[...h.ctx.capacityWords_(s.index)]);assert.equal(a.terms.find(t=>t.text==='合作').count,250);}
 const rename={operationId:'a'.repeat(64),activityId:r.activityId,baseRevision:before.settingsRevision,title:'250 人改題保存'};
 assert.equal(call('updateWordCloudTitle',r.students[0].token,rename).error.code,'FORBIDDEN');
 assert.equal(h.ctx.capacityTeacher(r.id,'updateWordCloudTitle',rename).value.saved,true);
 const renamed=h.ctx.capacityInspect(r.id);assert.equal(renamed.answersHash,before.answersHash);
 const clear={operationId:'b'.repeat(64),activityId:r.activityId,baseRevision:renamed.revision,confirm:true};
 assert.equal(h.ctx.capacityTeacher(r.id,'clearWordCloudResults',clear).value.saved,true);
 for(const s of r.students){const a=call('getWordCloud',s.token,r.activityId).value;assert.equal(a.participants,0);assert.equal(a.myWords.length,0);assert.equal(a.answerEpoch,2);assert.equal(call('submitWordCloud',s.token,{operationId:String(s.index+1).padStart(64,'0'),activityId:r.activityId,baseRevision:0,answerEpoch:1,words:h.ctx.capacityWords_(s.index)}).error.code,'CLOUD_RESET');}
 const finished=h.ctx.capacityFinish(r.id);assert.equal(finished.revokedSessions,250);assert.equal(finished.remainingSessions,0);assert.equal(finished.rootUnchanged,true);for(const s of r.students)assert.equal(call('getWordCloud',s.token,r.activityId).error.code,'LOGIN_REQUIRED');assert.equal(h.files.get(h.properties.get('MYPAD_DATA_ID')),root);
});
test('expired test runs can still revoke all virtual sessions without touching real sessions',()=>{
 const h=setup(),r=h.ctx.capacityBegin(),real=h.session('real-student');const run=JSON.parse(h.properties.get('MYPAD_CAPACITY_RUN'));run.expires=0;h.properties.set('MYPAD_CAPACITY_RUN',JSON.stringify(run));assert.throws(()=>h.ctx.capacityInspect(r.id),/expired/);assert.equal(h.ctx.capacityFinish(r.id).remainingSessions,0);assert.equal(h.ctx.getBoard(real).error.code,'JOIN_REQUIRED');
});
test('temporary HTTP adapter is limited to the run, synthetic identities and approved methods',()=>{
 const h=setup(),r=h.ctx.capacityBegin(),m=h.ctx.capacityConnections(),base={id:r.id,entryKey:m.entryKey};
 assert.throws(()=>h.ctx.capacityHttp_({...base,entryKey:'wrong',method:'inspect',teacherKey:m.teacherKey}),/Denied/);
 assert.throws(()=>h.ctx.capacityHttp_({...base,method:'inspect'}),/Denied/);
 assert.throws(()=>h.ctx.capacityHttp_({...base,method:'deleteBoard',teacherKey:m.teacherKey}),/Denied/);
 assert.throws(()=>h.ctx.capacityHttp_({...base,method:'getWordCloud',index:1,token:m.students[0].token}),/Denied/);
 h.setActive('');assert.equal(h.ctx.capacityHttp_({...base,method:'inspect',teacherKey:m.teacherKey}).value.participants,0);
 const s=m.students[0];assert.equal(h.ctx.capacityHttp_({...base,method:'submitWordCloud',...s,input:{operationId:'e'.repeat(64),activityId:r.activityId,baseRevision:0,answerEpoch:1,words:h.ctx.capacityWords_(0)}}).value.saved,true);
 assert.equal(h.ctx.capacityHttp_({...base,method:'getWordCloud',...s}).value.participants,1);
 const run=JSON.parse(h.properties.get('MYPAD_CAPACITY_RUN'));run.expires=0;h.properties.set('MYPAD_CAPACITY_RUN',JSON.stringify(run));assert.throws(()=>h.ctx.capacityHttp_({...base,method:'getWordCloud',...s}),/Expired/);
 assert.equal(h.ctx.capacityHttp_({...base,method:'finish',teacherKey:m.teacherKey}).value.remainingSessions,0);
 assert.throws(()=>h.ctx.capacityHttp_({...base,method:'inspect',teacherKey:m.teacherKey}),/Denied/);
});
test('read benchmark seed is explicit, isolated and does not count as concurrent answer saves',()=>{
 const h=setup(),r=h.ctx.capacityBegin();assert.equal(h.ctx.capacityInspect(r.id).participants,0);
 const seeded=h.ctx.capacitySeedForReadTest(r.id);assert.equal(seeded.seededForReadBenchmarkOnly,true);assert.equal(h.ctx.capacityInspect(r.id).matchingAnswers,250);
 assert.throws(()=>h.ctx.capacityTeacher(r.id,'deleteBoard',{activityId:r.activityId}),/Invalid/);
 h.setActive('student@example.test');assert.throws(()=>h.ctx.capacityInspect(r.id),/owner/);assert.throws(()=>h.ctx.capacitySeedForReadTest(r.id),/owner/);assert.throws(()=>h.ctx.capacityTeacher(r.id,'clearWordCloudResults',{activityId:r.activityId}),/owner/);assert.throws(()=>h.ctx.capacityFinish(r.id),/owner/);
});
test('queue transport admits only the synthetic answer and reports pending versus Drive persisted',()=>{
 const h=setup(),r=h.ctx.capacityBegin(),m=h.ctx.capacityConnections();
 const msg={id:r.id,entryKey:m.entryKey,method:'queueWordCloud',...m.students[0],input:{operationId:'f'.repeat(64),activityId:r.activityId,baseRevision:0,answerEpoch:1,words:h.ctx.capacityWords_(0)}};
 h.cache.set('cloud-drain:'+JSON.parse(h.properties.get('MYPAD_CAPACITY_RUN')).dataId,String(Date.now()+60000));
 assert.throws(()=>h.ctx.capacityHttp_({...msg,input:{...msg.input,words:['非測試答案']}}),/Denied/);
 const queued=h.ctx.capacityHttp_(msg);assert.equal(queued.ok,true);assert.equal(queued.value.queued,true);assert.equal(queued.value.saved,false);
 assert.equal(h.ctx.capacityInspect(r.id).participants,0);assert.equal(h.ctx.capacityInspect(r.id).pendingAnswers,1);
 h.ctx.flushWordCloudQueue_();assert.equal(h.ctx.capacityInspect(r.id).matchingAnswers,1);assert.equal(h.ctx.capacityInspect(r.id).pendingAnswers,0);
 assert.equal(h.ctx.capacityHttp_(msg).value.saved,true);
});
