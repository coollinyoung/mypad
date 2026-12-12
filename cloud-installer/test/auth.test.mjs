import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {authorize,SCOPES} from '../lib/auth.mjs';

const client={client_id:'fictional.apps.googleusercontent.com',client_secret:'FICTIONAL_ONLY'};
const response=value=>({ok:true,json:async()=>value});
test('真正 loopback 回跳：PKCE、state、Host、身分與必要範圍核對',async()=>{
 let authorization;const calls=[];
 const result=await authorize(client,async address=>{
  authorization=new URL(address);
  const cb=new URL(authorization.searchParams.get('redirect_uri'));
  assert.equal(cb.hostname,'127.0.0.1');assert.equal(cb.pathname,'/oauth/callback');
  const bad=new URL(cb);bad.searchParams.set('state','not-the-state');bad.searchParams.set('code','fake');
  assert.equal((await fetch(bad)).status,400);
  bad.searchParams.set('state','漢'.repeat(64));assert.equal((await fetch(bad)).status,400);
  const invalidHost=await new Promise(resolve=>{
   const req=http.get(cb,{headers:{Host:'evil.test'}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});req.on('error',()=>resolve(0));
  });assert.equal(invalidHost,400);
  cb.searchParams.set('state',authorization.searchParams.get('state'));cb.searchParams.set('code','FAKE_CODE');
  const r=await fetch(cb);assert.equal(r.status,200);const text=await r.text();assert.match(text,/已連接 Google/);assert.ok(!text.includes('FAKE_ACCESS'));
 },{fetcher:async(url,options)=>{
  calls.push(url);
  if(url.includes('/token')){
   const params=options.body;assert.equal(params.get('code'),'FAKE_CODE');assert.equal(params.get('redirect_uri'),authorization.searchParams.get('redirect_uri'));
   assert.equal(createHash('sha256').update(params.get('code_verifier')).digest('base64url'),authorization.searchParams.get('code_challenge'));
   return response({access_token:'FAKE_ACCESS',refresh_token:'FAKE_REFRESH',scope:SCOPES.join(' '),expires_in:3600});
  }
  return response({sub:'teacher',email:'Teacher@Example.test',name:'教師',email_verified:true});
 }});
 assert.equal(result.account.email,'teacher@example.test');assert.equal(calls.length,2);
});
test('取消、缺少範圍或未驗證 Email 均不建立安裝器登入',async()=>{
 for(const failure of ['cancel','scope','identity']){
  const run=authorize(client,async address=>{const u=new URL(address),cb=new URL(u.searchParams.get('redirect_uri'));cb.searchParams.set('state',u.searchParams.get('state'));cb.searchParams.set(failure==='cancel'?'error':'code',failure==='cancel'?'access_denied':'fake');await fetch(cb);},{fetcher:async url=>url.includes('/token')?response({access_token:'FAKE',scope:failure==='scope'?'openid':SCOPES.join(' ')}):response({sub:'x',email:'x@example.test',email_verified:false})});
  await assert.rejects(run,failure==='cancel'?/取消/:failure==='scope'?/所需權限/:/已驗證/);
 }
});
test('逾時及瀏覽器開啟失敗會關閉本機登入服務',async()=>{
 let cb;
 await assert.rejects(authorize(client,async address=>{cb=new URL(address).searchParams.get('redirect_uri');},{timeoutMs:30}),/逾時/);
 await assert.rejects(fetch(cb));
 await assert.rejects(authorize(client,async()=>{throw Error('cannot open');}),/系統瀏覽器/);
});
test('關閉 Google 分頁後可立刻取消，舊回跳服務停止，重試可正常啟動',async()=>{
 for(let i=0;i<2;i++){
  const controller=new AbortController();let cb;
  await assert.rejects(authorize(client,async address=>{
   cb=new URL(address).searchParams.get('redirect_uri');controller.abort();
  },{signal:controller.signal}),/已取消登入/);
  await assert.rejects(fetch(cb));
 }
});
test('開始監聽前就取消，不開瀏覽器，不留下回跳服務',async()=>{
 const controller=new AbortController();let opened=false;controller.abort();
 await assert.rejects(authorize(client,async()=>{opened=true;},{signal:controller.signal}),/取消/);
 assert.equal(opened,false);
});
test('收到不符的 state 仍不交換憑證，老師可手動停止等待',async()=>{
 const controller=new AbortController();let status,count=0;
 await assert.rejects(authorize(client,async address=>{
  const cb=new URL(new URL(address).searchParams.get('redirect_uri'));
  cb.searchParams.set('state','incorrect');status=(await fetch(cb)).status;
  controller.abort();
 },{signal:controller.signal,fetcher:()=>{count++;}}),/已取消/);
 assert.equal(status,400);assert.equal(count,0);
});
for(const stage of ['token','identity'])test('取消會中止 '+stage+' 連線，遲到的回應不能完成登入',async()=>{
 const controller=new AbortController();let requested,aborted=false,late,callback,calls=0;
 const credentials=response({access_token:'FAKE',scope:SCOPES.join(' ')});
 const operation=authorize(client,async address=>{
   const u=new URL(address),cb=new URL(u.searchParams.get('redirect_uri'));
   cb.searchParams.set('code','TEST');cb.searchParams.set('state',u.searchParams.get('state'));
   callback=fetch(cb).catch(()=>null);
 },{signal:controller.signal,fetcher:async(_,options)=>{
   calls++;if(stage==='identity'&&calls===1)return credentials;
   options.signal.addEventListener('abort',()=>{aborted=true;});
   const wait=new Promise(resolve=>{late=resolve;});requested=true;
   controller.abort();return wait;
 }});
 await assert.rejects(operation,/取消/);assert(requested&&aborted);
 late(stage==='token'?credentials:response({sub:'late',email_verified:true,email:'late@example.test'}));
 await callback;await new Promise(r=>setImmediate(r));assert.equal(calls,stage==='token'?1:2);
});
test('網路失敗不把登入請求或原始錯誤內容帶到畫面',async()=>{
 await assert.rejects(authorize(client,async address=>{
  const u=new URL(address),cb=new URL(u.searchParams.get('redirect_uri'));
  cb.searchParams.set('state',u.searchParams.get('state'));cb.searchParams.set('code','FAKE');await fetch(cb);
 },{fetcher:async()=>{throw new TypeError('network error');}}),/檢查網路/);
});
