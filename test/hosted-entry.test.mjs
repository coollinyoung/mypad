import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {harness} from './harness.mjs';
import {frameURL,callbackURL,validWrite,createPersistence,attachHost,protocol} from '../hosted-entry/core.js';
import {createHostedStorage} from '../src/hosted-storage.js';
const app='https://teacher.example/mypad/app.html',callback='https://teacher.example/mypad/oauth.html',deploy='https://script.google.com/macros/s/TEST/exec',nonce='a'.repeat(64),board='b'.repeat(64),sha=s=>createHash('sha256').update(s).digest('base64url');
function storage(){const map=new Map();return{get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};}
test('hosted URLs preserve copied board, cloud and embeds but strip Google account and external redirect parameters',()=>{
 assert.equal(new URL(frameURL(deploy,app+'?view=home&vault=hostload',nonce)).searchParams.get('vault'),'hostload');
 const u=new URL(frameURL(deploy,app+'?board='+board+'&wordcloud='+nonce+'&embed=slides&autoplay=1&authuser=1&next=https://evil.test#login='+nonce,nonce));
 assert.equal(u.pathname,'/macros/s/TEST/exec');assert.equal(u.searchParams.get('board'),board);assert.equal(u.searchParams.get('wordcloud'),nonce);assert.equal(u.searchParams.get('entry'),'1');assert.equal(u.searchParams.get('embed'),'slides');assert.equal(u.searchParams.get('authuser'),null);assert.equal(u.searchParams.get('next'),null);assert.equal(u.hash,'#login='+nonce);
 assert.throws(()=>frameURL('https://evil.test',app,nonce));
 const c=new URL(callbackURL(deploy,callback+'?state='+nonce+'&code=test-code&authuser=1&redirect_uri=https://evil.test'));
 assert.deepEqual([...c.searchParams.keys()],['entryCallback','state','code']);
 assert.throws(()=>callbackURL(deploy,callback+'?state='+nonce+'&state='+board+'&code=x'));
 assert.throws(()=>callbackURL(deploy,callback+'?state='+nonce+'&code=x&error=denied'));
 assert.equal(new URL(callbackURL(deploy,callback+'?state='+nonce+'&error=access_denied')).searchParams.get('error'),'access_denied');
});
test('shell stores a session per tab and a short-lived verifier across callback tabs, never OAuth secrets',()=>{
 const session=storage(),local=storage(),p=createPersistence(session,local,'one'),q=createPersistence(storage(),local,'one');
 assert.equal(p.write('session','mypad:session','session-value'),true);assert.deepEqual(q.snapshot('session'),{});
 const pending=JSON.stringify({verifier:nonce,at:Date.now(),wordcloud:board});assert.equal(p.write('local','mypad:pending-login',pending),true);assert.equal(q.snapshot('local')['mypad:pending-login'],pending);
 assert.equal(p.write('local','client_secret','secret'),false);assert.equal(p.write('local','mypad:session','token'),false);
 assert.equal(p.write('local','mypad:pending-login',JSON.stringify({verifier:nonce,at:Date.now(),secret:'oops'})),false);
 assert.equal(validWrite('local','mypad:pending-login',JSON.stringify({verifier:nonce,at:Date.now()-600001})),false);
 assert.deepEqual(createPersistence(session,local,'other').snapshot('session'),{});
 const broken=createPersistence({...session,setItem(){throw Error('blocked');}},local,'one');broken.write('session','mypad:session','token');assert.equal(broken.healthy(),false);
});
test('shell rejects messages from other windows, origins and channels before sharing session',()=>{
 let handler;const win={addEventListener:(_n,h)=>handler=h,removeEventListener(){}},sent=[],source={parent:win,postMessage:(d,o)=>sent.push([d,o])};win.parent=win;
 const p=createPersistence(storage(),storage(),'one');p.write('session','mypad:session','private-session');
 attachHost(win,nonce,p);const event={source,origin:'https://n-test-script.googleusercontent.com',data:{channel:protocol,nonce,type:'ready'}};
 handler({...event,origin:'https://evil.test'});handler({...event,data:{...event.data,nonce:board}});handler({...event,source:{parent:null}});assert.equal(sent.length,0);
 handler(event);assert.equal(sent[0][0].session['mypad:session'],'private-session');assert.equal(sent[0][1],event.origin);
 handler({...event,source:{parent:win,postMessage:()=>assert.fail('second source')}});
 handler({...event,data:{...event.data,type:'write',area:'session',key:'mypad:session',value:'new-session'}});assert.equal(p.snapshot('session')['mypad:session'],'new-session');
});
test('child accepts persistence only from its configured shell, and waits for write acknowledgement',async()=>{
 let handler;const sent=[],top={postMessage:(d,o)=>sent.push([d,o])},win={top,addEventListener:(_n,h)=>handler=h,removeEventListener(){},setInterval:()=>1,clearInterval(){},setTimeout:()=>2,clearTimeout(){}};
 const child=createHostedStorage(win,'https://teacher.example',nonce),event={source:top,origin:'https://teacher.example',data:{channel:protocol,nonce,type:'init',session:{'mypad:session':'token'},local:{}}};
 handler({...event,origin:'https://evil.test'});assert.equal(child.get('session','mypad:session'),null);handler(event);await child.ready;assert.equal(child.get('session','mypad:session'),'token');
 child.set('local','mypad:pending-login','pending');const flushed=child.flush(),last=sent.at(-1)[0];assert.equal(last.type,'flush');handler({...event,data:{channel:protocol,nonce,type:'ack',id:last.id,ok:true}});await flushed;child.dispose();
});
test('hosted OAuth uses exact configured callback, preserves PKCE and board binding, and opens home',()=>{
 const h=harness();h.init();h.ctx.configureHostedEntry_(deploy,app,callback);
 const verifier='c'.repeat(64),start=h.ctx.beginLogin(sha(verifier)),params=new URL(start.value.url).searchParams;
 assert.equal(params.get('redirect_uri'),callback);assert.equal(params.get('prompt'),'select_account');
 const stateKey='oauth:'+sha(params.get('state')),entry=JSON.parse(h.cache.get(stateKey));entry.boardId=board;h.cache.set(stateKey,JSON.stringify(entry));
 h.postExchange=o=>{assert.equal(o.payload.redirect_uri,callback);assert.equal(sha(o.payload.code_verifier),params.get('code_challenge'));return{id_token:h.sign({iss:'https://accounts.google.com',aud:'test.apps.googleusercontent.com',sub:'student',email:'s@example.test',email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+600,nonce:params.get('nonce')})};};
 const page=h.ctx.doGet({parameter:{entryCallback:'1',state:params.get('state'),code:'google-code'}}),handoff=page.text.match(/#login=([a-f0-9]{64})/)[1];
 assert.ok(page.text.includes(app+'?board='+board+'&amp;view=home#login='));assert.equal(page.frameMode,'ALLOWALL');assert.equal(h.ctx.finishLogin(handoff,'d'.repeat(64)).ok,false);assert.equal(h.ctx.finishLogin(handoff,verifier).ok,true);assert.equal(h.ctx.finishLogin(handoff,verifier).ok,false);
 assert.equal(page.text.includes('test-secret'),false);
});
test('hosted entry requires valid nonce and configured origin; ordinary deployments keep existing behavior',()=>{
 const h=harness();h.init();assert.ok(h.ctx.doGet({parameter:{}}).text.includes('loginButton'));
 assert.throws(()=>h.ctx.configureHostedEntry_('https://script.google.com/macros/s/OTHER/exec',app,callback));
 assert.throws(()=>h.ctx.configureHostedEntry_(deploy,app,'https://evil.test/oauth.html'));
 h.ctx.configureHostedEntry_(deploy,app,callback);assert.ok(h.ctx.doGet({parameter:{}}).text.includes('開啟看板'));
 assert.ok(h.ctx.doGet({parameter:{view:'home',vault:'save'}}).text.includes('vault=save'));
 assert.ok(h.ctx.doGet({parameter:{entry:'1',entryNonce:nonce,view:'home',vault:'load'}}).text.includes('data-vault="load"'));
 assert.ok(!h.ctx.doGet({parameter:{view:'home',vault:'not-an-action'}}).text.includes('vault='));
 assert.ok(h.ctx.doGet({parameter:{entry:'1',entryNonce:'bad'}}).text.includes('入口尚未就緒'));
 const page=h.ctx.doGet({parameter:{entry:'1',entryNonce:nonce}});assert.equal(page.frameMode,'ALLOWALL');assert.ok(page.text.includes('data-entry-origin="https://teacher.example"'));assert.ok(page.text.includes('data-entry-nonce="'+nonce+'"'));
 h.setActive('student@example.test');assert.throws(()=>h.ctx.configureHostedEntry_(deploy,app,callback));
});
