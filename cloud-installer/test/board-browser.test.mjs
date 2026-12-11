import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import path from 'node:path';
import {boardUrl,openBoard} from '../desktop/board-browser.cjs';
const url='https://script.google.com/macros/s/ORIGINAL_ID/exec?board=class-1#private-key';
function fixture(){
 const files=new Map(),launched=[],env={ProgramFiles:'C:\\Program Files',LOCALAPPDATA:'C:\\Users\\老師\\AppData\\Local'},userData='C:\\Users\\老師\\MyPad data';
 const chrome=path.join(env.ProgramFiles,'Google/Chrome/Application/chrome.exe'),edge=path.join(env.ProgramFiles,'Microsoft/Edge/Application/msedge.exe');
 const installed=new Set([chrome,edge]);
 const missing=()=>Object.assign(Error('missing'),{code:'ENOENT'});
 const io={readFile:async p=>{if(!files.has(p))throw missing();return files.get(p);},writeFile:async(p,v)=>files.set(p,v),mkdir:async()=>{},stat:async p=>{if(!installed.has(p))throw missing();return{isFile:()=>true};}};
 const spawnProcess=(exe,args,options)=>{launched.push({exe,args,options});const child=new EventEmitter();child.unref=()=>{};queueMicrotask(()=>child.emit('spawn'));return child;};
 const config={url,accountId:'teacher-A',userData,env,io,spawnProcess,graceMs:1};
 return{files,installed,launched,chrome,edge,config};
}
test('保留原部署、課程及私人授權片段；去掉其他瀏覽器的 Google 帳號索引',()=>{
 assert.equal(boardUrl(url),url);assert.equal(boardUrl(url.replace('/macros/','/macros/u/2/')),url);
 for(const bad of ['http://script.google.com/macros/s/A/exec','https://script.google.com.evil.test/macros/s/A/exec','https://user:pass@script.google.com/macros/s/A/exec','https://script.google.com/home','https://script.google.com/macros/s/A/dev','file:///C:/evil.exe'])assert.throws(()=>boardUrl(bad));
});
test('同教師重開沿用資料夾，不同教師隔離；含空白與中文路徑用參數傳遞',async()=>{
 const f=fixture();await openBoard(f.config);await openBoard(f.config);await openBoard({...f.config,accountId:'teacher-B'});
 const [a,b,c]=f.launched;assert.equal(a.exe,f.chrome);assert.equal(a.args[0],b.args[0]);assert.notEqual(a.args[0],c.args[0]);assert.match(a.args[0],/^--user-data-dir=C:\\Users\\老師\\MyPad data\\board-browser\\[a-f0-9]{64}\\chrome$/);
 assert.equal(a.args.at(-1),url);assert.equal(a.options.shell,false);assert.equal(a.args.includes('--incognito'),false);assert.equal(a.args.some(v=>/remote-debugging|disable-web-security/.test(v)),false);
});
test('沒有 Chrome 時用 Edge，之後不因新增 Chrome 改掉原登入環境',async()=>{
 const f=fixture();f.installed.delete(f.chrome);await openBoard(f.config);f.installed.add(f.chrome);await openBoard(f.config);assert.ok(f.launched.every(x=>x.exe===f.edge));
 f.installed.delete(f.edge);await assert.rejects(openBoard(f.config),/Microsoft Edge/);assert.equal(f.launched.length,2);
});
test('瀏覽器缺少、啟動拒絕及異常退出會回報；不退回日常多帳號瀏覽器',async()=>{
 const f=fixture();f.installed.clear();await assert.rejects(openBoard(f.config),/安裝 Google Chrome/);assert.equal(f.launched.length,0);
 for(const event of ['error','exit']){
  const g=fixture();g.config.spawnProcess=()=>{const c=new EventEmitter();c.unref=()=>{};queueMicrotask(()=>{c.emit('spawn');c.emit(event,event==='error'?Error('denied'):1);});return c;};
  await assert.rejects(openBoard(g.config),/無法開啟 MyPad/);assert.equal(g.files.size,0);
 }
});
test('瀏覽器已有視窗時啟動程序正常退出仍算完成；設定損壞不重建或清除',async()=>{
 const f=fixture();f.config.spawnProcess=()=>{const c=new EventEmitter();c.unref=()=>{};queueMicrotask(()=>{c.emit('spawn');c.emit('exit',0);});return c;};await openBoard(f.config);
 const marker=[...f.files.keys()][0];f.files.set(marker,'invalid');await assert.rejects(openBoard(f.config),/設定無法讀取/);assert.equal(f.files.get(marker),'invalid');
});
