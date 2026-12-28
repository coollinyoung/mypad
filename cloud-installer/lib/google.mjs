/** 所有 Google REST 呼叫集中於此；存取權杖不傳給畫面，也不寫入錯誤紀錄。 */
export class GoogleError extends Error {
  constructor(status, reason) {
    const descriptions = {401:'Google 登入已過期，請重新登入後繼續。',403:'Google 拒絕操作。請確認已開啟 Apps Script API 存取、API 已啟用，以及學校允許這些權限。',404:'找不到這個專案或部署，請確認登入的是原部署老師。',429:'Google 暫時限制請求頻率，請稍後繼續。'};
    super(descriptions[status] || 'Google 操作未完成（HTTP '+status+'）；工作進度已保留。');
    this.status=status; this.reason=String(reason || '').replace(/[^A-Z_]/g,'').slice(0,80);
  }
}
export class Google {
  constructor(token, fetcher=fetch) { this.token=token; this.fetcher=fetcher; }
  // 讀取失敗和寫入結果未知需要不同處理。需要判斷遠端結果的操作交由 engine.mjs 按階段核對。
  async request(base,route,{method='GET',body}={}) {
    if (!['script','drive'].includes(base)) throw Error('不允許的 API。');
    const address = new URL((base==='script' ? 'https://script.googleapis.com/v1/' : 'https://www.googleapis.com/drive/v3/') + route);
    // 來源／部署核對不能沿用舊 GET 回應。Drive 繼續保留原本的最小欄位清單。
    if(method==='GET'&&base==='script'&&!address.searchParams.has('fields'))address.searchParams.set('fields','*');
    const url=address.href;
    const token = await this.token();
    let response;
    try { response = await this.fetcher(url,{method,cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Cache-Control':'no-cache'},...(body ? {body:JSON.stringify(body)} : {}),signal:AbortSignal.timeout(45000)}); }
    catch { throw Error('連線中斷，操作結果尚未確認。請回到原安裝頁接續，或在「軟體更新」檢查更新。請勿重建專案。'); }
    let data; try { data=await response.json(); } catch { if(!response.ok)throw new GoogleError(response.status);throw Error('Google 回應格式不完整，請稍後繼續。'); }
    if (!response.ok) throw new GoogleError(response.status,data.error?.status);
    return data;
  }
  async paged(base,route,key) {
    let all=[],pageToken='';
    const seen=new Set();
    do {
      const page=await this.request(base,route+(pageToken?(route.includes('?')?'&':'?')+'pageToken='+encodeURIComponent(pageToken):''));
      all.push(...(page[key] || [])); pageToken=page.nextPageToken || '';
      if(pageToken&&seen.has(pageToken))throw Error('Google 重複傳回同一頁，已停止讀取。請稍後重試。');
      if(pageToken)seen.add(pageToken);
      if (all.length>5000) throw Error('項目數量過多，請改用編輯器網址指定專案。');
    } while(pageToken);
    return all;
  }
  projects() { return this.paged('drive','files?'+new URLSearchParams({q:"trashed=false and 'me' in owners and mimeType='application/vnd.google-apps.script'",fields:'nextPageToken,files(id,name,owners(emailAddress,me),modifiedTime)',pageSize:'100',orderBy:'modifiedTime desc'}),'files'); }
  owner(id) { return this.request('drive','files/'+encodeURIComponent(id)+'?fields=id,name,trashed,owners(emailAddress,me)'); }
  content(id,version) { return this.request('script','projects/'+id+'/content'+(version?'?versionNumber='+version:'')); }
  putContent(id,files) { return this.request('script','projects/'+id+'/content',{method:'PUT',body:{files}}); }
  deployments(id) { return this.paged('script','projects/'+id+'/deployments?pageSize=50','deployments'); }
  deployment(id,did) { return this.request('script','projects/'+id+'/deployments/'+did); }
  updateDeployment(id,did,config) { return this.request('script','projects/'+id+'/deployments/'+did,{method:'PUT',body:{deploymentConfig:config}}); }
  createDeployment(id,config) { return this.request('script','projects/'+id+'/deployments',{method:'POST',body:config}); }
  versions(id) { return this.paged('script','projects/'+id+'/versions?pageSize=200','versions'); }
  createVersion(id,description) { return this.request('script','projects/'+id+'/versions',{method:'POST',body:{description}}); }
  createProject(title) { return this.request('script','projects',{method:'POST',body:{title}}); }
  receipt(name) { return this.paged('drive','files?'+new URLSearchParams({q:"trashed=false and 'me' in owners and name='"+name.replace(/'/g,"\\'")+"'",fields:'nextPageToken,files(id,name,description,owners(emailAddress,me))',pageSize:'100'}),'files'); }
}
