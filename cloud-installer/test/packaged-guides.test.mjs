import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkGuides} from '../tools/check-guides.mjs';

test('隨附說明與工具、看板及離線包版本相符', () => checkGuides());
for (const file of ['README.md', 'GUIDE.html']) {
  test(file + ' 含舊版號時應阻止封裝', () => {
    const read = name => {
      const bytes = readFileSync(new URL('../' + name, import.meta.url));
      return name === file ? Buffer.from(bytes.toString().replaceAll(/\b0\.1\.\d+\b/g, '0.0.0')) : bytes;
    };
    assert.throws(() => checkGuides(null, read), /使用說明.*缺少/);
  });
}

test('隨附說明不顯示維護倉庫或下載網址', () => {
  const read = name => readFileSync(new URL('../' + name, import.meta.url)) + (name === 'GUIDE.html' ? '<a href="https://github.com/example/project">下載</a>' : '');
  assert.throws(() => checkGuides(null, read), /含外部發布位置/);
});

test('線上更新、安裝及教師說明與兩份正式更新清單一致', () => {
  const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
  const release = JSON.parse(read('workshop/documentation-release.json'));
  const feed = name => JSON.parse(JSON.parse(read('docs/updates/' + name + '.json')).payload);
  const board = feed('stable');
  const tool = feed('tool-stable');
  assert.equal(release.cloudVersion, board.version);
  assert.equal(release.toolVersion, tool.version);
  const online = read('docs/ONLINE-UPDATES.md').split('## 登入等待')[0];
  const deploy = read('docs/DEPLOYMENT.md').split('## 歷史紀錄 ·')[0];
  const teacher = read('docs/TEACHER-GUIDE.md').split('## 看板與啟動程式的更新入口')[1].split('\n## ')[0];
  for (const text of [online, teacher, deploy]) {
    assert.ok(text.includes('v' + board.version));
    assert.ok(text.includes('工具 ' + tool.version));
    assert.match(text, /同版免部署/);
    assert.match(text, /重開工具/);
    assert.match(text, /部署 ID/);
    assert.doesNotMatch(text, /看板已是 v[\d.]+ 即可開啟/);
  }
  for (const text of [online, deploy]) {
    assert.deepEqual([...new Set(text.match(/https:\/\/[^\s)]+\/MyPad-Cloud-Installer-[\d.]+-x64\.exe/g))], [tool.url]);
  }
  assert.ok(online.includes('文件修訂 ' + release.revision));
  assert.ok(online.includes('releases/cloud-installer-v' + tool.version + '-acceptance.md'));
});
