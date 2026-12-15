/* =====================================================================
   MIGLIORA FOTO – I Vini di Nick
   Elabora tutte le foto di img/vini/ e le salva in img/vini-ottimizzate/
   pronte per Supabase Storage:
     • formato uniforme 960×1280 (3:4) WebP: nitide anche sugli schermi dei telefoni
       (in img/vini/ quasi tutte le bottiglie sono foto reali dei negozi online, scontornate e messe
        sullo sfondo di pietra; le altre sono gli originali ingranditi con Real-ESRGAN)
     • luminosità e contrasto leggermente aumentati
     • nitidezza leggera
     • metadati rimossi (EXIF, GPS, profili inutili)
   Uso:  npm install   poi   npm run foto
   Le foto originali NON vengono toccate.
   ===================================================================== */

import sharp from 'sharp';
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGINE = path.join(RADICE, 'img', 'vini');
const DESTINAZIONE = path.join(RADICE, 'img', 'vini-ottimizzate');

const LARGHEZZA = 960;
const ALTEZZA = 1280;
const QUALITA = 82;
const ESTENSIONI = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif', '.tif', '.tiff']);

// Contrasto: y = a·x + b, con b che mantiene fisso il grigio medio (128)
const CONTRASTO = 1.06;

async function elabora(file) {
  const ingresso = path.join(ORIGINE, file);
  const uscita = path.join(DESTINAZIONE, path.parse(file).name + '.webp');

  const info = await sharp(ingresso)
    .rotate()                                   // raddrizza secondo l'EXIF, poi l'EXIF sparisce
    .resize(LARGHEZZA, ALTEZZA, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.03, saturation: 1.04 })
    .linear(CONTRASTO, 128 * (1 - CONTRASTO))
    .sharpen({ sigma: 0.5, m1: 0.3, m2: 0.8 })   // leggera: gli originali sono già nitidi
    .toColourspace('srgb')
    .webp({ quality: QUALITA, effort: 6, smartSubsample: true })
    .toFile(uscita);                            // senza .withMetadata(): metadati rimossi

  const prima = (await stat(ingresso)).size;
  return { file, prima, dopo: info.size };
}

async function main() {
  await mkdir(DESTINAZIONE, { recursive: true });
  const file = (await readdir(ORIGINE)).filter(f => ESTENSIONI.has(path.extname(f).toLowerCase())).sort();
  if (!file.length) {
    console.log('Nessuna foto trovata in', ORIGINE);
    return;
  }

  console.log(`Elaboro ${file.length} foto → ${path.relative(RADICE, DESTINAZIONE)}/\n`);
  let errori = 0, totPrima = 0, totDopo = 0;
  for (const f of file) {
    try {
      const r = await elabora(f);
      totPrima += r.prima; totDopo += r.dopo;
      console.log(`  ✓ ${f.padEnd(34)} ${kb(r.prima).padStart(7)} → ${kb(r.dopo).padStart(7)}`);
    } catch (e) {
      errori++;
      console.error(`  ✗ ${f}: ${e.message}`);
    }
  }
  console.log(`\nFatto: ${file.length - errori} ok, ${errori} errori · ${kb(totPrima)} → ${kb(totDopo)}`);
  if (errori) process.exitCode = 1;
}

const kb = n => (n / 1024).toFixed(1) + ' KB';

main();
