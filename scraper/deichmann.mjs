// Citac za deichmann.com/sr-rs. Strana liste se iscrtava na serveru (bez velicina), ali aplikacija sajta
// pri otvaranju filtera zove svoj javni API za istu kategoriju; taj odgovor nosi varijante (velicine sa stanjem i cenom).
// Otvorimo listu, pustimo sajt da sam uputi prvi poziv, pa istim pozivom listamo strane (page=1..N).
import { normSize, sleep, BLOCK, onlyProfiles } from './sizes.mjs';

const IMG = 'https://asset.deichmann.com/images/f_auto,q_auto,d_fallback-dse.png/e_trim:5,w_3000/b_rgb:f8f8f8,c_lpad,g_south,h_3000,w_2625/b_auto,c_lpad,h_4000,w_3000/w_306,h_409/dpr_2.0/';
const val = (a) => (a && a.values ? (Array.isArray(a.values) ? a.values[0] : a.values) : null) || {};

export default async function scrapeDeichmann(ctx, storeId, store, cfg, log) {
  const only = onlyProfiles();
  const items = new Map();
  let blocked = false, pages = 0, expected = 0;
  const page = await ctx.newPage();
  for (const sec of store.sections) {
    if (blocked) break;
    if (only.size && !only.has(sec.profile)) continue;
    const catId = (sec.url.match(/-(\d+)\/?$/) || [])[1];
    let api = null;
    const onReq = (rq) => { const u = rq.url(); if (!api && /api\.deichmann\.com\/.+\/categories\/\d+/.test(u)) api = { base: u.split('/categories/')[0], headers: rq.headers() }; };
    page.on('request', onReq);
    const resp = await page.goto(sec.url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    const st = resp ? resp.status() : 0;
    if (BLOCK.includes(st)) { blocked = true; log(`  ${sec.url}: http ${st}`); page.off('request', onReq); break; }
    if (st !== 200 || !catId) { log(`  ${sec.url}: http ${st}`); page.off('request', onReq); continue; }
    await sleep(3000);
    for (let i = 0; i < 3 && !api; i++) {
      await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find((e) => /filtriraj/i.test(e.innerText || '')); if (b) b.click(); });
      for (let w = 0; w < 12 && !api; w++) await sleep(500);
    }
    page.off('request', onReq);
    if (!api) { log(`  ${sec.url}: sajt nije uputio poziv za listu (izmena strane?)`); continue; }
    const headers = { accept: 'application/json, text/plain, */*' };
    for (const k of ['x-hydra', 'x-charybdis']) if (api.headers[k]) headers[k] = api.headers[k];
    let total = 1;
    for (let pg = 1; pg <= total && pg <= (store.maxPages || 120); pg++) {
      const r = await page.evaluate(async ({ u, headers }) => {
        try { const x = await fetch(u, { headers }); return { st: x.status, j: x.ok ? await x.json() : null }; } catch (e) { return { st: 0, err: String(e) }; }
      }, { u: `${api.base}/categories/${catId}?page=${pg}&perPage=24&sorting=key-relevance`, headers });
      if (BLOCK.includes(r.st)) { blocked = true; log(`  kategorija ${catId} strana ${pg}: http ${r.st}`); break; }
      if (!r.j || !Array.isArray(r.j.products)) { log(`  kategorija ${catId} strana ${pg}: http ${r.st} ${r.err || ''}`); if (pg === 1) break; continue; }
      pages++;
      if (pg === 1) { const pn = r.j.pagination || {}; total = pn.totalPages || 1; expected += pn.totalResults || 0; log(`  ${sec.url.split('/c/')[1]}: ${pn.totalResults} artikala, ${total} strana`); if (only.size) total = Math.min(total, 2); }
      for (const p of r.j.products) {
        if (!p.id || !p.url || p.isSoldOut) continue;
        const at = p.attributes || {};
        const shoe = val(at.productTypeAssortment).value === 'schuhe';
        const sizes = []; let price = Infinity, old = 0;
        for (const v of p.variants || []) {
          const q = v.stock && (v.stock.quantity > 0 || v.stock.isSellableWithoutStock);
          if (!q || !v.price) continue;
          const pr = Math.round(v.price.withTax / 100), was = Math.round((v.price.beforeSaleWithTax || v.price.wasPriceNumeric || 0) / 100);
          if (pr < price) { price = pr; old = was; }
          const sz = val(v.attributes && (v.attributes.sizeEu || v.attributes.size)).label;
          for (const n of normSize(sz, shoe ? 'shoes' : 'wear')) if (!sizes.includes(n)) sizes.push(n);
        }
        if (!(price > 0) || !Number.isFinite(price) || !(old > price)) continue; // samo snizeno i na stanju
        const brand = val(at.brand).label || '', type = val(at.name).label || p.displayName || val(at.productType).label || '';
        const name = `${brand} ${type}`.trim();
        if (!name) continue;
        const im = (p.images || [])[0];
        const id = `${storeId}:${p.id}`;
        sizes.sort((a, b) => parseFloat(a) - parseFloat(b));
        if (!items.has(id)) items.set(id, { id, store: storeId, profile: sec.profile, cat: shoe ? 'obuca' : (val(at.productType).label || 'dodaci'), name, url: `https://www.deichmann.com/sr-rs${p.url}`,
          img: im ? `${IMG}${im.public_id}/${p.url.split('/').pop()}-1` : '', price, old, sizes, brand: brand || undefined });
      }
      await sleep((store.delayMs || 1500) + Math.random() * 800);
    }
  }
  await page.close();
  log(`${store.name}: procitano ${pages} strana, ${items.size} artikala (liste prijavljuju ${expected})`);
  return { items: [...items.values()], cats: [], blocked, partial: blocked };
}
