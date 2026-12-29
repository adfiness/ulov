// Pravi docs/data/index.json: spisak radnji i kategorija koji aplikacija ucita prvo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeDaily } from './daily.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'scraper/config.json'), 'utf8'));
const DATA = path.join(ROOT, 'docs/data');
const stores = {}; let cats = [], updated = 0;
for (const [id, s] of Object.entries(CFG.stores)) {
  if (!s.enabled) continue;
  let m; try { m = JSON.parse(fs.readFileSync(path.join(DATA, `${id}.meta.json`), 'utf8')); } catch { continue; }
  if (!m.updated) continue;
  stores[id] = { name: s.name, kind: s.kind || '', profiles: m.profiles, counts: m.counts, updated: m.updated, stale: !!m.stale, blocked: !!m.blocked, inStore: !!s.inStore };
  cats = cats.concat(m.cats); updated = Math.max(updated, m.updated);
}
fs.writeFileSync(path.join(DATA, 'index.json'), JSON.stringify({ v: 3, updated, stores, planned: CFG.planned || [], cats }));
console.log('index:', Object.entries(stores).map(([k, v]) => `${k} ${JSON.stringify(v.counts)}${v.stale ? ' (stari podaci)' : ''}`).join(', '));
try { makeDaily(Object.keys(stores)); } catch (e) { console.log('daily: greska', e.message); }
