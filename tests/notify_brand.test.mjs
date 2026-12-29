// node tests/notify_brand.test.mjs : brend od vise reci i stara pravila
import assert from 'node:assert';
import { brandOf, alertsFor, fits } from '../scraper/notify.mjs';
assert.equal(brandOf({ store: 'sportvision', name: 'New Balance 530' }), 'NEW BALANCE');
assert.equal(brandOf({ store: 'extrasports', name: 'UNDER ARMOUR Patike Charged' }), 'UNDER ARMOUR');
assert.equal(brandOf({ store: 'buzz', name: 'NIKE Air Max' }), 'NIKE');
assert.equal(brandOf({ store: 'reserved', name: 'New look majica' }), '');
assert.equal(brandOf({ store: 'ccc', brand: 'Lasocki', name: 'Cipele' }), 'LASOCKI');
const it = { id: 'sportvision:1', store: 'sportvision', profile: 'm', cat: 'obuca', name: 'New Balance 530', price: 9000, sizes: ['43'], changedAt: 200 };
const items = new Map([[it.id, it]]);
for (const b of ['NEW', 'NEW BALANCE']) {
  const prof = { prefs: { p: { gender: 'm', sizes: { shoes: ['43'] }, rules: [{ b, c: 'obuca', m: 0 }] }, h: [] }, watch: {}, saved: {} };
  const r = alertsFor(prof, items, { ['r:' + b + '|obuca|0']: 100 }, 300, 0, 12);
  assert.equal(r.rules.length, 1, 'pravilo za brend ' + b + ' treba da nadje artikal');
}
// zenski gornji deo sa evropskim brojem odgovara slovnoj velicini
const Pz = { gender: 'z', sizes: { top: ['S'], bottom: [], shoes: [] } };
assert.equal(fits({ store: 'mohito', profile: 'z', cat: 'jakne', sizes: ['36', '38'] }, Pz), true);
assert.equal(fits({ store: 'mohito', profile: 'z', cat: 'jakne', sizes: ['40', '42'] }, Pz), false);
assert.equal(fits({ store: 'reserved', profile: 'm', cat: 'jakne', sizes: ['36'] }, { gender: 'm', sizes: { top: ['S'] } }), false);
console.log('notify_brand: OK');
