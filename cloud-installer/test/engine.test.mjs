import test from 'node:test';
import assert from 'node:assert/strict';
import {createDecipheriv} from 'node:crypto';
import vm from 'node:vm';
import {Engine} from '../lib/engine.mjs';
import {Google,GoogleError} from '../lib/google.mjs';
import {bootstrapFiles} from '../lib/bootstrap.mjs';
import {digest,cleanFiles,entry,parseClient,publicJob,scriptId,seal} from '../lib/model.mjs';
const owner={sub:'teacher-sub',email:'teacher@example.test',name:'測試老師'};
const sid='SCRIPT_'+ 'a'.repeat(32),did='DEPLOY_'+ 'b'.repeat(32),url='https://script.google.com/macros/s/'+did+'/exec';
const code="function initializeMyPad(){}\nfunction setupMyPadFromWizard_(c){}\nfunction doGet(e) { return 'MyPad'; }\nconst MP={VERSION:'0.2.71'};";
const bundle={version:'0.2.71',files:[{name:'Code',type:'SERVER_JS',source:code},{name:'Index',type:'HTML',source:'<!doctype html><h1>MyPad new</h1>'},{name:'appsscript',type:'JSON',source:JSON.stringify({runtimeVersion:'V8',timeZone:'Asia/Taipei',oauthScopes:['openid','email'],dependencies:{enabledAdvancedServices:[{userSymbol:'Drive',serviceId:'drive',version:'v3'}]}})}]};
const original=cleanFiles(bundle.files.map(f=>({...f,source:f.name==='Index'?'<h1>MyPad old</h1>':f.source})));
class Fake {
 constructor(){this.files=structuredClone(original);this.versionsMap=new Map([[1,structuredClone(original)]]);this.versionRows=[{versionNumber:1,description:'old'}];this.dep={deploymentId:did,deploymentConfig:{scriptId:sid,versionNumber:1,manifestFileName:'appsscript',description:'original'},entryPoints:[{entryPointType:'WEB_APP',webApp:{url,entryPointConfig:{access:'ANYONE_ANONYMOUS',executeAs:'USER_DEPLOYING'}}}]};this.depList=[this.dep];this.projectRows=[{id:sid,name:'原 MyPad'}];this.metadata={name:'原 MyPad',owners:[{emailAddress:owner.email,me:true}]};this.receipts=[];this.calls=[];this.properties={secret:'ORIGINAL_LOGIN_SECRET',root:'original-drive-folder',classCode:'123456'};this.driveData={posts:[{text:'原課程'}],files:['original.pdf']};}
 async projects(){return structuredClone(this.projectRows);}
 async owner(){return structuredClone(this.metadata);}
 async content(_id,v){return {files:structuredClone(v?this.versionsMap.get(v):this.files)};}
 async putContent(id,files){this.calls.push(['put',id]);this.files=structuredClone(files);return{files:this.files};}
 async deployments(){return structuredClone(this.depList);}
 async deployment(){return structuredClone(this.dep);}
 async updateDeployment(id,deploy,config){this.calls.push(['update-deployment',id,deploy]);this.dep.deploymentConfig=structuredClone(config);this.dep.entryPoints[0].webApp.entryPointConfig=JSON.parse(this.versionsMap.get(config.versionNumber).find(f=>f.name==='appsscript').source).webapp||{access:'ANYONE_ANONYMOUS',executeAs:'USER_DEPLOYING'};return structuredClone(this.dep);}
 async createDeployment(id,config){this.calls.push(['create-deployment',id]);this.dep={deploymentId:did,deploymentConfig:{scriptId:id,...config},entryPoints:[{entryPointType:'WEB_APP',webApp:{url,entryPointConfig:JSON.parse(this.versionsMap.get(config.versionNumber).find(f=>f.name==='appsscript').source).webapp}}]};this.depList=[this.dep];return structuredClone(this.dep);}
 async versions(){return structuredClone(this.versionRows);}
 async createVersion(id,description){this.calls.push(['version',id]);const versionNumber=this.versionRows.length+1;this.versionsMap.set(versionNumber,structuredClone(this.files));const row={versionNumber,description};this.versionRows.push(row);return row;}
 async createProject(title){this.calls.push(['project']);this.projectRows.push({id:sid,name:title});this.files=[];this.metadata.name=title;this.depList=[];return{scriptId:sid};}
 async receipt(){return structuredClone(this.receipts);}
}
function harness(){const api=new Fake(),saved=new Map(),opened=[],changed=[];const engine=new Engine({api,store:{put:async(k,v)=>saved.set(k,structuredClone(v))},bundle,open:async u=>opened.push(u),onChange:j=>changed.push(j)});return{api,engine,saved,opened,changed};}
test('部署完成後自動開啟原網址，重讀完成工作不重開或重新部署',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did);await h.engine.run(job,owner);
 assert.deepEqual(h.opened,[url]);const calls=structuredClone(h.api.calls);
 await h.engine.run(structuredClone(h.saved.get(job.id)),owner);assert.deepEqual(h.opened,[url]);assert.deepEqual(h.api.calls,calls);
});
test('瀏覽器無法開啟仍正確回報更新成功，保留原網址供手動開啟',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did);h.engine.open=async()=>{throw Error('PRIVATE_OS_ERROR');};
 const result=await h.engine.run(job,owner);assert.equal(result.phase,'complete');assert.equal(result.error,'');assert.match(result.warning,/瀏覽器/);assert.equal(result.webUrl,url);assert.ok(!JSON.stringify(result).includes('PRIVATE_OS_ERROR'));
});
test('首次安裝完成時瀏覽器失敗不誤報部署失敗',async()=>{
 const h=harness(),job=await h.engine.newInstall(owner);await h.engine.run(job,owner);
 await h.engine.configure(job,{client_id:'x.apps.googleusercontent.com',client_secret:'TEST',redirect_uris:[url]});await h.engine.run(job,owner);
 h.api.receipts=[{owners:[{me:true}],description:JSON.stringify({jobId:job.id,nonce:job.receiptNonce,scriptId:sid,webAppUrl:url,configSaved:true,driveReadBack:true,independentFolder:true})}];
 h.engine.open=async()=>{throw Error('browser unavailable');};const result=await h.engine.run(job,owner);
 assert.equal(result.phase,'complete');assert.equal(result.error,'');assert.match(result.warning,/瀏覽器/);assert.equal(job.bootstrapKey,undefined);
});
test('上傳後短暫讀回舊程式會重讀，且只寫入一次',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did),read=h.api.content.bind(h.api);let waits=0,stale=0;
 h.engine.wait=async()=>{waits++;};h.api.content=async(id,v)=>!v&&h.api.calls.some(c=>c[0]==='put')&&stale++<3?{files:structuredClone(original)}:read(id,v);
 await h.engine.run(job,owner);assert.equal(job.phase,'complete');assert.equal(waits,3);assert.equal(h.api.calls.filter(c=>c[0]==='put').length,1);
});
test('確認部署時也核對執行身分，不把身分變更誤報成功',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did);job.newVersion=1;h.api.dep.entryPoints[0].webApp.entryPointConfig.executeAs='USER_ACCESSING';
 await assert.rejects(h.engine.confirmedDeployment(job,1,'ANYONE_ANONYMOUS'),/執行身分/);
});
test('Google 讀回要求最新內容，保留 Drive 欄位限制及版本查詢',async()=>{
 const calls=[],api=new Google(async()=> 'TEST',async(url,options)=>{calls.push({url:new URL(url),options});return new Response('{}');});
 await api.content(sid);await api.content(sid,2);await api.deployment(sid,did);await api.owner(sid);await api.putContent(sid,original);
 for(const c of calls.slice(0,4)){assert.equal(c.options.cache,'no-store');assert.equal(c.options.headers['Cache-Control'],'no-cache');}
 for(const c of calls.slice(0,3))assert.equal(c.url.searchParams.get('fields'),'*');assert.equal(calls[1].url.searchParams.get('versionNumber'),'2');assert.match(calls[3].url.searchParams.get('fields'),/owners/);assert.equal(calls[4].options.method,'PUT');
});
for(const operation of ['putContent','createVersion','updateDeployment'])test('重開程式後接續 '+operation+' 回應遺失，原資料及部署不重建',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did),originalCall=h.api[operation].bind(h.api);let once=true;
 h.api[operation]=async(...args)=>{const value=await originalCall(...args);if(once){once=false;throw Error('simulated connection loss');}return value;};
 await assert.rejects(h.engine.run(job,owner),/connection loss/);
 const resumed=structuredClone(h.saved.get(job.id)),engine=new Engine({api:h.api,store:h.engine.store,bundle,open:h.engine.open});
 await engine.run(resumed,owner);assert.equal(resumed.phase,'complete');assert.equal(entry(h.api.dep).url,url);
 for(const verb of ['put','version','update-deployment'])assert.equal(h.api.calls.filter(c=>c[0]===verb).length,1);
 assert.deepEqual(h.api.driveData,{posts:[{text:'原課程'}],files:['original.pdf']});assert.equal(h.api.properties.secret,'ORIGINAL_LOGIN_SECRET');
});
test('程式同步逾時不切換部署，恢復讀取後可接續；陌生草稿立即停止',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did),read=h.api.content.bind(h.api);let waits=0;h.engine.wait=async()=>{waits++;};
 h.api.content=async()=>({files:structuredClone(original)});await assert.rejects(h.engine.run(job,owner),/同步程式/);
 assert.equal(waits,15);assert.equal(h.api.dep.deploymentConfig.versionNumber,1);
 h.api.content=read;await h.engine.run(structuredClone(h.saved.get(job.id)),owner);assert.equal(h.api.calls.filter(c=>c[0]==='put').length,1);
 const h2=harness(),j2=await h2.engine.newUpdate(owner,sid,did),put=h2.api.putContent.bind(h2.api);
 h2.api.putContent=async(...args)=>{await put(...args);h2.api.files[0].source+='someone else';};await assert.rejects(h2.engine.run(j2,owner),/其他程式/);assert.equal(h2.api.dep.deploymentConfig.versionNumber,1);
});
test('瀏覽器重試成功會清除提示，且不再發送部署寫入',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did);h.engine.open=async()=>{throw Error('OS');};await h.engine.run(job,owner);const calls=structuredClone(h.api.calls);
 h.engine.open=async u=>h.opened.push(u);await h.engine.openCompleted(job);assert.equal(h.saved.get(job.id).warning,'');assert.deepEqual(h.api.calls,calls);assert.deepEqual(h.opened,[url]);
});
test('更新沿用部署 ID、網址及存取設定，完整保存其他檔案且不操作登入屬性或課程',async()=>{
 const h=harness();h.api.files.push({name:'TeacherCustom',type:'SERVER_JS',source:'function teacherCustom_(){return 1;}'});h.api.versionsMap.set(1,structuredClone(h.api.files));
 const properties=structuredClone(h.api.properties),data=structuredClone(h.api.driveData);const job=await h.engine.newUpdate(owner,sid,did);
 assert.equal(h.saved.get(job.id).phase,'upload');assert.equal(digest(h.saved.get(job.id).original),digest(h.api.files));
 await h.engine.run(job,owner);assert.equal(job.phase,'complete');assert.equal(entry(h.api.dep).url,url);assert.equal(h.api.dep.deploymentId,did);
 assert.ok(h.api.files.some(f=>f.name==='TeacherCustom'));assert.deepEqual(h.api.properties,properties);assert.deepEqual(h.api.driveData,data);
 assert.equal(h.api.calls.filter(c=>c[0]==='create-deployment').length,0);assert.equal(h.api.calls.filter(c=>c[0]==='project').length,0);
 assert.ok(!JSON.stringify(publicJob(job)).includes('function'));assert.ok(!JSON.stringify(publicJob(job)).includes(properties.secret));
});
test('完整備份寫入失敗時，雲端完全不變',async()=>{const h=harness();h.engine.store.put=async()=>{throw Error('disk full');};await assert.rejects(h.engine.newUpdate(owner,sid,did),/disk full/);assert.equal(h.api.calls.length,0);});
test('尚未完成的私人安裝不能走一般更新，原初始化入口與部署保持不變',async()=>{
 const h=harness();h.api.files=bootstrapFiles(bundle.files,{account:owner,scriptId:sid,id:'pending-install',receiptName:'pending receipt'});h.api.versionsMap.set(1,structuredClone(h.api.files));
 const before=digest(h.api.files),deployment=structuredClone(h.api.dep);
 await assert.rejects(h.engine.newUpdate(owner,sid,did),/首次安裝階段/);
 assert.equal(digest(h.api.files),before);assert.deepEqual(h.api.dep,deployment);assert.equal(h.api.calls.length,0);assert.equal(h.saved.size,0);
});
test('移除版本回退能力，保留更新前加密備份及更新後的作品',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did);await h.engine.run(job,owner);
 h.api.driveData.posts.push({text:'更新後的新作品'});
 assert.equal(typeof h.engine.rollback,'undefined');assert.equal(job.phase,'complete');
 assert.equal(h.api.dep.deploymentConfig.versionNumber,job.newVersion);
 assert.equal(digest(h.saved.get(job.id).original),digest(original));assert.equal(h.api.driveData.posts.length,2);
});
test('其他帳號不能接續或更新教師工作',async()=>{const h=harness(),job=await h.engine.newUpdate(owner,sid,did);await assert.rejects(h.engine.run(job,{...owner,sub:'student'}),/原教師/);h.api.metadata.owners[0].me=false;await assert.rejects(h.engine.newUpdate(owner,sid,did),/擁有者/);assert.equal(h.api.calls.length,0);});
test('未發布草稿與其他人同時修改，會停止而非覆寫',async()=>{const h=harness();h.api.files[0].source+='draft';await assert.rejects(h.engine.newUpdate(owner,sid,did),/尚未發布/);h.api.files=structuredClone(original);const job=await h.engine.newUpdate(owner,sid,did);h.api.files[0].source+='concurrent';await assert.rejects(h.engine.run(job,owner),/其他視窗/);assert.equal(h.api.calls.length,0);});
test('上傳後斷線重試不重複寫入；部署仍指向原版直到驗證完成',async()=>{const h=harness(),job=await h.engine.newUpdate(owner,sid,did),put=h.api.putContent.bind(h.api);let once=true;h.api.putContent=async(...a)=>{await put(...a);if(once){once=false;throw Error('network lost');}};await assert.rejects(h.engine.run(job,owner),/network lost/);assert.equal(h.api.dep.deploymentConfig.versionNumber,1);await h.engine.run(job,owner);assert.equal(job.phase,'complete');assert.equal(h.api.calls.filter(c=>c[0]==='put').length,1);});
test('版本與發布回應丟失後，重試先核對既有結果',async()=>{const h=harness(),job=await h.engine.newUpdate(owner,sid,did),version=h.api.createVersion.bind(h.api),update=h.api.updateDeployment.bind(h.api);let once=true;h.api.createVersion=async(...a)=>{const r=await version(...a);if(once){once=false;throw Error('lost version');}return r;};await assert.rejects(h.engine.run(job,owner),/lost version/);let twice=true;h.api.updateDeployment=async(...a)=>{const r=await update(...a);if(twice){twice=false;throw Error('lost deployment');}return r;};await assert.rejects(h.engine.run(job,owner),/lost deployment/);await h.engine.run(job,owner);assert.equal(job.phase,'complete');assert.equal(h.api.calls.filter(c=>c[0]==='version').length,1);assert.equal(h.api.calls.filter(c=>c[0]==='update-deployment').length,1);});
test('即使保留舊工作，仍拒絕用較舊的程式包降版',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did);await h.engine.run(job,owner);
 h.api.files[0].source+='new-work';const before=digest(h.api.files);
 h.engine.bundle={...bundle,version:'0.2.1'};
 await assert.rejects(h.engine.newUpdate(owner,sid,did),/版本較新/);
 assert.equal(h.api.dep.deploymentConfig.versionNumber,job.newVersion);assert.equal(digest(h.api.files),before);
});
test('Google 部署 GET 延遲會自動重讀，直到新版與權限確認；不重送部署更新',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did),old=structuredClone(h.api.dep),get=h.api.deployment.bind(h.api);let stale=0,waits=0;
 h.engine.wait=async()=>{waits++;};h.api.deployment=async()=>h.api.dep.deploymentConfig.versionNumber!==1&&stale++<3?structuredClone(old):get();
 await h.engine.run(job,owner);assert.equal(job.phase,'complete');assert.equal(waits,3);assert.equal(h.api.calls.filter(c=>c[0]==='update-deployment').length,1);
});
test('同步等待有上限，且不把第三方改動當成延遲略過',async()=>{
 const h=harness(),job=await h.engine.newUpdate(owner,sid,did),old=structuredClone(h.api.dep);let reads=0,waits=0;
 h.engine.wait=async()=>{waits++;};job.newVersion=2;h.api.deployment=async()=>{reads++;return structuredClone(old);};
 await assert.rejects(h.engine.confirmedDeployment(job,2,'ANYONE_ANONYMOUS'),/仍在同步/);assert.equal(reads,16);assert.equal(waits,15);
 old.deploymentConfig.versionNumber=99;await assert.rejects(h.engine.confirmedDeployment(job,2,'ANYONE_ANONYMOUS'),/其他操作/);assert.equal(waits,15);
});
test('非 MyPad、暫存設定、明文秘密均不發布',async()=>{for(const extra of [{name:'Setup',type:'SERVER_JS',source:'secret'},{name:'Other',type:'SERVER_JS',source:"const secret='GOCSPX-FICTIONAL_SECRET_FOR_TEST';"}]){const h=harness();h.api.files.push(extra);h.api.versionsMap.set(1,structuredClone(h.api.files));await assert.rejects(h.engine.newUpdate(owner,sid,did));assert.equal(h.api.calls.length,0);}const h=harness();h.api.files.find(f=>f.name==='Code').source='unrelated';await assert.rejects(h.engine.newUpdate(owner,sid,did),/辨識/);});
test('缺少 Google 授權範圍時先停止，不擴張既有正式權限',async()=>{const h=harness(),mf=h.api.files.find(f=>f.name==='appsscript');const value=JSON.parse(mf.source);value.oauthScopes=[];mf.source=JSON.stringify(value);h.api.versionsMap.set(1,structuredClone(h.api.files));await assert.rejects(h.engine.newUpdate(owner,sid,did),/額外 Google 授權/);assert.equal(h.api.calls.length,0);});
test('首次安裝完整流程：私人部署、加密設定、授權回條、同網址正式發布與移除入口',async()=>{
 const h=harness(),job=await h.engine.newInstall(owner);await h.engine.run(job,owner);assert.equal(job.phase,'google-settings');assert.equal(entry(h.api.dep).entryPointConfig.access,'MYSELF');
 const client={client_id:'123-test.apps.googleusercontent.com',client_secret:'FICTIONAL_SECRET',redirect_uris:[url]};await h.engine.configure(job,client);assert.ok(!JSON.stringify(job.configuredBootstrap).includes(client.client_secret));
 const secretKey=job.bootstrapKey;await h.engine.run(job,owner);assert.equal(job.phase,'awaiting-google');assert.equal(h.opened[0],url+'#'+secretKey);
 await h.engine.run(job,owner);assert.equal(job.phase,'awaiting-google');
 h.api.receipts=[{owners:[{me:true}],description:JSON.stringify({jobId:job.id,nonce:job.receiptNonce,scriptId:sid,webAppUrl:url,configSaved:true,driveReadBack:true,independentFolder:true})}];
 await h.engine.run(job,owner);assert.equal(job.phase,'complete');assert.equal(h.api.dep.deploymentId,did);assert.equal(entry(h.api.dep).url,url);assert.equal(entry(h.api.dep).entryPointConfig.access,'ANYONE_ANONYMOUS');
 assert.ok(!h.api.files.find(f=>f.name==='Code').source.includes('completeMyPadCloudInstall'));assert.equal(job.bootstrapKey,undefined);assert.equal(job.configuredBootstrap,undefined);assert.equal(h.opened.at(-1),url);
});
test('回條錯誤、不完整或其他工作，不會公開新部署',async()=>{const h=harness(),job=await h.engine.newInstall(owner);await h.engine.run(job,owner);await h.engine.configure(job,{client_id:'x.apps.googleusercontent.com',client_secret:'TEST',redirect_uris:[url]});await h.engine.run(job,owner);h.api.receipts=[{owners:[{me:true}],description:JSON.stringify({jobId:job.id,nonce:'wrong',scriptId:sid,webAppUrl:url,configSaved:true,driveReadBack:true,independentFolder:true})}];await h.engine.run(job,owner);assert.equal(job.phase,'awaiting-google');assert.equal(entry(h.api.dep).entryPointConfig.access,'MYSELF');});
test('建立專案回應遺失可找回原專案，不重複建立',async()=>{const h=harness(),job=await h.engine.newInstall(owner),create=h.api.createProject.bind(h.api);h.api.createProject=async(...a)=>{await create(...a);throw Error('lost');};await assert.rejects(h.engine.run(job,owner),/lost/);await h.engine.run(job,owner);assert.equal(job.phase,'google-settings');assert.equal(h.api.calls.filter(c=>c[0]==='project').length,1);});
test('明確 403 失敗可在完成 Google 設定後重試',async()=>{const h=harness(),job=await h.engine.newInstall(owner),create=h.api.createProject.bind(h.api);h.api.createProject=async()=>{throw new GoogleError(403);};await assert.rejects(h.engine.run(job,owner));assert.equal(job.projectRequested,false);h.api.createProject=create;await h.engine.run(job,owner);assert.equal(job.phase,'google-settings');});
test('未知建立結果尚未找到時，不能因重試建立第二個專案',async()=>{const h=harness(),job=await h.engine.newInstall(owner);h.api.createProject=async()=>{h.api.calls.push(['project']);throw Error('unknown');};await assert.rejects(h.engine.run(job,owner));await assert.rejects(h.engine.run(job,owner),/不會重複建立/);assert.equal(h.api.calls.length,1);});
test('公開工作摘要不含權杖、機密設定、安裝金鑰或原始碼',()=>{const result=publicJob({id:'x',account:owner,bootstrapKey:'KEY',envelope:{data:'SECRET'},original:[{source:'SOURCE'}],tokens:{access_token:'TOKEN'}});for(const x of ['KEY','SECRET','SOURCE','TOKEN'])assert.ok(!JSON.stringify(result).includes(x));});
test('OAuth JSON 類型與 URI 嚴格核對，錯誤不回顯秘密',async()=>{const value={client_id:'123-test.apps.googleusercontent.com',client_secret:'DO_NOT_ECHO',redirect_uris:[url]};assert.equal(parseClient(JSON.stringify({installed:value}),'installed').client_id,value.client_id);assert.throws(()=>parseClient(JSON.stringify({web:value}),'installed'),e=>!e.message.includes('DO_NOT_ECHO'));const h=harness(),job=await h.engine.newInstall(owner);await h.engine.run(job,owner);await assert.rejects(h.engine.configure(job,{...value,redirect_uris:['https://evil.test']}),/重新導向/);});
test('加密安裝 payload 可由瀏覽器相容 AES-GCM 還原，密文不可直接取得秘密',()=>{const payload={clientSecret:'PRIVATE_TEST'},sealed=seal(payload),bytes=Buffer.from(sealed.envelope.data,'base64');assert.ok(!JSON.stringify(sealed.envelope).includes(payload.clientSecret));const cipher=createDecipheriv('aes-256-gcm',Buffer.from(sealed.key,'base64url'),Buffer.from(sealed.envelope.iv,'base64'));cipher.setAuthTag(bytes.subarray(-16));assert.deepEqual(JSON.parse(Buffer.concat([cipher.update(bytes.subarray(0,-16)),cipher.final()])),payload);});
test('安裝 RPC 拒絕不同帳號，僅寫入無秘密的回條',()=>{const job={id:'job',account:owner,scriptId:sid,receiptName:'receipt'},files=bootstrapFiles(bundle.files,job),source=files.find(f=>f.name==='Code').source;let actor='student@example.test',receipt;const properties=new Map([['MYPAD_ROOT_ID','root']]);const ctx=vm.createContext({Session:{getActiveUser:()=>({getEmail:()=>actor}),getEffectiveUser:()=>({getEmail:()=>owner.email})},ScriptApp:{getScriptId:()=>sid},PropertiesService:{getScriptProperties:()=>({getProperty:k=>properties.get(k),setProperty:(k,v)=>properties.set(k,v)})},makeDriveFile_:v=>{receipt=v;return{id:'receiptId'};}});vm.runInContext(source,ctx);vm.runInContext('setupMyPadFromWizard_ = function(){return {configSaved:true,driveReadBack:true,independentFolder:true};}',ctx);const payload={jobId:'job',receiptNonce:'random-proof',config:{email:owner.email,scriptId:sid,webAppUrl:url,clientSecret:'NEVER_IN_RECEIPT'}};assert.throws(()=>ctx.completeMyPadCloudInstall(payload),/教師帳號/);actor=owner.email;ctx.completeMyPadCloudInstall(payload);assert.ok(receipt);assert.ok(!JSON.stringify(receipt).includes('NEVER_IN_RECEIPT'));assert.equal(JSON.parse(receipt.description).nonce,'random-proof');});
test('專案網址與 API 目的地限制',async()=>{assert.equal(scriptId('https://script.google.com/home/projects/'+sid+'/edit'),sid);assert.throws(()=>scriptId('https://evil.test/'+sid));const api=new Google(async()=> 'NEVER_LOG_TOKEN',async(url,options)=>{assert.match(url,/^https:\/\/script.googleapis.com\/v1\//);assert.equal(options.headers.Authorization,'Bearer NEVER_LOG_TOKEN');return{ok:false,status:403,json:async()=>({error:{message:'NEVER_LOG_TOKEN',status:'PERMISSION_DENIED'}})};});await assert.rejects(api.content(sid),e=>!e.message.includes('NEVER_LOG_TOKEN'));await assert.rejects(api.request('evil','x'),/不允許/);});

test('一般更新不會把較新的正式看板降版',async()=>{const h=harness();h.api.files=h.api.files.map(f=>({...f,source:f.source.replace("VERSION:'0.2.71'","VERSION:'9.0.0'")}));await assert.rejects(h.engine.newUpdate(owner,sid,did),/版本較新/);assert.equal(h.api.calls.length,0);});
