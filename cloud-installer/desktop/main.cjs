/** 雲端安裝器的唯一特權層；畫面只能使用明確列出的操作。 */
const {app,BrowserWindow,ipcMain,dialog,shell,safeStorage,clipboard}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {Vault}=require('./vault.cjs');
// 驗收可指定獨立本機資料目錄；省略時完全沿用既有教師的加密設定。
const testProfile=app.commandLine.getSwitchValue('mypad-profile');
if(testProfile){if(!path.isAbsolute(testProfile))throw Error('驗收目錄必須是絕對路徑。');require('node:fs').mkdirSync(testProfile,{recursive:true});app.setPath('userData',testProfile);}
let win,vault,bundle,session=null,client=null,engine,authBusy=false,actionBusy=false,model,google,auth,online,packagedBundle,available=null,updateNotice='',downloadProgress=null;
const page=path.join(__dirname,'../ui/index.html'),pageUrl=pathToFileURL(page).href;
const links={api:'https://script.google.com/home/usersettings',cloud:'https://console.cloud.google.com/auth/clients',enable:'https://console.cloud.google.com/apis/library/script.googleapis.com',drive:'https://console.cloud.google.com/apis/library/drive.googleapis.com',brand:'https://console.cloud.google.com/auth/overview'};
async function open(url){
  const u=new URL(url);if(u.protocol!=='https:'||!['accounts.google.com','script.google.com','console.cloud.google.com','github.com'].includes(u.hostname))throw Error('不允許開啟這個網址。');
  await shell.openExternal(u.href);
}
async function readJsonFile(kind){
  const chosen=await dialog.showOpenDialog(win,{title:kind==='installed'?'匯入安裝工具的電腦版 OAuth JSON':'匯入看板的網頁 OAuth JSON',properties:['openFile'],filters:[{name:'Google OAuth JSON',extensions:['json']}]});
  if(chosen.canceled)return null;
  const stat=await fs.stat(chosen.filePaths[0]);if(stat.size>100000)throw Error('JSON 檔案過大，請選 Google 下載的用戶端檔案。');
  return model.parseClient(await fs.readFile(chosen.filePaths[0],'utf8'),kind);
}
async function token(){
  if(!session||!client)throw Error('請先登入 Google。');
  if(session.tokens.expiresAt<Date.now()+90000){
    if(!session.tokens.refresh_token)throw Error('登入已過期，請重新連接 Google。');
    const next=await auth.exchange(client,{grant_type:'refresh_token',refresh_token:session.tokens.refresh_token});
    session.tokens={...session.tokens,...next};await vault.put('session',session);
  }
  return session.tokens.access_token;
}
function requireAccount(){if(!session?.account)throw Error('請先登入 Google。');return session.account;}
const targetKey=()=> 'target-'+createHash('sha256').update(requireAccount().sub).digest('hex');
// 接續舊工作時使用該工作原先核對的版本，避免新下載改變進行中的安裝。
async function selectJobBundle(job){
  try{engine.bundle=job.bundleVersion===packagedBundle.version?packagedBundle:await online.load(job.bundleVersion);return;}catch{}
  // 覆蓋安裝新工具後，舊 EXE 的內附負載可能已不存在；一般更新已有 DPAPI 保護的完整原稿與目標稿。
  // 只從完整且指紋相符的原工作恢復，不能改用新版本替換未完成工作。
  try{
    if(job.mode==='update'&&model.digest(job.original)===job.originalDigest&&model.digest(job.desired)===job.desiredDigest&&model.identify(job.desired).code.source.match(/VERSION:\s*'([^']+)'/)?.[1]===job.bundleVersion){
      engine.bundle={version:job.bundleVersion,files:model.cleanFiles(job.desired)};return;
    }
  }catch{}
  throw Error('此工作需要雲端 '+job.bundleVersion+' 的原版本。快取或加密備份缺少／驗證失敗，請用原工具接續；原看板未變更。');
}
async function runJob(job){
  await selectJobBundle(job);
  const result=await engine.run(job,requireAccount());
  if(job.phase==='complete')try{await vault.put(targetKey(),{scriptId:job.scriptId,deploymentId:job.deploymentId,title:job.title,webUrl:job.webUrl,version:job.bundleVersion});}catch{result.warning=(result.warning||'')+' 雲端部署已完成，但無法記住本機捷徑。請保留原看板網址並檢查磁碟空間。';}
  return result;
}
async function getJob(id){const job=await vault.get(id);if(!job||job.account.sub!==requireAccount().sub)throw Error('找不到此帳號的安裝工作。');return job;}
function notify(job){if(win&&!win.isDestroyed())win.webContents.send('cloud:progress',job);}
async function state(){
  const jobs=[];for(const key of await vault.list()){const j=await vault.get(key);if(j?.account.sub===session?.account.sub)jobs.push(model.publicJob(j));}
  return {version:app.getVersion(),cloudVersion:bundle.version,available:available?{version:available.manifest.version,newer:available.newer}:null,updateNotice,downloadProgress,clientConfigured:!!client,clientProject:client?.project_id || '',account:session?.account || null,target:session?.account?await vault.get(targetKey()):null,jobs:jobs.sort((a,b)=>b.startedAt.localeCompare(a.startedAt)),busy:engine?.busy || authBusy};
}
const actions={
  // 僅允許固定聯絡信箱，不讓 renderer 傳入任意外部網址。
  async contactMaker(){await shell.openExternal('mailto:coollinyoung@gmail.com');},
  state,
  async checkOnline(){if(engine.busy||authBusy)throw Error('請等待目前工作完成。');downloadProgress=null;available=await online.check(bundle.version);updateNotice=available.newer?'已找到新版，下載只更新此工具的程式來源；正式看板需另按更新。':'工具已備妥最新雲端程式。若原看板尚未套用，請按「一鍵更新原看板」。';return state();},
  async downloadOnline(){
    if(engine.busy||authBusy||!available?.newer)throw Error('請先檢查新版，並等待目前工作完成。');
    try{const next=await online.receive(available.envelope,bundle.version);await vault.put('online-version',next.version);bundle=next;available=null;updateNotice='新版已下載並驗證，尚未套用。請按「一鍵更新原看板」或「備份並更新原看板」。';}
    catch(error){downloadProgress=null;updateNotice='下載或本機保存未完成，原看板未變更。請檢查網路與磁碟空間後重試。';throw error;}
    downloadProgress=null;return state();
  },
  async importClient(){if(engine.busy||authBusy)throw Error('請等待目前工作完成。');const next=await readJsonFile('installed');if(!next)return state();client=next;session=null;await vault.put('client',client);await vault.put('session',null);return state();},
  async login(){
    if(!client)throw Error('請先完成一次性設定，匯入電腦版 OAuth JSON。');if(authBusy||engine.busy)throw Error('已有工作進行中。');authBusy=true;
    try{session=await auth.authorize(client,open);await vault.put('session',session);return state();}finally{authBusy=false;}
  },
  async logout(){if(engine.busy||authBusy)throw Error('請等待目前工作完成。');session=null;await vault.put('session',null);return state();},
  async projects(){requireAccount();return(await google.projects()).map(p=>({id:p.id,name:p.name}));},
  async deployments(value){const sid=model.scriptId(value);await engine.owned(sid,requireAccount());return(await google.deployments(sid)).filter(d=>d.deploymentConfig.versionNumber&&d.entryPoints?.some(p=>p.entryPointType==='WEB_APP')).map(d=>({id:d.deploymentId,version:d.deploymentConfig.versionNumber,url:model.entry(d).url,description:d.deploymentConfig.description || ''}));},
  async create(title){engine.bundle=bundle;const job=await engine.newInstall(requireAccount(),title);return runJob(job);},
  async update(value){engine.bundle=bundle;const job=await engine.newUpdate(requireAccount(),model.scriptId(value.scriptId),String(value.deploymentId));return runJob(job);},
  async quickUpdate(){const target=await vault.get(targetKey());if(!target)throw Error('請先選擇一次原看板。');return actions.update(target);},
  async resume(id){return runJob(await getJob(id));},
  async importWeb(id){const job=await getJob(id);await selectJobBundle(job);if(engine.busy)throw Error('請等待目前操作完成。');const web=await readJsonFile('web');if(!web)return model.publicJob(job);await engine.configure(job,web);return runJob(job);},
  async authorizeAgain(id){const job=await getJob(id);if(job.phase!=='awaiting-google'||!job.bootstrapKey)throw Error('目前不需開啟 Google 安裝授權。');await open(job.webUrl+'#'+job.bootstrapKey);job.error='';await engine.save(job);return model.publicJob(job);},
  async rollback(id){const job=await getJob(id);const answer=await dialog.showMessageBox(win,{type:'question',buttons:['取消','復原原版本'],defaultId:0,cancelId:0,title:'復原 MyPad 程式版本',message:'將此工作還原到更新前的程式版本。',detail:'原看板網址、登入設定與課程資料保持不變。若雲端有其他修改，工具會停止以避免覆寫。'});if(answer.response===1)await engine.rollback(job,requireAccount());return state();},
  async openJob(id){return engine.openCompleted(await getJob(id));},
  async editor(id){const job=await getJob(id);await open('https://script.google.com/home/projects/'+job.scriptId+'/edit');},
  async copyUrl(id){const job=await getJob(id);if(job.webUrl)clipboard.writeText(job.webUrl);},
  async link(name){if(name==='guide'){const file=app.isPackaged?path.join(process.resourcesPath,'使用說明.html'):path.join(__dirname,'../GUIDE.html');const result=await shell.openPath(file);if(result)throw Error('無法開啟說明文件，請以瀏覽器開啟安裝目錄 resources 內的「使用說明.html」。');return;}if(!links[name])throw Error('未知說明頁面。');await open(links[name]);},
};
function createWindow(){
  win=new BrowserWindow({width:1240,height:900,minWidth:940,minHeight:700,backgroundColor:'#edf2f8',title:'MyPad 雲端安裝與更新',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',(event,url)=>{if(url!==pageUrl)event.preventDefault();});
  win.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
  win.loadFile(page);
  win.on('close',event=>{if(engine.busy||authBusy||actionBusy){event.preventDefault();dialog.showMessageBox(win,{type:'info',message:'目前正在執行 Google 操作，請等待完成後關閉。'});}});
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
 app.whenReady().then(async()=>{
  try{
   model=await import('../lib/model.mjs');auth=await import('../lib/auth.mjs');const {Google}=await import('../lib/google.mjs'),{Engine}=await import('../lib/engine.mjs');
   vault=new Vault(path.join(app.getPath('userData'),'vault'),safeStorage);
   const bytes=await fs.readFile(path.join(__dirname,'../payload/bundle.json'));
   const integrity=JSON.parse(await fs.readFile(path.join(__dirname,'../payload/integrity.json'),'utf8'));
   if(createHash('sha256').update(bytes).digest('hex')!==integrity.sha256)throw Error('安裝包完整性不符，請重新下載。');
   packagedBundle=bundle=JSON.parse(bytes);
   const {OnlineBundles,compare}=await import('../lib/online-bundles.mjs'),{UPDATE_KEY}=await import('../lib/update-key.mjs');
   online=new OnlineBundles({directory:path.join(app.getPath('userData'),'cloud-bundles'),key:UPDATE_KEY,toolVersion:app.getVersion(),onProgress:value=>{downloadProgress=value;if(win&&!win.isDestroyed())win.webContents.send('cloud:download',value);}});
   const cached=await vault.get('online-version');
   if(cached)try{if(compare(cached,bundle.version)>0)bundle=await online.load(cached);}catch{updateNotice='先前下載無法驗證，目前使用內附版本。請重新檢查新版。';}
   client=await vault.get('client');session=await vault.get('session');
   google=new Google(token);engine=new Engine({api:google,store:vault,bundle,open,onChange:notify});
   ipcMain.handle('cloud:action',async(event,{action,value}={})=>{
    if(event.sender!==win?.webContents||event.senderFrame!==win.webContents.mainFrame||event.senderFrame.url!==pageUrl)throw Error('不允許的操作來源。');
    if(!Object.hasOwn(actions,action))return{ok:false,error:'未知操作。'};
    // 一次只允許一項具狀態的操作；避免連點、背景核對或切帳號彼此交錯。
    if(action==='state')return{ok:true,value:await state()};
    if(actionBusy)return{ok:false,error:'目前操作仍在進行，請稍候。'};
    actionBusy=true;
    try{return{ok:true,value:await actions[action](value)};}catch(error){return{ok:false,error:String(error.message || '操作失敗。').slice(0,600)};}finally{actionBusy=false;}
   });
   createWindow();
  }catch(error){dialog.showErrorBox('MyPad 安裝工具無法啟動',error.message);app.quit();}
 });
 app.on('window-all-closed',()=>app.quit());
}
