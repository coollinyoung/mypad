import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
import {mkdtemp,writeFile,readFile,rm,mkdir,rmdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {OnlineBundles,CHANNEL,verifyManifest,verifyBundle} from '../lib/online-bundles.mjs';
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const bundle={version:'0.2.75',files:[{name:'Code',type:'SERVER_JS',source:"const MP={VERSION:'0.2.75'};"},{name:'Index',type:'HTML',source:'<!doctype html>MyPad'},{name:'appsscript',type:'JSON',source:'{}'}]};
const bytes=Buffer.from(JSON.stringify(bundle));
const manifest={schema:1,product:'mypad-cloud',version:'0.2.75',minToolVersion:'0.1.3',url:'https://github.com/coollinyoung/mypad/releases/download/v0.2.75/MyPad-Cloud-Bundle-0.2.75.json',sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length};
function envelope(m=manifest){const payload=JSON.stringify(m);return {payload,signature:sign(null,Buffer.from(payload),privateKey).toString('base64')};}
async function fixture(t,fetcher){const directory=await mkdtemp(path.join(tmpdir(),'mypad-online-'));t.after(()=>rm(directory,{recursive:true,force:true}));return new OnlineBundles({directory,key:publicKey,toolVersion:'0.1.3',fetcher});}
test('發布清單改字或錯誤金鑰無法通過簽章',()=>{const e=envelope();assert.equal(verifyManifest(e,publicKey,'0.1.3').version,'0.2.75');assert.throws(()=>verifyManifest({...e,payload:e.payload.replace('0.2.75','0.2.76')},publicKey,'0.1.3'),/簽章/);assert.throws(()=>verifyManifest(e,generateKeyPairSync('ed25519').publicKey,'0.1.3'),/簽章/);});
test('即使已簽章，也拒絕其他倉庫、HTTP、非穩定版與不相容工具',()=>{for(const changes of [{url:manifest.url.replace('coollinyoung','other')},{url:manifest.url.replace('https:','http:')},{version:'0.2.75-rc.1'},{version:'../../data'},{bytes:40*1024*1024}])assert.throws(()=>verifyManifest(envelope({...manifest,...changes}),publicKey,'0.1.3'));assert.throws(()=>verifyManifest(envelope(),publicKey,'0.1.2'),/更新 Windows/);});
test('截斷、竄改的程式及不完整檔案遭拒絕',()=>{assert.deepEqual(verifyBundle(bytes,manifest),bundle);assert.throws(()=>verifyBundle(bytes.subarray(1),manifest),/不完整/);const bad=Buffer.from(JSON.stringify({...bundle,files:[...bundle.files,bundle.files[0]]}));assert.throws(()=>verifyBundle(bad,{...manifest,bytes:bad.length,sha256:createHash('sha256').update(bad).digest('hex')}),/不完整/);});
test('下載只呼叫固定公開來源、沒有 Google 授權標頭，重開後可驗證快取',async t=>{const calls=[];const o=await fixture(t,async(url,options)=>{calls.push([url,options]);return new Response(url===CHANNEL?JSON.stringify(envelope()):bytes);});const result=await o.check('0.2.74');assert.equal(result.newer,true);assert.deepEqual(await o.receive(result.envelope,'0.2.74'),bundle);assert.deepEqual(await o.load('0.2.75'),bundle);assert.deepEqual(calls.map(c=>c[0]),[CHANNEL,manifest.url]);for(const [,options]of calls){assert.equal(options.credentials,'omit');assert.equal(options.headers.Authorization,undefined);}await writeFile(path.join(o.directory,'0.2.75/bundle.json'),'bad');await assert.rejects(o.load('0.2.75'),/不完整/);});
test('舊清單不會降版，相同版本不再下載',async t=>{const o=await fixture(t,async()=>new Response(JSON.stringify(envelope())));assert.equal((await o.check('0.2.75')).newer,false);await assert.rejects(o.check('0.2.76'),/版本較舊/);await assert.rejects(o.receive(envelope(),'0.2.76'),/更新的雲端/);});
test('下載中斷不會產生可使用的快取',async t=>{const o=await fixture(t,async()=>new Response(bytes.subarray(1)));await assert.rejects(o.receive(envelope(),'0.2.74'),/不完整/);await assert.rejects(o.load('0.2.75'),/ENOENT/);});
test('服務離線或實際資料超量保留原本下載',async t=>{const o=await fixture(t,async()=>new Response(bytes));await o.receive(envelope(),'0.2.74');const before=await readFile(path.join(o.directory,'0.2.75/bundle.json'));o.fetcher=async()=>new Response('no',{status:503});await assert.rejects(o.check('0.2.75'),/503/);o.fetcher=async()=>new Response('x'.repeat(12001));await assert.rejects(o.check('0.2.75'),/大小限制/);assert.deepEqual(await readFile(path.join(o.directory,'0.2.75/bundle.json')),before);});

for(const fault of ['stall','disconnect'])test('真正 HTTP 串流下載至 99% 後 '+fault+'，有限時間結束且可重試',async t=>{
 let broken=true;const server=createServer((_req,res)=>{
  res.writeHead(200,{'Content-Length':bytes.length});if(!broken){res.end(bytes);return;}
  res.write(bytes.subarray(0,Math.ceil(bytes.length*.99)));
  if(fault==='disconnect')setTimeout(()=>res.destroy(),15);
 });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve));});
 const address='http://127.0.0.1:'+server.address().port;
 const o=await fixture(t,(_url,options)=>fetch(address,options)),progress=[];o.timeoutMs=150;o.onProgress=p=>progress.push(p);
 await assert.rejects(o.receive(envelope(),'0.2.74'),fault==='stall'?/下載逾時/:/連線中斷/);
 assert.ok(progress.some(p=>p.percent===99));assert.ok(!progress.some(p=>p.phase==='ready'));await assert.rejects(o.load('0.2.75'),/ENOENT/);
 broken=false;o.timeoutMs=2000;await o.receive(envelope(),'0.2.74');assert.equal(progress.at(-1).phase,'ready');assert.equal(progress.at(-1).percent,100);
 const reopened=new OnlineBundles({directory:o.directory,key:publicKey,toolVersion:'0.1.3'});assert.deepEqual(await reopened.load('0.2.75'),bundle);
});
test('下載完全但保存失敗不回報就緒，修復後可重試',async t=>{
 const o=await fixture(t,async()=>new Response(bytes)),progress=[];o.onProgress=p=>progress.push(p);
 const blocked=path.join(o.directory,'0.2.75','manifest.tmp');await mkdir(blocked,{recursive:true});
 await assert.rejects(o.receive(envelope(),'0.2.74'));assert.ok(progress.some(p=>p.phase==='verify'));assert.ok(!progress.some(p=>p.phase==='ready'));
 await assert.rejects(o.load('0.2.75'),/ENOENT/);await rmdir(blocked);await o.receive(envelope(),'0.2.74');assert.equal(progress.at(-1).phase,'ready');
});
