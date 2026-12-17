/**
 * 檢查註解與排版是否改變 JavaScript 程式結構。
 * AST（抽象語法樹）會忽略註解、行號與引號排版，仍保留運算子、字串值及控制流程。
 * 比對基準與適用版號由 docs/annotation-baseline.json 提供，實際比對範圍以其中的 files 為準。
 * 若出現差異，先檢查原始碼是否有意更動，勿為了讓純註解檢查通過而重建基準。
 * 這不是形式化證明，也不涵蓋 HTML/CSS 或 Google 線上行為，仍須搭配 npm test。
 */
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parse } from '@babel/parser';

const base = new URL('../', import.meta.url);
const report = JSON.parse(await readFile(new URL('docs/annotation-baseline.json', base), 'utf8'));
const omitted = new Set([
  'start',
  'end',
  'loc',
  'extra',
  'comments',
  'leadingComments',
  'trailingComments',
  'innerComments',
  'tokens',
  'errors',
]);
/**
 * normalize：移除 AST 的註解與位置資料，留下可比較的程式結構。
 */
function normalize(value) {
  // 排除位置與註解時仍保留節點種類和子節點順序，讓條件反轉、漏掉參數或更改運算子的差異能反映在雜湊中。
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !omitted.has(key))
        .map(([key, item]) => [key, normalize(item)]),
    );
  }
  return value;
}
const failures = [];
for (const file of report.files) {
  const source = await readFile(new URL(file.path, base), 'utf8');
  const tree = parse(source, {
    sourceType: 'unambiguous',
    allowReturnOutsideFunction: true,
  }).program;
  const hash = createHash('sha256')
    .update(JSON.stringify(normalize(tree)))
    .digest('hex');
  if (hash !== file.semanticSha256) failures.push(file.path);
}
if (failures.length) {
  console.error('程式結構與已審閱發行基準不同：\n' + failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${report.files.length} 個模組符合 ${report.sourceVersion} 發行基準；跨版本功能異動請參閱發布說明。`);
}
