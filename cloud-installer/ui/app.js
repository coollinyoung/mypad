/** 畫面僅接收去除機密後的工作摘要；所有 API 與憑證留在主程序。 */
const $=id=>document.getElementById(id),escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,selectedProject='',localBusy=false,polling=false,currentJob=null;
const phases={'create-project':'建立專案','prepare-bootstrap':'準備安裝程式','private-deploy':'建立私人安裝入口','google-settings':'需要首次 Google 設定','upload-settings':'上傳加密安裝設定',authorize:'開啟 Google 授權','awaiting-google':'等待 Google 授權及保存回條',finalize:'準備正式版本','publish-install':'發布正式看板',upload:'上傳並核對程式',version:'建立版本',publish:'更新原部署',complete:'已完成','rolled-back':'已復原'};
async function call(action,value){const r=await window.myPadCloud.invoke(action,value);if(!r.ok)throw Error(r.error);return r.value;}
function notice(text,success=false){$('notice').textContent=text;$('notice').hidden=!text;$('notice').className=success?'success':'';}
function tab(name){for(const p of document.querySelectorAll('.page'))p.hidden=p.id!==name;for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.dataset.tab===name);}
function setBusy(value){localBusy=value;for(const b of document.querySelectorAll('button'))b.disabled=value;}
async function act(fn){if(localBusy)return;setBusy(true);notice('');try{await fn();}catch(e){notice(e.message);}finally{setBusy(false);await refresh();}}
async function refresh(){try{state=await call('state');render();}catch(e){notice(e.message);}}
function jobHTML(j){
 const done=j.phase==='complete',canResume=!['complete','rolled-back','google-settings'].includes(j.phase);
 return `<article class="card job" data-job="${escape(j.id)}"><span class="job-tag">${j.mode==='install'?'NEW INSTALLATION':'UPDATE & RECOVERY'} · ${escape(j.version)}</span><h3>${escape(j.title)}</h3><span class="phase">${escape(phases[j.phase]||j.phase)}</span>${j.error?`<p class="error">${escape(j.error)}</p>`:''}${j.warning?`<p role="status">${escape(j.warning)}</p>`:''}${j.webUrl?`<p class="url">${escape(j.webUrl)}</p>`:''}${j.phase==='google-settings'?`<p>已自動建立私人專案與部署網址。請在 Google 建立此看板的 <strong>網頁應用程式 OAuth 用戶端</strong>，將上方完整網址加入「已授權的重新導向 URI」，下載 JSON 並匯入。</p><p class="muted">這個步驟每個新看板系統只做一次。Google 品牌、使用對象與基本登入範圍 openid、userinfo.email、userinfo.profile 需依 Google 指示完成。Drive 選檔與 Classroom 可於安裝完成後選配。</p><div class="actions"><button data-job-action="copyUrl" class="secondary">複製重新導向 URI</button><button data-link="cloud" class="secondary">開啟 Google 用戶端 ↗</button><button data-job-action="importWeb" class="primary">匯入網頁 OAuth JSON</button></div>`:''}${j.phase==='awaiting-google'?'<p>請在 Google 開啟的私人安裝頁完成本人授權。工具每隔數秒自動核對回條，成功後接續發布，無須回貼執行紀錄。</p>':''}${done?`<p>${j.mode==='update'?'新版程式已核對，原部署網址與設定沿用。':'已收到資料保存回條，並核對正式部署完成。'}<br>可開啟看板登入，開始教學。</p><p class="muted">若 Google 顯示「無法開啟檔案」，請複製原網址，貼到只登入原教師帳號的視窗；不必重新安裝看板。</p>`:''}<div class="actions">${canResume?'<button data-job-action="resume" class="primary">繼續／重新核對</button>':''}${j.phase==='awaiting-google'?'<button data-job-action="authorizeAgain" class="secondary">重新開啟 Google 授權頁 ↗</button>':''}${j.scriptId?'<button data-job-action="editor" class="text-button">開啟原專案 ↗</button>':''}${done?'<button data-job-action="openJob" class="primary">開啟 MyPad ↗</button><button data-job-action="copyUrl" class="secondary">複製看板網址</button>':''}${j.mode==='update'&&j.phase!=='rolled-back'?'<button data-job-action="rollback" class="secondary">復原更新前版本</button>':''}</div></article>`;
}
function render(){
 const download=state.downloadProgress;
 $('onlineStatus').textContent=download?download.phase==='download'?`正在下載 ${download.version}：${download.percent}%`:
 download.phase==='verify'?'下載完成，正在驗證簽章、內容與保存快取…':'下載與驗證完成，尚未套用至原看板。':state.updateNotice||'工具已備妥雲端 '+state.cloudVersion+'；更新原看板後才會套用。';
 $('downloadOnline').hidden=!state.available?.newer;
 $('downloadOnline').textContent='下載並驗證 '+(state.available?.version||'新版');
 $('versions').textContent=`工具 ${state.version} · 雲端 ${state.cloudVersion}`;
 $('account').innerHTML=state.account?`<strong>${escape(state.account.name)}</strong><br>${escape(state.account.email)}<br><button id="logout" class="text-button">中斷本機登入</button>`:'尚未連接 Google';
 $('login').textContent=state.account?'重新連接／切換帳號 ↗':'連接 Google 帳號 ↗';
 $('clientStatus').textContent=state.clientConfigured?'已匯入電腦版用戶端：'+state.clientProject:'尚未匯入電腦版 OAuth JSON。';
 $('quickTarget').hidden=!state.target;$('targetTitle').textContent=state.target?.title||'';$('targetUrl').textContent=state.target?.webUrl||'';
 $('quickUpdate').textContent='一鍵更新原看板至 '+state.cloudVersion;
 $('jobs').innerHTML=state.jobs.length?state.jobs.map(jobHTML).join(''):'<article class="card"><p>尚無此帳號的安裝或更新工作。</p></article>';
 currentJob=state.jobs.find(j=>!['complete','rolled-back'].includes(j.phase)) || state.jobs[0];
 $('currentJob').innerHTML=currentJob?jobHTML(currentJob):'';
 const busy=localBusy||state.busy||polling;
 for(const b of document.querySelectorAll('button'))b.disabled=busy;
 $('create').disabled=busy||!state.account;$('loadProjects').disabled=busy||!state.account;$('update').disabled=busy||!state.account||!$('deployment').value;
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.tab){tab(b.dataset.tab);return;}
 if(b.dataset.link){void act(()=>call('link',b.dataset.link));return;}
 if(b.dataset.jobAction){const id=b.closest('[data-job]').dataset.job;void act(async()=>{const result=await call(b.dataset.jobAction,id);if(result?.warning)notice(result.warning);else if(b.dataset.jobAction==='copyUrl')notice('網址已複製。',true);});return;}
 if(b.id==='logout')void act(async()=>{await call('logout');$('project').innerHTML='<option value="">請先載入專案</option>';$('deployment').innerHTML='<option value="">選擇專案後自動載入</option>';selectedProject='';});
});
// 電子郵件交給系統預設程式，不透過主程式讀取或寄送信件。
$('contactMaker').onclick=event=>{event.preventDefault();void act(()=>call('contactMaker'));};
$('checkOnline').onclick=()=>act(()=>call('checkOnline'));
$('downloadOnline').onclick=()=>act(()=>call('downloadOnline'));
$('setupShortcut').onclick=()=>tab('setup');
$('importClient').onclick=()=>act(()=>call('importClient'));
$('login').onclick=()=>{if(!state.clientConfigured){tab('setup');notice('請先完成一次性 Google 設定，匯入電腦版 OAuth JSON。');}else void act(async()=>{await call('login');selectedProject='';$('project').innerHTML='<option value="">請先載入專案</option>';$('deployment').innerHTML='<option value="">選擇專案後自動載入</option>';});};
function updateResult(result){notice(result.warning||'原部署已更新，已送出開啟原看板的請求。課程資料與登入設定沿用。',!result.warning);}
$('quickUpdate').onclick=()=>act(async()=>{updateResult(await call('quickUpdate'));});
$('create').onclick=()=>act(async()=>{await call('create',$('title').value);});
$('loadProjects').onclick=()=>act(async()=>{const projects=await call('projects');$('project').innerHTML='<option value="">選擇要更新的 MyPad 專案</option>'+projects.map(p=>`<option value="${escape(p.id)}">${escape(p.name)}</option>`).join('');notice('已載入 '+projects.length+' 個 Apps Script 專案。選擇後會先確認是否為 MyPad。',true);});
async function loadDeployments(value){selectedProject=value;const list=await call('deployments',value);$('deployment').innerHTML='<option value="">選擇原本使用的 /exec 部署</option>'+list.map(d=>`<option value="${escape(d.id)}">版本 ${d.version} · ${escape(d.description||d.id.slice(-12))}</option>`).join('');if(list.length===1)$('deployment').value=list[0].id;}
$('project').onchange=()=>act(()=>loadDeployments($('project').value));
$('lookup').onclick=()=>act(()=>loadDeployments($('projectUrl').value));
$('deployment').onchange=()=>render();
$('update').onclick=()=>act(async()=>{updateResult(await call('update',{scriptId:selectedProject,deploymentId:$('deployment').value}));});
window.myPadCloud.onProgress(j=>{const i=state?.jobs.findIndex(x=>x.id===j.id);if(i>=0)state.jobs[i]=j;else if(state)state.jobs.unshift(j);if(state)render();});
window.myPadCloud.onDownload?.(progress=>{if(state){state.downloadProgress=progress;render();}});
// 僅在等待 Google 的私人授權階段讀取回條，不輪詢或修改使用中的課程資料。
setInterval(async()=>{if(localBusy||polling||!state?.account)return;const job=state.jobs.find(j=>j.phase==='awaiting-google'&&!j.error);if(!job)return;polling=true;render();try{await call('resume',job.id);}catch(e){notice(e.message);}finally{polling=false;await refresh();}},5000);
void refresh();
