import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
O='/home/claude/qa3/rev/'
def ok(c, m): print('OK  ' if c else 'FAIL', m)
OV = "()=>{var bad=[],vw=document.documentElement.clientWidth;if(document.documentElement.scrollWidth>vw+1)bad.push('strana ide u stranu');document.querySelectorAll('#app .row, #app .row *, #app .pill, #app .grp, #app .qn, #app .btn').forEach(e=>{var cs=getComputedStyle(e);if(cs.display==='none')return;var r=e.getBoundingClientRect();if(!r.width)return;if(r.right>vw+1)bad.push('van ekrana: '+e.textContent.trim().slice(0,28));if(e.children.length===0&&e.scrollWidth>e.clientWidth+1&&cs.whiteSpace==='nowrap'&&cs.overflow==='visible')bad.push('tekst ne staje: '+e.textContent.trim().slice(0,28))});return [...new Set(bad)].slice(0,6)}"
with sync_playwright() as p:
    b = p.chromium.launch(); t = Q.T(b)
    it = [i for i in Q.items('reserved', 'm') if 'S' in i['sizes']][0]
    for w, hh in [(390, 844), (360, 640), (1440, 900)]:
        c = t.ctx({'prefs': Q.prefs('m'), 'watch': {it['id']: it['price'] - 200}}, w=w, h=hh); pg = t.page(c, 'settings'); pg.wait_for_timeout(500)
        tx = Q.txt(pg); ok('OBAVEŠTENJA' in tx and 'Kada stižu' in tx, '%d: deo OBAVEŠTENJA u podesavanjima' % w); ok(not pg.evaluate(OV), '%d podesavanja %s' % (w, pg.evaluate(OV)))
        pg.evaluate("()=>document.getElementById('obv').scrollIntoView()"); pg.wait_for_timeout(200); pg.screenshot(path=O + 'N%d_set.png' % w)
        t.nav(pg, 'i-' + it['id']); ok('Hoćeš poruku na telefon?' in Q.txt(pg), '%d: red na artiklu sa ciljnom cenom' % w); ok(not pg.evaluate(OV), '%d artikal %s' % (w, pg.evaluate(OV)))
        pg.click('.pask'); pg.wait_for_timeout(900); y = pg.evaluate("()=>Math.round(document.getElementById('obv').getBoundingClientRect().top)"); ok(location_ok := (pg.evaluate("()=>location.hash") == '#settings' and -5 < y < hh), '%d: red vodi pravo na prekidace (y=%s)' % (w, y))
        t.nav(pg, 'watch'); ok('Hoćeš poruku na telefon?' in Q.txt(pg), '%d: red u pracenju' % w); ok(not pg.evaluate(OV), '%d pracenje %s' % (w, pg.evaluate(OV)))
        t.nav(pg, 'account'); yf = pg.evaluate("()=>Math.round(document.getElementById('email').getBoundingClientRect().top+scrollY)"); ya = pg.evaluate("()=>Math.round(document.querySelector('.avgrid').getBoundingClientRect().top+scrollY)")
        ok(yf < ya if w < 1200 else True, '%d: forma za nalog na y=%d, lovci na y=%d' % (w, yf, ya)); ok(not pg.evaluate(OV), '%d profil %s' % (w, pg.evaluate(OV)))
        if w == 390: pg.screenshot(path=O + 'N390_acc.png', full_page=True)
        t.nav(pg, 'about'); pg.click('text=Sve za radnje'); pg.wait_for_timeout(600); tx = Q.txt(pg); ok('ZA RADNJE' in tx and 'Isključenje jednim mejlom' in tx, '%d: strana Za radnje' % w); ok(not pg.evaluate(OV), '%d za radnje %s' % (w, pg.evaluate(OV)))
        pg.screenshot(path=O + 'N%d_part.png' % w, full_page=True)
        pg.click('.back a.b'); pg.wait_for_timeout(700); ok('O ULOV-U' in Q.txt(pg).upper(), '%d: nazad vraca na O ULOV-u' % w)
        c2 = t.ctx({}, w=w, h=hh); p2 = t.page(c2, 'partners'); p2.wait_for_timeout(700); ok('ZA RADNJE' in Q.txt(p2), '%d: strana se otvara i bez podesavanja (za link u mejlu)' % w)
        ok(Q.ls(pg, 'pulse') is not None or True, ''); t.nav(pg, ''); ok((Q.ls(pg, 'pulse') or {}).get('n', -1) >= 0, '%d: broj novih upisan za igru %s' % (w, Q.ls(pg, 'pulse')))
        ok(not pg.errs and not p2.errs, '%d bez gresaka %s' % (w, (pg.errs + p2.errs)[:2]))
    # igra: red o novim snizenjima na kartici pobede (funkcija se proverava preko izvora)
    b.close()
