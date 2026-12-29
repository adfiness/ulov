// Citac za Shopify prodavnice ciju listu puni Algolia pretraga (Calliope, Terranova).
// 1) Otvorimo stranu kolekcije snizenja i zabelezimo poziv pretrage koji strana sama upucuje (adresa indeksa, javni kljuc, filter).
// 2) Istim pozivom procitamo celu kolekciju: naziv, cena i stara cena u RSD, slika.
// 3) Velicine na stanju citamo iz javnog /products.json prodavnice (varijante sa oznakom available).
import { normSize, sleep, BLOCK, onlyProfiles } from './sizes.mjs';

// vrste proizvoda su u indeksu na italijanskom: dodaj srpsku rec da bi zajednicka podela po kategorijama radila i kad je naziv na engleskom
const IT = [[/jeans/i, 'farmerke'], [/pantalon\w* (jeans )?cort|shorts|bermuda/i, 'sorc'], [/pantalon/i, 'pantalone'], [/magli|cardigan|dolcevita/i, 'dzemper'], [/capospalla|giubbott|cappott|piumin|parka|gilet/i, 'jakna'], [/giacca|blazer/i, 'sako'],
  [/camici|blusa/i, 'kosulja'], [/t-shirt|canott|\btop\b|polo/i, 'majica'], [/felpa/i, 'dukserica'], [/gonna/i, 'suknja'], [/abito|vestit|tuta intera/i, 'haljina'], [/calzatur|scarp|stival|sandal|sneaker/i, 'cipele'], [/bors|zaino|portafogl/i, 'torba'],
  [/calzett|calze|collant/i, 'carape'], [/intimo|reggisen|slip|boxer|pigiam|body/i, 'donji ves'], [/costume|bikini/i, 'kupaci'], [/cintur/i, 'kais'], [/sciarp|foulard/i, 'sal'], [/cappell|berrett/i, 'kapa'], [/guant/i, 'rukavice'], [/bigiott|collan|orecchin|braccial|anell/i, 'nakit'], [/occhial/i, 'naocare']];
const hint = (t) => { const r = IT.find(([re]) => re.test(t)); return r ? r[1] + ' ' : ''; };
const ATTRS = ['handle', 'title', 'price', 'compare_at_price', 'currency', 'available', 'image', 'product_type', 'options', 'custom.categoria_commerciale', 'custom.categorie_shopify_sito', 'vendor'];

export default async function scrapeShopAlg(ctx, storeId, store, cfg, log) {
  const only = onlyProfiles();
  const base = store.base.replace(/\/+$/, '');
  const sale = new Map(); // handle -> artikal
  let blocked = false, calls = 0;
  const page = await ctx.newPage();
  for (const sec of store.sections) {
    if (blocked) break;
    if (only.size && !only.has(sec.profile)) continue;
    let alg = null;
    const onReq = (rq) => {
      const u = rq.url(), pd = rq.postData() || '';
      if (alg || !/algolia\.net\/1\/indexes\/[^/]+\/query/.test(u) || !/collections:/.test(pd)) return;
      try { const b = JSON.parse(pd); if (b.filters && b.hitsPerPage > 1) alg = { url: u.split('?')[0], headers: rq.headers(), filters: b.filters }; } catch {}
    };
    page.on('request', onReq);
    const url = `${base}/collections/${encodeURIComponent(sec.collection)}`;
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    const st = resp ? resp.status() : 0;
    if (BLOCK.includes(st)) { blocked = true; log(`  ${sec.collection}: http ${st}`); page.off('request', onReq); break; }
    if (st !== 200) { log(`  ${sec.collection}: http ${st}`); page.off('request', onReq); continue; }
    for (let w = 0; w < 40 && !alg; w++) { await sleep(500); if (w % 8 === 7) await page.mouse.wheel(0, 1500).catch(() => {}); }
    page.off('request', onReq);
    if (!alg) { log(`  ${sec.collection}: strana nije uputila poziv pretrage (izmena sajta?)`); continue; }
    const headers = { 'content-type': 'application/json' };
    for (const k of ['x-algolia-api-key', 'x-algolia-application-id']) if (alg.headers[k]) headers[k] = alg.headers[k];
    let got = 0, total = 0;
    const query = async (filters, pg, extra) => {
      const body = JSON.stringify({ query: '', filters, distinct: true, hitsPerPage: only.size ? 60 : 1000, page: pg, attributesToRetrieve: ATTRS, attributesToHighlight: [], attributesToSnippet: [], analytics: false, clickAnalytics: false, ...(extra || {}) });
      const r = await page.evaluate(async ({ u, headers, body }) => {
        try { const x = await fetch(u, { method: 'POST', headers, body }); return { st: x.status, j: x.ok ? await x.json() : null }; } catch (e) { return { st: 0, err: String(e) }; }
      }, { u: alg.url, headers, body });
      calls++;
      await sleep((store.delayMs || 1200) + Math.random() * 500);
      if (BLOCK.includes(r.st)) { blocked = true; log(`  pretraga ${sec.collection}: http ${r.st}`); return null; }
      if (!r.j || !Array.isArray(r.j.hits)) { log(`  pretraga ${sec.collection}: http ${r.st} ${r.err || ''}`); return null; }
      return r.j;
    };
    const take = (hits) => {
      for (const h of hits) {
        const price = Math.round(+h.price), old = Math.round(+h.compare_at_price);
        if (!h.handle || !h.title || h.available === false || (h.currency && h.currency !== 'RSD') || !(price > 0) || !(old > price)) continue;
        if (sale.has(h.handle)) continue;
        got++;
        const cc = h['custom.categoria_commerciale'], cs = h['custom.categorie_shopify_sito'];
        const cat = [h.product_type, cc, ...(Array.isArray(cs) ? cs : [cs])].filter(Boolean).join(' ');
        let img = h.image || '';
        if (img.startsWith('//')) img = 'https:' + img;
        if (img && !/[?&]width=/.test(img)) img += (img.includes('?') ? '&' : '?') + 'width=600';
        sale.set(h.handle, { id: `${storeId}:${(h.handle.split('_').pop() || h.handle).toLowerCase()}`, store: storeId, profile: sec.profile, cat: (hint(cat) + cat) || 'ostalo', name: String(h.title).replace(/\s+/g, ' ').trim(), url: `${base}/products/${h.handle}`, img, price, old, sizes: [],
          _opt: (h.options && (h.options.taglia || h.options.size || Object.values(h.options)[0])) || [], _seen: false });
      }
    };
    const FACETS = ['custom.categoria_commerciale', 'product_type', 'options.taglia'];
    const first = await query(alg.filters, 0, { facets: FACETS, maxValuesPerFacet: 300 });
    if (first) {
      total = first.nbHits || 0;
      take(first.hits);
      // pretraga vraca najvise 1000 pogodaka po upitu: vecu kolekciju citamo deo po deo (po vrsti proizvoda)
      if (total > first.hits.length && !only.size) {
        const fname = FACETS.find((f) => Object.keys((first.facets && first.facets[f]) || {}).length > 1);
        const vals = fname ? Object.keys(first.facets[fname]) : [];
        log(`  ${sec.collection}: ${total} pogodaka, citam po "${fname}" (${vals.length} vrednosti)`);
        for (const t of vals) {
          if (blocked) break;
          const f = `${alg.filters} AND ${JSON.stringify(fname)}:${JSON.stringify(t)}`;
          for (let pg = 0, np = 1; pg < np && pg < 5; pg++) { const j = await query(f, pg); if (!j) break; np = j.nbPages || 1; take(j.hits); }
        }
      }
    }
    log(`  ${sec.collection}: pretraga prijavljuje ${total}, snizenih na stanju ${got}`);
  }

  // velicine na stanju iz /products.json (svi proizvodi prodavnice, po 250)
  let left = sale.size, pj = 0, mismatch = 0;
  for (let pg = 1; left > 0 && !blocked && pg <= (only.size ? 3 : store.maxPages || 80); pg++) {
    const r = await page.evaluate(async (u) => {
      try { const x = await fetch(u, { headers: { accept: 'application/json' } }); if (!x.ok) return { st: x.status };
        const j = await x.json();
        return { st: 200, n: j.products.length, ps: j.products.map((p) => ({ h: p.handle, v: p.variants.map((v) => [v.option1, v.available ? 1 : 0, v.price]) })) };
      } catch (e) { return { st: 0, err: String(e) }; }
    }, `${base}/products.json?limit=250&page=${pg}`);
    calls++; pj++;
    if (BLOCK.includes(r.st)) { blocked = true; log(`  products.json strana ${pg}: http ${r.st}`); break; }
    if (r.st !== 200) { log(`  products.json strana ${pg}: http ${r.st} ${r.err || ''}`); break; }
    if (!r.n) break;
    for (const p of r.ps) {
      const it = sale.get(p.h);
      if (!it || it._seen) continue;
      it._seen = true; left--;
      const shoe = /calzatur|obu[cć]|scarp|stival|cipel|patik|[cč]izm/i.test(it.cat + ' ' + it.name);
      for (const [o, a] of p.v) if (a) for (const n of normSize(String(o || '').replace(/\s*(EU|IT)$/i, ''), shoe ? 'shoes' : 'wear')) if (!it.sizes.includes(n)) it.sizes.push(n);
      it._stock = p.v.some((v) => v[1]);
      if (p.v[0] && Math.abs(Math.round(+p.v[0][2]) - it.price) > 1) mismatch++;
    }
    await sleep((store.listDelayMs || 2500) + Math.random() * 800);
  }
  const items = []; let noStock = 0, unseen = 0;
  for (const it of sale.values()) {
    const { _opt, _seen, _stock } = it; delete it._opt; delete it._seen; delete it._stock;
    if (_seen && !_stock) { noStock++; continue; } // nijedna velicina na stanju
    if (!_seen) { unseen++; if (!only.size) continue; for (const o of _opt) for (const n of normSize(String(o).replace(/\s*(EU|IT)$/i, ''), 'wear')) if (!it.sizes.includes(n)) it.sizes.push(n); }
    items.push(it);
  }
  await page.close();
  log(`${store.name}: ${calls} poziva (${pj} strana products.json), ${items.size ?? items.length} artikala; bez stanja ${noStock}, nije nadjeno u products.json ${unseen}, razlika u ceni ${mismatch}`);
  return { items, cats: [], blocked, partial: blocked };
}
