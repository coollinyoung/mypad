/** 只驗證 Windows DPAPI；不連線 Google、不使用真實憑證、不開啟網頁。 */
const {app,safeStorage}=require('electron');
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {Vault}=require('../desktop/vault.cjs');
let testRoot;
app.whenReady().then(async()=>{
 try{
  assert.equal(process.platform,'win32');assert.equal(safeStorage.isEncryptionAvailable(),true);
  testRoot=await fs.mkdtemp(path.join(os.tmpdir(),'mypad-cloud-dpapi-'));
  const key='a'.repeat(32),value={secret:'FICTIONAL_WINDOWS_DPAPI_PROBE',phase:'upload'},vault=new Vault(testRoot,safeStorage);
  await vault.put(key,value);const bytes=await fs.readFile(path.join(testRoot,key+'.bin'));
  assert.equal(bytes.includes(Buffer.from(value.secret)),false);
  assert.deepEqual(await new Vault(testRoot,safeStorage).get(key),value);
  await vault.put(key,{...value,phase:'complete'});assert.equal((await new Vault(testRoot,safeStorage).get(key)).phase,'complete');
  console.log(JSON.stringify({platform:process.platform,dpapi:true,encryptedAtRest:true,reopened:true,atomicReplacement:true}));
 }catch(error){console.error('Windows 加密驗證失敗：'+error.message);process.exitCode=1;}
 finally{
  if(testRoot){const actual=await fs.realpath(testRoot),parent=await fs.realpath(os.tmpdir());if(path.dirname(actual).toLowerCase()===parent.toLowerCase()&&path.basename(actual).startsWith('mypad-cloud-dpapi-'))await fs.rm(actual,{recursive:true,force:true});}
  app.exit(process.exitCode || 0);
 }
});
