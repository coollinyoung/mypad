import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {setupStickyBoard} from '../src/sticky-client.js';
import {appendStickyText} from '../src/sticky-links.js';
import {resizeSticky} from '../src/sticky-layout.js';
const tick=()=>new Promise(r=>setImmediate(r));
function fixture(){
 const window=new Window(),document=window.document;document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];
 const post={id:'post',title:'Ideas',whiteboardEnabled:true,whiteboardRevision:1},s={token:'session',board:{posts:[post],role:'teacher'},calls:[],data:{postId:'post',title:'Ideas',revision:1,canWrite:true,notes:[{id:'note',body:'Resource https://example.com',color:'yellow',x:50,y:60,authorName:'Student',canManage:true,revision:1}]}};
 s.$=id=>document.getElementById(id);s.api=async(name,token,input)=>{s.calls.push({name,input});return name==='getStickyBoard'?s.data:{saved:true,whiteboard:s.data};};s.ui=setupStickyBoard({context:()=>s,api:(...a)=>s.api(...a),id:()=> 'a'.repeat(64),refresh:async()=>{},handle(){},document});s.post=post;s.window=window;return s;
}
test('sticky links use only http(s), preserve text and never execute HTML',()=>{
 const w=new Window(),node=w.document.createElement('div'),text='<img src=x onerror=alert(1)> https://example.com/a?x=1&y=2。 javascript:alert(1) https://user:pass@example.com';appendStickyText(node,text);
 assert.equal(node.textContent,text);assert.equal(node.querySelector('img'),null);assert.equal(node.querySelectorAll('a').length,1);const a=node.querySelector('a');assert.equal(a.target,'_blank');assert.equal(a.rel,'noopener noreferrer');assert.equal(a.href,'https://example.com/a?x=1&y=2');
});
test('open renders canvas and links, zoom resizes surface, Esc closes without exiting native fullscreen',async()=>{
 const s=fixture();await s.ui.open(s.post);assert.equal(s.$('stickyDialog').open,true);assert.equal(s.$('stickyCanvas').querySelectorAll('.sticky-note:not(form)').length,1);assert.equal(s.$('stickyCanvas').querySelector('a').target,'_blank');
 s.$('stickyZoom').value='0.5';s.$('stickyZoom').dispatchEvent(new s.window.Event('change'));assert.equal(s.$('stickySurface').style.width,'1200px');
 let exit=0;s.window.document.exitFullscreen=()=>exit++;s.$('stickyDialog').dispatchEvent(new s.window.Event('cancel',{cancelable:true}));await tick();assert.equal(s.$('stickyDialog').open,false);assert.equal(exit,0);
});
test('editor submits note, retains draft after failure, and reuses operation ID for retry',async()=>{
 const s=fixture();await s.ui.open(s.post);s.$('stickyPalette').querySelector('button').click();await tick();s.$('stickyText').value='New idea';let fails=true;
 s.api=async(name,token,input)=>{s.calls.push({name,input});if(name==='getStickyBoard')return s.data;if(fails)throw Error('Network unavailable');return{saved:true,whiteboard:s.data};};
 s.$('stickyForm').dispatchEvent(new s.window.Event('submit',{cancelable:true}));await tick();assert.equal(s.$('stickyText').value,'New idea');assert.equal(s.$('stickyForm').hidden,false);const first=s.calls.find(c=>c.name==='saveStickyNote');fails=false;s.$('stickyForm').dispatchEvent(new s.window.Event('submit',{cancelable:true}));await tick();assert.equal(s.$('stickyForm').hidden,true);assert.equal(s.calls.filter(c=>c.name==='saveStickyNote').at(-1).input.operationId,first.input.operationId);
});
test('delete requires confirmation, cancel preserves note, read-only hides editing actions',async()=>{
 const s=fixture();await s.ui.open(s.post);[...s.$('stickyCanvas').querySelectorAll('button')].find(b=>b.textContent==='刪除').click();await tick();assert.equal(s.$('stickyDeleteConfirm').hidden,false);s.$('stickyCancelDelete').click();assert.equal(s.calls.filter(c=>c.name==='saveStickyNote').length,0);
 s.data={...s.data,revision:2,canWrite:false};s.post.whiteboardRevision=2;s.board.studentView=true;s.ui.sync();await tick();assert.equal([...s.$('stickyPalette').querySelectorAll('button')].every(b=>b.disabled),true);assert.equal(s.$('stickyCanvas').querySelectorAll('article button,article [data-edge]').length,0);
});
test('stale response after reset cannot reopen or expose previous session notes',async()=>{
 const s=fixture();let resolve;s.api=()=>new Promise(r=>resolve=r);const loading=s.ui.open(s.post);s.ui.reset();resolve(s.data);await loading;assert.equal(s.$('stickyDialog').open,false);assert.equal(s.$('stickyCanvas').querySelectorAll('.sticky-note:not(form)').length,0);
});
test('peer updates refresh visible notes while preserving an unsaved editor draft',async()=>{
 const s=fixture();await s.ui.open(s.post);s.$('stickyPalette').querySelector('button').click();await tick();s.$('stickyText').value='Unsaved local idea';
 s.data={...s.data,revision:2,notes:[{...s.data.notes[0],body:'Another student changed this'}]};s.post.whiteboardRevision=2;s.ui.sync();await tick();
 assert.match(s.$('stickyCanvas').textContent,/Another student changed this/);assert.equal(s.$('stickyText').value,'Unsaved local idea');assert.equal(s.$('stickyForm').hidden,false);assert.equal(s.window.document.activeElement,s.$('stickyText'));
 s.board.posts=[];s.ui.sync();assert.equal(s.$('stickyDialog').open,false);
});

test('draft opens immediately, twelve colors focus inline editor, Esc saves locally and renders a real thumbnail',async()=>{
 const s=fixture();let saved,closed=0;
 s.ui.openDraft({title:'Draft',notes:[],onChange:n=>saved=n,onClose:()=>closed++});
 assert.equal(s.$('stickyDialog').open,true);assert.equal(s.calls.length,0);
 const colors=s.$('stickyPalette').querySelectorAll('button');assert.equal(colors.length,12);
 colors[5].click();await tick();assert.equal(s.$('stickyColor').value,'orange');assert.equal(s.window.document.activeElement,s.$('stickyText'));assert.equal(s.$('stickyForm').parentElement,s.$('stickyCanvas'));
 s.$('stickyText').value='My orange idea https://example.com';s.$('stickyDialog').dispatchEvent(new s.window.Event('cancel',{cancelable:true}));await tick();
 assert.equal(closed,1);assert.equal(s.$('stickyDialog').open,false);assert.equal(saved[0].color,'orange');assert.match(saved[0].body,/orange idea/);assert.equal(saved[0].width,320);assert.equal(s.calls.length,0);
 const preview=s.ui.thumbnail(saved);assert.equal(preview.querySelectorAll('rect').length,1);assert.match(preview.textContent,/orange idea/);
 s.ui.openDraft({title:'Draft',notes:saved,onChange:n=>saved=n});assert.equal(s.$('stickyCanvas').querySelectorAll('.sticky-note:not(form)').length,1);
});

test('palette switches preserve typed ideas and return waits for a confirmed live save',async()=>{
 const s=fixture();await s.ui.open(s.post);s.$('stickyPalette').querySelector('button').click();await tick();s.$('stickyText').value='Keep me';
 let resolve;s.api=(name)=>name==='getStickyBoard'?Promise.resolve(s.data):new Promise(r=>resolve=r);
 s.$('stickyClose').click();await tick();assert.equal(s.$('stickyDialog').open,true);assert.equal(s.$('stickyClose').disabled,true);
 resolve({saved:true,whiteboard:s.data});await tick();assert.equal(s.$('stickyDialog').open,false);
 let saved;s.ui.openDraft({notes:[],onChange:n=>saved=n});s.$('stickyPalette').querySelector('[data-color=pink]').click();await tick();s.$('stickyText').value='Pink';
 s.$('stickyPalette').querySelector('[data-color=blue]').click();await tick();assert.equal(saved[0].body,'Pink');assert.equal(saved[0].color,'pink');assert.equal(s.$('stickyColor').value,'blue');
});

test('edge dragging accounts for zoom, saves size and position, pointer cancel does not write',async()=>{
 const s=fixture();await s.ui.open(s.post);s.$('stickyZoom').value='0.5';s.$('stickyZoom').dispatchEvent(new s.window.Event('change'));
 const grip=s.$('stickyCanvas').querySelector('[data-edge=se]');
 const event=(type,x,y)=>new s.window.PointerEvent(type,{pointerId:1,button:0,clientX:x,clientY:y,bubbles:true,cancelable:true});
 grip.dispatchEvent(event('pointerdown',100,100));grip.dispatchEvent(event('pointermove',150,130));assert.equal(grip.parentElement.style.width,'340px');assert.equal(grip.parentElement.style.height,'280px');grip.dispatchEvent(event('pointerup',150,130));await tick();
 const write=s.calls.find(c=>c.name==='saveStickyNote');assert.equal(write.input.kind,'resize');assert.equal(write.input.width,340);assert.equal(write.input.height,280);assert.equal(write.input.x,50);assert.equal(write.input.baseRevision,1);
 const next=s.$('stickyCanvas').querySelector('[data-edge=nw]');next.dispatchEvent(event('pointerdown',100,100));next.dispatchEvent(event('pointermove',0,0));next.dispatchEvent(event('pointercancel',0,0));await tick();assert.equal(s.calls.filter(c=>c.name==='saveStickyNote').length,1);
 assert.deepEqual(resizeSticky({x:40,y:60,width:320,height:280},'nw',-999,-999),{x:0,y:0,width:360,height:340});
 assert.deepEqual(resizeSticky({x:2000,y:1300,width:320,height:280},'se',999,999),{x:2000,y:1300,width:400,height:300});
});

test('return after failed save preserves text and keeps whiteboard open',async()=>{
 const s=fixture();await s.ui.open(s.post);s.$('stickyPalette').querySelector('button').click();await tick();s.$('stickyText').value='Do not lose this';s.api=async name=>{if(name==='getStickyBoard')return s.data;throw Error('Offline');};
 s.$('stickyClose').click();await tick();assert.equal(s.$('stickyDialog').open,true);assert.equal(s.$('stickyText').value,'Do not lose this');assert.equal(s.$('stickyForm').hidden,false);
});

test('教師草稿預設開放，單篇關閉可保存，學生預覽不能操作開關', async () => {
  const s = fixture(), toggle = s.$('stickyPostSharing');
  let choice;
  s.ui.openDraft({ title:'測試', onChange(){}, onSharing(value){choice=value;} });
  assert.equal(toggle.checked,true);
  toggle.click();
  await tick();
  assert.equal(choice,false);
  s.ui.reset();
  s.ui.openDraft({ title:'測試', collaboration:choice, onChange(){} });
  assert.equal(toggle.checked,false);
  s.ui.reset();
  s.board.role='student';
  s.board.studentView=true;
  s.data={...s.data,canWrite:false,canConfigure:false};
  await s.ui.open(s.post);
  assert.equal(toggle.closest('label').hidden,true);
  assert.equal(s.$('stickyPalette').hidden,true);
  toggle.click();
  await tick();
  assert.equal(s.calls.filter(x=>x.name==='saveStickyNote').length,0);
});

test('教師切換共貼時保留選取狀態，關閉後仍可編輯自己的想法', async () => {
  const s=fixture();
  s.data={...s.data,canConfigure:true,stickyCollaboration:true,sharingRevision:0};
  await s.ui.open(s.post);
  let done;
  s.api=(name,token,input)=>{
    assert.equal(name,'saveStickyNote');
    assert.equal(input.kind,'sharing');
    assert.equal(input.enabled,false);
    return new Promise(resolve=>{done=resolve;});
  };
  const toggle=s.$('stickyPostSharing');
  toggle.click();
  await tick();
  assert.equal(toggle.checked,false);
  assert.equal(toggle.disabled,true);
  done({saved:true,whiteboard:{...s.data,stickyCollaboration:false,revision:2,sharingRevision:1}});
  await tick();
  assert.equal(toggle.checked,false);
  assert.equal(toggle.disabled,false);
  assert.equal(s.$('stickyPalette').hidden,false);
});
