import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const bytes = name => readFileSync(join(root, name));
const json = name => JSON.parse(bytes(name));
export function checkGuides(resourceDir, read = bytes) {
  const {version: tool} = json('package.json');
  const {version: cloud} = json('../package.json');
  const doc = json('../workshop/documentation-release.json');
  assert.equal(doc.cloudVersion, cloud);
  assert.equal(doc.toolVersion, tool);
  assert.equal(doc.archive, 'MyPad-Workshop-v' + cloud + '-docs-r' + doc.revision + '.zip');
  for (const [source, target, header] of [
    ['README.md', '使用說明.md', '# MyPad 雲端工具 ' + tool + '｜'],
    ['GUIDE.html', '使用說明.html', 'Windows 工具 ' + tool + ' · 內附雲端 ' + cloud + '<']
  ]) {
    const raw = read(source);
    const text = raw.toString('utf8');
    for (const token of [header, 'v' + cloud, '文件修訂 ' + doc.revision])
      assert.ok(text.includes(token), target + ' 缺少 ' + token);
    assert.doesNotMatch(text, /github|coollinyoung\//i, target + ' 含外部發布位置');
    if (resourceDir)
      assert.ok(readFileSync(join(resourceDir, target)).equals(raw), target + ' 與封裝來源不一致');
  }
}
