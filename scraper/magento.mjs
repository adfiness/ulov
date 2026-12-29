// Citac za Magento 2 sajtove (Djak Sport). Lista snizenja po polu (?erp_gender=...&p=N),
// velicine stoje u kartici proizvoda (Magento_Swatches jsonConfig), pa nema filtera po velicini.
// Cita se izvorni HTML odgovora (pre nego sto ga skripte strane izmene) i obradjuje u browseru.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseList(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const abs = (u) => { if (!u || /^data:/.test(u)) return ''; try { return new URL(u, location.href).href; } catch { return ''; } };
  const amount = (e) => { const n = e ? Math.round(parseFloat(e.getAttribute('data-price-amount'))) : NaN; return Number.isFinite(n) ? n : 0; };
  const rows = [];
  for (const c of doc.querySelectorAll('li.product-item, .product-item-info')) {
    if (c.matches('.product-item-info') && c.closest('li.product-item')) continue; // vec obuhvaceno preko <li>
    const a = c.querySelector('a.product-item-link[href]') || c.querySelector('a.product-item-photo[href]');
    if (!a) continue;
    const img = c.querySelector('img.product-image-photo');
    let price = amount(c.querySelector('[data-price-type=finalPrice]')), old = amount(c.querySelector('[data-price-type=oldPrice]'));
    let pid = (c.querySelector('[data-product-id]') || { getAttribute: () => '' }).getAttribute('data-product-id') || '';
    const sizes = []; let configurable = false;
    for (const s of c.querySelectorAll('script[type="text/x-magento-init"]')) {
      if (!s.textContent.includes('jsonConfig')) continue;
      try {
        const j = JSON.parse(s.textContent);
        for (const k of Object.keys(j)) {
          const cfg = j[k] && j[k]['Magento_Swatches/js/swatch-renderer'] && j[k]['Magento_Swatches/js/swatch-renderer'].jsonConfig;
          if (!cfg) continue;
          configurable = true;
          if (!pid && cfg.productId) pid = String(cfg.productId);
          for (const at of Object.values(cfg.attributes || {})) {
            if (!/size|velic/i.test((at.code || '') + ' ' + (at.label || ''))) continue;
            for (const o of at.options || []) if ((o.products || []).length && o.label && !sizes.includes(o.label)) sizes.push(String(o.label).trim());
          }
          const p = cfg.prices || {};
          if (p.finalPrice && p.finalPrice.amount > 0) price = Math.round(p.finalPrice.amount);
          if (p.oldPrice && p.oldPrice.amount > 0) old = Math.round(p.oldPrice.amount);
        }
      } catch { /* neispravan JSON u kartici: ostaju cene iz atributa */ }
    }
    rows.push({ url: a.href.split('?')[0], name: (a.textContent || a.getAttribute('title') || (img && img.alt) || '').trim().replace(/\s+/g, ' '), img: img ? abs(img.getAttribute('src') || img.getAttribute('data-src') || '') : '', price, old, pid, sizes, configurable });
  }
  const nx = doc.querySelector('link[rel=next]') || doc.querySelector('a.action.next[href]');
  const tot = doc.querySelector('.toolbar-number');
  const genders = [...new Set((html.match(/erp_gender=[a-z_%0-9C]+/gi) || []))].slice(0, 12);
  return { rows, next: nx ? nx.href || nx.getAttribute('href') : '', total: tot ? tot.textContent.trim() : '', genders };
}

export default async function scrapeMagento(ctx, storeId, store, cfg, log) {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim().split(':')[0]).filter(Boolean);
  const items = new Map();
  let blocked = false, partial = false, pages = 0;
  const page = await ctx.newPage();
  for (const sec of store.sections) {
    if (only.length && !only.includes(sec.profile)) continue;
    if (blocked) break;
    let url = sec.url; const seen = new Set(); let secCount = 0;
    const maxPages = only.length ? 2 : (store.maxPages || 90);
    for (let pg = 1; pg <= maxPages && url && !seen.has(url); pg++) {
      seen.add(url);
      let res = null, st = 0;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const resp = await page.goto(url, { waitUntil: 'load', timeout: 90000 });
          st = resp ? resp.status() : 0;
          if ([403, 429, 451].includes(st)) { log(`  odgovor ${st}: "${(await page.title().catch(() => '')).slice(0, 80)}" server=${resp.headers()['server'] || ''} cf-mitigated=${resp.headers()['cf-mitigated'] || ''}`); break; }
          if (st === 200) { const html = await resp.text(); res = await page.evaluate(parseList, html); break; }
        } catch (e) { log(`  greska ${url}: ${e.message.split('\n')[0]}`); }
        await sleep(6000 + attempt * 6000);
      }
      if ([403, 429, 451].includes(st)) { blocked = true; partial = items.size > 0; log(`  ${url}: sajt odbija (${st})`); break; }
      if (!res) { log(`  ${url}: nije procitano (http ${st})`); partial = partial || pg > 1; break; }
      pages++;
      if (pg === 1 || only.length) log(`  ${sec.profile} ${url} -> kartica ${res.rows.length}, ukupno "${res.total}", sledeca: ${res.next}${pg === 1 ? ' | polovi: ' + res.genders.join(' ') : ''}`);
      let fresh = 0;
      for (const r of res.rows) {
        if (!r.url || !r.name || !(r.price > 0) || !(r.old > r.price)) continue; // samo snizeno
        const id = storeId + ':' + (r.pid || r.url.split('/').pop());
        if (items.has(id)) continue;
        const sizes = [...new Set(r.sizes.map((s) => s.toUpperCase().replace(/^2XL$/, 'XXL').replace(/^XXXL$/, '3XL')))];
        items.set(id, { id, store: storeId, profile: sec.profile, cat: sec.cat || '', name: r.name, url: r.url, img: r.img, price: r.price, old: r.old, sizes });
        fresh++; secCount++;
      }
      if (!res.rows.length || !fresh) break;
      url = res.next || '';
      await sleep((store.delayMs || 1500) + Math.random() * 1000);
    }
    log(`  ${sec.profile}: ${secCount} artikala`);
  }
  await page.close();
  log(`${store.name}: procitano ${pages} strana, ${items.size} artikala`);
  return { items: [...items.values()], cats: [], blocked, partial };
}
