import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {harness} from './harness.mjs';
const sha=s=>createHash('sha256').update(s).digest('base64url');

test('Apps Script bundle runs without Node or browser globals; initialization is idempotent and owner-only',()=>{
 const h=harness();h.init();const count=h.files.size;h.ctx.initializeMyPad();assert.equal(h.files.size,count);h.setActive('');assert.throws(()=>h.ctx.initializeMyPad());
});
test('all public reading/writing requires a valid session; unpublished data stays private',()=>{
 const h=harness();h.init();assert.equal(h.ctx.getBoard('bad').error.code,'LOGIN_REQUIRED');const t=h.session();
 assert.equal(h.ctx.getBoard(t).error.code,'JOIN_REQUIRED');assert.equal(h.ctx.joinClass(t,'wrong').error.code,'JOIN_CODE');
 assert.equal(h.ctx.joinClass(t,h.properties.get('MYPAD_JOIN_CODE')).ok,true);
 const r=h.ctx.submitPost(t,{operationId:'operation_0000000001',title:'Title',body:'Body',sectionId:'share'});assert.equal(r.value.saved,true);
 const text=h.files.get(h.properties.get('MYPAD_DATA_ID'));assert.equal(JSON.parse(text).posts.length,1);
 assert.equal(h.ctx.moderatePost(t,r.value.id,'published').error.code,'FORBIDDEN');assert.equal(h.ctx.exportBoard(t).error.code,'FORBIDDEN');
});
test('uncertain Drive write is never reported as success and retry does not duplicate the saved post',()=>{
 const h=harness();h.init();const t=h.session();h.ctx.joinClass(t,h.properties.get('MYPAD_JOIN_CODE'));
 const input={operationId:'operation_0000000001',title:'Title',body:'Body',sectionId:'share'};h.failAfterWrite();assert.equal(h.ctx.submitPost(t,input).ok,false);
 assert.equal(h.ctx.submitPost(t,input).value.saved,true);assert.equal(JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID'))).posts.length,1);
});
test('OAuth callback validates nonce and signature; handoff is browser-bound and single-use',()=>{
 const h=harness();h.init();const verifier='b'.repeat(64),start=h.ctx.beginLogin(sha(verifier));assert.equal(start.ok,true);const params=new URL(start.value.url).searchParams;
 h.postExchange=o=>{assert.equal(o.payload.client_secret,'test-secret');assert.equal(sha(o.payload.code_verifier),params.get('code_challenge'));return{id_token:h.sign({iss:'https://accounts.google.com',aud:'test.apps.googleusercontent.com',sub:'student',email:'student@example.test',email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,nonce:params.get('nonce')})};};
 const page=h.ctx.doGet({parameter:{state:params.get('state'),code:'google-code'}});const handoff=page.text.match(/#login=([a-f0-9]{64})/)[1];
 assert.equal(h.ctx.finishLogin(handoff,'c'.repeat(64)).ok,false);const finish=h.ctx.finishLogin(handoff,verifier);assert.equal(finish.ok,true);assert.equal(finish.value.identity.sub,'student');
 assert.equal(h.ctx.finishLogin(handoff,verifier).ok,false);assert.equal(h.ctx.doGet({parameter:{state:params.get('state'),code:'google-code'}}).text.includes('逾時'),true);
 assert.equal(page.text.includes('test-secret'),false);assert.equal(page.text.includes('teacher-drive-token'),false);
});
