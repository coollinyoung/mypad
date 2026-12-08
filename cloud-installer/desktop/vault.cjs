/** Windows DPAPI 透過 Electron safeStorage 保護權杖、設定與原始碼備份。 */
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
class Vault {
  constructor(directory,safeStorage){this.directory=directory;this.crypto=safeStorage;}
  file(key){if(!/^[a-z0-9-]{1,80}$/.test(key))throw Error('無效的工作識別。');return path.join(this.directory,key+'.bin');}
  async put(key,value){
    if(!this.crypto.isEncryptionAvailable())throw Error('Windows 加密儲存不可用，工具不會改用明文保存。');
    await fs.mkdir(this.directory,{recursive:true});
    const target=this.file(key),temp=target+'.'+crypto.randomBytes(8).toString('hex')+'.tmp';
    const bytes=this.crypto.encryptString(JSON.stringify(value));
    const handle=await fs.open(temp,'wx');try{await handle.writeFile(bytes);await handle.sync();}finally{await handle.close();}
    await fs.rename(temp,target);
  }
  async get(key){try{return JSON.parse(this.crypto.decryptString(await fs.readFile(this.file(key))));}catch(e){if(e.code==='ENOENT')return null;throw Error('無法解密本機設定，請使用原 Windows 使用者開啟工具。');}}
  async list(){try{return(await fs.readdir(this.directory)).filter(f=>/^[a-f0-9]{32}\.bin$/.test(f)).map(f=>f.slice(0,-4));}catch(e){if(e.code==='ENOENT')return[];throw e;}}
}
module.exports={Vault};
