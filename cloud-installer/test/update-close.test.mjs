import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import browser from '../desktop/board-browser.cjs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const options={accountId:'teacher',userData:path.resolve('test profile'),io:{readFile:async()=>'{"kind":"chrome"}'}};
test('Only the signed-in teacher profile is selected and no process is killed',async()=>{
  let calls=0;
  const run=async(exe,args,{env})=>{
    calls++;
    assert.equal(env.MYPAD_PROFILE,path.join(options.userData,'board-browser',createHash('sha256').update('teacher').digest('hex'),'chrome'));
    assert.ok(!args.join(' ').includes(env.MYPAD_PROFILE));
    assert.doesNotMatch(args.at(-1),/Stop-Process|taskkill|\.Kill\(/i);
    assert.match(args.at(-1),/WindowPattern/);
  };
  await browser.closeTeachingWindows({...options,run});
  await browser.closeTeachingWindows({...options,run,accountId:null});
  await browser.closeTeachingWindows({...options,run,io:{readFile:async()=>{throw Object.assign(Error(),{code:'ENOENT'})}}});
  assert.equal(calls,1);
});
test('A refused window close blocks the handoff',async()=>{
  await assert.rejects(browser.closeTeachingWindows({...options,run:async()=>{throw Error()}}),/未能確認關閉/);
  await assert.rejects(browser.closeTeachingWindows({...options,io:{readFile:async()=>'{"kind":".."}'}}),/設定無效/);
});
test('Board, resume and tool updates only close windows after confirmation and revalidation',()=>{
  const main=read('desktop/main.cjs');
  assert.equal(main.match(/await closeBoards\(\)/g).length,3);
  assert.match(main,/更新原雲端看板[\s\S]*?answer.response!==1[\s\S]*?targetPending\(target\)[\s\S]*?await closeBoards\(\);\s*return runJob\(active\)[\s\S]*?alreadyCurrent:true[\s\S]*?await closeBoards\(\);\s*engine.bundle=bundle;[\s\S]*?await engine.newUpdate/);
  assert.match(main,/更新 Windows 雲端工具[\s\S]*?answer.response!==1[\s\S]*?verifyCached[\s\S]*?await closeBoards\(\);\s*await launchToolUpdate/);
});
test('Offline board history lists consecutive releases since 0.2.84 and tool numbers',()=>{
  const rows=[...read('ui/index.html').matchAll(/data-version="0\.2\.(\d+)"/g)].map(m=>Number(m[1]));
  assert.deepEqual(rows,Array.from({length:rows[0]-83},(_,i)=>rows[0]-i));
  assert.ok(read('ui/index.html').includes('工具 '+JSON.parse(read('package.json')).version));
});
