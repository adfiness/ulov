import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(); t = Q.T(b); c = t.ctx({'prefs': Q.prefs('m')}); pg = t.page(c, '')
    for q in ['adiddas', 'najk patike', 'patkie', 'jakan', 'njubalans', 'dukserca', 'crna jakna', 'crvena kosulja', 'ljubicasta kapa', 'nike patike 43', 'xyzqwk', 'pumma duks', 'konvers', 'jakna', 'tomi hilfiger', 'ranac', 'air max 90']:
        import time; t0 = time.time()
        pg.fill('#q', q); pg.wait_for_timeout(900)
        n = pg.evaluate("()=>{var e=document.querySelector('.sec .mute');return e?e.textContent:''}"); qn = pg.evaluate("()=>{var e=document.querySelector('.qn');return e?e.textContent:''}")
        em = pg.evaluate("()=>{var e=document.querySelector('.empty');return e?e.innerText.replace(/\\n/g,' | ').slice(0,150):''}")
        first = pg.evaluate("()=>[].slice.call(document.querySelectorAll('.card .nm')).slice(0,2).map(e=>e.textContent.slice(0,28)).join(' ; ')")
        print('%-18s %-13s %s %s%s' % (q, n, qn[:95], em, (' [' + first + ']') if first else ''))
    print('greske:', pg.errs)
    b.close()
