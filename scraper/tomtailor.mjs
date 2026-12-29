// Citac za tom-tailor.rs. Lista snizenja ima javni JSON (isti koji strana sama ucitava pri listanju):
// /api/catalog/categories/<kategorija>/products?page=N&pageSize=24&country=sr
// Svaki proizvod nosi cene, slike i velicine sa stanjem, pa nije potrebno otvarati strane proizvoda.
import { normSize, sleep, BLOCK, onlyProfiles } from './sizes.mjs';

const slug = (s) => String(s || '').toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default async function scrapeTomTailor(ctx, storeId, store, cfg, log) {
  const only = onlyProfiles();
  const origin = store.origin.replace(/\/+$/, '');
  const items = new Map();
  let blocked = false, pages = 0, expected = 0;
  const page = await ctx.newPage();
  for (const sec of store.sections) {
    if (blocked) break;
    if (only.size && !only.has(sec.profile)) continue;
    const listUrl = `${origin}/${sec.path}`;
    const resp = await page.goto(listUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    const st = resp ? resp.status() : 0;
    if (BLOCK.includes(st)) { blocked = true; log(`  ${listUrl}: http ${st}`); break; }
    if (st !== 200) { log(`  ${listUrl}: http ${st}`); continue; }
    await sleep(1500);
    const handle = sec.path.split('/').pop();
    let total = 1;
    for (let pg = 1; pg <= total && pg <= (store.maxPages || 80); pg++) {
      const r = await page.evaluate(async (u) => {
        try { const x = await fetch(u, { headers: { accept: 'application/json' } }); return { st: x.status, j: x.ok ? await x.json() : null }; } catch (e) { return { st: 0, err: String(e) }; }
      }, `/api/catalog/categories/${handle}/products?page=${pg}&pageSize=${store.pageSize || 24}&country=sr&sort=newest`);
      if (BLOCK.includes(r.st)) { blocked = true; log(`  ${handle} strana ${pg}: http ${r.st}`); break; }
      if (!r.j || !Array.isArray(r.j.products)) { log(`  ${handle} strana ${pg}: http ${r.st} ${r.err || ''}`); break; }
      pages++;
      if (pg === 1) { total = (r.j.pagination && r.j.pagination.totalPages) || 1; expected += (r.j.pagination && r.j.pagination.total) || 0; log(`  ${handle}: ${r.j.pagination && r.j.pagination.total} artikala, ${total} strana`); if (only.size) total = Math.min(total, 2); }
      for (const p of r.j.products) {
        const price = Math.round(+p.price), old = Math.round(+p.originalPrice);
        if (!p.sku || !p.name || !(price > 0) || !(old > price)) continue;
        // putanja proizvoda: lanac kategorija od glavne ka korenu + naziv + sifra
        const byId = Object.fromEntries((p.categories || []).map((c) => [c.id, c]));
        const chain = []; let c = byId[p.primaryCategoryId];
        for (let i = 0; c && i < 8; i++) { chain.unshift(c); c = byId[c.parentCategoryId]; }
        const catText = chain.filter((x) => !/^sale/.test(x.handle)).map((x) => x.name).reverse().join(' ');
        const url = chain.length ? `${origin}/${chain.map((x) => x.handle).join('/')}/${slug(p.name)}-${p.sku}` : `${origin}/${sec.path}`;
        const isShoe = /cipel|patik|[cč]izm|obu[cć]/i.test(catText + ' ' + p.name);
        const sizes = [];
        for (const s of p.sizes || []) if (s.inStock) for (const n of normSize(s.size, isShoe ? 'shoes' : 'wear')) if (!sizes.includes(n)) sizes.push(n);
        if (!(p.sizes || []).length && !p.inStock) continue;
        if ((p.sizes || []).length && !sizes.length && !(p.sizes || []).some((s) => s.inStock)) continue; // rasprodato
        let img = String(p.primaryImageUrl || (p.galleryImages || [])[0] || '').replace(/^http:/, 'https:');
        if (img && !img.includes('?')) img += '?fwidth=750&quality=75&format=auto';
        const id = `${storeId}:${String(p.sku).toLowerCase()}`;
        if (!items.has(id)) items.set(id, { id, store: storeId, profile: sec.profile, cat: catText || 'ostalo', name: p.name, url, img, price, old, sizes, brand: p.brand || undefined });
      }
      await sleep((store.delayMs || 1200) + Math.random() * 600);
    }
  }
  await page.close();
  log(`${store.name}: procitano ${pages} strana, ${items.size} artikala (lista prijavljuje ${expected})`);
  return { items: [...items.values()], cats: [], blocked, partial: blocked };
}
