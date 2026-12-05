import test from 'node:test';
import assert from 'node:assert/strict';
import {createBoardPolling} from '../src/board-polling.js';
const drain=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
function setup(){let time=0,serial=0;const timers=new Map(),jobs=[],s={enabled:true,hidden:false,failures:0,starts:[]};
 s.poll=createBoardPolling({enabled:()=>s.enabled,hidden:()=>s.hidden,failures:()=>s.failures,now:()=>time,setTimer:(fn,ms)=>{const key=++serial;timers.set(key,{fn,at:time+ms});return key;},clearTimer:key=>timers.delete(key),run:()=>{s.starts.push(time);return new Promise((resolve,reject)=>jobs.push({resolve,reject}));}});
 s.advance=async ms=>{time+=ms;for(const [key,t]of [...timers])if(t.at<=time){timers.delete(key);t.fn();}await drain();};s.finish=async(value=true)=>{jobs.shift().resolve(value);await drain();};s.reject=async()=>{jobs.shift().reject(new Error('offline'));await drain();};s.delay=()=>[...timers.values()][0]?.at-time;s.timers=timers;return s;
}
test('foreground reads start every 3 seconds including server time, rather than waiting after completion',async()=>{
 const s=setup();s.poll.request();await drain();await s.advance(1700);await s.finish();assert.equal(s.delay(),1300);await s.advance(1300);assert.deepEqual(s.starts,[0,3000]);await s.finish();
});
test('long-running reads never overlap automatic polling and resume promptly',async()=>{
 const s=setup();s.poll.request();await drain();await s.advance(9000);s.poll.schedule();assert.equal(s.starts.length,1);assert.equal(s.timers.size,0);await s.finish();assert.equal(s.delay(),250);await s.advance(250);assert.deepEqual(s.starts,[0,9250]);await s.finish();
});
test('manual refresh and post-save requests coalesce into one fresh follow-up and await that result',async()=>{
 const s=setup();s.poll.request();await drain();const a=s.poll.request(),b=s.poll.request();assert.equal(a,b);let resolved=false;a.then(()=>resolved=true);await s.advance(500);await s.finish('old');assert.equal(resolved,false);assert.deepEqual(s.starts,[0,500]);await s.finish('fresh');assert.equal(await a,'fresh');assert.equal(resolved,true);assert.equal(s.timers.size,1);
});
test('changing to background uses a 5-second cadence; returning to foreground can request immediately',async()=>{
 const s=setup();s.hidden=true;s.poll.request();await drain();await s.advance(1000);await s.finish();assert.equal(s.delay(),4000);s.hidden=false;s.poll.request();await drain();assert.deepEqual(s.starts,[0,1000]);await s.finish();assert.equal(s.delay(),3000);
});
test('failures back off from completion and recover to fast polling after success',async()=>{
 const s=setup();s.poll.request();await drain();s.failures=1;await s.advance(4000);await s.finish(false);assert.equal(s.delay(),6000);s.failures=8;s.poll.schedule();assert.equal(s.delay(),60000);s.failures=0;s.poll.request();await drain();await s.finish();assert.equal(s.delay(),3000);
});
test('logout clears queued refreshes and timers; an older flight cannot restart polling after logout',async()=>{
 const s=setup();s.poll.request();await drain();const queued=s.poll.request();s.enabled=false;s.poll.stop();assert.equal(await queued,undefined);await s.finish();assert.equal(s.timers.size,0);s.poll.request();await drain();assert.equal(s.starts.length,1);
});
test('a new login waits for an old flight to settle without losing its required fresh read',async()=>{
 const s=setup();s.poll.request();await drain();s.enabled=false;s.poll.stop();s.enabled=true;const fresh=s.poll.request();await s.finish();assert.equal(s.starts.length,2);await s.finish('new identity');assert.equal(await fresh,'new identity');
});
test('rejected reads release the in-flight slot and still permit a queued follow-up',async()=>{
 const s=setup();const first=s.poll.request();await drain();const next=s.poll.request();const rejected=assert.rejects(first,/offline/);await s.reject();await rejected;assert.equal(s.starts.length,2);await s.finish('recovered');assert.equal(await next,'recovered');
});
