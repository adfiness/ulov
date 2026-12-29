// Zajednicko svodjenje oznaka velicina na oblik koji koristi aplikacija
// (XS..XXL, broj struka, broj obuce). Vraca niz jer "41/42" kod obuce znaci obe velicine.
export function normSize(raw, kind) {
  let s = String(raw ?? '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (!s) return [];
  if (/^(ONE ?SIZE|OS|OSF[AWM]|UNI|UNICA|TU|JEDNA VELI[CČ]INA|UNIVERZALNA|-)$/.test(s)) return [];
  s = s.replace(',', '.');
  const xl = s.match(/^(\d)XL$/);
  if (xl) return [+xl[1] <= 5 ? 'X'.repeat(+xl[1]) + 'L' : s];
  const xs = s.match(/^(\d)XS$/);
  if (xs) return ['X'.repeat(+xs[1]) + 'S'];
  if (/^(X{0,4}S|M|L|X{1,5}L)$/.test(s)) return [s];
  const dual = s.match(/^(X{0,3}S|M|L|X{1,4}L)\s*[\/-]\s*(X{0,3}S|M|L|X{1,4}L)$/);
  if (dual) return [dual[1], dual[2]];
  if (s === 'XL/XX') return ['XL', 'XXL'];
  const lw = s.match(/^(X{0,3}S|M|L|X{1,4}L)\s*\/\s*\d{2}$/);
  if (lw) return [lw[1]]; // slovna velicina / duzina nogavice
  const two = s.match(/^(\d{2})\s*[\/-]\s*(\d{2})$/);
  if (two) return kind === 'shoes' ? [two[1], two[2]] : [two[1]]; // odeca: struk/duzina
  const fr = s.match(/^(\d{2}) ?(1\/3|2\/3|1\/2)$/);
  if (fr) return [fr[2] === '2/3' ? String(+fr[1] + 1) : fr[2] === '1/2' ? fr[1] + '.5' : fr[1]];
  const num = s.match(/^(?:EU ?)?(\d{2,3})(?:\.(\d+))?$/);
  if (num) {
    const f = num[2] ? parseFloat('0.' + num[2]) : 0;
    if (!f) return [num[1]];
    if (Math.abs(f - 0.5) < 0.01) return [num[1] + '.5'];
    return [String(f > 0.5 ? +num[1] + 1 : +num[1])]; // 42.666 = 42 2/3, 41.333 = 41 1/3
  }
  return [s];
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const BLOCK = [403, 429, 451];
// probni rad: ULOV_ONLY=m:43,z:M -> skup polova koje citamo (prazno = svi)
export function onlyProfiles() {
  const only = (process.env.ULOV_ONLY || '').split(',').map((x) => x.trim().split(':')[0]).filter(Boolean);
  return new Set(only);
}
