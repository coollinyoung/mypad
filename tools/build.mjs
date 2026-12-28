/**
 * 【繁體中文註解版】建置可部署的 Apps Script 與安裝精靈
 * 先打包共用規則，再合併服務端 .gs；瀏覽器程式、CSS 與 PDF 資源組成 Index.html。
 * 公開建置不含私人線上報告；新增的文字雲可靠保存模組在此明確納入部署檔。
 * 閱讀索引：README.md、docs/READING-GUIDE.md、docs/WORD-CLOUD-RELIABILITY.md。
 */
import { build } from 'esbuild';
import { buildInstaller } from './build-installer.mjs';
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { zipSync } from 'fflate';
const root = path.resolve(import.meta.dirname, '..'),
  out = path.join(root, 'dist');
await mkdir(out, { recursive: true });
// Forge's synchronous RSA verifier needs a JS global and a jsbn arithmetic profile, not DOM APIs.
const result = await build({
  entryPoints: [path.join(root, 'src/bundle.js')],
  bundle: true,
  format: 'iife',
  globalName: 'MyPadCore',
  platform: 'browser',
  target: 'es2019',
  define: { self: 'globalThis', 'navigator.appName': '"Netscape"' },
  minify: true,
  write: false,
  legalComments: 'inline',
});
const pdfFiles = {
  'worker.mjs': new Uint8Array(
    await readFile(path.join(root, 'node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs')),
  ),
};
for (const folder of ['cmaps', 'standard_fonts', 'wasm'])
  for (const name of await readdir(path.join(root, 'node_modules/pdfjs-dist', folder)))
    pdfFiles[folder + '/' + name] = new Uint8Array(
      await readFile(path.join(root, 'node_modules/pdfjs-dist', folder, name)),
    );
const pdfData = Buffer.from(
  zipSync(pdfFiles, { level: 9, mtime: new Date('2000-01-01T00:00:00Z') }),
).toString('base64');
// HtmlService's script rewriter corrupts multiline template literals in PDF.js.
// Lower templates to ordinary strings before handing the bundle to Apps Script.
const client = await build({
  entryPoints: [path.join(root, 'src/client.js')],
  loader: { '.jpg': 'dataurl' },
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  supported: { 'template-literal': false },
  write: false,
  minify: true,
});
const html = (await readFile(path.join(root, 'src/Index.html'), 'utf8'))
  .replace(
    '/*MYPAD_STYLES*/',
    (await readFile(path.join(root, 'src/styles.css'), 'utf8')) +
      '\n' +
      (await readFile(path.join(root, 'src/post-viewer.css'), 'utf8')) +
      '\n' +
      (await readFile(path.join(root, 'src/reactions.css'), 'utf8')) +
      '\n' +
      (await readFile(path.join(root, 'src/teacher-home.css'), 'utf8')),
  )
  .replace('/*MYPAD_CLIENT*/', () =>
    (
      'globalThis.MYPAD_PDF_DATA=' +
      JSON.stringify(pdfData) +
      ';\n' +
      client.outputFiles[0].text
    ).replace(/<\/script/gi, '<\\/script'),
  );
// Apps Script 的後端檔案依這裡列出的順序合併。增加 .gs 檔案後，要核對 dist/Code.gs 確實包含新的公開入口。
const server =
  (await readFile(path.join(root, 'src/link-preview.gs'), 'utf8')) + '\n' +
  (await readFile(path.join(root, 'src/hosted-entry.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/server.gs'), 'utf8')) + '\n' +
  (await readFile(path.join(root, 'src/ai.gs'), 'utf8'));
// Keep the multi-megabyte PDF/browser assets out of the Apps Script RPC startup path.
await writeFile(path.join(out, 'Index.html'), html);
const code =
  result.outputFiles[0].text +
  '\n' +
  server +
  '\n' +
  (await readFile(path.join(root, 'src/activity-schedule.gs'), 'utf8')) +
  '\n' + (await readFile(path.join(root, 'src/word-cloud-queue.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/peer-review.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/groups.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/classroom.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/attachments.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/transfers.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/boards.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/storage.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/course-package.gs'), 'utf8')) +
  '\n' + (await readFile(path.join(root, 'src/teacher-tools.gs'), 'utf8')) +
  '\n' +
  (await readFile(path.join(root, 'src/installer.gs'), 'utf8'));
await writeFile(path.join(out, 'Code.gs'), code);
await copyFile(path.join(root, 'src/appsscript.json'), path.join(out, 'appsscript.json'));
await copyFile(
  path.join(root, 'node_modules/pdfjs-dist/LICENSE'),
  path.join(out, 'PDFJS-LICENSE.txt'),
);
await copyFile(
  path.join(root, 'node_modules/node-forge/LICENSE'),
  path.join(out, 'FORGE-LICENSE.txt'),
);
for (const [pkg, file] of [
  ['qrcode', 'license'],
  ['fflate', 'LICENSE'],
])
  await copyFile(
    path.join(root, 'node_modules', pkg, file),
    path.join(out, pkg.toUpperCase() + '-LICENSE.txt'),
  );
await copyFile(path.join(root, 'tools/INSTALL.html'), path.join(out, 'INSTALL.html'));
await copyFile(path.join(root, 'README.txt'), path.join(out, 'README.txt'));
await copyFile(
  path.join(root, 'src/assets/backgrounds/CREDITS.txt'),
  path.join(out, 'BACKGROUND-PHOTOS-CREDITS.txt'),
);
await copyFile(path.join(root, 'tools/VALIDATION.txt'), path.join(out, 'VALIDATION.txt'));
const demo = await build({
  entryPoints: [path.join(root, 'preview/demo.js')],
  loader: { '.png': 'dataurl', '.pdf': 'base64' },
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  write: false,
  minify: true,
});
await writeFile(
  path.join(out, 'PREVIEW.html'),
  html.replace(
    '<script>',
    () =>
      '<script>' +
      demo.outputFiles[0].text.replace(/<\/script/gi, '<\\/script') +
      '</script><script>',
  ),
);
await buildInstaller(root, out, { code, html });
await writeFile(
  path.join(out, 'build-info.json'),
  JSON.stringify(
    {
      version: '0.2.140',
      edition: 'zh-TW-annotated',
      capacity250Verified: false, // 整體效能與 250 個真實帳號尚未驗收。
      wordCloud250VirtualPersistenceVerified: true,
      wordCloudFiveSecondSyncVerified: false,
      generatedAt: new Date().toISOString(),
    },
    null,
    2,
  ),
);
console.log(
  'Built Apps Script package: ' +
    Buffer.byteLength(code) +
    ' bytes; See VALIDATION.txt for live feature checks; 250 virtual word-cloud answers saved; high load remains slow; 5-second sync not met.',
);
