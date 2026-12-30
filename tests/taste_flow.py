import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
from PIL import Image
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
O='/home/claude/qa3/rev/'
def ok(c, m): print('OK  ' if c else 'FAIL', m)
OVER = "()=>{var bad=[],vw=document.documentElement.clientWidth;if(document.documentElement.scrollWidth>vw+1)bad.push('strana ide u stranu');document.querySelectorAll('.three.four .btn,.fyq,.tastefine,.sec h2').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)bad.push('tekst ne staje: '+e.textContent.trim().slice(0,30))});var b=[].slice.call(document.querySelectorAll('.three.four .btn')).map(e=>e.getBoundingClientRect());if(b.length===4){if(Math.abs(b[0].width-b[1].width)>1||Math.abs(b[2].width-b[3].width)>1||Math.abs(b[0].left-b[2].left)>1||Math.abs(b[1].right-b[3].right)>1)bad.push('dugmad nisu poravnata')}return bad}"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = Q.T(b)
    jk = [i for i in Q.items('sportvision', 'm') if i['cat'] == 'jakne' and 'S' in i['sizes']][:3]
    pt = [i for i in Q.items('nsport', 'm') if i['cat'] == 'obuca' and '43' in i['sizes']][:1]
    for w, hh in [(390, 844), (360, 640), (1440, 900)]:
        c = t.ctx({'prefs': Q.prefs('m')}, w=w, h=hh); pg = t.page(c, '')
        ok(pg.evaluate("()=>!/ZA TEBE/.test(document.querySelector('#app').innerText)"), '%d: bez ocena nema reda ZA TEBE' % w)
        t.nav(pg, 'foryou'); ok('JOŠ NEMA PREDLOGA' in Q.txt(pg), '%d: prazna lista ima uputstvo' % w)
        for it in jk[:2] + pt:
            t.nav(pg, 'i-' + it['id']); pg.wait_for_timeout(300); bad = pg.evaluate(OVER); ok(not bad, '%d artikal: %s' % (w, bad))
            pg.click('[data-act=like]'); pg.wait_for_timeout(300)
        ok(pg.evaluate("()=>document.querySelector('[data-act=like]').classList.contains('on')"), '%d: dugme ostaje oznaceno' % w)
        pg.screenshot(path=O + 'T%d_item.png' % w)
        t.nav(pg, 'i-' + jk[2]['id']); pg.click('[data-act=hide]'); pg.wait_for_timeout(600)
        lk = Q.ls(pg, 'prefs').get('lk', {}); ok(sum(1 for v in lk.values() if v['v'] > 0) == 3 and sum(1 for v in lk.values() if v['v'] < 0) == 1, '%d: ocene sacuvane %s' % (w, [(v['v'], v['k'], v['b']) for v in lk.values()]))
        t.nav(pg, ''); pg.wait_for_timeout(700)
        tx = Q.txt(pg); ok('ZA TEBE' in tx and 'jer ti se sviđa' in tx, '%d: red ZA TEBE na pocetnoj' % w); print('   ', [l for l in tx.split('\n') if 'jer ti se' in l][:1])
        bad = pg.evaluate(OVER); ok(not bad, '%d pocetna: %s' % (w, bad))
        e = pg.query_selector('.fyq'); e.scroll_into_view_if_needed(); pg.evaluate("()=>window.scrollBy(0,-120)"); pg.wait_for_timeout(300); pg.screenshot(path=O + 'T%d_home.png' % w)
        t.nav(pg, 'foryou'); pg.wait_for_timeout(600)
        r = pg.evaluate("()=>[].slice.call(document.querySelectorAll('.card')).slice(0,12).map(c=>c.querySelector('.nm').textContent.slice(0,26)+' | '+c.querySelector('.sn').textContent+' | '+c.querySelector('.nq').textContent)")
        ok(len(r) >= 8, '%d: lista ZA TEBE ima %d kartica' % (w, len(r)))
        if w == 390: print('\n'.join('    ' + x for x in r))
        ids = pg.evaluate("()=>[].slice.call(document.querySelectorAll('.card [data-act=save]')).map(b=>b.getAttribute('data-id'))")
        ok(not any(i['id'] in ids for i in jk + pt), '%d: ocenjeni nisu medju predlozima' % w)
        pg.screenshot(path=O + 'T%d_list.png' % w); ok(not pg.errs, '%d bez gresaka %s' % (w, pg.errs[:2]))
    b.close()
