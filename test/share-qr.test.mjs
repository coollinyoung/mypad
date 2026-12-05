import test from 'node:test';
import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import {setupSharing} from '../src/share-client.js';
import {qrJoinCode,drawQRPoster} from '../src/share-qr.js';

function setup(storage=new Map()){
 const nodes=new Map(),canvases=[],readers=[];
 function element(tag='div'){
  const n={tag,children:[],events:{},style:{},dataset:{},hidden:false,value:'',textContent:'',open:false,append(...children){this.children.push(...children);},replaceChildren(...children){this.children=[...children];},querySelectorAll(){return[];},addEventListener(k,f){this.events[k]=f;},showModal(){this.open=true;},close(){this.open=false;},click(){this.clicked=true;},focus(){},select(){}};
  if(tag==='canvas'){
   const ctx={texts:[],images:[],fillRect(){},clearRect(){},fillText(...args){this.texts.push(args);},drawImage(...args){this.images.push(args);},createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4)};},putImageData(data){n.pixels=data.data;}};
   n.getContext=()=>ctx;n.toBlob=cb=>cb(new Blob([JSON.stringify(ctx.texts)]));canvases.push(n);
  }return n;
 }
 const node=id=>{if(!nodes.has(id))nodes.set(id,element(id==='qrCanvas'||id==='pinnedQRCanvas'||id==='qrProjectionCanvas'?'canvas':'div'));return nodes.get(id);};
 const state={token:'teacher-session',identity:{sub:'teacher',name:'老師'},board:{role:'teacher',joinCode:'000042',joinCodeRevision:1,title:'共學牆',sections:[],version:10}};
 globalThis.document={addEventListener(){},body:{dataset:{}},fonts:{ready:Promise.resolve()},getElementById:node,createElement:element};globalThis.window={MYPAD_DEMO:true};globalThis.location={href:'https://example.test/board?secret=private#login=private'};globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 globalThis.FileReader=class{readAsDataURL(){readers.push(this);}finish(){this.result='data:image/png;base64,AA==';this.onload();}};
 const ui=setupSharing({context:()=>state,api:()=>{throw Error('unexpected server call');},handle:e=>{throw e;}});
 const qr=async()=>{await node('shareButton').onclick();await node('shareDialog').events.click({target:{closest:()=>({dataset:{shareAction:'qr'}})}});};
 return{state,node,ui,qr,canvases,readers,storage,nodes};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test('teacher QR view shows a leading-zero code, while QR payload contains only the canonical board URL',async()=>{
 const s=setup();await s.qr();assert.equal(s.node('qrJoinCode').textContent,'000042');assert.equal(s.node('qrJoinCodePanel').hidden,false);
 const c=s.node('qrCanvas');assert.equal(jsQR(c.pixels,c.width,c.height).data,'https://example.test/board');assert.equal(c.style.width,'100%');assert.equal(s.node('downloadQRImage').disabled,false);
});
test('QR exports contain the code outside the intact QR and code-only updates remove outdated download links',async()=>{
 const s=setup();await s.qr();const first=s.node('downloadQRImage').onclick();await tick();
 const poster=s.canvases.at(-1),ctx=poster.getContext('2d');assert.equal(poster.width,960);assert.equal(poster.height,1200);assert.ok(ctx.texts.some(t=>t[0]==='000042'));assert.deepEqual(ctx.images[0].slice(1),[80,90,800,800]);
 s.readers[0].finish();await first;assert.equal(s.node('shareOutput').children[0].download,'MyPad-QR-000042.png');
 s.state.board.joinCode='654321';s.state.board.joinCodeRevision++;s.ui.sync();assert.equal(s.state.board.version,10);assert.equal(s.node('qrJoinCode').textContent,'654321');assert.equal(s.node('shareOutput').children.length,0);assert.match(s.node('qrCodeStatus').textContent,/重新下載/);
 const next=s.node('downloadQRImage').onclick();await tick();assert.ok(s.canvases.at(-1).getContext('2d').texts.some(t=>t[0]==='654321'));s.readers[1].finish();await next;assert.equal(s.node('shareOutput').children[0].download,'MyPad-QR-654321.png');
});
test('a code change during file encoding prevents publishing a stale download',async()=>{
 const s=setup();await s.qr();const pending=s.node('downloadQRImage').onclick();await tick();s.state.board.joinCode='654321';s.ui.sync();s.readers[0].finish();await pending;
 assert.equal(s.node('shareOutput').children.length,0);assert.match(s.node('shareStatus').textContent,/班級代碼已更新/);assert.equal(s.node('downloadQRImage').disabled,false);
});
test('student downloads exclude teacher codes, invalid teacher codes disable downloads, and reset clears the view',async()=>{
 const s=setup();await s.qr();s.state.board.joinCode='invalid';s.ui.sync();assert.equal(s.node('downloadQRImage').disabled,true);
 s.state.board.joinCode='000042';s.state.board.role='student';s.ui.sync();assert.equal(s.node('qrJoinCodePanel').hidden,true);assert.equal(s.node('qrJoinCode').textContent,'');
 const pending=s.node('downloadQRImage').onclick();await tick();assert.ok(!JSON.stringify(s.canvases.at(-1).getContext('2d').texts).includes('000042'));s.readers[0].finish();await pending;assert.equal(s.node('shareOutput').children[0].download,'MyPad-QR.png');
 s.ui.reset();assert.equal(s.node('qrJoinCode').textContent,'');assert.equal(s.node('shareOutput').children.length,0);assert.equal(s.node('qrJoinCodePanel').hidden,true);
});
test('embedded or unauthenticated contexts cannot retrieve a teacher code for export',()=>{
 const s=setup();assert.equal(qrJoinCode(s.state,true),'');s.state.identity=null;assert.equal(qrJoinCode(s.state),'');assert.throws(()=>drawQRPoster({},'bad'),/班級代碼/);
});

test('gear shortcut opens QR and current code directly; old pin preference never adds a header QR',async()=>{
 const s=setup(new Map([['mypad:pinQR:https://example.test/board','1']]));s.ui.sync();await tick();
 assert.equal(s.node('shareDialog').open,false);assert.equal(s.node('classAccessButton').hidden,false);
 await s.node('classAccessButton').onclick();assert.equal(s.node('shareDialog').open,true);assert.equal(s.node('shareDialog').dataset.view,'qr');assert.equal(s.node('shareHome').hidden,true);assert.equal(s.node('qrJoinCode').textContent,'000042');
 const c=s.node('qrCanvas');assert.equal(jsQR(c.pixels,c.width,c.height).data,'https://example.test/board');
 s.state.board.joinCode='654321';s.ui.sync();assert.equal(s.node('qrJoinCode').textContent,'654321');
 s.node('closeShare').onclick();assert.equal(s.node('shareDialog').open,false);
 await s.node('classAccessButton').onclick();assert.equal(s.node('qrJoinCode').textContent,'654321');
 assert.ok(!s.nodes.has('pinnedQR'));assert.ok(!s.nodes.has('pinnedQRCanvas'));assert.ok(!s.nodes.has('pinQR'));
});

test('class access respects student and embed contexts, and reset closes the dialog and removes the code',async()=>{
 const s=setup();await s.node('classAccessButton').onclick();
 s.state.board.role='student';s.ui.sync();assert.equal(s.node('qrJoinCodePanel').hidden,true);assert.equal(s.node('qrJoinCode').textContent,'');assert.equal(s.node('classAccessLabel').textContent,'看板 QR 碼');
 document.body.dataset.embed='board';s.ui.sync();assert.equal(s.node('classAccessButton').hidden,true);
 delete document.body.dataset.embed;s.state.board.role='teacher';s.ui.sync();assert.equal(s.node('qrJoinCode').textContent,'000042');
 s.ui.reset();assert.equal(s.node('classAccessButton').hidden,true);assert.equal(s.node('shareDialog').open,false);assert.equal(s.node('qrJoinCode').textContent,'');
});
