import test from 'node:test';
import assert from 'node:assert/strict';
import {createLoginDestination,openGoogleAuthorization} from '../src/login-navigation.js';
import {attachHost,protocol,googleLoginURL} from '../hosted-entry/core.js';
import {createHostedStorage} from '../src/hosted-storage.js';
const url='https://accounts.google.com/o/oauth2/v2/auth?state=test-state&prompt=select_account',nonce='a'.repeat(64),origin='https://n-test-script.googleusercontent.com';
test('optional authorization opens the prepared Google URL synchronously even when credentialless/noopener returns null',()=>{
 const calls=[],win={open:(...args)=>{calls.push(args);return null;}};
 assert.doesNotThrow(()=>openGoogleAuthorization(win,url));assert.deepEqual(calls,[[url,'_blank','noopener,noreferrer']]);
 assert.throws(()=>openGoogleAuthorization(win,'https://evil.test/'));assert.equal(calls.length,1);
});
function frame(){let handler;const navigations=[],sent=[],win={location:{assign:u=>navigations.push(u)},addEventListener:(_n,h)=>handler=h,removeEventListener(){}};win.parent=win;const child={parent:win,postMessage:d=>sent.push(d)},persistence={snapshot:()=>({}),healthy:()=>true,write:()=>true};attachHost(win,nonce,persistence);const send=(data,extra={})=>handler({source:child,origin,data:{channel:protocol,nonce,...data},...extra});return{win,child,persistence,navigations,sent,send};}
test('updated host navigates the top-level tab only after its bound child requests Google login',()=>{
 const h=frame();h.send({type:'login',id:1,url});assert.equal(h.navigations.length,0);
 h.send({type:'ready'});assert.equal(h.sent[0].loginNavigation,true);
 h.send({type:'login',id:1,url});assert.deepEqual(h.navigations,[url]);assert.deepEqual(h.sent.at(-1),{type:'ack',id:1,ok:true,channel:protocol,nonce});
});
test('navigation rejects other origins, wrong nonce, second source, non-Google URLs and failed storage',()=>{
 const h=frame();h.send({type:'ready'});
 h.send({type:'login',id:1,url},{origin:'https://evil.test'});h.send({type:'login',id:1,url,nonce:'b'.repeat(64)});h.send({type:'login',id:1,url},{source:{parent:h.win,postMessage(){}}});
 for(const value of ['https://evil.test/','javascript:alert(1)','https://accounts.google.com.evil.test/o/oauth2/v2/auth?prompt=select_account&state=x','https://user@accounts.google.com/o/oauth2/v2/auth?prompt=select_account&state=x','https://accounts.google.com/Logout?prompt=select_account&state=x',url+'#payload',url.replace('select_account','none')]){assert.throws(()=>googleLoginURL(value));h.send({type:'login',id:2,url:value});}
 h.persistence.healthy=()=>false;h.send({type:'login',id:3,url});assert.equal(h.navigations.length,0);assert.equal(h.sent.at(-1).ok,false);
});
test('hosted client uses acknowledged same-tab navigation and does not open a popup',async()=>{
 let handler;const sent=[],top={postMessage:d=>sent.push(d)},win={top,open:()=>assert.fail('must not open a popup'),addEventListener:(_n,h)=>handler=h,removeEventListener(){},setInterval:()=>1,clearInterval(){},setTimeout:()=>2,clearTimeout(){}};
 const host=createHostedStorage(win,'https://teacher.example',nonce),reply=data=>handler({source:top,origin:'https://teacher.example',data:{channel:protocol,nonce,...data}});
 assert.equal(host.canNavigateLogin,false);reply({type:'init',session:{},local:{},loginNavigation:true});await host.ready;
 const navigation=createLoginDestination(win,host).navigate(url),last=sent.at(-1);assert.equal(last.type,'login');assert.equal(last.url,url);reply({type:'ack',id:last.id,ok:true});await navigation;host.dispose();
});
test('direct Apps Script reserves one tab immediately and navigates it later without another click',()=>{
 const moves=[],tab={opener:{},document:{documentElement:{},body:{}},location:{replace:u=>moves.push(u)},close(){this.closed=true;}};let calls=0;
 const launch=createLoginDestination({open:(u,target)=>{calls++;assert.equal(u,'about:blank');assert.equal(target,'_blank');return tab;}},null);
 assert.equal(calls,1);assert.equal(tab.opener,null);assert.equal(tab.document.documentElement.lang,'zh-Hant');assert.equal(moves.length,0);
 launch.navigate(url);assert.deepEqual(moves,[url]);launch.cancel();assert.equal(tab.closed,undefined);
});
test('a blocked popup offers the verified Google URL for a direct tap',()=>{
 for(const open of [()=>null,()=>{throw new Error('popup blocked');}]){
  const links=[],launch=createLoginDestination({open},null,u=>links.push(u));
  assert.throws(()=>launch.navigate('https://untrusted.example/'));
  assert.equal(links.length,0);
  launch.navigate(url);
  assert.deepEqual(links,[url]);
 }
});
test('blocked or closed login tabs report failure, and cancellation closes only the preparation tab',()=>{
 assert.throws(()=>createLoginDestination({open:()=>null}),/未開啟/);
 const tab={document:{documentElement:{},body:{}},location:{replace:()=>assert.fail('closed tab')},close(){this.closed=true;}},launch=createLoginDestination({open:()=>tab});launch.cancel();assert.equal(tab.closed,true);assert.throws(()=>launch.navigate(url),/已關閉/);
});
