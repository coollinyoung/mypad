import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { commentLinks, hasPreviewLink } from '../src/link-preview.js';
import { setupPreviews } from '../src/link-preview-client.js';
const url = 'https://example.com/course';
const body = '資料（' + url + '#a），重看：' + url + '#b。\n也可參考 www.example.com/課程！';
test('comment URLs keep punctuation, fragments and newlines; one preview per destination', () => {
  const a = commentLinks(body);
  assert.deepEqual(a.map(x => x.label), [url + '#a', url + '#b', 'www.example.com/課程']);
  assert.deepEqual(a.map(x => x.preview), [url, null, 'https://www.example.com/課程']);
  for (const part of a) assert.equal(body.slice(part.start, part.start + part.label.length),part.label);
  assert.equal(commentLinks('(https://example.com/Wiki_(title)).')[0].href, 'https://example.com/Wiki_(title)');
  assert.deepEqual(commentLinks('a@www.example.com javascript:alert(1) https://u:p@example.com/a'), []);
  assert.equal(commentLinks('http://localhost:3000/')[0].preview,null);
  const many = commentLinks(Array.from({length:10},(_,i)=>url+i).join(' '));
  assert.equal(many.length,10);
  assert.equal(many.filter(x=>x.preview).length,8);
});
test('comment preview is bound to the saved active comment, never a deleted ancestor', () => {
  const p = {status:'published',comments:[{id:'a',body,deletedAt:'now'},{id:'b',parentId:'a',body}]};
  assert.equal(hasPreviewLink(p,url,'a'),false);
  assert.equal(hasPreviewLink(p,url,'b'),true);
  assert.equal(hasPreviewLink(p,url),false);
  assert.equal(hasPreviewLink(p,url+'2','b'),false);
  p.comments[1].body = '已更改';
  assert.equal(hasPreviewLink(p,url,'b'),false);
});
test('comment rendering is lazy and safely retains clickable text when preview lookup fails', async t => {
  const w = new Window(), calls = [], previous = [globalThis.document, globalThis.IntersectionObserver];
  globalThis.document = w.document;
  globalThis.IntersectionObserver = class { observe(){} disconnect(){} };
  t.after(() => { [globalThis.document,globalThis.IntersectionObserver] = previous; w.close(); });
  const state = {token:'user',board:{id:'one'}};
  const ui = setupPreviews({ context:()=>state, api:async (...args)=>{
    calls.push(args);
    if (args[3] === url) return { title:'<b>網頁</b>',image:'javascript:alert(1)' };
    throw Error('offline');
  }});
  ui.reset();
  const p = document.createElement('p'), text = '<img src=x> '+body;
  const cards = ui.comment({id:'post'}, {id:'reply',body:text},p);
  document.body.append(p,...cards);
  assert.equal(calls.length,0);
  assert.equal(p.textContent,text);
  assert.equal(p.querySelectorAll('a').length,3);
  assert.equal(cards.length,2);
  assert.equal(cards[0].href,url+'#a');
  for (const a of document.querySelectorAll('a')) {
    assert.equal(a.target,'_blank'); assert.equal(a.rel,'noopener noreferrer');
  }
  await Promise.all(cards.map(card=>card.loadPreview()));
  assert.deepEqual(calls[0],['getLinkPreview','user','post',url,'reply']);
  assert.equal(cards[0].querySelector('strong').textContent,'<b>網頁</b>');
  assert.equal(document.querySelector('b,img,script'),null);
  assert.ok(cards[1].href.includes('www.example.com'));
});

import { harness } from './harness.mjs';
test('cloud preview of a saved reply validates permissions before cache, edit and delete', () => {
  const h=harness();h.init();
  const token=h.session('teacher','teacher@example.test'),ctx=h.ctx;
  const postId='comment-preview-post', root='comment-preview-root', reply='comment-preview-reply';
  const save=(operationId,fields)=>ctx.addComment(token,{operationId,postId,...fields});
  assert.ok(ctx.submitPost(token,{operationId:postId,body:'課堂',title:'分享',sectionId:'share'}).ok);
  assert.ok(save(root,{body:'原文'}).ok);
  assert.ok(save(reply,{parentId:root,body}).ok);
  const original=ctx.UrlFetchApp.fetch;
  ctx.UrlFetchApp.fetch=(s,o)=>s.startsWith(url)
    ? {getResponseCode:()=>200,getAllHeaders:()=>({'Content-Type':s.endsWith('png')?'image/png':'text/html'}),getContentText:()=>'<meta property="og:image" content="/pic.jpg">'}
    : original(s,o);
  const preview=(link,id=reply)=>ctx.getLinkPreview(token,postId,link,id);
  assert.equal(preview(url).value.image,'https://example.com/pic.jpg');
  assert.equal(preview(url,root).error.code,'FORBIDDEN');
  const edit={postId,commentId:reply,operationId:'comment-preview-edit',baseRevision:1,body:url+'.png'};
  assert.ok(ctx.updateComment(token,edit).ok);
  assert.equal(preview(url).error.code,'FORBIDDEN');
  assert.equal(preview(edit.body).value.image,edit.body);
  assert.ok(ctx.deleteComment(token,{...edit,operationId:'comment-preview-delete',baseRevision:2}).ok);
  assert.equal(preview(edit.body).error.code,'FORBIDDEN');
});
