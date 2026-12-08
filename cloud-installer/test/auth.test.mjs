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
