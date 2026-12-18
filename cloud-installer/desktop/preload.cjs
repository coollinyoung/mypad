// 介面只透過這裡的受限操作要求登入及部署。登入資料與完整工作內容留在主程序。
/** 最小 IPC 橋接，不暴露 Node、檔案系統、權杖或 shell。 */
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('myPadCloud',Object.freeze({
  invoke:(action,value)=>ipcRenderer.invoke('cloud:action',{action,value}),
  onProgress:callback=>{const handler=(_event,value)=>callback(value);ipcRenderer.on('cloud:progress',handler);return()=>ipcRenderer.removeListener('cloud:progress',handler);},
  onBoardCheck:callback=>{const handler=()=>callback();ipcRenderer.on("cloud:board-check",handler);return()=>ipcRenderer.removeListener("cloud:board-check",handler);},
  onDownload:callback=>{const handler=(_event,value)=>callback(value);ipcRenderer.on('cloud:download',handler);return()=>ipcRenderer.removeListener('cloud:download',handler);},
}));
