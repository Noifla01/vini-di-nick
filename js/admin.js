/* =====================================================================
   I VINI DI NICK – Pannello di gestione (admin.html)
   1. Avvio Supabase e utility
   2. Viste e autenticazione (login / logout)
   3. Caricamento e lista vini (filtri, interruttore disponibilità)
   4. Foto: compressione lato client, upload, pulizia Storage
   5. Modale aggiungi / modifica
   6. Eliminazione
   La sicurezza vera è nel database (RLS in supabase/migrations/):
   senza login nessuno può scrivere, anche conoscendo questa pagina.
   ===================================================================== */

// versione bloccata: un aggiornamento della libreria non arriva nel pannello senza che lo decidiamo noi
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';

/* ---------- 1. Avvio e utility ---------- */
const cfg = window.SUPABASE_CONFIG || {};
const CONFIGURATO = Boolean(cfg.url && cfg.anonKey);
const BUCKET = cfg.bucket || 'vini-img';
const supabase = CONFIGURATO ? createClient(cfg.url, cfg.anonKey) : null;

const CATEGORIE = { rossi: 'Rossi', bianchi: 'Bianchi', bollicine: 'Bollicine', rosati: 'Rosati' };
const ORDINE_CAT = Object.keys(CATEGORIE);
const BADGE = ['badge_casa', 'badge_bio', 'badge_novita', 'badge_consigliato'];
const FOTO_L = 960, FOTO_A = 1280;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const euro = n => '€ ' + Number(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const slugify = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'vino';

const stato = {
  vini: [],
  calici: [],           // fasce al calice (tabella "calici")
  filtro: { q: '', cat: '', disp: '' },
  inModifica: null,     // vino aperto nel modale (null = nuovo)
  fotoNuova: null,      // Blob compresso pronto per l'upload
  fotoRimossa: false,
  anteprimaUrl: null,
  daEliminare: null,
};

const modaleVino = new bootstrap.Modal($('modale-vino'));
const modaleElimina = new bootstrap.Modal($('modale-elimina'));
const modaleCalici = new bootstrap.Modal($('modale-calici'));
const toast = bootstrap.Toast.getOrCreateInstance($('toast'));

function avviso(testo, errore = false) {
  $('toast-testo').textContent = testo;
  $('toast').classList.toggle('toast-errore', errore);
  toast.show();
}

// Traduce gli errori più comuni di Supabase in messaggi comprensibili
function messaggioErrore(e) {
  const m = String(e?.message || e || '');
  if (/invalid login credentials/i.test(m)) return 'Email o password non corretti.';
  if (/email not confirmed/i.test(m)) return 'Email non confermata: conferma l\'utente da Supabase.';
  if (/jwt|session|token/i.test(m)) return 'Sessione scaduta: esci e rientra.';
  if (/row-level security|permission|not allowed|unauthorized/i.test(m)) return 'Permesso negato: rientra con l\'account di gestione.';
  if (/failed to fetch|network/i.test(m)) return 'Connessione assente. Riprova tra poco.';
  if (/payload too large|exceeded the maximum/i.test(m)) return 'La foto è troppo pesante.';
  return 'Errore: ' + m;
}

/* ---------- 2. Viste e autenticazione ---------- */
function mostra(vista) {
  for (const v of ['vista-avvio', 'vista-login', 'vista-dashboard']) $(v).hidden = v !== vista;
  $('btn-logout').hidden = vista !== 'vista-dashboard';
}

let entrato = false;

async function entra() {
  if (entrato) return;
  entrato = true;
  mostra('vista-dashboard');
  await caricaCalici();
  await caricaVini();
}

function esci() {
  entrato = false;
  stato.vini = [];
  $('admin-lista').innerHTML = '';
  $('form-login').reset();
  mostra('vista-login');
}

$('form-login').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('login-email').value.trim();
  const password = $('login-password').value;
  const errore = $('errore-login');
  errore.hidden = true;
  if (!email || !password) {
    errore.textContent = 'Inserisci email e password.';
    errore.hidden = false;
    return;
  }
  const btn = $('btn-login');
  btn.disabled = true; btn.textContent = 'Accesso…';
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  btn.disabled = false; btn.textContent = 'Entra';
  if (error) {
    errore.textContent = messaggioErrore(error);
    errore.hidden = false;
    $('login-password').select();
  }
  // in caso di successo ci pensa onAuthStateChange
});

$('mostra-password').addEventListener('click', e => {
  const campo = $('login-password');
  const visibile = campo.type === 'password';
  campo.type = visibile ? 'text' : 'password';
  e.currentTarget.setAttribute('aria-pressed', String(visibile));
  e.currentTarget.setAttribute('aria-label', visibile ? 'Nascondi password' : 'Mostra password');
  e.currentTarget.querySelector('i').className = visibile ? 'bi bi-eye-slash' : 'bi bi-eye';
});

$('btn-logout').addEventListener('click', async () => {
  await supabase.auth.signOut();
});

/* ---------- 3. Caricamento e lista ---------- */
async function caricaVini() {
  const lista = $('admin-lista');
  lista.setAttribute('aria-busy', 'true');
  lista.innerHTML = '<li class="caricamento">Caricamento dei vini…</li>';
  const { data, error } = await supabase.from('vini').select('*')
    .order('ordine', { ascending: true }).order('nome', { ascending: true });
  lista.removeAttribute('aria-busy');
  if (error) {
    lista.innerHTML = `<li class="nessun-risultato">${esc(messaggioErrore(error))}</li>`;
    return;
  }
  stato.vini = data;
  aggiornaRegioni();
  disegnaLista();
}

/* ---------- Fasce al calice ---------- */
const prezzoCalice = n => '€ ' + Number(n).toLocaleString('it-IT', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 });
const fascia = id => stato.calici.find(c => c.id === id);

async function caricaCalici() {
  const { data, error } = await supabase.from('calici').select('*').order('ordine').order('nome');
  stato.calici = error ? [] : data;          // se la tabella manca, il resto del pannello funziona
  if (error) console.warn('Fasce al calice non disponibili:', error.message);
  riempiSelectCalici();
}

function riempiSelectCalici() {
  const sel = $('vino-calice');
  const val = sel.value;
  sel.innerHTML = '<option value="">Non servito al calice</option>' + stato.calici
    .map(c => `<option value="${esc(c.id)}">${esc(c.nome)} · ${prezzoCalice(c.prezzo)}</option>`).join('');
  sel.value = stato.calici.some(c => c.id === val) ? val : '';
}

function leggiEuro(testo) {
  const t = String(testo).trim().replace(/\s|€/g, '').replace(',', '.');
  const n = Number(t);
  return t !== '' && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

function disegnaCalici() {
  const conta = id => stato.vini.filter(v => v.calice === id).length;
  $('lista-calici').innerHTML = stato.calici.map(c => `
    <li class="voce-calice" data-id="${esc(c.id)}">
      <div class="riga-calice">
        <label class="visually-hidden" for="calice-nome-${esc(c.id)}">Nome</label>
        <input type="text" id="calice-nome-${esc(c.id)}" class="form-control" maxlength="60" value="${esc(c.nome)}" data-campo="nome">
        <label class="visually-hidden" for="calice-prezzo-${esc(c.id)}">Prezzo in euro</label>
        <input type="text" id="calice-prezzo-${esc(c.id)}" class="form-control campo-prezzo" inputmode="decimal"
               value="${String(Number(c.prezzo)).replace('.', ',')}" data-campo="prezzo">
        <button type="button" class="btn btn-oro btn-sm" data-azione="salva">Salva</button>
        <button type="button" class="btn btn-campo btn-sm btn-elimina" data-azione="elimina" aria-label="Elimina ${esc(c.nome)}">
          <i class="bi bi-trash" aria-hidden="true"></i>
        </button>
      </div>
      <p class="testo-muto small mb-0">${conta(c.id) === 1 ? '1 vino' : `${conta(c.id)} vini`}: ${
        stato.vini.filter(v => v.calice === c.id).map(v => esc(v.nome)).join(', ') || 'nessuno'}</p>
    </li>`).join('') || '<li class="testo-muto">Nessuna fascia: aggiungine una qui sotto.</li>';
}

function erroreCalici(err) {
  $('errore-calici').textContent = err ? messaggioErrore(err) : '';
  $('errore-calici').hidden = !err;
}

$('btn-calici').addEventListener('click', () => { erroreCalici(null); disegnaCalici(); modaleCalici.show(); });

/* ---------- Report visite (conteggio anonimo, vedi js/main.js sezione 10) ---------- */
const modaleVisite = new bootstrap.Modal($('modale-visite'));
let giorniVisite = 30;

const durata = s => {
  s = Math.round(s);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60), r = s % 60;
  return r ? `${m} min ${r} s` : `${m} min`;
};
const numero = n => Number(n).toLocaleString('it-IT');
const dataBreve = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });

async function caricaVisite() {
  $('errore-visite').hidden = true;
  $('visite-giorni').innerHTML = '<tr><td colspan="3" class="testo-muto">Caricamento…</td></tr>';
  const { data, error } = await supabase.rpc('report_visite', { p_giorni: giorniVisite });
  if (error) {
    $('visite-giorni').innerHTML = '';
    for (const id of ['visite-totale', 'visite-tempo', 'visite-pagine']) $(id).textContent = '–';
    $('visite-oggi').textContent = '';
    $('errore-visite').textContent = `Report non disponibile: ${messaggioErrore(error)}`;
    $('errore-visite').hidden = false;
    return;
  }
  const giorni = data || [];
  const somma = k => giorni.reduce((t, g) => t + Number(g[k] || 0), 0);
  const visite = somma('visite'), conTempo = somma('visite_con_tempo');
  $('visite-totale').textContent = numero(visite);
  $('visite-tempo').textContent = conTempo ? durata(somma('secondi_totali') / conTempo) : '–';
  $('visite-pagine').textContent = visite ? (somma('pagine_totali') / visite).toLocaleString('it-IT', { maximumFractionDigits: 1 }) : '–';

  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  const diOggi = giorni.find(g => g.giorno === oggi);
  $('visite-oggi').textContent = `Oggi: ${numero(diOggi ? diOggi.visite : 0)} ${diOggi && diOggi.visite === 1 ? 'visita' : 'visite'}`;

  $('visite-giorni').innerHTML = giorni.length
    ? [...giorni].reverse().map(g => `<tr><td>${esc(dataBreve(g.giorno))}</td><td class="text-end">${numero(g.visite)}</td>`
        + `<td class="text-end">${g.visite_con_tempo ? durata(g.secondi_totali / g.visite_con_tempo) : '–'}</td></tr>`).join('')
    : '<tr><td colspan="3" class="testo-muto">Nessuna visita in questo periodo.</td></tr>';
}

$('btn-visite').addEventListener('click', () => { modaleVisite.show(); caricaVisite(); });
$('visite-periodo').addEventListener('click', e => {
  const b = e.target.closest('button[data-giorni]');
  if (!b) return;
  giorniVisite = Number(b.dataset.giorni);
  for (const c of $('visite-periodo').children) c.classList.toggle('attiva', c === b);
  caricaVisite();
});

$('lista-calici').addEventListener('click', async e => {
  const btn = e.target.closest('button[data-azione]');
  if (!btn) return;
  const voce = btn.closest('.voce-calice');
  const c = fascia(voce.dataset.id);
  erroreCalici(null);
  if (btn.dataset.azione === 'salva') {
    const nome = voce.querySelector('[data-campo="nome"]').value.trim();
    const prezzo = leggiEuro(voce.querySelector('[data-campo="prezzo"]').value);
    if (!nome || prezzo === null) return erroreCalici({ message: 'Scrivi un nome e un prezzo valido (es. 6 oppure 6,50).' });
    btn.disabled = true;
    const { data, error } = await supabase.from('calici').update({ nome, prezzo }).eq('id', c.id).select().single();
    btn.disabled = false;
    if (error) return erroreCalici(error);
    Object.assign(c, data);
    riempiSelectCalici(); disegnaLista(); disegnaCalici();
    avviso(`${data.nome}: ${prezzoCalice(data.prezzo)}`);
  } else {
    const n = stato.vini.filter(v => v.calice === c.id).length;
    if (!confirm(`Eliminare la fascia «${c.nome}»?` + (n ? `\n${n} ${n === 1 ? 'vino non sarà più servito' : 'vini non saranno più serviti'} al calice.` : ''))) return;
    btn.disabled = true;
    const { error } = await supabase.from('calici').delete().eq('id', c.id);
    btn.disabled = false;
    if (error) return erroreCalici(error);
    stato.calici = stato.calici.filter(x => x.id !== c.id);
    stato.vini.forEach(v => { if (v.calice === c.id) v.calice = null; });   // nel DB: on delete set null
    riempiSelectCalici(); disegnaLista(); disegnaCalici();
    avviso('Fascia eliminata');
  }
});

$('form-nuovo-calice').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;            // dopo un await e.currentTarget non è più disponibile
  erroreCalici(null);
  const nome = $('nuovo-calice-nome').value.trim();
  const prezzo = leggiEuro($('nuovo-calice-prezzo').value);
  if (!nome || prezzo === null) return erroreCalici({ message: 'Scrivi un nome e un prezzo valido (es. 6 oppure 6,50).' });
  const ordine = (stato.calici.length ? Math.max(...stato.calici.map(c => c.ordine || 0)) : 0) + 10;
  const { data, error } = await supabase.from('calici').insert({ nome, prezzo, ordine }).select().single();
  if (error) return erroreCalici(error);
  stato.calici.push(data);
  form.reset();
  riempiSelectCalici(); disegnaCalici();
  avviso(`Aggiunta: ${data.nome}`);
});

function viniFiltrati() {
  const { q, cat, disp } = stato.filtro;
  const nq = norm(q.trim());
  return stato.vini
    .filter(v => !cat || v.categoria === cat)
    .filter(v => !disp || (disp === 'calice' ? Boolean(v.calice) : (disp === 'si') === v.disponibile))
    .filter(v => !nq || norm([v.nome, v.cantina, v.regione, v.vitigni, v.annata].join(' ')).includes(nq))
    .sort((a, b) => (ORDINE_CAT.indexOf(a.categoria) - ORDINE_CAT.indexOf(b.categoria))
      || (a.ordine - b.ordine) || a.nome.localeCompare(b.nome, 'it'));
}

function cardAdmin(v) {
  const foto = v.immagine_url
    ? `<img src="${esc(v.immagine_url)}" alt="" width="48" height="64" loading="lazy">`
    : '<i class="bi bi-image" aria-hidden="true"></i>';
  const meta = [v.annata, v.regione].filter(Boolean).map(esc).join(' · ');
  return `
    <li class="admin-vino${v.disponibile ? '' : ' non-disponibile'}" data-id="${esc(v.id)}">
      <span class="admin-foto">${foto}</span>
      <span class="admin-info">
        <span class="admin-nome">${esc(v.nome)}</span>
        <span class="admin-meta">${meta || '&nbsp;'}</span>
        <span class="admin-etichette">
          <span class="admin-cat cat-${esc(v.categoria)}">${esc(CATEGORIE[v.categoria] || v.categoria)}</span>
          ${fascia(v.calice) ? `<span class="admin-cat admin-calice" title="${esc(fascia(v.calice).nome)}">Calice ${prezzoCalice(fascia(v.calice).prezzo)}</span>` : ''}
        </span>
      </span>
      <span class="admin-prezzo">${Number(v.prezzo) === 0 && fascia(v.calice) ? 'Solo calice' : euro(v.prezzo)}</span>
      <span class="admin-azioni">
        <span class="form-check form-switch interruttore mb-0">
          <input class="form-check-input" type="checkbox" role="switch" id="disp-${esc(v.id)}"
                 data-azione="disponibile" ${v.disponibile ? 'checked' : ''}>
          <label class="form-check-label" for="disp-${esc(v.id)}">${v.disponibile ? 'Disponibile' : 'Non disponibile'}</label>
        </span>
        <span class="admin-bottoni">
          <button type="button" class="btn btn-sm btn-campo" data-azione="modifica" aria-label="Modifica ${esc(v.nome)}">
            <i class="bi bi-pencil" aria-hidden="true"></i><span>Modifica</span>
          </button>
          <button type="button" class="btn btn-sm btn-campo btn-elimina" data-azione="elimina" aria-label="Elimina ${esc(v.nome)}">
            <i class="bi bi-trash" aria-hidden="true"></i>
          </button>
        </span>
      </span>
    </li>`;
}

function testoConteggio(mostrati = stato.vini.length) {
  const nd = stato.vini.filter(v => !v.disponibile).length;
  return `${stato.vini.length} vini in carta · ${nd} non ${nd === 1 ? 'disponibile' : 'disponibili'}` +
    (mostrati !== stato.vini.length ? ` · ${mostrati} mostrati` : '');
}

function disegnaLista() {
  const vini = viniFiltrati();
  $('admin-lista').innerHTML = vini.map(cardAdmin).join('');
  $('admin-vuoto').hidden = vini.length > 0;
  $('dash-conteggio').textContent = testoConteggio(vini.length);
}

function aggiornaRegioni() {
  const regioni = [...new Set(stato.vini.map(v => v.regione).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'it'));
  $('elenco-regioni').innerHTML = regioni.map(r => `<option value="${esc(r)}"></option>`).join('');
}

// Filtri
$('admin-cerca').addEventListener('input', e => { stato.filtro.q = e.target.value; disegnaLista(); });
$('admin-disp').addEventListener('change', e => { stato.filtro.disp = e.target.value; disegnaLista(); });
$('admin-categorie').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  stato.filtro.cat = chip.dataset.cat;
  for (const c of $('admin-categorie').querySelectorAll('.chip')) {
    const attivo = c === chip;
    c.classList.toggle('attiva', attivo);
    c.setAttribute('aria-pressed', String(attivo));
  }
  disegnaLista();
});

// Azioni sulle card (delegazione)
$('admin-lista').addEventListener('click', e => {
  const btn = e.target.closest('button[data-azione]');
  if (!btn) return;
  const v = stato.vini.find(x => x.id === btn.closest('[data-id]').dataset.id);
  if (!v) return;
  if (btn.dataset.azione === 'modifica') apriModale(v);
  if (btn.dataset.azione === 'elimina') chiediElimina(v);
});

$('admin-lista').addEventListener('change', async e => {
  const input = e.target.closest('input[data-azione="disponibile"]');
  if (!input) return;
  const li = input.closest('[data-id]');
  const v = stato.vini.find(x => x.id === li.dataset.id);
  if (!v) return;

  const nuovo = input.checked;
  const etichetta = li.querySelector('.form-check-label');
  // Aggiornamento ottimistico: l'interfaccia cambia subito
  input.disabled = true;
  li.classList.toggle('non-disponibile', !nuovo);
  etichetta.textContent = nuovo ? 'Disponibile' : 'Non disponibile';

  const { data, error } = await supabase.from('vini').update({ disponibile: nuovo }).eq('id', v.id).select('id');
  input.disabled = false;
  if (error || !data?.length) {
    // Ripristina lo stato precedente
    input.checked = !nuovo;
    li.classList.toggle('non-disponibile', nuovo);
    etichetta.textContent = !nuovo ? 'Disponibile' : 'Non disponibile';
    avviso(error ? messaggioErrore(error) : 'Modifica non salvata: rientra e riprova.', true);
    return;
  }
  v.disponibile = nuovo;
  avviso(`${v.nome}: ${nuovo ? 'disponibile' : 'non disponibile'}`);
  // Se un filtro di disponibilità è attivo il vino esce dalla vista: ridisegna
  if (stato.filtro.disp) disegnaLista();
  else $('dash-conteggio').textContent = testoConteggio(viniFiltrati().length);
});

/* ---------- 4. Foto ---------- */
// Ridimensiona e ritaglia a 3:4 (960×1280) e comprime in WebP (JPEG se il browser non sa fare WebP)
async function comprimiFoto(file) {
  let sorgente;
  try {
    sorgente = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    sorgente = await new Promise((ok, ko) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => ko(new Error('Formato immagine non supportato'));
      img.src = URL.createObjectURL(file);
    });
  }
  const sw = sorgente.width, sh = sorgente.height;
  const scala = Math.max(FOTO_L / sw, FOTO_A / sh);
  const w = FOTO_L / scala, h = FOTO_A / scala;          // area da ritagliare nella foto originale
  const canvas = document.createElement('canvas');
  canvas.width = FOTO_L; canvas.height = FOTO_A;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sorgente, (sw - w) / 2, (sh - h) / 2, w, h, 0, 0, FOTO_L, FOTO_A);
  sorgente.close?.();

  const blob = t => new Promise(ok => canvas.toBlob(ok, t, 0.85));
  let risultato = await blob('image/webp');
  if (!risultato || risultato.type !== 'image/webp') risultato = await blob('image/jpeg');
  if (!risultato) throw new Error('Impossibile elaborare la foto');
  return risultato;
}

// Dal link pubblico al percorso dentro il bucket (null se la foto non è su Storage)
function percorsoStorage(url) {
  if (!url) return null;
  const segno = `/storage/v1/object/public/${BUCKET}/`;
  const i = url.indexOf(segno);
  return i < 0 ? null : decodeURIComponent(url.slice(i + segno.length).split('?')[0]);
}

// Elimina la foto dal bucket solo se nessun altro vino la usa (alcune foto sono condivise)
async function eliminaFotoSeOrfana(url, idEscluso) {
  const percorso = percorsoStorage(url);
  if (!percorso) return;
  const { count, error } = await supabase.from('vini')
    .select('id', { count: 'exact', head: true })
    .eq('immagine_url', url).neq('id', idEscluso);
  if (error || count > 0) return;
  const { error: errRim } = await supabase.storage.from(BUCKET).remove([percorso]);
  if (errRim) console.warn('Foto non rimossa dallo Storage:', errRim.message);
}

function mostraAnteprima(url) {
  if (stato.anteprimaUrl) URL.revokeObjectURL(stato.anteprimaUrl);
  stato.anteprimaUrl = url?.startsWith('blob:') ? url : null;
  $('foto-anteprima').innerHTML = url
    ? `<img src="${esc(url)}" alt="Anteprima della foto della bottiglia">`
    : '<span class="foto-segnaposto"><i class="bi bi-image" aria-hidden="true"></i>Nessuna foto</span>';
  $('foto-etichetta').textContent = url ? 'Sostituisci foto' : 'Carica foto';
  $('foto-rimuovi').hidden = !url;
}

$('vino-foto').addEventListener('change', async e => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) { avviso('Scegli un file immagine.', true); return; }
  $('foto-anteprima').innerHTML = '<span class="foto-segnaposto caricamento">Elaboro…</span>';
  try {
    stato.fotoNuova = await comprimiFoto(file);
    stato.fotoRimossa = false;
    mostraAnteprima(URL.createObjectURL(stato.fotoNuova));
  } catch (err) {
    avviso(messaggioErrore(err), true);
    mostraAnteprima(stato.inModifica?.immagine_url || null);
  }
});

$('foto-rimuovi').addEventListener('click', () => {
  stato.fotoNuova = null;
  stato.fotoRimossa = true;
  mostraAnteprima(null);
});

/* ---------- 5. Modale aggiungi / modifica ---------- */
const CAMPI_TESTO = ['nome', 'cantina', 'categoria', 'regione', 'annata', 'vitigni', 'descrizione',
  'scheda', 'denominazione', 'gradazione', 'temperatura', 'affinamento'];

function apriModale(v = null) {
  stato.inModifica = v;
  stato.fotoNuova = null;
  stato.fotoRimossa = false;
  const form = $('form-vino');
  form.reset();
  form.classList.remove('was-validated');
  $('errore-vino').hidden = true;
  $('modale-vino-titolo').textContent = v ? 'Modifica vino' : 'Nuovo vino';

  for (const c of CAMPI_TESTO) $(`vino-${c}`).value = v?.[c] ?? '';
  if (!v) $('vino-categoria').value = stato.filtro.cat || 'rossi';
  $('vino-prezzo').value = v ? String(v.prezzo).replace('.', ',') : '';
  for (const b of BADGE) $(`vino-${b}`).checked = Boolean(v?.[b]);
  $('vino-disponibile').checked = v ? v.disponibile : true;
  $('vino-calice').value = v?.calice && fascia(v.calice) ? v.calice : '';
  mostraAnteprima(v?.immagine_url || null);
  modaleVino.show();
}

$('btn-aggiungi').addEventListener('click', () => apriModale());
$('modale-vino').addEventListener('shown.bs.modal', () => $('vino-nome').focus());

function leggiPrezzo() {
  const testo = $('vino-prezzo').value.trim().replace(/\s|€/g, '').replace(',', '.');
  const n = Number(testo);
  return testo !== '' && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

$('form-vino').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const errore = $('errore-vino');
  errore.hidden = true;

  // Validazione
  const prezzo = leggiPrezzo();
  $('vino-prezzo').setCustomValidity(prezzo === null ? 'Prezzo non valido' : '');
  $('vino-nome').setCustomValidity($('vino-nome').value.trim() ? '' : 'Nome obbligatorio');
  form.classList.add('was-validated');
  if (!form.checkValidity()) {
    form.querySelector(':invalid')?.focus();
    return;
  }

  const v = stato.inModifica;
  const dati = Object.fromEntries(CAMPI_TESTO.map(c => [c, $(`vino-${c}`).value.trim()]));
  dati.prezzo = prezzo;
  dati.disponibile = $('vino-disponibile').checked;
  dati.calice = $('vino-calice').value || null;
  for (const b of BADGE) dati[b] = $(`vino-${b}`).checked;
  if (!v) {
    const stessi = stato.vini.filter(x => x.categoria === dati.categoria);
    dati.ordine = (stessi.length ? Math.max(...stessi.map(x => x.ordine || 0)) : 0) + 10;
  }

  const btn = $('btn-salva');
  btn.disabled = true; btn.textContent = 'Salvataggio…';
  let percorsoNuovo = null;
  try {
    // 1. Foto nuova → Storage (nome univoco: niente problemi di cache)
    if (stato.fotoNuova) {
      const est = stato.fotoNuova.type === 'image/webp' ? 'webp' : 'jpg';
      percorsoNuovo = `vini/${slugify(dati.nome)}-${Date.now()}.${est}`;
      const { error } = await supabase.storage.from(BUCKET).upload(percorsoNuovo, stato.fotoNuova, {
        contentType: stato.fotoNuova.type, cacheControl: '31536000', upsert: false,
      });
      if (error) throw error;
      dati.immagine_url = supabase.storage.from(BUCKET).getPublicUrl(percorsoNuovo).data.publicUrl;
    } else if (stato.fotoRimossa) {
      dati.immagine_url = null;
    }

    // 2. Record nel database
    const query = v
      ? supabase.from('vini').update(dati).eq('id', v.id).select().single()
      : supabase.from('vini').insert(dati).select().single();
    const { data, error } = await query;
    if (error) throw error;

    // 3. La vecchia foto, se sostituita o rimossa, si cancella (se nessun altro vino la usa)
    if (v && (stato.fotoNuova || stato.fotoRimossa) && v.immagine_url && v.immagine_url !== data.immagine_url) {
      await eliminaFotoSeOrfana(v.immagine_url, v.id);
    }

    if (v) Object.assign(v, data);
    else stato.vini.push(data);
    aggiornaRegioni();
    disegnaLista();
    modaleVino.hide();
    avviso(v ? 'Modifiche salvate' : `${data.nome} aggiunto alla carta`);
  } catch (err) {
    // Se il salvataggio fallisce, la foto appena caricata non deve restare orfana
    if (percorsoNuovo) await supabase.storage.from(BUCKET).remove([percorsoNuovo]);
    errore.textContent = messaggioErrore(err);
    errore.hidden = false;
  } finally {
    btn.disabled = false; btn.textContent = 'Salva';
  }
});

$('modale-vino').addEventListener('hidden.bs.modal', () => {
  if (stato.anteprimaUrl) URL.revokeObjectURL(stato.anteprimaUrl);
  stato.anteprimaUrl = null;
  stato.fotoNuova = null;
});

/* ---------- 6. Eliminazione ---------- */
function chiediElimina(v) {
  stato.daEliminare = v;
  $('elimina-nome').textContent = v.nome;
  modaleElimina.show();
}

$('btn-conferma-elimina').addEventListener('click', async e => {
  const v = stato.daEliminare;
  if (!v) return;
  const btn = e.currentTarget;
  btn.disabled = true;
  const { data, error } = await supabase.from('vini').delete().eq('id', v.id).select('id');
  btn.disabled = false;
  if (error || !data?.length) {
    avviso(error ? messaggioErrore(error) : 'Eliminazione non riuscita: rientra e riprova.', true);
    return;
  }
  await eliminaFotoSeOrfana(v.immagine_url, v.id);
  stato.vini = stato.vini.filter(x => x.id !== v.id);
  stato.daEliminare = null;
  modaleElimina.hide();
  aggiornaRegioni();
  disegnaLista();
  avviso(`${v.nome} eliminato`);
});

/* ---------- Avvio ---------- */
if (!CONFIGURATO) {
  mostra('vista-login');
  $('avviso-config').hidden = false;
  for (const el of $('form-login').elements) el.disabled = true;
} else {
  supabase.auth.onAuthStateChange((_evento, sessione) => {
    // Le chiamate a Supabase vanno fuori dal callback (raccomandazione della libreria)
    setTimeout(() => (sessione ? entra() : esci()), 0);
  });
}
