// Citac za NB Shop sajtove (Sport Vision, Buzz...). Lista snizenja po polu,
// filter velicine u adresi (?sizeEU=43), strane se listaju preko linka na sledecu.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOE = /patik|cipel|[cč]izm|papu[cč]|sandal|kopa[cč]k|japank/i, WEAR = /majic|duks|jakn|trenerk|[sš]orc|pantalon|helank|prsluk|haljin|suknj/i;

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
  for (const c of document.querySelectorAll('.nb-product-card, .product-item, .item-data')) {
    const a = c.querySelector('a[href][title], a.nb-link[href], a[href]');
    if (!a) continue;
    const ps = price(c.innerText || '');
    if (!ps.length) continue;
    const img = c.querySelector('img');
    rows.push({ url: a.href.split('?')[0], name: (a.getAttribute('title') || a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' '),
      price: Math.min(...ps), old: Math.max(...ps), img: img ? abs(img.getAttribute('data-original-img') || img.getAttribute('data-original') || img.getAttribute('data-src') || img.getAttribute('src') || '') : '' });
  }
  const next = [...document.querySelectorAll('a[href]')].map((x) => x.href).filter((h) => /[\/?&]page[-=]\d+/i.test(h));
  return { rows, next: [...new Set(next)].slice(0, 40), total: ((document.body.innerText || '').match(/(\d[\d.]*)\s*(proizvoda|artikala)/i) || [])[0] || '' };
}

export default async function scrapeNb(ctx, storeId, store, cfg, log) {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim()).filter(Boolean);
  const items = new Map();
  const tasks = [];
  for (const sec of store.sections) for (const size of sec.sizes) if (!only.length || only.includes(`${sec.profile}:${size}`)) tasks.push({ sec, size });
  let blocked = false, pages = 0, dbg = 0;
  log(`${store.name}: ${tasks.length} velicina za citanje`);
  async function worker() {
    const page = await ctx.newPage();
    while (tasks.length && !blocked) {
      const t = tasks.shift();
      const base = t.sec.url.replace(/\/+$/, ''), q = `?${store.sizeParam || 'sizeEU'}=${encodeURIComponent(t.size)}`;
      const cat = t.sec.cat || base.split('/').slice(-2, -1)[0] || '';
      let url = `${base}/${q}`;
      const seen = new Set();
      for (let pg = 1; pg <= (store.maxPages || 15) && url && !seen.has(url); pg++) {
        seen.add(url);
        try {
          // sajt povremeno vrati gresku 500 kad mu se obracamo prebrzo: sacekaj i ponovi
          let st = 0;
          // strana posle poslednje takodje vraca 500: tada ne ponavljamo, lista je gotova
          for (let attempt = 0; attempt < (pg === 1 ? 4 : 1); attempt++) {
            const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
            st = resp ? resp.status() : 0;
            if (st < 500) break;
            await sleep(8000 + attempt * 8000);
          }
          if ([403, 429, 451].includes(st)) { blocked = true; break; }
          if (st >= 500) { if (pg === 1) log(`  ${url}: sajt vraca ${st} i posle ponavljanja`); break; }
          await page.waitForSelector('.nb-product-card, .product-item', { timeout: 12000 }).catch(() => {});
          for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 4000); await sleep(350); }
          const res = await page.evaluate(extractCards);
          pages++;
          if (only.length && dbg++ < 5) log(`  proba ${url} -> http ${st}, kartica ${res.rows.length}, ukupno "${res.total}", sledece: ${res.next.slice(0, 4).join(' ')}`);
          let fresh = 0;
          for (const r of res.rows) {
            if (!r.url || !r.name || !(r.price > 0) || !(r.old > r.price)) continue; // samo snizeno
            // preporuke na dnu strane umeju da ubace obucu u listu odece i obrnuto
            if (cat === 'odeca' && SHOE.test(r.name)) continue;
            if (cat === 'obuca' && WEAR.test(r.name)) continue;
            const m = r.url.match(/\/(\d{5,})-/);
            const id = storeId + ':' + (m ? m[1] : r.url.split('/').pop());
            let it = items.get(id);
            if (!it) { it = { id, store: storeId, profile: t.sec.profile, cat, name: r.name, url: r.url, img: r.img, price: r.price, old: r.old, sizes: [] }; items.set(id, it); }
            const label = t.size === '2XL' ? 'XXL' : t.size; // isto ime velicine kao u ostalim radnjama
            if (!it.sizes.includes(label)) { it.sizes.push(label); fresh++; }
          }
          if (!res.rows.length || !fresh) break; // prazna strana ili sve vec vidjeno: kraj liste
          // sledeca strana: link ako postoji, inace uobicajeni oblik adrese .../page-2/
          const want = new RegExp(`[\\/?&]page[-=]${pg + 1}(\\D|$)`, 'i');
          url = res.next.find((h) => want.test(h)) || (res.rows.length >= (store.pageSize || 24) ? `${base}/page-${pg + 1}/${q}` : null);
        } catch (e) { log(`  greska ${url}: ${e.message.split('\n')[0]}`); break; }
        await sleep((store.delayMs || 900) + Math.random() * 800);
      }
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: store.concurrency || 2 }, worker));
  log(`${store.name}: procitano ${pages} strana, ${items.size} artikala`);
  return { items: [...items.values()], cats: [], blocked };
}
