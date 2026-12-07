/**
 * 【繁體中文註解版】本機靜態預覽伺服器
 * 提供建置完成的示範頁與安裝精靈，讓開發者先檢查畫面。
 * 預覽服務不是正式 MyPad 後端；正式教師資料仍需要自己的 Google 部署。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版以 v0.2.66 發行；純註解不改動執行行為。
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../dist');
const files = new Map([
  ['/', 'PREVIEW.html'],
  ['/PREVIEW.html', 'PREVIEW.html'],
  ['/START.html', 'START.html'],
  ['/INSTALL.html', 'INSTALL.html'],
  ['/Code.gs', 'Code.gs'],
  ['/appsscript.json', 'appsscript.json'],
]);
const server = http.createServer(async (req, res) => {
  const name = files.get(new URL(req.url, 'http://localhost').pathname);
  if (!name) {
    res.writeHead(404);
    return res.end('Not found');
  }
  try {
    const body = await readFile(path.join(root, name));
    res.writeHead(200, {
      'Content-Type': name.endsWith('.html')
        ? 'text/html; charset=utf-8'
        : 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(body);
  } catch {
    res.writeHead(500);
    res.end('Run npm run build first.');
  }
});
const port = Number(process.env.MYPAD_PREVIEW_PORT || 4173);
server.listen(port, '127.0.0.1', () =>
  console.log(
    'MyPad preview: http://127.0.0.1:' + port + ' — demonstration only; no Google connection.',
  ),
);
