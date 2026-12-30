import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
def ok(c, m): print('OK  ' if c else 'FAIL', m)
with sync_playwright() as p:
    b = p.chromium.launch(); t = Q.T(b)
    for w, hh in [(360, 640), (390, 844), (1440, 900)]:
        c = t.ctx({'prefs': Q.prefs('m')}, w=w, h=hh); pg = t.page(c, 'c-jakne'); pg.wait_for_timeout(600)
        r = pg.evaluate("()=>{var b=document.querySelector('.back'),s=b.querySelector('.sbtn'),k=b.querySelector('a.b'),a=document.querySelector('.fbar').getBoundingClientRect(),x=s.getBoundingClientRect(),y=k.getBoundingClientRect(),h=b.querySelector('h1').getBoundingClientRect();return {desno:Math.round(b.getBoundingClientRect().right-x.right),sirina:Math.round(x.width),visina:Math.round(x.height),naslovPreko:h.right>x.left+1,ista_visina:Math.abs((x.top+x.height/2)-(y.top+y.height/2))<1.5,strana:document.documentElement.scrollWidth>document.documentElement.clientWidth+1}}")
        ok(abs(r['desno']) <= 1 and r['sirina'] == 44 and not r['naslovPreko'] and r['ista_visina'] and not r['strana'], '%d lupa u zaglavlju %s' % (w, r))
        pg.click('.sbtn'); pg.wait_for_timeout(800); ok(pg.evaluate("()=>location.hash.replace('#','')==='' && document.activeElement && document.activeElement.id==='q'"), '%d: lupa vodi u polje za pretragu' % w)
        pg.fill('#q', 'majica bez rukava'); pg.wait_for_timeout(800); ok('boja' not in (pg.evaluate("()=>{var e=document.querySelector('.qn');return e?e.textContent:''}")), '%d: "bez rukava" nije boja' % w)
        pg.fill('#q', 'bež džemper'); pg.wait_for_timeout(800); ok('bež' in (pg.evaluate("()=>{var e=document.querySelector('.qn');return e?e.textContent:''}")), '%d: "bež" jeste boja' % w)
        pg.fill('#q', 'bela košulja'); pg.wait_for_timeout(800); ok(not pg.evaluate("()=>{var q=document.querySelector('.qn');return q.scrollWidth>q.clientWidth+1||q.getBoundingClientRect().right>innerWidth}"), '%d: napomena staje' % w)
        if w == 390: pg.screenshot(path='/home/claude/qa3/rev/SB.png')
        ok(not pg.errs, '%d bez gresaka %s' % (w, pg.errs[:1]))
    b.close()
