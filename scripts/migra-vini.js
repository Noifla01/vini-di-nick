/* =====================================================================
   MIGRAZIONE UNA-TANTUM – da js/vini.js a Supabase
   ---------------------------------------------------------------------
   Cosa fa:
     • legge i vini di js/vini.js
     • uniforma la regione "Trentino" → "Trentino-Alto Adige"
     • converte categorie (rosso → rossi, …) e badge (→ colonne booleane)
     • ignora completamente il vecchio campo "abbinamenti" (e prezzoCalice)
     • aggiunge le schede dettagliate di js/schede.js
     • crea le fasce al calice (CALICI di js/vini.js) senza toccare prezzi già cambiati
     • carica le foto con il calice di img/vini-calice/ (npm run foto:calice)

   Due modalità:
   1) npm run migra          (CONSIGLIATA)
        carica le foto di img/vini-ottimizzate/ nel bucket "vini-img"
        e inserisce/aggiorna i vini nel database.
        Serve il file .env con SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
        (vedi .env.example). Si può rilanciare: aggiorna, non duplica.

   2) npm run migra:sql      (senza chiavi)
        genera supabase/seed.sql da incollare nell'SQL Editor.
        Le foto restano quelle pubblicate sul sito (img/vini/…).
   ===================================================================== */

import { readFile, readdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUCKET = 'vini-img';
const CARTELLA_BUCKET = 'migrazione';

const CATEGORIE = { bianco: 'bianchi', rosso: 'rossi', bollicine: 'bollicine', rosato: 'rosati' };
const REGIONI = { 'Trentino': 'Trentino-Alto Adige' };

/* ---------- Lettura e conversione ---------- */
// Fasce al calice dichiarate in js/vini.js (const CALICI)
async function leggiCalici() {
  const sorgente = await readFile(path.join(RADICE, 'js', 'vini.js'), 'utf8');
  return new Function(`${sorgente}\n;return typeof CALICI === 'undefined' ? [] : CALICI;`)();
}

async function leggiViniLocali() {
  const sorgente = await readFile(path.join(RADICE, 'js', 'vini.js'), 'utf8');
  // vini.js è un file del progetto che dichiara "const VINI = [...]"
  const VINI = new Function(`${sorgente}\n;return VINI;`)();
  if (!Array.isArray(VINI)) throw new Error('js/vini.js non contiene l\'array VINI');
  return VINI;
}

// Schede dettagliate (js/schede.js): oggetto SCHEDE con chiave = id del vino
async function leggiSchede() {
  const sorgente = await readFile(path.join(RADICE, 'js', 'schede.js'), 'utf8');
  return new Function(`${sorgente}\n;return SCHEDE;`)() || {};
}

const CAMPI_SCHEDA = ['denominazione', 'gradazione', 'affinamento', 'temperatura', 'scheda'];

function converti(vini, schede = {}) {
  const contatori = {};
  return vini.map(v => {
    const categoria = CATEGORIE[v.categoria];
    if (!categoria) throw new Error(`Categoria sconosciuta "${v.categoria}" nel vino ${v.id}`);
    contatori[categoria] = (contatori[categoria] || 0) + 1;
    const badge = new Set(v.badge || []);
    const regione = (v.regione || '').trim();
    return {
      slug: v.id,
      nome: (v.nome || '').trim(),
      cantina: (v.cantina || '').trim(),
      categoria,
      regione: REGIONI[regione] || regione,
      vitigni: (v.vitigni || '').trim(),
      annata: String(v.annata ?? '').trim(),
      prezzo: Number(v.prezzo) || 0,
      descrizione: (v.descrizione || '').trim(),
      calice: v.calice || null,
      ...Object.fromEntries(CAMPI_SCHEDA.map(c => [c, String(schede[v.id]?.[c] ?? '').trim()])),
      immagine_url: v.immagine || null,          // sostituito con l'URL di Storage in modalità 1
      disponibile: v.disponibile !== false,
      badge_casa: badge.has('casa'),
      badge_bio: badge.has('bio'),
      badge_novita: badge.has('novita'),
      badge_consigliato: badge.has('consigliato'),
      ordine: contatori[categoria] * 10,         // mantiene l'ordine attuale del file
    };
  });
}

/* ---------- Modalità 2: seed.sql ---------- */
const sql = v => v === null || v === undefined ? 'null'
  : typeof v === 'number' || typeof v === 'boolean' ? String(v)
  : `'${String(v).replace(/'/g, "''")}'`;

async function generaSql(righe, calici) {
  const colonne = Object.keys(righe[0]);
  const aggiorna = colonne.filter(c => c !== 'slug').map(c => `  ${c} = excluded.${c}`).join(',\n');
  const valori = righe.map(r => `  (${colonne.map(c => sql(r[c])).join(', ')})`).join(',\n');
  const testo = `-- Generato da scripts/migra-vini.js il ${new Date().toISOString().slice(0, 10)}
-- ${righe.length} vini. Incolla in Supabase → SQL Editor → Run (dopo la migrazione dello schema).
-- Rieseguibile: aggiorna i vini già presenti (stesso slug) invece di duplicarli.

-- Fasce al calice (se esistono già, i prezzi non vengono toccati)
insert into public.calici (id, nome, prezzo, ordine)
values
${calici.map(c => `  (${sql(c.id)}, ${sql(c.nome)}, ${Number(c.prezzo)}, ${Number(c.ordine) || 0})`).join(',\n')}
on conflict (id) do nothing;

insert into public.vini (${colonne.join(', ')})
values
${valori}
on conflict (slug) do update set
${aggiorna};
`;
  const file = path.join(RADICE, 'supabase', 'seed.sql');
  await writeFile(file, testo, 'utf8');
  console.log(`✓ Creato ${path.relative(RADICE, file)} con ${righe.length} vini.`);
}

/* ---------- Modalità 1: upload diretto ---------- */
async function esiste(p) { try { await access(p); return true; } catch { return false; } }

async function caricaSuSupabase(righe, calici) {
  const fileEnv = path.join(RADICE, '.env');
  if (await esiste(fileEnv)) process.loadEnvFile(fileEnv);
  // --cloud → progetto Supabase online (SUPABASE_URL_CLOUD / SUPABASE_SECRET_KEY_CLOUD in .env)
  const cloud = process.argv.includes('--cloud');
  const url = cloud ? process.env.SUPABASE_URL_CLOUD : process.env.SUPABASE_URL;
  const chiave = cloud ? process.env.SUPABASE_SECRET_KEY_CLOUD : process.env.SUPABASE_SERVICE_ROLE_KEY;
  console.log(`→ Destinazione: ${cloud ? 'Supabase cloud' : 'Supabase locale'} (${url})`);
  if (!url || !chiave) {
    console.error('✗ Mancano SUPABASE_URL e/o SUPABASE_SERVICE_ROLE_KEY.\n' +
      '  Copia .env.example in .env e compilalo (vedi GUIDA-SUPABASE.md),\n' +
      '  oppure usa "npm run migra:sql" per generare solo supabase/seed.sql.');
    process.exit(1);
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, chiave, { auth: { persistSession: false, autoRefreshToken: false } });

  // 0. Fasce al calice: crea quelle mancanti, non tocca i prezzi già cambiati dal pannello
  if (calici.length) {
    const { error } = await supabase.from('calici').upsert(calici, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`Fasce al calice: ${error.message}`);
  }

  // 1. Foto: con il calice per i vini al calice (img/vini-calice/), altrimenti ottimizzate, poi originali
  const cartellaOttimizzate = path.join(RADICE, 'img', 'vini-ottimizzate');
  const ottimizzate = (await esiste(cartellaOttimizzate)) ? new Set(await readdir(cartellaOttimizzate)) : new Set();
  if (!ottimizzate.size) console.warn('! img/vini-ottimizzate/ è vuota: carico le foto originali (lancia prima "npm run foto").');

  const caricate = new Map(); // percorso locale → URL pubblico (le foto condivise si caricano una volta)
  for (const r of righe) {
    if (!r.immagine_url || caricate.has(r.immagine_url)) continue;
    const nome = path.basename(r.immagine_url).replace(/\.[^.]+$/, '') + '.webp';
    const conCalice = r.immagine_url.includes('vini-calice') && (await esiste(path.join(RADICE, r.immagine_url)));
    const locale = conCalice ? path.join(RADICE, r.immagine_url)
      : ottimizzate.has(nome) ? path.join(cartellaOttimizzate, nome) : path.join(RADICE, 'img', 'vini', nome);
    if (!(await esiste(locale))) {
      console.warn(`! Foto mancante per ${r.slug}: ${r.immagine_url} (il vino resta senza foto)`);
      caricate.set(r.immagine_url, null);
      continue;
    }
    // Nel nome c'è un'impronta del contenuto: se la foto cambia cambia anche l'indirizzo,
    // così telefoni e browser non mostrano mai la versione vecchia dalla cache
    const dati = await readFile(locale);
    const impronta = createHash('sha1').update(dati).digest('hex').slice(0, 8);
    const cartella = conCalice ? 'calice' : CARTELLA_BUCKET;
    const destinazione = `${cartella}/${nome.replace(/\.webp$/, '')}-${impronta}.webp`;
    const tipo = locale.endsWith('.webp') ? 'image/webp' : locale.match(/\.png$/i) ? 'image/png' : 'image/jpeg';
    const { error } = await supabase.storage.from(BUCKET)
      .upload(destinazione, dati, { contentType: tipo, upsert: true, cacheControl: '31536000' });
    if (error) throw new Error(`Upload ${nome}: ${error.message}`);
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(destinazione);
    caricate.set(r.immagine_url, data.publicUrl);
    console.log(`  ↑ ${destinazione}`);
  }
  righe.forEach(r => { if (r.immagine_url) r.immagine_url = caricate.get(r.immagine_url) ?? null; });

  // 2. Vini: upsert sullo slug (rilanciabile senza doppioni)
  const { data, error } = await supabase.from('vini').upsert(righe, { onConflict: 'slug' }).select('id');
  if (error) throw new Error(`Inserimento vini: ${error.message}`);
  console.log(`\n✓ ${caricate.size} foto caricate, ${data.length} vini inseriti/aggiornati su Supabase.`);

  // 3. Pulizia: nelle cartelle gestite da questo script toglie le foto che nessun vino usa più
  //    (la cartella "vini/" delle foto caricate dal pannello non viene toccata)
  const { data: tutti, error: e2 } = await supabase.from('vini').select('immagine_url');
  if (e2) throw new Error(`Lettura vini: ${e2.message}`);
  const usate = new Set(tutti.map(v => v.immagine_url).filter(Boolean)
    .map(u => decodeURIComponent(u.split(`/${BUCKET}/`)[1] || '').split('?')[0]));
  let tolte = 0;
  for (const cartella of [CARTELLA_BUCKET, 'calice']) {
    const { data: file } = await supabase.storage.from(BUCKET).list(cartella, { limit: 1000 });
    const orfane = (file || []).map(f => `${cartella}/${f.name}`).filter(p => !usate.has(p));
    if (orfane.length) {
      const { error } = await supabase.storage.from(BUCKET).remove(orfane);
      if (error) throw new Error(`Pulizia foto: ${error.message}`);
      tolte += orfane.length;
    }
  }
  if (tolte) console.log(`✓ ${tolte} foto vecchie tolte dallo Storage.`);
}

/* ---------- Avvio ---------- */
async function main() {
  const righe = converti(await leggiViniLocali(), await leggiSchede());
  const calici = await leggiCalici();
  const perCategoria = righe.reduce((a, r) => ({ ...a, [r.categoria]: (a[r.categoria] || 0) + 1 }), {});
  const trentino = righe.filter(r => r.regione === 'Trentino-Alto Adige').length;
  console.log(`Letti ${righe.length} vini:`, perCategoria, `· Trentino-Alto Adige: ${trentino}\n`);

  if (process.argv.includes('--solo-sql')) await generaSql(righe, calici);
  else await caricaSuSupabase(righe, calici);
}

main().catch(e => { console.error('✗', e.message); process.exit(1); });
