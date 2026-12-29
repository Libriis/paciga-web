-- ============================================================
-- Paciga: Parte na tlač (29. 12. 2026)
-- Spustiť PO schema-pristupy.sql a schema-aktivita.sql.
--
-- Zamestnanec vytvorí parte s rodinou v /admin/parte/vytvorit. Uloží sa
-- návrh (dá sa znova otvoriť a opraviť) a hotové PDF. S verejnou tabuľkou
-- public.parte to nie je prepojené: na web sa odtiaľto nič nedostane.
-- Prístup má len právo 'tlac'.
-- ============================================================

create table if not exists public.parte_tlac (
  id uuid primary key default gen_random_uuid(),
  meno text not null check (char_length(meno) between 1 and 200),
  pohlavie text not null check (pohlavie in ('zena', 'muz')),
  datum_narodenia date,
  datum_umrtia date,
  pobocka text not null check (char_length(pobocka) <= 60),
  format text not null check (format in ('A4', 'A5')),
  orientacia text not null check (orientacia in ('vyska', 'sirka')),
  pocet_ks int not null check (pocet_ks between 1 and 10000),
  -- celý stav konfigurátora; fotka je v úložisku, nie tu
  navrh jsonb not null check (pg_column_size(navrh) < 100000),
  pdf_path text not null,
  foto_path text,
  vytvoril uuid default auth.uid(),
  vytvoril_email text default (auth.jwt() ->> 'email'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists parte_tlac_updated_idx on public.parte_tlac (updated_at desc);

drop trigger if exists parte_tlac_updated_at on public.parte_tlac;
create trigger parte_tlac_updated_at before update on public.parte_tlac
  for each row execute function public.set_updated_at();

alter table public.parte_tlac enable row level security;
revoke all on public.parte_tlac from public, anon, authenticated;
grant select, insert, update, delete on public.parte_tlac to authenticated;

drop policy if exists parte_tlac_pravo_all on public.parte_tlac;
create policy parte_tlac_pravo_all on public.parte_tlac
  for all to authenticated
  using ((select public.ma_pristup('tlac'))) with check ((select public.ma_pristup('tlac')));

-- ---------- úložisko: súkromné, len PDF a fotka ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('parte-tlac', 'parte-tlac', false, 20971520, array['application/pdf', 'image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "buckety vidi admin" on storage.buckets;
create policy "buckety vidi admin" on storage.buckets
  for select to authenticated using (
    public.ma_pristup('web') or public.ma_pristup('clanky') or public.ma_pristup('zakazky') or public.ma_pristup('tlac')
  );

drop policy if exists "parte-tlac citanie" on storage.objects;
create policy "parte-tlac citanie" on storage.objects
  for select to authenticated using (bucket_id = 'parte-tlac' and public.ma_pristup('tlac'));

drop policy if exists "parte-tlac zapis" on storage.objects;
create policy "parte-tlac zapis" on storage.objects
  for insert to authenticated with check (bucket_id = 'parte-tlac' and public.ma_pristup('tlac'));

drop policy if exists "parte-tlac zmazanie" on storage.objects;
create policy "parte-tlac zmazanie" on storage.objects
  for delete to authenticated using (bucket_id = 'parte-tlac' and public.ma_pristup('tlac'));

-- ---------- denník aktivity ----------
-- Rovnaká funkcia ako v schema-aktivita.sql, pribudol riadok 'parte_tlac'.
create or replace function public.zapis_aktivitu()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
  v_popis text;
begin
  -- anonymne zapisy z webu sa netykaju dennika administratorov
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  begin
    r := to_jsonb(case when tg_op = 'DELETE' then old else new end);
    v_popis := case tg_table_name
      when 'parte'       then r->>'meno'
      when 'parte_tlac'  then r->>'meno'
      when 'clanky'      then r->>'titulok'
      when 'kondolencie' then r->>'meno'
      when 'dopyty'      then r->>'meno'
      when 'kontakty'    then r->>'meno'
      when 'zakazky'     then coalesce(nullif(r->>'zosnuly_meno', ''), r->>'cislo')
      when 'admini'      then coalesce(r->>'meno', r->>'email')
      else null
    end;

    insert into public.aktivita (user_id, email, akcia, tabulka, zaznam_id, popis)
    values (
      auth.uid(),
      auth.jwt() ->> 'email',
      case tg_op when 'INSERT' then 'vytvoril' when 'UPDATE' then 'upravil' else 'zmazal' end,
      tg_table_name,
      r->>'id',
      v_popis
    );
  exception when others then
    null; -- dennik nikdy nezablokuje pracu
  end;

  return coalesce(new, old);
end;
$$;

revoke all on function public.zapis_aktivitu() from public, anon;

drop trigger if exists aktivita_parte_tlac on public.parte_tlac;
create trigger aktivita_parte_tlac after insert or update or delete on public.parte_tlac
  for each row execute function public.zapis_aktivitu();
