// Izvidjanje: otvara zadate adrese i ispisuje kratak opis strane (za pisanje citaca novih radnji).
import { chromium } from 'playwright';
const urls = (process.env.URLS || '').split(/[\s,]+/).filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
const ctx = await browser.newContext({ locale: 'sr-RS', timezoneId: 'Europe/Belgrade', viewport: { width: 1366, height: 900 },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
for (const url of urls) {
  const page = await ctx.newPage();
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
            const c = cands.get(key) || { n: 0, html: e.outerHTML.replace(/\s+/g, ' ').slice(0, 900), text: txt(e).slice(0, 160) };
            c.n++; cands.set(key, c); break;
          }
          e = e.parentElement; depth++;
        }
      }
      const top = [...cands].sort((a, b) => b[1].n - a[1].n).slice(0, 2);
      const sizeUi = [...document.querySelectorAll('button,label,a,span,div')].filter((e) => /^(veli[cč]in[ae]|size)$/i.test(txt(e))).slice(0, 2).map((e) => e.tagName + '.' + String(e.className).slice(0, 40));
      return { title: document.title.slice(0, 70), articles: document.querySelectorAll('article').length, htmlLen: document.documentElement.outerHTML.length,
        bodyStart: txt(document.body).slice(0, 200), links: Object.entries(links).slice(0, 22).map(([h, t]) => t + ' -> ' + h.slice(0, 110)), cards: top, sizeUi };
    });
    console.log(`RECON ${url}\n  status ${resp && resp.status()} final ${page.url()}\n  title "${info.title}" articles ${info.articles} html ${info.htmlLen} sizeUi ${JSON.stringify(info.sizeUi)}\n  body: ${info.bodyStart}`);
    for (const l of info.links) console.log('  LINK ' + l);
    for (const [k, c] of info.cards) console.log(`  CARD x${c.n} ${k}\n    text: ${c.text}\n    html: ${c.html}`);
  } catch (e) { console.log(`RECON ${url}\n  GRESKA ${e.message.split('\n')[0]}`); }
  await page.close();
}
await browser.close();
