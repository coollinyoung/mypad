import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as core from '../src/bundle.js';

const owner={name:'Teacher',sub:'o',email:'owner@example.invalid'},
  helper={name:'Helper',sub:'h',email:'helper@example.invalid'},
  learner={sub:'s',name:'Student',email:'learner@example.invalid'};
function fixture(){
  const b=core.createBoard(owner,new Date().toISOString());
  b.coTeachers=[{email:helper.email}];
  b.members=[{...learner,status:'active'}];
  return b;
}
test('擁有者專用下載未授予協同或學生，教師包不含原協同權限及原登入資訊',()=>{
  const b=fixture();
  for(const who of [helper,learner,{...owner,sub:'another'}]){
    assert.throws(()=>core.teacherSnapshot(b,who));
    assert.throws(()=>core.cloudPresentation(b,who,{}));
  }
  b.members[0].accessToken='do-not-export';
  b.storage={folderId:'never-copy'};
  const snapshot=core.teacherSnapshot(b,owner);
  assert.doesNotMatch(snapshot,/do-not-export|never-copy|helper@example/);
  const m=JSON.parse(snapshot).manifest;
  const restored=core.restoreTeacherCourse(m,helper,'新課程',new Date().toISOString());
  assert.equal(restored.ownerSub,helper.sub);
  assert.deepEqual(restored.coTeachers,[]);
  assert.equal(restored.members[0].sub,learner.sub);
  assert.equal(b.ownerSub,owner.sub);
});
test('簡報不匯出待審、退件、隱藏、刪除及時段外內容，姓名和留言需另選',()=>{
  const b=fixture(), id=b.sections[0].id;
  const p={sectionId:id,title:'一',body:'測試',status:'published',authorSub:owner.sub,authorName:'授課者',
    comments:[{body:'保留'},{body:'刪除',deletedAt:'y'}]};
  b.posts=[{}, {status:'pending'},{status:'rejected'},{deletedAt:'y'},{hiddenByTeacher:true},
    {displayWindow:{startAt:'2099-01-01T00:00:00.000Z',endAt:'2099-01-02T00:00:00.000Z'}},
    {authorSub:learner.sub}].map((o,i)=>({...p,id:'post'+i,...o}));
  const opts={sections:[id]};
  const out=core.cloudPresentation(b,owner,opts).snapshot;
  assert.equal(out.posts.length,1);
  assert.deepEqual(out.posts[0].comments,[]);
  assert.equal(out.posts[0].authorName,'');
  const all=core.cloudPresentation(b,owner,{...opts,names:true,comments:true,participants:true}).snapshot;
  assert.equal(all.posts.length,2);
  assert.equal(all.posts[0].comments.length,1);
  assert.equal(all.posts[0].authorName,p.authorName);
  b.sections[0].hidden=true;
  assert.throws(()=>core.cloudPresentation(b,owner,opts));
});
test('Drive 分享只操作獨立教材，拒絕越權、錯誤順序與未同意操作，可撤銷',()=>{
  const map=new Map(), privateStore={getProperty:k=>map.get(k),setProperty:(k,v)=>map.set(k,v),
    deleteProperty:k=>map.delete(k),getProperties:()=>Object.fromEntries(map)};
  const b=fixture(),info={permissions:[],webViewLink:'https://drive.google.com/file/d/handout/view',size:'4',md5Checksum:'a'.repeat(32)};
  let boardId='a';
  const gas={MyPadCore:core,rpc_:f=>f(),storageLock_:f=>f(),session_:token=>({student:learner,owner,helper})[token],
    readBoard_:()=>b,storageBoardId_:()=>boardId,random_:()=>'1'.repeat(64),
    hash_:s=>createHash('sha256').update(s).digest('base64url'),PropertiesService:{getScriptProperties:()=>privateStore},
    MP_CHUNK_BYTES:4194304,Utilities:{base64Decode:s=>[...Buffer.from(s,'base64')],newBlob:v=>v},
    storageMeta_:()=>info,storageIds_:()=>['handout'],transferHeader_:()=>'https://www.googleapis.com/upload/drive/v3/files?upload_id=test',
    transferFetch_:(url,o)=>{
      if(o.method==='post') info.appProperties=JSON.parse(o.payload).appProperties;
      return {getResponseCode:()=>200};
    },drive_:(path,options={})=>{
      assert.match(path,/^drive\/v3\/files\/handout[?/]/);
      if(options.method==='post')info.permissions.push({id:'reader',...JSON.parse(options.payload)});
      if(options.method==='delete')info.permissions=[];
      return {getContentText:()=>JSON.stringify(info)};
    }};
  vm.runInNewContext(readFileSync('src/teacher-tools.gs','utf8'),gas);
  const request={size:4,md5:info.md5Checksum,pages:1,consent:true};
  for(const role of ['student','helper']){
    assert.throws(()=>gas.beginPresentation(role,request));
    assert.throws(()=>gas.exportTeacherCourse(role));
    assert.throws(()=>gas.listPresentations(role));
  }
  assert.throws(()=>gas.beginPresentation('owner',{...request,consent:false}));
  const {id}=gas.beginPresentation('owner',request);
  assert.throws(()=>gas.publishPresentation('owner',id,true));
  assert.throws(()=>gas.uploadPresentation('owner',id,8,'UEsDBA=='));
  assert.equal(gas.uploadPresentation('owner',id,0,'UEsDBA==').offset,4);
  assert.throws(()=>gas.publishPresentation('owner',id,false));
  assert.equal(info.permissions.length,0);
  assert.equal(gas.publishPresentation('owner',id,true).url,info.webViewLink);
  assert.equal(gas.publishPresentation('owner',id,true).url,info.webViewLink);
  assert.equal(info.permissions.length,1);
  assert.doesNotMatch(JSON.stringify(gas.listPresentations('owner')), /upload_id|fileId|sessionKey/);
  assert.throws(()=>gas.stopPresentation('helper',id));
  boardId='b';
  assert.throws(()=>gas.stopPresentation('owner',id));
  boardId='a';
  gas.stopPresentation('owner',id);
  assert.equal(info.permissions.length,0);
  assert.equal(gas.listPresentations('owner').length,0);
});
