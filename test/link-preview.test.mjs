import test from 'node:test';
import assert from 'node:assert/strict';
import { previewURL, postPreviewLinks, parseLinkMetadata, documentLabel } from '../src/link-preview.js';
import { harness } from './harness.mjs';

test('preview accepts public web URLs, rejects local/credential/script destinations including redirects', () => {
  for (const v of ['', 'javascript:alert(1)', 'data:image/svg+xml,a', 'http://localhost/a', 'https://127.0.0.1/a', 'http://2130706433/', 'http://[::1]/', 'https://u:p@google.com/', 'https://example.com:8443/', 'https://foo.local/a', 'https://127.0.0.1.nip.io/', 'https://example.com\\@localhost/', 'https://example.com/\n']) assert.equal(previewURL(v), null, v);
  assert.equal(previewURL('https://Example.com:443/a#b'), 'https://example.com/a');
  assert.equal(previewURL('/cover.png', 'https://example.com/page'), 'https://example.com/cover.png');
  assert.equal(previewURL('//cdn.example.com/a.png'), 'https://cdn.example.com/a.png');
  assert.equal(previewURL('', 'https://example.com/a'), null);
});
test('old body-only posts and attached links produce deduplicated bounded previews', () => {
  assert.deepEqual(postPreviewLinks({ body: '請看：https://example.com/a。 https://example.com/b)', links: ['https://example.com/a'] }), ['https://example.com/a', 'https://example.com/b']);
  assert.equal(postPreviewLinks({ links: Array.from({ length: 20 }, (_, i) => 'https://example.com/' + i) }).length, 8);
});
test('metadata supports unordered OG attributes, entities, relative image, Twitter and title fallbacks', () => {
  const r = parseLinkMetadata('<title>fallback</title><meta content="標題 &amp; 圖片" property="og:title"><meta property="og:image" content="/image.png?x=1&amp;y=2"><meta name="description" content="說明">', 'https://example.com/a');
  assert.deepEqual(r, { title: '標題 & 圖片', description: '說明', image: 'https://example.com/image.png?x=1&y=2' });
  assert.equal(parseLinkMetadata('<meta name="twitter:title" content="title"><meta name="twitter:image" content="javascript:bad">', 'https://example.com/').image, null);
  assert.equal(parseLinkMetadata('<title>標題 &#x4e00;</title>', 'https://example.com/').title, '標題 一');
  assert.equal(parseLinkMetadata('<meta property="og:title" content="&lt;img onerror=alert(1)&gt;">', 'https://example.com/').title, '<img onerror=alert(1)>');
});
test('document labels cover Office, Google native documents and PDF', () => {
  for (const [v, label] of [['a.pdf','PDF'],['worksheet.docx','DOC'],['a.xlsx','XLS'],['a.pptx','PPT'],['https://docs.google.com/document/d/x/edit','DOC']]) assert.equal(documentLabel(v), label);
  assert.equal(documentLabel('教材', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'), 'XLS');
  assert.equal(documentLabel('教材', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'), 'PPT');
});

function setup() {
  const h = harness(); h.init(); const token = h.session('teacher', 'teacher@example.test');
  const p = h.ctx.submitPost(token, { operationId: 'preview-post-0001', title: 'Preview', body: 'https://example.com/story', sectionId: 'share', color: 'ink', attachmentIds: [], links: [] });
  assert.equal(p.ok, true);
  const original = h.ctx.UrlFetchApp.fetch, calls = [];
  h.ctx.UrlFetchApp.fetch = (url, options) => {
    if (url.startsWith('https://example.com/')) {
      calls.push({ url, options });
      return { getResponseCode: () => 200, getAllHeaders: () => ({ 'Content-Type': 'text/html' }), getContentText: () => '<meta property="og:title" content="真實卡片"><meta property="og:image" content="https://example.com/cover.png">' };
    }
    return original(url, options);
  };
  return { h, token, postId: p.value.id, calls };
}
test('server previews only visible saved links; no tokens to external fetch, cached without board writes', () => {
  const {h,token,postId,calls}=setup(), before=h.files.get(h.properties.get('MYPAD_DATA_ID'));
  const r=h.ctx.getLinkPreview(token,postId,'https://example.com/story');
  assert.equal(r.ok,true); assert.equal(r.value.title,'真實卡片'); assert.equal(calls.length,1);
  assert.equal(calls[0].options.headers.Authorization,undefined); assert.equal(calls[0].options.followRedirects,false);
  assert.equal(h.ctx.getLinkPreview(token,postId,'https://example.com/story').ok,true); assert.equal(calls.length,1);
  assert.equal(h.ctx.getLinkPreview(token,postId,'https://example.com/unposted').error.code,'FORBIDDEN');
  assert.equal(h.ctx.getLinkPreview('bad',postId,'https://example.com/story').error.code,'LOGIN_REQUIRED');
  h.session('outsider'); assert.equal(h.ctx.getLinkPreview(token,postId,'https://example.com/story').error.code,'JOIN_REQUIRED');
  assert.equal(h.files.get(h.properties.get('MYPAD_DATA_ID')),before);
});
test('server blocks redirects to local IP and treats blocked/failed websites as a fallback card', () => {
  const {h,token,postId}=setup(); let calls=0;
  const original=h.ctx.UrlFetchApp.fetch;
  h.ctx.UrlFetchApp.fetch=(url,options)=>{
    if(url==='https://example.com/story'){calls++;return {getResponseCode:()=>302,getAllHeaders:()=>({Location:'http://169.254.169.254/latest/'})};}
    return original(url,options);
  };
  assert.equal(h.ctx.getLinkPreview(token,postId,'https://example.com/story').ok,true); assert.equal(calls,1);
});
test('pending posts, removed membership and deleted posts cannot use cached previews', () => {
  const {h,token,postId}=setup();
  h.ctx.getLinkPreview(token,postId,'https://example.com/story');
  const key=h.properties.get('MYPAD_DATA_ID'), b=JSON.parse(h.files.get(key)); b.posts[0].status='pending';
  h.files.set(key,JSON.stringify(b));h.cache.clear();h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));
  assert.equal(h.ctx.getLinkPreview(token,postId,'https://example.com/story').error.code,'FORBIDDEN');
  h.session('teacher');b.posts[0].deletedAt=new Date().toISOString();h.files.set(key,JSON.stringify(b));h.cache.clear();h.session('teacher');
  assert.equal(h.ctx.getLinkPreview(token,postId,'https://example.com/story').error.code,'FORBIDDEN');
});
test('private document thumbnails enforce post attachment ownership and never return Drive URLs', () => {
  const {h,token}=setup(), asset='c'.repeat(64);
  h.ctx.uploadAttachment(token,{id:asset,name:'worksheet.pdf',mime:'application/pdf',base64:Buffer.from('%PDF-fake').toString('base64')});
  const p=h.ctx.submitPost(token,{operationId:'preview-document-01',title:'PDF',body:'',sectionId:'share',attachmentIds:[asset]});
  assert.equal(p.ok,true);
  const original=h.ctx.UrlFetchApp.fetch;
  h.ctx.UrlFetchApp.fetch=(url,o)=>url.includes('?fields=thumbnailLink')?{getResponseCode:()=>200,getContentText:()=>JSON.stringify({thumbnailLink:'https://lh3.googleusercontent.com/test'})}:url==='https://lh3.googleusercontent.com/test'?{getResponseCode:()=>200,getBlob:()=>({getBytes:()=>[137,80,78,71,0]})}:original(url,o);
  const r=h.ctx.getAttachmentThumbnail(token,p.value.id,asset);
  assert.equal(r.ok,true);assert.match(r.value.image,/^data:image\/png;base64,/);
  assert.equal(JSON.stringify(r).includes('googleusercontent'),false);
  assert.equal(h.ctx.getAttachmentThumbnail(token,p.value.id,'arbitrary-drive-id').error.code,'FORBIDDEN');
  h.session('outsider'); assert.equal(h.ctx.getAttachmentThumbnail(token,p.value.id,asset).error.code,'JOIN_REQUIRED');
});
