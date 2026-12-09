import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {setupPreviews} from '../src/link-preview-client.js';
const tick=()=>new Promise(r=>setImmediate(r));
function fixture(api) {
  const w=new Window();globalThis.document=w.document;let notify;const observed=[];
  globalThis.IntersectionObserver=class {constructor(cb){notify=cb;}observe(e){observed.push(e);}unobserve(){}disconnect(){observed.length=0;}};
  const state={token:'teacher',board:{id:'board-one'}},ui=setupPreviews({context:()=>state,api,fileURL:()=>{throw Error('no unrequested download');},loadPdf:()=>{throw Error('no large document download');},openAttachment:()=>{}});
  ui.reset();
  const mount=p=>{const cards=ui.links(p);document.body.append(...cards);notify(cards.map(target=>({target,isIntersecting:true})));return cards;};
  return{w,state,ui,mount,show:e=>{document.body.append(e);notify([{target:e,isIntersecting:true}]);}};
}
test('body links lazy-load safely, ignore Youtube duplicates and render hostile titles as literal text',async()=>{
  let calls=0;
  const s=fixture(async()=>{calls++;return{title:'<img src=x onerror=evil()>',description:'<script>bad()</script>',image:'javascript:evil()'};});
  const cards=s.mount({id:'one',body:'https://example.com/a https://youtu.be/M7lc1UVf-VE'});await tick();await tick();
  assert.equal(cards.length,1);assert.equal(calls,1);assert.equal(cards[0].target,'_blank');assert.equal(cards[0].rel,'noopener noreferrer');
  assert.equal(cards[0].querySelector('strong').textContent,'<img src=x onerror=evil()>');assert.equal(cards[0].querySelector('img'),null);assert.equal(cards[0].querySelector('script'),null);
  s.ui.reset();s.mount({id:'one',links:['https://example.com/a']});await tick();assert.equal(calls,1);
});
test('preview concurrency is bounded and old-session results cannot populate new pages',async()=>{
  const pending=[];let calls=0;
  const s=fixture(()=>{calls++;return new Promise(r=>pending.push(r));});
  const cards=s.mount({id:'one',links:Array.from({length:8},(_,i)=>'https://example.com/'+i)});await tick();assert.equal(calls,2);
  s.state.token='new-user';s.ui.reset();pending.splice(0).forEach(r=>r({title:'private old response'}));await tick();await tick();
  assert.equal(calls,2);assert.ok(cards.every(e=>!e.textContent.includes('private old response')));
});
test('failed or large document preview retains a usable file card without downloading 100 MB',async()=>{
  const s=fixture(async()=>({}));const card=s.ui.attachment({id:'p'},{id:'a',name:'large.pdf',mime:'application/pdf',size:100*1024*1024});
  s.show(card);await tick();await tick();assert.equal(card.querySelector('img'),null);assert.match(card.textContent,/large.pdf/);assert.equal(card.disabled,false);
});
