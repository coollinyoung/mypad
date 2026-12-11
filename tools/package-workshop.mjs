/** 從同一教材來源建立兩版 HTML 與離線 ZIP；不讀取教師資料或登入憑證。 */
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { zipSync, unzipSync } from 'fflate';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
await mkdir(path.join(root, 'docs/cloud-installer'), { recursive: true });
await copyFile(path.join(root, 'cloud-installer/GUIDE.html'), path.join(root, 'docs/cloud-installer/index.html'));
execFileSync(process.execPath, ['workshop/build.mjs'], { cwd: root, stdio: 'inherit' });
const content = {};
// 離線教材保留相同的製作者聲明與交接文件。
for(const file of ['COPYRIGHT.md','docs/TEACHER-HOME.md','docs/ONLINE-UPDATES.md','docs/AI-HANDOFF.md','docs/AI-HANDOFF-PROMPT.md','docs/FINAL-DELIVERY.md'])content[file]=new Uint8Array(await readFile(path.join(root,file)));
for (const name of ['MyPad-workshop-blue.html', 'MyPad-workshop-green.html']) {
  await copyFile(path.join(root, 'workshop/dist', name), path.join(root, 'docs/workshop', name));
  content[name] = new Uint8Array(await readFile(path.join(root, 'docs/workshop', name)));
}
content['使用說明.txt'] = new Uint8Array(
  await readFile(path.join(root, 'docs/workshop/使用說明.txt')),
);
// 工具說明與公開網站共用來源；離線閱讀不需要登入或下載 Windows 執行檔。
for (const [source, target] of [
  ['cloud-installer/GUIDE.html', 'Cloud-Installer-Guide.html'],
  ['cloud-installer/VALIDATION.md', 'Cloud-Installer-Validation.md'],
]) content[target] = new Uint8Array(await readFile(path.join(root, source)));
const zip = zipSync(content, { level: 9, mtime: new Date('2000-01-01T00:00:00Z') }),
  unpacked = unzipSync(zip);
for (const [name, bytes] of Object.entries(content))
  if (!Buffer.from(bytes).equals(Buffer.from(unpacked[name])))
    throw Error('Workshop archive mismatch: ' + name);
const name = 'MyPad-Teacher-Workshop-RealScreenshots.zip';
await mkdir(path.join(root, 'docs/downloads'), { recursive: true });
await writeFile(path.join(root, 'docs/downloads', name), zip);
await writeFile(
  path.join(root, 'docs/downloads', name + '.sha256'),
  createHash('sha256').update(zip).digest('hex') + '  ' + name + '\n',
);
console.log(
  JSON.stringify({
    files: Object.keys(content),
    bytes: zip.length,
    sha256: createHash('sha256').update(zip).digest('hex'),
  }),
);
