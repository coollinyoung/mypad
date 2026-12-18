import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
import * as c from '../src/core.js';
import {cloneTeachingBoard} from '../src/board-copy.js';
import {canonicalURL,embedCode} from '../src/share-data.js';
import {wordCloudURL} from '../src/word-cloud-layout.js';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'小安'},op=n=>n.toString(16).padStart(64,'0');
const plain=x=>JSON.parse(JSON.stringify(x));
const input=(b,n=1)=>({operationId:op(n),title:'第二班的課程',baseVersion:b.version});
function fixture(){const b=c.createBoard(teacher,'before');c.joinBoard(b,student,'before');b.description='完整教學設計';b.backgroundTheme={type:'gradient',id:'sunrise'};b.interactions={comments:false,likes:true,polls:true};
 const p=c.submitPost(b,teacher,{operationId:'board-original-post-01',title:'觀察活動',body:'觀察內容',sectionId:'notice',links:['https://example.org/'],poll:{options:[{id:'poll-option-first01',label:'A'},{id:'poll-option-next001',label:'B'}]}},'before').post;
 c.setPostLike(b,student,{operationId:'board-original-like-01',postId:p.id,baseRevision:0,liked:true});
 p.comments=[{id:'old-comment',body:'學生的回答'}];p.poll.votes=[{sub:'student',optionId:p.poll.options[0].id}];
 const pending=c.submitPost(b,student,{operationId:'board-pending-post-01',title:'待審',body:'待審內容',sectionId:'share'},'before').post;
 const trash=c.submitPost(b,teacher,{operationId:'board-trash-post-001',title:'已刪除',body:'不要複製',sectionId:'notice'},'before').post;c.deletePost(b,teacher,{postId:trash.id,baseRevision:1,operationId:'board-delete-post-01'},'before');
 b.assets=[{id:op(100),name:'教材.pdf',mime:'application/pdf',size:100,source:'upload',fileId:'private-file',status:'ready',ownerSub:teacher.sub,postId:p.id}, {id:op(101),name:'背景.png',mime:'image/png',size:55,source:'background',fileId:'private-background',status:'ready',ownerSub:teacher.sub}];
 p.attachments=[c.publicAsset(b.assets[0])];b.backgroundId=op(101);b.backgroundTheme={type:'upload'};
 b.wordClouds=[{id:op(33),title:'課前暖身',open:true,answers:[{sub:'student',words:['學習']}],revision:4,settingsRevision:3}];
 b.lottery={entries:[{id:'one',label:'小安'}],withoutReplacement:false,history:[{entryId:'one'}],excluded:['one']};return{b,p,pending};}
test('whole board copy preserves ordered teaching content, files, appearance and activities, while clearing class interaction data',()=>{
 const{b,p}=fixture(),before=JSON.stringify(b),q=cloneTeachingBoard(b,teacher,input(b),'after');assert.equal(JSON.stringify(b),before);
 assert.equal(q.title,'第二班的課程');assert.equal(q.description,b.description);assert.deepEqual(q.sections.map(s=>s.name),b.sections.map(s=>s.name));assert.equal(q.posts.length,2);
 assert.deepEqual(q.posts.map(p=>p.status),['published','pending']);assert.equal(q.posts[0].body,p.body);assert.deepEqual(q.posts[0].links,p.links);assert.deepEqual(q.interactions,b.interactions);assert.deepEqual(q.backgroundTheme,b.backgroundTheme);
 assert.equal(q.assets[0].fileId,'private-background');assert.equal(q.assets[1].fileId,'private-file');assert.equal(q.assets[1].postId,q.posts[0].id);assert.notEqual(q.posts[0].attachments[0].id,p.attachments[0].id);
 assert.equal(q.posts[0].comments,undefined);assert.equal(q.posts[0].likes,undefined);assert.deepEqual(q.posts[0].poll.votes,[]);assert.deepEqual(q.members,[]);assert.deepEqual(q.wordClouds[0].answers,[]);assert.notEqual(q.wordClouds[0].id,b.wordClouds[0].id);assert.deepEqual(q.lottery.entries,[]);assert.deepEqual(q.lottery.history,[]);assert.equal(q.lottery.withoutReplacement,false);
 q.posts[0].body='新班課程';q.sections[0].name='新名稱';assert.equal(JSON.stringify(b),before);assert.equal(JSON.stringify(c.publicBoard(q,teacher)).includes('private-file'),false);
});
test('copy validates teacher, snapshot version, title and missing attachments before changing source',()=>{
 const{b}=fixture(),before=JSON.stringify(b);for(const [person,values,code] of [[student,input(b),'FORBIDDEN'],[teacher,{...input(b),baseVersion:1},'BOARD_COPY_CONFLICT'],[teacher,{...input(b),title:' '},'INVALID_INPUT'],[teacher,{...input(b),operationId:'bad'},'INVALID_INPUT']])assert.throws(()=>cloneTeachingBoard(b,person,values,'now'),e=>e.code===code);
 assert.equal(JSON.stringify(b),before);b.assets=[];assert.throws(()=>cloneTeachingBoard(b,teacher,input(b),'now'),e=>e.code==='COPY_FILE');
});
function setup(){const h=harness();h.init();h.token=h.session('teacher');h.file=h.properties.get('MYPAD_DATA_ID');h.rootCode=h.properties.get('MYPAD_JOIN_CODE');return h;}
const call=(h,b,name,...args)=>h.ctx.boardRpc(b,name,[h.token,...args]);
function duplicate(h,n=1){const b=h.ctx.getBoard(h.token).value,request=input(b,n),result=h.ctx.copyBoard(h.token,request);assert.equal(result.ok,true,JSON.stringify(result));return{...plain(result.value),request};}
test('new board gets independent storage, code, membership, writes and share URLs; original is unchanged',()=>{
 const h=setup();h.ctx.submitPost(h.token,{operationId:'board-live-source-01',title:'教材',body:'教材內容',sectionId:'notice'});const before=h.files.get(h.file),copy=duplicate(h),view=call(h,copy.boardId,'getBoard').value;
 assert.match(copy.joinCode,/^\d{6}$/);assert.notEqual(copy.joinCode,h.rootCode);assert.equal(h.files.get(h.file),before);assert.equal(view.posts.length,1);assert.equal(view.title,copy.title);
 assert.equal(call(h,copy.boardId,'getShareInfo').value.url,copy.url);assert.ok(copy.url.endsWith('?board='+copy.boardId));
 const changed=call(h,copy.boardId,'updatePost',{postId:view.posts[0].id,operationId:'board-copy-edit-001',baseRevision:1,title:'只改副本',body:'新內容',sectionId:view.sections[0].id,attachmentIds:[]});assert.equal(changed.ok,true,JSON.stringify(changed));assert.equal(h.files.get(h.file),before);
 h.session('student');assert.equal(h.ctx.joinClass(h.token,h.rootCode).ok,true);assert.equal(call(h,copy.boardId,'getBoard').error.code,'JOIN_REQUIRED');assert.equal(call(h,copy.boardId,'joinClass',h.rootCode).error.code,'JOIN_CODE');assert.equal(call(h,copy.boardId,'joinClass',copy.joinCode).ok,true);
 assert.equal(call(h,copy.boardId,'getBoard').value.role,'student');assert.equal(call(h,copy.boardId,'copyBoard',input(view,2)).error.code,'FORBIDDEN');assert.equal(call(h,copy.boardId,'listBoards').error.code,'FORBIDDEN');
 h.session('outside');assert.equal(call(h,copy.boardId,'getBoard').error.code,'JOIN_REQUIRED');assert.equal(h.ctx.getBoard(h.token).error.code,'JOIN_REQUIRED');
});
test('uncertain destination save retries the same copy without duplication or rewriting a finished board',()=>{
 const h=setup(),request=input(h.ctx.getBoard(h.token).value);h.failAfterWrite();assert.equal(h.ctx.copyBoard(h.token,request).ok,false);
 const record=JSON.parse(h.properties.get('MYPAD_BOARD_META_'+request.operationId));assert.equal(record.status,'preparing');assert.equal(call(h,request.operationId,'getBoard').error.code,'BOARD_NOT_FOUND');
 h.ctx.submitPost(h.token,{operationId:'changed-after-copy01',title:'稍後新增',body:'不在原副本',sectionId:'notice'});
 const retry=h.ctx.copyBoard(h.token,request);assert.equal(retry.ok,true,JSON.stringify(retry));assert.equal(call(h,retry.value.boardId,'getBoard').value.posts.length,0);
 const saved=h.files.get(record.dataId);assert.equal(h.ctx.copyBoard(h.token,request).value.boardId,retry.value.boardId);assert.equal(h.files.get(record.dataId),saved);assert.equal(h.ctx.listBoards(h.token).value.boards.length,2);
 assert.equal(h.ctx.copyBoard(h.token,{...request,title:'不同名稱'}).error.code,'OPERATION_CONFLICT');
});
test('rotating or renaming a copied board is isolated and replay reports the current code',()=>{
 const h=setup(),copy=duplicate(h),view=call(h,copy.boardId,'getBoard').value;
 const rotated=call(h,copy.boardId,'regenerateJoinCode',{baseRevision:1,operationId:'copied-code-rotate01'});assert.equal(rotated.ok,true,JSON.stringify(rotated));assert.notEqual(rotated.value.joinCode,copy.joinCode);assert.equal(h.properties.get('MYPAD_JOIN_CODE'),h.rootCode);
 assert.equal(h.ctx.copyBoard(h.token,copy.request).value.joinCode,rotated.value.joinCode);
 assert.equal(call(h,copy.boardId,'setBoardAppearance',{operationId:'rename-new-board-01',title:'新課程名稱',description:'獨立說明',backgroundId:null,baseRevision:view.appearance.revision}).ok,true);
 assert.equal(h.ctx.listBoards(h.token).value.boards.find(b=>b.id===copy.boardId).title,'新課程名稱');assert.notEqual(h.ctx.getBoard(h.token).value.title,'新課程名稱');
 const third=call(h,copy.boardId,'copyBoard',input(call(h,copy.boardId,'getBoard').value,2));assert.equal(third.ok,true,JSON.stringify(third));assert.equal(h.ctx.listBoards(h.token).value.boards.length,3);
});
test('router cannot invoke setup or private helpers and always restores the original context after errors',()=>{
 const h=setup(),copy=duplicate(h);for(const method of ['initializeMyPad','props_','readBoard_','boardRpc','constructor','__proto__'])assert.equal(call(h,copy.boardId,method).error.code,'INVALID_INPUT');
 assert.equal(h.ctx.boardRpc('arbitrary-drive-id','getBoard',[h.token]).error.code,'BOARD_NOT_FOUND');assert.equal(h.ctx.getBoard(h.token).value.title,'我的班級共學牆');
 assert.equal(h.ctx.boardRpc(copy.boardId,'getPublicInfo',[]).value.ready,true);assert.equal(call(h,copy.boardId,'getBoard').ok,true);
 assert.ok(h.ctx.doGet({parameter:{board:copy.boardId}}).text.includes('data-board="'+copy.boardId+'"'));assert.ok(!h.ctx.doGet({parameter:{board:'<script>'}}).text.includes('data-board="<script>"'));
});
test('copied files stay private and readable independently of source deletion and student membership',()=>{
 const h=setup(),a={id:op(12),name:'教材.pdf',mime:'application/pdf',base64:Buffer.from('%PDF-1.4 test').toString('base64')};assert.equal(h.ctx.uploadAttachment(h.token,a).ok,true);
 const p=h.ctx.submitPost(h.token,{operationId:'source-file-post-001',title:'附件',body:'保留內容',sectionId:'notice',attachmentIds:[a.id]}).value;
 const copy=duplicate(h),q=call(h,copy.boardId,'getBoard').value.posts[0];assert.equal(h.ctx.deletePost(h.token,{postId:p.id,baseRevision:1,operationId:'remove-source-copy01'}).ok,true);
 assert.equal(call(h,copy.boardId,'getAttachment',q.id,q.attachments[0].id).value.base64,a.base64);assert.equal(h.ctx.getAttachment(h.token,q.id,q.attachments[0].id).error.code,'FORBIDDEN');
 h.session('student');assert.equal(call(h,copy.boardId,'getAttachment',q.id,q.attachments[0].id).error.code,'JOIN_REQUIRED');assert.equal(call(h,copy.boardId,'joinClass',copy.joinCode).ok,true);assert.equal(call(h,copy.boardId,'getAttachment',q.id,q.attachments[0].id).ok,true);
});
test('QR, embed and word-cloud URLs retain the new board and strip login/private query values',()=>{
 const base='https://script.google.com/macros/s/TEST/exec?board='+op(1)+'&token=secret#login=secret';
 assert.equal(canonicalURL(base),'https://script.google.com/macros/s/TEST/exec?board='+op(1));assert.ok(embedCode(base).includes('board='+op(1)+'&amp;embed=board'));
 const u=new URL(wordCloudURL(base,op(3)));assert.equal(u.searchParams.get('board'),op(1));assert.equal(u.searchParams.get('wordcloud'),op(3));assert.equal(u.hash,'');assert.equal(u.searchParams.has('token'),false);
});
test('OAuth callback returns to the copied board with its original verifier scope and registered base redirect URI',()=>{
 const h=setup(),copy=duplicate(h),verifier='b'.repeat(64),hash=h.ctx.hash_(verifier),login=h.ctx.boardRpc(copy.boardId,'beginLogin',[hash,'board']);assert.equal(login.ok,true);
 const u=new URL(login.value.url);assert.equal(u.searchParams.get('redirect_uri'),h.properties.get('MYPAD_WEB_APP_URL'));const state=u.searchParams.get('state'),entry=JSON.parse(h.cache.get('oauth:'+h.ctx.hash_(state)));
 h.postExchange=o=>{assert.equal(o.payload.redirect_uri,h.properties.get('MYPAD_WEB_APP_URL'));return{id_token:h.sign({iss:'https://accounts.google.com',sub:'teacher',email:'teacher@example.test',email_verified:true,name:'老師',aud:'test.apps.googleusercontent.com',nonce:entry.nonce,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600})};};
 const page=h.ctx.doGet({parameter:{state,code:'google-code'}});assert.ok(page.text.includes('?board='+copy.boardId+'#login='));
});
