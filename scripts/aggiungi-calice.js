/* =====================================================================
   FOTO CON IL CALICE – I Vini di Nick
   ---------------------------------------------------------------------
   Prende la foto dei vini serviti AL CALICE (campo calice in js/vini.js)
   e le affianca, in primo piano a destra, un calice del vino giusto:
     • rossi .............. ballon con vino rosso
     • bianchi ............ tulipano con vino bianco
     • rosati ............. tulipano con vino rosato
     • bollicine .......... flûte con spumante e bollicine
     • frizzanti (Lambrusco, Rambela) .. tulipano con le bollicine
   Il calice è calcolato pixel per pixel sulla foto: il vetro lascia vedere
   e piega lo sfondo, il vino lo filtra (assorbimento per canale, come la luce
   vera: rossi scuri al centro e rubino sul bordo, bianchi dorati e luminosi),
   più riflessi, menisco, bollicine, ombra e riflesso sul piano lucido.

   Uso:   npm run foto:calice            (tutti i vini al calice)
          npm run foto:calice -- turriga.webp follador.webp   (solo alcune)
   Legge:   img/vini-ottimizzate/  (se manca: img/vini/)
   Scrive:  img/vini-calice/   (WebP 480×640, gli originali non si toccano;
            le foto di vini non più al calice vengono tolte)
   ===================================================================== */

import { readFile, readdir, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SORGENTE = existsSync(path.join(RADICE, 'img', 'vini-ottimizzate'))
  ? path.join(RADICE, 'img', 'vini-ottimizzate') : path.join(RADICE, 'img', 'vini');
const USCITA = path.join(RADICE, 'img', 'vini-calice');
const W = 480, H = 640;                 // spazio delle coordinate (posizioni e misure dei calici)
const USCITA_L = 960, USCITA_A = 1280;  // dimensione delle foto finali

// Vini frizzanti fuori dalla categoria bollicine (id di js/vini.js)
const FRIZZANTI = new Set(['nero-di-lambrusco-emilia-igt', 'rambela-famoso-frizzante']);

/* ---------- Forme dei calici (viewBox 0 0 160 300, base del piede a y≈292) ---------- */
// Profilo sinistro della coppa (dal bordo al gambo): M p0 C p1 p2 p3 C p4 p5 p6
const FORME = {
  ballon:   { coppa: 'M33,14 C24,62 10,112 30,150 C44,174 66,180 76,184', bordoRx: 47, gamboDa: 184, piedeRx: 50, livello: 112, liquidoRx: 63 },
  tulipano: { coppa: 'M44,18 C34,60 24,104 36,142 C46,168 66,176 76,180', bordoRx: 36, gamboDa: 180, piedeRx: 44, livello: 104, liquidoRx: 49 },
  flute:    { coppa: 'M56,6 C50,60 48,118 58,150 C64,168 72,174 77,178',  bordoRx: 24, gamboDa: 178, piedeRx: 38, livello: 44,  liquidoRx: 26 },
};

/* ---------- Ottica del vino (legge di Beer–Lambert) ----------
   T ......... quanta luce passa per ogni canale R,G,B attraverso uno spessore di vino
   bordo ..... colore dove il vino è sottile (bordo del calice, "unghia")
   diff ...... luce diffusa dentro il vino (i bianchi "si accendono" in controluce) */
const OTTICA = {
  rosso:     { T: [0.42, 0.035, 0.06], bordo: [0.66, 0.07, 0.11], diff: [0.05, 0.004, 0.008], spessore: 1.7 },
  lambrusco: { T: [0.40, 0.03, 0.13],  bordo: [0.62, 0.07, 0.26], diff: [0.05, 0.005, 0.02],  spessore: 1.6 },
  bianco:    { T: [0.97, 0.90, 0.60],  bordo: [1.0, 0.96, 0.78],  diff: [0.08, 0.065, 0.02],  spessore: 1.0 },
  albana:    { T: [0.96, 0.82, 0.44],  bordo: [1.0, 0.92, 0.64],  diff: [0.10, 0.07, 0.015],  spessore: 1.0 },
  rosato:    { T: [0.97, 0.64, 0.56],  bordo: [1.0, 0.80, 0.72],  diff: [0.09, 0.04, 0.03],   spessore: 1.0 },
  bollicine: { T: [0.97, 0.93, 0.72],  bordo: [1.0, 0.97, 0.84],  diff: [0.07, 0.06, 0.025],  spessore: 0.9 },
};
const CALDO = [1, 0.96, 0.88];      // colore dei riflessi (luce calda della foto)
const SS = 3;                        // supersampling: si disegna a 3× e si riduce (bordi morbidi)

const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gauss = (x, s) => Math.exp(-(x / s) * (x / s));

// Profilo della coppa: raggio in funzione dell'altezza (dalle curve di FORME)
function profilo(f) {
  const n = f.coppa.match(/-?\d+(\.\d+)?/g).map(Number);
  const P = []; for (let i = 0; i < n.length; i += 2) P.push([n[i], n[i + 1]]);
  const punti = [];
  for (const [a, b, c, d] of [[P[0], P[1], P[2], P[3]], [P[3], P[4], P[5], P[6]]]) {
    for (let i = 0; i <= 300; i++) {
      const t = i / 300, m = 1 - t;
      const w = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
      punti.push([80 - (w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0]), w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1]]);
    }
  }
  punti.sort((p, q) => p[1] - q[1]);
  const yBordo = P[0][1], yFondo = P[6][1];
  const raggio = gy => {
    if (gy <= yBordo) return punti[0][0];
    if (gy >= yFondo) return punti[punti.length - 1][0];
    let lo = 0, hi = punti.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (punti[m][1] < gy) lo = m; else hi = m; }
    const [r1, y1] = punti[lo], [r2, y2] = punti[hi];
    return y2 === y1 ? r1 : r1 + (r2 - r1) * (gy - y1) / (y2 - y1);
  };
  return { raggio, yBordo, yFondo, rMax: Math.max(...punti.map(p => p[0])) };
}

// Distanza approssimata (in unità del calice) dal contorno di un'ellisse
function distEllisse(dx, dy, rx, ry) {
  const e = (dx / rx) ** 2 + (dy / ry) ** 2;
  const g = Math.hypot(2 * dx / (rx * rx), 2 * dy / (ry * ry)) || 1e-6;
  return { e, d: Math.abs(e - 1) / g };
}

/* Disegna il calice pixel per pixel sopra la foto (già ingrandita SS volte):
   vetro trasparente con rifrazione dello sfondo, vino con assorbimento realistico,
   riflessi, menisco, bollicine, ombra e riflesso sul piano lucido. */
function disegnaCalice(out, base, sfoc, WS, HS, tipo, posa, seme) {
  const f = FORME[tipo.forma], ott = OTTICA[tipo.ottica];
  const { raggio, yBordo, yFondo, rMax } = profilo(f);
  const k = posa.altezza / 300 * SS;
  const X0 = posa.x * SS, YB = posa.yBase * SS;
  const cxI = X0 + 80 * k;
  const rBordo = raggio(yBordo), ryBordo = rBordo * 0.12;
  const yL = f.livello, rL = raggio(yL), ryL = rL * 0.12;
  const fr = f.piedeRx, fry = fr * 0.13;
  const strato = new Float32Array(WS * HS * 4);   // il calice da solo (per il riflesso)

  const pix = (buf, x, y) => {
    const xi = Math.min(WS - 1, Math.max(0, Math.round(x))), yi = Math.min(HS - 1, Math.max(0, Math.round(y)));
    const i = (yi * WS + xi) * 3;
    return [buf[i] / 255, buf[i + 1] / 255, buf[i + 2] / 255];
  };
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const xDa = Math.floor(cxI - (Math.max(rMax, fr) + 6) * k), xA = Math.ceil(cxI + (Math.max(rMax, fr) + 6) * k);
  const yDa = Math.floor(YB + (yBordo - ryBordo - 3 - 292) * k), yA = Math.ceil(YB + 8 * k);

  // 1. Ombra morbida sotto il piede
  for (let Y = yDa; Y < Math.min(HS, yA + 4 * k); Y++) for (let X = xDa; X < xA; X++) {
    const gx = (X - X0) / k - 80, gy = (Y - YB) / k + 292;
    const s = Math.exp(-((gx / (fr * 1.25)) ** 2) - ((gy - 291.5) / 3.4) ** 2) * 0.55
            + Math.exp(-((gx / (fr * 0.9)) ** 6) - ((gy - 292) / 1.2) ** 2) * 0.3;
    if (s < 0.004) continue;
    const i = (Y * WS + X) * 3;
    for (let c = 0; c < 3; c++) out[i + c] *= 1 - Math.min(0.8, s);
  }

  // 2. Calice
  for (let Y = Math.max(0, yDa); Y < Math.min(HS, yA); Y++) for (let X = Math.max(0, xDa); X < Math.min(WS, xA); X++) {
    const gy = (Y - YB) / k + 292, dx = (X - X0) / k - 80;
    let c = null;
    const bg = pix(base, X, Y);

    // Piede (ellisse vista dall'alto + spessore del bordo)
    const piede = distEllisse(dx, gy - 290, fr, fry);
    const sotto = distEllisse(dx, gy - 291.3, fr, fry);
    if (piede.e <= 1 || (sotto.e <= 1 && gy > 290)) {
      c = bg.map(v => v * 0.8);
      const anello = gauss(piede.d, 0.55) * (gy > 290 ? 0.75 : 0.45);
      const labbro = sotto.e <= 1 && gy > 290 ? gauss(sotto.d, 0.5) * 0.55 : 0;
      const luce = Math.exp(-((dx / 4) ** 2) - ((gy - 289.2) / 1.2) ** 2) * 0.6;
      c = c.map((v, j) => v + CALDO[j] * (anello + labbro + luce + 0.04));
    } else if (gy > yFondo - 1 && gy < 290) {
      // Gambo: sottile, si allarga dove tocca coppa e piede
      const rs = 2.4 + liscio(yFondo + 10, yFondo - 1, gy) * 2.2 + ((Math.max(0, gy - 283) / 7) ** 2) * 9;
      if (Math.abs(dx) <= rs) {
        const u = dx / rs, au = Math.abs(u);
        const dietro = pix(sfoc, cxI - dx * k * 3, Y);
        c = dietro.map(v => v * 0.72 * (1 - 0.45 * liscio(0.7, 1, au)));
        const riflesso = 0.9 * gauss(u + 0.38, 0.2) + 0.35 * gauss(u - 0.55, 0.13) + 0.25 * liscio(0.9, 1, au);
        c = c.map((v, j) => v + CALDO[j] * riflesso);
      }
    }
    if (!c && gy >= yBordo - ryBordo && gy <= yFondo) {
      const r = raggio(gy);
      let dentro = gy >= yBordo && Math.abs(dx) <= r;
      if (!dentro && gy < yBordo) dentro = distEllisse(dx, gy - yBordo, rBordo, ryBordo).e <= 1;
      if (dentro) {
        const rr = gy < yBordo ? rBordo : r;
        const u = dx / rr, au = Math.min(1, Math.abs(u));
        // Dove siamo: vetro vuoto, superficie del vino o vino visto attraverso la parete
        let zona = 'vuoto';
        if (gy >= yL - ryL) {
          const sx = dx / rL;
          if (Math.abs(sx) <= 1) {
            const h = ryL * Math.sqrt(1 - sx * sx);
            zona = gy > yL + h ? 'vino' : gy >= yL - h ? 'superficie' : 'vuoto';
          } else if (gy > yL) zona = 'vino';
        }
        if (zona === 'vuoto') {
          // Vetro vuoto: lo sfondo si vede, appena scurito e piegato verso i bordi
          const pieg = pix(base, X - u * liscio(0.6, 1, au) * 3 * k, Y);
          c = pieg.map(v => v * (0.93 - 0.18 * liscio(0.75, 1, au)));
        } else if (zona === 'vino') {
          // Vino: lo sfondo arriva capovolto e sfocato (lente), filtrato dal vino
          const L = Math.sqrt(1 - au * au) * (rr / rMax) * 2 * ott.spessore + 0.08;
          const dietro = pix(sfoc, cxI - u * rr * k * 0.55, Y - (gy - yL) * k * 0.15);
          const l = lum(dietro);
          c = dietro.map((v, j) => v * 1.3 * Math.pow(ott.T[j], L) + ott.diff[j] * (0.35 + l));
          const unghia = liscio(0.8, 1, au) * 0.55;
          c = c.map((v, j) => v * (1 - unghia) + ott.bordo[j] * (0.35 + l * 0.9) * unghia);
          // il fondo della coppa, dove il vino è poco, è più chiaro e caldo
          const punta = liscio(yFondo - 22, yFondo - 2, gy) * 0.35;
          c = c.map((v, j) => v * (1 - punta) + ott.bordo[j] * (0.3 + l) * punta);
        } else {
          // Superficie vista dall'alto: riflette la luce dietro, menisco chiaro sul bordo
          const v = (gy - yL) / ryL;          // -1 lato lontano … +1 lato vicino
          const dietro = pix(sfoc, cxI - dx * k * 0.3, Y - ryL * k * 4);
          c = dietro.map((x, j) => x * 1.15 * Math.pow(ott.T[j], 0.7 * ott.spessore) + ott.diff[j] * 0.7);
          c = c.map((x, j) => x + CALDO[j] * 0.1 * (1 - v) * 0.5);
          const men = gauss(distEllisse(dx, gy - yL, rL, ryL).d, 0.6);
          c = c.map((x, j) => x + CALDO[j] * men * (v > 0 ? 0.55 : 0.3));
        }
        // Parete di vetro: bordi scuri e poi una linea di luce, riflessi verticali
        const tt = (gy - yBordo) / (yFondo - yBordo);
        c = c.map(x => x * (1 - 0.3 * liscio(0.86, 0.96, au)));
        const filo = liscio(0.95, 0.99, au) * 0.42;
        const s1 = 0.85 * gauss(u + 0.6, 0.075) * liscio(0.03, 0.14, tt) * (1 - liscio(0.55, 0.85, tt));
        const s2 = 0.45 * gauss(u - 0.73, 0.04) * liscio(0.08, 0.22, tt) * (1 - liscio(0.4, 0.62, tt));
        const s3 = 0.3 * gauss(u + 0.25, 0.05) * liscio(0.72, 0.8, tt) * (1 - liscio(0.85, 0.95, tt));
        const velo = 0.05 * gauss(u + 0.4, 0.35);
        c = c.map((x, j) => x + CALDO[j] * (filo + s1 + s2 + s3 + velo));
        // Bordo della bocca (anello sottile, più luminoso davanti)
        const anello = gauss(distEllisse(dx, gy - yBordo, rBordo, ryBordo).d, 0.5);
        c = c.map((x, j) => x + CALDO[j] * anello * (gy > yBordo ? 0.75 : 0.3));
      }
    }
    if (!c) continue;
    const i = (Y * WS + X) * 3, s = (Y * WS + X) * 4;
    for (let j = 0; j < 3; j++) { out[i + j] = Math.min(1, c[j]) * 255; strato[s + j] = out[i + j]; }
    strato[s + 3] = 1;
  }

  // 3. Bollicine: catenelle che salgono dal fondo (perlage), sparse e corona in superficie
  if (tipo.bollicine) {
    let r = seme;
    const caso = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const bolle = [];
    const flute = tipo.forma === 'flute';
    // catenelle: partono da un punto sul fondo, le bolle crescono e si distanziano salendo
    for (let s = 0; s < 2; s++) {
      const x0 = (caso() - 0.5) * (flute ? 5 : 9);
      let gy = yFondo - 4 - caso() * 6;
      while (gy > yL + 4) {
        const t = (yFondo - gy) / (yFondo - yL);
        bolle.push([x0 + (caso() - 0.5) * 0.7 + t * (s ? 1.5 : -1.5), gy, 0.28 + t * 0.4 + caso() * 0.12]);
        gy -= (1.3 + caso() * 1.6) * (1 + t * 1.6);
      }
    }
    for (let n = 0; n < (flute ? 22 : 12); n++) {           // bolle sparse
      const gy = yL + 6 + caso() * (yFondo - yL - 14);
      bolle.push([(caso() * 2 - 1) * raggio(gy) * 0.75, gy, 0.22 + caso() * caso() * 0.6]);
    }
    for (let n = 0; n < (flute ? 34 : 18); n++) {           // corona di spuma vicino alle pareti
      const sx = (caso() < 0.5 ? -1 : 1) * (0.55 + caso() * 0.45);
      bolle.push([sx * rL * 0.96, yL + ryL * Math.sqrt(1 - sx * sx) * (0.4 + caso() * 0.8), 0.25 + caso() * 0.4]);
    }
    for (const [bx, by, br] of bolle) {
      const R = br * k, BX = cxI + bx * k, BY = YB + (by - 292) * k;
      for (let Y = Math.floor(BY - R - 1); Y <= BY + R + 1; Y++) for (let X = Math.floor(BX - R - 1); X <= BX + R + 1; X++) {
        const d = Math.hypot(X - BX, Y - BY) / R;
        if (d > 1.05 || !strato[(Y * WS + X) * 4 + 3]) continue;
        const i = (Y * WS + X) * 3, s = (Y * WS + X) * 4;
        const orlo = 0.9 * gauss(d - 0.8, 0.17), punto = 0.9 * Math.exp(-(((X - BX + 0.35 * R) ** 2 + (Y - BY + 0.35 * R) ** 2) / (0.2 * R) ** 2));
        for (let j = 0; j < 3; j++) {
          out[i + j] = Math.min(255, out[i + j] * (1 - 0.2 * (1 - Math.min(1, d))) + 255 * CALDO[j] * (orlo + punto));
          strato[s + j] = out[i + j];
        }
      }
    }
  }

  // 4. Riflesso capovolto sul piano lucido, che svanisce
  const alto = 70 * k;
  for (let Y = YB; Y < Math.min(HS, YB + alto); Y++) {
    const src = Math.round(2 * YB - Y), t = (Y - YB) / alto, a = 0.24 * Math.pow(1 - t, 1.6);
    for (let X = Math.max(0, xDa); X < Math.min(WS, xA); X++) {
      const s = (src * WS + X) * 4;
      if (!strato[s + 3]) continue;
      const i = (Y * WS + X) * 3;
      for (let j = 0; j < 3; j++) out[i + j] = out[i + j] * (1 - a) + strato[s + j] * a;
    }
  }
}

/* ---------- Calice VERO (fotografato) ----------
   Per le foto elencate qui si usa la foto vera di un calice su fondo bianco
   invece del calice calcolato. Il fondo bianco diventa trasparente: vetro e vino
   filtrano la foto della bottiglia come farebbe un calice reale.
   Foto (Wikimedia Commons, crediti in privacy.html):
   • "Red Wine Glass" di André Karwath, CC BY-SA 3.0
     https://commons.wikimedia.org/wiki/File:Red_Wine_Glass.jpg
   • "White Wine Glas" di André Karwath, CC BY-SA 2.5
     https://commons.wikimedia.org/wiki/File:White_Wine_Glas.jpg
   • "Verre Champagne" di Berndt Fernow, pubblico dominio
     https://commons.wikimedia.org/wiki/File:Verre_Champagne.jpg
   Le foto dei vini che usano un calice CC BY-SA hanno la stessa licenza. */
// bocca/base/centro: misurati sulla foto del calice (pixel); largo: metà larghezza massima;
// soglia: quanto un pixel deve staccarsi dallo sfondo per essere "calice"; x/altezza: posa nella foto;
// contrasto (facoltativo): >1 accentua la differenza tra calice e sfondo
const RISORSE = path.join(RADICE, 'scripts', 'risorse');
const CALICE_ROSSO  = { file: path.join(RISORSE, 'calice-rosso-karwath.jpg'),  bocca: 38, base: 766, centro: 213, largo: 175, soglia: 0.06, x: 384, altezza: 300 };
const CALICE_BIANCO = { file: path.join(RISORSE, 'calice-bianco-karwath.jpg'), bocca: 37, base: 768, centro: 218, largo: 150, soglia: 0.06, x: 384, altezza: 300,
  contrasto: 1.35 };   // il bianco su fondo scuro risultava velato: stacca di più vino e vetro dallo sfondo
const FLUTE         = { file: path.join(RISORSE, 'flute-fernow.jpg'),          bocca: 45, base: 952, centro: 304, largo: 140, soglia: 0.08, x: 380, altezza: 330,
  // il gambo sulla tovaglia bianca quasi sparisce: qui la sua posizione (righe, centro, metà spessore)
  gambo: { da: 582, a: 838, centro: 313, mezzo: 9 } };
const CALICI_VERI = {
  'chianti-classico.webp': CALICE_ROSSO,
  'rondo.webp': CALICE_ROSSO,
  'burson-casa.webp': CALICE_ROSSO,
  'ribolla.webp': CALICE_BIANCO,
  'pinot-bianco.webp': CALICE_BIANCO,      // foto del Pinot Grigio Colli Orientali
  'scambio-casa.webp': CALICE_BIANCO,
  'rambela-casa.webp': CALICE_BIANCO,
  'itinera-prosecco.webp': FLUTE,          // Itinera Prima Classe Prosecco
};

async function caliceVero(out, WS, HS, cfg, yBase) {
  const c = await sharp(cfg.file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: cw, height: ch } = c.info, cp = c.data;
  // 1. Sfondo stimato riga per riga dalle due fasce laterali (dove non c'è il calice),
  //    poi ammorbidito in verticale: regge anche sfondi a due toni (muro + tovaglia)
  const xs = [Math.max(0, cfg.centro - cfg.largo - 60), Math.max(0, cfg.centro - cfg.largo - 10)];
  const xd = [Math.min(cw - 1, cfg.centro + cfg.largo + 10), Math.min(cw - 1, cfg.centro + cfg.largo + 60)];
  const media = (y, [a, b], k) => { let t = 0; for (let x = a; x <= b; x++) t += cp[(y * cw + x) * 3 + k]; return t / (b - a + 1); };
  const grezzo = Array.from({ length: ch }, (_, y) => [0, 1, 2].map(k => [media(y, xs, k), media(y, xd, k)]));
  const fascia = Array.from({ length: ch }, (_, y) => [0, 1, 2].map(k => {
    let l = 0, r = 0, n = 0;
    for (let d = -2; d <= 2; d++) { const yy = Math.min(ch - 1, Math.max(0, y + d)); l += grezzo[yy][k][0]; r += grezzo[yy][k][1]; n++; }
    return [l / n, r / n];
  }));
  const xm = (xs[0] + xs[1]) / 2, xM = (xd[0] + xd[1]) / 2;
  const sfondo = (x, y, k) => { const [l, r] = fascia[y][k]; return l + (r - l) * (x - xm) / (xM - xm); };
  // 2. Trasmissione (luce che passa) e luce aggiunta (riflessi) rispetto al bianco
  const T = new Float32Array(cw * ch * 3), L = new Float32Array(cw * ch * 3), M = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = (y * cw + x) * 3;
    let scarto = 0;
    for (let k = 0; k < 3; k++) {
      const bg = sfondo(x, y, k), r = cp[i + k] / bg;
      T[i + k] = Math.min(1, r); L[i + k] = Math.max(0, cp[i + k] - bg) / 255;
      scarto = Math.max(scarto, Math.abs(1 - r));
    }
    M[y * cw + x] = scarto > cfg.soglia ? 1 : 0;
  }
  // sagoma: per ogni riga, tra il primo e l'ultimo punto del calice; bordo morbido
  const S = new Float32Array(cw * ch);
  for (let y = cfg.bocca; y <= cfg.base; y++) {
    let a = -1, b = -1;
    for (let x = cfg.centro - cfg.largo; x <= cfg.centro + cfg.largo; x++) if (M[y * cw + x]) { if (a < 0) a = x; b = x; }
    const g = cfg.gambo;
    if (g && y >= g.da && y <= g.a) {          // all'altezza del gambo conta solo il gambo (niente pieghe della tovaglia)
      for (let x = g.centro - g.mezzo; x <= g.centro + g.mezzo; x++) S[y * cw + x] = 1;
    } else if (a >= 0 && b - a > 3) for (let x = a; x <= b; x++) S[y * cw + x] = 1;
  }
  const Sm = Float32Array.from(S);
  for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
    let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += S[(y + dy) * cw + x + dx];
    Sm[y * cw + x] = s / 9;
  }
  const bil = (buf, x, y, k) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const g = (xx, yy) => buf[(Math.min(ch - 1, Math.max(0, yy)) * cw + Math.min(cw - 1, Math.max(0, xx))) * 3 + k];
    return g(x0, y0) * (1 - fx) * (1 - fy) + g(x0 + 1, y0) * fx * (1 - fy) + g(x0, y0 + 1) * (1 - fx) * fy + g(x0 + 1, y0 + 1) * fx * fy;
  };
  const maschera = (x, y) => { const xi = Math.round(x), yi = Math.round(y); return xi < 0 || yi < 0 || xi >= cw || yi >= ch ? 0 : Sm[yi * cw + xi]; };

  // 3. Composizione: ombra, calice, riflesso sul piano lucido
  const sc = cfg.altezza * SS / (cfg.base - cfg.bocca), xC = cfg.x, YB = yBase * SS;
  const x0 = Math.max(0, (xC - 120) * SS), x1 = Math.min(WS, (xC + 120) * SS);
  for (let Y = (yBase - 20) * SS; Y < Math.min(HS, (yBase + 14) * SS); Y++) for (let X = x0; X < x1; X++) {
    const gx = (X / SS - xC) / 70, gy = (Y / SS - yBase + 2) / 7;
    const s = Math.exp(-gx * gx - gy * gy) * 0.5, i = (Y * WS + X) * 3;
    for (let k = 0; k < 3; k++) out[i + k] *= 1 - s;
  }
  const strato = new Float32Array(WS * HS * 4);
  for (let Y = Math.max(0, Math.floor((yBase - cfg.altezza - 10) * SS)); Y < Math.min(HS, YB + 6 * SS); Y++) for (let X = x0; X < x1; X++) {
    const sx = (X - xC * SS) / sc + cfg.centro, sy = (Y - YB) / sc + cfg.base;
    const m = maschera(sx, sy);
    if (m <= 0) continue;
    const t = [0, 1, 2].map(k => bil(T, sx, sy, k)), l = [0, 1, 2].map(k => bil(L, sx, sy, k));
    const mx = Math.max(...t), mn = Math.min(...t), sat = mx > 0 ? (mx - mn) / mx : 0;
    // il vetro (grigio neutro su fondo bianco) diventa luce in controluce; il vino scuro no
    let neutro = (1 - mn) * Math.max(0, 1 - sat * 3) * liscio(0.3, 0.6, mn);
    const g = cfg.gambo;
    if (g && sy >= g.da && sy <= g.a) {      // gambo ricostruito: riflesso centrale e bordi chiari, come una bacchetta di vetro
      const u = (sx - g.centro) / g.mezzo;
      if (Math.abs(u) <= 1) neutro = Math.max(neutro, 0.55 * Math.exp(-(((u + 0.3) / 0.25) ** 2)) + 0.2 * liscio(0.7, 1, Math.abs(u)));
    }
    const i = (Y * WS + X) * 3, s = (Y * WS + X) * 4;
    for (let k = 0; k < 3; k++) {
      let v = out[i + k] * Math.pow(t[k], 0.75) + 255 * (CALDO[k] * neutro * 1.35 + l[k] * 1.6);
      if (cfg.contrasto) v = out[i + k] + (v - out[i + k]) * cfg.contrasto;
      out[i + k] = out[i + k] * (1 - m) + Math.min(255, v) * m;
      strato[s + k] = out[i + k];
    }
    strato[s + 3] = m;
  }
  const alto = 70 * SS;
  for (let Y = YB; Y < Math.min(HS, YB + alto); Y++) {
    const src = Math.round(2 * YB - Y), a = 0.22 * Math.pow(1 - (Y - YB) / alto, 1.6);
    for (let X = x0; X < x1; X++) {
      const s = (src * WS + X) * 4; if (!strato[s + 3]) continue;
      const i = (Y * WS + X) * 3, aa = a * strato[s + 3];
      for (let k = 0; k < 3; k++) out[i + k] = out[i + k] * (1 - aa) + strato[s + k] * aa;
    }
  }
}

/* ---------- Quale calice per quale foto ---------- */
async function tipiPerFoto() {
  const sorgente = await readFile(path.join(RADICE, 'js', 'vini.js'), 'utf8');
  const VINI = new Function(`${sorgente}\n;return VINI;`)();
  const mappa = new Map();
  for (const v of VINI.filter(v => v.calice)) {
    const nome = v.immagine ? path.basename(v.immagine) : null;
    if (!nome || mappa.has(nome)) continue;
    let forma = 'tulipano', ottica, bollicine = FRIZZANTI.has(v.id);
    if (v.categoria === 'bollicine') { forma = 'flute'; ottica = 'bollicine'; bollicine = true; }
    else if (v.categoria === 'rosso') {
      if (bollicine) ottica = 'lambrusco';
      else { forma = 'ballon'; ottica = 'rosso'; }
    } else if (v.categoria === 'rosato') ottica = 'rosato';
    else ottica = /albana/i.test(v.vitigni) ? 'albana' : 'bianco';
    mappa.set(nome, { forma, ottica, bollicine });
  }
  return mappa;
}

async function main() {
  const solo = process.argv.slice(2);
  await mkdir(USCITA, { recursive: true });
  const tipi = await tipiPerFoto();
  // Toglie le foto di vini che non sono più al calice
  for (const f of await readdir(USCITA)) {
    if (!tipi.has(f)) { await rm(path.join(USCITA, f)); console.log(`  − ${f} (non più al calice)`); }
  }
  const file = [...tipi.keys()].filter(f => !solo.length || solo.includes(f)).sort();
  let n = 0;
  for (const [i, nome] of file.entries()) {
    const tipo = tipi.get(nome);
    if (!existsSync(path.join(SORGENTE, nome))) { console.warn(`! ${nome}: foto non trovata in ${path.relative(RADICE, SORGENTE)}, saltata`); continue; }
    // Calice in primo piano a destra; base più in basso della bottiglia (prospettiva)
    const posa = { x: 286, yBase: 612, altezza: tipo.forma === 'flute' ? 330 : 300 };
    const WS = W * SS, HS = H * SS;
    const grande = sharp(path.join(SORGENTE, nome));   // foto in alta risoluzione: niente riduzione intermedia
    const foto = await grande.clone().resize(WS, HS, { fit: 'cover', kernel: 'lanczos3' }).removeAlpha().raw().toBuffer();
    const sfocata = await grande.clone().resize(WS, HS, { fit: 'cover' }).removeAlpha().blur(4 * SS).raw().toBuffer();
    const out = Float32Array.from(foto);
    if (CALICI_VERI[nome]) await caliceVero(out, WS, HS, CALICI_VERI[nome], posa.yBase);
    else disegnaCalice(out, foto, sfocata, WS, HS, tipo, posa, 1000 + i * 37);
    await sharp(Buffer.from(Uint8ClampedArray.from(out)), { raw: { width: WS, height: HS, channels: 3 } })
      .resize(USCITA_L, USCITA_A, { kernel: 'lanczos3' })
      .webp({ quality: 84, effort: 6 })
      .toFile(path.join(USCITA, nome));
    n++;
    console.log(`  ✓ ${nome}  (${CALICI_VERI[nome] ? 'calice vero, foto' : tipo.forma}${tipo.bollicine ? ', bollicine' : ''})`);
  }
  console.log(`\n✓ ${n} foto con il calice in ${path.relative(RADICE, USCITA)}/`);
}

main().catch(e => { console.error('✗', e.message); process.exit(1); });
