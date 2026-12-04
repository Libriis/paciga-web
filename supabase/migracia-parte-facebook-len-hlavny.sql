-- Parte: značku "publikované na Facebooku" mení len hlavný admin
-- a ten, kto má právo 'facebook' (4. 12. 2026).
-- Tomáš chce túto funkciu pre seba a Kamila. Marcel ju nevidí
-- a databáza mu zmenu odmietne, aj keby ju poslal mimo admina.
-- Právo 'facebook' sa prideľuje v admine v Používateľoch.
-- Nové parte od ostatných má značku vždy odškrtnutú.
-- Service role (skripty, sync) obmedzenie nemá.
-- Spustiť raz v Supabase SQL Editore. Je bezpečné spustiť znova.

create or replace function public.parte_fb_len_hlavny()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user not in ('authenticated', 'anon') or public.ma_pristup('facebook') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.fb_publikovane := false;
    new.fb_publikovane_at := null;
  elsif new.fb_publikovane is distinct from old.fb_publikovane
     or new.fb_publikovane_at is distinct from old.fb_publikovane_at then
    raise exception 'Značku Facebooku môže meniť len hlavný admin alebo ten, kto má právo Facebook.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists parte_fb_len_hlavny on public.parte;
create trigger parte_fb_len_hlavny
  before insert or update on public.parte
  for each row execute function public.parte_fb_len_hlavny();

-- Kamil dostane právo 'facebook' (Tomáš, 4. 12. 2026).
update public.admini
   set pristupy = array_append(pristupy, 'facebook')
 where email = 'kamil@paciga.sk' and not ('facebook' = any(pristupy));
