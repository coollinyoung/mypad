/** 從雲端既有建置產物產生唯讀負載，固定 SHA-256，不下載或執行任意更新來源。 */
import { readFile,writeFile,mkdir,copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import {checkGuides} from './check-guides.mjs';
checkGuides();
const root=path.resolve(import.meta.dirname,'../..'), out=path.resolve(import.meta.dirname,'../payload');
await mkdir(out,{recursive:true});
const version=JSON.parse(await readFile(path.join(root,'package.json'),'utf8')).version;
// 檔名、類型與原始內容會一起寫入更新檔。後續簽署的是序列化後的確切位元組，重新排版就會改變雜湊。
const files=[];
for (const [name,type,file] of [['Code','SERVER_JS','Code.gs'],['Index','HTML','Index.html'],['appsscript','JSON','appsscript.json']]) {
  const source=await readFile(path.join(root,'dist',file),'utf8');
  if (/GOCSPX-[A-Za-z0-9_-]{12,}|-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(source)) throw Error('建置含有憑證，停止封裝。');
  files.push({name,type,source});
}
if(files.find(f=>f.name==='Code').source.match(/VERSION:\s*'([^']+)'/)?.[1]!==version)throw Error('dist 與套件版本不一致，請先在雲端專案執行 npm run build。');
const bytes=JSON.stringify({version,files});
await writeFile(path.join(out,'bundle.json'),bytes);
await writeFile(path.join(out,'integrity.json'),JSON.stringify({version,sha256:createHash('sha256').update(bytes).digest('hex')},null,2));
for (const file of ['PDFJS-LICENSE.txt','FORGE-LICENSE.txt','FFLATE-LICENSE.txt','QRCODE-LICENSE.txt','BACKGROUND-PHOTOS-CREDITS.txt']) await copyFile(path.join(root,'dist',file),path.join(out,file));
console.log('雲端負載已封裝：'+version+'，3 個正式檔案。');
