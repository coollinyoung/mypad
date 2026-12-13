import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { handle, httpBridge, send } from '../tools/mypad-mcp.mjs';

test('MCP · create_posts 可同時送審新欄名和對應貼文', async () => {
  const list = await handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  const schema = list.result.tools.find((t) => t.name === 'create_posts').inputSchema;
  assert.equal(schema.properties.sections.items.type, 'string');
  assert.equal(schema.properties.posts.items.properties.section.type, 'string');
  const args = { sections: ['課程'], posts: [{ title: '觀察', body: '問題', section: '課程' }] };
  const requestId = 'plan-example-001';
  const r = await handle({
    jsonrpc: '2.0', id: 2, method: 'tools/call',
    params: { name: 'create_posts', arguments: { requestId, ...args } },
  }, async (v) => v);
  assert.deepEqual(r.result, { action: 'create_posts', args, requestId });
});

test('MCP · 工具白名單與 HTTP 獨立授權', async (t) => {
  const secret = 'X'.repeat(44);
  const bridge = httpBridge(secret, async (req) => ({ content: [{ type: 'text', text: req.action }] }));
  bridge.listen(0, '127.0.0.1');
  await once(bridge, 'listening');
  t.after(() => bridge.close());
  const url = 'http://127.0.0.1:' + bridge.address().port + '/mcp';
  const post = (method, params, headers) =>
    fetch(url, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + secret, 'content-type': 'application/json', ...headers },
      body: JSON.stringify({ jsonrpc: '2.0', id: 42, method, params }),
    });
  assert.equal((await post('initialize', {}, { authorization: '' })).status, 401);
  assert.equal((await post('initialize', {}, { origin: 'https://example.org' })).status, 403);
  assert.equal((await (await post('initialize')).json()).result.serverInfo.name, 'mypad');
  assert.equal((await (await post('tools/list')).json()).result.tools.length, 8);
  assert.equal((await (await post('tools/call', { name: 'deleteBoard' })).json()).error.code, -32602);
  assert.equal(
    (await (await post('tools/call', { name: 'list_sections' })).json()).result.content[0].text,
    'list_sections',
  );
  assert.equal(
    (await (await post('tools/call', { name: 'create_post', arguments: { key: 'bad' } })).json()).error
      .code,
    -32602,
  );
});
test('MCP · 雲端重新導向只用 GET 取回結果', async () => {
  const endpoint = 'https://script.google.com/macros/s/demo/exec';
  const mock = async (url, opt) => {
    if (opt.method === 'POST')
      return new Response(null, {
        status: 302,
        headers: { location: 'https://script.googleusercontent.com/macros/echo' },
      });
    assert.equal(opt.body, undefined);
    assert.equal(opt.method, 'GET');
    return Response.json({ ok: true, value: 'success' });
  };
  const r = await send(endpoint, 'local-test', { action: 'list_sections' }, mock);
  assert.match(r.content[0].text, /success/);
  await assert.rejects(() => send('https://example.org/', 'local-test', {}, mock));
  await assert.rejects(() =>
    send(
      endpoint,
      'local-test',
      {},
      async () => new Response(null, { status: 302, headers: { location: 'https://example.org/' } }),
    ),
  );
});
import { harness } from './harness.mjs';
test('AI · Apps Script doPost 只寫入已授權的子看板，撤銷後拒絕重送', async () => {
  const h = harness();
  h.init();
  const token = h.session('teacher'),
    id = 'c'.repeat(64);
  const c = h.ctx;
  c.ContentService = {
    MimeType: { JSON: 'json' },
    createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }),
  };
  const created = c.createBlankBoard(token, { operationId: id, title: '教學測試' });
  assert.ok(created.ok);
  const rpc = (input) => c.boardRpc(id, 'aiAssistant', [token, input]);
  const before = JSON.stringify(c.getBoard(token).value);
  const { key } = rpc({ action: 'issue', mode: 'draft' }).value;
  const post = (input) =>
    c.doPost({ postData: { type: 'application/json', contents: JSON.stringify({ key, ...input }) } });
  const {
    value: { sections },
  } = post({ action: 'list_sections' });
  const request = {
    action: 'create_post',
    requestId: 'demo-request-001',
    args: { sectionId: sections[0].id, title: '測試', body: '我的觀察' },
  };
  assert.equal(post(request).value.status, 'awaiting_review');
  const d = rpc({ action: 'status' }).value.drafts[0];
  assert.equal(
    rpc({ action: 'publish', posts: d.posts, draftId: d.id, requestId: 'demo-review-001' }).value.posts
      .length,
    1,
  );
  assert.equal(c.boardRpc(id, 'getBoard', [token]).value.posts.length, 1);
  assert.equal(c.getBoard(token).value.posts.length, JSON.parse(before).posts.length);
  const plan = {
    action: 'create_posts', requestId: 'board-plan-demo-0001',
    args: { sections: ['走讀任務'], posts: [{ title: '觀察', body: '看見了什麼？', section: '走讀任務' }] },
  };
  assert.equal(post(plan).value.status, 'awaiting_review');
  const draft = rpc({ action: 'status' }).value.drafts[0];
  const child = () => c.boardRpc(id, 'getBoard', [token]).value;
  assert.ok(!child().sections.some(s => s.name === '走讀任務'));
  const publish = rpc({ action: 'publish', requestId: 'board-plan-approval-0001',
    sections: draft.sections, posts: draft.posts, draftId: draft.id });
  assert.ok(publish.ok, JSON.stringify(publish.error));
  const saved = child();
  assert.equal(saved.sections.at(-1).name, '走讀任務');
  assert.equal(saved.posts.find(p => p.title === '觀察').sectionId, saved.sections.at(-1).id);
  assert.ok(!c.getBoard(token).value.sections.some(s => s.name === '走讀任務'));
  assert.equal(rpc({ action: 'revoke' }).ok, true);
  assert.equal(post(request).error.code, 'AI_DENIED');
});
test('AI · Apps Script 在鎖外取得生成結果，不把金鑰寫入設定', () => {
  const h = harness();
  h.init();
  const c = h.ctx,
    token = h.session('teacher');
  const original = c.UrlFetchApp.fetch;
  let count = 0;
  c.UrlFetchApp.fetch = (url, opts) => {
    if (!url.startsWith('https://generativelanguage.googleapis.com/')) return original(url, opts);
    count++;
    assert.equal(opts.headers['x-goog-api-key'], 'mock-key-012345');
    assert.equal(opts.followRedirects, false);
    return {
      getResponseCode: () => 200,
      getContentText: () =>
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: '{"posts":[{"title":"測試","body":"回覆"}]}' }] } }],
        }),
    };
  };
  const r = c.aiAssistant(token, {
    action: 'generate',
    provider: 'gemini',
    topic: '教學',
    count: 1,
    key: 'mock-key-012345',
  });
  assert.ok(r.ok, JSON.stringify(r.error));
  assert.equal(r.value[0].body, '回覆');
  assert.equal(count, 1);
  assert.ok(!JSON.stringify([...h.properties.values()]).includes('mock-key-012345'));
});
