import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import http from 'node:http';
import {Operations,allowClose} from '../desktop/operations.cjs';
import {Google} from '../lib/google.mjs';

const tick=()=>new Promise(r=>setImmediate(r));
test('Google 重送同一分頁不會讓背景讀取無限循環',async()=>{
 let calls=0;
 const api=new Google(async()=>'TEST',async()=>{
   if(++calls>2)throw Error('loop');
   return Response.json({nextPageToken:'same',files:[]});
 });
 await assert.rejects(api.projects(),/重複/);assert.equal(calls,2);
});
function windowFor(ops,response=1){
 const win=new EventEmitter();
 win.isDestroyed=()=>!!win.closed;win.destroy=()=>{win.closed=true;};
 win.tryClose=()=>{let blocked=false;win.emit('close',{preventDefault(){blocked=true;}});return blocked;};
 allowClose(win,{showMessageBox:async()=>{win.asked=true;return{response};}},ops);
 return win;
}
test('關閉登入、讀取、下載視窗不會被攔下，操作可再啟動',async()=>{
 for(const action of ['login','projects','downloadOnline','checkOnline']){
  const ops=new Operations(),win=windowFor(ops);
  const p=ops.run(action,()=>ops.wait(30000));
  assert.equal(win.tryClose(),false);assert(!win.asked);
  await assert.rejects(p,/取消/);assert.equal(ops.current,null);
  assert.equal(await ops.run(action,async()=>42),42);
 }
});
test('逾時、主程序錯誤、瀏覽器無回應都解除操作鎖',async()=>{
 const ops=new Operations();
 await assert.rejects(ops.run('projects',()=>ops.wait(3000),15),/逾時/);
 await assert.rejects(ops.run('login',()=>{throw Error('failed');}),/failed/);
 await assert.rejects(ops.run('openTarget',()=>ops.launch(new Promise(()=>{}),15)),/瀏覽器沒有回應/);
 assert.equal(ops.current,null);
});
test('實際中止已回傳標頭但停住的 Google 讀取，並能立即重試',async t=>{
 const server=http.createServer((req,res)=>{res.writeHead(200);res.write('{"files":');});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>{server.closeAllConnections();server.close();});
 let started;const ready=new Promise(r=>{started=r;});
 const ops=new Operations(async(_,opts)=>{
  const res=await fetch('http://127.0.0.1:'+server.address().port,opts);started();return res;
 });
 const api=new Google(async()=>'FAKE',ops.fetch);
 const p=ops.run('projects',()=>api.projects());
 await ready;await assert.rejects(ops.run('projects',()=>api.projects()),/進行/);
 assert(ops.stop());await assert.rejects(p,/取消/);assert.equal(ops.current,null);
 assert.equal(await ops.run('projects',async()=>'recovered'),'recovered');
});
test('送出 Google 變更後先確認再關閉，取消關閉可繼續，確認暫停不再發出下一個請求',async()=>{
 for(const response of [0,1]){
  let sent=0;const ops=new Operations(async()=>{sent++;});
  const win=windowFor(ops,response);
  const p=ops.run('quickUpdate',async()=>{
    await ops.fetch('https://script.googleapis.com/example',{method:'PUT'});
    await ops.wait(50);
    await ops.fetch('https://script.googleapis.com/example',{method:'POST'});
  });
  assert.equal(win.tryClose(),true);assert(win.asked);
  if(response)await assert.rejects(p,/暫停/);else await p;
  await tick();assert.equal(sent,response?1:2);assert.equal(!!win.closed,!!response);
 }
});
test('儲存已核對帳號時關閉，先讓加密寫入收尾',async()=>{
 const ops=new Operations(),win=windowFor(ops);let saved=false;
 const p=ops.run('login',async()=>{ops.commit();await tick();saved=true;});
 assert(win.tryClose());assert(!win.closed);assert.equal(ops.stop(),false);
 await p;await tick();assert(saved&&win.closed);
});
