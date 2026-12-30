// node tests/robots.test.mjs : postovanje robots.txt
import assert from 'node:assert';
import { parseRobots, allowedBy, storeOrigins } from '../scraper/robots.mjs';
const A = parseRobots('User-agent: *\nCrawl-delay: 10\nDisallow: /api/\nDisallow: /cart\nAllow: /api/public/\nDisallow: /*?sort=\nDisallow: /end$\n');
assert.equal(A.delay, 10);
assert.equal(allowedBy(A, '/rs/sr/sale'), true);
assert.equal(allowedBy(A, '/api/catalog/x'), false);
assert.equal(allowedBy(A, '/api/public/x'), true, 'duze Allow pravilo pobedjuje');
assert.equal(allowedBy(A, '/list?sort=price'), false, 'zvezdica');
assert.equal(allowedBy(A, '/end'), false); assert.equal(allowedBy(A, '/end/more'), true, 'dolar znaci kraj');
const B = parseRobots('User-agent: Googlebot\nDisallow: /\n\nUser-agent: *\nDisallow:\n');
assert.equal(allowedBy(B, '/sve'), true, 'tudja grupa ne vazi za nas; prazno Disallow dozvoljava sve');
const C = parseRobots('User-agent: *\nDisallow: /a\n\nUser-agent: ULOV-bot\nDisallow: /\n');
assert.equal(allowedBy(C, '/bilo-sta'), false, 'grupa za nas ima prednost');
const D = parseRobots('User-agent: a\nUser-agent: *\nCrawl-delay: 2.5\nDisallow: /x\n');
assert.equal(D.delay, 2.5); assert.equal(allowedBy(D, '/x/1'), false);
assert.deepEqual(storeOrigins({ sections: [{ base: 'https://www.a.rs/x' }, { url: 'https://www.a.rs/y' }], origin: 'https://b.rs/rs' }).sort(), ['https://b.rs', 'https://www.a.rs']);
console.log('robots: OK');
