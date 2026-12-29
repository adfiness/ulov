// Ocena "ulova": koliko je artikal dobra kupovina, 0-100.
// Ne gleda samo procenat, nego i cenu u odnosu na slicne artikle,
// ustedu u dinarima i da li je cena najniza otkad je pratimo.

export function median(nums) {
  const a = nums.filter((n) => Number.isFinite(n)).sort((x, y) => x - y);
  if (!a.length) return 0;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function scoreItems(items, history) {
  const byCat = new Map();
  for (const it of items) {
    const k = it.store + '/' + it.profile + '/' + it.cat;
    if (!byCat.has(k)) byCat.set(k, []);
    byCat.get(k).push(it.price);
  }
  const med = new Map([...byCat].map(([k, v]) => [k, median(v)]));

  for (const it of items) {
    const disc = it.old > it.price ? (it.old - it.price) / it.old : 0;
    const catMed = med.get(it.store + '/' + it.profile + '/' + it.cat) || it.price;
    // koliko je jeftiniji od tipicnog artikla na snizenju u istoj kategoriji
    const cheaper = clamp(1 - it.price / catMed, 0, 0.6) / 0.6;
    const saved = clamp((it.old - it.price) / 5000, 0, 1);
    const h = history[it.id];
    // "najniza dosad" vazi tek kad smo artikal vec videli po visoj ceni
    // i tek kad ga pratimo bar dve nedelje, inace oznaka stoji na jednom danu podataka
    const lowest = !!(h && h.max > it.price && it.price <= h.min && h.first && Date.now() - h.first > 14 * 864e5);
    const score =
      100 * (0.45 * clamp(disc / 0.6, 0, 1) + 0.25 * cheaper + 0.2 * saved + 0.1 * (lowest ? 1 : 0));
    it.off = Math.round(disc * 100);
    it.score = Math.round(score);
    it.low = lowest;
  }
  return items;
}
