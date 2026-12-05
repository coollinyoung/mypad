import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {readFileSync} from 'node:fs';
import {setupFullscreen} from '../src/fullscreen.js';
function setup(){
 const w=new Window(),doc=w.document;
 doc.write(readFileSync(new URL('../src/Index.html',import.meta.url),'utf8'));
 let current=null,requests=0,exits=0;const errors=[];
 Object.defineProperty(doc,'fullscreenElement',{get:()=>current,configurable:true});
 const change=value=>{current=value;doc.dispatchEvent(new w.Event('fullscreenchange'));};
 doc.documentElement.requestFullscreen=async()=>{requests++;change(doc.documentElement);};
 doc.exitFullscreen=async()=>{exits++;change(null);};
 const ui=setupFullscreen({doc,tell:(...args)=>errors.push(args)}),button=doc.getElementById('fullscreenButton');
 return{doc,ui,button,errors,change,requests:()=>requests,exits:()=>exits};
}
test('board fullscreen enters and exits with truthful labels beside the gear',async()=>{
 const s=setup();assert.equal(s.button.nextElementSibling.id,'menuButton');
 assert.equal(s.button.getAttribute('aria-label'),'全螢幕');
 await s.ui.toggle();assert.equal(s.requests(),1);assert.equal(s.doc.fullscreenElement,s.doc.documentElement);
 assert.equal(s.button.getAttribute('aria-label'),'縮回正常');assert.equal(s.button.getAttribute('aria-pressed'),'true');
 await s.ui.toggle();assert.equal(s.exits(),1);assert.equal(s.doc.fullscreenElement,null);
 assert.equal(s.button.getAttribute('aria-label'),'全螢幕');assert.equal(s.button.disabled,false);
});
test('browser Escape and returning from a nested fullscreen update the control',async()=>{
 const s=setup();await s.ui.toggle();s.change(s.doc.getElementById('qrProjectionStage'));
 s.change(s.doc.documentElement);assert.equal(s.button.getAttribute('aria-pressed'),'true');
 s.change(null);assert.equal(s.button.getAttribute('aria-label'),'全螢幕');assert.equal(s.button.getAttribute('aria-pressed'),'false');
});
test('denied and unavailable fullscreen never pretend entry succeeded',async()=>{
 for(const request of [undefined,()=>Promise.reject(Error('Permissions policy'))]){
  const s=setup();s.doc.documentElement.requestFullscreen=request;await s.ui.toggle();
  assert.equal(s.button.getAttribute('aria-label'),'全螢幕');assert.equal(s.button.disabled,false);assert.equal(s.errors.length,1);
 }
});
test('pending transition cannot be duplicated and failed exit retains actual state',async()=>{
 const s=setup();let done;s.doc.documentElement.requestFullscreen=()=>new Promise(resolve=>{done=resolve;});
 const pending=s.ui.toggle();assert.equal(s.button.disabled,true);await s.ui.toggle();
 s.change(s.doc.documentElement);done();await pending;
 s.doc.exitFullscreen=async()=>{throw Error('Denied');};await s.ui.toggle();
 assert.equal(s.button.getAttribute('aria-label'),'縮回正常');assert.equal(s.button.disabled,false);assert.equal(s.errors.length,1);
});
test('WebKit fullscreen updates through its own change event',async()=>{
 const s=setup();s.doc.documentElement.requestFullscreen=undefined;s.doc.exitFullscreen=undefined;
 s.doc.documentElement.webkitRequestFullscreen=async()=>{s.doc.webkitFullscreenElement=s.doc.documentElement;s.doc.dispatchEvent(new s.doc.defaultView.Event('webkitfullscreenchange'));};
 s.doc.webkitExitFullscreen=async()=>{s.doc.webkitFullscreenElement=null;s.doc.dispatchEvent(new s.doc.defaultView.Event('webkitfullscreenchange'));};
 await s.ui.toggle();assert.equal(s.button.getAttribute('aria-label'),'縮回正常');
 await s.ui.toggle();assert.equal(s.button.getAttribute('aria-label'),'全螢幕');
});
