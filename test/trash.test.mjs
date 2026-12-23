import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';

const op=n=>String(n).padStart(64,'0');
function setup() {
  const h=harness();h.init();
  const token=h.session('teacher');
  const {ctx:c}=h;
  const fetch=c.UrlFetchApp.fetch;
  c.UrlFetchApp.fetch=(url,opts)=>{
    if (opts.method!=='delete') return fetch(url,opts);
    const id=url.split('/').at(-1);
    if (h.block) throw Error('injected outage');
    assert.ok(h.files.delete(id));
    return {getResponseCode:()=>204};
  };
  const run=(name,input)=>{const r=c[name](token,input);assert.ok(r.ok,JSON.stringify(r));return r.value;};
  const del=id=>{
    const row=run('listMyBoards').boards.find(b=>b.id===id);
    run('deleteBoard',{boardId:id,operationId:op(id?2:3),baseRevision:row.revision,expectedTitle:row.title});
  };
  const bin=()=>({operationId:op(4),items:run('listMyBoards').deletedBoards.map(b=>[b.id,b.revision,b.title])});
  return {h,c,token,run,del,bin};
}
test('清空回收桶拒絕其他身分、失效清單和重送，預設板清空後可再開課',()=>{
  const {h,c,token,run,del,bin}=setup();
  const child=run('createBlankBoard',{operationId:op(1),title:'範例課程'}).boardId;
  const file=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+child)).dataId;
  del(child);const req=bin();
  h.session('student');
  assert.equal(c.emptyBoardTrash(token,req).ok,false);
  h.session('teacher');del('');
  assert.equal(c.emptyBoardTrash(token,req).ok,false);
  assert.ok(h.files.has(file));
  const both=bin(),result=c.boardRpc(child,'emptyBoardTrash',[token,both]);
  assert.ok(result.ok,JSON.stringify(result));assert.equal(result.value.count,2);
  assert.equal(h.files.has(file),false);assert.equal(bin().items.length,0);
  assert.equal(c.emptyBoardTrash(token,both).ok,false);
  assert.equal(c.restoreBoard(token,{boardId:'',operationId:op(9),baseRevision:3,expectedTitle:'舊課程'}).ok,false);
  assert.ok(run('createBlankBoard',{operationId:op(5),title:'下一堂課'}).boardId);
});
test('貼文清空只刪專用附件，Drive 回應失敗後可重試，不刪使用中教材',()=>{
  const {h,c,token,run}=setup();
  run('submitPost',{operationId:op(1),title:'待清理',body:'範例',sectionId:'notice'});
  const root=h.properties.get('MYPAD_DATA_ID'),b=JSON.parse(h.files.get(root)),p=b.posts[0];
  const folder=b.storage.folderId;
  const files=['unused-asset-01','shared-asset-02'];
  b.assets=files.map((fileId,i)=>({id:op(i+20),fileId,postId:p.id,status:'ready',size:5}));
  for(const f of files){h.files.set(f,'12345');h.fileMetadata.set(f,{parents:[folder]});}
  b.assets.push({id:op(30),fileId:files[1],status:'ready',size:5});
  h.files.set(root,JSON.stringify(b));
  run('deletePost',{postId:p.id,operationId:op(3),baseRevision:1});
  const items=run('getBoard').trash.map(a=>[a.id,a.revision,a.deletedAt]),req={operationId:op(6),items};
  h.block=true;
  const result=run('emptyPostTrash',req);
  assert.equal(result.pending,1);
  assert.equal(run('getBoard').trash.length,0);assert.ok(h.files.has(files[0]));
  h.block=false;run('listMyBoards');
  assert.ok(!h.files.has(files[0]));assert.ok(h.files.has(files[1]));
  assert.equal(c.emptyPostTrash(token,req).ok,false);
});
