/** 純資料規則：專案識別、部署內容合併與版本指紋。此模組不呼叫 Google。 */
import { createHash, randomBytes, createCipheriv } from 'node:crypto';
import {validVersion} from './online-bundles.mjs';
export {compare as compareVersions} from './online-bundles.mjs';
export function cloudVersion(files){const version=identify(files).code.source.match(/VERSION:\s*'([^']+)'/)?.[1];if(!validVersion(version))throw Error('無法確認原看板版本；尚未變更任何程式或資料。');return version;}
export const clone = value => structuredClone(value);
export const id = () => randomBytes(16).toString('hex');
export function cleanFiles(files) {
  if (!Array.isArray(files)) throw Error('Google 未回傳完整程式檔案。');
  return files.map(({name,type,source}) => {
    if (!name || !['SERVER_JS','HTML','JSON'].includes(type) || typeof source !== 'string') throw Error('程式檔案格式不完整。');
    return {name,type,source};
  }).sort((a,b) => a.name.localeCompare(b.name));
}
export const digest = files => createHash('sha256').update(JSON.stringify(cleanFiles(files))).digest('hex');
export function scriptId(value) {
  const raw = String(value || '').trim();
  const result = raw.match(/^https:\/\/script\.google\.com\/(?:u\/\d+\/)?home\/projects\/([A-Za-z0-9_-]+)(?:\/edit)?\/?(?:\?.*)?$/)?.[1] || raw;
  if (!/^[A-Za-z0-9_-]{20,200}$/.test(result)) throw Error('請選擇自己的 Apps Script 專案，或貼上完整編輯器網址。');
  return result;
}
export function entry(deployment) {
  const web = deployment?.entryPoints?.filter(p => p.entryPointType === 'WEB_APP').map(p => p.webApp);
  if (web?.length !== 1 || !/^https:\/\/script\.google\.com\/(?:macros\/s|a\/macros\/[^/]+\/s|a\/[^/]+\/macros\/s)\/[A-Za-z0-9_-]+\/exec$/.test(web[0].url)) throw Error('這不是有效的已發布 MyPad 網頁部署。');
  const config = web[0].entryPointConfig;
  if (!['MYSELF','DOMAIN','ANYONE','ANYONE_ANONYMOUS'].includes(config?.access) || config?.executeAs !== 'USER_DEPLOYING') throw Error('部署必須以老師身分執行；工具不會自行改變既有執行身分。');
  return clone(web[0]);
}
export function manifest(files) {
  const file = files.find(f => f.type === 'JSON' && f.name === 'appsscript');
  if (!file) throw Error('找不到 appsscript.json。');
  return JSON.parse(file.source);
}
export function identify(files) {
  // 私人安裝頁尚未建立登入屬性與 Drive 資料；不能被一般更新提前替換成正式程式。
  if (files.some(f => f.type === 'SERVER_JS' && /MYPAD_DESKTOP_INSTALL_META|function completeMyPadCloudInstall\(/.test(f.source))) throw Error('此專案仍在首次安裝階段。請從「首次安裝／更換看板」接續原安裝，完成後才能更新。');
  const code = files.filter(f => f.type === 'SERVER_JS' && /function initializeMyPad\(/.test(f.source) && /function setupMyPadFromWizard_\(/.test(f.source));
  if (code.length !== 1) throw Error('無法辨識為完整 MyPad 專案；停止更新以保留原程式。');
  const html = files.filter(f => f.type === 'HTML' && /^index$/i.test(f.name));
  if (html.length !== 1) throw Error('Index HTML 檔案缺少或重複，請先處理後再更新。');
  // 暫存設定不能留在新的不可變版本中；停止而非猜測是否可以刪除。
  if (files.some(f => /^(Setup|InstallCheck|Upgrade)$/i.test(f.name))) throw Error('原專案仍有暫存 Setup／InstallCheck／Upgrade 檔案，請先完成原安裝並移除暫存檔。');
  if (files.some(f => /GOCSPX-[A-Za-z0-9_-]{12,}|-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(f.source))) throw Error('原程式含有明文憑證，請先移至指令碼屬性再更新；工具不會將它發布到新版本。');
  return {code:code[0],html:html[0]};
}
export function mergeUpdate(original, bundle, web) {
  // 合併時區分 MyPad 管理的檔案與教師原有檔案。存取設定沿用部署，不能由下載範本決定。
  const old = identify(original), oldManifest = manifest(original), nextManifest = manifest(bundle);
  const supported = new Set(nextManifest.oauthScopes || []);
  if ((oldManifest.oauthScopes || []).some(s => !supported.has(s))) {
    // 保留原有範圍，不能把教師選用功能的授權靜默移除。
    nextManifest.oauthScopes = [...new Set([...(nextManifest.oauthScopes || []), ...oldManifest.oauthScopes])];
  }
  const addedScopes = nextManifest.oauthScopes.filter(s => !(oldManifest.oauthScopes || []).includes(s));
  if (addedScopes.length) throw Error('本版需要額外 Google 授權。請先依版本說明完成授權；工具不會直接切換正式看板。');
  const mergedManifest = {...oldManifest, ...nextManifest, webapp: clone(web.entryPointConfig)};
  mergedManifest.dependencies = {...oldManifest.dependencies, ...nextManifest.dependencies};
  const services = new Map((oldManifest.dependencies?.enabledAdvancedServices || []).map(x=>[x.userSymbol,x]));
  for (const service of nextManifest.dependencies?.enabledAdvancedServices || []) services.set(service.userSymbol,service);
  mergedManifest.dependencies.enabledAdvancedServices = [...services.values()];
  if (oldManifest.dependencies?.libraries) mergedManifest.dependencies.libraries = oldManifest.dependencies.libraries;
  const files = original.filter(f => ![old.code.name, old.html.name, 'appsscript'].includes(f.name));
  files.push({...bundle.find(f=>f.name==='Code'),name:old.code.name}, {...bundle.find(f=>f.name==='Index')}, {name:'appsscript',type:'JSON',source:JSON.stringify(mergedManifest,null,2)});
  return cleanFiles(files);
}
export function withWeb(files, access) {
  const result = clone(files), mf = result.find(f=>f.name==='appsscript');
  mf.source = JSON.stringify({...JSON.parse(mf.source), webapp:{access,executeAs:'USER_DEPLOYING'}},null,2);
  return cleanFiles(result);
}
export function parseClient(text, kind) {
  let value; try { value = JSON.parse(text)?.[kind]; } catch { /* 只回傳不含原 JSON 的錯誤。 */ }
  if (!value || !/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(value.client_id || '') || !value.client_secret || /[\r\n]/.test(value.client_secret)) throw Error(kind === 'installed' ? '請匯入 Google「電腦版應用程式」用戶端 JSON。網頁用戶端不能用來登入此安裝工具。' : '請匯入這個看板專用的 Google「網頁應用程式」用戶端 JSON。');
  return {client_id:value.client_id,client_secret:value.client_secret,project_id:String(value.project_id || ''),redirect_uris:Array.isArray(value.redirect_uris) ? value.redirect_uris : []};
}
/** 秘密僅存在本機加密工作與授權後的執行記憶體；上傳到 Google 版本的只是密文。 */
export function seal(payload) {
  const key = randomBytes(32), iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm',key,iv);
  const bytes = Buffer.concat([cipher.update(JSON.stringify(payload),'utf8'),cipher.final(),cipher.getAuthTag()]);
  return {key:key.toString('base64url'), envelope:{iv:iv.toString('base64'),data:bytes.toString('base64')}};
}
export const publicJob = job => job ? ({id:job.id,mode:job.mode,phase:job.phase,title:job.title,scriptId:job.scriptId,webUrl:job.webUrl,version:job.bundleVersion,oldVersion:job.oldVersion,newVersion:job.newVersion,receiptName:job.receiptName,error:job.error || '',warning:job.warning || '',account:job.account.email,startedAt:job.startedAt,completedAt:job.completedAt}) : null;
