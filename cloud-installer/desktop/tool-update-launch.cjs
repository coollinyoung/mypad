/** 先備份加密檔案並確認獨立安裝程序就緒，才讓 Electron 正常結束。 */
const fs=require('node:fs/promises'),path=require('node:path'),{createHash,randomBytes}=require('node:crypto'),{execFile}=require('node:child_process'),{promisify}=require('node:util');
const quote=s=>"'"+String(s).replaceAll("'","''")+"'";
async function backupVault(profile){
 const source=path.join(profile,'vault'),destination=path.join(profile,'tool-backups',new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomBytes(4).toString('hex'));await fs.mkdir(destination,{recursive:true});
 const records=[];
 const entries=await fs.readdir(source,{withFileTypes:true}).catch(e=>{if(e.code==='ENOENT')return[];throw e;});
 for(const entry of entries){if(!entry.isFile()||!entry.name.endsWith('.bin'))throw Error('授權備份目錄包含無法辨識的項目，已停止更新。');const bytes=await fs.readFile(path.join(source,entry.name));await fs.writeFile(path.join(destination,entry.name),bytes,{flag:'wx'});const hash=b=>createHash('sha256').update(b).digest('hex');if(hash(bytes)!==hash(await fs.readFile(path.join(destination,entry.name))))throw Error('授權備份校驗失敗。');records.push({name:entry.name,sha256:hash(bytes)});}
 await fs.writeFile(path.join(destination,'manifest.json'),JSON.stringify({schema:1,files:records},null,2));return destination;
}
// 新安裝程式會替換目前工具。先準備可獨立執行的交接程序，保留原本的安裝範圍與設定。
async function launchToolUpdate({profile,installer,manifest,executable,runner,parentId=process.pid,scope='currentuser',testProfile=false}){
 if(process.platform!=='win32')throw Error('工具安裝更新僅適用 Windows。');
 if(!['currentuser','allusers'].includes(scope)||!path.isAbsolute(profile)||!path.isAbsolute(executable))throw Error('更新安裝位置不正確。');
 const backup=await backupVault(profile),folder=path.join(profile,'tool-updates');await fs.mkdir(folder,{recursive:true});
 const id=randomBytes(12).toString('hex'),readyFile=path.join(folder,'ready-'+id+'.json'),resultFile=path.join(folder,'install-result.json');
 // Windows PowerShell 5.1 以系統 ANSI 讀取無 BOM 腳本；繁中文字可能被解讀為換行而破壞語法。
 const worker=path.join(folder,'runner-'+id+'.ps1');await fs.writeFile(worker,'\uFEFF'+(await fs.readFile(runner,'utf8')).replace(/^\uFEFF/,''),'utf8');
 const powershell=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
 const command='& '+quote(worker)+' -ParentId '+Number(parentId)+' -Installer '+quote(installer)+' -ExpectedHash '+quote(manifest.sha256)+' -ExpectedSize '+Number(manifest.bytes)+' -Executable '+quote(executable)+' -Version '+quote(manifest.version)+' -Scope '+quote(scope)+' -ResultFile '+quote(resultFile)+' -ReadyFile '+quote(readyFile)+' -Profile '+quote(testProfile?profile:'');
 const encoded=Buffer.from(command,'utf16le').toString('base64');
 const broker="$ErrorActionPreference='Stop'; $worker=Start-Process -FilePath "+quote(powershell)+" -ArgumentList '-NoLogo -NoProfile -NonInteractive -EncodedCommand "+encoded+"' -WindowStyle Hidden -RedirectStandardError "+quote(path.join(folder,'worker-'+id+'.err'))+" -RedirectStandardOutput "+quote(path.join(folder,'worker-'+id+'.out'))+" -PassThru; [Console]::WriteLine($worker.Id)";
 const {stdout}=await promisify(execFile)(powershell,['-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(broker,'utf16le').toString('base64')],{windowsHide:true,timeout:15000,maxBuffer:8192});
 if(!/^\d+$/.test(stdout.trim()))throw Error('Windows 未啟動安裝程序；原工具仍可使用。');const pid=Number(stdout.trim());
 for(let i=0;i<150;i++){try{const ready=JSON.parse((await fs.readFile(readyFile,'utf8')).replace(/^\uFEFF/,''));if(ready.ready===true&&ready.pid===pid)return{pid,backup,resultFile};}catch{}await new Promise(r=>setTimeout(r,100));}
 try{process.kill(pid);}catch{}throw Error('安裝程序沒有回應；保留原工具，請稍後重試。');
}
async function installedScope(executable){
 const directory=path.dirname(executable),powershell=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
 const command="$ErrorActionPreference='Stop'; $found=@(); foreach($base in @('HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall','HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall','HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall')) { $row=Get-ItemProperty -LiteralPath ($base+'\\6a9e4330-1082-54f5-bd02-de51d8f39489') -ErrorAction SilentlyContinue; if($row.DisplayName -like 'MyPad Cloud Installer *' -and $row.DisplayIcon) { $icon=($row.DisplayIcon -replace ',[0-9]+$','').Trim('\"'); if([IO.Path]::GetFullPath($icon) -eq "+quote(executable)+") { $found+= $(if($base.StartsWith('HKCU:')){'currentuser'}else{'allusers'}) } } }; [Console]::WriteLine(($found | Select-Object -Unique) -join ',')";
 const {stdout}=await promisify(execFile)(powershell,['-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(command,'utf16le').toString('base64')],{windowsHide:true,timeout:15000,maxBuffer:8192});
 if(!['currentuser','allusers'].includes(stdout.trim()))throw Error('無法確認此工具的安裝位置，請先以新版 EXE 覆蓋安裝一次。');return stdout.trim();
}
module.exports={backupVault,launchToolUpdate,installedScope};
