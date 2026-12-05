import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {VERSION,STEP_NAMES,projectNumber,newState,safeState,restoreState,webUrl,scriptId,credentials,entryFor,configFor,setupSource,parseReport,reportMatches,stepError} from '../installer/core.js';
import {startWizard} from '../installer/client.js';
import {TEACHER_FILES,teacherArchive} from '../tools/teacher-package.mjs';
import {unzipSync,strFromU8} from 'fflate';
import {createHash} from 'node:crypto';
const secret='GOCSPX-synthetic-install-secret',picker='AIzaSyntheticPickerKey_1234567890';
function state(){return{...newState('a'.repeat(32)),email:'teacher@example.test',scriptUrl:'https://script.google.com/home/projects/SCRIPT_TEST/edit',webAppUrl:'https://script.google.com/macros/s/TEST/exec',cloudProjectId:'mypad-test',clientId:'123456789012-test.apps.googleusercontent.com',projectNumber:'123456789012'};}
function server(){const h=harness();h.ctx.ScriptApp.getScriptId=()=>'SCRIPT_TEST';h.ctx.ScriptApp.getService=()=>({getUrl:()=>state().webAppUrl});h.ctx.Drive.Files.get=id=>{assert.ok(h.files.has(id));return{id,permissions:h.fileMetadata.get(id)?.permissions};};h.logs=[];h.ctx.console.log=x=>h.logs.push(x);return h;}
const secrets={clientSecret:secret,pickerKey:picker};
function report(){return server().ctx.setupMyPadFromWizard_(configFor(state(),secrets));}
function ui(t,saved){const win=new Window({url:'http://localhost/START.html'});win.document.write(readFileSync(new URL('../installer/START.html',import.meta.url),'utf8'));if(saved)win.localStorage.setItem('mypad-install-v1',JSON.stringify(saved));const app=startWizard(win.document,win),$=id=>win.document.getElementById(id);t.after(()=>win.close());return{app,win,$,input(id,value){$(id).value=value;$(id).dispatchEvent(new win.Event('input'));},check(k,value=true){const el=win.document.querySelector('[data-check="'+k+'"]');el.checked=value;el.dispatchEvent(new win.Event('change'));}};}

test('installer accepts only official editor/production URLs and normalizes Workspace routes',()=>{
 assert.equal(scriptId('https://script.google.com/u/2/home/projects/SCRIPT_TEST/settings'),'SCRIPT_TEST');
 assert.equal(webUrl('https://script.google.com/a/macros/school.example/s/TEST/exec'),state().webAppUrl);
 assert.equal(webUrl('https://script.google.com/a/school.example/macros/s/TEST/exec'),state().webAppUrl);
 for(const x of ['https://evil.test/macros/s/TEST/exec','javascript:alert(1)','https://script.google.com/macros/s/TEST/dev',state().webAppUrl+'?board=secret',state().webAppUrl+'#login=secret'])assert.throws(()=>webUrl(x));
 for(const x of [state().webAppUrl,'https://script.google.com.evil.test/home/projects/S/edit'])assert.throws(()=>scriptId(x));
});
test('OAuth JSON import rejects desktop clients and redirect mismatch without trusting other fields',()=>{
 const web={client_id:state().clientId,client_secret:secret,project_id:'mypad-test',redirect_uris:[entryFor(state()).callback]};
 assert.equal(credentials(JSON.stringify({web}),entryFor(state()).callback).clientSecret,secret);
 assert.throws(()=>credentials(JSON.stringify({installed:web}),state().webAppUrl),/網頁應用程式/);
 assert.throws(()=>credentials(JSON.stringify({web:{...web,redirect_uris:['https://evil.test']}}),state().webAppUrl),/不同/);
});
test('progress export/import strictly strips credentials, generated code and unrecognized report fields',()=>{
 const r={...report(),clientSecret:secret,unknown:picker},s={...state(),report:r,clientSecret:secret,pickerKey:picker,setupSource:secret,checks:{...state().checks,private:secret}};
 const text=JSON.stringify(safeState(s));assert.ok(!text.includes(secret));assert.ok(!text.includes(picker));assert.ok(!text.includes('setupSource'));
 const restored=restoreState(text);assert.ok(reportMatches(restored.report,restored));assert.equal(stepError(1,restored,{}),'');assert.equal(stepError(2,restored,{}),'');
 assert.throws(()=>restoreState('{"schema":1,"version":"bad"}'));
});
test('configuration rejects mismatched Picker project and supports deferral without a key',()=>{
 const s=state();s.projectNumber='123456999999';assert.throws(()=>configFor(s,secrets),/相符/);s.pickerEnabled=false;assert.ok(!configFor(s,{clientSecret:secret}).pickerKey);
 assert.throws(()=>configFor(state(),{}),/密鑰/);
});
test('generated configuration executes against the packaged server and never logs secrets',()=>{
 const h=server(),source=setupSource(state(),secrets);vm.runInContext(source,h.ctx);h.ctx.runMyPadSetup();
 assert.equal(h.properties.get('GOOGLE_CLIENT_SECRET'),secret);assert.equal(h.properties.get('GOOGLE_PICKER_API_KEY'),picker);
 const logged=h.logs.find(x=>x.startsWith('MYPAD_SETUP_REPORT:'));assert.ok(logged);assert.ok(reportMatches(parseReport(logged,state()),state()));
 assert.ok(!JSON.stringify(h.logs).includes(secret));assert.ok(!JSON.stringify(h.logs).includes(picker));
 assert.match(source,/function runMyPadSetup\(/);
});
test('installer refuses anonymous/student/wrong owner/wrong project/wrong deployment before initializing',()=>{
 for(const kind of ['anonymous','student','email','owner','script','deployment','nonce']){const h=server(),c=configFor(state(),secrets);
  if(kind==='anonymous')h.setActive('');if(kind==='student')h.setActive('student@example.test');if(kind==='email')c.email='different@example.test';if(kind==='owner')h.properties.set('MYPAD_OWNER_SUB','another');if(kind==='script')c.scriptId='OTHER';if(kind==='deployment')c.webAppUrl='https://script.google.com/macros/s/OTHER/exec';if(kind==='nonce')c.nonce='x'.repeat(32);
  assert.throws(()=>h.ctx.setupMyPadFromWizard_(c));assert.equal(h.files.size,0);assert.equal(h.properties.has('GOOGLE_CLIENT_SECRET'),false);
 }
});

test('runnable setup entry rejects non-teacher callers before creating files or saving credentials',()=>{
 for(const email of ['', 'student@example.test', 'other-teacher@example.test']){
  const h=server();vm.runInContext(setupSource(state(),secrets),h.ctx);h.setActive(email);
  assert.throws(()=>h.ctx.runMyPadSetup(),/指定老師/);
  assert.equal(h.files.size,0);assert.equal(h.properties.has('GOOGLE_CLIENT_SECRET'),false);
  assert.ok(!h.logs.some(l=>l.startsWith('MYPAD_SETUP_REPORT:')));
 }
});
test('installer retry preserves board bytes, folder/file IDs and existing properties',()=>{
 const h=server(),c=configFor(state(),secrets);h.ctx.setupMyPadFromWizard_(c);const snapshot=[...h.files.entries()],owner=h.properties.get('MYPAD_OWNER_SUB');h.properties.set('UNRELATED','keep');
 h.ctx.setupMyPadFromWizard_(c);assert.deepEqual([...h.files.entries()],snapshot);assert.equal(h.properties.get('UNRELATED'),'keep');assert.equal(h.properties.get('MYPAD_OWNER_SUB'),owner);
 assert.throws(()=>h.ctx.setupMyPadFromWizard_({...c,clientSecret:'different-secret'}),/覆寫/);assert.equal(h.properties.get('GOOGLE_CLIENT_SECRET'),secret);assert.deepEqual([...h.files.entries()],snapshot);
});
test('failed Drive hierarchy or advanced-service read never reports success or saves login settings',()=>{
 for(const kind of ['folder','advanced']){const h=server();h.ctx.initializeMyPad();if(kind==='folder'){const id=h.properties.get('MYPAD_DATA_ID');h.fileMetadata.get(id).parents=['wrong'];}else h.ctx.Drive.Files.get=()=>{throw Error('Drive API disabled');};
  assert.throws(()=>h.ctx.setupMyPadFromWizard_(configFor(state(),secrets)));assert.equal(h.properties.has('GOOGLE_CLIENT_SECRET'),false);assert.ok(!h.logs.some(l=>l.startsWith('MYPAD_SETUP_REPORT:')));
 }
});
test('lost property-save acknowledgement can be retried without duplicating Drive data',()=>{
 const h=server();h.ctx.initializeMyPad();const files=[...h.files],p=h.ctx.PropertiesService.getScriptProperties(),orig=p.setProperties.bind(p);let first=true;
 p.setProperties=v=>{orig(v);if(first){first=false;throw Error('lost acknowledgement');}};
 assert.throws(()=>h.ctx.setupMyPadFromWizard_(configFor(state(),secrets)));assert.ok(!h.logs.some(l=>l.startsWith('MYPAD_SETUP_REPORT:')));
 h.ctx.setupMyPadFromWizard_(configFor(state(),secrets));assert.deepEqual([...h.files],files);
});

test('school domain default visibility does not expose newly initialized Drive data',()=>{
 const h=server();h.domainDefaultVisibility=true;h.ctx.setupMyPadFromWizard_(configFor(state(),secrets));
 assert.equal(h.files.size,3);
 for(const meta of h.fileMetadata.values())assert.deepEqual(meta.permissions,[{type:'user',role:'owner'}]);
 assert.ok(h.logs.some(l=>l.startsWith('MYPAD_SETUP_REPORT:')));
});

test('installer refuses existing shared or unverifiable storage without changing files or credentials',()=>{
 for(const target of ['root','folder','data'])for(const permissions of [[{type:'user',role:'owner'},{type:'domain',role:'reader'}],[{type:'user',role:'owner'},{type:'user',role:'writer'}],undefined]){
  const h=server();h.ctx.initializeMyPad();const board=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID'))),id=target==='root'?h.properties.get('MYPAD_ROOT_ID'):target==='folder'?board.storage.folderId:h.properties.get('MYPAD_DATA_ID');
  h.fileMetadata.get(id).permissions=permissions;const before=[...h.files];
  assert.throws(()=>h.ctx.setupMyPadFromWizard_(configFor(state(),secrets)),/並非私人/);
  assert.equal(h.properties.has('GOOGLE_CLIENT_SECRET'),false);assert.deepEqual([...h.files],before);assert.ok(!h.logs.some(l=>l.startsWith('MYPAD_SETUP_REPORT:')));
  h.fileMetadata.get(id).permissions=[{type:'user',role:'owner'}];h.ctx.setupMyPadFromWizard_(configFor(state(),secrets));assert.deepEqual([...h.files],before);
 }
});
test('server recognizes school deployment URLs and preserves old Picker settings when skip is requested',()=>{
 const h=server();h.ctx.ScriptApp.getService=()=>({getUrl:()=> 'https://script.google.com/a/macros/school.example/s/TEST/exec'});h.ctx.setupMyPadFromWizard_(configFor(state(),secrets));
 const c=configFor({...state(),pickerEnabled:false},secrets);assert.throws(()=>h.ctx.setupMyPadFromWizard_(c),/已設定/);assert.equal(h.properties.get('GOOGLE_PICKER_API_KEY'),picker);
});

function deploymentProbe(h,{runtime=state().webAppUrl,status=200,body,fail=false}={}){
 const fetch=h.ctx.UrlFetchApp.fetch;
 h.ctx.ContentService={MimeType:{JSON:'application/json'},createTextOutput:text=>({text,setMimeType(){return this;}})};
 h.ctx.ScriptApp.getService=()=>({getUrl:()=> 'https://script.google.com/a/school.example/macros/s/DIFFERENT_HEAD_ID/dev'});
 h.ctx.UrlFetchApp.fetch=(url,options)=>{
  if(!url.startsWith('https://script.google.com/'))return fetch(url,options);
  assert.deepEqual(JSON.parse(JSON.stringify(options)),{muteHttpExceptions:true,followRedirects:true});
  const query=Object.fromEntries(new URL(url).searchParams);assert.deepEqual(Object.keys(query),['mypadInstallCheck']);
  assert.match(query.mypadInstallCheck,/^[a-f0-9]{64}$/);
  if(fail)throw Error('temporary service failure');
  const original=h.ctx.ScriptApp.getService;
  h.ctx.ScriptApp.getService=()=>({getUrl:()=>runtime});
  try{const result=h.ctx.doGet({parameter:query});return{getResponseCode:()=>status,getContentText:()=>body??result.text};}
  finally{h.ctx.ScriptApp.getService=original;}
 };
}
test('editor dev URL verifies production through a short-lived proof without sending credentials',()=>{
 for(const runtime of [state().webAppUrl,'https://script.google.com/a/school.example/macros/s/TEST/exec','https://script.google.com/a/macros/school.example/s/TEST/exec']){
  const h=server();deploymentProbe(h,{runtime});h.ctx.setupMyPadFromWizard_(configFor(state(),secrets));
  assert.equal(h.properties.get('GOOGLE_CLIENT_SECRET'),secret);
  assert.ok(![...h.cache.keys()].some(k=>k.startsWith('installer-probe:')));
  assert.ok(!JSON.stringify(h.logs).includes(secret));
 }
});
test('deployment proof rejects another project/deployment, old code and failed requests before data changes',()=>{
 for(const options of [{runtime:'https://script.google.com/macros/s/OTHER/exec'},{runtime:'https://script.google.com/macros/s/HEAD/dev'},{body:'{"proof":"wrong-project"}'},{body:'<html>old deployment</html>'},{status:403},{fail:true}]){
  const h=server();deploymentProbe(h,options);assert.throws(()=>h.ctx.setupMyPadFromWizard_(configFor(state(),secrets)),/正式部署/);
  assert.equal(h.files.size,0);assert.equal(h.properties.size,0);assert.equal(h.logs.length,0);
  assert.ok(![...h.cache.keys()].some(k=>k.startsWith('installer-probe:')));
 }
});
test('public installation probe discloses only a temporary matching proof, never storage or credentials',()=>{
 const h=server();deploymentProbe(h);h.ctx.ScriptApp.getService=()=>({getUrl:()=>state().webAppUrl});
 const challenge='b'.repeat(64),key='installer-probe:'+challenge;
 for(const record of [null,{url:state().webAppUrl,proof:'transient',expires:Date.now()-1},{url:'https://script.google.com/macros/s/OTHER/exec',proof:'transient',expires:Date.now()+60000}]){
  if(record)h.cache.set(key,JSON.stringify(record));else h.cache.delete(key);
  assert.deepEqual(JSON.parse(h.ctx.doGet({parameter:{mypadInstallCheck:challenge}}).text),{proof:''});
 }
 h.cache.set(key,JSON.stringify({url:state().webAppUrl,proof:'transient',expires:Date.now()+60000}));
 assert.deepEqual(JSON.parse(h.ctx.doGet({parameter:{mypadInstallCheck:challenge}}).text),{proof:'transient'});
 for(const bad of ['', 'bad', '../'+challenge])assert.deepEqual(JSON.parse(h.ctx.doGet({parameter:{mypadInstallCheck:bad}}).text),{proof:''});
 assert.equal(h.files.size,0);assert.equal(h.properties.size,0);
});
test('optional reports still reject mismatched project/configuration without becoming a completion gate',()=>{
 const r=report();for(const field of ['nonce','email','scriptId','clientId','webAppUrl','pickerAppId'])assert.throws(()=>parseReport(JSON.stringify({...r,[field]:'other'}),state()));
 assert.throws(()=>parseReport(JSON.stringify({...r,driveReadBack:false}),state()));
 assert.equal(stepError(3,state(),{}),'');
});
test('four-step defaults require inputs, not manual confirmation or live tests',t=>{
 const u=ui(t);assert.equal(STEP_NAMES.length,4);assert.equal(u.win.document.querySelectorAll('[data-check],input[type=checkbox]').length,0);assert.equal(u.app.getState().pickerEnabled,true);
 u.$('next').click();assert.equal(u.app.getState().step,0);assert.match(u.$('message').textContent,/信箱/);
 for(const id of ['email','scriptUrl','webAppUrl'])u.input(id,state()[id]);u.$('next').click();assert.equal(u.app.getState().step,1);
 u.input('clientId',state().clientId);u.input('clientSecret',secret);assert.equal(u.$('projectNumber').value,state().projectNumber);u.$('next').click();assert.equal(u.app.getState().step,2);
 u.input('pickerKey',picker);u.$('next').click();assert.equal(u.app.getState().step,3);
 assert.match(u.$('setupCode').value,/runMyPadSetup/);assert.equal(u.$('setupDetails').open,false);assert.equal(u.$('openBoard').href,entryFor(state()).app);
 assert.equal(u.app.getState().report,null);assert.doesNotMatch(u.$('finalStatus').textContent,/已通過|已完成/);
});
test('setup initializes Drive itself; normal path does not require report entry and strips secrets on opening',async t=>{
 const u=ui(t,{...state(),step:3});u.input('clientSecret',secret);u.input('pickerKey',picker);
 let copied='';Object.defineProperty(u.win.navigator,'clipboard',{value:{writeText:async text=>{copied=text;}}});await u.$('copySetup').onclick();
 assert.match(copied,/function runMyPadSetup/);const h=server();vm.runInContext(copied,h.ctx);h.ctx.runMyPadSetup();assert.equal(h.files.size,3);assert.equal(h.properties.get('GOOGLE_CLIENT_SECRET'),secret);
 u.$('openBoard').onclick({preventDefault(){throw Error('should not block opening');}});assert.equal(u.app.getSecrets().clientSecret,'');assert.equal(u.$('setupCode').value,'');assert.equal(u.app.getState().report,null);
 const persisted=u.win.localStorage.getItem('mypad-install-v1');assert.ok(!persisted.includes(secret));assert.ok(!persisted.includes(picker));
 const resumed=ui(t,JSON.parse(persisted));assert.equal(resumed.app.getState().step,3);assert.equal(resumed.$('openBoard').href,entryFor(state()).app);assert.equal(resumed.app.getSecrets().pickerKey,'');
});
test('OAuth import derives Cloud and numeric project fields and does not persist credentials',async t=>{
 const u=ui(t,{...state(),step:1,projectNumber:'old'}),json=JSON.stringify({web:{client_id:state().clientId,client_secret:secret,project_id:'mypad-test',redirect_uris:[entryFor(state()).callback]}});
 Object.defineProperty(u.$('oauthFile'),'files',{configurable:true,value:[{size:json.length,text:async()=>json}]});await u.$('oauthFile').onchange();
 assert.equal(u.app.getState().projectNumber,'123456789012');assert.equal(u.app.getState().cloudProjectId,'mypad-test');assert.equal(u.app.getSecrets().clientSecret,secret);assert.match(u.$('credentialStatus').textContent,/自動帶入/);
 const persisted=u.win.localStorage.getItem('mypad-install-v1');assert.ok(!persisted.includes(secret));assert.ok(!persisted.includes('clientSecret'));
 const resumed=ui(t,JSON.parse(persisted));assert.equal(resumed.app.getState().clientId,state().clientId);assert.equal(resumed.app.getSecrets().clientSecret,'');assert.match(resumed.$('credentialStatus').textContent,/重新匯入/);
 u.input('clientId','987654321012-next.apps.googleusercontent.com');assert.equal(u.app.getState().projectNumber,'987654321012');assert.equal(projectNumber('bad'), '');
});
test('OAuth imports cannot race a reset, changed board or newer import',async t=>{
 for(const action of ['reset','board','newer']){
  const u=ui(t,state());let release;
  const json=JSON.stringify({web:{client_id:state().clientId,client_secret:secret,redirect_uris:[entryFor(state()).callback]}});
  Object.defineProperty(u.$('oauthFile'),'files',{configurable:true,value:[{size:json.length,text:()=>new Promise(r=>release=r)}]});const pending=u.$('oauthFile').onchange();
  if(action==='reset')u.$('confirmReset').onclick();else if(action==='board')u.input('webAppUrl','https://script.google.com/macros/s/OTHER/exec');else u.input('clientSecret','new-secret');
  release(json);await pending;assert.equal(u.app.getSecrets().clientSecret,action==='newer'?'new-secret':'');
 }
});
test('old eight-step progress migrates without losing URLs or trusting old checkboxes',()=>{
 for(let i=0;i<8;i++){
  const old={...state(),schema:1,version:'0.2.48',step:i,checks:{teacherLogin:true,savedPost:true},clientSecret:secret,pickerKey:picker};const migrated=restoreState(JSON.stringify(old));
  assert.equal(migrated.step,[0,0,0,0,1,1,1,1][i]);assert.equal(migrated.version,VERSION);assert.equal(migrated.webAppUrl,state().webAppUrl);assert.equal(migrated.checks,undefined);assert.ok(!JSON.stringify(migrated).includes(secret));
 }
 const r={...report(),version:'0.2.48'},restored=restoreState(JSON.stringify({...state(),schema:1,version:'0.2.48',step:7,report:r}));assert.equal(restored.report,null);assert.equal(restored.step,1);assert.match(stepError(1,restored,{}),/密鑰/);
});
test('optional diagnostics auto-read matching reports and never claim teacher/student live tests',t=>{
 const u=ui(t,{...state(),step:3});u.input('reportInput',JSON.stringify(report()));assert.ok(u.app.getState().report);assert.equal(u.$('folderLink').hidden,false);assert.equal(u.$('reportInput').value,'');
 const previous=u.app.getState().report;u.input('reportInput',JSON.stringify({...previous,scriptId:'OTHER'}));assert.match(u.$('reportStatus').textContent,/不同/);assert.deepEqual(u.app.getState().report,previous);
 u.input('clientSecret','changed-secret');assert.equal(u.app.getState().report,null);u.input('reportInput',JSON.stringify(previous));assert.match(u.$('reportStatus').textContent,/不同/);assert.equal(u.app.getState().report,null);
});
test('exported records accurately distinguish settings-only from saved server configuration',async t=>{
 for(const hasReport of [false,true]){
  const u=ui(t,{...state(),step:3,report:hasReport?report():null});let blob;u.win.URL.createObjectURL=b=>{blob=b;return'blob:test';};u.win.URL.revokeObjectURL=()=>{};
  u.$('downloadRecord').click();const text=await blob.text(),r=JSON.parse(text);assert.equal(r.credentialsIncluded,false);assert.equal(r.liveLoginVerified,false);assert.equal(r.studentTestVerified,false);
  assert.equal(r.evidence,hasReport?'server-config-and-drive-report':'settings-only-no-server-report');assert.ok(!text.includes(secret));assert.ok(!text.includes(picker));
 }
});
test('credential clearing and canceled reset preserve progress; clipboard denial offers manual copy',async t=>{
 const u=ui(t,{...state(),step:3});u.input('clientSecret',secret);u.input('pickerKey',picker);u.$('clearSecrets').click();assert.equal(u.app.getSecrets().clientSecret,'');assert.equal(u.$('setupCode').value,'');
 u.$('reset').click();u.$('cancelReset').click();assert.equal(u.app.getState().email,state().email);
 Object.defineProperty(u.win.navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied');}}});u.$('code').value='synthetic source';await u.win.document.querySelector('[data-copy="code"]').onclick();assert.equal(u.$('copyFallback').value,'synthetic source');assert.ok(u.$('copyDialog').open);u.$('closeCopy').click();assert.equal(u.$('copyFallback').value,'');
});
test('skip Picker preserves private Drive setup and does not require an API key',t=>{
 const u=ui(t,{...state(),step:2});u.input('clientSecret',secret);u.$('pickerMode').value='later';u.$('pickerMode').dispatchEvent(new u.win.Event('change'));u.$('next').click();assert.equal(u.app.getState().step,3);assert.equal(u.app.getState().pickerEnabled,false);
 const h=server();vm.runInContext(u.$('setupCode').value,h.ctx);h.ctx.runMyPadSetup();assert.equal(h.files.size,3);assert.equal(h.properties.has('GOOGLE_PICKER_API_KEY'),false);
});
test('unavailable local storage remains usable and announces downloadable progress',t=>{
 const u=ui(t);Object.defineProperty(u.win,'localStorage',{configurable:true,get(){throw Error('blocked');}});for(const id of ['email','scriptUrl','webAppUrl'])u.input(id,state()[id]);u.$('next').click();assert.equal(u.app.getState().step,1);assert.match(u.$('saveStatus').textContent,/下載進度/);
});
test('automatic URL normalization and links cannot navigate to untrusted hosts',t=>{
 const u=ui(t,state());u.input('webAppUrl','https://script.google.com/a/school.example/macros/s/TEST/exec');u.$('webAppUrl').dispatchEvent(new u.win.Event('blur'));assert.equal(u.$('webAppUrl').value,state().webAppUrl);assert.equal(u.$('redirectValue').textContent,entryFor(state()).callback);
 u.input('webAppUrl','https://evil.test/exec');assert.equal(u.$('openBoard').hasAttribute('href'),false);let prevented=false;u.$('openBoard').onclick({preventDefault(){prevented=true;}});assert.equal(prevented,true);
});
test('packaged START is self-contained and its three copy payloads exactly match deployment files',()=>{
 const w=new Window({settings:{disableJavaScriptEvaluation:true}});w.document.write(readFileSync(new URL('../dist/START.html',import.meta.url),'utf8'));
 for(const [id,file] of [['code','Code.gs'],['page','Index.html'],['manifest','appsscript.json']])assert.equal(w.document.getElementById(id).value,readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'));
 assert.equal(w.document.querySelectorAll('script[src],link[rel=stylesheet]').length,0);assert.match(w.document.querySelector('meta[http-equiv="Content-Security-Policy"]').content,/connect-src 'none'/);w.close();
});
test('teacher archive excludes stale/private files and validates entry integrity',()=>{
 const files=Object.fromEntries(Object.keys(TEACHER_FILES).map(n=>[n,Buffer.from('synthetic '+n)]));
 for(const name of ['credentials.json','Setup.gs','DEPLOYMENT-REPORT.json','../private.json'])assert.throws(()=>teacherArchive(VERSION,{...files,[name]:Buffer.from('private')}),/unexpected/);
 const packed=teacherArchive(VERSION,files),entries=unzipSync(packed),prefix='MyPad-v'+VERSION+'/';const sums=strFromU8(entries[prefix+'SHA256SUMS.txt']);assert.equal(Object.keys(entries).length,Object.keys(files).length+1);
 for(const [n,b] of Object.entries(files)){assert.deepEqual(Buffer.from(entries[prefix+n]),b);assert.ok(sums.includes(createHash('sha256').update(b).digest('hex')+'  '+n));}
 assert.ok(!Object.values(TEACHER_FILES).some(n=>n.includes('DEPLOYMENT-')||n.includes('LIVE-REPORT')||n.startsWith('artifacts/')));
});
