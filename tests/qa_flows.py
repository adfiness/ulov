#!/usr/bin/env python3
"""Provera tokova aplikacije ULOV u headless Chromiumu.
Pokretanje:  python3 tests/qa_flows.py [ime_testa ...]
Servira docs/ lokalno, blokira sve spoljne hostove, nalog ide preko lazne biblioteke tests/sb_stub.js."""
import json, os, re, subprocess, sys, time, traceback, functools, http.server, threading
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); DOCS = os.path.join(HERE, '..', 'docs'); BASE = None
STUB = open(os.path.join(HERE, 'sb_stub.js')).read()
SZ = {'m': {'top': ['S'], 'bottom': ['29'], 'shoes': ['43']}, 'z': {'top': ['XS', 'S'], 'bottom': ['32', '34'], 'shoes': ['38', '39']}}

def items(st, g): return json.load(open(os.path.join(DOCS, 'data', '%s-%s.json' % (st, g))))['items']
def prefs(g='m', **kw):
    p = {'done': True, 'gender': g, 'sizes': SZ[g], 'storesOff': {}, 'catsOff': {}, 'scOff': {}, 'minOff': 0, 'onlyUlov': False}; p.update(kw); return p
def init_js(ls):
    s = ''.join('localStorage.setItem(%s,%s);' % (json.dumps('ulov.' + k if not k.startswith('!') else k[1:]), json.dumps(json.dumps(v))) for k, v in (ls or {}).items())
    return "if(!sessionStorage.getItem('qa.init')){sessionStorage.setItem('qa.init','1');" + s + "}sessionStorage.setItem('ulov.intro','1');"

class T:
    def __init__(self, browser): self.b = browser; self.ctxs = []
    def ctx(self, ls=None, w=390, h=800, fail=None):
        c = self.b.new_context(viewport={'width': w, 'height': h}, service_workers='block', permissions=['clipboard-read', 'clipboard-write'])
        c.add_init_script(init_js(ls))
        def handle(r):
            u = r.request.url
            if 'localhost' not in u: return r.abort()
            if u.split('?')[0].endswith('vendor/supabase.js'): return r.fulfill(body=STUB, content_type='application/javascript')
            if fail and re.search(fail, u): return r.fulfill(status=404, body='nema')
            return r.continue_()
        c.route('**/*', handle); self.ctxs.append(c); return c
    def page(self, c, route=''):
        pg = c.new_page(); pg.errs = []
        pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
        pg.goto(BASE + '#' + route); self.settle(pg); return pg
    def settle(self, pg, wait=250):
        try: pg.wait_for_function("()=>document.querySelector('#app').children.length>0 && !document.getAnimations().some(a=>a.playState==='running' && a.effect && a.effect.getComputedTiming().iterations!==Infinity)", timeout=8000)
        except Exception: pass
        pg.wait_for_timeout(wait)
    def nav(self, pg, route):
        pg.evaluate("h=>{location.hash=h}", route); self.settle(pg)
    def close(self):
        for c in self.ctxs: c.close()

def ls(pg, k): return pg.evaluate("k=>JSON.parse(localStorage.getItem('ulov.'+k)||'null')", k)
def txt(pg): return pg.inner_text('#app')
def wait_text(pg, s, ms=8000):
    try: pg.wait_for_function("s=>document.getElementById('app').innerText.includes(s)", arg=s, timeout=ms)
    except Exception: pass
def ok(cond, msg):
    if not cond: raise AssertionError(msg)

# ---------- testovi ----------
def test_setup_first_run(t):
    c = t.ctx(); pg = t.page(c)
    ok('PODESI SVOJ ULOV' in txt(pg), 'nov korisnik treba da vidi podesavanje')
    # prvi minut: 1) sta lovis (pravi ulovi iznad izbora, zivi broj na dugmetu zalepljenom za dno), 2) lovac (cela figura); pa pravo na pocetnu
    ok('1 / 2' in txt(pg) and len(pg.query_selector_all('.ob3 .obc')) == 3, 'prvi korak: velicine i tri prava ulova iznad izbora')
    ok(not pg.query_selector('[data-act=finish]') and not pg.query_selector('[data-act=pickst]'), 'KRENI tek na kraju; izbor radnji nije u prvom prolazu')
    b0 = pg.inner_text('.obf .cta'); ok(re.search(r'VIDI [\d ]+ ARTIK', b0), 'dugme treba da nosi zivi broj: %r' % b0)
    pg.click('[data-act=gender][data-id=z]'); t.settle(pg)
    for s in ('top|XS', 'top|S', 'bottom|34', 'shoes|38'): pg.click('button.sz[data-id="%s"]' % s); pg.wait_for_timeout(60)
    b1 = pg.inner_text('.obf .cta'); ok(b1 != b0, 'broj na dugmetu se ne menja sa izborom velicina: %r' % b1)
    f = pg.evaluate("(()=>{const r=document.querySelector('.obf .cta').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()"); ok(f[1] <= f[2] and f[0] > f[2] - 140, 'dugme za dalje mora da bude zalepljeno za dno ekrana: %s' % f)
    pg.click('[data-act=obnext]'); t.settle(pg); ok('2 / 2' in txt(pg) and pg.query_selector('.obst .fig'), 'drugi korak: cela figura lika')
    pg.click('.obav [data-act=avatar][data-id=sova]'); t.settle(pg); ok(ls(pg, 'profile')['avatar'] == 'sova', 'izbor zivotinje se ne pamti')
    pg.click('[data-act=obback]'); t.settle(pg); ok('1 / 2' in txt(pg) and pg.query_selector('button.sz.on[data-id="top|XS"]'), 'NAZAD cuva izabrano')
    pg.click('[data-act=obnext]'); t.settle(pg)
    n = int(re.sub(r'\D', '', pg.inner_text('.obf .cta'))); ok(n > 100, 'dugme na kraju nosi broj artikala u velicini: %s' % n)
    pg.click('[data-act=finish]'); pg.wait_for_timeout(1500)
    ok(not pg.query_selector('#qpop.on') and pg.query_selector('#bud .fig.jump'), 'pocetna posle podesavanja: bez dodatnog bloka iznad artikala, lik samo mahne')
    t.settle(pg); ok(int(pg.inner_text('.hero .stats div:nth-child(3) b')) == n, 'broj na dugmetu (%d) i na pocetnoj se ne slazu' % n)
    ok(pg.query_selector('#bud .fig') and pg.query_selector_all('#bud .dqf').__len__() == 3, 'pocetna posle podesavanja: lik i tri zadatka')
    ok('gost' not in pg.inner_html('.avsq') and ls(pg, 'profile')['avatar'] == 'sova', 'izabrana zivotinja se vidi i bez naloga')
    p = ls(pg, 'prefs'); ok(p['done'] and p['gender'] == 'z' and p['sizes'] == {'top': ['XS', 'S'], 'bottom': ['34'], 'shoes': ['38']}, 'prefs nisu sacuvani: %s' % p)
    ok(pg.query_selector('.hero') is not None, 'pocetna posle podesavanja nema hero')
    pg.reload(); t.settle(pg); ok(pg.query_selector('.hero') is not None, 'posle reload-a opet podesavanje'); ok(not pg.errs, pg.errs)

def test_gender_tap_keeps_sizes(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'settings')
    pg.click('[data-act=gender][data-id=m]'); t.settle(pg)
    ok(ls(pg, 'prefs')['sizes'] == SZ['m'], 'tap na vec izabran pol je obrisao velicine')
    pg.click('[data-act=gender][data-id=z]'); t.settle(pg)
    ok(ls(pg, 'prefs')['sizes'] == {'top': [], 'bottom': [], 'shoes': []}, 'drugi pol krece od praznih velicina')
    pg.click('button.sz[data-id="top|M"]'); t.settle(pg)
    pg.click('[data-act=gender][data-id=m]'); t.settle(pg)
    ok(ls(pg, 'prefs')['sizes'] == SZ['m'], 'povratak na prvi pol treba da vrati njegove velicine')
    pg.click('[data-act=gender][data-id=z]'); t.settle(pg)
    ok(ls(pg, 'prefs')['sizes']['top'] == ['M'], 'velicine drugog pola treba da se pamte'); ok(not pg.errs, pg.errs)

def test_save_and_hide(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'c-majice')
    hid = pg.get_attribute('.card .heart', 'data-id'); pg.click('.card .heart'); t.settle(pg)
    ok(hid in ls(pg, 'saved'), 'srce nije sacuvalo artikal')
    n0 = len(pg.query_selector_all('.card')); second = pg.get_attribute('.card:nth-child(2) .hide', 'data-id')
    pg.click('.card:nth-child(2) .hide'); t.settle(pg)
    ok(second in ls(pg, 'hidden'), 'X nije sakrio artikal'); ok(not pg.query_selector('.card .hide[data-id="%s"]' % second), 'sakriven artikal je i dalje u listi')
    pg.reload(); t.settle(pg); t.nav(pg, 'saved')
    ok(len(pg.query_selector_all('.card')) == 1 and '1 artikala' in txt(pg) or '1 artikal' in txt(pg), 'sacuvano posle reload-a')
    t.nav(pg, 'settings'); ok('1 sakriveno' in txt(pg), 'broj sakrivenih'); pg.click('[data-act=unhide]'); t.settle(pg); ok(ls(pg, 'hidden') == {}, 'VRATI SVE')
    t.nav(pg, 'saved'); pg.click('.card .heart'); t.settle(pg); ok(ls(pg, 'saved') == {} and 'JOŠ NIŠTA' in txt(pg), 'uklanjanje iz sacuvanog')
    ok(pg.query_selector('.emact a[href="#best"]') and len(pg.query_selector_all('.grid.sug .card')) == 4, 'prazno SACUVANO treba da ponudi sledeci korak i cetiri predloga')
    pg.click('.grid.sug .card .heart'); t.settle(pg); ok(len(ls(pg, 'saved')) == 1 and 'JOŠ NIŠTA' not in txt(pg), 'srce na predlogu treba da sacuva artikal'); ok(not pg.errs, pg.errs)

def test_hide_on_saved_removes(t):
    it = items('reserved', 'm')[0]
    c = t.ctx({'prefs': prefs('m'), 'saved': {it['id']: dict(it, store='reserved', profile='m', group='top')}}); pg = t.page(c, 'saved')
    ok(not pg.query_selector('.card .hide'), 'na ekranu SACUVANO dugme X ne radi nista vidljivo, ne treba da postoji')

def test_target_price(t):
    its = [i for i in items('reserved', 'm') if 'S' in i['sizes'] and i['cat'] == 'majice']
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'i-' + its[0]['id'])
    pg.fill('#tgt', str(its[0]['price'] - 200)); pg.dispatch_event('#tgt', 'change'); t.settle(pg)
    ok(ls(pg, 'watch') == {its[0]['id']: its[0]['price'] - 200}, 'ciljna cena nije sacuvana')
    t.nav(pg, 'watch'); ok('JOŠ 200 RSD' in txt(pg), 'pracenje ne prikazuje koliko jos fali')
    t.nav(pg, 'i-' + its[0]['id']); pg.fill('#tgt', ''); pg.dispatch_event('#tgt', 'change'); t.settle(pg); ok(ls(pg, 'watch') == {}, 'brisanje ciljne cene'); ok(not pg.errs, pg.errs)

def test_watch_gone_items_removable(t):
    c = t.ctx({'prefs': prefs('m', sw={'reserved:nema-vise': 1}), 'watch': {'reserved:nema-vise': 1500}}); pg = t.page(c, 'watch')
    ok(len(pg.query_selector_all('[data-act=unwatch]')) == 1, 'ciljna cena za artikal koga vise nema ne vidi se i ne moze da se ukloni')
    pg.click('[data-act=unwatch]'); t.settle(pg); ok(ls(pg, 'watch') == {}, 'uklanjanje ciljne cene')
    ok(len(pg.query_selector_all('[data-act=szwatch]')) == 1, 'cekanje velicine za artikal koga vise nema ne vidi se')
    pg.click('[data-act=szwatch]'); t.settle(pg); ok(not ls(pg, 'prefs').get('sw'), 'uklanjanje cekanja'); ok(not pg.errs, pg.errs)

def test_rules(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'watch')
    ok(pg.is_disabled('[data-act=ruleadd]'), 'DODAJ treba da bude iskljuceno dok nista nije izabrano')
    pg.select_option('select[data-r=c]', 'obuca'); t.settle(pg); pg.select_option('select[data-r=m]', '5000'); t.settle(pg)
    pg.click('[data-act=ruleadd]'); t.settle(pg)
    ok(ls(pg, 'prefs')['rules'] == [{'b': '', 'c': 'obuca', 'm': 5000}], 'pravilo nije dodato')
    pg.select_option('select[data-r=c]', 'obuca'); t.settle(pg); pg.select_option('select[data-r=m]', '5000'); t.settle(pg); pg.click('[data-act=ruleadd]'); t.settle(pg)
    ok(len(ls(pg, 'prefs')['rules']) == 1, 'isto pravilo se dodaje dva puta')
    t.nav(pg, 'r-0'); ok('OBUĆA · DO 5 000 RSD' in txt(pg).upper(), 'lista pravila'); prices = pg.eval_on_selector_all('.card .pr', "e=>e.map(x=>parseInt(x.firstChild.textContent.replace(/\\D/g,'')))")
    ok(prices and max(prices) <= 5000, 'pravilo propusta skuplje artikle')
    ok(pg.get_attribute('.back a.b', 'href') == '#watch', 'nazad sa liste pravila treba da vodi na PRACENJE')
    t.nav(pg, 'watch'); pg.click('[data-act=ruledel]'); t.settle(pg); ok(ls(pg, 'prefs')['rules'] == [], 'brisanje pravila'); ok(not pg.errs, pg.errs)

def test_wishlist_link_new_user(t):
    zi = [i for i in items('reserved', 'z') if i.get('img')][:3]; mi = items('reserved', 'm')[:1]
    sv = {i['id']: dict(i, store='reserved', profile='z', group='top') for i in zi}; sv[mi[0]['id']] = dict(mi[0], store='reserved', profile='m', group='top')
    c = t.ctx({'prefs': prefs('z'), 'saved': sv}); pg = t.page(c, 'saved')
    pg.evaluate("navigator.share=undefined"); pg.click('[data-act=sharelist]'); pg.wait_for_timeout(300)
    link = pg.evaluate("navigator.clipboard.readText()"); ok('#w=' in link, 'link liste nije kopiran: %r' % link)
    c2 = t.ctx(); p2 = t.page(c2, link.split('#', 1)[1]); p2.wait_for_timeout(2500); t.settle(p2)
    ok('LISTA ŽELJA' in txt(p2), 'nov korisnik ne vidi listu zelja'); ok(len(p2.query_selector_all('.card')) == 4, 'lista sa artiklima oba pola treba da prikaze sva 4, ima %d' % len(p2.query_selector_all('.card')))
    p2.click('.card a'); t.settle(p2)
    ok('PODESI SVOJ ULOV' not in txt(p2) and p2.query_selector('.item'), 'klik na artikal sa liste zelja nov korisnika baca na podesavanje')
    p2.go_back(); t.settle(p2); p2.click('[data-act=wishsave]'); t.settle(p2); ok(len(ls(p2, 'saved')) == 4, 'SACUVAJ SVE KOD SEBE')
    ok(not p2.errs and not pg.errs, p2.errs + pg.errs)

def test_list_filters_and_sort(t):
    c = t.ctx({'prefs': prefs('m')}, w=1280, h=900); pg = t.page(c, 'c-obuca')
    ok(not pg.query_selector('.fsel.off'), 'iskljuceno polje filtera nosi klasu .off (ista kao znacka popusta)')
    pr = lambda: pg.eval_on_selector_all('.card .pr', "e=>e.map(x=>parseInt(x.firstChild.textContent.replace(/\\D/g,'')))")
    pg.select_option('select[data-f=sort]', 'price'); t.settle(pg); a = pr(); ok(a == sorted(a), 'najniza cena nije poredjana')
    pg.select_option('select[data-f=sort]', 'priceD'); t.settle(pg); a = pr(); ok(a == sorted(a, reverse=True), 'najvisa cena nije poredjana')
    pg.select_option('select[data-f=sort]', 'off'); t.settle(pg); o = pg.eval_on_selector_all('.card .off', "e=>e.map(x=>parseInt(x.textContent.replace(/\\D/g,'')))"); ok(o == sorted(o, reverse=True), 'najveci popust nije poredjan')
    pg.click('[data-act=fopen]'); t.settle(pg); pg.click('#fsheet [data-act=fset][data-id="max|3000"]'); pg.click('#fsheet [data-act=fapply]'); t.settle(pg); ok(max(pr()) <= 3000, 'CENA DO ne radi')
    pg.click('[data-act=fopen]'); t.settle(pg); pg.click('#fsheet [data-act=fset][data-id="store|deichmann"]'); want = int(re.search(r'\d+', pg.inner_text('#fsheet .cta')).group(0)); pg.click('#fsheet [data-act=fapply]'); t.settle(pg); ok(not pg.evaluate("document.documentElement.classList.contains('fs-lock')"), 'ploca filtera je ostala otvorena'); st = set(pg.eval_on_selector_all('.card .sn', "e=>e.map(x=>x.textContent)")); ok(st == {'DEICHMANN'}, 'filter radnje: %s' % st)
    n = int(re.search(r'(\d+) artik', txt(pg)).group(1)); ok(n == want, 'dugme PRIKAZI (%d) i naslov (%d) se ne slazu' % (want, n)); cards = len(pg.query_selector_all('.card')); more = sum(int(x) for x in pg.eval_on_selector_all('.card .nq .mute', "e=>e.map(x=>parseInt(x.textContent.replace(/\\D/g,'')))"))
    ok(n == cards or cards == 120, 'broj u naslovu (%d) ne odgovara karticama (%d + %d boja)' % (n, cards, more))
    ok(not pg.errs, pg.errs)

def test_new_route_sort_works(t):
    c = t.ctx({'prefs': prefs('m'), 'lastVisit': 1}, w=1280, h=900); pg = t.page(c, 'new')
    ok(len(pg.query_selector_all('.card')) > 3, 'NOVO je prazno')
    pg.select_option('select[data-f=sort]', 'price'); t.settle(pg)
    ok(pg.eval_on_selector('select[data-f=sort]', 'e=>e.value') == 'price', 'na ekranu NOVO poredak se sam vraca na staro')
    a = pg.eval_on_selector_all('.card .pr', "e=>e.map(x=>parseInt(x.firstChild.textContent.replace(/\\D/g,'')))"); ok(a == sorted(a), 'NOVO nije poredjano po ceni')
    t.nav(pg, 'c-majice'); ok(len(pg.query_selector_all('.card')) > 3, 'posle NOVO kategorija je prazna'); ok(not pg.errs, pg.errs)

def test_more_button(t):
    c = t.ctx({'prefs': prefs('m')}, w=1280, h=900); pg = t.page(c, 'c-majice')
    ok(len(pg.query_selector_all('.card')) == 120, 'ocekivano prvih 120')
    ok(pg.query_selector('[data-act=more]'), 'nema dugmeta PRIKAZI JOS: artikli posle 120. ne mogu da se vide')
    pg.click('[data-act=more]'); t.settle(pg); ok(len(pg.query_selector_all('.card')) == 240, 'PRIKAZI JOS ne dodaje kartice')

def test_search(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c)
    def q(s):
        pg.fill('#q', s); pg.wait_for_timeout(450); t.settle(pg); return [x.lower() for x in pg.eval_on_selector_all('.card .nm', 'e=>e.map(x=>x.textContent)')]
    r = q('jakna'); ok(r and all('jakn' in x for x in r), 'pretraga jakna')
    r2 = q('kapuljacom jakna'); ok(r2 and all('jakn' in x and 'kapulja' in x for x in r2), 'pretraga sa dve reci u drugom redosledu ne nalazi nista')
    ok(q('qqqzzz') == [] and 'NEMA' in txt(pg), 'prazno stanje pretrage')
    q(''); pg.click('.chip[data-id=cropp]'); t.settle(pg); r3 = q('patike')
    st = set(pg.eval_on_selector_all('.card .sn', "e=>e.map(x=>x.textContent.split(' · ')[0])")); ok(len(st) > 1, 'pretraga je precutno ogranicena na radnju izabranu ranije: %s' % st)
    ok(pg.evaluate("document.activeElement.id") == 'q', 'fokus ostaje u polju pretrage'); ok(not pg.errs, pg.errs)

def test_scroll_restored_after_item(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'c-majice')
    pg.evaluate("window.scrollTo(0,2400)"); pg.wait_for_timeout(200); y0 = pg.evaluate("scrollY")
    pg.evaluate("[...document.querySelectorAll('.card .ph>a')].find(a=>a.getBoundingClientRect().top>100).click()"); t.settle(pg)
    ok(pg.query_selector('.item') and pg.evaluate("scrollY") == 0, 'artikal treba da se otvori od vrha')
    pg.click('.item .bk'); t.settle(pg)
    ok(abs(pg.evaluate("scrollY") - y0) < 5, 'povratak sa artikla vraca listu na vrh (bilo %d, sada %d)' % (y0, pg.evaluate("scrollY")))

def test_item_direct_open_back(t):
    it = [i for i in items('reserved', 'm') if 'S' in i['sizes']][0]
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'i-' + it['id'])
    pg.click('.item .bk'); t.settle(pg)
    ok(not pg.query_selector('.item') and pg.query_selector('.hero'), 'strelica nazad na direktno otvorenom artiklu ne radi nista')

def test_item_other_gender_direct(t):
    it = items('mohito', 'z')[0]
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'i-' + it['id']); 
    try: pg.wait_for_selector('.item', timeout=10000)
    except Exception: pass
    ok(pg.query_selector('.item') and 'NEMA GA' not in txt(pg), 'artikal drugog pola otvoren linkom prikazuje se kao da ne postoji')

def test_bad_hash_no_crash(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'c-%E0%A4%A')
    ok(pg.query_selector('#app').inner_html() != '', 'pokvaren znak u adresi ostavlja prazan ekran'); ok(not pg.errs, pg.errs)
    pg = t.page(c, 'i-nema:123'); ok('NEMA GA' in txt(pg), 'nepoznat artikal')
    pg = t.page(c, 'c-<img src=x onerror=window.xss=1>'); ok(not pg.evaluate('window.xss'), 'XSS kroz adresu')

def test_export_import(t):
    zi = items('reserved', 'z')[:2]
    sv = {i['id']: dict(i, store='reserved', profile='z', group='top') for i in zi}
    c = t.ctx({'prefs': prefs('z', minOff=30), 'saved': sv, 'watch': {zi[0]['id']: 999}, 'hidden': {zi[1]['id']: 1}}); pg = t.page(c, 'settings')
    pg.click('[data-act=export]'); pg.wait_for_timeout(300); code = pg.evaluate("navigator.clipboard.readText()"); ok(len(code) > 50, 'kod profila nije kopiran')
    c2 = t.ctx({'prefs': prefs('m')}); p2 = t.page(c2, 'settings'); p2.fill('#imp', code); p2.click('[data-act=import]'); p2.wait_for_timeout(2500); t.settle(p2)
    p = ls(p2, 'prefs'); ok(p['gender'] == 'z' and p['minOff'] == 30 and p['sizes'] == SZ['z'], 'prefs posle ucitavanja')
    ok(ls(p2, 'watch') == {zi[0]['id']: 999} and ls(p2, 'hidden') == {zi[1]['id']: 1}, 'pracenje i sakriveno posle ucitavanja')
    ok(set(ls(p2, 'saved')) == set(sv), 'sacuvani artikli drugog pola se gube pri ucitavanju profila: %s' % list(ls(p2, 'saved')))
    # stari kod bez novijih polja ne sme da srusi aplikaciju
    old = p2.evaluate("btoa(JSON.stringify({p:{done:true,gender:'m',sizes:{top:['S']}},s:[],w:{},h:[]}))")
    t.nav(p2, 'settings'); p2.fill('#imp', old); p2.click('[data-act=import]'); p2.wait_for_timeout(700); t.nav(p2, ''); 
    ok(p2.query_selector('.hero') and not p2.errs, 'stari kod profila rusi aplikaciju: %s' % p2.errs)
    t.nav(p2, 'settings'); p2.fill('#imp', 'nije-kod'); p2.click('[data-act=import]'); p2.wait_for_timeout(200); ok('Kod nije ispravan' in p2.inner_text('#toast'), 'poruka za los kod')

def test_data_failure_states(t):
    c = t.ctx({'prefs': prefs('m')}, fail=r'data/index\.json'); pg = t.page(c)
    ok('Podaci nisu učitani' in txt(pg), 'nema poruke kad index ne moze da se ucita'); ok('Prva provera cena stiže' not in txt(pg), 'pogresna poruka "prva provera stize" kad je greska u mrezi')
    ok(pg.query_selector('[data-act=reload]'), 'nema dugmeta za ponovni pokusaj')
    for r in ('saved', 'watch', 'settings', 'stores', 'status', 'game', 'account', 'c-majice', 'best', 'new'): t.nav(pg, r)
    ok(not pg.errs, 'JS greske bez podataka: %s' % pg.errs)
    c = t.ctx({}, fail=r'data/index\.json'); pg = t.page(c); ok('Podaci nisu učitani' in txt(pg), 'podesavanje bez podataka ne kaze da podaci nisu ucitani')
    c = t.ctx({'prefs': prefs('m')}, fail=r'data/(reserved|cropp)-m\.json'); pg = t.page(c)
    ok(pg.query_selector('.hero') and 'nisu učitane' in txt(pg), 'kad deo radnji ne moze da se ucita, korisnik to ne vidi'); ok(not pg.errs, pg.errs)

def test_account_sync(t):
    its = [i for i in items('reserved', 'm') if 'S' in i['sizes']][:4]
    cloudrow = {'id': 'u-a@b.rs', 'nick': 'Stari', 'avatar': 'vuk', 'updated_at': '2026-01-01T00:00:00Z', 'saved': {its[0]['id']: dict(its[0], store='reserved', profile='m')},
                'watch': {its[1]['id']: 500}, 'prefs': {'p': prefs('m', minOff=40), 'h': [its[2]['id']], 'g': {'best': 5, 'xp': 0, 'days': 3}}}
    # drugi uredjaj: gost je vec prosao podesavanje i nesto sacuvao, pa se prijavi
    c = t.ctx({'prefs': prefs('m'), 'saved': {its[3]['id']: dict(its[3], store='reserved', profile='m', group='top')}, 'watch': {its[3]['id']: 700}, 'mod': 1798000000000, '!qa.cloud': {'profiles': {'u-a@b.rs': cloudrow}}})
    pg = t.page(c, 'account')
    ok('BEZ NALOGA' in txt(pg), 'gost')
    pg.fill('#email', 'a@b.rs'); pg.fill('#pass', 'pogresna-lozinka'); pg.click('[data-act=login]'); wait_text(pg, 'nisu tačni'); ok('nisu tačni' in txt(pg), 'poruka za pogresnu lozinku')
    pg.fill('#pass', 'test-lozinka-1'); pg.click('[data-act=login]'); wait_text(pg, 'PRIJAVLJEN'); pg.wait_for_timeout(1200); t.settle(pg)
    ok('PRIJAVLJEN' in txt(pg), 'prijava nije prosla: %s' % txt(pg)[:200])
    ok(set(ls(pg, 'saved')) == {its[0]['id'], its[3]['id']}, 'sacuvano se spaja sa nalogom')
    w = ls(pg, 'watch'); ok(w.get(its[1]['id']) == 500 and w.get(its[3]['id']) == 700, 'ciljne cene sa naloga se gube pri prvoj prijavi na uredjaju gde je gost vec nesto pratio: %s' % w)
    ok(its[2]['id'] in ls(pg, 'hidden'), 'sakriveno sa naloga se gubi pri prvoj prijavi')
    cl = pg.evaluate("JSON.parse(localStorage.getItem('qa.cloud')).profiles['u-a@b.rs']")
    ok(cl['watch'].get(its[1]['id']) == 500 and its[0]['id'] in cl['saved'] and its[3]['id'] in cl['saved'], 'stanje na nalogu posle prijave je osiromaseno: %s' % cl['watch'])
    ok(ls(pg, 'prefs')['minOff'] == 40, 'pri prvoj prijavi na uredjaju treba da vaze podesavanja sa naloga')
    t.nav(pg, 'account'); pg.click('[data-act=signout]'); pg.wait_for_timeout(500); t.settle(pg); ok('BEZ NALOGA' in txt(pg), 'odjava'); ok(ls(pg, 'saved'), 'podaci ostaju na uredjaju posle odjave'); ok(not pg.errs, pg.errs)

def test_login_reads_autofilled_email(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'account')
    pg.evaluate("document.getElementById('email').value='x@y.rs';document.getElementById('pass').value='test-lozinka-1'")   # kao menadzer lozinki: bez input dogadjaja
    pg.click('[data-act=login]'); wait_text(pg, 'PRIJAVLJEN'); t.settle(pg)
    ok('Upiši ispravan mejl' not in txt(pg) and 'PRIJAVLJEN' in txt(pg), 'mejl koji upise menadzer lozinki se ne cita')

def test_newness_survives_reload(t):
    c = t.ctx({'prefs': prefs('m'), 'lastVisit': 1798549102272 - 3600e3 * 5}); pg = t.page(c)
    a = pg.inner_text('.hero .t'); ok('NOV' in a, 'ocekivana nova snizenja: %s' % a)
    pg.reload(); t.settle(pg); b = pg.inner_text('.hero .t'); ok('NOV' in b, 'posle osvezavanja stranice "novo" nestaje (bilo: %s, sada: %s)' % (a.replace('\n', ' '), b.replace('\n', ' ')))

def test_back_links(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'status'); ok(pg.get_attribute('.back a.b', 'href') == '#settings', 'nazad sa STANJE RADNJI treba na podesavanja')
    t.nav(pg, 'stores'); ok(pg.get_attribute('.back a.b', 'href') == '#settings', 'nazad sa MOJE RADNJE treba na podesavanja')

def test_stores_toggle(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'stores')
    pg.click('.tg[data-act=storetog][data-id=reserved]'); t.settle(pg); ok(ls(pg, 'prefs')['storesOff'] == {'reserved': 1}, 'iskljucivanje radnje')
    t.nav(pg, ''); ok(not pg.query_selector('.chip[data-id=reserved]'), 'iskljucena radnja je i dalje u trakama'); t.nav(pg, 'c-majice'); ok('RESERVED' not in set(pg.eval_on_selector_all('.card .sn', "e=>e.map(x=>x.textContent)")), 'artikli iskljucene radnje')
    t.nav(pg, 'stores'); pg.click('.spick[data-id=cropp]'); t.settle(pg); pg.click('.sdet.m [data-act=scnone]'); t.settle(pg); ok(len(ls(pg, 'prefs')['scOff']['cropp']) > 3, 'iskljuci sve kategorije')
    pg.click('.sdet.m [data-act=scall]'); t.settle(pg); ok('cropp' not in ls(pg, 'prefs')['scOff'], 'ukljuci sve'); ok(not pg.errs, pg.errs)

def test_brand_names(t):
    c = t.ctx({'prefs': prefs('m')}, w=1280, h=900); pg = t.page(c, 'c-obuca')
    pg.click('[data-act=fopen]'); t.settle(pg); b = pg.eval_on_selector_all('#fsheet select[data-f=brand] option', "e=>e.map(x=>x.value)")
    ok('NEW BALANCE' in b and 'NEW' not in b and 'UNDER' not in b and 'THE' not in b, 'brendovi od dve reci su preseceni na prvu rec: %s' % [x for x in b if x in ('NEW', 'UNDER', 'THE', 'SERGIO')])

def test_display_prefs(t):
    c = t.ctx({'prefs': prefs('m')}, w=1280, h=900); pg = t.page(c, 'settings')
    pg.click('[data-act=minoff][data-id="50"]'); t.settle(pg); ok(ls(pg, 'prefs')['minOff'] == 50, 'najmanji popust')
    t.nav(pg, 'c-majice'); o = pg.eval_on_selector_all('.card .off', "e=>e.map(x=>parseInt(x.textContent.replace(/\\D/g,'')))"); ok(o and min(o) >= 50, 'najmanji popust ne filtrira listu: %s' % o[:5])
    t.nav(pg, 'settings'); pg.click('[data-act=onlyulov]'); t.settle(pg); ok(ls(pg, 'prefs')['onlyUlov'] is True, 'samo dobri ulovi')
    pg.click('[data-act=weekly]'); t.settle(pg); ok(ls(pg, 'prefs')['weekly'] is False, 'nedeljni pregled')
    pg.click('[data-act=cattog][data-id=majice]'); t.settle(pg); t.nav(pg, ''); ok(not pg.query_selector('a.cat[href="#c-majice"]'), 'iskljucena kategorija je i dalje na pocetnoj'); ok(not pg.errs, pg.errs)

def wpick(t, pg, iid):
    tab = pg.evaluate("(id)=>{const W=window.ULOV_WEAR,i=W.BY[id];return i[5]?'earn':(W.HEADSLOTS.indexOf(i[1])>=0?'head':'body')}", iid)
    if not pg.query_selector('.wtabs button.on[data-id=%s]' % tab): pg.click('[data-act=wtab][data-id=%s]' % tab); t.settle(pg)
    pg.click('.wdi[data-id=%s]' % iid)


def test_wardrobe(t):
    c = t.ctx({'prefs': prefs('m')}, w=390, h=844); pg = t.page(c, 'wardrobe')
    exp = pg.evaluate("(()=>{const W=window.ULOV_WEAR,f=i=>!(i[6]&&i[6].only&&i[6].only!=='m'),H=W.HEADSLOTS;return [W.ITEMS.filter(i=>f(i)&&!i[5]&&H.indexOf(i[1])<0).length,W.ITEMS.filter(i=>f(i)&&!i[5]&&H.indexOf(i[1])>=0).length,W.EARN.filter(f).length]})()")
    got = [len(pg.query_selector_all('.wdi'))]; pg.click('[data-act=wtab][data-id=head]'); t.settle(pg); got.append(len(pg.query_selector_all('.wdi'))); pg.click('[data-act=wtab][data-id=earn]'); t.settle(pg); got.append(len(pg.query_selector_all('.wdg')[0].query_selector_all('.wdi'))); locked = len(pg.query_selector_all('.wdg')[0].query_selector_all('.wdi.lock'))
    ok('GARDEROBA' in txt(pg) and got == exp and locked == exp[2] and all(n % 4 == 0 for n in exp), 'garderoba: plocice po jezicku %s, ocekivano %s (puni redovi od 4), zakljucanih %s' % (got, exp, locked))
    pg.click('[data-act=wtab][data-id=head]'); t.settle(pg)
    wpick(t, pg, 'hat_kapa'); t.settle(pg); ok('NAPRAVI NALOG' in pg.inner_text('.wfi .cta'), 'gost treba da dobije poziv na nalog, ne kupovinu')
    wpick(t, pg, 'hat_vrh'); t.settle(pg); ok('OSVAJA SE: ZONA 8' in txt(pg), 'osvojiv komad ne sme da ima kupovinu: %s' % pg.inner_text('.wfi .cta'))
    t.nav(pg, 'account'); pg.fill('#email', 'g@g.rs'); pg.fill('#pass', 'test-lozinka-1'); pg.click('[data-act=signup]'); wait_text(pg, 'PRIJAVLJEN'); pg.wait_for_timeout(800); t.settle(pg)
    t.nav(pg, 'wardrobe'); wpick(t, pg, 'hat_kruna'); t.settle(pg); ok('FALI' in txt(pg), 'skup komad: treba da pise koliko poena fali')
    wpick(t, pg, 'bdg_zvezda'); t.settle(pg); ok('KUPI ZA 50 POENA' in txt(pg), 'dugme za kupovinu: %s' % pg.inner_text('.wfi .cta'))
    pg.click('[data-act=wbuy]'); pg.wait_for_timeout(1500)
    ok(ls(pg, 'own') == ['bdg_zvezda'] and ls(pg, 'wallet')['points'] == 60, 'kupovina: %s %s' % (ls(pg, 'own'), ls(pg, 'wallet')))
    ok(pg.query_selector('#rw.on') and 'Zvezda' in pg.inner_text('#rw'), 'posle kupovine nema prikaza nagrade')
    pg.click('#rw [data-act=rwwear]'); t.settle(pg); ok(not pg.query_selector('#rw') and ls(pg, 'prefs')['wear'] == {'bdg': 'bdg_zvezda'}, 'OBUCI iz prikaza nagrade: %s' % ls(pg, 'prefs').get('wear'))
    ok('rpc:set_look' in pg.evaluate('window.__sbCalls'), 'izgled nije objavljen za rang listu')
    ok(pg.inner_text('.wdi[data-id=bdg_zvezda] small') == 'NOSIŠ' and 'SKINI' in pg.inner_text('.wfi .cta'), 'kupljen komad treba da bude obucen')
    pg.click('[data-act=wtoggle]'); t.settle(pg); ok(ls(pg, 'prefs')['wear'] == {} and pg.inner_text('.wdi[data-id=bdg_zvezda] small') == 'IMAŠ', 'skidanje komada')
    wpick(t, pg, 'hat_kapa'); t.settle(pg); ok('FALI 90' in txt(pg), 'posle kupovine fali 90 za kapu: %s' % pg.inner_text('.wfi .cta'))
    # komad osvojen u igri: server ga vrati pri sledecem dolasku i portal ga pokaze
    pg.evaluate("(()=>{const c=JSON.parse(localStorage.getItem('qa.cloud'));c.gift=['hat_sumarak'];localStorage.setItem('qa.cloud',JSON.stringify(c));localStorage.setItem('ulov.rwq',JSON.stringify(['hat_sumarak']))})()")
    pg.reload(); pg.wait_for_timeout(2500); t.settle(pg)
    ok(pg.query_selector('#rw.on') and 'Venac' in pg.inner_text('#rw') and 'OSVOJEN' in pg.inner_text('#rw'), 'osvojen komad nije prikazan')
    pg.click('#rw [data-act=rwclose]'); pg.wait_for_timeout(300); ok('hat_sumarak' in ls(pg, 'own'), 'osvojen komad nije u garderobi: %s' % ls(pg, 'own'))
    ok(not pg.errs, pg.errs)

def test_pack(t):
    c = t.ctx({'prefs': prefs('m')}, w=390, h=844); pg = t.page(c, 'pack')
    ok('GRUPA OD 2 DO 5' in txt(pg) and 'NAPRAVI NALOG' in txt(pg), 'gost treba da vidi objasnjenje i poziv na nalog')
    t.nav(pg, 'account'); pg.fill('#email', 'p@p.rs'); pg.fill('#pass', 'test-lozinka-1'); pg.click('[data-act=signup]'); wait_text(pg, 'PRIJAVLJEN'); pg.wait_for_timeout(800); t.settle(pg)
    t.nav(pg, 'pack'); wait_text(pg, 'NAPRAVI ČOPOR'); ok(pg.query_selector('#pkname') and pg.query_selector('#pkcode'), 'bez copora: forma za pravljenje i ulazak')
    pg.fill('#pkcode', 'aaaaaa'); pg.click('[data-act=pkjoin]'); wait_text(pg, 'Ne postoji'); ok('Ne postoji čopor sa tim kodom' in txt(pg), 'pogresan kod treba da kaze zasto')
    pg.fill('#pkname', 'Dva vuka'); pg.click('[data-act=pkcreate]'); wait_text(pg, 'KOD ZA POZIV'); t.settle(pg)
    ok('Dva vuka' in txt(pg) and 'K7M2QX' in txt(pg) and len(pg.query_selector_all('.pk-m')) == 5 and len(pg.query_selector_all('.pk-m.free')) == 3, 'copor: clanovi i slobodna mesta')
    ok('rpc:pack_touch' in pg.evaluate('window.__sbCalls'), 'dolazak u copor nije zabelezen')
    pg.click('[data-act=pkleave]'); t.settle(pg); ok('POTVRDI' in txt(pg), 'izlazak trazi potvrdu'); pg.click('[data-act=pkleave]'); wait_text(pg, 'NAPRAVI ČOPOR'); ok(pg.query_selector('#pkname'), 'posle izlaska opet forma')
    pg.evaluate("location.hash='#p=k7m2qx'"); wait_text(pg, 'POZVAN SI U ČOPOR'); wait_text(pg, 'ima mesta'); t.settle(pg); ok('Lovci na patike' in pg.inner_text('.pk-inv') and '2 člana' in pg.inner_text('.pk-inv'), 'poziv treba da pokaze ime i broj clanova: %s' % pg.inner_text('.pk-inv'))
    pg.click('.pk-inv [data-act=pkjoin]'); wait_text(pg, 'KOD ZA POZIV'); ok('Lovci na patike' in txt(pg), 'ulazak kodom')
    t.nav(pg, 'game'); ok('ZIMSKA SEZONA' in txt(pg) and pg.query_selector('.pk-link'), 'ekran IGRA: sezona i ulaz u copor')
    ok(not pg.errs, pg.errs)

def test_pack_invite_new_visitor(t):
    c = t.ctx(); pg = t.page(c, 'p=K7M2QX'); wait_text(pg, 'POZVAN SI U ČOPOR'); wait_text(pg, 'ima mesta')
    ok('Lovci na patike' in txt(pg) and 'NAPRAVI NALOG I UĐI' in txt(pg) and 'PODESI SVOJ ULOV' not in txt(pg), 'nov posetilac sa linkom poziva treba da vidi poziv, ne podesavanje')
    ok(not pg.errs, pg.errs)

def test_account_profile_edit(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'account')
    pg.fill('#email', 'n@n.rs'); pg.fill('#pass', 'test-lozinka-1'); pg.click('[data-act=signup]'); wait_text(pg, 'PRIJAVLJEN'); t.settle(pg)
    ok('PRIJAVLJEN' in txt(pg), 'pravljenje naloga'); pg.fill('#nick', 'Lovac Na Ulov'); pg.click('.avb[data-id=sova]'); pg.wait_for_timeout(2200)
    cl = pg.evaluate("JSON.parse(localStorage.getItem('qa.cloud')).profiles['u-n@n.rs']"); ok(cl['nick'] == 'Lovac Na Ulov' and cl['avatar'] == 'sova', 'nadimak i avatar nisu stigli na nalog: %s' % [cl['nick'], cl['avatar']])
    ok(cl['prefs']['p']['sizes'] == SZ['m'], 'podesavanja gosta treba da odu na nov nalog')
    pg.reload(); wait_text(pg, 'PRIJAVLJEN'); t.settle(pg); ok('LOVAC NA ULOV' in txt(pg).upper() and 'PRIJAVLJEN' in txt(pg), 'posle reload-a korisnik nije prijavljen'); ok(not pg.errs, pg.errs)

def test_home_category_order(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c)
    cats = pg.eval_on_selector_all('a.cat', "e=>e.map(x=>x.getAttribute('href').slice(3))")
    ok(cats[0] == 'jakne', 'kategorije na pocetnoj: Jakne i kaputi treba da budu prve, a prve su %s (jakne su na mestu %d)' % (cats[0], cats.index('jakne') + 1))

def test_desktop_store_chips_all_visible(t):
    c = t.ctx({'prefs': prefs('m')}, w=1440, h=900); pg = t.page(c)
    r = pg.evaluate("()=>{const W=innerWidth;return [...document.querySelectorAll('.chips .chip')].filter(e=>e.getBoundingClientRect().right>W||e.getBoundingClientRect().right>e.parentElement.getBoundingClientRect().right+1).map(e=>e.textContent)}")
    ok(not r, 'na racunaru radnje izlaze iz trake i ne mogu da se dohvate misem: %s' % r)
    w = pg.evaluate("()=>[...new Set([...document.querySelectorAll('.chips .chip')].map(e=>Math.round(e.getBoundingClientRect().width)))]"); ok(len(w) == 1, 'polja radnji nisu iste sirine: %s' % w)

def test_import_field_full_width(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'settings')
    ok(pg.evaluate("document.getElementById('imp').getBoundingClientRect().width") > 180, 'polje za kod profila je siroko samo 104px')

def test_women_tops_eu_numbers(t):
    its = [i for i in items('mohito', 'z') if i['cat'] in ('jakne', 'majice', 'kosulje', 'haljine', 'dzemperi') and i.get('sizes') and all(re.match(r'^\d\d$', s) for s in i['sizes'])]
    yes = [i for i in its if '36' in i['sizes']][0]; no = [i for i in its if '36' not in i['sizes'] and '34' not in i['sizes']][0]
    c = t.ctx({'prefs': prefs('z')}); pg = t.page(c, 'i-' + yes['id'])
    ok(pg.eval_on_selector_all('.item .sz.on', 'e=>e.map(x=>x.textContent)') and 'proveri tabelu veličina' in txt(pg), 'zenski gornji deo sa brojem 36 ne prepoznaje se kao S')
    ok('Nema tvoje veličine' not in txt(pg), 'pise da nema velicine iako ima 36 (S)')
    t.nav(pg, 'i-' + no['id']); ok('Nema tvoje veličine' in txt(pg), 'artikal bez 34/36 treba da kaze da nema velicine')
    n = pg.evaluate("fetch('data/mohito-z.json').then(r=>r.json()).then(d=>d.items.length)")
    t.nav(pg, ''); pg.click('.chip[data-id=mohito]'); t.settle(pg); shown = int(pg.inner_text('.stats div:nth-child(3) b'))
    ok(shown > 0.45 * n, 'Mohito: u velicini XS/S vidi se samo %d od %d artikala' % (shown, n))

def test_same_model_only_within_category(t):
    jk = [i for i in items('buzz', 'm') if i['name'] == 'NIKE Jakna Club'][0]
    sh = [i for i in items('extrasports', 'z') if i['name'] == 'NIKE Patike Pacific'][0]
    c = t.ctx({'prefs': prefs('m', sizes={'top': [], 'bottom': [], 'shoes': []})}); pg = t.page(c, 'i-' + jk['id'])
    ok('ISTI MODEL U DRUGIM RADNJAMA' not in txt(pg), 'jakna Nike Club se poredi sa duksericom Nike Club iz druge radnje: %r' % txt(pg)[txt(pg).find('ISTI MODEL'):][:160])
    c = t.ctx({'prefs': prefs('z', sizes={'top': [], 'bottom': [], 'shoes': []})}); pg = t.page(c, 'i-' + sh['id'])
    ok('ISTI MODEL U DRUGIM RADNJAMA' in txt(pg) and 'Sport Vision' in txt(pg), 'iste patike u drugoj radnji treba i dalje da se vide')

# ---------- nocni rad: dnevnik lova, dnevni zadaci, lik na pocetnoj, profil ----------
def sv(st, g, it, **kw):
    d = dict(it, store=st, profile=g, group={'obuca': 'shoes'}.get(it['cat'], 'top')); d.update(kw); return d
def shoes(n):
    its = [i for i in items('sportvision', 'm') if i['cat'] == 'obuca' and i.get('old', 0) > i['price'] and '43' in (i.get('sizes') or [])]
    seen = set(); out = []
    for i in its:
        if i['name'] in seen: continue
        seen.add(i['name']); out.append(i)
    return out[:n]

def test_journal(t):
    sh = shoes(6); five = sh[:5]; extra = sh[5]
    saved = {i['id']: sv('sportvision', 'm', i) for i in five}
    c = t.ctx({'prefs': prefs('m'), 'saved': saved, 'watch': {five[0]['id']: five[0]['price'] + 100}}, w=1440, h=900); pg = t.page(c, 'journal')
    tx = txt(pg); ok('DNEVNIK LOVA' in tx, 'ekran dnevnika')
    # sacuvano nije usteda: nista nije potvrdjeno, pa je usteda 0 i nema zvanja za ulov
    b = [x.replace(' ', '') for x in pg.eval_on_selector_all('.sum3 b', 'e=>e.map(x=>x.textContent)')]; ok(b == ['0', '0', '5'], 'usteda/ulovljeno/na nisanu: %s' % b)
    j = ls(pg, 'prefs')['jr']; kinds = sorted(e['k'] for e in j['l']); ok(kinds == ['c', 's', 's', 's', 's', 's'], 'tragovi: %s' % kinds)
    for tid in ('strpljiv', 'nisan'): ok(tid in j['u'], 'zvanje %s treba da bude osvojeno: %s' % (tid, j['u']))
    for tid in ('patike', 'ulov1', 'u50', 'u10k', 'zbirka', 'niz3', 'komplet'): ok(tid not in j['u'], 'zvanje %s ne sme da se osvoji bez potvrdjenog ulova' % tid)
    ok(len(pg.query_selector_all('.ttg .tt')) == 16 and len(pg.query_selector_all('.ttg .tt.got')) == 2, 'mreza zvanja')
    pg.click('.tt.got[data-id=strpljiv]'); t.settle(pg)
    t.nav(pg, 'i-' + five[0]['id']); ok('Cilj dostignut' in txt(pg) and pg.query_selector('.row.ask [data-act=share]'), 'dostignut cilj: poziv da se ulov podeli'); t.nav(pg, 'journal')
    ok('STRPLJIV LOVAC' in pg.inner_text('#nav .nfoot'), 'zvanje se ne vidi pored nadimka u navigaciji')
    t.nav(pg, 'account'); ok('STRPLJIV LOVAC' in pg.inner_text('.pf .pftg'), 'zvanje se ne vidi na profilu')
    # odlazak u radnju: trag + pitanje; tek odgovor DA pravi ulov i ustedu
    t.nav(pg, 'i-' + extra['id']); pg.click('.three [data-act=save]'); t.settle(pg)
    ok(len([e for e in ls(pg, 'prefs')['jr']['l'] if e['k'] == 's']) == 6, 'srce nije ostavilo trag')
    pg.evaluate("document.querySelector('a[data-go]').addEventListener('click', e => e.preventDefault())"); pg.click('a[data-go]'); t.settle(pg)
    j = ls(pg, 'prefs')['jr']; ok(any(e['k'] == 'g' and e['i'] == extra['id'] for e in j['l']) and len(j['u']) == 2 and extra['id'] in j['q'], 'odlazak u radnju: trag i pitanje, bez novog zvanja: %s' % j['u'])
    ok('rpc:kupi_klik' in pg.evaluate('window.__sbCalls || []'), 'klik na KUPI treba da pozove zbirni brojac')
    pg.reload(); t.settle(pg); ok('Jesi li uzeo?' in txt(pg), 'pitanje na artiklu posle povratka')
    t.nav(pg, ''); ok(pg.query_selector('.askc [data-act=jyes]') and 'Jesi li uzeo' in pg.inner_text('.askc') and 'Jesi li uzeo' not in pg.inner_text('#bud'), 'pitanje je kartica sa DA / NE, ne poruka koja prolazi')
    ok(len(pg.query_selector_all('#bud .bch')) <= 3, 'najvise tri poruke ZA TEBE')
    t.nav(pg, 'journal'); ok('OTVORIO SI U RADNJI' in txt(pg) and pg.inner_text('.sum3 .on b') == '0', 'pre potvrde usteda ostaje 0')
    pg.click('[data-act=jyes]'); t.settle(pg)
    want = extra['old'] - extra['price']; got = int(pg.inner_text('.sum3 .on b').replace(' ', '')); ok(got == want, 'usteda %d, treba %d' % (got, want))
    j = ls(pg, 'prefs')['jr']; ok('ulov1' in j['u'] and j['q'] == {} and pg.inner_text('.sum3 div:nth-child(2) b') == '1', 'potvrdjen ulov: %s' % j['u'])
    ends = pg.evaluate("[...document.querySelectorAll('.cols.jr>div')].map(d=>Math.round(d.lastElementChild.getBoundingClientRect().bottom))")
    ok(abs(ends[0] - ends[1]) <= 2, 'kolone dnevnika ne zavrsavaju isto: %s' % ends)
    pg.click('[data-act=jundo]'); t.settle(pg); ok(pg.inner_text('.sum3 .on b') == '0', 'UKLONI vraca ustedu'); ok(not pg.errs, pg.errs)

def test_share_uses_ulov_link(t):
    it = shoes(1)[0]; c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'i-' + it['id'])
    pg.evaluate("navigator.share = undefined"); pg.click('[data-act=share]'); pg.wait_for_timeout(300)
    s = pg.evaluate('navigator.clipboard.readText()'); ok('localhost' in s and '#i-' in s and it['url'] not in s and 'RSD' in s and '%' in s, 'PODELI treba da deli link ULOV-a sa procentom i cenom: %s' % s)
    ok(it['url'].split('?')[0] in pg.get_attribute('a[data-go]', 'href'), 'KUPI i dalje vodi u radnju')

def test_journal_unsave_misclick(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'best')
    pg.click('.card .heart'); t.settle(pg); ok(len(ls(pg, 'prefs')['jr']['l']) == 1, 'trag posle srca')
    pg.click('.card .heart'); t.settle(pg); ok(len(ls(pg, 'prefs')['jr']['l']) == 0 and ls(pg, 'saved') == {}, 'srce skinuto odmah (slucajan tap) treba da obrise i trag')

def test_daily_quests(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c)
    ok([e.get_attribute('href') for e in pg.query_selector_all('#bud .dqf')] and len(pg.query_selector_all('#bud .dqf')) == 3, 'tri zadatka na pocetnoj')
    q = ls(pg, 'prefs')['dq']; ok(q['ids'] == ['vidi', 'sacuvaj', 'nivo'] and q['done'] == {}, 'prvi dan: %s' % q)
    ok(pg.inner_text('#bud .bcnt') == '0/3', 'napredak 0/3')
    t.nav(pg, 'best'); ok(ls(pg, 'prefs')['dq']['done'] == {'vidi': 1}, 'pogledan ulov dana')
    # zadatak ne sme da nacrta listu iznova: ista kartica ostaje u strani
    pg.evaluate("document.querySelector('.card').__qa = 1"); pg.click('.card .heart'); t.settle(pg)
    ok(pg.evaluate("document.querySelector('.card').__qa === 1"), 'srce + zadatak su nacrtali celu listu iznova')
    ok(ls(pg, 'prefs')['dq']['done'] == {'vidi': 1, 'sacuvaj': 1} and 'Sačuvano' in pg.inner_text('#toast'), 'prvo srce treba da kaze sta sacuvano radi: %s' % pg.inner_text('#toast'))
    t.nav(pg, ''); ok(pg.inner_text('#bud .bcnt') == '2/3' and len(pg.query_selector_all('#bud .dqf.done')) == 2, 'traka na pocetnoj posle dva zadatka')
    ok('Novo zvanje' not in pg.inner_text('#bud .bza'), 'srce ne sme da donese zvanje')
    ok('Još jedan zadatak do nagrade' in pg.inner_text('#bud .bza'), 'posle vidjenog zvanja lik govori o zadacima: %r' % pg.inner_text('#bud .bza'))
    t.nav(pg, 'game'); ok('DNEVNI ZADACI · 2 / 3' in txt(pg) and len(pg.query_selector_all('#dqb .dqrow.done')) == 2, 'zadaci na ekranu IGRA')
    # igra upise nov nivo u ulov.m3
    pg.evaluate("localStorage.setItem('ulov.m3', JSON.stringify({lvl:2,stars:{1:3},best:{1:900}}))"); t.nav(pg, ''); t.settle(pg)
    q = ls(pg, 'prefs')['dq']; ok(len(q['done']) == 3 and q['n'] == 1 and q.get('b') == 1, 'sva tri: %s' % q)
    ok(pg.query_selector('#qpop.on') and 'SVA TRI ZADATKA' in pg.inner_text('#qpop') and pg.query_selector('#qpop .fig.jump'), 'dogadjaj za sva tri zadatka')
    pend = ls(pg, 'pend'); ok(pend['total'] == 10 + 5 + 20 + 15, 'gost: poeni koji cekaju %s' % pend)
    pg.reload(); t.settle(pg); ok(pg.inner_text('#bud .bcnt') == '3/3' and ls(pg, 'pend')['total'] == 50, 'posle reload-a ostaje 3/3 i bonus se ne duplira')
    # sutra: novi zadaci, brojac dana ostaje
    pg.evaluate("(()=>{const p=JSON.parse(localStorage.getItem('ulov.prefs'));p.dq.d='2020-01-01';localStorage.setItem('ulov.prefs',JSON.stringify(p))})()"); pg.reload(); t.settle(pg)
    q2 = ls(pg, 'prefs')['dq']; ok(q2['d'] != '2020-01-01' and q2['done'] == {} and q2['n'] == 1 and len(set(q2['ids'])) == 3, 'novi dan: %s' % q2)
    ok(not ({'vidi', 'sacuvaj'} & set(q2['ids'])), 'zadaci se ne ponavljaju iz dana u dan: %s' % q2['ids']); ok(pg.inner_text('#bud .bcnt') == '0/3', 'novi dan krece od 0/3'); ok(not pg.errs, pg.errs)

def test_quest_bonus_account(t):
    for noq in (False, True):
        st = {'prefs': prefs('m'), '!sb-qa-auth-token': {'user': {'id': 'u-q@x.rs', 'email': 'q@x.rs'}}}
        if noq: st['!qa.noquest'] = 1
        c = t.ctx(st); pg = t.page(c); pg.wait_for_timeout(600); t.settle(pg)
        t.nav(pg, 'best'); pg.click('.card .heart'); t.settle(pg)
        pg.evaluate("localStorage.setItem('ulov.m3', JSON.stringify({lvl:3,stars:{1:3,2:2},best:{1:900,2:800}}))"); t.nav(pg, ''); pg.wait_for_timeout(500); t.settle(pg)
        calls = pg.evaluate("window.__sbCalls.filter(x=>x==='rpc:quest_bonus').length"); ok(calls == 1, 'quest_bonus treba da se pozove jednom, pozvan %s' % calls)
        ok(pg.query_selector('#qpop') and 'SVA TRI ZADATKA' in pg.inner_text('#qpop'), 'dogadjaj mora da radi i dok funkcije nema u bazi')
        if not noq: ok(ls(pg, 'wallet')['points'] == 125, 'bonus sa servera: %s' % ls(pg, 'wallet'))
        ok(not pg.errs, pg.errs)

def test_buddy_home(t):
    sh = shoes(1)[0]
    c = t.ctx({'prefs': prefs('m'), 'saved': {sh['id']: sv('sportvision', 'm', sh, price=sh['price'] + 400)}}, w=390, h=844); pg = t.page(c)
    ok(pg.query_selector('#bud .bfig .fig'), 'cela figura lika na pocetnoj')
    ok(pg.query_selector('.bal .balc .ph') and 'POJEFTINILO' in pg.inner_text('.bal') and '−400' in pg.inner_text('.bal'), 'pad cene na sacuvanom treba da bude kartica sa slikom na pocetnoj: %r' % (pg.inner_text('.bal') if pg.query_selector('.bal') else ''))
    hb = pg.evaluate("[document.querySelector('.hero').getBoundingClientRect().bottom, document.querySelector('.bal').getBoundingClientRect().top, document.querySelector('.rail').getBoundingClientRect().top]"); ok(hb[1] < hb[0] <= hb[2], 'redosled: tvoje promene, heroj, najjaci ulov: %s' % hb)
    pg.wait_for_timeout(900); ok(pg.query_selector('#bud .fig.jump'), 'prvi ulazak u danu: lik mahne')
    m = pg.evaluate("(()=>{const r=document.querySelector('.rail a .ph').getBoundingClientRect(),h=document.querySelector('.hero').getBoundingClientRect(),n=document.getElementById('nav').getBoundingClientRect();return [h.bottom,r.top,r.bottom,n.top]})()")
    ok(m[0] < m[3] and m[2] <= m[3] + 1, 'glavni broj i prva snizenja moraju da stanu na prvi ekran 390x844: %s' % m)
    ok(pg.evaluate("(()=>{const b=document.getElementById('bud');return [...b.querySelectorAll('*')].every(e=>e.scrollWidth<=e.clientWidth+1||e.closest('svg')||e.matches('.bza'))})()"), 'tekst u traci lika je odsecen')
    pg.reload(); t.settle(pg); pg.wait_for_timeout(900); ok(not pg.query_selector('#bud .fig.jump'), 'lik mahne samo pri prvom ulasku u danu')
    pg.click('#bud .bfig'); t.settle(pg); ok('GARDEROBA' in txt(pg), 'tap na lika vodi u garderobu'); ok(not pg.errs, pg.errs)

def test_watch_dot_clears(t):
    sh = shoes(1)[0]
    c = t.ctx({'prefs': prefs('m'), 'saved': {sh['id']: sv('sportvision', 'm', sh, price=sh['price'] + 400)}}); pg = t.page(c)
    ok(pg.inner_text('#nav .dot') == '1', 'tacka na tabu PRACENJE za novo pojeftinjenje')
    t.nav(pg, 'watch'); ok('POJEFTINILO' in txt(pg), 'pojeftinjenje u pracenju'); t.nav(pg, '')
    ok(not pg.query_selector('#nav .dot'), 'tacka mora da se ugasi kad je obavestenje vidjeno')
    pg.reload(); t.settle(pg); ok(not pg.query_selector('#nav .dot'), 'tacka se vratila posle reload-a')
    t.nav(pg, 'watch'); ok('POJEFTINILO' in txt(pg), 'vidjeno obavestenje ostaje u pracenju')

def test_plural(t):
    sh = shoes(5)
    for n, w in ((1, '1 artikal'), (2, '2 artikla'), (5, '5 artikala')):
        c = t.ctx({'prefs': prefs('m'), 'saved': {i['id']: sv('sportvision', 'm', i) for i in sh[:n]}}); pg = t.page(c, 'saved')
        ok(pg.inner_text('.back p') == w, 'mnozina: %r, treba %r' % (pg.inner_text('.back p'), w))

def test_old_user_keeps_everything(t):
    sh = shoes(3)
    old = {'done': True, 'gender': 'm', 'sizes': SZ['m'], 'storesOff': {'ccc': 1}, 'catsOff': {}, 'minOff': 0, 'onlyUlov': False, 'rules': [{'b': '', 'c': 'obuca', 'm': 5000}]}   # prefs kakve je cuvala starija verzija
    c = t.ctx({'prefs': old, 'saved': {i['id']: sv('sportvision', 'm', i) for i in sh}, 'watch': {sh[0]['id']: 100}}); pg = t.page(c)
    ok(pg.query_selector('.hero') and 'PODESI SVOJ ULOV' not in txt(pg), 'stari korisnik ne sme ponovo kroz prvi minut')
    p = ls(pg, 'prefs'); ok(p['sizes'] == SZ['m'] and p['storesOff'] == {'ccc': 1} and len(p['rules']) == 1, 'podesavanja starog korisnika su se promenila')
    ok(len(ls(pg, 'saved')) == 3 and ls(pg, 'watch') == {sh[0]['id']: 100}, 'sacuvano i pracenje moraju da ostanu')
    ok(not ls(pg, 'mod'), 'samo otvaranje aplikacije ne sme da pomeri vreme izmene (pregazilo bi novije stanje naloga)')
    t.nav(pg, 'saved'); ok(len(pg.query_selector_all('.card')) == 3, 'sacuvano se vidi')
    t.nav(pg, 'journal'); ok(pg.inner_text('.sum3 div:nth-child(3) b') == '3' and pg.inner_text('.sum3 .on b') == '0' and 'ranije' in txt(pg), 'dnevnik starog korisnika: sacuvano je na nisanu, usteda 0'); ok(not pg.errs, pg.errs)

def test_profile(t):
    for st in ({'prefs': prefs('m')}, {'prefs': prefs('m'), '!sb-qa-auth-token': {'user': {'id': 'u-p@x.rs', 'email': 'p@x.rs'}}}):
        c = t.ctx(st, w=1440, h=900); pg = t.page(c, 'account'); pg.wait_for_timeout(500); t.settle(pg)
        ok(pg.query_selector('.pf .mav .fig') and len(pg.query_selector_all('.pfs>div')) == 3, 'profil: cela figura i tri broja')
        ok([a.get_attribute('href') for a in pg.query_selector_all('.pfn .pfe')] == ['#journal', '#wardrobe', '#game', '#settings'], 'ulazi sa profila')
        ends = pg.evaluate("[...document.querySelectorAll('.cols.acc>div')].map(d=>{const k=[...d.children].filter(x=>x.getBoundingClientRect().height>0);return Math.round(k[k.length-1].getBoundingClientRect().bottom)})")
        ok(abs(ends[0] - ends[1]) <= 2, 'profil na racunaru: kolone ne zavrsavaju isto (rupa): %s' % ends)
        pg.click('.avgrid [data-id=medved]'); t.settle(pg); ok(ls(pg, 'profile')['avatar'] == 'medved', 'izbor zivotinje na profilu')
        ok(pg.query_selector('#nav a.on[href="#account"]'), 'tab PROFIL vodi na profil'); ok(not pg.errs, pg.errs)

def test_empty_states_offer_next_step(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c)
    pg.fill('#q', 'qqqxyz'); pg.wait_for_timeout(500); t.settle(pg)
    ok('NEMA REZULTATA' in txt(pg) and pg.query_selector('.emact [data-act=qclear]') and pg.query_selector('.emact a[href="#best"]'), 'pretraga bez rezultata treba da ponudi sledeci korak')
    pg.click('[data-act=qclear]'); t.settle(pg); ok(pg.query_selector('.hero') and pg.input_value('#q') == '', 'OBRISI PRETRAGU vraca pocetnu')
    t.nav(pg, 'watch'); ok(pg.query_selector('[data-act=tq]') and (pg.query_selector('a.row[href="#best"]') or pg.query_selector('a.row[href="#new"]')), 'prazno pracenje nudi predloge')

def test_guest_first_session_no_account_push(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c)
    ok('nalog' not in pg.inner_text('#bud').lower() and not pg.query_selector('.nudge'), 'gost u prvoj sesiji ne treba da vidi poziv na nalog iznad glavnog broja: %r' % pg.inner_text('#bud'))
    t.nav(pg, 'saved'); ok(not pg.query_selector('.nudge'), 'ni na SACUVANO pre prve vredne radnje')
    t.nav(pg, 'best'); pg.click('.card .heart'); t.settle(pg); t.nav(pg, '')
    ok('poena te čeka' in pg.inner_text('#bud .bza'), 'posle prvog srca poziv na nalog sme da se pojavi: %r' % pg.inner_text('#bud .bza'))

def test_hero_counts_new_good(t):
    c = t.ctx({'prefs': prefs('m'), 'lastVisit': 1798549102272 - 3600e3 * 5}); pg = t.page(c)
    tx = pg.inner_text('.hero .t'); n = int(pg.inner_text('.hero .n'))
    ok('OD PROŠLE POSETE' in tx and 'DOBRIH ULOVA' in tx and 'DANAŠNJI' not in tx, 'natpis heroja: %r' % tx)
    pg.click('.hero'); t.settle(pg); ok(pg.evaluate('location.hash') == '#new', 'heroj vodi na NOVO')
    shown = int(re.sub(r'\D', '', pg.inner_text('.back p').split(' art')[0])); ok(0 < shown <= n, 'broj na heroju (%d) i lista koju otvara (%d kartica posle spajanja boja) se ne slazu' % (n, shown))
    ok('dobar ulov' in pg.inner_text('.fact').lower(), 'lista iza heroja treba da bude suzena na dobre ulove')

def test_no_setup_wall_for_game(t):
    c = t.ctx(); pg = t.page(c, 'game'); ok('ČOPOR' in txt(pg) and 'PODESI SVOJ ULOV' not in txt(pg), 'igra mora da radi bez podesavanja')
    ok(pg.evaluate("getComputedStyle(document.getElementById('nav')).display") != 'none' and len(pg.query_selector_all('#nav a')) >= 5, 'igrac bez podesavanja treba da ima navigaciju')
    t.nav(pg, 'wardrobe'); ok('GARDEROBA' in txt(pg), 'garderoba bez podesavanja')
    t.nav(pg, 'best'); ok('PODESI SVOJ ULOV' in txt(pg), 'lista snizenja trazi podesavanje'); ok(not pg.errs, pg.errs)

def test_item_similar_and_wish_meta(t):
    sh = shoes(1)[0]
    c = t.ctx({'prefs': prefs('m'), 'profile': {'nick': 'Nidža', 'avatar': 'vuk'}, 'saved': {sh['id']: sv('sportvision', 'm', sh)}}); pg = t.page(c, 'i-' + sh['id'])
    ok('SLIČNO U TVOJOJ VELIČINI' in txt(pg) and len(pg.query_selector_all('.grid.sim .card')) == 4, 'artikal treba da ponudi cetiri slicna')
    t.nav(pg, 'saved'); pg.evaluate("navigator.share = undefined"); pg.click('[data-act=sharelist]'); pg.wait_for_timeout(300)
    url = pg.evaluate('navigator.clipboard.readText()'); ok(';n=' in url and ';s=' in url, 'link liste zelja treba da nosi nadimak i velicine: %s' % url)
    c2 = t.ctx(); p2 = t.page(c2, url.split('#')[1]); wait_text(p2, 'NIDŽA'); tx = txt(p2)
    ok('ŽELJE: NIDŽA' in tx and 'S · 29 · 43' in tx and 'Šta je ULOV' in tx and len(p2.query_selector_all('.card')) == 1, 'lista zelja linkom: cija je, velicine, objasnjenje: %r' % tx[:200])
    old = t.page(c2, 'w=m.' + sh['id']); wait_text(old, 'LISTA ŽELJA'); ok(len(old.query_selector_all('.card')) == 1, 'stari link liste zelja mora da radi')

def test_wardrobe_select_no_full_redraw(t):
    c = t.ctx({'prefs': prefs('m')}); pg = t.page(c, 'wardrobe')
    pg.evaluate("document.querySelector('.wdg').__qa = 1"); first = pg.get_attribute('.wdi[data-act=wsel]', 'data-id'); nm = pg.inner_text('.wdi[data-act=wsel] b')
    pg.click('.wdi[data-act=wsel]'); t.settle(pg)
    ok(pg.evaluate("document.querySelector('.wdg').__qa === 1"), 'izbor komada je nacrtao celu garderobu iznova')
    ok(pg.query_selector('.wdi.sel[data-id="%s"]' % first) and 'PROBAŠ' in pg.inner_text('.wf') and len(pg.query_selector_all('.wdi.sel')) == 1, 'panel i oznaka izabranog komada')
    pg.click('.wdi[data-act=wsel]'); t.settle(pg); ok(not pg.query_selector('.wdi.sel') and 'TVOJ LIK' in pg.inner_text('.wf'), 'drugi tap skida izbor'); ok(not pg.errs, pg.errs)

def test_away_and_wardrobe_goal(t):
    sh = shoes(1)[0]
    c = t.ctx({'prefs': prefs('m'), 'lastVisit': int(time.time() * 1000) - 6 * 86400000, 'saved': {sh['id']: sv('sportvision', 'm', sh, price=sh['price'] + 400)}}); pg = t.page(c)
    ok(pg.query_selector('.row.away') and 'Dok te nije bilo · 6 dana' in pg.inner_text('.row.away') and 'promena na tvojim artiklima: 1' in pg.inner_text('.row.away'), 'posle pauze od vise dana treba jedna poruka sta se promenilo')
    t.nav(pg, 'best'); t.nav(pg, ''); ok(not pg.query_selector('.row.away'), 'poruka "dok te nije bilo" se vidi samo jednom')
    c = t.ctx({'prefs': prefs('m'), '!sb-qa-auth-token': {'user': {'id': 'u-g@x.rs', 'email': 'g@x.rs'}}}); pg = t.page(c, 'wardrobe'); pg.wait_for_timeout(600); t.settle(pg)
    wpick(t, pg, 'hat_kruna'); t.settle(pg); ok('ŽELIM OVO' in pg.inner_text('.wfi .cta'), 'komad za koji fali poena: %r' % pg.inner_text('.wfi .cta'))
    pg.click('.wfi .cta'); t.settle(pg); ok(ls(pg, 'prefs').get('want') == 'hat_kruna' and 'još 490 poena' in pg.inner_text('.wgoal') and 'oko 11 dana' in pg.inner_text('.wgoal'), 'cilj u garderobi: %r' % pg.inner_text('.wf'))
    t.nav(pg, ''); ok('Cilj: Kruna' in pg.inner_text('#bud .bza'), 'cilj iz garderobe u traci ZA TEBE'); ok(not pg.errs, pg.errs)

TESTS = [v for k, v in sorted(globals().items()) if k.startswith('test_')]
if __name__ == '__main__':
    want = sys.argv[1:]
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(H, directory=DOCS)
    srv = http.server.ThreadingHTTPServer(('localhost', 0), h); BASE = 'http://localhost:%d/' % srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
    fails = 0
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--proxy-server=http://127.0.0.1:9'])   # nista ne izlazi van localhost-a
        for fn in TESTS:
            if want and not any(w in fn.__name__ for w in want): continue
            t = T(b)
            try: fn(t); print('PASS', fn.__name__)
            except AssertionError as e: fails += 1; print('FAIL', fn.__name__, '::', str(e)[:300])
            except Exception as e: fails += 1; print('ERR ', fn.__name__, '::', str(e)[:600].replace('\n',' | '))
            finally: t.close()
        b.close()
    srv.shutdown(); print('neuspelih:', fails); sys.exit(1 if fails else 0)
