/** 畫面僅接收去除機密後的工作摘要；所有 API 與憑證留在主程序。 */
const $=id=>document.getElementById(id),escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,selectedProject='',localBusy=false,polling=false,currentJob=null;
const phases={'create-project':'建立專案','prepare-bootstrap':'準備安裝程式','private-deploy':'建立私人安裝入口','google-settings':'需要首次 Google 設定','upload-settings':'上傳加密安裝設定',authorize:'開啟 Google 授權','awaiting-google':'等待 Google 授權及保存回條',finalize:'準備正式版本','publish-install':'發布正式看板',upload:'上傳並核對程式',version:'建立版本',publish:'更新原部署',complete:'已完成','rolled-back':'已復原'};
const waits={
 login:['等待 Google 登入','請在瀏覽器選擇帳號。若選錯帳號或已關閉分頁，請取消後重試。最多等待 2 分鐘。'],
 projects:['正在載入專案'],deployments:['正在讀取看板'],selectTarget:['正在確認原看板'],
 checkOnline:['正在檢查更新'],downloadOnline:['正在下載並驗證更新'],
 receipt:['正在核對 Google 安裝回條','您可暫停等待，稍後到「工作與版本復原」繼續核對。']
};
let waiting='',stopping=false,receiptWatch=null;
function showWait(key){
  waiting=key;stopping=false;
  $('operation').hidden=!waiting;
  if(!key)return;
  $('operationTitle').textContent=waits[key][0];
  $('operationHelp').textContent=waits[key][1]||'若連線沒有回應，可取消後再試。';
  $('cancelOperation').disabled=false;
}
async function call(action,value){
 const key=polling&&action==='resume'?'receipt':action;
 const show=Object.hasOwn(waits,key);
 if(show)showWait(key);
 try{
   const r=await window.myPadCloud.invoke(action,value);
   if(!r.ok)throw Error(r.error);
   return r.value;
 }finally{if(show)showWait('');}
}
async function cancelWait(){
 if(!waiting||stopping)return;
 if(polling&&receiptWatch)receiptWatch.paused=true;
 stopping=true;$('cancelOperation').disabled=true;
 $('operationTitle').textContent='正在停止等待…';
 try{await call('cancel');}catch(e){stopping=false;$('cancelOperation').disabled=false;notice(e.message);}
}
$('cancelOperation').onclick=cancelWait;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&waiting){e.preventDefault();void cancelWait();}});
function notice(text,success=false){$('notice').textContent=text;$('notice').hidden=!text;$('notice').className=success?'success':'';}
function tab(name){for(const p of document.querySelectorAll('.page'))p.hidden=p.id!==name;for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.dataset.tab===name);$('pageTitle').textContent=name==='updates'?'更新，照您的步調。':'把時間，留給教學。';$('pageEyebrow').textContent=name==='updates'?'READY WHEN YOU ARE':'READY FOR YOUR CLASS';$('pageDescription').textContent=name==='updates'?'原網址、登入設定、課程與附件繼續保留。':'您的課程與作品，保存在自己的 Google 帳號。';}
function disableActions(busy){
 for(const b of document.querySelectorAll('button')){
   if(b.id==='cancelOperation')b.disabled=stopping;
   else b.disabled=busy&&!b.dataset.tab;
 }
 $('project').disabled=busy;$('deployment').disabled=busy;
}
async function act(fn){
 // 同一入口處理等待、取消與畫面恢復。新增按鈕要確保拒絕授權或斷網後也能正常操作。
 if(localBusy||polling)return;
 localBusy=true;disableActions(true);notice('');
 try{await fn();}catch(e){notice(e.message);}
 finally{localBusy=false;disableActions(false);await refresh();}
}
async function refresh(){try{state=await call('state');render();}catch(e){notice(e.message);}}
// 安裝時為專案名稱附加工作碼，只在同一專案的安裝紀錄能核對時省略。
function targetDisplayName(target,jobs){
 const title=target?.title||'';
 if(!target?.scriptId)return title;
 const install=jobs.find(j=>j.mode==='install'&&j.scriptId===target.scriptId&&j.title===title&&/^[a-f0-9]{32}$/.test(j.id));
 if(!install)return title;
 const suffix=' · '+install.id.slice(0,8);
 return title.endsWith(suffix)?title.slice(0,-suffix.length):title;
}
function jobHTML(j){
 if(j.phase==='archived')return `<article class="card job"><span class="job-tag">已封存 · v${escape(j.version)}</span><h3>${escape(j.title)}</h3><p>原看板已套用後續版本，這筆舊工作不需接續。原加密備份已保留。</p></article>`;
 const done=j.phase==='complete',canResume=!['complete','rolled-back','google-settings'].includes(j.phase);
 return `<article class="card job" data-job="${escape(j.id)}"><span class="job-tag">${j.mode==='install'?'NEW INSTALLATION':'UPDATE & RECOVERY'} · ${escape(j.version)}</span><h3>${escape(j.title)}</h3><span class="phase">${escape(phases[j.phase]||j.phase)}</span>${j.error?`<p class="error">${escape(j.error)}</p>`:''}${j.warning?`<p role="status">${escape(j.warning)}</p>`:''}${j.webUrl?`<p class="url">${escape(j.webUrl)}</p>`:''}${j.phase==='google-settings'?`<p>已自動建立私人專案與部署網址。請在 Google 建立此看板的 <strong>網頁應用程式 OAuth 用戶端</strong>，將上方完整網址加入「已授權的重新導向 URI」，下載 JSON 並匯入。</p><p class="muted">這個步驟每個新看板系統只做一次。Google 品牌、使用對象與基本登入範圍 openid、userinfo.email、userinfo.profile 需依 Google 指示完成。Drive 選檔與 Classroom 可於安裝完成後選配。</p><div class="actions"><button data-job-action="copyUrl" class="secondary">複製重新導向 URI</button><button data-link="cloud" class="secondary">開啟 Google 用戶端 ↗</button><button data-job-action="importWeb" class="primary">匯入網頁 OAuth JSON</button></div>`:''}${j.phase==='awaiting-google'?'<p>請在 Google 開啟的私人安裝頁完成本人授權。工具每隔數秒自動核對回條，成功後接續發布，無須回貼執行紀錄。</p>':''}${done?`<p>${j.mode==='update'?'新版程式已核對，原部署網址與設定沿用。':'已收到資料保存回條，並核對正式部署完成。'}<br>可開啟看板登入，開始教學。</p><p class="muted">開啟 MyPad 專用瀏覽器視窗，首次請登入原教師 Google 帳號。之後依登入有效期沿用，不必手動複製網址。</p>`:''}<div class="actions">${canResume?'<button data-job-action="resume" class="primary">繼續／重新核對</button>':''}${j.phase==='awaiting-google'?'<button data-job-action="authorizeAgain" class="secondary">重新開啟 Google 授權頁 ↗</button>':''}${j.scriptId?'<button data-job-action="editor" class="text-button">開啟原專案 ↗</button>':''}${done?'<button data-job-action="openJob" class="primary">開啟 MyPad ↗</button><button data-job-action="copyUrl" class="secondary">複製看板網址</button>':''}${j.mode==='update'&&j.phase!=='rolled-back'?'<button data-job-action="rollback" class="secondary">復原更新前版本</button>':''}</div></article>`;
}
function render(){
 // 顯示時區分原看板、已備妥及最新可用版本。若有未完成工作，仍要依工作階段決定是否接續。
 const download=state.downloadProgress;
 const verified=state.inspection&&state.target&&state.inspection.scriptId===state.target.scriptId&&state.inspection.deploymentId===state.target.deploymentId;
 const compare=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]-y[i];return 0;};
 const toolNew=!!state.toolUpdate?.newer,hasNew=toolNew?!state.toolUpdate.ready:!!state.available?.newer,ready=toolNew?!!state.toolUpdate.ready:verified&&!hasNew&&(state.targetPending||compare(state.inspection.version,state.cloudVersion)<0),current=!toolNew&&verified&&!ready&&!hasNew;
 $('updateSummary').textContent=download?'正在準備新版，您可以繼續授課。':toolNew?ready?'新版 Windows 工具已備妥。按「結束授課並更新」，安裝後接續檢查看板。':'有新版 Windows 工具。先下載工具，更新後會接續檢查原雲端看板。':!state.account?'可先檢查工具更新；管理看板請連接原教師 Google 帳號。':!state.target?'先選擇一次原看板，之後會自動記住。':!verified?'按「檢查更新」，確認原看板目前版本。':hasNew?'有新版可下載。下載不會立即更新看板。':state.targetPending?'上次更新尚未完成。授課結束後可接續原工作。':ready?'新版已備妥。上課結束後再按「結束授課並更新」。':'原看板已是目前可用的最新版本，可以繼續使用。';
 $('toolVersionStatus').textContent=`Windows 工具：目前 ${state.version}`+(state.toolUpdate&&compare(state.toolUpdate.version,state.version)>=0?` · 最新 ${state.toolUpdate.version}`:'');
 $('toolNotice').hidden=!state.toolNotice;$('toolNotice').textContent=state.toolNotice||'';
 $('onlineStatus').textContent=download?download.phase==='download'?`正在下載 ${download.version}：${download.percent}%`:
 download.phase==='verify'?'下載完成，正在驗證簽章、內容與保存快取…':'下載與驗證完成，尚未套用至原看板。':state.updateNotice||'工具已備妥雲端 '+state.cloudVersion+'；更新原看板後才會套用。';
 $('downloadOnline').hidden=!hasNew;
 $('downloadOnline').textContent=toolNew?'下載工具 '+state.toolUpdate.version:'下載更新 '+(state.available?.version||'');
 $('versions').textContent=`Windows 工具 ${state.version}`;
 $('account').innerHTML=state.account?`<strong>${escape(state.account.name)}</strong><br>${escape(state.account.email)}<br><button id="logout" class="text-button">中斷本機登入</button>`:'尚未連接 Google';
 $('login').textContent=state.account?'重新連接／切換帳號 ↗':'連接 Google 帳號 ↗';
 $('clientStatus').textContent=state.clientConfigured?'已匯入電腦版用戶端：'+state.clientProject:'尚未匯入電腦版 OAuth JSON。';
 const targetName=targetDisplayName(state.target,state.jobs);
 $('quickTarget').hidden=!state.target;$('targetTitle').textContent=targetName;$('targetUrl').textContent=state.target?.webUrl||'';
 $('vaultTarget').hidden=$('homeTarget').hidden=!state.target;$('homeTargetTitle').textContent=targetName;$('homeTargetUrl').textContent=state.target?.webUrl||'';
 $('chooseTarget').hidden=!!state.target;$('targetDetails').hidden=!state.target;
 $('deployedVersion').textContent=verified?'v'+state.inspection.version:state.target?.version?'上次記錄 v'+state.target.version+'（待核對）':'尚未核對';
 $('preparedVersion').textContent='v'+state.cloudVersion;
 $('latestVersion').textContent=state.available?'v'+state.available.version:verified?'v'+state.cloudVersion:'請先檢查更新';
 $('quickUpdate').textContent=!toolNew&&state.targetPending?'結束授課並接續更新':'結束授課並更新';
 $('quickUpdate').hidden=!ready;$('openTarget').hidden=!state.target;$('openTarget').className=current?'primary':'secondary';
 $('updateSetup').hidden=!!state.target;$('updateSetup').dataset.tab=state.account?'manage':'home';$('updateSetup').textContent=state.account?'先選擇原看板':'先連接 Google';
 $('checkOnline').className=verified?'secondary':'primary';
 const activeStep=download||hasNew?1:ready?2:current?3:0;
 ['stepCheck','stepDownload','stepApply','stepOpen'].forEach((id,i)=>{$(id).classList.toggle('active',i===activeStep);if(i===activeStep)$(id).setAttribute('aria-current','step');else $(id).removeAttribute('aria-current');});
 $('jobs').innerHTML=state.jobs.length?state.jobs.map(jobHTML).join(''):'<article class="card"><p>尚無此帳號的安裝或更新工作。</p></article>';
 currentJob=state.targetPending||state.jobs.find(j=>j.phase!=='archived'&&(!state.target||(j.scriptId===state.target.scriptId&&(!j.webUrl||j.webUrl===state.target.webUrl))));
 $('currentJob').innerHTML=currentJob?currentJob.phase==='complete'?'<details><summary>最近一次更新紀錄</summary>'+jobHTML(currentJob)+'</details>':jobHTML(currentJob):'';
 const setupJob=state.jobs.find(j=>j.mode==='install'&&!['complete','rolled-back'].includes(j.phase));$('setupJob').innerHTML=setupJob?jobHTML(setupJob):'';
 const busy=localBusy||state.busy||polling;
 disableActions(busy);
 $('create').disabled=busy||!state.account;$('loadProjects').disabled=busy||!state.account;$('update').disabled=busy||!state.account||!$('deployment').value;
 $('quickUpdate').disabled=busy||!ready;$('checkOnline').disabled=busy;
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.tab){tab(b.dataset.tab);return;}
 if(b.dataset.link){void act(()=>call('link',b.dataset.link));return;}
 if(b.dataset.jobAction){const id=b.closest('[data-job]').dataset.job;void act(async()=>{if(['resume','authorizeAgain'].includes(b.dataset.jobAction))receiptWatch=null;const result=await call(b.dataset.jobAction,id);if(result?.warning)notice(result.warning);else if(b.dataset.jobAction==='copyUrl')notice('網址已複製。',true);});return;}
 if(b.id==='logout')void act(async()=>{await call('logout');$('project').innerHTML='<option value="">請先載入專案</option>';$('deployment').innerHTML='<option value="">選擇專案後自動載入</option>';selectedProject='';});
});
// 電子郵件交給系統預設程式，不透過主程式讀取或寄送信件。
$('contactMaker').onclick=event=>{event.preventDefault();void act(()=>call('contactMaker'));};
$('checkOnline').onclick=()=>act(()=>call('checkOnline'));
$('downloadOnline').onclick=()=>act(()=>call('downloadOnline'));
$('setupShortcut').onclick=()=>tab('setup');
$('importClient').onclick=()=>act(()=>call('importClient'));
$('login').onclick=()=>{if(!state.clientConfigured){tab('setup');notice('請先完成一次性 Google 設定，匯入電腦版 OAuth JSON。');}else void act(async()=>{await call('login');selectedProject='';$('project').innerHTML='<option value="">請先載入專案</option>';$('deployment').innerHTML='<option value="">選擇專案後自動載入</option>';});};
function updateResult(result){if(result.canceled){notice('已取消更新，原看板可繼續授課。',true);return;}if(result.installingTool){notice('安裝程序已啟動，工具即將重新開啟。Google 看板仍可使用。',true);return;}if(result.alreadyCurrent){notice('原看板已是目前版本，無須重複更新。',true);return;}notice(result.warning||'原看板更新完成，原網址、課程資料與登入設定保留。已在 MyPad 專用瀏覽器開啟原網址。',!result.warning);}
$('quickUpdate').onclick=()=>act(async()=>{updateResult(await call('quickUpdate'));});
for(const [key,intent] of Object.entries({padSave:'save',padLoad:'load',hostSave:'hostsave',hostLoad:'hostload'}))$(key).onclick=()=>act(()=>call('openTarget',intent));
for(const id of ['openTarget','openHomeTarget'])$(id).onclick=()=>act(()=>call('openTarget'));
for(const id of ['copyTarget','copyHomeTarget'])$(id).onclick=()=>act(async()=>{await call('copyTarget');notice('原看板網址已複製。',true);});
$('updateFolder').onclick=()=>act(()=>call('updateFolder'));
$('create').onclick=()=>act(async()=>{await call('create',$('title').value);});
$('loadProjects').onclick=()=>act(async()=>{const projects=await call('projects');$('project').innerHTML='<option value="">選擇要更新的 MyPad 專案</option>'+projects.map(p=>`<option value="${escape(p.id)}">${escape(p.name)}</option>`).join('');notice('已載入 '+projects.length+' 個 Apps Script 專案。選擇後會先確認是否為 MyPad。',true);});
async function loadDeployments(value){selectedProject=value;const list=await call('deployments',value);$('deployment').innerHTML='<option value="">選擇原本使用的 /exec 部署</option>'+list.map(d=>`<option value="${escape(d.id)}">版本 ${d.version} · ${escape(d.description||d.id.slice(-12))}</option>`).join('');if(list.length===1)$('deployment').value=list[0].id;}
$('project').onchange=()=>act(()=>loadDeployments($('project').value));
$('lookup').onclick=()=>act(()=>loadDeployments($('projectUrl').value));
$('deployment').onchange=()=>render();
$('update').onclick=()=>act(async()=>{await call('selectTarget',{scriptId:selectedProject,deploymentId:$('deployment').value});tab('updates');notice('已記住原看板。請按「檢查更新」。',true);});
window.myPadCloud.onProgress(j=>{const i=state?.jobs.findIndex(x=>x.id===j.id);if(i>=0)state.jobs[i]=j;else if(state)state.jobs.unshift(j);if(state)render();});
window.myPadCloud.onDownload?.(progress=>{if(state){state.downloadProgress=progress;render();}});
// 僅在等待 Google 的私人授權階段讀取回條，不輪詢或修改使用中的課程資料。
setInterval(async()=>{
 if(localBusy||polling||!state?.account)return;
 const job=state.jobs.find(j=>j.phase==='awaiting-google'&&!j.error);
 if(!job)return;
 if(receiptWatch?.id!==job.id)receiptWatch={id:job.id,until:Date.now()+120000,paused:false};
 if(receiptWatch.paused)return;
 if(Date.now()>=receiptWatch.until){
   receiptWatch.paused=true;notice('已暫停等待 Google 回條。完成授權後，請到「工作與版本復原」按「繼續／重新核對」。');return;
 }
 polling=true;
 try{render();await call('resume',job.id);}
 catch(e){receiptWatch.paused=true;notice(e.message);}
 finally{polling=false;disableActions(false);await refresh();}
},5000);
// 看板只能要求檢查。選部署、下載與確認安裝仍由教師操作。
async function receiveBoardCheck(){
 const request=await call('takeBoardCheck');
 if(!request)return false;
 if(localBusy||polling||state?.busy){
   notice('正在處理其他工作。完成後請按「軟體更新」檢查新版。');
   return true;
 }
 tab('updates');
 await act(()=>call('checkOnline',request));
 return true;
}
void refresh().then(async()=>{
 if(window.myPadCloud.onBoardCheck){
   window.myPadCloud.onBoardCheck(()=>void receiveBoardCheck().catch(e=>notice(e.message)));
   if(await receiveBoardCheck())return;
 }
 if(state?.afterToolUpdate){tab('updates');void act(()=>call('checkOnline'));}
});
