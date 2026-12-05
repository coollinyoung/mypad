import test from 'node:test';
import assert from 'node:assert/strict';
import {setupQRProjection} from '../src/share-projection.js';

function setup(mode='native'){
 const nodes=new Map(),events={};let isReady=true,exits=0;
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,events:{},open:false,hidden:false,textContent:'',width:800,height:800,draws:[],addEventListener(k,f){this.events[k]=f;},showModal(){this.open=true;},close(){this.open=false;this.events.close?.();},focus(){this.focused=true;},getContext(){return{drawImage:(...args)=>this.draws.push(args)};}});return nodes.get(id);};
 const state={identity:{sub:'teacher'},board:{role:'teacher',title:'班級共學牆',joinCode:'000042',version:10}};
 const doc={body:{dataset:{}},fullscreenElement:null,getElementById:node,addEventListener:(k,f)=>events[k]=f,exitFullscreen:async()=>{exits++;doc.fullscreenElement=null;events.fullscreenchange();}};
 globalThis.document=doc;
 const enter=()=>{doc.fullscreenElement=node('qrProjectionStage');events.fullscreenchange();};
 if(mode==='native')node('qrProjectionStage').requestFullscreen=async()=>enter();
 else if(mode==='denied')node('qrProjectionStage').requestFullscreen=async()=>{throw Error('Permissions policy');};
 const ui=setupQRProjection({context:()=>state,ready:()=>isReady});ui.sync();
 return{state,node,doc,events,ui,enter,setReady:v=>isReady=v,exits:()=>exits,open:()=>node('projectQR').onclick()};
}

test('teacher projection requests fullscreen, copies the intact QR and updates code without board-version changes',async()=>{
 const s=setup();await s.open();assert.equal(s.doc.fullscreenElement,s.node('qrProjectionStage'));assert.equal(s.node('qrProjection').open,true);assert.equal(s.node('qrProjectionCode').textContent,'000042');assert.equal(s.node('qrProjectionTitle').textContent,'班級共學牆');
 assert.equal(s.node('closeQRProjection').focused,true);assert.deepEqual(s.node('qrProjectionCanvas').draws,[[s.node('qrCanvas'),0,0]]);
 s.state.board.joinCode='654321';s.state.board.joinCodeRevision=2;s.ui.sync();assert.equal(s.state.board.version,10);assert.equal(s.node('qrProjectionCode').textContent,'654321');assert.equal(s.node('qrProjectionCanvas').draws.length,1);
});

test('exit button, Escape dialog cancellation and browser fullscreen exit all close projection and clear codes',async()=>{
 for(const action of ['button','cancel','fullscreenchange']){
  const s=setup();await s.open();
  if(action==='button')s.node('closeQRProjection').onclick();
  else if(action==='cancel'){let prevented=false;s.node('qrProjection').events.cancel({preventDefault(){prevented=true;}});assert.equal(prevented,true);}
  else{s.doc.fullscreenElement=null;s.events.fullscreenchange();}
  assert.equal(s.node('qrProjection').open,false);assert.equal(s.doc.fullscreenElement,null);assert.equal(s.node('qrProjectionCode').textContent,'');assert.equal(s.node('qrProjectionCanvas').width,0);
 }
});

test('unsupported and denied fullscreen preserve a usable projection with an honest fallback message',async()=>{
 for(const mode of ['missing','denied']){
  const s=setup(mode);await s.open();assert.equal(s.node('qrProjection').open,true);assert.equal(s.node('qrProjectionCode').textContent,'000042');assert.match(s.node('qrProjectionStatus').textContent,/視窗最大化/);s.node('closeQRProjection').onclick();assert.equal(s.node('qrProjection').open,false);
 }
});

test('student, embedded, signed-out, invalid-code and not-ready contexts cannot open projection',async()=>{
 for(const mode of ['student','embed','signedOut','invalid','notReady']){
  const s=setup();if(mode==='student')s.state.board.role='student';if(mode==='embed')s.doc.body.dataset.embed='board';if(mode==='signedOut')s.state.identity=null;if(mode==='invalid')s.state.board.joinCode='12345';if(mode==='notReady')s.setReady(false);
  await s.open();assert.equal(s.node('qrProjection').open,false);assert.equal(s.doc.fullscreenElement,null);
 }
});

test('membership loss and logout reset remove projected codes and leave only owned fullscreen',async()=>{
 const s=setup();await s.open();s.state.board.role='student';s.ui.sync();assert.equal(s.node('projectQR').hidden,true);assert.equal(s.node('qrProjection').open,false);assert.equal(s.node('qrProjectionCode').textContent,'');assert.equal(s.exits(),1);
 s.doc.fullscreenElement={id:'unrelated-view'};s.ui.reset();assert.equal(s.doc.fullscreenElement.id,'unrelated-view');assert.equal(s.exits(),1);
});

test('fullscreen request that finishes after logout cannot leave stale projection open',async()=>{
 const s=setup();let resolve;s.node('qrProjectionStage').requestFullscreen=()=>new Promise(r=>resolve=r);
 const pending=s.open();s.ui.reset();s.enter();resolve();await pending;assert.equal(s.doc.fullscreenElement,null);assert.equal(s.node('qrProjection').open,false);assert.equal(s.node('qrProjectionCode').textContent,'');
});
