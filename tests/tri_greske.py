import sys, http.server, threading, functools
sys.path.insert(0, '/home/claude/ulov/tests')
import qa_flows as Q
from playwright.sync_api import sync_playwright
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=Q.DOCS); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('localhost', 0), h); Q.BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = Q.T(b)
    it = [i for i in Q.items('buzz', 'm') if i['cat'] == 'jakne'][0]
    c = t.ctx({'prefs': Q.prefs('m')}, w=1660, h=1050); pg = t.page(c, 'i-' + it['id']); pg.wait_for_timeout(800)
    pg.query_selector('[data-act=like]').screenshot(path='/home/claude/qa3/rev/LKoff.png'); pg.query_selector('[data-act=hide]').screenshot(path='/home/claude/qa3/rev/DLoff.png')
    pg.hover('[data-act=like]'); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(120)
    for k, ms in enumerate([0, 250, 900]):
        pg.wait_for_timeout(ms); e = pg.query_selector('[data-act=like]'); e.screenshot(path='/home/claude/qa3/rev/LK%d.png' % k)
        print(pg.evaluate("()=>{var e=document.querySelector('[data-act=like]'),c=getComputedStyle(e);return [e.className,c.backgroundColor,c.backgroundImage.slice(0,80),c.boxShadow.slice(0,80),c.outline,c.color,getComputedStyle(e,'::before').content,getComputedStyle(e,'::after').content, c.animationName, c.transition.slice(0,60)]}"))
    pg.mouse.wheel(0, 420); pg.wait_for_timeout(500); pg.screenshot(path='/home/claude/qa3/rev/SCR.png')
    print('preklapanje slike i slicnih:', pg.evaluate("()=>{var a=document.querySelector('.item .ph').getBoundingClientRect(),b=document.querySelector('.simwide').getBoundingClientRect(),e=document.elementFromPoint(a.left+40,Math.min(a.bottom-10,innerHeight-10));return [Math.round(a.bottom),Math.round(b.top),e&&(e.closest('.simwide')?'gore je simwide':'gore je slika')]}"))
    t.nav(pg, 'wardrobe'); pg.wait_for_timeout(2500); f = pg.query_selector('.wfg'); bx = f.bounding_box()
    pg.mouse.move(bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2); pg.mouse.down(); pg.mouse.move(bx['x'] + bx['width'] / 2 + 90, bx['y'] + bx['height'] / 2, steps=8); pg.wait_for_timeout(300); f.screenshot(path='/home/claude/qa3/rev/WF1.png'); pg.mouse.move(bx['x'] + bx['width'] / 2 + 170, bx['y'] + bx['height'] / 2, steps=8); pg.wait_for_timeout(300); f.screenshot(path='/home/claude/qa3/rev/WF2.png'); pg.mouse.up()
    b.close()
from PIL import Image
ims=[Image.open('/home/claude/qa3/rev/'+n) for n in ['LKoff.png','DLoff.png','LK0.png','WF1.png','WF2.png']]
W=sum(i.size[0] for i in ims)+80; H=max(i.size[1] for i in ims); s=Image.new('RGB',(W,H),(90,90,90)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.size[0]+16
s.save('/home/claude/qa3/rev/BUG.png')
