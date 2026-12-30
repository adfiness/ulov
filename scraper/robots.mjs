// robots.txt: citac postuje pravila svake radnje (zabranjene putanje i razmak izmedju zahteva).
// Grupa za "ulov-bot" ima prednost nad grupom "*". Najduze pravilo pobedjuje; kod iste duzine Allow.
export const BOT = 'ulov-bot';

export function parseRobots(text, ua = BOT) {
  const groups = []; let cur = null, lastWasUA = false;
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim(); if (!line) continue;
    const i = line.indexOf(':'); if (i < 1) continue;
    const k = line.slice(0, i).trim().toLowerCase(), v = line.slice(i + 1).trim();
    if (k === 'user-agent') { if (!lastWasUA) { cur = { ua: [], rules: [], delay: 0 }; groups.push(cur); } cur.ua.push(v.toLowerCase()); lastWasUA = true; continue; }
    lastWasUA = false; if (!cur) continue;
    if (k === 'disallow' || k === 'allow') { if (v || k === 'allow') cur.rules.push({ allow: k === 'allow', path: v }); }
    else if (k === 'crawl-delay') { const n = parseFloat(v); if (n > 0) cur.delay = n; }
  }
  const mine = groups.filter((g) => g.ua.some((u) => u !== '*' && ua.includes(u)));
  const pick = mine.length ? mine : groups.filter((g) => g.ua.includes('*'));
  return { rules: pick.flatMap((g) => g.rules).filter((r) => r.path), delay: Math.max(0, ...pick.map((g) => g.delay)) };
}

function toRe(p) { return new RegExp('^' + p.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*').replace(/\\\$$/, '$')); }

export function allowedBy(rb, pathAndQuery) {
  let best = null;
  for (const r of rb.rules) { if (!toRe(r.path).test(pathAndQuery)) continue; if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r; }
  return !best || best.allow;
}

export class Robots {
  constructor(userAgent, log = () => {}) { this.ua = userAgent; this.log = log; this.cache = new Map(); }
  // 4xx: pravila nema, sve je dozvoljeno. 5xx ili greska mreze: ne znamo pravila, pa ovaj put ne citamo nista sa tog sajta.
  async get(origin) {
    if (this.cache.has(origin)) return this.cache.get(origin);
    const p = (async () => {
      try {
        const r = await fetch(origin + '/robots.txt', { headers: { 'user-agent': this.ua }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
        if (r.status >= 500) return { rules: [], delay: 0, unknown: true };
        if (!r.ok) return { rules: [], delay: 0 };
        return parseRobots(await r.text());
      } catch (e) { return { rules: [], delay: 0, unknown: true }; }
    })();
    this.cache.set(origin, p); return p;
  }
  async allowed(url) {
    let u; try { u = new URL(url); } catch (e) { return true; }
    const rb = await this.get(u.origin); if (rb.unknown) return false;
    return allowedBy(rb, u.pathname + u.search);
  }
}

// adrese sajta radnje iz podesavanja (sections[].base/url, origin, base)
export function storeOrigins(store) {
  const out = new Set(), add = (s) => { try { out.add(new URL(s).origin); } catch (e) {} };
  for (const s of store.sections || []) { add(s.base); add(s.url); }
  add(store.origin); add(store.base);
  return [...out];
}
