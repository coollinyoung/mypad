import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {Window} from 'happy-dom';
import {Vault} from '../desktop/vault.cjs';
import {harness} from '../../test/harness.mjs';
import {bootstrapFiles} from '../lib/bootstrap.mjs';

// 測試假的加密介面；真正 Windows DPAPI 另由打包後的 Electron 檢查。
const cipher={isEncryptionAvailable:()=>true,encryptString:s=>Buffer.from(s).map(x=>x^0xa5),decryptString:b=>Buffer.from(b).map(x=>x^0xa5).toString()};
test('重查畫面不反覆解密課程備份，工作改變會重新取得摘要',async t=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'mypad-cloud-info-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 let reads=0;const vault=new Vault(dir,{...cipher,decryptString:b=>{reads++;return cipher.decryptString(b);}});
 const id='a'.repeat(32),job={id,mode:'update',phase:'upload',original:'SENSITIVE_SOURCE',bootstrapKey:'TEST'};
 await vault.put(id,job);const info=await vault.jobInfo(id);
 assert.equal(info.phase,'upload');assert(!('original' in info));assert(!('bootstrapKey' in info));
 await vault.jobInfo(id);assert.equal(reads,1);
 await vault.put(id,{...job,phase:'complete'});assert.equal((await vault.jobInfo(id)).phase,'complete');assert.equal(reads,2);
 await new Vault(dir,cipher).put(id,{...job,phase:'rolled-back'});assert.equal((await vault.jobInfo(id)).phase,'rolled-back');
 await assert.rejects(vault.jobInfo('session'),/編號/);
});
test('登入和網路等待可切換頁面、取消或按 Esc，失敗後按鈕會恢復',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const $=id=>win.document.getElementById(id),tick=()=>new Promise(r=>setImmediate(r));
 const state={clientConfigured:true,account:{email:'owner@example.test'},target:{webUrl:'https://script.google.com/macros/s/TEST/exec'},cloudVersion:'0.2.82',version:'0.1.13'};
 let stop,count=0;
 win.myPadCloud={invoke:async action=>{
  if(action==='state')return{ok:true,value:structuredClone(state)};
  if(action==='cancel'){count++;stop({ok:false,error:'已取消等待'});return{ok:true,value:true};}
  return new Promise(resolve=>{stop=resolve;});
 },onProgress:()=>{}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});
 await tick();$('login').click();
 assert.equal($('operation').hidden,false);assert.match($('operationTitle').textContent,/Google/);
 assert.equal($('cancelOperation').disabled,false);assert.equal($('login').disabled,true);
 win.document.querySelector('nav [data-tab="updates"]').click();assert.equal($('updates').hidden,false);
 $('cancelOperation').click();await tick();assert.equal(count,1);
 assert.equal($('operation').hidden,true);assert.equal($('openHomeTarget').disabled,false);
 assert.match($('notice').textContent,/取消/);assert.equal($('login').disabled,false);
 $('checkOnline').click();assert.match($('operationTitle').textContent,/更新/);
 win.document.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape'}));await tick();
 assert.equal(count,2);assert.equal($('checkOnline').disabled,false);
 $('checkOnline').click();stop({ok:false,error:'網路失敗'});await tick();
 assert.equal($('operation').hidden,true);assert.match($('notice').textContent,/網路失敗/);assert.equal($('login').disabled,false);
});
test('背景核對回條逾時即停止輪詢，手動繼續才恢復',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const tick=()=>new Promise(r=>setImmediate(r));let timer,now=0,calls=0;
 const state={clientConfigured:true,account:{email:'owner@example.test'},pendingInstall:{id:'a',mode:'install',phase:'awaiting-google'}};
 win.myPadCloud={invoke:async action=>{if(action==='resume')calls++;return{ok:true,value:state};},onProgress:()=>{}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:f=>{timer=f;},Date:{now:()=>now}});
 await tick();await timer();assert.equal(calls,1);
 now=121000;await timer();await timer();assert.equal(calls,1);
 assert.match(win.document.getElementById('notice').textContent,/暫停/);
 win.document.querySelector('[data-job-action="resume"]').click();await tick();await timer();assert.equal(calls,3);
});
test('舊工作封存保留加密檔原始內容，拒絕變更中的工作與重複封存',async t=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'mypad-cloud-archive-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const vault=new Vault(dir,cipher),id='1'.repeat(32),job={id,mode:'update',phase:'upload',original:'TEST'};
 await vault.put(id,job);
 await assert.rejects(vault.archiveUpdate({...job,phase:'version'}),/變更/);
 const bytes=await readFile(vault.file(id));await vault.archiveUpdate(job);
 const reopened=new Vault(dir,cipher);
 assert.deepEqual(await reopened.list(),[]);assert.deepEqual(await reopened.archived(),['archived-'+id]);
 assert.deepEqual(await readFile(reopened.file('archived-'+id)),bytes);
 assert.deepEqual(await reopened.get('archived-'+id),job);
 await assert.rejects(reopened.archiveUpdate(job),/變更/);
});
test('工具及看板已更新時，不顯示歷史紀錄、復原或舊的安裝錯誤',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const target={scriptId:'s',deploymentId:'d',version:'0.2.82',title:'原看板'};
 const job={...target,id:'1',mode:'update',phase:'archived',version:'0.2.79'};
 const state={version:'0.1.12',toolUpdate:{version:'0.1.11',newer:false},cloudVersion:'0.2.82',account:{email:'teacher@example.test'},target,inspection:target,jobs:[job,{...job,phase:'complete'},{...job,mode:'install',phase:'create-project',error:'舊的 Google 拒絕操作'}],targetPending:null};
 win.myPadCloud={invoke:async()=>({ok:true,value:state}),onProgress:()=>{}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});
 await new Promise(resolve=>setImmediate(resolve));
 const $=id=>win.document.getElementById(id);
 assert.deepEqual(Array.from(win.document.querySelectorAll('nav button'),b=>b.dataset.tab),['home','updates','manage','setup']);
 assert.equal(win.document.querySelector('#jobs,#currentJob,#history,[data-tab="history"],[data-job-action="rollback"]'),null);
 assert.doesNotMatch(win.document.body.textContent,/舊的 Google 拒絕操作|版本復原|最近一次更新紀錄|復原更新前版本|已封存/);
 assert.match($('updateSummary').textContent,/最新版本/);
 assert.doesNotMatch($('toolVersionStatus').textContent,/0\.1\.11/);
 assert.equal($('quickUpdate').hidden,true);assert.equal($('openTarget').hidden,false);assert.equal($('stepOpen').getAttribute('aria-current'),'step');
});
test('加密工作重新開啟可還原、原子覆寫、拒絕路徑穿越及無加密降級',async t=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'mypad-cloud-vault-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const vault=new Vault(dir,cipher),job='1'.repeat(32),value={secret:'FICTIONAL_ONLY',phase:'upload'};
 await vault.put(job,value);assert.ok(!(await readFile(path.join(dir,job+'.bin'))).includes(Buffer.from(value.secret)));
 const reopened=new Vault(dir,cipher);assert.deepEqual(await reopened.get(job),value);
 await reopened.put(job,{...value,phase:'complete'});assert.equal((await vault.get(job)).phase,'complete');assert.deepEqual(await vault.list(),[job]);
 await assert.rejects(vault.put('../escape',{}),/識別/);
 await assert.rejects(new Vault(dir,{isEncryptionAvailable:()=>false}).put('blocked',value),/明文/);
});
test('私人安裝頁呼叫真正 MyPad 安裝函式：資料夾、設定與回條持久保存，重試不重建',()=>{
 const h=harness(),sid='SCRIPT_TEST',url='https://script.google.com/macros/s/TEST/exec';
 h.ctx.ScriptApp.getScriptId=()=>sid;h.ctx.ScriptApp.getService=()=>({getUrl:()=>url});
 h.ctx.Drive.Files.get=id=>({id,permissions:h.fileMetadata.get(id)?.permissions});
 h.ctx.Drive.Files.update=(metadata,id)=>{assert.ok(h.files.has(id));h.fileMetadata.set(id,{...h.fileMetadata.get(id),...metadata});return{id};};
 const bundle=JSON.parse(readFileSync(new URL('../payload/bundle.json',import.meta.url),'utf8'));
 const job={id:'install-test',account:{email:'teacher@example.test'},scriptId:sid,receiptName:'回條'};
 const code=bootstrapFiles(bundle.files,job).find(f=>f.name==='Code').source;
 vm.runInContext(code.slice(code.indexOf('const MYPAD_DESKTOP_INSTALL_META =')),h.ctx);
 const config={schema:1,version:'0.2.69',nonce:'a'.repeat(32),email:job.account.email,scriptId:sid,webAppUrl:url,clientId:'123456789012-test.apps.googleusercontent.com',clientSecret:'FICTIONAL_SECRET_FOR_TEST',pickerEnabled:false,entryMode:'google',publicAppUrl:url,oauthRedirectUrl:url};
 const payload={jobId:job.id,receiptNonce:'proof',config};h.ctx.completeMyPadCloudInstall(payload);
 assert.equal(h.properties.get('GOOGLE_CLIENT_SECRET'),config.clientSecret);assert.equal(h.properties.get('MYPAD_WEB_APP_URL'),url);
 const receipt=JSON.parse(h.fileMetadata.get(h.properties.get('MYPAD_CLOUD_INSTALL_RECEIPT')).description);
 assert.equal(receipt.configSaved,true);assert.equal(receipt.driveReadBack,true);assert.equal(receipt.independentFolder,true);assert.equal(receipt.nonce,'proof');
 const snapshot=[...h.files.entries()];h.ctx.completeMyPadCloudInstall(payload);assert.deepEqual([...h.files.entries()],snapshot);
 assert.equal(h.files.size,4);assert.ok(!JSON.stringify(receipt).includes(config.clientSecret));
});
test('實際 HTML 畫面：一次性設定、帳號隔離、記住一鍵更新及工作狀態',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const $=id=>win.document.getElementById(id),calls=[];let progress;
 let state={version:'0.1.0-beta.1',cloudVersion:'0.2.71',clientConfigured:false,account:null,busy:false};
 win.myPadCloud={invoke:async(action,value)=>{calls.push([action,value]);return{ok:true,value:state};},onProgress:callback=>{progress=callback;}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});
 const tick=()=>new Promise(resolve=>setImmediate(resolve));await tick();
 assert.equal($('create').disabled,true);$('login').click();assert.equal($('setup').hidden,false);assert.match($('notice').textContent,/一次性/);
 state={...state,clientConfigured:true,account:{sub:'teacher',email:'teacher@example.test',name:'<img src=x onerror=alert(1)>'},target:{scriptId:'s',deploymentId:'d',title:'原看板',webUrl:'https://script.google.com/macros/s/TEST/exec'},inspection:{scriptId:'s',deploymentId:'d',version:'0.2.70'}};
 $('importClient').click();await tick();await tick();assert.equal($('quickTarget').hidden,false);assert.equal($('account').querySelector('img'),null);
 assert.equal($('login').disabled,false);
 state.targetName='課程教學領導人工作坊';
 $('importClient').click();await tick();await tick();
 for(const id of ['homeTargetTitle','targetTitle'])assert.equal($(id).textContent,state.targetName);
 $('quickUpdate').click();await tick();await tick();assert.ok(calls.some(c=>c[0]==='quickUpdate'));
 progress({id:'1',scriptId:'s',mode:'update',phase:'upload',title:'原看板',account:state.account.email});assert.match($('onlineStatus').textContent,/上傳並核對程式/);
 progress({mode:'update',phase:'complete'});assert.equal($('currentJob'),null);
 assert.doesNotMatch($('onlineStatus').textContent,/上傳並核對程式/);
});

test('實際畫面分開下載、驗證與部署，下載失敗解除鎖定且不誤報成功',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const $=id=>win.document.getElementById(id),calls=[];let download,release;
 const state={version:'0.1.4',cloudVersion:'0.2.76',account:{sub:'test',email:'teacher@example.test'},clientConfigured:true,available:{newer:true,version:'0.2.77'}};
 win.myPadCloud={invoke:async action=>{calls.push(action);if(action==='downloadOnline')return new Promise(resolve=>{release=resolve;});return{ok:true,value:structuredClone(state)};},onProgress:()=>{},onDownload:fn=>{download=fn;}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});const tick=()=>new Promise(resolve=>setImmediate(resolve));await tick();
 $('downloadOnline').click();download({phase:'download',version:'0.2.77',percent:99});assert.match($('onlineStatus').textContent,/99%/);assert.equal($('quickUpdate').disabled,true);
 download({phase:'verify',version:'0.2.77',percent:99});assert.match($('onlineStatus').textContent,/正在驗證/);assert.doesNotMatch($('onlineStatus').textContent,/99%/);
 release({ok:false,error:'下載逾時，尚未套用更新。'});await tick();await tick();assert.match($('notice').textContent,/尚未套用/);assert.equal($('downloadOnline').disabled,false);assert.ok(!calls.includes('quickUpdate'));
 $('downloadOnline').click();state.cloudVersion='0.2.77';state.available=null;state.updateNotice='新版已下載並驗證，尚未套用。';release({ok:true});await tick();await tick();assert.match($('onlineStatus').textContent,/尚未套用/);assert.match($('preparedVersion').textContent,/0.2.77/);assert.ok(!calls.includes('quickUpdate'));
});
test('實際畫面部署成功但瀏覽器失敗仍有開啟與複製網址按鈕',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const job={id:'1',mode:'update',phase:'complete',title:'原課程',warning:'雲端部署已完成，但 Windows 無法開啟瀏覽器。',webUrl:'https://script.google.com/macros/s/TEST/exec'};
 const target={...job,scriptId:'s',deploymentId:'d'};
 const state={version:'0.1.4',cloudVersion:'0.2.77',account:{email:'teacher@example.test'},target,inspection:{...target,version:'0.2.76'}};
 win.myPadCloud={invoke:async action=>{
   if(action==='quickUpdate'){state.inspection.version=state.cloudVersion;return{ok:true,value:job};}
   return{ok:true,value:state};
 },onProgress:()=>{},onDownload:()=>{}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});const tick=()=>new Promise(resolve=>setImmediate(resolve));await tick();
 const $=id=>win.document.getElementById(id);
 $('quickUpdate').click();await tick();
 assert.match($('notice').textContent,/部署已完成.*瀏覽器/);
 assert.equal($('openTarget').hidden,false);assert.equal($('targetDetails').hidden,false);
 assert.ok($('targetDetails').contains($('copyTarget')));
 assert.match($('targetDetails').textContent,/MyPad 專用瀏覽器/);assert.equal($('quickUpdate').disabled,true);
});

test('更新流程依實際部署版本推進，檢查與下載不套用，重新開啟需重新核對',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const $=id=>win.document.getElementById(id),calls=[],target={scriptId:'s',deploymentId:'d',title:'原看板',version:'0.2.76',webUrl:'https://script.google.com/macros/s/TEST/exec'};
 let state={version:'0.1.5',cloudVersion:'0.2.76',clientConfigured:true,account:{email:'teacher@example.test'},target};
 win.myPadCloud={invoke:async action=>{calls.push(action);if(action==='checkOnline'){state.inspection={...target};state.available={newer:true,version:'0.2.77'};}if(action==='downloadOnline'){state.cloudVersion='0.2.77';state.available=null;}return{ok:true,value:structuredClone(state)};},onProgress:()=>{}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});const tick=()=>new Promise(resolve=>setImmediate(resolve));await tick();
 assert.equal($('quickUpdate').hidden,true);assert.match($('deployedVersion').textContent,/待核對/);
 win.document.querySelector('nav [data-tab="updates"]').click();assert.equal($('updates').hidden,false);assert.equal($('manage').hidden,true);
 $('checkOnline').click();await tick();await tick();assert.equal($('downloadOnline').hidden,false);assert.equal($('quickUpdate').hidden,true);
 $('downloadOnline').click();await tick();await tick();assert.equal($('quickUpdate').hidden,false);assert.equal($('quickUpdate').disabled,false);assert.equal($('deployedVersion').textContent,'v0.2.76');assert.equal($('preparedVersion').textContent,'v0.2.77');assert.equal($('stepApply').getAttribute('aria-current'),'step');assert.ok(!calls.includes('quickUpdate'));
 state.inspection=null;$('importClient').click();await tick();await tick();assert.equal($('quickUpdate').hidden,true);
 state.inspection={...target,version:'0.2.77'};$('importClient').click();await tick();await tick();assert.equal($('quickUpdate').hidden,true);assert.match($('updateSummary').textContent,/最新版本/);assert.equal($('stepOpen').getAttribute('aria-current'),'step');
});

test('教學空間提供兩種備份及匯入，不會呼叫程式更新或復原',async t=>{
 const win=new Window();t.after(()=>win.close());win.document.write(readFileSync(new URL('../ui/index.html',import.meta.url),'utf8'));
 const calls=[],state={account:{email:'teacher@example.test'},target:{title:'原看板',webUrl:'https://script.google.com/macros/s/TEST/exec'}};
 win.myPadCloud={invoke:async(action,value)=>{if(action!=='state')calls.push([action,value]);return {ok:true,value:state};},onProgress:()=>{}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});
 const tick=()=>new Promise(r=>setImmediate(r));await tick();
 const panel=win.document.querySelector('#home #vaultTarget');
 assert.equal(panel.hidden,false);
 for(const id of ['padSave','padLoad','hostSave','hostLoad']){
   const button=panel.querySelector('#'+id);
   if(id.endsWith('Load'))assert.match(button.textContent,/匯入.*備份/);
   button.click();await tick();
 }
 assert.deepEqual(calls,['save','load','hostsave','hostload'].map(k=>['openTarget',k]));
});
