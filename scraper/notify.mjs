// Salje obavestenja na telefone (web push) posle svake provere cena.
// Radi samo ako postoji tajna SUPABASE_SERVICE_KEY; bez nje ne radi nista i ne rusi proveru.
// Kljucevi za slanje (VAPID) prave se sami pri prvom radu: privatni ostaje u bazi (tabela app_secrets, dostupna samo servisu),
// javni ide u docs/data/push.json da aplikacija moze da prijavi telefon.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'docs/data');
const URL_ = 'https://anwckbqryylosodjgvuc.supabase.co';
const SITE = 'https://adfiness.github.io/ulov/';
const KEY = process.env.SUPABASE_SERVICE_KEY || '';
const GROUP = { jakne: 'top', dzemperi: 'top', duksevi: 'top', majice: 'top', kosulje: 'top', sakoi: 'top', haljine: 'top', suknje: 'bottom', farmerke: 'bottom', pantalone: 'bottom', sorcevi: 'bottom', obuca: 'shoes' };
const SZMAP = { '2XL': 'XXL', XXXL: '3XL', XXXXL: '4XL', XXXXXL: '5XL' };
const rsd = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function normSizes(a) {
  const out = [];
  for (let s of a || []) {
    s = String(s).trim().toUpperCase(); s = SZMAP[s] || s;
    const m = /^(\d{2}) ([12])\/3$/.exec(s); if (m) s = m[2] === '1' ? m[1] : m[1] + '.5';
    if (!out.includes(s)) out.push(s);
  }
  return out;
}
// sta korisnik gleda: jednu ponudu (P.gender) ili obe (P.view === 'b'); svaka ponuda ima svoj set velicina
export function inView(P, g) { return P.view === 'b' || g === P.gender; }
export function sizesFor(P, g) { const e = { top: [], bottom: [], shoes: [] }; return (g === P.gender || !g ? P.sizes : (P.szBy || {})[g]) || e; }
// isto pravilo kao u aplikaciji: da li artikal postoji u korisnikovoj velicini
export function fits(it, P) {
  const group = GROUP[it.cat] || 'none';
  if (group === 'none') return true;
  const SZ = sizesFor(P, it.profile); let want = SZ[group] || [];
  if (!want.length) return true;
  if (!it.sizes || !it.sizes.length) return false;
  if (group === 'bottom' && ((SZ.top || []).length) && !it.sizes.some((s) => /^\d/.test(s))) want = SZ.top;
  const eq = sizeEq(it, group);
  return it.sizes.some((s) => want.includes(s) || (eq && eq[s] && eq[s].some((e) => want.includes(e))));
}
const EQ_IT_M_BOTTOM = { 40: ['26'], 42: ['27', '28'], 44: ['28', '29'], 46: ['30', '31'], 48: ['32', '33'], 50: ['34'], 52: ['36'], 54: ['38'], 56: ['40'] };
const EQ_IT_M_TOP = { 40: ['XXS'], 42: ['XXS'], 44: ['XS'], 46: ['S'], 48: ['M'], 50: ['L'], 52: ['XL'], 54: ['XXL'], 56: ['3XL'], 58: ['3XL'] };
const EQ_IN_Z_BOTTOM = { 24: ['32'], 25: ['32'], 26: ['34'], 27: ['34', '36'], 28: ['36'], 29: ['38'], 30: ['38', '40'], 31: ['40'], 32: ['42'], 33: ['44'], 34: ['46'] };
const EQ_EU_Z_TOP = { 32: ['XXS'], 34: ['XS'], 36: ['S'], 38: ['M'], 40: ['L'], 42: ['XL'], 44: ['XXL'], 46: ['3XL'] };   // isto kao u docs/app.js
function sizeEq(it, group) {
  if (it.store === 'calliope' && it.profile === 'm') return group === 'bottom' ? EQ_IT_M_BOTTOM : group === 'top' ? EQ_IT_M_TOP : null;
  if (it.store === 'tomtailor' && it.profile === 'z' && group === 'bottom') return EQ_IN_Z_BOTTOM;
  if (it.profile === 'z' && group === 'top') return EQ_EU_Z_TOP;
  return null;
}
// sta treba javiti jednom korisniku; sent pamti po kojoj ceni je vec javljeno, da se ista vest ne salje dvaput
const CATL = { jakne: 'jakne', dzemperi: 'džemperi', duksevi: 'dukserice', majice: 'majice', kosulje: 'košulje', sakoi: 'sakoi', haljine: 'haljine', suknje: 'suknje', farmerke: 'farmerke', pantalone: 'pantalone', sorcevi: 'šorcevi', obuca: 'obuća', torbe: 'torbe', dodaci: 'dodaci', ves: 'veš', kupaci: 'kupaći' };
const BRAND_FIRST = { sportvision: 1, buzz: 1, tike: 1, extrasports: 1 };
// brendovi od vise reci (isti spisak kao u docs/app.js); stara pravila sacuvana pod prvom reci i dalje vaze
const BRAND_MULTI = ['NEW BALANCE', 'UNDER ARMOUR', 'THE NORTH FACE', 'SERGIO TACCHINI', 'JUICY COUTURE', 'CALVIN KLEIN', 'TOMMY HILFIGER', 'TOMMY JEANS', 'HELLY HANSEN', 'LE COQ SPORTIF', 'ALPHA INDUSTRIES', 'JACK WOLFSKIN', 'JACK & JONES', 'ON RUNNING', 'DR. MARTENS', 'DR MARTENS', 'EA7 EMPORIO ARMANI', 'EMPORIO ARMANI', 'KARL KANI', 'ICE PEAK'];
export const BRAND_ALIAS = { NEW: 'NEW BALANCE', UNDER: 'UNDER ARMOUR', THE: 'THE NORTH FACE', SERGIO: 'SERGIO TACCHINI', JUICY: 'JUICY COUTURE' };
// isto kao u aplikaciji (docs/app.js BRAND_FIX): pravilo po brendu mora da pogodi isto ime na oba mesta
export const BRAND_FIX = { ACCCESSORIES: '', ACCESSOIRES: '', ACCESSORIES: '', BHPC: 'BEVERLY HILLS POLO CLUB', ONCLOUD: 'ON', 'ON RUNNING': 'ON', 'DR MARTENS': 'DR. MARTENS' };
export function brandOf(it) {
  let b = it.brand;
  if (!b && BRAND_FIRST[it.store]) { const up = String(it.name || '').toUpperCase(); b = up.split(' ')[0]; for (const m of BRAND_MULTI) if (up.startsWith(m + ' ') || up === m) { b = m; break; } }
  b = String(b || '').trim().toUpperCase(); if (BRAND_FIX[b] != null) b = BRAND_FIX[b]; return b.length > 1 ? b : '';
}
export function alertsFor(profile, items, sent, now, digestAt, hour = 12) {
  const P = (profile.prefs && profile.prefs.p) || {}, hidden = new Set((profile.prefs && profile.prefs.h) || []);
  const out = [], mark = {};
  for (const [id, target] of Object.entries(profile.watch || {})) {
    const it = items.get(id); if (!it || !(it.price <= target)) continue;
    if (sent['w:' + id] != null && it.price >= sent['w:' + id]) continue;
    out.push({ kind: 'cilj', it }); mark['w:' + id] = it.price;
  }
  for (const [id, old] of Object.entries(profile.saved || {})) {
    const it = items.get(id); if (!it || !old || !(it.price < old.price) || (profile.watch || {})[id] != null) continue;
    if (sent['s:' + id] != null && it.price >= sent['s:' + id]) continue;
    out.push({ kind: 'pad', it, was: old.price }); mark['s:' + id] = it.price;
  }
  // ceka se velicina: javi jednom, kad se artikal pojavi u korisnikovom broju
  for (const id of Object.keys(P.sw || {})) {
    const it = items.get(id); if (!it || sent['z:' + id] || !((sizesFor(P, it.profile)[GROUP[it.cat]] || []).length) || !fits(it, P)) continue;
    out.push({ kind: 'vel', it }); mark['z:' + id] = 1;
  }
  // pravila (brend, kategorija, najvisa cena): javi kad stigne nesto novo otkad je pravilo poslednji put javljeno
  const rules = [];
  for (const r of (P.rules || []).slice(0, 8)) {
    const key = 'r:' + [r.b || '', r.c || '', r.m || 0].join('|'), since = sent[key];
    if (since == null) { mark[key] = now; continue; }                                  // novo pravilo: od sada pa nadalje
    let n = 0;
    for (const it of items.values()) {
      if (!inView(P, it.profile) || hidden.has(it.id) || (P.storesOff || {})[it.store] || (it.changedAt || 0) <= since) continue;
      if ((r.b && brandOf(it) !== (BRAND_ALIAS[r.b] || r.b)) || (r.c && it.cat !== r.c) || (r.m && it.price > r.m) || !fits(it, P)) continue;
      n++;
    }
    if (n) { rules.push({ r, n }); mark[key] = now; }
  }
  let fresh = 0;
  if (P.gender && now - digestAt > 20 * 3600e3) {
    const since = Math.max(digestAt, now - 26 * 3600e3);
    for (const it of items.values()) {
      if (!inView(P, it.profile) || hidden.has(it.id) || (P.storesOff || {})[it.store] || (P.catsOff || {})[it.cat]) continue;
      if (P.scOff && P.scOff[it.store] && P.scOff[it.store][it.cat]) continue;
      if ((it.off || 0) < (P.minOff || 0) || (P.onlyUlov && !it.ulov)) continue;
      if ((it.changedAt || 0) > since && fits(it, P)) fresh++;
    }
  }
  // nedeljni pregled: jednom u sedam dana, u bilo kojoj dnevnoj proveri (provere su oko 13 i 21 h)
  let weekly = 0;
  if (P.gender && P.weekly !== false && now - (sent.wk || 0) > 6.5 * 86400e3 && hour >= 12 && hour < 22) {
    for (const it of items.values()) if (inView(P, it.profile) && it.ulov && !hidden.has(it.id) && !(P.storesOff || {})[it.store] && fits(it, P)) weekly++;
  }
  return { list: out, mark, fresh, rules, weekly };
}
export function message(a, storeName) {
  if (a.list.length === 1) {
    const x = a.list[0], it = x.it;
    if (x.kind === 'vel') return { title: 'Stigla je tvoja veličina', body: `${it.name} · ${rsd(it.price)} RSD · ${storeName(it.store)}`, url: SITE + '#i-' + encodeURIComponent(it.id), tag: 'ulov-cena' };
    return { title: x.kind === 'cilj' ? 'Cilj dostignut' : 'Pojeftinilo', body: `${it.name} · sada ${rsd(it.price)} RSD${x.was ? ' (bilo ' + rsd(x.was) + ')' : ''} · ${storeName(it.store)}`, url: SITE + '#i-' + encodeURIComponent(it.id), tag: 'ulov-cena' };
  }
  if (a.list.length > 1) return { title: `Novosti za ${a.list.length} artikla koja pratiš`, body: a.list.slice(0, 3).map((x) => `${x.it.name} ${rsd(x.it.price)} RSD`).join(' · '), url: SITE + '#watch', tag: 'ulov-cena' };
  if (a.rules && a.rules.length) { const x = a.rules[0], lab = [x.r.b, CATL[x.r.c] || x.r.c, x.r.m ? 'do ' + rsd(x.r.m) + ' RSD' : ''].filter(Boolean).join(' · '); return { title: `Novo po tvom pravilu: ${x.n}`, body: lab + (a.rules.length > 1 ? ` i još ${a.rules.length - 1}` : ''), url: SITE + '#watch', tag: 'ulov-pravilo' }; }
  if (a.weekly > 0) return { title: 'Nedeljni pregled', body: `Dobrih ulova u tvojoj veličini: ${a.weekly}. Pogledaj najjače.`, url: SITE + '#best', tag: 'ulov-nedelja', weekly: true };
  if (a.fresh > 0) return { title: `Novo u tvojoj veličini: ${a.fresh}`, body: 'Pogledaj šta je stiglo od juče.', url: SITE + '#new', tag: 'ulov-novo' };
  return null;
}
// isti spisak kao funkcija ulov_push_ok u bazi (supabase-ispravke.sql)
export const PUSH_OK = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\//;
function belgradeHour(d) { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', hour: '2-digit', hour12: false }).format(d)); }

async function db(pathq, opt = {}) {
  const r = await fetch(URL_ + '/rest/v1/' + pathq, { ...opt, headers: { apikey: KEY, authorization: 'Bearer ' + KEY, 'content-type': 'application/json', prefer: 'return=representation', ...(opt.headers || {}) } });
  if (!r.ok) throw new Error(`baza ${r.status} na ${pathq.split('?')[0]}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
function loadItems() {
  const idx = JSON.parse(fs.readFileSync(path.join(DATA, 'index.json'), 'utf8')), items = new Map();
  for (const [id, s] of Object.entries(idx.stores)) for (const p of s.profiles || []) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(DATA, `${id}-${p}.json`), 'utf8')); } catch { continue; }
    for (const it of d.items || []) { it.store = id; it.profile = p; it.sizes = normSizes(it.sizes); if (!items.has(it.id) || p === 'm') items.set(it.id, it); }
  }
  return { items, storeName: (id) => (idx.stores[id] && idx.stores[id].name) || id };
}

async function main() {
  if (!KEY) { console.log('obavestenja: nema tajne SUPABASE_SERVICE_KEY, preskacem'); return; }
  const webpush = (await import('web-push')).default;
  let rows = await db('app_secrets?k=eq.vapid&select=v');
  let keys = rows && rows[0] ? JSON.parse(rows[0].v) : null;
  if (!keys) { keys = webpush.generateVAPIDKeys(); await db('app_secrets', { method: 'POST', body: JSON.stringify({ k: 'vapid', v: JSON.stringify(keys) }) }); console.log('obavestenja: napravljeni novi kljucevi'); }
  const pub = path.join(DATA, 'push.json'), want = JSON.stringify({ key: keys.publicKey });
  let have = ''; try { have = fs.readFileSync(pub, 'utf8'); } catch {}
  if (have !== want) fs.writeFileSync(pub, want);
  webpush.setVapidDetails(SITE, keys.publicKey, keys.privateKey);

  const now = Date.now(), h = belgradeHour(new Date(now));
  if (h >= 22 || h < 8) { console.log(`obavestenja: noc je (${h}h), nista ne saljem`); return; }
  const subs = await db('push_subs?select=*');
  if (!subs.length) { console.log('obavestenja: nema prijavljenih telefona'); return; }
  const { items, storeName } = loadItems();
  const profs = new Map((await db('profiles?select=id,prefs,saved,watch&id=in.(' + [...new Set(subs.map((s) => s.user_id))].join(',') + ')')).map((p) => [p.id, p]));
  let sentN = 0, gone = 0, failed = 0, skipped = 0;
  for (const s of subs) {
    if (!PUSH_OK.test(s.endpoint || '')) { skipped++; continue; }                        // saljemo samo poznatim servisima za obavestenja, nikad na proizvoljnu adresu
    const prof = profs.get(s.user_id); if (!prof) continue;
    const a = alertsFor(prof, items, s.sent || {}, now, s.digest_at ? Date.parse(s.digest_at) : 0, h);
    // korisnik bira vrste obavestenja u podesavanjima (prefs.p.nf); iskljucena vrsta se ne salje, ali se belezi kao vidjena da ne stigne kasnije odjednom
    const nf = (prof.prefs && prof.prefs.p && prof.prefs.p.nf) || {};
    if (nf.cena === false) a.list = [];
    if (nf.novo === false) { a.fresh = 0; a.rules = []; }
    const msg = message(a, storeName);
    if (a.list.length) for (const k of Object.keys(a.mark)) if (k.startsWith('r:') && (s.sent || {})[k] != null) delete a.mark[k];   // vest o ceni ide prva; pravila se javljaju u sledecoj proveri
    if (!msg && Object.keys(a.mark).length) { await db('push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'PATCH', body: JSON.stringify({ sent: { ...(s.sent || {}), ...a.mark } }) }).catch(() => {}); continue; }   // samo zapamti pocetak novih pravila
    if (!msg) continue;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: msg.title, body: msg.body, url: msg.url, tag: msg.tag }), { TTL: 6 * 3600 });
      const { weekly: wk, ...payload } = msg; const patch = { sent: { ...(s.sent || {}), ...a.mark } }; if (wk) patch.sent.wk = now; else if (!a.list.length && !(a.rules && a.rules.length)) patch.digest_at = new Date(now).toISOString();
      await db('push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'PATCH', body: JSON.stringify(patch) }); sentN++;
    } catch (e) {
      if (e && (e.statusCode === 404 || e.statusCode === 410)) { await db('push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'DELETE' }).catch(() => {}); gone++; }
      else { failed++; console.log('obavestenja: slanje nije uspelo', e && (e.statusCode || e.message)); }
    }
  }
  console.log(`obavestenja: poslato ${sentN}, odjavljenih telefona ${gone}, neuspelih ${failed}, preskocenih (nepoznat servis) ${skipped}, ukupno prijava ${subs.length}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.log('obavestenja: greska', e.message); });
