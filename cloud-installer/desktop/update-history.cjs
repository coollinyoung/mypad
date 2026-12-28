// 只核對同一位教師、同一個正式部署的工作。檢查期間只讀 Google。
async function matchingUpdates(vault,account,target){
  const jobs=[];
  for(const key of await vault.list()){
    const j=await vault.get(key);
    if(j?.mode==='update'&&j.account?.sub===account.sub&&j.scriptId===target.scriptId&&j.deploymentId===target.deploymentId){
      if(j.id!==key)throw Error('更新工作編號不符，請檢查本機備份。');
      // 已完成的歷史紀錄只需要索引。避免將每一版的完整來源與備份同時留在記憶體。
      if(unfinished(j))jobs.push(j);
      else if(j.phase==='complete')jobs.push({id:key,phase:j.phase,newVersion:j.newVersion,bundleVersion:j.bundleVersion,
        webUrl:j.webUrl,webConfig:j.webConfig,desiredDigest:j.desiredDigest});
    }
  }
  return jobs;
}
const unfinished=j=>!['complete','rolled-back'].includes(j.phase);
const conflict='原部署與工作紀錄不符。已停止更新，保留原看板及備份。請在「首次安裝／更換看板」確認原專案和部署，再檢查更新。';

// 本機紀錄可能比已發布版本落後。依部署設定、實際內容摘要與已知工作交叉核對，不能只看版號就結案。
async function reconcileUpdates({vault,account,target,deployment,files,model,google,bundle}){
  const jobs=await matchingUpdates(vault,account,target);
  const pending=jobs.filter(unfinished);
  if(!pending.length)return 0;
  const number=deployment.deploymentConfig.versionNumber,web=model.entry(deployment),version=model.cloudVersion(files);
  const sameWeb=j=>j.webUrl===web.url&&['access','executeAs'].every(k=>j.webConfig?.[k]===web.entryPointConfig[k]);
  if(!Number.isSafeInteger(number)||number<1||target.webUrl!==web.url||
     (deployment.deploymentId&&deployment.deploymentId!==target.deploymentId)||
     (deployment.deploymentConfig.scriptId&&deployment.deploymentConfig.scriptId!==target.scriptId))throw Error(conflict);
  const candidates=[];
  for(const job of pending){
    if(!sameWeb(job)||!Number.isSafeInteger(job.oldVersion)||job.oldVersion<1||
       !['upload','version','publish'].includes(job.phase))throw Error(conflict);
    // 仍在原版本的工作保留原有接續機制，不把下載完成當成部署完成。
    if(number===job.oldVersion&&model.compareVersions(version,job.bundleVersion)<0)continue;
    const published=job.phase==='publish'&&job.newVersion===number;
    if(!published&&(number<=job.oldVersion||number<=(job.newVersion??0)||model.compareVersions(version,job.bundleVersion)<0))throw Error(conflict);
    if(model.digest(job.original)!==job.originalDigest||model.digest(job.desired)!==job.desiredDigest||
       model.cloudVersion(job.desired)!==job.bundleVersion)throw Error(conflict);
    candidates.push({job,published});
  }
  if(pending.length-candidates.length>1)throw Error('原看板有多筆未完成的更新，已停止以保護原部署。請聯絡管理員核對原專案。');
  if(!candidates.length)return 0;
  const hash=model.digest(files);
  // 不僅比較版號。驗證本次發布的實際檔案、後續成功工作的指紋或已驗證的內附／下載程式。
  const matches=j=>j.newVersion===number&&j.bundleVersion===version&&sameWeb(j)&&j.desiredDigest===hash;
  const recorded=jobs.find(j=>j.phase==='complete'&&matches(j));
  const known=(recorded&&model.digest((await vault.get(recorded.id)).desired)===hash)||
    candidates.some(({job,published})=>published&&matches(job))||
    (bundle.version===version&&bundle.files&&model.digest(model.mergeUpdate(files,bundle.files,web))===hash);
  if(!known||candidates.some(({job,published})=>published&&!matches(job)))throw Error(conflict);
  if(model.digest((await google.content(target.scriptId)).files)!==hash)
    throw Error('原專案仍有未發布的修改，已保留原工作與備份，請先核對編輯器草稿。');
  const again=await google.deployment(target.scriptId,target.deploymentId),latest=model.entry(again);
  if(again.deploymentConfig.versionNumber!==number||latest.url!==web.url||
     ['access','executeAs'].some(k=>latest.entryPointConfig[k]!==web.entryPointConfig[k]))throw Error(conflict);
  for(const {job,published} of candidates){
    if(published)await vault.put(job.id,{...job,phase:'complete',completedAt:new Date().toISOString(),error:''});
    else await vault.archiveUpdate(job);
  }
  return candidates.length;
}
module.exports={matchingUpdates,unfinished,reconcileUpdates};
