-- =====================================================================================
-- ULOV · bezbednosne ispravke baze (tehnicki pregled pre predstavljanja, 29.12.2026)
--
-- KAKO SE POKRECE: Supabase > SQL Editor > nalepi ceo fajl > Run. Moze vise puta (idempotentno).
-- Ceo fajl ide u jednoj transakciji: ako ijedan korak ne uspe, nista se ne menja.
-- PRE POKRETANJA: Database > Backups (ili rucni izvoz tabela profiles, board, wallet, ledger).
--
-- REDOSLED UVODJENJA (vazno, da nista ne pukne korisnicima):
--   1) pokreni ovaj fajl;
--   2) spoji granu audit-teh u main (aplikacija sa te grane zove nove funkcije, a dok ih nema
--      sama se vraca na stari nacin, pa redosled 1 <-> 2 nije kritican);
--   3) stara verzija aplikacije (bez grane) posle ovog fajla NE MOZE vise sama da upise red u `board`
--      (to je i cilj); sve ostalo joj radi kao i pre.
--
-- STA NIJE MOGLO DA SE PROVERI: tabele `profiles` i `board` ne postoje u supabase.sql u repou
-- (napravljene su rucno u SQL Editoru), pa njihove sadasnje polise nisam video. Zato ih ovaj fajl
-- ne "dopunjava" nego postavlja iznova: brise SVE postojece polise na te dve tabele i pravi poznate.
-- Fajl je izvrsen i ispitan na lokalnom PostgreSQL 16 sa imitacijom Supabase uloga (anon,
-- authenticated, service_role) i auth.uid(); NIJE izvrsen na pravoj bazi.
-- =====================================================================================

begin;

-- -------------------------------------------------------------------------------------
-- 0) Dozvoljeni avatari na jednom mestu (isti spisak kao AV u docs/app.js)
-- -------------------------------------------------------------------------------------
create or replace function public.ulov_avatar(p text)
returns text language sql immutable set search_path = '' as $$
  select case when p in ('lisica','vuk','soko','sova','ris','medved','jelen','zec','jazavac','vepar','jez','macka') then p else 'lisica' end
$$;

-- nadimak: bez kontrolnih znakova, bez visestrukih razmaka, 2 do 20 znakova, inace "Lovac"
create or replace function public.ulov_nick(p text)
returns text language sql immutable set search_path = '' as $$
  select case when char_length(x) >= 2 then x else 'Lovac' end
  from (select left(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]]', '', 'g'), '\s+', ' ', 'g')), 20) as x) s
$$;

-- -------------------------------------------------------------------------------------
-- 1) profiles: svako cita i menja SAMO svoj red; gost (anon) nista
--    Namena: podesavanja, sacuvano i pracenje jednog korisnika. Tudji red ne sme da se vidi
--    (u njemu su velicine, sacuvani artikli, ciljne cene).
-- -------------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nick text,
  avatar text,
  prefs jsonb not null default '{}'::jsonb,
  saved jsonb not null default '{}'::jsonb,
  watch jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'profiles' loop
    execute format('drop policy %I on public.profiles', p.policyname);
  end loop;
end $$;

create policy profiles_own_select on public.profiles for select to authenticated using (auth.uid() = id);
create policy profiles_own_insert on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy profiles_own_update on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy profiles_own_delete on public.profiles for delete to authenticated using (auth.uid() = id);

revoke all on public.profiles from public, anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

-- gornja granica velicine reda: bez nje jedan nalog moze da upise megabajte i potrosi besplatni prostor baze.
-- NOT VALID: postojeci redovi se ne proveravaju, pravilo vazi za svaki novi upis.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_size' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_size check (
      char_length(coalesce(nick, '')) <= 20 and char_length(coalesce(avatar, '')) <= 20
      and octet_length(prefs::text) <= 200000 and octet_length(saved::text) <= 400000 and octet_length(watch::text) <= 50000
    ) not valid;
  end if;
end $$;

-- -------------------------------------------------------------------------------------
-- 2) board (rang lista igre Copor): svi citaju, NIKO ne pise neposredno.
--    Do sada je telefon sam upisivao svoj zbir (docs/igra/index.html, sync()), pa je svako
--    mogao da posalje bilo koji broj. Od sada red pise samo funkcija submit_game (tacka 3).
-- -------------------------------------------------------------------------------------
create table if not exists public.board (
  id uuid primary key references auth.users(id) on delete cascade,
  nick text not null default 'Lovac',
  avatar text not null default 'lisica',
  best int not null default 0,
  streak int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.board enable row level security;

do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'board' loop
    execute format('drop policy %I on public.board', p.policyname);
  end loop;
end $$;

create policy board_read on public.board for select to anon, authenticated using (true);
revoke all on public.board from public, anon, authenticated;
grant select on public.board to anon, authenticated;

-- Postojeci redovi u board nastali su starim, neproverenim upisom. Pre predstavljanja je cistije
-- krenuti od nule; igraci se vracaju na listu posle prvog predjenog nivoa (aplikacija salje sve
-- njihove rekorde po nivou). Ako to zelis, skini komentar sa sledeceg reda:
-- delete from public.board;

-- -------------------------------------------------------------------------------------
-- 3) Rezultat igre upisuje server: submit_game
--    Telefon salje rekorde po nivou: {"1": 2450, "2": 1800, ...}. Server:
--      - prima samo nivoe 1..80 i cele brojeve;
--      - svaki rekord sece na gornju granicu za taj nivo (game_cap);
--      - pamti najbolji rezultat po nivou (game_levels), nikad ga ne smanjuje;
--      - zbir racuna sam: zbir rekorda + 500 za svaki osvojen deseti nivo (kao u igri);
--      - nadimak i avatar uzima sa naloga (profiles), ne iz poziva;
--      - ucestalost: najvise jedno slanje u 10 sekundi i 200 dnevno po nalogu.
--    Granica po nivou: "pametni" bot iz provere (a-teh-qa/caps.py, 44 partije na nivoima 1..80)
--    dobija 1 200 do 3 900 bodova po nivou; granica 10 000 ostavlja prostor dobrom igracu,
--    a onemogucava besmislene brojeve. Najveci moguci zbir je 80 * 10 000 + 8 * 500 = 804 000.
--    POSTENO RECENO: server ne moze da proveri same poteze (za to bi morao da odigra partiju),
--    pa neko ko posalje tacno gornje granice i dalje moze da se popne na vrh. Ovo zatvara upis
--    tudjeg reda, besmislene brojeve i zatrpavanje, i ogranicava stetu na "nerealno dobar igrac".
-- -------------------------------------------------------------------------------------
create or replace function public.game_cap(p_level int)
returns int language sql immutable set search_path = '' as $$
  select 10000
$$;

create table if not exists public.game_levels (
  user_id uuid not null references auth.users(id) on delete cascade,
  lvl int not null check (lvl between 1 and 80),
  best int not null check (best >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, lvl)
);
alter table public.game_levels enable row level security;
drop policy if exists game_levels_own_select on public.game_levels;
create policy game_levels_own_select on public.game_levels for select to authenticated using (auth.uid() = user_id);
revoke all on public.game_levels from public, anon, authenticated;
grant select on public.game_levels to authenticated;

-- brojac slanja: bez ijedne polise i bez prava, vidi ga samo funkcija
create table if not exists public.game_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_at timestamptz,
  day date,
  n int not null default 0
);
alter table public.game_state enable row level security;
revoke all on public.game_state from public, anon, authenticated;

create or replace function public.submit_game(p_best jsonb)
returns public.board language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  st public.game_state;
  r record;
  v_lvl int; v_score int; v_total int; v_max int; v_chests int;
  v_nick text; v_av text;
  b public.board;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  if p_best is null or jsonb_typeof(p_best) <> 'object' then raise exception 'neispravan rezultat'; end if;
  if (select count(*) from jsonb_object_keys(p_best)) > 80 then raise exception 'neispravan rezultat'; end if;

  -- ucestalost (red se zakljucava, pa dva istovremena poziva ne mogu da prodju zajedno)
  insert into public.game_state (user_id, day, n) values (u, d, 0) on conflict (user_id) do nothing;
  select * into st from public.game_state where user_id = u for update;
  if st.day is distinct from d then st.n := 0; end if;
  if st.last_at is not null and now() - st.last_at < interval '10 seconds' then raise exception 'prebrzo, probaj malo kasnije'; end if;
  if st.n >= 200 then raise exception 'previse slanja za danas'; end if;
  update public.game_state set last_at = now(), day = d, n = st.n + 1 where user_id = u;

  for r in select key, value from jsonb_each(p_best) loop
    continue when r.key !~ '^[0-9]{1,2}$' or jsonb_typeof(r.value) <> 'number';
    v_lvl := r.key::int;
    continue when v_lvl < 1 or v_lvl > 80;
    v_score := least(greatest(floor((r.value #>> '{}')::numeric), 0), public.game_cap(v_lvl))::int;
    continue when v_score <= 0;
    insert into public.game_levels (user_id, lvl, best) values (u, v_lvl, v_score)
      on conflict (user_id, lvl) do update set best = excluded.best, updated_at = now()
      where public.game_levels.best < excluded.best;
  end loop;

  select coalesce(sum(g.best), 0)::int, coalesce(max(g.lvl), 0), count(*) filter (where g.lvl % 10 = 0)::int
    into v_total, v_max, v_chests
    from public.game_levels g where g.user_id = u;
  if v_max = 0 then raise exception 'nema nijednog ispravnog nivoa'; end if;
  v_total := v_total + 500 * v_chests;

  select public.ulov_nick(p.nick), public.ulov_avatar(p.avatar) into v_nick, v_av from public.profiles p where p.id = u;
  v_nick := coalesce(v_nick, 'Lovac'); v_av := coalesce(v_av, 'lisica');

  insert into public.board (id, nick, avatar, best, streak, updated_at) values (u, v_nick, v_av, v_total, v_max, now())
    on conflict (id) do update set nick = excluded.nick, avatar = excluded.avatar, best = excluded.best, streak = excluded.streak, updated_at = now()
    returning * into b;
  return b;
end $$;

revoke all on function public.submit_game(jsonb) from public, anon;
grant execute on function public.submit_game(jsonb) to authenticated;
revoke all on function public.game_cap(int) from public, anon;
grant execute on function public.game_cap(int) to authenticated;

-- -------------------------------------------------------------------------------------
-- 4) push_subs (prijave telefona za obavestenja)
--    Nadjeno:
--    a) polise nisu bile vezane za ulogu (vazile su i za anon; bezopasno jer je auth.uid() tada null,
--       ali ovako je jasnije);
--    b) nije bilo polise za UPDATE, a aplikacija radi upsert: ako ista prijava (endpoint) vec postoji,
--       upis pada. Tipican slucaj: na istom telefonu se odjavi jedan nalog i prijavi drugi, ili je
--       iskljucivanje proslo bez interneta. Korisnik tada vidi "Prijava telefona nije uspela";
--    c) endpoint je bio bilo koji tekst: provera cena (scraper/notify.mjs, na GitHub Actions) salje
--       zahtev na adresu koju je korisnik upisao, pa je mogao da je natera da gadja proizvoljan server;
--    d) nije bilo granice broja prijava po nalogu.
--    Resenje: prijava ide kroz funkciju push_register; neposredan upis ostaje samo zbog starih
--    verzija aplikacije, uz proveru oblika adrese.
-- -------------------------------------------------------------------------------------
alter table public.push_subs enable row level security;
drop policy if exists push_own_select on public.push_subs;
drop policy if exists push_own_insert on public.push_subs;
drop policy if exists push_own_delete on public.push_subs;
create policy push_own_select on public.push_subs for select to authenticated using (auth.uid() = user_id);
create policy push_own_insert on public.push_subs for insert to authenticated with check (auth.uid() = user_id);
create policy push_own_delete on public.push_subs for delete to authenticated using (auth.uid() = user_id);
revoke all on public.push_subs from public, anon, authenticated;
grant select, insert, delete on public.push_subs to authenticated;

-- samo adrese poznatih servisa za slanje (Chrome/Android, Firefox, Safari/iOS, Edge/Windows)
create or replace function public.ulov_push_ok(p_endpoint text)
returns boolean language sql immutable set search_path = '' as $$
  select p_endpoint is not null and char_length(p_endpoint) between 20 and 1024
    and p_endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/'
$$;

-- prijave sa adresom van tog spiska se brisu (do sada obavestenja nisu ni slata, jer tajna SUPABASE_SERVICE_KEY
-- nije podesena na GitHub-u, pa ispravnih prijava koje bi ovo pogodilo prakticno nema)
delete from public.push_subs where not public.ulov_push_ok(endpoint);

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'push_subs_shape' and conrelid = 'public.push_subs'::regclass) then
    alter table public.push_subs add constraint push_subs_shape check (
      public.ulov_push_ok(endpoint) and char_length(p256dh) between 20 and 200 and char_length(auth) between 8 and 100
      and octet_length(sent::text) <= 100000
    ) not valid;
  end if;
end $$;

create or replace function public.push_register(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  if not public.ulov_push_ok(p_endpoint) or p_p256dh is null or p_auth is null
     or char_length(p_p256dh) not between 20 and 200 or char_length(p_auth) not between 8 and 100 then
    raise exception 'neispravna prijava telefona';
  end if;
  -- isti telefon, drugi nalog: prijava prelazi na nalog koji je sada prijavljen na tom telefonu
  -- (adresu prijave zna samo taj pregledac, pa je njeno poznavanje dokaz da je to taj uredjaj)
  delete from public.push_subs where endpoint = p_endpoint and user_id <> u;
  -- najvise 10 uredjaja po nalogu: najstarije prijave ispadaju
  delete from public.push_subs where user_id = u and endpoint <> p_endpoint and endpoint not in (
    select s.endpoint from public.push_subs s where s.user_id = u and s.endpoint <> p_endpoint order by s.created_at desc limit 9);
  insert into public.push_subs (endpoint, user_id, p256dh, auth) values (p_endpoint, u, p_p256dh, p_auth)
    on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
revoke all on function public.push_register(text, text, text) from public, anon;
grant execute on function public.push_register(text, text, text) to authenticated;
revoke all on function public.ulov_push_ok(text) from public, anon;
grant execute on function public.ulov_push_ok(text) to authenticated;

-- -------------------------------------------------------------------------------------
-- 5) app_secrets (privatni kljuc za slanje obavestenja): nedostupna bez servisnog kljuca
--    Stanje u supabase.sql: RLS ukljucen, nijedna polisa => anon i authenticated dobijaju prazan
--    odgovor. To jeste zatvoreno, ali visi na jednoj stvari (da niko nikad ne doda polisu).
--    Ovde se oduzimaju i sama prava na tabelu: API tada vraca "permission denied", a ne prazan spisak.
--    Servisni kljuc (service_role) zaobilazi RLS i ima svoja prava, pa notify.mjs radi kao i do sada.
-- -------------------------------------------------------------------------------------
create table if not exists public.app_secrets (k text primary key, v text not null);
alter table public.app_secrets enable row level security;
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'app_secrets' loop
    execute format('drop policy %I on public.app_secrets', p.policyname);
  end loop;
end $$;
revoke all on public.app_secrets from public, anon, authenticated;

-- -------------------------------------------------------------------------------------
-- 6) wallet, ledger: bez izmene pravila (svako cita samo svoje, pise samo funkcija), ali se
--    prava izricito svode na SELECT. U Supabase-u nove tabele u semi public podrazumevano dobijaju
--    sva prava za anon i authenticated; RLS ih je stitio, ovo je druga brava.
-- -------------------------------------------------------------------------------------
revoke all on public.wallet, public.ledger from public, anon, authenticated;
grant select on public.wallet, public.ledger to authenticated;
drop policy if exists "svoj novcanik" on public.wallet;
drop policy if exists "svoja knjiga" on public.ledger;
create policy "svoj novcanik" on public.wallet for select to authenticated using (auth.uid() = id);
create policy "svoja knjiga" on public.ledger for select to authenticated using (auth.uid() = user_id);

-- -------------------------------------------------------------------------------------
-- 7) award: ista pravila, samo zakljucan search_path
--    Stara verzija je imala `set search_path = public`. Kod funkcije sa pravima vlasnika (security
--    definer) to ostavlja privremenu semu (pg_temp) ispred public za tabele. Kroz API korisnik ne moze
--    da napravi privremenu tabelu, pa ovo danas nije rupa, ali je preporuka Supabase-a i PostgreSQL-a
--    prazan search_path i puna imena (public.wallet), sto je ovde uradjeno.
--    Ponavljanje: kljuc knjige je (nalog, dan, vrsta), pa svaka vrsta donosi poene najvise jednom
--    dnevno ma koliko puta se pozove. Najvise dnevno: 10 + 14 (niz) + 20 + 5 + 5 + 5 = 59 poena.
--    Ogranicenje koje ostaje: server ne zna da li je korisnik stvarno sacuvao/podelio/igrao; svako
--    prijavljen moze da pozove award('share') bez deljenja. Steta je ogranicena na tih 59 dnevno.
-- -------------------------------------------------------------------------------------
create or replace function public.award(p_kind text)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt int; n int; w public.wallet;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  amt := case p_kind when 'visit' then 10 when 'game' then 20 when 'save' then 5 when 'watch' then 5 when 'share' then 5 else null end;
  if amt is null then raise exception 'nepoznata vrsta'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  insert into public.ledger (user_id, day, kind, amount) values (u, d, p_kind, amt) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    if p_kind = 'visit' then
      -- niz dana: bonus 2 poena po danu niza, najvise 14
      update public.wallet set
        points = points + amt + 2 * least(case when last_day = d - 1 then streak + 1 else 1 end, 7),
        earned = earned + amt + 2 * least(case when last_day = d - 1 then streak + 1 else 1 end, 7),
        streak = case when last_day = d - 1 then streak + 1 else 1 end,
        last_day = d, updated_at = now()
      where id = u;
    else
      update public.wallet set points = points + amt, earned = earned + amt, updated_at = now() where id = u;
    end if;
  end if;
  select * into w from public.wallet where id = u;
  return w;
end $$;
revoke all on function public.award(text) from public, anon;
grant execute on function public.award(text) to authenticated;

-- -------------------------------------------------------------------------------------
-- 8) welcome: jednom po nalogu, i to tako da dva istovremena poziva ne mogu oba da prodju
--    Stara verzija: "ako nema reda u knjizi, upisi". Dva poziva u istom trenutku oba vide da reda
--    nema; drugi je padao na jedinstvenom kljucu samo zato sto je isti dan. Preko ponoci bi prosla
--    oba. Sada se red novcanika zakljuca pre provere.
--    Ogranicenje koje ostaje: p_pending (poeni koje je gost skupio) salje telefon i ne moze da se
--    proveri; zato je gornja granica 300. Ko pozove welcome(300) rucno, dobija 400 umesto 100, jednom.
-- -------------------------------------------------------------------------------------
create or replace function public.welcome(p_pending int)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt int := 100 + greatest(0, least(coalesce(p_pending, 0), 300));
  w public.wallet;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  perform 1 from public.wallet where id = u for update;
  if not exists (select 1 from public.ledger where user_id = u and kind = 'welcome') then
    insert into public.ledger (user_id, day, kind, amount) values (u, d, 'welcome', amt);
    update public.wallet set points = points + amt, earned = earned + amt, updated_at = now() where id = u;
  end if;
  select * into w from public.wallet where id = u;
  return w;
end $$;
revoke all on function public.welcome(int) from public, anon;
grant execute on function public.welcome(int) to authenticated;

-- -------------------------------------------------------------------------------------
-- 9) Outfit dana (submit_daily, daily_scores): igra je uklonjena iz aplikacije, funkcija se zatvara
--    Ekran "Outfit dana" vise nije dostupan u aplikaciji i zadatak dana se vise ne pravi
--    (scraper/daily.mjs je obrisan), ali je funkcija u bazi ostala i svaki prijavljen korisnik moze
--    da je pozove neposredno preko API-ja. Nadjeno u njoj:
--    a) p_score je bio bilo koji broj do 1 000 000: svako je mogao da bude prvi na dnevnoj tabeli;
--    b) p_picks je bio neogranicen JSON (zatrpavanje baze, jedan red dnevno po nalogu bez granice velicine);
--    c) nadimak i avatar bez provere.
--    Resenje: funkcija dobija granice (ako igra ikad bude vracena), a pravo pozivanja se oduzima.
--    Vracanje igre = jedan red:  grant execute on function public.submit_daily(int, jsonb, text, text) to authenticated;
--    i tada rezultat treba da racuna server iz izbora (zadatak dana u bazi), a ne da veruje broju sa telefona.
--    Tabela daily_scores ostaje (cita je delete_me i stari kod), samo za citanje.
-- -------------------------------------------------------------------------------------
drop policy if exists "tabela dana" on public.daily_scores;
create policy "tabela dana" on public.daily_scores for select to anon, authenticated using (true);
revoke all on public.daily_scores from public, anon, authenticated;
grant select on public.daily_scores to anon, authenticated;

create or replace function public.submit_daily(p_score int, p_picks jsonb, p_nick text, p_avatar text)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  if p_picks is null or jsonb_typeof(p_picks) <> 'array' or jsonb_array_length(p_picks) > 8 or octet_length(p_picks::text) > 200 then
    raise exception 'neispravan izbor';
  end if;
  insert into public.daily_scores (day, user_id, nick, avatar, score, picks)
  values (d, u, public.ulov_nick(p_nick), public.ulov_avatar(p_avatar), greatest(0, least(coalesce(p_score, 0), 200000)), p_picks)
  on conflict do nothing;
  return public.award('game');
end $$;
revoke all on function public.submit_daily(int, jsonb, text, text) from public, anon, authenticated;

-- -------------------------------------------------------------------------------------
-- 10) delete_me (brisanje naloga): funkcija iz supabase.sql NE RADI, ovde je ispravljena
--     U supabase.sql stoji `delete from public.wallet where user_id = uid`, a kolona u tabeli wallet
--     se zove `id`. PostgreSQL to otkriva tek pri pozivu: funkcija pada sa
--     "column user_id does not exist", sve se ponistava i nalog ostaje (provereno na lokalnoj bazi).
--     Korisnik koji u aplikaciji tapne "obrisi nalog" dobija gresku i njegovi podaci NISU obrisani.
--     Ispravka: tacno ime kolone, prazan search_path, i brisanje novih tabela igre.
-- -------------------------------------------------------------------------------------
create or replace function public.delete_me()
returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  delete from public.push_subs where user_id = u;
  delete from public.daily_scores where user_id = u;
  delete from public.game_levels where user_id = u;
  delete from public.game_state where user_id = u;
  delete from public.ledger where user_id = u;
  delete from public.wallet where id = u;
  delete from public.board where id = u;
  delete from public.profiles where id = u;
  delete from auth.users where id = u;
end $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

revoke all on function public.ulov_avatar(text), public.ulov_nick(text) from public, anon;
grant execute on function public.ulov_avatar(text), public.ulov_nick(text) to authenticated;

commit;

-- =====================================================================================
-- PROVERA POSLE POKRETANJA (samo citanje; pokreni u SQL Editoru i uporedi)
-- =====================================================================================
-- a) polise: ocekivano board=1 (select), profiles=4, push_subs=3, wallet=1, ledger=1, daily_scores=1,
--    game_levels=1, app_secrets=0, game_state=0
--      select tablename, policyname, cmd, roles from pg_policies where schemaname = 'public' order by 1, 2;
-- b) RLS ukljucen na svim tabelama (rowsecurity = true u svakom redu):
--      select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by 1;
-- c) prava: anon sme samo SELECT na board i daily_scores; authenticated nema nista na app_secrets
--    i game_state:
--      select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type)
--      from information_schema.role_table_grants
--      where table_schema = 'public' and grantee in ('anon', 'authenticated') group by 1, 2 order by 2, 1;
-- d) funkcije sa pravima vlasnika imaju zakljucan search_path (proconfig = {search_path=""}):
--      select proname, prosecdef, proconfig from pg_proc where pronamespace = 'public'::regnamespace and prosecdef order by 1;
-- e) Supabase > Advisors > Security: ne sme da ostane nijedna stavka "RLS disabled in public",
--    "Function search path mutable" ni "Policy exists RLS disabled".
