/* =====================================================================
   CONFIGURAZIONE SUPABASE – I Vini di Nick
   ---------------------------------------------------------------------
   Il sito sceglie da solo quale Supabase usare:
   • aperto da localhost / 127.0.0.1  → Supabase LOCALE in Docker
     (npx supabase start, porte 553xx: vedi supabase/config.jsonc)
   • aperto online (Cloudflare Pages) → Supabase CLOUD (valori sotto)

   Dove trovare i valori del CLOUD:
   Supabase → il tuo progetto → Project Settings → API (o "Data API")
     • url ......... "Project URL", es. https://abcdefgh.supabase.co
     • anonKey ..... chiave "anon public" (oppure "Publishable key")

   La chiave anon/publishable È FATTA PER STARE NEL SITO PUBBLICO: permette
   solo ciò che le regole RLS consentono (leggere i vini).

   ⚠ NON mettere MAI qui la chiave "service_role" / "secret":
     quella va solo nel file .env sul tuo computer per la migrazione.

   Finché i valori del cloud restano vuoti, online il sito mostra la carta
   di riserva di js/vini.js.
   ===================================================================== */

(() => {
  const SVILUPPO_LOCALE = ['localhost', '127.0.0.1'].includes(location.hostname);

  const LOCALE = {
    url: 'http://127.0.0.1:55321',
    // Chiave pubblica standard del Supabase locale (uguale per tutti, non segreta)
    anonKey: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
  };

  const CLOUD = {
    url: 'https://wmnchakwqaivvizezmlp.supabase.co',  // progetto vini-di-nick (UE, Francoforte)
    anonKey: 'sb_publishable_6vT-8z-OTC2bobNtFnhH8Q_H1SWdVA5',  // chiave pubblica (publishable): può stare nel sito
  };

  window.SUPABASE_CONFIG = { ...(SVILUPPO_LOCALE ? LOCALE : CLOUD), bucket: 'vini-img', locale: SVILUPPO_LOCALE };
})();
