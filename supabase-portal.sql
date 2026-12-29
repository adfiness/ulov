-- ULOV · portal: bonus za sva tri dnevna zadatka.
-- Nalepi u Supabase SQL Editor i pokreni (moze vise puta). Ne menja nijednu postojecu tabelu ni funkciju.
-- Dok ovo nije pusteno aplikacija radi normalno: zadaci se beleze, poene za pojedinacne radnje i dalje
-- daje award (visit, game, save, watch, share), samo ovaj bonus od 15 poena ne stize.
--
-- Pravila (ista kao kod award):
--   * poene upisuje samo funkcija, sa pravima vlasnika i praznim search_path;
--   * kljuc knjige je (nalog, dan, vrsta), pa bonus moze da stigne najvise jednom dnevno po nalogu,
--     ma koliko puta se funkcija pozove i sa koliko uredjaja;
--   * dan se racuna po beogradskom vremenu, kao i svuda drugde.
-- Ogranicenje koje ostaje (isto kao kod award): server ne zna da li su zadaci stvarno uradjeni, jer se
-- oni dese na telefonu (pogledano, sacuvano, predjen nivo). Ko funkciju pozove rucno dobija najvise
-- tih 15 poena dnevno. Uz to najvise dnevno postaje 59 + 15 = 74 poena.
create or replace function public.quest_bonus()
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt constant int := 15;
  n int; w public.wallet;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  insert into public.wallet (id) values (u) on conflict do nothing;
  insert into public.ledger (user_id, day, kind, amount) values (u, d, 'quests', amt) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    update public.wallet set points = points + amt, earned = earned + amt, updated_at = now() where id = u;
  end if;
  select * into w from public.wallet where id = u;
  return w;
end $$;
revoke all on function public.quest_bonus() from public, anon;
grant execute on function public.quest_bonus() to authenticated;
