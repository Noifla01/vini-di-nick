-- =====================================================================
--  I VINI DI NICK – Vino al calice (migrazione)
--  • tabella "calici": le fasce di prezzo al calice (nome + prezzo),
--    modificabili dal pannello admin
--  • colonna vini.calice: a quale fascia appartiene il vino
--    (vuota = non servito al calice)
--  Si può rieseguire senza errori.
-- =====================================================================

-- ---------- 1. Fasce al calice ----------
create table if not exists public.calici (
  id          text primary key default gen_random_uuid()::text,  -- le 4 iniziali hanno id leggibili
  nome        text not null check (length(trim(nome)) > 0),
  prezzo      numeric(6,2) not null default 0 check (prezzo >= 0),
  ordine      integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.calici is 'Fasce di prezzo del vino al calice';

drop trigger if exists calici_updated_at on public.calici;
create trigger calici_updated_at
  before update on public.calici
  for each row execute function public.imposta_updated_at();

-- Fasce iniziali (non sovrascrive prezzi già cambiati dal pannello)
insert into public.calici (id, nome, prezzo, ordine) values
  ('locale',   'Calice locale',      4, 10),
  ('prosecco', 'Calice di Prosecco', 5, 20),
  ('standard', 'Calice standard',    6, 30),
  ('premium',  'Calice premium',     8, 40)
on conflict (id) do nothing;

-- ---------- 2. Collegamento vino → fascia ----------
alter table public.vini
  add column if not exists calice text references public.calici (id) on delete set null;

create index if not exists vini_calice_idx on public.vini (calice);

-- ---------- 3. Sicurezza: tutti leggono, solo gli utenti autenticati scrivono ----------
alter table public.calici enable row level security;

drop policy if exists "Lettura pubblica calici" on public.calici;
drop policy if exists "Admin inserisce calici"  on public.calici;
drop policy if exists "Admin modifica calici"   on public.calici;
drop policy if exists "Admin elimina calici"    on public.calici;

create policy "Lettura pubblica calici"
  on public.calici for select
  to anon, authenticated
  using (true);

create policy "Admin inserisce calici"
  on public.calici for insert
  to authenticated
  with check (true);

create policy "Admin modifica calici"
  on public.calici for update
  to authenticated
  using (true)
  with check (true);

create policy "Admin elimina calici"
  on public.calici for delete
  to authenticated
  using (true);

grant select on public.calici to anon;
grant select, insert, update, delete on public.calici to authenticated;
