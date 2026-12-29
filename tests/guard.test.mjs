// node tests/guard.test.mjs : zastita od naglog pada broja artikala, ciscenje naziva, dozvoljeni servisi za obavestenja
import assert from 'node:assert';
import { shrinkGuard, cleanName } from '../scraper/guard.mjs';
import { PUSH_OK } from '../scraper/notify.mjs';

const pm = { updated: 1, counts: { m: 1000, z: 2000 } };
assert.equal(shrinkGuard(null, { m: 5 }).hold, false);                                            // prva provera radnje
assert.equal(shrinkGuard(pm, { m: 900, z: 1900 }).hold, false);                                   // obicna promena
assert.equal(shrinkGuard(pm, { m: 401, z: 801 }).hold, false);                                    // tik iznad praga
let g = shrinkGuard(pm, { m: 1000 }); assert.equal(g.hold, true); assert.equal(g.n, 1);            // nestao ceo pol
g = shrinkGuard({ ...pm, shrink: 1 }, { m: 30, z: 2000 }); assert.equal(g.hold, true); assert.equal(g.n, 2);
g = shrinkGuard({ ...pm, shrink: 2 }, { m: 30, z: 2000 }); assert.equal(g.hold, false); assert.ok(g.accepted);   // treci put zaredom: prihvata se
assert.equal(shrinkGuard({ updated: 1, counts: { m: 37, z: 32 } }, { m: 3 }).hold, false);        // mala radnja: ne sudimo
assert.equal(cleanName('New Balance FuelCell SuperComp Trainer v3<br />'), 'New Balance FuelCell SuperComp Trainer v3');
assert.equal(cleanName('Tom &amp; Jerry  majica'), 'Tom & Jerry majica');

assert.ok(PUSH_OK.test('https://fcm.googleapis.com/fcm/send/abc'));
assert.ok(PUSH_OK.test('https://web.push.apple.com/QGk'));
assert.ok(PUSH_OK.test('https://updates.push.services.mozilla.com/wpush/v2/x'));
assert.ok(PUSH_OK.test('https://wns2-par02p.notify.windows.com/w/?token=x'));
assert.ok(!PUSH_OK.test('http://169.254.169.254/latest'));
assert.ok(!PUSH_OK.test('https://evil.example/fcm.googleapis.com/'));
assert.ok(!PUSH_OK.test('https://fcm.googleapis.com.evil.example/x'));
console.log('guard: sve provere su prosle');
