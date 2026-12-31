import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const id = n => String(n).padStart(64, '0');
function setup(count = 1) {
  const h = harness(); h.init(); h.token = h.session('teacher');
  h.file = h.properties.get('MYPAD_DATA_ID');
  h.ctx.createWordCloud(h.token, {operationId:id(1),title:'可靠保存測試'});
  const b = JSON.parse(h.files.get(h.file));
  b.members = Array.from({length:count},(_,i)=>({sub:'s'+i,email:'s'+i+'@example.test',status:'active'}));
  h.ctx.writeBoard_(b);
  h.input = (i=0) => ({operationId:id(100+i),activityId:id(1),words:['合作','答案'+i],baseRevision:0,answerEpoch:1});
  h.enqueue = (i=0,input=h.input(i)) => {
    h.session('s'+i,'s'+i+'@example.test');
    h.cache.set('cloud-drain:'+h.file,String(Date.now()+60000));
    return h.ctx.queueWordCloud(h.token,input);
  };
  h.board = () => JSON.parse(h.files.get(h.file));
  h.jobs = () => [...h.properties].filter(([k])=>k.startsWith('MYPAD_CLOUD_JOB_')).map(([,v])=>JSON.parse(v));
  return h;
}

test('250 durable queued answers survive cache eviction and one worker batch saves exactly 250 unique answers',()=>{
  const h=setup(250);let writes=0;const update=h.ctx.Drive.Files.update;
  h.ctx.Drive.Files.update=(...args)=>{writes++;return update(...args);};
  for(let i=0;i<250;i++) { const r=h.enqueue(i);assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.value.saved,false);assert.equal(r.value.queued,true); }
  assert.equal(h.board().wordClouds[0].answers.length,0);assert.equal(h.jobs().length,250);
  h.cache.clear();h.ctx.flushWordCloudQueue_();
  const answers=h.board().wordClouds[0].answers;
  assert.equal(writes,1);assert.equal(answers.length,250);assert.equal(new Set(answers.map(a=>a.sub)).size,250);
  for(let i=0;i<250;i++)assert.deepEqual(answers.find(a=>a.sub==='s'+i).words,h.input(i).words);
  assert.ok(h.jobs().every(j=>j.status==='saved'));assert.ok(h.ctx.cloudPropertyBytes_(Object.fromEntries(h.properties))<420000);
  for(let i=0;i<250;i++)assert.equal(h.enqueue(i).value.saved,true);
  assert.equal(writes,1);
});

test('Drive failure before commit retains all jobs and never reports a save',()=>{
  const h=setup(3);for(let i=0;i<3;i++)h.enqueue(i);
  const update=h.ctx.Drive.Files.update;h.ctx.Drive.Files.update=()=>{throw Error('Drive unavailable');};
  h.ctx.flushWordCloudQueue_();assert.equal(h.board().wordClouds[0].answers.length,0);assert.ok(h.jobs().every(j=>j.status==='queued'));
  assert.equal(h.enqueue().value.saved,false);
  h.ctx.Drive.Files.update=update;h.ctx.flushWordCloudQueue_();assert.equal(h.board().wordClouds[0].answers.length,3);
});

test('lost Drive response replays durable receipts without duplicate versions or answers',()=>{
  const h=setup(3);for(let i=0;i<3;i++)h.enqueue(i);h.failAfterWrite();h.ctx.flushWordCloudQueue_();
  const saved=h.board();assert.equal(saved.wordClouds[0].answers.length,3);assert.ok(h.jobs().every(j=>j.status==='queued'));
  h.cache.clear();h.ctx.flushWordCloudQueue_();assert.deepEqual(h.board(),saved);assert.ok(h.jobs().every(j=>j.status==='saved'));
});

test('receipt-store failure after Drive save can be recovered from Drive without duplicating answers',()=>{
  const h=setup();h.enqueue();const props=h.ctx.PropertiesService.getScriptProperties(),set=props.setProperties;
  props.setProperties=()=>{throw Error('Properties quota');};h.ctx.flushWordCloudQueue_();
  assert.equal(h.board().wordClouds[0].answers.length,1);assert.equal(h.jobs()[0].status,'queued');
  props.setProperties=set;h.ctx.flushWordCloudQueue_();assert.equal(h.jobs()[0].status,'saved');assert.equal(h.board().wordClouds[0].answers[0].revision,1);
});

test('clearing before batch flush rejects old epoch without resurrecting answers',()=>{
  const h=setup();h.enqueue();h.session('teacher');const b=h.board();
  assert.equal(h.ctx.clearWordCloudResults(h.token,{operationId:id(4),activityId:id(1),baseRevision:b.wordClouds[0].revision,confirm:true}).ok,true);
  h.ctx.flushWordCloudQueue_();assert.equal(h.board().wordClouds[0].answers.length,0);
  assert.equal(h.enqueue().error.code,'CLOUD_RESET');assert.equal(h.jobs()[0].status,'rejected');
});

test('rename preserves queued answers; one revoked member does not fail the rest of the batch',()=>{
  const h=setup(3);for(let i=0;i<3;i++)h.enqueue(i);h.session('teacher');
  h.ctx.updateWordCloudTitle(h.token,{operationId:id(5),activityId:id(1),baseRevision:1,title:'改題保留'});
  const b=h.board();b.members[1].status='removed';h.ctx.writeBoard_(b);h.ctx.flushWordCloudQueue_();
  assert.equal(h.board().wordClouds[0].title,'改題保留');assert.deepEqual(h.board().wordClouds[0].answers.map(a=>a.sub),['s0','s2']);
  assert.equal(h.jobs().find(j=>j.identity.sub==='s1').error.code,'JOIN_REQUIRED');
});

test('same operation with altered payload is refused and different students remain isolated',()=>{
  const h=setup(2);h.enqueue();assert.equal(h.enqueue(0,{...h.input(),words:['篡改']}).error.code,'OPERATION_CONFLICT');
  const other=h.enqueue(1,h.input());assert.equal(other.value.saved,false);assert.equal(h.jobs().length,2);
  h.ctx.flushWordCloudQueue_();assert.equal(h.board().wordClouds[0].answers.length,2);
});

test('multiple tabs cannot fill the journal with pending operations from the same student',()=>{
  const h=setup();h.enqueue();assert.equal(h.enqueue(0,{...h.input(),operationId:id(999)}).error.code,'BUSY');assert.equal(h.jobs().length,1);
});

test('capacity backpressure never removes queued answers; receipts removed later still replay from Drive',()=>{
  const h=setup(2);h.enqueue();h.properties.set('OTHER_DATA','x'.repeat(420000));
  assert.equal(h.enqueue(1).error.code,'BUSY');assert.equal(h.jobs().length,1);assert.equal(h.jobs()[0].status,'queued');
  h.properties.delete('OTHER_DATA');h.ctx.flushWordCloudQueue_();
  for(const key of [...h.properties.keys()])if(key.startsWith('MYPAD_CLOUD_JOB_'))h.properties.delete(key);
  assert.equal(h.enqueue().value.saved,true);assert.equal(h.board().wordClouds[0].answers[0].revision,1);
});

test('legacy installation without worker confirms synchronous Drive saving rather than stranding a queue',()=>{
  const h=setup();h.properties.delete('MYPAD_CLOUD_WORKER');assert.equal(h.enqueue().value.saved,true);assert.equal(h.jobs().length,0);
});

test('admission time comes from server, preserves before-deadline submissions, and rejects late submissions',()=>{
 const h=setup(2),realDate=h.ctx.Date,start=Date.now();
 class ClockDate extends Date { constructor(...args){super(...(args.length?args:[ClockDate.now()]));} static now(){return start+ClockDate.offset;} }
 ClockDate.offset=0;h.ctx.Date=ClockDate;
 const b=h.board();b.activitySchedules={wordCloud:{endAt:new Date(start+1000).toISOString()}};h.ctx.writeBoard_(b);
 assert.equal(h.enqueue(0,{...h.input(),receivedAt:'2000-01-01T00:00:00Z'}).value.queued,true);
 ClockDate.offset=2000;assert.equal(h.enqueue(1).error.code,'ACTIVITY_TIME_CLOSED');
 h.ctx.flushWordCloudQueue_();assert.equal(h.board().wordClouds[0].answers.length,1);
 assert.equal(h.board().wordClouds[0].answers[0].updatedAt,new Date(start).toISOString());h.ctx.Date=realDate;
});

test('queue route requires valid login, membership, and cannot invoke the private worker',()=>{
 const h=setup();h.session('outsider');assert.equal(h.ctx.queueWordCloud(h.token,h.input()).error.code,'JOIN_REQUIRED');
 assert.equal(h.ctx.queueWordCloud('invalid',h.input()).error.code,'LOGIN_REQUIRED');assert.equal(h.jobs().length,0);
 assert.equal(h.ctx.boardRpc(id(42),'flushWordCloudQueue_',[]).ok,false);
});

for(const [count,target] of [[15,2000],[30,3000],[60,5000],[100,10000],[250,null]]){
  test('B03 合成收件、教師進度與增量回應 '+count+' 人，不能視為 Google 實測',()=>{
    const h=setup(count), times=[], before=h.board().version;
    for(let i=0;i<count;i++){
      const start=performance.now();
      const reply=h.enqueue(i);
      times.push(performance.now()-start);
      assert.ok(reply.value?.queued&&!reply.value?.saved);
      if(target)assert.ok(reply.value.retryAfterMs<target);
    }
    assert.ok(h.enqueue(0).value.queued);
    assert.equal(h.jobs().length,count);
    assert.equal(h.ctx.getWordCloud(h.token,id(1)).value.waitingCount,undefined);
    h.session('teacher');
    const pending=h.ctx.getWordCloud(h.token,id(1));
    assert.equal(pending.value.waitingCount,count);
    const unchanged=h.ctx.getWordCloud(h.token,id(1),pending.value.revision);
    assert.ok(unchanged.value.notModified);assert.equal(unchanged.value.waitingCount,count);
    h.cache.delete('cloud-drain:'+h.file);
    h.ctx.flushWordCloudQueue_();
    h.session('teacher');
    const result=h.ctx.getWordCloud(h.token,id(1));
    assert.equal(result.value.waitingCount,0);
    assert.equal(result.value.participants,count);
    const delta=h.ctx.getBoard(h.token,before,before).value;
    assert.equal(delta.answerDelta,true);assert.equal(delta.posts,undefined);
    assert.equal(delta.wordClouds[0].participants,count);
    assert.ok(h.ctx.getBoard(h.token,before).value.posts);
    times.sort((a,b)=>a-b);
    const p95=times[Math.ceil(count*.95)-1];
    console.log('模擬服務逐筆收件 P95 ms',count,p95.toFixed(2),'教室目標 ms',target||'分批');
    assert.equal(h.jobs().filter(j=>j.status==='saved').length,count);
  });
}
