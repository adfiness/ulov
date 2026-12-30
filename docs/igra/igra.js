/* ULOV · Copor (spoji tri). Logika igre; stranica je igra/index.html. */
(function () {
  'use strict';
  var K = '#0b0b0c', W = '#f4f4f0', LIME = '#c8ff2e';
  function eyes(y, dx, r, c) { return '<circle cx="' + (32 - dx) + '" cy="' + y + '" r="' + r + '" fill="' + (c || K) + '"/><circle cx="' + (32 + dx) + '" cy="' + y + '" r="' + r + '" fill="' + (c || K) + '"/>'; }
  var AV = [
    ['lisica', 'Lisica', '#c8ff2e', '<path d="M9 9l17 16H10zM55 9L38 25h16z" fill="#ff6a2b"/><path d="M14 13l7 9h-7zM50 13l-7 9h7z" fill="' + K + '"/><path d="M8 24h48L32 58z" fill="#ff6a2b"/><path d="M8 24l16 14 8 20zM56 24L40 38l-8 20z" fill="' + W + '"/>' + eyes(33, 9, 3) + '<path d="M28 52h8l-4 6z" fill="' + K + '"/>'],
    ['vuk', 'Vuk', '#8f7bff', '<path d="M10 6l14 18H9zM54 6L40 24h15z" fill="#c9c9c4"/><path d="M8 22h48l-6 20-18 16-18-16z" fill="#c9c9c4"/><path d="M32 30l12 12-12 16-12-16z" fill="' + W + '"/><path d="M8 22h14l6 8-10 2zM56 22H42l-6 8 10 2z" fill="#6f6f78"/>' + eyes(32, 10, 3) + '<path d="M27 50h10l-5 6z" fill="' + K + '"/>'],
    ['soko', 'Soko', '#3fd9ff', '<circle cx="32" cy="33" r="23" fill="' + W + '"/><path d="M9 33a23 23 0 0 1 46 0c-8-7-15-9-23-3-8-6-15-4-23 3z" fill="#5b4636"/><circle cx="22" cy="34" r="6" fill="#ffd23f"/><circle cx="42" cy="34" r="6" fill="#ffd23f"/>' + eyes(34, 10, 3) + '<path d="M26 40h12l-6 13z" fill="#ffd23f"/><path d="M29 40h6l-3 5z" fill="' + K + '"/>'],
    ['sova', 'Sova', '#f4f4f0', '<path d="M10 10l12 8H10zM54 10l-12 8h12z" fill="#7a5a3c"/><rect x="10" y="14" width="44" height="44" rx="20" fill="#7a5a3c"/><path d="M20 44h24v8a12 6 0 0 1-24 0z" fill="#c9a77a"/><circle cx="22" cy="30" r="10" fill="' + W + '"/><circle cx="42" cy="30" r="10" fill="' + W + '"/>' + eyes(30, 10, 4.5) + '<path d="M28 36h8l-4 8z" fill="#ffb02e"/>'],
    ['ris', 'Ris', '#ff6a2b', '<path d="M12 4l10 20H10zM52 4L42 24h12z" fill="#e2b67a"/><path d="M12 4l4 8-5 1zM52 4l-4 8 5 1z" fill="' + K + '"/><path d="M10 22h44l4 22-12-2-14 16-14-16-12 2z" fill="#e2b67a"/><path d="M22 40l10 18 10-18-10 4z" fill="' + W + '"/>' + eyes(32, 9, 3) + '<path d="M28 46h8l-4 5z" fill="' + K + '"/><circle cx="16" cy="42" r="1.6" fill="' + K + '"/><circle cx="48" cy="42" r="1.6" fill="' + K + '"/>'],
    ['medved', 'Medved', '#c8ff2e', '<circle cx="15" cy="17" r="9" fill="#6b4a32"/><circle cx="49" cy="17" r="9" fill="#6b4a32"/><circle cx="15" cy="17" r="4" fill="#c9a77a"/><circle cx="49" cy="17" r="4" fill="#c9a77a"/><circle cx="32" cy="35" r="23" fill="#6b4a32"/><ellipse cx="32" cy="44" rx="11" ry="9" fill="#c9a77a"/>' + eyes(31, 9, 3) + '<ellipse cx="32" cy="40" rx="4.5" ry="3" fill="' + K + '"/>'],
    ['jelen', 'Jelen', '#8f7bff', '<path d="M18 22V6M18 14l-8-6M18 10l7-5M46 22V6M46 14l8-6M46 10l-7-5" fill="none" stroke="' + W + '" stroke-width="3.5" stroke-linecap="square"/><path d="M4 26l14-2 2 8zM60 26l-14-2-2 8z" fill="#b5804f"/><path d="M18 22h28l-4 26-10 10-10-10z" fill="#b5804f"/><path d="M24 44h16l-2 6-6 8-6-8z" fill="#e7cfa8"/>' + eyes(33, 8, 3) + '<path d="M27 50h10l-5 6z" fill="' + K + '"/>'],
    ['zec', 'Zec', '#ff7bb5', '<rect x="16" y="2" width="11" height="30" rx="5.5" fill="' + W + '"/><rect x="37" y="2" width="11" height="30" rx="5.5" fill="' + W + '"/><rect x="19.5" y="7" width="4" height="20" rx="2" fill="#ff7bb5"/><rect x="40.5" y="7" width="4" height="20" rx="2" fill="#ff7bb5"/><circle cx="32" cy="40" r="20" fill="' + W + '"/>' + eyes(37, 8, 3) + '<path d="M29 44h6l-3 4z" fill="#ff7bb5"/><path d="M32 48v5M26 53h12" stroke="' + K + '" stroke-width="2" fill="none"/>'],
    ['jazavac', 'Jazavac', '#3fd9ff', '<circle cx="14" cy="18" r="7" fill="' + K + '"/><circle cx="50" cy="18" r="7" fill="' + K + '"/><path d="M10 22h44l-4 20-18 16-18-16z" fill="' + W + '"/><path d="M16 22h10l4 26-8-6zM48 22H38l-4 26 8-6z" fill="' + K + '"/>' + eyes(35, 9, 2.4, W) + '<path d="M27 50h10l-5 7z" fill="' + K + '"/>'],
    ['vepar', 'Vepar', '#ff6a2b', '<path d="M8 10l14 10H8zM56 10L42 20h14z" fill="#3b2a22"/><rect x="9" y="16" width="46" height="42" rx="18" fill="#3b2a22"/><rect x="20" y="38" width="24" height="16" rx="8" fill="#b98a74"/><circle cx="27" cy="46" r="2.5" fill="' + K + '"/><circle cx="37" cy="46" r="2.5" fill="' + K + '"/><path d="M14 52l4-12 4 10zM50 52l-4-12-4 10z" fill="' + W + '"/>' + eyes(30, 9, 3, W) + eyes(30, 9, 1.4)],
    ['jez', 'Jež', '#c8ff2e', '<path d="M6 44L10 28 6 24l9-2 1-9 8 5 5-9 5 8 7-7 3 9 9 0-4 8 8 5-7 5 4 9z" fill="#4a3728"/><path d="M14 44c0-12 8-20 18-20s18 8 18 20c0 8-8 14-18 14s-18-6-18-14z" fill="#e7cfa8"/>' + eyes(40, 8, 3) + '<circle cx="32" cy="48" r="3.5" fill="' + K + '"/>'],
    ['macka', 'Mačka', '#f4f4f0', '<path d="M9 6l16 14H9zM55 6L39 20h16z" fill="' + K + '"/><rect x="9" y="16" width="46" height="42" rx="18" fill="' + K + '"/><ellipse cx="22" cy="34" rx="5.5" ry="6.5" fill="#c8ff2e"/><ellipse cx="42" cy="34" rx="5.5" ry="6.5" fill="#c8ff2e"/><rect x="20.8" y="28" width="2.4" height="12" fill="' + K + '"/><rect x="40.8" y="28" width="2.4" height="12" fill="' + K + '"/><path d="M29 44h6l-3 4z" fill="#ff7bb5"/><path d="M8 44h10M8 49h10M46 44h10M46 49h10" stroke="' + W + '" stroke-width="1.5"/>']
  ];
  var AVM = {}; AV.forEach(function (a) { AVM[a[0]] = a; });
  var EYE = { lisica: [33, 9, 3], vuk: [32, 10, 3], soko: [34, 10, 3], zec: [37, 8, 3], sova: [30, 10, 4.5], ris: [32, 9, 3] };
  function avImg(id, mode) {                                  // mode 1: bez pozadine, 2: bez pozadine i sa zatvorenim ocima
    var a = AVM[id] || AV[0], im = new Image(), art = a[3], e = EYE[id];
    if (mode === 2 && e) art = art.replace(eyes(e[0], e[1], e[2]), '<rect x="' + (32 - e[1] - e[2]) + '" y="' + (e[0] - 0.9) + '" width="' + e[2] * 2 + '" height="1.8" fill="' + K + '"/><rect x="' + (32 + e[1] - e[2]) + '" y="' + (e[0] - 0.9) + '" width="' + e[2] * 2 + '" height="1.8" fill="' + K + '"/>');
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="192" height="192">' + (mode ? '' : '<rect width="64" height="64" fill="' + a[2] + '"/>') + art + '</svg>');
    return im;
  }
  // sest figura sa jasno razlicitim bojama pozadine
  var KINDS = ['lisica', 'vuk', 'soko', 'zec', 'sova', 'ris'].map(function (id) { return { id: id, name: AVM[id][1], bg: AVM[id][2], img: avImg(id), fg: avImg(id, 1), blink: avImg(id, 2) }; });
  var IMGS = {}; AV.forEach(function (a) { IMGS[a[0]] = avImg(a[0]); });
  var $ = function (id) { return document.getElementById(id); };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- cuvanje ---------- */
  var SAVE = { lvl: 1, stars: {}, best: {}, sound: true };
  try { var sv = JSON.parse(localStorage.getItem('ulov.m3') || 'null'); if (sv && sv.lvl) SAVE = sv; } catch (e) {}
  // zivoti: pet, jedan se vraca na 20 minuta; jednom dnevno ih dopuni poseta ULOV-u (portal ostavi znak u localStorage)
  var MAXL = 5, REGEN = 20 * 60000;
  function lives() {
    var L = SAVE.lives || (SAVE.lives = { n: MAXL, t: 0 }), now = Date.now();
    if (L.n >= MAXL) { L.n = MAXL; L.t = 0; return L; }
    if (!L.t) L.t = now;
    var add = Math.floor((now - L.t) / REGEN); if (add > 0) { L.n = Math.min(MAXL, L.n + add); L.t = L.n >= MAXL ? 0 : L.t + add * REGEN; persistSoon(); }
    // dnevna dopuna: vazi samo kad zivota vise nema (ranije se trosila i dok su bili puni, pa je propadala)
    if (L.n < 1) { try { var today = new Date().toDateString(); if (localStorage.getItem('ulov.gift') === today && SAVE.giftDay !== today) { SAVE.giftDay = today; L.n = MAXL; L.t = 0; persistSoon(); setTimeout(function () { toast('ŽIVOTI DOPUNJENI'); }, 0); } } catch (e) {} }
    return L;
  }
  function loseLife() { var L = lives(); if (G) { SAVE.ws = 0; SAVE.wf = G.def.n; } if (L.n > 0) { if (L.n === MAXL) L.t = Date.now(); L.n--; if (L.n < 1) { try { localStorage.removeItem('ulov.gift'); } catch (e) {} }   // dopuna trazi posetu ULOV-u posle poslednjeg zivota, kako pise na kartici
      persist(); } paintLives(); }
  function paintLives() { var L = lives(), e = document.getElementById('lv-n'); if (!e) return; e.textContent = L.n; var left = L.n < MAXL ? Math.max(0, REGEN - (Date.now() - L.t)) : 0, m = Math.floor(left / 60000), sec = Math.floor(left % 60000 / 1000); document.getElementById('lv-t').textContent = L.n < MAXL ? m + ':' + (sec < 10 ? '0' : '') + sec : 'PUNO'; document.getElementById('lives').classList.toggle('low', L.n === 0); }
  var psT; function persistSoon() { clearTimeout(psT); psT = setTimeout(persist, 50); }
  // pojacanja: cekic skida jednu figuru, mesanje promesa tablu, plus pet poteza kad nivo izmakne
  function bst() { return SAVE.bst || (SAVE.bst = { h: 3, s: 3, m: 2 }); }
  function persist() { try { localStorage.setItem('ulov.m3', JSON.stringify(SAVE)); } catch (e) {} }
  function total() { var t = 0, k; for (k in SAVE.best) t += SAVE.best[k]; for (k in (SAVE.chest || {})) t += SAVE.chest[k]; return t; }
  // mapa je podeljena na zone od po deset nivoa; poslednji nivo zone nosi nagradu
  var ZONES = [['ŠUMARAK', '#c8ff2e'], ['PROPLANAK', '#ffd23f'], ['POTOK', '#39d0ff'], ['KLISURA', '#ff7a3d'], ['BRDO', '#b48cff'], ['MAGLA', '#bfe9ff'], ['GREBEN', '#ff7ab8'], ['VRH', '#f4f4f0']], CHEST = 500;
  var PAL = null;
  function palBuild() {
    var W_ = window.ULOV_WEAR; if (!W_ || !W_.fig) return; var pf = {}, e;
    try { pf = JSON.parse(localStorage.getItem('ulov.prefs') || 'null') || {}; } catch (er) {}
    try { e = PAL || document.createElement('div'); e.id = 'pal'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i>' + W_.fig(prof().avatar || 'lisica', pf.fig === 'z' || pf.fig === 'm' ? pf.fig : pf.gender === 'z' ? 'z' : 'm', myWear(), { w: 256 }) + '</i>'; PAL = e; } catch (er) { PAL = null; }
  }
  function palPlace(b) {
    if (!PAL) return; var sg = $('s-game');
    if (window.matchMedia && matchMedia('(min-width:980px) and (min-height:560px)').matches) { if (PAL.parentNode !== sg) sg.appendChild(PAL); PAL.className = 'wide'; PAL.style.cssText = ''; stage.classList.remove('pal'); return; }
    var band = b.height - (oy + cs * ROWS) - 8;
    if (band < 92) { if (PAL.parentNode) PAL.parentNode.removeChild(PAL); stage.classList.remove('pal'); return; }
    var hh = Math.round(Math.min(132, band - 22)), ww = Math.round(hh * 120 / 224); if (PAL.parentNode !== stage) stage.appendChild(PAL); PAL.className = '';
    PAL.style.cssText = 'height:' + hh + 'px;width:' + ww + 'px;bottom:' + Math.max(0, Math.round((band - hh) / 2) - 2) + 'px'; stage.classList.add('pal'); stage.style.setProperty('--palw', (ww + 10) + 'px');
  }
  // lik komentarise igru u oblacicu pored sebe (samo gde stoji ispod table)
  var sayT = 0;
  function say(txt, ms) {
    if (!PAL || PAL.parentNode !== stage || !stage.classList.contains('pal') || stage.querySelector('.tip:not(.say)')) return;
    var e = stage.querySelector('.tip.say'); if (!e) { e = document.createElement('div'); e.className = 'tip say'; stage.appendChild(e); }
    e.textContent = txt; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(sayT); sayT = setTimeout(function () { e.remove(); }, ms || 1900);
  }
  function pal(c) { if (!PAL || !PAL.firstChild) return; var i = PAL.firstChild; i.className = ''; palFace(c); if (REDUCED && c !== 'sad') return; void i.offsetWidth; i.className = c; }
  // 3D lik menja izraz uz raspolozenje (slika se pravi jednom po izrazu i pamti)
  var palT = 0;
  function palLook() { var U = window.ULOV_3D, f = PAL && PAL.querySelector('.u3f'), w = {}; if (!U || !U.snap) return null; try { w = myWear() || {}; } catch (e) {} return { U: U, f: f, l: U.lookOf(prof().avatar || 'lisica', w) }; }
  function palFace(c) { var P_ = palLook(); if (!P_) return; var ex = c === 'cheer' ? 1 : c === 'sad' ? 5 : c === 'hop' ? 2 : 0,
      put = function (x) { if (!P_.f) return; var im = P_.f.querySelectorAll('img.pf'), i; if (!im.length) { [0, 1, 5, 2].forEach(function (k) { var url = P_.U.cached(P_.U.keyOf(P_.l) + '|full|256|' + k); if (!url) return; var e = document.createElement('img'); e.className = 'pf'; e.alt = ''; e.setAttribute('data-x', k); e.src = url; P_.f.appendChild(e); }); im = P_.f.querySelectorAll('img.pf'); if (im.length < 4) { for (i = im.length - 1; i >= 0; i--) P_.f.removeChild(im[i]); return; } P_.f.style.backgroundImage = 'none'; }
        for (i = 0; i < im.length; i++) im[i].classList.toggle('on', +im[i].getAttribute('data-x') === x); };   // izrazi su vec ucitane slike jedna preko druge: usred poteza se nista ne crta ni ne ucitava iznova
    put(ex); clearTimeout(palT); if (ex && ex !== 5) palT = setTimeout(function () { put(0); }, 1900); }
  // izrazi lika se pripreme dok je igrac na mapi, jedan po jedan
  var warmT = 0;
  function palWarm() { clearTimeout(warmT); var P_ = palLook(), q = [0, 1, 5, 2]; if (!P_) return; (function next() { if (G || !q.length) return; var x = q.shift(); warmT = setTimeout(function () { if (G) return; try { P_.U.snap(P_.l, 'full', 256, x, next); } catch (e) {} }, 700); })(); }
  function setZone(n) { var z = ZONES[zoneOf(n)]; document.documentElement.style.setProperty('--zc', z[1]); return z; }
  function zoneOf(n) { return Math.min(ZONES.length - 1, Math.floor((n - 1) / 10)); }
  // niz pobeda: nivoi predjeni zaredom iz prvog pokusaja; od 3 nivo pocinje sa strelom, od 5 sa strelom i bombom
  function wsText(ws) { return ws >= 5 ? 'strela i bomba na početku nivoa' : ws >= 3 ? 'strela na početku nivoa · još ' + (5 - ws) + ' do bombe' : 'još ' + (3 - ws) + ' do strele na početku nivoa'; }
  function wsPips(ws) { var o = '<span class="wsp" aria-hidden="true">'; for (var i = 1; i <= 5; i++) o += '<i class="' + (i <= ws ? 'on' : '') + (i === 3 || i === 5 ? ' m' : '') + '"></i>'; return o + '</span>'; }
  function wsIcons(ws) { return '<span class="wsi" aria-hidden="true"><svg viewBox="0 0 24 24" class="' + (ws >= 3 ? 'on' : '') + '"><rect x="2" y="2" width="20" height="20" fill="#8f7bff" stroke="#c8ff2e" stroke-width="3"/><path d="M3 12l6-5v10zM21 12l-6-5v10z" fill="#c8ff2e" stroke="#0b0b0c" stroke-width="1"/></svg><svg viewBox="0 0 24 24" class="' + (ws >= 5 ? 'on' : '') + '"><rect x="2" y="2" width="20" height="20" fill="#ff6a2b" stroke="#0b0b0c" stroke-width="3"/><path d="M1 1h8v3H4v5H1zM23 1h-8v3h5v5h3zM1 23h8v-3H4v-5H1zM23 23h-8v-3h5v-5h3z" fill="#c8ff2e"/><path d="M12 7v10M7 12h10" stroke="#0b0b0c" stroke-width="3"/></svg></span>'; }
  function finished() { return !!SAVE.stars[MAXLVL]; }
  function nextStarLvl() { for (var i = 1; i <= MAXLVL; i++) if ((SAVE.stars[i] || 0) < 3) return i; return 0; }
  function playLvl() { return finished() ? (nextStarLvl() || MAXLVL) : SAVE.lvl; }
  function starSum() { var t = 0; for (var k in SAVE.stars) t += SAVE.stars[k]; return t; }

  /* ---------- zvuk (sintetizovan, bez fajlova) ---------- */
  // sve ide kroz jedan izlaz: blagi odjek, filter koji skida ostrinu i meko ogranicenje da nista ne para usi
  var AC = null, OUT = null, NOISE = null, MUS = null, MUSF = null;
  function audio() {
    if (!AC) { try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      var cmp = AC.createWaveShaper(), cv2 = new Float32Array(1025), ci, lp = AC.createBiquadFilter(), dly = AC.createDelay(0.5), fb = AC.createGain(), wet = AC.createGain();
      OUT = AC.createGain(); OUT.gain.value = 1; for (ci = 0; ci < 1025; ci++) { var cxv = (ci - 512) / 512 * 2; cv2[ci] = Math.tanh(cxv * 1.15) / 1.15; } cmp.curve = cv2; lp.type = 'lowpass'; lp.frequency.value = 7200; dly.delayTime.value = 0.13; fb.gain.value = 0.22; wet.gain.value = 0.17;
      OUT.connect(lp); OUT.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(lp); lp.connect(cmp); cmp.connect(AC.destination);
      // drugi, duzi odjek daje prostor (kao sala), ne samo eho
      var d2 = AC.createDelay(0.8), f2 = AC.createGain(), w2 = AC.createGain(), l2 = AC.createBiquadFilter(); d2.delayTime.value = 0.31; f2.gain.value = 0.34; w2.gain.value = 0.11; l2.type = 'lowpass'; l2.frequency.value = 2600;
      OUT.connect(d2); d2.connect(l2); l2.connect(f2); f2.connect(d2); l2.connect(w2); w2.connect(lp);
      // muzika ima svoj izlaz i svoj filter (otvara se kad je igra "vruca")
      MUS = AC.createGain(); MUS.gain.value = 0; MUSF = AC.createBiquadFilter(); MUSF.type = 'lowpass'; MUSF.frequency.value = 1500; MUSF.Q.value = 0.6; MUS.connect(MUSF); MUSF.connect(lp); MUSF.connect(d2);
      var len = Math.floor(AC.sampleRate * 0.6), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; NOISE = buf;
    } catch (e) { AC = null; } }
    if (AC && AC.state === 'suspended') AC.resume(); return AC;
  }
  function tone(f, dur, type, vol, slide, delay, att) {
    if (!SAVE.sound) return; var ac = audio(); if (!ac) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide && slide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + (att || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(OUT); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, type, f0, f1, delay, q) {                   // sum kroz filter: fijuk, udar, pucketanje
    if (!SAVE.sound) return; var ac = audio(); if (!ac || !NOISE) return;
    var t = ac.currentTime + (delay || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = NOISE; fl.type = type || 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(OUT); s.start(t, Math.random() * 0.2); s.stop(t + dur + 0.02);
  }
  function bell(f, dur, vol, delay) { tone(f, dur, 'sine', vol, 1, delay); tone(f * 2.01, dur * 0.6, 'sine', vol * 0.34, 1, delay); tone(f * 3.02, dur * 0.34, 'sine', vol * 0.15, 1, delay); }
  function mallet(f, vol, delay) { tone(f, 0.22, 'sine', vol, 1, delay); tone(f * 2, 0.1, 'triangle', vol * 0.4, 1, delay); tone(f * 4.02, 0.05, 'sine', vol * 0.18, 1, delay); }
  // muzika se na trenutak skloni kad pukne nesto jako, da se udar cuje a da nista nije glasnije
  function duck() { if (!AC || !MUS || !musTimer) return; var t = AC.currentTime; MUS.gain.cancelScheduledValues(t); MUS.gain.setTargetAtTime(0.26, t, 0.015); MUS.gain.setTargetAtTime(0.55, t + 0.45, 0.25); }
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32], thrT = {};
  function thr(k, ms) { var n = performance.now(); if (n - (thrT[k] || 0) < ms) return true; thrT[k] = n; return false; }
  var SFX = {
    tap: function () { tone(880, 0.06, 'sine', 0.08, 1.15); },
    goal: function () { bell(1046.5, 0.3, 0.07); bell(1567.98, 0.4, 0.06, 0.08); },
    warn: function () { tone(466.16, 0.11, 'triangle', 0.07); tone(466.16, 0.14, 'triangle', 0.07, 1, 0.15); },
    go: function () { mallet(659.25, 0.09); mallet(987.77, 0.1, 0.09); noise(0.1, 0.03, 'highpass', 3500, 0, 0.09); },
    charge: function () { tone(330, 0.13, 'triangle', 0.07, 2.4); noise(0.12, 0.04, 'bandpass', 900, 4200, 0, 3); },
    swap: function () { noise(0.12, 0.14, 'bandpass', 700, 2200, 0, 2); tone(392, 0.1, 'sine', 0.09, 1.5); },
    bad: function () { tone(196, 0.1, 'triangle', 0.08, 0.92); tone(155.56, 0.16, 'triangle', 0.08, 0.9, 0.1); },
    // spoj: nota iz pentatonske lestvice, svaki sledeci talas u nizu je za stepen visi
    pop: function (c, n) { var i = Math.min(PENTA.length - 3, Math.max(0, (c || 1) - 1)); mallet(PENTA[i], 0.13); if (n > 3) mallet(PENTA[i + 2], 0.07, 0.045); if (n > 5) mallet(PENTA[i + 4] || PENTA[i + 2] * 2, 0.05, 0.09); noise(0.05, 0.03, 'highpass', 3000);
      tone(96 + Math.min(6, c || 1) * 7, 0.13, 'sine', 0.1 + Math.min(0.08, (c || 1) * 0.015), 0.55);                       // mekan udar ispod svakog spoja
      if (c >= 3) [0, 2, 4].forEach(function (k, j) { bell(PENTA[Math.min(PENTA.length - 1, i + k + 3)], 0.22, 0.035, 0.07 + j * 0.05); });   // iskrice u nizu
    },
    make: function (sp) { var a = sp === 4 ? [4, 5, 7, 9, 10] : sp === 3 ? [2, 4, 7] : [3, 5, 8]; a.forEach(function (ix, k) { bell(PENTA[ix], 0.3, 0.07, 0.05 + k * 0.055); }); },
    blast: function (beams) {
      var b = 0, l = 0, u = 0; (beams || []).forEach(function (x) { if (x.k === 'b') b++; else if (x.k === 'c') u++; else l++; }); if (!b && !l && !u) b = 1;
      if (l) { noise(0.3, 0.11, 'bandpass', 2600, 500, 0, 1.4); tone(880, 0.24, 'sawtooth', 0.045, 0.3); tone(1320, 0.16, 'sine', 0.05, 0.5); }
      duck(); if (b) { tone(130, 0.36, 'sine', 0.19, 0.32); tone(62, 0.5, 'sine', 0.16, 0.6); noise(0.34, 0.12, 'lowpass', 1500, 180); noise(0.07, 0.07, 'highpass', 2500); noise(0.5, 0.035, 'bandpass', 3200, 900, 0.12, 4); }
      if (u) { [0, 2, 4, 7].forEach(function (ix, k) { bell(PENTA[ix] * 2, 0.34, 0.045, k * 0.04); }); noise(0.4, 0.06, 'bandpass', 900, 5200, 0, 3); }
    },
    ulov: function () { [5, 7, 8, 9, 10].forEach(function (ix, k) { bell(PENTA[ix], 0.3, 0.05, k * 0.045); }); noise(0.36, 0.05, 'bandpass', 700, 5000, 0, 3); },
    ice: function () { if (thr('ice', 45)) return; var f = 2100 + Math.random() * 500; tone(f, 0.12, 'sine', 0.05, 1.02); tone(f * 1.5, 0.08, 'sine', 0.03, 1.02, 0.02); noise(0.06, 0.05, 'highpass', 4500); },
    box: function (left) { if (thr('box', 45)) return; tone(left ? 240 : 180, 0.09, 'triangle', 0.13, 0.5); noise(0.1, 0.1, 'bandpass', left ? 1200 : 700, 300, 0, 1.2); if (!left) noise(0.16, 0.05, 'highpass', 2000, 0, 0.03); },
    lock: function () { if (thr('lock', 45)) return; tone(1480, 0.09, 'square', 0.025, 0.98); tone(2217, 0.14, 'sine', 0.05, 0.99, 0.015); noise(0.04, 0.04, 'highpass', 5000); },
    land: function (k) { if (thr('land', 70)) return; tone(150, 0.08, 'sine', k ? 0.12 : 0.03, 0.6); },
    hop: function () { tone(440, 0.16, 'sine', 0.08, 1.9); noise(0.12, 0.03, 'bandpass', 800, 2400, 0, 2); },
    count: function (i) { mallet(PENTA[Math.min(PENTA.length - 1, Math.floor((i || 0) / 3))] * (1 + ((i || 0) % 3) * 0.06), 0.06); },
    star: function (i) { if (i === 3) { bell(1046.5, 0.5, 0.07); bell(1318.51, 0.5, 0.05); bell(1567.98, 0.5, 0.05); return; } bell([659.25, 783.99, 1046.5][i] || 659.25, 0.5, 0.1); noise(0.08, 0.05, 'highpass', 3500); tone(110, 0.1, 'sine', 0.1, 0.6); },
    praise: function () { duck(); bell(783.99, 0.25, 0.08); bell(1174.66, 0.32, 0.07, 0.09); [392, 493.88, 587.33].forEach(function (f) { tone(f, 0.5, 'triangle', 0.035, 1, 0, 0.02); }); noise(0.35, 0.04, 'bandpass', 600, 6000, 0, 2.5); },
    win: function () { [[523.25, 0], [659.25, 0.1], [783.99, 0.2], [1046.5, 0.32]].forEach(function (p) { bell(p[0], 0.4, 0.1, p[1]); tone(p[0] / 2, 0.3, 'triangle', 0.05, 1, p[1]); }); [523.25, 659.25, 783.99].forEach(function (f) { tone(f, 0.7, 'triangle', 0.04, 1, 0.46, 0.03); }); },
    lose: function () { [[392, 0], [311.13, 0.18], [261.63, 0.38]].forEach(function (p) { tone(p[0], 0.42, 'triangle', 0.09, 0.97, p[1], 0.02); tone(p[0] / 2, 0.42, 'sine', 0.06, 0.97, p[1], 0.02); }); },
    chest: function () { [0, 2, 4, 5, 7, 9].forEach(function (ix, k) { bell(PENTA[ix], 0.3, 0.06, k * 0.06); }); [523.25, 659.25, 783.99, 1046.5].forEach(function (f) { tone(f, 0.8, 'triangle', 0.04, 1, 0.4, 0.03); }); noise(0.5, 0.04, 'bandpass', 2000, 7000, 0.36, 3); }
  };
  var CHORDS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]], ARP = [0, 1, 2, 1, 2, 1, 0, 2], STEP = 60 / 84 / 2;
  var musT = 0, musI = 0, musTimer = null;
  function musicOn() { return !!SAVE.sound && SAVE.music !== false; }
  function mNote(f, t, dur, vol, type, att) { var o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(MUS); o.start(t); o.stop(t + dur + 0.05); }
  function musTick() {
    if (!AC || !MUS) return;
    while (musT < AC.currentTime + 0.5) {
      var bar = Math.floor(musI / 8), ch = CHORDS[bar % 4], st = musI % 8, k;
      if (st === 0) for (k = 0; k < 3; k++) { mNote(ch[k], musT, STEP * 8.4, 0.05, 'triangle', 0.7); mNote(ch[k] * 1.006, musT, STEP * 8.4, 0.03, 'sine', 0.9); }      // podloga
      mNote(ch[ARP[(st + (bar % 2 ? 3 : 0)) % 8]] * 2, musT, 0.42, st % 2 ? 0.03 : 0.045, 'sine', 0.012);                                                                // razlozeni akord
      if (st === 0 || st === 5) mNote(ch[0] / 2, musT, 0.6, 0.09, 'sine', 0.02);                                                                                         // bas
      if (bar % 8 >= 4 && st % 4 === 2) mNote(ch[2] * 4, musT, 0.3, 0.012, 'sine', 0.01);                                                                               // zvonce u drugoj polovini
      musT += STEP; musI++;
    }
  }
  function musStart() {
    if (musTimer || !musicOn() || document.hidden) return; var ac = audio(); if (!ac || !MUS) return;
    MUS.gain.cancelScheduledValues(ac.currentTime); MUS.gain.setTargetAtTime(0.55, ac.currentTime, 1.2); musT = ac.currentTime + 0.12; musTimer = setInterval(musTick, 120); musTick();
  }
  function musStop() { if (musTimer) { clearInterval(musTimer); musTimer = null; } if (AC && MUS) { MUS.gain.cancelScheduledValues(AC.currentTime); MUS.gain.setTargetAtTime(0, AC.currentTime, 0.25); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) musStop(); else musStart(); });
  document.addEventListener('pointerdown', function () { musStart(); }, { passive: true });
  /* ---------- "sok": ono sto se desava po celom ekranu kad je potez jak ---------- */
  var HEAT = 0, heatSet = 0;
  function cellPx(r, c) { var S = $('s-game').getBoundingClientRect(), C = cv.getBoundingClientRect(); return [C.left - S.left + ox + (c + 0.5) * cs, C.top - S.top + oy + (r + 0.5) * cs]; }
  function retrig(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
  // pow 1..5: prsten udara, bljesak ekrana, trzaj table, iskre koje lete preko celog ekrana
  function juice(pow, r, c, col) {
    HEAT = Math.min(1, HEAT + pow * 0.2); if (REDUCED) return;
    var jx = $('jx'); if (!jx) return; var p = cellPx(r, c), i, e;
    e = document.createElement('i'); e.className = 'jx-ring'; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; e.style.color = col || LIME; e.style.setProperty('--s', (1.6 + pow * 1.5).toFixed(1)); jx.appendChild(e); setTimeout(function (x) { x.remove(); }, 760, e);
    if (pow >= 2) { retrig(cv, 'punch'); var fl = $('jx-fl'); fl.style.setProperty('--a', Math.min(0.5, 0.07 * pow).toFixed(2)); fl.style.color = col || LIME; retrig(fl, 'go'); }
    if (pow >= 3) for (i = 0; i < 5 * pow && jx.childNodes.length < 70; i++) {
      var an = Math.random() * 6.283, d = 90 + Math.random() * (60 + pow * 70); e = document.createElement('i'); e.className = 'jx-sp' + (i % 3 === 0 ? ' w' : '');
      e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; e.style.color = i % 4 === 0 ? '#ffffff' : (col || LIME); e.style.setProperty('--dx', (Math.cos(an) * d).toFixed(0) + 'px'); e.style.setProperty('--dy', (Math.sin(an) * d - 30).toFixed(0) + 'px'); e.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg'); e.style.animationDuration = (0.5 + Math.random() * 0.45).toFixed(2) + 's';
      jx.appendChild(e); setTimeout(function (x) { x.remove(); }, 1000, e);
    }
  }
  function streak(r, c, vert, col, big) {                              // svetla traka kroz ceo ekran u pravcu strele
    if (REDUCED) return; var jx = $('jx'); if (!jx || jx.childNodes.length > 80) return; var p = cellPx(r, c), e = document.createElement('i'); e.className = 'jx-st'; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; e.style.color = col || LIME; e.style.setProperty('--h', Math.round(cs * (big ? 0.62 : 0.34)) + 'px'); e.style.setProperty('--rot', vert ? '90deg' : '0deg'); jx.appendChild(e); setTimeout(function (x) { x.remove(); }, 520, e);
  }
  function hitStop(bs) { if (REDUCED || !G) return; for (var i = 0; i < bs.length; i++) if (bs[i].k === 'b' || bs[i].k === 'c') { G.hs = performance.now() + (bs[i].big || bs[i].all ? 90 : 60); return; } }
  function beamFx(bs) { hitStop(bs); bs.forEach(function (b, i) { if (i > 5) return; if (b.k === 'h') streak(b.r, b.c == null ? 3 : b.c, false, LIME, bs.length > 3); else if (b.k === 'v') streak(b.r == null ? 3 : b.r, b.c, true, LIME, bs.length > 3); }); }
  // preostali potez leti iz brojaca poteza do polja na tabli
  function shot(r, c, cb) {
    var jx = $('jx'), e; if (REDUCED || !jx || !jx.animate) { cb(r, c); return; }
    var S = $('s-game').getBoundingClientRect(), m = $('moves').getBoundingClientRect(), p = cellPx(r, c), x0 = m.left + m.width / 2 - S.left, y0 = m.top + m.height / 2 - S.top, dx = p[0] - x0, dy = p[1] - y0, an = Math.atan2(dy, dx).toFixed(3);
    e = document.createElement('i'); e.className = 'jx-shot'; e.style.left = x0 + 'px'; e.style.top = y0 + 'px'; jx.appendChild(e);
    var done = false, fin = function () { if (done) return; done = true; e.remove(); cb(r, c); };
    try { e.animate([{ transform: 'translate(0,0) rotate(' + an + 'rad) scaleX(.3)' }, { transform: 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) rotate(' + an + 'rad) scaleX(1.5)' }], { duration: 200, easing: 'cubic-bezier(.45,0,.9,.55)' }).onfinish = fin; } catch (er) { fin(); }
    setTimeout(fin, 320);
  }
  function combo(n) { var e = $('cmb'); if (!e) return; if (n < 2) { e.classList.remove('on'); return; } e.textContent = '×' + n; e.classList.add('on'); retrig(e, 'hit'); e.style.setProperty('--k', Math.min(1, (n - 2) / 5).toFixed(2)); }
  function heatTick() { if (HEAT <= 0.002 && !heatSet) return; HEAT *= 0.988; if (HEAT < 0.004) HEAT = 0; var v = Math.round(HEAT * 40); if (v !== heatSet) { heatSet = v; var ry = $('jx-rays'), gw = $('jx-glow'); if (ry) ry.style.opacity = (v / 40 * 0.9).toFixed(3); if (gw) gw.style.opacity = (v / 40 * 0.85).toFixed(3); if (AC && MUSF) MUSF.frequency.setTargetAtTime(1500 + HEAT * 3200, AC.currentTime, 0.2); } }
  function bump(id) { var e = document.getElementById(id); if (!e || REDUCED) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
  function buzz(ms) { if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }

  /* ---------- nivoi: izvedeni iz broja nivoa, uvek isti za sve ---------- */
  function rng(seed) { var s = (seed * 2654435761) >>> 0; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
  var COLS = 7, ROWS = 8, MAXLVL = 80;
  var MOVADJ = { 13: -5, 46: -3, 73: -3, 48: 4, 59: 3, 60: 4, 67: 2, 72: 4 }, HARD = { 48: 1, 51: 1, 54: 1, 60: 1, 61: 1, 63: 1, 67: 1, 68: 1, 69: 1, 72: 1 }, SOFT = { 48: 1, 60: 1 };   // SOFT: bez dvostrukog leda uz ivicu table (tamo je odlucivala sreca)
  function levelDef(n) {
    var r = rng(n * 7 + 3), kinds = n <= 2 ? 4 : n <= 9 ? 5 : 6, goals = [], ice = [];
    var pick = function (k) { var a = []; while (a.length < k) { var t = Math.floor(r() * kinds); if (a.indexOf(t) < 0) a.push(t); } return a; };
    var tier = Math.min(1, n / 60);                                   // 0 lako ... 1 tesko
    if (n === 1) goals = [{ k: 't', t: 0, n: 12 }];
    else if (n === 2) goals = [{ k: 't', t: 1, n: 10 }, { k: 't', t: 2, n: 10 }];
    else if (n % 3 === 0) {
      var pat = Math.floor(r() * 4), cells = {};
      for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
        var on = n < 9 ? (y >= 3 && y <= 5 && x >= 1 && x <= 5) : pat === 0 ? (y >= 2 && y <= 5 && x >= 1 && x <= 5) : pat === 1 ? ((x + y) % 2 === 0 && y >= 1 && y <= 6) : pat === 2 ? (y >= ROWS - 4 && y <= ROWS - 2) : (Math.abs(x - y + 1) <= 1);
        if (n < 40 && (x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1)) on = false;
        if (on) cells[y + '_' + x] = n > 40 && r() < 0.2 ? 2 : 1;
      }
      var keys = Object.keys(cells), cap = Math.round(9 + tier * 8);
      while (keys.length > cap) { var di = Math.floor(r() * keys.length); delete cells[keys[di]]; keys.splice(di, 1); }
      if (SOFT[n]) keys.forEach(function (kk) { var pp = kk.split('_'); if (+pp[0] === 0 || +pp[0] === ROWS - 1 || +pp[1] === 0 || +pp[1] === COLS - 1) cells[kk] = 1; });
      ice = cells; var cnt = Object.keys(cells).length;
      goals = [{ k: 'ice', n: cnt }]; if (n > 12) goals.push({ k: 't', t: pick(1)[0], n: 8 + Math.round(tier * 6) });
    } else {
      var k = n < 6 ? 2 : (n % 4 === 1 ? 3 : 2), ts = pick(k);
      goals = ts.map(function (t) { return { k: 't', t: t, n: (k === 3 ? 10 : 14) + Math.round(tier * 6) + Math.floor(r() * 4) }; });
    }
    var moves = n === 1 ? 14 : n === 2 ? 16 : Math.round(22 + (Object.keys(ice).length ? (n < 9 ? -4 : 12) : 2) + tier * 5 - (n % 5 === 4 ? 2 : 0));
    // kutije (od 13. nivoa): razbijaju se spajanjem pored njih; lanci (od 22.): figura pod lancem se ne pomera dok se ne spoji u nizu
    var boxes = {}, locks = {}, free = function (key) { return !ice[key] && !boxes[key] && !locks[key]; }, put = function (map, cnt, val, y0, y1) { var g = 0; while (cnt > 0 && g++ < 200) { var key = (y0 + Math.floor(r() * (y1 - y0 + 1))) + '_' + Math.floor(r() * COLS); if (free(key)) { map[key] = typeof val === 'function' ? val() : val; cnt--; } } };
    if (n >= 13 && n % 3 === 1) { put(boxes, Math.round(5 + tier * 5), function () { return n > 34 && r() < 0.3 ? 2 : 1; }, 3, 6); goals = [{ k: 'box', n: Object.keys(boxes).length }].concat(goals.slice(0, 1).map(function (g) { return { k: g.k, t: g.t, n: Math.max(8, Math.round(g.n * 0.6)) }; })); moves = Math.round(26 + tier * 5); }
    if (n >= 22 && n % 5 === 2) { put(locks, Math.round(4 + tier * 4), 1, 1, 6); moves += 3; }
    moves += MOVADJ[n] || 0;
    return { n: n, kinds: kinds, goals: goals, ice: ice, boxes: boxes, locks: locks, moves: moves, hard: !!HARD[n] };
  }

  /* ---------- tabla ---------- */
  var cv = $('cv'), cx = cv.getContext('2d'), stage = $('stage');
  var G = null, cs = 48, ox = 0, oy = 0, dpr = 1, uid = 1, stW = 0;
  function newTile(t, r, c, fromY) { return { id: uid++, t: t, sp: 0, r: r, c: c, x: c, y: fromY == null ? r : fromY, vy: 0, s: 1, a: 1, sq: 0 }; }
  function at(r, c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS ? G.g[r][c] : null; }
  function randT() { return Math.floor(Math.random() * G.def.kinds); }
  function wouldMatch(r, c, t) {
    var a = at(r, c - 1), b = at(r, c - 2), d = at(r - 1, c), e = at(r - 2, c);
    return (a && b && a.t === t && b.t === t) || (d && e && d.t === t && e.t === t);
  }
  function fillFresh() {
    for (var tries = 0; tries < 60; tries++) {
      G.g = []; for (var r = 0; r < ROWS; r++) { G.g.push([]); for (var c = 0; c < COLS; c++) { var t, k = 0; do { t = randT(); } while (wouldMatch(r, c, t) && ++k < 20); G.g[r][c] = newTile(t, r, c); } }
      if (findMove()) return;
    }
  }
  // dnevni lov: jedan vec predjen nivo dnevno (isti za taj dan), prva pobeda donosi pojacanje; sedmi dan zaredom sva tri
  var DAILY = 0;
  function dKey(off) { var d = new Date(Date.now() - (off || 0) * 86400000); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dailyLvl() { var top = Math.min(MAXLVL, SAVE.lvl) - (finished() ? 0 : 1); if (top < 3) return 0; var k = dKey(), h = 7, i; for (i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 100003; var lo = Math.max(1, Math.ceil(top / 2)); return lo + h % (top - lo + 1); }
  function dailyDone() { return SAVE.dd === dKey(); }
  function dailyRun() { return SAVE.dd === dKey() || SAVE.dd === dKey(1) ? (SAVE.dn || 0) : 0; }
  function dailyPrize(n) { return n % 7 === 0 ? ['čekić, mešanje i +5 poteza', 'hsm'] : [['čekić', 'h'], ['mešanje', 's'], ['+5 poteza', 'm']][(n - 1) % 3]; }
  function dailyPaint() { var b = $('b-day'); if (!b) return; var n = dailyLvl(), done = dailyDone(), run = dailyRun(); b.hidden = !n; if (!n) return; b.classList.toggle('done', done); b.disabled = done;
    b.innerHTML = '<span><small>DNEVNI LOV' + (run ? ' · NIZ ' + run : '') + '</small><b>' + (done ? 'ULOVLJEN · NOVI SUTRA' : 'NIVO ' + n + ' · ' + dailyPrize(run + 1)[0].toUpperCase()) + '</b></span><i>' + (done ? '✓' : 'IGRAJ') + '</i>'; }
  function start(n) {
    var def = levelDef(n);
    G = { def: def, g: [], ice: {}, moves: def.moves, score: 0, goals: def.goals.map(function (g) { return { k: g.k, t: g.t, n: g.n, left: g.n }; }), busy: false, sel: null, over: false, parts: [], floats: [], shake: 0, hintT: performance.now() + 1200, hint: null, cascade: 0, dying: [], beams: [], fx: [], dl: {}, idleT: 0 };
    for (var key in def.ice) G.ice[key] = def.ice[key];
    G.daily = DAILY === n && !dailyDone(); DAILY = 0;
    closeCard(); combo(0); HEAT = 0; var os = stage.querySelector('.tip.say'); if (os) os.remove(); $('goals').innerHTML = ''; G.zc = setZone(n)[1]; fillFresh();
    for (var bk in def.boxes) { var bp = bk.split('_'), bt = G.g[+bp[0]][+bp[1]]; bt.t = -2; bt.sp = 5; bt.hp = def.boxes[bk]; }
    for (var lk in def.locks) { var lp = lk.split('_'); G.g[+lp[0]][+lp[1]].lock = 1; }
    for (var fx = 0; fx < 40 && (!findMove() || findGroups().length); fx++) { for (var rr = 0; rr < ROWS; rr++) for (var cc = 0; cc < COLS; cc++) { var q = G.g[rr][cc]; if (q.sp !== 5) q.t = randT(); } }
    // niz pobeda donosi posebne figure na pocetku
    G.ws = SAVE.ws || 0; G.bonus = [];
    if (G.ws >= 3) (G.ws >= 5 ? [1 + Math.floor(Math.random() * 2), 3] : [1 + Math.floor(Math.random() * 2)]).forEach(function (sp) { for (var k = 0; k < 80; k++) { var q = G.g[1 + Math.floor(Math.random() * (ROWS - 2))][Math.floor(Math.random() * COLS)]; if (q && !q.sp && !q.lock && G.bonus.indexOf(q) < 0) { q.sp = sp; G.bonus.push(q); break; } } });
    palBuild(); show('s-game'); layout(); hud(); tip(n); paintBst(); pal('in');
    // figure upadaju odozgo
    var now0 = performance.now(), gS = G, sg = $('s-game');
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var t = G.g[r][c]; t.y = r - ROWS - 0.6 - (ROWS - 1 - r) * 0.22; if (!REDUCED) t.fd = now0 + 60 + c * 36 + (ROWS - 1 - r) * 20; }
    sg.classList.remove('enter'); void sg.offsetWidth; sg.classList.add('enter'); setTimeout(function () { if (G === gS) sg.classList.remove('enter'); }, 1300);
    G.busy = true; settle().then(function () { if (G !== gS) return; G.busy = false; if (G.hintT > 0) G.hintT = performance.now(); stamp('KRENI!', 'go'); SFX.go(); if (G.bonus.length) setTimeout(function () { if (G !== gS) return; G.bonus.forEach(function (q) { if (G.g[q.r][q.c] === q) bornFx(q); }); SFX.make(1); toast('NIZ POBEDA ' + G.ws); }, 260); else if (G.def.hard) say('Težak nivo. Čuvaj posebne figure.', 2600); });
  }
  function layout() {
    var b = stage.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(b.width * dpr); cv.height = Math.round(b.height * dpr);
    cs = Math.floor(Math.min((b.width - (b.width < 480 ? 8 : 16)) / COLS, (b.height - 24) / ROWS, 104));   // na telefonu tanji okvir: vece figure, lakse za prst
    ox = Math.round((b.width - cs * COLS) / 2 * dpr) / dpr; oy = Math.floor((b.height - cs * ROWS) / 2); stW = b.width; palPlace(b);
  }
  window.addEventListener('resize', function () { if (G) layout(); });

  /* ---------- pravila ---------- */
  function findGroups() {
    var runs = [], r, c, k, t;
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS;) { t = at(r, c); if (!t || t.sp >= 4) { c++; continue; } k = c + 1; while (k < COLS && at(r, k) && at(r, k).sp < 4 && at(r, k).t === t.t) k++; if (k - c >= 3) { var cells = []; for (var i = c; i < k; i++) cells.push([r, i]); runs.push({ dir: 'h', cells: cells }); } c = k; }
    for (c = 0; c < COLS; c++) for (r = 0; r < ROWS;) { t = at(r, c); if (!t || t.sp >= 4) { r++; continue; } k = r + 1; while (k < ROWS && at(k, c) && at(k, c).sp < 4 && at(k, c).t === t.t) k++; if (k - r >= 3) { var cl = []; for (var j = r; j < k; j++) cl.push([j, c]); runs.push({ dir: 'v', cells: cl }); } r = k; }
    // spoji nizove koji se seku u jednu grupu
    var groups = [], used = runs.map(function () { return false; });
    runs.forEach(function (run, i) {
      if (used[i]) return; used[i] = true;
      var g = { cells: {}, runs: [run] }, grew = true;
      run.cells.forEach(function (p) { g.cells[p[0] + '_' + p[1]] = p; });
      while (grew) { grew = false; runs.forEach(function (o, j) { if (used[j]) return; if (o.cells.some(function (p) { return g.cells[p[0] + '_' + p[1]]; })) { used[j] = true; grew = true; g.runs.push(o); o.cells.forEach(function (p) { g.cells[p[0] + '_' + p[1]] = p; }); } }); }
      groups.push(g);
    });
    return groups;
  }
  function specialFor(g) {
    var maxLen = 0, hasH = false, hasV = false;
    g.runs.forEach(function (r) { maxLen = Math.max(maxLen, r.cells.length); if (r.dir === 'h') hasH = true; else hasV = true; });
    if (maxLen >= 5) return 4;              // ULOV: cisti celu vrstu
    if (hasH && hasV) return 3;             // bomba
    if (maxLen === 4) return g.runs[0].dir === 'h' ? 2 : 1;   // strela: vodoravan niz daje uspravnu strelu i obrnuto
    return 0;
  }
  function canMove(t) { return t && t.sp !== 5 && !t.lock; }   // kutija i figura pod lancem ne mogu da se pomeraju
  function isSp(t) { return t.sp >= 1 && t.sp <= 4; }
  function swapData(a, b) { var ar = a.r, ac = a.c; G.g[a.r][a.c] = b; G.g[b.r][b.c] = a; a.r = b.r; a.c = b.c; b.r = ar; b.c = ac; }
  function findMove() {
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var a = at(r, c); if (!a) continue;
      var nb = [[r, c + 1], [r + 1, c]];
      for (var i = 0; i < 2; i++) {
        var b = at(nb[i][0], nb[i][1]); if (!b || !canMove(a) || !canMove(b)) continue;
        if (isSp(a) || isSp(b)) return [a, b];
        swapData(a, b); var ok = findGroups().length > 0; swapData(a, b);
        if (ok) return [a, b];
      }
    }
    return null;
  }
  // skup polja koja se ciste, sa lancanim aktiviranjem posebnih figura
  function expand(seed, beams) {
    var out = {}, q = seed.slice(), mute = {};
    seed.forEach(function (p) { if (p[2]) mute[p[0] + '_' + p[1]] = 1; });   // polja oznacena trecim clanom se ciste, ali se figura na njima ne aktivira
    while (q.length) {
      var p = q.pop(), key = p[0] + '_' + p[1]; if (out[key]) continue;
      var t = at(p[0], p[1]); if (!t) continue; out[key] = p;
      if (t.sp && !mute[key] && !t.lock) {                              // figura pod lancem se samo oslobadja, ne aktivira se
        var i;
        if (t.sp === 1) { for (i = 0; i < COLS; i++) q.push([p[0], i]); beams.push({ k: 'h', r: p[0], c: p[1] }); }
        else if (t.sp === 2) { for (i = 0; i < ROWS; i++) q.push([i, p[1]]); beams.push({ k: 'v', c: p[1], r: p[0] }); }
        else if (t.sp === 3) { for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) q.push([p[0] + dr, p[1] + dc]); beams.push({ k: 'b', r: p[0], c: p[1] }); }
        else if (t.sp === 4) { var cnt = {}, best = 0, bt = 0; for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var x = at(r, c); if (x && x.sp < 4) { cnt[x.t] = (cnt[x.t] || 0) + 1; if (cnt[x.t] > best) { best = cnt[x.t]; bt = x.t; } } } var tg = allOf(bt); tg.forEach(function (z) { q.push(z); }); beams.push({ k: 'c', r: p[0], c: p[1], to: tg }); }
      }
    }
    return Object.keys(out).map(function (k) { return out[k]; });
  }
  function allOf(t) { var a = []; for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var x = at(r, c); if (x && x.t === t && x.sp < 4) a.push([r, c]); } return a; }

  /* ---------- tok poteza ---------- */
  function backOut(k) { var c1 = 1.25, q = k - 1; return 1 + (c1 + 1) * q * q * q + c1 * q * q; }
  function tween(t, dur, lift) { if (REDUCED) return; t.tw = { t0: performance.now(), fx: t.x, fy: t.y, dur: dur, lift: lift || 0 }; }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, REDUCED ? Math.min(ms, 40) : ms); }); }
  function settle() { var g0 = G; return new Promise(function (res) { (function chk() { if (G !== g0 || !G) return res(); var moving = false; for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var t = G.g[r][c]; if (t && (Math.abs(t.y - t.r) > 0.001 || Math.abs(t.x - t.c) > 0.001)) moving = true; } if (moving) requestAnimationFrame(chk); else res(); })(); }); }
  function hitBox(t, dl) {
    var st = t.hp > 1; t.hp--; t.s = 1.18; t.wob = performance.now() + (dl || 0); burst(t.c, t.r, st ? '#9a9aa4' : '#c98a4b', 7, dl, 'chip'); SFX.box(t.hp > 0);
    if (t.hp > 0) return;
    G.goals.forEach(function (g, gi) { if (g.k === 'box' && g.left > 0) fly(t.r, t.c, gi, 'box'); }); goalHit('box', null, 1);
    t.dying = performance.now() + (dl || 0); G.dying.push(t); G.g[t.r][t.c] = null; burst(t.c, t.r, '#8a5a2b', 12, dl, 'chip'); burst(t.c, t.r, '#e7cfa8', 4, dl, 'sq'); fx({ k: 'ring', x: t.c + 0.5, y: t.r + 0.5, col: '#e7cfa8', r0: 0.3, r1: 0.8, w: 0.1, dur: 300, delay: dl });
  }
  function clearCells(cells, makeAt) {
    // makeAt: {r,c,sp,t} - na tom polju umesto brisanja nastaje posebna figura
    var n = 0;
    cells.forEach(function (p) {
      var t = at(p[0], p[1]); if (!t) return;
      var key = p[0] + '_' + p[1], dl = (G.dl && G.dl[key]) || 0;
      if (G.ice[key]) { G.ice[key]--; fx({ k: 'cell', x: p[1] + 0.5, y: p[0] + 0.5, col: '#dff4ff', dur: 260, delay: dl }); SFX.ice(); if (G.ice[key]) burst(p[1], p[0], '#bfe9ff', 5, dl, 'tri'); if (!G.ice[key]) { delete G.ice[key]; G.goals.forEach(function (g, gi) { if (g.k === 'ice' && g.left > 0) fly(p[0], p[1], gi, 'ice'); }); goalHit('ice', null, 1); burst(p[1], p[0], '#bfe9ff', 11, dl, 'tri'); fx({ k: 'ring', x: p[1] + 0.5, y: p[0] + 0.5, col: '#bfe9ff', r0: 0.35, r1: 0.75, w: 0.09, dur: 320, delay: dl }); } }
      if (t.sp === 5) { if (t.hitAt !== G.wave) { t.hitAt = G.wave; hitBox(t, dl); } return; }
      if (t.lock) { t.lock = 0; t.s = 1.25; burst(p[1], p[0], '#d9d9d4', 9, dl, 'chip'); fx({ k: 'ring', x: p[1] + 0.5, y: p[0] + 0.5, col: '#e4e4de', r0: 0.35, r1: 0.8, w: 0.1, dur: 320, delay: dl }); SFX.lock(); if (!(makeAt && makeAt.r === p[0] && makeAt.c === p[1])) return; }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nb = at(p[0] + d[0], p[1] + d[1]); if (nb && nb.sp === 5 && nb.hitAt !== G.wave) { nb.hitAt = G.wave; hitBox(nb, dl); } });
      if (makeAt && makeAt.r === p[0] && makeAt.c === p[1]) return;
      if (t.sp !== 4) { G.goals.forEach(function (g, gi) { if (g.k === 't' && g.t === t.t && g.left > 0) fly(p[0], p[1], gi, t.t); }); goalHit('t', t.t, 1); }
      t.dying = performance.now() + dl; G.dying.push(t); G.g[p[0]][p[1]] = null; n++;
      burst(p[1], p[0], t.sp === 4 || !KINDS[t.t] ? LIME : KINDS[t.t].bg, t.to ? 4 : 7 + Math.min(5, (G.cascade || 1) - 1), dl);
    });
    if (makeAt) { var m = at(makeAt.r, makeAt.c); if (m) { m.sp = makeAt.sp; if (makeAt.sp === 4) m.t = -1; bornFx(m); SFX.make(makeAt.sp); G.floats.push({ x: m.c, y: m.r - 0.62, t: performance.now() + 240, txt: makeAt.sp === 4 ? 'ULOV!' : makeAt.sp === 3 ? 'BOMBA!' : 'STRELA!', col: LIME, sz: 0.44 }); } }
    return n;
  }
  function goalHit(k, t, n) { G.goals.forEach(function (g) { if (g.k === k && (k !== 't' || g.t === t) && g.left > 0) g.left = Math.max(0, g.left - n); }); }
  function drop() {
    for (var c = 0; c < COLS; c++) {
      var write = ROWS - 1;
      var nowD = performance.now(), ord = 0;
      for (var r = ROWS - 1; r >= 0; r--) { var t = G.g[r][c]; if (t) { if (r !== write) { G.g[write][c] = t; G.g[r][c] = null; t.r = write; if (!REDUCED) t.fd = nowD + ord++ * 13; } write--; } }
      for (var k = write, i = 1; k >= 0; k--, i++) { var nt = newTile(randT(), k, c, -i - 0.3); if (!REDUCED) nt.fd = nowD + 18 + ord++ * 13; G.g[k][c] = nt; }
    }
  }
  function addScore(n, r, c, o) { G.score += n; if (r != null) G.floats.push({ x: c, y: r, t: performance.now(), txt: '+' + n, col: o && o.col, sz: o && o.sz }); }
  async function resolve(prefer) {
    var g0 = G; G.cascade = 0; combo(0);
    for (;;) {
      var groups = findGroups(); if (!groups.length) break;
      G.cascade++; G.wave = (G.wave || 0) + 1;
      var seed = [], makes = [], beams = [];
      groups.forEach(function (g) {
        var cells = Object.keys(g.cells).map(function (k) { return g.cells[k]; }), sp = specialFor(g), mk = null;
        if (sp) { var spot = cells[Math.floor(cells.length / 2)]; if (prefer) cells.forEach(function (p) { if ((p[0] === prefer[0].r && p[1] === prefer[0].c) || (p[0] === prefer[1].r && p[1] === prefer[1].c)) spot = p; }); mk = { r: spot[0], c: spot[1], sp: sp, t: at(spot[0], spot[1]).t }; makes.push(mk); cells.forEach(function (p) { var q = at(p[0], p[1]); if (q && !q.lock && !(p[0] === mk.r && p[1] === mk.c)) q.to = mk; }); }
        cells.forEach(function (p) { seed.push(p); });
        var gy = 0, gx = 0, g0t = at(cells[0][0], cells[0][1]); cells.forEach(function (p) { gy += p[0]; gx += p[1]; }); gy = gy / cells.length + 0.5; gx = gx / cells.length + 0.5;
        var gcol = g0t && KINDS[g0t.t] ? shade(KINDS[g0t.t].bg, 0.35) : LIME;
        fx({ k: 'ring', x: gx, y: gy, col: gcol, r0: 0.5, r1: 1.1 + cells.length * 0.16 + G.cascade * 0.12, w: 0.14, dur: 360 }); if (G.cascade >= 2 || cells.length > 3) fx({ k: 'rays', x: gx, y: gy, col: '#ffffff', dur: 380 });
      });
      var all = expand(seed, beams);
      // posebna figura koja upravo nastaje ne sme odmah da se aktivira
      var mkAt = {}; makes.forEach(function (m) { mkAt[m.r + '_' + m.c] = m; });
      var n = 0; G.beams = G.beams.concat(beams.map(function (b) { b.t = performance.now(); return b; }));
      G.dl = stagger(all, beams); var md = maxDl(G.dl); kick(beams, all);
      all.forEach(function (p) { n += clearCells([p], mkAt[p[0] + '_' + p[1]] || null); }); G.dl = {};
      var mid = all[Math.floor(all.length / 2)];
      addScore(n * 10 * G.cascade + makes.length * 40, mid[0], mid[1], G.cascade > 1 ? { col: LIME, sz: Math.min(0.8, 0.5 + G.cascade * 0.06) } : null);
      if (G.cascade === 3) praise('DOBRO!'); else if (G.cascade === 4) praise('SJAJNO!'); else if (G.cascade === 5) praise('BRUTALNO!'); else if (G.cascade >= 6 && G.cascade % 2 === 0) praise('ČOPOR!');
      SFX.pop(G.cascade, n); if (beams.length) { SFX.blast(beams); G.shake = 9 + Math.min(8, beams.length * 2); buzz(22); beamFx(beams); } else buzz(8);
      combo(G.cascade); if (beams.length || G.cascade >= 2) juice(beams.length ? beamPow(beams) : Math.min(3, G.cascade - 1), mid[0], mid[1], beams.length ? '#ffffff' : G.zc || LIME);
      if (beams.length || G.cascade >= 2) pal('hop');
      if (!beams.length && G.cascade >= 2) G.shake = Math.min(8, 1.5 + G.cascade * 1.5);
      hud(); prefer = null;
      await wait(210 + Math.min(260, md)); if (G !== g0) return;
      drop(); await settle(); if (G !== g0) return; await wait(60); if (G !== g0) return;
    }
    var wv = G.wave; setTimeout(function () { if (G === g0 && G.wave === wv) combo(0); }, 1000);   // brojac niza se sam skloni
  }
  async function fire(cells) {           // aktiviranje posebnih figura potezom
    var gA = G, wind = 0; if (!REDUCED) cells.forEach(function (p) { var q = at(p[0], p[1]); if (q && isSp(q)) { q.s = 1.45; q.born = performance.now(); wind = 1; } });
    if (wind) { SFX.charge(); await wait(120); if (G !== gA) return; }                  // zalet: figura nabrekne i zasija, pa tek onda udari
    G.wave = (G.wave || 0) + 1; var beams = [], all = expand(cells, beams), n = 0;
    var nowF = performance.now(); G.beams = G.beams.concat(beams.map(function (b) { b.t = nowF; return b; }));
    var live = G.beams.filter(function (b) { return nowF - b.t < 40; }); G.dl = stagger(all, live); var md = maxDl(G.dl); kick(live, all);
    all.forEach(function (p) { n += clearCells([p], null); }); G.dl = {};
    addScore(n * 12, all[0][0], all[0][1]); if (live.length) { SFX.blast(live); G.shake = 11 + Math.min(10, live.length * 2); buzz(28); beamFx(live); } else { SFX.pop(1, 1); G.shake = 5; buzz(14); } hud();
    juice(live.length ? beamPow(live) : 2, all[0][0], all[0][1], live.length ? '#ffffff' : G.zc || LIME); if (live.length) pal('hop');
    var g0 = G; await wait(230 + Math.min(300, md)); if (G !== g0) return; drop(); await settle(); if (G !== g0) return; await wait(60);
  }
  async function trySwap(a, b, dg) {
    if (G.busy || G.over || !a || !b) return;
    if (!canMove(a) || !canMove(b)) { G.sel = null; SFX.bad(); buzz(30); (canMove(a) ? b : a).wob = performance.now(); return; }
    G.busy = true; G.sel = null; G.hint = null; G.hintT = performance.now(); var g1 = G;
    swapData(a, b); if (dg && !REDUCED) { a.x += dg[0]; a.y += dg[1]; } tween(a, 190, 0.17); tween(b, 190, -0.08); SFX.swap(); await settle(); if (G !== g1) return;
    var special = isSp(a) || isSp(b), groups = findGroups();
    if (!special && !groups.length) { swapData(a, b); tween(a, 170, 0.08); tween(b, 170, -0.04); a.wob = b.wob = performance.now() + 150; SFX.bad(); buzz(30); await settle(); await wait(180); if (G === g1) free(); return; }
    G.moves--; hud(); if (G.moves === 5 && G.def.moves > 8) { stamp('JOŠ 5 POTEZA', 'warn5'); SFX.warn(); say('Još 5 poteza. Biraj pažljivo.', 2400); } var tp = document.querySelector('.tip:not(.say)'); if (tp && G.moves < G.def.moves - 1) tp.remove();
    if (special) {
      var cells = [];
      if (a.sp === 4 || b.sp === 4) {
        var col = a.sp === 4 ? a : b, oth = a.sp === 4 ? b : a;
        if (oth.sp === 4) { for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) cells.push([r, c, 1]); praise('ČOPOR!'); }
        else {
          var same = allOf(oth.t);
          // ULOV sa strelom ili bombom: sve figure te vrste postaju takve posebne figure i odmah se aktiviraju
          if (oth.sp) { same.forEach(function (p) { var x = at(p[0], p[1]); if (!x.sp && !x.lock) { x.sp = oth.sp === 3 ? 3 : 1 + Math.floor(Math.random() * 2); x.s = 1.3; x.born = performance.now(); } }); G.beams.push({ k: 'c', r: col.r, c: col.c, to: same, t: performance.now() }); SFX.ulov(); await wait(330); if (G !== g1) return; }
          cells = same.map(function (p) { return [p[0], p[1]]; }); cells.push([col.r, col.c, 1]);
        }
        G.beams.push({ k: 'c', r: col.r, c: col.c, to: oth.sp ? null : same, all: oth.sp === 4, t: performance.now() }); if (!oth.sp || oth.sp === 4) SFX.ulov();
      } else if (isSp(a) && isSp(b)) {
        // dve posebne figure zajedno: jaci udar oko mesta spajanja
        var R = a.r, C = a.c, i2, j2, now2 = performance.now(), both3 = a.sp === 3 && b.sp === 3, mix = (a.sp === 3) !== (b.sp === 3);
        cells.push([a.r, a.c, 1]); cells.push([b.r, b.c, 1]);
        if (both3) { for (i2 = -2; i2 <= 2; i2++) for (j2 = -2; j2 <= 2; j2++) cells.push([R + i2, C + j2]); G.beams.push({ k: 'b', r: R, c: C, big: 1, t: now2 }); praise('BUM!'); }
        else { var wd = mix ? 1 : 0; for (i2 = -wd; i2 <= wd; i2++) { for (j2 = 0; j2 < COLS; j2++) cells.push([R + i2, j2]); for (j2 = 0; j2 < ROWS; j2++) cells.push([j2, C + i2]); if (R + i2 >= 0 && R + i2 < ROWS) G.beams.push({ k: 'h', r: R + i2, c: C, t: now2 }); if (C + i2 >= 0 && C + i2 < COLS) G.beams.push({ k: 'v', c: C + i2, r: R, t: now2 }); } }
      } else { if (isSp(a)) cells.push([a.r, a.c]); if (isSp(b)) cells.push([b.r, b.c]); }
      await fire(cells); if (G !== g1) return;
    }
    await resolve([a, b]); if (G !== g1) return;
    await finishTurn(); if (G !== g1) return;
    free();
  }
  async function finishTurn() {
    var done = G.goals.every(function (g) { return g.left === 0; });
    if (done) {
      G.over = true; G.won = true; hud(); pal('cheer');
      // preostali potezi se pretvaraju u bodove
      var g0 = G, w = winSave(G.score + G.moves * 60);          // napredak se cuva odmah: izlazak tokom odbrojavanja ne sme da ponisti pobedu
      combo(0); if (!REDUCED) { stamp('ULOVLJENO!', 'win'); SFX.praise(); HEAT = 1; confetti(24); buzz(40); await wait(G.moves ? 480 : 620); if (G !== g0) return; }
      for (var i = G.moves, i0 = i; i > 0; i--) {
        G.moves--; G.score += 60; hud(); SFX.count(i0 - i);
        shot(Math.floor(Math.random() * ROWS), Math.floor(Math.random() * COLS), function (br, bc) { if (G !== g0) return; var bt = at(br, bc); if (bt) bt.s = 1.26; G.floats.push({ x: bc, y: br, t: performance.now(), txt: '+60', col: LIME, sz: 0.4 }); fx({ k: 'ring', x: bc + 0.5, y: br + 0.5, col: LIME, r0: 0.3, r1: 0.8, w: 0.12, dur: 300 }); burst(bc, br, LIME, 4, 0, 'star'); });
        await wait(i0 > 24 ? 42 : i0 > 16 ? 55 : 72); if (G !== g0) return;
      }
      if (i0) { await wait(300); if (G !== g0) return; }
      return winCard(w);
    }
    if (G.moves <= 0) { G.over = true; G.lost = true; G.lostAt = performance.now(); pal('sad'); return lose(); }
    if (!findMove()) { await shuffle(); }
  }
  async function shuffle() {
    var pos = [], list = [], r, c; for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) { var q = G.g[r][c]; if (q && canMove(q)) { pos.push([r, c]); list.push(q); } }
    for (var tries = 0; tries < 80; tries++) {
      for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = list[i]; list[i] = list[j]; list[j] = x; }
      list.forEach(function (t, k) { G.g[pos[k][0]][pos[k][1]] = t; t.r = pos[k][0]; t.c = pos[k][1]; });
      if (!findGroups().length && findMove()) break;
    }
    // ako nijedan raspored ne daje potez, obicne figure dobijaju nove vrste (da tabla ne ostane zakljucana)
    for (var fb = 0; fb < 60 && (findGroups().length || !findMove()); fb++) list.forEach(function (t) { if (!t.sp) t.t = randT(); });
    toast('NEMA POTEZA · MEŠAM'); await settle();
  }

  /* ---------- crtanje ---------- */
  var DIE = 300, MAXP = 300;
  function ease(k) { return 1 - (1 - k) * (1 - k) * (1 - k); }
  // krhotine: kvadrati, trouglovi, iverje i iskre koje se vrte i padaju
  function burst(c, r, col, n, delay, kind) {
    if (!G) return; if (REDUCED) n = Math.ceil(n / 3);
    var t0 = performance.now() + (delay || 0), dk = col.charAt(0) === '#' ? shade(col, -0.3) : col;
    for (var i = 0; i < n && G.parts.length < MAXP; i++) {
      var an = Math.random() * 6.283, ln = !kind && i % 4 === 3, sp = (0.035 + Math.random() * 0.09) * (ln ? 1.9 : 1);
      G.parts.push({ x: c + 0.5 + Math.cos(an) * 0.2, y: r + 0.5 + Math.sin(an) * 0.2, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - (ln ? 0 : 0.045), t: t0, c: ln || i % 5 === 4 ? '#ffffff' : i % 2 ? col : dk, z: (ln ? 0.16 : 0.1) + Math.random() * 0.14, k: ln ? 'ln' : kind || (i % 3 === 0 ? 'sq' : 'tri'), rot: ln ? an : Math.random() * 6.283, vr: ln ? 0 : (Math.random() - 0.5) * 0.45, life: ln ? 300 + Math.random() * 160 : 500 + Math.random() * 320 });
    }
  }
  function beamPow(bs) { var p = 3; bs.forEach(function (b) { if (b.k === 'c') p = 5; else if (b.k === 'b') p = Math.max(p, b.big ? 5 : 4); }); return Math.min(5, p + (bs.length > 2 ? 1 : 0)); }
  function fx(o) { if (!G || REDUCED) return; o.t = performance.now() + (o.delay || 0); G.fx.push(o); }
  // trenutak kad nastane posebna figura: bljesak, dva prstena, zraci i iskre
  function bornFx(m) { m.s = 1.5; m.born = performance.now(); fx({ k: 'ring', x: m.c + 0.5, y: m.r + 0.5, col: LIME, r0: 0.3, r1: 1.25, w: 0.2, dur: 420 }); fx({ k: 'ring', x: m.c + 0.5, y: m.r + 0.5, col: '#ffffff', r0: 0.2, r1: 0.85, w: 0.1, dur: 320, delay: 70 }); fx({ k: 'rays', x: m.c + 0.5, y: m.r + 0.5, col: LIME, dur: 460 }); burst(m.c, m.r, LIME, 8, 60, 'star'); }
  // posebne figure ciste polja redom, kako talas stize do njih
  function stagger(all, beams) {
    var dl = {}; if (REDUCED) return dl;
    all.forEach(function (p) {
      var best = -1;
      beams.forEach(function (b) {
        var d = -1, i;
        if (b.k === 'h' && b.r === p[0]) d = Math.abs(p[1] - (b.c == null ? p[1] : b.c)) * 30;
        else if (b.k === 'v' && b.c === p[1]) d = Math.abs(p[0] - (b.r == null ? p[0] : b.r)) * 30;
        else if (b.k === 'b') { var m = Math.max(Math.abs(p[0] - b.r), Math.abs(p[1] - b.c)); if (m <= (b.big ? 2 : 1)) d = m * 45; }
        else if (b.k === 'c' && b.r != null) { if (b.all) d = (Math.abs(p[0] - b.r) + Math.abs(p[1] - b.c)) * 24; else if (b.to) for (i = 0; i < b.to.length; i++) if (b.to[i][0] === p[0] && b.to[i][1] === p[1]) { d = Math.min(240, i * 14) + 110; break; } }
        if (d >= 0 && (best < 0 || d < best)) best = d;
      });
      if (best > 0) dl[p[0] + '_' + p[1]] = best;
    });
    return dl;
  }
  function maxDl(dl) { var m = 0; for (var k in dl) if (dl[k] > m) m = dl[k]; return m; }
  // udarni talas bombe odgurne okolne figure
  function kick(beams, all) {
    if (REDUCED) return; var dead = {}, now = performance.now(); all.forEach(function (p) { dead[p[0] + '_' + p[1]] = 1; });
    beams.forEach(function (b) {
      if (b.k !== 'b') return; var rad = b.big ? 2 : 1;
      for (var r = b.r - rad - 2; r <= b.r + rad + 2; r++) for (var c = b.c - rad - 2; c <= b.c + rad + 2; c++) {
        var t = at(r, c); if (!t || dead[r + '_' + c]) continue; var dr = r - b.r, dc = c - b.c, d = Math.max(Math.abs(dr), Math.abs(dc)); if (d <= rad) continue;
        var len = Math.sqrt(dr * dr + dc * dc), f = 0.17 / (d - rad); t.kt = now + 50; t.kx = dc / len * f; t.ky = dr / len * f;
      }
    });
  }
  function logoArrow(x, y, s, col, q) { q = q || cx; q.strokeStyle = col; q.lineWidth = s * 0.14; q.lineCap = 'butt'; q.lineJoin = 'miter'; q.beginPath(); q.moveTo(x + s * 0.26, y + s * 0.26); q.lineTo(x + s * 0.68, y + s * 0.68); q.moveTo(x + s * 0.73, y + s * 0.30); q.lineTo(x + s * 0.73, y + s * 0.73); q.lineTo(x + s * 0.30, y + s * 0.73); q.stroke(); }
  // figure su predmeti: debljina dole, okvir, lice sa prelivom, sjaj u uglu; crtaju se jednom po vrsti i velicini
  var SPR = {}, EDGE = 0.085;
  // glave na tabli su slike 3D likova (prave se jednom i pamte); dok ne stignu, crtaju se stare
  (function () { var U = window.ULOV_3D; if (!U || !U.snap) return;
    KINDS.forEach(function (K_, i) { var l = U.lookOf(K_.id, {}), old = K_.img, big = new Image(); K_.img = big;   // ikonica cilja ceka novu sliku; ako 3D ne proradi, vraca se stara
      setTimeout(function () { if (!big.src) big.src = old.src; }, 6000);
      var set = function (ex, slot, also) { var sync = true; try { U.snap(l, 'head', 96, ex, function (url) { var im = new Image(); if (sync) K_[slot] = im;
        im.onload = function () { K_[slot] = im; for (var k in SPR) if (k.indexOf(i + '_') === 0) delete SPR[k]; if (also) also(im); }; im.src = url; }); } catch (e) {} sync = false; };
      set(0, 'fg', function (im) { var c = document.createElement('canvas'); c.width = c.height = 192; var x = c.getContext('2d'); x.fillStyle = K_.bg; x.fillRect(0, 0, 192, 192); x.drawImage(im, 0, 0, 192, 192); big.src = c.toDataURL(); });
      set(2, 'blink'); }); })();
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = function (v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function mk(px) { var c = document.createElement('canvas'); c.width = c.height = px; return c; }
  function body(x, px, bg) {
    var e = Math.max(2, Math.round(px * EDGE)), h = px - e, l = Math.max(1, Math.round(px * 0.03));
    x.fillStyle = shade(bg, -0.6); x.fillRect(0, e, px, h);
    x.fillStyle = shade(bg, -0.44); x.fillRect(0, h, px, Math.max(1, Math.round(e * 0.4)));
    var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, shade(bg, 0.26)); g.addColorStop(0.55, bg); g.addColorStop(1, shade(bg, -0.2));
    x.fillStyle = g; x.fillRect(0, 0, px, h);
    return { e: e, h: h, l: l };
  }
  function gloss(x, px, m) {
    x.fillStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(px * 0.66, 0); x.lineTo(0, m.h * 0.66); x.fill();
    x.fillStyle = 'rgba(255,255,255,.62)'; x.fillRect(0, 0, px, m.l); x.fillStyle = 'rgba(255,255,255,.34)'; x.fillRect(0, 0, m.l, m.h);
    x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(px - m.l, 0, m.l, m.h); x.fillStyle = 'rgba(0,0,0,.26)'; x.fillRect(0, m.h - m.l, px, m.l);
  }
  function sprite(kind, px, blink) {
    var key = kind + '_' + px + (blink ? 'b' : ''), c = SPR[key]; if (c) return c;
    var K_ = KINDS[kind]; if (!K_) return null; var im = blink ? K_.blink : K_.fg; if (!(im.complete && im.naturalWidth)) return null;
    c = mk(px); var x = c.getContext('2d'), m = body(x, px, K_.bg), sz = m.h - Math.round(px * 0.05);
    x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, m.h * 0.78, px, m.h * 0.22);
    x.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight, (px - sz) / 2, (m.h - sz) / 2, sz, sz);
    gloss(x, px, m); SPR[key] = c; return c;
  }
  function ulovSprite(px) {
    var key = 'u_' + px, c = SPR[key]; if (c) return c; c = mk(px); var x = c.getContext('2d'), m = body(x, px, LIME), i = Math.round(px * 0.075);
    x.strokeStyle = K; x.lineWidth = Math.max(2, px * 0.04); x.strokeRect(i, i, px - i * 2, m.h - i * 2);
    logoArrow((px - m.h) / 2, 0, m.h, K, x); gloss(x, px, m); SPR[key] = c; return c;
  }
  // kutija: daske, okvir i precka; ojacana (dva udarca) ima celicni okov
  function boxSprite(hp, px) {
    var key = 'x' + hp + '_' + px, c = SPR[key]; if (c) return c; c = mk(px); var x = c.getContext('2d'), e = Math.max(2, Math.round(px * EDGE)), h = px - e, bw = Math.round(px * 0.13), i, st = hp > 1;
    var fr = st ? '#7d7d88' : '#8a5a2b', frd = st ? '#34343b' : '#50310f', frl = st ? '#b4b4bd' : '#b98350';
    x.fillStyle = '#33200c'; x.fillRect(0, e, px, h);
    for (i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#c68b4d' : '#b47839'; x.fillRect(0, Math.round(i * h / 4), px, Math.ceil(h / 4)); x.fillStyle = 'rgba(60,34,10,.55)'; x.fillRect(0, Math.round((i + 1) * h / 4) - 1, px, 1); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, Math.round(i * h / 4), px, 1); }
    x.strokeStyle = frd; x.lineWidth = bw + 2; x.beginPath(); x.moveTo(bw, bw); x.lineTo(px - bw, h - bw); x.stroke(); x.strokeStyle = fr; x.lineWidth = bw - 2; x.stroke();
    x.fillStyle = fr; x.fillRect(0, 0, px, bw); x.fillRect(0, h - bw, px, bw); x.fillRect(0, 0, bw, h); x.fillRect(px - bw, 0, bw, h);
    x.strokeStyle = frd; x.lineWidth = Math.max(1, px * 0.02); x.strokeRect(bw, bw, px - bw * 2, h - bw * 2); x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, px - x.lineWidth, h - x.lineWidth);
    x.fillStyle = frl; x.fillRect(0, 0, px, Math.max(1, Math.round(px * 0.03)));
    var nz = Math.max(2, Math.round(px * 0.05)), no = Math.round((bw - nz) / 2); x.fillStyle = st ? '#f4f4f0' : '#e7cfa8'; [[no, no], [px - no - nz, no], [no, h - no - nz], [px - no - nz, h - no - nz]].forEach(function (p) { x.fillRect(p[0], p[1], nz, nz); });
    if (st) { x.fillStyle = '#7d7d88'; x.fillRect(Math.round(px * 0.42), 0, Math.round(px * 0.16), h); x.fillStyle = '#34343b'; x.fillRect(Math.round(px * 0.42), 0, 1, h); x.fillRect(Math.round(px * 0.58) - 1, 0, 1, h); x.fillStyle = '#f4f4f0'; x.fillRect(Math.round(px * 0.5 - nz / 2), Math.round(h * 0.5 - nz / 2), nz, nz); }
    SPR[key] = c; return c;
  }
  // lanac: dve dijagonale od karika i katanac u sredini
  function lockSprite(px) {
    var key = 'l_' + px, c = SPR[key]; if (c) return c; c = mk(px); var x = c.getContext('2d'), h = px * (1 - EDGE), L = px * 0.16, T = px * 0.085;
    x.fillStyle = 'rgba(11,11,12,.12)'; x.fillRect(0, 0, px, h);
    function chain(x0, y0, x1, y1) { var len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = Math.round(len / (L * 0.72)), an = Math.atan2(y1 - y0, x1 - x0), i; for (i = 0; i < n; i++) { var k = (i + 0.5) / n; x.save(); x.translate(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); x.rotate(an); if (i % 2) { x.fillStyle = K; x.fillRect(-L * 0.42, -T * 0.34, L * 0.84, T * 0.68); x.fillStyle = '#9a9aa4'; x.fillRect(-L * 0.34, -T * 0.16, L * 0.68, T * 0.32); } else { x.strokeStyle = K; x.lineWidth = px * 0.06; x.strokeRect(-L / 2, -T / 2, L, T); x.strokeStyle = '#e4e4de'; x.lineWidth = px * 0.028; x.strokeRect(-L / 2, -T / 2, L, T); } x.restore(); } }
    chain(0, 0, px, h); chain(px, 0, 0, h);
    var bw = px * 0.26, bh = px * 0.2, bx = px - bw - px * 0.07, by = h - bh - px * 0.07;
    x.strokeStyle = K; x.lineWidth = px * 0.1; x.strokeRect(bx + bw * 0.22, by - bh * 0.6, bw * 0.56, bh); x.strokeStyle = '#e4e4de'; x.lineWidth = px * 0.05; x.strokeRect(bx + bw * 0.22, by - bh * 0.6, bw * 0.56, bh);
    x.fillStyle = K; x.fillRect(bx - 2, by - 2, bw + 4, bh + 4); x.fillStyle = '#e4e4de'; x.fillRect(bx, by, bw, bh); x.fillStyle = '#9a9aa4'; x.fillRect(bx, by + bh * 0.72, bw, bh * 0.28); x.fillStyle = K; x.fillRect(px / 2 - px * 0.03, by + bh * 0.26, px * 0.06, bh * 0.4);
    SPR[key] = c; return c;
  }
  function iceCell(q, x, y, s, n) {
    q.fillStyle = n > 1 ? '#3f7f9c' : '#2a566b'; q.fillRect(x, y, s, s);
    q.fillStyle = n > 1 ? 'rgba(191,233,255,.42)' : 'rgba(191,233,255,.24)'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + s * 0.6, y); q.lineTo(x, y + s * 0.6); q.fill();
    q.fillStyle = 'rgba(8,30,42,.35)'; q.beginPath(); q.moveTo(x + s, y + s); q.lineTo(x + s * 0.5, y + s); q.lineTo(x + s, y + s * 0.5); q.fill();
    q.strokeStyle = '#bfe9ff'; q.lineWidth = n > 1 ? Math.max(3, s * 0.07) : Math.max(1.5, s * 0.035); q.strokeRect(x + q.lineWidth / 2 + 1, y + q.lineWidth / 2 + 1, s - q.lineWidth - 2, s - q.lineWidth - 2);
  }
  // tabla se crta jednom u pomocno platno: okvir u boji zone, usek i polja sa blagom dubinom
  var BG = null, BGK = '';
  function boardBg() {
    var zc = G.zc || LIME, key = [cv.width, cv.height, cs, ox, oy, stW, zc].join('|'); if (BG && BGK === key) return BG;
    BG = BG || document.createElement('canvas'); BGK = key; BG.width = cv.width; BG.height = cv.height; var x = BG.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    // kad tabla zauzima celu sirinu, okvir ide do ivica (ista linija kao traka iznad i dugmad ispod)
    var fr = Math.max(4, Math.round(cs * 0.09)), wide = ox <= 16 && oy >= ox, fy = wide ? ox : fr, fx0 = wide ? 0 : ox - fr, fw = wide ? stW : cs * COLS + fr * 2, fy0 = oy - fy, fh = cs * ROWS + fy * 2, r, c, lip = Math.max(2, Math.round(fy * 0.28));
    if (!wide) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(fx0 + 5, fy0 + 9, fw, fh); }
    x.fillStyle = shade(zc, -0.58); x.fillRect(fx0, fy0, fw, fh);
    x.fillStyle = shade(zc, -0.76); x.fillRect(fx0, fy0 + fh - lip, fw, lip); x.fillRect(fx0 + fw - 1, fy0, 1, fh);
    x.fillStyle = zc; x.fillRect(fx0, fy0, fw, 3);
    x.fillStyle = '#08080c'; x.fillRect(ox - 2, oy - 2, cs * COLS + 4, cs * ROWS + 4);
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      var X = ox + c * cs, Y = oy + r * cs; x.fillStyle = (r + c) % 2 ? '#22232d' : '#2a2b37'; x.fillRect(X, Y, cs, cs);
      x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(X, Y, cs, 2); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X, Y + 2, 2, cs - 2);
      x.fillStyle = 'rgba(255,255,255,.055)'; x.fillRect(X, Y + cs - 1, cs, 1); x.fillRect(X + cs - 1, Y, 1, cs);
    }
    x.globalAlpha = 0.06; x.fillStyle = zc; x.fillRect(ox, oy, cs * COLS, cs * ROWS); x.globalAlpha = 1;
    return BG;
  }
  var shx = 0, shy = 0;
  function tf() { cx.setTransform(dpr, 0, 0, dpr, dpr * shx, dpr * shy); }
  function drawTile(t, now, lift) {
    var pad = Math.max(2, Math.round(cs * 0.055)), bs = cs - pad * 2, s = t.s, a = 1, fl = 0, px = t.x, py = t.y, sqx = 1, sqy = 1, rot = 0, k, q;
    if (t.s > 1) t.s = Math.max(1, t.s - 0.03);
    if (t.dying) {
      if (now >= t.dying) { k = Math.min(1, (now - t.dying) / DIE); if (k < 0.3) { q = k / 0.3; s = 1 + 0.18 * q; fl = q; } else { q = (k - 0.3) / 0.7; s = 1.18 * (1 - q * q); a = 1 - q * q * q; fl = 1 - q; } if (t.to) { q = k * k; px += (t.to.c - px) * q; py += (t.to.r - py) * q; } }
    } else if (!REDUCED) {
      if (t.y < t.r - 0.001 && t.vy > 0.06) { sqy = 1 + Math.min(0.14, t.vy * 0.26); sqx = 1 - (sqy - 1) * 0.7; }
      else if (t.land) { k = (now - t.land) / 380; if (k >= 1) t.land = 0; else { sqy = 1 - 0.15 * t.lv * Math.exp(-4.2 * k) * Math.cos(k * 12.5); sqx = 1 + (1 - sqy) * 0.6; py -= 0.07 * t.lv * Math.sin(Math.min(1, k * 1.7) * 3.1416); } }
      else if (s === 1 && !lift) s = 1 + 0.012 * Math.sin(now / 560 + t.id * 1.7);
      if (t.wob) { k = (now - t.wob) / 340; if (k >= 1) t.wob = 0; else if (k > 0) px += Math.sin(k * 18.85) * (1 - k) * 0.09; }
      if (t.kt) { k = (now - t.kt) / 380; if (k >= 1) t.kt = 0; else if (k > 0) { q = Math.sin(k * 3.1416) * (1 - k * 0.5); px += t.kx * q; py += t.ky * q; } }
      if (t.wig) { k = (now - t.wig) / 640; if (k >= 1) t.wig = 0; else rot = Math.sin(k * 15.7) * (1 - k) * 0.11; }
      if (G.hint && !G.busy && (G.hint[0] === t || G.hint[1] === t)) { var o = G.hint[0] === t ? G.hint[1] : G.hint[0]; q = Math.pow(Math.abs(Math.sin(now / 340)), 2) * 0.11; px += (o.c - t.c) * q; py += (o.r - t.r) * q; }
    }
    if (t.tw) { k = (now - t.tw.t0) / t.tw.dur; if (k > 0 && k < 1) s *= 1 + t.tw.lift * Math.sin(k * 3.1416); }
    if (lift) { s *= 1.1; if (G.drag) { px += G.drag[0]; py += G.drag[1]; } }
    var w = bs * s * sqx, h = bs * s * sqy, dx = ox + px * cs + cs / 2 - w / 2, dy = oy + py * cs + cs - pad - h - bs * (1 - s) / 2, fh = h * (1 - EDGE);
    if (rot) { cx.translate(dx + w / 2, dy + h / 2); cx.rotate(rot); dx = -w / 2; dy = -h / 2; }
    cx.globalAlpha = a * (lift ? 0.5 : 0.36); cx.fillStyle = '#000'; cx.fillRect(dx + (lift ? 4 : 2), dy + (lift ? 9 : 4), w, h);
    cx.globalAlpha = a;
    var spx = Math.round(bs * dpr), im;
    if (t.sp === 5) im = boxSprite(t.hp > 1 ? 2 : 1, spx);
    else if (t.sp === 4) im = ulovSprite(spx);
    else { im = !t.dying && !REDUCED && ((now + t.id * 733) % (3400 + (t.id % 7) * 530)) < 130 ? sprite(t.t, spx, true) : null; im = im || sprite(t.t, spx, false); }
    if (im) cx.drawImage(im, dx, dy, w, h); else if (KINDS[t.t]) { cx.fillStyle = KINDS[t.t].bg; cx.fillRect(dx, dy, w, h); }
    if (t.sp === 4 && !t.dying) {                                                   // ULOV: sjaj koji prelazi preko figure i okvir koji pulsira
      var sw = ((now / 1100 + t.id * 0.37) % 1.9) * w; if (sw < w * 0.84 && !REDUCED) { cx.fillStyle = 'rgba(255,255,255,.5)'; cx.fillRect(dx + sw, dy, w * 0.14, fh); cx.fillRect(dx + sw + w * 0.19, dy, w * 0.04, fh); }
      cx.strokeStyle = 'rgba(244,244,240,' + (0.3 + 0.55 * (0.5 + 0.5 * Math.sin(now / 220))).toFixed(2) + ')'; cx.lineWidth = 3; cx.strokeRect(dx + 1.5, dy + 1.5, w - 3, fh - 3);
    } else if (t.sp === 1 || t.sp === 2) {                                           // strela: pruge u smeru udara, limeta okvir i vrhovi strele
      var lw = Math.max(3, w * 0.07), pu = REDUCED ? 0 : (0.5 + 0.5 * Math.sin(now / 190 + t.id)) * w * 0.05, cxm = dx + w / 2, cym = dy + fh / 2, ah = w * 0.2, ad = w * 0.25, i2, sg;
      cx.fillStyle = 'rgba(255,255,255,.3)';
      if (t.sp === 1) { cx.fillRect(dx, dy + fh * 0.17, w, fh * 0.085); cx.fillRect(dx, dy + fh * 0.745, w, fh * 0.085); } else { cx.fillRect(dx + w * 0.17, dy, w * 0.085, fh); cx.fillRect(dx + w * 0.745, dy, w * 0.085, fh); }
      cx.strokeStyle = LIME; cx.lineWidth = lw; cx.strokeRect(dx + lw / 2, dy + lw / 2, w - lw, fh - lw);
      cx.fillStyle = LIME; cx.strokeStyle = K; cx.lineWidth = Math.max(1.5, w * 0.035); cx.lineJoin = 'miter';
      for (i2 = 0; i2 < 2; i2++) { sg = i2 ? 1 : -1; cx.beginPath(); if (t.sp === 1) { cx.moveTo(cxm + sg * (w / 2 + pu), cym); cx.lineTo(cxm + sg * (w / 2 - ad + pu), cym - ah); cx.lineTo(cxm + sg * (w / 2 - ad + pu), cym + ah); } else { cx.moveTo(cxm, cym + sg * (fh / 2 + pu)); cx.lineTo(cxm - ah, cym + sg * (fh / 2 - ad + pu)); cx.lineTo(cxm + ah, cym + sg * (fh / 2 - ad + pu)); } cx.closePath(); cx.fill(); cx.stroke(); }
    } else if (t.sp === 3) {                                                         // bomba: crn okvir, limeta uglovi i prsten koji se siri
      var bw3 = Math.max(3, w * 0.085), cq = w * 0.24, pp = REDUCED ? 0 : (now / 760 + t.id * 0.31) % 1;
      cx.strokeStyle = K; cx.lineWidth = bw3; cx.strokeRect(dx + bw3 / 2, dy + bw3 / 2, w - bw3, fh - bw3);
      cx.fillStyle = LIME; cx.fillRect(dx, dy, cq, bw3); cx.fillRect(dx, dy, bw3, cq); cx.fillRect(dx + w - cq, dy, cq, bw3); cx.fillRect(dx + w - bw3, dy, bw3, cq); cx.fillRect(dx, dy + fh - bw3, cq, bw3); cx.fillRect(dx, dy + fh - cq, bw3, cq); cx.fillRect(dx + w - cq, dy + fh - bw3, cq, bw3); cx.fillRect(dx + w - bw3, dy + fh - cq, bw3, cq);
      var bz = w * 0.3, bx3 = dx + w - bz, by3 = dy + fh - bz; cx.fillStyle = K; cx.fillRect(bx3, by3, bz, bz); cx.fillStyle = LIME; var cz = bz * (0.3 + 0.12 * Math.sin(now / 140 + t.id)); cx.fillRect(bx3 + bz / 2 - cz / 2, by3 + bz / 2 - cz / 2, cz, cz); cx.fillRect(bx3 + bz / 2 - bz * 0.36, by3 + bz / 2 - bz * 0.05, bz * 0.72, bz * 0.1); cx.fillRect(bx3 + bz / 2 - bz * 0.05, by3 + bz / 2 - bz * 0.36, bz * 0.1, bz * 0.72);
      if (pp) { cx.globalAlpha = a * (1 - pp) * 0.75; cx.strokeStyle = LIME; cx.lineWidth = 2; var pe = pp * w * 0.1; cx.strokeRect(dx - pe, dy - pe, w + pe * 2, fh + pe * 2); cx.globalAlpha = a; }
    }
    if (t.gl) { k = (now - t.gl) / 460; if (k >= 1 || t.dying) t.gl = 0; else if (!rot) { var gx0 = dx + (k * 1.5 - 0.35) * w; cx.save(); cx.beginPath(); cx.rect(dx, dy, w, fh); cx.clip(); cx.fillStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.moveTo(gx0, dy); cx.lineTo(gx0 + w * 0.2, dy); cx.lineTo(gx0 + w * 0.02, dy + fh); cx.lineTo(gx0 - w * 0.18, dy + fh); cx.fill(); cx.restore(); } }
    if (t.lock) cx.drawImage(lockSprite(spx), dx, dy, w, h);
    if (t.born) { k = (now - t.born) / 380; if (k >= 1) t.born = 0; else fl = Math.max(fl, 1 - k); }
    if (fl > 0) { cx.globalAlpha = a * fl * 0.85; cx.fillStyle = '#fff'; cx.fillRect(dx, dy, w, fh); }
    cx.globalAlpha = 1; if (rot) tf();
  }
  function beamLine(hz, row, org, k) {                                                 // strela koja prolece red ili kolonu u oba smera
    var n = hz ? COLS : ROWS, kk = Math.min(1, k * 1.6), reach = kk * n, th = cs * 0.5 * (1 - k * 0.75), fade = 1 - k, a0 = Math.max(-4, org - reach * 1.5), a1 = Math.min(n + 4, org + reach * 1.5), mid = (hz ? oy : ox) + (row + 0.5) * cs, o0 = hz ? ox : oy, i, sg, hp, R = function (p, q, l, t) { if (hz) cx.fillRect(o0 + p * cs, mid + q, l * cs, t); else cx.fillRect(mid + q, o0 + p * cs, t, l * cs); };
    cx.globalAlpha = 0.5 * fade; cx.fillStyle = LIME; R(a0, -th / 2, a1 - a0, th);
    cx.globalAlpha = 0.95 * fade; cx.fillStyle = '#fff'; R(a0, -th * 0.15, a1 - a0, th * 0.3);
    if (kk >= 1) return; cx.globalAlpha = 1;
    for (i = 0; i < 2; i++) { sg = i ? 1 : -1; hp = o0 + (org + sg * reach * 1.5) * cs; cx.fillStyle = LIME; cx.beginPath(); if (hz) { cx.moveTo(hp + sg * cs * 0.5, mid); cx.lineTo(hp - sg * cs * 0.12, mid - cs * 0.4); cx.lineTo(hp - sg * cs * 0.12, mid + cs * 0.4); } else { cx.moveTo(mid, hp + sg * cs * 0.5); cx.lineTo(mid - cs * 0.4, hp - sg * cs * 0.12); cx.lineTo(mid + cs * 0.4, hp - sg * cs * 0.12); } cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); if (hz) { cx.moveTo(hp + sg * cs * 0.3, mid); cx.lineTo(hp - sg * cs * 0.12, mid - cs * 0.17); cx.lineTo(hp - sg * cs * 0.12, mid + cs * 0.17); } else { cx.moveTo(mid, hp + sg * cs * 0.3); cx.lineTo(mid - cs * 0.17, hp - sg * cs * 0.12); cx.lineTo(mid + cs * 0.17, hp - sg * cs * 0.12); } cx.fill(); }
  }
  var last = performance.now(), GSC = $('g-score');
  function frame(now) {
    requestAnimationFrame(frame); heatTick();
    if (!G || !$('s-game').classList.contains('on')) { last = now; return; }
    if (G.dsc != null && G.dsc !== G.score) { G.dsc = REDUCED ? G.score : G.dsc + Math.ceil((G.score - G.dsc) * 0.16); GSC.textContent = G.dsc; if (G.dsc === G.score) bump('g-score'); }
    var dt = Math.min(34, now - last) / 16.67, r, c, t, k; last = now; if (G.hs && now < G.hs) dt = 0;
    // kretanje figura
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      t = G.g[r][c]; if (!t) continue;
      if (t.tw) { k = (now - t.tw.t0) / t.tw.dur; if (k >= 1) { t.x = t.c; t.y = t.r; t.tw = null; } else if (k > 0) { var eb = backOut(k); t.x = t.tw.fx + (t.c - t.tw.fx) * eb; t.y = t.tw.fy + (t.r - t.tw.fy) * eb; } continue; }
      if (t.fd) { if (now < t.fd) continue; t.fd = 0; }
      if (t.y < t.r - 0.001) { t.vy = Math.min(0.62, t.vy + 0.042 * dt); t.y += t.vy * dt; if (t.y >= t.r) { t.y = t.r; if (t.vy > 0.12) { t.land = now; t.lv = Math.min(1, t.vy / 0.42); if (t.vy > 0.3 && now - landT > 70) { landT = now; SFX.land(); } } t.vy = 0; } }
      else if (t.y > t.r + 0.001) { t.y += (t.r - t.y) * Math.min(1, 0.34 * dt); if (Math.abs(t.y - t.r) < 0.02) t.y = t.r; }
      if (Math.abs(t.x - t.c) > 0.001) { t.x += (t.c - t.x) * Math.min(1, 0.34 * dt); if (Math.abs(t.x - t.c) < 0.02) t.x = t.c; }
      if (REDUCED) { t.x = t.c; t.y = t.r; }
    }
    // u mirovanju se poneka figura zanjise
    if (!REDUCED && !G.busy && !G.over && now > G.idleT) { if (G.idleT) { t = G.g[Math.floor(Math.random() * ROWS)][Math.floor(Math.random() * COLS)]; if (t && t.sp !== 5 && !t.lock && t !== G.sel) { if (Math.random() < 0.5) t.wig = now; else t.gl = now; } } G.idleT = now + 1500 + Math.random() * 2200; }
    var sh = G.shake; if (sh > 0.4 && !REDUCED) { shx = (Math.random() - 0.5) * sh; shy = (Math.random() - 0.5) * sh; G.shake *= 0.86; } else { G.shake = 0; shx = shy = 0; }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); tf();
    cx.drawImage(boardBg(), 0, 0, cv.width / dpr, cv.height / dpr);
    var bw = cs * COLS, bh = cs * ROWS, key, ic;
    for (key in G.ice) { ic = key.split('_'); iceCell(cx, ox + ic[1] * cs, oy + ic[0] * cs, cs, G.ice[key]); }
    cx.save(); cx.beginPath(); cx.rect(ox, oy, bw, bh); cx.clip();
    G.dying = G.dying.filter(function (d) { return now - d.dying < DIE; });
    G.dying.forEach(function (d) { drawTile(d, now); });
    var mov = [];
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) { t = G.g[r][c]; if (!t || t === G.sel) continue; if (Math.abs(t.x - t.c) > 0.001 || t.s > 1.01 || t.tw) mov.push(t); else drawTile(t, now); }
    if (mov.length > 1) mov.sort(function (p, q) { return ((p.tw && p.tw.lift) || 0) - ((q.tw && q.tw.lift) || 0); });
    mov.forEach(function (m) { drawTile(m, now); });
    cx.restore(); tf();
    if (G.lost && G.lostAt) { cx.fillStyle = 'rgba(8,8,12,' + (0.55 * Math.min(1, (now - G.lostAt) / 450)).toFixed(2) + ')'; cx.fillRect(ox, oy, bw, bh); }
    // inje preko figure na zaledjenom polju
    cx.fillStyle = 'rgba(223,244,255,.82)';
    for (key in G.ice) { ic = key.split('_'); var ix = ox + ic[1] * cs, iy = oy + ic[0] * cs, iz = cs * (G.ice[key] > 1 ? 0.3 : 0.2), il = G.ice[key] > 1 ? 4 : 2; cx.fillStyle = 'rgba(190,235,255,.16)'; cx.fillRect(ix, iy, cs, cs); cx.strokeStyle = 'rgba(223,244,255,.85)'; cx.lineWidth = il; cx.strokeRect(ix + il / 2, iy + il / 2, cs - il, cs - il); cx.fillStyle = 'rgba(223,244,255,.82)'; cx.beginPath(); cx.moveTo(ix, iy); cx.lineTo(ix + iz, iy); cx.lineTo(ix, iy + iz); cx.moveTo(ix + cs, iy); cx.lineTo(ix + cs - iz, iy); cx.lineTo(ix + cs, iy + iz); cx.moveTo(ix, iy + cs); cx.lineTo(ix + iz, iy + cs); cx.lineTo(ix, iy + cs - iz); cx.moveTo(ix + cs, iy + cs); cx.lineTo(ix + cs - iz, iy + cs); cx.lineTo(ix + cs, iy + cs - iz); cx.fill(); }
    if (G.hammer && !G.busy) { var ha = 0.35 + 0.3 * Math.sin(now / 160); cx.strokeStyle = 'rgba(200,255,46,' + ha.toFixed(2) + ')'; cx.lineWidth = 4; cx.strokeRect(ox + 2, oy + 2, bw - 4, bh - 4); cx.fillStyle = 'rgba(200,255,46,' + (ha * 0.12).toFixed(3) + ')'; cx.fillRect(ox, oy, bw, bh); }
    // izabrana figura (uvecana pod prstom) i predlog poteza
    if (G.sel) { var st = G.sel; cx.strokeStyle = 'rgba(244,244,240,.9)'; cx.lineWidth = 3; cx.strokeRect(ox + st.c * cs + 1.5, oy + st.r * cs + 1.5, cs - 3, cs - 3); drawTile(st, now, true); }
    if (!G.busy && !G.over && !G.sel && now - G.hintT > 5000) { if (!G.hint) G.hint = findMove(); if (G.hint) { var al = 0.4 + 0.4 * Math.sin(now / 170); cx.strokeStyle = 'rgba(200,255,46,' + al.toFixed(2) + ')'; cx.lineWidth = 3; G.hint.forEach(function (h) { cx.strokeRect(ox + h.c * cs + 2, oy + h.r * cs + 2, cs - 4, cs - 4); });
      if (G.tut && G.moves === G.def.moves) { var ph = (now % 1500) / 1500, kq = ph < 0.6 ? ph / 0.6 : 1, ea = kq * kq * (3 - 2 * kq), A0 = G.hint[0], B0 = G.hint[1], hx = ox + (A0.c + (B0.c - A0.c) * ea + 0.5) * cs, hy = oy + (A0.r + (B0.r - A0.r) * ea + 0.5) * cs; cx.globalAlpha = ph > 0.85 ? (1 - ph) / 0.15 : 1; cx.fillStyle = 'rgba(11,11,12,.55)'; cx.beginPath(); cx.arc(hx + 2, hy + 4, cs * 0.26, 0, 6.3); cx.fill(); cx.fillStyle = W; cx.beginPath(); cx.arc(hx, hy, cs * 0.24, 0, 6.3); cx.fill(); cx.strokeStyle = K; cx.lineWidth = 3; cx.stroke(); cx.globalAlpha = 1; } } }
    // udari posebnih figura: strela prolece, bomba baca talas, ULOV salje zrake
    G.beams = G.beams.filter(function (b) { return now - b.t < (b.k === 'c' ? 640 : 460); });
    if (G.beams.length) {
      cx.save();
      G.beams.forEach(function (b) {
        var k = (now - b.t) / (b.k === 'c' ? 640 : 460); if (k < 0) return;
        if (b.k === 'h') beamLine(true, b.r, (b.c == null ? COLS / 2 - 0.5 : b.c) + 0.5, k);
        else if (b.k === 'v') beamLine(false, b.c, (b.r == null ? ROWS / 2 - 0.5 : b.r) + 0.5, k);
        else if (b.k === 'b') {
          var rad = b.big ? 2.5 : 1.5, X = ox + (b.c + 0.5) * cs, Y = oy + (b.r + 0.5) * cs, e = cs * (0.4 + (rad + 1) * ease(k));
          if (k < 0.35) { cx.globalAlpha = 0.75 * (1 - k / 0.35); cx.fillStyle = '#fff'; cx.fillRect(X - rad * cs, Y - rad * cs, rad * 2 * cs, rad * 2 * cs); }
          cx.globalAlpha = 1 - k; cx.strokeStyle = LIME; cx.lineWidth = cs * 0.36 * (1 - k) + 1; cx.strokeRect(X - e, Y - e, e * 2, e * 2);
          cx.strokeStyle = '#fff'; cx.lineWidth = cs * 0.1 * (1 - k) + 1; cx.strokeRect(X - e * 0.7, Y - e * 0.7, e * 1.4, e * 1.4);
        } else {
          cx.globalAlpha = 0.24 * (1 - k); cx.fillStyle = LIME; cx.fillRect(ox, oy, bw, bh);
          if (b.r == null) return; var X0 = ox + (b.c + 0.5) * cs, Y0 = oy + (b.r + 0.5) * cs;
          if (b.all) { var ee = cs * 9 * ease(k); cx.globalAlpha = 1 - k; cx.strokeStyle = LIME; cx.lineWidth = cs * 0.5 * (1 - k) + 1; cx.strokeRect(X0 - ee, Y0 - ee, ee * 2, ee * 2); cx.strokeStyle = '#fff'; cx.lineWidth = cs * 0.14 * (1 - k) + 1; cx.strokeRect(X0 - ee * 0.8, Y0 - ee * 0.8, ee * 1.6, ee * 1.6); }
          else if (b.to) b.to.forEach(function (p, i) {
            var kb = (now - b.t - Math.min(240, i * 14)) / 330; if (kb < 0 || kb > 1) return;
            var X1 = ox + (p[1] + 0.5) * cs, Y1 = oy + (p[0] + 0.5) * cs, g = Math.min(1, kb * 3), mx = (X0 + X1) / 2 + Math.sin(i * 12.9) * cs * 0.45, my = (Y0 + Y1) / 2 + Math.cos(i * 7.3) * cs * 0.45, pass;
            for (pass = 0; pass < 2; pass++) { cx.globalAlpha = kb < 0.4 ? 1 : 1 - (kb - 0.4) / 0.6; cx.strokeStyle = pass ? '#fff' : LIME; cx.lineWidth = cs * (pass ? 0.045 : 0.13); cx.lineJoin = 'miter'; cx.beginPath(); cx.moveTo(X0, Y0); if (g <= 0.5) cx.lineTo(X0 + (mx - X0) * g * 2, Y0 + (my - Y0) * g * 2); else { cx.lineTo(mx, my); cx.lineTo(mx + (X1 - mx) * (g - 0.5) * 2, my + (Y1 - my) * (g - 0.5) * 2); } cx.stroke(); }
            if (g >= 1) { var q2 = (kb - 0.33) / 0.67, e2 = cs * (0.3 + 0.3 * q2); cx.globalAlpha = 1 - q2; cx.strokeStyle = LIME; cx.lineWidth = 3; cx.strokeRect(X1 - e2, Y1 - e2, e2 * 2, e2 * 2); }
          });
        }
        cx.globalAlpha = 1;
      });
      cx.restore(); tf();
    }
    // prstenovi, zraci i bljeskovi polja
    if (G.fx.length) {
      G.fx = G.fx.filter(function (f) { return now - f.t < f.dur; });
      G.fx.forEach(function (f) {
        var k = (now - f.t) / f.dur; if (k < 0) return; var X = ox + f.x * cs, Y = oy + f.y * cs, e, i;
        if (f.k === 'ring') { e = cs * (f.r0 + (f.r1 - f.r0) * ease(k)); cx.globalAlpha = 1 - k; cx.strokeStyle = f.col; cx.lineWidth = cs * f.w * (1 - k) + 1; cx.strokeRect(X - e, Y - e, e * 2, e * 2); }
        else if (f.k === 'rays') { cx.globalAlpha = 1 - k; cx.strokeStyle = f.col; cx.lineWidth = cs * 0.08 * (1 - k) + 1; cx.beginPath(); for (i = 0; i < 8; i++) { var an = i * 0.7854 + 0.39, r0 = cs * (0.45 + 0.5 * ease(k)), r1 = cs * (0.6 + 1.05 * ease(k)); cx.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); cx.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); } cx.stroke(); }
        else if (f.k === 'cell') { cx.globalAlpha = (1 - k) * 0.8; cx.fillStyle = f.col; cx.fillRect(X - cs / 2, Y - cs / 2, cs, cs); }
      });
      cx.globalAlpha = 1;
    }
    // krhotine
    if (G.parts.length) {
      G.parts = G.parts.filter(function (p) { return now - p.t < p.life; });
      G.parts.forEach(function (p) {
        if (now < p.t) return; var k = (now - p.t) / p.life; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.0075 * dt; p.vx *= 0.985; p.rot += p.vr * dt;
        var z = p.z * cs * (1 - k * 0.55), co = Math.cos(p.rot) * dpr, si = Math.sin(p.rot) * dpr;
        cx.setTransform(co, si, -si, co, dpr * (ox + p.x * cs + shx), dpr * (oy + p.y * cs + shy)); cx.globalAlpha = k < 0.65 ? 1 : (1 - k) / 0.35; cx.fillStyle = p.c;
        if (p.k === 'tri') { cx.beginPath(); cx.moveTo(-z * 0.62, z * 0.5); cx.lineTo(0, -z * 0.72); cx.lineTo(z * 0.62, z * 0.5); cx.fill(); }
        else if (p.k === 'chip') cx.fillRect(-z, -z * 0.22, z * 2, z * 0.44);
        else if (p.k === 'ln') cx.fillRect(-z * 1.5, -z * 0.11, z * 3, z * 0.22);
        else if (p.k === 'star') { cx.fillRect(-z * 0.6, -z * 0.11, z * 1.2, z * 0.22); cx.fillRect(-z * 0.11, -z * 0.6, z * 0.22, z * 1.2); }
        else cx.fillRect(-z / 2, -z / 2, z, z);
      });
      cx.globalAlpha = 1; tf();
    }
    // brojevi bodova: iskoce, pa odlebde navise
    if (G.floats.length) {
      G.floats = G.floats.filter(function (f) { return now - f.t < 900; });
      cx.textAlign = 'center';
      G.floats.forEach(function (f) { if (now < f.t) return; var k = (now - f.t) / 900, pop = k < 0.14 ? 0.5 + k / 0.14 * 0.75 : k < 0.26 ? 1.25 - (k - 0.14) / 0.12 * 0.25 : 1, fz = Math.round(cs * (f.sz || 0.52) * pop); cx.font = '400 ' + fz + 'px Anton, Impact, sans-serif'; cx.globalAlpha = 1 - k * k * k; cx.lineWidth = Math.max(3, fz * 0.18); cx.lineJoin = 'miter'; cx.miterLimit = 2; cx.strokeStyle = K; var fx2 = Math.max(ox + fz, Math.min(ox + bw - fz, ox + (f.x + 0.5) * cs)), fy = oy + (f.y + 0.45) * cs - k * cs * 0.9; cx.strokeText(f.txt, fx2, fy); cx.fillStyle = f.col || W; cx.fillText(f.txt, fx2, fy); });
      cx.globalAlpha = 1;
    }
  }
  var landT = 0;
  requestAnimationFrame(frame);

  /* ---------- unos ---------- */
  var press = null;
  function cellAt(e) { var b = cv.getBoundingClientRect(), x = e.clientX - b.left - ox, y = e.clientY - b.top - oy, c = Math.floor(x / cs), r = Math.floor(y / cs); return r >= 0 && r < ROWS && c >= 0 && c < COLS ? { r: r, c: c, x: e.clientX, y: e.clientY } : null; }
  cv.addEventListener('pointerdown', function (e) { audio(); if (!G || G.over) return; var p = cellAt(e); if (!p) return; e.preventDefault(); if (G.busy) { if (!G.hammer) { press = p; press.q = 1; } return; } if (G.hammer) { hammerAt(p.r, p.c); return; } try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    var t = at(p.r, p.c);
    if (G.sel && t && Math.abs(G.sel.r - p.r) + Math.abs(G.sel.c - p.c) === 1) { var a = G.sel; press = null; trySwap(a, t); return; }
    press = p; G.sel = t; G.hintT = performance.now(); G.hint = null; SFX.tap(); });
  function still(t) { return t && !t.dying && !t.tw && Math.abs(t.y - t.r) < 0.01 && Math.abs(t.x - t.c) < 0.01 && canMove(t); }
  function runQueue() { var q = G && G.queue; if (!q) return; G.queue = null; if (G.busy || G.over || performance.now() - q.t > 1200) return; var a = at(q.ar, q.ac), b = at(q.br, q.bc); if (a === q.a && b === q.b && still(a) && still(b)) trySwap(a, b); }
  function free() { if (!G) return; G.busy = false; if (G.queue) setTimeout(runQueue, 0); }
  cv.addEventListener('pointermove', function (e) { if (!press || !G) return; var dx = e.clientX - press.x, dy = e.clientY - press.y, th = cs * 0.32;
    if (press.q || G.busy) { if (Math.abs(dx) < th && Math.abs(dy) < th) return; var qr = press.r + (Math.abs(dx) > Math.abs(dy) ? 0 : dy > 0 ? 1 : -1), qc = press.c + (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : 0), qa = at(press.r, press.c), qb = at(qr, qc); if (G.busy && still(qa) && still(qb)) { G.queue = { a: qa, b: qb, ar: qa.r, ac: qa.c, br: qb.r, bc: qb.c, t: performance.now() }; qa.s = 1.12; } else if (!G.busy && qa && qb) trySwap(qa, qb); press = null; return; }
    var hz = Math.abs(dx) > Math.abs(dy), lim = function (v) { return Math.max(-0.34, Math.min(0.34, v / cs)); };
    if (Math.abs(dx) < th && Math.abs(dy) < th) { G.drag = G.sel && canMove(G.sel) && (Math.abs(dx) > 3 || Math.abs(dy) > 3) ? (hz ? [lim(dx), 0] : [0, lim(dy)]) : null; return; }
    var dr = 0, dc = 0; if (hz) dc = dx > 0 ? 1 : -1; else dr = dy > 0 ? 1 : -1;
    var a = at(press.r, press.c), b = at(press.r + dr, press.c + dc), dg = G.drag; G.drag = null; press = null; if (a && b) trySwap(a, b, dg); else G.sel = null; });
  cv.addEventListener('pointerup', function () { press = null; if (G) G.drag = null; });
  cv.addEventListener('pointercancel', function () { press = null; if (G) G.drag = null; });

  /* ---------- ekrani ---------- */
  function show(id) { ['s-map', 's-game', 's-board'].forEach(function (s) { $(s).classList.toggle('on', s === id); }); if (id === 's-game') setTimeout(function () { if (G) layout(); }, 0); }
  function icon(kind, size) { var c = document.createElement('canvas'); c.width = c.height = size * 2; var x = c.getContext('2d');
    if (kind === 'box') x.drawImage(boxSprite(1, size * 2), 0, 0);
    else if (kind === 'ice') iceCell(x, 0, 0, size * 2, 2);
    else { var im = KINDS[kind].img, d = function () { x.drawImage(im, 0, 0, size * 2, size * 2); }; if (im.complete && im.naturalWidth) d(); else im.addEventListener('load', d); }
    return c; }
  function hud() {
    if ($('mv').textContent !== String(G.moves)) { $('mv').textContent = G.moves; if (G.moves < G.def.moves) bump('moves'); } $('moves').classList.toggle('low', G.moves <= 4 && !G.won); if (G.dsc == null) { G.dsc = G.score; $('g-score').textContent = G.score; } $('g-lvl').textContent = G.def.n; $('g-lives').textContent = lives().n; $('g-ws').textContent = SAVE.ws || 0; $('g-ws').parentNode.classList.toggle('z', !SAVE.ws);
    var box = $('goals'); box.classList.toggle('g3', G.goals.length > 2);
    if (box.childNodes.length !== G.goals.length) { box.innerHTML = ''; G.goals.forEach(function (g) { var d = document.createElement('div'); d.className = 'goal'; d.appendChild(icon(g.k === 't' ? g.t : g.k, 32)); var b = document.createElement('b'); d.appendChild(b); box.appendChild(d); }); }
    G.goals.forEach(function (g, i) { var d = box.childNodes[i]; d.classList.toggle('ok', g.left === 0); d.lastChild.textContent = g.left === 0 ? '✓' : g.left; if (g.left === 0 && !g.dn) { g.dn = 1; if (G.moves < G.def.moves || G.score) { retrig(d, 'fin'); SFX.goal(); if (G.goals.some(function (q) { return q.left > 0; })) say('Jedan cilj je gotov!'); } } });
    var lf = 0; G.goals.forEach(function (g) { lf += g.left; }); if (lf > 0 && lf <= 3 && G.nearN !== lf && G.moves > 0 && G.moves < G.def.moves) { G.nearN = lf; say(lf === 1 ? 'Još samo jedno!' : 'Još samo ' + lf + '!'); }
  }
  function stamp(t, cls) { if (REDUCED) return; var e = document.createElement('div'); e.className = 'praise stamp ' + (cls || ''); e.textContent = t; stage.appendChild(e); setTimeout(function () { e.remove(); }, 950); }
  function praise(t) { var e = document.createElement('div'); e.className = 'praise'; e.textContent = t; stage.appendChild(e); setTimeout(function () { e.remove(); }, 950); SFX.praise(); juice(4, ROWS / 2 - 0.5, COLS / 2 - 0.5, G && G.zc || LIME); }
  // skupljena figura leti do svog cilja u gornjoj traci
  var flying = 0;
  function fly(r, c, goalIx, kind) {
    if (REDUCED || flying > 14) return; var gi = $('goals').childNodes[goalIx]; if (!gi) return;
    var cb = cv.getBoundingClientRect(), gb = gi.firstChild.getBoundingClientRect(), e = icon(kind, 24), sz = Math.round(cs * 0.6);
    e.className = 'fly'; e.style.width = e.style.height = sz + 'px'; e.style.left = (cb.left + ox + c * cs + (cs - sz) / 2) + 'px'; e.style.top = (cb.top + oy + r * cs + (cs - sz) / 2) + 'px';
    document.body.appendChild(e); flying++;
    requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transform = 'translate(' + (gb.left + gb.width / 2 - (cb.left + ox + c * cs + cs / 2)) + 'px,' + (gb.top + gb.height / 2 - (cb.top + oy + r * cs + cs / 2)) + 'px) scale(' + (gb.width / sz).toFixed(2) + ')'; e.style.opacity = '.9'; }); });
    setTimeout(function () { e.remove(); flying--; gi.classList.remove('hit'); void gi.offsetWidth; gi.classList.add('hit'); }, 520);
  }
  // kratak savet na dnu table kad se nesto pojavi prvi put
  var TIPS = { 1: 'Prevuci figuru da spojiš tri iste', 2: 'Četiri u nizu prave strelu', 3: 'Spajaj na ledu da ga razbiješ', 4: 'Ugao ili T pravi bombu', 5: 'Pet u nizu pravi ULOV', 13: 'Spajaj tik pored kutije da je razbiješ', 22: 'Figura pod lancem se ne pomera: spoji je u nizu' };
  function tip(n) { var old = document.querySelector('.tip'); if (old) old.remove(); if (!TIPS[n] || (SAVE.stars[n] || 0) > 0) return; var e = document.createElement('div'); e.className = 'tip' + (stage.getBoundingClientRect().height - (oy + cs * ROWS) < 64 && $('bst').getBoundingClientRect().top > stage.getBoundingClientRect().bottom - 4 ? ' low' : ''); e.textContent = TIPS[n]; if (PAL && PAL.className === 'wide' && PAL.parentNode) { e.className = 'tip'; PAL.appendChild(e); } else stage.appendChild(e); G.tut = n <= 2; if (n <= 2) G.hintT = -1e9; }
  var toastT;
  function toast(t) { var e = $('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.style.cssText = 'position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:40;background:#c8ff2e;color:#0b0b0c;font:400 22px Anton,Impact,sans-serif;letter-spacing:.05em;padding:12px 18px 10px;pointer-events:none;transition:opacity .25s;white-space:nowrap'; document.body.appendChild(e); } e.textContent = t; e.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(function () { e.style.opacity = 0; }, 1100); }
  var cardTok = 0, HEART = '<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>';
  function card(html, cls) { var c = $('card'), mood = /ULOVLJENO|OSVOJEN|KOVČEG|<h2[^>]*>ZONA/.test(html) ? 'cheer' : /POBEGLO|NEMA ŽIVOTA/.test(html) ? 'sad' : /class="lvb/.test(html) ? 'wink' : '';
    // lik viri iz ugla kartice: raduje se pobedi, tuzan je kad ulov pobegne
    if (mood && window.ULOV_3D) { var wj = '{}'; try { wj = JSON.stringify(myWear() || {}); } catch (e) {} html = '<span class="cmas ' + mood + '" aria-hidden="true"><img class="u3 ' + mood + '" data-u3="head" data-av="' + (prof().avatar || 'lisica') + '" data-w="' + wj.replace(/"/g, '&quot;') + '" width="72" height="72" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></span>' + html; }
    c.className = 'card' + (cls ? ' ' + cls : ''); c.innerHTML = html; cardTok++; $('ov').classList.add('on'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
  function closeCard() { $('ov').classList.remove('on'); cardTok++; }
  function heartsHtml(n, mark) { var o = '<div class="hearts" aria-hidden="true">'; for (var i = 0; i < MAXL; i++) o += '<svg viewBox="0 0 24 24" class="' + (i < n ? (mark === 'lose' && i === n - 1 ? 'go' : 'on') : (mark === 'next' && i === n ? 'next' : '')) + '">' + HEART + '</svg>'; return o + '</div>'; }
  function countUp(el, to, ms, tok) {                       // rezultat se odbrojava od nule
    if (REDUCED || !to) { el.textContent = to; return; } var t0 = performance.now(), lastTick = 0;
    (function step(now) { if (tok !== cardTok) return; var k = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * ease(k)); if (now - lastTick > 55 && k < 1) { lastTick = now; SFX.count(Math.round(k * 22)); } if (k < 1) requestAnimationFrame(step); else { el.classList.add('end'); SFX.star(3); } })(t0);
  }
  function goalsHtml(def) { return '<div class="glist" id="gl"></div>'; }
  function fillGoals(def) { var gl = $('gl'); if (!gl) return; def.goals.forEach(function (g) { var d = document.createElement('div'); d.className = 'goal'; d.appendChild(icon(g.k === 't' ? g.t : g.k, 32)); var b = document.createElement('b'); b.textContent = g.n; d.appendChild(b); gl.appendChild(d); }); }
  function intro(n) {
    var def = levelDef(n), hasIce = def.goals.some(function (g) { return g.k === 'ice'; }), hasBox = def.goals.some(function (g) { return g.k === 'box'; }), hasLock = Object.keys(def.locks).length > 0;
    var zi = zoneOf(n), bestSt = SAVE.stars[n] || 0, ms = '', ws = SAVE.ws || 0; setZone(n);
    if (bestSt) { ms = '<div class="ms" aria-hidden="true">'; for (var si = 0; si < 3; si++) ms += '<i class="' + (si < bestSt ? 'on' : '') + '"></i>'; ms += '</div>'; }
    var dly = DAILY === n && !dailyDone(), ddn = dly ? dailyRun() + 1 : 0;
    card('<div class="kick">' + (dly ? 'DNEVNI LOV · DAN ' + ddn : 'ZONA ' + (zi + 1) + ' · ' + ZONES[zi][0]) + '</div>' + (dly ? '<p class="dayl">NAGRADA ZA POBEDU: ' + dailyPrize(ddn)[0].toUpperCase() + '</p>' : '') + '<div class="lvb' + (def.hard ? ' hard' : '') + '"><small>NIVO</small><b>' + n + '</b></div>' + (def.hard ? '<div class="hardb">TEŽAK NIVO</div>' : n % 10 === 0 && !(SAVE.chest && SAVE.chest[n]) ? '<div class="hardb gate">KRAJ ZONE · NAGRADA ČEKA</div>' : '') + ms + (finished() ? '<p class="zpl">LOV NA ZVEZDICE · ' + starSum() + ' / ' + MAXLVL * 3 + '</p>' : '') + '<p class="dsc">' + (hasBox ? 'Razbij kutije: spoji tri iste tik pored kutije.' : hasIce ? 'Razbij led spajanjem figura na zaleđenim poljima.' : 'Skupi tražene životinje spajanjem tri ili više istih.') + (hasLock ? ' Figure pod lancem se ne pomeraju dok ih ne spojiš u nizu.' : '') + '</p>' + goalsHtml(def) +
      '<p class="mvl"><b>' + def.moves + '</b> poteza</p>' + (ws ? '<p class="wsl">' + wsPips(ws) + '<b>NIZ POBEDA ' + ws + '</b>' + wsIcons(ws) + '<span>' + wsText(ws) + '</span></p>' : '') + '<div class="acts"><button class="cta" data-a="go" data-n="' + n + '">KRENI</button><button class="btn" data-a="map">MAPA</button></div>');
    fillGoals(def);
  }
  function winSave(score) {
    var n = G.def.n, ratio = G.bonusMoves / G.def.moves, stars = ratio >= 0.3 ? 3 : ratio >= 0.12 ? 2 : 1;
    var prevBest = SAVE.best[n] || 0, isRec = score > prevBest;
    var gotChest = false, first = !SAVE.stars[n], gift = '';
    if (first) { if (SAVE.wf === n) delete SAVE.wf; else SAVE.ws = (SAVE.ws || 0) + 1; } if (n % 10 === 0) { SAVE.chest = SAVE.chest || {}; if (!SAVE.chest[n]) { SAVE.chest[n] = CHEST; gotChest = true; var Bc = bst(); Bc.h++; Bc.s++; Bc.m++; } }
    if (first && n % 5 === 0 && n % 10 !== 0) { bst().h++; gift = 'Nagrada: jedan čekić.'; }
    if (G.daily && !dailyDone()) { var dn = dailyRun() + 1, dp = dailyPrize(dn), Bd = bst(); dp[1].split('').forEach(function (c) { Bd[c]++; }); SAVE.dd = dKey(); SAVE.dn = dn; gift = (gift ? gift + ' ' : '') + 'Dnevni lov · dan ' + dn + ': ' + dp[0] + '.'; }
    SAVE.stars[n] = Math.max(SAVE.stars[n] || 0, stars); if (isRec) SAVE.best[n] = score; if (n >= SAVE.lvl) SAVE.lvl = Math.min(MAXLVL, n + 1); persist();
    sync();
    return { n: n, stars: stars, prevBest: prevBest, isRec: isRec, gotChest: gotChest, gift: gift, first: first };
  }
  function zoneItemHtml(n) {
    var it = WR && WR.zoneItem(n / 10), one = {}; if (!it) return '';
    one[it[1]] = it[0];
    return '<span class="zitem">' + WR.svg(prof().avatar || 'lisica', 72, one) + '<span><small>' + (hasSession() ? 'NOVI KOMAD U GARDEROBI' : 'KOMAD TE ČEKA UZ NALOG') + '</small><b>' + it[2] + '</b></span></span>';
  }
  // most ka portalu: posle pobede jedan red o tome sta je novo u igracevoj velicini (broj upisuje portal u ulov.pulse)
  function pulseLine() {
    try { var p = JSON.parse(localStorage.getItem('ulov.pulse') || 'null'); if (!p || !(p.n > 0) || Date.now() - p.t > 12 * 3600e3) return '';
      var n = p.n, w = n % 10 === 1 && n % 100 !== 11 ? 'novo sniženje' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'nova sniženja' : 'novih sniženja';
      return '<a class="pulse rv" href="../#new">' + n + ' ' + w + ' u tvojoj veličini →</a>'; } catch (e) { return ''; }
  }
  function winCard(w) {
    var n = w.n, stars = w.stars, prevBest = w.prevBest, isRec = w.isRec, gift = w.gift, gotChest = w.gotChest, g0 = G, sc = G.score, ws = SAVE.ws || 0, end = n === MAXLVL, ns = end ? nextStarLvl() : 0;
    SFX.win(); buzz(60);
    // figure na tabli poskoce u talasu
    if (!REDUCED) for (var d = 0; d < ROWS + COLS - 1; d++) (function (d) { setTimeout(function () { if (G !== g0) return; for (var r = 0; r < ROWS; r++) { var t = at(r, d - r); if (t) t.s = 1.2; } }, d * 26); })(d);
    setTimeout(function () {
      if (G !== g0) return;
      confetti();
      var zi = zoneOf(n), zpos = (n - 1) % 10 + 1, zp = '', zk;
      var zrem = 0; for (zk = 1; zk <= 10; zk++) if (!SAVE.stars[zi * 10 + zk]) zrem++;
      if (!gotChest && zrem > 0 && !(SAVE.chest && SAVE.chest[zi * 10 + 10])) { zp = '<div class="zp rv" aria-hidden="true">'; for (zk = 1; zk <= 10; zk++) zp += '<i class="' + (zk === zpos ? 'on new' : SAVE.stars[zi * 10 + zk] ? 'on' : '') + (zk === 10 ? ' ch' : '') + '"></i>'; zp += '</div><p class="zpl rv">' + (zrem === 1 ? 'SLEDEĆI NIVO NOSI NAGRADU ZONE' : 'JOŠ ' + zrem + ' NIVOA DO NAGRADE ZONE') + '</p>'; }
      card('<div class="kick">NIVO ' + n + ' · ' + ZONES[zi][0] + '</div><div class="stars"><span><b></b><i></i></span><span><b></b><i></i></span><span><b></b><i></i></span></div><h2 class="wt">' + (end ? 'VRH OSVOJEN!' : G.def.hard ? 'TEŽAK NIVO PAO!' : 'ULOVLJENO!') + '</h2><div class="big" id="w-sc">0</div><p class="rv">' + (isRec && prevBest ? '<b class="rec">NOVI REKORD</b> Prethodni je bio ' + prevBest + '.' : isRec ? 'Bodovi su dodati na tvoj ukupan zbir.' : 'Tvoj rekord na ovom nivou je ' + prevBest + '.') + '</p>' + (end ? '<p class="rv" style="color:var(--ink)">Svih ' + MAXLVL + ' nivoa je pređeno. Zvezdice: ' + starSum() + ' / ' + MAXLVL * 3 + '.' + (ns ? ' Ostaje lov na tri zvezdice na svakom nivou.' : ' Sve zvezdice su tvoje.') + '</p>' : '') + (ws && !end ? '<p class="rv wsl' + (w.first && (ws === 3 || ws === 5) ? ' new' : '') + '">' + wsPips(ws) + '<b>NIZ POBEDA ' + ws + '</b>' + wsIcons(ws) + '<span>' + (w.first && ws === 3 ? 'Otključano: strela na početku nivoa' : w.first && ws === 5 ? 'Otključano: strela i bomba na početku nivoa' : wsText(ws)) + '</span></p>' : '') + (gift ? '<p class="rv" style="color:var(--lime);font-weight:700">' + gift + '</p>' : '') + (w.first ? '<p class="rv ptsl"><b>+10</b> poena za garderobu' + (hasSession() ? '' : ' · uz nalog') + '</p>' : '') + (gotChest ? '<p class="chest"><span class="loot" aria-hidden="true"><i>+' + CHEST + '</i><i><svg viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6zM12.500 8.500L4 17l3 3 8.500-8.500"/></svg></i><i><svg viewBox="0 0 24 24"><path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 4l3 3-3 3M18 14l3 3-3 3"/></svg></i><i>+5</i></span><b>ZONA ' + ZONES[zoneOf(n)][0] + ' OSVOJENA</b>nagrada +' + CHEST + ' bodova, čekić, mešanje i +5 poteza' + (n < MAXLVL ? ' · otvara se ' + ZONES[zoneOf(n + 1)][0] : '') + zoneItemHtml(n) + '</p><a class="ulink" href="../#best">NAJJAČI ULOV DANAS →</a>' : '') + zp +
        '<div class="acts">' + (n < MAXLVL ? '<button class="cta" data-a="intro" data-n="' + (n + 1) + '">SLEDEĆI NIVO</button>' : ns ? '<button class="cta" data-a="intro" data-n="' + ns + '">LOV NA ZVEZDICE · NIVO ' + ns + '</button>' : '') + '<button class="btn" data-a="go" data-n="' + n + '">PONOVI</button><button class="btn" data-a="map">MAPA</button></div>' + pulseLine());
      var tok = cardTok, c = $('card'), sp = c.querySelectorAll('.stars span'), later = function (ms, f) { setTimeout(function () { if (tok === cardTok) f(); }, REDUCED ? 0 : ms); }, t0 = 240 + stars * 270;
      for (var i = 0; i < stars; i++) (function (i) { later(240 + i * 270, function () { sp[i].classList.add('on'); SFX.star(i); buzz(14); }); })(i);
      later(t0, function () { countUp($('w-sc'), sc, 800, tok); });
      later(t0 + 760, function () { [].forEach.call(c.querySelectorAll('.rv'), function (e) { e.classList.add('in'); }); });
      if (end) later(t0 + 400, function () { confetti(70); });
      if (gotChest) later(t0 + 1250, function () { c.querySelector('.chest').classList.add('in'); SFX.chest(); buzz(50); confetti(); });
    }, 350);
  }
  function confetti(cnt) {
    if (REDUCED) return; var box = document.createElement('div'); box.className = 'conf'; var cols = [LIME, W].concat(KINDS.map(function (k) { return k.bg; }));
    for (var i = 0; i < (cnt || 54); i++) { var d = document.createElement('i'), z = 6 + Math.random() * 8; d.style.left = (Math.random() * 100) + '%'; d.style.background = cols[i % cols.length]; d.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's'; d.style.animationDuration = (1.5 + Math.random() * 1.3).toFixed(2) + 's'; d.style.width = (i % 3 ? z : z * 0.45).toFixed(0) + 'px'; d.style.height = (i % 3 ? z : z * 1.7).toFixed(0) + 'px'; d.style.setProperty('--dx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px'); d.style.setProperty('--rt', ((Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540)).toFixed(0) + 'deg'); box.appendChild(d); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 3200);
  }
  function lose() {
    SFX.lose(); buzz(40);
    var left = G.goals.filter(function (g) { return g.left > 0; }).length, B = bst(), n = G.def.n, g0 = G, miss = 0; G.goals.forEach(function (g) { miss += g.left; });
    setTimeout(function () { if (G !== g0) return; card('<div class="kick">NIVO ' + n + '</div><h2>POBEGLO</h2>' + heartsHtml(lives().n, 'lose') + (miss <= 3 ? '<p class="near">FALILO JE SAMO ' + miss + '</p>' : '') + (SAVE.ws ? '<p class="wsw">NIZ POBEDA ' + SAVE.ws + (B.m > 0 ? ' · +5 POTEZA GA ČUVA' : ' SE PREKIDA') + '</p>' : '') + '<div class="glist" id="gl"></div><p>Ostalo je bez poteza, a ' + (left === 1 ? 'jedan cilj nije ispunjen' : 'ciljevi nisu ispunjeni') + '.' + (B.m > 0 ? ' Možeš da nastaviš sa pet dodatnih poteza.' : '') + '</p><div class="acts">' + (B.m > 0 ? '<button class="cta" data-a="more">+5 POTEZA · IMAŠ ' + B.m + '</button>' : '') + '<button class="' + (B.m > 0 ? 'btn' : 'cta') + '" data-a="again" data-n="' + n + '">PROBAJ PONOVO · −1 ŽIVOT</button><button class="btn" data-a="quit">MAPA · −1 ŽIVOT</button></div>', 'warn');
      // sta je ostalo do cilja
      var gl = $('gl'); G.goals.forEach(function (g) { var d = document.createElement('div'); d.className = 'goal' + (g.left === 0 ? ' ok' : ''); d.appendChild(icon(g.k === 't' ? g.t : g.k, 32)); var b = document.createElement('b'); b.textContent = g.left === 0 ? '✓' : g.left; d.appendChild(b); gl.appendChild(d); }); }, 350);
  }
  // potezi koji ostanu posle ispunjenih ciljeva odredjuju zvezdice
  var _finish = finishTurn;
  finishTurn = async function () { var done = G.goals.every(function (g) { return g.left === 0; }); if (done && G.bonusMoves == null) G.bonusMoves = G.moves; return _finish(); };

  /* ---------- mapa ---------- */
  function mapXY(i, w) { return { x: w / 2 + Math.sin(i * 0.82) * w * 0.30, y: 0 }; }
  var mapW = 0, meAt = SAVE.lvl, zTops = [];
  function curve(a) { var d = '', i; for (i = 0; i < a.length; i++) { if (!i) d = 'M' + a[0][0].toFixed(1) + ' ' + a[0][1].toFixed(1); else { var p = a[i - 1], q = a[i], my = ((p[1] + q[1]) / 2).toFixed(1); d += ' C' + p[0].toFixed(1) + ' ' + my + ' ' + q[0].toFixed(1) + ' ' + my + ' ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } } return d; }
  var CHESTSVG = '<svg viewBox="0 0 32 28" aria-hidden="true"><rect x="2" y="12" width="28" height="14" class="cb"/><rect x="2" y="3" width="28" height="9" class="cl"/><rect x="13" y="9" width="6" height="8" class="ck"/><path d="M2 12h28" class="cs"/></svg>';
  function drawMap() {
    var wrap = $('mapwrap'), inn = $('mapin'), w = wrap.clientWidth, step = 104, n = MAXLVL, h = n * step + 120;
    inn.style.height = h + 'px'; mapW = w; zTops = [];
    var doneN = SAVE.lvl - 1 + (SAVE.lvl === MAXLVL && SAVE.stars[MAXLVL] ? 1 : 0);   // broj predjenih nivoa (poslednji nivo ne pomera SAVE.lvl)
    [].slice.call(inn.querySelectorAll('.nd,.zone,.zbg,.me,.dec,.zlw,.gift,.endb')).forEach(function (e) { e.remove(); });
    var pathX = function (Y) { var f = (h - 100 - Y) / step + 1, a = Math.floor(f), k = f - a, xa = mapXY(a, w).x, xb = mapXY(a + 1, w).x, e = k * k * (3 - 2 * k); return xa + (xb - xa) * e; };
    ZONES.forEach(function (z, zi) {
      var last = zi === ZONES.length - 1, top = h - 100 - (zi * 10 + 9) * step - step / 2, zh = 10 * step + (zi === 0 ? 48 : 0) + (last ? top : 0), bg = document.createElement('div'); bg.className = 'zbg'; bg.style.top = (last ? 0 : top) + 'px'; bg.style.height = zh + 'px'; bg.style.background = 'linear-gradient(180deg,' + z[1] + '3d,' + z[1] + '12)'; bg.style.borderTop = '3px solid ' + z[1] + 'aa';
      bg.innerHTML = zoneArt(zi, w, zh, z[1], rng(zi * 97 + 11)); inn.appendChild(bg); zTops.push([last ? 0 : top, zh]);
      inn.appendChild(zoneLife(zi, last ? 0 : top, zh, w, z[1], rng(zi * 31 + 5), pathX));
      // naziv zone stoji ceo unutar svoje zone, tik iznad njene donje granice, na strani suprotnoj od prvog cvora
      var lb = document.createElement('div'); lb.className = 'zone' + (mapXY(zi * 10 + 1, w).x < w / 2 ? ' r' : ''); lb.style.top = (top + 10 * step - 92 - (zi > 0 && SAVE.lvl === zi * 10 && (mapXY(zi * 10, w).x < w / 2) === (mapXY(zi * 10 + 1, w).x >= w / 2) ? 30 : 0)) + 'px'; lb.style.color = z[1]; lb.innerHTML = '<small>ZONA ' + (zi + 1) + '</small>' + z[0] + (doneN >= zi * 10 + 10 ? '<i>OSVOJENA</i>' : doneN >= zi * 10 ? '<i>' + (doneN - zi * 10) + ' / 10</i>' : '<i>OD NIVOA ' + (zi * 10 + 1) + '</i>'); inn.appendChild(lb);
    });
    var pts = [], jump = !REDUCED && meAt < SAVE.lvl && SAVE.lvl > 1 && !!SAVE.stars[SAVE.lvl - 1], curB = null;
    for (var i = 1; i <= n; i++) {
      var p = mapXY(i, w), y = h - 100 - (i - 1) * step; pts.push([p.x, y]);
      var b = document.createElement('button'), st = SAVE.stars[i] || 0, cls = i < SAVE.lvl || st ? 'done' : i === SAVE.lvl ? 'cur' : 'lock', gate = i % 10 === 0;
      b.className = 'nd ' + cls + (gate ? ' gate' : '') + (HARD[i] && !st ? ' hard' : '') + (jump && i === SAVE.lvl ? ' fresh' : '') + (jump && i === SAVE.lvl - 1 ? ' won' : ''); b.style.left = p.x + 'px'; b.style.top = y + 'px'; if (cls === 'done') { b.style.backgroundColor = ZONES[zoneOf(i)][1]; if (gate) b.style.setProperty('--gc', ZONES[zoneOf(i)][1]); }
      if (i === SAVE.lvl) curB = b;
      if (cls === 'lock') { b.innerHTML = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'; b.disabled = true; b.setAttribute('aria-label', 'Nivo ' + i + ', zaključan'); }
      else { b.innerHTML = i + '<i>' + (st ? '<u class="on"></u><u class="' + (st > 1 ? 'on' : '') + '"></u><u class="' + (st > 2 ? 'on' : '') + '"></u>' : gate ? '+' + CHEST : '') + '</i>'; b.setAttribute('data-a', 'intro'); b.setAttribute('data-n', i); b.setAttribute('aria-label', 'Nivo ' + i + (st ? ', zvezdica: ' + st : '')); }
      inn.appendChild(b);
      // kraj zone: kovceg sa nagradom ceka iznad cvora dok se zona ne osvoji
      if (gate && !(SAVE.chest && SAVE.chest[i]) && i !== SAVE.lvl) { var gf = document.createElement('div'); gf.className = 'gift' + (cls === 'lock' ? ' lock' : ''); gf.style.left = p.x + 'px'; gf.style.top = y + 'px'; gf.style.color = ZONES[zoneOf(i)][1]; gf.innerHTML = CHESTSVG; if (zoneOf(i) === zoneOf(SAVE.lvl) && cls === 'lock') b.innerHTML += '<i>JOŠ ' + (i - SAVE.lvl + 1) + '</i>'; if (zoneOf(i) === zoneOf(SAVE.lvl)) gf.className += ' near'; inn.appendChild(gf); }
    }
    // avatar stoji iznad trenutnog nivoa; posle pobede skoci sa prethodnog
    var cp = pts[SAVE.lvl - 1], half = curB ? curB.offsetWidth / 2 : 32, me = document.createElement('div'), mc = document.createElement('canvas'); me.className = 'me'; mc.width = mc.height = 80; var m3 = WR && WR.fig && window.ULOV_3D; if (m3) { me.className = 'me me3'; me.innerHTML = WR.fig(prof().avatar || 'lisica', 'm', myWear(), { w: 96, still: 0 }); } else if (WR) me.innerHTML = avSvg(prof().avatar, myWear()); else me.appendChild(mc); if (SAVE.ws) { var wb = document.createElement('b'); wb.className = 'wsb'; wb.textContent = SAVE.ws; me.appendChild(wb); } me.style.left = cp[0] + 'px'; me.style.top = (cp[1] - half - (m3 ? 84 : 56)) + 'px';
    var mi = IMGS[prof().avatar] || IMGS.lisica, md = function () { mc.getContext('2d').drawImage(mi, 0, 0, 80, 80); }; if (mi.complete && mi.naturalWidth) md(); else mi.addEventListener('load', md); inn.appendChild(me);
    if (jump && me.animate) {
      var pp = pts[SAVE.lvl - 2], dx = pp[0] - cp[0], dy = pp[1] - cp[1], T = function (x, y, s) { return 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)' + (s || ''); };
      me.style.animation = 'none'; me.animate([{ transform: T(dx, dy), offset: 0 }, { transform: T(dx, dy + 4, ' scale(1.1,.88)'), offset: 0.3 }, { transform: T(dx * 0.5, dy * 0.5 - 52, ' scale(.96,1.1)'), offset: 0.6 }, { transform: T(0, 0), offset: 0.86 }, { transform: T(0, 4, ' scale(1.12,.86)'), offset: 0.92 }, { transform: T(0, 0), offset: 1 }], { duration: 1150, easing: 'ease-in-out' }).onfinish = function () { me.style.animation = ''; };
      setTimeout(function () { SFX.hop(); }, 340); setTimeout(function () { SFX.land(1); }, 1000);
    }
    meAt = SAVE.lvl;
    // staza je put: senka, ivica, kolovoz i isprekidana linija; predjeni deo je svetao
    var svg = $('mappath'); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var d = curve(pts), dDone = curve(pts.slice(0, SAVE.lvl)), rw = w >= 560 ? 22 : 18;
    svg.innerHTML = '<path d="' + d + '" transform="translate(4 7)" fill="none" stroke="rgba(0,0,0,.38)" stroke-width="' + (rw + 8) + '"/><path d="' + d + '" fill="none" stroke="#0b0b0c" stroke-width="' + (rw + 8) + '"/><path d="' + d + '" fill="none" stroke="#3d3e4b" stroke-width="' + rw + '"/><path d="' + d + '" fill="none" stroke="rgba(244,244,240,.4)" stroke-width="3" stroke-dasharray="9 13"/>' + (SAVE.lvl > 1 ? '<path d="' + dDone + '" fill="none" stroke="#f4f4f0" stroke-width="' + rw + '"/><path d="' + dDone + '" fill="none" stroke="rgba(11,11,12,.5)" stroke-width="3" stroke-dasharray="9 13"/>' : '');
    var zc = setZone(SAVE.lvl), zi0 = zoneOf(SAVE.lvl), zdone = Math.min(10, SAVE.lvl - 1 - zi0 * 10); $('zi-k').textContent = 'ZONA ' + (zi0 + 1) + ' OD ' + ZONES.length; $('zi-n').textContent = zc[0]; $('zi-p').style.width = (zdone * 10) + '%'; $('zi-t').textContent = zdone + ' / 10 nivoa · na kraju zone čeka nagrada: +' + CHEST + ' bodova, čekić, mešanje i +5 poteza';
    // racunar: spisak svih zona sa napretkom; klik vodi mapu do te zone
    var zl = '', zk; for (zk = ZONES.length - 1; zk >= 0; zk--) { var zd = Math.max(0, Math.min(10, doneN - zk * 10)), open = doneN >= zk * 10; zl += '<button class="zr' + (zk === zi0 ? ' cur' : '') + (open ? '' : ' lock') + '" data-z="' + zk + '" style="--c:' + ZONES[zk][1] + '"><i></i><b>' + ZONES[zk][0] + '</b><span>' + (zd >= 10 ? 'OSVOJENA' : open ? zd + ' / 10' : '<svg viewBox="0 0 24 24" aria-label="zaključana"><rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>') + '</span><u style="width:' + zd * 10 + '%"></u></button>'; } $('zlist').innerHTML = zl;
    statUp('st-total', total()); statUp('st-stars', starSum()); starChest(); palWarm(); dailyPaint(); $('st-lvl').textContent = SAVE.lvl; $('b-play').textContent = 'IGRAJ NIVO ' + playLvl();
    if (finished()) { var eb = document.createElement('div'); eb.className = 'zone endb'; eb.innerHTML = '<small>SVIH ' + MAXLVL + ' NIVOA</small>VRH OSVOJEN<i>ZVEZDICE ' + starSum() + ' / ' + MAXLVL * 3 + '</i>'; eb.style.top = '14px'; eb.style.color = LIME; inn.appendChild(eb); }
    var cy = h - 100 - (SAVE.lvl - 1) * step; wrap.scrollTop = Math.max(0, cy - wrap.clientHeight * 0.6); liveZones();
  }
  // zivot predela: drvece koje se njise, svici, oblaci, ptice, sneg, magla, zvezde; sve ide preko transform/opacity
  var P3N = 0;
  function prop3(kind, c1, c2) {
    var id = 'p3' + (++P3N), hi = shade(c1, 0.32), lo = shade(c1, -0.42), G_ = function (n, a, b, c) { return '<radialGradient id="' + id + n + '" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; },
      df = '<defs>' + G_('a', hi, c1, lo) + G_('b', shade(c2, 0.3), c2, shade(c2, -0.4)) + '</defs>', A = 'url(#' + id + 'a)', B = 'url(#' + id + 'b)', sh = '<ellipse cx="30" cy="74" rx="22" ry="5" fill="#000" opacity=".28"/>', gl = function (x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".22"/>'; }, o;
    if (kind === 'tree') o = sh + '<rect x="25" y="46" width="10" height="28" rx="5" fill="' + B + '"/><circle cx="18" cy="42" r="15" fill="' + A + '"/><circle cx="42" cy="42" r="15" fill="' + A + '"/><circle cx="30" cy="26" r="21" fill="' + A + '"/>' + gl(23, 15, 8, 5);
    else if (kind === 'pine') o = sh + '<rect x="26" y="56" width="8" height="18" rx="4" fill="' + B + '"/><path d="M30 2 Q52 34 48 46 Q46 56 30 56 Q14 56 12 46 Q8 34 30 2Z" fill="' + A + '"/><path d="M30 2 Q40 16 43 26 Q32 20 19 27 Q22 14 30 2Z" fill="#fff" opacity=".8"/>' + gl(24, 34, 6, 9);
    else if (kind === 'shroom') o = sh + '<path d="M22 74 Q20 54 24 44 H36 Q40 54 38 74 Q30 78 22 74Z" fill="' + B + '"/><path d="M4 44 Q4 14 30 14 Q56 14 56 44 Q30 52 4 44Z" fill="' + A + '"/><circle cx="20" cy="30" r="5" fill="#fff" opacity=".85"/><circle cx="38" cy="24" r="4" fill="#fff" opacity=".85"/><circle cx="44" cy="38" r="3.500" fill="#fff" opacity=".85"/>' + gl(22, 21, 9, 4);
    else if (kind === 'rock') o = sh + '<path d="M6 70 Q2 44 22 38 Q30 22 44 34 Q60 40 56 70 Q30 78 6 70Z" fill="' + A + '"/><path d="M34 72 Q32 56 44 54 Q58 56 56 70 Q46 76 34 72Z" fill="' + B + '"/>' + gl(24, 44, 9, 5);
    else o = sh + '<ellipse cx="18" cy="58" rx="16" ry="15" fill="' + A + '"/><ellipse cx="44" cy="60" rx="15" ry="13" fill="' + A + '"/><ellipse cx="31" cy="48" rx="20" ry="19" fill="' + A + '"/><circle cx="22" cy="50" r="3" fill="' + c2 + '"/><circle cx="38" cy="42" r="3" fill="' + c2 + '"/><circle cx="42" cy="58" r="3" fill="' + c2 + '"/>' + gl(25, 37, 8, 5);
    return '<svg viewBox="0 0 60 80">' + df + o + '</svg>';
  }
  function zoneLife(zi, top, zh, w, col, r, pathX) {
    var box = document.createElement('div'), o = '', k, x, y, sz, dk = shade(col, -0.42), md = shade(col, -0.18),
      add = function (cls, x, y, st, inner) { o += '<div class="zl ' + cls + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;' + (st || '') + '">' + (inner || '') + '</div>'; },
      dl = function (m) { return 'animation-delay:-' + (r() * m).toFixed(1) + 's;'; },
      off = function (gap) { for (var g = 0; g < 12; g++) { x = r() * w; y = 40 + r() * (zh - 80); if (Math.abs(x - pathX(top + y)) > gap) return; } x = pathX(top + y) < w / 2 ? w - 30 : 30; },
      many = function (cnt, cls, st, m) { for (k = 0; k < cnt; k++) add(cls, r() * w, 20 + r() * (zh - 60), (st || '') + dl(m || 8)); },
      bird = '<svg viewBox="0 0 18 9"><path d="M1 1l8 6 8-6" fill="none" stroke="#0b0b0c" stroke-width="2.6" opacity=".7"/></svg>';
    box.className = 'zlw'; box.style.top = top + 'px'; box.style.height = zh + 'px'; box.style.setProperty('--w', (w + 60) + 'px');
    // krupni zaobljeni rekviziti pored staze, po dva-tri oblika za svaku zonu
    var PR = [[['tree', '#4fae3a', '#7a4a22'], ['bush', '#7fd02e', '#ff5a7a']], [['shroom', '#ff5a3c', '#fff0d6'], ['bush', '#9fd84a', '#ffd23f'], ['tree', '#6cc04a', '#7a4a22']], [['rock', '#8a95a3', '#6b7480'], ['bush', '#3fb08a', '#39d0ff']], [['rock', '#b86a3a', '#8a4a22'], ['rock', '#d08a4a', '#a05a2a']],
      [['bush', '#8f6fd8', '#ffd23f'], ['tree', '#7a5ac8', '#4a3728'], ['rock', '#9a8fb0', '#6f6488']], [['tree', '#6f8f9e', '#3d4f58'], ['rock', '#7f97a6', '#5b7482']], [['pine', '#3f8f7a', '#5a3d2a'], ['rock', '#c9a0b8', '#a07a94']], [['pine', '#4a7fa8', '#4a3728'], ['rock', '#dfe9f2', '#aebccc']]][zi] || [];
    for (k = 0; k < (w > 600 ? 16 : 11) && PR.length; k++) { var pk = PR[k % PR.length]; off(78); sz = (pk[0] === 'rock' || pk[0] === 'bush' ? 44 : 62) + r() * 26; add(pk[0] === 'rock' ? 'p3' : 'tree p3', x - sz * 0.375, y - sz, 'width:' + (sz * 0.75).toFixed(0) + 'px;height:' + sz.toFixed(0) + 'px;' + dl(5), prop3(pk[0], pk[1], pk[2])); }
    if (zi === 0) {
      many(10, 'ff', 'background:' + col + ';', 9);
    } else if (zi === 1) {
      add('sun', w * 0.84 - 72, 110 - 72, 'color:' + col + ';'); many(8, 'ff', 'background:#f4f4f0;', 9); many(4, 'ff', 'background:' + col + ';', 9);
    } else if (zi === 2) { many(12, 'tw', 'background:#dff4ff;', 3); many(5, 'ff', 'background:' + col + ';', 9); }
    else if (zi === 3) { for (k = 0; k < 3; k++) add('bird', -30, 80 + r() * (zh - 200), dl(24), bird); many(8, 'ff', 'background:' + col + ';', 9); }
    else if (zi === 4) { for (k = 0; k < 5; k++) add('cloud', r() * (w - 120), 60 + k * (zh - 120) / 5, 'width:' + (90 + r() * 70).toFixed(0) + 'px;' + dl(30)); for (k = 0; k < 2; k++) add('bird', -30, 120 + r() * (zh - 300), dl(24), bird); }
    else if (zi === 5) { for (k = 0; k < 13; k++) { y = zh * (k + 0.3) / 13; sz = w * (0.45 + r() * 0.5); add('fogb f' + (k % 3), r() * (w - sz * 0.6) - sz * 0.2, y, 'width:' + sz.toFixed(0) + 'px;height:' + (22 + r() * 26).toFixed(0) + 'px;background:' + col + ';' + dl(14)); } }
    else if (zi === 6) { for (k = 0; k < 4; k++) add('cloud', r() * (w - 120), 80 + k * (zh - 160) / 4, 'width:' + (90 + r() * 70).toFixed(0) + 'px;' + dl(30)); many(14, 'snow', '', 7); }
    else { many(16, 'tw', '', 3); many(12, 'snow', '', 7); }
    box.innerHTML = o; return box;
  }
  // animacije predela rade samo u zonama koje se vide
  var liveT = 0;
  function liveZones() { var wrap = $('mapwrap'), a = wrap.scrollTop - 120, b = wrap.scrollTop + wrap.clientHeight + 120; [].forEach.call(wrap.querySelectorAll('.zlw'), function (e) { e.classList.toggle('live', e.offsetTop < b && e.offsetTop + e.offsetHeight > a); }); }
  $('mapwrap').addEventListener('scroll', function () { if (liveT) return; liveT = setTimeout(function () { liveT = 0; liveZones(); }, 160); }, { passive: true });
  document.addEventListener('click', function (e) { var b = e.target.closest('.zr'); if (!b) return; var z = zTops[+b.getAttribute('data-z')], wrap = $('mapwrap'); if (!z) return; SFX.tap(); var to = Math.max(0, z[0] + z[1] - wrap.clientHeight + 40); if (wrap.scrollTo && !REDUCED) wrap.scrollTo({ top: to, behavior: 'smooth' }); else wrap.scrollTop = to; });
  // crtez predela za svaku zonu: sumarak ima drvece, potok vodu, klisura litice, brdo brda i tako redom
  function zoneArt(zi, w, zh, col, r) {
    var o = '', k, x, y, sz, dk = shade(col, -0.45), lt = shade(col, 0.35), P = function (pts, fill, op) { return '<polygon points="' + pts + '" fill="' + fill + '" opacity="' + op + '"/>'; };
    if (zi === 0) {                                                                    // sumarak: jelke
      for (k = 0; k < 34; k++) { x = r() * w; y = 30 + r() * (zh - 60); sz = 16 + r() * 26; o += '<rect x="' + (x - sz * 0.09) + '" y="' + y + '" width="' + sz * 0.18 + '" height="' + sz * 0.5 + '" fill="#3b2a17" opacity=".7"/>' + P((x - sz * 0.55) + ',' + y + ' ' + x + ',' + (y - sz) + ' ' + (x + sz * 0.55) + ',' + y, k % 3 ? dk : col, k % 3 ? 0.75 : 0.5) + P((x - sz * 0.42) + ',' + (y - sz * 0.5) + ' ' + x + ',' + (y - sz * 1.35) + ' ' + (x + sz * 0.42) + ',' + (y - sz * 0.5), k % 3 ? dk : col, k % 3 ? 0.75 : 0.5); }
    } else if (zi === 1) {                                                             // proplanak: trava, cvece i sunce
      o += '<circle cx="' + (w * 0.84) + '" cy="110" r="46" fill="' + col + '" opacity=".5"/>';
      for (k = 0; k < 70; k++) { x = r() * w; y = 20 + r() * (zh - 40); o += '<path d="M' + x + ' ' + y + 'l-5 -14M' + x + ' ' + y + 'l0 -18M' + x + ' ' + y + 'l6 -13" stroke="#7fbf3f" stroke-width="2.500" opacity=".55"/>'; }
      for (k = 0; k < 26; k++) { x = r() * w; y = 20 + r() * (zh - 40); o += '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + (k % 2 ? '#f4f4f0' : col) + '" opacity=".75"/><circle cx="' + x + '" cy="' + y + '" r="2.500" fill="#ff7a3d"/>'; }
    } else if (zi === 2) {                                                             // potok: voda koja vijuga, kamenje, trska
      var d = '', d2 = ''; for (k = 0; k <= 24; k++) { y = zh * k / 24; x = w * 0.5 + Math.sin(k * 0.62 + 1) * w * 0.26; d += (k ? ' L' : 'M') + x.toFixed(0) + ' ' + y.toFixed(0); }
      o += '<path d="' + d + '" fill="none" stroke="#0e5a78" stroke-width="' + Math.max(90, w * 0.2) + '" stroke-linejoin="round" opacity=".75"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + Math.max(56, w * 0.13) + '" stroke-linejoin="round" opacity=".45"/><path class="flow" d="' + d + '" fill="none" stroke="#f4f4f0" stroke-width="4" stroke-dasharray="18 46" opacity=".55"/>';
      for (k = 0; k < 22; k++) { x = r() * w; y = r() * zh; sz = 8 + r() * 14; o += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + sz + '" ry="' + sz * 0.62 + '" fill="#6b7480" opacity=".6"/>'; }
    } else if (zi === 3) {                                                             // klisura: litice sa obe strane
      var L = '0,0', R = w + ',0'; for (k = 0; k <= 20; k++) { y = zh * k / 20; L += ' ' + (w * (0.10 + r() * 0.14)).toFixed(0) + ',' + y.toFixed(0); R += ' ' + (w * (0.90 - r() * 0.14)).toFixed(0) + ',' + y.toFixed(0); }
      o += P(L + ' 0,' + zh, '#5a2d14', 0.9) + P(R + ' ' + w + ',' + zh, '#5a2d14', 0.9);
      for (k = 0; k < 26; k++) { y = r() * zh; x = k % 2 ? r() * w * 0.1 : w - r() * w * 0.1; o += '<path d="M' + x + ' ' + y + 'l' + (k % 2 ? 26 : -26) + ' 14l' + (k % 2 ? -10 : 10) + ' 22" fill="none" stroke="' + col + '" stroke-width="3" opacity=".55"/>'; }
      for (k = 0; k < 14; k++) { x = w * 0.3 + r() * w * 0.4; y = r() * zh; o += P(x + ',' + y + ' ' + (x + 14) + ',' + (y - 9) + ' ' + (x + 26) + ',' + y + ' ' + (x + 12) + ',' + (y + 7), '#8a4a22', 0.5); }
    } else if (zi === 4) {                                                             // brdo: talasi brda jedan iza drugog
      for (k = 0; k < 9; k++) { y = zh - k * zh / 9; x = (k % 2 ? 0.28 : 0.72) * w + (r() - 0.5) * w * 0.2; o += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + w * 0.62 + '" ry="' + zh / 11 + '" fill="' + (k % 2 ? col : dk) + '" opacity="' + (k % 2 ? 0.34 : 0.6) + '"/>'; }
      for (k = 0; k < 16; k++) { x = r() * w; y = r() * zh; o += P((x - 9) + ',' + y + ' ' + x + ',' + (y - 20) + ' ' + (x + 9) + ',' + y, lt, 0.4); }
    } else if (zi === 5) {                                                             // magla: trake koje plove, drvece koje se nazire
      for (k = 0; k < 16; k++) { x = r() * w; y = 30 + r() * (zh - 60); sz = 20 + r() * 22; o += P((x - sz * 0.5) + ',' + y + ' ' + x + ',' + (y - sz * 1.3) + ' ' + (x + sz * 0.5) + ',' + y, '#55707e', 0.45); }
    } else if (zi === 6) {                                                             // greben: ostri vrhovi sa snegom
      for (var c = 0; c < 5; c++) { var by = zh - c * zh / 5 - 20, pts = '0,' + by, caps = ''; for (k = 0; k <= 7; k++) { x = w * k / 7 + (r() - 0.5) * w * 0.06; var ph = 70 + r() * 80; pts += ' ' + x + ',' + (by - ph); caps += P((x - 16) + ',' + (by - ph + 26) + ' ' + x + ',' + (by - ph) + ' ' + (x + 16) + ',' + (by - ph + 26), '#f4f4f0', 0.75); if (k < 7) pts += ' ' + (x + w / 14) + ',' + (by - 16 - r() * 20); } o += P(pts + ' ' + w + ',' + by, c % 2 ? dk : '#6a2a48', 0.8) + caps; }
    } else {                                                                           // vrh: jedna velika planina, sneg, zastava i zvezde
      for (k = 0; k < 60; k++) o += '<rect x="' + (r() * w) + '" y="' + (r() * zh * 0.55) + '" width="3" height="3" fill="#f4f4f0" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
      var mx = w * 0.5, ty = 120; o += P('0,' + zh + ' ' + mx + ',' + ty + ' ' + w + ',' + zh, '#3a3d4a', 0.95) + P((mx - w * 0.5 * 0.42) + ',' + (ty + (zh - ty) * 0.42) + ' ' + mx + ',' + ty + ' ' + (mx + w * 0.5 * 0.42) + ',' + (ty + (zh - ty) * 0.42) + ' ' + (mx + w * 0.1) + ',' + (ty + (zh - ty) * 0.34) + ' ' + mx + ',' + (ty + (zh - ty) * 0.46) + ' ' + (mx - w * 0.12) + ',' + (ty + (zh - ty) * 0.35), '#f4f4f0', 0.9);
      o += '<rect x="' + (mx - 2) + '" y="' + (ty - 64) + '" width="4" height="66" fill="#f4f4f0"/>' + P((mx + 2) + ',' + (ty - 64) + ' ' + (mx + 46) + ',' + (ty - 50) + ' ' + (mx + 2) + ',' + (ty - 36), '#c8ff2e', 1);
    }
    return '<svg viewBox="0 0 ' + w + ' ' + zh + '" width="' + w + '" height="' + zh + '" preserveAspectRatio="none" aria-hidden="true">' + o + '</svg>';
  }
  var statV = {};
  function statUp(id, v) {
    var e = $(id), from = statV[id]; statV[id] = v; if (REDUCED || from == null || v <= from) { e.textContent = v; return; }
    var t0 = performance.now() + 350, tok = v; e.textContent = from;
    (function step(now) { if (statV[id] !== tok) return; var k = Math.max(0, Math.min(1, (now - t0) / 700)); e.textContent = Math.round(from + (v - from) * ease(k)); if (k < 1) requestAnimationFrame(step); else bump(id); })(t0);
  }
  // zvezdani kovceg: na svakih 20 zvezdica stize po jedan cekic, mesanje i +5 poteza
  var SCN = 20;
  function starChest() {
    var sum = starSum(), bar = $('sc-bar'), lab = $('sc-lab'); if (SAVE.sc == null) { SAVE.sc = Math.floor(sum / SCN); persistSoon(); }
    var into = sum - SAVE.sc * SCN, max = MAXLVL * 3, done = SAVE.sc * SCN >= max - (max % SCN);
    if (bar) bar.style.width = (done ? 100 : Math.max(0, Math.min(100, into / SCN * 100))) + '%'; if (lab) lab.textContent = done ? 'SVI KOVČEZI OTVORENI' : 'KOVČEG ZA ' + Math.max(0, SCN - into) + ' ★';
    if (into < SCN || done || $('ov').classList.contains('on')) return;
    SAVE.sc++; var B = bst(); B.h++; B.s++; B.m++; persist(); paintBst(); into -= SCN; if (bar) bar.style.width = Math.min(100, into / SCN * 100) + '%'; if (lab) lab.textContent = 'KOVČEG ZA ' + Math.max(0, SCN - into) + ' ★'; SFX.win && SFX.praise && SFX.praise();
    setTimeout(function () { card('<div class="kick">' + SAVE.sc * SCN + ' ZVEZDICA</div><div class="stcx">' + CHESTSVG + '</div><h2>ZVEZDANI KOVČEG</h2><p>Skupio si još ' + SCN + ' zvezdica. Stiglo je:</p><div class="stcr"><span><b>+1</b>ČEKIĆ</span><span><b>+1</b>MEŠANJE</span><span><b>+1</b>+5 POTEZA</span></div><div class="acts"><button class="cta" data-a="map">UZMI</button></div>', 'win'); confetti(30); }, 500);
  }
  function goMap() { closeCard(); G = null; show('s-map'); drawMap(); paintLives(); }
  function noLives() {
    var L = lives(), left = Math.max(0, REGEN - (Date.now() - L.t)), m = Math.ceil(left / 60000), today = new Date().toDateString();
    card('<div class="kick">ŽIVOTI 0 / ' + MAXL + '</div>' + heartsHtml(0, 'next') + '<h2>NEMA ŽIVOTA</h2><p>Sledeći stiže za oko <b style="color:var(--ink)">' + m + ' min</b>.' + (SAVE.giftDay === today ? '' : ' Pogledaj današnja sniženja u ULOV-u i svi životi se vraćaju odmah, jednom dnevno.') + '</p><div class="acts">' + (SAVE.giftDay === today ? '' : '<a class="cta" href="../#best">POGLEDAJ ULOVE · DOPUNI</a>') + '<button class="btn" data-a="map">MAPA</button></div>', 'warn');
  }
  function moreMoves() { var B = bst(); if (!G || B.m < 1) return; B.m--; persist(); closeCard(); G.over = false; G.lost = false; G.busy = false; G.moves = 5; pal('hop'); G.hintT = performance.now(); hud(); toast('+5 POTEZA'); }
  function paintBst() { var B = bst(); $('n-ham').textContent = B.h; $('n-shf').textContent = B.s; $('b-ham').disabled = B.h < 1; $('b-shf').disabled = B.s < 1; $('b-ham').classList.toggle('on', !!(G && G.hammer)); }
  $('b-ham').addEventListener('click', function () { if (!G || G.busy || G.over || bst().h < 1) return; audio(); SFX.tap(); G.hammer = !G.hammer; G.sel = null; paintBst(); if (G.hammer) toast('TAPNI FIGURU'); });
  $('b-shf').addEventListener('click', async function () { var B = bst(); if (!G || G.busy || G.over || B.s < 1) return; audio(); B.s--; persist(); G.hammer = false; paintBst(); G.busy = true; var g0 = G; await shuffle(); if (G !== g0) return; await resolve(null); if (G !== g0) return; await finishTurn(); if (G === g0) G.busy = false; });
  async function hammerAt(r, c) {
    var t = at(r, c); if (!t) return; var B = bst(); B.h--; persist(); G.hammer = false; paintBst(); G.busy = true; G.hint = null; G.hintT = performance.now(); var g0 = G;
    t.s = 1.3; fx({ k: 'ring', x: c + 0.5, y: r + 0.5, col: '#ffffff', r0: 1.3, r1: 0.45, w: 0.16, dur: 150 }); SFX.charge(); await wait(140); if (G !== g0) return; G.shake = 8; fx({ k: 'rays', x: c + 0.5, y: r + 0.5, col: LIME, dur: 380 });
    await fire([[r, c]]); if (G !== g0) return; await resolve(null); if (G !== g0) return; await finishTurn(); if (G !== g0) return; G.busy = false;
  }
  setInterval(function () { if ($('s-map').classList.contains('on')) paintLives(); }, 1000);

  /* ---------- nalog i rang lista (isti nalog kao u aplikaciji) ---------- */
  var SB_URL = 'https://anwckbqryylosodjgvuc.supabase.co', SB_KEY = 'sb_publishable_I9WVN4qfaBFZukbtJONChw_i7ZVG1s7', sb = null, sbP = null, user = null;
  function hasSession() { try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return true; } catch (e) {} return false; }
  function loadSb() {
    if (sb) return Promise.resolve(sb); if (sbP) return sbP;
    sbP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = '../vendor/supabase.js'; s.onload = function () { try { sb = window.supabase.createClient(SB_URL, SB_KEY); sb.auth.getSession().then(function (r) { user = r.data && r.data.session ? r.data.session.user : null; res(sb); }, function () { res(sb); }); } catch (e) { rej(e); } }; s.onerror = function () { sbP = null; rej(new Error('nema veze')); }; document.head.appendChild(s); });
    return sbP;
  }
  function prof() { try { return JSON.parse(localStorage.getItem('ulov.profile') || 'null') || {}; } catch (e) { return {}; } }
  // lik je isti kao u portalu (wear.js): zivotinja sa naloga i komadi iz garderobe
  var WR = window.ULOV_WEAR || null;
  function myWear() { if (!WR || !hasSession()) return null; try { return WR.clean((JSON.parse(localStorage.getItem('ulov.prefs') || 'null') || {}).wear); } catch (e) { return null; } }
  function avSvg(id, wear) { return WR ? WR.svg(id || 'lisica', 72, wear) : ''; }
  // posle upisa rezultata server daje poene za nove nivoe i komade zona; stanje se cuva za portal
  function claim() {
    if (!sb || !user) return;
    sb.rpc('claim_rewards').then(function (r) {
      var d = r && !r.error && r.data; if (!d || typeof d !== 'object') return;
      try { localStorage.setItem('ulov.wallet', JSON.stringify({ points: d.points || 0, earned: d.earned || 0, streak: d.streak || 0 })); if (d.own) localStorage.setItem('ulov.own', JSON.stringify(d.own)); if (d.items && d.items.length) localStorage.setItem('ulov.rwq', JSON.stringify(d.items)); } catch (e) {}
    }, function () {});
  }
  function sync() {
    if (!hasSession()) return;
    loadSb().then(function () { if (!user) return; var p = prof(), nick = String(p.nick || 'Lovac').trim().slice(0, 20); if (nick.length < 2) nick = 'Lovac';
      // rezultat upisuje server (funkcija submit_game: granice po nivou i ucestalosti, nadimak i avatar uzima sa naloga);
      // dok funkcija ne postoji u bazi, ide stari neposredni upis
      var best = {}, k; for (k in SAVE.best) if (+k >= 1 && +k <= MAXLVL && SAVE.best[k] > 0) best[k] = Math.round(SAVE.best[k]);
      var old = function () { sb.from('board').upsert({ id: user.id, nick: nick, avatar: p.avatar || 'lisica', best: Math.min(100000, total()), streak: Math.min(10000, SAVE.lvl - 1), updated_at: new Date().toISOString() }).then(function () {}, function () {}); };
      sb.rpc('submit_game', { p_best: best }).then(function (r) { if (r && r.error && /could not find|does not exist|schema cache|PGRST202|42883/i.test((r.error.message || '') + ' ' + (r.error.code || ''))) old(); else if (r && !r.error) claim(); }, function () {});
      sb.rpc('award', { p_kind: 'game' }).then(function () {}, function () {}); }, function () {});
  }
  var boardTok = 0;
  function board() {
    show('s-board'); var list = $('blist'), note = $('bnote'); list.innerHTML = '<div class="brow"><div class="nm">Učitavam tabelu…</div></div>';
    note.innerHTML = hasSession() ? 'Tvoj zbir se šalje na tabelu posle svakog pređenog nivoa.' : 'Igraš kao gost: tvoj napredak je samo na ovom uređaju. <a href="../#account" style="color:var(--lime);font-weight:700">Prijavi se u ULOV-u</a> da uđeš na tabelu.';
    var tok = ++boardTok, failed = false, fail = function () { if (tok !== boardTok || failed) return; failed = true; clearTimeout(tm); list.innerHTML = '<div class="brow"><div class="nm">Tabela nije dostupna<small>proveri internet vezu i probaj ponovo</small></div></div>'; }, tm = setTimeout(fail, 7000);
    loadSb().then(function () { return sb.from('board').select('id,nick,avatar,best,streak').order('best', { ascending: false }).limit(50); }).then(function (r) {
      if (tok !== boardTok || failed) return; if (!r || r.error) throw new Error('nema tabele'); clearTimeout(tm);
      var rows = r.data || []; list.innerHTML = '';
      if (!rows.length) { list.innerHTML = '<div class="brow"><div class="nm">Tabela je još prazna<small>pređi nivo i budi prvi</small></div></div>'; return; }
      rows.forEach(function (row, i) { var d = document.createElement('div'); d.className = 'brow' + (user && row.id === user.id ? ' mine' : ''); var bn = document.createElement('span'); bn.className = 'bn'; bn.textContent = i + 1; d.appendChild(bn);
        var c; if (WR) { c = document.createElement('span'); c.className = 'bav'; c.setAttribute('data-uid', row.id); c.setAttribute('data-av', row.avatar || 'lisica'); c.innerHTML = avSvg(row.avatar, user && row.id === user.id ? myWear() : null); } else { c = document.createElement('canvas'); c.width = c.height = 72; var im = IMGS[row.avatar] || IMGS.lisica, dr = function () { c.getContext('2d').drawImage(im, 0, 0, 72, 72); }; if (im.complete && im.naturalWidth) dr(); else im.addEventListener('load', dr); } d.appendChild(c);
        var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = row.nick; var sm = document.createElement('small'); sm.textContent = 'nivo ' + (row.streak + 1); nm.appendChild(sm); d.appendChild(nm);
        var b = document.createElement('b'); b.textContent = row.best; d.appendChild(b); list.appendChild(d); });
      // izgled ostalih igraca (samo komadi koje zaista imaju; proverava server)
      if (WR && rows.length) sb.from('looks').select('id,wear').in('id', rows.map(function (x) { return x.id; })).then(function (q) {
        if (tok !== boardTok || !q || q.error || !q.data) return;
        q.data.forEach(function (x) { [].forEach.call(list.querySelectorAll('.bav'), function (e) { if (e.getAttribute('data-uid') === x.id) e.innerHTML = avSvg(e.getAttribute('data-av'), x.wear); }); });
      }, function () {});
    }).catch(fail);
  }

  /* ---------- dugmad ---------- */
  function setSound(on, music) { SAVE.sound = on; if (music != null) SAVE.music = music; persist(); ['snd', 'snd2'].forEach(function (id) { var b = $(id); b.classList.toggle('off', !on); b.classList.toggle('mus', on && SAVE.music !== false); b.setAttribute('aria-label', !on ? 'Zvuk: isključen' : SAVE.music !== false ? 'Zvuk i muzika' : 'Zvuk bez muzike'); }); if (musicOn()) musStart(); else musStop(); }
  function sndNext() { if (SAVE.sound && SAVE.music !== false) setSound(true, false); else if (SAVE.sound) setSound(false, false); else setSound(true, true); audio(); SFX.tap(); if (musicOn()) musStart(); sndTip(); }
  function sndTip() { var t = $('sndtip'); if (!t) return; t.textContent = !SAVE.sound ? 'BEZ ZVUKA' : SAVE.music !== false ? 'ZVUK I MUZIKA' : 'SAMO ZVUK'; retrig(t, 'on'); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; audio(); SFX.tap();
    var a = b.getAttribute('data-a'), n = parseInt(b.getAttribute('data-n'), 10);
    if (a === 'intro') intro(n); else if (a === 'go') { if (lives().n < 1) noLives(); else { closeCard(); start(n); } } else if (a === 'map') goMap(); else if (a === 'quit') { loseLife(); goMap(); } else if (a === 'again') { loseLife(); if (lives().n < 1) { G = null; show('s-map'); drawMap(); noLives(); } else { closeCard(); start(n); } } else if (a === 'more') moreMoves();
  });
  $('b-play').addEventListener('click', function () { audio(); if (lives().n < 1) noLives(); else intro(playLvl()); });
  if ($('b-day')) $('b-day').addEventListener('click', function () { var n = dailyLvl(); if (!n || dailyDone()) return; audio(); if (lives().n < 1) { noLives(); return; } DAILY = n; intro(n); });
  $('b-board').addEventListener('click', function () { audio(); board(); });
  $('b-back').addEventListener('click', function () { boardTok++; show('s-map'); drawMap(); });
  $('b-quit').addEventListener('click', function () { if (G && G.lost && G.over) return; if (G && !G.over && G.moves < G.def.moves) card(heartsHtml(lives().n, 'lose') + '<h2>NAPUSTI NIVO?</h2><p>Napredak na ovom nivou se ne čuva.</p><p>Gubiš jedan život' + (SAVE.ws ? ' i niz pobeda (' + SAVE.ws + ')' : '') + '.</p><div class="acts"><button class="cta" id="stay">NASTAVI IGRU</button><button class="btn" data-a="quit">NAPUSTI</button></div>'); else goMap(); });
  document.addEventListener('click', function (e) { if (e.target.id === 'stay') closeCard(); });
  $('snd').addEventListener('click', sndNext);
  $('snd2').addEventListener('click', sndNext);
  setSound(SAVE.sound !== false);
  window.addEventListener('resize', function () { if ($('s-map').classList.contains('on') && $('mapwrap').clientWidth !== mapW) drawMap(); });
  drawMap(); paintLives();
  // za automatske provere
  window.__m3 = { state: function () { return G ? { lvl: G.def.n, moves: G.moves, score: G.score, busy: G.busy, over: G.over, bonus: G.bonusMoves == null ? null : G.bonusMoves, goals: G.goals.map(function (g) { return g.left; }) } : null; }, move: function () { if (!G || G.busy || G.over) return false; var m = findMove(); if (!m) return false; trySwap(m[0], m[1]); return true; }, smart: function () { if (!G || G.busy || G.over) return false; var best = null, bs = -1;
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var a = at(r, c), nb = [[r, c + 1], [r + 1, c]]; for (var i = 0; i < 2; i++) { var b = at(nb[i][0], nb[i][1]); if (!a || !b || !canMove(a) || !canMove(b)) continue; var sc = 0; if (isSp(a) || isSp(b)) sc = 6; else { swapData(a, b); findGroups().forEach(function (g) { var n = Object.keys(g.cells).length; sc += n * n; Object.keys(g.cells).forEach(function (k) { var p = g.cells[k], t = at(p[0], p[1]); G.goals.forEach(function (go) { if (go.left > 0 && ((go.k === 't' && t.t === go.t) || (go.k === 'ice' && G.ice[k]))) sc += go.k === 'ice' ? 30 : 8; if (go.left > 0 && go.k === 'box') [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nbx = at(p[0] + d[0], p[1] + d[1]); if (nbx && nbx.sp === 5) sc += 25; }); }); }); }); swapData(a, b); } if (sc > bs) { bs = sc; best = [a, b]; } } }
      if (!best || bs <= 0) return false; trySwap(best[0], best[1]); return true; }, start: start, def: levelDef, save: function () { return SAVE; }, g: function () { return G; }, sfx: SFX, swap: function (r1, c1, r2, c2) { return trySwap(at(r1, c1), at(r2, c2)); } };
})();
