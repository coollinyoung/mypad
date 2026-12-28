import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import * as model from '../lib/model.mjs';

// 執行真正桌面動作，替換 OS 視窗及 Google 邊界；不使用真帳號或教師資料。
function desktop(){
 const require=createRequire(new URL('../desktop/main.cjs',import.meta.url)),saved=new Map(),opened=[];
 const app={commandLine:{getSwitchValue:()=>''},requestSingleInstanceLock:()=>false,quit(){},getVersion:()=> '0.1.6',getPath:()=> 'C:\\test-profile'};
 const dialog={response:1,showMessageBox:async()=>({response:dialog.response})};
 const dedicated=[],normal=[];
 const ctx=vm.createContext({require:name=>name==='electron'?{app,dialog,shell:{openExternal:async url=>{normal.push(url);opened.push(url);}}}:name==='./board-browser.cjs'?{closeTeachingWindows:async value=>{dedicated.push(value);},openBoard:async value=>{dedicated.push(value);opened.push(value.url);}}:require(name),__dirname:fileURLToPath(new URL('../desktop',import.meta.url)),URL});
 vm.runInContext(readFileSync(new URL('../desktop/main.cjs',import.meta.url),'utf8')+'\nglobalThis.operationsForTest=operations;globalThis.withAuth=a=>{auth=a;client={};};globalThis.runJobForTest=runJob;globalThis.actionsForTest=actions;globalThis.inject=o=>{model=o.model;vault=o.vault;engine=o.engine;online=o.online;session=o.session;bundle=packagedBundle=o.bundle;available=o.available;google=o.google;};',ctx);
 const account={sub:'test',email:'teacher@example.test'},bundle={version:'0.2.76'},vault={
   list:async()=>[...saved.keys()].filter(k=>/^[a-f0-9]{32}$/.test(k)),archived:async()=>[...saved.keys()].filter(k=>k.startsWith('archived-')),
   get:async k=>saved.get(k)||null,jobInfo:async k=>saved.get(k)||null,put:async(k,v)=>saved.set(k,structuredClone(v)),
   archiveUpdate:async j=>{saved.set('archived-'+j.id,j);saved.delete(j.id);}
 };
 const engine={busy:false,save:async j=>vault.put(j.id,j),run:async j=>{j.phase='complete';return model.publicJob(j);}};
 const online={receive:async()=>({version:'0.2.77'}),check:async()=>({newer:true,manifest:{version:'0.2.77'},envelope:{}})};
 const target={scriptId:'s'.repeat(32),deploymentId:'d'.repeat(32),webUrl:'https://script.google.com/macros/s/TEST/exec',title:'原看板'};
 const google={deployment:async()=>({deploymentConfig:{versionNumber:15},entryPoints:[{entryPointType:'WEB_APP',webApp:{url:target.webUrl,entryPointConfig:{executeAs:'USER_DEPLOYING',access:'ANYONE_ANONYMOUS'}}}]}),content:async(_id,v)=>{assert.equal(v,15);return{files:[{name:'Code',type:'SERVER_JS',source:"function initializeMyPad(){} function setupMyPadFromWizard_(){} const MP={VERSION:'0.2.75'};"},{name:'Index',type:'HTML',source:'MyPad'}]};}};
 engine.owned=async()=>({name:target.title});
 ctx.inject({model,vault,engine,online,session:{account},bundle,google,available:{newer:true,manifest:{version:'0.2.77'},envelope:{}}});
 const targetKey='target-'+createHash('sha256').update(account.sub).digest('hex');
 return{actions:ctx.actionsForTest,runJob:ctx.runJobForTest,operations:ctx.operationsForTest,withAuth:ctx.withAuth,saved,opened,dedicated,normal,vault,account,engine,google,online,target,targetKey,dialog};
}

test('切換帳號被取消、登入回傳錯誤或磁碟寫入失敗，保留原帳號及看板，重試可成功',async()=>{
 const h=desktop(),before={account:h.account},next={account:{sub:'new',email:'new@example.test'}};
 h.saved.set('session',before);h.saved.set(h.targetKey,h.target);
 const login=()=>h.operations.run('login',()=>h.actions.login());
 const check=async()=>{
  const state=await h.actions.state();assert.equal(state.busy,false);
  assert.equal(state.account.sub,h.account.sub);assert.equal(state.target.webUrl,h.target.webUrl);
  assert.deepEqual(h.saved.get('session'),before);
 };
 h.withAuth({authorize:async()=>{throw Error('帳號驗證未完成');}});
 await assert.rejects(login(),/驗證/);await check();
 h.withAuth({authorize:async()=>{await new Promise(r=>setImmediate(r));return next;}});
 const p=login();h.operations.stop();await assert.rejects(p,/取消/);await check();
 const put=h.vault.put;h.vault.put=async()=>{throw Error('disk full');};
 await assert.rejects(login(),/disk full/);await check();
 h.vault.put=put;const state=await login();
 assert.equal(state.busy,false);assert.equal(state.account.sub,'new');assert.equal(state.target,null);
 assert.equal(h.saved.get(h.targetKey).webUrl,h.target.webUrl);
});

test('首頁開啟及安裝授權走同一教師專用瀏覽器，原專案編輯器維持正常開啟',async()=>{
 const h=desktop();h.saved.set(h.targetKey,h.target);await h.actions.openTarget();
 const job={id:'a'.repeat(32),mode:'install',phase:'awaiting-google',account:h.account,webUrl:h.target.webUrl,scriptId:h.target.scriptId,bootstrapKey:'PRIVATE-TEST'};h.saved.set(job.id,job);
 await h.actions.authorizeAgain(job.id);await h.actions.editor(job.id);
 assert.equal(h.dedicated.length,2);assert.equal(h.dedicated[0].accountId,'test');assert.equal(h.dedicated[0].url,h.target.webUrl);assert.equal(h.dedicated[1].url,h.target.webUrl+'#PRIVATE-TEST');
 assert.equal(h.normal.length,1);assert.match(h.normal[0],/\/home\/projects\//);
});
test('下載快取後本機版本保存失敗，不切換來源且可重試',async()=>{
 const h=desktop(),put=h.vault.put;h.vault.put=async()=>{throw Error('disk full');};await assert.rejects(h.actions.downloadOnline(),/disk full/);
 let state=await h.actions.state();assert.equal(state.cloudVersion,'0.2.76');assert.equal(state.downloadProgress,null);assert.match(state.updateNotice,/未完成/);
 h.vault.put=put;await h.actions.downloadOnline();state=await h.actions.state();assert.equal(state.cloudVersion,'0.2.77');assert.equal(h.saved.get('online-version'),'0.2.77');
});
test('部署完成後本機捷徑保存失敗，不誤報雲端更新失敗',async()=>{
 const h=desktop(),job={id:'a'.repeat(32),mode:'update',phase:'publish',account:h.account,bundleVersion:'0.2.76',webUrl:'https://script.google.com/macros/s/TEST/exec'};h.saved.set(job.id,job);h.vault.put=async()=>{throw Error('disk full');};
 const result=await h.runJob(job);assert.equal(result.phase,'complete');assert.match(result.warning,/雲端部署已完成/);assert.match(result.warning,/磁碟/);
});
test('重新開啟授權頁成功會解除先前錯誤，恢復回條自動核對',async()=>{
 const h=desktop(),job={id:'a'.repeat(32),mode:'install',phase:'awaiting-google',account:h.account,webUrl:'https://script.google.com/macros/s/TEST/exec',bootstrapKey:'FAKE',error:'previous browser failure'};h.saved.set(job.id,job);
 const result=await h.actions.authorizeAgain(job.id);assert.equal(result.error,'');assert.equal(h.saved.get(job.id).error,'');assert.equal(result.phase,'awaiting-google');assert.equal(h.opened.length,1);
});
test('覆蓋安裝後缺少舊內附負載，僅以原加密工作完整稿接續，損毀則停止',async()=>{
 const h=desktop(),files=[{name:'Code',type:'SERVER_JS',source:"function initializeMyPad(){} function setupMyPadFromWizard_(){} const MP={VERSION:'0.2.74'};"},{name:'Index',type:'HTML',source:'MyPad'},{name:'appsscript',type:'JSON',source:'{}'}];
 const job={id:'a'.repeat(32),mode:'update',phase:'publish',account:h.account,bundleVersion:'0.2.74',original:structuredClone(files),desired:structuredClone(files),originalDigest:model.digest(files),desiredDigest:model.digest(files)};h.saved.set(job.id,job);
 const result=await h.runJob(job);assert.equal(result.phase,'complete');assert.equal(h.engine.bundle.version,'0.2.74');
 job.desired[0].source+='changed';let ran=false;h.engine.run=async()=>{ran=true;};await assert.rejects(h.runJob(job),/驗證失敗/);assert.equal(ran,false);
});

test('記住原看板只讀正式版本，檢查與下載不建立工作或切換部署',async()=>{
 const h=desktop();await h.actions.selectTarget(h.target);let state=await h.actions.state();assert.equal(state.target.version,'0.2.75');assert.equal(state.inspection,null);assert.equal(h.saved.size,1);
 await assert.rejects(h.actions.quickUpdate(),/檢查更新/);
 await h.actions.checkOnline();state=await h.actions.state();assert.equal(state.inspection.version,'0.2.75');assert.equal(state.cloudVersion,'0.2.76');
 await h.actions.downloadOnline();state=await h.actions.state();assert.equal(state.cloudVersion,'0.2.77');assert.equal(state.inspection.version,'0.2.75');assert.equal(h.opened.length,0);assert.equal(state.pendingInstall,null);assert.equal(state.targetPending,null);assert.ok(!('jobs' in state));
 await h.actions.logout();assert.equal((await h.actions.state()).inspection,null);
});
test('取消更新不寫入；同部署未完成工作接續一次，其他部署工作不接續',async()=>{
 const h=desktop();await h.actions.selectTarget(h.target);await h.actions.checkOnline();
 let created=0,ran=0;h.engine.newUpdate=async()=>{created++;throw Error('不得建立新工作');};h.engine.run=async j=>{ran++;j.phase='complete';return model.publicJob(j);};
 h.dialog.response=0;assert.equal((await h.actions.quickUpdate()).canceled,true);assert.equal(ran,0);assert.equal(created,0);assert.equal(h.dedicated.length,0);
 const job={id:'a'.repeat(32),mode:'update',phase:'publish',account:h.account,bundleVersion:'0.2.76',oldVersion:15,newVersion:16,webConfig:{executeAs:'USER_DEPLOYING',access:'ANYONE_ANONYMOUS'},startedAt:new Date().toISOString(),...h.target};await h.vault.put(job.id,job);
 await h.vault.put('b'.repeat(32),{...job,id:'b'.repeat(32),deploymentId:'other'});h.dialog.response=1;
 const result=await h.actions.quickUpdate();assert.equal(result.phase,'complete');assert.equal(ran,1);assert.equal(created,0);assert.equal(h.dedicated.length,1);assert.equal(h.dedicated[0].accountId,h.account.sub);assert.equal((await h.actions.state()).target.version,'0.2.76');
});
test('檢查原版本失敗會清除之前成功結果，不允許沿用舊結果更新',async()=>{
 const h=desktop();await h.actions.selectTarget(h.target);await h.actions.checkOnline();h.google.content=async()=>{throw Error('offline');};
 await assert.rejects(h.actions.checkOnline(),/offline/);assert.equal((await h.actions.state()).inspection,null);await assert.rejects(h.actions.quickUpdate(),/檢查更新/);
});

// 同一個正式部署有較新的完成紀錄，卻仍要求接續數版以前的工作。
async function withHistory(){
 const h=desktop(),webConfig={executeAs:'USER_DEPLOYING',access:'ANYONE_ANONYMOUS'};
 const files=v=>[{name:'Code',type:'SERVER_JS',source:"function initializeMyPad(){} function setupMyPadFromWizard_(){} const MP={VERSION:'"+v+"'};"},{name:'Index',type:'HTML',source:'MyPad'},{name:'appsscript',type:'JSON',source:'{}'}];
 const job=(key,phase,oldVersion,newVersion,version)=>{
   const original=files('0.2.70'),desired=files(version);
   return{...h.target,account:h.account,id:key.repeat(32),mode:'update',phase,oldVersion,newVersion,webConfig:{...webConfig},bundleVersion:version,
     startedAt:new Date(oldVersion*1000).toISOString(),original,desired,originalDigest:model.digest(original),desiredDigest:model.digest(desired)};
 };
 const old=job('a','upload',11,undefined,'0.2.73'),done=job('b','complete',14,15,'0.2.76');
 h.saved.set(old.id,old);h.saved.set(done.id,done);
 h.online.check=async()=>({newer:false,manifest:{version:'0.2.76'}});
 h.google.content=async()=>({files:structuredClone(done.desired)});
 h.saved.set(h.targetKey,h.target);
 h.engine.run=h.engine.newUpdate=async()=>assert.fail('不得重新部署');
 return{...h,old,done};
}
test('已升級的同一看板只封存過期工作，重查不重複部署或改動其他教師、部署',async()=>{
 const h=await withHistory();
 for(const [key,override] of [['c',{account:{sub:'another'}}],['d',{deploymentId:'other'}],['e',{scriptId:'other'}]]){
   h.saved.set(key.repeat(32),{...h.old,id:key.repeat(32),...override});
 }
 const state=await h.actions.checkOnline();
 assert.equal(state.targetPending,null);assert.equal(state.inspection.version,'0.2.76');
 assert.ok(!('jobs' in state));assert.equal(state.pendingInstall,null);
 assert.equal((await h.actions.checkOnline()).targetPending,null);
 assert.equal((await h.actions.quickUpdate()).alreadyCurrent,true);
 assert.equal(h.saved.get('archived-'+h.old.id),h.old);
 for(const key of ['c','d','e'])assert.equal(h.saved.get(key.repeat(32)).phase,'upload');
 await assert.rejects(h.actions.resume(h.old.id),/找不到/);
 await assert.rejects(h.actions.resume('archived-'+h.old.id),/無效/);
});
test('正式部署已切換但工作未收尾時只補記完成，保留同筆工作及備份',async()=>{
 const h=await withHistory();h.saved.delete(h.old.id);h.done.phase='publish';h.done.error='先前連線中斷';
 const state=await h.actions.checkOnline();
 assert.equal(state.targetPending,null);assert.equal(h.saved.get(h.done.id).phase,'complete');assert.equal(h.saved.get(h.done.id).error,'');
 assert.deepEqual(h.saved.get(h.done.id).original,h.done.original);
});
test('舊工作與仍可接續的更新並存時，只保留有效待辦',async()=>{
 const h=await withHistory(),next={...h.old,id:'c'.repeat(32),oldVersion:15,bundleVersion:'0.2.77'};
 h.saved.set(next.id,next);
 assert.equal((await h.actions.checkOnline()).targetPending.id,next.id);
});
test('確認期間若其他工作先完成，重新讀取後不再接續過期部署',async()=>{
 const h=await withHistory();h.saved.delete(h.done.id);
 const read=h.google.content;h.google.content=async()=>({files:h.old.original});
 const dep=await h.google.deployment();dep.deploymentConfig.versionNumber=h.old.oldVersion;h.google.deployment=async()=>dep;
 assert.equal((await h.actions.checkOnline()).targetPending.id,h.old.id);
 h.dialog.showMessageBox=async()=>{h.saved.set(h.done.id,h.done);h.google.content=read;dep.deploymentConfig.versionNumber=15;return {response:1};};
 assert.equal((await h.actions.quickUpdate()).alreadyCurrent,true);
 assert.equal((await h.actions.state()).targetPending,null);
});
for(const [scenario,change] of [
 ['相同版號但正式內容不同',h=>{h.google.content=async()=>({files:h.done.desired.map(f=>({...f,source:f.source+' '}))});}],
 ['編輯器仍有草稿',h=>{h.google.content=async(_,v)=>({files:v?h.done.desired:h.old.desired});}],
 ['先前網址不同',h=>{h.old.webUrl+='2';}],
 ['執行權限不同',h=>{h.old.webConfig.access='MYSELF';}],
 ['工作備份損毀',h=>{h.old.originalDigest='wrong';}],
 ['沒有完成憑據',h=>{h.saved.delete(h.done.id);}],
 ['重新讀取時部署改變',h=>{const get=h.google.deployment;let n=0;h.google.deployment=async()=>{const d=await get();if(n++)d.deploymentConfig.versionNumber++;return d;};}],
 ['無法寫入封存',h=>{h.vault.archiveUpdate=async()=>{throw Error('disk full');};}]
])test('遇到'+scenario+'就停止，不能誤報成功或覆蓋原工作',async()=>{
 const h=await withHistory();change(h);await assert.rejects(h.actions.checkOnline(),/不符|草稿|disk full/);
 const state=await h.actions.state();assert.equal(state.inspection,null);assert.equal(state.targetPending.id,h.old.id);
 assert.equal(h.saved.has('archived-'+h.old.id),false);
});

test('授課教師從原看板啟動檢查，不符時清除先前核對結果並禁止快速更新',async()=>{
 const h=desktop();
 await h.actions.selectTarget(h.target);
 const state=await h.actions.checkOnline({deployment:h.target.deploymentId});
 assert.equal(state.inspection.version,'0.2.75');
 await assert.rejects(h.actions.checkOnline({deployment:'another-board'}),/相同的看板/);
 assert.equal((await h.actions.state()).inspection,null);
 await assert.rejects(h.actions.quickUpdate(),/檢查更新/);
 assert.equal((await h.actions.state()).target.deploymentId,h.target.deploymentId);
});

test('舊工作留在本機，不向介面提供歷史紀錄、版本回退或直接套用部署的命令',async()=>{
 const h=await withHistory();
 const stale={...h.old,mode:'install',phase:'create-project',error:'Google 拒絕操作',id:'e'.repeat(32)};
 h.saved.set(stale.id,stale);
 h.vault.archived=async()=>assert.fail('不應掃描已封存歷史');
 for(const key of ['rollback','openJob','update'])assert.ok(!Object.hasOwn(h.actions,key));
 for(const j of [stale,h.old,h.done])await assert.rejects(h.actions.resume(j.id),/找不到/);
 const state=await h.actions.state();
 assert.equal(state.pendingInstall,null);assert.ok(!('jobs' in state));
 assert.ok(!JSON.stringify(state).includes(stale.error));
 assert.equal(h.saved.get(stale.id),stale);
});
test('看板名稱只省略同一專案且符合原名稱的安裝碼',async()=>{
 const h=desktop(),id='0f11d099'+'a'.repeat(24),title='課程教學領導人工作坊 · 0f11d099';
 const target={...h.target,title};h.saved.set(h.targetKey,target);
 const record={id,mode:'install',account:h.account,phase:'complete',title,scriptId:'other'};
 h.saved.set(id,record);
 assert.equal((await h.actions.state()).targetName,title);
 record.scriptId=target.scriptId;
 assert.equal((await h.actions.state()).targetName,'課程教學領導人工作坊');
 assert.equal(target.title,title);target.title='歷史 · 0f11d099';
 assert.equal((await h.actions.state()).targetName,target.title);
});
test('只接續當前教師正在進行的首次安裝，完成後不再顯示較早的失敗卡片',async()=>{
 const h=desktop();
 const job={id:'c'.repeat(32),mode:'install',phase:'awaiting-google',account:h.account,startedAt:'2026-12-18',bundleVersion:'0.2.76',bootstrapKey:'PRIVATE'};
 h.saved.set(job.id,job);
 for(const [key,override] of [['a',{startedAt:'2026-12-17'}],['b',{account:{sub:'another'},startedAt:'2026-12-19'}]]){
   const id=key.repeat(32);h.saved.set(id,{...job,id,...override});await assert.rejects(h.actions.resume(id),/找不到/);
 }
 const done={...h.target,id:'d'.repeat(32),account:h.account,mode:'update',phase:'complete',completedAt:'2026-12-19'};
 h.saved.set(done.id,done);
 const state=await h.actions.state();
 assert.equal(state.pendingInstall.id,job.id);assert.equal(state.pendingInstall.bootstrapKey,undefined);
 await h.actions.resume(job.id);
 assert.equal((await h.actions.state()).pendingInstall,null);
});
test('四種備份操作使用教師原部署，匯入只開啟選擇面板',async()=>{
 const h=desktop(),original=h.target.webUrl+'?board=old&lang=zh';
 h.saved.set(h.targetKey,{...h.target,webUrl:original});
 for(const intent of ['save','load','hostsave','hostload']){
   await h.actions.openTarget(intent);
   const launch=h.dedicated.at(-1),u=new URL(launch.url);
   assert.equal(launch.accountId,h.account.sub);
   assert.equal(u.origin+u.pathname,h.target.webUrl);
   assert.equal(u.searchParams.get('vault'),intent);assert.equal(u.searchParams.get('view'),'home');
   assert.equal(u.searchParams.has('board'),false);assert.equal(u.searchParams.get('lang'),'zh');
 }
 assert.equal(h.saved.get(h.targetKey).webUrl,original);assert.equal(h.saved.size,1);
});

test('建立請求已送出但回應不明時保留本次安裝，確定未建專案的舊拒絕訊息不再顯示',async()=>{
 const h=desktop(),id='f'.repeat(32),job={id,account:h.account,mode:'install',phase:'create-project',error:'連線中斷',projectRequested:true};
 h.saved.set(id,job);
 assert.equal((await h.actions.state()).pendingInstall.id,id);
 job.projectRequested=false;
 assert.equal((await h.actions.state()).pendingInstall,null);
 assert.equal(h.saved.get(id),job);
});
