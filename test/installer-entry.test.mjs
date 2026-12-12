import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {harness} from './harness.mjs';
import {newState,entryFor as directEntryFor,configFor as directConfigFor,credentials,restoreState,reportMatches} from '../installer/core.js';
import {startWizard} from '../installer/client.js';
import {entryURLs,resolveEntry,configuredEntry,DEFAULT_ENTRY_BASE} from '../hosted-entry/routing.js';
import {createPersistence,frameURL,callbackURL} from '../hosted-entry/core.js';
import {canonicalURL,embedCode} from '../src/share-data.js';
const sha=s=>createHash('sha256').update(s).digest('base64url'),board='b'.repeat(64),verifier='c'.repeat(64);
const deployment=id=>'https://script.google.com/macros/s/'+id+'/exec';
function state(id='TEACHER_A'){return{...newState('a'.repeat(32)),email:'teacher@example.test',scriptUrl:'https://script.google.com/home/projects/SCRIPT/edit',webAppUrl:deployment(id),clientId:'123456789012-test.apps.googleusercontent.com',pickerEnabled:false};}
function entryFor(s){return entryURLs(s.webAppUrl,s.entryBase||DEFAULT_ENTRY_BASE);}
function configFor(s,secrets){const c=directConfigFor(s,secrets),e=entryFor(s);delete c.entryMode;return {...c,version:'0.2.59',publicAppUrl:e.app,oauthRedirectUrl:e.callback};}
function install(id){const s=state(id),h=harness();h.ctx.ScriptApp.getScriptId=()=>'SCRIPT';h.ctx.ScriptApp.getService=()=>({getUrl:()=>s.webAppUrl});h.ctx.Drive.Files.get=id=>({id,permissions:h.fileMetadata.get(id)?.permissions});const report=h.ctx.setupMyPadFromWizard_(configFor(s,{clientSecret:'synthetic-secret'}));return{h,s,report};}
function storage(){const m=new Map();return{get length(){return m.size;},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
function qrDecode(text){const q=QRCode.create(text,{errorCorrectionLevel:'M'}),size=(q.modules.size+8)*6,data=new Uint8ClampedArray(size*size*4).fill(255);for(let y=0;y<q.modules.size;y++)for(let x=0;x<q.modules.size;x++)if(q.modules.get(y,x))for(let j=0;j<6;j++)for(let i=0;i<6;i++){const p=(((y+4)*6+j)*size+(x+4)*6+i)*4;data[p]=data[p+1]=data[p+2]=0;}return jsQR(data,size,size)?.data;}

test('two independent installations automatically save their own login, share and QR destinations',()=>{
 const installs=['TEACHER_A','TEACHER_B'].map(install);
 for(const {h,s,report} of installs){
  const e=entryFor(s);assert.equal(h.properties.get('MYPAD_PUBLIC_APP_URL'),e.app);assert.equal(h.properties.get('MYPAD_OAUTH_REDIRECT_URL'),e.callback);assert.equal(report.entryConfigured,true);
  const token=h.session('teacher');
  const share=h.ctx.getShareInfo(token);assert.equal(share.ok,true);assert.equal(share.value.url,e.app+'&view=board');assert.equal(qrDecode(canonicalURL(share.value.url)),e.app+'&view=board');
  const copy=h.ctx.boardURL_(board),clean=canonicalURL(copy+'&authuser=1&token=private#login=private');
  assert.equal(clean,e.app+'&board='+board);assert.equal(qrDecode(clean),clean);assert.match(embedCode(copy),/deployment=/);assert.match(embedCode(copy),/board=/);
  const frame=new URL(frameURL(s.webAppUrl,copy,verifier));assert.equal(frame.searchParams.get('board'),board);assert.equal(frame.searchParams.has('deployment'),false);
 }
 assert.notEqual(installs[0].report.publicAppUrl,installs[1].report.publicAppUrl);
});

test('shared entry accepts only a single deployment ID and never an arbitrary server destination',()=>{
 const e=entryURLs(deployment('TEACHER_A'));
 assert.equal(resolveEntry(e.app).deploymentURL,deployment('TEACHER_A'));assert.equal(resolveEntry(e.callback+'&state='+verifier+'&code=one').appURL,e.app);
 for(const suffix of ['', '?deployment=', '?deployment=../OTHER', '?deployment=https://evil.test', '?deployment=A&deployment=B', '?deployment=A%2fB', '?deployment='+('a'.repeat(201))])assert.throws(()=>resolveEntry(DEFAULT_ENTRY_BASE+'app.html'+suffix));
 for(const base of ['http://evil.test/','https://user@evil.test/','https://evil.test/../','https://evil.test/?redirect=','https://evil.test/#'])assert.throws(()=>entryURLs(deployment('A'),base));
 assert.throws(()=>configuredEntry(e.app,e.callback,deployment('TEACHER_B')),/不相符/);
 assert.throws(()=>configuredEntry(e.app,e.callback+'&next=https://evil.test',deployment('TEACHER_A')));
 const root=entryURLs(deployment('A'),'https://school.example/');assert.equal(configuredEntry(root.app,root.callback,deployment('A')).origin,'https://school.example');
});

test('shared entry isolates teacher session and pending-login storage even in the same browser tab',()=>{
 const ss=storage(),ls=storage(),a=createPersistence(ss,ls,resolveEntry(entryURLs(deployment('A')).app).installation),b=createPersistence(ss,ls,resolveEntry(entryURLs(deployment('B')).app).installation);
 a.write('session','mypad:session','teacher-A-session');a.write('local','mypad:pending-login',JSON.stringify({verifier,at:Date.now()}));
 assert.deepEqual(b.snapshot('session'),{});assert.deepEqual(b.snapshot('local'),{});
 b.write('session','mypad:session','teacher-B-session');assert.equal(a.snapshot('session')['mypad:session'],'teacher-A-session');
});

test('OAuth imports must match the entire teacher-specific new callback, not legacy exec or another teacher',()=>{
 const e=entryFor(state()),web={client_id:state().clientId,client_secret:'synthetic-secret'};
 for(const uri of [state().webAppUrl,entryFor(state('TEACHER_B')).callback,e.callback.split('?')[0],e.callback+'&extra=1'])assert.throws(()=>credentials(JSON.stringify({web:{...web,redirect_uris:[uri]}}),e.callback),/不同/);
 assert.equal(credentials(JSON.stringify({web:{...web,redirect_uris:[state().webAppUrl,e.callback]}}),e.callback).clientId,web.client_id);
});

test('server blocks wrong-teacher URLs, missing entry and entry replacement before changing Drive data',()=>{
 for(const kind of ['other','missing','callback']){
  const h=harness(),s=state(),c=configFor(s,{clientSecret:'synthetic-secret'});h.ctx.ScriptApp.getScriptId=()=>'SCRIPT';h.ctx.ScriptApp.getService=()=>({getUrl:()=>s.webAppUrl});
  if(kind==='other'){const e=entryFor(state('TEACHER_B'));c.publicAppUrl=e.app;c.oauthRedirectUrl=e.callback;}
  if(kind==='missing'){delete c.publicAppUrl;delete c.oauthRedirectUrl;}if(kind==='callback')c.oauthRedirectUrl='https://evil.test/oauth.html';
  assert.throws(()=>h.ctx.setupMyPadFromWizard_(c));assert.equal(h.files.size,0);assert.equal(h.properties.size,0);
 }
 const {h,s}=install('TEACHER_A'),files=[...h.files],props=[...h.properties];const c=configFor({...s,entryBase:'https://school.example/mypad/'},{clientSecret:'synthetic-secret'});
 assert.throws(()=>h.ctx.setupMyPadFromWizard_(c),/覆寫/);assert.deepEqual([...h.files],files);assert.deepEqual([...h.properties],props);
});

test('shared callback preserves PKCE, exact redirect and copied board through the complete OAuth roundtrip',()=>{
 const {h,s}=install('TEACHER_A'),entry=entryFor(s),start=h.ctx.beginLogin(sha(verifier)),params=new URL(start.value.url).searchParams;
 assert.equal(params.get('redirect_uri'),entry.callback);const k='oauth:'+sha(params.get('state')),pending=JSON.parse(h.cache.get(k));pending.boardId=board;h.cache.set(k,JSON.stringify(pending));
 h.postExchange=o=>{assert.equal(o.payload.redirect_uri,entry.callback);assert.equal(sha(o.payload.code_verifier),params.get('code_challenge'));return{id_token:h.sign({iss:'https://accounts.google.com',aud:s.clientId,sub:'student',email:'student@example.test',email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+600,nonce:params.get('nonce')})};};
 const routed=new URL(callbackURL(resolveEntry(entry.callback).deploymentURL,entry.callback+'&state='+params.get('state')+'&code=synthetic-code'));
 const page=h.ctx.doGet({parameter:Object.fromEntries(routed.searchParams)}),handoff=page.text.match(/#login=([a-f0-9]{64})/)[1];
 assert.ok(page.text.includes(entry.app.replace(/&/g,'&amp;')+'&amp;board='+board+'&amp;view=home#login='));
 assert.equal(h.ctx.finishLogin(handoff,'d'.repeat(64)).ok,false);assert.equal(h.ctx.finishLogin(handoff,verifier).ok,true);assert.equal(h.ctx.finishLogin(handoff,verifier).ok,false);
 const legacy=h.ctx.doGet({parameter:{wordcloud:verifier}});assert.ok(legacy.text.includes('?deployment=TEACHER_A&amp;view=board&amp;wordcloud='+verifier));
});

test('installer links and generated settings follow a changed teacher deployment and survive a secret-free reload',async t=>{
 const w=new Window({url:'http://localhost/START.html'});t.after(()=>w.close());w.document.write(readFileSync(new URL('../installer/START.html',import.meta.url),'utf8'));w.localStorage.setItem('mypad-install-v1',JSON.stringify({...state(),step:3}));const app=startWizard(w.document,w),$=id=>w.document.getElementById(id);
 const input=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new w.Event('input'));};input('clientSecret','synthetic-secret');
 assert.equal($('redirectValue').textContent,directEntryFor(state()).callback);assert.equal($('openBoard').href,directEntryFor(state()).app);
 let copied='';Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async v=>copied=v}});await $('copyEntry').onclick();assert.equal(copied,directEntryFor(state()).app);
 input('webAppUrl',deployment('TEACHER_B'));assert.equal($('openBoard').href,directEntryFor(state('TEACHER_B')).app);assert.match($('setupCode').value,/TEACHER_B\/exec/);assert.doesNotMatch($('setupCode').value,/TEACHER_A/);
 const saved=w.localStorage.getItem('mypad-install-v1');assert.ok(!saved.includes('synthetic-secret'));const resumed=restoreState(saved);assert.equal(directEntryFor(resumed).app,directEntryFor(state('TEACHER_B')).app);assert.equal(resumed.step,3);
 assert.equal(app.getState().report,null);assert.equal(w.document.querySelectorAll('input[type=checkbox]').length,0);
});

test('v0.2.50 progress keeps teacher fields but returns to Google callback setup without trusting old reports',()=>{
 const s=state(),r=restoreState(JSON.stringify({...s,schema:2,version:'0.2.50',step:3,report:{configSaved:true},clientSecret:'do-not-keep',entryBase:'https://old.example/'}));
 assert.equal(r.webAppUrl,s.webAppUrl);assert.equal(r.clientId,s.clientId);assert.equal(r.step,1);assert.equal(r.report,null);assert.equal(r.entryBase,undefined);assert.ok(!JSON.stringify(r).includes('do-not-keep'));
});
