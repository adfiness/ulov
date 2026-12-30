// ULOV - cita snizenja jedne radnje (STORE=id) ili svih, i pise:
//   docs/data/<radnja>-<pol>.json  artikli (sve velicine; aplikacija filtrira)
//   docs/data/<radnja>.meta.json   stanje i kategorije radnje
//   data/history/<radnja>.json     istorija cena
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreItems } from './score.mjs';
import { classify, groupOf, tidyName, isKids } from './classify.mjs';
import { shrinkGuard, cleanName } from './guard.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'scraper/config.json'), 'utf8'));
const DATA = path.join(ROOT, 'docs/data'), HIST = path.join(ROOT, 'data/history');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const log = (m) => console.log(m);
const now = Date.now();

async function runStore(browser, id, store) {
  const engine = (await import(`./${store.engine}.mjs`)).default;
  const ctx = await browser.newContext({
    locale: 'sr-RS', timezoneId: 'Europe/Belgrade', viewport: { width: 1366, height: 900 },
    userAgent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/${browser.version()} Safari/537.36 ULOV-bot/1.0 (+https://github.com/adfiness/ulov)`,
  });
  // slike nam ne trebaju za citanje: brze je i laksie za sajt
  await ctx.route('**/*', (r) => (['media', 'font'].includes(r.request().resourceType()) ? r.abort() : r.continue()));
  let res = { items: [], cats: [], blocked: false };
  try { res = await engine(ctx, id, store, CFG, log); }
  catch (e) { log(`${store.name}: greska ${e.message.split('\n')[0]}`); }
  try { return await finish(ctx, id, store, res); } finally { await ctx.close(); }
}

// Opis i sastav sa strane proizvoda, samo za najbolje ulove i samo jednom po artiklu (cuva se uz istoriju).
async function readDetails(ctx, store, list, history) {
  const todo = list.filter((i) => i.ulov && !history[i.id].d).slice(0, store.detailsPerRun ?? 40);
  if (!todo.length) return 0;
  const page = await ctx.newPage(); let done = 0;
  for (const it of todo) {
    try {
      const resp = await page.goto(it.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const st = resp ? resp.status() : 0;
      if ([403, 429, 451].includes(st)) break;
      if (st !== 200) continue;
      await page.waitForTimeout(1500);
      await page.getByText(/^\s*(materijal i odr[zž]avanje|sastav)\s*$/i).first().click({ timeout: 2500 }).catch(() => {});
      await page.waitForTimeout(700);
      const d = await page.evaluate(() => {
        let t = '';
        for (const x of document.querySelectorAll('script[type="application/ld+json"]')) { try { const j = JSON.parse(x.textContent); if (j['@type'] === 'Product' && j.description) t = String(j.description); } catch {} }
        if (t.replace(/\s+/g, ' ').trim().length < 25) t = (document.querySelector('meta[name=description]') || {}).content || t;
        const body = (document.body.innerText || '').split(/drugi kupci su tako[dđ]e izabrali/i)[0];
        const m = [];
        for (const raw of body.split('\n')) {
          const l = raw.trim().replace(/\s+/g, ' ');
          if (l.length < 6 || l.length > 90 || !/\d{1,3}\s?%/.test(l) || /rsd|popust|jeftinij|^-|kupon|kod|newsletter|bilten/i.test(l)) continue;
          if (!m.includes(l)) m.push(l);
          if (m.length >= 4) break;
        }
        return { t: t.replace(/\s+/g, ' ').trim().slice(0, 320), m };
      });
      history[it.id].d = d; done++;
    } catch { /* strana se nije otvorila: probacemo sledeci put */ }
    await page.waitForTimeout(store.delayMs || 900);
  }
  await page.close();
  return done;
}

async function finish(ctx, id, store, res) {
  // jedinstvena kategorija i grupa velicina, iste za sve radnje
  const labelOf = Object.fromEntries(res.cats.map((c) => [c.id, c.label + ' ' + c.slug]));
  for (const it of res.items) { it.name = tidyName(cleanName(it.name)); it.storeCat = it.cat; it.cat = classify(it.name, labelOf[`${id}:${it.profile}:${it.cat}`] || it.cat); it.group = groupOf(it.cat); }

  if (process.env.ULOV_ONLY) { log(`Probni rad ${store.name} (${process.env.ULOV_ONLY}): ${res.items.length} artikala, nista nije upisano`); log(JSON.stringify(res.cats).slice(0, 1500)); if (res.items[0]) log(JSON.stringify(res.items.slice(0, 2))); return; }

  const metaFile = path.join(DATA, `${id}.meta.json`);
  const prevMeta = readJson(metaFile, null);
  // prekinuto citanje (blokada na pola): ako vec imamo podatke, ne gazimo ih polovicnim
  if (res.partial && prevMeta && prevMeta.updated) { log(`${store.name}: citanje prekinuto blokadom, stari podaci ostaju`); res.items = []; }
  if (res.items.length === 0) {
    // nista procitano (blokada ili izmena sajta): stari podaci ostaju, samo belezimo problem
    const m = prevMeta || { id, name: store.name, profiles: [], cats: [], counts: {}, updated: 0 };
    m.stale = true; m.blocked = !!res.blocked; m.checked = now;
    fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(metaFile, JSON.stringify(m));
    log(`${store.name}: 0 artikala, stari podaci ostaju`);
    return;
  }
  // nagli pad broja artikala: verovatno greska u citanju, ne rasprodata ponuda; stari podaci ostaju do potvrde
  const newCounts = {}; for (const it of res.items) newCounts[it.profile] = (newCounts[it.profile] || 0) + 1;
  const guard = shrinkGuard(prevMeta, newCounts);
  if (guard.hold) {
    const m = { ...prevMeta, stale: true, blocked: !!res.blocked, checked: now, shrink: guard.n, note: guard.reason };
    fs.writeFileSync(metaFile, JSON.stringify(m));
    log(`${store.name}: sumnjivo malo artikala (${guard.reason}), stari podaci ostaju (${guard.n}. put zaredom)`);
    return;
  }
  if (guard.accepted) log(`${store.name}: manji broj artikala potvrdjen trecu proveru zaredom (${guard.accepted}), upisujem`);
  const histFile = path.join(HIST, `${id}.json`);
  const history = readJson(histFile, {});
  // decji artikli se izbacuju pre bilo kakvog racunanja (nazivi su vec ocisceni)
  { const n0 = res.items.length; res.items = res.items.filter((i) => !isKids(i.name)); if (res.items.length !== n0) log(`${store.name}: izbaceno decjih artikala ${n0 - res.items.length}`); }
  const profiles = [...new Set(res.items.map((i) => i.profile))];
  const prev = new Map(), hadProfile = new Set();
  for (const p of profiles) {
    const old = readJson(path.join(DATA, `${id}-${p}.json`), null);
    if (old) { hadProfile.add(p); for (const i of old.items) prev.set(i.id, i); }
  }
  for (const it of res.items) {
    const h = history[it.id] || { first: now, min: it.price, max: it.price, pts: [] };
    const last = h.pts[h.pts.length - 1];
    if (!last || last[1] !== it.price) h.pts.push([now, it.price]);
    if (h.pts.length > 40) h.pts = h.pts.slice(-40);
    h.last = now;
    const p = prev.get(it.id);
    if (!it.img && p && p.img) it.img = p.img; // slika se ponekad ne ucita: zadrzi staru
    // pri prvoj proveri nista nije "novo", inace bi sve bilo oznaceno
    it.changedAt = !p ? (hadProfile.has(it.profile) ? now : 0) : it.price < p.price ? now : p.changedAt || 0;
    history[it.id] = h;
  }
  scoreItems(res.items, history);
  const counts = {};
  for (const p of profiles) {
    const list = res.items.filter((i) => i.profile === p);
    // dobar ulov je isto pravilo za sve radnje: popust od bar ulovMinOff % i ocena od bar ulovMinScore
    for (const it of list) {
      const h = history[it.id];
      h.min = Math.min(h.min, it.price); h.max = Math.max(h.max, it.price);
      it.ulov = (it.off || 0) >= CFG.ulovMinOff && it.score >= CFG.ulovMinScore;
    }
    list.sort((a, b) => b.score - a.score);
    counts[p] = list.length;
    if (store.engine === 'lpp') { const n = await readDetails(ctx, store, list, history).catch(() => 0); if (n) log(`${store.name} ${p}: procitano opisa ${n}`); }
    const slim = list.map((i) => ({ id: i.id, cat: i.cat, name: i.name, url: i.url, img: i.img, price: i.price, old: i.old, sizes: i.sizes, changedAt: i.changedAt, off: i.off, score: i.score, low: i.low, ulov: i.ulov, brand: i.brand, d: history[i.id].d && (history[i.id].d.t || history[i.id].d.m.length) ? history[i.id].d : undefined,
      // istorija cene za prikaz u aplikaciji: [sat, cena], samo kad se cena menjala
      first: Math.round(history[i.id].first / 36e5), min: history[i.id].min, hist: history[i.id].pts.length > 1 ? history[i.id].pts.map(([t, p]) => [Math.round(t / 36e5), p]) : undefined }));
    fs.mkdirSync(DATA, { recursive: true });
    fs.writeFileSync(path.join(DATA, `${id}-${p}.json`), JSON.stringify({ updated: now, items: slim }));
  }
  const cutoff = now - CFG.historyDays * 864e5;
  for (const k of Object.keys(history)) if ((history[k].last || 0) < cutoff) delete history[k];
  fs.mkdirSync(HIST, { recursive: true }); fs.writeFileSync(histFile, JSON.stringify(history));
  const cats = []; // kategorije su sada jedinstvene i stoje u aplikaciji
  fs.writeFileSync(metaFile, JSON.stringify({ id, name: store.name, profiles, cats, counts, updated: now, checked: now, stale: false, blocked: false }));
  log(`${store.name}: upisano ${res.items.length} artikala ${JSON.stringify(counts)}, ${cats.length} kategorija`);
}

const want = (process.env.STORE || '').trim();
const browser = await chromium.launch();
for (const [id, store] of Object.entries(CFG.stores)) {
  if (want ? want !== id : !store.enabled) continue; // izricito trazena radnja ide i kad je iskljucena (proba)
  await runStore(browser, id, store);
}
await browser.close();
