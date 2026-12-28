// ULOV - skripta koja prolazi kroz snizenja i pise docs/data/items.json
// Pokrece je GitHub Actions na svaka 3 sata (vidi .github/workflows/scrape.yml).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractInPage, idFromUrl } from './extract.mjs';
import { scoreItems } from './score.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'scraper/config.json'), 'utf8'));
const HIST_FILE = path.join(ROOT, 'data/history.json');
const OUT_FILE = path.join(ROOT, 'docs/data/items.json');
const DEBUG_DIR = path.join(ROOT, 'data/debug');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = Date.now();

async function loadAll(page) {
  // strana dovlaci artikle dok se skroluje: skrolujemo dok broj ne prestane da raste
  let last = -1, same = 0;
  for (let i = 0; i < 60 && same < 3; i++) {
    const n = await page.locator('article').count();
    same = n === last ? same + 1 : 0;
    last = n;
    await page.mouse.wheel(0, 4000);
    await sleep(700);
  }
  return last;
}

async function readCategory(page, store, cat) {
  const baseUrl = `${store.base}/${cat.slug}`;
  // filter po velicini je deo adrese: .../jeans/s/29
  const tries = cat.size
    ? [cat.size, cat.size.toLowerCase(), cat.size.toUpperCase()].filter((v, i, a) => a.indexOf(v) === i)
    : [null];
  for (const size of tries) {
    const url = size ? `${baseUrl}${store.sizePath}${encodeURIComponent(size)}` : baseUrl;
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const status = resp ? resp.status() : 0;
    await page.waitForSelector('article', { timeout: 20000 }).catch(() => {});
    const count = await loadAll(page);
    // potvrda da je filter stvarno primenjen: pojavi se dugme za brisanje filtera
    const filtered = size
      ? await page.evaluate(() => /izbri[sš]i sve/i.test(document.body.innerText || ''))
      : true;
    console.log(`  ${cat.id} ${url} -> http ${status}, artikala ${count}, filter ${filtered}`);
    if (status === 403 || status === 429) return { blocked: true, items: [] };
    if (count > 0 && filtered) {
      const rows = await page.evaluate(extractInPage);
      return { items: rows, size };
    }
    if (count === 0 && size === tries[tries.length - 1]) {
      fs.mkdirSync(DEBUG_DIR, { recursive: true });
      await page.screenshot({ path: path.join(DEBUG_DIR, `${cat.id}.png`) }).catch(() => {});
    }
  }
  return { items: [] };
}

async function main() {
  const history = readJson(HIST_FILE, {});
  const prev = readJson(OUT_FILE, { items: [] });
  const prevById = new Map(prev.items.map((i) => [i.id, i]));
  const prevStores = new Set(prev.items.map((i) => i.store));
  const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
  const ctx = await browser.newContext({
    locale: 'sr-RS',
    timezoneId: 'Europe/Belgrade',
    viewport: { width: 1366, height: 900 },
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  const page = await ctx.newPage();
  const items = [];
  const report = {};

  for (const [storeId, store] of Object.entries(CFG.stores)) {
    if (!store.enabled) continue;
    console.log(`Radnja: ${store.name}`);
    let ok = 0, blocked = false;
    for (const cat of store.categories) {
      let res;
      try { res = await readCategory(page, store, cat); }
      catch (e) { console.log(`  ${cat.id} greska: ${e.message}`); res = { items: [] }; }
      if (res.blocked) { blocked = true; break; }
      for (const r of res.items) {
        if (!r.url || !r.name || !(r.price > 0)) continue;
        items.push({
          id: idFromUrl(storeId, r.url), store: storeId, profile: store.profile,
          cat: cat.id, catLabel: cat.label, size: cat.size || '',
          name: r.name, color: r.color, url: r.url, img: r.img, price: r.price, old: r.old,
        });
        ok++;
      }
      await sleep(1500 + Math.random() * 1500);
    }
    report[storeId] = { name: store.name, items: ok, blocked };
  }
  await browser.close();

  // isti artikal moze da se pojavi u vise kategorija: zadrzi prvi
  const seen = new Set();
  const unique = items.filter((i) => (seen.has(i.id) ? false : seen.add(i.id)));

  // ako je radnja vratila nula artikala (blokada ili izmena sajta), zadrzi stare podatke za nju
  for (const [storeId, r] of Object.entries(report)) {
    if (r.items === 0) {
      const old = prev.items.filter((i) => i.store === storeId);
      if (old.length) { unique.push(...old); r.stale = true; }
    }
  }

  for (const it of unique) {
    const h = history[it.id] || { first: now, min: it.price, max: it.price, pts: [] };
    const lastPt = h.pts[h.pts.length - 1];
    if (!lastPt || lastPt[1] !== it.price) h.pts.push([now, it.price]);
    if (h.pts.length > 40) h.pts = h.pts.slice(-40);
    h.last = now;
    it.firstSeen = h.first;
    const p = prevById.get(it.id);
    // "novo" = prvi put vidjen ili je cena pala od prosle provere
    // pri prvoj proveri radnje nista nije "novo", inace bi sve bilo oznaceno
    const firstRun = !prevStores.has(it.store);
    it.changedAt = !p ? (firstRun ? 0 : now) : it.price < p.price ? now : p.changedAt || 0;
    history[it.id] = h;
  }
  scoreItems(unique, history);
  // ULOV = najbolji deo trenutne ponude (gornjih ~15% po oceni), uz minimalnu ocenu
  const thr = {};
  for (const prof of new Set(unique.map((i) => i.profile))) {
    const sc = unique.filter((i) => i.profile === prof).map((i) => i.score).sort((x, y) => y - x);
    const k = Math.max(0, Math.ceil(sc.length * CFG.ulovTopShare) - 1);
    thr[prof] = Math.max(CFG.ulovMinScore, sc[k] ?? 100);
  }
  for (const it of unique) {
    const h = history[it.id];
    h.min = Math.min(h.min, it.price);
    h.max = Math.max(h.max, it.price); // samo cene koje smo stvarno videli
    it.ulov = it.score >= thr[it.profile];
  }
  const cutoff = now - CFG.historyDays * 864e5;
  for (const id of Object.keys(history)) if ((history[id].last || 0) < cutoff) delete history[id];

  unique.sort((a, b) => b.score - a.score);
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.mkdirSync(path.dirname(HIST_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify({ updated: now, report, items: unique }));
  fs.writeFileSync(HIST_FILE, JSON.stringify(history));
  console.log(`Gotovo: ${unique.length} artikala, ${unique.filter((i) => i.ulov).length} ulova`);
  console.log(JSON.stringify(report));
  if (unique.length === 0) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
