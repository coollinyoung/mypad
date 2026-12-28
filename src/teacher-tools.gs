// 單一看板的私人課程轉移。所有來源、目的與檔案位置都由伺服器重新判斷。
function ownedCourse_(token) {
  const identity = session_(token), board = readBoard_();
  if (!MyPadCore.isOwner(board, identity)) MyPadCore.fail('FORBIDDEN','只限看板擁有者操作。');
  return {identity, board};
}
function teacherImportSource_(id, identity) {
  if (typeof id !== 'string' || (id !== '' && !/^[a-f0-9]{64}$/.test(id)) ||
      boardState_(id).status === 'deleted') MyPadCore.fail('FORBIDDEN','請重新選取可管理的看板。');
  return requireManagedBoard_(id, identity);
}
function exportTeacherCourse(token) {
  return rpc_(() => {
    const {board,identity} = ownedCourse_(token);
    return MyPadCore.teacherSnapshot(board,identity);
  });
}
function getTeacherCourseFile(token,version,assetId,offset) {
  return rpc_(() => {
    const {board} = ownedCourse_(token);
    const f = (board.assets || []).find(a => a.id === assetId && a.status === 'ready');
    if (!f || version !== board.version || !(board.backgroundId === assetId ||
        board.posts.some(p => p.id === f.postId && p.attachments?.some(a => a.id === assetId))))
      MyPadCore.fail('COURSE_FILE','課程或附件已變更，請重新匯出。');
    if (!Number.isSafeInteger(offset) || offset < 0 || offset >= f.size || offset % MP_CHUNK_BYTES)
      MyPadCore.fail('INVALID_FILE','附件進度不正確。');
    const r = drive_('drive/v3/files/'+encodeURIComponent(f.fileId)+'?alt=media',{
      headers:{Range:'bytes='+offset+'-'+(Math.min(offset+MP_CHUNK_BYTES,f.size)-1)}});
    return {offset,base64:Utilities.base64Encode(rangedBytes_(r,offset,f.size))};
  });
}
function cancelTeacherCourseImport(token,id) {
  return rpc_(() => storageLock_(() => {
    const identity = session_(token), p = PropertiesService.getScriptProperties();
    if (!/^[a-f0-9]{64}$/.test(id)) MyPadCore.fail('INVALID_INPUT','作業不正確。');
    if (!p.getProperty(MP_BOARD_META_PREFIX+id)) return { cancelled:true };
    const entry = courseEntry_(identity,id);
    if (entry.status !== 'preparing' || entry.kind !== 'teacher-import')
      MyPadCore.fail('COURSE_COMPLETE','只可取消尚未完成的教師課程匯入。');
    // 僅將本作業新建的暫存資料夾移至垃圾桶，保留來源與已發布的課程。
    if (storageMeta_(entry.folderId,true)) drive_('drive/v3/files/'+encodeURIComponent(entry.folderId),{
      method:'patch',contentType:'application/json',payload:JSON.stringify({trashed:true})});
    p.deleteProperty(MP_BOARD_META_PREFIX+id);
    return {cancelled:true};
  }));
}
function preparePresentation(token,options) {
  return rpc_(() => {
    const {board,identity} = ownedCourse_(token);
    return MyPadCore.cloudPresentation(board,identity,options);
  });
}

// 教材另建單一 Drive ZIP。工作紀錄綁定看板及擁有者，不接受瀏覽器指定的 Drive ID。
function presentationScope_(token) {
  const {identity} = ownedCourse_(token);
  return 'MYPAD_HANDOUT_'+hash_(JSON.stringify([storageBoardId_(),identity.sub]))+'_';
}
function presentationJob_(token,id) {
  const prefix = presentationScope_(token);
  if (!/^[a-f0-9]{64}$/.test(id || '')) MyPadCore.fail('PRESENTATION','找不到這份教材。');
  const props = PropertiesService.getScriptProperties(), key = prefix+id;
  const job = JSON.parse(props.getProperty(key) || 'null');
  if (!job) MyPadCore.fail('PRESENTATION','找不到這份教材。');
  return {props, key, job};
}
function presentationView_(job) {
  return {id:job.id,createdAt:job.createdAt,pages:job.pages,title:job.title,status:job.status,url:job.url || ''};
}
function listPresentations(token) {
  return rpc_(() => {
    const prefix = presentationScope_(token), props = PropertiesService.getScriptProperties().getProperties();
    return Object.keys(props).filter(k => k.startsWith(prefix)).map(k => presentationView_(JSON.parse(props[k])))
      .sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  });
}
function beginPresentation(token,input) {
  return rpc_(() => storageLock_(() => {
    const prefix = presentationScope_(token), p = PropertiesService.getScriptProperties();
    if (input?.consent !== true || !Number.isSafeInteger(input.size) || input.size < 4 ||
        input.size > 200*1024*1024 || !Number.isInteger(input.pages) || input.pages < 1 || input.pages > 150 ||
        !/^[a-f0-9]{32}$/.test(input.md5 || '')) MyPadCore.fail('PRESENTATION','請確認分享內容及檔案大小。');
    if (Object.keys(p.getProperties()).filter(k=>k.startsWith(prefix)).length >= 10)
      MyPadCore.fail('PRESENTATION_LIMIT','最多管理 10 份分享，請先停止舊分享。');
    const id = random_(), fileId = storageIds_(1)[0], title = readBoard_().title;
    const r = transferFetch_('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable',{
      method:'post',contentType:'application/json',
      payload:JSON.stringify({id:fileId,name:title.slice(0,90)+'-教材-'+id.slice(0,8)+'.zip',mimeType:'application/zip',
        appProperties:{myPadHandout:id}}),
      headers:{'X-Upload-Content-Length':String(input.size),'X-Upload-Content-Type':'application/zip'}});
    const location = transferHeader_(r,'Location');
    if (r.getResponseCode() !== 200 || !/^https:\/\/www\.googleapis\.com\/upload\/drive\/v3\/files\?/.test(location))
      MyPadCore.fail('DRIVE_ERROR','無法建立分享檔。可先下載私人教材。');
    p.setProperty(prefix+id,JSON.stringify({id,title,createdAt:new Date().toISOString(),pages:input.pages,
      fileId,location,size:input.size,md5:input.md5,offset:0,status:'uploading'}));
    return {id};
  }));
}
function uploadPresentation(token,id,offset,base64) {
  return rpc_(() => storageLock_(() => {
    const {job,props,key} = presentationJob_(token,id);
    if (job.status !== 'uploading' || job.offset !== offset || typeof base64 !== 'string' ||
        base64.length > Math.ceil(MP_CHUNK_BYTES/3)*4) MyPadCore.fail('PRESENTATION','教材傳輸進度有誤。');
    const bytes = Utilities.base64Decode(base64), end = offset + bytes.length;
    if (bytes.length !== Math.min(MP_CHUNK_BYTES,job.size-offset) ||
        (!offset && (bytes[0]!==80 || bytes[1]!==75 || bytes[2]!==3 || bytes[3]!==4)))
      MyPadCore.fail('PRESENTATION','教材 ZIP 不完整。');
    const r = transferFetch_(job.location,{method:'put',headers:{'Content-Range':'bytes '+offset+'-'+(end-1)+'/'+job.size},
      payload:Utilities.newBlob(bytes,'application/zip','handout.zip')});
    if (end === job.size) {
      if (![200,201].includes(r.getResponseCode())) MyPadCore.fail('PRESENTATION','尚未確認保存。');
      const meta = storageMeta_(job.fileId);
      if (meta.appProperties?.myPadHandout !== id || meta.md5Checksum !== job.md5 || Number(meta.size) !== job.size)
        MyPadCore.fail('FILE_INTEGRITY','教材校驗失敗，未開放分享。');
      job.status = 'private';
      delete job.location;
    } else if (r.getResponseCode() !== 308 || transferHeader_(r,'Range') !== 'bytes=0-'+(end-1))
      MyPadCore.fail('PRESENTATION','教材進度不一致。');
    job.offset=end;
    props.setProperty(key,JSON.stringify(job));
    return {offset:end};
  }));
}
function publishPresentation(token,id,consent) {
  return rpc_(() => storageLock_(() => {
    const {job,props,key} = presentationJob_(token,id);
    if (consent !== true || !['private','publishing','ready'].includes(job.status))
      MyPadCore.fail('FORBIDDEN','須確認教材內容與分享範圍。');
    const path='drive/v3/files/'+encodeURIComponent(job.fileId);
    const info=()=>JSON.parse(drive_(path+'?fields=webViewLink,permissions(id,type,role,allowFileDiscovery),trashed,md5Checksum,appProperties').getContentText());
    const check = meta => {
      if (meta.trashed || meta.appProperties?.myPadHandout !== id || meta.md5Checksum !== job.md5)
        MyPadCore.fail('FILE_INTEGRITY','教材已變更，請重新產生。');
      return (meta.permissions || []).find(p=>p.type==='anyone' && p.role==='reader' && !p.allowFileDiscovery);
    };
    const existing = check(info());
    job.status='publishing';
    props.setProperty(key,JSON.stringify(job));
    if (!existing) drive_(path+'/permissions',{method:'post',contentType:'application/json',
      payload:JSON.stringify({type:'anyone',role:'reader',allowFileDiscovery:false})});
    const meta=info();
    if (!check(meta) || !/^https:\/\/drive\.google\.com\//.test(meta.webViewLink || ''))
      MyPadCore.fail('DRIVE_LIMIT','分享結果尚未確認，請從紀錄檢查或停止分享。');
    job.status='ready';job.url=meta.webViewLink;
    props.setProperty(key,JSON.stringify(job));
    return presentationView_(job);
  }));
}
function stopPresentation(token,id) {
  return rpc_(() => storageLock_(() => {
    const {job,props,key}=presentationJob_(token,id);
    if (['publishing','ready'].includes(job.status)) {
      const path='drive/v3/files/'+encodeURIComponent(job.fileId)+'/permissions';
      const readers=()=>JSON.parse(drive_(path+'?fields=permissions(id,type,role)').getContentText())
        .permissions.filter(p=>p.type==='anyone' && p.role==='reader');
      for (const perm of readers()) drive_(path+'/'+encodeURIComponent(perm.id),{method:'delete'});
      if (readers().length) MyPadCore.fail('DRIVE_ERROR','尚未確認停止，請重試。');
    }
    props.deleteProperty(key);
    return {stopped:true};
  }));
}
function teacherDriveStatus(token,sourceId) {
  return rpc_(() => {
    const identity=session_(token);
    teacherImportSource_(sourceId,identity);
    const grant=jsonCache_('drive:'+hash_(token));
    return {connected:!!grant && grant.sub===identity.sub && grant.expires>now_(),
      enabled:!!props_().getProperty('GOOGLE_PICKER_API_KEY') && !!props_().getProperty('GOOGLE_PICKER_APP_ID')};
  });
}
function disconnectTeacherDrive(token) {
  return rpc_(() => {
    session_(token);
    cache_().remove('drive:'+hash_(token));
    return {disconnected:true};
  });
}

