-- ULOV · niz dana sa jednim slobodnim danom nedeljno + brojanje klikova na KUPI po radnji
-- Pokrece se POSLE supabase-sve.sql. Moze da se pokrene vise puta.
-- Dok se ne pokrene, portal radi kao do sada (niz se prekida posle jednog propustenog dana, klikovi se ne broje).

-- 1) slobodan dan: ko propusti tacno jedan dan, niz se nastavlja, najvise jednom u 7 dana
alter table public.wallet add column if not exists grace_day date;

create or replace function public.award(p_kind text)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt int; n int; w public.wallet; ns int; g date;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  amt := case p_kind when 'visit' then 10 when 'game' then 20 when 'save' then 5 when 'watch' then 5 when 'share' then 5 else null end;
  if amt is null then raise exception 'nepoznata vrsta'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  select * into w from public.wallet where id = u for update;
  insert into public.ledger (user_id, day, kind, amount) values (u, d, p_kind, amt) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    if p_kind = 'visit' then
      g := w.grace_day;
      if w.last_day = d - 1 then ns := w.streak + 1;
      elsif w.last_day = d - 2 and w.streak >= 1 and (g is null or g <= d - 7) then ns := w.streak + 1; g := d - 1;
      else ns := 1; end if;
      update public.wallet set
        points = points + amt + 2 * least(ns, 7), earned = earned + amt + 2 * least(ns, 7),
        streak = ns, last_day = d, grace_day = g, updated_at = now()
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

-- 2) klikovi na KUPI: samo zbir po radnji i danu. Ne cuva se ko je kliknuo ni na sta.
--    Sluzi da trgovcu moze da se kaze koliko mu poseta portal salje.
create table if not exists public.store_clicks (
  store text not null, day date not null, n int not null default 0,
  primary key (store, day)
);
alter table public.store_clicks enable row level security;
revoke all on public.store_clicks from anon, authenticated;

create or replace function public.kupi_klik(p_store text)
returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Europe/Belgrade')::date;
begin
  if p_store is null or p_store !~ '^[a-z0-9_-]{2,24}$' then return; end if;
  -- brana od zatrpavanja: najvise 60 razlicitih radnji i 100000 klikova po radnji dnevno
  if not exists (select 1 from public.store_clicks where store = p_store and day = d)
     and (select count(*) from public.store_clicks where day = d) >= 60 then return; end if;
  insert into public.store_clicks (store, day, n) values (p_store, d, 1)
    on conflict (store, day) do update set n = public.store_clicks.n + 1 where public.store_clicks.n < 100000;
end $$;
revoke all on function public.kupi_klik(text) from public;
grant execute on function public.kupi_klik(text) to anon, authenticated;
