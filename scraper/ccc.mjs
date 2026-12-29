// Citac za ccc.eu/rs. Lista snizenja ("Akcija") se puni iz JSON-a koji strana sama ucitava:
// /rs/api/Product/GetVirtualListing?listingUrl=<pol>/<lista>&page=N&pageSize=..&filterAttributes={...}
// Proizvodi u listi nemaju velicine, ali lista moze da se filtrira po velicini
// (filterAttributeOptions: [{attributeCode:"velicina", attributeValues:["43"]}]), pa svaku velicinu citamo posebno.
import { normSize, sleep, BLOCK, onlyProfiles } from './sizes.mjs';

const GENDER = { m: 'muskarci', z: 'zene' };

export default async function scrapeCcc(ctx, storeId, store, cfg, log) {
  const only = onlyProfiles();
  const origin = (store.origin || 'https://ccc.eu/rs').replace(/\/+$/, '');
  const items = new Map();
  let blocked = false, pages = 0, expected = 0;
  const page = await ctx.newPage();
  let appHeaders = null;
  page.on('request', (rq) => { if (!appHeaders && /\/api\/Product\/GetVirtualListing/.test(rq.url())) appHeaders = rq.headers(); });

  // adresa liste snizenja se menja po sezoni: uzmi je sa pocetne strane, a podesena vrednost je rezerva
  const found = {};
  const home = await page.goto(`${origin}/sr/`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  if (home && BLOCK.includes(home.status())) { await page.close(); log(`${store.name}: pocetna strana http ${home.status()}`); return { items: [], cats: [], blocked: true }; }
  await sleep(2500);
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href*="/c/"]')].map((a) => ({ h: a.getAttribute('href'), t: (a.textContent || '').trim() }))).catch(() => []);
  for (const [p, g] of Object.entries(GENDER)) {
    const l = links.find((x) => /akcij|sni[zž]enj|rasprodaj|sale/i.test(x.t) && new RegExp(`/c/${g}/[a-z0-9-]+$`).test(x.h));
    if (l) found[p] = l.h.split('/c/')[1];
  }

  async function api(listing, pg, size) {
    const fa = JSON.stringify({ filterAttributeOptions: size ? [{ attributeCode: 'velicina', attributeValues: [size] }] : [] });
    const u = `${origin}/api/Product/GetVirtualListing?filterAttributes=${encodeURIComponent(fa)}&listingUrl=${listing}&page=${pg}&pageSize=${store.pageSize || 100}&language=sr_RS&clientUuid=`;
    const headers = { accept: 'application/json, text/plain, */*' };
    for (const k of ['x-api-version', 'x-frontend-id', 'x-source-name']) if (appHeaders && appHeaders[k]) headers[k] = appHeaders[k];
    const r = await page.evaluate(async ({ u, headers }) => {
      try { const x = await fetch(u, { headers }); return { st: x.status, j: x.ok ? await x.json() : null }; } catch (e) { return { st: 0, err: String(e) }; }
    }, { u, headers });
    pages++;
    await sleep((store.delayMs || 1300) + Math.random() * 700);
    return r;
  }

  for (const sec of store.sections) {
    if (blocked) break;
    if (only.size && !only.has(sec.profile)) continue;
    const listing = found[sec.profile] || sec.listing;
    appHeaders = null;
    const resp = await page.goto(`${origin}/sr/c/${listing}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    const st = resp ? resp.status() : 0;
    if (BLOCK.includes(st)) { blocked = true; log(`  ${listing}: http ${st}`); break; }
    if (st !== 200) { log(`  ${listing}: http ${st}`); continue; }
    for (let w = 0; w < 20 && !appHeaders; w++) await sleep(500);
    if (!appHeaders) { log(`  ${listing}: strana nije ucitala listu (izmena sajta?)`); continue; }

    // 1) cela lista: artikli i spisak velicina
    const local = new Map(); let sizeVals = [], total = 1;
    for (let pg = 1; pg <= total && pg <= 40; pg++) {
      const r = await api(listing, pg, null);
      if (BLOCK.includes(r.st)) { blocked = true; break; }
      const d = r.j && r.j.data;
      if (!d || !Array.isArray(d.products)) { log(`  ${listing} strana ${pg}: http ${r.st} ${r.err || ''}`); break; }
      if (pg === 1) {
        total = d.pagesQuantity || 1; expected += d.productsQuantity || 0;
        const f = (d.filters || []).find((x) => x.slugLabel === 'velicina');
        sizeVals = f ? (f.values || []).map((v) => ({ slug: v.slugLabel, label: v.label })) : [];
        log(`  ${listing}: ${d.productsQuantity} artikala, ${total} strana, velicine: ${sizeVals.map((v) => v.label).join(' ')}`);
        if (only.size) { total = 1; sizeVals = sizeVals.slice(0, 2); }
      }
      for (const p of d.products) {
        const pr = p.price || {};
        const price = Math.round(+pr.priceWithDiscount), old = Math.round(+(pr.price || (pr.omnibusPrice && pr.omnibusPrice.firstPrice)));
        if (!p.index || !p.slug || !(price > 0) || !(old > price)) continue;
        const ct = p.categoryTree || {};
        const cat = [ct.itemCategory3, ct.itemCategory2].filter(Boolean).join(' ');
        const img = (p.photos || [])[0] || '';
        local.set(String(p.index), { id: `${storeId}:${p.index}`, store: storeId, profile: sec.profile, cat: cat || 'obuca', name: `${p.trademark || ''} ${p.name || ''}`.replace(/\s+/g, ' ').trim(), url: `${origin}/sr/p/${p.slug}`, img, price, old, sizes: [], brand: p.trademark || undefined, _shoe: /cipel|obu[cć]/i.test(ct.itemCategory2 || '') });
      }
    }
    // 2) lista po velicini: koje su velicine na stanju
    for (const sv of sizeVals) {
      if (blocked) break;
      const labels = normSize(sv.label, 'shoes');
      if (!labels.length) continue;
      let tp = 1;
      for (let pg = 1; pg <= tp && pg <= 40; pg++) {
        const r = await api(listing, pg, sv.slug);
        if (BLOCK.includes(r.st)) { blocked = true; break; }
        const d = r.j && r.j.data;
        if (!d || !Array.isArray(d.products)) { log(`  ${listing} velicina ${sv.label} strana ${pg}: http ${r.st} ${r.err || ''}`); break; }
        if (pg === 1) tp = only.size ? 1 : d.pagesQuantity || 1;
        for (const p of d.products) { const it = local.get(String(p.index)); if (it) for (const n of labels) if (!it.sizes.includes(n)) it.sizes.push(n); }
      }
    }
    let noSize = 0;
    for (const it of local.values()) {
      const shoe = it._shoe; delete it._shoe;
      if (shoe && !it.sizes.length) { noSize++; if (!only.size) continue; } // obuca bez ijedne velicine na stanju
      it.sizes.sort((a, b) => parseFloat(a) - parseFloat(b));
      if (!items.has(it.id)) items.set(it.id, it);
    }
    log(`  ${listing}: snizenih ${local.size}, obuce bez velicine ${noSize}`);
  }
  await page.close();
  log(`${store.name}: ${pages} poziva, ${items.size} artikala (liste prijavljuju ${expected})`);
  return { items: [...items.values()], cats: [], blocked, partial: blocked };
}
