-- ULOV: poeni za ocenu artikla ("Svidja mi se"). Pokrece se jednom u Supabase SQL Editor-u.
-- Menja samo funkciju award: dodaje vrstu 'like' (5 poena, jednom dnevno, kao 'save'). Sve ostalo je isto kao u supabase-niz.sql.
-- Dok se ovo ne pokrene, ocene rade normalno, samo ne donose poene.

create or replace function public.award(p_kind text)
returns public.wallet language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  d date := (now() at time zone 'Europe/Belgrade')::date;
  amt int; n int; w public.wallet; ns int; g date;
begin
  if u is null then raise exception 'nisi prijavljen'; end if;
  amt := case p_kind when 'visit' then 10 when 'game' then 20 when 'save' then 5 when 'watch' then 5 when 'share' then 5 when 'like' then 5 else null end;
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
