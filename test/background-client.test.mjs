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
 const api=async(name,...args)=>{calls.push({name,args});if(custom)return custom(name,args,state);if(name==='setBoardAppearance'){const p=args[1];return{saved:true,board:{...state.board,title:p.title,description:p.description,appearance:{revision:state.board.appearance.revision+1,background:null,theme:p.backgroundTheme}}};}throw Error(name);};
 ui=setupAppearance({context:()=>state,api,id:()=>String(++serial).padStart(64,'0'),store:{get:k=>saved.get(k),set:(k,v)=>saved.set(k,v),remove:k=>saved.delete(k)},apply:b=>{state.board=b;ui.sync();},refresh:async()=>true,handle:()=>{},photos:{'alpine-lake':'data:image/jpeg;base64,YQ=='}});ui.sync();
 return{node,state,ui,saved,calls,submit:()=>node('appearanceForm').onsubmit({preventDefault(){}}),pick:(type,index=0)=>node('background-options-'+type).children[index].onclick()};
}
test('background categories switch without changing selection; a choice previews locally until saved',async()=>{
 const s=setup();assert.equal(s.node('backgroundTabs').children.length,5);s.node('background-tab-gradient').onclick();assert.equal(s.node('saveAppearance').disabled,true);assert.equal(s.calls.length,0);
 s.pick('gradient',1);assert.match(s.node('backgroundPreviewSurface').style.backgroundImage,/linear-gradient/);assert.equal(document.body.style.backgroundImage,'');assert.equal(s.node('saveAppearance').disabled,false);
 await s.submit();assert.equal(s.calls[0].args[1].backgroundTheme.preset,'ocean');assert.match(document.body.style.backgroundImage,/linear-gradient/);assert.equal(s.node('saveAppearance').disabled,true);
});
test('keyboard navigation selects all five categories and custom color becomes the saved theme',async()=>{
 const s=setup();s.node('background-tab-solid').onkeydown({key:'End',preventDefault(){}});assert.equal(s.node('background-tab-upload').attrs['aria-selected'],'true');assert.equal(s.node('background-panel-upload').hidden,false);
 s.node('backgroundColor').value='#345678';s.node('backgroundColor').oninput();await s.submit();assert.equal(document.body.style.backgroundColor,'#345678');assert.equal(s.node('backgroundColorValue').textContent,'#345678');
});
test('student polling changes texture/photo/solid styling without any image API call and reset clears styles',()=>{
 const s=setup(undefined,{role:'student',appearance:{revision:2,theme:{type:'texture',preset:'dots'},background:null}});assert.equal(s.node('appearanceSection').hidden,true);assert.equal(document.body.style.backgroundRepeat,'repeat');
 s.state.board.appearance={revision:3,theme:{type:'photo',preset:'alpine-lake'}};s.ui.sync();assert.match(document.body.style.backgroundImage,/data:image\/jpeg/);assert.equal(document.body.style.backgroundRepeat,'no-repeat');
 s.state.board.appearance={revision:4,theme:{type:'solid',color:'#123456'}};s.ui.sync();assert.equal(document.body.style.backgroundImage,'none');assert.equal(document.body.style.backgroundColor,'#123456');assert.equal(document.body.style['--board-heading-color'],'#ffffff');assert.equal(s.calls.length,0);s.ui.reset();assert.ok(Object.entries(document.body.style).filter(([name])=>name.startsWith('background')).every(([,value])=>value===''));assert.equal(document.body.style['--board-heading-color'],'#26352f');assert.equal(document.body.style['--board-heading-shadow'],'none');
});
test('unsaved choices survive other-window updates and stale saves surface conflicts',async()=>{
 const s=setup(async()=>{throw{code:'APPEARANCE_CONFLICT',message:'版本衝突'};});s.pick('texture',0);s.state.board.appearance={revision:2,theme:{type:'gradient',preset:'dusk'}};s.ui.sync();assert.match(s.node('backgroundPreviewSurface').style.backgroundImage,/radial-gradient/);assert.match(document.body.style.backgroundImage,/linear-gradient/);assert.match(s.node('appearanceStatus').textContent,/草稿已保留/);await s.submit();assert.match(s.node('appearanceStatus').textContent,/版本衝突/);assert.equal(s.node('saveAppearance').disabled,false);
});
test('uncertain save freezes the choice and retries exactly the same operation',async()=>{
 let attempt=0;const s=setup(async(name,args,state)=>{if(!attempt++)throw Error('offline');return{saved:true,board:{...state.board,appearance:{revision:2,theme:args[1].backgroundTheme}}};});s.pick('photo',2);await s.submit();assert.match(s.node('saveAppearance').textContent,/重試/);assert.equal(s.node('background-tab-solid').disabled,true);s.pick('solid');await s.submit();assert.deepEqual(s.calls[0].args,s.calls[1].args);assert.equal(s.state.board.appearance.theme.preset,'alpine-lake');
});
test('late uploaded-image fetch cannot restore a background after teacher switches to a preset',async()=>{
 let finish;const s=setup(()=>new Promise(r=>finish=r),{appearance:{revision:1,background:{id:'asset'}}});s.state.board.appearance={revision:2,theme:{type:'solid',color:'#112233'},background:null};s.ui.sync();finish({mime:'image/jpeg',base64:'YQ=='});await tick();assert.equal(document.body.style.backgroundColor,'#112233');assert.equal(document.body.style.backgroundImage,'none');
});
test('legacy pending upload settings preserve the old request signature when retried',async()=>{
 const old={title:'看板',description:'說明',backgroundId:'asset',baseRevision:1,operationId:'old-operation-0001',dirty:true,pending:true,file:null};
 const s=setup(async(name,args,state)=>name==='getBoardBackground'?{mime:'image/jpeg',base64:'YQ=='}:{saved:true,board:{...state.board,appearance:{revision:2,background:{id:'asset'}}}},{stored:old,appearance:{revision:1,background:{id:'asset'}}});await tick();await s.submit();const call=s.calls.find(c=>c.name==='setBoardAppearance');assert.equal(Object.hasOwn(call.args[1],'backgroundTheme'),false);assert.equal(call.args[1].backgroundId,'asset');s.ui.reset();
});
