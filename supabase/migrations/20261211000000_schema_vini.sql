-- =====================================================================
--  I VINI DI NICK – Schema Supabase (migrazione)
--  • In locale (Docker): applicata da sola con `npx supabase start` / `npx supabase db reset`.
--  • Sul cloud: `npx supabase db push`, oppure incolla tutto in
--    SQL Editor → New query → Run.
--  Si può rieseguire senza errori (crea solo ciò che manca).
--
--  Crea:
--   1. tabella "vini"
--   2. aggiornamento automatico di updated_at
--   3. sicurezza RLS: tutti leggono, solo gli utenti autenticati scrivono
--   4. bucket Storage pubblico "vini-img" per le foto, con le stesse regole
-- =====================================================================

-- ---------- 1. Tabella vini ----------
create table if not exists public.vini (
  id                uuid primary key default gen_random_uuid(),
  slug              text unique,                       -- vecchio id di js/vini.js (serve alla migrazione)
  nome              text not null check (length(trim(nome)) > 0),
  cantina           text not null default '',
  categoria         text not null check (categoria in ('rossi', 'bianchi', 'bollicine', 'rosati')),
  regione           text not null default '',
  vitigni           text not null default '',
  annata            text not null default '',          -- testo: ammette anche "s.a." o "NV"
  prezzo            numeric(8,2) not null default 0 check (prezzo >= 0),
  descrizione       text not null default '',
  immagine_url      text,                              -- URL pubblico della foto (Storage o percorso locale)
  disponibile       boolean not null default true,
  badge_casa        boolean not null default false,
  badge_bio         boolean not null default false,
  badge_novita      boolean not null default false,
  badge_consigliato boolean not null default false,
  ordine            integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists vini_categoria_idx on public.vini (categoria);

comment on table public.vini is 'Carta dei vini di Le Tradizioni di Nick';

-- ---------- 2. updated_at automatico ----------
create or replace function public.imposta_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists vini_updated_at on public.vini;
create trigger vini_updated_at
  before update on public.vini
  for each row execute function public.imposta_updated_at();

-- ---------- 3. Row Level Security sulla tabella ----------
alter table public.vini enable row level security;

drop policy if exists "Lettura pubblica vini" on public.vini;
drop policy if exists "Admin inserisce vini"  on public.vini;
drop policy if exists "Admin modifica vini"   on public.vini;
drop policy if exists "Admin elimina vini"    on public.vini;

create policy "Lettura pubblica vini"
  on public.vini for select
  to anon, authenticated
  using (true);

create policy "Admin inserisce vini"
  on public.vini for insert
  to authenticated
  with check (true);

create policy "Admin modifica vini"
  on public.vini for update
  to authenticated
  using (true)
  with check (true);

create policy "Admin elimina vini"
  on public.vini for delete
  to authenticated
  using (true);

-- Permessi di base (Supabase li concede già di default; ripetuti per chiarezza)
grant select on public.vini to anon;
grant select, insert, update, delete on public.vini to authenticated;

-- ---------- 4. Storage: bucket "vini-img" ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vini-img', 'vini-img', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Lettura pubblica foto vini" on storage.objects;
drop policy if exists "Admin carica foto vini"     on storage.objects;
drop policy if exists "Admin modifica foto vini"   on storage.objects;
drop policy if exists "Admin elimina foto vini"    on storage.objects;

create policy "Lettura pubblica foto vini"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'vini-img');

create policy "Admin carica foto vini"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'vini-img');

create policy "Admin modifica foto vini"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'vini-img')
  with check (bucket_id = 'vini-img');

create policy "Admin elimina foto vini"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'vini-img');

-- =====================================================================
--  IMPORTANTE: "authenticated" = qualsiasi utente con login.
--  Per questo in Authentication → Sign In / Providers va DISATTIVATO
--  "Allow new users to sign up": così l'unico utente è quello che crei tu.
-- =====================================================================
