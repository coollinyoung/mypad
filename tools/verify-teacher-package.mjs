/**
 * 發布前核對「實際要上傳的 ZIP」，而不是只檢查來源資料夾。
 * 白名單避免暫存憑證進包；逐檔 SHA-256 及 ZIP 摘要確認完整性。
 * 欄位名稱 clientSecret 可以出現在程式中，但真實密鑰值不能出現。
 */
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { unzipSync, strFromU8 } from 'fflate';
import { TEACHER_FILES, teacherArchiveName } from './teacher-package.mjs';

const root = new URL('../', import.meta.url);
const version = JSON.parse(await readFile(new URL('package.json', root), 'utf8')).version;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid package version');
const {documentationRevision} = JSON.parse(await readFile(new URL(`docs/installer-v${version}.json`, root), 'utf8'));
const archiveName = teacherArchiveName(version, documentationRevision);
const archive = new URL(`release/${archiveName}`, root);
const bytes = await readFile(archive);
const entries = unzipSync(bytes);
const prefix = `MyPad-v${version}/`;
const expected = [...Object.keys(TEACHER_FILES), 'SHA256SUMS.txt'].map((p) => prefix + p).sort();
if (JSON.stringify(Object.keys(entries).sort()) !== JSON.stringify(expected)) {
  throw Error('ZIP contains unexpected or missing files');
}
const digest = (data) => createHash('sha256').update(data).digest('hex');
const checksumLines = strFromU8(entries[prefix + 'SHA256SUMS.txt'])
  .trim()
  .split('\n');
const checked = new Set();
for (const line of checksumLines) {
  const match = /^([a-f0-9]{64})  (.+)$/.exec(line);
  if (!match || !Object.hasOwn(TEACHER_FILES, match[2]) || checked.has(match[2])) {
    throw Error('Invalid or duplicate package checksum entry');
  }
  if (digest(entries[prefix + match[2]]) !== match[1]) throw Error('Package checksum mismatch');
  checked.add(match[2]);
}
if (checked.size !== Object.keys(TEACHER_FILES).length) throw Error('Incomplete checksum list');
const zipHash = digest(bytes);
const checksum = (await readFile(new URL(archive.href + '.sha256'), 'utf8')).trim();
if (checksum !== `${zipHash}  ${archiveName}`) throw Error('ZIP checksum mismatch');

for (const [name, data] of Object.entries(entries)) {
  const text = strFromU8(data);
  if (/GOCSPX-[\w-]+|AIza[0-9A-Za-z_-]{20,}|ya29\.[\w.-]+|AKfycb[\w-]{20,}/.test(text)) {
    throw Error('Credential or live deployment pattern found in ' + name);
  }
}
const start = strFromU8(entries[prefix + 'START.html']);
if (!start.includes('<span class="version">v' + version + '</span>')) {
  throw Error('Installer display version does not match the teacher package');
}
if (/\/\*WIZARD_JS\*\/|\/\*WIZARD_CSS\*\/|__CODE__|__PAGE__|__MANIFEST__/.test(start)) {
  throw Error('Installer contains unresolved build placeholders');
}
const report = JSON.parse(strFromU8(entries[prefix + 'INSTALLER-REPORT.json']));
if (report.documentationRevision !== documentationRevision) throw Error('Teacher documentation revision mismatch');
// 測試轉接器只供限時負載測試；分送包不能包含其入口或測試身分產生器。
const productionCode = strFromU8(entries[prefix + 'Code.gs']);
// 正式 JSON 入口必須與受金鑰保護的 AI 模組相同，且不可有第二個 doPost。
const aiModule = (await readFile(new URL('src/ai.gs', root), 'utf8')).replaceAll('\r\n', '\n').trim();
if (
  !aiModule.includes('function doPost(e)') ||
  !aiModule.includes('MyPadCore.verifyAiKey(') ||
  !productionCode.replaceAll('\r\n', '\n').includes(aiModule) ||
  (productionCode.match(/\bfunction\s+doPost\s*\(/g) || []).length !== 1 ||
  /\bfunction\s+capacity\w+_\s*\(/.test(productionCode)
) {
  throw Error('Temporary capacity test entry must not ship');
}
const cloudReport = JSON.parse(strFromU8(entries[prefix + 'WORD-CLOUD-TEST.json']).replace(/^\uFEFF/, ''));
if (!cloudReport.answersComplete || !cloudReport.allStudentsConfirmed ||
    !cloudReport.deploymentCleanupVerified || cloudReport.realGoogleLogins !== 0 ||
    cloudReport.saveConfirmationFromRunStartMs?.maxMs !== 587843) {
  throw Error('Missing accurate virtual-student reliability evidence');
}
const manifest = JSON.parse(strFromU8(entries[prefix + 'appsscript.json']));
if (!manifest.oauthScopes.includes('https://www.googleapis.com/auth/script.scriptapp') ||
    !productionCode.includes('function flushWordCloudQueue_(')) {
  throw Error('Word-cloud background save worker or scope missing');
}
if (
  report.appVersion !== version ||
  report.automatedTests?.failed !== 0 ||
  report.automatedTests?.passed < 1
) {
  throw Error('Missing successful test report for this version');
}
console.log(
  JSON.stringify({
    version,
    files: expected.length,
    bytes: bytes.length,
    sha256: zipHash,
    passed: report.automatedTests.passed,
  }),
);
