// Google 直接入口的安裝、轉換與登入回跳回歸；Google/Drive 使用隔離模擬服務。
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {harness} from './harness.mjs';
import {newState,entryFor,configFor,credentials,restoreState,googleOnlyUpgradeSource,reportMatches} from '../installer/core.js';
import {entryURLs} from '../hosted-entry/routing.js';
import {canonicalURL,embedCode} from '../src/share-data.js';
import {TEACHER_FILES} from '../tools/teacher-package.mjs';
const sha=s=>createHash('sha256').update(s).digest('base64url');
const verifier='c'.repeat(64);
function setup(id='TEACHER_A'){
 const s={...newState('a'.repeat(32)),email:'teacher@example.test',scriptUrl:'https://script.google.com/home/projects/SCRIPT/edit',webAppUrl:'https://script.google.com/macros/s/'+id+'/exec',clientId:'123456789012-test.apps.googleusercontent.com',pickerEnabled:false};
 const h=harness();h.ctx.ScriptApp.getScriptId=()=>'SCRIPT';h.ctx.ScriptApp.getService=()=>({getUrl:()=>s.webAppUrl});h.ctx.Drive.Files.get=id=>({id,permissions:h.fileMetadata.get(id)?.permissions});
 const report=h.ctx.setupMyPadFromWizard_(configFor(s,{clientSecret:'synthetic-secret'}));return {h,s,report};
}
function decode(text){
 const q=QRCode.create(text,{errorCorrectionLevel:'M'}),size=(q.modules.size+8)*5,data=new Uint8ClampedArray(size*size*4).fill(255);
 for(let y=0;y<q.modules.size;y++)for(let x=0;x<q.modules.size;x++)if(q.modules.get(y,x))for(let j=0;j<5;j++)for(let i=0;i<5;i++){const p=(((y+4)*5+j)*size+(x+4)*5+i)*4;data[p]=data[p+1]=data[p+2]=0;}
 return jsQR(data,size,size)?.data;
}
test('new teachers receive their own exec login, shares and decodable QR with no external host',()=>{
 for(const id of ['TEACHER_A','TEACHER_B']){
  const {h,s,report}=setup(id),token=h.session('teacher');
  assert.equal(h.ctx.hostedEntry_(),null);assert.equal(h.properties.get('MYPAD_ENTRY_MODE'),'google');assert.equal(h.properties.has('MYPAD_PUBLIC_APP_URL'),false);assert.ok(reportMatches(report,s));
  const url=h.ctx.getShareInfo(token).value.url;
  assert.equal(url,s.webAppUrl+'?view=board');assert.equal(decode(url),url);
  const board='b'.repeat(64),copy=h.ctx.boardURL_(board),clean=canonicalURL(copy+'&authuser=1&token=private#login=private');
  assert.equal(clean,s.webAppUrl+'?board='+board);assert.equal(decode(clean),clean);assert.ok(embedCode(copy).includes(s.webAppUrl));
  const page=h.ctx.doGet({parameter:{view:'home'}}).text;
  assert.ok(page.includes('data-home-url="'+s.webAppUrl+'?view=home"'));assert.ok(!page.includes('請使用新的看板入口登入'));
 }
 assert.ok(!Object.keys(TEACHER_FILES).some(p=>p.startsWith('hosted-entry/')));
});
test('direct OAuth binds exact exec callback, PKCE, identity and home route; handoff is single-use',()=>{
 for(const sub of ['teacher','student']){
  const {h,s}=setup(),start=h.ctx.beginLogin(sha(verifier),'home'),params=new URL(start.value.url).searchParams;
  assert.equal(params.get('redirect_uri'),s.webAppUrl);
  h.postExchange=o=>{assert.equal(o.payload.redirect_uri,s.webAppUrl);assert.equal(sha(o.payload.code_verifier),params.get('code_challenge'));return{id_token:h.sign({iss:'https://accounts.google.com',aud:s.clientId,sub,email:sub+'@example.test',email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+600,nonce:params.get('nonce')})};};
  const page=h.ctx.doGet({parameter:{state:params.get('state'),code:'synthetic'}}).text;
  assert.ok(page.includes(s.webAppUrl+'?view=home#login='));const handoff=page.match(/#login=([a-f0-9]{64})/)[1];
  assert.equal(h.ctx.finishLogin(handoff,'d'.repeat(64)).ok,false);const finished=h.ctx.finishLogin(handoff,verifier);assert.equal(finished.ok,true);assert.equal(h.ctx.session_(finished.value.token).sub,sub);assert.equal(h.ctx.finishLogin(handoff,verifier).ok,false);
 }
});
test('legacy entry switches idempotently without changing any Drive bytes, metadata, identities or credentials',()=>{
 const {h,s}=setup(),old=entryURLs(s.webAppUrl);h.ctx.configureHostedEntry_(s.webAppUrl,old.app,old.callback);
 const files=[...h.files],meta=JSON.stringify([...h.fileMetadata]),props=[...h.properties].filter(([k])=>k!=='MYPAD_ENTRY_MODE'),token=h.session('teacher');
 vm.runInContext(googleOnlyUpgradeSource(s),h.ctx);h.ctx.runMyPadGoogleOnlyUpgrade();h.ctx.runMyPadGoogleOnlyUpgrade();
 assert.deepEqual([...h.files],files);assert.equal(JSON.stringify([...h.fileMetadata]),meta);assert.deepEqual([...h.properties].filter(([k])=>k!=='MYPAD_ENTRY_MODE'),props);
 assert.equal(h.ctx.getShareInfo(token).value.url,s.webAppUrl+'?view=board');assert.equal(h.ctx.hostedEntry_(),null);
 h.ctx.configureHostedEntry_(s.webAppUrl,old.app,old.callback);assert.equal(h.ctx.hostedEntry_().app,old.app);
});
test('entry migration rejects anonymous, student, other owner and different deployment before writes',()=>{
 for(const kind of ['anonymous','student','owner','deployment']){
  const {h,s}=setup();const files=[...h.files];
  if(kind==='anonymous')h.setActive('');if(kind==='student')h.setActive('student@example.test');if(kind==='owner')h.properties.set('MYPAD_OWNER_SUB','different');
  const props=[...h.properties];assert.throws(()=>h.ctx.configureGoogleOnlyEntry_(kind==='deployment'?s.webAppUrl.replace('TEACHER_A','OTHER'):s.webAppUrl));assert.deepEqual([...h.properties],props);assert.deepEqual([...h.files],files);
 }
});
test('new wizard rejects foreign callbacks and does not silently migrate a live legacy installation',()=>{
 const {h,s}=setup(),old=entryURLs(s.webAppUrl);h.ctx.configureHostedEntry_(s.webAppUrl,old.app,old.callback);const props=[...h.properties],files=[...h.files];
 assert.throws(()=>h.ctx.setupMyPadFromWizard_(configFor(s,{clientSecret:'synthetic-secret'})),/升級指引/);
 assert.deepEqual([...h.properties],props);assert.deepEqual([...h.files],files);
 for(const callback of [old.callback,s.webAppUrl+'?board=abc',s.webAppUrl.replace('TEACHER_A','OTHER')])assert.throws(()=>credentials(JSON.stringify({web:{client_id:s.clientId,client_secret:'synthetic',redirect_uris:[callback]}}),s.webAppUrl),/不同/);
});
test('all legacy wizard progress drops external entry and secrets and returns to callback setup',()=>{
 for(const version of ['0.2.50','0.2.58','0.2.59']){
  const {s}=setup(),restored=restoreState(JSON.stringify({...s,version,step:3,entryBase:'https://old.example/',clientSecret:'private',report:{configSaved:true}}));
  assert.equal(restored.step,1);assert.equal(restored.report,null);assert.deepEqual(entryFor(restored),{app:s.webAppUrl,callback:s.webAppUrl});assert.ok(!JSON.stringify(restored).includes('private'));assert.ok(!JSON.stringify(restored).includes('old.example'));
 }
});
