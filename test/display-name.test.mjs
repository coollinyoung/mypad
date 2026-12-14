import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { readFileSync } from 'node:fs';
import { setupDisplayName, showAccountIdentity } from '../src/account-identity-client.js';
import { normalizeDisplayName } from '../src/core.js';
import { pollVersion } from '../src/post-time.js';

test('顯示名稱只允許 1 至 20 字，明確恢復原名，禁止空白、控制碼與標籤', () => {
  for (const value of ['', ' ', 'a\nb', '我\u202e師', '<b>姓名</b>', '名'.repeat(21), {sub:'other'}, 42, undefined]) {
    assert.throws(() => normalizeDisplayName(value), e => e.code === 'INVALID_INPUT');
  }
  assert.equal(normalizeDisplayName('   小夏   01  '), '小夏 01');
  assert.equal(normalizeDisplayName('🐬'.repeat(20)), '🐬'.repeat(20));
  assert.equal(normalizeDisplayName(null), '');
  assert.notEqual(pollVersion(7, 500, 'name-1'), pollVersion(7, 500, 'name-2'));
  assert.notEqual(pollVersion(7, 500, 'name-1'), pollVersion(7, 600, 'name-1'));
});

test('首頁與帳號共用表單，取消不送出，舊帳號的延遲回應不套用', async t => {
  const win = new Window({ settings: { disableJavaScriptEvaluation:true, disableCSSFileLoading:true } });
  t.after(() => win.happyDOM.close());
  const document = win.document, $ = id => document.getElementById(id);
  document.body.innerHTML = readFileSync(new URL('../src/Index.html', import.meta.url),'utf8').split('<body').pop().replace(/^[^>]*>/, '').split('</body>')[0];
  let user = {token:'A', identity:{sub:'A', name:'原名', displayName:'橘子'}}, pending;
  const names = [], calls = [];
  const ui = setupDisplayName({ document, context:()=>user, api:(...args) => {
    calls.push(args); return new Promise(resolve => {pending = resolve;});
  }, apply:v=>names.push(v), handle:assert.fail });
  showAccountIdentity($('accountName'), $('accountEmail'), user.identity);
  assert.equal($('accountName').textContent, '橘子');
  $('homeDisplayName').click();
  assert.equal($('displayNameInput').value, '橘子');
  $('displayNameCancel').click();
  assert.equal(calls.length, 0);
  $('drawerDisplayName').click();
  $('displayNameReset').click();
  assert.deepEqual(calls[0], ['setDisplayName','A',null]);
  pending({displayName:''});
  await Promise.resolve();
  assert.deepEqual(names,['']);
  $('homeDisplayName').click();
  $('displayNameInput').value='新名';
  $('displayNameSave').click();
  assert.deepEqual(calls[1], ['setDisplayName','A','新名']);
  user={token:'B',identity:{sub:'B',name:'乙'}};
  ui.close();
  pending({displayName:'新名'});
  await Promise.resolve();
  assert.deepEqual(names,['']);
  assert.equal($('displayNameInput').value,'');
});

import {harness} from './harness.mjs';

test('Google 登入帳號改名跨登入保留，學生不能替別人改名，原看板檔案保持一致', () => {
  const h=harness(); h.init();
  const api=h.ctx, token=h.session();
  assert.equal(api.setDisplayName('bad','名字').error.code,'LOGIN_REQUIRED');
  assert.equal(api.joinClass(token,h.properties.get('MYPAD_JOIN_CODE')).ok,true);
  const post=api.submitPost(token,{operationId:'operation_0000000001',title:'作品',body:'內容',sectionId:'share'}).value;
  assert(post.saved);
  const read=()=>api.getBoard(token).value;
  const initial=read(), file=h.properties.get('MYPAD_DATA_ID'), before=h.files.get(file);
  assert.equal(api.setDisplayName(token,{sub:'another',name:'x'}).ok,false);
  assert.equal(api.setDisplayName(token,'  小風  ').value.displayName,'小風');
  const changed=api.getBoard(token,initial.version).value;
  assert.equal(changed.posts[0].authorName,'小風');
  assert.equal(changed.myDisplayName,'小風');
  assert.equal(changed.role,'student');
  const key=pollVersion(changed.version,changed.nextPostChangeAt,changed.displayRevision);
  assert.equal(api.getBoard(token,key).value.notModified,true);
  api.logout(token);
  h.session('another','other@example.test');
  assert.equal(api.listMyBoards(token).value.identity.displayName,undefined);
  h.session();
  const identity=api.listMyBoards(token).value.identity;
  assert.equal(identity.name,'Student');
  assert.equal(identity.displayName,'小風');
  assert.equal(api.setDisplayName(token,null).value.displayName,'');
  assert.equal(api.getBoard(token,key).value.posts[0].authorName,'Student');
  assert.equal(h.files.get(file),before);
});
