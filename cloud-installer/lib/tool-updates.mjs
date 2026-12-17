/** Windows 工具更新：固定來源、發布者簽章、分段下載及再次校驗，不帶 Google 權杖。 */
import {createHash,verify} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,open,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {compare,validVersion} from './online-bundles.mjs';
export const TOOL_CHANNEL='https://coollinyoung.github.io/mypad/updates/tool-stable.json';
export function verifyToolManifest(envelope,key){
 if(!envelope||typeof envelope.payload!=='string'||envelope.payload.length>8192||typeof envelope.signature!=='string'||envelope.signature.length>100)throw Error('工具更新清單不完整。');
 const signature=Buffer.from(envelope.signature,'base64');
 if(signature.length!==64||!verify(null,Buffer.from(envelope.payload),key,signature))throw Error('Windows 工具更新簽章無法驗證。');
 const m=JSON.parse(envelope.payload);
 if(m.schema!==1||m.product!=='mypad-cloud-installer'||!validVersion(m.version)||!Number.isSafeInteger(m.bytes)||m.bytes<1024||m.bytes>400*1024*1024||!/^[a-f0-9]{64}$/.test(m.sha256))throw Error('工具更新清單內容不正確。');
 if(m.url!==`https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v${m.version}/MyPad-Cloud-Installer-${m.version}-x64.exe`)throw Error('不允許的工具更新來源。');
 return m;
}
export async function fileHash(file){const hash=createHash('sha256');for await(const chunk of createReadStream(file))hash.update(chunk);return hash.digest('hex');}
export class ToolUpdates {
 constructor({directory,key,current,fetcher=fetch,timeoutMs=45000,onProgress=()=>{}}){Object.assign(this,{directory,key,current,fetcher,timeoutMs,onProgress});}
 async check(){
  const response=await this.fetcher(TOOL_CHANNEL,{headers:{'Cache-Control':'no-cache'},cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(this.timeoutMs)});
  if(!response.ok){await response.body?.cancel();throw Error('暫時無法檢查 Windows 工具更新，請稍後重試。');}
  let size=0;const parts=[];for await(const part of response.body){size+=part.length;if(size>12000)throw Error('工具更新清單過大。');parts.push(part);}
  const envelope=JSON.parse(Buffer.concat(parts).toString('utf8')),manifest=verifyToolManifest(envelope,this.key);
  return{envelope,manifest,newer:compare(manifest.version,this.current)>0};
 }
 async verifyCached(envelope){
  // 核對的是 Windows 工具安裝檔。雲端教材 ZIP 的檢查屬於 online-bundles.mjs，兩者不可共用驗證結果。
  const m=verifyToolManifest(envelope,this.key),file=path.join(this.directory,m.version,'MyPad-Cloud-Setup.exe');
  if(compare(m.version,this.current)<=0)throw Error('目前已是相同或更新的工具版本。');
  if((await stat(file)).size!==m.bytes||await fileHash(file)!==m.sha256)throw Error('工具安裝檔不完整，請重新下載。');
  return{file,manifest:m,envelope};
 }
 async load(version){if(!validVersion(version))throw Error('工具快取版本不正確。');const envelope=JSON.parse(await readFile(path.join(this.directory,version,'manifest.json'),'utf8'));if(verifyToolManifest(envelope,this.key).version!==version)throw Error('工具快取版本不符。');return this.verifyCached(envelope);}
 async receive(envelope){
  const m=verifyToolManifest(envelope,this.key);if(compare(m.version,this.current)<=0)throw Error('無須下載舊版工具。');
  try{return await this.verifyCached(envelope);}catch{}
  const folder=path.join(this.directory,m.version);await mkdir(folder,{recursive:true});
  const partial=path.join(folder,'installer.part'),handle=await open(partial,'w');let count=0;
  const progress=(phase,n)=>this.onProgress({component:'tool',phase,version:m.version,total:m.bytes,received:n,percent:phase==='ready'?100:Math.min(99,Math.floor(n/m.bytes*100))});
  try{
   const blockSize=4*1024*1024;progress('download',0);
   for(let start=0;start<m.bytes;start+=blockSize){
    const end=Math.min(start+blockSize,m.bytes)-1;let data;
    for(let attempt=0;attempt<3;attempt++){
     try{
      const response=await this.fetcher(m.url,{headers:{Range:`bytes=${start}-${end}`,'Cache-Control':'no-cache',Accept:'application/octet-stream'},credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(this.timeoutMs)});
      if(response.status!==206||response.headers.get('content-range')!==`bytes ${start}-${end}/${m.bytes}`){await response.body?.cancel();throw Error('伺服器未提供完整分段，請稍後重試。');}
      let length=0;const parts=[];for await(const part of response.body){length+=part.length;if(length>end-start+1)throw Error('下載分段超量。');parts.push(part);progress('download',start+length);}
      if(length!==end-start+1)throw Error('下載分段中斷。');data=Buffer.concat(parts);break;
     }catch{if(attempt===2)throw Error('工具下載中斷或逾時。原看板與工具保留，請重新下載。');progress('download',start);}
    }
    await handle.writeFile(data);count+=data.length;
   }
   await handle.sync();
  }finally{await handle.close();}
  progress('verify',count);
  if(count!==m.bytes||await fileHash(partial)!==m.sha256)throw Error('工具安裝檔校驗不符，已停止更新。');
  await rename(partial,path.join(folder,'MyPad-Cloud-Setup.exe'));
  await writeFile(path.join(folder,'manifest.tmp'),JSON.stringify(envelope));await rename(path.join(folder,'manifest.tmp'),path.join(folder,'manifest.json'));
  const result=await this.verifyCached(envelope);progress('ready',m.bytes);return result;
 }
}
