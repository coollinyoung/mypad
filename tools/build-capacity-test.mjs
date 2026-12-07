/**
 * 【繁體中文註解版】選用的容量測試工具建置
 * 為開發者組合虛擬使用者測試頁與測試服務；一般 build/package 不會把它當正式入口發布。
 * 僅能在明確安排的測試環境使用，完成後移除測試入口；不要在正式班級執行。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版以 v0.2.66 發行；純註解不改動執行行為。
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const out = new URL('../artifacts/capacity-reliability-250/', import.meta.url);
await mkdir(out, { recursive: true });
const code = await readFile(new URL('../dist/Code.gs', import.meta.url), 'utf8');
const server = await readFile(new URL('capacity-server.gs', import.meta.url), 'utf8');
const html = await readFile(new URL('capacity-reliability.html', import.meta.url), 'utf8');
const poll = (await readFile(new URL('../src/cloud-polling.js', import.meta.url), 'utf8')).replace(
  'export function',
  'function',
);
const page = html.replace('/* CAPACITY_POLLING_SOURCE */', poll);
const wrapper = `\nfunction doGet(e){if(e?.parameter?.capacity==='1'){capacityOwner_();return HtmlService.createHtmlOutput(${JSON.stringify(page)}.replace('__CAPACITY_CHILD__',JSON.stringify(e.parameter.child||''))).setTitle('MyPad 250-client capacity test').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);}return mypadProductionDoGet_(e);}\n`;
await writeFile(
  new URL('Code.gs', out),
  code.replace('function doGet(e)', 'function mypadProductionDoGet_(e)') + '\n' + server + wrapper,
);
await writeFile(new URL('ORIGINAL-Code.gs', out), code);
console.log('Created development-only capacity instrumentation; production version is unchanged.');
