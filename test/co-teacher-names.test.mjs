import test from 'node:test';
import assert from 'node:assert/strict';
import {createBoard,joinBoard} from '../src/core.js';
import {teacherRoster,changeCoTeacher} from '../src/co-teachers.js';
import {harness} from './harness.mjs';
const owner={sub:'owner',email:'owner@example.test',name:'林老師'},co={sub:'co',email:'co@example.test',name:'王老師'};
const now='2026-12-07T00:00:00.000Z';
function setup(){const b=createBoard(owner,now);changeCoTeacher(b,owner,{email:co.email,name:'untrusted form name',action:'add',baseRevision:1,operationId:'b'.repeat(64)},now);return b;}

test('roster merges verified profiles without changing course data or granting access',()=>{
 const b=setup(),before=JSON.stringify(b);
 assert.equal(teacherRoster(b,owner).teachers[0].name,null);
 const profiles={[owner.email]:owner.name,[co.email]:co.name};
 assert.equal(teacherRoster(b,owner,profiles).teachers[0].name,'王老師');
 assert.equal(teacherRoster(b,co,profiles).ownerName,'林老師');
 assert.equal(teacherRoster(b,{...co,name:'王老師（自然）'},profiles).teachers[0].name,'王老師（自然）');
 assert.equal(JSON.stringify(b),before);
 assert.throws(()=>teacherRoster(b,{sub:'fake',email:'fake@example.test'}, {'fake@example.test':'假老師'}),e=>e.code==='FORBIDDEN');
});

test('existing members supply verified names for older rosters; students cannot read or overwrite teachers',()=>{
 const b=createBoard(owner,now);joinBoard(b,co,now);
 changeCoTeacher(b,owner,{email:co.email,action:'add',baseRevision:1,operationId:'c'.repeat(64)},now);
 assert.equal(teacherRoster(b,owner).teachers[0].name,'王老師');
 const stranger={sub:'student',email:'student@example.test',name:'冒充教師'};joinBoard(b,stranger,now);
 const before=JSON.stringify(b);assert.throws(()=>teacherRoster(b,stranger),e=>e.code==='FORBIDDEN');assert.equal(JSON.stringify(b),before);
});

test('server remembers verified co-teacher name on board access, never rewrites coursework, and keeps student response private',()=>{
 const h=harness();h.init();const token=h.session('teacher','teacher@example.test'),file=h.properties.get('MYPAD_DATA_ID');
 assert.equal(h.ctx.setCoTeacher(token,{email:co.email,name:'forged name',action:'add',baseRevision:1,operationId:'d'.repeat(64)}).ok,true);
 const before=JSON.parse(h.files.get(file)),originalWrite=h.ctx.writeBoard_;let writes=0;
 h.ctx.writeBoard_=b=>{writes++;return originalWrite(b);};
 h.session(co.sub,co.email);assert.equal(h.ctx.getBoard(token).ok,true);
 assert.equal(writes,0);const saved=JSON.parse(h.files.get(file));assert.deepEqual(saved,before);assert.equal([...h.properties.keys()].filter(k=>k.startsWith('MYPAD_TEACHER_NAME_')).length,2);
 assert.equal(saved.version,before.version);assert.equal(saved.teacherRevision,before.teacherRevision);assert.deepEqual(saved.posts,before.posts);assert.deepEqual(saved.assets,before.assets);
 assert.equal(h.ctx.getBoard(token).ok,true);assert.equal(writes,0);
 h.cache.clear();h.session('teacher','teacher@example.test');assert.equal(h.ctx.getCoTeachers(token).value.teachers[0].name,'Student');
 h.session('student','student@example.test');assert.equal(h.ctx.getCoTeachers(token).error.code,'FORBIDDEN');
 h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));const view=h.ctx.getBoard(token);assert.equal(view.ok,true);assert.equal(view.value.coTeachers,undefined);assert.equal(view.value.ownerName,undefined);
});
