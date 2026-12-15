/* =====================================================================
   I VINI DI NICK – Script principale (JavaScript vanilla)
   1. Dati del locale (footer, contatti)
   2. Categorie e badge
   3. Utility
   4. Caricamento vini: Supabase → riserva js/vini.js
   5. Parti comuni: barra categorie + footer
   6. Home: card categorie con numero di etichette + vino al calice
   7. Pagina categoria: lista, ricerca, ordinamento, non disponibili
   8. Finestra di dettaglio del vino (scheda completa)
   9. Avvio
   10. Statistiche anonime (visite e tempo sul sito, senza cookie)
   I vini si gestiscono dal pannello admin.html (database Supabase).
   La configurazione di Supabase è in js/supabase-config.js.
   ===================================================================== */

/* ---------- 1. Dati del locale ---------- */
const LOCALE = {
  nome: 'Le Tradizioni di Nick',
  indirizzo: 'Corso Giuseppe Garibaldi, 67',
  citta: '48011 Alfonsine (RA)',
  telefono: '+39 0544 84138',
  telefonoLink: '+39054484138',
  sito: 'https://www.letradizionidinick.it/',
  // Link "Indicazioni": apre Google Maps senza incorporare mappe (nessun cookie)
  mappa: 'https://www.google.com/maps/search/?api=1&query=Le+Tradizioni+di+Nick+Corso+Garibaldi+67+Alfonsine',
  social: {
    instagram: 'https://www.instagram.com/letradizionidinick/',
    facebook: 'https://www.facebook.com/leTradizionidiNick',
    tiktok: 'https://www.tiktok.com/@letradizionidinick',
  },
  // DA COMPLETARE con i dati della visura camerale
  ragioneSociale: '[Le Tradizioni S.r.l.]',
  piva: '[02596840393]',
  // Sito di Noifla Digital Studio (per ora su Cloudflare Pages, senza dominio proprio)
  noifla: 'https://noifla-digital-studio.pages.dev/',
};

/* ---------- 2. Categorie e badge ---------- */
// Le chiavi coincidono con la colonna "categoria" del database
const CATEGORIE = {
  bianchi:   { titolo: 'Bianchi',   pagina: 'bianchi.html',   icona: 'calice' },
  rossi:     { titolo: 'Rossi',     pagina: 'rossi.html',     icona: 'calice' },
  bollicine: { titolo: 'Bollicine', pagina: 'bollicine.html', icona: 'flute'  },
  rosati:    { titolo: 'Rosati',    pagina: 'rosati.html',    icona: 'calice' },
};

// Colonna booleana del database → etichetta mostrata
const BADGE = [
  { campo: 'badge_casa',        testo: 'I Vini di Nick', classe: 'badge-casa' },
  { campo: 'badge_bio',         testo: 'Biologico',      classe: 'badge-bio' },
  { campo: 'badge_novita',      testo: 'Novità',         classe: 'badge-novita' },
  { campo: 'badge_consigliato', testo: 'Consigliato',    classe: 'badge-consigliato' },
];

// Regione mostrata per prima (vini del territorio), le altre in ordine alfabetico
const REGIONE_PRIMA = 'Emilia-Romagna';

/* ---------- 3. Utility ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const euro = n => '€ ' + Number(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Testo senza accenti e minuscolo, per una ricerca più tollerante
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const etichette = n => `${n} ${n === 1 ? 'etichetta' : 'etichette'}`;

function iconaCalice(tipo) {
  if (tipo === 'flute') {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path class="liquido" d="M10.2 3h3.6l-.5 6c-.1 1.5-.6 2.5-1.3 3-.7-.5-1.2-1.5-1.3-3l-.5-6z"/>
      <path d="M10.2 3h3.6l-.5 6.5c-.1 2-1 3.5-1.3 3.5s-1.2-1.5-1.3-3.5L10.2 3z"/>
      <path d="M12 13v7M9.5 21h5"/>
      <circle cx="11.3" cy="5.5" r=".4"/><circle cx="12.7" cy="7.5" r=".4"/><circle cx="12" cy="4.2" r=".4"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path class="liquido" d="M7.6 7.5h8.8c-.2 2.8-2 5-4.4 5s-4.2-2.2-4.4-5z"/>
    <path d="M7.5 3h9c.3 5-1.8 9.5-4.5 9.5S7.2 8 7.5 3z"/>
    <path d="M12 12.5V20M8.5 21h7"/>
  </svg>`;
}

/* ---------- 4. Caricamento vini ---------- */
const CAMPI = 'id,slug,nome,cantina,categoria,regione,vitigni,annata,prezzo,descrizione,immagine_url,' +
  'disponibile,badge_casa,badge_bio,badge_novita,badge_consigliato,ordine,calice,' +
  'denominazione,gradazione,affinamento,temperatura,scheda';
const CAMPI_SCHEDA = ['denominazione', 'gradazione', 'affinamento', 'temperatura', 'scheda'];

// Legge una tabella da Supabase (API REST, sola lettura, nessun cookie né sessione)
async function leggiSupabase(percorso) {
  const cfg = window.SUPABASE_CONFIG || {};
  if (!cfg.url || !cfg.anonKey) throw new Error('Supabase non configurato');

  const headers = { apikey: cfg.anonKey };
  // Le vecchie chiavi anon sono JWT ("eyJ…") e vanno anche in Authorization;
  // le nuove "sb_publishable_…" bastano nell'header apikey.
  if (cfg.anonKey.startsWith('eyJ')) headers.Authorization = `Bearer ${cfg.anonKey}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const url = `${cfg.url.replace(/\/+$/, '')}/rest/v1/${percorso}`;
    const r = await fetch(url, { headers, signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error(`Supabase ha risposto ${r.status}`);
    const dati = await r.json();
    if (!Array.isArray(dati)) throw new Error('Risposta non valida');
    return dati;
  } finally {
    clearTimeout(timer);
  }
}

const viniDaSupabase = () => leggiSupabase(`vini?select=${CAMPI}&order=ordine.asc,nome.asc`);
// Le fasce al calice sono facoltative: se la tabella non c'è ancora, nessun calice
const caliciDaSupabase = () => leggiSupabase('calici?select=id,nome,prezzo,ordine&order=ordine.asc').catch(() => []);

// Carica uno script una sola volta; se manca si prosegue comunque
const caricaScript = src => new Promise(resolve => {
  const s = document.createElement('script');
  s.src = src;
  s.onload = s.onerror = () => resolve();
  document.head.appendChild(s);
});

// Riserva: carica js/vini.js e js/schede.js solo quando servono e li converte nel formato del database
async function viniDaBackup() {
  const converti = () => {
    const cat = { bianco: 'bianchi', rosso: 'rossi', bollicine: 'bollicine', rosato: 'rosati' };
    const schede = typeof SCHEDE !== 'undefined' ? SCHEDE : {};
    return (typeof VINI !== 'undefined' ? VINI : []).map((v, i) => {
      const b = new Set(v.badge || []);
      return {
        ...Object.fromEntries(CAMPI_SCHEDA.map(c => [c, schede[v.id]?.[c] || ''])),
        id: v.id, slug: v.id, nome: v.nome, calice: v.calice || null, cantina: v.cantina, categoria: cat[v.categoria] || v.categoria,
        regione: v.regione === 'Trentino' ? 'Trentino-Alto Adige' : v.regione,
        vitigni: v.vitigni, annata: v.annata, prezzo: v.prezzo, descrizione: v.descrizione,
        immagine_url: v.immagine, disponibile: v.disponibile !== false,
        badge_casa: b.has('casa'), badge_bio: b.has('bio'),
        badge_novita: b.has('novita'), badge_consigliato: b.has('consigliato'), ordine: i,
      };
    });
  };
  if (typeof VINI === 'undefined') await caricaScript('js/vini.js?v=15');
  if (typeof SCHEDE === 'undefined') await caricaScript('js/schede.js?v=13');
  return converti();
}

// Restituisce { vini, calici }: dal database, oppure dalla copia di riserva
async function caricaDati() {
  try {
    const [vini, calici] = await Promise.all([viniDaSupabase(), caliciDaSupabase()]);
    return { vini, calici };
  } catch (e) {
    console.info('[I Vini di Nick] Uso la carta di riserva (js/vini.js):', e.message);
    const vini = await viniDaBackup();
    return { vini, calici: typeof CALICI !== 'undefined' ? CALICI : [] };
  }
}

// Fasce al calice per id (riempita all'avvio)
let FASCE = new Map();
// Vino servito solo al calice: prezzo bottiglia 0 e una fascia al calice assegnata
const soloCalice = v => Number(v.prezzo) === 0 && FASCE.has(v.calice);

const prezzoCalice = n => '€ ' + Number(n).toLocaleString('it-IT', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 });

/* ---------- 5. Parti comuni ---------- */
function renderBarraCategorie(attiva) {
  const el = document.getElementById('barra-categorie');
  if (!el) return;
  el.innerHTML = `
    <a href="index.html" class="tab tab-home ${attiva ? '' : 'attiva'}" ${attiva ? '' : 'aria-current="page"'}>
      <i class="bi bi-grid" aria-hidden="true"></i><span>Carta</span>
    </a>
    ${Object.entries(CATEGORIE).map(([k, c]) => `
      <a href="${c.pagina}" class="tab tab-${k} ${k === attiva ? 'attiva' : ''}" ${k === attiva ? 'aria-current="page"' : ''}>
        <span class="tab-icona">${iconaCalice(c.icona)}</span><span>${c.titolo}</span>
      </a>`).join('')}`;
}

function renderFooter() {
  const el = document.getElementById('footer');
  if (!el) return;
  const L = LOCALE;
  el.innerHTML = `
    <div class="container">
      <div class="footer-griglia">
        <div>
          <p class="footer-marchio">I Vini <em>di Nick</em></p>
          <p class="mb-1"><a href="${L.sito}" target="_blank" rel="noopener">${esc(L.nome)}</a></p>
          <p class="mb-1">${esc(L.indirizzo)}<br>${esc(L.citta)}</p>
          <p class="mb-0"><a href="tel:${L.telefonoLink}"><i class="bi bi-telephone me-1" aria-hidden="true"></i>${esc(L.telefono)}</a></p>
        </div>
        <div class="footer-azioni">
          <a class="btn-oro-outline" href="${L.mappa}" target="_blank" rel="noopener">
            <i class="bi bi-geo-alt me-1" aria-hidden="true"></i>Indicazioni
          </a>
          <div class="social">
            <a href="${L.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
            <a href="${L.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
            <a href="${L.social.tiktok}" target="_blank" rel="noopener" aria-label="TikTok"><i class="bi bi-tiktok"></i></a>
          </div>
        </div>
      </div>
      <div class="footer-legale">
        <span>© ${new Date().getFullYear()} ${esc(L.ragioneSociale)} – P.IVA ${esc(L.piva)}</span>
        <a href="privacy.html">Privacy e cookie</a>
        <a href="admin.html" rel="nofollow" class="link-area"><i class="bi bi-person-lock me-1" aria-hidden="true"></i>Area personale</a>
        <a href="${L.noifla}" target="_blank" rel="noopener noreferrer" class="credit-link"
           aria-label="Created by Noifla Digital Studio (si apre in una nuova scheda)">
          <svg class="credit-icon" viewBox="0 0 64 64" width="18" height="18" aria-hidden="true" focusable="false">
            <rect x="2" y="2" width="60" height="60" rx="16" fill="none" stroke="currentColor" stroke-width="3" opacity=".45"/>
            <g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 44V20" stroke="currentColor"/>
              <path d="M38 44V20" stroke="currentColor"/>
              <path d="M18 20L38 44" class="credit-accent"/>
            </g>
            <rect x="44" y="39" width="6" height="6" rx="1" class="credit-accent-fill"/>
          </svg>
          <span>Created by <strong>Noifla Digital Studio</strong></span>
        </a>
      </div>
    </div>`;
}

/* ---------- 6. Home ---------- */
// Sezione "Al calice": una card per fascia con prezzo e vini (solo i disponibili)
function renderCalici(vini) {
  const sezione = document.getElementById('al-calice');
  const el = document.getElementById('fasce-calice');
  if (!sezione || !el) return;
  const fasce = [...FASCE.values()].sort((a, b) => a.ordine - b.ordine)
    .map(f => ({ ...f, vini: vini.filter(v => v.calice === f.id && v.disponibile) }))
    .filter(f => f.vini.length);
  sezione.hidden = fasce.length === 0;
  el.innerHTML = fasce.map(f => `
    <article class="fascia-calice">
      <header>
        <h3>${esc(f.nome)}</h3>
        <span class="fascia-prezzo">${prezzoCalice(f.prezzo)}</span>
      </header>
      <ul>
        ${f.vini.map(v => {
          const cat = CATEGORIE[v.categoria];
          return `<li><a href="${cat ? cat.pagina : 'index.html'}#vino=${encodeURIComponent(chiaveVino(v))}">
            <span class="punto punto-${esc(v.categoria)}" aria-hidden="true"></span>
            <span><span class="fc-nome">${esc(v.nome)}</span> <span class="fc-cantina">${esc(v.cantina)}</span></span>
          </a></li>`;
        }).join('')}
      </ul>
    </article>`).join('');
}

function renderHome(vini) {
  const el = document.getElementById('griglia-categorie');
  if (!el) return;
  el.removeAttribute('aria-busy');
  el.innerHTML = Object.entries(CATEGORIE).map(([k, c]) => {
    const n = vini.filter(v => v.categoria === k && v.disponibile).length;
    return `
      <a href="${c.pagina}" class="card-categoria card-${k}">
        <span class="card-icona">${iconaCalice(c.icona)}</span>
        <span class="card-titolo">${c.titolo}</span>
        <span class="card-conteggio">${vini.length ? etichette(n) : '&nbsp;'}</span>
        <i class="bi bi-arrow-right card-freccia" aria-hidden="true"></i>
      </a>`;
  }).join('');
}

/* ---------- 7. Pagina categoria ---------- */
const htmlBadge = v => {
  const stato = v.disponibile ? '' : '<span class="badge-vino badge-nd">Momentaneamente non disponibile</span>';
  return stato + BADGE.filter(b => v[b.campo])
    .map(b => `<span class="badge-vino ${b.classe}">${b.testo}</span>`).join('');
};

const htmlFoto = (v, lazy = true) => v.immagine_url
  ? `<img class="foto-vino" src="${esc(v.immagine_url)}" alt="Bottiglia di ${esc(v.nome)}" width="480" height="640"${lazy ? ' loading="lazy"' : ''}>`
  : `<span class="foto-vuota">${iconaCalice('calice')}</span>`;

// Foto che non si carica → icona del calice (un solo ascoltatore: niente codice dentro l'HTML)
document.addEventListener('error', e => {
  const img = e.target;
  if (img instanceof HTMLImageElement && img.classList.contains('foto-vino')) {
    img.replaceWith(Object.assign(document.createElement('span'), { className: 'foto-vuota', innerHTML: iconaCalice('calice') }));
  }
}, true);

// Chiave del vino nell'indirizzo (#vino=...) e nei data-attribute
const chiaveVino = v => String(v.slug || v.id);

function cardVino(v) {
  const badge = htmlBadge(v);
  const dettagli = [v.vitigni, v.annata].filter(Boolean).map(esc).join(' · ');
  return `
    <li class="vino${v.disponibile ? '' : ' non-disponibile'}">
      <button type="button" class="vino-scheda" data-vino="${esc(chiaveVino(v))}" aria-haspopup="dialog">
        <span class="vino-foto">${htmlFoto(v)}</span>
        <span class="vino-testo">
          <span class="vino-nome">${esc(v.nome)}</span>
          <span class="vino-cantina">${esc(v.cantina)}</span>
          <span class="vino-info">${dettagli}</span>
          ${badge ? `<span class="vino-badge">${badge}</span>` : ''}
        </span>
        <span class="vino-prezzo">
          ${soloCalice(v)
            ? `${prezzoCalice(FASCE.get(v.calice).prezzo)}<small class="vino-calice">solo al calice</small>`
            : `${euro(v.prezzo)}${FASCE.has(v.calice) ? `<small class="vino-calice">calice ${prezzoCalice(FASCE.get(v.calice).prezzo)}</small>` : ''}`}
          <span class="vino-apri"><span>Scheda</span><i class="bi bi-chevron-right" aria-hidden="true"></i></span>
        </span>
      </button>
    </li>`;
}

function ordinaRegioni(a, b) {
  if (a === REGIONE_PRIMA) return -1;
  if (b === REGIONE_PRIMA) return 1;
  const estA = /\(/.test(a), estB = /\(/.test(b); // es. "Champagne (Francia)" in fondo
  if (estA !== estB) return estA ? 1 : -1;
  return a.localeCompare(b, 'it');
}

// I non disponibili vanno sempre in fondo, a parità del resto
const disponibiliPrima = fn => (a, b) => (b.disponibile - a.disponibile) || fn(a, b);

function renderCategoria(cat, viniTutti) {
  const lista = document.getElementById('lista-vini');
  const cerca = document.getElementById('cerca');
  const ordina = document.getElementById('ordina');
  const nascondi = document.getElementById('nascondi-nd');
  const conteggio = document.getElementById('conteggio');
  const vuoto = document.getElementById('nessun-risultato');
  const tutti = viniTutti.filter(v => v.categoria === cat);
  const nd = tutti.filter(v => !v.disponibile).length;

  conteggio.textContent = etichette(tutti.length - nd) + (nd ? ` · ${nd} non ${nd === 1 ? 'disponibile' : 'disponibili'}` : '');
  if (nascondi) nascondi.closest('.interruttore-nd').hidden = nd === 0;

  function disegna() {
    const q = norm(cerca.value.trim());
    const modo = ordina.value;
    const vini = tutti.filter(v =>
      (!nascondi?.checked || v.disponibile) &&
      (!q || norm([v.nome, v.cantina, v.vitigni, v.regione, v.annata, v.denominazione].join(' ')).includes(q)));

    vuoto.hidden = vini.length > 0;
    lista.removeAttribute('aria-busy');

    if (modo === 'regione') {
      const gruppi = {};
      vini.forEach(v => (gruppi[v.regione || 'Altro'] ||= []).push(v));
      lista.innerHTML = Object.keys(gruppi).sort(ordinaRegioni).map(r => `
        <section class="gruppo-regione" aria-label="${esc(r)}">
          <h2 class="titolo-regione">${esc(r)} <span>${gruppi[r].length}</span></h2>
          <ul class="lista">${gruppi[r].sort(disponibiliPrima((a, b) => a.prezzo - b.prezzo)).map(cardVino).join('')}</ul>
        </section>`).join('');
    } else {
      const fn = {
        'prezzo-su': (a, b) => a.prezzo - b.prezzo,
        'prezzo-giu': (a, b) => b.prezzo - a.prezzo,
        'nome': (a, b) => a.nome.localeCompare(b.nome, 'it'),
      }[modo];
      lista.innerHTML = `<ul class="lista">${vini.sort(disponibiliPrima(fn)).map(cardVino).join('')}</ul>`;
    }
  }

  cerca.addEventListener('input', disegna);
  ordina.addEventListener('change', disegna);
  nascondi?.addEventListener('change', disegna);
  disegna();
}

/* ---------- 8. Finestra di dettaglio ---------- */
// <dialog> nativo: focus intrappolato, tasto Esc e accessibilità già gestiti dal browser.
// Il tasto "indietro" del telefono chiude la finestra invece di uscire dalla pagina.
function preparaDettaglio(vini) {
  const perChiave = new Map(vini.map(v => [chiaveVino(v), v]));
  const dlg = document.createElement('dialog');
  dlg.className = 'dialogo-vino';
  dlg.setAttribute('aria-labelledby', 'dv-nome');
  document.body.appendChild(dlg);

  const riga = (etichetta, valore) => valore
    ? `<div><dt>${etichetta}</dt><dd>${esc(valore)}</dd></div>` : '';

  function contenuto(v) {
    const cat = CATEGORIE[v.categoria];
    const paragrafi = String(v.scheda || v.descrizione || '')
      .split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
      .map(p => `<p>${esc(p)}</p>`).join('');
    const tecnica = [
      riga('Denominazione', v.denominazione),
      riga('Vitigni', v.vitigni),
      riga('Annata', v.annata),
      riga('Regione', v.regione),
      riga('Gradazione', v.gradazione),
      riga('Vinificazione e affinamento', v.affinamento),
      riga('Servire a', v.temperatura),
    ].join('');
    const badge = htmlBadge(v);
    return `
      <div class="dv-scheda dv-${esc(v.categoria)}${v.disponibile ? '' : ' non-disponibile'}">
        <button type="button" class="dv-chiudi" aria-label="Chiudi la scheda"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        <div class="dv-foto">${htmlFoto(v, false)}</div>
        <div class="dv-testo">
          <p class="dv-sopra">${esc(cat ? cat.titolo : '')}${v.regione ? ' · ' + esc(v.regione) : ''}</p>
          <h2 id="dv-nome" class="dv-nome">${esc(v.nome)}</h2>
          <p class="dv-cantina">${esc(v.cantina)}</p>
          ${badge ? `<div class="vino-badge dv-badge">${badge}</div>` : ''}
          ${soloCalice(v) ? '' : `<p class="dv-prezzo">${euro(v.prezzo)} <span>a bottiglia</span></p>`}
          ${FASCE.has(v.calice) ? `<p class="dv-calice"><span class="dv-calice-icona" aria-hidden="true">${iconaCalice(v.categoria === 'bollicine' ? 'flute' : 'calice')}</span> ${soloCalice(v) ? 'Solo al calice' : 'Anche al calice'}: <strong>${prezzoCalice(FASCE.get(v.calice).prezzo)}</strong> <span>· ${esc(FASCE.get(v.calice).nome)}</span></p>` : ''}
          ${paragrafi ? `<div class="dv-descrizione">${paragrafi}</div>` : ''}
          ${tecnica ? `<h3 class="dv-titoletto">Scheda tecnica</h3><dl class="dv-tecnica">${tecnica}</dl>` : ''}
          <p class="dv-nota">Annata, gradazione e affinamento possono variare: per dettagli chiedi al personale.</p>
        </div>
      </div>`;
  }

  let aperto = null;          // elemento da cui è partita l'apertura (per restituire il focus)
  let conStoria = false;      // true se l'apertura ha aggiunto una voce alla cronologia

  function apri(chiave, { storia = true, origine = null } = {}) {
    const v = perChiave.get(chiave);
    if (!v) return false;
    dlg.innerHTML = contenuto(v);
    dlg.querySelector('.dv-chiudi').addEventListener('click', () => dlg.close());
    aperto = origine;
    if (storia) {
      history.pushState({ vino: chiave }, '', `#vino=${encodeURIComponent(chiave)}`);
      conStoria = true;
    }
    document.body.classList.add('dialogo-aperto');
    dlg.showModal();
    dlg.scrollTop = 0;
    return true;
  }

  // Chiusura (X, Esc, clic fuori): toglie anche la voce #vino=... dalla cronologia
  dlg.addEventListener('close', () => {
    document.body.classList.remove('dialogo-aperto');
    if (conStoria && history.state?.vino) history.back();
    else if (location.hash.startsWith('#vino=')) history.replaceState(null, '', location.pathname + location.search);
    conStoria = false;
    aperto?.focus();
  });
  // Clic sullo sfondo scuro fuori dalla scheda
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  // Tasto "indietro": chiude la finestra
  window.addEventListener('popstate', () => {
    if (dlg.open && !location.hash.startsWith('#vino=')) { conStoria = false; dlg.close(); }
  });

  document.getElementById('lista-vini')?.addEventListener('click', e => {
    const b = e.target.closest('.vino-scheda');
    if (b) apri(b.dataset.vino, { origine: b });
  });

  // Link diretto a un vino (es. rossi.html#vino=turriga-igt)
  const m = location.hash.match(/^#vino=(.+)$/);
  if (m) apri(decodeURIComponent(m[1]), { storia: false });
}

/* ---------- 9. Avvio ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  const cat = document.body.dataset.categoria || '';

  // Compatibilità con i vecchi link del sito precedente (es. #/categoria/rosso)
  const vecchio = location.hash.match(/^#\/categoria\/(\w+)/);
  if (vecchio) {
    const mappa = { bianco: 'bianchi.html', rosso: 'rossi.html', bollicina: 'bollicine.html', rose: 'rosati.html' };
    if (mappa[vecchio[1]]) { location.replace(mappa[vecchio[1]]); return; }
  }

  renderBarraCategorie(CATEGORIE[cat] ? cat : '');
  renderFooter();

  const haHome = document.getElementById('griglia-categorie');
  if (!CATEGORIE[cat] && !haHome) return;     // pagine di testo (privacy): niente dati

  const dati = await caricaDati();
  FASCE = new Map((dati.calici || []).map(c => [c.id, { ...c, prezzo: Number(c.prezzo) || 0, ordine: Number(c.ordine) || 0 }]));
  const vini = dati.vini.map(v => ({
    ...v,
    nome: v.nome || '', prezzo: Number(v.prezzo) || 0, disponibile: v.disponibile !== false,
  }));
  if (CATEGORIE[cat]) {
    renderCategoria(cat, vini);
    preparaDettaglio(vini.filter(v => v.categoria === cat));
  } else {
    renderHome(vini);
    renderCalici(vini);
  }
});

/* ---------- 10. Statistiche anonime ----------
   Conta le visite e il tempo passato sul sito per il report del pannello.
   Nessun cookie, nessun dato personale: un codice casuale in sessionStorage
   che sparisce chiudendo la scheda. Il tempo conta solo con la pagina in
   primo piano. Non conta i robot né chi è entrato nel pannello admin su
   questo dispositivo. */
(() => {
  try {
    const cfg = window.SUPABASE_CONFIG || {};
    if (!cfg.url || !cfg.anonKey) return;
    if (navigator.webdriver || /bot|crawl|spider|preview|lighthouse/i.test(navigator.userAgent)) return;
    if (Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k))) return;

    let id = sessionStorage.getItem('vdn-visita');
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem('vdn-visita', id); }

    const base = `${cfg.url.replace(/\/+$/, '')}/rest/v1/rpc/`;
    const headers = { apikey: cfg.anonKey, 'Content-Type': 'application/json' };
    if (cfg.anonKey.startsWith('eyJ')) headers.Authorization = `Bearer ${cfg.anonKey}`;
    const chiama = (funzione, corpo) => fetch(base + funzione, {
      method: 'POST', headers, body: JSON.stringify(corpo), keepalive: true, cache: 'no-store',
    }).catch(() => {});

    const pagina = (location.pathname.split('/').pop().replace(/\.html$/, '') || 'home').slice(0, 40);
    chiama('registra_visita', { p_sessione: id, p_pagina: pagina });

    // secondi già passati nelle pagine precedenti di questa visita
    let secondi = Number(sessionStorage.getItem('vdn-secondi')) || 0;
    let inizio = document.visibilityState === 'visible' ? Date.now() : null;
    let inviati = -1;
    const totale = () => secondi + (inizio ? Math.round((Date.now() - inizio) / 1000) : 0);
    const invia = () => {
      const t = totale();
      sessionStorage.setItem('vdn-secondi', String(t));
      if (t !== inviati) { inviati = t; chiama('aggiorna_durata', { p_sessione: id, p_secondi: t }); }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { invia(); secondi = totale(); inizio = null; }
      else inizio = Date.now();
    });
    addEventListener('pagehide', invia);
    setInterval(() => { if (document.visibilityState === 'visible') invia(); }, 30000);
  } catch { /* le statistiche non devono mai bloccare la carta */ }
})();
