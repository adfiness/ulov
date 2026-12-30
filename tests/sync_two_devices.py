# dva uredjaja na istom nalogu: stanje uredjaja se menja zamenom localStorage (oblak qa.cloud ostaje)
import sys, json
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
SNAP = "()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('qa.cloud')!==0)o[k]=localStorage.getItem(k);}return o}"
LOAD = "o=>{var c=localStorage.getItem('qa.cloud');localStorage.clear();if(c!=null)localStorage.setItem('qa.cloud',c);for(var k in o)localStorage.setItem(k,o[k]);}"
def swap(pg, cur, nxt, dev):
    dev[cur] = pg.evaluate(SNAP); pg.evaluate(LOAD, dev[nxt]); pg.reload(); pg.wait_for_timeout(2600)
def cloud(pg): return pg.evaluate("JSON.parse(localStorage.getItem('qa.cloud')).profiles['u-a@b.rs']")
with sync_playwright() as p:
    import http.server, threading, functools
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = p.chromium.launch(); t = Q.T(b)
    its = [i for i in Q.items('reserved', 'm') if 'S' in i['sizes']][:5]; X, Y, Z, W = [i['id'] for i in its[:4]]
    sv = lambda *a: {i['id']: dict(i, store='reserved', profile='m', group='top') for i in its if i['id'] in a}
    c = t.ctx({'prefs': Q.prefs('m'), 'saved': sv(X, Y)}); pg = t.page(c, 'account')
    pg.fill('#email', 'a@b.rs'); pg.fill('#pass', 'test-lozinka-1'); pg.click('[data-act=login]'); Q.wait_text(pg, 'PRIJAVLJEN'); pg.wait_for_timeout(2500)
    dev = {'A': pg.evaluate(SNAP)}; dev['B'] = dict(dev['A'])
    res = []
    def ok(c, m): res.append((bool(c), m)); print('OK  ' if c else 'FAIL', m)
    ok(set(cloud(pg)['saved']) == {X, Y}, 'pocetak: nalog ima X i Y')
    # A brise X
    pg.evaluate("id=>{var s=JSON.parse(localStorage.getItem('ulov.saved'));}", X)
    t.nav(pg, 'saved'); pg.click('[data-act=save][data-id="%s"]' % X); pg.wait_for_timeout(4200)
    ok(set(cloud(pg)['saved']) == {Y}, 'A obrisao X, nalog ima samo Y')
    def tgt(id, v): t.nav(pg, 'i-' + id); pg.fill('#tgt', str(v)); pg.dispatch_event('#tgt', 'change'); pg.wait_for_timeout(4200)
    tgt(Y, 777); ok(cloud(pg)['watch'].get(Y) == 777, 'A: ciljna cena na Y je na nalogu')
    # B (staro stanje: X i Y, bez ciljne cene) se otvara
    swap(pg, 'A', 'B', dev)
    ok(set(Q.ls(pg, 'saved')) == {Y}, 'B posle otvaranja: X obrisan na A ne vraca se (%s)' % len(Q.ls(pg, 'saved')))
    ok(set(cloud(pg)['saved']) == {Y}, 'nalog i dalje bez X')
    ok(Q.ls(pg, 'watch').get(Y) == 777, 'B je dobio ciljnu cenu sa A')
    # B ostaje otvoren; "drugi uredjaj" u medjuvremenu menja nalog: brise Y iz sacuvanog i dodaje ciljnu cenu na W
    pg.evaluate("""a=>{var c=JSON.parse(localStorage.getItem('qa.cloud')),r=c.profiles['u-a@b.rs'],n=Date.now();delete r.saved[a[0]];r.watch[a[1]]=555;r.prefs.tb=r.prefs.tb||{};r.prefs.tb['s:'+a[0]]=n;r.updated_at=new Date(n).toISOString();localStorage.setItem('qa.cloud',JSON.stringify(c));}""", [Y, W])
    t.nav(pg, 'i-' + Z); pg.click('[data-act=save][data-id="%s"]' % Z); pg.wait_for_timeout(5200)
    cl = cloud(pg)
    ok(set(Q.ls(pg, 'saved')) == {Z}, 'B: nevezana izmena, Y obrisan drugde nestaje, novi Z ostaje (%s)' % sorted(Q.ls(pg, 'saved')))
    ok(set(cl['saved']) == {Z}, 'nalog: samo Z')
    ok(cl['watch'].get(W) == 555 and cl['watch'].get(Y) == 777, 'nalog: ciljna cena sa drugog uredjaja nije pregazena (%s)' % cl['watch'])
    ok(Q.ls(pg, 'watch').get(W) == 555, 'B je dobio ciljnu cenu W')
    # K2: odjava pa prijava drugim nalogom na istom uredjaju
    t.nav(pg, 'account'); pg.click('[data-act=signout]'); pg.wait_for_timeout(2000); t.nav(pg, 'account')
    ok(not Q.ls(pg, 'saved') and not Q.ls(pg, 'watch'), 'posle odjave uredjaj nema sacuvano ni ciljne cene')
    ok(Q.ls(pg, 'prefs')['sizes'] == Q.prefs('m')['sizes'], 'velicine ostaju na uredjaju')
    pg.fill('#email', 'c@d.rs'); pg.fill('#pass', 'test-lozinka-1'); pg.click('[data-act=login]'); pg.wait_for_timeout(3500)
    c2 = pg.evaluate("JSON.parse(localStorage.getItem('qa.cloud')).profiles")
    k2 = [k for k in c2 if k != 'u-a@b.rs']; print('  nalozi:', list(c2))
    ok(k2 and not c2[k2[0]].get('saved') and not c2[k2[0]].get('watch'), 'drugi nalog nije dobio podatke prvog')
    ok(set(c2['u-a@b.rs']['saved']) == {Z}, 'prvi nalog netaknut')
    ok(not pg.errs, 'bez gresaka %s' % pg.errs)
    b.close()
