-- =====================================================================================
-- ULOV · garderoba za avatar (komadi se kupuju poenima)
-- KAKO SE POKRECE: Supabase > SQL Editor > nalepi ceo fajl > Run. Moze vise puta.
-- Pokrece se POSLE supabase-sve.sql. Ceo fajl je jedna transakcija.
-- Cene su ovde, na serveru: aplikacija ih samo prikazuje i ne moze da ih promeni.
-- =====================================================================================
begin;

-- cena komada; nepoznat komad nema cenu (null)
create or replace function public.wear_price(p text)
returns int language sql immutable set search_path = '' as $$
  select case p
    when 'bg_noc' then 60
    when 'bg_pruge' then 120
    when 'bg_zalazak' then 200
    when 'bg_zlato' then 400
    when 'hat_traka' then 80
    when 'hat_kapa' then 150
    when 'hat_kacket' then 200
    when 'hat_kruna' then 600
    when 'eye_okrugle' then 100
    when 'eye_crne' then 120
    when 'eye_vizir' then 250
    when 'eye_retro' then 160
    when 'neck_sal' then 100
    when 'neck_kragna' then 180
    when 'neck_lanac' then 300
    when 'neck_leptir' then 90
    when 'bdg_zvezda' then 50
    when 'bdg_munja' then 90
    when 'bdg_srce' then 70
    when 'bdg_ulov' then 150
    else null end
$$;

-- sta je ko kupio: svako vidi samo svoje, upisuje samo funkcija buy_item
create table if not exists public.wardrobe (
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null,
  bought_at timestamptz not null default now(),
  primary key (user_id, item)
);
alter table public.wardrobe enable row level security;
revoke all on public.wardrobe from public, anon, authenticated;
grant select on public.wardrobe to authenticated;
drop policy if exists wardrobe_own_select on public.wardrobe;
create policy wardrobe_own_select on public.wardrobe for select to authenticated using (auth.uid() = user_id);

-- izgled lika za rang listu: svi citaju, upisuje samo funkcija set_look
create table if not exists public.looks (
  id uuid primary key references auth.users(id) on delete cascade,
  wear jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.looks enable row level security;
revoke all on public.looks from public, anon, authenticated;
grant select on public.looks to anon, authenticated;
drop policy if exists looks_read on public.looks;
create policy looks_read on public.looks for select to anon, authenticated using (true);

-- kupovina: proverava cenu i stanje, skida poene i upisuje komad u jednom koraku; isti komad se ne placa dvaput
create or replace function public.buy_item(p_item text)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  pr int := public.wear_price(p_item);
  w public.wallet;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  if pr is null then raise exception 'nepoznat komad'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  select * into w from public.wallet where id = u for update;
  if exists (select 1 from public.wardrobe where user_id = u and item = p_item) then return w; end if;
  if w.points < pr then raise exception 'nema dovoljno poena'; end if;
  update public.wallet set points = points - pr, updated_at = now() where id = u;
  insert into public.wardrobe (user_id, item) values (u, p_item);
  insert into public.ledger (user_id, day, kind, amount) values (u, current_date, 'buy:' || p_item, -pr) on conflict do nothing;
  select * into w from public.wallet where id = u;
  return w;
end $$;
revoke all on function public.buy_item(text) from public, anon;
grant execute on function public.buy_item(text) to authenticated;

-- objava izgleda: prolaze samo komadi koje korisnik zaista ima, najvise jedan po mestu
create or replace function public.set_look(p_wear jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  s text; v text; o jsonb := '{}'::jsonb;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  foreach s in array array['bg', 'hat', 'eye', 'neck', 'bdg'] loop
    v := p_wear ->> s;
    if v is not null and split_part(v, '_', 1) = s and public.wear_price(v) is not null
       and exists (select 1 from public.wardrobe where user_id = u and item = v) then
      o := o || jsonb_build_object(s, v);
    end if;
  end loop;
  insert into public.looks (id, wear, updated_at) values (u, o, now())
    on conflict (id) do update set wear = excluded.wear, updated_at = now();
end $$;
revoke all on function public.set_look(jsonb) from public, anon;
grant execute on function public.set_look(jsonb) to authenticated;

commit;
