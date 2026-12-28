/** 雲端安裝器的唯一特權層；畫面只能使用明確列出的操作。 */
const {app,BrowserWindow,ipcMain,dialog,shell,safeStorage,clipboard}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {Vault}=require('./vault.cjs');
const {matchingUpdates,unfinished,reconcileUpdates}=require('./update-history.cjs');
const {openBoard,closeTeachingWindows}=require('./board-browser.cjs');
const {Operations,allowClose}=require('./operations.cjs');
const operations=new Operations();
const {boardRequest,checkTarget}=require('./board-updates.cjs');
// 等前端註冊完成才取走請求，冷啟動和第二次開啟使用相同流程。
let pendingBoardCheck=null;
// 驗收可指定獨立本機資料目錄；省略時完全沿用既有教師的加密設定。
const testProfile=app.commandLine.getSwitchValue('mypad-profile');
if(testProfile){if(!path.isAbsolute(testProfile))throw Error('驗收目錄必須是絕對路徑。');require('node:fs').mkdirSync(testProfile,{recursive:true});app.setPath('userData',testProfile);}
let win,vault,bundle,session=null,client=null,engine,authBusy=false,model,google,auth,online,packagedBundle,available=null,updateNotice='',downloadProgress=null,inspection=null;
let toolUpdates=null,toolAvailable=null,toolReady=null,toolNotice='',afterToolUpdate=false;
const page=path.join(__dirname,'../ui/index.html'),pageUrl=pathToFileURL(page).href;
const links={api:'https://script.google.com/home/usersettings',cloud:'https://console.cloud.google.com/auth/clients',enable:'https://console.cloud.google.com/apis/library/script.googleapis.com',drive:'https://console.cloud.google.com/apis/library/drive.googleapis.com',brand:'https://console.cloud.google.com/auth/overview'};
async function open(url){
  const u=new URL(url);if(u.protocol!=='https:'||!['accounts.google.com','script.google.com','console.cloud.google.com'].includes(u.hostname))throw Error('不允許開啟這個網址。');
  const launch=u.hostname==='script.google.com'&&u.pathname.startsWith('/macros/')
    ?openBoard({url:u.href,accountId:requireAccount().sub,userData:app.getPath('userData')})
    :shell.openExternal(u.href);
  await operations.launch(launch);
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
    const next=await auth.exchange(client,{grant_type:'refresh_token',refresh_token:session.tokens.refresh_token},operations.fetch);
    operations.signal?.throwIfAborted();
    session.tokens={...session.tokens,...next};await vault.put('session',session);
  }
  return session.tokens.access_token;
}
const closeBoards=()=>closeTeachingWindows({accountId:session?.account?.sub,userData:app.getPath('userData')});
function requireAccount(){if(!session?.account)throw Error('請先登入 Google。');return session.account;}
const targetKey=()=> 'target-'+createHash('sha256').update(requireAccount().sub).digest('hex');
// 只讀取正式部署對應的不可變版本；本機負載版本不代表老師的看板已更新。
async function inspectTarget(target,reconcile=false){
  // 檢查更新時同時核對專案與部署。已下載的版本只代表可用來源，不能用來推定教師目前的正式版本。
  const meta=await engine.owned(target.scriptId,requireAccount());
  const deployment=await google.deployment(target.scriptId,target.deploymentId),web=model.entry(deployment);
  if(!deployment.deploymentConfig.versionNumber)throw Error('請選擇正式 /exec 看板。');
  if(target.webUrl&&target.webUrl!==web.url)throw Error('原看板網址不符，請重新確認要管理的看板。');
  const files=(await google.content(target.scriptId,deployment.deploymentConfig.versionNumber)).files;
  const version=model.cloudVersion(files);
  const checked={...target,title:meta.name,webUrl:web.url,version,checkedAt:new Date().toISOString()};
  if(reconcile)await reconcileUpdates({vault,account:requireAccount(),target:checked,deployment,files,model,google,bundle});
  return checked;
}
async function targetPending(target){
  const jobs=(await matchingUpdates(vault,requireAccount(),target)).filter(unfinished);
  if(jobs.length>1)throw Error('原看板有多筆未完成的更新，已停止以保護原部署。請聯絡管理員核對原專案。');
  return jobs[0]||null;
}
// 接續舊工作時使用該工作原先核對的版本，避免新下載改變進行中的安裝。
async function selectJobBundle(job){
  // 接續舊工作時依工作記錄選擇程式包，避免把新版內容誤套到先前的部署階段。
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
  if(job.phase==='complete')try{inspection={scriptId:job.scriptId,deploymentId:job.deploymentId,title:job.title,webUrl:job.webUrl,version:job.bundleVersion,checkedAt:job.completedAt||new Date().toISOString()};await vault.put(targetKey(),inspection);}catch{result.warning=(result.warning||'')+' 雲端部署已完成，但無法記住本機捷徑。請保留原看板網址並檢查磁碟空間。';}
  return result;
}
// 本機仍保留加密紀錄供更新時核對。畫面只接收當前安裝與原部署待接續狀態。
async function activity(target){
  let latest=null,targetName=target?.title||'';
  const active=[];
  if(session?.account)for(const key of await vault.list()){
    const j=await vault.jobInfo(key);
    if(j?.account?.sub!==session.account.sub||j.id!==key)continue;
    if(j.mode==='install'){
      // 更新另一個看板不應中斷首次安裝。只以同一教師最近一次安裝判定進度。
      if(!latest||(j.startedAt||'')>(latest.startedAt||''))latest=j;
      // 只去掉工具為相同專案加入的識別碼，不更動教師自訂的標題。
      const suffix=' · '+key.slice(0,8);
      if(target?.scriptId&&target.scriptId===j.scriptId&&j.title===target.title&&target.title?.endsWith(suffix))
        targetName=target.title.slice(0,-suffix.length);
    }else if(j.mode==='update'&&target&&j.scriptId===target.scriptId&&j.deploymentId===target.deploymentId&&unfinished(j)){
      active.push(j);
    }
  }
  // 已確定未建立專案的舊錯誤不再列出。若 Google 可能已收到請求，保留原編號以防重建。
  const failedBeforeCreate=latest?.phase==='create-project'&&!latest.projectRequested&&latest.error;
  const pendingInstall=latest&&unfinished(latest)&&!failedBeforeCreate
    ?model.publicJob(latest):null;
  return {targetName,pendingInstall,targetPending:active.length===1?{id:active[0].id}:null};
}
async function getInstallation(id){
  if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id))throw Error('無效的工作編號。');
  const account=requireAccount();
  const {pendingInstall}=await activity(null);
  if(pendingInstall?.id!==id)throw Error('找不到此帳號進行中的首次安裝。');
  const job=await vault.get(id);
  if(!job||job.account?.sub!==account.sub||job.id!==id||job.mode!=='install'||!unfinished(job))
    throw Error('安裝進度已變更，請重新核對。');
  return job;
}
function notify(job){if(win&&!win.isDestroyed())win.webContents.send('cloud:progress',job);}
async function state(){
  const target=session?.account?await vault.get(targetKey()):null;
  const progress=await activity(target);
  return {version:app.getVersion(),cloudVersion:bundle.version,available:available?{version:available.manifest.version,newer:available.newer}:null,toolUpdate:toolAvailable?{version:toolAvailable.manifest.version,newer:toolAvailable.newer,ready:!!toolReady}:null,toolNotice,afterToolUpdate,inspection,...progress,updateNotice,downloadProgress,clientConfigured:!!client,clientProject:client?.project_id || '',account:session?.account || null,target,busy:engine?.busy || authBusy};
}
const actions={
  // 僅允許固定聯絡信箱，不讓 renderer 傳入任意外部網址。
  async contactMaker(){await operations.launch(shell.openExternal('mailto:coollinyoung@gmail.com'));},
  state,
  async checkOnline(request){
    // Windows 工具與雲端看板各有自己的版本線。兩者的下載狀態和正式部署狀態需分開顯示。
    if(engine.busy||authBusy)throw Error('請等待目前工作完成。');downloadProgress=null;inspection=null;available=null;toolAvailable=null;toolReady=null;updateNotice='正在檢查更新…';
    try{
      if(request)checkTarget(request,session?.account?await vault.get(targetKey()):null);
      if(toolUpdates){toolAvailable=await toolUpdates.check();if(toolAvailable.newer)try{toolReady=await toolUpdates.verifyCached(toolAvailable.envelope);}catch{}}
      // 先升級工具，避免舊工具嘗試解讀要求新版工具的雲端負載。
      if(!toolAvailable?.newer)available=await online.check(bundle.version);
      const target=session?.account?await vault.get(targetKey()):null;
      if(target&&!toolAvailable?.newer)inspection=await inspectTarget(target,true);
      updateNotice=toolAvailable?.newer?'先更新 Windows 工具。工具重新開啟後，會接著檢查原雲端看板。':available?.newer?'已找到新版。先下載，等授課結束後再更新。':'版本已核對。已備妥的程式不必重複下載。';
    }
    catch(error){inspection=null;updateNotice='版本尚未核對完成，原看板未變更。請重試「檢查更新」。';throw error;}
    return state();
  },
  async downloadOnline(){
    if(toolAvailable?.newer){
      if(engine.busy||authBusy)throw Error('請等待目前工作完成。');
      try{toolReady=await toolUpdates.receive(toolAvailable.envelope);updateNotice='Windows 工具下載並驗證完成。按「結束授課並更新」後安裝，會保留原 Google 授權與看板設定。';}
      catch(error){toolReady=null;updateNotice='工具下載未完成，原工具與看板保留。請重試下載。';throw error;}
      finally{downloadProgress=null;}
      return state();
    }
    if(engine.busy||authBusy||!available?.newer)throw Error('請先檢查新版，並等待目前工作完成。');
    try{const next=await online.receive(available.envelope,bundle.version);operations.commit();await vault.put('online-version',next.version);bundle=next;available=null;updateNotice='下載與驗證完成。上課結束後按「結束授課並更新」。';}
    catch(error){downloadProgress=null;updateNotice='下載或本機保存未完成，原看板未變更。請檢查網路與磁碟空間後重試。';throw error;}
    downloadProgress=null;return state();
  },
  async importClient(){if(engine.busy||authBusy)throw Error('請等待目前工作完成。');const next=await readJsonFile('installed');if(!next)return state();client=next;session=null;inspection=null;await vault.put('client',client);await vault.put('session',null);return state();},
  async login(){
    if(!client)throw Error('請先完成一次性設定，匯入電腦版 OAuth JSON。');if(authBusy||engine.busy)throw Error('已有工作進行中。');authBusy=true;
    try{
      const next=await auth.authorize(client,open,{signal:operations.signal});
      operations.commit();
      await vault.put('session',next);
      session=next;inspection=null;
    }finally{authBusy=false;}
    return state();
  },
  async logout(){if(engine.busy||authBusy)throw Error('請等待目前工作完成。');session=null;inspection=null;await vault.put('session',null);return state();},
  async projects(){requireAccount();return(await google.projects()).map(p=>({id:p.id,name:p.name}));},
  async deployments(value){const sid=model.scriptId(value);await engine.owned(sid,requireAccount());return(await google.deployments(sid)).filter(d=>d.deploymentConfig.versionNumber&&d.entryPoints?.some(p=>p.entryPointType==='WEB_APP')).map(d=>({id:d.deploymentId,version:d.deploymentConfig.versionNumber,url:model.entry(d).url,description:d.deploymentConfig.description || ''}));},
  async create(title){engine.bundle=bundle;const job=await engine.newInstall(requireAccount(),title);return runJob(job);},
  async selectTarget(value){
    const target=await inspectTarget({scriptId:model.scriptId(value.scriptId),deploymentId:String(value.deploymentId)});
    operations.commit();
    await vault.put(targetKey(),target);inspection=null;updateNotice='已記住原看板。請按「檢查更新」；此步驟沒有更新或重建看板。';return state();
  },
  async quickUpdate(){
    // 先處理啟動工具，再考慮切換看板。使用者按確認後重讀雲端狀態，避免沿用對話框打開前的結果。
    if(toolAvailable?.newer)return actions.installToolUpdate();
    const target=await vault.get(targetKey());if(!target)throw Error('請先選擇一次原看板。');
    if(!inspection||inspection.scriptId!==target.scriptId||inspection.deploymentId!==target.deploymentId)throw Error('請先按「檢查更新」，確認原看板版本。');
    const pending=await targetPending(target);
    const answer=await dialog.showMessageBox(win,{type:'question',buttons:['繼續授課，稍後再更新','結束授課並更新'],defaultId:0,cancelId:0,title:'更新原雲端看板',message:pending?'接續上次尚未完成的更新？':'現在更新「'+target.title+'」？',detail:'將自動關閉本帳號的專用看板視窗，保存程式備份，再更新原部署。原網址、登入設定、課程與附件保留；請先讓師生完成目前操作。'});
    if(answer.response!==1)return{canceled:true};
    // 確認視窗開啟期間可能已有其他電腦更新，不能直接接續先前快照。
    inspection=null;
    inspection=await inspectTarget(target,true);
    const active=await targetPending(target);
    if(active){
      if(active.id!==pending?.id)throw Error('更新工作已變更，請重新檢查更新。');
      await closeBoards();
      return runJob(active);
    }
    if(model.compareVersions(inspection.version,bundle.version)>=0)return{alreadyCurrent:true};
    if(pending)throw Error('上次工作已結束，請再按「檢查更新」確認下一版。');
    await closeBoards();
    engine.bundle=bundle;
    const job=await engine.newUpdate(requireAccount(),target.scriptId,target.deploymentId);
    return runJob(job);
  },
  async installToolUpdate(){
    // 升級 Windows 工具不應建立新看板。交給外部更新程序前要核對快取檔並保留目前的本機設定。
    if(!app.isPackaged||!toolAvailable?.newer||!toolReady)throw Error('請先下載並驗證新版 Windows 工具。');
    if(engine.busy||authBusy)throw Error('請等待目前工作完成。');
    const answer=await dialog.showMessageBox(win,{type:'question',buttons:['繼續授課，稍後再更新','結束授課並更新'],defaultId:0,cancelId:0,title:'更新 Windows 雲端工具',message:'安裝工具 '+toolAvailable.manifest.version+' 並重新開啟？',detail:'將自動關閉本帳號的專用看板視窗，備份本機加密授權與工作紀錄，再覆蓋安裝。原 Google 看板、網址與課程不變；重新開啟後會自動檢查雲端看板是否也需要更新。'});
    if(answer.response!==1)return{canceled:true};
    const checked=await toolUpdates.verifyCached(toolReady.envelope);
    operations.commit();
    const {installedScope,launchToolUpdate}=require('./tool-update-launch.cjs');
    const scope=await installedScope(process.execPath);
    await closeBoards();
    await launchToolUpdate({profile:app.getPath('userData'),installer:checked.file,manifest:checked.manifest,executable:process.execPath,scope,runner:path.join(__dirname,'tool-update-runner.ps1'),testProfile:!!testProfile});
    // 獨立程序已回報就緒。讓 IPC 回應完成後正常關閉，不使用父程序子行程安裝。
    setTimeout(()=>{if(win&&!win.isDestroyed())win.destroy();app.quit();},300);
    return{installingTool:true};
  },
  async updateFolder(){const directory=path.join(app.getPath('userData'),'tool-updates');await fs.mkdir(directory,{recursive:true});const error=await shell.openPath(directory);if(error)throw Error('無法開啟更新下載資料夾。');},
  async openTarget(intent){const target=await vault.get(targetKey());if(!target)throw Error('請先選擇原看板。');const url=new URL(target.webUrl);if(['save','load','hostsave','hostload'].includes(intent)){url.searchParams.delete('board');url.searchParams.set('view','home');url.searchParams.set('vault',intent)}await open(url.href);},
  async copyTarget(){const target=await vault.get(targetKey());if(!target)throw Error('請先選擇原看板。');clipboard.writeText(target.webUrl);},
  async resume(id){return runJob(await getInstallation(id));},
  async importWeb(id){const job=await getInstallation(id);await selectJobBundle(job);if(engine.busy)throw Error('請等待目前操作完成。');const web=await readJsonFile('web');if(!web)return model.publicJob(job);await engine.configure(job,web);return runJob(job);},
  async authorizeAgain(id){const job=await getInstallation(id);if(job.phase!=='awaiting-google'||!job.bootstrapKey)throw Error('目前不需開啟 Google 安裝授權。');await open(job.webUrl+'#'+job.bootstrapKey);job.error='';await engine.save(job);return model.publicJob(job);},
  async editor(id){const job=await getInstallation(id);await open('https://script.google.com/home/projects/'+job.scriptId+'/edit');},
  async copyUrl(id){const job=await getInstallation(id);if(job.webUrl)clipboard.writeText(job.webUrl);},
  async link(name){if(name==='guide'){const file=app.isPackaged?path.join(process.resourcesPath,'使用說明.html'):path.join(__dirname,'../GUIDE.html');const result=await shell.openPath(file);if(result)throw Error('無法開啟說明文件，請以瀏覽器開啟安裝目錄 resources 內的「使用說明.html」。');return;}if(!links[name])throw Error('未知說明頁面。');await open(links[name]);},
};
function createWindow(){
  win=new BrowserWindow({width:1240,height:900,minWidth:940,minHeight:700,backgroundColor:'#edf2f8',title:'MyPad 雲端安裝與更新',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',(event,url)=>{if(url!==pageUrl)event.preventDefault();});
  win.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
  win.loadFile(page);
  allowClose(win,dialog,operations);
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 pendingBoardCheck=boardRequest(process.argv);
 app.on('second-instance',(_event,argv)=>{
  const request=boardRequest(argv);
  if(request) pendingBoardCheck=request;
  if(!win||win.isDestroyed())return;
  if(win.isMinimized())win.restore();
  win.show();win.focus();
  if(request)win.webContents.send('cloud:board-check');
 });
 app.whenReady().then(async()=>{
  try{
   model=await import('../lib/model.mjs');auth=await import('../lib/auth.mjs');const {Google}=await import('../lib/google.mjs'),{Engine}=await import('../lib/engine.mjs');
   vault=new Vault(path.join(app.getPath('userData'),'vault'),safeStorage);
   const bytes=await fs.readFile(path.join(__dirname,'../payload/bundle.json'));
   const integrity=JSON.parse(await fs.readFile(path.join(__dirname,'../payload/integrity.json'),'utf8'));
   if(createHash('sha256').update(bytes).digest('hex')!==integrity.sha256)throw Error('安裝包完整性不符，請重新下載。');
   packagedBundle=bundle=JSON.parse(bytes);
   const {OnlineBundles,compare}=await import('../lib/online-bundles.mjs'),{UPDATE_KEY}=await import('../lib/update-key.mjs');
   online=new OnlineBundles({directory:path.join(app.getPath('userData'),'cloud-bundles'),key:UPDATE_KEY,toolVersion:app.getVersion(),fetcher:operations.fetch,onProgress:value=>{downloadProgress=value;if(win&&!win.isDestroyed())win.webContents.send('cloud:download',value);}});
   const {ToolUpdates}=await import('../lib/tool-updates.mjs');
   toolUpdates=new ToolUpdates({directory:path.join(app.getPath('userData'),'tool-updates'),key:UPDATE_KEY,current:app.getVersion(),fetcher:operations.fetch,onProgress:value=>{downloadProgress=value;if(win&&!win.isDestroyed())win.webContents.send('cloud:download',value);}});
   afterToolUpdate=app.commandLine.hasSwitch('after-tool-update');
   try{
     const result=JSON.parse((await fs.readFile(path.join(app.getPath('userData'),'tool-updates','install-result.json'),'utf8')).replace(/^\uFEFF/,''));
     // 手動覆蓋安裝後，舊版安裝回條不能用來判斷新版失敗。
     if(result.ok&&result.version===app.getVersion())toolNotice='Windows 工具已更新至 '+app.getVersion()+'，Google 授權與看板設定保留。';
     else if(!result.version||compare(result.version,app.getVersion())>=0)toolNotice='上次工具更新未完成（'+String(result.code).replace(/[^A-Z_]/g,'').slice(0,40)+'），原資料保留。可重新檢查更新或開啟下載資料夾覆蓋安裝。';
   }catch{}
   const cached=await vault.get('online-version');
   if(cached)try{if(compare(cached,bundle.version)>0)bundle=await online.load(cached);}catch{updateNotice='先前下載無法驗證，目前使用內附版本。請重新檢查新版。';}
   client=await vault.get('client');session=await vault.get('session');
   google=new Google(token,operations.fetch);engine=new Engine({api:google,store:vault,bundle,open,onChange:notify,wait:operations.wait});
   ipcMain.handle('cloud:action',async(event,{action,value}={})=>{
    if(event.sender!==win?.webContents||event.senderFrame!==win.webContents.mainFrame||event.senderFrame.url!==pageUrl)throw Error('不允許的操作來源。');
    if(action==='takeBoardCheck'){const value=pendingBoardCheck;pendingBoardCheck=null;return{ok:true,value};}
    if(action==='cancel')return{ok:true,value:operations.stop()};
    if(!Object.hasOwn(actions,action))return{ok:false,error:'未知操作。'};
    // 一次只允許一項具狀態的操作；避免連點、背景核對或切帳號彼此交錯。
    if(action==='state')return{ok:true,value:await state()};
    try{return{ok:true,value:await operations.run(action,()=>actions[action](value))};}
    catch(error){
      const message=error.name==='TimeoutError'?'連線逾時，請檢查網路後重試。':error.message==='fetch failed'?'無法連線，請檢查網路後重試。':error.message;
      if(/github|coollinyoung\//i.test(message))return{ok:false,error:'更新服務暫時無法連線，請檢查網路後重試。'};
      return{ok:false,error:String(message||'操作失敗。').slice(0,600)};
    }
   });
   createWindow();
  }catch(error){dialog.showErrorBox('MyPad 安裝工具無法啟動',error.message);app.quit();}
 });
 app.on('window-all-closed',()=>app.quit());
}
