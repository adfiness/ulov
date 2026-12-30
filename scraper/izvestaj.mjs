// Izvestaj o klikovima po radnji za poslednjih N dana (podrazumevano 30), za slanje radnjama na zahtev.
// Cita tabelu store_clicks (zbir klikova na KUPI po radnji i danu, bez podataka o kupcima). Treba tajna SUPABASE_SERVICE_KEY.
// Pokretanje: SUPABASE_SERVICE_KEY=... node scraper/izvestaj.mjs [dana] [id radnje]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_ = 'https://anwckbqryylosodjgvuc.supabase.co', KEY = process.env.SUPABASE_SERVICE_KEY || '';
const days = Math.max(1, Math.min(365, parseInt(process.argv[2], 10) || 30)), only = String(process.argv[3] || '').toLowerCase();
export function build(rows, names, days, today) {
  const by = {}; for (const r of rows) { const s = (by[r.store] = by[r.store] || { n: 0, d: {} }); s.n += r.n; s.d[r.day] = (s.d[r.day] || 0) + r.n; }
  const ids = Object.keys(by).sort((a, b) => by[b].n - by[a].n), total = ids.reduce((t, k) => t + by[k].n, 0);
  let md = `# ULOV: posete poslate radnjama\n\nPeriod: poslednjih ${days} dana, do ${today}. Broji se tap na dugme KUPI koji otvara sajt radnje. Zbir po radnji i danu, bez podataka o kupcima.\n\n`;
  md += `Ukupno: ${total}\n\n| Radnja | Poseta | Dana sa posetama | Najjaci dan |\n|---|---|---|---|\n`;
  for (const k of ids) { const d = Object.entries(by[k].d).sort((a, b) => b[1] - a[1])[0]; md += `| ${names[k] || k} | ${by[k].n} | ${Object.keys(by[k].d).length} | ${d[0]} (${d[1]}) |\n`; }
  if (!ids.length) md += '| nema zabelezenih poseta | 0 | 0 | |\n';
  return md;
}
async function main() {
  if (!KEY) { console.error('Nema tajne SUPABASE_SERVICE_KEY.'); process.exit(1); }
  const since = new Date(Date.now() - days * 86400e3).toISOString().slice(0, 10), today = new Date().toISOString().slice(0, 10);
  const q = `store_clicks?select=store,day,n&day=gte.${since}` + (/^[a-z0-9_-]{2,24}$/.test(only) ? `&store=eq.${only}` : '');
  const res = await fetch(`${URL_}/rest/v1/${q}`, { headers: { apikey: KEY, authorization: 'Bearer ' + KEY } });
  if (!res.ok) { console.error('Citanje nije uspelo: ' + res.status); process.exit(1); }
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'scraper/config.json'), 'utf8')), names = {};
  for (const [id, s] of Object.entries(cfg.stores)) names[id] = s.name;
  const md = build(await res.json(), names, days, today), out = path.join(ROOT, 'izvestaj-klikovi.md');
  fs.writeFileSync(out, md); console.log(md); console.log('Upisano u ' + out);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
