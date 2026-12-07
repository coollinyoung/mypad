import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash,randomUUID,generateKeyPairSync,sign} from 'node:crypto';
const code=readFileSync(new URL('../dist/Code.gs',import.meta.url),'utf8');
const sha=s=>createHash('sha256').update(s).digest('base64url');
const pair=generateKeyPairSync('rsa',{modulusLength:2048});
export function harness(){
 const properties=new Map(),cache=new Map(),files=new Map(),fileMetadata=new Map(),userFiles=new Map(),uploads=new Map();let serial=0,active='teacher@example.test',failWrite=false,failFile=false,lockHeld=false;
 const jwk={...pair.publicKey.export({format:'jwk'}),kid:'test',alg:'RS256',use:'sig'};
 const h={properties,cache,files,fileMetadata,userFiles,uploads,driveReads:0,onBoardRead:null,postExchange:null,failCopyAfterSave:false,failCopyBeforeSave:false,failChunkAfterSave:false,transferSizes:[],setActive(v){active=v;},failAfterWrite(){failWrite=true;},failFileOnce(){failFile=true;}};
 const blob=v=>({getDataAsString:()=>Buffer.from(v).toString(),getBytes:()=>Array.from(Buffer.from(v))});
 const response=(text,status=200,headers={})=>({getAllHeaders:()=>headers,getContentText:()=>typeof text==='string'?text:JSON.stringify(text),getResponseCode:()=>status,getBlob:()=>blob(Buffer.isBuffer(text)?text:typeof text==='string'?text:JSON.stringify(text))});
 const rangeResponse=(bytes,range)=>{if(!range)return response(bytes);const m=range.match(/^bytes=(\d+)-(\d+)$/);assert.ok(m);const start=+m[1],end=+m[2];return response(Buffer.from(bytes).subarray(start,end+1),206,{'Content-Range':`bytes ${start}-${end}/${bytes.length}`});};
 const props={getProperty:k=>properties.get(k)||null,setProperty(k,v){properties.set(k,String(v));return props;},getProperties:()=>Object.fromEntries(properties),setProperties(o){Object.entries(o).forEach(([k,v])=>properties.set(k,String(v)));},deleteProperty:k=>properties.delete(k)};
 const c={console:{log(){}},Date,Math,JSON,Object,String,Array,RegExp,Error,Uint8Array,ArrayBuffer,parseInt,isNaN,
 PropertiesService:{getScriptProperties:()=>props},CacheService:{getScriptCache:()=>({get:k=>cache.get(k)||null,getAll:keys=>Object.fromEntries(keys.filter(k=>cache.has(k)).map(k=>[k,cache.get(k)])),put:(k,v)=>cache.set(k,v),putAll:values=>Object.entries(values).forEach(([k,v])=>cache.set(k,v)),remove:k=>cache.delete(k)})},
 Drive:{Files:{update(metadata,id,body,options){assert.equal(options.fields,'id');assert.deepEqual(Object.keys(metadata),[]);assert.ok(files.has(id));files.set(id,body.getDataAsString());if(failWrite){failWrite=false;throw Error('Response lost after write');}return{id};}}},
 LockService:{getScriptLock:()=>({tryLock(){if(lockHeld)return false;lockHeld=true;return true;},releaseLock(){lockHeld=false;}})},
 Session:{getActiveUser:()=>({getEmail:()=>active}),getEffectiveUser:()=>({getEmail:()=> 'teacher@example.test'})},
 ScriptApp:{getProjectTriggers:()=>[],newTrigger:()=>({timeBased(){return this;},everyMinutes(){return this;},create(){return this;}}),getOAuthToken:()=> 'teacher-drive-token',getIdentityToken:()=> 'trusted.'+Buffer.from(JSON.stringify({sub:'teacher'})).toString('base64url')+'.trusted'},
 Utilities:{getUuid:()=>randomUUID(),Charset:{UTF_8:'utf8'},DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(alg,v)=>[...createHash(alg).update(Array.isArray(v)?Buffer.from(v):v).digest()],base64Encode:v=>Buffer.from(v).toString('base64'),base64Decode:v=>[...Buffer.from(v,'base64')],base64EncodeWebSafe:v=>Buffer.from(v).toString('base64url'),base64DecodeWebSafe:v=>[...Buffer.from(v,'base64url')],newBlob:blob},
 HtmlService:{XFrameOptionsMode:{ALLOWALL:'ALLOWALL'},createTemplateFromFile:name=>{assert.equal(name,'Index');return{getRawContent:()=>readFileSync(new URL('../dist/Index.html',import.meta.url),'utf8')};},createHtmlOutput:text=>({text,setTitle(){return this;},addMetaTag(){return this;},setXFrameOptionsMode(mode){this.frameMode=mode;return this;}})},
 UrlFetchApp:{fetch(url,o={}){
  if(url==='https://www.googleapis.com/oauth2/v3/certs')return response({keys:[jwk]});
  if(url==='https://oauth2.googleapis.com/token')return response(h.postExchange(o));
  if(o.headers.Authorization==='Bearer student-file-token'){
   const match=url.match(/files\/([^/?]+)/),f=match&&userFiles.get(match[1]);if(!f)return response({},404);
   if(url.includes('alt=media')||url.includes('/export'))return rangeResponse(f.bytes,o.headers.Range);
   return response(f.meta);
  }
  assert.equal(o.headers.Authorization,'Bearer teacher-drive-token');
  if(url.includes('uploadType=resumable')){
   assert.equal(o.followRedirects,false);
   if(o.method==='patch'){const fileId=url.match(/files\/([^?]+)/)[1],uri=url+'&upload_id=session'+(++serial);uploads.set(uri,{fileId,size:Number(o.headers['X-Upload-Content-Length']),bytes:Buffer.alloc(0)});return response({},200,{Location:uri});}
   const u=uploads.get(url);if(!u)return response({},404);
   if(o.headers['Content-Range'].startsWith('bytes */'))return u.bytes.length===u.size?response({id:u.fileId}):response({},308,u.bytes.length?{Range:'bytes=0-'+(u.bytes.length-1)}:{});
   const m=o.headers['Content-Range'].match(/^bytes (\d+)-(\d+)\/(\d+)$/),bytes=Buffer.from(o.payload.getBytes());assert.ok(m);assert.equal(+m[1],u.bytes.length);assert.equal(+m[2]-+m[1]+1,bytes.length);assert.equal(+m[3],u.size);h.transferSizes.push(bytes.length);u.bytes=Buffer.concat([u.bytes,bytes]);files.set(u.fileId,u.bytes);
   if(h.failChunkAfterSave){h.failChunkAfterSave=false;return response({},503);}
   return u.bytes.length===u.size?response({id:u.fileId}):response({},308,{Range:'bytes=0-'+(u.bytes.length-1)});
  }
  if(url.includes('/generateIds?'))return response({ids:Array.from({length:Number(new URL(url).searchParams.get('count')||1)},()=> 'asset'+(++serial))});
  if(url.startsWith('https://www.googleapis.com/drive/v3/files?')&&o.method==='post'){
   const params=new URL(url).searchParams,meta=JSON.parse(o.payload),id=meta.id||'f'+(++serial);
   assert.ok(['id','id,webViewLink'].includes(params.get('fields')));
   if(files.has(id))return response({},409);
   const permissions=[{type:'user',role:'owner'}];
   if(h.domainDefaultVisibility&&params.get('ignoreDefaultVisibility')!=='true')permissions.push({type:'domain',role:'reader'});
   for(const parent of meta.parents||[])for(const p of fileMetadata.get(parent)?.permissions||[])if(p.role!=='owner')permissions.push(p);
   files.set(id,'');fileMetadata.set(id,{...meta,id,permissions});return response({id});
  }
  if(url.includes('/copy?')){const source=decodeURIComponent(url.match(/files\/([^/]+)\/copy/)[1]),meta=JSON.parse(o.payload);if(h.failCopyBeforeSave){h.failCopyBeforeSave=false;return response({},503);}if(!files.has(source))return response({},404);if(files.has(meta.id))return response({},409);files.set(meta.id,Buffer.from(files.get(source)));fileMetadata.set(meta.id,{...fileMetadata.get(source),...meta});if(h.failCopyAfterSave){h.failCopyAfterSave=false;return response({},503);}return response({id:meta.id});}
  const match=url.match(/files\/([^?]+)\?/);assert.ok(match,url);const id=decodeURIComponent(match[1]);
  if(url.includes('fields=id,name,mimeType,parents,size,md5Checksum,trashed,appProperties')){if(!files.has(id))return response({},404);const data=Buffer.from(files.get(id)||'');return response({...fileMetadata.get(id),id,size:String(data.length),md5Checksum:createHash('md5').update(data).digest('hex')});}
  if(url.includes('fields=id,size,md5Checksum')){const data=Buffer.from(files.get(id)||'');return response({id,size:String(data.length),md5Checksum:createHash('md5').update(data).digest('hex')});}
  if(o.method==='patch'&&url.includes('/drive/v3/files/')&&!url.includes('/upload/')){fileMetadata.set(id,{...fileMetadata.get(id),...JSON.parse(o.payload)});return response({id});}
  if(o.method==='patch'){const binary=typeof o.payload?.getBytes==='function';files.set(id,binary?Buffer.from(o.payload.getBytes()):o.payload);if(binary&&failFile){failFile=false;return response({},500);}if(!binary&&failWrite){failWrite=false;return response({},500);}return response({id});}
  if(id===properties.get('MYPAD_DATA_ID')){h.driveReads++;const current=files.get(id);if(h.onBoardRead){const hook=h.onBoardRead;h.onBoardRead=null;hook();}return response(current);}
  if(!files.has(id))return response({},404);
  return rangeResponse(files.get(id),o.headers.Range);
 }} };
 vm.createContext(c);vm.runInContext(code,c,{timeout:10000});h.ctx=c;
 h.init=()=>{c.initializeMyPad();properties.set('GOOGLE_CLIENT_ID','test.apps.googleusercontent.com');properties.set('GOOGLE_CLIENT_SECRET','test-secret');properties.set('MYPAD_WEB_APP_URL','https://script.google.com/macros/s/TEST/exec');};
 h.session=(sub='student',email='student@example.test')=>{const token='a'.repeat(64);cache.set('session:'+sha(token),JSON.stringify({identity:{sub,name:'Student',email},expires:Date.now()/1000+1000}));return token;};
 h.sign=(payload)=>{const body=[{alg:'RS256',kid:'test'},payload].map(p=>Buffer.from(JSON.stringify(p)).toString('base64url')).join('.');return body+'.'+sign('RSA-SHA256',Buffer.from(body),pair.privateKey).toString('base64url');};
 return h;
}
