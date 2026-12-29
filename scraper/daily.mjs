// "Outfit dana": jednom dnevno bira po 4 artikla za svako mesto (gornji deo, donji deo, obuca, dodatak)
// i budzet. Zadatak je isti za sve i ne menja se do sutra. Pise docs/data/daily.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupOf } from './classify.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'docs/data');
const SLOTS = [['top', 'GORNJI DEO'], ['bottom', 'DONJI DEO'], ['shoes', 'OBUĆA'], ['none', 'DODATAK']];
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Belgrade' }).format(new Date());   // 2026-12-29

// isti dan => isti izbor, bez obzira koliko puta se skripta pokrene
function rng(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }

function build(profile, day, stores) {
  const rand = rng(day + profile), all = [];
  for (const id of stores) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(DATA, `${id}-${profile}.json`), 'utf8')); } catch { continue; }
    for (const it of d.items || []) if (it.img && it.price > 0 && it.old > it.price && it.ulov && !/set|paket|\d\s?kom/i.test(it.name)) all.push({ id: it.id, store: id, cat: it.cat, name: it.name, img: it.img, url: it.url, price: it.price, old: it.old, g: groupOf(it.cat) });
  }
  const slots = [];
  for (const [g, label] of SLOTS) {
    // naziv ne sme da pripada drugom mestu (npr. "sorts s kaisem" medju dodacima)
    const WEAR = /majic|duks|d[zž]emper|jakn|kaput|ko[sš]ulj|[sš]or[ct]|pantalon|farmerk|suknj|haljin|trenerk|helank|prsluk|sako/i, SHOE = /patik|cipel|[cč]izm|sandal|papu[cč]|gle[zž]nja|kopa[cč]k|mokasin|baletank/i;
    let pool = all.filter((i) => i.g === g && i.price <= 9000 && (g === 'none' ? ['torbe', 'dodaci'].includes(i.cat) && !WEAR.test(i.name) && !SHOE.test(i.name) : g === 'shoes' ? !WEAR.test(i.name) : !SHOE.test(i.name)));
    if (pool.length < 4) return null;
    // po jedan iz cetiri cenovna razreda, iz razlicitih radnji kad moze: tako izbor nije ocigledan
    pool.sort((a, b) => a.price - b.price);
    const pick = [], usedStore = new Set(), usedName = new Set();
    for (let q = 0; q < 4; q++) {
      const lo = Math.floor(pool.length * q / 4), hi = Math.floor(pool.length * (q + 1) / 4), seg = pool.slice(lo, hi);
      let c = null;
      for (let t = 0; t < 30 && !c; t++) { const x = seg[Math.floor(rand() * seg.length)]; if (x && !usedName.has(x.name) && (t > 15 || !usedStore.has(x.store))) c = x; }
      if (!c) c = seg.find((x) => !usedName.has(x.name)) || seg[0];
      usedStore.add(c.store); usedName.add(c.name);
      pick.push({ id: c.id, store: c.store, name: c.name, img: c.img, url: c.url, price: c.price, old: c.old });
    }
    slots.push({ g, label, items: pick });
  }
  // budzet: izmedju najjeftinije i najskuplje kombinacije, da ne moze sve najvece da stane
  const mins = slots.reduce((s, sl) => s + Math.min(...sl.items.map((i) => i.price)), 0);
  const greedy = slots.reduce((s, sl) => s + sl.items.reduce((b, i) => (i.old - i.price > b.old - b.price ? i : b)).price, 0);
  const budget = Math.max(Math.ceil((mins + (greedy - mins) * 0.55) / 500) * 500, Math.ceil(mins / 500) * 500);
  let best = 0;
  const walk = (k, cost, save) => { if (cost > budget) return; if (k === slots.length) { best = Math.max(best, save); return; } for (const i of slots[k].items) walk(k + 1, cost + i.price, save + i.old - i.price); };
  walk(0, 0, 0);
  return best > 0 ? { budget, best, slots } : null;
}

export function makeDaily(stores) {
  const file = path.join(DATA, 'daily.json'), day = today();
  let cur = null; try { cur = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  if (cur && cur.day === day && !process.env.DAILY_FORCE) return cur;            // danasnji zadatak vec postoji: ne diraj
  const out = { day };
  for (const p of ['m', 'z']) { const b = build(p, day, stores); if (b) out[p] = b; }
  if (!out.m && !out.z) return cur;
  fs.writeFileSync(file, JSON.stringify(out));
  console.log('daily:', day, Object.keys(out).filter((k) => k !== 'day').map((k) => `${k} budzet ${out[k].budget}, najbolje ${out[k].best}`).join('; '));
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('daily.mjs')) {
  const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'scraper/config.json'), 'utf8'));
  makeDaily(Object.keys(CFG.stores).filter((k) => CFG.stores[k].enabled));
}
