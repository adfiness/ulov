-- =====================================================================================
-- ULOV · garderoba i nagrade (komadi za avatar, poeni za nivoe, dnevni niz)
-- KAKO SE POKRECE: Supabase > SQL Editor > nalepi ceo fajl > Run. Moze vise puta.
-- Pokrece se POSLE supabase-sve.sql. Ceo fajl je jedna transakcija.
-- Cene i nagrade su ovde, na serveru: aplikacija ih samo prikazuje i ne moze da ih promeni.
-- POSTENO RECENO: server ne moze da proveri da li je nivo zaista odigran (kao ni za rang listu),
-- pa su nagrade za nivoe ogranicene na 15 nivoa dnevno.
-- =====================================================================================
begin;

-- cena komada koji se kupuje; 0 = osnovni komad koji svi imaju; ostalo nema cenu (null)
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
    when 'top_bela' then 0
    when 'top_crna' then 50
    when 'top_duks' then 90
    when 'top_duks_crni' then 90
    when 'jkt_bomber' then 100
    when 'jkt_bomber_crni' then 120
    when 'jkt_bomber_lime' then 150
    when 'jkt_mono' then 900
    when 'bot_farmerke' then 0
    when 'bot_farmerke_crne' then 70
    when 'bot_trenerka' then 80
    when 'bot_zlatna' then 500
    when 'shoe_bele' then 0
    when 'shoe_crne' then 70
    when 'shoe_cizme' then 100
    when 'shoe_zlatne' then 600
    when 'bag_crna' then 70
    when 'bag_lime' then 90
    when 'bag_roze' then 90
    when 'bag_mono' then 700
    when 'top_kosulja' then 70
    when 'top_pruge' then 60
    when 'top_rolka' then 80
    when 'top_trag' then 400
    when 'top_krop' then 60
    when 'top_bluza' then 80
    when 'top_haljina' then 150
    when 'top_gala' then 700
    when 'jkt_teksas' then 120
    when 'jkt_kozna' then 220
    when 'jkt_karo' then 800
    when 'jkt_romb' then 800
    when 'bot_sorc' then 60
    when 'bot_kargo' then 100
    when 'bot_karo' then 450
    when 'bot_romb' then 450
    when 'bot_suknja' then 70
    when 'bot_mini' then 80
    when 'bot_plisir' then 450
    when 'bot_mono' then 500
    when 'shoe_visoke' then 80
    when 'shoe_karo' then 400
    when 'shoe_romb' then 400
    when 'shoe_trag' then 250
    when 'shoe_stikle' then 90
    when 'shoe_salonke' then 70
    when 'shoe_cizmice' then 150
    when 'shoe_lak' then 500
    when 'bag_ranac' then 110
    when 'bag_pojas' then 80
    when 'bag_karo' then 450
    when 'bag_trag' then 250
    when 'glv_kozne' then 90
    when 'glv_vunene' then 60
    when 'glv_romb' then 350
    when 'glv_trag' then 300
    when 'pose_stav' then 0
    when 'pose_dzep' then 0
    when 'pose_sef' then 80
    when 'pose_pozdrav' then 150
    else null end
$$;

-- komadi koji se samo osvajaju i cime: z1..z8 = predjena zona, niz7/niz30 = dana zaredom, r1000/r3000 = ukupno zaradjenih poena
create or replace function public.wear_earn(p text)
returns text language sql immutable set search_path = '' as $$
  select case p
    when 'hat_sumarak' then 'z1'
    when 'bg_proplanak' then 'z2'
    when 'neck_potok' then 'z3'
    when 'eye_klisura' then 'z4'
    when 'hat_brdo' then 'z5'
    when 'bg_magla' then 'z6'
    when 'neck_greben' then 'z7'
    when 'hat_vrh' then 'z8'
    when 'bdg_plamen' then 'niz7'
    when 'bg_vatra' then 'niz30'
    when 'neck_medalja' then 'r1000'
    when 'bdg_majstor' then 'r3000'
    when 'hat_zima' then 'w1'
    when 'bg_zima' then 'w2'
    when 'neck_cvet' then 'p1'
    when 'bg_cvet' then 'p2'
    when 'eye_leto' then 'l1'
    when 'bg_leto' then 'l2'
    when 'hat_jesen' then 'j1'
    when 'bg_jesen' then 'j2'
    else null end
$$;

-- sta je ko kupio ili osvojio: svako vidi samo svoje, upisuju samo funkcije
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

-- nivoi za koje su poeni vec dati (jednom po nivou); bez prava, vidi ih samo funkcija
create table if not exists public.level_rewards (
  user_id uuid not null references auth.users(id) on delete cascade,
  lvl int not null check (lvl between 1 and 80),
  day date not null,
  primary key (user_id, lvl)
);
alter table public.level_rewards enable row level security;
revoke all on public.level_rewards from public, anon, authenticated;

-- kupovina: proverava cenu i stanje, skida poene i upisuje komad u jednom koraku; isti komad se ne placa dvaput
create or replace function public.buy_item(p_item text)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  pr int := public.wear_price(p_item);
  w public.wallet;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  if pr is null then raise exception 'nepoznat komad'; end if;
  if pr = 0 then raise exception 'osnovni komad se ne kupuje'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  select * into w from public.wallet where id = u for update;
  if exists (select 1 from public.wardrobe where user_id = u and item = p_item) then return w; end if;
  if w.points < pr then raise exception 'nema dovoljno poena'; end if;
  update public.wallet set points = points - pr, updated_at = now() where id = u;
  insert into public.wardrobe (user_id, item) values (u, p_item);
  insert into public.ledger (user_id, day, kind, amount) values (u, d, 'buy:' || p_item, -pr) on conflict do nothing;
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
  foreach s in array array['top', 'jkt', 'bot', 'shoe', 'bag', 'glv', 'pose', 'hat', 'eye', 'neck', 'bg', 'bdg'] loop
    v := p_wear ->> s;
    if v is not null and split_part(v, '_', 1) = s and (public.wear_price(v) is not null or public.wear_earn(v) is not null)
       and (public.wear_price(v) = 0 or exists (select 1 from public.wardrobe where user_id = u and item = v)) then
      o := o || jsonb_build_object(s, v);
    end if;
  end loop;
  insert into public.looks (id, wear, updated_at) values (u, o, now())
    on conflict (id) do update set wear = excluded.wear, updated_at = now();
end $$;
revoke all on function public.set_look(jsonb) from public, anon;
grant execute on function public.set_look(jsonb) to authenticated;

-- nagrade: poeni za prvi prelazak nivoa (10 po nivou, najvise 15 nivoa dnevno), dnevna nagrada niza
-- (5, 10, 15, 20, 25, 30, pa 50 sedmog dana; od osmog dana ciklus 20, 20, 20, 20, 20, 30, 50) i komadi koji se osvajaju.
-- Bezbedno je zvati vise puta: svaka nagrada se daje jednom.
create or replace function public.claim_rewards()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  w public.wallet;
  n_today int; n_new int := 0; gain int := 0; lv_gain int := 0; day_gain int := 0; n int;
  r record; got text[] := '{}'; src text; ok boolean;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  select * into w from public.wallet where id = u for update;

  -- 1) nivoi
  select count(*) into n_today from public.level_rewards where user_id = u and day = d;
  if n_today < 15 then
    with nw as (
      select g.lvl from public.game_levels g
      where g.user_id = u and not exists (select 1 from public.level_rewards x where x.user_id = u and x.lvl = g.lvl)
      order by g.lvl limit 15 - n_today
    ), ins as (
      insert into public.level_rewards (user_id, lvl, day) select u, lvl, d from nw on conflict do nothing returning 1
    ) select count(*) into n_new from ins;
    lv_gain := 10 * n_new;
  end if;
  if lv_gain > 0 then
    insert into public.ledger (user_id, day, kind, amount) values (u, d, 'levels', lv_gain)
      on conflict (user_id, day, kind) do update set amount = public.ledger.amount + excluded.amount;
  end if;

  -- 2) dnevna nagrada niza: samo ako je danas vec upisan dolazak (award 'visit'), jednom dnevno
  if w.last_day = d and w.streak >= 1 then
    day_gain := case when w.streak <= 7 then (array[5, 10, 15, 20, 25, 30, 50])[w.streak] else (array[20, 20, 20, 20, 20, 30, 50])[((w.streak - 1) % 7) + 1] end;
    insert into public.ledger (user_id, day, kind, amount) values (u, d, 'daily', day_gain) on conflict do nothing;
    get diagnostics n = row_count;
    if n = 0 then day_gain := 0; end if;
  end if;

  gain := lv_gain + day_gain;
  if gain > 0 then
    update public.wallet set points = points + gain, earned = earned + gain, updated_at = now() where id = u;
    select * into w from public.wallet where id = u;
  end if;

  -- 3) komadi koji se osvajaju
  for r in select * from (values
      ('hat_sumarak'), ('bg_proplanak'), ('neck_potok'), ('eye_klisura'), ('hat_brdo'), ('bg_magla'), ('neck_greben'), ('hat_vrh'),
      ('bdg_plamen'), ('bg_vatra'), ('neck_medalja'), ('bdg_majstor')) as t(item) loop
    src := public.wear_earn(r.item);
    ok := case
      when src like 'z%' then exists (select 1 from public.level_rewards x where x.user_id = u and x.lvl = substr(src, 2)::int * 10)
      when src = 'niz7' then w.streak >= 7
      when src = 'niz30' then w.streak >= 30
      when src = 'r1000' then w.earned >= 1000
      when src = 'r3000' then w.earned >= 3000
      else false end;
    if ok then
      insert into public.wardrobe (user_id, item) values (u, r.item) on conflict do nothing;
      get diagnostics n = row_count;
      if n = 1 then got := got || r.item; end if;
    end if;
  end loop;

  return jsonb_build_object('points', w.points, 'earned', w.earned, 'streak', w.streak,
    'levels', lv_gain, 'daily', day_gain, 'items', to_jsonb(got),
    'own', coalesce((select jsonb_agg(item order by item) from public.wardrobe where user_id = u), '[]'::jsonb));
end $$;
revoke all on function public.claim_rewards() from public, anon;
grant execute on function public.claim_rewards() to authenticated;

commit;
