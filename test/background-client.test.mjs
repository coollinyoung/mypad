import test from 'node:test';
import assert from 'node:assert/strict';
import {setupAppearance} from '../src/appearance-client.js';
const tick=()=>new Promise(r=>setImmediate(r));
function setup(custom,{stored,appearance={revision:1,background:null},role='teacher'}={}){
 const all=[],saved=new Map(),calls=[];let serial=0,ui;
 function element(tag='div'){const classes=new Set();const e={tag,id:'',children:[],attrs:{},dataset:{},style:{setProperty(name,value){this[name]=value;}},value:'',hidden:false,disabled:false,classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle(c,on){if(on??!classes.has(c))classes.add(c);else classes.delete(c);},contains:c=>classes.has(c)},append(...children){this.children.push(...children);},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this[k];},focus(){document.activeElement=this;},querySelectorAll(){return all.filter(n=>['input','textarea','button'].includes(n.tag));},reportValidity:()=>true};all.push(e);return e;}
 const node=id=>{let e=all.find(n=>n.id===id);if(!e){e=element(/^(appearanceName|backgroundColor|backgroundInput)$/.test(id)?'input':id==='appearanceDescription'?'textarea':/^(saveAppearance|chooseBackground|removeBackground|reloadAppearance)$/.test(id)?'button':'div');e.id=id;}return e;};
 globalThis.document={body:element('body'),createElement:element,getElementById:node};document.body.dataset={};
 const state={token:'t',identity:{sub:'teacher'},board:{title:'看板',description:'說明',role,appearance}};if(stored)saved.set('mypad:appearance:teacher',JSON.stringify(stored));
 const api=async(name,...args)=>{calls.push({name,args});if(custom)return custom(name,args,state);if(name==='setBoardAppearance'){const p=args[1];return{saved:true,board:{...state.board,title:p.title,description:p.description,appearance:{revision:state.board.appearance.revision+1,background:null,postWidth:p.postWidth,boardFont:p.boardFont,theme:p.backgroundTheme}}};}throw Error(name);};
 ui=setupAppearance({context:()=>state,api,id:()=>String(++serial).padStart(64,'0'),store:{get:k=>saved.get(k),set:(k,v)=>saved.set(k,v),remove:k=>saved.delete(k)},apply:b=>{state.board=b;ui.sync();},refresh:async()=>true,handle:()=>{},photos:{'alpine-lake':'data:image/jpeg;base64,YQ=='}});ui.sync();
 return{node,state,ui,saved,calls,submit:()=>node('appearanceForm').onsubmit({preventDefault(){}}),pick:(type,index=0)=>node('background-options-'+type).children[index].onclick()};
}
test('background categories switch without changing selection; a choice paints the wall and flushes on closing settings',async()=>{
 const s=setup();assert.equal(s.node('backgroundTabs').children.length,6);s.node('background-tab-gradient').onclick();assert.equal(s.node('saveAppearance').disabled,true);assert.equal(s.calls.length,0);
 s.pick('gradient',1);assert.match(s.node('backgroundPreviewSurface').style.backgroundImage,/linear-gradient/);assert.match(document.body.style.backgroundImage,/linear-gradient/);assert.equal(s.node('saveAppearance').hidden,true);
 await s.ui.flush();assert.equal(s.calls[0].args[1].backgroundTheme.preset,'ocean');assert.match(document.body.style.backgroundImage,/linear-gradient/);assert.equal(s.node('saveAppearance').disabled,true);
});
test('keyboard navigation selects all six categories and custom color becomes the saved theme',async()=>{
 const s=setup();s.node('background-tab-solid').onkeydown({key:'End',preventDefault(){}});assert.equal(s.node('background-tab-upload').attrs['aria-selected'],'true');assert.equal(s.node('background-panel-upload').hidden,false);
 s.node('backgroundColor').value='#345678';s.node('backgroundColor').oninput();await s.submit();assert.equal(document.body.style.backgroundColor,'#345678');assert.equal(s.node('backgroundColorValue').textContent,'#345678');
});
test('student polling changes texture/photo/solid styling without any image API call and reset clears styles',()=>{
 const s=setup(undefined,{role:'student',appearance:{revision:2,theme:{type:'texture',preset:'dots'},background:null}});assert.equal(s.node('appearanceSection').hidden,true);assert.equal(document.body.style.backgroundRepeat,'repeat');
 s.state.board.appearance={revision:3,theme:{type:'photo',preset:'alpine-lake'}};s.ui.sync();assert.match(document.body.style.backgroundImage,/data:image\/jpeg/);assert.equal(document.body.style.backgroundRepeat,'no-repeat');
 s.state.board.appearance={revision:4,theme:{type:'solid',color:'#123456'}};s.ui.sync();assert.equal(document.body.style.backgroundImage,'none');assert.equal(document.body.style.backgroundColor,'#123456');assert.equal(document.body.style['--board-heading-color'],'#ffffff');assert.equal(s.calls.length,0);s.ui.reset();assert.ok(Object.entries(document.body.style).filter(([name])=>name.startsWith('background')).every(([,value])=>value===''));assert.equal(document.body.style['--board-heading-color'],'#26352f');assert.equal(document.body.style['--board-heading-shadow'],'none');
});
test('unsaved choices survive other-window updates and stale saves surface conflicts',async()=>{
 const s=setup(async()=>{throw{code:'APPEARANCE_CONFLICT',message:'版本衝突'};});s.pick('texture',0);s.state.board.appearance={revision:2,theme:{type:'gradient',preset:'dusk'}};s.ui.sync();assert.match(s.node('backgroundPreviewSurface').style.backgroundImage,/radial-gradient/);assert.match(document.body.style.backgroundImage,/linear-gradient/);assert.match(s.node('appearanceStatus').textContent,/草稿已保留/);await s.submit();assert.equal(s.calls.length,0);assert.equal(s.node('reloadAppearance').hidden,false);await s.node('reloadAppearance').onclick();assert.equal(s.node('reloadAppearance').hidden,true);
});
test('uncertain save freezes the choice and retries exactly the same operation',async()=>{
 let attempt=0;const s=setup(async(name,args,state)=>{if(!attempt++)throw Error('offline');return{saved:true,board:{...state.board,appearance:{revision:2,theme:args[1].backgroundTheme}}};});s.node('background-options-photo').children.find((button)=>button.title==='山間湖泊').onclick();await s.submit();assert.match(s.node('saveAppearance').textContent,/重試/);assert.equal(s.node('background-tab-solid').disabled,true);s.pick('solid');await s.submit();assert.deepEqual(s.calls[0].args,s.calls[1].args);assert.equal(s.state.board.appearance.theme.preset,'alpine-lake');
});
test('late uploaded-image fetch cannot restore a background after teacher switches to a preset',async()=>{
 let finish;const s=setup(()=>new Promise(r=>finish=r),{appearance:{revision:1,background:{id:'asset'}}});s.state.board.appearance={revision:2,theme:{type:'solid',color:'#112233'},background:null};s.ui.sync();finish({mime:'image/jpeg',base64:'YQ=='});await tick();assert.equal(document.body.style.backgroundColor,'#112233');assert.equal(document.body.style.backgroundImage,'none');
});
test('legacy pending upload settings preserve the old request signature when retried',async()=>{
 const old={title:'看板',description:'說明',backgroundId:'asset',baseRevision:1,operationId:'old-operation-0001',dirty:true,pending:true,file:null};
 const s=setup(async(name,args,state)=>name==='getBoardBackground'?{mime:'image/jpeg',base64:'YQ=='}:{saved:true,board:{...state.board,appearance:{revision:2,background:{id:'asset'}}}},{stored:old,appearance:{revision:1,background:{id:'asset'}}});await tick();await s.submit();const call=s.calls.find(c=>c.name==='setBoardAppearance');assert.equal(Object.hasOwn(call.args[1],'backgroundTheme'),false);assert.equal(Object.hasOwn(call.args[1],'postWidth'),false);assert.equal(Object.hasOwn(call.args[1],'boardFont'),false);assert.equal(call.args[1].backgroundId,'asset');s.ui.reset();
});

function chooseFont(s, selected) {
  for (const value of ['default', 'hei', 'ming', 'kai']) {
    s.node('boardFont-' + value).checked = value === selected;
  }
  s.node('boardFont-' + selected).onchange();
}

test('width, background and font change immediately and save just the last combination', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = setup(undefined, { appearance: { revision: 1, postWidth: 'wide', theme: { type: 'solid', color: '#224466' } } });
  s.node('postWidthWide').checked = false;
  s.node('postWidthStandard').checked = true;
  s.node('postWidthStandard').onchange();
  assert.equal(document.body.dataset.postWidth, 'standard');
  chooseFont(s, 'ming');
  assert.equal(document.body.dataset.boardFont, 'ming');
  s.pick('gradient', 0);
  s.pick('gradient', 1);
  chooseFont(s, 'kai');
  assert.equal(document.body.dataset.boardFont, 'kai');
  assert.match(document.body.style.backgroundImage, /linear-gradient/);
  assert.equal(s.node('saveAppearance').hidden, true);
  assert.equal(s.calls.length, 0);
  t.mock.timers.tick(250);
  await tick();
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].args[1].postWidth, 'standard');
  assert.equal(s.calls[0].args[1].boardFont, 'kai');
  assert.equal(s.calls[0].args[1].backgroundTheme.preset, 'ocean');
  assert.equal(s.saved.size, 0);
  s.state.board.role = 'student';
  s.state.board.appearance = { revision: 3, postWidth: 'wide', boardFont: 'hei' };
  s.ui.sync();
  assert.equal(s.node('appearanceSection').hidden, true);
  assert.equal(document.body.dataset.postWidth, 'wide');
  assert.equal(document.body.dataset.boardFont, 'hei');
  chooseFont(s, 'ming');
  t.mock.timers.tick(500);
  assert.equal(s.calls.length, 1);
  s.ui.reset();
  assert.equal(document.body.dataset.postWidth, undefined);
  assert.equal(document.body.dataset.boardFont, undefined);
});

test('composition, clearing a required title and reset never publish incomplete input', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = setup();
  const title = s.node('appearanceName');
  title.oncompositionstart();
  title.value = 'ㄍ';
  title.oninput();
  t.mock.timers.tick(1200);
  assert.equal(s.calls.length, 0);
  title.value = '共學';
  title.oncompositionend();
  s.node('appearanceDescription').value = '一起學習';
  s.node('appearanceDescription').oninput();
  assert.equal(s.node('boardTitle').textContent, '共學');
  assert.equal(s.node('description').textContent, '一起學習');
  t.mock.timers.tick(800);
  await tick();
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].args[1].title, '共學');
  title.value = '  ';
  title.oninput();
  t.mock.timers.tick(1000);
  assert.equal(s.calls.length, 1);
  assert.match(s.node('appearanceStatus').textContent, /看板名稱/);
  title.value = '不應儲存';
  title.oninput();
  s.ui.reset();
  t.mock.timers.tick(1000);
  assert.equal(s.calls.length, 1);
});

test('edits made during a slow save use the confirmed revision without flickering back', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const finish = [];
  const s = setup((name, args, state) => new Promise((resolve) => {
    const p = args[1];
    finish.push(() => resolve({ saved: true, board: { ...state.board, appearance: {
      revision: p.baseRevision + 1, theme: p.backgroundTheme, boardFont: p.boardFont,
    } } }));
  }));
  chooseFont(s, 'hei');
  t.mock.timers.tick(250);
  assert.equal(s.calls.length, 1);
  s.pick('gradient', 1);
  chooseFont(s, 'kai');
  t.mock.timers.tick(400);
  assert.equal(s.calls.length, 1);
  finish.shift()();
  await tick();
  assert.equal(document.body.dataset.boardFont, 'kai');
  assert.match(document.body.style.backgroundImage, /linear-gradient/);
  t.mock.timers.tick(10);
  assert.equal(s.calls.length, 2);
  assert.equal(s.calls[1].args[1].baseRevision, 2);
  assert.notEqual(s.calls[0].args[1].operationId, s.calls[1].args[1].operationId);
  finish.shift()();
  await tick();
  assert.equal(s.saved.size, 0);
  assert.equal(s.state.board.appearance.boardFont, 'kai');
  assert.equal(s.state.board.appearance.theme.preset, 'ocean');
});

test('an uncertain automatic save retries the identical payload before the newest change', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let rejectFirst;
  const s = setup((_, args, state) => {
    if (!rejectFirst) return new Promise((resolve, reject) => { rejectFirst = reject; });
    const p = args[1];
    return { saved: true, board: { ...state.board, appearance: {
      revision: p.baseRevision + 1, boardFont: p.boardFont, theme: p.backgroundTheme,
    } } };
  });
  chooseFont(s, 'kai');
  t.mock.timers.tick(300);
  chooseFont(s, 'ming');
  rejectFirst(Error('offline'));
  await tick();
  assert.equal(s.node('saveAppearance').hidden, false);
  await s.submit();
  assert.deepEqual(s.calls[0], s.calls[1]);
  t.mock.timers.tick(500);
  await tick();
  assert.equal(s.calls[2].args[1].baseRevision, 2);
  assert.equal(s.state.board.appearance.boardFont, 'ming');
});
