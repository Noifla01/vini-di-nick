# Guida: mettere online la carta con Supabase

Tempo richiesto: circa 20–30 minuti, una volta sola.
Alla fine avrai la carta dei vini letta dal database e il pannello **admin.html**
per cambiare prezzi, disponibilità e foto anche dallo smartphone.

> Finché non completi i passi 1–6, il sito continua a funzionare come prima
> usando la copia di riserva `js/vini.js`.

---

## 0. Prova in locale con Docker (facoltativo, consigliato)

Supabase gira anche sul tuo PC, in Docker: utile per provare tutto prima di andare online.
Questo progetto usa **porte proprie (553xx)**, così non si mescola con altri progetti
Supabase locali (es. `noifladigitalstudio`, che usa le 543xx).

Serve **Docker Desktop** avviato. Da PowerShell nella cartella `sito`:

```powershell
npm install
```

```powershell
npm run db:start
```

La prima volta scarica le immagini Docker (qualche minuto). Poi crea il database
`vini-di-nick`, applica la migrazione dello schema e carica i 47 vini da `supabase/seed.sql`.
Le registrazioni pubbliche sono già disattivate in `supabase/config.jsonc`.

| Cosa | Indirizzo |
|---|---|
| Studio (pannello di Supabase) | http://127.0.0.1:55323 |
| API | http://127.0.0.1:55321 |
| Database (Postgres) | `postgresql://postgres:postgres@127.0.0.1:55322/postgres` |

**Foto su Storage locale:** crea `.env` con URL e chiave segreta del locale (`npm run db:status`
mostra `API_URL` e `SERVICE_ROLE_KEY`), poi lancia `npm run foto` e `npm run migra`.

**Utente admin locale:** Studio → **Authentication** → **Users** → **Add user** →
**Create new user** (spunta *Auto Confirm User*).

**Apri il sito:** il sito, aperto da `localhost`, usa da solo il Supabase locale
(vedi `js/supabase-config.js`):

```powershell
npm run sito
```

Carta su http://localhost:5500 · pannello su http://localhost:5500/admin.html

Comandi utili:

| Comando | Effetto |
|---|---|
| `npm run db:status` | indirizzi e chiavi del Supabase locale |
| `npm run db:stop` | ferma i container (i dati restano) |
| `npm run db:reset` | **cancella** e ricrea il database locale da migrazione + seed (utenti e foto caricate si perdono) |

---

## 1. Crea il progetto gratuito

1. Vai su **https://supabase.com** → **Start your project** e accedi (anche con GitHub).
2. **New project**:
   - **Name:** `vini-di-nick`
   - **Database Password:** generane una forte e **salvala** (non serve tutti i giorni, ma non si recupera).
   - **Region:** **Central EU (Frankfurt)**: i dati restano in Europa (serve per la privacy).
   - **Plan:** Free.
3. Attendi 1–2 minuti che il progetto sia pronto.

> ℹ️ Nel piano gratuito un progetto **senza alcuna visita per 7 giorni** viene messo in pausa.
> Con la carta consultata ogni giorno non succede; se dovesse capitare (es. chiusura per ferie)
> il sito mostra automaticamente la copia di riserva e basta premere **Restore** nella dashboard.

## 2. Crea tabella, sicurezza e bucket foto

1. Nel menu a sinistra apri **SQL Editor** → **New query**.
2. Apri il file `supabase/migrations/20261211000000_schema_vini.sql`, copia **tutto** e incollalo.
3. Premi **Run**. Deve comparire *Success. No rows returned*.
4. Ripeti con il file `supabase/migrations/20261211010000_schede_dettagliate.sql`
   (aggiunge i campi della scheda completa: denominazione, gradazione, affinamento,
   temperatura di servizio e descrizione lunga).
   Poi ancora con `supabase/migrations/20261211020000_calici.sql` (vino al calice:
   crea le 4 fasce Locale 4 €, Prosecco 5 €, Standard 6 €, Premium 8 €, modificabili
   dal pannello con il pulsante «Prezzi al calice»).
5. Controlla:
   - **Table Editor** → c'è la tabella `vini` (vuota) con lo scudo verde *RLS enabled*;
   - **Storage** → c'è il bucket `vini-img` segnato come **Public**.

## 3. Blocca le registrazioni

Le regole di sicurezza permettono di modificare la carta a **chiunque abbia fatto login**:
per questo nessuno deve potersi registrare da solo.

1. **Authentication** → **Sign In / Providers** (o *Providers* → *Email*).
2. Disattiva **Allow new users to sign up** → **Save**.
3. Lascia attivo il provider **Email** (serve per il login con email e password).
4. Sempre in **Authentication**, nelle impostazioni delle password (*Password Requirements*
   o *Policies*): **lunghezza minima 12** e requisiti **minuscole, maiuscole e numeri**.
   Se il piano lo permette, attiva anche **Leaked password protection** (blocca le password
   già uscite in furti di dati noti).

## 4. Crea l'utente amministratore

1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Inserisci l'email e una password robusta (almeno 12 caratteri).
3. Spunta **Auto Confirm User** → **Create user**.

Questo è l'account con cui entrerai in `admin.html`. Per più persone del personale
puoi creare altri utenti allo stesso modo.

## 5. Collega il sito al database

1. **Project Settings** (ingranaggio) → **API** / **Data API** e **API Keys**.
2. Copia:
   - **Project URL** (es. `https://abcdefgh.supabase.co`)
   - la chiave **anon public** (oppure la nuova **Publishable key** `sb_publishable_…`)
3. Apri `js/supabase-config.js` e incollali tra gli apici:

   ```js
   window.SUPABASE_CONFIG = {
     url: 'https://abcdefgh.supabase.co',
     anonKey: 'eyJhbGciOi…',
     bucket: 'vini-img',
   };
   ```

> ✅ La chiave *anon / publishable* è fatta per stare nel sito pubblico: grazie alle regole RLS
> permette solo di **leggere** la carta.
> ⛔ La chiave **service_role / secret** invece **non va mai** in questo file né su GitHub.

## 6. Carica i 47 vini iniziali

Serve [Node.js](https://nodejs.org) (versione 20 o superiore). Apri PowerShell nella cartella `sito`.

### Modo consigliato: foto migliorate su Supabase Storage

1. Installa gli strumenti (una volta):

   ```powershell
   npm install
   ```

2. Migliora le 42 foto (nitidezza, luce, formato uniforme 480×640, metadati rimossi).
   Il risultato va in `img/vini-ottimizzate/`; gli originali non vengono toccati:

   ```powershell
   npm run foto
   ```

3. Crea il file delle chiavi segrete partendo dal modello:

   ```powershell
   Copy-Item .env.example .env
   ```

   Apri `.env` e compila `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`
   (**Project Settings → API Keys → service_role / Secret key**).
   Il file `.env` è escluso da git: resta solo sul tuo computer.

4. Lancia la migrazione:

   ```powershell
   npm run migra
   ```

   Lo script carica le foto nel bucket `vini-img/migrazione/`, uniforma
   "Trentino" → "Trentino-Alto Adige", ignora gli abbinamenti e inserisce i 47 vini.
   Se qualcosa va storto puoi **rilanciarlo**: aggiorna i vini esistenti, non crea doppioni.

5. Fatto questo, puoi cancellare `.env` (o almeno tenerlo al sicuro).

### Alternativa senza chiave segreta

```powershell
npm run migra:sql
```

Crea `supabase/seed.sql` (già presente nel progetto): incollalo nell'**SQL Editor** e premi **Run**.
In questo caso le foto restano quelle pubblicate con il sito (`img/vini/…`);
quando sostituirai una foto dal pannello admin, la nuova andrà su Supabase Storage.

### Controllo

**Table Editor → vini**: devono esserci 47 righe.

## 7. Pubblica

1. Fai commit e push di tutti i file su GitHub (`.env`, `node_modules/` e
   `img/vini-ottimizzate/` sono già esclusi da `.gitignore`).
2. Pubblica su Cloudflare Pages con `npm run pubblica` (la prima volta: `npx wrangler login`).
3. Apri la carta dal telefono: deve mostrare i vini come prima.
   Per esserne sicuro: nel pannello admin metti un vino "Non disponibile" e ricarica la carta:
   deve apparire attenuato con la scritta *Momentaneamente non disponibile*.

## 8. Uso quotidiano del pannello

- Indirizzo: **`https://vini-di-nick.pages.dev/admin.html`** (oppure "Area personale" in fondo
  alla carta). Non compare su Google.
- Sullo smartphone: apri la pagina → *Condividi* → **Aggiungi a schermata Home**, così
  diventa un'icona come un'app.
- **Vino finito** → tocca l'interruttore *Disponibile*: si salva subito.
  Sulla carta resta visibile ma attenuato (il cliente può nasconderlo con l'interruttore).
- **Nuovo vino / modifica** → *Aggiungi vino* o *Modifica*. La foto si può scattare
  direttamente col telefono: viene ritagliata a 3:4 e compressa prima dell'invio.
- **Elimina** → chiede conferma e cancella vino e foto. La foto resta se è usata
  anche da un altro vino. Se il vino tornerà, meglio usare l'interruttore.

## Problemi comuni

| Sintomo | Causa probabile |
|---|---|
| Il pannello dice *Supabase non è configurato* | `js/supabase-config.js` vuoto o non pubblicato |
| *Email o password non corretti* | Utente non creato o non confermato (passo 4) |
| Le modifiche non si salvano, *Permesso negato* | Sessione scaduta: premi *Esci* e rientra |
| La carta mostra ancora i vecchi dati | Progetto in pausa, URL/chiave errati o cache: guarda la console del browser |
| `npm run migra` → *Mancano SUPABASE_URL…* | File `.env` non creato o non compilato |
| Dopo aver cambiato CSS/JS il telefono vede la versione vecchia | Aumenta `?v=2` → `?v=3` nei file HTML |

## File coinvolti

```
supabase/migrations/…schema_vini.sql   tabella, regole RLS, bucket (passo 2)
supabase/migrations/…schede_dettagliate.sql  campi della scheda completa (passo 2)
js/schede.js               testi delle schede (riserva e migrazione)
supabase/migrations/…calici.sql   fasce e prezzi al calice (passo 2)
scripts/aggiungi-calice.js foto con il calice accanto alla bottiglia (npm run foto:calice)
img/vini-calice/           foto con il calice (caricate da npm run migra)
supabase/config.jsonc      configurazione del Supabase locale (Docker)
scripts/server-locale.js   server del sito in locale (npm run sito)
supabase/seed.sql          i 47 vini in SQL (alternativa al passo 6)
js/supabase-config.js      URL e chiave pubblica (passo 5)
scripts/migliora-foto.js   miglioramento foto (npm run foto)
scripts/migra-vini.js      migrazione (npm run migra / migra:sql)
admin.html, js/admin.js, css/admin.css   pannello di gestione
js/vini.js                 copia di riserva della carta
```
