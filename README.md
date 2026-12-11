# I Vini di Nick – Carta dei vini online

Web app per la carta dei vini di Le Tradizioni di Nick (Alfonsine):
pagine statiche (HTML + CSS + Bootstrap 5.3 + JavaScript vanilla) che leggono i vini
da un database **Supabase**, con un **pannello di gestione** protetto da login.
Si apre dai QR code stampati sulla carta cartacea ed è pensato per smartphone.

👉 **Prima configurazione:** segui [GUIDA-SUPABASE.md](GUIDA-SUPABASE.md).

## Struttura

```
index.html            pagina iniziale con le 4 categorie
bianchi.html          vini bianchi
rossi.html            vini rossi
bollicine.html        bollicine
rosati.html           rosati
privacy.html          informativa privacy e cookie
admin.html            pannello di gestione (login, non collegato dal sito)
css/style.css         grafica del sito
css/admin.css         grafica del pannello
js/supabase-config.js URL e chiave pubblica di Supabase
js/main.js            logica del sito + dati del locale (footer)
js/admin.js           logica del pannello
js/vini.js            copia di riserva della carta (usata se Supabase non risponde)
js/schede.js          copia di riserva delle schede dettagliate (finestra del vino)
img/vini/             foto originali delle bottiglie (WebP, 480×640)
img/vini-calice/      foto con il calice accanto alla bottiglia (npm run foto:calice)
supabase/migrations/  tabella, regole di sicurezza (RLS), bucket foto
supabase/config.jsonc configurazione Supabase locale in Docker (porte 553xx)
supabase/seed.sql     i 47 vini iniziali in SQL
scripts/              migliora-foto.js e migra-vini.js (solo sul tuo computer)
```

## Aggiornare la carta

Dal pannello **admin.html** (anche dallo smartphone):

- **vino finito:** interruttore *Disponibile*. Sulla carta resta visibile, attenuato,
  con la scritta *Momentaneamente non disponibile*; i clienti possono nasconderlo.
- **prezzo, descrizione, badge:** *Modifica*.
- **nuovo vino:** *Aggiungi vino*, con foto scattata o scelta dal telefono
  (ritagliata a 3:4 e compressa automaticamente).
- **eliminare:** *Elimina*, con conferma.

Le modifiche sono online subito, senza commit.
Se modifichi `css/*.css` o `js/*.js`, aumenta il numero `?v=2` → `?v=3` nei file HTML.

## Dati del locale

In cima a `js/main.js` (oggetto `LOCALE`): indirizzo, telefono, social,
**ragione sociale e P.IVA da completare**, link portfolio Noifla.
Completa anche i campi gialli in `privacy.html`.

## Pubblicazione su Cloudflare Pages

Il sito è ospitato su **Cloudflare Pages**, progetto `vini-di-nick`:
**https://vini-di-nick.pages.dev/**

```powershell
npm run pubblica
```

copia in `dist/` solo i file del sito (niente script, database, `.env`) e la carica
su Cloudflare. La prima volta chiede il login: `npx wrangler login`.

Il vecchio indirizzo GitHub Pages (`https://noifla01.github.io/vini-di-nick/`) resta attivo
solo per **reindirizzare** al nuovo: i QR code già stampati continuano a funzionare.
Per i QR nuovi usa l'indirizzo Cloudflare.

`.env`, `node_modules/` e `img/vini-ottimizzate/` sono esclusi da git (`.gitignore`).
