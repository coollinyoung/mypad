/**
 * 【繁體中文註解版】教師部署包白名單與完整性檢查
 * 只有 TEACHER_FILES 明列的檔案可以加入 ZIP；封裝後重新解開逐項比對，並提供 SHA-256 清單。
 * 新增文件需明確加入白名單，禁止直接把整個工作資料夾連同憑證或班級內容壓縮。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版新增已加入課程學生的抽籤名單來源。
 */
import { zipSync, unzipSync, strToU8 } from 'fflate';
import { createHash } from 'node:crypto';

// 只更新教材時保留既有附件，ZIP 內的看板版號與部署檔名維持不變。
export function teacherArchiveName(version, revision = 1) {
  if (!/^\d+\.\d+\.\d+$/.test(version) || !Number.isSafeInteger(revision) || revision < 1)
    throw Error('Invalid teacher package version or revision');
  return `MyPad-v${version}${revision === 1 ? '' : '-docs-r' + revision}.zip`;
}

// 只有白名單內的檔案可以分送；操作報告、本機憑證與真實課程資料不得進入部署包。
export const TEACHER_FILES = {
  'SDD-CLASSROOM-C.md': 'docs/SDD-CLASSROOM-C.md',
  'WORKSHOP-C.html': 'docs/WORKSHOP-C.html',
  'WORKSHOP-B.html': 'docs/WORKSHOP-B.html',
  'SDD-CLASSROOM-B01-B06.md': 'docs/SDD-CLASSROOM-B01-B06.md',
  'SDD-CLASSROOM-A01-A08.md': 'docs/SDD-CLASSROOM-A01-A08.md',
  'PPTXGENJS-LICENSE.txt': 'node_modules/pptxgenjs/LICENSE',
  'TEACHER-GUIDE.md': 'docs/TEACHER-GUIDE.md',
  'SDD-CLOUD-TOOLS.md': 'docs/SDD-CLOUD-TOOLS.md',
  'COPYRIGHT.md': 'COPYRIGHT.md',
  'docs/AI-ASSISTANT.md': 'docs/AI-ASSISTANT.md',
  'tools/mypad-mcp.mjs': 'tools/mypad-mcp.mjs',
  'SAFARI.md': 'docs/SAFARI.md',
  'MAP.md': 'docs/MAP.md',
  'BOARD-LAYOUTS.md': 'docs/BOARD-LAYOUTS.md',
  'BACKGROUND-GALLERY.md': 'docs/BACKGROUND-GALLERY.md',
  'POST-TIME.md': 'docs/POST-TIME.md',
  'SECTION-VISIBILITY.md': 'docs/SECTION-VISIBILITY.md',
  'TEACHER-HOME.md': 'docs/TEACHER-HOME.md',
  'START.html': 'dist/START.html',
  'INSTALL.html': 'dist/INSTALL.html',
  'Code.gs': 'dist/Code.gs',
  'Index.html': 'dist/Index.html',
  'appsscript.json': 'dist/appsscript.json',
  'PREVIEW.html': 'dist/PREVIEW.html',
  'README.txt': 'tools/TEACHER-README.txt',
  'BOARD-HEADER-BACKGROUND.md': 'docs/BOARD-HEADER-BACKGROUND.md',
  'PREVIEWS-ZOOM-QR.md': 'docs/PREVIEWS-ZOOM-QR.md',
  'LOTTERY-ROSTER.md': 'docs/LOTTERY-ROSTER.md',
  'VALIDATION.txt': 'tools/INSTALLER-VALIDATION.txt',
  'INSTALLER-REPORT.json': 'docs/installer-v0.2.144.json',
  'FUNCTIONAL-REVIEW.md': 'docs/FUNCTIONAL-REVIEW-2026-12-07.md',
  'FUNCTIONAL-REVIEW.json': 'docs/functional-review-2026-12-07.json',
  'INSTALL-TROUBLESHOOTING.md': 'docs/INSTALL-TROUBLESHOOTING.md',
  'GOOGLE-ONLY-ENTRY.md': 'docs/GOOGLE-ONLY-ENTRY.md',
  'WORD-CLOUD-RELIABILITY.md': 'docs/WORD-CLOUD-RELIABILITY.md',
  'WORD-CLOUD-TEST.json': 'docs/word-cloud-reliability-2026-12-07.json',
  'TEST-REPORT.txt': 'dist/TEST-REPORT.txt',
  'BACKGROUND-PHOTOS-CREDITS.txt': 'dist/BACKGROUND-PHOTOS-CREDITS.txt',
  'PDFJS-LICENSE.txt': 'dist/PDFJS-LICENSE.txt',
  'FORGE-LICENSE.txt': 'dist/FORGE-LICENSE.txt',
  'QRCODE-LICENSE.txt': 'dist/QRCODE-LICENSE.txt',
  'FFLATE-LICENSE.txt': 'dist/FFLATE-LICENSE.txt',
};
/**
 * teacherArchive：依白名單封裝教師 ZIP，重新解開比對每個檔案並附上 SHA-256。
 */
export function teacherArchive(version, files) {
  // 先比對輸入檔案集合，再檢查產出的壓縮檔。新增教師教材時，檔案清單和實際供應檔案的封裝流程必須一起更新。
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid release version');
  const expected = Object.keys(TEACHER_FILES).sort(),
    actual = Object.keys(files).sort();
  if (JSON.stringify(expected) !== JSON.stringify(actual))
    throw Error('Teacher release contains unexpected or missing files');
  const prefix = 'MyPad-v' + version + '/',
    entries = {},
    sums = [];
  for (const name of expected) {
    entries[prefix + name] = new Uint8Array(files[name]);
    sums.push(createHash('sha256').update(files[name]).digest('hex') + '  ' + name);
  }
  entries[prefix + 'SHA256SUMS.txt'] = strToU8(sums.join('\n') + '\n');
  const zip = zipSync(entries, { level: 6, mtime: new Date('2000-01-01T00:00:00Z') }),
    unpacked = unzipSync(zip);
  if (Object.keys(unpacked).length !== expected.length + 1)
    throw Error('Archive entry count mismatch');
  for (const [name, bytes] of Object.entries(entries))
    if (!Buffer.from(bytes).equals(Buffer.from(unpacked[name])))
      throw Error('Archive verification failed: ' + name);
  return zip;
}
