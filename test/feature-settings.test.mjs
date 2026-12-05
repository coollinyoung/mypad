import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import * as core from '../src/core.js';
import * as cloud from '../src/word-cloud.js';
import * as sticky from '../src/sticky-board.js';
import * as lottery from '../src/lottery.js';
import {copyItem} from '../src/copying.js';
import {FEATURE_KEYS} from '../src/feature-settings.js';
import {setupMenu} from '../src/menu-client.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'};
let serial=900;const id=()=>String(++serial).padStart(64,'0'),denied=e=>e.code==='FEATURE_DISABLED';
function fixture(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');return b;}
function toggle(b,key,enabled){return core.setBoardSetting(b,teacher,{key,enabled,operationId:id(),baseRevision:core.settingRevision(b,key)});}
function post(b,extra={}){return core.submitPost(b,student,{operationId:id(),title:'課堂作品',body:'既有內容',sectionId:'share',...extra},'now').post;}
test('all eleven switches are teacher-only, preserve existing content and survive independent board copies',()=>{
 const b=fixture();post(b);const before=JSON.stringify(b.posts);
 for(const key of FEATURE_KEYS){assert.throws(()=>core.setBoardSetting(b,student,{key,enabled:false,baseRevision:1,operationId:id()}),e=>e.code==='FORBIDDEN');toggle(b,key,false);assert.equal(core.publicBoard(b,student).settings[key],false);toggle(b,key,true);}
 assert.equal(JSON.stringify(b.posts),before);
});
test('disabled whiteboard rejects creation, copy and all note mutations while retaining readable content',()=>{
 const b=fixture(),p=post(b,{whiteboardEnabled:true}),note={kind:'add',postId:p.id,operationId:id(),body:'保留便利貼',color:'yellow',x:0,y:0};sticky.mutateStickyNote(b,student,note,'now');toggle(b,'whiteboard',false);const before=JSON.stringify(p);
 assert.equal(sticky.publicStickyBoard(b,student,p.id).canWrite,false);assert.equal(sticky.publicStickyBoard(b,teacher,p.id).canWrite,false);
 for(const kind of ['add','edit','move','resize','delete'])assert.throws(()=>sticky.mutateStickyNote(b,student,{...note,operationId:id(),kind,noteId:note.operationId,baseRevision:1,width:300,height:300},'later'),denied);
 assert.throws(()=>post(b,{whiteboardEnabled:true}),denied);
 assert.throws(()=>copyItem(b,student,{kind:'post',sourceId:p.id,baseRevision:core.postRevision(p),operationId:id()},'now'),denied);
 assert.equal(JSON.stringify(p),before);assert.equal(sticky.mutateStickyNote(b,student,note,'retry').changed,false);
 toggle(b,'whiteboard',true);assert.equal(sticky.publicStickyBoard(b,student,p.id).notes[0].body,'保留便利貼');
});
test('disabled links and uploads cannot be attached from an old draft; old post attachments remain editable and readable',()=>{
 const b=fixture(),a={id:id(),ownerSub:student.sub,status:'ready',source:'upload',name:'圖.png',size:10,mime:'image/png'};b.assets=[a];
 const p=post(b,{links:['https://example.com'],attachmentIds:[a.id]});toggle(b,'links',false);toggle(b,'uploads',false);
 const edit={postId:p.id,operationId:id(),baseRevision:1,title:p.title,body:'修改文字',sectionId:'share',links:p.links,attachmentIds:[a.id]};core.updatePost(b,student,edit,'now');assert.equal(p.body,'修改文字');
 assert.throws(()=>post(b,{links:['https://example.com/new']}),denied);
 assert.throws(()=>core.updatePost(b,student,{...edit,operationId:id(),baseRevision:2,links:['https://example.com/changed']},'now'),denied);
 const newAsset={...a,id:id(),postId:undefined};b.assets.push(newAsset);assert.throws(()=>post(b,{attachmentIds:[newAsset.id]}),denied);
 toggle(b,'drive',false);const drive={...newAsset,id:id(),source:'drive'};b.assets.push(drive);assert.throws(()=>post(b,{attachmentIds:[drive.id]}),denied);
 assert.equal(core.publicBoard(b,student).posts[0].attachments[0].name,'圖.png');
});
test('disabled polls reject new questions and changed options but preserve existing votes',()=>{
 const b=fixture(),poll={options:[{id:id(),label:'甲'},{id:id(),label:'乙'}]},p=post(b,{poll});toggle(b,'polls',false);
 assert.throws(()=>post(b,{poll}),denied);assert.throws(()=>core.updatePost(b,student,{postId:p.id,baseRevision:1,operationId:id(),title:p.title,body:p.body,sectionId:p.sectionId,poll:{options:[...poll.options.slice(0,1),{id:id(),label:'丙'}]}},'now'),denied);
 assert.equal(p.poll.options[1].label,'乙');
});
test('word-cloud switch invalidates its polling revision, blocks all writes and restores the original open state',()=>{
 const b=fixture(),a=cloud.createWordCloud(b,teacher,{operationId:id(),title:'保留問題'},'now').activity;
 const answer={operationId:id(),activityId:a.id,words:['保留答案'],baseRevision:0};cloud.submitWordCloud(b,student,answer,'now');const revision=a.revision;
 toggle(b,'wordCloud',false);const view=cloud.publicWordCloud(b,student,a.id);assert.ok(view.revision>revision);assert.equal(view.open,false);assert.equal(view.enabled,false);assert.equal(view.terms[0].text,'保留答案');
 assert.throws(()=>cloud.submitWordCloud(b,student,{...answer,operationId:id(),words:['新答案'],baseRevision:1},'now'),denied);
 assert.throws(()=>cloud.createWordCloud(b,teacher,{operationId:id(),title:'新問題'},'now'),denied);
 assert.throws(()=>cloud.updateWordCloudTitle(b,teacher,{operationId:id(),activityId:a.id,baseRevision:a.settingsRevision,title:'改題'}),denied);
 assert.throws(()=>cloud.clearWordCloudResults(b,teacher,{operationId:id(),activityId:a.id,baseRevision:a.revision,confirm:true}),denied);
 assert.equal(cloud.submitWordCloud(b,student,answer,'retry').changed,false);
 toggle(b,'wordCloud',true);assert.equal(cloud.publicWordCloud(b,student,a.id).open,true);assert.equal(a.answers.length,1);
});
test('lottery switch preserves roster and history while blocking draw, reset and roster changes',()=>{
 const b=fixture();lottery.saveLotterySettings(b,teacher,{operationId:id(),baseRevision:0,names:['甲','乙'],withoutReplacement:true});toggle(b,'lottery',false);const before=JSON.stringify(b.lottery);
 assert.throws(()=>lottery.drawLottery(b,teacher,{operationId:id(),baseRevision:1,style:'wheel'},'now'),denied);
 assert.throws(()=>lottery.resetLotteryRound(b,teacher,{operationId:id(),baseRevision:1}),denied);
 assert.throws(()=>lottery.saveLotterySettings(b,teacher,{operationId:id(),baseRevision:1,names:['新名單'],withoutReplacement:true}),denied);
 assert.equal(lottery.getLotteryState(b,teacher).entries.length,2);assert.equal(JSON.stringify(b.lottery),before);
});
test('Drive RPC blocks old upload/import clients and returns the paused cloud through the fast cache',()=>{
 const h=harness();h.init();const token=h.session('teacher'),ok=r=>{assert.equal(r.ok,true,JSON.stringify(r));return r.value;};
 const a=ok(h.ctx.createWordCloud(token,{operationId:id(),title:'快取同步'})).activity;
 const before=ok(h.ctx.getWordCloud(token,a.id));
 for(const key of ['uploads','drive','wordCloud'])ok(h.ctx.setBoardSetting(token,{key,enabled:false,baseRevision:1,operationId:id()}));
 const after=ok(h.ctx.getWordCloud(token,a.id,before.revision));assert.equal(after.notModified,undefined);assert.equal(after.open,false);assert.equal(after.enabled,false);
 h.session('student');ok(h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE')));
 const file={id:id(),name:'test.txt',mime:'text/plain',base64:'YWJj',size:3,md5:'a'.repeat(32)};
 for(const [method,input]of [['uploadAttachment',file],['beginAttachmentUpload',file],['importDriveAttachment',{id:id(),fileId:'a'.repeat(30)}],['beginDriveImport',{id:id(),fileId:'a'.repeat(30)}]])assert.equal(h.ctx[method](token,input).error.code,'FEATURE_DISABLED',method);
 assert.equal(h.ctx.getDrivePickerConfig(token).error.code,'FEATURE_DISABLED');
 assert.equal(h.ctx.submitWordCloud(token,{operationId:id(),activityId:a.id,words:['禁止'],baseRevision:0}).error.code,'FEATURE_DISABLED');
});
test('settings navigation keeps one page visible, saves from a card click, and never commits from student mode',async()=>{
 const w=new Window();w.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8').split('<body>')[1].split('<script>')[0];globalThis.document=w.document;
 const b=fixture(),state={identity:teacher,token:'t',board:core.publicBoard(b,teacher)},calls=[],store=new Map();
 const ui=setupMenu({context:()=>state,api:async(method,token,input)=>{calls.push(input);core.setBoardSetting(b,teacher,input);return{saved:true,board:core.publicBoard(b,teacher)};},id,store:{get:k=>store.get(k),set:(k,v)=>store.set(k,v),remove:k=>store.delete(k)},apply:next=>state.board=next,refresh:async()=>{},tell(){},handle(){},addSection(){},newPost(){}});ui.sync();
 const $=id=>document.getElementById(id);assert.equal(document.querySelector('[data-settings-panel="features"]').hidden,false);
 document.querySelector('[data-settings-page="appearance"]').click();assert.equal(document.querySelector('[data-settings-panel="features"]').hidden,true);assert.equal(document.querySelector('[data-settings-panel="appearance"]').hidden,false);
 $('whiteboardToggle').closest('.setting-row').querySelector('strong').click();await new Promise(r=>setImmediate(r));assert.equal(state.board.settings.whiteboard,false);assert.equal($('whiteboardToggle').getAttribute('aria-checked'),'false');
 state.board={...state.board,role:'student'};ui.sync();assert.equal(document.querySelector('[data-settings-panel="appearance"]').hidden,true);
 for(const button of document.querySelectorAll('[data-setting]')){assert.equal(button.disabled,true);button.onclick();}assert.equal(calls.length,1);assert.equal(store.size,0);
});
