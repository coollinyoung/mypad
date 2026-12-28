// 帳號與 Drive 授權分開顯示。選檔只用本次登入的授權，絕不把金鑰或權杖交給介面。
export function setupCloudAccount({api,context,id,digest}) {
  const $=name=>document.getElementById(name), dialog=$('cloudAccountDialog');
  let epoch=0;
  const teacher=()=>{
    const {board,home,identity}=context();
    return !!identity && !document.body.dataset.embed && !board?.studentView &&
      (home.active ? home.authorized : board?.role==='teacher' && !board.deleted);
  };
  function sync(){
    const {home,identity}=context(), onBoard=teacher() && !home.active;
    $('homeJoin').hidden=$('homeAccountLinks').hidden=$('homeLoginRole').hidden=!home.active || !identity;
    $('homeLoginRole').textContent=home.authorized?'授課教師':'參與課程';
    $('homeTeacherDrive').hidden=$('homeDriveSetup').hidden=$('homeDriveAuthorize').hidden=!home.authorized;
    $('quickBoardTools').hidden=$('teacherDriveMenu').hidden=$('teacherExtras').hidden=!onBoard;
    const {board}=context(), owner=onBoard && board.isBoardOwner;
    $('inkMenu').hidden=!onBoard || (!owner && board.wallInk?.co === false);
    $('quickSketch').hidden=$('sketchMenu').hidden=!owner;
    $('quickSketch').title=board?.settings?.sketchBoard?'建立共作白板':'前往功能開關啟用共作白板';
    $('sketchMenu').textContent=board?.settings?.sketchBoard?'建立共作白板':'共作白板 · 前往開啟';
  }
  function reset(){
    epoch++;
    dialog.close();
    $('cloudDriveConnect').removeAttribute('href');
    $('cloudAccountName').textContent=$('cloudAccountStatus').textContent='';
    $('quickBoardTools').hidden=$('teacherDriveMenu').hidden=true;
  }
  $('quickBoardTools').onclick=()=>{
    if(!teacher() || context().home.active)return;
    $('menuButton').click();
    $('functionDrawer').querySelector('[data-settings-page="tools"]').click();
  };
  $('homeJoin').onclick=()=>{ $('homeJoinCode').scrollIntoView({block:'center'}); $('homeJoinCode').focus(); };
  async function open(drive,disconnect=false){
    const {token,identity,home,boardId}=context();
    if(!identity || (drive && !teacher()))return;
    const run=++epoch, valid=()=>run===epoch && dialog.open && context().token===token && teacher();
    const message=t=>$('cloudAccountStatus').textContent=t;
    $('functionDrawer').close();
    $('cloudAccountTitle').textContent=drive?'Google Drive 管理':'登入帳號資訊';
    $('cloudAccountName').textContent=[identity.displayName || identity.name,identity.email].filter(Boolean).join(' · ');
    $('cloudDriveCheck').hidden=$('cloudDriveDisconnect').hidden=$('cloudDriveConnect').hidden=true;
    $('cloudDriveConnect').removeAttribute('href');
    if(!dialog.open)dialog.showModal();
    if(!drive)return message('看板依目前登入的 Google 帳號顯示。更改顯示名稱不會轉移看板。若要切換帳號，請先登出。');
    message('正在確認 Drive 授權…');
    try{
      const source=home.active?home.sourceBoardId:boardId;
      if(disconnect)await api('disconnectTeacherDrive',token);
      if(!valid())return;
      const status=await api('teacherDriveStatus',token,source);
      if(!valid())return;
      if(!status.enabled)return message('這個部署尚未設定 Google Picker。請由部署者使用安裝工具完成選檔設定。');
      $('cloudDriveCheck').hidden=false;
      if(status.connected){
        $('cloudDriveDisconnect').hidden=false;
        return message('本次登入已授權。請到貼文編輯器選取 Drive 教材。中斷連線不會刪除已匯入的檔案。');
      }
      if(disconnect)return message('已中斷本次連線。要重新授權請按「重新檢查授權」。');
      const r=await api('beginDriveConnect',token,await digest(id()),source);
      if(!valid())return;
      $('cloudDriveConnect').href=r.url;
      $('cloudDriveConnect').hidden=false;
      message('請在新分頁用相同 Google 帳號授權，回來後按「重新檢查授權」。');
    }catch(e){if(valid())message(e.message || '無法確認授權，請稍後重試。');}
  }
  $('homeAccountLinks').onclick=()=>open(false);
  $('homeDriveAuthorize').onclick=$('homeTeacherDrive').onclick=$('teacherDriveMenu').onclick=$('cloudDriveCheck').onclick=()=>open(true);
  $('cloudDriveDisconnect').onclick=()=>open(true,true);
  $('cloudAccountClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{epoch++;$('cloudDriveConnect').removeAttribute('href');});
  return {sync,reset};
}

