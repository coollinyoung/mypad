import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {ToolUpdates,verifyToolManifest} from '../lib/tool-updates.mjs';
import {backupVault,launchToolUpdate} from '../desktop/tool-update-launch.cjs';
const keys=generateKeyPairSync('ed25519');
function fixture(bytes=Buffer.alloc(4*1024*1024+1024,45)){
 const manifest={schema:1,product:'mypad-cloud-installer',version:'0.1.5',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),url:'https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.5/MyPad-Cloud-Installer-0.1.5-x64.exe'};
 const envelope=value=>{const payload=JSON.stringify(value);return{payload,signature:sign(null,Buffer.from(payload),keys.privateKey).toString('base64')};};
 return{bytes,manifest,envelope:envelope(manifest),sign:envelope};
}
test('工具更新只信任簽章、對應產品與固定版本 EXE，拒絕竄改與外部來源',()=>{
 const f=fixture();assert.equal(verifyToolManifest(f.envelope,keys.publicKey).version,'0.1.5');
 for(const value of [{...f.manifest,product:'mypad-cloud'},{...f.manifest,url:'https://other.example/a.exe'},{...f.manifest,version:'../bad'},{...f.manifest,bytes:600*1024*1024}])assert.throws(()=>verifyToolManifest(f.sign(value),keys.publicKey));
 assert.throws(()=>verifyToolManifest({...f.envelope,payload:f.envelope.payload+' '},keys.publicKey),/簽章/);
});
for(const mode of ['retry','stall','corrupt'])test('實際分段 HTTP 下載 '+mode+'：驗證後才就緒，重開仍須校驗',async t=>{
 const directory=await mkdtemp(path.join(os.tmpdir(),'mypad-tool-test-'));t.after(()=>rm(directory,{recursive:true,force:true}));
 const f=fixture(),progress=[];let requests=0,sawAuthorization=false;
 const server=createServer((req,res)=>{
  requests++;sawAuthorization||=!!req.headers.authorization;
  const [,start,end]=req.headers.range.match(/bytes=(\d+)-(\d+)/).map(Number);
  res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${f.bytes.length}`,'Content-Length':end-start+1});
  if(start>0&&mode==='stall'){res.write(f.bytes.subarray(start,end));return;}
  if(start>0&&mode==='retry'&&requests===2){res.write(f.bytes.subarray(start,end));res.destroy();return;}
  const bytes=Buffer.from(f.bytes.subarray(start,end+1));if(mode==='corrupt')bytes[0]^=1;res.end(bytes);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>{server.closeAllConnections();server.close();});
 const updater=new ToolUpdates({directory,key:keys.publicKey,current:'0.1.4',timeoutMs:250,fetcher:(_url,options)=>fetch('http://127.0.0.1:'+server.address().port,options),onProgress:v=>progress.push(v)});
 if(mode==='retry'){
  const result=await updater.receive(f.envelope);assert.equal(await readFile(result.file).then(b=>b.equals(f.bytes)),true);assert.equal(requests,3);assert.equal(progress.at(-1).phase,'ready');
  const reopened=new ToolUpdates({directory,key:keys.publicKey,current:'0.1.4'});assert.equal((await reopened.load('0.1.5')).manifest.version,'0.1.5');
  await writeFile(result.file,'broken');await assert.rejects(reopened.load('0.1.5'),/不完整/);
 }else{await assert.rejects(updater.receive(f.envelope),mode==='stall'?/逾時/:/校驗/);await assert.rejects(updater.load('0.1.5'));assert.ok(progress.every(v=>v.phase!=='ready'&&v.percent<100));}
 assert.equal(sawAuthorization,false);
});
test('工具更新前保存加密原檔；備份內容相同，異常目錄拒絕安裝',async t=>{
 const profile=await mkdtemp(path.join(os.tmpdir(),'mypad-vault-backup-'));t.after(()=>rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100}));
 await mkdir(path.join(profile,'vault'));await writeFile(path.join(profile,'vault','session.bin'),Buffer.from([1,6,3,9]));
 const folder=await backupVault(profile);assert.deepEqual(await readFile(path.join(folder,'session.bin')),await readFile(path.join(profile,'vault','session.bin')));
 await mkdir(path.join(profile,'vault','unexpected'));await assert.rejects(backupVault(profile),/無法辨識/);
});
test('Windows 5.1 獨立程序可讀繁中腳本並回報就緒，測試不啟動任何安裝檔',{skip:process.platform!=='win32'},async t=>{
 const profile=await mkdtemp(path.join(os.tmpdir(),'mypad-worker-'));t.after(()=>rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100}));
 const runner=path.join(profile,'fixture.ps1');await writeFile(runner,`param($ParentId,$Installer,$ExpectedHash,$ExpectedSize,$Executable,$Version,$Scope,$ResultFile,$ReadyFile,$Profile)\n# 工具視窗是使用者需要看到的互動介面。測試資料夾明確傳回，避免誤開正式帳號。\n[IO.File]::WriteAllText($ReadyFile,(@{ready=$true;pid=$PID}|ConvertTo-Json -Compress),[Text.UTF8Encoding]::new($false))\n`,'utf8');
 const result=await launchToolUpdate({profile,installer:path.join(profile,'never-executed.exe'),manifest:{version:'0.1.5',bytes:1024,sha256:'0'.repeat(64)},executable:path.join(profile,'never-started.exe'),runner});
 assert.ok(result.pid>0);assert.ok(await readFile(path.join(result.backup,'manifest.json')));
});
