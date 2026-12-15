-- =====================================================================
--  I VINI DI NICK – Statistiche visite (migrazione)
--  Conteggio anonimo delle visite e del tempo passato sul sito.
--  • nessun cookie, nessun indirizzo IP, nessun dato personale:
--    ogni visita è un codice casuale che vive solo finché la scheda
--    del browser resta aperta (sessionStorage)
--  • il sito pubblico può solo REGISTRARE (tramite funzioni che
--    controllano i valori), non può leggere la tabella
--  • il report lo leggono solo gli utenti autenticati (pannello admin)
--  • i dati più vecchi di 13 mesi vengono cancellati da soli
--  Si può rieseguire senza errori.
-- =====================================================================

-- ---------- 1. Tabella ----------
create table if not exists public.visite (
  sessione       uuid primary key,
  prima_pagina   text not null check (length(prima_pagina) <= 40),
  pagine         integer not null default 1 check (pagine between 1 and 500),
  secondi        integer not null default 0 check (secondi between 0 and 7200),
  creata_il      timestamptz not null default now(),
  aggiornata_il  timestamptz not null default now()
);

comment on table public.visite is 'Visite anonime al sito (una riga per scheda del browser)';

create index if not exists visite_creata_il_idx on public.visite (creata_il);

-- ---------- 2. Sicurezza ----------
alter table public.visite enable row level security;

drop policy if exists "Admin legge visite" on public.visite;
create policy "Admin legge visite"
  on public.visite for select
  to authenticated
  using (true);

revoke all on public.visite from anon, authenticated;
grant select on public.visite to authenticated;

-- ---------- 3. Registrazione (chiamate dal sito pubblico) ----------
-- Nuova visita, oppure una pagina in più nella stessa visita
create or replace function public.registra_visita(p_sessione uuid, p_pagina text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_sessione is null then return; end if;

  insert into public.visite (sessione, prima_pagina)
  values (p_sessione, left(coalesce(nullif(trim(p_pagina), ''), 'home'), 40))
  on conflict (sessione) do update
    set pagine = least(public.visite.pagine + 1, 500),
        aggiornata_il = now()
    where public.visite.creata_il > now() - interval '6 hours';

  -- pulizia: via le visite più vecchie di 13 mesi
  delete from public.visite where creata_il < now() - interval '13 months';
end;
$$;

-- Tempo passato sul sito (secondi con la pagina in primo piano, sommati su tutte le pagine)
create or replace function public.aggiorna_durata(p_sessione uuid, p_secondi integer)
returns void
language sql
security definer
set search_path = public
as $$
  update public.visite
     set secondi = least(greatest(secondi, coalesce(p_secondi, 0)), 7200),
         aggiornata_il = now()
   where sessione = p_sessione
     and creata_il > now() - interval '6 hours';
$$;

revoke all on function public.registra_visita(uuid, text) from public;
revoke all on function public.aggiorna_durata(uuid, integer) from public;
grant execute on function public.registra_visita(uuid, text) to anon, authenticated;
grant execute on function public.aggiorna_durata(uuid, integer) to anon, authenticated;

-- ---------- 4. Report (solo pannello admin) ----------
-- Una riga per giorno (ora italiana) degli ultimi p_giorni giorni.
-- Il tempo medio considera solo le visite di cui è arrivata la durata.
drop function if exists public.report_visite(integer);
create function public.report_visite(p_giorni integer default 30)
returns table (giorno date, visite integer, visite_con_tempo integer, secondi_totali bigint, pagine_totali bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select (creata_il at time zone 'Europe/Rome')::date          as giorno,
         count(*)::integer                                      as visite,
         (count(*) filter (where secondi > 0))::integer         as visite_con_tempo,
         coalesce(sum(secondi), 0)::bigint                      as secondi_totali,
         coalesce(sum(pagine), 0)::bigint                       as pagine_totali
    from public.visite
   where creata_il >= (date_trunc('day', now() at time zone 'Europe/Rome')
                       - make_interval(days => greatest(least(coalesce(p_giorni, 30), 400), 1) - 1))
                      at time zone 'Europe/Rome'
   group by 1
   order by 1;
$$;

revoke all on function public.report_visite(integer) from public;
grant execute on function public.report_visite(integer) to authenticated;
