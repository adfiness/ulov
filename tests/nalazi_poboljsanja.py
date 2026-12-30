import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
def ok(c, m): print('OK  ' if c else 'FAIL', m)
CLIP = "sel=>[].slice.call(document.querySelectorAll(sel)).filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.textContent.slice(0,14),e.scrollHeight,e.clientHeight]).filter(x=>x[1]>x[2]+1)"
EQ = "sel=>{var a=[].slice.call(document.querySelectorAll(sel)).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);var w=a.map(r=>Math.round(r.width*2)/2),rows={};a.forEach(r=>{rows[Math.round(r.top)]=(rows[Math.round(r.top)]||0)+1});return {n:a.length,sirine:[...new Set(w)],redovi:Object.values(rows)}}"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = Q.T(b)
    for w, hh in [(390, 844), (1440, 900), (1920, 1080)]:
        c = t.ctx({'prefs': Q.prefs('m'), 'profile': {'nick': 'Šćepan Žđčić', 'avatar': 'lisica'}}, w=w, h=hh); pg = t.page(c, 'account'); pg.wait_for_timeout(900)
        ok(not pg.evaluate(CLIP, '.me .min b'), '%d profil: nadimak sa kvacicama nije secen %s' % (w, pg.evaluate(CLIP, '.me .min b')))
        if w == 390: pg.query_selector('.me').screenshot(path='/home/claude/qa3/rev/K1.png')
        t.nav(pg, 'wardrobe'); pg.wait_for_timeout(1200); ok(not pg.evaluate(CLIP, '.wfi>b'), '%d garderoba: ime nije seceno' % w)
        t.nav(pg, 'game'); pg.wait_for_timeout(600); ok(not pg.evaluate(CLIP, '.ghz b'), '%d igra: ŠUMARAK nije secen %s' % (w, pg.evaluate(CLIP, '.ghz b')))
        if w == 390: pg.query_selector('.ghz').screenshot(path='/home/claude/qa3/rev/K2.png')
        t.nav(pg, 'c-obuca'); pg.wait_for_timeout(600); r = pg.evaluate("()=>{var k=[].slice.call(document.querySelectorAll('.kinds button i')).map(e=>+e.textContent.replace(/\\D/g,''));var tot=+document.querySelector('.back p').textContent.replace(/\\s/g,'').match(/\\d+/)[0];return [k,k.reduce((a,b)=>a+b,0),tot]}")
        ok(r[1] == r[2], '%d obuca: zbir vrsta %s = ukupno %s %s' % (w, r[1], r[2], r[0]))
        t.nav(pg, ''); pg.wait_for_timeout(600)
        if w >= 1200:
            a = pg.evaluate(EQ, '.crail a'); ok(len(a['sirine']) == 1 and len(set(a['redovi'])) == 1, '%d traka kategorija: %s' % (w, a))
            a = pg.evaluate(EQ, '.cats .cat'); ok(len(a['sirine']) == 1 and len(set(a['redovi'])) == 1, '%d mreza kategorija: %s' % (w, a))
            ok(not pg.evaluate("()=>[].slice.call(document.querySelectorAll('.crail a')).some(e=>e.scrollWidth>e.clientWidth+1)"), '%d: nazivi u traci staju' % w)
            pg.screenshot(path='/home/claude/qa3/rev/K%d_home.png' % w)
            t.nav(pg, 'settings'); a = pg.evaluate(EQ, '.row>.pick .sz'); ok(len(a['sirine']) == 1, '%d najmanji popust: %s' % (w, a))
            pg.evaluate("()=>{var p=JSON.parse(localStorage.getItem('ulov.prefs'));p.view='b';localStorage.setItem('ulov.prefs',JSON.stringify(p))}"); pg.reload(); pg.wait_for_timeout(1500); ok('Oboje' in pg.inner_text('.nfoot'), '%d: leva traka pise Oboje' % w)
        ok(not pg.errs, '%d bez gresaka %s' % (w, pg.errs[:1]))
    b.close()
