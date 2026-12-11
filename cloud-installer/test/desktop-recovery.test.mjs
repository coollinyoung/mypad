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
 const ctx=vm.createContext({require:name=>name==='electron'?{app,dialog,shell:{openExternal:async url=>{normal.push(url);opened.push(url);}}}:name==='./board-browser.cjs'?{openBoard:async value=>{dedicated.push(value);opened.push(value.url);}}:require(name),__dirname:fileURLToPath(new URL('../desktop',import.meta.url)),URL});
 vm.runInContext(readFileSync(new URL('../desktop/main.cjs',import.meta.url),'utf8')+'\nglobalThis.actionsForTest=actions;globalThis.inject=o=>{model=o.model;vault=o.vault;engine=o.engine;online=o.online;session=o.session;bundle=packagedBundle=o.bundle;available=o.available;google=o.google;};',ctx);
 const account={sub:'test',email:'teacher@example.test'},bundle={version:'0.2.76'},vault={list:async()=>[...saved.keys()],get:async k=>saved.get(k)||null,put:async(k,v)=>saved.set(k,structuredClone(v))};
 const engine={busy:false,save:async j=>vault.put(j.id,j),run:async j=>{j.phase='complete';return model.publicJob(j);}};
 const online={receive:async()=>({version:'0.2.77'}),check:async()=>({newer:true,manifest:{version:'0.2.77'},envelope:{}})};
 const target={scriptId:'s'.repeat(32),deploymentId:'d'.repeat(32),webUrl:'https://script.google.com/macros/s/TEST/exec',title:'原看板'};
 const google={deployment:async()=>({deploymentConfig:{versionNumber:15},entryPoints:[{entryPointType:'WEB_APP',webApp:{url:target.webUrl,entryPointConfig:{executeAs:'USER_DEPLOYING',access:'ANYONE_ANONYMOUS'}}}]}),content:async(_id,v)=>{assert.equal(v,15);return{files:[{name:'Code',type:'SERVER_JS',source:"function initializeMyPad(){} function setupMyPadFromWizard_(){} const MP={VERSION:'0.2.75'};"},{name:'Index',type:'HTML',source:'MyPad'}]};}};
 engine.owned=async()=>({name:target.title});
 ctx.inject({model,vault,engine,online,session:{account},bundle,google,available:{newer:true,manifest:{version:'0.2.77'},envelope:{}}});
 const targetKey='target-'+createHash('sha256').update(account.sub).digest('hex');
 return{actions:ctx.actionsForTest,saved,opened,dedicated,normal,vault,account,engine,google,online,target,targetKey,dialog};
}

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
 const result=await h.actions.resume(job.id);assert.equal(result.phase,'complete');assert.match(result.warning,/雲端部署已完成/);assert.match(result.warning,/磁碟/);
});
test('重新開啟授權頁成功會解除先前錯誤，恢復回條自動核對',async()=>{
 const h=desktop(),job={id:'a'.repeat(32),mode:'install',phase:'awaiting-google',account:h.account,webUrl:'https://script.google.com/macros/s/TEST/exec',bootstrapKey:'FAKE',error:'previous browser failure'};h.saved.set(job.id,job);
 const result=await h.actions.authorizeAgain(job.id);assert.equal(result.error,'');assert.equal(h.saved.get(job.id).error,'');assert.equal(result.phase,'awaiting-google');assert.equal(h.opened.length,1);
});
test('覆蓋安裝後缺少舊內附負載，僅以原加密工作完整稿接續，損毀則停止',async()=>{
 const h=desktop(),files=[{name:'Code',type:'SERVER_JS',source:"function initializeMyPad(){} function setupMyPadFromWizard_(){} const MP={VERSION:'0.2.74'};"},{name:'Index',type:'HTML',source:'MyPad'},{name:'appsscript',type:'JSON',source:'{}'}];
 const job={id:'a'.repeat(32),mode:'update',phase:'publish',account:h.account,bundleVersion:'0.2.74',original:structuredClone(files),desired:structuredClone(files),originalDigest:model.digest(files),desiredDigest:model.digest(files)};h.saved.set(job.id,job);
 const result=await h.actions.resume(job.id);assert.equal(result.phase,'complete');assert.equal(h.engine.bundle.version,'0.2.74');
 job.desired[0].source+='changed';let ran=false;h.engine.run=async()=>{ran=true;};await assert.rejects(h.actions.resume(job.id),/驗證失敗/);assert.equal(ran,false);
});

test('記住原看板只讀正式版本，檢查與下載不建立工作或切換部署',async()=>{
 const h=desktop();await h.actions.selectTarget(h.target);let state=await h.actions.state();assert.equal(state.target.version,'0.2.75');assert.equal(state.inspection,null);assert.equal(h.saved.size,1);
 await assert.rejects(h.actions.quickUpdate(),/檢查更新/);
 await h.actions.checkOnline();state=await h.actions.state();assert.equal(state.inspection.version,'0.2.75');assert.equal(state.cloudVersion,'0.2.76');
 await h.actions.downloadOnline();state=await h.actions.state();assert.equal(state.cloudVersion,'0.2.77');assert.equal(state.inspection.version,'0.2.75');assert.equal(h.opened.length,0);assert.equal(state.jobs.length,0);
 await h.actions.logout();assert.equal((await h.actions.state()).inspection,null);
});
test('取消更新不寫入；同部署未完成工作接續一次，其他部署工作不接續',async()=>{
 const h=desktop();await h.actions.selectTarget(h.target);await h.actions.checkOnline();
 let created=0,ran=0;h.engine.newUpdate=async()=>{created++;throw Error('不得建立新工作');};h.engine.run=async j=>{ran++;j.phase='complete';return model.publicJob(j);};
 h.dialog.response=0;assert.equal((await h.actions.quickUpdate()).canceled,true);assert.equal(ran,0);assert.equal(created,0);
 const job={id:'a'.repeat(32),mode:'update',phase:'publish',account:h.account,bundleVersion:'0.2.76',startedAt:new Date().toISOString(),...h.target};await h.vault.put(job.id,job);
 await h.vault.put('b'.repeat(32),{...job,id:'b'.repeat(32),deploymentId:'other'});h.dialog.response=1;
 const result=await h.actions.quickUpdate();assert.equal(result.phase,'complete');assert.equal(ran,1);assert.equal(created,0);assert.equal((await h.actions.state()).target.version,'0.2.76');
});
test('檢查原版本失敗會清除之前成功結果，不允許沿用舊結果更新',async()=>{
 const h=desktop();await h.actions.selectTarget(h.target);await h.actions.checkOnline();h.google.content=async()=>{throw Error('offline');};
 await assert.rejects(h.actions.checkOnline(),/offline/);assert.equal((await h.actions.state()).inspection,null);await assert.rejects(h.actions.quickUpdate(),/檢查更新/);
});
