const {setTimeout:delay}=require('node:timers/promises');

// 一次只跑一項操作。取消會直接中止網路和重試等待，等原工作清理完才放行下一項。
class Operations {
  current=null;
  get signal(){return this.current?.controller.signal;}
  constructor(request=fetch){this.request=request;}
  async run(action,fn,timeoutMs){
    // 同一項操作共用取消訊號與完成通知。finally 必須釋放占用並喚醒關閉流程，包含登入逾時的路徑。
    if(this.current)throw Error('目前操作仍在進行，請稍候。');
    const task={action,controller:new AbortController(),writing:false,committing:false};
    let finish;
    task.finished=new Promise(resolve=>{finish=resolve;});
    this.current=task;
    const limit=timeoutMs??({projects:60000,deployments:60000,selectTarget:90000,checkOnline:90000,downloadOnline:900000})[action];
    const timer=limit?setTimeout(()=>this.stop('連線逾時，請檢查網路後重試。'),limit):null;
    try{
      const value=await fn();
      task.controller.signal.throwIfAborted();
      return value;
    }catch(error){
      throw task.controller.signal.reason||error;
    }finally{clearTimeout(timer);this.current=null;finish();}
  }
  stop(message){
    // 取消停止本機等待，已送出的雲端修改仍可能生效。下次從保存的階段重新核對，不能假設修改已撤回。
    const task=this.current;
    if(!task||task.committing)return false;
    const text=task.action==='login'?'已取消登入，原帳號與看板設定保留。':
      !task.writing?'已取消等待，可以重新操作。':
      task.action==='quickUpdate'?'已暫停更新。請在「軟體更新」按「檢查更新」。':'已暫停安裝。請回到「首次安裝／更換看板」核對進度。';
    task.controller.abort(Error(message||text));
    return true;
  }
  commit(){
    this.signal?.throwIfAborted();
    if(this.current)this.current.committing=true;
  }
  wait=ms=>delay(ms,undefined,{signal:this.signal});
  async launch(promise,ms=15000){
    let timer;
    try{
      await Promise.race([promise,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('瀏覽器沒有回應，請確認瀏覽器可正常開啟後重試。')),ms);
      })]);
    }finally{clearTimeout(timer);}
  }
  fetch=(url,options={})=>{
    const task=this.current;
    if(!task)return this.request(url,options);
    const signal=task.controller.signal;
    signal.throwIfAborted();
    // 已送出的寫入仍以原始逾時收尾，不讓取消觸發第二次寫入。
    if(options.method&&options.method!=='GET'&&new URL(url).hostname==='script.googleapis.com'){
      task.writing=true;
      return this.request(url,options);
    }
    return this.request(url,{...options,signal:options.signal?AbortSignal.any([signal,options.signal]):signal});
  };
}

function allowClose(win,dialog,operations){
  // 關閉要求可能出現在登入、網路寫入或本機提交階段。等待結束時還要確認沒有換成另一項操作。
  let asking=false;
  // 寫入前已保存工作。留短暫時間收尾，再依使用者選擇退出，避免關閉鍵失效。
  const closeAfterSave=async task=>{
    if(operations.current===task)operations.stop();
    await Promise.race([task.finished,delay(3500,undefined,{ref:false})]);
    if(!win.isDestroyed()&&(!operations.current||operations.current===task))win.destroy();
  };
  win.on('close',event=>{
    const task=operations.current;
    if(task?.committing){event.preventDefault();void closeAfterSave(task);return;}
    if(!task?.writing){operations.stop();return;}
    event.preventDefault();
    if(asking)return;
    asking=true;
    dialog.showMessageBox(win,{
      type:'question',buttons:['繼續工作','保留進度並關閉'],defaultId:0,cancelId:0,
      title:'關閉 MyPad 雲端工具',message:'正在更新 Google 部署，要暫停並關閉嗎？',
      detail:'已送出的變更可能仍會完成。工具會保留進度，請在原安裝或更新頁面接續。'
    }).then(({response})=>{
      if(response!==1||win.isDestroyed())return;
      return closeAfterSave(task);
    }).catch(()=>{}).finally(()=>{asking=false;});
  });
}
module.exports={Operations,allowClose};
