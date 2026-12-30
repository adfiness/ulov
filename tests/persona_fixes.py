import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
O='/home/claude/qa3/rev/'
def ok(c, m): print('OK  ' if c else 'FAIL', m)
OV = "()=>{var bad=[];if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)bad.push('strana ide u stranu');document.querySelectorAll('.sznote,.szhint,.szhint *,.qn,.obacc').forEach(e=>{var r=e.getBoundingClientRect();if(r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1)bad.push('ne staje: '+e.textContent.trim().slice(0,30))});return bad}"
with sync_playwright() as p:
    b = p.chromium.launch(); t = Q.T(b)
    for w, hh in [(390, 844), (360, 640), (1440, 900)]:
        pz = Q.prefs('z'); pz['sizes'] = {'top': ['XS', 'S'], 'bottom': ['XS', 'S'], 'shoes': ['38']}
        c = t.ctx({'prefs': pz}, w=w, h=hh); pg = t.page(c, 'settings'); pg.wait_for_timeout(500)
        ok('se vode po broju' in Q.txt(pg), '%d: napomena u podesavanjima' % w); ok(not pg.evaluate(OV), '%d podesavanja %s' % (w, pg.evaluate(OV)))
        t.nav(pg, 'c-farmerke'); tx = Q.txt(pg); ok('Vidiš samo deo ponude' in tx, '%d: upozorenje na listi farmerki' % w); ok(not pg.evaluate(OV), '%d farmerke %s' % (w, pg.evaluate(OV)))
        if w == 390: pg.screenshot(path=O + 'F_farm.png')
        t.nav(pg, 'c-jakne'); ok('Vidiš samo deo ponude' not in Q.txt(pg), '%d: na jaknama nema upozorenja' % w)
        t.nav(pg, ''); pg.fill('#q', 'muški džemper L'); pg.wait_for_timeout(2500)
        r = pg.evaluate("()=>[].slice.call(document.querySelectorAll('.card [data-act=save]')).slice(0,40).map(b=>b.getAttribute('data-id'))")
        prof = pg.evaluate("ids=>fetch('data/index.json').then(()=>ids.length)", r)
        tx = Q.txt(pg); qn = [l for l in tx.split('\n') if 'tražiš' in l][:1]
        ok(len(r) > 3 and 'muška ponuda' in tx, '%d: "muški džemper L" daje %d kartica · %s' % (w, len(r), qn)); ok(not pg.evaluate(OV), '%d pretraga %s' % (w, pg.evaluate(OV)))
        mz = [i['id'] for i in sum([Q.items(s, 'm') for s in ['reserved', 'house', 'cropp', 'sinsay', 'sportvision', 'extrasports', 'nsport', 'calliope', 'newyorker', 'buzz', 'tike', 'intersport', 'deichmann', 'ccc'] if __import__('os').path.exists(Q.DOCS + '/data/%s-m.json' % s)], [])]
        ok(all(i in mz for i in r), '%d: svi rezultati su iz muske ponude' % w)
        if w == 390: pg.screenshot(path=O + 'F_gen.png')
        pg.fill('#q', 'ženska jakna'); pg.wait_for_timeout(800); ok('ženska ponuda' not in Q.txt(pg), '%d: svoj pol u upitu ne menja nista' % w)
        # nov posetilac sa linkom na artikal
        it = Q.items('reserved', 'm')[0]; c2 = t.ctx({}, w=w, h=hh); p2 = t.page(c2, 'i-' + it['id']); p2.wait_for_timeout(1500)
        p2.click('.fine a'); p2.wait_for_timeout(700); ok('O ULOV-U' in Q.txt(p2).upper(), '%d: otvorio O ULOV-u' % w)
        p2.click('.back a.b'); p2.wait_for_timeout(900); ok(it['name'][:12] in Q.txt(p2), '%d: nazad vraca na artikal' % w)
        p3 = t.page(c2, ''); p3.wait_for_timeout(800); ok('Šta je ULOV i odakle su cene' in Q.txt(p3), '%d: link na prvom ekranu' % w); ok(not p3.evaluate(OV), '%d prvi ekran %s' % (w, p3.evaluate(OV)))
        p3.click('text=Šta je ULOV i odakle su cene'); p3.wait_for_timeout(700); ok('O ULOV-U' in Q.txt(p3).upper(), '%d: link radi i pre podesavanja' % w)
        p3.click('.back a.b'); p3.wait_for_timeout(800); ok('ŠTA LOVIŠ' in Q.txt(p3).upper(), '%d: nazad vraca na prvi ekran' % w)
        if w == 360: p3.screenshot(path=O + 'F_first.png', full_page=True)
        ok(not pg.errs and not p2.errs and not p3.errs, '%d bez gresaka %s' % (w, (pg.errs + p2.errs + p3.errs)[:2]))
    b.close()
