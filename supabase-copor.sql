-- =====================================================================================
-- ULOV · čopor (mala grupa od 2 do 5 članova) i sezone
-- KAKO SE POKRECE: Supabase > SQL Editor > nalepi ceo fajl > Run. Moze vise puta.
-- Pokrece se POSLE supabase-sve.sql i supabase-garderoba.sql. Ceo fajl je jedna transakcija.
-- Sve ide kroz funkcije: tabele nemaju nijedno pravo za korisnike, pa niko ne moze da cita
-- tudje copore, tudje liste zelja ni da sam sebe upise u copor.
-- =====================================================================================
begin;

create table if not exists public.packs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
-- jedan korisnik je u najvise jednom coporu (user_id je kljuc)
create table if not exists public.pack_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pack_id uuid not null references public.packs(id) on delete cascade,
  joined_at timestamptz not null default now(),
  wish jsonb not null default '[]'::jsonb
);
create index if not exists pack_members_pack on public.pack_members (pack_id);
-- dani kada je clan dosao: iz ovoga se racuna zajednicki niz
create table if not exists public.pack_visits (
  pack_id uuid not null references public.packs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  primary key (pack_id, user_id, day)
);
alter table public.packs enable row level security;
alter table public.pack_members enable row level security;
alter table public.pack_visits enable row level security;
revoke all on public.packs, public.pack_members, public.pack_visits from public, anon, authenticated;

-- ime copora: bez kontrolnih znakova i viska razmaka, 2 do 20 znakova
create or replace function public.pack_name(p text)
returns text language sql immutable set search_path = '' as $$
  select case when char_length(x) >= 2 then x else null end
  from (select left(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]<>]', '', 'g'), '\s+', ' ', 'g')), 20) as x) s
$$;

-- zajednicki niz: koliko dana zaredom (do danas ili do juce) su bar dva clana dosla istog dana
create or replace function public.pack_streak(p_pack uuid)
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  d date := (now() at time zone 'Europe/Belgrade')::date;
  n int := 0; c int;
begin
  select count(distinct user_id) into c from public.pack_visits where pack_id = p_pack and day = d;
  if c < 2 then d := d - 1; end if;            -- danasnji dan jos traje: niz se ne prekida dok ne prodje
  loop
    select count(distinct user_id) into c from public.pack_visits where pack_id = p_pack and day = d;
    exit when c < 2 or n >= 400;
    n := n + 1; d := d - 1;
  end loop;
  return n;
end $$;
revoke all on function public.pack_streak(uuid) from public, anon, authenticated;

-- stanje mog copora: clanovi (nadimak, lik, izgled, bodovi u igri, da li je danas dosao, zelje), niz i zbir
create or replace function public.pack_get()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  pk public.packs; mem jsonb; tot int;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  select p.* into pk from public.packs p join public.pack_members m on m.pack_id = p.id where m.user_id = u;
  if pk.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'me', m.user_id = u,
      'nick', coalesce(public.ulov_nick(pr.nick), 'Lovac'),
      'avatar', coalesce(public.ulov_avatar(pr.avatar), 'lisica'),
      'fig', case when pr.prefs -> 'p' ->> 'fig' in ('m', 'z') then pr.prefs -> 'p' ->> 'fig' when pr.prefs -> 'p' ->> 'gender' = 'z' then 'z' else 'm' end,
      'wear', coalesce(lk.wear, '{}'::jsonb),
      'best', coalesce(b.best, 0),
      'level', coalesce(b.streak, 0) + 1,
      'today', exists (select 1 from public.pack_visits v where v.pack_id = pk.id and v.user_id = m.user_id and v.day = d),
      'wish', m.wish
    ) order by coalesce(b.best, 0) desc, m.joined_at), '[]'::jsonb), coalesce(sum(coalesce(b.best, 0)), 0)::int
    into mem, tot
    from public.pack_members m
    left join public.profiles pr on pr.id = m.user_id
    left join public.board b on b.id = m.user_id
    left join public.looks lk on lk.id = m.user_id
    where m.pack_id = pk.id;
  return jsonb_build_object('code', pk.code, 'name', pk.name, 'owner', pk.created_by = u, 'members', mem, 'total', tot, 'streak', public.pack_streak(pk.id));
end $$;
revoke all on function public.pack_get() from public, anon;
grant execute on function public.pack_get() to authenticated;

create or replace function public.pack_create(p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  nm text := public.pack_name(p_name);
  cd text; pid uuid; i int := 0;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  if nm is null then raise exception 'ime copora mora da ima bar 2 znaka'; end if;
  if exists (select 1 from public.pack_members where user_id = u) then raise exception 'vec si u coporu'; end if;
  loop                                        -- kod od 6 znakova bez slova i cifara koje se mesaju (0/O, 1/I)
    cd := (select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '') from generate_series(1, 6));
    exit when not exists (select 1 from public.packs where code = cd);
    i := i + 1; if i > 20 then raise exception 'probaj ponovo'; end if;
  end loop;
  insert into public.packs (code, name, created_by) values (cd, nm, u) returning id into pid;
  insert into public.pack_members (user_id, pack_id) values (u, pid);
  return public.pack_get();
end $$;
revoke all on function public.pack_create(text) from public, anon;
grant execute on function public.pack_create(text) to authenticated;

create or replace function public.pack_join(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  pid uuid; n int;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  if exists (select 1 from public.pack_members where user_id = u) then raise exception 'vec si u coporu'; end if;
  select id into pid from public.packs where code = upper(btrim(coalesce(p_code, ''))) for update;
  if pid is null then raise exception 'ne postoji copor sa tim kodom'; end if;
  select count(*) into n from public.pack_members where pack_id = pid;
  if n >= 5 then raise exception 'copor je pun'; end if;
  insert into public.pack_members (user_id, pack_id) values (u, pid);
  return public.pack_get();
end $$;
revoke all on function public.pack_join(text) from public, anon;
grant execute on function public.pack_join(text) to authenticated;

-- izlazak; copor bez clanova se brise
create or replace function public.pack_leave()
returns void language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid(); pid uuid;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  select pack_id into pid from public.pack_members where user_id = u;
  if pid is null then return; end if;
  delete from public.pack_members where user_id = u;
  delete from public.pack_visits where user_id = u and pack_id = pid;
  if not exists (select 1 from public.pack_members where pack_id = pid) then delete from public.packs where id = pid; end if;
end $$;
revoke all on function public.pack_leave() from public, anon;
grant execute on function public.pack_leave() to authenticated;

-- dolazak: belezi danasnji dan i moju listu zelja (najvise 30 oznaka artikala), vraca stanje copora
create or replace function public.pack_touch(p_wish jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  pid uuid; w jsonb;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  select pack_id into pid from public.pack_members where user_id = u;
  if pid is null then return null; end if;
  insert into public.pack_visits (pack_id, user_id, day) values (pid, u, d) on conflict do nothing;
  if p_wish is not null and jsonb_typeof(p_wish) = 'array' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into w from (
      select x from jsonb_array_elements_text(p_wish) with ordinality t(x, o) where char_length(x) between 1 and 200 order by o limit 30) s;
    update public.pack_members set wish = w where user_id = u;
  end if;
  return public.pack_get();
end $$;
revoke all on function public.pack_touch(jsonb) from public, anon;
grant execute on function public.pack_touch(jsonb) to authenticated;

-- poziv: ime i broj clanova po kodu, da pozvani vidi gde ulazi pre nego sto napravi nalog (bez ikakvih podataka o clanovima)
create or replace function public.pack_peek(p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'n', (select count(*) from public.pack_members m where m.pack_id = p.id)::int)
  from public.packs p where p.code = upper(btrim(coalesce(p_code, '')))
$$;
revoke all on function public.pack_peek(text) from public;
grant execute on function public.pack_peek(text) to anon, authenticated;

-- rang lista copora: zbir bodova clanova; vidi je svako (samo ime, broj clanova, zbir i niz)
create or replace function public.pack_top()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', name, 'n', n, 'total', total, 'streak', public.pack_streak(id)) order by total desc, name), '[]'::jsonb)
  from (
    select p.id, p.name, count(m.user_id)::int as n, coalesce(sum(coalesce(b.best, 0)), 0)::int as total
    from public.packs p join public.pack_members m on m.pack_id = p.id left join public.board b on b.id = m.user_id
    group by p.id, p.name having count(m.user_id) >= 2 order by 4 desc limit 20
  ) t
$$;
revoke all on function public.pack_top() from public;
grant execute on function public.pack_top() to anon, authenticated;

-- -------------------------------------------------------------------------------------
-- SEZONE: komadi koji se osvajaju samo dok sezona traje, dolascima (5 i 12 razlicitih dana u sezoni).
-- Dolazak je red 'visit' u knjizi poena (upisuje ga award). Komad se daje jednom.
-- Sezone po datumu (mesec-dan): zima 12-10..02-20, prolece 03-10..05-10, leto 06-15..08-25, jesen 09-10..11-30.
-- -------------------------------------------------------------------------------------
create or replace function public.season_now(d date)
returns text language sql immutable set search_path = '' as $$
  select case
    when to_char(d, 'MMDD') >= '1210' or to_char(d, 'MMDD') <= '0220' then 'zima'
    when to_char(d, 'MMDD') between '0310' and '0510' then 'prolece'
    when to_char(d, 'MMDD') between '0615' and '0825' then 'leto'
    when to_char(d, 'MMDD') between '0910' and '1130' then 'jesen'
    else null end
$$;

create or replace function public.season_claim()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  sz text := public.season_now(d);
  d0 date; days int := 0; got text[] := '{}'; it text[]; n int; i int;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  if sz is null then return jsonb_build_object('season', null, 'days', 0, 'items', '[]'::jsonb); end if;
  -- pocetak tekuce sezone (zima prelazi preko nove godine)
  d0 := case sz
    when 'zima' then case when to_char(d, 'MMDD') >= '1210' then make_date(extract(year from d)::int, 12, 10) else make_date(extract(year from d)::int - 1, 12, 10) end
    when 'prolece' then make_date(extract(year from d)::int, 3, 10)
    when 'leto' then make_date(extract(year from d)::int, 6, 15)
    else make_date(extract(year from d)::int, 9, 10) end;
  select count(distinct day) into days from public.ledger where user_id = u and kind = 'visit' and day >= d0 and day <= d;
  it := case sz when 'zima' then array['hat_zima', 'bg_zima'] when 'prolece' then array['neck_cvet', 'bg_cvet'] when 'leto' then array['eye_leto', 'bg_leto'] else array['hat_jesen', 'bg_jesen'] end;
  for i in 1..2 loop
    if days >= (array[5, 12])[i] then
      insert into public.wardrobe (user_id, item) values (u, it[i]) on conflict do nothing;
      get diagnostics n = row_count;
      if n = 1 then got := got || it[i]; end if;
    end if;
  end loop;
  return jsonb_build_object('season', sz, 'days', days, 'items', to_jsonb(got));
end $$;
revoke all on function public.season_claim() from public, anon;
grant execute on function public.season_claim() to authenticated;

-- -------------------------------------------------------------------------------------
-- BROJKE ZA VLASNIKA (samo u SQL Editoru: korisnici nemaju nikakvo pravo na ovaj pogled)
--   select * from public.ulov_brojke order by dan desc limit 30;
-- aktivni = naloga koji su tog dana dosli; novi = prvi dolazak ikad; vratili_sutra / vratili_7 = od novih tog dana,
-- koliko ih je doslo i sutradan, odnosno izmedju 7. i 9. dana.
-- -------------------------------------------------------------------------------------
create or replace view public.ulov_brojke with (security_invoker = true) as
with v as (select user_id, day from public.ledger where kind = 'visit'),
     f as (select user_id, min(day) as d0 from v group by user_id)
select d.day as dan,
       count(distinct d.user_id)::int as aktivni,
       count(distinct d.user_id) filter (where f.d0 = d.day)::int as novi,
       count(distinct d.user_id) filter (where f.d0 = d.day and exists (select 1 from v x where x.user_id = d.user_id and x.day = d.day + 1))::int as vratili_sutra,
       count(distinct d.user_id) filter (where f.d0 = d.day and exists (select 1 from v x where x.user_id = d.user_id and x.day between d.day + 7 and d.day + 9))::int as vratili_7
from v d join f on f.user_id = d.user_id group by d.day;
revoke all on public.ulov_brojke from public, anon, authenticated;

commit;
