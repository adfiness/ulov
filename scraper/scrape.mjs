// ULOV - prolazi kroz snizenja svih ukljucenih radnji i pise docs/data/items.json
// Cita SVE velicine; aplikacija posle filtrira po onome sto korisnik izabere.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scrapeLpp } from './lpp.mjs';
import { scoreItems } from './score.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'scraper/config.json'), 'utf8'));
const HIST_FILE = path.join(ROOT, 'data/history.json');
const OUT_FILE = path.join(ROOT, 'docs/data/items.json');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const ENGINES = { lpp: scrapeLpp };
const now = Date.now();
const log = (m) => console.log(m);

async function main() {
  const history = readJson(HIST_FILE, {});
  const prev = readJson(OUT_FILE, { items: [], cats: [] });
  const prevById = new Map((prev.items || []).map((i) => [i.id, i]));
  const prevStores = new Set((prev.items || []).filter((i) => Array.isArray(i.sizes)).map((i) => i.store + ':' + i.profile));
  const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
  const ctx = await browser.newContext({
    locale: 'sr-RS', timezoneId: 'Europe/Belgrade', viewport: { width: 1366, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  // slike nam ne trebaju za citanje: brze je i laksie za sajt
  await ctx.route('**/*', (r) => (['image', 'media', 'font'].includes(r.request().resourceType()) ? r.abort() : r.continue()));

  let items = [], cats = [];
  const report = {}, stores = {};
  for (const [id, store] of Object.entries(CFG.stores)) {
    if (!store.enabled) continue;
    stores[id] = { name: store.name, profiles: store.sections.map((s) => s.profile) };
    let res = { items: [], cats: [], blocked: false };
    try { res = await ENGINES[store.engine](ctx, id, store, CFG, log); }
    catch (e) { log(`${store.name}: greska ${e.message}`); }
    report[id] = { name: store.name, items: res.items.length, blocked: !!res.blocked };
    if (res.items.length === 0) {
      // nista procitano (blokada ili izmena sajta): zadrzi prosle podatke za ovu radnju
      const oldI = (prev.items || []).filter((i) => i.store === id), oldC = (prev.cats || []).filter((c) => c.store === id);
      if (oldI.length) { items.push(...oldI); cats.push(...oldC); report[id].stale = true; }
    } else { items.push(...res.items); cats.push(...res.cats); }
  }
  await browser.close();

  for (const it of items) {
    const h = history[it.id] || { first: now, min: it.price, max: it.price, pts: [] };
    const lastPt = h.pts[h.pts.length - 1];
    if (!lastPt || lastPt[1] !== it.price) h.pts.push([now, it.price]);
    if (h.pts.length > 40) h.pts = h.pts.slice(-40);
    h.last = now;
    const p = prevById.get(it.id);
    // pri prvoj proveri sekcije nista nije "novo", inace bi sve bilo oznaceno
    const firstRun = !prevStores.has(it.store + ':' + it.profile);
    it.changedAt = !p ? (firstRun ? 0 : now) : it.price < p.price ? now : p.changedAt || 0;
    history[it.id] = h;
  }
  scoreItems(items, history);
  const thr = {};
  for (const prof of new Set(items.map((i) => i.profile))) {
    const sc = items.filter((i) => i.profile === prof).map((i) => i.score).sort((x, y) => y - x);
    thr[prof] = Math.max(CFG.ulovMinScore, sc[Math.max(0, Math.ceil(sc.length * CFG.ulovTopShare) - 1)] ?? 100);
  }
  for (const it of items) {
    const h = history[it.id];
    h.min = Math.min(h.min, it.price);
    h.max = Math.max(h.max, it.price); // samo cene koje smo stvarno videli
    it.ulov = it.score >= thr[it.profile];
  }
  const cutoff = now - CFG.historyDays * 864e5;
  for (const id of Object.keys(history)) if ((history[id].last || 0) < cutoff) delete history[id];

  items.sort((a, b) => b.score - a.score);
  // u katalogu ostaju samo kategorije koje imaju artikle
  const used = new Set(items.map((i) => `${i.store}:${i.profile}:${i.cat}`));
  cats = cats.filter((c) => used.has(c.id)).map(({ url, ...c }) => c);
  if (process.env.ULOV_ONLY) { log(`Probni rad (${process.env.ULOV_ONLY}): ${items.length} artikala, nista nije upisano`); log(JSON.stringify(cats)); return; }
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.mkdirSync(path.dirname(HIST_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify({ v: 2, updated: now, report, stores, planned: CFG.planned || [], cats, items }));
  fs.writeFileSync(HIST_FILE, JSON.stringify(history));
  log(`Gotovo: ${items.length} artikala, ${items.filter((i) => i.ulov).length} ulova, ${cats.length} kategorija`);
  log(JSON.stringify(report));
  if (items.length === 0) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
