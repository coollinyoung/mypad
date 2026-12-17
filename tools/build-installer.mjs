/**
 * 【繁體中文註解版】把精靈與正式程式組成 START.html
 * 將 core/client、樣式及可下載的部署檔嵌入離線精靈，減少老師尋找檔案的步驟。
 * 產生的是不含教師密鑰的空白安裝工具，不能把實際完成安裝的暫存 Setup.gs 當成模板。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import path from 'node:path';
/**
 * buildInstaller：把已建置程式與精靈樣式內嵌成可離線開啟的 START.html。
 */
// 安裝精靈有獨立的前端入口，讀取部署檔的時間點很重要。請先完成本次看板建置，再確認精靈與看板顯示的版本一致。
export async function buildInstaller(root, out, { code, html }) {
  const bundle = await build({
    entryPoints: [path.join(root, 'installer/client.js')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    write: false,
    minify: true,
  });
  const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let page = await readFile(path.join(root, 'installer/START.html'), 'utf8');
  // 顯示部署包版本；不要把精靈進度格式版本當成產品發行版本。
  const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid teacher package version');
  page = page.replace(
    /<span class="version">[^<]*<\/span>/,
    '<span class="version">v' + version + '</span>',
  );
  const replacements = {
    '/*WIZARD_CSS*/': await readFile(path.join(root, 'installer/styles.css'), 'utf8'),
    '/*WIZARD_JS*/': bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'),
    '__CODE__': escape(code),
    '__PAGE__': escape(html),
    '__MANIFEST__': escape(await readFile(path.join(root, 'src/appsscript.json'), 'utf8')),
  };
  // Single-pass replacement: never interpret placeholders that happen to occur inside a payload.
  page = page.replace(
    /\/\*WIZARD_CSS\*\/|\/\*WIZARD_JS\*\/|__CODE__|__PAGE__|__MANIFEST__/g,
    (key) => replacements[key],
  );
  await writeFile(path.join(out, 'START.html'), page);
}
