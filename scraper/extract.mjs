// Cita artikle sa strane sa listom proizvoda. Radi u browseru (page.evaluate),
// pa ne sme da koristi nista spolja. Oslanja se na strukturu strane
// (article > link, h3, cene, <del>), ne na nazive CSS klasa koji se cesto menjaju.

export function extractInPage() {
  const num = (s) => {
    const d = String(s || '').replace(/[^\d]/g, '');
    return d ? parseInt(d, 10) : NaN;
  };
  const out = [];
  for (const art of document.querySelectorAll('article')) {
    const a = art.querySelector('a[href]');
    if (!a) continue;
    const url = a.href.split('?')[0].split('#')[0];
    const h = art.querySelector('h1,h2,h3,h4');
    const name = (h ? h.textContent : a.getAttribute('title') || a.textContent || '').trim().replace(/\s+/g, ' ');
    const prices = [];
    // "jeftinije za 450.00 RSD" je iznos ustede, a ne cena: izbaci ga pre citanja cena
    const text = (art.innerText || art.textContent || '').replace(/jeftinije za[^R]*RSD/gi, ' ').replace(/([.,]\d{2})(?=[ \u00a0]*RSD)/g, '');
    for (const m of text.matchAll(/(\d[\d .\u00a0]*\d|\d)[ \u00a0]*RSD/g)) {
      const n = num(m[1]);
      if (Number.isFinite(n) && n > 0) prices.push(n);
    }
    if (!prices.length) continue;
    const del = art.querySelector('del, s, strike');
    const delN = del ? num(del.textContent) : NaN;
    const price = Math.min(...prices);
    const old = Number.isFinite(delN) && delN > price ? delN : Math.max(...prices);
    const img = art.querySelector('img');
    let src = '';
    if (img) {
      const cands = [img.currentSrc, img.getAttribute('src'), img.getAttribute('data-front'), img.getAttribute('data-src'), img.getAttribute('data-original')];
      const ss = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
      cands.push(ss.split(',')[0].trim().split(' ')[0]);
      src = cands.find((c) => c && !c.startsWith('data:')) || '';
    }
    // boja stoji u opisu linka: "Naziv - boja - RESERVED -43%"
    const label = a.getAttribute('aria-label') || a.getAttribute('title') || a.textContent || '';
    const parts = label.split(' - ').map((s) => s.trim());
    const color = parts.length >= 3 ? parts[1] : '';
    out.push({ url, name, price, old, img: src, color });
  }
  return out;
}

export function idFromUrl(store, url) {
  const slug = url.replace(/\/+$/, '').split('/').pop() || url;
  const m = slug.match(/-([0-9a-z]{3,6}-[0-9a-z]{2,4})$/i);
  return store + ':' + (m ? m[1] : slug).toLowerCase();
}
