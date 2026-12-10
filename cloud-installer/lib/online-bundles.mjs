/**
 * 雲端程式線上更新來源。只下載資料，不執行下載檔案。
 * Ed25519 驗證發布者，再核對 SHA-256、長度、版本及三個正式檔案。
 * Google token 不參與下載；快取再次使用時仍重新驗證。
 */
import {createHash,verify} from 'node:crypto';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';

export const CHANNEL='https://coollinyoung.github.io/mypad/updates/stable.json';
const RELEASE='https://github.com/coollinyoung/mypad/releases/download/';
const MAX=30*1024*1024;
const versionPattern=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export function validVersion(value){return typeof value==='string'&&value.length<30&&versionPattern.test(value);}
export function compare(a,b){if(!validVersion(a)||!validVersion(b))throw Error('版本格式不正確。');const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i]?1:-1;return 0;}

export function verifyManifest(envelope,key,toolVersion){
  if(!envelope||typeof envelope.payload!=='string'||envelope.payload.length>8192||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(envelope.signature||''))throw Error('更新清單格式不正確。');
  const signature=Buffer.from(envelope.signature,'base64');
  if(signature.length!==64||!verify(null,Buffer.from(envelope.payload,'utf8'),key,signature))throw Error('更新簽章無法驗證，已停止下載。');
  const m=JSON.parse(envelope.payload);
  if(m.schema!==1||m.product!=='mypad-cloud'||!validVersion(m.version)||!validVersion(m.minToolVersion)||!Number.isSafeInteger(m.bytes)||m.bytes<1||m.bytes>MAX||!/^[a-f0-9]{64}$/.test(m.sha256))throw Error('更新清單內容不正確。');
  if(m.url!==RELEASE+'v'+m.version+'/MyPad-Cloud-Bundle-'+m.version+'.json')throw Error('不允許的更新來源。');
  if(compare(toolVersion,m.minToolVersion)<0)throw Error('這個版本需要更新 Windows 雲端工具，請先下載新版安裝程式。');
  return m;
}

export function verifyBundle(bytes,m){
  if(bytes.length!==m.bytes||createHash('sha256').update(bytes).digest('hex')!==m.sha256)throw Error('更新檔案不完整或內容已變更。');
  const b=JSON.parse(bytes.toString('utf8'));
  const expected={Code:'SERVER_JS',Index:'HTML',appsscript:'JSON'};
  if(b.version!==m.version||!Array.isArray(b.files)||b.files.length!==3||new Set(b.files.map(f=>f.name)).size!==3||b.files.some(f=>!Object.hasOwn(expected,f.name)||expected[f.name]!==f.type||typeof f.source!=='string'))throw Error('更新程式檔案不完整。');
  if(b.files.find(f=>f.name==='Code').source.match(/VERSION:\s*'([^']+)'/)?.[1]!==b.version)throw Error('更新程式版號不一致。');
  if(b.files.some(f=>/GOCSPX-[A-Za-z0-9_-]{12,}|-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(f.source)))throw Error('更新檔案包含不應分送的設定。');
  JSON.parse(b.files.find(f=>f.name==='appsscript').source);
  return b;
}

/** 串流限制實際大小，逾時或失敗不留下可被採用的半份更新。 */
async function download(url,max,fetcher){
  const r=await fetcher(url,{headers:{Accept:'application/json','Cache-Control':'no-cache'},credentials:'omit',signal:AbortSignal.timeout(60000)});
  if(!r.ok){await r.body?.cancel();throw Error('更新服務暫時無法讀取（'+r.status+'），原看板未變更。');}
  if(Number(r.headers.get('content-length'))>max){await r.body?.cancel();throw Error('更新檔案超過大小限制。');}
  const blocks=[];let count=0;
  for await(const block of r.body){count+=block.length;if(count>max)throw Error('更新檔案超過大小限制。');blocks.push(block);}
  return Buffer.concat(blocks);
}

export class OnlineBundles {
  constructor({directory,key,toolVersion,fetcher=fetch}){Object.assign(this,{directory,key,toolVersion,fetcher});}
  async check(current){
    const envelope=JSON.parse((await download(CHANNEL,12000,this.fetcher)).toString('utf8'));
    const manifest=verifyManifest(envelope,this.key,this.toolVersion);
    if(compare(manifest.version,current)<0)throw Error('更新來源版本較舊，已保留目前版本。');
    return {envelope,manifest,newer:compare(manifest.version,current)>0};
  }
  async receive(envelope,current){
    const manifest=verifyManifest(envelope,this.key,this.toolVersion);
    if(compare(manifest.version,current)<=0)throw Error('目前已使用相同或更新的雲端程式。');
    const bytes=await download(manifest.url,manifest.bytes,this.fetcher);
    const bundle=verifyBundle(bytes,manifest);
    const folder=path.join(this.directory,manifest.version);
    await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'bundle.tmp'),bytes);
    await rename(path.join(folder,'bundle.tmp'),path.join(folder,'bundle.json'));
    // 清單最後原子更名。突然斷電的快取缺少清單，load 就會拒絕採用。
    await writeFile(path.join(folder,'manifest.tmp'),JSON.stringify(envelope));
    await rename(path.join(folder,'manifest.tmp'),path.join(folder,'manifest.json'));
    return bundle;
  }
  async load(version){
    if(!validVersion(version))throw Error('快取版本不正確。');
    const folder=path.join(this.directory,version);
    const envelope=JSON.parse(await readFile(path.join(folder,'manifest.json'),'utf8'));
    const manifest=verifyManifest(envelope,this.key,this.toolVersion);
    if(manifest.version!==version)throw Error('快取版本不符。');
    return verifyBundle(await readFile(path.join(folder,'bundle.json')),manifest);
  }
}
