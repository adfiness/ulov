-- =====================================================================================
-- ULOV · premium likovi (redak ulov): Beli vuk, Zlatni soko, Panter, Zlatni ris
-- KAKO SE POKRECE: Supabase > SQL Editor > nalepi ceo fajl > Run. Moze vise puta.
-- Pokrece se POSLE supabase-garderoba.sql (koristi tabelu wardrobe i funkcije wear_price / wear_earn).
-- Premium lik se ne bira slobodno: osvaja se i cuva u tabeli wardrobe kao komad "av_<lik>".
-- Ovaj fajl se pravi iz docs/wear.js (spisak likova, izvori, linije): ne menjati rucno.
-- POSTENO RECENO: uslovi se oslanjaju na iste podatke kao i ostale nagrade (niz, zaradjeni poeni, garderoba);
-- server i dalje ne moze da proveri da li je nivo u igri zaista odigran.
-- =====================================================================================
begin;

-- dozvoljeni likovi: 12 slobodnih i 4 premium (da li ga korisnik ima proverava okidac na profiles, dole)
create or replace function public.ulov_avatar(p text)
returns text language sql immutable set search_path = '' as $$
  select case when p in ('lisica','vuk','soko','sova','ris','medved','jelen','zec','jazavac','vepar','jez','macka','belivuk','zlatnisoko','panter','zlatniris') then p else 'lisica' end
$$;

-- cime se osvaja premium lik: niz14 = 14 dana zaredom, r6000 = ukupno 6000 zaradjenih poena,
-- kol30 = 30 komada u garderobi, set = ceo komplet jedne premium linije (po jedan komad linije na svakom mestu kompleta;
-- haljina iste linije vazi umesto donjeg dela: isto pravilo kao WR.setOf u wear.js); ostalo nije premium (null)
create or replace function public.avatar_src(p text)
returns text language sql immutable set search_path = '' as $$
  select case p
    when 'belivuk' then 'niz14'
    when 'zlatnisoko' then 'r6000'
    when 'panter' then 'kol30'
    when 'zlatniris' then 'set'
    else null end
$$;

-- kojoj premium liniji komad pripada (null = nijednoj)
create or replace function public.wear_line(p text)
returns text language sql immutable set search_path = '' as $$
  select case p
    when 'jkt_mono' then 'mono'
    when 'bot_zlatna' then 'mono'
    when 'shoe_zlatne' then 'mono'
    when 'bag_mono' then 'mono'
    when 'top_trag' then 'trag'
    when 'top_gala' then 'mono'
    when 'jkt_karo' then 'karo'
    when 'jkt_romb' then 'romb'
    when 'bot_karo' then 'karo'
    when 'bot_romb' then 'romb'
    when 'bot_plisir' then 'karo'
    when 'bot_mono' then 'mono'
    when 'shoe_karo' then 'karo'
    when 'shoe_romb' then 'romb'
    when 'shoe_trag' then 'trag'
    when 'shoe_lak' then 'mono'
    when 'bag_karo' then 'karo'
    when 'bag_trag' then 'trag'
    when 'glv_romb' then 'romb'
    when 'glv_trag' then 'trag'
    else null end
$$;

-- dodela premium likova: bezbedno je zvati vise puta, svaki lik se dobija jednom. Vraca nove i sve osvojene.
create or replace function public.claim_avatars()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  w public.wallet;
  r record; got text[] := '{}'; ok boolean; n int; n_own int; has_set boolean;
begin
  if u is null then raise exception 'prijava je obavezna'; end if;
  select * into w from public.wallet where id = u;
  select count(*) into n_own from public.wardrobe x where x.user_id = u and (public.wear_price(x.item) is not null or public.wear_earn(x.item) is not null);
  select exists (select 1 from (values ('mono', array['jkt', 'bot', 'shoe', 'bag']), ('karo', array['jkt', 'bot', 'shoe', 'bag']), ('romb', array['jkt', 'bot', 'shoe', 'glv']), ('trag', array['top', 'shoe', 'bag', 'glv'])) as l(line, need)
    where not exists (select 1 from unnest(l.need) s(slot) where not exists (
      select 1 from public.wardrobe x where x.user_id = u and public.wear_line(x.item) = l.line and (split_part(x.item, '_', 1) = s.slot or (s.slot = 'bot' and x.item in ('top_gala')))))) into has_set;
  for r in select * from (values ('belivuk'), ('zlatnisoko'), ('panter'), ('zlatniris')) as t(av) loop
    ok := case public.avatar_src(r.av)
      when 'niz14' then coalesce(w.streak, 0) >= 14
      when 'r6000' then coalesce(w.earned, 0) >= 6000
      when 'kol30' then n_own >= 30
      when 'set' then has_set
      else false end;
    if ok then
      insert into public.wardrobe (user_id, item) values (u, 'av_' || r.av) on conflict do nothing;
      get diagnostics n = row_count;
      if n = 1 then got := got || ('av_' || r.av); end if;
    end if;
  end loop;
  return jsonb_build_object('items', to_jsonb(got), 'own', coalesce((select jsonb_agg(item order by item) from public.wardrobe where user_id = u and item like 'av\_%'), '[]'::jsonb));
end $$;
revoke all on function public.claim_avatars() from public, anon;
grant execute on function public.claim_avatars() to authenticated;

-- okidac: premium lik moze da stoji na nalogu samo ako je osvojen; inace ostaje prethodni (ili lisica)
create or replace function public.profiles_avatar_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.avatar is not null and public.avatar_src(new.avatar) is not null
     and not exists (select 1 from public.wardrobe x where x.user_id = new.id and x.item = 'av_' || new.avatar) then
    if tg_op = 'UPDATE' and old.avatar is not null and (public.avatar_src(old.avatar) is null or exists (select 1 from public.wardrobe x where x.user_id = new.id and x.item = 'av_' || old.avatar)) then new.avatar := old.avatar;
    else new.avatar := 'lisica'; end if;
  end if;
  return new;
end $$;
revoke all on function public.profiles_avatar_guard() from public, anon, authenticated;
drop trigger if exists profiles_avatar_guard on public.profiles;
create trigger profiles_avatar_guard before insert or update of avatar on public.profiles
  for each row execute function public.profiles_avatar_guard();

commit;
