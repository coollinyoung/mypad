import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import * as model from '../lib/model.mjs';

// 執行真正桌面動作，替換 OS 視窗及 Google 邊界；不使用真帳號或教師資料。
function desktop(){
 const require=createRequire(new URL('../desktop/main.cjs',import.meta.url)),saved=new Map(),opened=[];
 const app={commandLine:{getSwitchValue:()=>''},requestSingleInstanceLock:()=>false,quit(){},getVersion:()=> '0.1.4'};
 const ctx=vm.createContext({require:name=>name==='electron'?{app,shell:{openExternal:async url=>opened.push(url)}}:require(name),__dirname:fileURLToPath(new URL('../desktop',import.meta.url)),URL});
 vm.runInContext(readFileSync(new URL('../desktop/main.cjs',import.meta.url),'utf8')+'\nglobalThis.actionsForTest=actions;globalThis.inject=o=>{model=o.model;vault=o.vault;engine=o.engine;online=o.online;session=o.session;bundle=packagedBundle=o.bundle;available=o.available;};',ctx);
 const account={sub:'test',email:'teacher@example.test'},bundle={version:'0.2.76'},vault={list:async()=>[],get:async k=>saved.get(k)||null,put:async(k,v)=>saved.set(k,structuredClone(v))};
 const engine={busy:false,save:async j=>vault.put(j.id,j),run:async j=>{j.phase='complete';return model.publicJob(j);}};
 const online={receive:async()=>({version:'0.2.77'})};
 ctx.inject({model,vault,engine,online,session:{account},bundle,available:{newer:true,manifest:{version:'0.2.77'},envelope:{}}});
 return{actions:ctx.actionsForTest,saved,opened,vault,account,engine};
}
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
