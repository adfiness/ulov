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
  ['obuca', /patik|kopack|cipel|cizm|sandal|papuc|baletank|mokasin|espadril|japank|gleznjac|salonk|stikl|loafer|sneaker/],
  ['torbe', /torb|ranac|ranc|novcanik|neseser|kofer|tasn|ceger/],
  ['ves', /donji ves|bokseric|gacic|grudnjak|pidzam|spavacic|bade mantil|brushalter|tange|\bslip|potkosulj|\bbodi\b|carap|hulahop|sokne/],
  ['kupaci', /kupac|bikini/],
  ['dodaci', /\bkapa|\bcap\b|grejac|kacket|\bsal\b|salov|rukavic|\bkais|naocar|maram|sesir|kravat|masna|nakit|ogrlic|mindus|narukvic|prsten|\bsat\b|rajf|snal|beretk|privezak|\bmaska|kisobran|parfem|ogrlica|bros/],
  ['jakne', /jakn|kaput|prsluk|\bparka|mantil|vetrovk|bomber|puffer|trenc|bund|kabanic|softshell|anorak/],
  ['sakoi', /\bsako|blejzer|blazer/],
  ['haljine', /haljin|kombinezon/],
  ['suknje', /sukn/],
  ['farmerke', /farmerk|farmeric|dzins|jeans|traperic/],
  ['sorcevi', /sorc|bermud|sorts|shorts/],
  ['duksevi', /gornji deo trenerk|duks|hoodie|sweatshirt|flis/],
  ['pantalone', /pantalon|helank|tajic|trenerk|cargo|chino|jogger|dzogers|trousers|tregeric/],
  ['dzemperi', /dzemper|kardigan|rolk|pulover|pleten/],
  ['kosulje', /kosulj|bluz/],
  ['majice', /majic|\btop\b|\bpolo|t-shirt|longsleeve|dugih rukava|atlet/],
];
export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'dj').replace(/dj/g, 'd');
const GROUP = Object.fromEntries(UCATS.map((u) => [u[0], u[2]]));
export function classify(name, storeCat) {
  for (const text of [norm(name), norm(storeCat)]) for (const [id, re] of RULES) if (re.test(text)) return id;
  return 'ostalo';
}
export const groupOf = (ucat) => GROUP[ucat] || 'none';
