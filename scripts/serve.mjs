import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { ROOT } from './lib/data.mjs';
// BASE_PATH=/historyofart で build したときは、同じ値を付けて起動する
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (BASE) { if (p !== BASE && !p.startsWith(BASE + '/')) { r.writeHead(302, { location: BASE + '/' }); return r.end(); } p = p.slice(BASE.length) || '/'; }
  if (p.endsWith('/')) p += 'index.html';
  const f = join(ROOT, 'dist', p);
  if (!f.startsWith(join(ROOT, 'dist')) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end('not found'); }
  r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(process.env.PORT || 8080, () => console.log('http://localhost:' + (process.env.PORT || 8080) + BASE + '/'));
