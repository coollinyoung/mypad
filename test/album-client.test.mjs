import test from 'node:test';
import assert from 'node:assert/strict';
import {setupAlbums} from '../src/album-client.js';
const tick=()=>new Promise(r=>setImmediate(r));
function setup(loader=async(p,a)=>'blob:'+a.id){
 const nodes=new Map(),calls=[];let observer;
 function element(tag){return{tag,children:[],attrs:{},events:{},open:false,isConnected:true,textContent:'',hidden:false,append(...a){this.children.push(...a);},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this[k];},addEventListener(k,f){this.events[k]=f;},showModal(){this.open=true;},close(){this.open=false;this.events.close?.();}};}
 const node=id=>{if(!nodes.has(id))nodes.set(id,element('div'));return nodes.get(id);};
 globalThis.document={getElementById:node,createElement:element};globalThis.IntersectionObserver=class{constructor(callback){this.callback=callback;observer=this;}observe(n){this.observed=n;}unobserve(){}disconnect(){this.disconnected=true;}};
 const post={id:'p',title:'相片集',photoLayout:'album',attachments:[{id:'a',name:'一.jpg',mime:'image/jpeg'},{id:'pdf',name:'講義.pdf',mime:'application/pdf'},{id:'b',name:'二.png',mime:'image/png'},{id:'c',name:'三.webp',mime:'image/webp'}]},state={token:'t',board:{posts:[post]}};
 const ui=setupAlbums({context:()=>state,fileURL:(p,a)=>{calls.push(a.id);return loader(p,a);},download:(p,a)=>calls.push('download:'+a.id),handle:e=>{throw e;}});
 const card=ui.card(post),open=card.children[0],controls=card.children[1];
 return{state,post,node,ui,card,open,controls,calls,intersect:()=>observer.callback([{isIntersecting:true,target:card}])};
}

test('album loads only the visible photo and retains selection across board rerenders',async()=>{
 const s=setup();assert.deepEqual(s.calls,[]);s.intersect();await tick();assert.deepEqual(s.calls,['a']);assert.equal(s.controls.children[1].textContent,'1 / 3');
 s.controls.children[2].onclick();await tick();assert.deepEqual(s.calls,['a','b']);assert.equal(s.controls.children[1].textContent,'2 / 3');s.ui.resetCards();const next=s.ui.card(s.post);assert.equal(next.children[1].children[1].textContent,'2 / 3');
});

test('lightbox supports next/previous, keyboard, swipe, current-photo download and Escape cleanup',async()=>{
 const s=setup();s.open.onclick();await tick();assert.equal(s.node('albumViewerCount').textContent,'1 / 3');s.node('albumViewerNext').onclick();await tick();assert.equal(s.node('albumViewerImage').src,'blob:b');
 s.node('albumViewer').events.keydown({key:'ArrowRight',preventDefault(){}});await tick();assert.equal(s.node('albumViewerCount').textContent,'3 / 3');assert.equal(s.node('albumViewerNext').disabled,true);s.node('albumViewerDownload').onclick();assert.ok(s.calls.includes('download:c'));
 s.node('albumViewerStage').events.touchstart({touches:[{clientX:100,clientY:20}]});s.node('albumViewerStage').events.touchend({changedTouches:[{clientX:200,clientY:25}]});await tick();assert.equal(s.node('albumViewerCount').textContent,'2 / 3');
 s.node('albumViewer').events.cancel({preventDefault(){}});assert.equal(s.node('albumViewer').open,false);assert.equal(s.node('albumViewerImage').src,undefined);
});

test('late image responses cannot replace a newer selection or return after logout',async()=>{
 const pending=[];const s=setup((p,a)=>new Promise(resolve=>pending.push({id:a.id,resolve})));s.open.onclick();s.node('albumViewerNext').onclick();pending[1].resolve('blob:b');await tick();pending[0].resolve('blob:a');await tick();assert.equal(s.node('albumViewerImage').src,'blob:b');
 s.node('albumViewerNext').onclick();s.ui.reset();s.state.token=null;pending[2].resolve('blob:c');await tick();assert.equal(s.node('albumViewer').open,false);assert.equal(s.node('albumViewerImage').src,undefined);
});

test('live photo removals/reordering update the viewer, and loss of post visibility closes it',async()=>{
 const s=setup();s.open.onclick();await tick();s.post.attachments=s.post.attachments.filter(a=>a.id!=='a').reverse();s.ui.sync();await tick();assert.equal(s.node('albumViewerImage').src,'blob:c');assert.equal(s.node('albumViewerCount').textContent,'1 / 2');
 s.state.board.posts=[];s.ui.sync();assert.equal(s.node('albumViewer').open,false);assert.equal(s.node('albumViewerImage').src,undefined);
});

test('failed reads can be retried; image decoding failures display an actionable message',async()=>{
 let fail=true;const s=setup(async()=>{if(fail)throw Error('offline');return'blob:ok';});s.open.onclick();await tick();assert.match(s.node('albumViewerStatus').textContent,/重新載入/);fail=false;s.node('albumViewerRetry').onclick();await tick();assert.equal(s.node('albumViewerImage').src,'blob:ok');s.node('albumViewerImage').onerror();assert.equal(s.node('albumViewerImage').hidden,true);assert.match(s.node('albumViewerStatus').textContent,/下載/);
});
