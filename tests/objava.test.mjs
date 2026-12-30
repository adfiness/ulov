import assert from 'node:assert';
import { pick, text } from '../scraper/objava.mjs';
const st = { a: { name: 'A' }, b: { name: 'B' }, c: { name: 'C', blocked: true } };
const it = (id, o = {}) => ({ id, cat: 'jakne', name: 'Jakna ' + id, price: 2000, old: 5000, off: 60, score: 70, ulov: true, sizes: ['S', 'M'], changedAt: 0, ...o });
const r = pick(st, [['a-m.json', [it('a:1'), it('a:2', { score: 90 }), it('a:3', { cat: 'dodaci', score: 99 }), it('a:4', { off: 91, score: 99 }), it('a:5', { sizes: ['S'], score: 99 }), it('a:6', { ulov: false, score: 99 })]], ['b-z.json', [it('b:1', { score: 50 })]], ['c-m.json', [it('c:1', { score: 99 })]]]);
assert.deepStrictEqual(r.map(x => x.id), ['a:2', 'b:1', 'a:1']);          // muski, zenski, pa dopuna; blokirana radnja i dodaci nikad
assert.deepStrictEqual(pick(st, [['a-m.json', [it('a:1'), it('a:7', { cat: 'obuca', score: 10 })]], ['b-z.json', [it('b:1')]]]).map(x => x.id), ['a:1', 'b:1', 'a:7']);
const t = text(r, new Date('2026-12-30T10:00:00Z'));
assert.ok(t.startsWith('ULOV dana · 30. decembar') && t.includes('#i-a%3A2') && t.includes('2 000 RSD umesto 5 000 RSD') && t.includes('jakna · muški · A') && !/reserved\.com/.test(t));
assert.strictEqual(text([]), '');
console.log('objava: OK');
