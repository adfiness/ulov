// Citac za N Sport i Intersport (ista platforma: index.php?mod=catalog&op=browse&view=promo&filters[...]).
// Lista outleta po polu (i tipu), velicina kroz filters[Veličina][]=43, strane kroz &pg=N (od 1).
// Prazna velicina "" u spisku = citanje bez filtera (za torbe i dodatke koji nemaju velicinu).
import { classify, groupOf } from './classify.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function extractCards() {
  const num = (e) => { const d = e ? (e.textContent || '').replace(/[^\d]/g, '') : ''; return d ? parseInt(d, 10) : 0; };
  const abs = (u) => { if (!u || /^data:/.test(u)) return ''; try { return new URL(u, location.href).href; } catch { return ''; } };
  const rows = [];
  for (const c of document.querySelectorAll('div.product[itemprop="itemListElement"], .products-list div.product')) {
    const a = c.querySelector('.product-name a[href]') || c.querySelector('a[itemprop=url]');
    if (!a) continue;
    const img = c.querySelector('img.product-image');
    rows.push({ url: a.href.split('?')[0], pid: a.getAttribute('data-product-id') || '', name: (a.textContent || '').trim().replace(/\s+/g, ' '),
      price: num(c.querySelector('.product-price')), old: num(c.querySelector('.product-old-price')), img: img ? abs(img.getAttribute('src') || '') : '',
      brand: (c.querySelector('meta[itemprop=brand]') || { content: '' }).content || '' });
  }
  const pgs = [...document.querySelectorAll('a[href*="pg="]')].map((x) => parseInt((x.href.match(/[?&]pg=(\d+)/) || [])[1], 10)).filter(Number.isFinite);
  return { rows, maxPg: pgs.length ? Math.max(...pgs) : 1 };
}

const LABEL = (s) => s.replace(/^(\d{2})([12])\/3$/, '$1 $2/3').replace(/^2XL$/i, 'XXL').toUpperCase();

export default async function scrapeUsCat(ctx, storeId, store, cfg, log) {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim()).filter(Boolean);
  const items = new Map();
  const tasks = [];
  for (const sec of store.sections) for (const size of sec.sizes || ['']) if (!only.length || only.includes(`${sec.profile}:${size}`)) tasks.push({ sec, size });
  let blocked = false, partial = false, pages = 0, dbg = 0;
  log(`${store.name}: ${tasks.length} lista za citanje`);
  const page = await ctx.newPage();
  for (const t of tasks) {
    if (blocked) break;
    const base = t.sec.url + (t.size ? `&filters[${encodeURIComponent('Veličina')}][]=${encodeURIComponent(t.size)}` : '');
    for (let pg = 1; pg <= (store.maxPages || 25); pg++) {
      const url = pg === 1 ? base : `${base}&pg=${pg}`;
      let st = 0, res = null;
      try {
        for (let attempt = 0; attempt < 3; attempt++) {
          const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
          st = resp ? resp.status() : 0;
          if (st < 500) break;
          await sleep(8000 + attempt * 8000);
        }
        if ([403, 429, 451].includes(st)) { blocked = true; partial = items.size > 0; log(`  ${url}: sajt odbija (${st})`); break; }
        if (st !== 200) { log(`  ${url}: http ${st}`); break; }
        res = await page.evaluate(extractCards);
      } catch (e) { log(`  greska ${url}: ${e.message.split('\n')[0]}`); break; }
      pages++;
      if (only.length && dbg++ < 12) log(`  proba ${url} -> http ${st}, kartica ${res.rows.length}, strana ukupno ${res.maxPg}, prvi ${res.rows[0] && res.rows[0].pid}, poslednji ${res.rows.length && res.rows[res.rows.length - 1].pid}`);
      let fresh = 0;
      for (const r of res.rows) {
        if (!r.url || !r.name || !(r.price > 0) || !(r.old > r.price)) continue; // samo snizeno
        const id = storeId + ':' + (r.pid || r.url.split('/').pop().replace(/\.html$/, ''));
        const key = t.sec.profile + ' ' + id; // uniseks artikal ide u oba profila
        let it = items.get(key);
        // kategorija iz adrese proizvoda (npr. /lifestyle-patike/...), za slucaj da naziv ne kaze vrstu
        if (!it) { it = { id, store: storeId, profile: t.sec.profile, cat: new URL(r.url).pathname.split('/')[1] || t.sec.cat || '', name: r.name, url: r.url, img: r.img, price: r.price, old: r.old, brand: r.brand || undefined, sizes: [] }; items.set(key, it); if (!t.size) fresh++; }
        if (!t.size && t.sec.free) it.free = true;
        if (t.size) { const label = LABEL(t.size); if (!it.sizes.includes(label)) { it.sizes.push(label); fresh++; } }
      }
      // spisak strana na dnu nije pouzdan (ume da prikaze manje strana nego sto ih ima): idemo dok je strana puna
      if (!fresh || res.rows.length < (store.pageSize || 36)) break;
      await sleep((store.delayMs || 1500) + Math.random() * 1000);
    }
    await sleep((store.delayMs || 1500) + Math.random() * 1000);
  }
  await page.close();
  // odeca i obuca bez ijedne velicine sa naseg spiska ne idu u ponudu; dodaci i torbe mogu bez velicine
  const out = [...items.values()].filter((it) => { const c = classify(it.name, it.cat), ok = it.sizes.length || it.free || (c !== 'ostalo' && groupOf(c) === 'none'); delete it.free; return ok; });
  log(`${store.name}: procitano ${pages} strana, ${out.length} artikala (${items.size - out.length} bez velicine izostavljeno)`);
  return { items: out, cats: [], blocked, partial };
}
