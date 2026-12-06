import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {harness} from './harness.mjs';
import {CLASSROOM_SCOPES,classroomStudents,classroomRoster,mergeClassroomRoster} from '../src/classroom.js';
import {createBoard,joinBoard,publicBoard} from '../src/core.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {courseSnapshot} from '../src/course-package.js';
const sha=v=>createHash('sha256').update(v).digest('base64url'),hex=c=>c.repeat(64);
const teacher={sub:'teacher',email:'teacher@example.test',name:'老師'};
const course={id:'101',name:'六甲',section:'資訊',courseState:'ACTIVE'};
const row=(n,email)=>({userId:String(n),profile:{name:{fullName:'學生 '+n},emailAddress:email||'student'+n+'@example.test'}});
const response=(data,status=200)=>({getResponseCode:()=>status,getContentText:()=>JSON.stringify(data)});
function setup(){
 const h=harness();h.init();const token=h.session('teacher',teacher.email),base=h.ctx.UrlFetchApp.fetch,calls=[];
 h.cache.set('classroom:'+sha(token),JSON.stringify({sub:'teacher',accessToken:'classroom-read-token',expires:Date.now()/1000+1000}));
 h.classroom=(url)=>url.pathname.endsWith('/teachers/me')?{}:url.pathname.endsWith('/students')?{students:[row(1),row(2)]}:url.pathname==='/v1/courses'?{courses:[course]}:course;
 h.ctx.UrlFetchApp.fetch=(url,options)=>{if(!url.startsWith('https://classroom.googleapis.com/'))return base(url,options);assert.equal(options.method,'get');assert.equal(options.headers.Authorization,'Bearer classroom-read-token');assert.equal(options.followRedirects,false);const u=new URL(url);calls.push(u);const result=h.classroom(u);return result?.getResponseCode?result:response(result);};
 return{h,token,calls,stored:()=>JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')))};
}
const operation=snapshot=>({operationId:hex('b'),snapshotId:snapshot.snapshotId});

test('Classroom OAuth is teacher-only, incremental read-only, session/account-bound and expires on logout',()=>{
 const{h,token}=setup();h.cache.delete('classroom:'+sha(token));
 const normal=new URL(h.ctx.beginLogin(sha('v')).value.url);assert.ok(!normal.searchParams.get('scope').includes('classroom'));
 let result=h.ctx.beginClassroomConnect(token,sha('v'));assert.equal(result.ok,true);let params=new URL(result.value.url).searchParams;
 assert.deepEqual(params.get('scope').split(' '),['openid','email','profile',...CLASSROOM_SCOPES]);
 assert.equal(params.get('access_type'),'online');assert.equal(params.get('code_challenge_method'),'S256');
 const exchange=(sub,scopes=CLASSROOM_SCOPES)=>()=>({access_token:'classroom-read-token',expires_in:3600,scope:scopes.join(' '),id_token:h.sign({iss:'https://accounts.google.com',aud:'test.apps.googleusercontent.com',sub,email:teacher.email,email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,nonce:params.get('nonce')})});
 h.postExchange=exchange('wrong');assert.match(h.ctx.doGet({parameter:{state:params.get('state'),code:'code'}}).text,/相同/);assert.equal(h.ctx.getClassroomRoster(token).value.connected,false);
 params=new URL(h.ctx.beginClassroomConnect(token,sha('v')).value.url).searchParams;h.postExchange=exchange('teacher',CLASSROOM_SCOPES.slice(0,2));assert.match(h.ctx.doGet({parameter:{state:params.get('state'),code:'code'}}).text,/尚未允許/);
 params=new URL(h.ctx.beginClassroomConnect(token,sha('v')).value.url).searchParams;h.postExchange=exchange('teacher');const page=h.ctx.doGet({parameter:{state:params.get('state'),code:'code'}}).text;assert.match(page,/Classroom 已連接/);assert.ok(!page.includes('classroom-read-token'));assert.ok(!JSON.stringify(h.ctx.getClassroomRoster(token)).includes('classroom-read-token'));assert.equal(h.ctx.getClassroomRoster(token).value.connected,true);
 h.ctx.logout(token);assert.equal(h.cache.has('classroom:'+sha(token)),false);
 h.session('student');for(const method of ['beginClassroomConnect','getClassroomRoster','listClassroomCourses','previewClassroomRoster','importClassroomRoster'])assert.equal(h.ctx[method](token,sha('v')).error.code,'FORBIDDEN');
});
test('course list uses teacherId=me, pagination, names/sections and archived labels; filters unrelated course states',()=>{
 const{h,token,calls}=setup();h.classroom=url=>({courses:[course,{...course,id:'202',courseState:'ARCHIVED'},{...course,id:'303',courseState:'PROVISIONED'}],nextPageToken:url.searchParams.has('pageToken')?undefined:'page-two'});
 let result=h.ctx.listClassroomCourses(token);assert.equal(result.value.courses.length,2);assert.equal(result.value.courses[1].state,'ARCHIVED');assert.equal(result.value.nextPageToken,'page-two');
 h.ctx.listClassroomCourses(token,result.value.nextPageToken);assert.equal(calls[0].searchParams.get('teacherId'),'me');assert.equal(calls[1].searchParams.get('pageToken'),'page-two');assert.equal(calls[1].searchParams.get('teacherId'),'me');
});
test('first-page course requests survive JSON RPC null conversion on root and independent boards',()=>{
 const{h,token,calls}=setup();
 const args=JSON.parse(JSON.stringify([token,undefined]));assert.equal(args[1],null);
 assert.equal(h.ctx.listClassroomCourses(...args).value.courses[0].id,'101');
 const created=h.ctx.createBlankBoard(token,{operationId:hex('d'),title:'分頁測試'});
 assert.equal(h.ctx.boardRpc(created.value.boardId,'listClassroomCourses',args).value.courses[0].id,'101');
 assert.ok(calls.every(url=>!url.searchParams.has('pageToken')));
 for(const invalid of [0,false,{},[], 'x'.repeat(2049)])assert.equal(h.ctx.listClassroomCourses(token,invalid).error.code,'INVALID_INPUT');
});
test('preview reads every student page, rechecks course teacher and stores no students before import',()=>{
 const{h,token,calls,stored}=setup();h.classroom=url=>url.pathname.endsWith('/teachers/me')?{}:url.pathname.endsWith('/students')?url.searchParams.has('pageToken')?{students:[row(2),row(3)]}:{students:[row(1)],nextPageToken:'next'}:course;
 const p=h.ctx.previewClassroomRoster(token,'101');assert.equal(p.ok,true);assert.equal(p.value.students.length,3);assert.ok(calls[0].pathname.endsWith('/teachers/me'));assert.equal(calls.at(-1).searchParams.get('pageToken'),'next');assert.equal(stored().classroomRoster,undefined);
 const r=h.ctx.importClassroomRoster(token,operation(p.value));assert.equal(r.value.summary.added,3);assert.equal(stored().classroomRoster.students.length,3);assert.equal(stored().members.length,0);
});
test('partial API failures, looping pages, missing email and >250 students never save a partial roster',()=>{
 for(const mode of ['403','loop','missing','large']){
  const{h,token,stored}=setup();h.classroom=url=>!url.pathname.endsWith('/students')?(url.pathname.endsWith('/teachers/me')?{}:course):mode==='403'?response({error:{message:'no access'}},403):mode==='loop'?{students:[row(1)],nextPageToken:'same'}:mode==='missing'?{students:[{userId:'1',profile:{name:{fullName:'name'}}}]}:{students:Array.from({length:251},(_,i)=>row(i+1))};
  assert.equal(h.ctx.previewClassroomRoster(token,'101').ok,false,mode);assert.equal(stored().classroomRoster,undefined);
 }
});
test('save retries are idempotent even after preview expires and Google loses the write acknowledgement',()=>{
 const{h,token,stored}=setup();const p=h.ctx.previewClassroomRoster(token,'101').value,input=operation(p);h.failAfterWrite();assert.equal(h.ctx.importClassroomRoster(token,input).ok,false);assert.equal(stored().classroomRoster.students.length,2);
 h.cache.delete('classroom-preview:'+p.snapshotId+':meta');h.cache.delete('classroom:'+sha(token));const retry=h.ctx.importClassroomRoster(token,input);assert.equal(retry.value.saved,true);assert.equal(stored().classroomRoster.students.length,2);assert.equal(stored().classroomRoster.revision,2);
 assert.equal(h.ctx.importClassroomRoster(token,{...input,snapshotId:hex('c')}).error.code,'OPERATION_CONFLICT');
});
test('roster merging deduplicates email, updates names, preserves members/posts and stays private in copies/exports',()=>{
 const b=createBoard(teacher,'now'),student={sub:'actual-oidc-id',email:'student1@example.test',name:'真實登入姓名'};joinBoard(b,student,'now');b.posts=[];const before=JSON.stringify(b.members);
 const snap={id:hex('a'),sub:teacher.sub,course:{id:'101',name:'六甲'},students:classroomStudents([row(1,'STUDENT1@example.test'),row(2)])};
 mergeClassroomRoster(b,teacher,snap,{operationId:hex('b'),snapshotId:snap.id},'now');
 assert.equal(classroomRoster(b,teacher).students[0].status,'joined');assert.equal(classroomRoster(b,teacher).students[1].status,'pending');assert.equal(JSON.stringify(b.members),before);
 snap.id=hex('c');snap.students[0].name='新姓名';const result=mergeClassroomRoster(b,teacher,snap,{operationId:hex('d'),snapshotId:snap.id},'later');assert.equal(result.summary.updated,1);assert.equal(result.summary.unchanged,1);assert.equal(result.summary.total,2);
 assert.ok(!JSON.stringify(publicBoard(b,student)).includes('student1@example.test'));assert.throws(()=>classroomRoster(b,student),e=>e.code==='FORBIDDEN');
 assert.equal(cloneTeachingBoard(b,teacher,{operationId:hex('e'),title:'複製',baseVersion:b.version},'now').classroomRoster,undefined);assert.ok(!JSON.stringify(courseSnapshot(b,teacher)).includes('student1@example.test'));
});
test('250 distinct imported students fit; a 251st is rejected atomically',()=>{
 const b=createBoard(teacher,'now'),snap={id:hex('a'),sub:teacher.sub,course:{id:'101',name:'六甲'},students:classroomStudents(Array.from({length:250},(_,i)=>row(i+1)))};
 mergeClassroomRoster(b,teacher,snap,{operationId:hex('b'),snapshotId:snap.id},'now');const previous=JSON.stringify(b);snap.id=hex('c');snap.students=classroomStudents([row(251)]);
 assert.throws(()=>mergeClassroomRoster(b,teacher,snap,{operationId:hex('d'),snapshotId:snap.id},'now'),e=>e.code==='CLASS_FULL');assert.equal(JSON.stringify(b),previous);
});
test('preview receipt is bound to board and teacher session, and incomplete cache cannot import',()=>{
 const{h,token,stored}=setup();const p=h.ctx.previewClassroomRoster(token,'101').value,key='classroom-preview:'+p.snapshotId+':meta',meta=JSON.parse(h.cache.get(key));
 for(const wrong of [{boardId:hex('f')},{sessionKey:'wrong'},{sub:'someone'},{expires:1}]){h.cache.set(key,JSON.stringify({...meta,...wrong}));assert.equal(h.ctx.importClassroomRoster(token,operation(p)).error.code,'CLASSROOM_PREVIEW_EXPIRED');}
 h.cache.set(key,JSON.stringify(meta));h.cache.delete('classroom-preview:'+p.snapshotId+':0');assert.equal(h.ctx.importClassroomRoster(token,operation(p)).error.code,'CLASSROOM_PREVIEW_EXPIRED');assert.equal(stored().classroomRoster,undefined);
});
test('Classroom failures provide actionable messages without leaking raw Google tokens or private errors',()=>{
 for(const [status,reason,expected] of [[403,'SERVICE_DISABLED','CLASSROOM_SETUP'],[403,'ACCESS_TOKEN_SCOPE_INSUFFICIENT','CLASSROOM_CONNECT'],[403,'OTHER','CLASSROOM_FORBIDDEN'],[401,'','CLASSROOM_CONNECT'],[429,'','CLASSROOM_BUSY'],[500,'','CLASSROOM_BUSY']]){
  const{h,token}=setup();h.classroom=()=>response({error:{message:'classroom-read-token',details:[{reason}]}},status);const r=h.ctx.listClassroomCourses(token);assert.equal(r.error.code,expected);assert.ok(!JSON.stringify(r).includes('classroom-read-token'));
 }
});
test('all Classroom RPCs work on an independent board but reject student access there',()=>{
 const{h,token}=setup();const created=h.ctx.createBlankBoard(token,{operationId:hex('d'),title:'另一班'});assert.equal(created.ok,true);const boardId=created.value.boardId;
 const p=h.ctx.boardRpc(boardId,'previewClassroomRoster',[token,'101']);assert.equal(p.ok,true);assert.equal(h.ctx.importClassroomRoster(token,operation(p.value)).error.code,'CLASSROOM_PREVIEW_EXPIRED');
 assert.equal(h.ctx.boardRpc(boardId,'importClassroomRoster',[token,operation(p.value)]).value.saved,true);assert.equal(h.ctx.getClassroomRoster(token).value.roster.students.length,0);
 h.session('student');for(const [method,args] of [['getClassroomRoster',[]],['listClassroomCourses',[]],['previewClassroomRoster',['101']],['importClassroomRoster',[operation(p.value)]],['beginClassroomConnect',[sha('v')]]])assert.equal(h.ctx.boardRpc(boardId,method,[token,...args]).error.code,'FORBIDDEN');
});
