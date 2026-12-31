/** 從同一教材來源建立兩版 HTML 與離線 ZIP；不讀取教師資料或登入憑證。 */
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {toolDownloadURL, zipURL} from '../workshop/workshop-share.mjs';
import { zipSync, unzipSync } from 'fflate';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
import { checkGuides } from '../cloud-installer/tools/check-guides.mjs';
checkGuides();
// 教材修訂可獨立於程式版號。核對下載網址時要同時確認教材修訂、目標 Release 及其附件名稱。
const documentation = JSON.parse(await readFile(path.join(root, 'workshop/documentation-release.json'), 'utf8'));
const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
if (documentation.cloudVersion !== version || !Number.isInteger(documentation.revision) || documentation.revision < 1 ||
    documentation.archive !== `MyPad-Workshop-v${version}-docs-r${documentation.revision}.zip`)
  throw Error('Update workshop/documentation-release.json for this release');
await mkdir(path.join(root, 'docs/cloud-installer'), { recursive: true });
await copyFile(path.join(root, 'cloud-installer/GUIDE.html'), path.join(root, 'docs/cloud-installer/index.html'));
execFileSync(process.execPath, ['workshop/build.mjs'], { cwd: root, stdio: 'inherit' });
const content = {};
// 只封裝公開文件；不遞迴打包原始碼、下載目錄、憑證或班級資料。
// 統一 LF，與 .gitattributes 的 GitHub 原文相同。
const textBytes = async file => new TextEncoder().encode((await readFile(path.join(root,file),'utf8')).replace(/\r\n/g,'\n'));
async function addMarkdown(directory) {
  for (const item of (await readdir(path.join(root,directory),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
    const file=directory+'/'+item.name;
    if(item.isDirectory() && !['downloads','install','updates','workshop','cloud-installer'].includes(item.name)) await addMarkdown(file);
    else if(item.isFile() && !/^(?:ai[-_]handoff|.*[-_]prompt[.])/i.test(item.name) && item.name.endsWith('.md')) content[file]=await textBytes(file);
  }
}
await addMarkdown('docs');
for (const file of ['docs/WORKSHOP-C.html','docs/WORKSHOP-B.html','docs/MyPad-Teacher-Workshop.pptx','docs/MyPad-AI-Lesson.html','docs/課例範例.json','docs/MyPad-AI-API.html', 'docs/MyPad-AI-API.pdf', 'docs/delivery/index.html', ...['pdf','html','txt','zip'].map(ext=>'docs/delivery/MyPad-20261216.'+ext)]) content[file]=await readFile(path.join(root,file));
content['tools/mypad-mcp.mjs'] = await textBytes('tools/mypad-mcp.mjs');
for(const file of ['README.md','COPYRIGHT.md','cloud-installer/README.md','cloud-installer/VALIDATION.md',
  'cloud-installer/GUIDE.html','docs/cloud-installer/index.html','docs/workshop/使用說明.txt',
  'workshop/documentation-release.json']) content[file]=await textBytes(file);
// 驗收及初次發布快照納入離線參考；發布後本包回讀校驗另存，不納入自身以避免雜湊循環。
for(const item of await readdir(path.join(root,'docs/releases')))
  if(item.endsWith('.json') && item !== (documentation.publicationReceipt || `cloud-installer-v${documentation.toolVersion}-publication.json`) && (!item.includes('-docs-r') || (item.startsWith('v'+version+'-docs-r') && Number(item.match(/-docs-r(\d+)-/)?.[1]) < documentation.revision))) content['docs/releases/'+item]=await textBytes('docs/releases/'+item);
for (const name of ['MyPad-workshop-blue.html', 'MyPad-workshop-green.html']) {
  const html = await textBytes('workshop/dist/' + name);
  await writeFile(path.join(root, 'docs/workshop', name), html);
  content[name] = html;
}
content['使用說明.txt'] = await textBytes('docs/workshop/使用說明.txt');
// 工具說明與公開網站共用來源；離線閱讀不需要登入或下載 Windows 執行檔。
for (const [source, target] of [
  ['cloud-installer/README.md', '使用說明.md'],
  ['cloud-installer/GUIDE.html', '使用說明.html'],
  ['cloud-installer/GUIDE.html', 'Cloud-Installer-Guide.html'],
  ['cloud-installer/VALIDATION.md', 'Cloud-Installer-Validation.md'],
]) content[target] = await textBytes(source);
const previousPrefix = 'docs/releases/v' + version + '-docs-r' + (documentation.revision - 1);
const previousReceipt = ['-publication.json','-handoff.json'].map(suffix=>previousPrefix+suffix).find(file=>content[file]);
const previousReceiptLink = content[previousReceipt]
  ? '<li><a href="' + previousReceipt + '">文件修訂 ' + (documentation.revision - 1) + ' 公開下載驗收紀錄</a></li>'
  : '';
content['START.html']=new TextEncoder().encode(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MyPad 完整離線說明包</title><style>body{margin:0;background:#f3f6fa;color:#193f60;font:18px/1.8 "Microsoft JhengHei",sans-serif}main{max-width:900px;margin:55px auto;padding:32px;background:white;border-radius:20px}h1{font-size:32px}a{color:#285fad}li{margin:8px 0}.note{padding:16px;background:#edf3fa;border-left:4px solid #285fad}footer{margin-top:32px;font-size:14px}@media(max-width:650px){main{margin:0;padding:24px}}</style><main><p>雲端 v${version} ／ 文件修訂 ${documentation.revision} ／ ${documentation.date}</p><h1>MyPad 完整離線說明包</h1><div class="note"><strong>播放研習簡報</strong>　<a href="MyPad-workshop-blue.html#slide-1">藍白版</a>　<a href="MyPad-workshop-green.html#slide-1">墨綠版</a><br><a href="MyPad-workshop-blue.html#slide-6">選擇安裝方式</a>　<a href="MyPad-workshop-green.html#slide-86">安裝與更新教學</a><br>連線下載　<a href="${toolDownloadURL}">Windows 安裝程式</a>　<a href="${zipURL}">教師手動部署包</a></div><p>完整解壓縮後，從下方開啟教學。HTML 可直接閱讀，Markdown 文件可用文字編輯器開啟。</p><ul><li>Windows 雲端工具 ${documentation.toolVersion}　<a href="使用說明.html">使用說明 HTML</a> · <a href="使用說明.md">使用說明 Markdown</a></li><li><a href="docs/SAFARI.md">iPad 和 MacBook 上課說明</a> · <a href="docs/delivery/index.html">四版本最終交付清單</a></li>${previousReceiptLink}<li><a href="MyPad-workshop-blue.html#slide-103">第 103 頁　功能表圖示對齊與班級 QR 碼</a> · <a href="MyPad-workshop-green.html#slide-103">墨綠版示範</a></li><li><a href="MyPad-workshop-blue.html#slide-102">第 102 頁　AI 助教與批次發文</a> · <a href="docs/AI-ASSISTANT.md">操作與 API 教學</a></li><li><a href="MyPad-workshop-blue.html#slide-47">第 47 頁登入後選課</a> · <a href="MyPad-workshop-green.html#slide-49">第 49 頁加入課程</a></li><li><a href="MyPad-workshop-blue.html#slide-89">第 89 頁登入取消與重試</a> · <a href="MyPad-workshop-green.html#slide-92">第 92 頁線上更新</a></li><li><a href="docs/ONLINE-UPDATES.md">工具更新說明</a> · <a href="docs/releases/cloud-installer-v${documentation.toolVersion}-acceptance.md">本次實測</a></li><li><a href="MyPad-workshop-blue.html#slide-101">第 101 頁地圖貼文</a> · <a href="docs/MAP.md">地圖操作及圖資說明</a></li><li><a href="docs/BOARD-LAYOUTS.md">五種版面與班級 QR 碼</a></li><li><a href="MyPad-workshop-blue.html#slide-49">藍白版簡報：學生從首頁加入課程</a></li><li><a href="MyPad-workshop-green.html#slide-49">墨綠版簡報：相同教學內容</a></li><li><a href="Cloud-Installer-Guide.html#student-home">安裝與學生加入圖文說明</a></li><li><a href="docs/SECTION-VISIBILITY.md">欄位顯示設定</a> · <a href="MyPad-workshop-blue.html#slide-96">第 96 頁教學</a></li><li><a href="docs/BOARD-HEADER-BACKGROUND.md">v0.2.77 標題與底列透明修正</a></li><li><a href="docs/DEPLOYMENT.md">安裝與升級原文</a></li><li><a href="docs/TEACHER-HOME.md">師生首頁操作</a></li><li><a href="docs/releases/v0.2.76-student-live.md">2026-12-11 真人帳號驗收</a></li><li><a href="docs/FINAL-DELIVERY.md">最終交付清單</a></li><li><a href="README.md">GitHub README 原文</a></li><li><a href="使用說明.txt">使用說明與截圖來源</a></li><li><a href="OFFLINE-MANIFEST.json">逐檔 SHA-256 清單</a></li></ul><p class="note">Windows 工具 ${documentation.toolVersion} 沿用原看板與資料。歷史 v0.2.76 學生首頁加入已完成成人 Google 帳號的師生角色驗收；實際在學學生、手機跨裝置與 250 人負載未在本次驗收。ilovecoollin 測試維持刪除／停止。</p><p>本包包含公開文件，沒有安裝 EXE、OAuth JSON 或課程資料。Google 操作、外部連結及程式下載需要網路。</p><footer>MyPad由板橋國小 楊凱文製作<br><a href="mailto:coollinyoung@gmail.com">Email:coollinyoung@gmail.com</a></footer></main></html>`);
const manifest={schema:1,...documentation,files:Object.entries(content).sort(([a],[b])=>a.localeCompare(b)).map(([name,bytes])=>({name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}))};
content['OFFLINE-MANIFEST.json']=new TextEncoder().encode(JSON.stringify(manifest,null,2)+'\n');
const zip = zipSync(content, { level: 9, mtime: new Date('2000-01-01T00:00:00Z') }),
  unpacked = unzipSync(zip);
for (const [name, bytes] of Object.entries(content))
  if (!Buffer.from(bytes).equals(Buffer.from(unpacked[name])))
    throw Error('Workshop archive mismatch: ' + name);
const name = documentation.archive;
await mkdir(path.join(root, 'docs/downloads'), { recursive: true });
await writeFile(path.join(root, 'docs/downloads', name), zip);
await writeFile(
  path.join(root, 'docs/downloads', name + '.sha256'),
  createHash('sha256').update(zip).digest('hex') + '  ' + name + '\n',
);
// 保留 Pages 舊書籤的可更新別名；Release 同名舊附件不覆蓋。
const alias='MyPad-Teacher-Workshop-RealScreenshots.zip';
await writeFile(path.join(root,'docs/downloads',alias),zip);
await writeFile(path.join(root,'docs/downloads',alias+'.sha256'),createHash('sha256').update(zip).digest('hex')+'  '+alias+'\n');
console.log(
  JSON.stringify({
    archive: name,
    fileCount: Object.keys(content).length,
    bytes: zip.length,
    sha256: createHash('sha256').update(zip).digest('hex'),
  }),
);
