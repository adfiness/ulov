// Citac za NB Shop sajtove kod kojih dostupne velicine stoje na kartici proizvoda (Extra Sports).
// Lista snizenja po kategoriji i polu, strane .../page-N; nema posebnog citanja po velicini.
import { classify } from './classify.mjs';
const ALIAS = { '2XL': 'XXL', XXXL: '3XL', XSM: 'XS', SM: 'S', MD: 'M', LG: 'L', XLG: 'XL' };
const NOSIZE = /^(MISC|ONE SIZE|ONESIZE|OS|OSFA|NS|BV|UNI|N\/A)$/;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function extractCards() {
  const price = (s) => {
    const out = [];
    for (const m of String(s).matchAll(/(\d{1,3}(?:[.\s\u00a0]\d{3})+|\d+)(?:,\d{1,2})?\s*(?:RSD|din)/gi)) {
      const n = parseInt(m[1].replace(/[^\d]/g, ''), 10);
      if (n > 0) out.push(n);
    }
    return out;
  };
  const abs = (u) => { if (!u || /^data:/.test(u)) return ''; try { return new URL(u, location.href).href; } catch { return ''; } };
  const rows = [];
  for (const c of document.querySelectorAll('.item-data')) {
    const a = c.querySelector('a[href][title], a[href]');
    if (!a) continue;
    // cene citamo iz dela sa cenama, da iznosi po velicini ili kartici lojalnosti ne zbune citanje
    const box = c.querySelector('.prices-wrapper, .product-price, .price-wrapper') || c;
    let ps = price(box.innerText || box.textContent || '');
    if (!ps.length) ps = price(c.innerText || '');
    if (!ps.length) continue;
    const img = c.querySelector('img');
    const sizes = [];
    const btns = [...c.querySelectorAll('.btn-sizes')];
    for (const b of btns) {
      if (b.classList.contains('disabled')) continue;
      const eu = b.getAttribute('data-filter_eu') || ((b.querySelector('.eur-size') || {}).textContent || '') || b.getAttribute('data-productsize-name') || '';
      const v = eu.trim().replace(/\s+/g, ' ');
      if (v && !sizes.includes(v)) sizes.push(v);
    }
    rows.push({ url: a.href.split('?')[0], name: (a.getAttribute('title') || a.textContent || '').trim().replace(/\s+/g, ' '), price: Math.min(...ps), old: Math.max(...ps), nPrices: ps.length, hasSizes: btns.length,
      sizes, img: img ? abs(img.getAttribute('data-original-img') || img.getAttribute('data-original') || img.getAttribute('data-src') || img.getAttribute('src') || '') : '' });
  }
  const next = [...document.querySelectorAll('a[href]')].map((x) => x.href).filter((h) => /\/page-\d+/i.test(h));
  return { rows, next: [...new Set(next)].slice(0, 40) };
}

export default async function scrapeNbSizes(ctx, storeId, store, cfg, log) {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim().split(':')[0]).filter(Boolean);
  const items = new Map();
  let blocked = false, partial = false, pages = 0;
  const page = await ctx.newPage();
  for (const sec of store.sections) {
    if (only.length && !only.includes(sec.profile)) continue;
    if (blocked) break;
    const base = sec.url.replace(/\/+$/, '');
    const cat = sec.cat || base.split('/').slice(-3, -2)[0] || '';
    const maxPages = only.length ? 2 : (store.maxPages || 60);
    let secCount = 0;
    for (let pg = 1; pg <= maxPages; pg++) {
      const url = pg === 1 ? base : `${base}/page-${pg}`;
      let st = 0, res = null;
      try {
        for (let attempt = 0; attempt < (pg === 1 ? 3 : 2); attempt++) {
          const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
          st = resp ? resp.status() : 0;
          if (st < 500) break;
          await sleep(8000 + attempt * 8000);
        }
        if ([403, 429, 451].includes(st)) { blocked = true; partial = items.size > 0; log(`  ${url}: sajt odbija (${st})`); break; }
        if (st !== 200) { if (pg === 1) log(`  ${url}: http ${st}`); break; }
        await page.waitForSelector('.item-data', { timeout: 12000 }).catch(() => {});
        res = await page.evaluate(extractCards);
      } catch (e) { log(`  greska ${url}: ${e.message.split('\n')[0]}`); break; }
      pages++;
      if (pg === 1 || only.length) log(`  ${sec.profile} ${url} -> http ${st}, kartica ${res.rows.length}, sledece: ${res.next.slice(0, 2).join(' ')}`);
      let fresh = 0;
      for (const r of res.rows) {
        if (!r.url || !r.name || !(r.price > 0) || !(r.old > r.price)) continue; // samo snizeno
        const m = r.url.match(/\/(\d{5,})-/);
        const id = storeId + ':' + (m ? m[1] : r.url.split('/').pop());
        const key = sec.profile + ' ' + id; // uniseks artikal ide u oba profila
        if (items.has(key)) continue;
        const pcat = r.url.split('/').slice(-2, -1)[0] || cat;
        if (sec.knownOnly && classify(r.name, pcat) === 'ostalo') { fresh++; continue; } // sportski rekviziti (lopte, tegovi...) nisu deo ponude
        if (r.hasSizes && !r.sizes.length) { fresh++; continue; } // sve velicine rasprodate
        // isto ime velicine kao u ostalim radnjama; oznake "bez velicine" (MISC, ONE SIZE, BV...) se izostavljaju
        const sizes = [...new Set(r.sizes.map((s) => s.toUpperCase()).filter((s) => !NOSIZE.test(s)).map((s) => ALIAS[s] || s))];
        items.set(key, { id, store: storeId, profile: sec.profile, cat: pcat, name: r.name, url: r.url, img: r.img, price: r.price, old: r.old, sizes });
        fresh++; secCount++;
      }
      if (!res.rows.length || !fresh) break;
      const want = new RegExp(`/page-${pg + 1}(\\D|$)`, 'i');
      if (!res.next.some((h) => want.test(h))) break; // nema linka na sledecu stranu: kraj liste
      await sleep((store.delayMs || 1500) + Math.random() * 1000);
    }
    log(`  ${sec.profile} ${cat}: ${secCount} artikala`);
  }
  await page.close();
  log(`${store.name}: procitano ${pages} strana, ${items.size} artikala`);
  return { items: [...items.values()], cats: [], blocked, partial };
}
