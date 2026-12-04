-- Parte: značku "publikované na Facebooku" mení len hlavný admin (4. 12. 2026).
-- Tomáš chce túto funkciu len pre seba. Obsluha (marcel, kamil) ju nevidí
-- a databáza jej zmenu odmietne, aj keby ju poslala mimo admina.
-- Nové parte od obsluhy má značku vždy odškrtnutú.
-- Service role (skripty, sync) obmedzenie nemá.
-- Spustiť raz v Supabase SQL Editore. Je bezpečné spustiť znova.

create or replace function public.parte_fb_len_hlavny()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user not in ('authenticated', 'anon') or public.je_hlavny_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.fb_publikovane := false;
    new.fb_publikovane_at := null;
  elsif new.fb_publikovane is distinct from old.fb_publikovane
     or new.fb_publikovane_at is distinct from old.fb_publikovane_at then
    raise exception 'Značku Facebooku môže meniť len hlavný admin.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists parte_fb_len_hlavny on public.parte;
create trigger parte_fb_len_hlavny
  before insert or update on public.parte
  for each row execute function public.parte_fb_len_hlavny();
