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
test('login cleanup preserves copied-board route and repeated parameters across reload',()=>{
 const s=browser('https://example.test/exec?board=copy-id&embed=board&tag=a&tag=b#login=one-use&cloud=activity');
 s.finish();assert.deepEqual(s.codes,['one-use']);
 assert.equal(s.url.href,'https://example.test/exec?board=copy-id&embed=board&tag=a&tag=b#cloud=activity');
 s.finish();assert.deepEqual(s.codes,['one-use']);assert.equal(s.replacements,1);
 assert.equal(new URL(s.url.href).searchParams.get('board'),'copy-id');
});
test('root-board login removes only the login fragment',()=>{
 const s=browser('https://example.test/exec#login=one-use');s.finish();
 assert.equal(s.url.href,'https://example.test/exec');assert.deepEqual(s.codes,['one-use']);
});
test('normal navigation leaves route and fragment untouched',()=>{
 const s=browser('https://example.test/exec?board=copy-id#cloud=activity');s.finish();
 assert.equal(s.replacements,0);assert.deepEqual(s.codes,[]);
});
test('history API failure does not prevent completing login',()=>{
 const s=browser('https://example.test/exec?board=copy-id#login=one-use');
 s.script.history.replace=()=>{throw Error('unavailable');};s.finish();
 assert.deepEqual(s.codes,['one-use']);assert.equal(s.url.searchParams.get('board'),'copy-id');
 finishLoginRedirect(undefined,()=>assert.fail('no callback expected'));
});
