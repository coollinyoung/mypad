import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Window} from 'happy-dom';
import {setupPostViewer,orderedVisiblePosts,previewKind,shouldOpenPost} from '../src/post-viewer.js';
import {youtubeVideos} from '../src/youtube.js';
const tick=()=>new Promise(r=>setImmediate(r));
function setup(loader=async()=>URL.createObjectURL(new Blob(['image']))){
 const window=new Window();globalThis.document=window.document;document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8');globalThis.ResizeObserver=class{observe(){}};globalThis.getSelection=()=>({toString:()=>''});
 const board={title:'Board',sections:[{id:'s2',name:'Second'},{id:'s1',name:'First'}],posts:[{id:'one',sectionId:'s1',title:'One',attachments:[]},{id:'two',sectionId:'s2',title:'Two',attachments:[]}]};const state={token:'teacher',board},node=id=>document.getElementById(id),reads=[],downloads=[];
 const ui=setupPostViewer({context:()=>state,fileURL:loader,download:(p,a)=>downloads.push(a.id),createPdf:()=>({open:async bytes=>reads.push(bytes.length),reset(){},resize(){}}),handle:e=>{throw e;}});
 function cards(){node('board').replaceChildren();for(const s of board.sections){const column=document.createElement('div');column.className='cards';column.dataset.section=s.id;node('board').append(column);for(const p of board.posts.filter(p=>p.sectionId===s.id)){const card=document.createElement('article');card.className='card';card.innerHTML='<h3></h3><textarea id="comment-'+p.id+'"></textarea><button class="like-button">Like</button>';card.querySelector('h3').textContent=p.title;column.append(card);ui.decorate(card,p);}}}
 cards();return{ui,window,board,state,node,cards,reads,downloads};
}
test('post navigation follows current column and post order, with safe preview types',()=>{const s=setup();assert.deepEqual(orderedVisiblePosts(s.board).map(p=>p.id),['two','one']);assert.equal(previewKind({mime:'image/svg+xml'}),'file');assert.equal(previewKind({mime:'application/pdf'}),'pdf');});
test('opening moves the actual card once, retaining draft and handler; close restores location and focus',()=>{
 const s=setup(),button=document.querySelector('[data-post-id="one"] .post-open'),input=s.node('comment-one');input.value='unsent';button.focus();s.node('board').scrollLeft=180;button.click();assert.equal(s.node('postViewer').open,true);assert.ok(s.node('postViewerCard').contains(input));assert.equal(document.querySelectorAll('#comment-one').length,1);assert.equal(input.value,'unsent');assert.equal(s.node('postViewerCount').textContent,'2 / 2');s.ui.close();assert.ok(s.node('board').contains(input));assert.equal(document.activeElement,button);assert.equal(s.node('board').scrollLeft,180);
});
test('controls, selections and drag-suppressed clicks do not open the reader',()=>{
 const s=setup(),card=document.querySelector('[data-post-id="one"]'),title=card.querySelector('h3'),base={target:title,button:0,defaultPrevented:false};assert.equal(shouldOpenPost(base,card),true);assert.equal(shouldOpenPost({...base,target:card.querySelector('button')},card),false);assert.equal(shouldOpenPost({...base,defaultPrevented:true},card),false);globalThis.getSelection=()=>({toString:()=> 'selected'});assert.equal(shouldOpenPost(base,card),false);
});
test('refresh mounts current card without duplicate inputs, and deleted or hidden posts close immediately',()=>{
 const s=setup();s.ui.open(s.board.posts[0]);s.cards();s.ui.sync();assert.equal(document.querySelectorAll('#comment-one').length,1);assert.ok(s.node('postViewerCard').querySelector('#comment-one'));s.board.posts=s.board.posts.filter(p=>p.id!=='one');s.cards();s.ui.sync();assert.equal(s.node('postViewer').open,false);assert.equal(s.node('postViewerCard').children.length,0);
});
test('next and previous posts restore the previous card and update boundaries',()=>{const s=setup();s.ui.open(s.board.posts[1]);assert.equal(s.node('postViewerPrevious').disabled,true);s.node('postViewerNext').click();assert.equal(s.node('postViewerTitle').textContent,'One');assert.equal(s.node('postViewerNext').disabled,true);assert.ok(s.node('board').querySelector('[data-post-id="two"]'));s.node('postViewerPrevious').click();assert.equal(s.node('postViewerTitle').textContent,'Two');s.ui.close();});
test('a late private attachment response after closing cannot populate the reader',async()=>{let done;const s=setup(()=>new Promise(r=>done=r));s.board.posts[0].attachments=[{id:'a',mime:'image/png',name:'image.png'}];s.ui.open(s.board.posts[0]);s.ui.close();done(URL.createObjectURL(new Blob(['photo'])));await tick();assert.equal(s.node('postViewerImage').getAttribute('src'),null);assert.equal(s.node('postViewer').open,false);});
test('PDF uses authenticated bytes; attachment switching and unsupported file download work',async()=>{
 const s=setup();s.board.posts[0].attachments=[{id:'a',mime:'application/pdf',name:'a.pdf'},{id:'b',mime:'application/zip',name:'b.zip'}];s.ui.open(s.board.posts[0]);await tick();await tick();assert.deepEqual(s.reads,[5]);assert.equal(s.node('postViewerPdf').hidden,false);s.node('postViewerMediaNext').click();assert.equal(s.node('postViewerFallback').hidden,false);s.node('postViewerDownload').click();assert.deepEqual(s.downloads,['b']);s.ui.reset();assert.equal(s.node('postViewer').open,false);
});
test('YouTube loads only in the reader, survives non-media refreshes and stops on close',()=>{
 const s=setup(()=>{throw new Error('Video must not request a Drive attachment');}),p=s.board.posts[0];p.links=['https://youtu.be/M7lc1UVf-VE?t=12'];const video=youtubeVideos(p)[0];assert.equal(document.querySelector('iframe'),null);s.ui.open(p,video);
 const iframe=s.node('postViewerVideoFrame').querySelector('iframe');assert.ok(iframe.src.startsWith('https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?'));assert.ok(iframe.src.endsWith('&start=12'));assert.equal(iframe.referrerPolicy,'strict-origin-when-cross-origin');assert.equal(s.node('postViewerDownload').hidden,true);assert.equal(s.node('postViewerWatchYouTube').href,video.watchUrl);
 s.cards();s.ui.sync();assert.equal(s.node('postViewerVideoFrame').querySelector('iframe'),iframe);s.ui.close();assert.equal(iframe.isConnected,false);assert.equal(s.node('postViewerVideoFrame').children.length,0);
});
test('mixed PDF and YouTube media switches safely; removing the video stops playback',async()=>{
 const s=setup(),p=s.board.posts[0];p.attachments=[{id:'pdf',mime:'application/pdf',name:'a.pdf'}];p.body='https://youtube.com/shorts/M7lc1UVf-VE';s.ui.open(p,youtubeVideos(p)[0]);const iframe=s.node('postViewerVideoFrame').querySelector('iframe');s.node('postViewerMediaPrevious').click();await tick();await tick();assert.equal(iframe.isConnected,false);assert.equal(s.node('postViewerPdf').hidden,false);assert.equal(s.node('postViewerDownload').hidden,false);s.node('postViewerMediaNext').click();assert.equal(s.node('postViewerVideo').hidden,false);
 p.body='';s.cards();s.ui.sync();assert.equal(s.node('postViewerVideoFrame').children.length,0);s.ui.close();
});
