import test from 'node:test';
import assert from 'node:assert/strict';
import {setupWordCloud,WORD_CLOUD_SYNC_MS as syncMs} from '../src/word-cloud-client.js';
const tick=()=>new Promise(r=>setImmediate(r)),aid='1'.repeat(64);
function setup(custom,polling={setTimer:(fn,ms)=>{if(!ms)queueMicrotask(fn);return 1;},clearTimer:()=>{}}){
 const nodes=new Map(),saved=new Map(),calls=[];let serial=1;
 function element(tag){return{tag,children:[],dataset:{},events:{},value:'',open:false,classList:{remove(){},toggle(){}},getContext:()=>({measureText:t=>({width:t.length*30})}),append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;},setAttribute(){},focus(){},addEventListener(k,f){this.events[k]=f;},showModal(){this.open=true;},close(){this.open=false;this.events.close?.();}};}
 const node=id=>{if(!nodes.has(id))nodes.set(id,element('div'));return nodes.get(id);};globalThis.document={body:{dataset:{}},getElementById:node,createElement:element,createElementNS:(ns,tag)=>element(tag)};
 const activity={id:aid,title:'今天的收穫',open:true,revision:1,settingsRevision:1,participants:0,terms:[],myWords:[],myRevision:0};
 const state={token:'token',identity:{sub:'student'},board:{role:'student',wordClouds:[{...activity}]}};
 const api=async(method,...args)=>{calls.push({method,args});return custom?custom(method,args,activity):structuredClone(activity);};
 const ui=setupWordCloud({api,context:()=>state,id:()=>String(++serial).padStart(64,'0'),store:{get:k=>saved.get(k),set:(k,v)=>saved.set(k,v),remove:k=>saved.delete(k)},refresh:async()=>{},handle:()=>{},polling:{random:()=>0,...polling}});
 return{node,ui,state,saved,calls,activity,open:async()=>{ui.sync();node('wordCloudButton').onclick();await tick();},submit:()=>node('cloudAnswerForm').onsubmit({preventDefault(){}})};
}
test('student activity entry loads answers and preserves unsaved typing when other people update results',async()=>{
 const s=setup();await s.open();assert.equal(s.node('cloudCreateForm').hidden,true);assert.equal(s.node('cloudToggle').hidden,true);s.node('cloudWord1').value='尚未送出';s.node('cloudWord1').events.input();
 s.activity.revision=2;s.activity.participants=1;s.state.board.wordClouds[0].revision=2;s.ui.sync();await tick();assert.equal(s.node('cloudWord1').value,'尚未送出');assert.equal(s.node('cloudParticipants').textContent,'1 人已填答');
});
test('submissions carry only own answer revision, preserve operation ID on uncertain retry, and clear it after success',async()=>{
 let attempt=0;const s=setup(async(method,args,a)=>{if(method==='queueWordCloud'){if(++attempt===1)throw Error('offline');return{saved:true,activity:{...a,myWords:args[1].words,myRevision:1,revision:2,participants:1}};}return structuredClone(a);});
 await s.open();s.node('cloudWord1').value='合作';s.submit();await tick();assert.equal(s.node('cloudWord1').disabled,true);assert.equal(s.node('cloudRetry').hidden,false);s.node('cloudRetry').onclick();await tick();
 const jobs=s.calls.filter(c=>c.method==='queueWordCloud');assert.deepEqual(jobs[0].args,jobs[1].args);assert.equal(jobs[0].args[1].baseRevision,0);assert.equal(s.node('cloudSubmit').textContent,'更新我的答案');assert.equal(s.node('cloudWord1').value,'合作');assert.equal(s.node('cloudRetry').hidden,true);
});
test('closing an activity disables answers on synchronization while keeping the current draft',async()=>{
 const s=setup();await s.open();s.node('cloudWord1').value='草稿';s.activity.open=false;s.activity.revision=2;s.state.board.wordClouds[0].revision=2;s.ui.sync();await tick();assert.equal(s.node('cloudWord1').value,'草稿');assert.equal(s.node('cloudSubmit').disabled,true);assert.equal(s.node('cloudState').textContent,'已結束填答');
});
test('late responses cannot repopulate a reset or another account',async()=>{
 let finish;const s=setup(()=>new Promise(r=>finish=r));s.ui.sync();s.node('wordCloudButton').onclick();await tick();s.ui.reset();s.state.token=null;s.state.identity=null;finish({...s.activity,myWords:['private']});await tick();assert.equal(s.node('cloudWord1').value,'');assert.equal(s.node('wordCloudDialog').open,false);
});
test('activity target survives a pending Google login and opens automatically only after membership is available',async()=>{
 const s=setup();s.ui.setTarget(aid);assert.equal(s.ui.pendingTarget(),aid);const b=s.state.board;s.state.board=null;s.ui.sync();assert.equal(s.node('wordCloudDialog').open,false);s.state.board=b;s.ui.sync();await tick();assert.equal(s.node('wordCloudDialog').open,true);assert.equal(s.node('cloudQuestion').textContent,'今天的收穫');assert.equal(s.saved.get('mypad:cloud-target'),undefined);
});
test('teacher student preview is read-only and preserves teacher drafts and pending answers for returning',async()=>{
 const s=setup();s.state.identity.sub='teacher';s.state.board.studentView=true;
 const key='mypad:cloud-draft:teacher:'+aid,job='mypad:cloud-pending:teacher';s.saved.set(key,JSON.stringify(['teacher draft']));s.saved.set(job,JSON.stringify({method:'submitWordCloud'}));
 await s.open();assert.equal(s.node('cloudWord1').value,'');assert.equal(s.node('cloudWord1').disabled,true);assert.equal(s.node('cloudSubmit').disabled,true);assert.equal(s.node('cloudRetry').hidden,true);
 s.ui.reset();assert.equal(s.saved.get(key),JSON.stringify(['teacher draft']));assert.ok(s.saved.has(job));
 s.saved.delete(job);s.state.board.studentView=false;s.state.board.role='teacher';await s.open();assert.equal(s.node('cloudWord1').value,'teacher draft');assert.equal(s.node('cloudSubmit').disabled,false);
});

test('teacher rename form preserves answers and cancellation sends no request',async()=>{
 const s=setup(async(method,args,a)=>method==='updateWordCloudTitle'?{saved:true,activity:{...a,title:args[1].title,revision:2,settingsRevision:2}}:structuredClone(a));s.state.board.role='teacher';s.activity.myWords=['合作'];s.activity.myRevision=1;s.activity.participants=1;await s.open();
 s.node('cloudEditTitle').onclick();assert.equal(s.node('cloudTitleDialog').open,true);assert.equal(s.node('cloudNewTitle').value,s.activity.title);s.node('cancelCloudTitle').onclick();assert.equal(s.calls.filter(c=>c.method==='updateWordCloudTitle').length,0);
 s.node('cloudEditTitle').onclick();s.node('cloudNewTitle').value='修改後題目';s.node('cloudTitleForm').onsubmit({preventDefault(){}});await tick();
 const call=s.calls.find(c=>c.method==='updateWordCloudTitle');assert.equal(call.args[1].title,'修改後題目');assert.equal(call.args[1].baseRevision,1);assert.equal(s.node('cloudQuestion').textContent,'修改後題目');assert.equal(s.node('cloudWord1').value,'合作');assert.match(s.node('cloudStatus').textContent,/既有答案/);
});
test('clear confirmation identifies selected activity, defaults to cancel, and Cancel/Escape never submits',async()=>{
 const s=setup();s.state.board.role='teacher';s.activity.participants=3;await s.open();
 s.node('cloudClearResults').onclick();assert.equal(s.node('cloudClearDialog').open,true);assert.match(s.node('cloudClearSummary').textContent,/今天的收穫/);assert.match(s.node('cloudClearSummary').textContent,/3 人/);assert.match(s.node('cloudClearSummary').textContent,/無法還原/);
 s.node('cancelCloudClear').onclick();s.node('confirmCloudClear').onclick();assert.equal(s.calls.filter(c=>c.method==='clearWordCloudResults').length,0);
 s.node('cloudClearResults').onclick();s.node('cloudClearDialog').events.cancel();s.node('confirmCloudClear').onclick();assert.equal(s.calls.filter(c=>c.method==='clearWordCloudResults').length,0);
});
test('confirmed clear retries exactly once after a lost response and resets local answers and results',async()=>{
 let attempt=0;const s=setup(async(method,args,a)=>{if(method==='clearWordCloudResults'){if(!attempt++)throw Error('offline');return{saved:true,activity:{...a,revision:3,answerEpoch:2,myWords:[],myRevision:0,participants:0,terms:[]}};}return structuredClone(a);});s.state.board.role='teacher';s.activity.participants=2;s.activity.myWords=['舊答案'];s.activity.myRevision=1;await s.open();s.node('cloudClearResults').onclick();s.node('confirmCloudClear').onclick();s.node('confirmCloudClear').onclick();await tick();assert.equal(s.calls.filter(c=>c.method==='clearWordCloudResults').length,1);s.node('cloudRetry').onclick();await tick();
 const calls=s.calls.filter(c=>c.method==='clearWordCloudResults');assert.equal(calls.length,2);assert.deepEqual(calls[0].args,calls[1].args);assert.equal(calls[0].args[1].confirm,true);assert.equal(calls[0].args[1].baseRevision,1);assert.equal(s.node('cloudWord1').value,'');assert.equal(s.node('cloudParticipants').textContent,'0 人已填答');assert.equal(s.node('cloudClearResults').disabled,true);
});
test('students cannot invoke rename/clear/toggle or a confirmation retained across a role change',async()=>{
 const s=setup();s.activity.participants=2;await s.open();for(const control of ['cloudEditTitle','cloudClearResults','cloudToggle']){assert.equal(s.node(control).hidden,true);s.node(control).onclick();}s.node('cloudTitleForm').onsubmit({preventDefault(){}});s.node('confirmCloudClear').onclick();assert.equal(s.calls.some(c=>c.method!=='getWordCloud'),false);
 s.state.board.role='teacher';s.ui.sync();s.node('cloudClearResults').onclick();s.node('cloudEditTitle').onclick();s.state.board.role='student';s.ui.sync();assert.equal(s.node('cloudClearDialog').open,false);assert.equal(s.node('cloudTitleDialog').open,false);s.node('confirmCloudClear').onclick();assert.equal(s.calls.some(c=>c.method!=='getWordCloud'),false);
});
test('student polling after a clear removes old drafts and sends the new answer epoch',async()=>{
 const s=setup(async(method,args,a)=>method==='queueWordCloud'?{saved:true,activity:{...a,myWords:args[1].words,myRevision:1}}:structuredClone(a));await s.open();s.node('cloudWord1').value='舊草稿';s.node('cloudWord1').events.input();s.activity.answerEpoch=2;s.activity.revision=2;s.state.board.wordClouds[0].revision=2;s.ui.sync();await tick();assert.equal(s.node('cloudWord1').value,'');s.node('cloudWord1').value='重新回答';s.submit();await tick();assert.equal(s.calls.find(c=>c.method==='queueWordCloud').args[1].answerEpoch,2);
});

function clock(){let time=0,serial=0;const timers=new Map();return{timers,now:()=>time,setTimer(fn,ms){const key=++serial;timers.set(key,{fn,at:time+ms});return key;},clearTimer:key=>timers.delete(key),async advance(ms){time+=ms;for(const [key,t]of [...timers])if(t.at<=time){timers.delete(key);t.fn();}await tick();}};}
test('open activity uses the relaxed staggered cadence and stops when closed',async()=>{
 const c=clock(),s=setup(null,c);await s.open();s.activity.title='老師直接改題';s.activity.revision=2;
 await c.advance(syncMs-1);assert.notEqual(s.node('cloudQuestion').textContent,s.activity.title);
 await c.advance(1);assert.equal(s.node('cloudQuestion').textContent,s.activity.title);assert.equal(s.state.board.wordClouds[0].revision,1);
 s.node('cloudWord1').value='清空前草稿';s.activity.answerEpoch=2;s.activity.revision=3;
 await c.advance(syncMs);assert.equal(s.node('cloudWord1').value,'');assert.match(s.node('cloudStatus').textContent,/清空/);
 s.node('closeWordCloud').onclick();const count=s.calls.length;await c.advance(10000);assert.equal(s.calls.length,count);assert.equal(c.timers.size,0);
});
test('slow activity reads are single flight and reset discards stale responses without restarting',async()=>{
 const c=clock(),jobs=[];const s=setup(()=>new Promise(r=>jobs.push(r)),c);await s.open();await c.advance(1000);await c.advance(5000);s.ui.sync();await tick();assert.equal(s.calls.length,1);
 s.ui.reset();jobs.forEach(finish=>finish({...s.activity,title:'過期回應'}));await tick();await c.advance(5000);assert.equal(s.calls.length,1);assert.equal(c.timers.size,0);assert.equal(s.node('wordCloudDialog').open,false);
});

test('later stale snapshots never overwrite a newer clear or title',async()=>{
 const c=clock(),jobs=[];const s=setup(()=>new Promise(r=>jobs.push(r)),c);await s.open();await c.advance(1000);
 jobs[0]({...s.activity,title:'新的題目',revision:3,answerEpoch:2,participants:0,terms:[],myWords:[]});await tick();
 await c.advance(syncMs);jobs[1]({...s.activity,title:'舊題目',revision:2,answerEpoch:1,participants:1,terms:[{text:'舊答案',count:1}],myWords:['舊答案']});await tick();
 assert.equal(s.node('cloudQuestion').textContent,'新的題目');assert.equal(s.node('cloudParticipants').textContent,'0 人已填答');assert.equal(s.node('cloudWord1').value,'');s.ui.reset();
});
test('activity polling backs off after failures and resumes its fast cadence after recovery',async()=>{
 const c=clock();let fail=true;const s=setup((m,args,a)=>{if(fail)throw Error('offline');return structuredClone(a);},c);await s.open();await c.advance(syncMs);assert.equal(s.calls.length,1);fail=false;await c.advance(syncMs);assert.equal(s.calls.length,2);await c.advance(syncMs);assert.equal(s.calls.length,3);s.ui.reset();
});

test('queued receipt is not success; automatic retry uses the same operation until Drive confirmation',async()=>{
 const c=clock();let attempts=0;
 const s=setup((method,args,a)=>{if(method==='queueWordCloud'){attempts++;return attempts<3?{queued:true,saved:false,activity:{...a}}:{saved:true,activity:{...a,myWords:args[1].words,myRevision:1,revision:2}};}return {...a};},c);
 await s.open();s.node('cloudWord1').value='持久保存';s.submit();await c.advance(0);
 assert.match(s.node('cloudStatus').textContent,/等待存入 Drive/);assert.ok(s.saved.has('mypad:cloud-pending:student'));
 await c.advance(3500);assert.equal(attempts,2);await c.advance(3500);assert.equal(attempts,3);
 const calls=s.calls.filter(x=>x.method==='queueWordCloud');assert.deepEqual(calls[0].args,calls[2].args);
 assert.equal(s.saved.has('mypad:cloud-pending:student'),false);assert.match(s.node('cloudStatus').textContent,/已存入 Drive/);s.ui.reset();
});

test('lost responses retry automatically beyond twelve attempts and refresh resumes the stored operation',async()=>{
 const c=clock();let down=true;
 const s=setup((method,args,a)=>{if(method==='queueWordCloud'){if(down)throw Error('offline');return{saved:true,activity:{...a,myWords:args[1].words,myRevision:1,revision:2}};}return {...a};},c);
 await s.open();s.node('cloudWord1').value='不能遺失';s.submit();await c.advance(0);
 for(let i=0;i<13;i++)await c.advance(100000);
 const original=s.calls.find(x=>x.method==='queueWordCloud').args;
 assert.ok(s.calls.filter(x=>x.method==='queueWordCloud').length>12);assert.ok(s.saved.has('mypad:cloud-pending:student'));
 s.ui.reset();down=false;await s.open();await c.advance(0);
 assert.deepEqual(s.calls.filter(x=>x.method==='queueWordCloud').at(-1).args,original);
 assert.match(s.node('cloudStatus').textContent,/已存入 Drive/);s.ui.reset();
});

test('expired login stops retries but retains pending content for reauthentication',async()=>{
 const c=clock(),s=setup((method,args,a)=>{if(method==='queueWordCloud')throw Object.assign(Error('登入過期'),{code:'LOGIN_REQUIRED'});return {...a};},c);
 await s.open();s.node('cloudWord1').value='下次接續';s.submit();await c.advance(0);await c.advance(1000000);
 assert.equal(s.calls.filter(x=>x.method==='queueWordCloud').length,1);assert.ok(s.saved.has('mypad:cloud-pending:student'));s.ui.reset();
});
