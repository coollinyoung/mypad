import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import * as core from '../src/core.js';
function setupVault(){
  const text=fs.readFileSync(new URL('../src/boards.gs',import.meta.url),'utf8');
  const data={MYPAD_OWNER_SUB:'host',MYPAD_DATA_ID:'root',MYPAD_ROOT_ID:'folder'};
  const props={getProperty:k=>data[k],setProperty:(k,v)=>data[k]=v,getProperties:()=>data,setProperties:o=>Object.assign(data,o)};
  const boards=['host','teacher'].map(sub=>core.createBoard({sub,name:sub},new Date().toISOString()));
  boards[1].title='科學課';
  const files={root:JSON.stringify(boards[0]),other:JSON.stringify(boards[1])};
  const selected='c'.repeat(64), entries=[{id:selected,status:'ready',dataId:'other'}];
  const folders=[];
  const env={session_:sub=>({sub,name:sub}),locked_:fn=>fn(),rpc_:fn=>fn(),MyPadCore:core,
    hash_:s=>createHash('sha256').update(s).digest('hex'),PropertiesService:{getScriptProperties:()=>props},
    storageBoardId_:()=>'',boardState_:id=>id?entries[0]:{status:'ready',id:''},boardEntries_:()=>entries,
    managedBoardData_:id=>boards[id?1:0],Utilities:{formatDate:()=> '20261224',getUuid:randomUUID},
    storageRead_:id=>files[id],storageWrite_:(id,job)=>files[id]=JSON.stringify(job),storageAssertWritable_:()=>{},
    storageCreate_:()=>{},storageIds_:()=>[randomUUID(),randomUUID()],boardJoinCodes_:()=>[],newJoinCode_:randomUUID,
    MP_BOARD_META_PREFIX:'board.',storageAdvance_:()=>({done:true}),storagePrepare_:(id,item,b)=>files[item.targetDataId]=JSON.stringify(b),
    makeDriveFile_:f=>{const row={...f,id:randomUUID(),ownedByMe:true};folders.push(row);return row},
    drive_:url=>({getContentText:()=>JSON.stringify(url.includes('files?')?{files:[]}:folders.find(d=>url.includes(d.id)))})};
  vm.runInNewContext(text.slice(text.indexOf('function vaultDir_')),env);
  const run=(user,action,opts={})=>env.boardBackup(user,{scope:'board',action,id:env.hash_(randomUUID()),...opts});
  return {run,selected,folders,data};
}

test('Server 與 Pad 分流，授權選板、同日序號、跨帳號及另存還原',()=>{
  const {run,selected,folders,data}=setupVault();
  const first=run('teacher','save',{boardId:selected});
  assert.equal(first.name,'科學課-20261224-1');
  assert.equal(run('teacher','save',{boardId:selected}).name,'科學課-20261224-2');
  assert.equal(run('teacher','list').files.length,2);
  assert.equal(run('host','list').files.length,0);
  assert.throws(()=>run('host','save',{boardId:selected}));
  assert.throws(()=>run('teacher','save',{scope:'host'}));
  assert.throws(()=>run('student','list'));
  const source=run('teacher','list').files[0].id;
  assert.throws(()=>run('host','restore',{source}));
  assert.equal(run('teacher','restore',{source}).boards,1);
  assert.equal(Object.keys(data).filter(k=>k.startsWith('board.')).length,1);
  const task={scope:'host',id:'f'.repeat(64)};
  assert.equal(run('host','save',task).more,true);
  assert.equal(run('host','save',task).name,'MyPad-20261224-1');
  for(const name of ['Server','Pad'])assert.equal(folders.find(f=>f.name===name).parents[0],data.MYPAD_VAULT_DIR_MyPad);
});

test("整機前綴按班級及日期分別編號，保留原名、拒絕路徑",()=>{
  const {run} = setupVault();
  const save = label => {
    const op = {scope:"host", id:createHash("sha256").update(randomUUID()).digest("hex"), label};
    assert(run("host","save",op).more);
    assert.throws(()=>run("host","save",{...op,label:"不同"}));
    return run("host","save",op).name;
  };
  for(const bad of ["../612","a\\b","*?",".","a".repeat(41),123]) assert.throws(()=>save(bad));
  assert.equal(save(" 612 "),"612-MyPad-20261224-1");
  assert.equal(save("613"),"613-MyPad-20261224-1");
  assert.equal(save("612"),"612-MyPad-20261224-2");
  assert.equal(save("  "),"MyPad-20261224-1");
  assert.equal(save("自然(一)"),"自然(一)-MyPad-20261224-1");
  assert.equal(run("host","list",{scope:"host"}).files.length,5);
});


test('OPS-03 看板資料只有備份與匯入看板，整機控制不在齒輪內', async () => {
  const { readFileSync } = await import('node:fs');
  const read = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');
  const html = read('Index.html');
  const panel = html.match(/<dialog id="padOptions"[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(panel);
  assert.deepEqual([...panel.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map(m => m[1]), ['關閉', '備份看板', '匯入看板']);
  assert.doesNotMatch(panel, /整機|主機|Server|全部看板|hostPrefix|teacherDrive/i);
  assert.match(panel, /MyPad\/Pad/);
  const js = read('board-backup-client.js');
  assert.doesNotMatch(js, /saveHostBackup|loadHostBackup|hostOptions|teacherDriveDialog/);
  assert.match(js, /isHome\(\) && home.canBackupHost/);
  assert.match(js, /hostsave/);
});

test("OPS-04 首頁與看板移除整機備份，保留單板與工具入口", async () => {
  const { readFileSync } = await import("node:fs");
  const src = file => readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
  const js = src("board-backup-client.js");
  assert.doesNotMatch(src("Index.html"), /整機備份|hostPrefix|MyPad\/Server/);
  assert.match(js, /single\.includes\(prior.intent\)/);
  assert.match(js, /if \(host && !load\) \{\s*select.insertAdjacentHTML/);
  assert.match(js, /q?uery.get\(.view.\) === .home./);
  assert.match(js, /vaultLabelBox.*remove\(/);
});

test('B02 只讀預演不新增檔案、紀錄或看板，跨身份不得預演',()=>{
  const {run,selected,data,folders}=setupVault();
  run('teacher','save',{boardId:selected});
  const source=run('teacher','list').files[0].id;
  const before=JSON.stringify({data,folders});
  const r=run('teacher','preview',{source,index:0,offset:0});
  assert.equal(r.summary.boards,1);assert.equal(r.cursor,null);
  assert.throws(()=>run('host','preview',{source,index:0,offset:0}));
  assert.equal(before,JSON.stringify({data,folders}));
});
