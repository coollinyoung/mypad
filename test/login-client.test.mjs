import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {setupLogin} from '../src/login-client.js';
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};}
const tick=()=>new Promise(r=>setImmediate(r));
function fixture(overrides={}){
 const window=new Window(),document=window.document;
 document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];
 const $=id=>document.getElementById(id),s={token:null,pending:null,calls:[],errors:[],message:null,navigations:[],launches:0,cancelled:0};
 s.api=async(name,...args)=>{s.calls.push([name,...args]);return name==='beginLogin'?{url:'https://accounts.google.com/o/oauth2/v2/auth?state=synthetic'}:{token:'session',identity:{sub:'teacher'}};};
 s.ui=setupLogin({document,launch:()=>{s.launches++;return{navigate:url=>s.navigations.push(url),cancel:()=>s.cancelled++};},api:(...a)=>s.api(...a),pending:{get:()=>s.pending,set:v=>s.pending=v,clear:()=>s.pending=null},id:()=>'verifier',digest:async()=> 'challenge',now:()=>1000,target:()=> 'activity',hasSession:()=>!!s.token,accept:r=>s.token=r.token,afterLogin:async()=>{},tell:m=>s.message=m,handle:e=>s.errors.push(e),...overrides});
 s.$=$;s.visible=id=>!!$(id)&&!$(id).closest('[hidden]');s.actions=()=>['loginButton','authLink'].filter(s.visible);return s;
}
test('one click reserves login synchronously and navigates after the API without another action',async()=>{
 const s=fixture();assert.deepEqual(s.actions(),[]);assert.equal(s.visible('loginLoading'),true);
 s.ui.showLogin();assert.deepEqual(s.actions(),['loginButton']);
 const request=deferred();s.api=()=>request.promise;const preparing=s.ui.begin();
 assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.$('loginButton').disabled,true);assert.equal(s.launches,1);
 await s.ui.begin();request.resolve({url:'https://accounts.google.com/test'});await preparing;
 assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.launches,1);assert.deepEqual(s.navigations,['https://accounts.google.com/test']);assert.equal(s.$('authLink'),null);
});
test('authentication hides all login controls before board read finishes',async()=>{
 const board=deferred(),s=fixture({afterLogin:()=>board.promise});s.ui.showLogin();await s.ui.begin();
 s.$('handoffCode').value='test-code';s.$('loginFallback').open=true;
 const completion=s.ui.finish(' test-code ');await tick();
 assert.equal(s.token,'session');assert.deepEqual(s.actions(),[]);assert.equal(s.visible('loginPanel'),false);
 assert.equal(s.message,'');assert.equal(s.$('authLink'),null);assert.equal(s.$('handoffCode').value,'');assert.equal(s.$('loginFallback').open,false);
 assert.deepEqual(s.calls.at(-1),['finishLogin','test-code','verifier']);board.resolve();await completion;
});
test('saved session restoration stays hidden and logout returns one fresh action',async()=>{
 const s=fixture();s.token='restored';s.ui.signedIn();assert.deepEqual(s.actions(),[]);assert.equal(s.visible('loginLoading'),false);
 await s.ui.begin();assert.equal(s.calls.length,0);
 s.token=null;s.ui.reset();assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.$('authLink'),null);assert.equal(s.pending,null);
});
test('failed begin and expired handoff allow retry without a stale continuation',async()=>{
 const s=fixture();s.ui.showLogin();s.api=async()=>{throw Error('offline');};await s.ui.begin();assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.$('loginButton').disabled,false);
 s.pending={verifier:'expired',at:-900000};await s.ui.finish('old');assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.errors.length,2);assert.equal(s.$('authLink'),null);
});
test('logout invalidates an in-flight begin result',async()=>{
 const s=fixture(),request=deferred();s.ui.showLogin();s.api=()=>request.promise;const work=s.ui.begin();await tick();s.ui.reset();request.resolve({url:'https://accounts.google.com/stale'});await work;
 assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.$('authLink'),null);assert.equal(s.navigations.length,0);assert.equal(s.cancelled,1);
});
test('logout invalidates an in-flight authentication result',async()=>{
 const s=fixture(),request=deferred();s.ui.showLogin();await s.ui.begin();s.api=()=>request.promise;const work=s.ui.finish('one-use');s.ui.reset();request.resolve({token:'late-session'});await work;
 assert.equal(s.token,null);assert.deepEqual(s.actions(),['loginButton']);
});
test('duplicate completion is ignored and board-read failure does not show login again',async()=>{
 const request=deferred(),s=fixture({afterLogin:async()=>{throw Error('board temporarily unavailable');}});s.ui.showLogin();await s.ui.begin();let calls=0;s.api=()=>{calls++;return request.promise;};const work=s.ui.finish('one-use');await s.ui.finish('one-use');assert.equal(calls,1);
 request.resolve({token:'session'});await work;assert.equal(s.token,'session');assert.deepEqual(s.actions(),[]);assert.equal(s.errors.at(-1).message,'board temporarily unavailable');
});
test('a missing deployment disables login without displaying continuation',()=>{
 const s=fixture();s.ui.unavailable();assert.deepEqual(s.actions(),['loginButton']);assert.equal(s.$('loginButton').disabled,true);assert.equal(s.launches,0);assert.equal(s.visible('loginLoading'),false);
});

test('QR destination is passed at sign-in without sending a return URL', async () => {
  for (const landing of ['home', 'board']) {
    const s = fixture({landing});
    s.ui.showLogin();
    await s.ui.begin();
    assert.deepEqual(s.calls[0], ['beginLogin', 'challenge', landing]);
  }
});
