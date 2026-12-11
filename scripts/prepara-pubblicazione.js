/* =====================================================================
   PREPARA LA PUBBLICAZIONE – I Vini di Nick
   ---------------------------------------------------------------------
   Copia in dist/ SOLO i file del sito pubblico (pagine, css, js, immagini),
   lasciando fuori script, database, node_modules, .env e documentazione.
   dist/ è la cartella che viene caricata su Cloudflare Pages.

   Uso:   npm run pubblica      (prepara dist/ e la carica su Cloudflare)
          npm run dist          (prepara soltanto dist/)
   ===================================================================== */

import { cp, rm, mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(RADICE, 'dist');

// Cartelle di img/ che NON vanno online (foto intermedie, già su Supabase Storage)
const ESCLUSE = new Set(['vini-ottimizzate']);

// Intestazioni HTTP di Cloudflare Pages
const HEADERS = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/admin.html
  X-Robots-Tag: noindex, nofollow
  X-Frame-Options: DENY

/img/*
  Cache-Control: public, max-age=86400
`;

async function main() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const pagine = (await readdir(RADICE)).filter(f => f.endsWith('.html'));
  for (const p of pagine) await cp(path.join(RADICE, p), path.join(DIST, p));
  await cp(path.join(RADICE, 'css'), path.join(DIST, 'css'), { recursive: true });
  await cp(path.join(RADICE, 'js'), path.join(DIST, 'js'), { recursive: true });
  await cp(path.join(RADICE, 'img'), path.join(DIST, 'img'), {
    recursive: true,
    filter: src => !ESCLUSE.has(path.relative(path.join(RADICE, 'img'), src).split(path.sep)[0]),
  });
  await writeFile(path.join(DIST, '_headers'), HEADERS, 'utf8');

  console.log(`✓ dist/ pronta: ${pagine.length} pagine + css, js, img (${[...ESCLUSE].join(', ')} esclusa)`);
}

main().catch(e => { console.error('✗', e.message); process.exit(1); });
