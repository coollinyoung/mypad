import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness} from './harness.mjs';

test('new installations keep one six-digit code, including leading zeroes',()=>{
 const h=harness();h.ctx.Utilities.getUuid=()=> '00000001-1234-4567-8899-123456789abc';h.init();
 assert.equal(h.properties.get('MYPAD_JOIN_CODE'),'000001');h.ctx.initializeMyPad();
 assert.equal(h.properties.get('MYPAD_JOIN_CODE'),'000001');
});

test('digit generation rejects values outside the unbiased sample range',()=>{
 const h=harness(),values=['ffffffff-1234-4567-8899-123456789abc','0000002a-1234-4567-8899-123456789abc'];
 h.ctx.Utilities.getUuid=()=>values.shift();assert.equal(h.ctx.newJoinCode_(),'000042');assert.equal(values.length,0);
});

test('only an authenticated teacher read migrates a legacy code without changing board data',()=>{
 const h=harness();h.init();h.properties.set('MYPAD_JOIN_CODE','EE04EE045460');
 const file=h.properties.get('MYPAD_DATA_ID'),before=h.files.get(file),version=JSON.parse(before).version;
 assert.equal(h.ctx.getBoard('bad').error.code,'LOGIN_REQUIRED');const token=h.session();
 assert.equal(h.ctx.getBoard(token).error.code,'JOIN_REQUIRED');assert.equal(h.properties.get('MYPAD_JOIN_CODE'),'EE04EE045460');
 h.session('teacher');const first=h.ctx.getBoard(token,version);assert.equal(first.ok,true);assert.match(first.value.joinCode,/^\d{6}$/);assert.equal(first.value.notModified,undefined);
 assert.equal(h.files.get(file),before);const code=first.value.joinCode;
 const again=h.ctx.getBoard(token,version);assert.equal(again.value.notModified,true);assert.equal(again.value.joinCode,code);assert.equal(h.properties.get('MYPAD_JOIN_CODE'),code);
});

test('six-digit codes survive teacher refresh, while student and shared views omit the code',()=>{
 const h=harness();h.init();h.properties.set('MYPAD_JOIN_CODE','000123');const token=h.session('teacher');
 const teacher=h.ctx.getBoard(token).value;assert.equal(teacher.joinCode,'000123');h.session('student');
 assert.equal(h.ctx.joinClass(token,'000123').ok,true);const student=h.ctx.getBoard(token).value;
 assert.equal(student.joinCode,undefined);assert.equal(h.ctx.getBoard(token,student.version).value.joinCode,undefined);
 assert.equal(h.ctx.getEmbedBoard(token).value.joinCode,undefined);assert.ok(!JSON.stringify(h.ctx.getShareInfo(token)).includes('000123'));
});

test('joining requires all six ASCII digits, permits surrounding whitespace, and preserves leading zeroes',()=>{
 for(const input of ['123','0001234','ABC123','１２３４５６',123,null]){
  const h=harness();h.init();h.properties.set('MYPAD_JOIN_CODE','000123');const token=h.session();assert.equal(h.ctx.joinClass(token,input).error.code,'JOIN_CODE');
 }
 const h=harness();h.init();h.properties.set('MYPAD_JOIN_CODE','000123');assert.equal(h.ctx.joinClass(h.session(),' 000123 ').ok,true);
});

test('migration rejects the old code and preserves access for existing class members',()=>{
 const h=harness();h.init();const token=h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));
 h.properties.set('MYPAD_JOIN_CODE','EE04EE045460');const before=h.files.get(h.properties.get('MYPAD_DATA_ID'));
 h.session('teacher');const code=h.ctx.getBoard(token).value.joinCode;h.session('student');assert.equal(h.ctx.getBoard(token).ok,true);
 assert.equal(h.files.get(h.properties.get('MYPAD_DATA_ID')),before);h.session('new-student');
 assert.equal(h.ctx.joinClass(token,'EE04EE045460').error.code,'JOIN_CODE');assert.equal(h.ctx.joinClass(token,code).ok,true);
});

test('five failed joins pause the same Google account across sessions and recover after the time window',()=>{
 const h=harness();h.init();h.properties.set('MYPAD_JOIN_CODE','123456');let now=100000;h.ctx.now_=()=>now;const token=h.session();
 for(let i=0;i<5;i++)assert.equal(h.ctx.joinClass(token,'654321').error.code,'JOIN_CODE');
 h.session('student');assert.equal(h.ctx.joinClass(token,'123456').error.code,'JOIN_RATE_LIMIT');
 h.session('peer');assert.equal(h.ctx.joinClass(token,'123456').ok,true);h.session('student');now+=61;
 assert.equal(h.ctx.joinClass(token,'123456').ok,true);
});

test('successful code entry clears earlier failures and teacher entry is unaffected',()=>{
 const h=harness();h.init();h.properties.set('MYPAD_JOIN_CODE','123456');const token=h.session();
 for(let i=0;i<4;i++)h.ctx.joinClass(token,'000000');assert.equal(h.ctx.joinClass(token,'123456').ok,true);
 for(let i=0;i<5;i++)assert.equal(h.ctx.joinClass(token,'000000').error.code,'JOIN_CODE');
 h.session('teacher');assert.equal(h.ctx.joinClass(token,'').ok,true);
});

test('join UI uses a six-digit text field with a mobile numeric keyboard',()=>{
 const html=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8'),field=html.match(/<input id="joinCode"[^>]*>/)[0];
 for(const attribute of ['type="text"','inputmode="numeric"','pattern="[0-9]{6}"','minlength="6"','maxlength="6"'])assert.ok(field.includes(attribute),attribute);
 assert.ok(!field.includes('12 碼'));
});
