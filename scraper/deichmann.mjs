// Citac za deichmann.com/sr-rs. Strana liste se iscrtava na serveru (bez velicina), ali aplikacija sajta
// pri otvaranju filtera zove svoj javni API za istu kategoriju. Otvorimo listu, pustimo sajt da sam uputi prvi poziv,
// pa istim pozivom listamo strane (page=1..N). Odgovor nosi samo jednu varijantu po proizvodu, zato se velicine
// citaju kroz filter liste: filters[sizeEu]=<id velicine>, po jedan prolaz za svaku velicinu.
import { normSize, sleep, BLOCK, onlyProfiles } from './sizes.mjs';

const IMG = 'https://asset.deichmann.com/images/f_auto,q_auto,d_fallback-dse.png/e_trim:5,w_3000/b_rgb:f8f8f8,c_lpad,g_south,h_3000,w_2625/b_auto,c_lpad,h_4000,w_3000/w_306,h_409/dpr_2.0/';
const val = (a) => (a && a.values ? (Array.isArray(a.values) ? a.values[0] : a.values) : null) || {};
const vals = (a) => (a && a.values ? (Array.isArray(a.values) ? a.values : [a.values]) : []);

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
    let perPage = store.perPage || 24;
    const call = async (pg, sizeId) => {
      const u = `${api.base}/categories/${catId}?page=${pg}&perPage=${perPage}&sorting=key-relevance${sizeId ? `&filters[sizeEu]=${sizeId}` : ''}`;
      let r = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        r = await page.evaluate(async ({ u, headers }) => {
          try { const x = await fetch(u, { headers }); return { st: x.status, j: x.ok ? await x.json() : null }; } catch (e) { return { st: 0, err: String(e) }; }
        }, { u, headers });
        pages++;
        await sleep((store.delayMs || 1500) + Math.random() * 800);
        if (r.j || BLOCK.includes(r.st)) break;
        await sleep(6000); // povremena greska servera: jedno ponavljanje
      }
      return r;
    };

    // 1) cela lista: artikli, cene i spisak velicina
    const local = new Map(); let total = 1, sizeVals = [];
    for (let pg = 1; pg <= total && pg <= (store.maxPages || 120); pg++) {
      let r = await call(pg, null);
      if (pg === 1 && !r.j && perPage !== 24 && !BLOCK.includes(r.st)) { perPage = 24; r = await call(pg, null); }
      if (BLOCK.includes(r.st)) { blocked = true; log(`  kategorija ${catId} strana ${pg}: http ${r.st}`); break; }
      if (!r.j || !Array.isArray(r.j.products)) { log(`  kategorija ${catId} strana ${pg}: http ${r.st} ${r.err || ''}`); if (pg === 1) break; continue; }
      if (pg === 1) {
        const pn = r.j.pagination || {}; total = pn.totalPages || 1; expected += pn.totalResults || 0;
        const f = (r.j.facets || []).find((x) => x.code === 'size');
        const eu = f && (f.sub || []).find((x) => x.code === 'sizeEu');
        sizeVals = eu ? (eu.values || []).filter((v) => v.id && v.count > 0).map((v) => ({ id: v.id, name: v.name, count: v.count })) : [];
        log(`  ${sec.url.split('/c/')[1]}: ${pn.totalResults} artikala, ${total} strana po ${pn.pageSize}, velicine: ${sizeVals.map((v) => `${v.name}(${v.count})`).join(' ')}`);
        if (only.size) { total = Math.min(total, 2); sizeVals = sizeVals.filter((v) => /^(38|43)$/.test(v.name)); }
      }
      for (const p of r.j.products) {
        if (!p.id || !p.url || p.isSoldOut) continue;
        const at = p.attributes || {};
        const shoe = /schuh/i.test(val(at.productTypeAssortment).value || '') || vals(at.category).some((c) => /^obu[cć]a$/i.test(c.label || ''));
        const sizes = []; let price = Infinity, old = 0;
        for (const v of p.variants || []) {
          if (!v.price) continue;
          const pr = Math.round(v.price.withTax / 100), was = Math.round((v.price.beforeSaleWithTax || v.price.wasPriceNumeric || 0) / 100);
          if (pr < price) { price = pr; old = was; }
          if (shoe) continue; // velicine obuce dolaze iz prolaza po velicini
          const sz = val(v.attributes && (v.attributes.sizeEu || v.attributes.size)).label;
          for (const n of normSize(sz, 'wear')) if (!sizes.includes(n)) sizes.push(n);
        }
        if (!(price > 0) || !Number.isFinite(price) || !(old > price)) continue; // samo snizeno
        const brand = val(at.brand).label || '', type = val(at.name).label || p.displayName || val(at.productType).label || '';
        const name = `${brand} ${type}`.replace(/\s+/g, ' ').trim();
        if (!name) continue;
        const im = (p.images || [])[0];
        local.set(String(p.id), { id: `${storeId}:${p.id}`, store: storeId, profile: sec.profile, cat: shoe ? 'obuca' : [val(at.productType).label, ...vals(at.category).map((c) => c.label)].filter(Boolean).join(' ') || 'dodaci', name,
          url: `https://www.deichmann.com/sr-rs${p.url}`, img: im ? `${IMG}${im.public_id}/${p.url.split('/').pop()}-1` : '', price, old, sizes, brand: brand || undefined, _shoe: shoe });
      }
    }
    // 2) prolaz po velicini
    let sizeFail = 0;
    for (const sv of sizeVals) {
      if (blocked) break;
      const labels = normSize(sv.name, 'shoes');
      if (!labels.length) continue;
      let tp = 1;
      for (let pg = 1; pg <= tp && pg <= (store.maxPages || 120); pg++) {
        const r = await call(pg, sv.id);
        if (BLOCK.includes(r.st)) { blocked = true; log(`  velicina ${sv.name} strana ${pg}: http ${r.st}`); break; }
        if (!r.j || !Array.isArray(r.j.products)) { sizeFail++; log(`  velicina ${sv.name} strana ${pg}: http ${r.st} ${r.err || ''}`); if (pg === 1) break; continue; }
        if (pg === 1) tp = only.size ? 1 : (r.j.pagination || {}).totalPages || 1;
        for (const p of r.j.products) { const it = local.get(String(p.id)); if (it && it._shoe) for (const n of labels) if (!it.sizes.includes(n)) it.sizes.push(n); }
      }
    }
    let noSize = 0;
    for (const it of local.values()) {
      const shoe = it._shoe; delete it._shoe;
      if (shoe && !it.sizes.length) { noSize++; if (!only.size) continue; }
      if (shoe) it.sizes.sort((a, b) => parseFloat(a) - parseFloat(b));
      if (!items.has(it.id)) items.set(it.id, it);
    }
    log(`  ${sec.url.split('/c/')[1]}: snizenih ${local.size}, obuce bez velicine ${noSize}, neuspelih poziva po velicini ${sizeFail}`);
    // ako je mnogo prolaza po velicini palo, velicine su nepotpune: bolje zadrzati stare podatke
    if (sizeFail > sizeVals.length / 3) blocked = blocked || false, items.size && log('  upozorenje: velicine su nepotpune');
  }
  await page.close();
  log(`${store.name}: ${pages} poziva, ${items.size} artikala (liste prijavljuju ${expected})`);
  return { items: [...items.values()], cats: [], blocked, partial: blocked };
}
