/**
 * 【繁體中文註解版】建立給教師使用的部署 ZIP
 * 先建置並跑測試，再依 teacher-package.mjs 白名單收集檔案，輸出雜湊與測試摘要。
 * 測試是模擬 Google 服務，不代表 250 位真實使用者的線上負載測試已完成。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.62 的應用程式行為。
 */
/**
 * 【繁體中文註解版】建立給教師使用的部署 ZIP
 * 先建置並跑測試，再依 teacher-package.mjs 白名單收集檔案，輸出雜湊與測試摘要。
 * 測試是模擬 Google 服務，不代表 250 位真實使用者的線上負載測試已完成。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.62 的應用程式行為。
 */
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { TEACHER_FILES, teacherArchive } from './teacher-package.mjs';
import { createHash } from 'node:crypto';
const version = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
).version;
const root = path.resolve(import.meta.dirname, '..'),
  release = path.join(root, 'release');
execFileSync(process.execPath, ['tools/build.mjs'], { cwd: root, stdio: 'inherit' });
const tests = (await readdir(path.join(root, 'test')))
  .filter((f) => f.endsWith('.test.mjs'))
  .map((f) => 'test/' + f);
await mkdir(path.join(root, 'artifacts'), { recursive: true });
let results;
try {
  results = execFileSync(process.execPath, ['--test', ...tests], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
} catch (error) {
  await writeFile(
    path.join(root, 'artifacts/package-test-failure.txt'),
    String(error.stdout || '') + '\n' + String(error.stderr || ''),
  );
  throw Error('Automated tests failed; see artifacts/package-test-failure.txt');
}
await writeFile(
  path.join(root, 'dist/TEST-REPORT.txt'),
  'Local automated tests use mock Google services. Separate live verification is documented in VALIDATION.txt.\n' +
    new Date().toISOString() +
    '\n\n' +
    results,
);
const reportPath = path.join(root, 'docs/installer-v' + version + '.json'),
  report = JSON.parse(await readFile(reportPath, 'utf8'));
report.automatedTests = {
  passed: Number(results.match(/(?:#|ℹ) pass (\d+)/)?.[1] || 0),
  failed: 0,
  executedAt: new Date().toISOString(),
  googleServices: 'mocked',
};
if (!report.automatedTests.passed) throw Error('Unable to verify automated test summary');
await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
const files = {};
for (const [name, source] of Object.entries(TEACHER_FILES))
  files[name] = await readFile(path.join(root, source));
const archive = teacherArchive(version, files),
  zip = path.join(release, 'MyPad-v' + version + '.zip');
await mkdir(release, { recursive: true });
await writeFile(zip, archive);
await writeFile(
  zip + '.sha256',
  createHash('sha256').update(archive).digest('hex') + '  MyPad-v' + version + '.zip\n',
);
console.log('Created ' + zip);
console.log(
  results
    .split('\n')
    .filter((l) => /tests |pass |fail /.test(l))
    .join('\n'),
);
