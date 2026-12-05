import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
const input=(baseRevision=1,operationId='rotate-code-operation-01')=>({baseRevision,operationId});
function setup(){const h=harness();h.init();h.token=h.session('teacher');h.properties.set('MYPAD_JOIN_CODE','123456');return h;}

test('code rotation is teacher-only and authenticates before any settings mutation',()=>{
 const h=setup(),before=JSON.stringify([...h.properties]);assert.equal(h.ctx.regenerateJoinCode('bad',input()).error.code,'LOGIN_REQUIRED');
 h.session('student');assert.equal(h.ctx.regenerateJoinCode(h.token,input()).error.code,'FORBIDDEN');assert.equal(JSON.stringify([...h.properties]),before);
});
test('rotation generates a different six-digit code and leaves the full board unchanged',()=>{
 const h=setup(),file=h.properties.get('MYPAD_DATA_ID'),before=h.files.get(file),values=['123456','000042'];h.ctx.newJoinCode_=()=>values.shift();
 const r=h.ctx.regenerateJoinCode(h.token,input());assert.equal(r.ok,true);assert.equal(r.value.saved,true);assert.equal(r.value.joinCode,'000042');assert.equal(r.value.joinCodeRevision,2);assert.equal(values.length,0);assert.equal(h.files.get(file),before);
 assert.equal(h.ctx.getBoard(h.token).value.joinCode,'000042');assert.equal(h.properties.get('MYPAD_JOIN_CODE'),'000042');
});
test('the old code stops admitting new members while existing members retain access',()=>{
 const h=setup();h.session('member');h.ctx.joinClass(h.token,'123456');h.session('teacher');const r=h.ctx.regenerateJoinCode(h.token,input());
 h.session('member');assert.equal(h.ctx.getBoard(h.token).ok,true);h.session('new-member');assert.equal(h.ctx.joinClass(h.token,'123456').error.code,'JOIN_CODE');assert.equal(h.ctx.joinClass(h.token,r.value.joinCode).ok,true);
});
test('same operation is idempotent, and replay of an earlier rotation returns the current code without rollback',()=>{
 const h=setup(),first=h.ctx.regenerateJoinCode(h.token,input()).value,state=h.properties.get('MYPAD_JOIN_CODE_STATE');
 assert.equal(h.ctx.regenerateJoinCode(h.token,input()).value.joinCode,first.joinCode);assert.equal(h.properties.get('MYPAD_JOIN_CODE_STATE'),state);
 const second=h.ctx.regenerateJoinCode(h.token,input(2,'rotate-code-operation-02')).value;
 const replay=h.ctx.regenerateJoinCode(h.token,input()).value;assert.equal(replay.joinCode,second.joinCode);assert.equal(replay.joinCodeRevision,3);
 assert.equal(h.ctx.regenerateJoinCode(h.token,input(3)).error.code,'OPERATION_CONFLICT');
});
test('a stale window cannot rotate a code changed in another window',()=>{
 const h=setup();h.ctx.regenerateJoinCode(h.token,input());const saved=h.properties.get('MYPAD_JOIN_CODE_STATE');
 assert.equal(h.ctx.regenerateJoinCode(h.token,input(1,'rotate-code-other-tab1')).error.code,'JOIN_CODE_CONFLICT');assert.equal(h.properties.get('MYPAD_JOIN_CODE_STATE'),saved);
});
test('lost response after durable code save retries the same change and repairs the legacy projection',()=>{
 const h=setup(),props=h.ctx.PropertiesService.getScriptProperties(),set=props.setProperty;let once=true;
 props.setProperty=function(k,v){const result=set.call(this,k,v);if(once&&k==='MYPAD_JOIN_CODE_STATE'){once=false;throw Error('response lost');}return result;};
 assert.equal(h.ctx.regenerateJoinCode(h.token,input()).ok,false);const state=JSON.parse(h.properties.get('MYPAD_JOIN_CODE_STATE'));assert.equal(h.properties.get('MYPAD_JOIN_CODE'),'123456');
 assert.equal(h.ctx.getBoard(h.token).value.joinCode,state.code);h.session('new-student');assert.equal(h.ctx.joinClass(h.token,'123456').error.code,'JOIN_CODE');assert.equal(h.ctx.joinClass(h.token,state.code).ok,true);h.session('teacher');
 const retry=h.ctx.regenerateJoinCode(h.token,input()).value;assert.equal(retry.joinCode,state.code);assert.equal(retry.joinCodeRevision,2);assert.equal(h.properties.get('MYPAD_JOIN_CODE'),state.code);assert.equal(JSON.parse(h.properties.get('MYPAD_JOIN_CODE_STATE')).operations.length,1);
});
test('failed persistence does not invalidate the previous code',()=>{
 const h=setup(),props=h.ctx.PropertiesService.getScriptProperties(),set=props.setProperty;props.setProperty=function(k,v){if(k==='MYPAD_JOIN_CODE_STATE')throw Error('unavailable');return set.call(this,k,v);};
 assert.equal(h.ctx.regenerateJoinCode(h.token,input()).ok,false);assert.equal(h.ctx.getBoard(h.token).value.joinCode,'123456');assert.equal(h.properties.has('MYPAD_JOIN_CODE_STATE'),false);
});
test('rotation synchronizes teacher metadata without exposing codes or revisions to students',()=>{
 const h=setup(),version=h.ctx.getBoard(h.token).value.version,r=h.ctx.regenerateJoinCode(h.token,input()).value;
 const fresh=h.ctx.getBoard(h.token,version).value;assert.equal(fresh.notModified,true);assert.equal(fresh.joinCode,r.joinCode);assert.equal(fresh.joinCodeRevision,2);
 h.session('student');h.ctx.joinClass(h.token,r.joinCode);const student=h.ctx.getBoard(h.token).value;assert.equal(student.joinCode,undefined);assert.equal(student.joinCodeRevision,undefined);assert.equal(h.ctx.getBoard(h.token,student.version).value.joinCodeRevision,undefined);assert.equal(h.ctx.getEmbedBoard(h.token).value.joinCode,undefined);
});
test('invalid operation payloads cannot rotate a code',()=>{
 const h=setup(),before=JSON.stringify([...h.properties]);for(const data of [null,{},input(0),input(1,'bad'),input('1'),input(Number.MAX_SAFE_INTEGER+1)])assert.equal(h.ctx.regenerateJoinCode(h.token,data).error.code,'INVALID_INPUT');assert.equal(JSON.stringify([...h.properties]),before);
});
test('retry receipts stay within one property limit, and evicted old requests cannot rotate again',()=>{
 const h=setup();for(let i=1;i<=55;i++)assert.equal(h.ctx.regenerateJoinCode(h.token,input(i,'rotate-code-history-'+String(i).padStart(4,'0'))).ok,true);
 const raw=h.properties.get('MYPAD_JOIN_CODE_STATE');assert.equal(JSON.parse(raw).operations.length,50);assert.ok(Buffer.byteLength(raw)<9000);
 assert.equal(h.ctx.regenerateJoinCode(h.token,input(1,'rotate-code-history-0001')).error.code,'JOIN_CODE_CONFLICT');assert.equal(h.properties.get('MYPAD_JOIN_CODE_STATE'),raw);
});
