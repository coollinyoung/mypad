/**
 * 首次安裝的私人授權頁。部署只允許擁有者，機密設定使用 AES-GCM 密文。
 * 金鑰只放 URL fragment（不送 Google HTTP 查詢字串），授權頁解密後透過
 * google.script.run 送至同一專案。正式版本會完全移除這段安裝入口。
 */
import {clone,withWeb} from './model.mjs';
export function bootstrapFiles(bundle,job,envelope=null) {
  // 首次安裝要先取得可回跳的部署位置。暫時的啟動內容與最後交付教師的完整程式包分開組裝。
  const files=withWeb(bundle,'MYSELF'), code=files.find(f=>f.name==='Code');
  const target='function doGet(e) {';
  if(code.source.split(target).length!==2) throw Error('無法辨識 MyPad 啟動函式，停止產生安裝頁。');
  code.source=code.source.replace(target,'function mypadNormalDoGet_(e) {');
  const cfg={owner:job.account.email,scriptId:job.scriptId,receiptName:job.receiptName,jobId:job.id};
  const html=`<!doctype html><html lang="zh-Hant"><head><base target="_top"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><style>body{font:18px system-ui;background:#edf3fa;color:#17395d;padding:8vh 6vw}main{max-width:700px;margin:auto;background:white;padding:44px;border-radius:24px}h1{font-size:32px}p{line-height:1.8}small{color:#60748a}</style></head><body><main><small>MY PAD · GOOGLE CLOUD</small><h1>正在完成您的 MyPad</h1><p id="status">${envelope?'正在讀取安裝設定……':'請回到 Windows 安裝工具，完成此看板的 Google 登入用戶端設定。'}</p><small>課程與附件保存於您自己的 Google Drive。</small></main>${envelope?`<script>
const envelope=${JSON.stringify(envelope)};
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
google.script.url.getLocation(async location=>{
 try{
  const keyText=String(location.hash||'').replace(/^#/,'');
  if(!/^[A-Za-z0-9_-]{43}$/.test(keyText))throw Error('請從 Windows 安裝工具按「繼續安裝」，重新開啟此頁。');
  const key=await crypto.subtle.importKey('raw',bytes(keyText),'AES-GCM',false,['decrypt']);
  const text=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(envelope.iv)},key,bytes(envelope.data));
  const payload=JSON.parse(new TextDecoder().decode(text));
  document.getElementById('status').textContent='正在建立私人資料夾、保存登入設定與背景工作，請稍候……';
  google.script.run.withSuccessHandler(()=>{document.getElementById('status').textContent='Google 設定已完成。Windows 工具將自動完成正式發布並開啟看板，此頁可以關閉。';}).withFailureHandler(error=>{document.getElementById('status').textContent='尚未完成：'+(error.message||'請回到工具重試。');}).completeMyPadCloudInstall(payload);
 }catch(error){document.getElementById('status').textContent=error.message||'安裝設定解密失敗，請從工具重新開啟。';}
});</script>`:''}</body></html>`;
  code.source+='\nconst MYPAD_DESKTOP_INSTALL_META = '+JSON.stringify(cfg)+';\n'+`
// 此函式只存在首次安裝的私人部署中；不可保留在正式公開版本。
function doGet(e) {
  if (e && e.parameter && e.parameter.mypadInstallCheck) return mypadNormalDoGet_(e);
  cloudInstallerOwner_();
  return HtmlService.createHtmlOutput(${JSON.stringify(html)}).setTitle('MyPad 私人安裝');
}
function cloudInstallerOwner_() {
  const active=Session.getActiveUser().getEmail(), effective=Session.getEffectiveUser().getEmail();
  if (!active || active!==effective || active.toLowerCase()!==MYPAD_DESKTOP_INSTALL_META.owner || ScriptApp.getScriptId()!==MYPAD_DESKTOP_INSTALL_META.scriptId) throw Error('請使用本次安裝的教師帳號開啟私人授權頁。');
}
function completeMyPadCloudInstall(payload) {
  cloudInstallerOwner_();
  if (!payload || payload.jobId!==MYPAD_DESKTOP_INSTALL_META.jobId || payload.config.email!==MYPAD_DESKTOP_INSTALL_META.owner || payload.config.scriptId!==ScriptApp.getScriptId()) throw Error('安裝工作不符。');
  const report=setupMyPadFromWizard_(payload.config);
  const p=PropertiesService.getScriptProperties(), receiptKey='MYPAD_CLOUD_INSTALL_RECEIPT';
  const receipt={schema:1,jobId:payload.jobId,nonce:payload.receiptNonce,scriptId:ScriptApp.getScriptId(),webAppUrl:payload.config.webAppUrl,configSaved:report.configSaved,driveReadBack:report.driveReadBack,independentFolder:report.independentFolder,completedAt:new Date().toISOString()};
  const description=JSON.stringify(receipt);
  let receiptId=p.getProperty(receiptKey);
  if (receiptId) Drive.Files.update({description:description},receiptId);
  else { receiptId=makeDriveFile_({name:MYPAD_DESKTOP_INSTALL_META.receiptName,mimeType:'application/json',description:description,parents:[p.getProperty('MYPAD_ROOT_ID')]}).id; p.setProperty(receiptKey,receiptId); }
  // 回條僅含完成狀態；Windows 用中繼資料唯讀權限核對，不讀取課程檔案。
  return {complete:true};
}
`;
  return clone(files);
}
