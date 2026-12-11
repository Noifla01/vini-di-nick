/* =====================================================================
   SERVER LOCALE – I Vini di Nick
   Serve il sito su http://localhost:5500 per provarlo con Supabase in
   Docker (npx supabase start). Nessuna dipendenza.
   Uso:  npm run sito      (Ctrl+C per fermarlo)
   ===================================================================== */

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORTA = Number(process.env.PORT) || 5500;
const TIPI = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.json': 'application/json', '.md': 'text/plain; charset=utf-8', '.ico': 'image/x-icon',
};
// File che non devono mai uscire, nemmeno in locale
const VIETATI = /(^|[\\/])(\.env|\.git|node_modules|supabase[\\/]\.temp)([\\/]|$)/;

http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    let file = path.join(RADICE, decodeURIComponent(pathname));
    if (!file.startsWith(RADICE) || VIETATI.test(path.relative(RADICE, file))) throw 404;
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    await stat(file);
    res.writeHead(200, { 'content-type': TIPI[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('404 – pagina non trovata');
  }
}).listen(PORTA, () => {
  console.log(`Sito:   http://localhost:${PORTA}/`);
  console.log(`Admin:  http://localhost:${PORTA}/admin.html`);
  console.log('Studio: http://127.0.0.1:54323/   (Supabase in Docker)');
});
