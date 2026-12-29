// Citac za LPP sajtove (Reserved i srodni). Za svaku sekciju (musko/zensko):
// 1) otkrije kategorije sa strane snizenja, 2) za svaku kategoriju procita koje velicine postoje,
// 3) otvori listu za svaku velicinu (adresa .../kategorija/s/VELICINA) i zabelezi artikle.
import { extractInPage, idFromUrl } from './extract.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function dismissCookies(page) {
  try {
    await page.getByRole('button', { name: /pode[sš]avanja/i }).first().click({ timeout: 4000 });
    await page.getByRole('button', { name: /sa[cč]uvaj odabrano/i }).first().click({ timeout: 4000 });
  } catch {
    await page.getByRole('button', { name: /^ok$/i }).first().click({ timeout: 2000 }).catch(() => {});
  }
  await sleep(400);
}

async function loadAll(page) {
  let last = -1, same = 0;
  for (let i = 0; i < 50 && same < 2; i++) {
    const n = await page.locator('article').count();
    same = n === last ? same + 1 : 0;
    last = n;
    await page.mouse.wheel(0, 5000);
    await sleep(550);
    if (same >= 2) {
      // lista staje na jednoj "strani": ako postoji dugme za jos, klikni i nastavi
      const more = page.getByRole('button', { name: /(prika[zž]i|u[cč]itaj|vidi)\s+(jo[sš]|vi[sš]e)|load more|show more/i }).first();
      if (await more.isVisible().catch(() => false)) { await more.click({ timeout: 4000 }).catch(() => {}); await sleep(1200); same = 0; }
    }
  }
  return last;
}

export async function tailInfo(page) {
  return page.evaluate(() => {
    const arts = document.querySelectorAll('article');
    const lastA = arts[arts.length - 1];
    const after = [];
    if (lastA) {
      for (const el of document.querySelectorAll('main button, main a')) {
        if (lastA.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && !lastA.contains(el)) {
          const t = (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40);
          after.push(el.tagName + ':' + t + (el.href ? ' -> ' + el.href.slice(-60) : ''));
        }
      }
    }
    return { url: location.href, after: after.slice(0, 15), scrollH: document.documentElement.scrollHeight };
  });
}

async function open(page, url) {
  // sajt ponekad privremeno odbije (403/429/451): sacekaj pa probaj ponovo, do tri puta
  let st = 0;
  for (let attempt = 0; attempt < 4; attempt++) {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    st = resp ? resp.status() : 0;
    if (![403, 429, 451].includes(st)) break;
    await sleep(40000 + attempt * 30000);
  }
  await page.waitForSelector('article', { timeout: 15000 }).catch(() => {});
  return st;
}

function groupOf(cfg, slug, label) {
  const t = (slug + ' ' + label).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const g of ['shoes', 'bottom', 'none']) if (new RegExp(cfg.groups[g]).test(t)) return g;
  return 'top';
}

async function discoverCategories(page, base, skip) {
  const found = await page.evaluate((b) => {
    const out = {};
    for (const a of document.querySelectorAll('a[href]')) {
      const href = a.href.split('?')[0].split('#')[0].replace(/\/+$/, '');
      if (!href.startsWith(b + '/')) continue;
      const rest = href.slice(b.length + 1);
      if (!rest || rest.includes('/')) continue; // samo prvi nivo ispod sekcije
      const label = (a.textContent || '').trim().replace(/\s+/g, ' ');
      if (label && !out[rest]) out[rest] = label;
    }
    return out;
  }, base);
  return Object.entries(found).filter(([slug]) => !skip.includes(slug)).map(([slug, label]) => ({ slug, label }));
}

async function discoverSizes(page) {
  // noviji LPP sajtovi imaju sve velicine vec u strani: <input name="sizes" value="xs">
  const direct = await page.evaluate(() => [...document.querySelectorAll('input[type=checkbox][name=sizes]')].map((c) => {
    const b = c.closest('li,label') || c.parentElement;
    return { label: ((b && b.innerText) || c.value || '').trim().split(/\n/)[0].trim(), value: c.value };
  }).filter((x) => x.value)).catch(() => []);
  if (direct.length) return direct;
  try {
    const btn = page.getByText(/^\s*veli[cč]ine\s*$/i).first();
    await btn.click({ timeout: 6000 }).catch(() => btn.click({ timeout: 4000, force: true }));
    await page.waitForSelector('input[type=checkbox]', { timeout: 5000 });
    const sizes = await page.evaluate(() => {
      const out = [];
      for (const c of document.querySelectorAll('input[type=checkbox]')) {
        const box = c.closest('li') || c.parentElement;
        const t = ((box && box.innerText) || '').trim().split(/\n/)[0].trim();
        // na nekim sajtovima su u istoj listi i boje: zadrzi samo ono sto lici na velicinu
        if (t && !out.includes(t) && /^(\d{2,3}([-\/]\d{2,3})?|[2-6]?X{0,3}[SML]|XXS|\d{2,3}[A-G]|ONE ?SIZE|UNI)$/i.test(t)) out.push(t);
      }
      return out;
    });
    await page.keyboard.press('Escape').catch(() => {});
    return sizes.map((x) => ({ label: x, value: x.toLowerCase() }));
  } catch {
    return null;
  }
}

export default async function scrapeLpp(ctx, storeId, store, cfg, log) {
  const tasks = [];      // { profile, cat, size|null }
  const cats = [];       // katalog kategorija za aplikaciju
  const items = new Map();
  let blocked = false, pagesRead = 0, tailLogged = false, pageLogged = false, dbg = 0;
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim()).filter(Boolean);

  const page0 = await ctx.newPage();
  for (const sec of store.sections) {
    const st = await open(page0, sec.discoverAt || sec.base);
    if (st === 403 || st === 429 || st === 451) { blocked = true; break; }
    if (!cats.length) await dismissCookies(page0);
    // kategorije su ili zadate u podesavanjima ili se otkrivaju sa strane
    const list = sec.categories || await discoverCategories(page0, sec.base, store.skipSlugs || []);
    log(`${store.name} ${sec.profile}: ${list.length} kategorija (${list.map((c) => c.slug).join(', ')})`);
    for (const c of list) {
      if (only.length && !only.includes(`${sec.profile}:${c.slug}`)) continue;
      const group = groupOf(cfg, c.slug, c.label);
      const cat = { id: `${storeId}:${sec.profile}:${c.slug}`, store: storeId, profile: sec.profile, slug: c.slug, label: c.label, group, sizes: [], url: `${sec.base}/${c.slug}` };
      await open(page0, cat.url);
      let sizes = group === 'none' ? [] : await discoverSizes(page0);
      if (group !== 'none' && (sizes === null || !sizes.length)) {
        const fb = cfg.fallbackSizes[sec.profile] || {};
        // lista svih artikala pokriva sve grupe: gornje, donje i obucu
        const list = c.allGroups ? [...new Set([...(fb.top || []), ...(fb.bottom || []), ...(fb.shoes || [])])] : fb[group] || [];
        sizes = list.map((x) => ({ label: x, value: x.toLowerCase() }));
        log(`  ${c.slug}: velicine nisu procitane, koristim podrazumevane (${list.length})`);
      }
      // dvojne i opisne velicine (28/32, S STANDARD) preskacemo: retke su i samo prave guzvu
      // dvojne velicine farmerki (28/32 = struk/duzina) vodimo po struku; opisne (S STANDARD) preskacemo
      sizes = sizes.map((x) => { const m = x.label.match(/^(\d{2})\/\d{2}$/); return m ? { label: m[1], value: x.value } : x; })
        .filter((x) => /^(\d{2,3}|[2-6]?X{0,3}[SML]|XXS|\d{2,3}[A-G])$/i.test(x.label));
      cat.sizes = [...new Set(sizes.map((x) => x.label.toUpperCase()))];
      cats.push(cat);
      if (sizes.length) for (const x of sizes) tasks.push({ cat, size: x.label.toUpperCase(), value: x.value });
      if (sizes.length && c.alsoUnfiltered) tasks.push({ cat, size: null }); // i artikli bez velicine (torbe, kape...)
      else tasks.push({ cat, size: null });
      await sleep(500);
    }
  }
  await page0.close();
  log(`${store.name}: ${tasks.length} strana za citanje`);

  async function worker() {
    const page = await ctx.newPage();
    while (tasks.length && !blocked) {
      const t = tasks.shift();
      // velicina je deo adrese, malim slovima: .../jeans/s/29, .../jakne/s/xs
      const variants = t.size ? [...new Set([t.value || t.size.toLowerCase(), t.size])] : [null];
      let url = t.cat.url;
      try {
        let n = 0, ok = false;
        for (const v of variants) {
          url = v ? `${t.cat.url}/s/${encodeURIComponent(v)}` : t.cat.url;
          const st = await open(page, url);
          if (st === 403 || st === 429 || st === 451) { blocked = true; break; }
          n = await loadAll(page);
          ok = !v || (await page.evaluate(() => /izbri[sš]i sve|obri[sš]i filtere/i.test(document.body.innerText || '')));
          if (n > 0 && ok) break;
        }
        if (blocked) break;
        if (only.length && dbg++ < 6) log(`  proba ${url} -> artikala ${n}, filter ${ok}, tekst: ${(await page.evaluate(() => { const m = (document.body.innerText || '').match(/.{0,60}(izbri|obri|o[cč]isti|poni[sš]ti|ukloni)[^\n]{0,40}/i); return m ? m[0].replace(/\s+/g, ' ') : 'nema dugmeta za brisanje filtera'; }))}`);
        if (n > 0 && ok) {
          // lista ide po stranama od 150: citaj stranu, pa "Vise proizvoda" dok ga ima
          for (let pg = 1; pg <= 12; pg++) {
            // slike se ucitavaju tek kad kartica udje u ekran: prodji kroz one koje jos nemaju sliku
            await page.evaluate(async () => {
              const miss = (a) => { const i = a.querySelector('img'); return !i || !(i.currentSrc || i.getAttribute('src') || i.getAttribute('data-front') || '').replace(/^data:.*/, ''); };
              for (let round = 0; round < 2; round++) {
                for (const a of document.querySelectorAll('article')) if (miss(a)) { a.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 70)); }
                await new Promise((r) => setTimeout(r, 400));
              }
            }).catch(() => {});
            const rows = await page.evaluate(extractInPage);
            for (const r of rows) {
              if (!r.url || !r.name || !(r.price > 0)) continue;
              const id = idFromUrl(storeId, r.url);
              let it = items.get(id);
              if (!it) {
                it = { id, store: storeId, profile: t.cat.profile, cat: t.cat.slug, group: t.cat.group, name: r.name, url: r.url, img: r.img, price: r.price, old: r.old, sizes: [] };
                items.set(id, it);
              }
              if (t.size && !it.sizes.includes(t.size)) it.sizes.push(t.size);
            }
            const more = page.getByRole('link', { name: /vi[sš]e proizvoda/i }).first();
            if (!(await more.isVisible().catch(() => false))) break;
            const before = await page.evaluate(() => location.href + '|' + document.querySelectorAll('article').length);
            await more.click({ timeout: 5000 }).catch(() => {});
            await sleep(1500);
            await page.waitForSelector('article', { timeout: 15000 }).catch(() => {});
            await loadAll(page);
            const after = await page.evaluate(() => location.href + '|' + document.querySelectorAll('article').length);
            const still = !t.size || (await page.evaluate(() => /izbri[sš]i sve|obri[sš]i filtere/i.test(document.body.innerText || '')));
            if (after === before || !still) { if (!still && !tailLogged) { tailLogged = true; log(`  ${t.cat.slug} ${t.size}: filter se izgubio na strani ${pg + 1} (${after})`); } break; }
            if (pg === 1 && !pageLogged) { pageLogged = true; log(`  ${t.cat.slug} ${t.size || ''}: strana 2 ucitana (${before} -> ${after})`); }
          }
        } else if (t.size) {
          // velicina vise ne postoji u ovoj kategoriji
          t.cat.sizes = t.cat.sizes.filter((s) => s !== t.size);
        }
        pagesRead++;
      } catch (e) {
        log(`  greska ${url}: ${e.message.split('\n')[0]}`);
      }
      await sleep((store.delayMs || 700) + Math.random() * 900);
    }
    await page.close();
  }
  const total = tasks.length;
  await Promise.all(Array.from({ length: store.concurrency || cfg.concurrency || 3 }, worker));
  log(`${store.name}: procitano ${pagesRead} strana, ${items.size} artikala`);
  return { items: [...items.values()], cats, blocked, partial: blocked && pagesRead < total * 0.8 };
}
