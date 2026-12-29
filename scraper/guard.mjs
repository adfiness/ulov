// Zastita dobrih podataka: ako radnja odjednom vrati mnogo manje artikala nego prosli put (izmena sajta, greska servera,
// procitan samo jedan pol), ne gazimo stare podatke odmah. Tek kad se isto ponovi tri provere zaredom, prihvatamo da je ponuda stvarno manja.
export const SHRINK_MIN_PREV = 40;      // ispod ovoliko artikala ne sudimo (male radnje prirodno skacu)
export const SHRINK_RATIO = 0.4;        // novo < 40% starog = sumnjivo
export const SHRINK_ACCEPT_AFTER = 2;   // posle dve zadrzane provere, treca se prihvata

export function shrinkGuard(prevMeta, newCounts) {
  if (!prevMeta || !prevMeta.updated || !prevMeta.counts) return { hold: false };
  const bad = [];
  for (const [p, was] of Object.entries(prevMeta.counts)) {
    const now = newCounts[p] || 0;
    if (was >= SHRINK_MIN_PREV && now < was * SHRINK_RATIO) bad.push(`${p}: ${was} -> ${now}`);
  }
  if (!bad.length) return { hold: false };
  const n = (prevMeta.shrink || 0) + 1;
  if (n > SHRINK_ACCEPT_AFTER) return { hold: false, accepted: bad.join(', ') };
  return { hold: true, n, reason: bad.join(', ') };
}

// naziv bez HTML oznaka i entiteta koje radnja ponekad ostavi u nazivu (npr. "... v3<br />")
export function cleanName(s) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;/gi, "'").replace(/\s+/g, ' ').trim();
}
