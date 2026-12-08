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
 let state={version:'0.1.0-beta.1',cloudVersion:'0.2.71',clientConfigured:false,account:null,jobs:[],busy:false};
 win.myPadCloud={invoke:async(action,value)=>{calls.push([action,value]);return{ok:true,value:state};},onProgress:callback=>{progress=callback;}};
 vm.runInNewContext(readFileSync(new URL('../ui/app.js',import.meta.url),'utf8'),{window:win,document:win.document,setInterval:()=>0});
 const tick=()=>new Promise(resolve=>setImmediate(resolve));await tick();
 assert.equal($('create').disabled,true);$('login').click();assert.equal($('setup').hidden,false);assert.match($('notice').textContent,/一次性/);
 state={...state,clientConfigured:true,account:{sub:'teacher',email:'teacher@example.test',name:'<img src=x onerror=alert(1)>'},target:{title:'原看板',webUrl:'https://script.google.com/macros/s/TEST/exec'}};
 $('importClient').click();await tick();await tick();assert.equal($('quickTarget').hidden,false);assert.equal($('account').querySelector('img'),null);
 $('quickUpdate').click();await tick();await tick();assert.ok(calls.some(c=>c[0]==='quickUpdate'));
 progress({id:'1',mode:'update',phase:'upload',title:'原看板',account:state.account.email});assert.match($('currentJob').textContent,/上傳並核對程式/);
});
