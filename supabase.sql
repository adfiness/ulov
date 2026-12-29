-- ULOV: poeni i Outfit dana. Nalepi u Supabase SQL Editor i pokreni (moze vise puta).
create table if not exists public.wallet (
  id uuid primary key references auth.users(id) on delete cascade,
  points int not null default 0,
  earned int not null default 0,
  streak int not null default 0,
  last_day date,
  updated_at timestamptz not null default now()
);
create table if not exists public.ledger (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null,
  amount int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day, kind)
);
create table if not exists public.daily_scores (
  day date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  nick text not null,
  avatar text not null,
  score int not null check (score between 0 and 1000000),
  picks jsonb not null default '[]',
  created_at timestamptz not null default now(),
  primary key (day, user_id)
);
alter table public.wallet enable row level security;
alter table public.ledger enable row level security;
alter table public.daily_scores enable row level security;
drop policy if exists "svoj novcanik" on public.wallet;
drop policy if exists "svoja knjiga" on public.ledger;
drop policy if exists "tabela dana" on public.daily_scores;
create policy "svoj novcanik" on public.wallet for select to authenticated using (auth.uid() = id);
create policy "svoja knjiga" on public.ledger for select to authenticated using (auth.uid() = user_id);
create policy "tabela dana" on public.daily_scores for select to anon, authenticated using (true);
grant select on public.wallet, public.ledger to authenticated;
grant select on public.daily_scores to anon, authenticated;

-- poene dodeljuje samo ova funkcija: fiksan iznos, najvise jednom dnevno po vrsti
create or replace function public.award(p_kind text)
returns public.wallet language plpgsql security definer set search_path = public as $$
declare
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt int; n int; w public.wallet;
begin
  if auth.uid() is null then raise exception 'nisi prijavljen'; end if;
  amt := case p_kind when 'visit' then 10 when 'game' then 20 when 'save' then 5 when 'watch' then 5 when 'share' then 5 else null end;
  if amt is null then raise exception 'nepoznata vrsta'; end if;
  insert into public.wallet (id) values (auth.uid()) on conflict do nothing;
  insert into public.ledger (user_id, day, kind, amount) values (auth.uid(), d, p_kind, amt) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    if p_kind = 'visit' then
      -- niz dana: bonus 2 poena po danu niza, najvise 14
      update public.wallet set
        points = points + amt + 2 * least(case when last_day = d - 1 then streak + 1 else 1 end, 7),
        earned = earned + amt + 2 * least(case when last_day = d - 1 then streak + 1 else 1 end, 7),
        streak = case when last_day = d - 1 then streak + 1 else 1 end,
        last_day = d, updated_at = now()
      where id = auth.uid();
    else
      update public.wallet set points = points + amt, earned = earned + amt, updated_at = now() where id = auth.uid();
    end if;
  end if;
  select * into w from public.wallet where id = auth.uid();
  return w;
end $$;

-- rezultat Outfita dana: jedan po danu, uz poene za ucesce
create or replace function public.submit_daily(p_score int, p_picks jsonb, p_nick text, p_avatar text)
returns public.wallet language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Europe/Belgrade')::date;
begin
  if auth.uid() is null then raise exception 'nisi prijavljen'; end if;
  insert into public.daily_scores (day, user_id, nick, avatar, score, picks)
  values (d, auth.uid(), left(coalesce(nullif(trim(p_nick), ''), 'Lovac'), 20), left(coalesce(p_avatar, 'lisica'), 20), greatest(0, least(p_score, 1000000)), coalesce(p_picks, '[]'::jsonb))
  on conflict do nothing;
  return public.award('game');
end $$;

revoke all on function public.award(text) from public, anon;
revoke all on function public.submit_daily(int, jsonb, text, text) from public, anon;
grant execute on function public.award(text) to authenticated;
grant execute on function public.submit_daily(int, jsonb, text, text) to authenticated;

-- bonus dobrodoslice (100) i poeni koje je gost skupio pre naloga (najvise 300): samo jednom po nalogu
create or replace function public.welcome(p_pending int)
returns public.wallet language plpgsql security definer set search_path = public as $$
declare
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt int := 100 + greatest(0, least(coalesce(p_pending, 0), 300)); w public.wallet;
begin
  if auth.uid() is null then raise exception 'nisi prijavljen'; end if;
  insert into public.wallet (id) values (auth.uid()) on conflict do nothing;
  if not exists (select 1 from public.ledger where user_id = auth.uid() and kind = 'welcome') then
    insert into public.ledger (user_id, day, kind, amount) values (auth.uid(), d, 'welcome', amt);
    update public.wallet set points = points + amt, earned = earned + amt, updated_at = now() where id = auth.uid();
  end if;
  select * into w from public.wallet where id = auth.uid();
  return w;
end $$;
revoke all on function public.welcome(int) from public, anon;
grant execute on function public.welcome(int) to authenticated;


-- ===== obavestenja na telefon =====
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  sent jsonb not null default '{}'::jsonb,
  digest_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists push_own_select on public.push_subs;
drop policy if exists push_own_insert on public.push_subs;
drop policy if exists push_own_delete on public.push_subs;
create policy push_own_select on public.push_subs for select using (auth.uid() = user_id);
create policy push_own_insert on public.push_subs for insert with check (auth.uid() = user_id);
create policy push_own_delete on public.push_subs for delete using (auth.uid() = user_id);

-- kljucevi za slanje: bez ijedne polise, pa ih vidi samo servis
create table if not exists public.app_secrets (k text primary key, v text not null);
alter table public.app_secrets enable row level security;


-- ===== brisanje naloga: korisnik brise sebe i sve svoje podatke =====
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'nisi prijavljen'; end if;
  delete from public.push_subs where user_id = uid;
  delete from public.daily_scores where user_id = uid;
  delete from public.ledger where user_id = uid;
  delete from public.wallet where user_id = uid;
  delete from public.board where id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
