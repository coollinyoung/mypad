/**
 * 可中斷接續的部署工作。每次可能變更雲端前，先寫入本機加密日誌。
 * 更新不執行初始化、不讀寫 Script Properties 或課程 Drive 檔案。
 */
import {id,clone,cleanFiles,digest,entry,identify,mergeUpdate,withWeb,seal,publicJob} from './model.mjs';
import {compare,validVersion} from './online-bundles.mjs';
import {bootstrapFiles} from './bootstrap.mjs';
export class Engine {
  constructor({api,store,bundle,open,onChange=()=>{},wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}) { Object.assign(this,{api,store,bundle,open,onChange,wait});this.busy=false; }
  async save(job) { await this.store.put(job.id,job);this.onChange(publicJob(job)); }
  async owned(scriptId,account) {
    const meta=await this.api.owner(scriptId);
    if(meta.trashed||!meta.owners?.some(o=>o.me&&o.emailAddress?.toLowerCase()===account.email)) throw Error('只有原專案擁有者可安裝或更新這個 MyPad。');
    return meta;
  }
  async newInstall(account,title='MyPad 共學牆') {
    const job={id:id(),mode:'install',phase:'create-project',account:clone(account),startedAt:new Date().toISOString(),bundleVersion:this.bundle.version};
    job.title=(String(title).trim().slice(0,70)||'MyPad 共學牆')+' · '+job.id.slice(0,8);
    job.receiptName='MyPad 安裝回條 - '+job.id;job.receiptNonce=id();
    await this.save(job);return job;
  }
  async newUpdate(account,scriptId,deploymentId) {
    // 取出專案草稿與目前正式版本，先確認內容一致。備份必須在第一個外部寫入前落盤。
    const meta=await this.owned(scriptId,account), original=cleanFiles((await this.api.content(scriptId)).files);
    const current=identify(original).code.source.match(/VERSION:\s*'([^']+)'/)?.[1];
    if(validVersion(current)&&compare(current,this.bundle.version)>0)throw Error('正式看板版本較新，請先檢查並下載新版；版本復原請使用原工作紀錄。');
    const deployed=await this.api.deployment(scriptId,deploymentId), web=entry(deployed);
    if(!deployed.deploymentConfig.versionNumber) throw Error('不能更新測試部署，請選擇正式 /exec 部署。');
    // 若有未發布的程式修改，先停止，避免替老師把尚未完成的草稿發布出去。
    const live=cleanFiles((await this.api.content(scriptId,deployed.deploymentConfig.versionNumber)).files);
    if(digest(original)!==digest(live)) throw Error('專案存在尚未發布的修改。請先保存並處理編輯器草稿，再使用一鍵更新。');
    const desired=mergeUpdate(original,this.bundle.files,web);
    const job={id:id(),mode:'update',phase:'upload',account:clone(account),scriptId,deploymentId,title:meta.name,webUrl:web.url,webConfig:web.entryPointConfig,original,desired,originalDigest:digest(original),desiredDigest:digest(desired),oldConfig:clone(deployed.deploymentConfig),oldVersion:deployed.deploymentConfig.versionNumber,startedAt:new Date().toISOString(),bundleVersion:this.bundle.version};
    // 完整來源備份先持久化；包含客製檔案但不送回前端、不上傳 GitHub。
    await this.save(job);return job;
  }
  async sameDeployment(job,allowNew=true) {
    // 版本可變，原網址、執行身分及存取範圍不可跟著變。只接受這筆工作能解釋的版本轉換。
    const d=await this.api.deployment(job.scriptId,job.deploymentId),w=entry(d);
    if(w.url!==job.webUrl||(![job.oldVersion,...(allowNew?[job.newVersion]:[])].filter(Boolean).includes(d.deploymentConfig.versionNumber))) throw Error('雲端部署已被其他操作變更，工具已停止，避免覆蓋他人的更新。');
    if(job.mode==='update'&&['access','executeAs'].some(k=>w.entryPointConfig[k]!==job.webConfig[k])) throw Error('原部署的存取設定已變更，停止更新。');
    return d;
  }
  async confirmedDeployment(job,version,access) {
    // Google PUT 成功後，GET 可能暫時仍讀到本工作的舊版本。
    // 僅重讀已知版本，不重送更新；遇到別人的版本或網址／權限改動仍立即停止。
    const known=[job.oldVersion,job.configuredVersion,job.newVersion].filter(Number.isInteger);
    for(let attempt=0;attempt<16;attempt++){
      const d=await this.api.deployment(job.scriptId,job.deploymentId),w=entry(d),current=d.deploymentConfig.versionNumber;
      if(w.url!==job.webUrl||!known.includes(current))throw Error('雲端部署已被其他操作變更，工具已停止，避免覆蓋他人的更新。');
      const allowedAccess=job.mode==='update'?[job.webConfig.access]:['MYSELF',access];
      if(!allowedAccess.includes(w.entryPointConfig.access))throw Error('部署存取設定已變更，停止更新。');
      if(current===version&&w.entryPointConfig.access===access)return d;
      if(attempt<15)await this.wait(4000);
    }
    throw Error('Google 仍在同步部署狀態。工作進度已保存，請稍後按「繼續／重新核對」；工具不會重建專案或網址。');
  }
  async upload(job,files,allowedDigests) {
    // 先比對內容摘要。目標已存在代表上次可能成功但回應遺失，來源不在允許清單則停止覆寫。
    const current=cleanFiles((await this.api.content(job.scriptId)).files),target=digest(files);
    if(digest(current)===target)return;
    if(!allowedDigests.includes(digest(current))) throw Error('雲端程式已被其他視窗修改，停止覆蓋；原備份仍保留。');
    await this.api.putContent(job.scriptId,files);
    for(let attempt=0;attempt<16;attempt++){
      const actual=digest((await this.api.content(job.scriptId)).files);
      if(actual===target)return;
      if(!allowedDigests.includes(actual))throw Error('上傳後發現其他程式修改，尚未切換正式部署。');
      if(attempt<15)await this.wait(4000);
    }
    throw Error('Google 仍在同步程式內容。原部署尚未切換，請稍後按「繼續／重新核對」。');
  }
  async version(job,key,files) {
    // description 含工作 ID 與階段，供中斷後查找。建立前先保存 pendingVersion，避免回應遺失後連續建立版本。
    const description='MyPad '+this.bundle.version+' / '+job.id+' / '+key;
    const matches=(await this.api.versions(job.scriptId)).filter(v=>v.description===description);
    let version=matches[0];
    if(!version){
      if(job.pendingVersion===key) throw Error('上次建立版本的結果尚未確認，請稍後再按繼續；工具不會重複建立版本。');
      job.pendingVersion=key;await this.save(job);
      try { version=await this.api.createVersion(job.scriptId,description); }
      catch(error){if(error.status && error.status<500){job.pendingVersion=null;await this.save(job);}throw error;}
    }
    if(digest((await this.api.content(job.scriptId,version.versionNumber)).files)!==digest(files)) throw Error('雲端版本內容比對不符，停止發布。');
    job.pendingVersion=null;await this.save(job);return version.versionNumber;
  }
  async run(job,account) {
    // 續作必須使用原帳號與原程式包。只有首次進入完成狀態才自動開啟瀏覽器，重試開啟不需要再部署。
    if(this.busy)throw Error('正在處理另一項操作，請稍候。');
    if(job.account.sub!==account.sub)throw Error('請使用建立這項工作的原教師帳號。');
    if(job.bundleVersion!==this.bundle.version)throw Error('此工作使用不同的雲端版本，請以原安裝工具完成或復原。');
    const wasComplete=job.phase==='complete';
    this.busy=true;job.error='';
    try {
      if(job.mode==='update') await this.update(job);
      else await this.install(job);
    }catch(e){job.error=e.message;await this.save(job);throw e;}finally{this.busy=false;}
    if(job.phase==='complete'&&!wasComplete)await this.openCompleted(job);
    return publicJob(job);
  }
  async openCompleted(job){
    if(job.phase!=='complete')throw Error('部署尚未完成，請先繼續核對。');
    // 啟動瀏覽器失敗不代表已核對完成的 Google 部署失敗。
    job.warning='';job.error='';
    try{await this.open(job.webUrl);}catch{job.warning='雲端部署已完成，但 Windows 無法開啟瀏覽器。請確認 Chrome／Edge 可正常啟動，再按「開啟 MyPad」重試。';}
    try{await this.save(job);}catch{job.warning+=' 雲端部署已完成，但本機狀態暫時無法保存。請保留看板網址並檢查磁碟空間。';this.onChange(publicJob(job));}
    return publicJob(job);
  }
  async update(job) {
    // 各階段可在同次執行依序完成，也可能從中間恢復。上傳專案、建立版本、切換正式部署是三次獨立操作。
    await this.owned(job.scriptId,job.account);
    if(job.phase==='upload'){
      await this.sameDeployment(job,false);
      await this.upload(job,job.desired,[job.originalDigest]);
      job.phase='version';await this.save(job);
    }
    if(job.phase==='version'){
      await this.sameDeployment(job,false);
      if(digest((await this.api.content(job.scriptId)).files)!==job.desiredDigest) throw Error('版本建立前發現其他程式修改，已停止。');
      job.newVersion=await this.version(job,'update',job.desired);job.phase='publish';await this.save(job);
    }
    if(job.phase==='publish'){
      const d=await this.sameDeployment(job);
      if(d.deploymentConfig.versionNumber!==job.newVersion)await this.api.updateDeployment(job.scriptId,job.deploymentId,{...job.oldConfig,versionNumber:job.newVersion,description:'MyPad '+job.bundleVersion});
      await this.confirmedDeployment(job,job.newVersion,job.webConfig.access);
      job.phase='complete';job.completedAt=new Date().toISOString();await this.save(job);
    }
  }
  async configure(job,client) {
    if(job.mode!=='install'||job.phase!=='google-settings')throw Error('目前工作尚未到 Google 登入設定階段。');
    if(!client.redirect_uris.includes(job.webUrl))throw Error('此 JSON 的重新導向 URI 未包含本看板網址。請在 Google 儲存正確 URI 後，重新下載 JSON 匯入。');
    const config={schema:1,version:'0.2.69',nonce:id(),email:job.account.email,scriptId:job.scriptId,webAppUrl:job.webUrl,clientId:client.client_id,clientSecret:client.client_secret,pickerEnabled:false,entryMode:'google',publicAppUrl:job.webUrl,oauthRedirectUrl:job.webUrl};
    const sealed=seal({jobId:job.id,receiptNonce:job.receiptNonce,config});
    job.bootstrapKey=sealed.key;job.envelope=sealed.envelope;
    job.configuredBootstrap=bootstrapFiles(this.bundle.files,job,sealed.envelope);job.phase='upload-settings';await this.save(job);
  }
  async install(job) {
    // 新專案尚無可用的正式網址。首次設定與既有看板更新的檢查不同，續作應沿用已取得的專案識別。
    if(job.phase==='create-project'){
      const found=(await this.api.projects()).filter(x=>x.name===job.title);
      if(found.length>1)throw Error('找到重複名稱的專案，請先確認要接續的專案。');
      if(found.length)job.scriptId=found[0].id;
      else {
        if(job.projectRequested)throw Error('上次建立專案的結果仍未出現在清單，請稍後繼續；工具不會重複建立。');
        job.projectRequested=true;await this.save(job);
        try { job.scriptId=(await this.api.createProject(job.title)).scriptId; }
        catch(error){if(error.status && error.status<500){job.projectRequested=false;await this.save(job);}throw error;}
      }
      job.phase='prepare-bootstrap';await this.save(job);
    }
    await this.owned(job.scriptId,job.account);
    if(job.phase==='prepare-bootstrap'){
      job.initialBootstrap=bootstrapFiles(this.bundle.files,job);
      const current=cleanFiles((await this.api.content(job.scriptId)).files || []);
      if(!job.initialDigest){
        if(current.some(f=>f.type!=='JSON'))throw Error('新建專案已有其他程式，停止覆蓋。');
        job.initialDigest=digest(current);await this.save(job);
      }
      await this.upload(job,job.initialBootstrap,[job.initialDigest]);
      job.bootstrapVersion=await this.version(job,'private',job.initialBootstrap);
      job.phase='private-deploy';await this.save(job);
    }
    if(job.phase==='private-deploy'){
      const description='MyPad private install '+job.id;
      let dep=(await this.api.deployments(job.scriptId)).find(d=>d.deploymentConfig.description===description);
      if(!dep){
        if(job.deploymentRequested)throw Error('上次部署結果尚未確認，請稍後繼續，避免建立重複入口。');
        job.deploymentRequested=true;await this.save(job);
        try { dep=await this.api.createDeployment(job.scriptId,{versionNumber:job.bootstrapVersion,manifestFileName:'appsscript',description}); }
        catch(error){if(error.status && error.status<500){job.deploymentRequested=false;await this.save(job);}throw error;}
      }
      const web=entry(dep);if(web.entryPointConfig.access!=='MYSELF')throw Error('安裝入口未保持私人，停止處理。');
      job.deploymentId=dep.deploymentId;job.webUrl=web.url;job.oldVersion=dep.deploymentConfig.versionNumber;
      job.phase='google-settings';await this.save(job);return;
    }
    if(job.phase==='google-settings')return;
    if(job.phase==='upload-settings'){
      const d=await this.api.deployment(job.scriptId,job.deploymentId);
      if(entry(d).entryPointConfig.access!=='MYSELF'||entry(d).url!==job.webUrl)throw Error('私人安裝部署被變更，已停止。');
      await this.upload(job,job.configuredBootstrap,[digest(job.initialBootstrap)]);
      job.configuredVersion=await this.version(job,'configured-private',job.configuredBootstrap);
      job.phase='authorize';await this.save(job);
    }
    if(job.phase==='authorize'){
      const d=await this.api.deployment(job.scriptId,job.deploymentId);
      if(![job.oldVersion,job.configuredVersion].includes(d.deploymentConfig.versionNumber)||entry(d).entryPointConfig.access!=='MYSELF')throw Error('安裝部署已變更，請先核對。');
      if(d.deploymentConfig.versionNumber!==job.configuredVersion)await this.api.updateDeployment(job.scriptId,job.deploymentId,{scriptId:job.scriptId,versionNumber:job.configuredVersion,manifestFileName:'appsscript',description:'MyPad private install '+job.id});
      await this.confirmedDeployment(job,job.configuredVersion,'MYSELF');
      job.phase='awaiting-google';await this.save(job);
      await this.open(job.webUrl+'#'+job.bootstrapKey);return;
    }
    if(job.phase==='awaiting-google'){
      const receipts=await this.api.receipt(job.receiptName);
      const receipt=receipts.map(r=>{try{return r.owners?.some(o=>o.me)?JSON.parse(r.description || ''):null;}catch{return null;}}).find(r=>r&&r.nonce===job.receiptNonce&&r.jobId===job.id&&r.scriptId===job.scriptId&&r.webAppUrl===job.webUrl&&r.configSaved&&r.driveReadBack&&r.independentFolder);
      if(!receipt)return;
      job.receiptVerified=true;job.phase='finalize';await this.save(job);
    }
    if(job.phase==='finalize'){
      if(!job.receiptVerified)throw Error('尚未收到 Google 完成回條，不能公開看板。');
      await this.confirmedDeployment(job,job.configuredVersion,'MYSELF');
      const final=withWeb(this.bundle.files,'ANYONE_ANONYMOUS');
      await this.upload(job,final,[digest(job.configuredBootstrap)]);
      job.newVersion=await this.version(job,'public',final);job.phase='publish-install';await this.save(job);
    }
    if(job.phase==='publish-install'){
      const d=await this.api.deployment(job.scriptId,job.deploymentId);
      if(![job.configuredVersion,job.newVersion].includes(d.deploymentConfig.versionNumber)||entry(d).url!==job.webUrl)throw Error('正式入口已被修改，停止發布。');
      if(d.deploymentConfig.versionNumber!==job.newVersion)await this.api.updateDeployment(job.scriptId,job.deploymentId,{scriptId:job.scriptId,versionNumber:job.newVersion,manifestFileName:'appsscript',description:'MyPad '+job.bundleVersion});
      await this.confirmedDeployment(job,job.newVersion,'ANYONE_ANONYMOUS');
      // 完成後清除本機安裝金鑰及密文來源；保留非機密稽核資料。
      delete job.bootstrapKey;delete job.envelope;delete job.configuredBootstrap;delete job.initialBootstrap;
      job.phase='complete';job.completedAt=new Date().toISOString();await this.save(job);
    }
  }
  async rollback(job,account) {
    // 還原使用這筆工作保存的原始內容與原部署。先核對目前狀態，避免回復時覆蓋之後的其他修訂。
    if(this.busy)throw Error('仍有工作進行中。');
    if(job.mode!=='update'||job.account.sub!==account.sub||!job.original)throw Error('只能由原老師復原更新工作。');
    this.busy=true;
    try {
      await this.owned(job.scriptId,account);await this.sameDeployment(job);
      const current=cleanFiles((await this.api.content(job.scriptId)).files);
      if(![job.originalDigest,job.desiredDigest].includes(digest(current)))throw Error('雲端有其他修改，工具不會用備份覆寫。');
      // 先讓學生回到原版本，再恢復編輯器；途中斷線仍可重試。
      await this.api.updateDeployment(job.scriptId,job.deploymentId,job.oldConfig);
      await this.upload(job,job.original,[job.desiredDigest]);
      await this.confirmedDeployment(job,job.oldVersion,job.webConfig.access);
      job.phase='rolled-back';job.error='';await this.save(job);return publicJob(job);
    }finally{this.busy=false;}
  }
}
