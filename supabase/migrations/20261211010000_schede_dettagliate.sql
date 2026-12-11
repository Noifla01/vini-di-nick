-- =====================================================================
--  I VINI DI NICK – Schede dettagliate dei vini (migrazione)
--  Aggiunge i campi mostrati nella finestra di dettaglio del sito.
--  Tutti testuali e facoltativi: se vuoti, la riga non compare.
--  Si può rieseguire senza errori.
-- =====================================================================

alter table public.vini
  add column if not exists denominazione text not null default '',  -- es. "Romagna DOC Sangiovese Superiore"
  add column if not exists gradazione    text not null default '',  -- es. "13,5% vol"
  add column if not exists affinamento   text not null default '',  -- vinificazione e affinamento in breve
  add column if not exists temperatura   text not null default '',  -- temperatura di servizio, es. "16–18 °C"
  add column if not exists scheda        text not null default '';  -- descrizione lunga (paragrafi separati da riga vuota)

comment on column public.vini.scheda is 'Descrizione dettagliata mostrata nella finestra del vino';
