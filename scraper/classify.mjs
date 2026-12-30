// Jedinstvene kategorije za sve radnje: artikal se razvrstava po nazivu,
// a ako naziv nista ne kaze, po kategoriji iz radnje.
export const UCATS = [
  ['jakne', 'Jakne i kaputi', 'top'], ['dzemperi', 'Džemperi', 'top'], ['duksevi', 'Dukserice', 'top'], ['majice', 'Majice', 'top'],
  ['kosulje', 'Košulje i bluze', 'top'], ['sakoi', 'Sakoi', 'top'], ['haljine', 'Haljine', 'top'], ['suknje', 'Suknje', 'bottom'],
  ['farmerke', 'Farmerke', 'bottom'], ['pantalone', 'Pantalone i trenerke', 'bottom'], ['sorcevi', 'Šorcevi', 'bottom'],
  ['obuca', 'Obuća', 'shoes'], ['torbe', 'Torbe i rančevi', 'none'], ['dodaci', 'Kape, šalovi, dodaci', 'none'],
  ['ves', 'Donji veš i pidžame', 'none'], ['kupaci', 'Kupaći', 'none'], ['ostalo', 'Ostalo', 'none'],
];
const RULES = [
  // pribor za obucu nije obuca (rastezalo, ulosci, pertle, sprej)
  ['dodaci', /rastezal|ulos\w* za obuc|ulozak za obuc/],
  ['obuca', /patik|kopack|cipel|cizm|sandal|papuc|baletank|mokasin|espadril|japank|gleznjac|salonk|stikl|loafer|sneaker/],
  ['torbe', /torb|ranac|\branc|novcanik|neseser|kofer|tasn|ceger/],   // "ranc" samo na pocetku reci: Branch, Francesca i "francuski dzepovi" nisu rancevi
  ['ves', /donji ves|aktivni ves|bokseric|bokserk|gacic|grudnjak|pidzam|spavacic|bade mantil|brushalter|tange|\bslip|potkosulj|\bbodi\b|carap|hulahop|sokne/],
  ['kupaci', /kupac|bikini/],
  ['dodaci', /\bkapa|\bcap\b|grejac|kacket|\bsal\b|salov|rukavic|\bkais|naocar|maram|sesir|kravat|masna|nakit|ogrlic|mindus|narukvic|prsten|\bsat\b|rajf|snal|beretk|privezak|\bmaska|kisobran|parfem|ogrlica|bros/],
  ['jakne', /jakn|kaput|prsluk|suskavac|\bparka|mantil|vetrovk|bomber|puffer|trenc|bund|kabanic|softshell|anorak/],
  ['sakoi', /\bsako|blejzer|blazer/],
  ['haljine', /haljin|halijn|kombinezon/],
  ['suknje', /sukn/],
  ['farmerke', /farmerk|farmeric|dzins|jeans|traperic/],
  ['sorcevi', /sorc|bermud|sorts|shorts/],
  ['duksevi', /gornji deo trenerk|duks|hoodie|sweatshirt|flis/],
  ['pantalone', /pantalon|helank|tajic|trenerk|cargo|chino|jogger|dzogers|trousers|tregeric/],
  ['dzemperi', /dzemper|kardigan|rolk|pulover|pleten/],
  ['kosulje', /kosulj|bluz/],
  ['majice', /majic|\btop\b|\bpolo|t-shirt|longsleeve|dugih rukava|atlet/],
  // tek ako nista iznad nije prepoznato
  ['farmerke', /teksas/],
  ['dodaci', /bandan|traka za kosu/],
];
export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'dj').replace(/dj/g, 'd');
const GROUP = Object.fromEntries(UCATS.map((u) => [u[0], u[2]]));
const first = (text) => { for (const [id, re] of RULES) if (re.test(text)) return id; return ''; };
// reci koje jasno govore da je u pitanju odeca, pa "sneaker" u nazivu modela ne znaci obucu (npr. "majica Sneaker Tee")
const CLOTH = /majic|duks|\btee\b|t-shirt|kupac|sorc|trenerk|jakn/;
const SHOE_STRONG = /patik|kopack|cipel|cizm|sandal|papuc|baletank|mokasin|espadril|japank|gleznjac|salonk|stikl|loafer/;
export function classify(name, storeCat) {
  const n = norm(name), c = norm(storeCat);
  let id = first(n);
  if (id === 'obuca' && !SHOE_STRONG.test(n) && CLOTH.test(n)) id = first(n.replace(/sneaker/g, ' ')) || id;
  // "top" je i deo naziva modela obuce (npr. "Top Sala"): ako je to jedini trag, a radnja kaze drugo, verujemo radnji
  if (id === 'majice' && !/majic|\bpolo|t-shirt|longsleeve|dugih rukava|atlet/.test(n)) { const byCat = first(c); if (byCat && byCat !== 'majice') id = byCat; }
  return id || first(c) || 'ostalo';
}
export const groupOf = (ucat) => GROUP[ucat] || 'none';

// Ciscenje naziva pre upisa: cirilica u latinicu, poznate greske u kucanju. Naziv ostaje onakav kakav ga radnja pise, samo citljiv i pretraziv.
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'đ', е: 'e', ж: 'ž', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'ć', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'č', џ: 'dž', ш: 'š' };
const TYPOS = [[/halijn/gi, 'haljin'], [/dukserca/gi, 'dukserica'], [/farmereke/gi, 'farmerke']];
export function tidyName(name) {
  let n = String(name || '').replace(/[\u0400-\u04FF]/g, (ch) => { const lo = ch.toLowerCase(), t = CYR[lo]; if (!t) return ch; return ch === lo ? t : t[0].toUpperCase() + t.slice(1); });
  for (const [re, to] of TYPOS) n = n.replace(re, (m) => (m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to));
  return n.replace(/\s+/g, ' ').trim();
}
// Decji artikli ne idu u ponudu za odrasle (ULOV prati musku i zensku ponudu).
export function isKids(name) { return /\b(kids?|junior|jr|decij[aeiu]|dečij[aeiu]|decj[aeiu]|dečj[aeiu]|za decu|za bebe|infant|toddler)\b/i.test(String(name || '')); }
