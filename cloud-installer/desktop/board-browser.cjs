// 正常 Chrome / Edge 的獨立使用者資料目錄；不複製日常瀏覽器 Cookie 或傳遞 OAuth token。
const fs=require('node:fs/promises'),path=require('node:path'),{createHash}=require('node:crypto'),{spawn}=require('node:child_process');

function boardUrl(value){
  const u=new URL(value);
  if(u.protocol!=='https:'||u.hostname!=='script.google.com'||u.port||u.username||u.password||!/^\/macros\/(?:u\/\d+\/)?s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname))throw Error('請開啟原看板的正式 HTTPS 網址。');
  // Google 帳號索引只屬於舊瀏覽器，不能帶到另一個登入環境。
  u.pathname=u.pathname.replace(/^\/macros\/u\/\d+\//,'/macros/');
  return u.href;
}
function candidates(env){
  const roots=[env.ProgramW6432,env.ProgramFiles,env['ProgramFiles(x86)'],env.LOCALAPPDATA].filter(p=>p&&path.isAbsolute(p));
  return ['chrome','edge'].flatMap(kind=>[...new Set(roots)].map(root=>({kind,exe:path.join(root,kind==='chrome'?'Google/Chrome/Application/chrome.exe':'Microsoft/Edge/Application/msedge.exe')})));
}
async function launch(exe,args,spawnProcess=spawn,graceMs=1200){
  await new Promise((resolve,reject)=>{
    let timer,done=false,child;
    const finish=error=>{if(done)return;done=true;clearTimeout(timer);if(error)reject(Error('無法開啟 MyPad 專用瀏覽器。請確認 Chrome／Edge 可正常啟動後重試。'));else {child.unref();resolve();}};
    try{
      child=spawnProcess(exe,args,{shell:false,detached:true,stdio:'ignore'});
      child.once('error',finish);
      child.once('exit',code=>finish(code===0?null:Error('browser exited')));
      child.once('spawn',()=>{timer=setTimeout(()=>finish(),graceMs);});
    }catch(error){finish(error);}
  });
}
// 部署已完成但瀏覽器可能無法啟動。此處的錯誤應允許重試開啟原網址，無須再跑一遍更新。
async function openBoard({url,accountId,userData,env=process.env,io=fs,spawnProcess=spawn,graceMs=1200}){
  const href=boardUrl(url);
  if(typeof accountId!=='string'||!accountId.trim()||!path.isAbsolute(userData))throw Error('請先連接原教師 Google 帳號。');
  const root=path.join(userData,'board-browser',createHash('sha256').update(accountId).digest('hex'));
  const marker=path.join(root,'browser.json');
  let selected;
  try{selected=JSON.parse(await io.readFile(marker,'utf8')).kind;}catch(error){if(error.code!=='ENOENT')throw Error('MyPad 瀏覽器設定無法讀取，請檢查資料夾權限。');}
  if(selected&&!['chrome','edge'].includes(selected))throw Error('MyPad 瀏覽器設定無效。');
  const available=[];
  for(const browser of candidates(env))try{if((await io.stat(browser.exe)).isFile())available.push(browser);}catch(error){if(!['ENOENT','ENOTDIR'].includes(error.code))throw Error('無法檢查瀏覽器，請確認安裝目錄權限。');}
  // 固定原瀏覽器，避免升級後換瀏覽器而失去原登入；缺少時清楚提示，不退回多帳號視窗。
  const browser=selected?available.find(b=>b.kind===selected):available[0];
  if(!browser)throw Error(selected?'請重新安裝原先使用的 '+(selected==='chrome'?'Google Chrome':'Microsoft Edge')+'，再按「開啟看板」。原看板與登入資料保留。':'請先安裝 Google Chrome 或 Microsoft Edge，再按「開啟看板」。');
  const profile=path.join(root,browser.kind);
  await io.mkdir(profile,{recursive:true});
  await launch(browser.exe,['--user-data-dir='+profile,'--no-first-run','--new-window',href],spawnProcess,graceMs);
  if(!selected)await io.writeFile(marker,JSON.stringify({schema:1,kind:browser.kind})+'\n','utf8');
}
module.exports={boardUrl,candidates,launch,openBoard};
