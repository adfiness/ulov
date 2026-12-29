// Izvidjanje: otvara zadate adrese i ispisuje kratak opis strane (za pisanje citaca novih radnji).
import { chromium } from 'playwright';
const urls = (process.env.URLS || '').split(/[\s,]+/).filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
const ctx = await browser.newContext({ locale: 'sr-RS', timezoneId: 'Europe/Belgrade', viewport: { width: 1366, height: 900 },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
for (const url of urls) {
  const page = await ctx.newPage();
  const net = [];
  if (process.env.NET) page.on('response', async (r) => {
    try {
      const ct = r.headers()['content-type'] || '';
      if (!/json/i.test(ct) || net.length >= 40) return;
      const b = await r.text();
      if (b.length < 400) return;
      net.push(`${r.status()} ${r.request().method()} ${r.url().slice(0, 260)} len ${b.length} :: ${b.replace(/\s+/g, ' ').slice(0, Number(process.env.NETLEN) || 500)}`);
    } catch {}
  });
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(5000);
    for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 3000); await sleep(600); }
    const info = await page.evaluate(() => {
      const priceRe = /\d[\d.\s\u00a0]*,?\d*\s*(RSD|din)/i;
      const txt = (e) => (e.innerText || '').trim().replace(/\s+/g, ' ');
      const links = {};
      for (const a of document.querySelectorAll('a[href]')) {
        const t = txt(a).slice(0, 40), h = a.href;
        if (/sni[zž]enj|sale|rasprodaj|akcij|outlet|popust/i.test(t + ' ' + h) && !links[h]) links[h] = t;
      }
      // najmanji elementi koji imaju sliku, link i cenu = kartice proizvoda
      const cands = new Map();
      for (const img of document.querySelectorAll('img')) {
        let e = img.parentElement, depth = 0;
        while (e && depth < 7) {
          if (e.querySelector('a[href]') && priceRe.test(e.innerText || '')) {
            const key = e.tagName + '.' + (typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
            const c = cands.get(key) || { n: 0, html: e.outerHTML.replace(/\s+/g, ' ').replace(/onclick="[^"]*"/g, '').replace(/ (srcset|sizes|style|data-srcset)="[^"]*"/g, '').slice(0, 2400), text: txt(e).slice(0, 460) };
            c.n++; cands.set(key, c); break;
          }
          e = e.parentElement; depth++;
        }
      }
      const gender = [...new Set([...document.querySelectorAll('a[href]')].filter((a) => /mu[sš]k|[zž]en/i.test(txt(a).slice(0, 30) + a.getAttribute('href'))).map((a) => a.href))].slice(0, 25);
      const top = [...cands].sort((a, b) => b[1].n - a[1].n).slice(0, 2);
      const sizeUi = [...document.querySelectorAll('button,label,a,span,div')].filter((e) => /^(veli[cč]in[ae]|size)$/i.test(txt(e))).slice(0, 2).map((e) => e.tagName + '.' + String(e.className).slice(0, 40));
      const filt = [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => /velic|size|filter|page|strana|\/s\//i.test(h)))].slice(0, 14);
      const sizeInputs = [...document.querySelectorAll('input[type=checkbox],input[type=radio]')].filter((c) => /siz|veli/i.test((c.name || '') + (c.id || '') + (c.className || ''))).slice(0, 10).map((c) => (c.name || '') + '=' + (c.value || '') + '#' + (c.id || ''));
      return { gender, filt, sizeInputs, title: document.title.slice(0, 70), articles: document.querySelectorAll('article').length, htmlLen: document.documentElement.outerHTML.length,
        bodyStart: txt(document.body).slice(0, 200), links: Object.entries(links).slice(0, 22).map(([h, t]) => t + ' -> ' + h.slice(0, 110)), cards: top, sizeUi };
    });
    console.log(`RECON ${url}\n  status ${resp && resp.status()} final ${page.url()}\n  title "${info.title}" articles ${info.articles} html ${info.htmlLen} sizeUi ${JSON.stringify(info.sizeUi)}\n  body: ${info.bodyStart}`);
    for (const l of info.links) console.log('  LINK ' + l);
    console.log('  GENDER ' + info.gender.join(' | '));
    console.log('  FILT ' + info.filt.join(' | '));
    console.log('  SIZEINPUTS ' + info.sizeInputs.join(' | '));
    for (const [k, c] of info.cards) console.log(`  CARD x${c.n} ${k}\n    text: ${c.text}\n    html: ${c.html}`);
    if (resp) { const h = resp.headers(); console.log(`  HDR server=${h.server || ''} via=${h.via || ''} cf-ray=${h['cf-ray'] || ''} x-cache=${h['x-cache'] || ''} powered=${h['x-powered-by'] || ''}`); }
    if (process.env.NET) {
      for (const n of net) console.log('  NET ' + n);
      const inl = await page.evaluate(() => [...document.querySelectorAll('script:not([src])')].map((x) => ({ id: x.id || x.type || '', len: x.textContent.length, head: x.textContent.replace(/\s+/g, ' ').slice(0, 300) })).filter((x) => x.len > 1500).sort((a, b) => b.len - a.len).slice(0, 6));
      for (const i of inl) console.log(`  INLINE ${i.id} len ${i.len} :: ${i.head}`);
      const gen = await page.evaluate(() => (document.querySelector('meta[name=generator]') || {}).content || '');
      console.log('  GENERATOR ' + gen);
    }
    if (process.env.LINKS) {
      const l = await page.evaluate(() => ({ hrefs: [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))].slice(0, 400), inputs: Object.entries([...document.querySelectorAll('input')].reduce((o, c) => { const k = (c.type || '') + ':' + (c.name || ''); (o[k] = o[k] || []).push(c.value); return o; }, {})).map(([k, v]) => k + '=' + v.slice(0, 30).join('|')) }));
      console.log('  HREFS ' + l.hrefs.join(' ')); for (const i of l.inputs) console.log('  INPUT ' + i.slice(0, 600));
    }
    if (process.env.FETCH) {
      for (const f of process.env.FETCH.split(/\s+/).filter(Boolean)) {
        const r = await page.evaluate(async (u) => { try { const x = await fetch(u, { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' } }); const t = await x.text(); let extra = ''; try { const j = JSON.parse(t); if (j.products) extra = ' PAG ' + JSON.stringify(j.pagination) + ' KEYS ' + Object.keys(j) + ' PKEYS ' + Object.keys(j.products[0] || {}) + ' P0 ' + JSON.stringify(j.products[0] || {}).slice(0, 5000) + ' ALL ' + j.products.map((p) => [p.pk, p.sku, p.base_code, p.name, p.price, p.retail_price, p.in_stock].join('~')).join(' ; '); } catch {}
          return x.status + ' ' + (x.headers.get('content-type') || '') + ' len ' + t.length + ' :: ' + (extra || t.replace(/\s+/g, ' ').slice(0, 6000)); } catch (e) { return 'ERR ' + e.message; } }, f);
        console.log('  FETCH ' + f + ' -> ' + r);
      }
    }
    if (process.env.GREP) {
      const html = await page.content(); const re = new RegExp(process.env.GREP, 'gi'); let n = 0;
      for (const m of html.matchAll(re)) { if (n++ >= 14) break; console.log('  GREP ' + html.slice(Math.max(0, m.index - 150), m.index + 350).replace(/\s+/g, ' ')); }
      console.log('  GREPN ' + n);
    }
    if (process.env.PRODUCT) {
      const pi = await page.evaluate(() => {
        const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((x) => x.textContent.replace(/\s+/g, ' ').slice(0, 900));
        const t = (document.body.innerText || '').replace(/[ \t]+/g, ' ');
        const hits = [];
        for (const m of t.matchAll(/(sastav|materijal|opis proizvoda|opis|detalji|deklaracija|odr[zž]avanje|zemlja porekla|uvoznik)/gi)) { if (hits.length < 10) hits.push(t.slice(Math.max(0, m.index - 40), m.index + 420).replace(/\n+/g, ' / ')); }
        const meta = (document.querySelector('meta[name=description]') || {}).content || '';
        const tests = [...document.querySelectorAll('[data-testid]')].map((e) => e.getAttribute('data-testid')).filter((v, i, a) => a.indexOf(v) === i).slice(0, 80).join(',');
        return { ld, hits, meta, tests };
      });
      console.log('  META ' + pi.meta); for (const l of pi.ld) console.log('  LD ' + l); for (const h of pi.hits) console.log('  HIT ' + h); console.log('  TESTIDS ' + pi.tests);
    }
    if (process.env.PROBE) {
      // proba filtera velicine: otvori filter, klikni prvu velicinu, zabelezi adresu
      const base = url.split('/').slice(0, 6).join('/');
      const hrefs = await page.evaluate((b) => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href.split('?')[0]).filter((h) => h.startsWith(b) && h.split('/').length <= 9))].slice(0, 30), base);
      console.log('  HREFS ' + hrefs.map((h) => h.replace(base, '')).join(' | '));
      await page.evaluate(() => window.scrollTo(0, 0));
      for (const name of [/pode[sš]avanja/i, /sa[cč]uvaj odabrano/i]) await page.getByRole('button', { name }).first().click({ timeout: 3000 }).catch(() => {});
      const btn = page.getByText(/^\s*veli[cč]ine\s*$/i).first();
      await btn.click({ timeout: 6000 }).catch(() => btn.click({ timeout: 4000, force: true }).catch(() => {}));
      await sleep(1500);
      const boxes = await page.evaluate(() => [...document.querySelectorAll('input[type=checkbox]')].slice(0, 40).map((c) => { const b = c.closest('li,label') || c.parentElement; return ((b && b.innerText) || '').trim().split(/\n/)[0].slice(0, 12) + '{' + (c.name || '') + '=' + (c.value || '') + ',id=' + (c.id || '').slice(0, 24) + '}'; }));
      console.log('  BOXES ' + boxes.join(' | '));
      const target = page.locator('label, li').filter({ hasText: /^\s*(S|M|38|40|42)\s*(\d+)?\s*$/ }).first();
      await target.click({ timeout: 5000 }).catch((e) => console.log('  klik na velicinu nije uspeo: ' + e.message.split('\n')[0]));
      await sleep(1500);
      await page.getByRole('button', { name: /primeni|prika[zž]i|poka[zž]i|apply/i }).first().click({ timeout: 3000 }).catch(() => {});
      await sleep(4000);
      const after = await page.evaluate(() => ({ url: location.href, articles: document.querySelectorAll('article').length, clear: ((document.body.innerText || '').match(/[^\n]{0,30}(izbri|obri|o[cč]isti|ukloni)[^\n]{0,30}/gi) || []).slice(0, 4), more: [...document.querySelectorAll('a,button')].map((e) => (e.innerText || '').trim()).filter((t) => /vi[sš]e proizvoda|prika[zž]i jo[sš]|u[cč]itaj/i.test(t)).slice(0, 3) }));
      console.log('  POSLE ' + JSON.stringify(after));
    }
  } catch (e) { console.log(`RECON ${url}\n  GRESKA ${e.message.split('\n')[0]}`); }
  await page.close();
}
await browser.close();
