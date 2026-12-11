/* =====================================================================
   PREPARA LA PUBBLICAZIONE – I Vini di Nick
   ---------------------------------------------------------------------
   Copia in dist/ SOLO i file del sito pubblico (pagine, css, js, immagini),
   lasciando fuori script, database, node_modules, .env e documentazione.
   dist/ è la cartella che viene caricata su Cloudflare Pages.

   Uso:   npm run pubblica      (prepara dist/ e la carica su Cloudflare)
          npm run dist          (prepara soltanto dist/)
   ===================================================================== */

import { cp, rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(RADICE, 'dist');

// Cartelle di img/ che NON vanno online (foto intermedie, già su Supabase Storage)
const ESCLUSE = new Set(['vini-ottimizzate']);

// Content-Security-Policy: da dove il browser può caricare script, stili, font, immagini
// e a chi può collegarsi. Gli script scritti dentro le pagine sono ammessi solo tramite
// la loro impronta (sha256), calcolata qui sotto: se ne cambi uno, basta rilanciare.
const csp = hashScript => [
  "default-src 'self'",
  `script-src 'self' ${hashScript.map(h => `'sha256-${h}'`).join(' ')} https://cdn.jsdelivr.net`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
  "font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https://*.supabase.co",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

// Intestazioni HTTP di Cloudflare Pages (/admin = indirizzo "pulito" di admin.html)
const headers = hashScript => `/*
  Content-Security-Policy: ${csp(hashScript)}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin

/admin
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store

/admin.html
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store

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
  // impronte degli script scritti dentro le pagine (per la CSP)
  const impronte = new Set();
  for (const p of pagine) {
    for (const [, codice] of (await readFile(path.join(RADICE, p), 'utf8')).matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      impronte.add(createHash('sha256').update(codice).digest('base64'));
    }
  }
  await writeFile(path.join(DIST, '_headers'), headers([...impronte]), 'utf8');

  console.log(`✓ dist/ pronta: ${pagine.length} pagine + css, js, img (${[...ESCLUSE].join(', ')} esclusa)`);
}

main().catch(e => { console.error('✗', e.message); process.exit(1); });
