/** 先簽署固定工具 EXE；公開下載驗證成功後才發布 tool-stable.json。 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,sign} from 'node:crypto';
import {UPDATE_KEY} from '../cloud-installer/lib/update-key.mjs';
import {verifyToolManifest} from '../cloud-installer/lib/tool-updates.mjs';
const root=path.resolve(import.meta.dirname,'..'),{version}=JSON.parse(await fs.readFile(path.join(root,'cloud-installer/package.json'),'utf8'));
import {checkGuides} from '../cloud-installer/tools/check-guides.mjs';
// 簽署前先核對安裝目錄內附的使用說明。網站文件更新不會自動修正已經封裝進安裝檔的內容。
checkGuides(path.join(root,'cloud-installer/release/win-unpacked/resources'));
const name=`MyPad-Cloud-Installer-${version}-x64.exe`,bytes=await fs.readFile(path.join(root,'cloud-installer/release',name));
const manifest={schema:1,product:'mypad-cloud-installer',version,url:`https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v${version}/${name}`,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
const key=await fs.readFile(process.env.MYPAD_CLOUD_SIGNING_KEY||path.join(root,'artifacts/cloud-update-signing-key.pem'),'utf8'),payload=JSON.stringify(manifest),envelope={payload,signature:sign(null,Buffer.from(payload),key).toString('base64')};
verifyToolManifest(envelope,UPDATE_KEY);
const folder=path.join(root,'release','cloud-installer-v'+version);await fs.mkdir(folder,{recursive:true});
await fs.writeFile(path.join(folder,'tool-stable.json'),JSON.stringify(envelope,null,2)+'\n');
console.log('工具 '+version+' 清單已簽署；公開下載核對後才發布更新通道。');
