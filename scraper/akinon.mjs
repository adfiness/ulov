// Citac za Akinon prodavnice (Koton Srbija). Lista proizvoda ista adresa vraca i kao JSON
// (Accept: application/json), pa citamo ono sto i sama strana cita. Sajt nema posebnu listu
// snizenja: prolazimo ceo katalog pola i zadrzavamo samo artikle kod kojih je cena niza od
// redovne (retail_price > price). Velicine: filter u adresi (?attributes_filterable_size=M).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZE_OK = /^(XXS|XS|S|M|L|XL|XXL|2XL|3XL|XXXL|\d{2})$/;
const sizeLabel = (s) => (s === '2XL' ? 'XXL' : s === 'XXXL' ? '3XL' : s);
const num = (v) => Math.round(parseFloat(String(v ?? '').replace(',', '.')));

export default async function scrapeAkinon(ctx, storeId, store, cfg, log) {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim()).filter(Boolean);
  const delay = store.delayMs || 1500, pageSize = store.pageSize || 100, maxPages = store.maxPages || 30;
  const items = new Map();
  let blocked = false, partial = false, requests = 0;
  const page = await ctx.newPage();

  async function getJson(url) {
    requests++;
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await page.evaluate(async (u) => {
        try {
          const x = await fetch(u, { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });
          const t = await x.text(); let j = null; try { j = JSON.parse(t); } catch {}
          return { st: x.status, j };
        } catch (e) { return { st: 0, err: e.message }; }
      }, url);
      await sleep(delay + Math.random() * 500);
      if ([403, 429, 451].includes(r.st)) { blocked = true; return null; }
      if (r.st === 200 && r.j && Array.isArray(r.j.products)) return r.j;
      if (r.st === 404) return null;
      await sleep(6000 + attempt * 6000);
    }
    return null;
  }
  const withParams = (base, params) => { const u = new URL(base); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v); return u.href; };
  const keyOf = (p) => `${p.base_code || p.sku}-${(p.attributes && p.attributes.integration_color_id) || ''}`.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const onSale = (p) => num(p.retail_price) > num(p.price) && num(p.price) > 0;

  for (const sec of store.sections) {
    if (blocked) break;
    if (only.length && !only.some((o) => o.startsWith(sec.profile + ':'))) continue;
    const origin = new URL(sec.url).origin;
    try {
      const resp = await page.goto(sec.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const st = resp ? resp.status() : 0;
      if ([403, 429, 451].includes(st)) { blocked = true; break; }
      if (st !== 200) { log(`  ${sec.url}: http ${st}`); continue; }
    } catch (e) { log(`  ${sec.url}: ${e.message.split('\n')[0]}`); continue; }
    await sleep(delay);

    // 1) ceo katalog pola: koji artikli su snizeni i koje velicine postoje
    const sale = new Map(); let total = 0, scanned = 0, sizes = [];
    for (let pg = 1; pg <= maxPages; pg++) {
      const j = await getJson(withParams(sec.url, { page_size: pageSize, page: pg }));
      if (!j) { if (blocked) partial = true; break; }
      if (pg === 1) {
        total = (j.pagination && j.pagination.total_count) || 0;
        const f = (j.facets || []).find((x) => x.search_key === 'attributes_filterable_size');
        sizes = f ? f.data.choices.map((c) => String(c.value)).filter((s) => SIZE_OK.test(s)) : [];
      }
      for (const p of j.products) { scanned++; if (onSale(p)) sale.set(keyOf(p), p); }
      if (!j.pagination || pg >= j.pagination.num_pages || !j.products.length) break;
    }
    log(`  ${store.name} ${sec.profile}: katalog ${total}, procitano ${scanned}, snizeno ${sale.size}, velicine ${sizes.join(' ')}`);
    if (only.length) sizes = sizes.filter((s) => only.includes(`${sec.profile}:${s}`) || only.includes(`${sec.profile}:${sizeLabel(s)}`));
    else if (!sale.size) continue; // nema snizenih: nema potrebe za prolazom po velicinama

    // 2) po velicinama: koji snizeni artikli postoje u kojoj velicini
    for (const size of sizes) {
      if (blocked) break;
      let seen = 0, same = 0, stock = 0;
      for (let pg = 1; pg <= maxPages; pg++) {
        const j = await getJson(withParams(sec.url, { attributes_filterable_size: size, page_size: pageSize, page: pg }));
        if (!j) { if (blocked) partial = true; break; }
        for (const p of j.products) {
          seen++;
          if (p.attributes && String(p.attributes.filterable_size) === size) same++;
          if (p.in_stock) stock++;
          // prikazana varijanta cesto nije trazena velicina, pa njen in_stock ne govori o toj velicini: verujemo filteru
          if (!onSale(p)) continue;
          const id = `${storeId}:${keyOf(p)}`;
          let it = items.get(id);
          if (!it) {
            const im = (p.productimage_set || [])[0];
            let img = (im && im.image) || '';
            if (img && !/^https?:/.test(img)) { const sw = p.attributes_kwargs && p.attributes_kwargs.swatch && p.attributes_kwargs.swatch.url; img = sw ? new URL('/' + img.replace(/^\/+/, ''), sw).href : ''; }
            const cat = String((p.attributes && p.attributes.filterable_category) || '').replace(/ı/g, 'i').replace(/İ/g, 'I');
            it = { id, store: storeId, profile: sec.profile, cat, name: String(p.name || '').trim(), url: new URL(p.absolute_url, origin).href, img, price: num(p.price), old: num(p.retail_price), sizes: [] };
            items.set(id, it);
          }
          const label = sizeLabel(size);
          if (!it.sizes.includes(label)) it.sizes.push(label);
        }
        if (!j.pagination || pg >= j.pagination.num_pages || !j.products.length) break;
      }
      if (only.length) log(`  proba ${sec.profile}:${size} -> proizvoda ${seen}, od toga varijanta te velicine ${same}, na stanju ${stock}`);
    }
    // snizeni artikli bez ijedne velicine (dodaci): ostaju bez velicine
    if (!only.length) for (const [k, p] of sale) {
      const id = `${storeId}:${k}`;
      if (items.has(id) || p.in_stock === false) continue;
      const sz = String((p.attributes && p.attributes.filterable_size) || '');
      if (SIZE_OK.test(sz)) continue; // odeca koje nema na stanju ni u jednoj velicini
      const im = (p.productimage_set || [])[0];
      items.set(id, { id, store: storeId, profile: sec.profile, cat: String((p.attributes && p.attributes.filterable_category) || '').replace(/ı/g, 'i'), name: String(p.name || '').trim(), url: new URL(p.absolute_url, origin).href, img: (im && /^https?:/.test(im.image || '') && im.image) || '', price: num(p.price), old: num(p.retail_price), sizes: [] });
    }
  }
  await page.close();
  log(`${store.name}: ${items.size} snizenih artikala, zahteva ${requests}${blocked ? ', BLOKIRANO' : ''}`);
  return { items: [...items.values()], cats: [], blocked, partial };
}
