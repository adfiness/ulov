// Iskljucuje radnju na njen zahtev: gasi citanje, brise njene podatke i istoriju i pravi novi spisak radnji.
// Pokretanje: node scraper/iskljuci.mjs <id radnje> ["razlog"]      (id je kljuc iz scraper/config.json, npr. reserved)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const id = String(process.argv[2] || '').toLowerCase(), why = process.argv[3] || 'iskljuceno na zahtev radnje';
const cfgPath = path.join(ROOT, 'scraper/config.json'), cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
if (!/^[a-z0-9_-]{2,24}$/.test(id) || !cfg.stores[id]) { console.error('Nepoznata radnja. Postojece: ' + Object.keys(cfg.stores).join(', ')); process.exit(1); }
cfg.stores[id].enabled = false; cfg.stores[id].note = why + ' · ' + new Date().toISOString().slice(0, 10);
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
const gone = [];
for (const f of [`docs/data/${id}-m.json`, `docs/data/${id}-z.json`, `docs/data/${id}.meta.json`, `data/history/${id}.json`]) { const p = path.join(ROOT, f); if (fs.existsSync(p)) { fs.unlinkSync(p); gone.push(f); } }
execFileSync(process.execPath, [path.join(ROOT, 'scraper/index.mjs')], { stdio: 'inherit' });
console.log(`Radnja ${id} je iskljucena. Obrisano: ${gone.join(', ') || 'nista'}. Ostaje da se izmena objavi (git add, commit, push).`);
