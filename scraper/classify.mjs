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
  ['torbe', /torb|ranac|ranc|novcanik|neseser|kofer|tasn|ceger/],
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
