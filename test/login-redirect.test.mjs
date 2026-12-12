import test from 'node:test';
import assert from 'node:assert/strict';
import {finishLoginRedirect} from '../src/login-redirect.js';

function browser(url){
 const state={url:new URL(url),codes:[],replacements:0};
 state.script={url:{getLocation(callback){callback({hash:state.url.hash.slice(1)});}},history:{replace(_state,params,hash){
  state.replacements++;
  if(params!=null)state.url.search=new URLSearchParams(params).toString();
  state.url.hash=hash;
 }}};
 state.finish=()=>finishLoginRedirect(state.script,code=>state.codes.push(code));
 return state;
}
test('login cleanup preserves copied-board route and repeated parameters across reload',async()=>{
 const s=browser('https://example.test/exec?board=copy-id&embed=board&tag=a&tag=b#login=one-use&cloud=activity');
 await s.finish();assert.deepEqual(s.codes,['one-use']);
 assert.equal(s.url.href,'https://example.test/exec?board=copy-id&embed=board&tag=a&tag=b#cloud=activity');
 await s.finish();assert.deepEqual(s.codes,['one-use']);assert.equal(s.replacements,1);
 assert.equal(new URL(s.url.href).searchParams.get('board'),'copy-id');
});
test('root-board login removes only the login fragment',async()=>{
 const s=browser('https://example.test/exec#login=one-use');await s.finish();
 assert.equal(s.url.href,'https://example.test/exec');assert.deepEqual(s.codes,['one-use']);
});
test('normal navigation leaves route and fragment untouched',async()=>{
 const s=browser('https://example.test/exec?board=copy-id#cloud=activity');assert.equal(await s.finish(),false);
 assert.equal(s.replacements,0);assert.deepEqual(s.codes,[]);
});
test('a delayed account handoff takes precedence over restoring the previous session',async()=>{
 let receive;
 const s=browser('https://example.test/exec?board=course&view=home#login=fresh');
 s.script.url.getLocation=callback=>{receive=callback;};
 const result=s.finish();
 assert.deepEqual(s.codes,[]);
 receive({hash:'login=fresh'});
 assert.equal(await result,true);
 assert.deepEqual(s.codes,['fresh']);
 assert.equal(s.url.href,'https://example.test/exec?board=course&view=home');
});
test('an unavailable location API still permits account login',async()=>{
 const s=browser('https://example.test/exec');
 s.script.url.getLocation=()=>{throw Error('unavailable');};
 assert.equal(await s.finish(),false);
 assert.deepEqual(s.codes,[]);
});
test('history API failure does not prevent completing login',async()=>{
 const s=browser('https://example.test/exec?board=copy-id#login=one-use');
 s.script.history.replace=()=>{throw Error('unavailable');};await s.finish();
 assert.deepEqual(s.codes,['one-use']);assert.equal(s.url.searchParams.get('board'),'copy-id');
 assert.equal(await finishLoginRedirect(undefined,()=>assert.fail('no callback expected')),false);
});
