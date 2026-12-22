// 用 WebKit 跑打包的 Index.html 及隔離 Apps Script 伺服器。只替換平台、Drive 與 Google 身分供應者。
// 從頁面產生的 QR 像素解碼，不共用教師 Cookie，也不向真實登入站送出請求。
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webkit,devices} from 'playwright-core';
import jsQR from 'jsqr';
import {harness} from './harness.mjs';

const model = process.env.MYPAD_IPHONE || "iPhone 15";
test('iPhone Safari · 指定看板 QR、Google 取消與彈窗備援、回跳、錯碼、投稿及重載 '+model, { timeout: 60000 }, async t => {
 const h=harness(); h.init();
 const teacher=h.session('teacher');
 const course=h.ctx.copyBoard(teacher,{operationId:'a'.repeat(64),title:'掃碼指定看板',baseVersion:h.ctx.getBoard(teacher).value.version}).value;
 const app=readFileSync('dist/Index.html','utf8').replace('<body>', '<body data-board="'+course.boardId+'">');
 const browser=await webkit.launch(); t.after(()=>browser.close());
 const errors=[];
 async function session(asTeacher=false) {
   const ctx=await browser.newContext(devices[model]);
   ctx.setDefaultTimeout(8500);
   await ctx.route('**/*',r=>{
     const url=new URL(r.request().url());
     if(url.origin===new URL(course.url).origin && url.searchParams.get('board')===course.boardId)
       return r.fulfill({contentType:'text/html; charset=utf-8',body:app});
     if(url.origin==='https://accounts.google.com') return r.fulfill({contentType:'text/html',body:'<h1>Simulated provider</h1>'});
     return r.abort();
   });
   await ctx.exposeFunction('simulateRPC',(method,args)=>{
     assert.equal(method,'boardRpc');assert.equal(args[0],course.boardId);
     return JSON.parse(JSON.stringify(h.ctx.boardRpc(...args)));
   });
   await ctx.addInitScript(token=>{
     if(token) sessionStorage.setItem('mypad:session',JSON.stringify({token,identity:{sub:'teacher'}}));
     window.google={script:{
       url:{getLocation:fn=>fn({hash:location.hash.slice(1)})},
       history:{replace:(_s,_params,hash)=>history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''))},
       run:{withSuccessHandler(ok){return {withFailureHandler(fail){return new Proxy({},{get:(_,key)=>(...args)=>window.simulateRPC(key,args).then(ok,fail)})}}}}
     }};
   },asTeacher?teacher:null);
   const page=await ctx.newPage();
   page.on('pageerror',e=>{errors.push(e.message);t.diagnostic(e.message.slice(0,140))});
   return page;
 }
 const instructor=await session(true);
 await instructor.goto(course.url);
 await instructor.tap('#menuButton');
 await instructor.tap('#classAccessButton');
 await instructor.waitForSelector('#downloadQRImage:enabled');
 const {pixels,w,hgt}=await instructor.locator('#qrCanvas').evaluate(c=>({
   pixels:Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data),w:c.width,hgt:c.height
 }));
 const url=jsQR(Uint8ClampedArray.from(pixels),w,hgt)?.data;
 assert.equal(url,course.url);
 const student=await session();
 await student.goto(url);
 await student.locator('#loginButton').waitFor();
 assert.ok(await student.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const pending=student.context().waitForEvent('page');
 await student.tap('#loginButton');
 const popup=await pending; await popup.waitForURL('https://accounts.google.com/**');await popup.close();
 assert.equal(await student.isVisible('#board'),false);
 await student.evaluate(()=>{window.open=()=>null});
 await student.tap('#loginButton');
 await student.locator('#loginPopupLink').waitFor();
 const retry=student.context().waitForEvent('page');
 await student.tap('#loginPopupLink');
 const google=await retry;await google.waitForURL('https://accounts.google.com/**');
 const params=new URL(google.url()).searchParams;
 const now=Math.floor(Date.now()/1000);
 h.postExchange=()=>({id_token:h.sign({iss:'https://accounts.google.com',aud:'test.apps.googleusercontent.com',sub:'student',email:'student@example.test',email_verified:true,iat:now,exp:now+3600,nonce:params.get('nonce')})});
 const response=h.ctx.doGet({parameter:{state:params.get('state'),code:'simulated'}});
 const handoff=response.text.match(/#login=([a-f0-9]{64})/);
 assert.ok(handoff && response.text.includes(course.boardId));
 await google.goto(url+handoff[0]);
 await google.locator('#joinPanel').waitFor();
 assert.equal(new URL(google.url()).hash,'');
 await google.fill('#joinCode',course.joinCode==='000000'?'000001':'000000');
 await google.tap('#joinForm button');await google.waitForSelector('#joinForm button:enabled');
 assert.ok(await google.isVisible('#joinPanel'));
 await google.waitForSelector('#joinPanel #boardFeedback.error:visible');
 await google.fill('#joinCode',course.joinCode);
 await google.tap('#joinForm button');
 await google.waitForSelector('#board:visible');
 assert.equal(await google.innerText('#boardTitle'),course.title);
 await google.tap('#newPostButton');await google.fill('#postTitle','iPhone 測試投稿');
 await google.fill('#postBody','隔離教室');await google.tap('#submitButton');
 await google.getByRole('heading',{name:'iPhone 測試投稿'}).waitFor();
 await google.reload();await google.getByRole('heading',{name:'iPhone 測試投稿'}).waitFor();
 assert.equal(h.ctx.getBoard(teacher).value.posts.length,0);
 assert.deepEqual(errors,[]);
});
