/** 發布者專用：以本機私鑰簽署固定版本負載；不將私鑰放進部署包。 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,sign} from 'node:crypto';
import {UPDATE_KEY} from '../cloud-installer/lib/update-key.mjs';
import {verifyManifest,verifyBundle} from '../cloud-installer/lib/online-bundles.mjs';
const root=path.resolve(import.meta.dirname,'..');
const {version}=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
// 這裡取用的是看板負載，版號來自根目錄。Windows 工具另由 sign-tool-update.mjs 依自己的版號簽署。
const bytes=await fs.readFile(path.join(root,'cloud-installer/payload/bundle.json'));
const m={schema:1,product:'mypad-cloud',version,minToolVersion:'0.1.3',url:`https://github.com/coollinyoung/mypad/releases/download/v${version}/MyPad-Cloud-Bundle-${version}.json`,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length};
verifyBundle(bytes,m);
const key=await fs.readFile(process.env.MYPAD_CLOUD_SIGNING_KEY||path.join(root,'artifacts/cloud-update-signing-key.pem'),'utf8');
const payload=JSON.stringify(m),envelope={payload,signature:sign(null,Buffer.from(payload),key).toString('base64')};
verifyManifest(envelope,UPDATE_KEY,'0.1.3');
const folder=path.join(root,'release','v'+version);
await fs.mkdir(folder,{recursive:true});
await fs.writeFile(path.join(folder,`MyPad-Cloud-Bundle-${version}.json`),bytes);
await fs.writeFile(path.join(folder,'stable.json'),JSON.stringify(envelope,null,2)+'\n');
console.log('已簽署雲端 '+version+'；公開附件驗證後才將 stable.json 同步到 docs/updates/。');
