/** 維護者明確獲准發布後執行：先草稿上傳、下載比對，再公開；憑證不寫入檔案或命令列。 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
// 看板與 Windows 工具有不同標籤和附件目錄。切換發布目標時必須一起切換版號來源，不能根據最新檔案推算。
const kind=process.argv[2];
if(!['cloud','tool'].includes(kind))throw Error('Usage: node tools/publish-release.mjs cloud|tool');
const version=JSON.parse(fs.readFileSync(path.join(root,kind==='cloud'?'package.json':'cloud-installer/package.json'),'utf8')).version;
if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Stable versions only');
const tag=kind==='cloud'?'v'+version:'cloud-installer-v'+version;
const directory=path.join(root,'release',tag);
const names=JSON.parse(fs.readFileSync(path.join(directory,'assets.json'),'utf8'));
if(!Array.isArray(names)||!names.length||names.some(n=>! /^[A-Za-z0-9._-]+\.(?:exe|zip|sha256|html|md|txt|json)$/.test(n)))throw Error('Invalid asset allowlist');
const credential=execFileSync('git',['credential','fill'],{cwd:root,input:'protocol=https\nhost=github.com\n\n',encoding:'utf8',stdio:['pipe','pipe','pipe'],env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});
const token=credential.split('\n').find(v=>v.startsWith('password='))?.slice(9).trim();
if(!token)throw Error('Existing Git credential unavailable');
const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'MyPad-cloud-release'};
const api='https://api.github.com/repos/coollinyoung/mypad';
async function request(url,method='GET',value){
 const response=await fetch(url,{method,headers:{...headers,...(value?{'Content-Type':'application/json'}:{})},body:value?JSON.stringify(value):undefined,signal:AbortSignal.timeout(30000)});
 const result=await response.json();if(!response.ok)throw Error('GitHub '+response.status+': '+result.message);return result;
}
const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
if((await request(api+'/git/ref/heads/main')).object.sha!==commit)throw Error('Remote main differs');
let release=(await request(api+'/releases?per_page=30')).find(r=>r.tag_name===tag);
if(release&&!release.draft)throw Error('Published version must not be overwritten');
if(release&&release.target_commitish!==commit)throw Error('Draft commit mismatch');
if(!release)release=await request(api+'/releases','POST',{tag_name:tag,target_commitish:commit,name:kind==='cloud'?'MyPad 雲端 '+tag:'MyPad 雲端安裝與更新工具 '+version,draft:true,prerelease:false,body:fs.readFileSync(path.join(root,'docs/releases',tag+'.md'),'utf8')});
async function downloadHash(asset,size){
 const digest=createHash('sha256'),block=4*1024*1024;
 for(let start=0;start<size;start+=block){
  const end=Math.min(start+block,size)-1;let bytes;
  for(let attempt=0;attempt<3;attempt++)try{
   const response=await fetch(asset.url,{headers:{...headers,Accept:'application/octet-stream',Range:`bytes=${start}-${end}`},signal:AbortSignal.timeout(30000)});
   if(response.status!==206||response.headers.get('content-range')!==`bytes ${start}-${end}/${size}`){await response.body?.cancel();throw Error('Download range mismatch');}
   bytes=Buffer.from(await response.arrayBuffer());if(bytes.length!==end-start+1)throw Error('Truncated asset');break;
  }catch(error){if(attempt===2)throw error;}
  digest.update(bytes);
 }
 return digest.digest('hex');
}
const assets=[];
for(const name of names){
 const file=path.join(directory,name),bytes=fs.readFileSync(file),sha256=createHash('sha256').update(bytes).digest('hex');
 let asset=release.assets.find(a=>a.name===name);
 if(!asset){
  console.log('Uploading '+name+' ('+bytes.length+' bytes)');
  const url=release.upload_url.replace(/\{.*$/,'')+'?name='+encodeURIComponent(name);
  const config=['silent','show-error','fail-with-body','connect-timeout = 15','max-time = 180','request = "POST"','url = '+JSON.stringify(url),'upload-file = '+JSON.stringify(file),...Object.entries({...headers,'Content-Type':'application/octet-stream'}).map(([k,v])=>'header = '+JSON.stringify(k+': '+v))].join('\n');
  try{asset=JSON.parse(execFileSync('curl.exe',['--disable','--config','-'],{input:config,encoding:'utf8',stdio:['pipe','pipe','pipe'],maxBuffer:4*1024*1024,timeout:185000}));}
  catch{throw Error('Upload incomplete; inspect draft before retrying');}
 }
 if(asset.size!==bytes.length||await downloadHash(asset,bytes.length)!==sha256)throw Error('Asset verification failed '+name);
 assets.push({name,bytes:bytes.length,sha256});console.log('Verified '+name);
}
release=await request(api+'/releases/'+release.id,'PATCH',{draft:false,prerelease:false,make_latest:kind==='tool'?'true':'false'});
for(const asset of assets){
 asset.url=release.assets.find(a=>a.name===asset.name)?.browser_download_url;
 const response=await fetch(asset.url,{method:'HEAD',signal:AbortSignal.timeout(30000)});
 if(!response.ok||Number(response.headers.get('content-length'))!==asset.bytes)throw Error('Anonymous asset unavailable '+asset.name);
}
const result={commit,release:release.html_url,tag,draft:release.draft,prerelease:release.prerelease,assets};
fs.writeFileSync(path.join(root,'artifacts',tag+'-publication.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({release:result.release,verifiedAssets:assets.length}));
