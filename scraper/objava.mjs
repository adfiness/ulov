// ULOV dana: posle svake provere cena sastavi gotov tekst objave (tri najjaca ulova iz tri razlicite radnje)
// i upise ga u docs/data/objava.json i objava.txt. Nista se nikuda ne salje: vlasnik tekst sam objavi gde zeli.
import fs from 'node:fs';
const DIR = 'docs/data', SITE = process.env.ULOV_SITE || 'https://adfiness.github.io/ulov/';
const SKIP = new Set(['dodaci', 'ostalo', 'ves', 'torbe']);          // samo odeca i obuca sa velicinom
const rsd = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' RSD';
const CAT = { jakne: 'jakna', obuca: 'obuća', majice: 'majica', pantalone: 'pantalone', duksevi: 'duks', sorcevi: 'šorc', kupaci: 'kupaći', suknje: 'suknja', dzemperi: 'džemper', kosulje: 'košulja', sakoi: 'sako', farmerke: 'farmerke', haljine: 'haljina' };
const nice = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s; };
export function pick(stores, files, now = Date.now()) {
  const all = [];
  for (const [f, items] of files) {
    const sid = f.replace(/-[mz]\.json$/, ''), st = stores[sid]; if (!st || st.blocked || st.stale) continue;
    for (const i of items) {
      if (!i.ulov || SKIP.has(i.cat) || !Array.isArray(i.sizes) || i.sizes.length < 2) continue;
      if (!(i.price >= 800) || !(i.old > i.price) || !(i.off >= 40 && i.off <= 85)) continue;   // preko 85% je najcesce greska u ceni
      all.push({ id: i.id, name: nice(i.name), store: st.name, sid, cat: i.cat, g: /-z\.json$/.test(f) ? 'z' : 'm', price: i.price, old: i.old, off: i.off, score: i.score || 0, fresh: i.changedAt && now - i.changedAt < 36 * 3600e3 ? 1 : 0, sizes: i.sizes.slice(0, 6).join(', ') + (i.sizes.length > 6 ? '…' : '') });
    }
  }
  all.sort((a, b) => b.fresh - a.fresh || b.score - a.score || b.off - a.off || (a.id < b.id ? -1 : 1));
  // po jedan muski, zenski i obuca (bilo ciji), iz razlicitih radnji; ako nesto fali, dopuni najboljim preostalim
  const out = [], seenS = new Set(), seenN = new Set();
  const take = (f, strict) => { const i = all.find(x => !out.includes(x) && !seenN.has(x.name.toLowerCase()) && (!strict || !seenS.has(x.sid)) && f(x)); if (i) { out.push(i); seenS.add(i.sid); seenN.add(i.name.toLowerCase()); } return !!i; };
  const slots = [x => x.g === 'm' && x.cat !== 'obuca', x => x.g === 'z' && x.cat !== 'obuca', x => x.cat === 'obuca'];
  for (const f of slots) take(f, true) || take(f, false);
  while (out.length < 3 && (take(() => true, true) || take(() => true, false)));
  return out;
}
export function text(items, d = new Date()) {
  if (!items.length) return '';
  const dan = d.toLocaleDateString('sr-Latn-RS', { day: 'numeric', month: 'long', timeZone: 'Europe/Belgrade' });
  return 'ULOV dana · ' + dan + '\n\n' + items.map(i => '−' + i.off + '% ' + i.name + '\n' + (CAT[i.cat] || 'odeća') + ' · ' + (i.g === 'z' ? 'ženski' : 'muški') + ' · ' + i.store + '\n' + rsd(i.price) + ' umesto ' + rsd(i.old) + ' · brojevi: ' + i.sizes + '\n' + SITE + '#i-' + encodeURIComponent(i.id)).join('\n\n') +
    '\n\nCene su pročitane sa sajtova radnji i mogu da se promene. Sva sniženja u tvom broju: ' + SITE;
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const idx = JSON.parse(fs.readFileSync(DIR + '/index.json', 'utf8'));
  const files = fs.readdirSync(DIR).filter(f => /-[mz]\.json$/.test(f)).sort().map(f => { try { return [f, JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')).items || []]; } catch (e) { return [f, []]; } });
  const items = pick(idx.stores || {}, files), t = text(items);
  if (!t) { console.log('objava: nema dovoljno dobrih ulova, stari tekst ostaje'); process.exit(0); }
  fs.writeFileSync(DIR + '/objava.json', JSON.stringify({ updated: Date.now(), items: items.map(i => ({ id: i.id, name: i.name, store: i.store, price: i.price, old: i.old, off: i.off })), text: t }));
  fs.writeFileSync(DIR + '/objava.txt', t + '\n');
  console.log(t);
}
