/**
 * 已獲授權的線上可靠保存測試。250 個獨立虛擬學生，同時按送出，各自保留操作編號重試。
 * 不用少數工作者代替全班；不直接灌入答案。只連接限時、限看板、限方法的測試轉接器。
 * 憑證僅從本機檔案讀取，不寫入報告；結果標明不包含 Google 登入及完整瀏覽器繪圖。
 * 執行：node tools/run-capacity-reliability.mjs 私人連線檔.json 結果.json
 */
import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createCloudPolling} from '../src/cloud-polling.js';
const [manifest, output] = process.argv.slice(2);
if (!manifest || !output) throw Error('需要私人連線檔及結果檔路徑。');
const cfg = JSON.parse(await readFile(manifest, 'utf8'));
if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(cfg.endpoint) ||
    cfg.students?.length !== 250 || cfg.expires < Date.now() + 1200000) throw Error('連線檔格式不符或剩餘期限不足。');
const sleep = ms => new Promise(r => setTimeout(r, ms)), start = Date.now();
const hash = text => createHash('sha256').update(text).digest('hex');
const op = (kind, index='') => hash(cfg.id + ':' + kind + ':' + index);
const words = i => ['合作','虛擬學生'+String(i+1).padStart(3,'0'),'答案'+String(i+1).padStart(3,'0')];
const report = {startedAt:new Date().toISOString(), version:cfg.version, boardId:cfg.id,
  folderUrl:cfg.folderUrl, students:250, realGoogleLogins:0, fullBrowserRenderingTested:false,
  transport:'temporary HTTPS POST adapter -> production boardRpc', acceptance:'完整保存；5 秒不是本次通過條件',
  maxInflightPerStudent:1, pollIntervalMs:10000, submitInitialJitterMs:3000,
  saves:[], checks:[], phases:[], responseErrors:{}, cleanup:null};
report.sources = Object.fromEntries(await Promise.all(['src/word-cloud-queue.gs','src/word-cloud-client.js','src/cloud-polling.js']
  .map(async path => [path,hash(await readFile(new URL('../'+path,import.meta.url),'utf8'))])));
let chain=Promise.resolve(), totalRequests=0;
const persist=()=>chain=chain.then(()=>writeFile(output,JSON.stringify(report,null,2)));
const log=o=>console.log(JSON.stringify(o));
const summary=values=>{const v=values.slice().sort((a,b)=>a-b);return {count:v.length,p50Ms:v[Math.ceil(v.length*.5)-1]??null,p95Ms:v[Math.ceil(v.length*.95)-1]??null,maxMs:v.at(-1)??null};};
async function request(method,payload={},teacher=false){
  totalRequests++;const begun=Date.now();
  try {
    const res=await fetch(cfg.endpoint,{method:'POST',redirect:'follow',signal:AbortSignal.timeout(75000),
      headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({id:cfg.id,entryKey:cfg.entryKey,
        ...(teacher?{teacherKey:cfg.teacherKey}:{}),method,...payload})});
    const text=await res.text();let body;
    try{body=JSON.parse(text);}catch{
      // 只分類錯誤，絕不把可能含 token、Email 或 Google 回跳網址的 HTML 寫入報告。
      const reason=/too many|too often|rate limit|quota|同時執行|次數過多/i.test(text)?'RATE_LIMIT':
        /Service unavailable|server error|temporarily/i.test(text)?'SERVICE_UNAVAILABLE':'NON_JSON';
      const e=Error('Google 回應不是測試 JSON');e.code='HTTP_'+res.status+'_'+reason;
      report.responseErrors[e.code]=(report.responseErrors[e.code]||0)+1;throw e;
    }
    if(!body.ok){const e=Error('服務回報失敗');e.code=body.error?.code||'SERVICE_ERROR';throw e;}
    return {value:body.value,ms:Date.now()-begun};
  } catch(e){e.elapsedMs=Date.now()-begun;throw e;}
}
const permanent=new Set(['LOGIN_REQUIRED','TEST_REJECTED','FORBIDDEN','JOIN_REQUIRED','CLOUD_RESET','CLOUD_CONFLICT','INVALID_INPUT','OPERATION_CONFLICT','FEATURE_DISABLED','CLOUD_CLOSED','ACTIVITY_TIME_CLOSED','NOT_FOUND']);
async function teacherRequest(method,payload={}){
  for(let attempt=0;attempt<8;attempt++)try{return await request(method,payload,true);}catch(e){
    if(permanent.has(e.code)||attempt===7)throw e;await sleep(Math.min(20000,2000*2**attempt)*(0.7+Math.random()*.6));
  }
}
async function inspect(label){const r=await teacherRequest('inspect');const c={label,at:new Date().toISOString(),ms:r.ms,...r.value};report.checks.push(c);await persist();log({phase:label,participants:c.participants,matching:c.matchingAnswers,pending:c.pendingAnswers,missing:c.missingStudents.length});return c;}
async function submitStudent(s,deadline){
  const input={operationId:op('answer',s.index),activityId:cfg.activityId,baseRevision:0,answerEpoch:1,words:words(s.index)};
  let failures=0,attempt=0;await sleep(Math.random()*3000);
  while(Date.now()<deadline){
    const begun=Date.now();let delay;
    try{
      const r=await request('queueWordCloud',{...s,input});
      report.saves.push({index:s.index,attempt:++attempt,startedMs:begun-start,ms:r.ms,saved:r.value.saved===true,queued:r.value.queued===true});
      if(r.value.saved===true)return {index:s.index,confirmed:true,ms:Date.now()-start};
      if(!r.value.queued)throw Error('Missing save status');
      failures=0;delay=5000;
    }catch(e){report.saves.push({index:s.index,attempt:++attempt,startedMs:begun-start,ms:e.elapsedMs,code:e.code||'TRANSPORT',saved:false});
      if(permanent.has(e.code))return {index:s.index,confirmed:false,code:e.code};
      failures++;delay=Math.min(60000,5000*2**Math.min(failures,4));
    }
    // 與正式學生介面相同：同一操作持續重送、回應結束後等待、每人最多一筆請求。
    await sleep(delay*(.7+Math.random()*.6));
  }
  return {index:s.index,confirmed:false,code:'TEST_TIME_LIMIT'};
}
async function phase(kind,baseline){
  const p={kind,startedAt:null,teacherAckMs:null,errors:{},requests:0,studentTimes:{},limitMs:180000};report.phases.push(p);
  let active=true;const flights=new Set(),timers=[];
  const title='250 人可靠保存改題 '+new Date().toISOString(),epoch=(baseline.answerEpoch||1)+1;
  const clients=cfg.students.map(s=>({...s,current:null,failures:0}));
  const observe=c=>{if(p.startedAt&&((kind==='rename'&&c.current?.title===title)||(kind==='clear'&&c.current?.answerEpoch===epoch&&c.current?.participants===0&&c.current?.myWords?.length===0)))p.studentTimes[c.index]??=Date.now()-p.startedAt;};
  const stop=()=>{active=false;clients.forEach(c=>c.poll.stop());timers.forEach(clearTimeout);};
  for(const c of clients)c.poll=createCloudPolling({run:()=>{
    const task=(async()=>{p.requests++;try{const r=await request('getWordCloud',{index:c.index,token:c.token,knownRevision:c.current?.revision});c.failures=0;if(!r.value.notModified&&(!c.current||r.value.revision>=c.current.revision))c.current=r.value;observe(c);}catch(e){c.failures++;const code=e.code||'TRANSPORT';p.errors[code]=(p.errors[code]||0)+1;}})();
    flights.add(task);task.finally(()=>flights.delete(task));return task;
  },enabled:()=>active,failures:()=>c.failures,interval:()=>10000});
  // 全班保持連線。隨機錯開起始時間，之後使用原版輪詢排程器；不是教師保存後才啟動學生。
  clients.forEach(c=>timers.push(setTimeout(()=>{if(active)c.poll.request();},Math.random()*10000)));
  await sleep(15000);p.startedAt=Date.now();p.title=kind==='rename'?title:undefined;p.expectedEpoch=kind==='clear'?epoch:undefined;
  const input={operationId:op(kind),activityId:cfg.activityId,baseRevision:kind==='rename'?baseline.settingsRevision:baseline.revision,...(kind==='rename'?{title}:{confirm:true})};
  const teacher=(async()=>{try{const r=await teacherRequest(kind==='rename'?'updateWordCloudTitle':'clearWordCloudResults',{input});p.teacherAckMs=Date.now()-p.startedAt;p.teacherSaved=r.value.saved;p.teacherTiming=r.value.timing;}catch(e){p.teacherError={code:e.code||'TRANSPORT'};}})();
  try{while(Date.now()-p.startedAt<p.limitMs&&Object.keys(p.studentTimes).length<250){await sleep(10000);await persist();log({phase:kind,updated:Object.keys(p.studentTimes).length,errors:p.errors});}}
  finally{stop();await Promise.allSettled([...flights,teacher]);}
  p.updatedStudents=Object.keys(p.studentTimes).length;p.fromTeacherClick=summary(Object.values(p.studentTimes));
  p.within5Seconds=Object.values(p.studentTimes).filter(ms=>ms<=5000).length;
  p.fromSaveAcknowledgement=p.teacherAckMs===null?null:summary(Object.values(p.studentTimes).map(ms=>Math.max(0,ms-p.teacherAckMs)));
  await persist();log({phase:kind,teacherSaved:p.teacherSaved,teacherAckMs:p.teacherAckMs,updated:p.updatedStudents,latency:p.fromTeacherClick});return p;
}
let progress;
try{
  await persist();let check=await inspect('before');if(check.participants!==0||check.pendingAnswers!==0)throw Error('測試活動必須為空白。');
  const deadline=Math.min(cfg.expires-600000,Date.now()+720000);
  log({phase:'250-concurrent-students',students:250,initialJitterMs:3000});
  progress=setInterval(()=>{persist();log({phase:'saving',confirmed:new Set(report.saves.filter(x=>x.saved).map(x=>x.index)).size,attempts:report.saves.length});},30000);
  report.confirmations=await Promise.all(cfg.students.map(s=>submitStudent(s,deadline)));clearInterval(progress);
  check=await inspect('after-submissions');
  report.answersComplete=check.participants===250&&check.uniqueStudents===250&&check.matchingAnswers===250&&check.pendingAnswers===0;
  report.allStudentsConfirmed=report.confirmations.every(c=>c.confirmed);
  report.saveLatency=summary(report.confirmations.filter(c=>c.confirmed).map(c=>c.ms));
  if(!report.answersComplete||!report.allStudentsConfirmed)throw Error('250 人完整保存尚未通過；保留現況，不執行清空。');
  const beforeHash=check.answersHash,rename=await phase('rename',check);check=await inspect('after-rename');
  report.renamePreservedAnswers=rename.teacherSaved===true&&check.title===rename.title&&check.answersHash===beforeHash;
  if(!report.renamePreservedAnswers)throw Error('改題保存未確認；保留答案，不繼續清空。');
  const clear=await phase('clear',check);check=await inspect('after-clear');report.clearPersisted=clear.teacherSaved===true&&check.participants===0&&check.pendingAnswers===0;
}catch(e){report.error={code:e.code||'RUN_ERROR',message:e.message};log({phase:'error',...report.error});}
finally{
  clearInterval(progress);
  try{report.cleanup=(await teacherRequest('finish')).value;}catch(e){report.cleanup={finished:false,code:e.code||'TRANSPORT'};}
  report.finishedAt=new Date().toISOString();report.elapsedMs=Date.now()-start;report.totalRequests=totalRequests;
  await persist();log({phase:'finished',answersComplete:report.answersComplete,allStudentsConfirmed:report.allStudentsConfirmed,renamePreservedAnswers:report.renamePreservedAnswers,clearPersisted:report.clearPersisted,cleanup:report.cleanup,totalRequests});
}
