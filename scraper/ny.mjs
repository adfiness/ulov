// Citac za New Yorker (newyorker.de/rs). NAPOMENA: New Yorker nema online prodaju; sajt je katalog
// sa cenama u RSD i oznakom snizenja, a kupuje se samo u radnji. Velicine su one u kojima se model
// proizvodi (sajt ne prikazuje stanje). Strana liste snizenja sama poziva javni JSON servis; mi
// uhvatimo taj poziv i listamo ga dalje istim parametrima (offset).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EN = [[/jacket|coat|parka|vest|blouson/i, 'jakne'], [/jeans|denim/i, 'farmerke'], [/short|bermuda/i, 'sorcevi'], [/pant|trouser|legging|jogg/i, 'pantalone'], [/sweat|hood/i, 'duksevi'], [/pullover|knit|cardigan/i, 'dzemper'],
  [/dress|jumpsuit|overall/i, 'haljine'], [/skirt/i, 'suknje'], [/blazer|sakko/i, 'sako'], [/blouse/i, 'bluza kosulje'], [/shirt|top|polo|body/i, 'majice'], [/shoe|boot|sneaker|sandal|slipper|pumps/i, 'cipele'], [/bag|backpack|wallet|purse/i, 'torbe'],
  [/underwear|bra\b|brief|boxer|panty|string|lingerie|sock|tights|pyjama|night|sleep/i, 'donji ves'], [/swim|bikini/i, 'kupaci'], [/cap|hat|beanie|scarf|glove|belt|jewel|glasses|accessor|watch|necklace|earring|ring|bracelet/i, 'kapa dodaci']];
const catOf = (g) => { for (const [re, c] of EN) if (re.test(g || '')) return c; return String(g || ''); };
function sizeLabel(s) {
  s = String(s || '').trim().toUpperCase();
  if (s === '2XL') return 'XXL';
  if (s === 'XXXL') return '3XL';
  const w = s.match(/^W?(\d{2})(?:\s*\/?\s*L?\d{2})?$/); // W30 L32, 30/32 -> 30
  if (w) return w[1];
  return s;
}

export default async function scrapeNy(ctx, storeId, store, cfg, log) {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim()).filter(Boolean);
  const delay = store.delayMs || 1500, maxPages = only.length ? 2 : store.maxPages || 60;
  const items = new Map();
  let blocked = false, partial = false, requests = 0;
  for (const sec of store.sections) {
    if (blocked) break;
    if (only.length && !only.some((o) => o.startsWith(sec.profile + ':'))) continue;
    const page = await ctx.newPage();
    try {
      const waitQ = page.waitForRequest((r) => /\/csp\/products\/public\/query\?/.test(r.url()), { timeout: 45000 }).catch(() => null);
      const resp = await page.goto(sec.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const st = resp ? resp.status() : 0;
      if ([403, 429, 451].includes(st)) { blocked = true; await page.close(); break; }
      const req = await waitQ;
      if (!req) { log(`  ${sec.url}: http ${st}, strana nije pozvala listu proizvoda`); await page.close(); continue; }
      const base = new URL(req.url());
      if (only.length) log(`  proba ${sec.profile}: poziv liste ${base.href.slice(0, 400)}`);
      const limit = Number(base.searchParams.get('limit')) || 30;
      let total = Infinity, variants = 0, sale = 0;
      for (let pg = 0; pg < maxPages && pg * limit < total; pg++) {
        base.searchParams.set('offset', String(pg * limit));
        requests++;
        const r = await page.evaluate(async (u) => { try { const x = await fetch(u); const t = await x.text(); let j = null; try { j = JSON.parse(t); } catch {} return { st: x.status, j }; } catch (e) { return { st: 0, err: e.message }; } }, base.href);
        await sleep(delay + Math.random() * 500);
        if ([403, 429, 451].includes(r.st)) { blocked = true; partial = true; break; }
        if (r.st !== 200 || !r.j || !Array.isArray(r.j.items)) { log(`  ${sec.profile} offset ${pg * limit}: http ${r.st}`); break; }
        total = r.j.totalCount ?? 0;
        if (!r.j.items.length) break;
        for (const p of r.j.items) {
          const d = Object.fromEntries((p.descriptions || []).map((x) => [x.language, x.description]));
          const name = String(d.SR || d.HR || d.BS || d.EN || p.maintenance_group || '').trim();
          for (const v of p.variants || []) {
            variants++;
            const price = Math.round(Number(v.current_price)), old = Math.round(Number(v.original_price));
            if (!v.sale || v.currency !== 'RSD' || !(price > 0) || !(old > price) || v.coming_soon) continue;
            sale++;
            const pid = v.product_id || p.id, id = `${storeId}:${pid}-${v.id}`;
            if (items.has(id)) continue;
            const imgs = [...(v.images || [])].sort((a, b) => (a.position ?? 9) - (b.position ?? 9));
            const im = imgs.find((x) => x.type === 'CUTOUT') || imgs[0];
            // dvojne oznake (S/M, L/XL) vaze za obe velicine
            const sizes = [...new Set((v.sizes || []).flatMap((s) => (/^[XSML]+\/[XSML]+$/i.test(String(s.size_name).trim()) ? String(s.size_name).split('/') : [s.size_name])).map(sizeLabel).filter(Boolean))];
            items.set(id, { id, store: storeId, profile: sec.profile, cat: catOf(p.maintenance_group), name, brand: p.brand || undefined,
              url: `https://www.newyorker.de/rs/products/detail/${pid}/${v.id}`, img: im ? `https://api.newyorker.de/csp/images/image/public/${im.key}?res=mid` : '', price, old, sizes });
          }
        }
      }
      log(`  ${store.name} ${sec.profile}: u listi ${total === Infinity ? '?' : total} proizvoda, varijanti ${variants}, snizenih ${sale}`);
    } catch (e) { log(`  ${sec.url}: ${e.message.split('\n')[0]}`); }
    await page.close();
  }
  log(`${store.name}: ${items.size} snizenih artikala, zahteva ${requests}${blocked ? ', BLOKIRANO' : ''}`);
  return { items: [...items.values()], cats: [], blocked, partial };
}
