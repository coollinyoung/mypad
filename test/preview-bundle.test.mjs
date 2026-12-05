import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
test('packaged preview boots and serves its PDF fixture as valid private attachment bytes',async()=>{
 const html=readFileSync(new URL('../dist/PREVIEW.html',import.meta.url),'utf8'),script=html.match(/<script>(.*?)<\/script>/s)[1];
 const sandbox={window:{},document:{body:{dataset:{}},addEventListener(){}},location:{search:'',origin:'http://localhost',href:'http://localhost/'},URLSearchParams,URL,atob,btoa,setTimeout,clearTimeout,crypto};vm.runInNewContext(script,sandbox,{timeout:3000});
 const api=sandbox.window.MYPAD_DEMO;assert.ok(api);const board=await api.call('getBoard',['demo']);const post=board.posts.find(p=>p.attachments.some(a=>a.mime==='application/pdf'));assert.ok(post);
 const data=await api.call('getAttachment',['demo',post.id,post.attachments[0].id]);assert.ok(atob(data.base64).startsWith('%PDF-1.4'));assert.equal(data.mime,'application/pdf');
});

test('offline preview copy survives navigation and requires students to join its own class',async()=>{
 const html=readFileSync(new URL('../dist/PREVIEW.html',import.meta.url),'utf8'),script=html.match(/<script>(.*?)<\/script>/s)[1],storage=new Map();
 const boot=href=>{const location=new URL(href),sandbox={window:{},document:{body:{dataset:{}},addEventListener(){}},location,sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},URLSearchParams,URL,atob,btoa,setTimeout,clearTimeout,crypto};vm.runInNewContext(script,sandbox,{timeout:3000});return sandbox.window.MYPAD_DEMO;};
 const root=boot('file:///C:/MyPad/PREVIEW.html'),source=await root.call('getBoard',['demo']),result=await root.call('copyBoard',['demo',{operationId:'a'.repeat(64),title:'下一班',baseVersion:source.version}]);
 assert.equal(new URL(result.url).pathname,'/C:/MyPad/PREVIEW.html');assert.match(result.url,/\?board=a{64}$/);
 const copy=boot(result.url),board=await copy.call('getBoard',['demo']);assert.equal(board.title,'下一班');assert.equal(board.posts.length,source.posts.length);assert.notEqual(board.joinCode,source.joinCode);
 const pdf=board.posts.find(p=>p.attachments.some(a=>a.mime==='application/pdf'));assert.ok(atob((await copy.call('getAttachment',['demo',pdf.id,pdf.attachments[0].id])).base64).startsWith('%PDF'));
 copy.toggle();await assert.rejects(copy.call('getBoard',['demo']),e=>e.code==='JOIN_REQUIRED');await assert.rejects(copy.call('joinClass',['demo',source.joinCode]),e=>e.code==='JOIN_CODE');await copy.call('joinClass',['demo',result.joinCode]);assert.equal((await copy.call('getBoard',['demo'])).role,'student');
 assert.equal((await boot('file:///C:/MyPad/PREVIEW.html').call('getBoard',['demo'])).title,source.title);
});

test('preview supports deleting every board, reloading the deleted page and restoring it with its content',async()=>{
 const html=readFileSync(new URL('../dist/PREVIEW.html',import.meta.url),'utf8'),script=html.match(/<script>(.*?)<\/script>/s)[1],storage=new Map();
 const boot=()=>{const sandbox={window:{},document:{body:{dataset:{}},addEventListener(){}},location:new URL('http://localhost/'),sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},URLSearchParams,URL,atob,btoa,setTimeout,clearTimeout,crypto};vm.runInNewContext(script,sandbox,{timeout:3000});return sandbox.window.MYPAD_DEMO;};
 const api=boot(),before=await api.call('getBoard',['demo']),entry=(await api.call('listBoards',['demo'])).boards[0];
 await api.call('deleteBoard',['demo',{boardId:'',expectedTitle:entry.title,baseRevision:entry.revision,operationId:'b'.repeat(64)}]);
 const reloaded=boot(),view=await reloaded.call('getBoard',['demo']);assert.equal(view.deleted,true);const listing=await reloaded.call('listBoards',['demo']);assert.equal(listing.boards.length,0);assert.equal(listing.deletedBoards.length,1);
 await assert.rejects(reloaded.call('getAttachment',['demo','any','any']),e=>e.code==='BOARD_DELETED');
 await reloaded.call('restoreBoard',['demo',{boardId:'',expectedTitle:entry.title,baseRevision:listing.deletedBoards[0].revision,operationId:'c'.repeat(64)}]);
 const after=await boot().call('getBoard',['demo']);assert.equal(after.title,before.title);assert.equal(after.posts.length,before.posts.length);assert.equal(after.joinCode,before.joinCode);
});
