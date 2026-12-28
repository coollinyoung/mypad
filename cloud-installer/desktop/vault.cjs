/** Windows DPAPI 透過 Electron safeStorage 保護權杖、設定與原始碼備份。 */
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
class Vault {
  summaries=new Map();
  constructor(directory,safeStorage){this.directory=directory;this.crypto=safeStorage;}
  file(key){if(!/^[a-z0-9-]{1,80}$/.test(key))throw Error('無效的工作識別。');return path.join(this.directory,key+'.bin');}
  async put(key,value){
    if(!this.crypto.isEncryptionAvailable())throw Error('Windows 加密儲存不可用，工具不會改用明文保存。');
    await fs.mkdir(this.directory,{recursive:true});
    const target=this.file(key),temp=target+'.'+crypto.randomBytes(8).toString('hex')+'.tmp';
    const bytes=this.crypto.encryptString(JSON.stringify(value));
    const handle=await fs.open(temp,'wx');try{await handle.writeFile(bytes);await handle.sync();}finally{await handle.close();}
    await fs.rename(temp,target);
    this.summaries.delete(key);
  }
  async get(key){try{return JSON.parse(this.crypto.decryptString(await fs.readFile(this.file(key))));}catch(e){if(e.code==='ENOENT')return null;throw Error('無法解密本機設定，請使用原 Windows 使用者開啟工具。');}}
  async list(){try{return(await fs.readdir(this.directory)).filter(f=>/^[a-f0-9]{32}\.bin$/.test(f)).map(f=>f.slice(0,-4));}catch(e){if(e.code==='ENOENT')return[];throw e;}}
  // 畫面刷新只需要工作摘要，避免每次重讀和解密所有大型備份。部署前仍讀取完整加密檔核對。
  async jobInfo(key){
    // 完整更新工作含原始碼及備份。列出工作摘要時不要順帶把原始內容或登入憑證送往介面。
    if(!/^(archived-)?[a-f0-9]{32}$/.test(key))throw Error('無效的工作編號。');
    const stat=await fs.stat(this.file(key),{bigint:true});
    const revision=[stat.ino,stat.mtimeNs,stat.ctimeNs,stat.size].join('/');
    const cached=this.summaries.get(key);
    if(cached?.revision===revision)return cached.info;
    const job=await this.get(key);
    if(!job)return null;
    const info={};
    for(const field of ['id','mode','phase','account','title','scriptId','deploymentId','webUrl','bundleVersion','oldVersion','newVersion','receiptName','projectRequested','error','warning','startedAt','completedAt'])info[field]=job[field];
    this.summaries.set(key,{revision,info});
    return info;
  }
  // 保留原加密檔。舊工具的待辦掃描只認 32 位工作編號，更新備份仍涵蓋全部 .bin。
  async archived(){
    try{return (await fs.readdir(this.directory)).filter(f=>/^archived-[a-f0-9]{32}\.bin$/.test(f)).map(f=>f.slice(0,-4));}
    catch(e){if(e.code==='ENOENT')return [];throw e;}
  }
  async archiveUpdate(job){
    const id=job.id,key='archived-'+id;
    if(!/^[a-f0-9]{32}$/.test(id)||job.mode!=='update'||!['upload','version','publish'].includes(job.phase)
      ||await this.get(key)||JSON.stringify(await this.get(id))!==JSON.stringify(job))
      throw Error('工作紀錄已變更，請重新檢查更新。');
    await fs.rename(this.file(id),this.file(key));
    this.summaries.delete(id);
  }
}
module.exports={Vault};
