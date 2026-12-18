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
