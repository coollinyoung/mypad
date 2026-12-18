import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../desktop/board-updates.cjs';

test('看板只能提出單一更新檢查，不可指定下載或安裝動作', () => {
  const link = 'mypad-cloud://updates/check/AKfycb_abc-123';
  assert.deepEqual(api.boardRequest(['app.exe','--',link]), {deployment:'AKfycb_abc-123'});
  for (const suffix of ['?auto=true', '#secret', '/install', '%20', '/../../x', ' '])
    assert.equal(api.boardRequest([link+suffix]), null);
  assert.equal(api.boardRequest([link,link]),null);
  assert.equal(api.boardRequest(['mypad-cloud://updates/install']),null);
});
test('不自動切換帳號或看板，不對別班執行檢查', () => {
  const target = {deploymentId:'AKfycb_abc-123'};
  assert.doesNotThrow(()=>api.checkTarget({deployment:target.deploymentId},target));
  for (const request of [{}, {deployment:'wrong'}])
    assert.throws(()=>api.checkTarget(request,target),/原 Google 帳號/);
  assert.throws(()=>api.checkTarget({deployment:target.deploymentId},null),/原 Google 帳號/);
  assert.doesNotThrow(()=>api.checkTarget(undefined,null));
});
