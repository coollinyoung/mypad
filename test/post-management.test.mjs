import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/core.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},author={sub:'author',name:'作者'},other={sub:'other',name:'同名作者'};
const original={operationId:'original-post-000001',title:'原標題',body:'原內容',sectionId:'share'};
const error=code=>e=>e.code===code;
function setup(){const b=c.createBoard(teacher,'created');c.joinBoard(b,author,'created');c.joinBoard(b,other,'created');const p=c.submitPost(b,author,original,'created').post;return{b,p};}
function edit(p,extra={}){return{...original,operationId:'edit-operation-0001',postId:p.id,baseRevision:c.postRevision(p),title:'新標題',...extra};}
function action(p,name){return{postId:p.id,baseRevision:c.postRevision(p),operationId:name+'-operation-00001'};}
test('only the original author may edit/delete/restore, including when requester is the teacher',()=>{
 const{b,p}=setup();for(const who of [teacher,other]){assert.throws(()=>c.updatePost(b,who,edit(p),'now'),error('FORBIDDEN'));assert.throws(()=>c.deletePost(b,who,action(p,'delete'),'now'),error('FORBIDDEN'));}
 c.deletePost(b,author,action(p,'delete'),'now');for(const who of [teacher,other])assert.throws(()=>c.restorePost(b,who,action(p,'restore'),'now'),error('FORBIDDEN'));
});
test('editing all fields retains post identity and created time, resets student approval, and hides the revision from peers',()=>{
 const{b,p}=setup();c.moderate(b,teacher,p.id,'published',1);assert.equal(c.publicBoard(b,other).posts.length,1);
 c.updatePost(b,author,edit(p,{body:'新內容',sectionId:'question',color:'mint',links:['https://example.org']}),'updated');
 assert.equal(p.id,original.operationId);assert.equal(p.createdAt,'created');assert.equal(p.updatedAt,'updated');assert.equal(p.revision,3);assert.equal(p.status,'pending');assert.equal(p.color,'mint');assert.equal(p.sectionId,'question');assert.equal(c.publicBoard(b,other).posts.length,0);assert.equal(c.publicBoard(b,author).posts[0].body,'新內容');
 assert.throws(()=>c.moderate(b,teacher,p.id,'published',2),error('POST_CONFLICT'));
 c.moderate(b,teacher,p.id,'published',3);assert.equal(c.publicBoard(b,other).posts[0].title,'新標題');
});
test('edits are idempotent; changed retries and stale tabs never overwrite newer content',()=>{
 const{b,p}=setup(),first=edit(p);c.updatePost(b,author,first,'one');const version=b.version;
 assert.equal(c.updatePost(b,author,first,'retry').changed,false);assert.equal(b.version,version);
 assert.throws(()=>c.updatePost(b,author,{...first,body:'different'},'retry'),error('OPERATION_CONFLICT'));
 assert.throws(()=>c.updatePost(b,author,{...first,operationId:'other-window-000001'},'stale'),error('POST_CONFLICT'));
 const second=edit(p,{operationId:'edit-operation-0002',title:'第二次修改'});c.updatePost(b,author,second,'two');assert.throws(()=>c.updatePost(b,author,first,'late retry'),error('POST_CONFLICT'));assert.equal(p.title,'第二次修改');
});
test('soft deletion hides content for everyone and exposes only the author own recovery index',()=>{
 const{b,p}=setup();c.moderate(b,teacher,p.id,'published',1);const deletion=action(p,'delete');c.deletePost(b,author,deletion,'deleted');
 for(const who of [author,other,teacher]){assert.equal(c.publicBoard(b,who).posts.length,0);assert.equal(c.canReadPost(b,who,p),false);}
 assert.equal(c.publicBoard(b,author).trash[0].title,'原標題');assert.equal(c.publicBoard(b,other).trash.length,0);assert.equal(c.publicBoard(b,teacher).trash.length,0);
 assert.equal(c.deletePost(b,author,deletion,'retry').changed,false);assert.equal(p.body,'原內容');assert.throws(()=>c.updatePost(b,author,edit(p),'now'),error('POST_DELETED'));
 const restoring=action(p,'restore');c.restorePost(b,author,restoring,'restored');assert.equal(p.status,'pending');assert.equal(c.publicBoard(b,author).trash.length,0);assert.equal(c.publicBoard(b,other).posts.length,0);assert.equal(c.restorePost(b,author,restoring,'retry').changed,false);
 assert.throws(()=>c.deletePost(b,author,deletion,'delayed delete retry'),error('POST_CONFLICT'));
});
test('locking blocks student edit/restore but still allows deleting own work',()=>{
 const{b,p}=setup();c.setLocked(b,teacher,true);assert.throws(()=>c.updatePost(b,author,edit(p),'now'),error('BOARD_LOCKED'));c.deletePost(b,author,action(p,'delete'),'now');assert.throws(()=>c.restorePost(b,author,action(p,'restore'),'now'),error('BOARD_LOCKED'));
});
test('legacy posts without revision remain editable; teacher own edits and recovery publish directly',()=>{
 const b=c.createBoard(teacher,'now'),p=c.submitPost(b,teacher,original,'now').post;delete p.revision;c.updatePost(b,teacher,edit(p),'later');assert.equal(p.revision,2);assert.equal(p.status,'published');c.deletePost(b,teacher,action(p,'delete'),'later');c.restorePost(b,teacher,action(p,'restore'),'later');assert.equal(p.status,'published');
});
test('mutation membership and revisions are required; invalid content cannot change saved work',()=>{
 const{b,p}=setup();for(const input of [edit(p,{title:''}),edit(p,{links:['javascript:alert(1)']}),edit(p,{baseRevision:undefined})])assert.throws(()=>c.updatePost(b,author,input,'now'));assert.equal(p.title,'原標題');assert.equal(p.revision,1);b.members.find(m=>m.sub===author.sub).status='removed';for(const fn of [c.updatePost,c.deletePost,c.restorePost])assert.throws(()=>fn(b,author,edit(p),'now'),error('JOIN_REQUIRED'));
});
function liveSetup(){const h=harness();h.init();const token=h.session();h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));return{h,token,read:()=>JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')))};}
test('generated RPC rejects unauthenticated and non-author updates/deletes/restores',()=>{
 const{h,token,read}=liveSetup();h.ctx.submitPost(token,original);const p=read().posts[0];for(const method of ['updatePost','deletePost','restorePost'])assert.equal(h.ctx[method]('bad',edit(p)).error.code,'LOGIN_REQUIRED');
 h.session('other');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));for(const method of ['updatePost','deletePost','restorePost'])assert.equal(h.ctx[method](token,edit(p)).error.code,'FORBIDDEN');
 h.session('teacher');assert.equal(h.ctx.updatePost(token,edit(p)).error.code,'FORBIDDEN');assert.equal(read().posts[0].title,'原標題');
});
test('uncertain Drive responses during edit, delete and restore can be retried without extra revisions',()=>{
 const{h,token,read}=liveSetup();h.ctx.submitPost(token,original);
 for(const method of ['updatePost','deletePost','restorePost']){const p=read().posts[0],input=method==='updatePost'?edit(p):action(p,method);h.failAfterWrite();assert.equal(h.ctx[method](token,input).ok,false);const version=read().version;assert.equal(h.ctx[method](token,input).value.saved,true);assert.equal(read().version,version);}
 assert.equal(read().posts[0].title,'新標題');assert.equal(read().posts[0].revision,4);assert.equal(read().posts[0].deletedAt,undefined);
});
test('editing replaces attachment references without re-upload; removed/deleted media is denied and restore recovers retained media',()=>{
 const{h,token,read}=liveSetup(),first={id:'1'.repeat(64),name:'first.png',mime:'image/png',base64:Buffer.from('first').toString('base64')},second={...first,id:'2'.repeat(64),name:'second.png',base64:Buffer.from('second').toString('base64')};
 h.ctx.uploadAttachment(token,first);h.ctx.submitPost(token,{...original,attachmentIds:[first.id]});h.ctx.uploadAttachment(token,second);let p=read().posts[0];const fileCount=h.files.size;
 assert.equal(h.ctx.updatePost(token,edit(p,{attachmentIds:[first.id,second.id]})).ok,true);assert.equal(h.files.size,fileCount);p=read().posts[0];assert.equal(h.ctx.updatePost(token,edit(p,{operationId:'edit-operation-0002',attachmentIds:[second.id]})).ok,true);
 assert.equal(h.ctx.getAttachment(token,p.id,first.id).error.code,'FORBIDDEN');assert.equal(h.ctx.getAttachment(token,p.id,second.id).value.base64,second.base64);
 p=read().posts[0];h.ctx.deletePost(token,action(p,'delete'));assert.equal(h.ctx.getAttachment(token,p.id,second.id).error.code,'FORBIDDEN');p=read().posts[0];h.ctx.restorePost(token,action(p,'restore'));assert.equal(h.ctx.getAttachment(token,p.id,second.id).value.base64,second.base64);assert.equal(h.files.size,fileCount);
});
test('an author cannot attach another author file or a file already bound to another post',()=>{
 const{b,p}=setup();b.assets=[{id:'1'.repeat(64),ownerSub:other.sub,status:'ready',name:'other',size:1,mime:'text/plain'},{id:'2'.repeat(64),ownerSub:author.sub,status:'ready',name:'own different post',size:1,mime:'text/plain',postId:'another-post'}];for(const a of b.assets)assert.throws(()=>c.updatePost(b,author,edit(p,{attachmentIds:[a.id]}),'now'),error('INVALID_FILE'));assert.equal(p.revision,1);
});
