-- Parte: značka "publikované na Facebooku" (3. 12. 2026).
-- Obsluha si v admine (/admin/parte) odškrtne, ktoré parte už dala na FB.
-- Len interná značka. Web ju nikde neukazuje.
-- Spustiť raz v Supabase SQL Editore. Je bezpečné spustiť znova.

alter table public.parte
  add column if not exists fb_publikovane boolean not null default false,
  add column if not exists fb_publikovane_at timestamptz;

comment on column public.parte.fb_publikovane is 'Obsluha označila parte ako publikované na Facebooku.';
comment on column public.parte.fb_publikovane_at is 'Kedy obsluha značku zaškrtla. Pri odškrtnutí null.';
