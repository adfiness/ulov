/* ULOV - aplikacija. Podaci stizu iz data/items.json (pise ih skripta na GitHub Actions).
   Sve sto korisnik izabere (pol, velicine, radnje, kategorije) cuva se samo na ovom uredjaju. */
(function () {
  'use strict';
  var $app = document.getElementById('app'), $nav = document.getElementById('nav');
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('ulov.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) {
      ALC = null;
      try { localStorage.setItem('ulov.' + k, JSON.stringify(v)); } catch (e) {}
      if (SYNCED[k] && typeof applying !== 'undefined' && !applying) { try { localStorage.setItem('ulov.mod', String(Date.now())); } catch (e2) {} if (typeof push === 'function') push(); }
    }
  };
  var SYNCED = { prefs: 1, saved: 1, hidden: 1, watch: 1, game: 1, profile: 1 };
  var DEF = { done: false, gender: 'm', sizes: { top: [], bottom: [], shoes: [] }, storesOff: {}, catsOff: {}, scOff: {}, minOff: 0, onlyUlov: false };
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function fixPrefs(p) {   // ispravan JSON pogresnog oblika (npr. storesOff: null) ne sme da zaglavi aplikaciju
    if (!isObj(p)) p = {};
    for (var k in DEF) { var d = DEF[k], v = p[k]; if (!(k in p) || (isObj(d) ? !isObj(v) : typeof v !== typeof d)) p[k] = isObj(d) ? JSON.parse(JSON.stringify(d)) : d; }
    ['top', 'bottom', 'shoes'].forEach(function (g) { if (!Array.isArray(p.sizes[g])) p.sizes[g] = []; });
    if (p.gender !== 'm' && p.gender !== 'z') p.gender = 'm';
    ['sw', 'wear', 'jr', 'dq', 'lk', 'nf'].forEach(function (k) { if (k in p && !isObj(p[k])) delete p[k]; }); if ('rules' in p && !Array.isArray(p.rules)) delete p.rules;
    return p;
  }
  var P = fixPrefs(store.get('prefs', null));
  var S = {
    data: { updated: 0, items: [], cats: [], stores: {}, planned: [] }, loaded: {}, okd: {}, loading: false,
    saved: (function (x) { return isObj(x) ? x : {}; })(store.get('saved', {})), hidden: (function (x) { return isObj(x) ? x : {}; })(store.get('hidden', {})), watch: cleanWatch(store.get('watch', {})),
    storeFilter: 'all', sort: 'score', q: '', limit: 0, prevVisit: 0, error: ''
  };
  (function visit() {
    var last = store.get('lastVisit', 0), prev = store.get('prevVisit', 0), now = Date.now();
    if (now - last > 30 * 60000) { prev = last; store.set('prevVisit', prev); }
    if (last && now - last > 3 * 864e5) S.away = Math.round((now - last) / 864e5);        // pauza od vise dana: jedna poruka sta se promenilo
    S.prevVisit = prev; store.set('lastVisit', now);
  })();
  function savePrefs() { store.set('prefs', P); }
  // jedinstvene kategorije za sve radnje (isti spisak kao u scraper/classify.mjs)
  var UCATS = [['jakne', 'Jakne i kaputi', 'top'], ['dzemperi', 'Džemperi', 'top'], ['duksevi', 'Dukserice', 'top'], ['majice', 'Majice', 'top'], ['kosulje', 'Košulje i bluze', 'top'], ['sakoi', 'Sakoi', 'top'], ['haljine', 'Haljine', 'top'], ['suknje', 'Suknje', 'bottom'], ['farmerke', 'Farmerke', 'bottom'], ['pantalone', 'Pantalone i trenerke', 'bottom'], ['sorcevi', 'Šorcevi', 'bottom'], ['obuca', 'Obuća', 'shoes'], ['torbe', 'Torbe i rančevi', 'none'], ['dodaci', 'Kape, šalovi, dodaci', 'none'], ['ves', 'Donji veš i pidžame', 'none'], ['kupaci', 'Kupaći', 'none'], ['ostalo', 'Ostalo', 'none']];
  var UC = {}; UCATS.forEach(function (u, i) { UC[u[0]] = { label: u[1], group: u[2], order: i }; });
  var GROUPS = [['top', 'Gornji delovi', 'majice, džemperi, jakne, košulje'], ['bottom', 'Donji delovi', 'farmerice, pantalone, šorcevi, suknje'], ['shoes', 'Obuća', 'patike, cipele, čizme']];
  var LOGO = '<svg viewBox="0 0 40 40" role="img" aria-label="ULOV"><rect width="40" height="40" fill="#c8ff2e"/><path d="M10.5 10.5L27 27M29 12V29H12" fill="none" stroke="#0b0b0c" stroke-width="5.5"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 12v8h14v-8"/></svg>';
  var XICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var THUMB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h3v9H4zM7 11l4-7c1.700 0 2.500 1.200 2.200 2.800L12.600 10H18c1.300 0 2.200 1.100 2 2.400l-1 5.600c-.2 1.200-1.100 2-2.300 2H7"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f4f4f0" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // adresa iz podataka sme da bude samo http(s): javascript: i slicno se ne otvara
  function safeUrl(u) { u = String(u == null ? '' : u).trim(); return /^https?:\/\//i.test(u) ? u : '#'; }
  // ciljne cene stizu i iz koda profila i sa naloga: propustamo samo brojeve
  function cleanWatch(w) { var o = {}; if (w && typeof w === 'object') Object.keys(w).slice(0, 500).forEach(function (k) { var v = Math.round(Number(w[k])); if (v > 0 && v < 1e8) o[k] = v; }); return o; }
  function cleanIds(a) { return (Array.isArray(a) ? a : []).filter(function (k) { return typeof k === 'string' && k.length < 200; }); }
  function rsd(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function ago(ts) {
    if (!ts) return 'nikad';
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'upravo'; if (m < 60) return 'pre ' + m + ' min';
    var h = Math.round(m / 60); if (h < 24) return 'pre ' + h + ' h';
    return 'pre ' + Math.round(h / 24) + ' d';
  }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'dj'); }
  function storeName(id) { return (S.data.stores[id] && S.data.stores[id].name) || id; }
  function inStore(id) { return !!(S.data.stores[id] && S.data.stores[id].inStore); }
  function catLabel(it) { return (UC[it.cat] || { label: it.cat }).label; }
  function isNew(it) { return (it.changedAt || 0) > (S.prevVisit || (Date.now() - 864e5)); }
  function mySizes(it) {
    var SZ = szOf(it.profile), want = SZ[it.group] || [];
    if (it.group === 'none') return null;                                        // torbe, kape...: velicina nije bitna
    if (!want.length) return it.sizes && it.sizes.length ? it.sizes : null;      // korisnik nije birao: sve
    if (!it.sizes || !it.sizes.length) return [];                                // odeca bez poznate velicine: ne prikazuj
    // donji delovi sa slovnim velicinama (trenerke, sorcevi u sportskim radnjama): vazi velicina za gornje delove
    if (it.group === 'bottom' && (SZ.top || []).length && !it.sizes.some(function (s) { return /^\d/.test(s); })) want = SZ.top;
    // oznake druge mere (italijanski brojevi, inci) vaze ako im odgovara korisnikov broj
    return it.sizes.filter(function (s) { return want.indexOf(s) >= 0 || (it.eq && it.eq[s] && it.eq[s].some(function (e) { return want.indexOf(e) >= 0; })); });
  }
  // pretraga razume oblike reci (patika/patike), velicinu i cenu u upitu ("patike 38 do 5000") i trazi i po kategoriji i radnji
  var QSYN = { farmeric: 'farmerk', dzins: 'farmerk', jeans: 'farmerk', tene: 'patik', tenisic: 'patik', hudic: 'duks', hoodie: 'duks', dukseric: 'duks', pantol: 'pantalon', trenerk: 'trener', cizmic: 'cizm', carap: 'carap', sorc: 'sorc', sorts: 'sorc', kais: 'kais', rancev: 'ranac', ranc: 'ranac', torbic: 'torb', haljinic: 'haljin', majic: 'majic', jakn: 'jakn' };
  var QSTOP = { rsd: 1, din: 1, dinara: 1, vel: 1, velicina: 1, velicine: 1, broj: 1, br: 1, za: 1, u: 1, i: 1, na: 1, sa: 1, zimska: 1, zimski: 1, zimske: 1, zimsko: 1, letnja: 1, letnji: 1, letnje: 1, muska: 1, muski: 1, muske: 1, musko: 1, zenska: 1, zenski: 1, zenske: 1, zensko: 1 };
  function qStem(w) { if (w.length < 4) return w; var r = w.replace(/(ama|ima|ovi|evi)$/, '').replace(/[aeiou]+$/, ''); if (r.length < 3) r = w; return QSYN[r] || r; }
  var QC = { s: null, v: null };
  function qParse() {
    var raw = (S.qalt && S.qaltFor === S.q ? S.qalt : S.q).trim(); if (QC.s === raw) return QC.v;
    var t = norm(raw).replace(/(\d)[.,](\d{3})\b/g, '$1$2').split(/\s+/).filter(Boolean), o = { on: raw.length >= 2, w: [], size: '', max: 0, kids: /\b(dec|deca|decij|decj|bebe|beba|bebi|devojcic|decak|junior|kids)/.test(norm(raw)), gen: '', col: '' }, i, k, n;
    for (i = 0; i < t.length; i++) { k = t[i];
      if ((k === 'do' || k === 'ispod' || k === 'max') && /^\d{3,6}$/.test(t[i + 1] || '')) { o.max = +t[++i]; continue; }
      if (/^\d{3,6}$/.test(k) && +k >= 300 && /^(rsd|din|dinara)$/.test(t[i + 1] || '')) { o.max = +k; i++; continue; }   // goli broj je deo naziva (New Balance 574), ne cena
      if (/^(xxs|xs|s|m|l|xl|xxl|2xl|xxxl|3xl|4xl)$/.test(k)) { o.size = k === 'xxxl' ? '3XL' : k === '2xl' ? 'XXL' : k.toUpperCase(); continue; }
      if (/^\d{2}([.,]5)?$/.test(k) && (n = parseFloat(k.replace(',', '.'))) >= 20 && n <= 52) { o.size = k.replace(',', '.'); continue; }
      if (QCOLOR.test(k) && (n = k === 'bez' ? (/be[zž]\b/.test(raw.toLowerCase()) && raw.toLowerCase().indexOf('bež') >= 0 || i === t.length - 1 || i === 0 ? 'bez' : '') : colorWord(k) || colorWord(k.replace(/[aeiou]$/, 'a')))) { o.col = n; continue; }   // "bez" je boja (bež) samo kad je napisano sa ž ili stoji na pocetku ili kraju; "majica bez rukava" je predlog
      if (/^(musk[aieo]|muskarc[aei]|muskarac)$/.test(k)) { o.gen = 'm'; continue; } if (/^(zensk[aieo]|zen[aeu]|zena)$/.test(k)) { o.gen = 'z'; continue; }
      if (QSTOP[k]) continue; o.w.push(qStem(k)); }
    if (!o.w.length && !o.size && !o.max && !o.col) o.on = false;
    if (P.view === 'b' || o.gen === P.gender) o.gen = '';   // pol iz upita vazi samo kad je drugaciji od ponude koju korisnik inace gleda
    QC = { s: raw, v: o }; return o;
  }
  function qOn() { return qParse().on; }
  /* pretraga koja prasta: kad upit ne nadje nista, rec koju ne poznajemo zamenimo najblizom iz ponude (adiddas -> adidas) ili poznatim izgovorom (najk -> nike) */
  var QALIAS = { najk: 'nike', najki: 'nike', najke: 'nike', adidasice: 'adidas', njubalans: 'new balance', nju: 'new', balans: 'balance', konvers: 'converse', rebok: 'reebok', ribok: 'reebok', lakost: 'lacoste', timberlend: 'timberland', skecers: 'skechers', cempion: 'champion', dzordan: 'jordan', levis: 'levi', tomi: 'tommy', hilfiger: 'hilfiger', ges: 'guess', gess: 'guess', riplej: 'replay', kelvin: 'calvin', klajn: 'klein', nort: 'north', fejs: 'face', anderarmor: 'under armour', hudi: 'duks', dzemper: 'dzemper' };
  /* BOJA. Radnje je retko pisu u nazivu, ali je cesto nose u linku: LPP radnje (Reserved, House, Cropp, Mohito, Sinsay) kao oznaku na kraju
     (…-99x crna, -00x bela, -59x teget; prve dve cifre su porodica boje, provereno na stranama artikala 30.12.2026), a Deichmann, CCC i Calliope kao rec.
     Gde boju ne mozemo da utvrdimo, artikal je nema i pretraga po boji ga ne prikazuje (to pise iznad rezultata). */
  var COLORS = [['crna', 'crna', /^(crn[aeiou]?|black|nero|nera|ultrablack)$/], ['bela', 'bela', /^(bel[aeiou]|white|bianc[oa]|offwhite|ecru|panna)$/], ['siva', 'siva', /^(siv[aeiou]|grey|gray|grigi[oa]|antracit|melange|melanz)$/],
    ['plava', 'plava', /^(plav[aeiou]|blue|blu|navy|teget|azzurr[oa]|denim)$/], ['crvena', 'crvena i bordo', /^(crven[aeiou]|red|ross[oa]|bordo|burgundy|bordeaux)$/], ['zelena', 'zelena', /^(zelen[aeiou]|green|verde|khaki|kaki|maslinast[aeiou]|oliv[ae]?)$/],
    ['braon', 'braon', /^(braon|smedj?[aeiou]|smed[aeiou]|brown|marrone|cioccolato|caffe|camel|kamel|tortora)$/], ['bez', 'bež i krem', /^(bez|bezh|beige|krem|nude|taupe)$/], ['roze', 'roze', /^(roze|roza|roz[aeiou]|pink|rosa)$/],
    ['zuta', 'žuta', /^(zut[aeiou]|yellow|giall[oa])$/], ['narandzasta', 'narandžasta', /^(narandzast[aeiou]|orange|arancio)$/], ['ljubicasta', 'ljubičasta', /^(ljubicast[aeiou]|purple|viola|lila)$/]];
  var LPPCOL = { lpp: 1, reserved: 1, house: 1, cropp: 1, mohito: 1, sinsay: 1 }, COLSTORES = { reserved: 1, house: 1, cropp: 1, mohito: 1, sinsay: 1, deichmann: 1, ccc: 1, calliope: 1 };
  function lppColor(code) {   // npr. "99x", "09m", "55j"
    if (code === 'mlc') return 'sarena';
    var m = /^(\d)(\d)([a-z])$/.exec(code); if (!m) return '';
    var n = +(m[1] + m[2]); if (m[3] === 'm' && n !== 99 && n !== 0) return 'siva';   // melanz
    if (n === 99) return 'crna'; if (n <= 1) return 'bela'; if (n === 2 || n === 8 || (n >= 80 && n <= 82)) return 'bez'; if (n === 9 || n === 90) return 'siva';
    if (n >= 10 && n <= 19) return 'zuta'; if (n >= 20 && n <= 29) return 'narandzasta'; if (n >= 30 && n <= 32) return 'roze'; if (n >= 33 && n <= 39) return 'crvena';
    if (n >= 40 && n <= 49) return 'ljubicasta'; if (n >= 50 && n <= 59) return 'plava'; if (n >= 70 && n <= 79) return 'zelena'; if (n === 83) return 'crvena'; if (n === 88 || n === 89 || n === 93) return 'braon'; if (n === 91) return 'zelena';
    return '';
  }
  function colorWord(w) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][2].test(w)) return COLORS[i][0]; return ''; }
  function colorOf(it) {
    var t = norm(it.name).split(/[^a-z0-9]+/), i, c;
    for (i = 0; i < t.length; i++) if (t[i] !== 'bez' && (c = colorWord(t[i]))) return c;          // "bez" u nazivu je predlog (bez rukava), ne boja
    var u = String(it.url || '').toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '');
    if (LPPCOL[it.store]) { var m = /-([0-9a-z]{3})$/.exec(u); return m ? lppColor(m[1]) : ''; }
    if (it.store === 'deichmann' || it.store === 'ccc' || it.store === 'calliope') { var seg = norm(decodeURIComponent(u.slice(u.lastIndexOf('/') + 1))).split(/[^a-z0-9]+/); for (i = seg.length - 1; i >= 0; i--) if ((c = colorWord(seg[i]))) return c; }
    return '';
  }
  function colStores() { var all = Object.keys(S.data.stores), n = all.filter(function (k) { return COLSTORES[k]; }).length; return n + ' od ' + all.length; }
  function colorLabel(id) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === id) return COLORS[i][1]; return id === 'sarena' ? 'šarena' : id; }
  var QCOLOR = /^(crn|bel|crven|plav|zelen|siv|braon|smed|roze|roza|pink|zut|bez|teget|narandzast|ljubicast|bordo|krem|maslinast|kaki|lila)[a-z]{0,3}$/;
  var QV = null, QVN = -1;
  function qVocab() { var a = S.data.items; if (QV && QVN === a.length) return QV; QV = {}; for (var i = 0; i < a.length; i++) { var t = qTok(a[i]); for (var j = 0; j < t.length; j++) if (t[j].length >= 3 && !/\d/.test(t[j])) QV[t[j]] = (QV[t[j]] || 0) + 1; } QVN = a.length; return QV; }
  function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return 9; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var q = [i], mn = i; for (j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], p2[j - 2] + 1); if (q[j] < mn) mn = q[j]; } if (mn > max) return 9; var p2 = p; p = q; } return p[b.length]; }
  function qFix() {
    var t = norm(S.q).split(/\s+/).filter(Boolean), V = qVocab(), keys = null, ch = false;
    var out = t.map(function (k) {
      if (k.length < 3 || /\d/.test(k) || QSTOP[k] || QCOLOR.test(k) || /^(do|ispod|max|xxs|xs|xl|xxl|xxxl)$/.test(k) || /^(musk|zensk)/.test(k)) return k;
      if (QALIAS[k] && QALIAS[k] !== k) { ch = true; return QALIAS[k]; }
      var st = qStem(k); for (var w in V) if (w.indexOf(st) === 0) return k;   // rec postoji u ponudi
      var max = k.length <= 4 ? 1 : 2, best = '', bd = 9, bc = 0; keys = keys || Object.keys(V);
      for (var i = 0; i < keys.length; i++) { var w2 = keys[i]; if (V[w2] < 2 || w2[0] !== k[0]) continue; var d = lev(k, w2, max); if (d < bd || (d === bd && V[w2] > bc)) { bd = d; best = w2; bc = V[w2]; } }
      if (best && bd <= max) { ch = true; return best; }
      return k;
    });
    return ch ? out.join(' ') : '';
  }
  function qColor() { var t = norm(S.q).split(/\s+/).filter(Boolean), c = t.filter(function (k) { return QCOLOR.test(k); }); return c.length ? { word: c[0], rest: S.q.trim().split(/\s+/).filter(function (w) { return !QCOLOR.test(norm(w)); }).join(' ') } : null; }
  // rec iz upita mora da bude pocetak neke reci u nazivu, brendu ili imenu radnje ("nik" nalazi Nike, ne novcanik);
  // kategorija se gleda tek ako po nazivu nema nicega (QCAT), jer je kategorija sira od reci (u jaknama su i prsluci)
  var QCAT = 0;
  function qTok(it) { return it._t || (it._t = norm(it.name + ' ' + (it.brand || '') + ' ' + storeName(it.store)).split(/[^a-z0-9]+/)); }
  function qCatTok(it) { return it._ct || (it._ct = norm(catLabel(it)).split(/[^a-z0-9]+/)); }
  function qHas(tok, r) { var sh = r.length <= 3; for (var i = 0; i < tok.length; i++) if (tok[i].indexOf(r) === 0 && (sh ? /^([aeiou]|om|ama|ica|ice)?$/.test(tok[i].slice(r.length)) : tok[i].length - r.length <= 6)) return true; return false; }
  function qMatch(it, w) { var t = qTok(it), c = QCAT ? qCatTok(it) : null; for (var i = 0; i < w.length; i++) if (!qHas(t, w[i]) && !(c && qHas(c, w[i]))) return false; return true; }
  function stUpd(id) { var st = S.data.stores[id]; return (st && st.updated) || S.data.updated; }
  function storeAge(id) { var st = S.data.stores[id]; return st && st.updated ? Date.now() - st.updated : 0; }
  function visible(noSearch) {
    var Q = noSearch ? null : qParse(); if (Q && !Q.on) Q = null; var q = Q ? Q.w : [], both = P.view === 'b', dup = {};
    var qg = Q && Q.gen ? Q.gen : '';
    return S.data.items.filter(function (it) {
      if ((qg ? it.profile !== qg : !inView(it.profile)) || S.hidden[it.id] || P.storesOff[it.store] || P.catsOff[it.cat]) return false;
      if (P.scOff[it.store] && P.scOff[it.store][it.cat]) return false;
      if (storeAge(it.store) > 168 * 3600e3) return false;   // radnja bez sveze provere sedam dana: njene cene vise ne prikazujemo kao ponudu
      if (S.storeFilter !== 'all' && CURH === '' && it.store !== S.storeFilter && !Q) return false;
      if (P.onlyUlov && !it.ulov) return false;
      if ((it.off || 0) < P.minOff) return false;
      if (Q && Q.size) { if (!fitSize(it, Q.size)) return false; } else { var ms = mySizes(it); if (ms && !ms.length) return false; }   // velicina iz upita ima prednost nad sacuvanim velicinama
      if (Q && Q.max && it.price > Q.max) return false;
      if (Q && Q.col && it.col !== Q.col) return false;
      if (q.length && !qMatch(it, q)) return false;
      if (both && it.url) { if (dup[it.url]) return false; dup[it.url] = 1; }   // uniseks artikal je u oba pola: u prikazu OBOJE samo jednom
      return true;
    });
  }
  function byId(id) { return liveById(id) || S.saved[id] || null; }
  // na ekranu artikla trazimo vecu sliku; ako je radnja nema, vraca se ona iz liste
  function imgBig(it) {
    if (!it.img) return '';
    var big = it.img.replace(/thumbs_\d+\//, 'thumbs_800/').replace(/_\d+_\d+px\./, '_800_800px.');
    if (big === it.img) return img(it);
    return '<img src="' + esc(big) + '" data-f="' + esc(it.img) + '" alt="" referrerpolicy="no-referrer">';
  }
  var FITST = { sportvision: 1, buzz: 1, tike: 1, nsport: 1, extrasports: 1, intersport: 1, deichmann: 1, ccc: 1 };   // radnje cije su slike proizvod na beloj pozadini: prikazujemo ih cele, bez secenja
  function img(it) { return it.img ? '<img' + (FITST[it.store] ? ' class="fit"' : '') + ' src="' + esc(it.img) + '" alt="" loading="lazy">' : ''; }
  // slika koja se ne ucita: prvo rezervna adresa (data-f), pa uklanjanje. Dogadjaj error ne "isplivava", zato hvatanje;
  // bez inline onerror, da pravilo o bezbednosti sadrzaja (CSP) moze da zabrani inline skripte
  document.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG' || !t.closest || !t.closest('#app')) return;
    var f = t.getAttribute('data-f'); if (f) { t.removeAttribute('data-f'); t.src = f; } else t.remove();
  }, true);
  function note(it) {
    var ms = mySizes(it), sz = ms && ms.length ? ms.slice(0, 3).join(', ') : '';
    if (it.low) return ['NAJNIŽA DOSAD' + (sz ? ' · ' + sz : ''), 'lime'];
    if (it.ulov) return ['DOBAR ULOV' + (sz ? ' · ' + sz : ''), 'lime'];
    return [sz ? 'Ima ' + ms.slice(0, 4).join(', ') : '', ''];
  }
  // u SACUVANO kartica govori sta se promenilo otkad je artikal sacuvan
  // nestao sa snizenja: samo kad su podaci za taj pol ucitani (drugi pol se ne ucitava dok ne zatreba)
  function isGone(it) { return !!it && !S.loading && !S.error && !!S.okd[it.store + '-' + it.profile] && !liveById(it.id); }
  function savedNote(it) {
    var s0 = S.saved[it.id], live = liveById(it.id); if (!s0) return null;
    if (!live) return isGone(it) ? ['VIŠE NIJE NA SNIŽENJU', 'gone'] : null;
    var d = live.price - (s0.price || live.price), ms = mySizes(live), one = ms && ms.length === 1 ? ' · samo ' + ms[0] : '';
    if (d < 0) return ['PALO ' + rsd(-d) + ' RSD', 'lime'];
    if (d > 0) return ['POSKUPELO ' + rsd(d) + ' RSD', 'warn'];
    if (ms && !ms.length) return ['NEMA VIŠE TVOJ BROJ', 'warn'];
    return one ? ['OSTALA SAMO ' + ms[0], 'warn'] : null;
  }
  function toast(t) {
    var e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); e.setAttribute('aria-live', 'polite'); document.body.appendChild(e); }
    e.textContent = t; e.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.className = ''; }, 2200);
  }
  // poruka sa dugmetom za vracanje poslednje radnje (npr. slucajno sakriven artikal)
  function undoToast(t, fn) {
    var e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); e.setAttribute('aria-live', 'polite'); document.body.appendChild(e); }
    e.innerHTML = ''; var sp = document.createElement('span'); sp.textContent = t; var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = 'VRATI';
    bt.onclick = function () { clearTimeout(toast.t); e.className = ''; fn(); };
    e.appendChild(sp); e.appendChild(bt); e.className = 'on act'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.className = ''; }, 6000);
  }
  // dogadjaji za korisnika: dostignute ciljne cene i sacuvani artikli koji su pojeftinili
  var ALC = null;
  function alerts() {
    if (ALC) return ALC.slice();
    var out = [];
    Object.keys(S.watch).forEach(function (id) { var it = liveById(id); if (it && it.price <= S.watch[id]) out.push({ kind: 'cilj', it: it, was: S.watch[id] }); });
    Object.keys(S.saved).forEach(function (id) { var it = liveById(id), old = S.saved[id]; if (it && old && it.price < old.price && !S.watch[id]) out.push({ kind: 'pad', it: it, was: old.price }); });
    Object.keys(P.sw || {}).forEach(function (id) { var it = liveById(id); if (it) { var ms = mySizes(it); if (ms && ms.length) out.push({ kind: 'vel', it: it, was: it.price }); } });
    ALC = out; setTimeout(function () { ALC = null; }, 0);
    return out.slice();
  }
  // trazenje artikla po oznaci ide preko mape (pravi se iznova samo kad se promeni broj ucitanih artikala), ne prolaskom kroz sve artikle
  var IDX = null, IDXN = -1;
  function liveById(id) { var a = S.data.items; if (IDXN !== a.length) { IDX = {}; for (var i = 0; i < a.length; i++) IDX[a[i].id] = a[i]; IDXN = a.length; } return IDX[id] || null; }
  function details(it) {
    var d = it.d, h = '';
    if (!d) return '';
    if (d.t) h += '<p>' + esc(d.t) + '</p>';
    if (d.m && d.m.length) h += '<ul>' + d.m.map(function (l) { return '<li>' + esc(l.charAt(0).toUpperCase() + l.slice(1).toLowerCase()) + '</li>'; }).join('') + '</ul>';
    return h ? '<div class="grp">OPIS I SASTAV</div><div class="desc">' + h + '</div>' : '';
  }
  function priceHist(it) {
    var days = it.first ? Math.max(0, Math.round((Date.now() / 36e5 - it.first) / 24)) : 0, h = it.hist || [];
    if (days < 7) return '';                                                    // premalo podataka da bi istorija ista rekla
    var verdict = it.low ? 'Ovo je najniža cena otkad pratimo ovaj artikal.' :
      (h.length > 1 && it.min < it.price) ? 'Bilo je jeftinije: ' + rsd(it.min) + ' RSD.' :
      'Cena se nije menjala otkad pratimo. Ocena da li je popust pravi stiže kad skupimo više podataka.';
    var svg = '';
    if (h.length > 1) {
      var pts = h.concat([[Date.now() / 36e5, it.price]]), t0 = pts[0][0], t1 = pts[pts.length - 1][0] || t0 + 1, lo = Infinity, hi = -Infinity;
      pts.forEach(function (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
      var X = function (t) { return 4 + 292 * (t - t0) / Math.max(1, t1 - t0); }, Y = function (p) { return 56 - 48 * (p - lo) / Math.max(1, hi - lo); }, d = '';
      pts.forEach(function (p, i) { d += (i ? ' H' + X(p[0]).toFixed(1) + ' V' : 'M' + X(p[0]).toFixed(1) + ' ') + Y(p[1]).toFixed(1); });
      svg = '<svg class="spark" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Kretanje cene"><path d="' + d + '"/></svg><div class="sparkx"><span>' + rsd(hi) + ' RSD</span><span>' + rsd(lo) + ' RSD</span></div>';
    }
    return '<div class="grp">ISTORIJA CENE · pratimo ' + (days < 1 ? 'od danas' : days + (days === 1 ? ' dan' : ' dana')) + '</div><div class="hist">' + svg + '<p>' + verdict + '</p></div>';
  }
  function card(it, noHide) {
    var inSaved = noHide === true && location.hash.indexOf('#saved') === 0, sn = inSaved ? savedNote(it) : null, n = sn || (CURH === 'foryou' && it._why ? ['ZBOG: ' + String(it._why).toUpperCase(), 'ulov'] : note(it)), gone = !!(sn && sn[1] === 'gone');
    return '<div class="card' + (gone ? ' gone' : '') + '"><div class="ph stripes">' + img(it) +
      '<a href="#i-' + encodeURIComponent(it.id) + '" aria-label="' + esc(it.name) + '" style="position:absolute;inset:0"></a>' +
      (isNew(it) && !gone ? '<span class="tag">NOVO</span>' : '') + (it.off > 0 && !gone ? '<span class="off">−' + it.off + '%</span>' : '') +
      '<button class="ib heart' + (S.saved[it.id] ? ' on' : '') + '" data-act="save" data-id="' + esc(it.id) + '" aria-label="' + (S.saved[it.id] ? 'Ukloni iz sačuvanog' : 'Sačuvaj artikal') + '" aria-pressed="' + !!S.saved[it.id] + '">' + HEART + '</button>' +
      (noHide === true ? '' : '<button class="ib hide" data-act="hide" data-id="' + esc(it.id) + '" aria-label="Sakrij artikal">' + XICON + '</button>') + '</div>' +
      '<div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + ' RSD' + (it.old > it.price && !gone ? '<s>' + rsd(it.old) + '</s>' : '') + '</div>' +
      '<div class="nt ' + n[1] + '"><span class="sn">' + esc(storeName(it.store).toUpperCase()) + (inStore(it.store) ? ' · U RADNJI' : '') + (P.view === 'b' ? (it.profile === 'z' ? ' · Ž' : ' · M') : '') + '</span><span class="nq">' + (n[0] ? esc(n[0]) : '') + (it.more ? (n[0] ? ' · ' : '') + '<span class="mute">+' + it.more + (it.more === 1 ? ' boja' : it.more < 5 ? ' boje' : ' boja') + '</span>' : '') + '</span></div></div>';
  }
  /* UKUS: korisnik oceni artikal (svidja mi se / nije za mene), a ULOV iz ocena, sacuvanog i sakrivenog racuna sta bi jos moglo da mu se svidi.
     Ocena pamti i osobine artikla (vrsta, kategorija, brend, radnja, cena), da vazi i kad artikal nestane sa snizenja. Sve je u P.lk, pa ide na nalog sa podesavanjima. */
  function lkFeat(it) { return { k: kindOf(it) || '', c: it.cat || '', b: brandOf(it), s: it.store || '', p: it.price || 0, t: Date.now() }; }
  function lkSet(it, v) {
    P.lk = isObj(P.lk) ? P.lk : {};
    if (!v) delete P.lk[it.id]; else { var f = lkFeat(it); f.v = v; P.lk[it.id] = f; }
    var ks = Object.keys(P.lk); if (ks.length > 300) ks.sort(function (a, b) { return (P.lk[a].t || 0) - (P.lk[b].t || 0); }).slice(0, ks.length - 300).forEach(function (k) { delete P.lk[k]; });
    TASTE = null; savePrefs();
  }
  var TASTE = null, TASTEN = -1;
  function taste() {
    var n = S.data.items.length + Object.keys(S.saved).length * 7 + Object.keys(S.hidden).length * 13;
    if (TASTE && TASTEN === n) return TASTE;
    var T = { K: {}, C: {}, B: {}, S: {}, P: {}, n: 0, seen: {} }, lk = isObj(P.lk) ? P.lk : {};
    var add = function (f, w) { if (!f || !f.c) return; if (f.k) T.K[f.c + '/' + f.k] = (T.K[f.c + '/' + f.k] || 0) + w; T.C[f.c] = (T.C[f.c] || 0) + w * (f.k ? .5 : 1); if (f.b) T.B[f.b] = (T.B[f.b] || 0) + w; if (w > 0) { T.S[f.s] = 1; (T.P[f.c] = T.P[f.c] || []).push(f.p); T.n++; } };
    Object.keys(lk).forEach(function (id) { var f = lk[id]; if (!isObj(f)) return; T.seen[id] = 1; add(f, f.v > 0 ? 3 : -3); });
    Object.keys(S.saved).forEach(function (id) { if (T.seen[id]) return; T.seen[id] = 1; var it = S.saved[id]; if (isObj(it)) add(lkFeat(it), 2); });
    Object.keys(S.hidden).forEach(function (id) { if (T.seen[id]) return; T.seen[id] = 1; var it = liveById(id); if (it) add(lkFeat(it), -2); });
    for (var c in T.P) { T.P[c].sort(function (a, b) { return a - b; }); T.P[c] = T.P[c][Math.floor(T.P[c].length / 2)]; }
    TASTEN = n; return (TASTE = T);
  }
  function brandNice(b) { return String(b).toLowerCase().replace(/(^|[\s\-&])([a-zšđčćž])/g, function (m, p1, c) { return p1 + c.toUpperCase(); }); }
  function tasteWhy(x, T) {   // jedan razlog, onaj koji je najvise doprineo
    var k = kindOf(x), kk = k ? T.K[x.cat + '/' + k] || 0 : 0, bb = T.B[brandOf(x)] || 0;
    if (bb > kk && bb > 0) return brandNice(brandOf(x));
    if (kk > 0) return kindLabel(x.cat, k).toLowerCase();
    return catLabel(x).toLowerCase();
  }
  function recs(max) {
    var T = taste(); if (T.n < 2) return [];
    var out = [];
    visible(true).forEach(function (x) {
      if (T.seen[x.id] || S.watch[x.id]) return;
      var k = kindOf(x), kk = k ? T.K[x.cat + '/' + k] || 0 : 0, cc = T.C[x.cat] || 0, bb = T.B[brandOf(x)] || 0;
      if (kk < 0 || (kk <= 0 && bb <= 0 && cc <= 0)) return;
      var base = kk + cc * .4 + bb * .8; if (base <= 0) return;
      var m = T.P[x.cat], near = m ? 1 - Math.min(1, Math.abs(x.price - m) / m) : 0;
      x._rs = Math.min(base, 9) + near * 1.5 + (x.ulov ? .5 : 0) + (x.off || 0) / 100 + (T.S[x.store] ? 0 : .6); out.push(x);
    });
    out.sort(function (a, b) { return b._rs - a._rs; });
    out = fold(out.slice(0, 600));
    // da predlozi ne budu svi iz jedne radnje ni svi iste vrste: vrste idu naizmenicno (najjaca prva), isti naziv u istoj radnji samo jednom
    var groups = {}, order = [], nm = {}, res = [], perS = {}, capS = Math.max(2, Math.ceil(max / 3)), left = [];
    out.forEach(function (x) { var nk = x.store + '|' + norm(x.name); if (nm[nk]) return; nm[nk] = 1; var kx = x.cat + '/' + kindOf(x); if (!groups[kx]) { groups[kx] = []; order.push(kx); } groups[kx].push(x); });
    for (var guard = 0; res.length < max && guard < 400; guard++) {
      var took = false;
      order.forEach(function (kx) { var g = groups[kx]; while (g.length && res.length < max) { var x = g.shift(); if ((perS[x.store] || 0) < capS) { res.push(x); perS[x.store] = (perS[x.store] || 0) + 1; took = true; break; } left.push(x); } });
      if (!took) break;
    }
    for (var i = 0; i < left.length && res.length < max; i++) res.push(left[i]);
    res.forEach(function (x) { x._why = tasteWhy(x, T); });
    return res;
  }
  function tasteLine() {   // "jer ti se svidja: bomber jakne, Nike"
    var T = taste(), a = [];
    Object.keys(T.K).forEach(function (k) { if (T.K[k] > 0) a.push([T.K[k], kindLabel(k.split('/')[0], k.split('/')[1]).toLowerCase()]); });
    Object.keys(T.B).forEach(function (b) { if (T.B[b] > 0) a.push([T.B[b] * .9, brandNice(b)]); });
    if (!a.length) Object.keys(T.C).forEach(function (c) { if (T.C[c] > 0) a.push([T.C[c], ((UC[c] || {}).label || c).toLowerCase()]); });
    a.sort(function (x, y) { return y[0] - x[0]; });
    var seen = {}, names = a.map(function (x) { return x[1]; }).filter(function (n) { if (seen[n]) return false; seen[n] = 1; return true; }).slice(0, 3);
    return names.length ? 'jer ti se sviđa: ' + names.join(', ') : '';
  }
  // isti model u vise boja (ista radnja, naziv i cena) ide kao jedna kartica; ostale boje se vide kad se artikal otvori ili pretrazi
  function fold(items) {
    var seen = {}, out = [];
    items.forEach(function (it) { var k = it.store + '|' + it.name + '|' + it.price + '|' + it.old; if (seen[k]) { seen[k].more = (seen[k].more || 0) + 1; return; } var c = Object.create(it); c.more = 0; seen[k] = c; out.push(c); });
    return out;
  }
  var PAGE = 120;
  function grid(items, nofold) {
    if (!nofold) items = fold(items);
    var lim = S.limit || PAGE, more = items.length > lim;
    return '<div class="grid">' + items.slice(0, lim).map(function (it) { return card(it, nofold === true); }).join('') + '</div>' +
      (more ? '<p class="mute" style="text-align:center;margin:24px 0 10px;font-size:13px">Prikazano ' + lim + ' od ' + items.length + '.</p><button class="btn" style="width:100%" data-act="more">PRIKAŽI JOŠ</button>' : '');
  }
  function empty(t, d, acts) { return '<div class="empty"><i class="emk" aria-hidden="true"></i><b>' + t + '</b>' + d + (acts ? '<div class="emact">' + acts + '</div>' : '') + '</div>'; }
  function skel(n) { var c = ''; for (var i = 0; i < (n || 6); i++) c += '<div class="card sk"><div class="ph"></div><div class="nm"></div><div class="pr"></div><div class="nt"></div></div>'; return '<div class="grid skg" role="status" aria-label="Učitavam artikle">' + c + '</div>'; }
  function top(title, sub, back) { return '<div class="back"><a class="b" href="#' + (back || '') + '" aria-label="Nazad">' + BACK + '</a><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>'; }
  // iste velicine pod jednim imenom, da se broj iz jedne radnje poklopi sa brojem iz druge
  var SZMAP = { '2XL': 'XXL', 'XXXL': '3XL', 'XXXXL': '4XL', 'XXXXXL': '5XL' };
  function normSizes(a) {
    var out = [], seen = {};
    (a || []).forEach(function (s) {
      s = String(s).trim().toUpperCase(); s = SZMAP[s] || s;
      var m = /^(\d{2}) ([12])\/3$/.exec(s); if (m) s = m[2] === '1' ? m[1] : m[1] + '.5';   // trecine brojeva obuce svodimo na najblizi ceo ili pola broja
      if (!seen[s]) { seen[s] = 1; out.push(s); }
    });
    // uvek istim redom: slovne od najmanje ka najvecoj, pa brojevi rastuce
    var LO = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], rank = function (x) { var i = LO.indexOf(x); if (i >= 0) return i; var n = parseFloat(x); return isNaN(n) ? 500 : 100 + n; };
    return out.sort(function (x, y) { return rank(x) - rank(y); });
  }
  // radnje koje vode drugu meru: koja nasa velicina odgovara njihovoj oznaci (priblizno, zato uz artikal pise da se proveri tabela)
  var EQ_IT_M_BOTTOM = { '40': ['26'], '42': ['27', '28'], '44': ['28', '29'], '46': ['30', '31'], '48': ['32', '33'], '50': ['34'], '52': ['36'], '54': ['38'], '56': ['40'] };
  var EQ_IT_M_TOP = { '40': ['XXS'], '42': ['XXS'], '44': ['XS'], '46': ['S'], '48': ['M'], '50': ['L'], '52': ['XL'], '54': ['XXL'], '56': ['3XL'], '58': ['3XL'] };
  var EQ_IN_Z_BOTTOM = { '24': ['32'], '25': ['32'], '26': ['34'], '27': ['34', '36'], '28': ['36'], '29': ['38'], '30': ['38', '40'], '31': ['40'], '32': ['42'], '33': ['44'], '34': ['46'] };
  // zenski gornji delovi sa evropskim brojevima (Mohito, New Yorker, ski jakne): koji broj odgovara slovnoj velicini
  var EQ_EU_Z_TOP = { '32': ['XXS'], '34': ['XS'], '36': ['S'], '38': ['M'], '40': ['L'], '42': ['XL'], '44': ['XXL'], '46': ['3XL'] };
  // naziv koji govori sta je artikal: ako u njemu nema vrste (samo brend i model, ili strani naziv), dodajemo je ispred
  var KIND_RE = /jakn|kaput|prsluk|park[ae]|mantil|d[zž]emper|kardigan|pulover|rolk|duks|majic|ko[sš]ulj|bluz|sako|haljin|suknj|farmerk|d[zž]ins|pantalon|trenerk|helank|[sš]orc|bermud|patik|cipel|[cč]izm|sandal|papu[cč]|japank|kopa[cč]k|loferk|baletank|mokasin|torb|ran[ac]c|kap[ae]\b|ka[cč]ket|[sš]al\b|rukavic|[cč]arap|bokseric|ga[cć]|pid[zž]am|kupa[cć]|kai[sš]|nov[cč]anik|bodi\b|kombinezon|[sš]u[sš]kavac|top\b|tunik|kimono|veš/i;
  var KIND_BY_CAT = { jakne: 'Jakna', dzemperi: 'Džemper', duksevi: 'Duks', majice: 'Majica', kosulje: 'Košulja', sakoi: 'Sako', haljine: 'Haljina', suknje: 'Suknja', farmerke: 'Farmerke', pantalone: 'Pantalone', sorcevi: 'Šorc', obuca: 'Obuća', torbe: 'Torba', ves: 'Veš', kupaci: 'Kupaći' };
  var KIND_BY_PATH = { patike: 'Patike', cipele: 'Cipele', cizme: 'Čizme', papuce: 'Papuče', sandale: 'Sandale', kopacke: 'Kopačke', jakna: 'Jakna', prsluk: 'Prsluk', duks: 'Duks', majica: 'Majica', trenerka: 'Trenerka', sorc: 'Šorc', helanke: 'Helanke', ranac: 'Ranac', torba: 'Torba', kapa: 'Kapa', carape: 'Čarape' };
  function clearName(it) {
    var n = String(it.name || '').trim(); if (!n || KIND_RE.test(n)) return n;
    var seg = (/^https?:\/\/[^/]+\/([a-z-]+)\//.exec(it.url || '') || [])[1], kind = (seg && KIND_BY_PATH[seg]) || KIND_BY_CAT[it.cat];
    return kind ? kind + ' · ' + n : n;
  }
  // brend: iz podataka radnje, a kod sportskih radnji je to prva rec naziva
  var BRAND_FIRST = { sportvision: 1, buzz: 1, tike: 1, extrasports: 1 };
  var BRAND_MULTI = ['NEW BALANCE', 'UNDER ARMOUR', 'THE NORTH FACE', 'SERGIO TACCHINI', 'JUICY COUTURE', 'CALVIN KLEIN', 'TOMMY HILFIGER', 'TOMMY JEANS', 'HELLY HANSEN', 'LE COQ SPORTIF', 'ALPHA INDUSTRIES', 'JACK WOLFSKIN', 'JACK & JONES', 'ON RUNNING', 'DR. MARTENS', 'DR MARTENS', 'EA7 EMPORIO ARMANI', 'EMPORIO ARMANI', 'KARL KANI', 'ICE PEAK'];
  var BRAND_ALIAS = { NEW: 'NEW BALANCE', UNDER: 'UNDER ARMOUR', THE: 'THE NORTH FACE', SERGIO: 'SERGIO TACCHINI', JUICY: 'JUICY COUTURE' };   // pravila sacuvana pre ispravke brenda
  // isti brend pod jednim imenom; reci koje nisu brend se ne nude kao brend
  var BRAND_FIX = { ACCCESSORIES: '', ACCESSOIRES: '', ACCESSORIES: '', BHPC: 'BEVERLY HILLS POLO CLUB', ONCLOUD: 'ON', 'ON RUNNING': 'ON', 'DR MARTENS': 'DR. MARTENS' };
  function brandOf(it) {
    var b = it.brand;
    if (!b && BRAND_FIRST[it.store]) { var up = String(it.name || '').toUpperCase(); b = up.split(' ')[0]; for (var i = 0; i < BRAND_MULTI.length; i++) if (up.indexOf(BRAND_MULTI[i] + ' ') === 0 || up === BRAND_MULTI[i]) { b = BRAND_MULTI[i]; break; } }
    b = String(b || '').trim().toUpperCase(); if (BRAND_FIX[b] != null) b = BRAND_FIX[b]; return b.length > 1 ? b : '';
  }
  // "dobar ulov" je isto pravilo za sve radnje: popust od bar 50% i ocena od bar 60 (cena niska za svoju kategoriju ili velika usteda)
  var ULOV_OFF = 50, ULOV_SCORE = 60;
  function strictUlov() { S.data.items.forEach(function (i) { i.ulov = (i.off || 0) >= ULOV_OFF && (i.score || 0) >= ULOV_SCORE; }); }
  // raznovrsnost: u listi po oceni ista radnja najvise dva puta zaredom, isti brend ne dva puta zaredom
  function diversify(arr) {
    var out = [], pool = arr.slice(), LOOK = 60;
    while (pool.length) {
      var n = out.length, s1 = n ? out[n - 1].store : '', s2 = n > 1 ? out[n - 2].store : '', b1 = n ? out[n - 1].brand : '', pick = 0;
      for (var i = 0; i < Math.min(LOOK, pool.length); i++) { var c = pool[i]; if (!(c.store === s1 && c.store === s2) && !(c.brand && c.brand === b1)) { pick = i; break; } }
      out.push(pool.splice(pick, 1)[0]);
    }
    return out;
  }
  // isti model u vise radnji: poredimo po brendu i modelu iz naziva, samo kod sportskih radnji i radnji obuce (tamo nazivi nose model)
  var MK = {}, MK_STORES = { sportvision: 1, buzz: 1, tike: 1, extrasports: 1, nsport: 1, intersport: 1, deichmann: 1, ccc: 1 }, MK_DROP = {};
  'muske muska muski zenske zenska zenski uniseks unisex za muskarce zene decije patike patika cipele cizme jakna prsluk duks dukserica majica trenerka sorc kopacke papuce mens womens men women shoe shoes'.split(' ').forEach(function (w) { MK_DROP[w] = 1; });
  function modelKey(it) {
    if (!MK_STORES[it.store]) return '';
    var seen = {}, t = norm((it.brand || '') + ' ' + (it.name || '')).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { if (!w || MK_DROP[w] || seen[w]) return false; seen[w] = 1; return true; });
    // samo unutar iste kategorije (jakna "Club" nije isto sto i duks "Club"); kod odece trazimo i treću rec, jer "Nike Sportswear" nije model
    if (t.length < 2 || (it.cat !== 'obuca' && t.length < 3)) return '';
    return it.profile + '|' + it.cat + '|' + t.sort().join(' ');
  }
  function elsewhere(it) {
    var best = {}; (MK[it.mk] || []).forEach(function (o) { if (o.store !== it.store && (!best[o.store] || o.price < best[o.store].price)) best[o.store] = o; });
    return Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return a.price - b.price; });
  }
  function elsewhereHtml(it) {
    var o = it.mk ? elsewhere(it) : []; if (!o.length) return '';
    return '<div class="grp">ISTI MODEL U DRUGIM RADNJAMA</div><div class="list">' + o.map(function (x) {
      var d = x.price - it.price;
      return '<a class="row" href="#i-' + encodeURIComponent(x.id) + '"><div style="min-width:0"><span class="clip">' + esc(storeName(x.store)) + '</span><small>' + (d < 0 ? 'jeftinije za ' + rsd(-d) + ' RSD' : d > 0 ? 'skuplje za ' + rsd(d) + ' RSD' : 'ista cena') + '</small></div><b' + (d < 0 ? ' class="lime"' : '') + ' style="white-space:nowrap">' + rsd(x.price) + ' RSD</b></a>';
    }).join('') + '</div><p class="mute" style="font-size:12px;margin:8px 0 0">Poređenje je po nazivu modela. Boja i veličine mogu da se razlikuju, proveri pre kupovine.</p>';
  }
  // pravila pracenja: brend i/ili kategorija, uz najvisu cenu
  var R = { b: '', c: '', m: 0 };
  function ruleItems(r) { var rb = BRAND_ALIAS[r.b] || r.b; return visible(true).filter(function (it) { return (!rb || it.brand === rb) && (!r.c || it.cat === r.c) && (!r.m || it.price <= r.m); }); }
  function ruleLabel(r) { return [BRAND_ALIAS[r.b] || r.b, r.c ? (UC[r.c] || { label: r.c }).label : '', r.m ? 'do ' + rsd(r.m) + ' RSD' : ''].filter(Boolean).join(' · ') || 'sve'; }
  function sizeEq(it) {
    if (it.store === 'calliope' && it.profile === 'm') return it.group === 'bottom' ? EQ_IT_M_BOTTOM : it.group === 'top' ? EQ_IT_M_TOP : null;
    if (it.store === 'tomtailor' && it.profile === 'z' && it.group === 'bottom') return EQ_IN_Z_BOTTOM;
    if (it.profile === 'z' && it.group === 'top') return EQ_EU_Z_TOP;
    return null;
  }
  var GLOAD = {}, SZHINT = false;
  var LETTERS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  function lettersOnly(a) { return !!(a && a.length) && !a.some(function (z) { return /^\d/.test(z); }); }
  // sta gledam: musku ponudu, zensku ili obe (P.view === 'b'); svaka ponuda ima svoj set velicina
  function views() { return P.view === 'b' ? ['m', 'z'] : [P.gender]; }
  function inView(g) { return P.view === 'b' || g === P.gender; }
  function szOf(g) { if (g === P.gender) return P.sizes; P.szBy = P.szBy || {}; return P.szBy[g] || (P.szBy[g] = { top: [], bottom: [], shoes: [] }); }
  function sizeOptions(group, gender) {
    // uredjen spisak: samo uobicajene velicine koje stvarno postoje u ponudi za ovaj pol i grupu, plus ono sto je korisnik vec izabrao
    var cnt = {}, mine = szOf(gender)[group] || [];
    S.data.items.forEach(function (it) { if (it.profile === gender && it.group === group) it.sizes.forEach(function (s) { cnt[s] = (cnt[s] || 0) + 1; }); });
    var has = function (s) { return cnt[s] >= 5 || mine.indexOf(s) >= 0; }, nums = [], n;
    if (group === 'shoes') { for (n = gender === 'm' ? 39 : 35; n <= (gender === 'm' ? 48 : 42); n += 0.5) nums.push(String(n)); return nums.filter(has); }
    if (group === 'bottom') for (n = gender === 'm' ? 28 : 24; n <= (gender === 'm' ? 40 : 46); n++) nums.push(String(n));
    return LETTERS.concat(nums).filter(has);
  }
  function sizePicker() {
    var both = P.view === 'b';
    return views().map(function (gn) {
      return (both ? '<div class="grp szh">' + (gn === 'm' ? 'MUŠKE VELIČINE' : 'ŽENSKE VELIČINE') + '</div>' : '') + GROUPS.map(function (g) {
        var opts = sizeOptions(g[0], gn), mine = szOf(gn)[g[0]] || [];
        if (!opts.length) return '';
        return '<div class="grp">' + g[1].toUpperCase() + ' <span style="font-weight:500;letter-spacing:0;text-transform:none">· ' + g[2] + '</span></div><div class="pick szg">' +
          opts.map(function (z) { return '<button class="sz' + (mine.indexOf(z) >= 0 ? ' on' : '') + '" data-act="size" data-id="' + g[0] + '|' + esc(z) + (gn === P.gender ? '' : '|' + gn) + '">' + esc(z) + '</button>'; }).join('') + '</div>' +
          (g[0] === 'bottom' && lettersOnly(mine) ? '<p class="sznote">Farmerke i pantalone se vode po broju. Sa samo slovima većinu ne vidiš, pa izaberi i svoj broj.</p>' : '');
      }).join('');
    }).join('');
  }
  // prvo podesavanje: radnje se biraju, nista nije unapred ukljuceno; prazno = sve
  function storePicker() {
    var ids = myStores(); if (!ids.length) return '';
    var pk = P.pick || {}, n = ids.filter(function (id) { return pk[id]; }).length;
    return '<div class="grp">RADNJE <span style="font-weight:500;letter-spacing:0;text-transform:none">· ' + (n ? 'izabrano ' + n + ' od ' + ids.length : 'izaberi koje pratiš') + '</span></div><div class="pick stg">' +
      ids.map(function (id) { return '<button class="sz' + (pk[id] ? ' on' : '') + '" data-act="pickst" data-id="' + esc(id) + '" aria-pressed="' + (pk[id] ? 'true' : 'false') + '"><span>' + esc(storeName(id)) + '</span></button>'; }).join('') + '</div>' +
      '<div class="two" style="margin-top:8px"><button class="btn" data-act="pickall">IZABERI SVE</button><button class="btn" data-act="picknone">PONIŠTI</button></div>' +
      '<p class="mute" style="font-size:12px">Ako ne izabereš nijednu, pratimo sve radnje. Kategorije po radnji podešavaš kasnije u MOJE RADNJE.</p>';
  }
  function genderPicker() {
    var v = P.view === 'b' ? 'b' : P.gender, bt = function (id, t) { return '<button class="btn big' + (v === id ? ' on' : '') + '" data-act="gender" data-id="' + id + '" aria-pressed="' + (v === id) + '">' + t + '</button>'; };
    return '<div class="three" style="margin-bottom:6px">' + bt('m', 'MUŠKARCI') + bt('z', 'ŽENE') + bt('b', 'OBOJE') + '</div>';
  }

  /* ---------- ekrani ---------- */
  function loadErr() {
    if (S.error) return '<div class="row warn"><div>Podaci nisu učitani<small>' + esc(S.error) + '</small></div><button class="btn sm" data-act="reload">PONOVO</button></div>';
    if (S.failed) return '<div class="row warn"><div>Neke radnje nisu učitane<small>nedostupno radnji: ' + S.failed + ' · ostale su prikazane</small></div><button class="btn sm" data-act="reload">PONOVO</button></div>';
    return '';
  }
  function home() {
    var items = visible(), fresh = items.filter(isNew);
    if (S.qaltFor !== S.q) { S.qalt = ''; S.qaltFor = S.q; QC = { s: null, v: null }; items = visible(); fresh = items.filter(isNew); }
    if (qOn() && !items.length && qParse().w.length) { QCAT = 1; items = visible(); QCAT = 0; }
    if (qOn() && !items.length && !S.qalt) { var fx = ''; try { fx = qFix(); } catch (e2) {} if (fx) { S.qalt = fx; items = visible(); if (!items.length) { QCAT = 1; items = visible(); QCAT = 0; } if (!items.length) { S.qalt = ''; QC = { s: null, v: null }; } } }
    var maxOff = items.reduce(function (m, i) { return i.group !== 'none' && i.price >= 1000 ? Math.max(m, i.off || 0) : m; }, 0);   // dodaci za 120 RSD ne predstavljaju ponudu
    var cats = {}, order = [], cards = fold(items);   // brojevi na pocetnoj su brojevi kartica, isti kao na listama (boje istog modela su jedna)
    cards.forEach(function (it) {
      if (!cats[it.cat]) { cats[it.cat] = { id: it.cat, label: catLabel(it), n: 0, fresh: 0, max: 0 }; order.push(it.cat); }
      var c = cats[it.cat]; c.n++; if (isNew(it)) c.fresh++; c.max = Math.max(c.max, it.off || 0);
    });
    var ord = function (k) { return UC[k] ? UC[k].order : 99; };                       // Jakne imaju redni broj 0: ne sme da se cita kao "nema"
    order.sort(function (a, b) { return ord(a) - ord(b); });
    // najjaci ulov: najbolje ocenjeni, ali najvise dva po kategoriji i bez sitnih dodataka dok ima odece
    var best = [], perCat = {}, sorted = items.slice().sort(function (a, b) { return b.score - a.score; });
    for (var pass = 0; pass < 2 && best.length < 12; pass++) sorted.forEach(function (it) {
      if (best.length >= 12 || best.indexOf(it) >= 0) return;
      var key = it.store + '|' + it.name;                                        // ista stvar u drugoj boji: samo jednom
      var sk = 's:' + it.store;                                                 // i najvise dva iz iste radnje, da vrh ne zauzme jedna
      if (pass === 0 && (it.group === 'none' || (perCat[it.cat] || 0) >= 2 || perCat[key] || (perCat[sk] || 0) >= 2)) return;
      perCat[it.cat] = (perCat[it.cat] || 0) + 1; perCat[key] = 1; perCat[sk] = (perCat[sk] || 0) + 1; best.push(it);
    });
    var nUlov = cards.filter(function (i) { return i.ulov; }).length, fg = fold(fresh).filter(function (i) { return i.ulov; }).length, hasNew = fg > 0, hn = hasNew ? fg : nUlov;
    var h = '<div class="top"><div class="brand">' + LOGO + '<b>ULOV</b></div><a class="sq avsq" href="#account" aria-label="Nalog">' + meAv(44) + '</a></div>';
    h += '<div class="search"><h1 class="sr">ULOV · sniženja u tvojoj veličini</h1><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/></svg><input id="q" type="search" placeholder="Traži: jakna, farmerke, patike…" value="' + esc(S.q) + '" aria-label="Pretraga"></div>';
    h += loadErr();
    if (qOn()) { var Q = qParse(), bits = []; if (Q.gen) { bits.push(Q.gen === 'm' ? 'muška ponuda' : 'ženska ponuda'); if (!GLOAD[Q.gen]) { GLOAD[Q.gen] = 1; loadGender(Q.gen).then(function () { rerender(); }); return h + skel(4); } if (!Q.size) bits.push('sve veličine, dodaj svoju u upit'); } if (Q.size) bits.push('veličina ' + Q.size); if (Q.max) bits.push('do ' + rsd(Q.max) + ' RSD');
      if (!items.length) { var msg = Q.kids ? 'Dečju odeću i obuću još ne pratimo. ULOV za sada pokriva mušku i žensku ponudu.' : Q.size && Q.w.length ? 'Nema toga u veličini ' + Q.size + (Q.max ? ' do ' + rsd(Q.max) + ' RSD' : '') + '. Probaj bez veličine ili sa većom cenom.' : Q.max && Q.w.length ? 'Nema toga do ' + rsd(Q.max) + ' RSD. Probaj sa većom cenom.' : 'Nema ničeg za „' + esc(S.q.trim()) + '“. Probaj drugu reč (jakna, patike, duks), brend ili ime radnje.';
        var qc0 = qColor(); if (Q.col && qc0 && qc0.rest && !Q.kids) return h + empty('NEMA REZULTATA', 'Nema toga u boji ' + esc(colorLabel(Q.col)) + (Q.size ? ' i veličini ' + esc(Q.size) : '') + '. Boju znamo za ' + colStores() + ' radnji, pa pogledaj i sve bez boje.', '<button class="btn on" data-act="qset" data-id="' + esc(qc0.rest) + '">PRIKAŽI „' + esc(qc0.rest.toUpperCase()) + '“</button><button class="btn" data-act="qclear">OBRIŠI PRETRAGU</button>');
        return h + empty('NEMA REZULTATA', msg, '<button class="btn" data-act="qclear">OBRIŠI PRETRAGU</button><a class="btn" href="#best">NAJJAČI ULOV</a>'); }
      var qc = qColor(); if (Q.col) bits.push('boja ' + colorLabel(Q.col) + ' · boju znamo za ' + colStores() + ' radnji');
      return h + listing('REZULTATI', items, null, (S.qalt ? 'nema ničeg za „' + S.q.trim() + '“ · prikazujem „' + S.qalt + '“' + (bits.length ? ' · ' : '') : bits.length ? 'tražiš: ' : '') + bits.join(' · ')) + (qc && qc.rest && items.length < 12 ? '<button class="btn simall" data-act="qset" data-id="' + esc(qc.rest) + '">PRIKAŽI SVE ZA „' + esc(qc.rest.toUpperCase()) + '“ →</button>' : ''); }
    if (!items.length && S.loading) return h + skel(6);
    if (!items.length) return h + empty('NEMA ULOVA', S.loading ? 'Učitavam artikle…' : S.error || S.failed ? 'Artikli trenutno ne mogu da se učitaju. Proveri internet vezu pa pokušaj ponovo.' : S.data.items.length ? 'Za izabrane veličine i radnje trenutno nema artikala. Proveri <a class="lime" href="#settings">podešavanja</a>.' : 'Još nema podataka. Prva provera cena stiže za najviše do sledeće provere.');
    // kupac prvo vidi svoje stvari i ponudu: kategorije odmah ispod pretrage, pa novosti o sacuvanom, pa broj i najjaci ulov; lik i zadaci idu ispod prvih artikala
    var colsFor = function (n, opts) { for (var i = 0; i < opts.length; i++) if (opts[i] >= 2 && n % opts[i] === 0 && n / opts[i] <= 4) return opts[i]; return 0; };
    h += '<div class="crail" style="--cn:' + (colsFor(order.length, [order.length <= 8 ? order.length : 0, 8, 7, 6, 5]) || Math.ceil(order.length / 2)) + '" role="navigation" aria-label="Kategorije">' + order.map(function (k) { var c = cats[k]; return '<a href="#c-' + esc(c.id) + '">' + esc(c.label.split(/ i |,/)[0]) + ' <i>' + c.n + '</i></a>'; }).join('') + '</div>';
    h += balHtml();
    h += '<a class="hero" href="#' + (hasNew ? 'new' : 'best') + '"' + (hasNew ? ' data-act="heronew"' : '') + '><div class="r1"><div class="n d' + String(hn).length + '">' + hn + '</div><div class="t"><small>' + (hasNew ? (S.prevVisit ? 'NOVO OD PROŠLE POSETE' : 'NOVO U 24 SATA') : 'TRENUTNO U PONUDI') + '</small><b>' +
      (hn === 1 ? 'DOBAR ULOV' : 'DOBRIH ULOVA') + '<br>U TVOJOJ VELIČINI</b></div></div>' +
      '<div class="r2"><span>AŽURIRANO ' + ago(S.data.updated).toUpperCase() + (maxOff ? ' · NAJVEĆE <span class="lime">−' + maxOff + '%</span>' : '') + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></div>' +
      '<div class="stats"><div><b>' + nUlov + '</b><small>DOBRIH ULOVA</small></div><div><b>−' + maxOff + '%</b><small>NAJVEĆI POPUST</small></div><div><b>' + cards.length + '</b><small>ARTIKALA U TVOJOJ VELIČINI</small></div></div></a>';
    h += '<div class="sec"><h2>NAJJAČI ULOV</h2><a class="lime" href="#best">VIDI SVE →</a></div><div class="rail">' + best.map(function (it) {
      return '<a href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + (it.off > 0 ? '<span class="off" style="font-size:20px;padding:5px 6px 4px">−' + it.off + '%</span>' : '') +
        '</div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + (it.old > it.price ? '<s>' + rsd(it.old) + '</s>' : '') + '</div></a>';
    }).join('') + '</div>';
    var fy = []; try { fy = recs(12); } catch (e1) {}
    if (fy.length >= 4) h += '<div class="sec"><h2>ZA TEBE</h2><a class="lime" href="#foryou">VIDI SVE →</a></div><p class="qn fyq">' + esc(tasteLine()) + '</p><div class="rail">' + fy.map(function (it) {
      return '<a href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + (it.off > 0 ? '<span class="off" style="font-size:20px;padding:5px 6px 4px">−' + it.off + '%</span>' : '') +
        '</div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + (it.old > it.price ? '<s>' + rsd(it.old) + '</s>' : '') + '</div></a>';
    }).join('') + '</div>';
    h += bud();
    var chips = '<button class="chip' + (S.storeFilter === 'all' ? ' on' : '') + '" data-act="store" data-id="all">SVE RADNJE</button>';
    Object.keys(S.data.stores).forEach(function (id) {
      if (!views().some(function (v) { return S.data.stores[id].profiles.indexOf(v) >= 0; }) || P.storesOff[id]) return;
      chips += '<button class="chip' + (S.storeFilter === id ? ' on' : '') + '" data-act="store" data-id="' + esc(id) + '">' + esc(storeName(id).toUpperCase()) + '</button>';
    });
    chips += '<a class="chip edit" href="#stores">+ MOJE RADNJE</a>';
    h += '<div class="chips">' + chips + '</div>';
    h += gstrip();
    h += '<div class="sec"><h2>KATEGORIJE</h2><span class="mute">' + order.length + '</span></div><div class="cats" style="--cn:' + (colsFor(order.length, [4, 5, 3, 6]) || 4) + '">' + order.map(function (k) {
      var c = cats[k];
      return '<a class="cat' + (c.fresh ? ' new' : '') + '" href="#c-' + esc(c.id) + '"><div><b>' + esc(c.label) + '</b><small>' + art(c.n) + '</small></div><i>−' + c.max + '%</i></a>';
    }).join('') + '</div>';
    return h;
  }
  var SORTS = [['score', 'Najbolji ulov'], ['off', 'Najveći popust'], ['price', 'Najniža cena'], ['priceD', 'Najviša cena']];
  // filteri unutar liste: jedno dugme FILTERI otvara plocu (telefon: odozdo, racunar: zdesna); izabrano stoji kao plocice iznad liste
  // zakljucavanje skrola strane dok je otvorena ploca: prostor klizaca se cuva, da se strana ne trzne u stranu
  function pageLock(on) { var d = document.documentElement, w = window.innerWidth - d.clientWidth; if (on) { if (!d.classList.contains('fs-lock')) d.style.paddingRight = w > 0 ? w + 'px' : ''; d.classList.add('fs-lock'); } else { d.classList.remove('fs-lock'); d.style.paddingRight = ''; } }
  var F0 = function () { return { store: '', brand: '', max: 0, off: 0, size: '', ulov: false, fresh: false, gen: '', kind: '' }; };
  var F = F0(), FD = null, LCTX = [];
  var FMAX = [1000, 2000, 3000, 5000, 8000, 12000], FOFF = [30, 50, 70];
  function fsel(key, label, opts, cur, noAll) { if (cur == null) cur = F[key]; return '<label class="fsel' + (cur && !noAll ? ' on' : '') + (opts.length ? '' : ' dis') + '"><span>' + label + '</span><select data-f="' + key + '" aria-label="' + label + '"' + (opts.length ? '' : ' disabled') + '>' + (noAll ? '' : '<option value="">sve</option>') + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  function szRank(x) { var LO = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], i = LO.indexOf(x); if (i >= 0) return i; var n = parseFloat(x); return isNaN(n) ? 500 : 100 + n; }
  // vrsta unutar velikih kategorija, iz naziva: u obuci patike/cizme/cipele..., u jaknama jakne/kaputi/prsluci, u pantalonama trenerke
  var KINDS = { obuca: [['patike', 'Patike', /patik|sneaker|tenisic/], ['cizme', 'Čizme', /cizm|gleznjac|boot|martin/], ['papuce', 'Papuče i sandale', /papuc|sandal|japank|natikac|klomp/], ['kopacke', 'Kopačke', /kopack/], ['cipele', 'Cipele', /cipel|mokasin|baletank|salon|loafer|oksfor/]],
    jakne: [['prsluci', 'Prsluci', /prsluk|vest\b/], ['kaputi', 'Kaputi i mantili', /kaput|mantil|trenc|parka/], ['jakne', 'Jakne', /jakn|jacket|bomber|vetrovk|suskav|puffer/]],
    torbe: [['rancevi', 'Rančevi', /ranac|\branc|backpack|ruksak/], ['novcanici', 'Novčanici', /novcanik|wallet/], ['neseseri', 'Neseseri', /neseser/], ['torbe', 'Torbe', /torb|tasn|ceger|kofer|\bbag/]],
    pantalone: [['trenerke', 'Trenerke', /trener|jogger|dzoger|sweatpant|donji deo/], ['helanke', 'Helanke', /helank|leggings|tajic/], ['pantalone', 'Pantalone', /pantalon|chino|cino|pants|kargo|cargo/]] };
  function kindOf(it) { if (it._k !== undefined) return it._k; var K = KINDS[it.cat], n = norm(it.name), r = ''; if (K) for (var i = 0; i < K.length; i++) if (K[i][2].test(n)) { r = K[i][0]; break; } return (it._k = r); }
  function kindLabel(cat, k) { if (k === 'ostalo') return 'Ostalo'; var K = KINDS[cat] || []; for (var i = 0; i < K.length; i++) if (K[i][0] === k) return K[i][1]; for (var c in KINDS) for (i = 0; i < KINDS[c].length; i++) if (KINDS[c][i][0] === k) return KINDS[c][i][1]; return k; }
  function fitSize(it, z) { var a = it.sizes || []; return a.indexOf(z) >= 0 || !!(it.eq && a.some(function (x) { return it.eq[x] && it.eq[x].indexOf(z) >= 0; })); }
  function applyF(items, f) {
    return items.filter(function (it) { return (!f.store || it.store === f.store) && (!f.brand || it.brand === f.brand) && (!f.max || it.price <= f.max) && (!f.off || (it.off || 0) >= f.off) && (!f.size || fitSize(it, f.size)) && (!f.ulov || it.ulov) && (!f.fresh || isNew(it)) && (!f.gen || it.profile === f.gen) && (!f.kind || (f.kind === 'ostalo' ? !kindOf(it) : kindOf(it) === f.kind)); });
  }
  function fCount(f) { return (f.store ? 1 : 0) + (f.brand ? 1 : 0) + (f.max ? 1 : 0) + (f.off ? 1 : 0) + (f.size ? 1 : 0) + (f.ulov ? 1 : 0) + (f.fresh ? 1 : 0) + (f.gen ? 1 : 0) + (f.kind ? 1 : 0); }
  // sta moze da se bira u ovoj listi
  function fOpts(items) {
    var cs = {}, cb = {}, cz = {}, mine = {}, ck = {};
    views().forEach(function (v) { ['top', 'bottom', 'shoes'].forEach(function (g) { (szOf(v)[g] || []).forEach(function (z) { mine[z] = 1; }); }); });
    var hasMine = Object.keys(mine).length > 0;
    items.forEach(function (it) {
      cs[it.store] = (cs[it.store] || 0) + 1; if (it.brand) cb[it.brand] = (cb[it.brand] || 0) + 1;
      // filter velicine nudi samo tvoje velicine za tu vrstu artikla (kod obuce brojeve obuce, ne S i 29)
      var w = szOf(it.profile)[it.group] || [];
      if (hasMine) { if (w.length > 1) w.forEach(function (z) { if (fitSize(it, z)) cz[z] = (cz[z] || 0) + 1; }); } else (it.sizes || []).forEach(function (z) { cz[z] = (cz[z] || 0) + 1; });
    });
    var nok = 0; fold(items).forEach(function (it) { var kd = kindOf(it); if (kd) ck[kd] = (ck[kd] || 0) + 1; else if (KINDS[it.cat]) nok++; });
    return {
      kinds: (function () { var ks = Object.keys(ck).filter(function (k) { return ck[k] >= 3; }).sort(function (a, b) { return ck[b] - ck[a]; }).slice(0, 6); if (ks.length > 1 && nok) { ck.ostalo = nok; ks.push('ostalo'); } return ks; })(), ck: ck,
      stores: Object.keys(cs).sort(function (a, b) { return cs[b] - cs[a]; }),
      brands: Object.keys(cb).filter(function (b) { return cb[b] >= 3; }).sort(function (a, b) { return cb[b] - cb[a]; }).slice(0, 60).sort().map(function (b) { return [b, b + ' (' + cb[b] + ')']; }),
      sizes: Object.keys(cz).sort(function (a, b) { return cz[b] - cz[a]; }).slice(0, 18).sort(function (a, b) { return szRank(a) - szRank(b); }), cs: cs, cb: cb
    };
  }
  function fLabel(k) { return k === 'store' ? storeName(F.store) : k === 'brand' ? F.brand : k === 'max' ? 'do ' + rsd(F.max) + ' RSD' : k === 'off' ? 'od −' + F.off + '%' : k === 'size' ? 'vel. ' + F.size : k === 'ulov' ? 'dobar ulov' : k === 'gen' ? (F.gen === 'z' ? 'žensko' : 'muško') : k === 'kind' ? kindLabel('', F.kind).toLowerCase() : 'novo'; }
  function listing(title, items, back, qnote) {
    if (S.sort === 'new') S.sort = 'score';
    LCTX = items;
    var o = fOpts(items);
    if (F.store && !o.cs[F.store]) F.store = ''; if (F.brand && !o.cb[F.brand]) F.brand = ''; if (F.kind && !o.ck[F.kind]) F.kind = ''; if (P.view !== 'b') F.gen = '';
    var arr = applyF(items, F);
    if (S.sort === 'off') arr.sort(function (a, b) { return b.off - a.off; });
    else if (S.sort === 'price') arr.sort(function (a, b) { return a.price - b.price; });
    else if (S.sort === 'priceD') arr.sort(function (a, b) { return b.price - a.price; });
    else if (items._keep) { /* redosled preporuka je vec odredjen u recs() */ }
    else { arr.sort(function (a, b) { return b.score - a.score; }); if (!F.store && !F.brand) arr = diversify(arr.slice(0, 400)).concat(arr.slice(400)); }
    var nAll = fCount(F), n = nAll - (F.kind ? 1 : 0), keys = ['gen', 'store', 'brand', 'size', 'max', 'off', 'ulov', 'fresh'].filter(function (k) { return F[k]; });   // vrsta ima svoj red dugmica, pa nije i medju oznakama filtera
    var shown = fold(arr).length;                 // isti broj kao na dugmetu PRIKAŽI: jedan model u vise boja je jedna kartica
    return (qnote != null ? '<div class="sec"><h2>' + esc(title) + '</h2><span class="mute">' + art(shown) + '</span></div>' + (qnote ? '<p class="qn">' + esc(qnote) + '</p>' : '') : top(title, art(shown) + ' u tvojoj veličini', back).replace(/<\/div>$/, '<a class="b sbtn" href="#" data-act="gosearch" aria-label="Pretraga"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f4f4f0" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/></svg></a></div>')) +
      (SZHINT && CURH.indexOf('c-') === 0 ? '<a class="row warn szhint" href="#settings"><div>Vidiš samo deo ponude<small>izabrao si slovne veličine, a farmerke i pantalone se vode po broju</small></div><span class="pill">DODAJ BROJ</span></a>' : '') +
      '<div class="fbar">' + fsel('sort', 'POREDAJ', SORTS, S.sort, true) +
      '<button class="fbtn' + (n ? ' on' : '') + '" data-act="fopen" aria-haspopup="dialog"><span>FILTERI</span><b>' + (n ? n + (n === 1 ? ' izabran' : ' izabrana') : 'svi artikli') + '</b><i aria-hidden="true">' + (n || '') + '</i></button></div>' +
      (o.kinds.length > 1 ? '<div class="kinds" role="group" aria-label="Vrsta">' + o.kinds.map(function (k) { return '<button class="' + (F.kind === k ? 'on' : '') + '" data-act="fkind" data-id="' + k + '" aria-pressed="' + (F.kind === k) + '">' + esc(kindLabel('', k)) + ' <i>' + o.ck[k] + '</i></button>'; }).join('') + '</div>' : '') +
      (n ? '<div class="fact">' + keys.map(function (k) { return '<button data-act="fdrop" data-id="' + k + '" aria-label="Skini filter ' + esc(fLabel(k)) + '"><span>' + esc(fLabel(k)) + '</span>' + XICON + '</button>'; }).join('') + '<button class="all" data-act="fdrop" data-id="*"><span>PONIŠTI SVE</span></button></div>' : '') +
      (arr.length ? grid(arr) : empty('PRAZNO', nAll ? 'Nijedan artikal ne prolazi izabrane filtere. Skini neki filter.' : 'Nema artikala za ovaj prikaz.'));
  }
  // ploca sa filterima: zivi van #app, pa otvaranje i izbor ne crtaju listu iznova
  function fsHtml() {
    var o = fOpts(LCTX), d = FD, n = fold(applyF(LCTX, d)).length;
    var chip = function (k, v, lab) { var on = String(d[k]) === String(v); return '<button class="sz' + (on ? ' on' : '') + '" data-act="fset" data-id="' + k + '|' + esc(v) + '" aria-pressed="' + on + '"><span>' + esc(lab) + '</span></button>'; };
    var h = '<div class="fs-h"><b>FILTERI</b><button class="fs-x" data-act="fclose" aria-label="Zatvori">' + XICON + '</button></div><div class="fs-b">';
    if (P.view === 'b') h += '<div class="grp">ZA KOGA</div><div class="pick f2">' + chip('gen', 'm', 'MUŠKO') + chip('gen', 'z', 'ŽENSKO') + '</div>';
    if (o.kinds.length > 1) h += '<div class="grp">VRSTA</div><div class="pick stg">' + o.kinds.map(function (k) { return chip('kind', k, kindLabel('', k)); }).join('') + '</div>';
    if (o.stores.length > 1) h += '<div class="grp">RADNJA</div><div class="pick stg">' + o.stores.map(function (id) { return chip('store', id, storeName(id)); }).join('') + '</div>';
    if (o.sizes.length > 1) h += '<div class="grp">VELIČINA</div><div class="pick szg">' + o.sizes.map(function (z) { return chip('size', z, z); }).join('') + '</div>';
    h += '<div class="grp">CENA DO</div><div class="pick f3">' + FMAX.map(function (v) { return chip('max', v, rsd(v) + ' RSD'); }).join('') + '</div>';
    h += '<div class="grp">POPUST OD</div><div class="pick f3">' + FOFF.map(function (v) { return chip('off', v, '−' + v + '%'); }).join('') + '</div>';
    if (o.brands.length > 1) h += '<div class="grp">BREND</div><div class="fbar one">' + fsel('brand', 'BREND', o.brands, d.brand) + '</div>';
    h += '<div class="grp">PRIKAŽI SAMO</div><div class="list"><div class="row"><div>Dobar ulov<small>najbolja kupovina za taj novac</small></div>' + tog(d.ulov, 'fset', 'ulov|1', 'Samo dobar ulov') + '</div><div class="row"><div>Novo<small>' + (S.prevVisit ? 'sniženo od tvoje poslednje posete' : 'sniženo u poslednja 24 sata') + '</small></div>' + tog(d.fresh, 'fset', 'fresh|1', 'Samo novo') + '</div></div>';
    h += '</div><div class="fs-f"><button class="btn" data-act="freset">PONIŠTI</button><button class="cta" data-act="fapply"' + (n ? '' : ' disabled') + '>' + (n ? 'PRIKAŽI ' + n : 'NEMA ARTIKALA') + '</button></div>';
    return h;
  }
  function fsDraw() { var el = document.getElementById('fsheet'); if (!el) return; var bd = el.querySelector('.fs-b'), y = bd ? bd.scrollTop : 0; el.querySelector('.fs-p').innerHTML = fsHtml(); bd = el.querySelector('.fs-b'); if (bd) bd.scrollTop = y; }
  function fsOpen() {
    FD = {}; for (var k in F) FD[k] = F[k];
    var el = document.getElementById('fsheet');
    if (!el) { el = document.createElement('div'); el.id = 'fsheet'; el.innerHTML = '<div class="fs-bg" data-act="fclose"></div><div class="fs-p" role="dialog" aria-modal="true" aria-label="Filteri"></div>'; document.body.appendChild(el); }
    fsDraw(); pageLock(true); el.offsetWidth; el.classList.add('on');
    var x = el.querySelector('.fs-x'); if (x) try { x.focus({ preventScroll: true }); } catch (e) {}
  }
  function fsClose() { var el = document.getElementById('fsheet'); FD = null; pageLock(false); if (el) el.classList.remove('on'); }
  function fsAct(act, id) {
    if (act === 'fopen') { fsOpen(); return true; }
    if (act === 'fclose') { fsClose(); return true; }
    if (act === 'fkind') { F.kind = F.kind === id ? '' : id; S.limit = 0; route(); return true; }
    if (act === 'fdrop') { if (id === '*') F = F0(); else F[id] = (id === 'max' || id === 'off') ? 0 : (id === 'ulov' || id === 'fresh') ? false : ''; S.limit = 0; window.scrollTo(0, 0); route(); return true; }
    if (!FD) return false;
    if (act === 'fset') { var pr = id.split('|'), k = pr[0], v = pr.slice(1).join('|'); if (k === 'ulov' || k === 'fresh') FD[k] = !FD[k]; else if (k === 'max' || k === 'off') FD[k] = FD[k] === +v ? 0 : +v; else FD[k] = FD[k] === v ? '' : v; fsDraw(); return true; }
    if (act === 'freset') { FD = F0(); fsDraw(); return true; }
    if (act === 'fapply') { F = FD; fsClose(); S.limit = 0; window.scrollTo(0, 0); route(); return true; }
    return false;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && FD) fsClose(); });
  // bez zumiranja prstima i dvostrukim tapom (iPhone ne postuje samo podesavanje u zaglavlju strane)
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // traka sa filterima zna kad je zalepljena za vrh (tada dobija pokrivac iza sata i senku)
  var stickT = 0;
  function stickChk() { stickT = 0; var b = document.querySelector('#app>.fbar'); if (!b) return; var top = parseFloat(getComputedStyle(b).top) || 0; b.classList.toggle('stuck', window.scrollY > 4 && b.getBoundingClientRect().top <= top + 0.5); }
  window.addEventListener('scroll', function () { if (!stickT) stickT = requestAnimationFrame(stickChk); }, { passive: true });
  var IG = {};
  function item(id) {
    var it = byId(id), og = P.gender === 'm' ? 'z' : 'm';
    if (!it && !IG[og] && !S.error) { IG[og] = 1; loadGender(og).then(function () { if (location.hash.indexOf('#i-') === 0) rerender(); }); return top('ARTIKAL') + empty('SAMO TREN', 'Tražim artikal…'); }
    if (!it) return top('ARTIKAL') + empty('NEMA GA', S.error ? 'Podaci nisu učitani. Proveri internet vezu.' : 'Ovaj artikal više nije na sniženju.');
    // artikal drugog pola (npr. sa liste zelja): prvo ucitaj taj pol, pa tek onda sudi da li je nestao
    if (!liveById(id) && it.profile && it.store && S.data.stores[it.store] && !S.okd[it.store + '-' + it.profile] && !IG['p' + it.profile] && !S.error) { IG['p' + it.profile] = 1; loadGender(it.profile).then(function () { if (location.hash.indexOf('#i-') === 0) rerender(); }); }
    var gone = isGone(it);
    var labels = [];
    if (gone) labels.push('VIŠE NIJE NA SNIŽENJU');   // nestali artikal ne nosi ni ocenu ni ustedu: ne znamo da li se jos prodaje
    else { if (it.low) labels.push('NAJNIŽA CENA DOSAD'); if (it.ulov) labels.push('DOBAR ULOV'); if (it.old > it.price) labels.push('ušteda ' + rsd(it.old - it.price) + ' RSD'); }
    var days = it.first ? Math.max(0, Math.floor((Date.now() / 36e5 - it.first) / 24)) : -1,
      why = gone ? '' : '<p class="why">' + (it.ulov ? 'Dobar ulov: popust od bar ' + ULOV_OFF + '% i cena niska za ovu kategoriju. ' : '') + (days >= 0 ? 'Pratimo ga ' + (days < 1 ? 'od danas' : days + ' ' + danW(days)) + (it.min && it.min < it.price ? ' · najniže viđeno ' + rsd(it.min) + ' RSD' : days >= 1 ? ' · ovo je najniža cena koju smo videli' : '') + '.' : '') + '</p>',
      cta = gone ? '<a class="btn wide" href="' + esc(safeUrl(outUrl(it.url))) + '" target="_blank" rel="noopener">PROVERI U RADNJI ' + esc(storeName(it.store).toUpperCase()) + ' ↗</a>'
        : '<a class="cta" href="' + esc(safeUrl(outUrl(it.url))) + '" target="_blank" rel="noopener" data-go="' + esc(it.id) + '">' + (inStore(it.store) ? 'POGLEDAJ NA ' : 'KUPI NA ') + esc(storeName(it.store).toUpperCase()) + ' ↗</a>';
    var want = szOf(it.profile)[it.group] || [], mine = (want.length && mySizes(it)) || [];
    var sizes = (it.sizes || []).length ? '<div class="grp" style="margin-top:0">' + (inStore(it.store) ? 'VELIČINE MODELA · stanje proveri u radnji' : 'DOSTUPNE VELIČINE · ' + ago(stUpd(it.store))) + '</div><div class="pick" style="margin-bottom:14px">' +
      it.sizes.map(function (s) { return '<span class="sz' + (mine.indexOf(s) >= 0 ? ' on' : '') + '">' + esc(s) + '</span>'; }).join('') + '</div>' +
      (it.eq && mine.some(function (s) { return want.indexOf(s) < 0; }) ? '<p class="mute" style="font-size:12px;margin:-6px 0 14px">Ova radnja vodi drugu meru. Označeno je ono što približno odgovara tvom broju ' + esc(want.join('/')) + '; proveri tabelu veličina u radnji.</p>' : '') : '';
    return '<div class="item"><div class="ph stripes">' + imgBig(it) + '<a class="bk" href="#" data-act="back" aria-label="Nazad">' + BACK + '</a>' +
      (it.off > 0 && !gone ? '<span class="off">−' + it.off + '%</span>' : '') + '<span class="st">' + esc(storeName(it.store).toUpperCase()) + '</span></div>' +
      '<div class="bd"><p class="mute" style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:.12em">' + esc(catLabel(it).toUpperCase()) + '</p><h1>' + esc(it.name) + '</h1>' +
      '<div class="big' + (gone ? ' gone' : '') + '">' + rsd(it.price) + ' RSD' + (!gone && it.old > it.price ? '<s>' + rsd(it.old) + ' RSD</s>' : '') + '</div><div class="lab">' + labels.map(function (l) { return '<span class="lb' + (/^ušteda/.test(l) ? ' sv' : /^VIŠE NIJE/.test(l) ? ' was' : '') + '">' + esc(l) + '</span>'; }).join('') + '</div>' +
      (gone ? '<div class="row"><div>Poslednja cena koju smo videli<small>artikal je rasprodat ili je vraćen na punu cenu · proveri u radnji</small></div></div>' : sizes) +
      (!gone && want.length && !mine.length && it.group !== 'none' ? '<div class="row"><div>Nema tvoje veličine ' + esc(want.join('/')) + '<small>' + ((P.sw || {})[it.id] ? 'čekaš je · kad stigne, ' + tellWhere() + ' i u PRAĆENJU' : 'tapni JAVI MI · kad stigne, ' + tellWhere() + ' i u PRAĆENJU') + '</small></div><button class="btn sm' + ((P.sw || {})[it.id] ? '' : ' on') + '" data-act="szwatch" data-id="' + esc(it.id) + '">' + ((P.sw || {})[it.id] ? 'NE ČEKAJ' : 'JAVI MI') + '</button></div>' : '') +
      (inStore(it.store) && !gone ? '<div class="row warn" style="margin-top:0"><div>Kupuje se samo u radnji<small>' + esc(storeName(it.store)) + ' nema online prodaju. Cena je sa njihovog sajta, a da li ima tvoje veličine proveri u radnji.</small></div></div>' : '') + cta + why +
      (!gone && storeAge(it.store) > 20 * 3600e3 ? '<div class="row warn"><div>Stari podaci<small>ovu radnju smo poslednji put uspešno pročitali ' + ago(stUpd(it.store)) + ' · cena i veličine su možda drugačije</small></div></div>' : '') +
      (jr().q[it.id] ? askRow(it.id) : '') +
      (!gone && S.watch[it.id] ? pushAsk() : '') +
      (!gone && S.watch[it.id] && it.price <= S.watch[it.id] ? '<div class="row ask"><div>Cilj dostignut<small>cena je stigla do ' + rsd(S.watch[it.id]) + ' RSD koje si postavio</small></div><button class="btn sm" data-act="share" data-id="' + esc(it.id) + '">PODELI ULOV</button></div>' : '') +
      (gone ? '' : '<div class="row"><label for="tgt">Prati cenu<small>kad padne na ovu cenu ili niže, ' + tellWhere() + '</small></label><input id="tgt" inputmode="numeric" placeholder="RSD" data-id="' + esc(it.id) + '" value="' + esc(S.watch[it.id] || '') + '"></div>' +
      '<div class="pick tq">' + [10, 20, 30].map(function (pc) { var v = tgtFor(it, pc), on = S.watch[it.id] === v; return '<button class="sz' + (on ? ' on' : '') + '" data-act="tq" data-id="' + esc(it.id) + '|' + pc + '" aria-pressed="' + on + '"><span>−' + pc + '% · ' + rsd(v) + '</span></button>'; }).join('') + '</div>') +
      '<div class="three four"><button class="btn' + (S.saved[it.id] ? ' on' : '') + '" data-act="save" data-id="' + esc(it.id) + '">' + HEART + (S.saved[it.id] ? 'SAČUVANO' : 'SAČUVAJ') + '</button><button class="btn" data-act="share" data-id="' + esc(it.id) + '">' + SHARE + 'PODELI</button>' +
      (gone ? '' : '<button class="btn tlk' + ((P.lk || {})[it.id] && P.lk[it.id].v > 0 ? ' on' : '') + '" data-act="like" data-id="' + esc(it.id) + '" aria-pressed="' + !!((P.lk || {})[it.id] && P.lk[it.id].v > 0) + '">' + THUMB + 'SVIĐA MI SE</button>') +
      '<button class="btn tdl" data-act="hide" data-id="' + esc(it.id) + '" data-back="1">' + XICON + 'NIJE ZA MENE</button></div>' +
      (gone ? '' : '<p class="mute fine tastefine">Ocene uče ULOV šta da ti predloži. „Nije za mene“ sklanja artikal iz lista.</p>') +
      (P.done ? '' : '<div class="row"><div>Šta je ULOV<small>pregled sniženja u radnjama u Srbiji koji pokazuje samo ono što ima u tvojoj veličini; kupuje se u radnji, ne ovde</small></div><a class="btn sm" href="#">POGLEDAJ SVE</a></div>') +
      '<p class="mute fine">' + (gone ? 'Ovaj artikal više ne nalazimo među sniženjima radnje, pa ne znamo sadašnju cenu ni veličine.' : 'Cena i veličine su pročitane sa sajta radnje ' + ago(stUpd(it.store)) + ' i mogu da se promene. Pre kupovine proveri ih u radnji.') + ' ULOV nije povezan sa radnjom ' + esc(storeName(it.store)) + '. <a href="#about">Više o ULOV-u</a></p>' +
      (gone ? '' : elsewhereHtml(it) + details(it) + priceHist(it)) + '</div>' + (function () { var sm = ''; try { sm = similar(it); } catch (e) {} return sm ? '<div class="simwide">' + sm + '</div>' : ''; })() + '</div>';
  }
  // artikal nije slepa ulica: cetiri slicna (ista vrsta, tvoj broj, sto bliza cena, prednost istom brendu)
  function similar(it) {
    var seen = {}, sc = function (x) { return (x.brand && x.brand === it.brand ? 1 : 0) + (x.ulov ? .5 : 0) - Math.abs(x.price - it.price) / Math.max(1, it.price); };
    var arr = visible(true).filter(function (x) { return x.id !== it.id && x.cat === it.cat && x.profile === it.profile && x.name !== it.name; }).sort(function (a, b) { return sc(b) - sc(a); })
      .filter(function (x) { if (seen[x.name]) return false; seen[x.name] = 1; return true; }).slice(0, 4);
    return arr.length === 4 ? '<div class="grp">SLIČNO U TVOJOJ VELIČINI</div><div class="grid sim">' + arr.map(function (x) { return card(x, true); }).join('') + '</div><a class="btn simall" href="#c-' + esc(it.cat) + '">SVE IZ KATEGORIJE ' + esc(catLabel(it).toUpperCase()) + ' →</a>' : '';
  }
  // mala traka na pocetnoj koja vodi u igru
  function gstrip() {
    var m = null; try { m = JSON.parse(localStorage.getItem('ulov.m3') || 'null'); } catch (e) {}
    var lvl = m && m.lvl ? m.lvl : 1, st = 0, k; if (m && m.stars) for (k in m.stars) st += m.stars[k];
    return '<a class="gstrip" href="#game"><span class="gsav">' + avatar('lisica', 44) + avatar('sova', 44) + avatar('zec', 44) + '</span><span class="gstx"><b>ČOPOR · NIVO ' + lvl + '</b><small>' + (st ? st + ' ' + zvW(st) + ' · nastavi' : 'spoji tri iste') + '</small></span><span class="pill">IGRAJ</span></a>';
  }
  // stanje citanja po radnjama: kad je koja poslednji put procitana i da li su podaci svezi
  function status() {
    var ids = Object.keys(S.data.stores), now = Date.now(), bad = 0;
    var rows = ids.map(function (id) {
      var st = S.data.stores[id], age = now - (st.updated || 0), old = st.stale || st.blocked || age > 20 * 3600e3, n = (st.counts.m || 0) + (st.counts.z || 0); if (old) bad++;
      var tag = st.blocked ? 'BLOKIRANO' : old ? 'STARI PODACI' : 'SVEŽE';
      return '<div class="row strow"><div style="min-width:0"><span class="clip">' + esc(st.name) + '</span><small>' + art(n) + (st.counts.m != null && st.counts.z != null ? ' · m ' + rsd(st.counts.m) + ' · ž ' + rsd(st.counts.z) : '') + (st.inStore ? ' · samo u radnji' : '') + '</small></div><div class="stend"><b>' + ago(st.updated) + '</b><span class="wtag' + (old ? ' warn' : '') + '">' + tag + '</span></div></div>';
    }).join('');
    var tot = 0; ids.forEach(function (id) { var c = S.data.stores[id].counts; tot += (c.m || 0) + (c.z || 0); });
    return top('STANJE RADNJI', 'provera ide tri puta dnevno', 'settings') +
      '<div class="sum3"><div><small>RADNJI</small><b>' + ids.length + '</b></div><div><small>ZASTARELO</small><b>' + bad + '</b></div><div class="on"><small>ARTIKALA</small><b>' + rsd(tot) + '</b></div></div>' +
      '<div class="list">' + rows + '</div><p class="mute" style="font-size:12px">Ako radnja odbije čitanje, u aplikaciji ostaju poslednji dobri podaci i ovde piše da su stari.</p>';
  }
  // o aplikaciji: sta radi, odakle su podaci, sta cuva o korisniku i kako se to brise
  // strana za radnje: sta citamo, sta ne diramo, sta radnja dobija i kako se iskljucuje
  function partners() {
    var sec = function (t, rows) { return '<div class="grp">' + t + '</div><div class="list">' + rows.map(function (r) { return '<div class="row arow"><div>' + r[0] + '<small>' + r[1] + '</small></div></div>'; }).join('') + '</div>'; };
    var n = Object.keys(S.data.stores).length;
    return top('ZA RADNJE', 'kako ULOV radi sa vašom ponudom').replace('<a class="b" ', '<a class="b" data-act="navback" ') + '<div class="cols ab"><div>' +
      sec('ŠTA ULOV RADI', [
        ['Šalje vam kupca', 'Svaki artikal vodi pravo na stranu tog artikla na vašem sajtu. Kupovina, cena i uslovi su vaši; ULOV ništa ne prodaje i ništa ne naplaćuje kupcu.'],
        ['Prikazuje samo ono što kupac može da obuče', 'Kupac unese svoje veličine i vidi samo vaša sniženja koja postoje u njegovom broju. Zato na vaš sajt stiže neko ko već zna šta hoće.'],
        ['Vidi se u vašoj analitici', 'Svaki link nosi oznaku utm_source=ulov, pa posete sa ULOV-a vidite odvojeno od ostalih.']]) +
      sec('ŠTA ČITAMO, A ŠTA NE', [
        ['Čitamo', 'Liste sniženja koje vaš sajt prikazuje svakom posetiocu, kao stranu ili kao podatke iz kojih sajt tu stranu pravi: naziv, cenu, staru cenu, dostupne veličine, adresu slike i link. Tri puta dnevno, uz poštovanje pravila iz robots.txt i pauze koju sajt traži.'],
        ['Ne čitamo', 'Strane pojedinačnih artikala, opise, recenzije, korpu ni bilo šta iza prijave. Zaštitu od robota ne zaobilazimo: ako nas sajt odbije, prestajemo.'],
        ['Slike', 'Ne čuvamo ih i ne menjamo ih. Pregledač kupca ih učitava direktno sa vašeg servera, u manjoj veličini kad je sajt nudi.'],
        ['Vaše ime i znak', 'Ime radnje stoji samo da se zna odakle je ponuda. Uz svaki artikal piše da ULOV nije povezan sa radnjom.']]) +
      '</div><div>' +
      sec('VAŠA KONTROLA', [
        ['Isključenje jednim mejlom', 'Javite se i vaša radnja nestaje iz čitanja i iz prikaza istog dana, bez pitanja.'],
        ['Bolji izvor', 'Ako imate feed proizvoda ili partnerski program, prelazimo na njega i prestajemo da čitamo sajt.'],
        ['Ispravka greške', 'Pogrešnu cenu ili veličinu koju prijavite ispravljamo u roku od jednog dana. Uz svaku cenu piše kada je pročitana.'],
        ['Izveštaj', 'Na zahtev šaljemo broj poseta koje smo vam poslali u poslednjih 30 dana. Brojimo samo zbir po radnji, bez podataka o kupcima.']]) +
      sec('PRAVILA PRIKAZA', [
        ['Mesto u listi se ne kupuje', 'Redosled i oznaka „dobar ulov" računaju se istim pravilom za sve radnje: popust od bar 50% i cena niska u odnosu na slične artikle. To je procena ULOV-a, ne preporuka radnje.'],
        ['Trenutno u pregledu', n + ' radnji · stanje čitanja po radnji je javno: <a href="#status">stanje radnji</a>']]) +
      sec('KONTAKT', [
        ['Pišite nam', '<a href="https://github.com/adfiness/ulov/issues" target="_blank" rel="noopener">stranica projekta na GitHub-u</a> · adresa za mejl stiže pre javnog puštanja']]) +
      '</div></div>';
  }
  function about() {
    var sec = function (t, rows) { return '<div class="grp">' + t + '</div><div class="list">' + rows.map(function (r) { return '<div class="row arow"><div>' + r[0] + '<small>' + r[1] + '</small></div></div>'; }).join('') + '</div>'; };
    return top('O ULOV-U', 'šta radi, odakle su podaci, privatnost').replace('<a class="b" ', '<a class="b" data-act="navback" ') + '<div class="cols ab"><div>' +
      sec('ŠTA JE ULOV', [
        ['Pregled sniženja u tvojoj veličini', 'ULOV čita javno istaknute cene na sajtovima radnji i prikazuje ono što postoji u broju koji si izabrao.'],
        ['Nismo radnja', 'Ništa ne prodajemo i ne naplaćujemo. Kupuješ na sajtu radnje ili u radnji, po njihovim uslovima.'],
        ['Nismo povezani sa radnjama', 'Nazivi radnji i brendova pripadaju njihovim vlasnicima i navedeni su samo da se zna odakle je ponuda.']]) +
      sec('CENE I PODACI', [
        ['Cene mogu da zastare', 'Provera ide tri puta dnevno. Između dve provere cena ili veličina mogu da se promene; merodavno je ono što piše u radnji.'],
        ['Ocena „dobar ulov"', 'Isto pravilo za sve radnje: popust od bar 50% i cena niska u odnosu na slične artikle u istoj radnji, ili velika ušteda u dinarima. Staru cenu navodi radnja. To je naša procena, ne preporuka radnje.'],
        ['Slike i linkovi', 'Slike se prikazuju direktno sa sajta radnje, a link vodi na stranu artikla u toj radnji.'],
        ['Radnja želi da je uklonimo', 'Javi se preko kontakta ispod i uklanjamo je iz pregleda istog dana. <a href="#partners">Sve za radnje</a>']]) +
      '</div><div>' +
      sec('PRIVATNOST', [
        ['Bez naloga', 'Veličine, sačuvano i praćenje ostaju samo na tvom uređaju. Nema kolačića za praćenje ni analitike.'],
        ['Sa nalogom', 'Čuvamo mejl, nadimak, izabrani avatar, veličine, sačuvane artikle, praćenje, poene i rezultat igre, da bi bili isti na svim tvojim uređajima.'],
        ['Rang lista je javna', 'Nadimak, avatar i rezultat igre vide i drugi. Nemoj da koristiš pravo ime ako to ne želiš.'],
        ['Obaveštenja', 'Stižu samo ako ih sam uključiš u podešavanjima i tamo se isključuju.'],
        ['Gde su podaci', 'Nalozi su kod servisa Supabase na serverima u Evropskoj uniji, a sajt je na GitHub Pages.'],
        ['Brisanje', 'Nalog i sve što je uz njega brišeš sam u Profil → Nalog → Obriši nalog. Podatke na uređaju brišeš brisanjem podataka sajta u pregledaču.']]) +
      sec('KONTAKT', [
        ['Pitanja, primedbe, zahtevi', '<a href="https://github.com/adfiness/ulov/issues" target="_blank" rel="noopener">stranica projekta na GitHub-u</a>'],
        ['Verzija u pripremi', 'ULOV je u probnoj fazi. Puna politika privatnosti i uslovi korišćenja stižu pre javnog puštanja.']]) +
      '</div></div>';
  }
  function outUrl(u) { try { var x = new URL(u); if (!x.searchParams.has('utm_source')) { x.searchParams.set('utm_source', 'ulov'); x.searchParams.set('utm_medium', 'referral'); } return x.toString(); } catch (e) { return u; } }
  function saved() {
    var arr = Object.keys(S.saved).map(byId).filter(Boolean);
    var sv = 0, mx = 0, goneN = 0; arr.forEach(function (it) { if (isGone(it)) { goneN++; return; } sv += Math.max(0, (it.old || it.price) - it.price); mx = Math.max(mx, it.off || 0); });
    arr.sort(function (a, b) { return (isGone(a) ? 1 : 0) - (isGone(b) ? 1 : 0); });
    var sum = arr.length ? '<div class="sum3"><div><small>' + (goneN ? 'NA SNIŽENJU' : 'ARTIKALA') + '</small><b>' + (arr.length - goneN) + (goneN ? '<em> / ' + arr.length + '</em>' : '') + '</b></div><div><small>POPUST DO</small><b>−' + mx + '%</b></div><div class="on"><small>SNIŽENO RSD</small><b>' + rsd(sv) + '</b></div></div>' : '';
    if (arr.length) return top('SAČUVANO', art(arr.length)) + nudge() + sum + '<button class="btn" style="width:100%;margin:0 0 12px" data-act="sharelist">PODELI LISTU ŽELJA</button>' + grid(arr, true);
    // prazno: odmah ponudi sta da sacuva (cetiri najjaca ulova u njegovoj velicini), srce radi na licu mesta
    var seen = {}, sug = visible(true).filter(function (it) { if (!it.ulov || it.group === 'none' || seen[it.name] || seen['s:' + it.store]) return false; seen[it.name] = 1; seen['s:' + it.store] = 1; return true; }).slice(0, 4);
    return top('SAČUVANO', 'ovde stoji sve što označiš srcem') + nudge() + empty('JOŠ NIŠTA', 'Tapni srce na artiklu i on ostaje ovde. Kad mu padne cena, to ' + tellWhere() + ', a svaki sačuvan ulazi u tvoj dnevnik lova.', '<a class="btn" href="#new">NOVO</a><a class="btn" href="#best">NAJJAČI ULOV</a>') +
      (sug.length === 4 ? '<div class="sec"><h2>PROBAJ SA OVIM</h2><span class="mute">najjači ulov sada</span></div><div class="grid sug">' + sug.map(function (it) { return card(it, true); }).join('') + '</div>' : '');
  }
  function watch() { return watchTop() + watchRules() + watchLog(); }
  // gde korisnik vidi promenu: obavestenje na telefon pominjemo samo ako je ukljuceno na ovom uredjaju
  function tellWhere() { return PS ? 'javljamo na telefon' : 'vidiš na vrhu početne'; }
  function pushAsk() {   // ko prati cenu a nema ukljucena obavestenja: jedan red koji vodi pravo na prekidac
    if (PS) return '';
    return '<a class="row pask" href="#settings" data-act="toobv"><div>Hoćeš poruku na telefon?<small>' + (A.user ? 'javimo ti čim cena padne, da ne moraš da proveravaš' : 'treba nalog · javimo ti čim cena padne') + '</small></div><span class="pill">UKLJUČI</span></a>';
  }
  function tgtFor(it, pct) { return Math.max(10, Math.round(it.price * (1 - pct / 100) / 10) * 10); }
  // zapis: svaki put kad artikal prvi put stigne do cilja ili dobije tvoju velicinu (ostaje i kad artikal nestane)
  function wlogNote(al) {
    var log = store.get('wlog', []), ch = false;
    al.forEach(function (a) {
      if (a.kind === 'pad') return;
      var k = a.it.id + '|' + a.kind + '|' + (a.kind === 'cilj' ? a.was : '');
      if (log.some(function (x) { return x.k === k; })) return;
      log.unshift({ k: k, n: String(a.it.name).slice(0, 80), s: a.it.store, p: a.it.price, t: a.kind === 'cilj' ? a.was : 0, d: Date.now() }); ch = true;
    });
    if (ch) store.set('wlog', log.slice(0, 20));
    return log;
  }
  function watchLog() {
    var log = store.get('wlog', []);
    var dt = function (t) { var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
    return (log.length ? '<div class="grp">ISTORIJA</div>' : '') + (log.length ? '<div class="list">' + log.slice(0, 8).map(function (x) {
      return '<div class="row"><div style="min-width:0"><span class="clip">' + esc(x.n) + '</span><small>' + esc(storeName(x.s)) + ' · ' + (x.t ? 'stiglo do cilja ' + rsd(x.t) + ' RSD' : 'stigla tvoja veličina') + ' · ' + rsd(x.p) + ' RSD</small></div><span class="mute wdt">' + dt(x.d) + '</span></div>';
    }).join('') + '</div>' : '');
  }
  function watchSuggest(n) {
    var arr = Object.keys(S.saved).map(byId).filter(function (it) { return it && !S.watch[it.id]; });
    var from = arr.length ? 'iz sačuvanog' : 'najjači ulov sada';
    if (!arr.length) arr = visible(true).filter(function (it) { return it.ulov && !S.watch[it.id]; }).sort(function (a, b) { return b.score - a.score; });
    arr = arr.slice(0, n); if (!arr.length) return '';
    return '<div class="grp">PREDLOZI · ' + from + '</div><div class="list">' + arr.map(function (it) {
      var t = tgtFor(it, 10);
      return '<div class="row"><a href="#i-' + encodeURIComponent(it.id) + '" style="flex:1;min-width:0;color:inherit"><span class="wrapn">' + esc(it.name) + '</span><small>' + esc(storeName(it.store)) + ' · sada ' + rsd(it.price) + ' · cilj ' + rsd(t) + ' RSD</small></a><button class="btn sm" data-act="tq" data-id="' + esc(it.id) + '|10">PRATI</button></div>';
    }).join('') + '</div>';
  }
  function watchTop() {
    var ids = Object.keys(S.watch), al = alerts(), fresh = fold(visible(true).filter(isNew)).length;   // isti broj kao na listi NOVO (boje istog modela su jedna kartica)
    var h = top('PRAĆENJE', 'obaveštenja i ciljne cene');
    wlogNote(al);
    var nT = ids.length + Object.keys(P.sw || {}).length, nHit = al.filter(function (a) { return a.kind !== 'pad'; }).length, nPad = al.filter(function (a) { return a.kind === 'pad'; }).length;
    h += '<div class="sum3"><div><small>PRATIŠ</small><b>' + nT + '</b></div><div' + (nHit ? ' class="on"' : '') + '><small>NA CILJU</small><b>' + nHit + '</b></div><div><small>POJEFTINILO</small><b>' + nPad + '</b></div></div>';
    if (nT) h += pushAsk();
    h += '<div class="cols wt"><div><div class="grp" style="margin-top:0">OBAVEŠTENJA</div>';
    if (!al.length && !fresh) h += '<a class="row" href="#best"><div>Nema novosti<small>ovde stižu dostignute ciljne cene i pojeftinjenja sačuvanih artikala</small></div><span class="pill">NAJJAČI ULOV</span></a>';
    if (fresh) h += '<a class="row" href="#new"><div>' + fresh + ' ' + (fresh % 10 === 1 && fresh % 100 !== 11 ? 'novo sniženje' : fresh % 10 > 1 && fresh % 10 < 5 && (fresh % 100 < 12 || fresh % 100 > 14) ? 'nova sniženja' : 'novih sniženja') + ' u tvojoj veličini<small>' + (S.prevVisit ? 'od tvoje poslednje posete' : 'u poslednja 24 sata') + '</small></div><span class="pill">VIDI</span></a>';
    al.forEach(function (a) {
      h += wcard(a.it, a.kind === 'cilj' ? 'CILJ DOSTIGNUT' : a.kind === 'vel' ? 'IMA TVOJU VELIČINU' : 'POJEFTINILO', a.kind === 'cilj' ? 'tvoj cilj' : a.kind === 'vel' ? 'sada' : 'bilo', a.was, 100);
    });
    h += '</div><div><div class="grp" style="margin-top:0">CILJNE CENE</div>';
    if (!ids.length) return h + '<div class="row"><div>Još ništa ne pratiš<small>otvori artikal i izaberi −10%, −20% ili −30%, ili tapni PRATI na predlogu ispod</small></div></div>' + watchSuggest(4) + '</div></div>';
    return h + ids.map(function (id) {
      var it = byId(id), t = S.watch[id]; if (it) wnKeep(it); if (!it || isGone(it)) return goneRow(id, 'cilj ' + rsd(t) + ' RSD', 'unwatch');
      var hit = it.price <= t, span = Math.max(1, (it.old || it.price) - t), pct = hit ? 100 : Math.max(4, Math.min(96, Math.round(100 * ((it.old || it.price) - it.price) / span)));
      return wcard(it, hit ? 'CILJ DOSTIGNUT' : 'JOŠ ' + rsd(it.price - t) + ' RSD', 'cilj', t, pct, !hit);
    }).join('') + (ids.length < 3 ? watchSuggest(3) : '') + '</div></div>';
  }
  function wnKeep(it) { if (!it || !it.name) return; var m = store.get('wn', {}); if (m[it.id] && m[it.id].n === it.name) return; m[it.id] = { n: it.name, s: it.store }; var k = Object.keys(m); if (k.length > 80) delete m[k[0]]; store.set('wn', m); }
  function goneRow(id, sub, act) { var w = store.get('wn', {})[id]; return '<div class="row"><div style="min-width:0"><span class="clip">' + (w ? esc(w.n) : 'Artikal') + '</span><small>više nije na sniženju' + (w ? ' · ' + esc(storeName(w.s)) : '') + ' · ' + sub + '</small></div><button class="btn sm" data-act="' + act + '" data-id="' + esc(id) + '">UKLONI</button></div>'; }
  function watchRules() {
    var rules = P.rules || [], cb = {}, cc = {};
    S.data.items.forEach(function (it) { if (!inView(it.profile)) return; if (it.brand) cb[it.brand] = (cb[it.brand] || 0) + 1; cc[it.cat] = (cc[it.cat] || 0) + 1; });
    var brands = Object.keys(cb).filter(function (b) { return cb[b] >= 3; }).sort().map(function (b) { return [b, b]; });
    var cats = UCATS.filter(function (u) { return cc[u[0]]; }).map(function (u) { return [u[0], u[1]]; });
    var sel = function (key, label, opts) { return '<label class="fsel' + (R[key] ? ' on' : '') + '"><span>' + label + '</span><select data-r="' + key + '" aria-label="' + label + '"><option value="">sve</option>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(R[key]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; };
    var sw = Object.keys(P.sw || {}).map(function (id) { return byId(id) || { id: id, gone: 1 }; });
    var caps = { obuca: 5000, jakne: 8000, majice: 2000, farmerke: 3000, duksevi: 3000, dzemperi: 3000, pantalone: 3000, haljine: 3000 };
    var pre = Object.keys(caps).filter(function (c) { return cc[c] && UC[c]; }).map(function (c) { return { b: '', c: c, m: caps[c] }; })
      .filter(function (r) { return !rules.some(function (x) { return x.b === r.b && x.c === r.c && (x.m || 0) === r.m; }); }).slice(0, 4);
    var h = '<div class="cols wr"><div>' + (pre.length ? '<div class="grp">BRZA PRAVILA · jedan tap</div><div class="pick stg pre">' + pre.map(function (r) { return '<button class="sz" data-act="rulepre" data-id="' + r.c + '|' + r.m + '" aria-label="Dodaj pravilo ' + esc(ruleLabel(r)) + '"><span>' + esc(UC[r.c].label.split(/ i |,/)[0]) + '</span><small>do ' + rsd(r.m) + ' RSD</small></button>'; }).join('') + '</div>' : '') +
      '<div class="grp">PRATI BREND ILI KATEGORIJU</div><div class="fbar rbar">' + sel('b', 'BREND', brands) + sel('c', 'KATEGORIJA', cats) + sel('m', 'CENA DO', [[1000, '1 000 RSD'], [2000, '2 000 RSD'], [3000, '3 000 RSD'], [5000, '5 000 RSD'], [8000, '8 000 RSD'], [12000, '12 000 RSD']]) +
      '<button class="btn on" data-act="ruleadd"' + (R.b || R.c ? '' : ' disabled') + '>DODAJ</button></div>';
    if (!rules.length) h += '<div class="row"><div>Još nema pravila<small>izaberi brend ili kategoriju · kad stigne nešto novo u tvojoj veličini, ' + tellWhere() + '</small></div></div>';
    else h += '<div class="list">' + rules.map(function (r, k) { var n = fold(ruleItems(r)).length; return '<div class="row"><a href="#r-' + k + '" style="flex:1;min-width:0;color:inherit"><span class="clip">' + esc(ruleLabel(r)) + '</span><small>' + art(n) + ' sada u tvojoj veličini</small></a><button class="btn sm" data-act="ruledel" data-id="' + k + '">UKLONI</button></div>'; }).join('') + '</div>';
    h += '</div><div>' + (sw.length ? '<div class="grp">ČEKAM VELIČINU</div>' : '');
    if (sw.length) h += '<div class="list">' + sw.map(function (it) { if (it.gone) return goneRow(it.id, 'čekao si veličinu', 'szwatch'); wnKeep(it); var ms = mySizes(it), has = ms && ms.length; return '<div class="row"><a href="#i-' + encodeURIComponent(it.id) + '" style="flex:1;min-width:0;color:inherit"><span class="clip">' + esc(it.name) + '</span><small>' + esc(storeName(it.store)) + ' · ' + (has ? 'IMA tvoju veličinu' : 'još je nema') + '</small></a><button class="btn sm" data-act="szwatch" data-id="' + esc(it.id) + '">UKLONI</button></div>'; }).join('') + '</div>';
    return h + '</div></div>';
  }
  // lista zelja primljena linkom: prikazuje tudje sacuvane artikle, bez naloga
  var WG = {};
  function wish(code) {
    var parts = code.split(';'), meta = {}; code = parts[0]; parts.slice(1).forEach(function (x) { var i = x.indexOf('='); if (i > 0) meta[x.slice(0, i)] = x.slice(i + 1).slice(0, 60); });
    var dot = code.indexOf('.'), g = code.slice(0, dot), ids = code.slice(dot + 1).split(',').filter(Boolean).slice(0, 60);
    (g === 'b' ? ['m', 'z'] : [g === 'z' ? 'z' : 'm']).forEach(function (x) { if (!WG[x]) { WG[x] = 1; loadGender(x).then(function () { if (location.hash.indexOf('#w=') === 0) rerender(); }); } });
    var arr = ids.map(liveById).filter(Boolean), gone = ids.length - arr.length;
    return top(meta.n ? 'ŽELJE: ' + meta.n.toUpperCase() : 'LISTA ŽELJA', art(arr.length) + ' · poslato linkom') +
      (meta.s ? '<div class="row wsz"><div>' + (meta.n ? esc(meta.n) + ' nosi' : 'Veličine') + '<small>da pogodiš broj ako kupuješ poklon</small></div><b>' + esc(meta.s) + '</b></div>' : '') +
      (P.done ? '' : '<div class="row"><div>Šta je ULOV<small>pregled sniženja u radnjama u Srbiji koji pokazuje samo ono što ima u tvojoj veličini; kupuje se u radnji, ne ovde</small></div></div>') +
      (arr.length ? grid(arr, true) : S.loading ? skel(4) : empty('PRAZNO', 'Artikli sa ove liste više nisu na sniženju.', '<a class="btn" href="#best">NAJJAČI ULOV</a><a class="btn" href="#new">NOVO</a>')) +
      (gone && arr.length ? '<p class="mute" style="font-size:12px;margin:14px 0 0">Još ' + gone + ' sa liste više nije na sniženju.</p>' : '') +
      (arr.length ? '<button class="cta" style="width:100%;border:0" data-act="wishsave" data-id="' + esc(ids.join(',')) + '">SAČUVAJ SVE KOD SEBE</button>' : '') +
      (P.done ? '' : '<a class="btn" style="display:flex;align-items:center;justify-content:center;margin-top:8px" href="#">NAPRAVI SVOJ ULOV →</a>');
  }
  // kartica u pracenju: slika, radnja, cena, cilj i koliko je cena presla puta od stare cene do cilja
  function wcard(it, tag, lbl, val, pct, wait) {
    return '<a class="wrow" href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + '</div><div class="in"><small class="wst">' + esc((S.data.stores[it.store] || {}).name || '') + '</small><b>' + esc(it.name) + '</b>' +
      '<div class="wpr"><span>' + rsd(it.price) + '<em> RSD</em></span><i>' + lbl + ' ' + rsd(val) + '</i></div>' +
      '<div class="ometer"><i style="width:' + pct + '%"></i></div><span class="wtag' + (wait ? ' wait' : '') + '">' + tag + '</span></div></a>';
  }
  function myStores() { return Object.keys(S.data.stores).filter(function (id) { return views().some(function (v) { return S.data.stores[id].profiles.indexOf(v) >= 0; }); }); }
  function storeCats(id) {
    var cn = {}; S.data.items.forEach(function (it) { if (inView(it.profile) && it.store === id) cn[it.cat] = (cn[it.cat] || 0) + 1; });
    return UCATS.filter(function (u) { return cn[u[0]]; }).map(function (u) { return { id: u[0], label: u[1], n: cn[u[0]] }; });
  }
  function storeDetail(id, cls) {
    var cats = storeCats(id), off = P.scOff[id] || {}, dis = !!P.storesOff[id];
    var h = '<div class="sdet ' + cls + '"><div class="grp" style="margin-top:0">KATEGORIJE U RADNJI ' + esc(storeName(id).toUpperCase()) + '</div>';
    if (dis) return h + '<div class="row"><div>Radnja je isključena<small>uključi je da biraš kategorije</small></div></div></div>';
    if (!cats.length) return h + '<div class="row"><div>Nema artikala<small>za ovaj profil trenutno nema ponude</small></div></div></div>';
    h += '<div class="catpick">' + cats.map(function (c) {
      var on = !off[c.id];
      return '<button class="cp' + (on ? ' on' : '') + '" data-act="sctog" data-id="' + esc(id) + '|' + c.id + '" aria-pressed="' + on + '"><span>' + esc(c.label) + '</span><small>' + c.n + '</small></button>';
    }).join('') + '</div><div class="two" style="margin-top:8px"><button class="btn" data-act="scall" data-id="' + esc(id) + '">UKLJUČI SVE</button><button class="btn" data-act="scnone" data-id="' + esc(id) + '">ISKLJUČI SVE</button></div></div>';
    return h;
  }
  function stores() {
    var ids = myStores(), rep = S.data.stores;
    if (!S.selStore || ids.indexOf(S.selStore) < 0) S.selStore = ids[0];
    var nOn = ids.filter(function (id) { return !P.storesOff[id]; }).length;
    var h = top('MOJE RADNJE', 'pratiš ' + nOn + ' od ' + ids.length + ' · izaberi radnje i kategorije u svakoj', 'settings');
    h += '<div class="cols st"><div><div class="grp" style="margin-top:0">RADNJE</div><div class="two" style="margin:8px 0"><button class="btn" data-act="storeall">UKLJUČI SVE</button><button class="btn" data-act="storenone">ISKLJUČI SVE</button></div><div class="list">' + ids.map(function (id) {
      var r = rep[id] || {}, n = views().reduce(function (a, v) { return a + ((r.counts || {})[v] || 0); }, 0), offN = Object.keys(P.scOff[id] || {}).length, sel = S.selStore === id;
      return '<div class="row srow' + (sel ? ' sel' : '') + '"><button class="spick" data-act="storesel" data-id="' + esc(id) + '" aria-expanded="' + sel + '"><b>' + esc(storeName(id)) + '</b><small>' +
        (r.blocked ? 'provera nije prošla, stari podaci' : r.stale ? 'provera nije uspela, stari podaci' : art(n) + (r.inStore ? ' · samo u radnji' : '')) + (offN ? ' · ' + offN + ' kat. isključeno' : '') + '</small></button>' + tog(!P.storesOff[id], 'storetog', id, 'Prati radnju ' + storeName(id)) + '</div>' +
        (sel ? storeDetail(id, 'm') : '');
    }).join('') + '</div>';
    if (false && (S.data.planned || []).length) h += '<div class="grp">USKORO</div><div class="list">' + S.data.planned.map(function (p) { return '<div class="row"><div>' + esc(p.name) + '<small>u pripremi</small></div><span class="mute" style="font-size:12px;font-weight:700">USKORO</span></div>'; }).join('') + '</div>';
    h += '</div><div>' + (S.selStore ? storeDetail(S.selStore, 'd') : '') + '<p class="mute" style="font-size:12px;margin:14px 0 0">Kategorija isključena ovde nestaje samo iz te radnje. Da je sakriješ svuda, koristi KATEGORIJE u podešavanjima.</p></div></div>';
    return h;
  }
  function tog(on, act, id, label) { return '<button class="tg' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + esc(id) + '" role="switch" aria-label="' + esc(label || '') + '" aria-checked="' + (on ? 'true' : 'false') + '"><i></i></button>'; }
  function settings() {
    var rep = S.data.stores, nHidden = Object.keys(S.hidden).length;
    var h = top('PODEŠAVANJA', '', 'account') + '<div class="cols set"><div><div class="grp" style="margin-top:0">ZA KOGA</div>' + genderPicker() + '<div class="grp">MOJE VELIČINE</div><p class="mute" style="font-size:12px;margin:0">Više veličina odjednom je u redu. Prazna grupa znači: prikaži sve.</p>' + sizePicker();
    var cn = {};
    S.data.items.forEach(function (it) { if (inView(it.profile) && !P.storesOff[it.store]) cn[it.cat] = (cn[it.cat] || 0) + 1; });
    var catsHtml = '<div class="grp">KATEGORIJE</div><p class="mute" style="font-size:12px;margin:0">Isključi ono što ne želiš da gledaš.</p><div class="catpick">' + UCATS.filter(function (u) { return cn[u[0]]; }).map(function (u) {
      var on = !P.catsOff[u[0]];
      return '<button class="cp' + (on ? ' on' : '') + '" data-act="cattog" data-id="' + u[0] + '" aria-pressed="' + on + '"><span>' + esc(u[1]) + '</span><small>' + cn[u[0]] + '</small></button>';
    }).join('') + '</div>';
    var stanjeHtml = '<div class="grp">STANJE</div><div class="list"><a class="row" href="#status"><div>Poslednja provera cena<small>ide tri puta dnevno · vidi stanje po radnjama</small></div><b>' + ago(S.data.updated) + '</b></a>' +
      '</div>';
    var nf = isObj(P.nf) ? P.nf : {};
    var obvHtml = '<div class="grp" id="obv">OBAVEŠTENJA</div><div class="list">' + pushRow() + (!PK ? '<div class="row"><div>Vrste obaveštenja<small>cene koje pratiš, novo u tvojoj veličini i nedeljni pregled · izbor stiže kad obaveštenja budu uključena; do tada su novosti u PRAĆENJU</small></div></div>' :
      '<div class="row"><div>Cene koje pratim<small>dostignuta ciljna cena, pojeftinjenje sačuvanog, stigla veličina</small></div>' + tog(nf.cena !== false, 'nftog', 'cena', 'Cene koje pratim') + '</div>' +
      '<div class="row"><div>Novo u mojoj veličini<small>nova sniženja i artikli po tvojim pravilima</small></div>' + tog(nf.novo !== false, 'nftog', 'novo', 'Novo u mojoj veličini') + '</div>' +
      '<div class="row"><div>Nedeljni pregled<small>jednom nedeljno najjači ulovi u tvojoj veličini</small></div>' + tog(P.weekly !== false, 'weekly', '', 'Nedeljni pregled') + '</div>') +
      '<div class="row arow"><div>Kada stižu<small>najviše dva dnevno, između 8 i 22 časa · u aplikaciji sve vidiš i bez njih, u PRAĆENJU</small></div></div></div>';
    h += '<div class="grp">PRIKAZ</div><div class="list"><div class="row"><div>Najmanji popust<small>sakrij sve ispod ovog procenta</small></div><div class="pick" style="margin:0">' +
      [0, 20, 30, 40, 50].map(function (v) { return '<button class="sz' + (P.minOff === v ? ' on' : '') + '" data-act="minoff" data-id="' + v + '">' + (v ? v + '%' : 'sve') + '</button>'; }).join('') + '</div></div>' +
      '<div class="row"><div>Samo dobri ulovi<small>prikaži samo ono što je ocenjeno kao dobra kupovina</small></div>' + tog(P.onlyUlov, 'onlyulov', '', 'Samo dobri ulovi') + '</div>' +
      '<div class="row"><div>Sakriveni artikli<small>' + nHidden + ' sakriveno</small></div><button class="btn sm" data-act="unhide">VRATI SVE</button></div></div>' + stanjeHtml + obvHtml + '</div><div>';
    h += '<div class="grp" style="margin-top:0">NALOG</div><a class="me link" href="#account"><div class="mav">' + meAv(56) + '</div><div class="min"><b>' + esc(myNick()) + '</b><small>' + (A.user ? (myTitle() || rank().name) : 'nisi prijavljen') + '</small></div><span class="pill">PROFIL</span></a>';
    var sids = myStores(), sOn = sids.filter(function (id) { return !P.storesOff[id]; });
    h += '<div class="grp">RADNJE</div><div class="list"><a class="row" href="#stores"><div style="min-width:0">Moje radnje i kategorije<small>pratiš ' + sOn.length + ' od ' + sids.length + ' radnji</small></div><span class="pill">UREDI</span></a></div>';
    h += catsHtml;
    h += '<div class="grp">O APLIKACIJI</div><div class="list"><a class="row" href="#about"><div>O ULOV-u<small>odakle su podaci, privatnost, kontakt</small></div><span class="pill">OTVORI</span></a></div>';
    h += '<div class="grp">PRENOS PROFILA</div><div class="list"><div class="row"><div>Kopiraj profil<small>veličine, radnje, sačuvano i praćenje kao kod za drugi telefon</small></div><button class="btn sm" data-act="export">KOPIRAJ</button></div>' +
      '<div class="row"><div style="flex:1;min-width:0"><label for="imp">Učitaj profil</label><small>nalepi kod sa drugog uređaja</small><input id="imp" class="imp" placeholder="kod profila" autocomplete="off"></div><button class="btn sm" data-act="import">UČITAJ</button></div></div>';
    h += '</div></div>';
    return h;
  }

  /* ---------- ruter ---------- */
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enter() {
    if (REDUCED) return;
    $app.classList.remove('in'); void $app.offsetWidth; $app.classList.add('in');
    var n = $app.querySelector('.hero .n');
    if (n) {
      var target = parseInt(n.textContent, 10) || 0, t0 = performance.now();
      if (target > 0) (function step(t) { var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3); n.textContent = Math.round(target * e); if (k < 1) requestAnimationFrame(step); })(t0);
    }
  }
  // filteri, redosled i pretraga zive u adresi liste: prezive osvezavanje i mogu da se posalju ("#c-obuca?kind=cipele&max=5000")
  var QLIST = /^(|best|new|foryou|c-[a-z]+|r-\d+)$/, QH = null, FKEYS = ['kind', 'store', 'brand', 'size', 'max', 'off', 'ulov', 'fresh', 'gen'];
  function qsRead(raw) { var o = {}; raw.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i < 1) return; try { o[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) {} }); return o; }
  function qsApply(o) { var f = F0(); FKEYS.forEach(function (k) { if (o[k] == null) return; f[k] = (k === 'max' || k === 'off') ? Math.max(0, Math.min(k === 'off' ? 99 : 1000000, parseInt(o[k], 10) || 0)) : (k === 'ulov' || k === 'fresh') ? o[k] === '1' : k === 'gen' ? (o[k] === 'm' || o[k] === 'z' ? o[k] : '') : String(o[k]).slice(0, 60); }); F = f; if (o.sort && SORTS.some(function (x) { return x[0] === o.sort; })) S.sort = o.sort; if (o.q != null) S.q = String(o.q).slice(0, 80); }
  function qsMake(base) { var a = []; FKEYS.forEach(function (k) { if (F[k]) a.push(k + '=' + encodeURIComponent(F[k] === true ? 1 : F[k])); }); if (S.sort && S.sort !== 'score' && S.sort !== 'new') a.push('sort=' + S.sort); if (base === '' && qOn()) a.push('q=' + encodeURIComponent(S.q.trim())); else if (base === '') a = []; return a.join('&'); }
  var FBASE = null, CURH = '', TAPT = 0;
  function qsSync(base) { FBASE = base; var want = '#' + base, q = qsMake(base); if (q) want += '?' + q; if (want === '#') want = location.hash === '' ? '' : '#'; if (location.hash !== want && !(want === '#' && location.hash === '')) { try { history.replaceState(history.state, '', location.pathname + location.search + want); } catch (e) {} lastHash = location.hash; } QH = location.hash; }
  function route(animate) {
    var rawH = location.hash.replace(/^#/, ''), rq = rawH.indexOf('?'), listBase = null;
    if (rq >= 0 && QLIST.test(rawH.slice(0, rq))) { if (location.hash !== QH) qsApply(qsRead(rawH.slice(rq + 1))); rawH = rawH.slice(0, rq); }
    var h = rawH, tab = 'home', html; CURH = h.split('?')[0];
    try { h = decodeURIComponent(h); } catch (e0) { h = ''; }
    if (/^(access_token|error)=/.test(h)) { if (/^error=/.test(h)) { A.msg = 'Link iz mejla je istekao. Zatraži novi kod.'; h = 'account'; } else h = ''; }
    if (h.indexOf('p=') === 0 && PACK) { PACK.invite(h.slice(2)); location.replace('#pack'); return; }   // link poziva u copor
    document.body.classList.toggle('nonav', !P.done && h !== 'game' && h !== 'wardrobe' && h !== 'pack');   // ko dodje samo da igra ima navigaciju; ostali tabovi vode na prvi minut
    // igra, garderoba i copor rade i bez podesavanja (ko dodje samo da igra ne dobija zid velicina); podesavanje trazi tek lista snizenja
    if (!P.done && h !== 'account' && h !== 'about' && h !== 'partners' && h !== 'pack' && h !== 'game' && h !== 'wardrobe' && h.indexOf('w=') !== 0 && h.indexOf('i-') !== 0) { $app.innerHTML = setup(); $nav.innerHTML = ''; if (animate) enter(); return; }
    var al = alerts(); jrScan(al); dqGame();
    if (h.indexOf('i-') === 0) html = item(h.slice(2));
    else if (h.indexOf('c-') === 0) { var cid = h.slice(2), its = visible(true).filter(function (i) { return i.cat === cid; }); SZHINT = (cid === 'farmerke' || cid === 'pantalone') && lettersOnly(P.sizes.bottom); if (its.length && P.done) { var dqq = dq(); if (dqq.ids.indexOf('kat') >= 0 && !dqq.done.kat) { if (dqq.cats.indexOf(cid) < 0) dqq.cats.push(cid); if (dqq.cats.length >= 2) dqHit('kat'); else quiet('prefs', P); } } html = listing(its[0] ? catLabel(its[0]).toUpperCase() : cid.toUpperCase(), its); }
    else if (h === 'new') html = listing('NOVO', visible(true).filter(isNew));
    else if (h === 'best') html = listing('NAJJAČI ULOV', visible(true).filter(function (i) { return i.ulov; }));
    else if (h === 'foryou') { var fyl = recs(120); fyl._keep = true; html = fyl.length ? listing('ZA TEBE', fyl) : top('ZA TEBE', 'predlozi po tvom ukusu') + empty('JOŠ NEMA PREDLOGA', 'Otvori artikal i tapni „Sviđa mi se“ ili ga sačuvaj srcem. Posle dve ocene ovde stižu slični artikli u tvojoj veličini.', '<a class="btn" href="#best">NAJJAČI ULOV</a>'); }
    else if (h === 'saved') { tab = 'saved'; html = saved(); }
    else if (h === 'watch') { tab = 'watch'; html = watch(); alMark(al); if (al.length) dqHit('pad'); }
    else if (h === 'journal') { tab = 'settings'; var J0 = jr(); if (!J0.seen || J0.nw) { J0.seen = 1; delete J0.nw; delete J0.nwt; quiet('prefs', P); } html = journal(); dqHit('dnevnik'); }
    else if (h === 'settings') { tab = 'settings'; html = settings(); }
    else if (h === 'account') { tab = 'settings'; html = account(); }
    else if (h === 'stores') { tab = 'settings'; html = stores(); }
    else if (h === 'wardrobe') { tab = 'settings'; html = wardrobe(); }
    else if (h === 'pack') { tab = 'game'; html = PACK ? PACK.screen(packCtx()) : hub(); }
    else if (h === 'status') { tab = 'settings'; html = status(); }
    else if (h === 'about') { tab = 'settings'; html = about(); }
    else if (h === 'partners') { tab = 'settings'; html = partners(); }
    else if (h.indexOf('w=') === 0) html = wish(h.slice(2));
    else if (h.indexOf('r-') === 0) { var rr = (P.rules || [])[+h.slice(2)]; tab = 'watch'; html = rr ? listing(ruleLabel(rr).toUpperCase(), ruleItems(rr), 'watch') : watch(); }
    else if (h === 'game') { tab = 'game'; html = hub(); loadGameBoard(); if (A.user) push(); }
    else html = home();
    if (h === '' || h === 'best' || h === 'new') { try { localStorage.setItem('ulov.gift', new Date().toDateString()); } catch (e) {} }
    if (h === '' || h === 'game') { try { localStorage.setItem('ulov.pulse', JSON.stringify({ n: P.done ? fold(visible(true).filter(isNew)).length : 0, t: Date.now() })); } catch (e) {} }   // igra posle pobede pokaze koliko je novih snizenja
    if (h === 'best' || h === 'new') dqHit('vidi');
    if (h.indexOf('i-') === 0) { var dit = byId(h.slice(2)); if (dit && dit.off >= 50) dqHit('u50'); var as0 = store.get('alseen', {}), asc = false; al.forEach(function (a) { if (a.it.id === h.slice(2) && !as0[alKey(a)]) { as0[alKey(a)] = 1; asc = true; } }); if (asc) store.set('alseen', as0); }   // pogledana snizenja: igra jednom dnevno dopuni zivote
    if (P.done && QLIST.test(h)) qsSync(h); else QH = location.hash;
    $app.innerHTML = html;
    var T = [['home', '', 'ULOV', '<path d="M5.5 5.5L16.5 16.5M18 7V18H7" stroke-width="2.5"/>'],
      ['saved', 'saved', 'SAČUVANO', '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z"/>'],
      ['watch', 'watch', 'PRAĆENJE', '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'],
      ['game', 'game', 'IGRA', '<rect x="3" y="7" width="18" height="11" rx="3"/><path d="M8 10.5v4M6 12.5h4M15.5 11.5h.01M18 14h.01"/>'],
      ['settings', 'account', 'PROFIL', '<circle cx="12" cy="9" r="4"/><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5"/>']];
    var nAl = alNew(al).length, ttl = myTitle();
    var mine = GROUPS.map(function (g) { return (P.sizes[g[0]] || []).join('/'); }).filter(Boolean).join(' · ');
    $nav.innerHTML = '<a class="nbrand" href="#">' + LOGO + '<b>ULOV</b><small>LOVAC NA SNIŽENJA</small></a>' +
      T.map(function (t) { return '<a href="#' + t[1] + '" class="' + (t[0] === tab ? 'on' : '') + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + t[3] + '</svg><span>' + t[2] + '</span>' + (t[0] === 'watch' && nAl ? '<i class="dot">' + nAl + '</i>' : '') + '</a>'; }).join('') +
      '<a class="nfoot" href="#account"><span class="nme">' + meAv(40) + '<span><b>' + esc(myNick()) + '</b><small>' + (ttl ? ttl : A.user ? rank().name + ' · ' + (W.points || 0) + ' ' + poenW((W.points || 0)) + '' : PEND.total ? PEND.total + ' POENA ČEKA →' : 'PRIJAVI SE →') + '</small></span></span><small>' + (P.view === 'b' ? 'Oboje' : P.gender === 'm' ? 'Muškarci' : 'Žene') + ' · ' + esc(mine || 'sve veličine') + '</small><small>' + (ttl && A.user ? rsd(W.points || 0) + ' ' + poenW((W.points || 0)) + ' · ažurirano ' : ttl && PEND.total ? PEND.total + ' ' + poenW(PEND.total) + ' čeka · ažurirano ' : 'Ažurirano ') + ago(S.data.updated) + '</small></a>';
    if (animate) enter();
    budWatch();
  }
  var BIO = null;
  function budWatch() { var b = document.getElementById('bud'); if (BIO) BIO.disconnect(); if (!b || !window.IntersectionObserver) return; BIO = BIO || new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('zz', !e.isIntersecting); }); }); BIO.observe(b); }
  var lastHash = location.hash, lastY = 0, SCR = {}, hops = 0;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('scroll', function () { lastY = window.scrollY; }, { passive: true });
  function goBack() { if (hops > 0) history.back(); else location.hash = ''; }
  window.addEventListener('hashchange', function () {
    var from = lastHash, to = location.hash, y = 0;
    SCR[from] = { y: lastY, limit: S.limit }; hops++;
    if (FD) fsClose();
    // filteri vaze za jednu listu: ulazak u drugu listu krece bez njih; povratak sa artikla ih cuva
    var toB = to.replace(/^#/, '').split('?')[0];
    if (from.indexOf('#i-') !== 0 && to.indexOf('#i-') !== 0) F = F0(); else if (to.indexOf('#i-') !== 0 && FBASE !== null && toB !== FBASE) F = F0();
    if (from === '' || from === '#') S.away = 0;
    if (S.pendF) { for (var pk0 in S.pendF) F[pk0] = S.pendF[pk0]; S.pendF = null; }
    // sa artikla nazad na listu: ista duzina liste i isto mesto; svaki drugi prelaz krece od vrha
    if (from.indexOf('#i-') === 0 && to.indexOf('#i-') !== 0 && SCR[to]) { S.limit = SCR[to].limit; y = SCR[to].y; } else if (to.indexOf('#i-') !== 0) S.limit = 0;
    lastHash = to; route(!y); window.scrollTo(0, y); lastY = y;
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), pop = null, nudge0 = NUDGE;
    e.preventDefault();
    var guardTap = act === 'hide' || act === 'rulepre' || act === 'ruleadd' || act === 'wbuy' || act === 'save' || act === 'like';
    if (guardTap && Date.now() - TAPT < 450) return; if (guardTap) TAPT = Date.now();   // brz dvostruki tap ne sme da sakrije dva artikla ni da doda dva pravila
    // tastatura: posle izmene ekran se iscrtava iznova, pa fokus vracamo na isto dugme (samo kad je aktivirano tastaturom)
    if (e.detail === 0 && act !== 'back') setTimeout(function () {
      if (document.activeElement && document.activeElement !== document.body && document.contains(document.activeElement)) return;
      var all = document.querySelectorAll('[data-act="' + act + '"]'), f = null;
      for (var i = 0; i < all.length; i++) if (all[i].getAttribute('data-id') === id) { f = all[i]; break; }
      if (f && !f.disabled) try { f.focus({ preventScroll: true }); } catch (x) {}
    }, 0);
    if (fsAct(act, id)) return;
    if (PACK && PACK.act(act, id, packCtx())) return;
    if (wearAct(act, id)) {
      // izbor komada: menja se samo panel sa likom i oznaka na plocicama, strana se ne crta iznova
      var wf0 = act === 'wsel' && $app.querySelector('.cols.wd .wf');
      if (wf0) { var tmp = document.createElement('div'); tmp.innerHTML = wardrobe(); var wf1 = tmp.querySelector('.wf'); if (wf1) { wf0.parentNode.replaceChild(wf1, wf0); var tl = $app.querySelectorAll('.wdi[data-act="wsel"]'); for (var ti = 0; ti < tl.length; ti++) { var on1 = tl[ti].getAttribute('data-id') === WSEL; tl[ti].classList.toggle('sel', on1); tl[ti].setAttribute('aria-pressed', on1); } return; } }
      rerender(); return;
    }
    if (act === 'back') { goBack(); return; }
    if (act === 'reload') { location.reload(); return; }
    if (act === 'more') { S.limit = (S.limit || PAGE) + PAGE; rerender(); return; }
    if (act === 'heronew') { S.pendF = { ulov: true }; location.hash = '#new'; return; }
    if (act === 'a2hs') { store.set('a2hs', 1); if (BIP) { try { BIP.prompt(); } catch (e9) {} BIP = null; } else qpop('NA POČETNI EKRAN', 'Tapni Podeli, pa „Dodaj na početni ekran“.'); dqRefresh(); return; }
    if (act === 'obnext' || act === 'obback') {
      OB = Math.max(0, Math.min(OBN - 1, OB + (act === 'obnext' ? 1 : -1))); route(true); window.scrollTo(0, 0); return;
    }
    if (act === 'jtitle') { var J1 = jr(); if (J1.u[id] != null && TI[id]) { J1.t = J1.t === id ? '' : id; savePrefs(); toast(J1.t ? 'Nosiš zvanje: ' + TI[id][1] : 'Zvanje je skinuto'); } rerender(); return; }
    if (act === 'jyes' || act === 'jno' || act === 'jundo') {
      var J2 = jr(); delete J2.q[id];
      if (act === 'jyes') { var ji = byId(id), je = J2.l.filter(function (x) { return x.i === id; })[0]; if (!ji && je) ji = { id: id, name: je.n, store: je.s, price: je.p, old: je.o, cat: je.c }; if (ji && jrAdd('k', ji)) { jrCheck(); toast(ji.old > ji.price ? 'Ulovljeno · ušteda ' + rsd(ji.old - ji.price) + ' RSD' : 'Ulovljeno'); } }
      if (act === 'jundo') J2.l = J2.l.filter(function (x) { return !(x.k === 'k' && x.i === id); });
      savePrefs(); rerender(); return;
    }
    if (act === 'jshare') { var jt = 'Nosim zvanje ' + myTitle() + ' u ULOV-u, lovcu na sniženja u mojoj veličini.', ju = location.origin + location.pathname; if (navigator.share) navigator.share({ title: 'ULOV', text: jt, url: ju }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(jt + ' ' + ju).then(function () { toast('Tekst je kopiran'); }, function () { toast('Kopiranje nije uspelo'); }); return; }
    if (act === 'jmore') { S.jlim = (S.jlim || JLIM) + JLIM * 2; rerender(); return; }
    if (act === 'qclear') { S.q = ''; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'qset') { S.q = id; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'dqsearch') { if (location.hash.replace('#', '') !== '') { location.hash = ''; setTimeout(function () { var q1 = document.getElementById('q'); if (q1) q1.focus(); }, 80); } else { var q0 = document.getElementById('q'); if (q0) { window.scrollTo(0, 0); q0.focus(); } } return; }
    if (act === 'dqoff') { S.sort = 'off'; location.hash = '#best'; return; }
    if (act === 'nudgex') { NUDGE = null; store.set('nudgeDay', today()); rerender(); return; }
    if (accountAct(act, id)) { rerender(); return; }
    if (act === 'save') { if (S.saved[id]) { var svWas = S.saved[id], svId = id; delete S.saved[id]; jrUnsaved(id); if (location.hash.indexOf('#saved') === 0) undoToast('Uklonjeno iz sačuvanog', function () { S.saved[svId] = svWas; store.set('saved', S.saved); rerender(); }); } else { var it = byId(id); if (it) { S.saved[id] = it; pop = id; jrSaved(it); award('save'); if (guest() && Object.keys(S.saved).length === 3) NUDGE = { t: 'Sačuvao si 3 artikla', s: 'Sada su samo na ovom uređaju. Sa nalogom ih imaš svuda i ne gube se.' }; } } store.set('saved', S.saved); }
    else if (act === 'navback') { goBack(); return; }
    else if (act === 'gosearch') { location.hash = '#'; setTimeout(function () { var qi = document.getElementById('q'); if (qi) { window.scrollTo(0, 0); qi.focus(); } }, 380); return; }
    else if (act === 'toobv') { location.hash = '#settings'; setTimeout(function () { var ob = document.getElementById('obv'); if (ob) ob.scrollIntoView({ block: 'start' }); }, 420); return; }
    else if (act === 'like') { var lIt = liveById(id) || byId(id); if (lIt) { var was = (P.lk || {})[id] && P.lk[id].v > 0; lkSet(lIt, was ? 0 : 1); if (!was) award('like'); if (!was) toast(taste().n < 2 ? 'Zapamćeno · oceni još jedan pa stižu predlozi' : 'Zapamćeno · predlozi su na početnoj'); } }
    else if (act === 'hide') { var hIt = liveById(id); if (hIt) lkSet(hIt, -1); S.hidden[id] = 1; store.set('hidden', S.hidden); var hid = id, unhide = function () { delete S.hidden[hid]; store.set('hidden', S.hidden); if (hIt) lkSet(hIt, 0); rerender(); }; if (b.getAttribute('data-back')) { goBack(); setTimeout(function () { undoToast('Artikal je sakriven', unhide); }, 60); return; } setTimeout(function () { undoToast('Artikal je sakriven', unhide); }, 0); }
    else if (act === 'share') {
      var sit = byId(id); if (!sit) return;
      var ssz = mySizes(sit), text = 'Šta misliš? ' + sit.name + ' · ' + rsd(sit.price) + ' RSD' + (sit.off ? ' (−' + sit.off + '%)' : '') + ' · ' + storeName(sit.store) + (ssz && ssz.length ? ' · ima ' + ssz.slice(0, 3).join(', ') : ''), surl = location.origin + location.pathname + '#i-' + encodeURIComponent(sit.id);   // deli se nas link; u radnju vodi dugme KUPI
      award('share'); dqHit('podeli');
      if (navigator.share) navigator.share({ title: 'ULOV', text: text, url: surl }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + surl).then(function () { toast('Link je kopiran'); }, function () { toast('Kopiranje nije uspelo'); });
      return;
    }
    else if (act === 'export') {
      var code = btoa(unescape(encodeURIComponent(JSON.stringify({ p: P, s: Object.keys(S.saved), w: S.watch, h: Object.keys(S.hidden) }))));
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(function () { toast('Kod profila je kopiran'); }, function () { toast('Kopiranje nije uspelo'); });
      return;
    }
    else if (act === 'import') {
      try {
        var o = JSON.parse(decodeURIComponent(escape(atob(document.getElementById('imp').value.trim()))));
        if (!o.p || !o.p.sizes) throw 0;
        P = fixPrefs(o.p);
        if (P.gender !== 'm' && P.gender !== 'z') P.gender = 'm'; P.done = true; savePrefs();
        S.watch = cleanWatch(o.w); store.set('watch', S.watch);
        S.hidden = {}; cleanIds(o.h).slice(0, 2000).forEach(function (k) { S.hidden[k] = 1; }); store.set('hidden', S.hidden);
        var sids = cleanIds(o.s).slice(0, 300), takeSaved = function () { sids.forEach(function (k) { var x = liveById(k); if (x && !S.saved[k]) S.saved[k] = x; }); store.set('saved', S.saved); };
        loadGender(P.gender).then(function () {
          takeSaved(); route(); toast('Profil je učitan');
          if (sids.some(function (k) { return !S.saved[k]; })) loadGender(P.gender === 'm' ? 'z' : 'm').then(function () { takeSaved(); rerender(); });
        });
      } catch (e2) { toast('Kod nije ispravan'); }
      return;
    }
    else if (act === 'unwatch') { delete S.watch[id]; store.set('watch', S.watch); }
    else if (act === 'unhide') { S.hidden = {}; store.set('hidden', S.hidden); }
    else if (act === 'gender') {
      var cur = P.view === 'b' ? 'b' : P.gender; if (id === cur) return;
      if (id === 'b') P.view = 'b';
      else { P.view = id; if (id !== P.gender) { P.szBy = P.szBy || {}; P.szBy[P.gender] = P.sizes; P.gender = id; P.sizes = P.szBy[id] || { top: [], bottom: [], shoes: [] }; delete P.szBy[id]; } }
      S.storeFilter = 'all'; F = F0(); savePrefs(); Promise.all(views().map(loadGender)).then(function () { route(); });
    }
    else if (act === 'size') { var pr = id.split('|'), szs = szOf(pr[2] === 'm' || pr[2] === 'z' ? pr[2] : P.gender), arr = szs[pr[0]] || (szs[pr[0]] = []), ix = arr.indexOf(pr[1]); if (ix >= 0) arr.splice(ix, 1); else arr.push(pr[1]); savePrefs(); }
    else if (act === 'pickst') { P.pick = P.pick || {}; if (P.pick[id]) delete P.pick[id]; else P.pick[id] = 1; savePrefs(); }
    else if (act === 'pickall') { P.pick = {}; myStores().forEach(function (k) { P.pick[k] = 1; }); savePrefs(); }
    else if (act === 'picknone') { P.pick = {}; savePrefs(); }
    else if (act === 'storeall') { myStores().forEach(function (k) { delete P.storesOff[k]; }); savePrefs(); }
    else if (act === 'storenone') { myStores().forEach(function (k) { P.storesOff[k] = 1; }); savePrefs(); }
    else if (act === 'finish') { var pk = P.pick || {}, mine = myStores(); if (mine.some(function (k) { return pk[k]; })) mine.forEach(function (k) { if (pk[k]) delete P.storesOff[k]; else P.storesOff[k] = 1; }); delete P.pick; P.done = true; OB = 0; if (!(A.prof && A.prof.avatar)) { A.prof = A.prof || { nick: '', avatar: 'lisica' }; A.prof.avatar = 'lisica'; store.set('profile', A.prof); } jr().v = 1; jr().v2 = 1; savePrefs(); location.hash = ''; route(true); window.scrollTo(0, 0); setTimeout(budWave, 500); return; }
    else if (act === 'store') S.storeFilter = id;
    else if (act === 'sort') S.sort = id;
    else if (act === 'minoff') { P.minOff = parseInt(id, 10) || 0; savePrefs(); }
    else if (act === 'onlyulov') { P.onlyUlov = !P.onlyUlov; savePrefs(); }
    else if (act === 'weekly') { P.weekly = P.weekly === false; savePrefs(); }
    else if (act === 'nftog') { P.nf = isObj(P.nf) ? P.nf : {}; P.nf[id] = P.nf[id] === false; savePrefs(); }
    else if (act === 'szwatch') { P.sw = P.sw || {}; if (P.sw[id]) delete P.sw[id]; else if (Object.keys(P.sw).length >= 40) { toast('Najviše 40 artikala na čekanju'); return; } else { P.sw[id] = 1; toast('Čekam tvoj broj · ' + tellWhere()); } savePrefs(); }
    else if (act === 'ruleadd') { P.rules = P.rules || []; if (P.rules.length >= 8) { toast('Najviše 8 pravila'); return; } if (!R.b && !R.c) return; if (P.rules.some(function (x) { return x.b === R.b && x.c === R.c && (x.m || 0) === (R.m || 0); })) { toast('To pravilo već postoji'); return; } P.rules.push({ b: R.b, c: R.c, m: R.m }); R = { b: '', c: '', m: 0 }; savePrefs(); dqHit('pravilo'); toast('Pravilo je dodato'); }
    else if (act === 'rulepre') { P.rules = P.rules || []; if (P.rules.length >= 8) { toast('Najviše 8 pravila'); return; } var rp = id.split('|'); P.rules.push({ b: '', c: rp[0], m: +rp[1] || 0, t: Date.now() }); savePrefs(); dqHit('pravilo'); toast('Pravilo dodato · novo ' + tellWhere()); }
    else if (act === 'tq') { var tq = id.split('|'), tpc = +tq.pop(), tid = tq.join('|'), tit = byId(tid); if (!tit) return; var tv = tgtFor(tit, tpc); if (S.watch[tid] === tv) { delete S.watch[tid]; toast('Praćenje cene je isključeno'); } else { S.watch[tid] = tv; award('watch'); dqHit('cilj'); toast('Pratim do ' + rsd(tv) + ' RSD · ' + tellWhere()); } store.set('watch', S.watch); if (jrCheck()) savePrefs(); }
    else if (act === 'ruledel') { (P.rules || []).splice(+id, 1); savePrefs(); }
    else if (act === 'wishsave') { var n0 = 0; id.split(',').forEach(function (x) { var wi = liveById(x); if (wi && !S.saved[x]) { S.saved[x] = wi; jrAdd('s', wi); n0++; } }); store.set('saved', S.saved); if (n0) { jrCheck(); savePrefs(); } toast(n0 ? 'Sačuvano: ' + n0 : 'Sve je već sačuvano'); }
    else if (act === 'sharelist') {
      var lids = Object.keys(S.saved).slice(0, 40), lg = {}; lids.forEach(function (x) { lg[S.saved[x].profile || P.gender] = 1; });
      var lurl = location.origin + location.pathname + '#w=' + (lg.m && lg.z ? 'b' : lg.z ? 'z' : lg.m ? 'm' : P.gender) + '.' + lids.map(encodeURIComponent).join(',');
      var wn = String((A.prof && A.prof.nick) || '').replace(/[;,=#]/g, ' ').trim(), wsz = GROUPS.map(function (g2) { return (P.sizes[g2[0]] || []).join('/'); }).filter(Boolean).join(' · ');   // cija je lista i koje velicine nosi (za poklon)
      if (wn) lurl += ';n=' + encodeURIComponent(wn); if (wsz) lurl += ';s=' + encodeURIComponent(wsz);
      if (navigator.share) navigator.share({ title: 'ULOV · lista želja', text: 'Moja lista želja sa sniženja', url: lurl }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(lurl).then(function () { toast('Link liste je kopiran'); }, function () { toast('Kopiranje nije uspelo'); });
      return;
    }
    else if (act === 'storetog') { if (P.storesOff[id]) delete P.storesOff[id]; else P.storesOff[id] = 1; savePrefs(); }
    else if (act === 'storesel') S.selStore = id;
    else if (act === 'sctog') { var sc = id.split('|'), o = P.scOff[sc[0]] || (P.scOff[sc[0]] = {}); if (o[sc[1]]) delete o[sc[1]]; else o[sc[1]] = 1; if (!Object.keys(o).length) delete P.scOff[sc[0]]; savePrefs(); }
    else if (act === 'scall') { delete P.scOff[id]; savePrefs(); }
    else if (act === 'scnone') { P.scOff[id] = {}; storeCats(id).forEach(function (c) { P.scOff[id][c.id] = 1; }); savePrefs(); }
    else if (act === 'cattog') { if (P.catsOff[id]) delete P.catsOff[id]; else P.catsOff[id] = 1; savePrefs(); }
    // srce i iks na kartici u listi: menja se samo ta kartica, ekran se ne crta iznova (120 kartica je sporo na telefonu)
    var inGrid = b.classList.contains('ib') && b.closest && b.closest('.grid') && NUDGE === nudge0;
    if (inGrid && act === 'save' && location.hash !== '#saved') { var onS = !!S.saved[id]; b.classList.toggle('on', onS); b.classList.toggle('pop', onS); b.setAttribute('aria-pressed', onS); b.setAttribute('aria-label', onS ? 'Ukloni iz sačuvanog' : 'Sačuvaj artikal'); return; }
    if (inGrid && act === 'hide') { var cd = b.closest('.card'); if (cd) { cd.remove(); return; } }
    var y = window.scrollY; route(); window.scrollTo(0, y);
    if (pop) { var hb = $app.querySelector('.heart[data-id="' + pop.replace(/"/g, '') + '"]'); if (hb) hb.classList.add('pop'); }
  });
  // odlazak u radnju ("otisao u lov"): link radi kao i pre, ovde samo ostaje trag u dnevniku
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('a[data-go]'); if (!g) return;
    var it = byId(g.getAttribute('data-go')); if (!it) return;
    var J = jr(), add = jrAdd('g', it); if (!J.l.some(function (x) { return x.k === 'k' && x.i === it.id; })) { J.q[it.id] = Date.now(); add = true; }
    dqHit('radnja'); if (add) { jrCheck(); savePrefs(); }
    loadSb().then(function (sb) { return sb.rpc('kupi_klik', { p_store: String(it.store || '').toLowerCase() }); }).then(function () {}, function () {});   // zbirno po radnji, bez licnih podataka; ako funkcije nema, nista
  });
  var TIP = false;
  function jrSaved(it) {
    var tips = store.get('saveTip', 0); TIP = tips < 3;
    if (jrAdd('s', it)) jrCheck(); savePrefs(); dqHit('sacuvaj');
    if (TIP) { store.set('saveTip', tips + 1); toast('Sačuvano · pad cene ' + tellWhere()); TIP = false; }
  }
  // srce skinuto u roku od dva minuta je slucajan tap: trag se brise; kasnije ostaje u dnevniku
  function jrUnsaved(id) { var J = jr(), n = J.l.length; J.l = J.l.filter(function (e) { return !(e.k === 's' && e.i === id && e.d && Date.now() - e.d < 120000); }); if (J.l.length !== n) savePrefs(); }
  var qT;
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'q') return;
    S.q = e.target.value; clearTimeout(qT);
    qT = setTimeout(function () { S.limit = 0; route(); if (S.q.trim().length >= 3 && $app.querySelector('.grid .card')) dqHit('trazi'); var q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250);
  });
  document.addEventListener('change', function (e) {
    var rk = e.target && e.target.getAttribute && e.target.getAttribute('data-r'); if (rk) { R[rk] = rk === 'm' ? (parseInt(e.target.value, 10) || 0) : e.target.value; rerender(); return; }
    var fk = e.target && e.target.getAttribute && e.target.getAttribute('data-f'); if (fk === 'sort') { S.sort = e.target.value; window.scrollTo(0, 0); route(); return; }
    if (fk && FD) { FD[fk] = e.target.value; fsDraw(); return; }
    if (fk) { F[fk] = fk === 'max' ? (parseInt(e.target.value, 10) || 0) : e.target.value; window.scrollTo(0, 0); route(); return; }
    if (e.target.id !== 'tgt') return;
    var id = e.target.getAttribute('data-id'), v = parseInt(String(e.target.value).replace(/[^\d]/g, ''), 10);
    var cur = byId(id);
    if (!(v > 0) && String(e.target.value).trim()) { toast('Upiši cenu brojem, na primer 2500'); e.target.value = S.watch[id] || ''; return; }
    if (v > 0 && cur && v >= cur.price) { toast('Cilj treba da bude ispod trenutne cene (' + rsd(cur.price) + ' RSD)'); e.target.value = S.watch[id] || ''; return; }
    if (v > 0) { S.watch[id] = v; award('watch'); dqHit('cilj'); toast('Pratim do ' + rsd(v) + ' RSD · ' + tellWhere()); if (jrCheck()) savePrefs(); } else { delete S.watch[id]; toast('Praćenje cene je isključeno'); }
    store.set('watch', S.watch);
  });

  /* ---------- nalog, avatar i igra ---------- */
  var SB_URL = 'https://anwckbqryylosodjgvuc.supabase.co', SB_KEY = 'sb_publishable_I9WVN4qfaBFZukbtJONChw_i7ZVG1s7';
  var K = '#0b0b0c', W = '#f4f4f0';
  var WR0 = window.ULOV_WEAR || {}, AV = WR0.AV || [['lisica', 'Lisica', '#c8ff2e', '']], GUEST = WR0.GUEST || ['gost', 'Gost', '#26262a', ''];   // crtezi likova su u wear.js (deli ih i igra)
  var WR = window.ULOV_WEAR || null;
  function avatar(id, size, wear) {
    return WR ? WR.svg(id, size, wear) : '';
  }
  /* garderoba: komadi se kupuju poenima (kupovinu i cenu proverava server), nose se na avataru svuda u portalu */
  var OWN = store.get('own', []), WSEL = null, WBUSY = false, LOOKS = {}, WTAB = 'body';
  function myWear() { return guest() || !WR ? null : WR.clean(P.wear); }
  function meAv(size) { return avatar(myAv(), size, myWear()); }
  function owns(id) { return OWN.indexOf(id) >= 0 || !!(WR && WR.free(id)); }
  function myFig() { return P.fig === 'z' || P.fig === 'm' ? P.fig : P.gender === 'z' ? 'z' : 'm'; }   // pol lika je posebno podesavanje; dok nije izabran, prati ponudu
  function figure(av, wear, o) { return WR ? WR.fig(av === 'gost' ? 'lisica' : av, myFig(), wear, o) : ''; }
  function rwPending() { try { var q = JSON.parse(localStorage.getItem('ulov.rwq') || 'null'); if (q && q.length) { localStorage.removeItem('ulov.rwq'); OWN = store.get('own', OWN); rwShow(q, 'OSVOJIO SI U IGRI'); } } catch (e) {} }
  function loadOwn() {
    if (!A.sb || !A.user || !WR) return;
    A.sb.from('wardrobe').select('item').eq('user_id', A.user.id).then(function (r) {
      if (r.error || !r.data) return;
      OWN = r.data.map(function (x) { return x.item; }).filter(function (x) { return WR.BY[x]; }); store.set('own', OWN);
      if (location.hash === '#wardrobe') rerender();
    }, function () {});
  }
  function pubLook() { if (A.sb && A.user && WR) A.sb.rpc('set_look', { p_wear: WR.clean(P.wear) }).then(function () {}, function () {}); }
  var DAILY = [5, 10, 15, 20, 25, 30, 50];
  // nagrade sa servera: poeni za nove nivoe, dnevna nagrada niza i komadi koji se osvajaju
  function claimRewards() {
    if (!A.sb || !A.user) return;
    A.sb.rpc('claim_rewards').then(function (r) {
      var d = r && !r.error && r.data; if (Array.isArray(d)) d = d[0]; if (!d || typeof d !== 'object' || d.points == null) return;
      W = { points: d.points || 0, earned: d.earned || 0, streak: d.streak || 0 }; applying = true; store.set('wallet', W); applying = false;
      if (Array.isArray(d.own)) { OWN = d.own.filter(function (x) { return WR && WR.BY[x]; }); store.set('own', OWN); }
      var msg = []; if (d.daily) msg.push('+' + d.daily + ' dnevna nagrada · dan ' + (d.streak || 1)); if (d.levels) msg.push('+' + d.levels + ' za nove nivoe');
      if (msg.length) toast(msg.join(' · '));
      if (d.items && d.items.length) rwShow(d.items, 'OSVOJIO SI');
      rerender(); claimAvatars();
    }, function () {});
  }
  // retki likovi (osvajaju se): server proverava uslove i upisuje 'av_<id>'; dok funkcije nema u bazi, nista se ne desava
  function claimAvatars() {
    if (!A.sb || !A.user || !WR || !WR.AVP) return;
    A.sb.rpc('claim_avatars').then(function (r) {
      var d = r && !r.error && r.data; if (Array.isArray(d)) d = d[0]; if (!d || typeof d !== 'object' || !Array.isArray(d.own)) return;
      d.own.forEach(function (x) { if (WR.BY[x] && OWN.indexOf(x) < 0) OWN.push(x); }); store.set('own', OWN);
      if (d.items && d.items.length) { rwShow(d.items, 'RETKI ULOV'); rerender(); }
    }, function () {});
  }
  // trenutak nagrade: kutija se otvori i pokaze komad na tvom liku
  var RWQ = [];
  function rwShow(ids, kick) {
    if (!WR) return; (ids || []).forEach(function (id) { if (WR.BY[id]) RWQ.push([id, kick]); });
    if (!document.getElementById('rw')) rwNext();
  }
  function rwNext() {
    var old = document.getElementById('rw'); if (old) old.remove();
    var q = RWQ.shift(); if (!q) { pageLock(false); return; }
    var it = WR.BY[q[0]], isAv = it[1] === 'av', rr = isAv ? 4 : WR.rarity(it[0]), one = WR.clean(P.wear); if (!isAv) one[it[1]] = it[0];
    var el = document.createElement('div'); el.id = 'rw'; el.className = 'r' + rr;
    el.innerHTML = '<div class="rw-bg"></div><div class="rw-c" role="dialog" aria-modal="true" aria-label="Novi komad"><div class="rw-k">' + esc(q[1] || 'NOVI KOMAD') + '</div><div class="rw-box"><i class="rw-lid" aria-hidden="true"></i><i class="rw-ray" aria-hidden="true"></i><div class="rw-av">' + figure(isAv ? it[6].av : myAv(), one, { cls: 'jump', w: 200 }) + '</div></div>' +
      '<span class="rar r' + rr + '">' + WR.RAR[rr] + '</span><b class="rw-n">' + esc(it[2]) + '</b><p>' + (it[5] ? 'Ovaj komad se ne kupuje, osvaja se: ' + esc(WR.source(it[0])) + '.' : 'Komad je u tvojoj garderobi.') + '</p>' +
      '<div class="rw-a"><button class="btn" data-act="rwclose">' + (RWQ.length ? 'SLEDEĆI' : 'ZATVORI') + '</button><button class="cta" data-act="rwwear" data-id="' + it[0] + '">' + (isAv ? 'POSTAVI' : it[1] === 'pose' ? 'IZABERI' : WR.clean(P.wear)[it[1]] === it[0] ? 'NOSIŠ GA' : 'OBUCI') + '</button></div></div>';
    document.body.appendChild(el); pageLock(true); el.offsetWidth; el.classList.add('on');
  }
  // niz dana: sa nalogom ga vodi server (W.streak), gostu se broji na uredjaju (G.days); svuda isti broj
  function streakN() { return A.user ? (W.streak || G.days || 1) : (G.days || 1); }
  function streakStrip() {
    var st = streakN(), pos = (st - 1) % 7, DV = st >= 8 ? [20, 20, 20, 20, 20, 30, 50] : DAILY;
    return '<div class="grp">DNEVNI NIZ · ' + st + ' ' + danW(st) + ' zaredom</div><div class="strk" role="img" aria-label="Dnevna nagrada raste sedam dana">' + DV.map(function (v, k) {
      return '<div class="' + (k < pos ? 'done' : k === pos ? 'cur' : '') + (k === 6 ? ' big' : '') + '"><small>DAN ' + (k + 1) + '</small><b>+' + v + '</b></div>';
    }).join('') + '</div><p class="mute strkp">' + (guest() ? 'Dođi svaki dan i niz raste. Dani se broje na ovom uređaju.' : 'Dođi svaki dan i nagrada raste. Jedan propušten dan nedeljno ne prekida niz.') + '</p>';
  }
  function wtile(i, av, wear) {
    var on = wear[i[1]] === i[0] || (!wear[i[1]] && WR.BASE[i[1]] === i[0]), mine = owns(i[0]), rr = WR.rarity(i[0]), earn = !!i[5];
    return '<button class="wdi r' + rr + (WSEL === i[0] ? ' sel' : '') + (on ? ' on' : '') + (earn && !mine ? ' lock' : '') + '" data-act="wsel" data-id="' + i[0] + '" aria-pressed="' + (WSEL === i[0]) + '"><span class="wdv">' + WR.tile(av, myFig(), i[0]) + '</span><b>' + esc(i[2]) + '</b><small>' + (on ? 'NOSIŠ' : mine ? (WR.free(i[0]) ? 'OSNOVNO' : 'IMAŠ') : earn ? esc(WR.source(i[0])) : i[3] + ' ' + poenW(i[3]) + '') + '</small></button>';
  }
  /* copor (grupa) i sezone zive u copor.js; ovde su samo kuke */
  var PACK = window.ULOV_PACK || null;
  function packCtx() {
    var p = A.prof || {};
    return { sb: A.sb, user: A.user, guest: guest(), esc: esc, rsd: rsd, top: top, toast: toast, rerender: rerender, avatar: avatar, liveById: liveById, loadSb: loadSb, savedIds: Object.keys(S.saved), WR: WR, owns: owns, av: guest() ? 'lisica' : (p.avatar || 'lisica'), fig: myFig(),
      reward: function (ids, kick) { (ids || []).forEach(function (x) { if (OWN.indexOf(x) < 0) OWN.push(x); }); store.set('own', OWN); rwShow(ids, kick); } };
  }
  function wardrobe() {
    if (!WR) return top('GARDEROBA', '', 'account') + empty('SAMO TREN', 'Garderoba se učitava. Osveži stranu.');
    var p = A.prof || { avatar: 'lisica' }, g = guest(), av = p.avatar || 'lisica', wear = g ? {} : WR.clean(P.wear);
    var sel = WSEL && WR.BY[WSEL] ? WR.BY[WSEL] : null, look = {}; for (var k in wear) look[k] = wear[k];
    if (sel) look[sel[1]] = sel[0];
    var fitsFig = function (i) { return !(i[6] && i[6].only && i[6].only !== myFig()); }, ALL = WR.ITEMS.filter(fitsFig);
    if (sel && !fitsFig(sel)) { sel = null; WSEL = null; delete look[k]; look = {}; for (k in wear) look[k] = wear[k]; }
    var nOwn = ALL.filter(function (i) { return owns(i[0]); }).length, rr = sel ? WR.rarity(sel[0]) : -1;
    var isPose = !!sel && sel[1] === 'pose', setK = WR.setOf ? WR.setOf(look, myFig()) : '';
    var h = top('GARDEROBA', 'komadi za tvog lika · kupuju se poenima ili osvajaju', 'account');
    var cta;
    var sug = !sel && !g ? wantNow() : null;
    if (!sel) cta = sug ? '<button class="cta" data-act="wsel" data-id="' + sug[0] + '">PROBAJ: ' + esc(sug[2].toUpperCase()) + '</button>' : '<button class="cta" disabled>IZABERI KOMAD</button>';
    else if (!g && owns(sel[0])) cta = '<button class="cta" data-act="wtoggle" data-id="' + sel[0] + '">' + (wear[sel[1]] === sel[0] ? 'SKINI' : 'OBUCI') + '</button>';
    else if (sel[5]) cta = '<button class="cta" disabled>OSVAJA SE: ' + esc(WR.source(sel[0]).toUpperCase()) + '</button>';
    else if (g) cta = '<a class="cta" href="#account">NAPRAVI NALOG</a>';
    else if ((W.points || 0) < sel[3]) cta = P.want === sel[0] ? '<button class="cta" data-act="wwant" data-id="' + sel[0] + '">TVOJ CILJ · JOŠ ' + (sel[3] - (W.points || 0)) + '</button>' : '<button class="cta" data-act="wwant" data-id="' + sel[0] + '">ŽELIM OVO · FALI ' + (sel[3] - (W.points || 0)) + '</button>';
    else cta = '<button class="cta' + (WBUSY ? ' busy' : '') + '" data-act="wbuy" data-id="' + sel[0] + '">' + (WBUSY ? 'SAMO TREN…' : 'KUPI ZA ' + sel[3] + ' POENA') + '</button>';
    var wearing = !!sel && (wear[sel[1]] === sel[0] || (!wear[sel[1]] && WR.BASE[sel[1]] === sel[0]));
    if (sel && !g && owns(sel[0])) cta = WR.BASE[sel[1]] === sel[0] ? (wearing ? '<button class="cta" disabled>OSNOVNI KOMAD</button>' : '<button class="cta" data-act="wtoggle" data-id="' + wear[sel[1]] + '">VRATI OSNOVNO</button>') : '<button class="cta" data-act="wtoggle" data-id="' + sel[0] + '">' + (wearing ? 'SKINI' : 'OBUCI') + '</button>';
    if (sel && g && WR.free(sel[0])) cta = '<button class="cta" disabled>OSNOVNI KOMAD</button>';
    if (isPose) cta = cta.replace('>OBUCI<', '>IZABERI<').replace('>SKINI<', '>IZABRANO<').replace('OSNOVNI KOMAD', 'OSNOVNI STAV').replace('VRATI OSNOVNO', 'OSNOVNI STAV');
    h += '<div class="cols wd"><div><div class="wf' + (sel ? ' r' + rr : '') + '"><div class="wfg">' + figure(av, look, { w: 150 }) + '</div><div class="wfi"><small>' + (sel ? 'PROBAŠ' : 'TVOJ LIK') + '</small><b>' + esc(sel ? sel[2] : (p.nick || (g ? 'Gost' : 'Lovac'))) + '</b>' +
      '<span class="rar' + (sel ? ' r' + rr : setK ? ' r4' : ' none') + '">' + (sel ? WR.RAR[rr] : setK ? 'KOMPLET ' + esc(WR.LINES[setK][0]) : 'BEZ IZBORA') + '</span>' +
      '<dl><div class="on"><dt>POENI</dt><dd>' + (g ? (PEND.total || 0) : (W.points || 0)) + '</dd></div><div><dt>IMAŠ</dt><dd>' + nOwn + '<em> / ' + ALL.length + '</em></dd></div><div><dt>CENA</dt><dd>' + (sel && !sel[5] && sel[3] ? sel[3] : '—') + '</dd></div></dl>' + cta + '</div>' +
      ''+
      (wantLine() ? '<p class="wgoal">' + esc(wantLine()) + '</p>' : '') + setsHtml() + (g ? '' : '<button class="btn wshare' + (setK && !sel ? ' on' : '') + '" data-act="wshare">' + (setK && !sel ? 'PODELI KOMPLET ' + esc(WR.LINES[setK][0]) : 'PODELI LIKA') + '</button>') +
      '<p class="mute">Poene dobijaš za dolazak, zadatke, svaki nov nivo u igri i sačuvane artikle. Komadi su izmišljeni i ne mogu se kupiti novcem.</p></div>' + streakStrip() + '</div><div>';
    // tri jezicka umesto jedne duge strane: telo, glava, ono sto se osvaja
    var HEAD = WR.HEADSLOTS || ['bg', 'hat', 'eye', 'neck', 'bdg'], tab = WTAB === 'head' || WTAB === 'earn' ? WTAB : 'body';
    var earnAll = WR.EARN.filter(fitsFig), nE = earnAll.filter(function (i) { return owns(i[0]); }).length;
    var tb = function (id, t, n) { return '<button class="' + (tab === id ? 'on' : '') + '" data-act="wtab" data-id="' + id + '" role="tab" aria-selected="' + (tab === id) + '"><b>' + t + '</b><small>' + n + '</small></button>'; };
    var cnt = function (f) { var a = ALL.filter(f); return a.filter(function (i) { return owns(i[0]); }).length + ' / ' + a.length; };
    h += '<div class="wtabs" role="tablist">' + tb('body', 'TELO', cnt(function (i) { return !i[5] && HEAD.indexOf(i[1]) < 0; })) + tb('head', 'GLAVA', cnt(function (i) { return !i[5] && HEAD.indexOf(i[1]) >= 0; })) + tb('earn', 'OSVAJA SE', nE + ' / ' + earnAll.length) + '</div>';
    if (tab === 'earn') {
      h += '<div class="wdg">' + earnAll.map(function (i) { return wtile(i, av, wear); }).join('') + '</div><p class="mute" style="font-size:12px;margin:10px 0 0">Ovi komadi se ne kupuju: daju ih zone u igri Čopor, dani zaredom, rang i sezone. Po njima se vidi dokle je ko stigao.</p>';
      if (WR.AVP && WR.AVP.length) h += '<div class="grp">RETKI ULOV · likovi koji se osvajaju</div><div class="wdg">' + WR.AVP.map(function (a) { var has = owns('av_' + a[0]); return '<a class="wdi r4' + (has ? '' : ' lock') + '" href="#account"><span class="wdv">' + avatar(a[0], 72) + '</span><b>' + esc(a[1].split(' ').pop()) + '</b><small>' + (has ? 'IMAŠ' : esc(WR.source('av_' + a[0]))) + '</small></a>'; }).join('') + '</div>';
    } else {
      var first = true;
      WR.SLOTS.forEach(function (sl) {
        if ((HEAD.indexOf(sl[0]) >= 0) !== (tab === 'head')) return;
        var its = ALL.filter(function (i) { return i[1] === sl[0] && !i[5]; }); if (!its.length) return;
        h += '<div class="grp"' + (first ? ' style="margin-top:12px"' : '') + '>' + sl[1] + '</div><div class="wdg">' + its.map(function (i) { return wtile(i, av, wear); }).join('') + '</div>'; first = false;
      });
    }
    return h + '</div></div>';
  }
  // cilj u garderobi: komad koji korisnik zeli; koliko jos poena i otprilike koliko dana (dolazak + tri zadatka + nivo u igri je oko 45 dnevno)
  // napredak kompleta po liniji: koliko komada linije korisnik ima
  function setsHtml() {
    if (!WR || !WR.setProgress || !WR.LINES || guest()) return '';
    var pr = WR.setProgress(OWN), ks = Object.keys(WR.LINES);
    return '<div class="wsets" role="img" aria-label="Napredak kompleta">' + ks.map(function (k) { var x = pr[k] || { have: 0, need: 4 }; return '<div class="' + (x.full ? 'full' : '') + '" style="--lc:' + WR.LINES[k][1] + '"><small>' + esc(WR.LINES[k][0]) + '</small><b>' + x.have + '<em> / ' + x.need + '</em></b><i><u style="width:' + Math.round(100 * x.have / Math.max(1, x.need)) + '%"></u></i></div>'; }).join('') + '</div>';
  }
  function wantIt() { var i = WR && P.want && WR.BY[P.want]; return i && !i[5] && !owns(i[0]) ? i : null; }
  function wantLine() { var i = wantIt(); if (!i || guest()) return ''; var m = i[3] - (W.points || 0); return m > 0 ? 'Cilj: ' + i[2] + ' · još ' + m + ' ' + poenW(m) + ' · oko ' + Math.ceil(m / 45) + ' ' + danW(Math.ceil(m / 45)) : 'Imaš poena za svoj cilj: ' + i[2]; }
  function wantNow() { var w = wantIt(); if (w && (W.points || 0) >= w[3]) return w; var a = WR.ITEMS.filter(function (i) { return !i[5] && i[3] > 0 && i[3] <= (W.points || 0) && !owns(i[0]) && !(i[6] && i[6].only && i[6].only !== myFig()); }).sort(function (x, y) { return y[3] - x[3]; }); return a[0] || null; }
  function shareLook() {
    if (!WR || !WR.card) return;
    var url = location.origin + location.pathname, svg = WR.card({ av: myAv(), fig: myFig(), wear: myWear() || {}, nick: myNick(), title: myTitle() || rank().name, big: rsd(W.earned || 0), small: 'POENA U ULOVU', url: url.replace(/^https?:\/\//, ''), w: 1080 });
    var im = new Image(); im.onload = function () {
      try {
        var c = document.createElement('canvas'); c.width = im.naturalWidth || 1080; c.height = im.naturalHeight || 1350; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(function (b) {
          if (!b) { toast('Slika nije napravljena'); return; }
          var f = null; try { f = new File([b], 'ulov-lik.png', { type: 'image/png' }); } catch (e) {}
          if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'ULOV', text: 'Moj lovac u ULOV-u ' + url }).catch(function () {});
          else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ulov-lik.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Slika lika je sačuvana'); }
        }, 'image/png');
      } catch (e) { toast('Slika nije napravljena'); }
    };
    im.onerror = function () { toast('Slika nije napravljena'); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function wearAct(act, id) {
    if (act === 'wwant') { if (P.want === id) { delete P.want; toast('Cilj je skinut'); } else { P.want = id; toast('Cilj postavljen · ' + wantLine().replace(/^Cilj: [^·]*· /, '')); } savePrefs(); return true; }
    if (act === 'wshare') { shareLook(); return true; }
    if (act === 'rwclose') { rwNext(); return true; }
    if (act === 'rwwear') { var ri = WR && WR.BY[id]; if (ri && ri[1] === 'av' && owns(id)) { A.prof = A.prof || { nick: '', avatar: 'lisica' }; A.prof.avatar = ri[6].av; store.set('profile', A.prof); push(); } else if (ri && owns(id)) { P.wear = WR.clean(P.wear); P.wear[ri[1]] = id; savePrefs(); pubLook(); } rwNext(); return true; }
    if (act === 'wsel') { WSEL = WSEL === id ? null : id; if (WSEL) dqHit('garderoba'); return true; }
    if (act === 'wtab') { WTAB = id; WSEL = null; return true; }
    if (act === 'figset') { P.fig = id === 'z' ? 'z' : 'm'; savePrefs(); return true; }
    if (act === 'wtoggle') { var it = WR && WR.BY[id]; if (!it || !owns(id)) return true; P.wear = WR.clean(P.wear); var set0 = WR.setOf ? WR.setOf(P.wear, myFig()) : ''; if (P.wear[it[1]] === id) delete P.wear[it[1]]; else P.wear[it[1]] = id; savePrefs(); pubLook(); var set1 = WR.setOf ? WR.setOf(P.wear, myFig()) : ''; if (set1 && set1 !== set0) { WSEL = null; qpop('KOMPLET ' + WR.LINES[set1][0], 'Ceo komplet je na tebi. Podeli lika dugmetom ispod figure.'); } return true; }
    if (act === 'wbuy') {
      var bi = WR && WR.BY[id]; if (!bi || WBUSY || !A.sb || !A.user) return true;
      WBUSY = true;
      A.sb.rpc('buy_item', { p_item: id }).then(function (r) {
        WBUSY = false;
        if (r.error || !r.data) { var m = (r.error && r.error.message) || ''; toast(/could not find|does not exist|schema cache/i.test(m) ? 'Garderoba još nije uključena na serveru' : /poena/i.test(m) ? 'Nemaš dovoljno poena' : 'Kupovina nije uspela, pokušaj ponovo'); rerender(); return; }
        var row = Array.isArray(r.data) ? r.data[0] : r.data;
        W = { points: row.points || 0, earned: row.earned || 0, streak: row.streak || 0 }; applying = true; store.set('wallet', W); applying = false;
        if (!owns(id)) { OWN.push(id); store.set('own', OWN); }
        WSEL = id; rerender(); rwShow([id], 'KUPLJENO · −' + bi[3] + ' POENA');
      }, function () { WBUSY = false; toast('Nema veze sa serverom'); rerender(); });
      return true;
    }
    return false;
  }
  var A = { sb: null, loading: null, user: null, prof: store.get('profile', null), step: '', email: '', code: '', busy: false, msg: '', board: null, boardAt: 0, synced: store.get('synced', 0) };
  var G = store.get('game', null) || { best: 0, xp: 0, days: 0, last: '' };
  var RANKS = [[0, 'POČETNIK'], [200, 'TRAGAČ'], [1000, 'LOVAC'], [3000, 'MAJSTOR LOVA']];
  function pts() { return (typeof W !== 'undefined' && W && W.earned) || 0; }
  function rank() { var r = RANKS[0], n = null; RANKS.forEach(function (x) { if (pts() >= x[0]) r = x; else if (!n) n = x; }); return { name: r[1], next: n }; }
  function myNick() { return (A.prof && A.prof.nick) || (A.user ? 'Lovac' : 'Gost'); }
  function myAv() { return (A.prof && A.prof.avatar) || 'lisica'; }
  function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  (function streak() {
    var now = new Date(), today = dayKey(now), y = new Date(now.getTime() - 864e5);
    if (G.last === today) return;
    G.days = G.last === dayKey(y) ? (G.days || 0) + 1 : 1; G.last = today; store.set('game', G);
  })();

  // biblioteka za nalog se ucitava tek kad zatreba, da pocetna strana ostane brza
  function loadSb() {
    if (A.sb) return Promise.resolve(A.sb);
    if (A.loading) return A.loading;
    A.loading = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'vendor/supabase.js';
      s.onload = function () {
        try {
          A.sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
          A.sb.auth.onAuthStateChange(function (ev, session) {
            var was = A.user && A.user.id, u = session && session.user ? session.user : null;
            A.user = u;
            if (u && u.id !== was) { A.step = ''; A.msg = ''; setTimeout(pull, 0); }
            if (!u && was) rerender();
          });
          res(A.sb);
        } catch (e) { rej(e); }
      };
      s.onerror = function () { A.loading = null; rej(new Error('biblioteka nije učitana')); };
      document.head.appendChild(s);
    });
    return A.loading;
  }
  function hasSession() {
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k)) return true; } } catch (e) {}
    return /access_token=|[?&]code=/.test(location.hash + location.search);
  }
  // poziv novije funkcije na serveru; ako je baza jos nema (ispravke nisu pustene), ide stari poziv
  function rpcNew(name, args, old) { return A.sb.rpc(name, args).then(function (r) { return r && r.error && /could not find|does not exist|schema cache|PGRST202|42883/i.test((r.error.message || '') + ' ' + (r.error.code || '')) ? old() : r; }); }
  function rerender() { var y = window.scrollY; route(); window.scrollTo(0, y); }
  /* obavestenja na telefon: prijava ovog uredjaja kod servisa za slanje; salje ih provera cena, i to samo danju */
  var PK = null, PKat = 0, PS = store.get('pushOn', false), PBusy = false;
  function pushKey() {
    if (PK || Date.now() - PKat < 60000) return Promise.resolve(PK);
    PKat = Date.now();
    return getJson('data/push.json').then(function (d) { PK = (d && d.key) || null; if (location.hash === '#settings') rerender(); return PK; }, function () { return null; });
  }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function isIos() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function pushRow() {
    pushKey();
    var t = 'Obaveštenja na telefon', r = function (sub, right) { return '<div class="row"><div>' + t + '<small>' + sub + '</small></div>' + right + '</div>'; };
    var note = function (x) { return '<span class="mute" style="font-size:12px;font-weight:700;white-space:nowrap">' + x + '</span>'; };
    if (isIos() && !standalone()) return r('na iPhone-u prvo dodaj ULOV na početni ekran (Podeli → Dodaj na početni ekran), pa ih uključi odatle', note('KORAK 1'));
    if (!pushSupported()) return r('ovaj pregledač ih ne podržava', note('NEMA'));
    if (!A.user) return '<a class="row lock" href="#account"><div>' + t + '<small>pala cena, dostignut cilj, novo u tvojoj veličini · treba nalog</small></div><span class="pill">NALOG</span></a>';
    if (Notification.permission === 'denied') return r('blokirana su u podešavanjima telefona za ULOV; dozvoli ih tamo', note('BLOKIRANO'));
    if (!PK) return r('servis za slanje još nije spreman, probaj malo kasnije', note('USKORO'));
    if (PS) return r('uključena · pala cena, dostignut cilj, novo u tvojoj veličini · noću ne stižu', '<button class="btn sm" data-act="pushoff"' + (PBusy ? ' disabled' : '') + '>ISKLJUČI</button>');
    return r('pala cena, dostignut cilj, novo u tvojoj veličini · noću ne stižu', '<button class="btn sm on" data-act="pushon"' + (PBusy ? ' disabled' : '') + '>UKLJUČI</button>');
  }
  function b64u(k) { var p = '='.repeat((4 - k.length % 4) % 4), raw = atob((k + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return a; }
  function pushOn() {
    if (PBusy || !PK || !A.user) return; PBusy = true; rerender();
    var done = function (msg, ok) { PBusy = false; if (ok != null) { PS = ok; store.set('pushOn', ok); } toast(msg); rerender(); };
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { done('Obaveštenja nisu dozvoljena'); return; }
      return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(PK) }); }).then(function (sub) {
        var j = sub.toJSON();
        return rpcNew('push_register', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }, function () { return A.sb.from('push_subs').upsert({ endpoint: j.endpoint, user_id: A.user.id, p256dh: j.keys.p256dh, auth: j.keys.auth }); }).then(function (r) {
          if (r.error) { done('Prijava telefona nije uspela'); return; }
          push(true); done('Obaveštenja su uključena', true);
        });
      });
    }).catch(function () { done('Uključivanje nije uspelo'); });
  }
  function pushOff() {
    if (PBusy) return; PBusy = true; rerender();
    var done = function (msg) { PBusy = false; PS = false; store.set('pushOn', false); toast(msg); rerender(); };
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) { done('Obaveštenja su isključena'); return; }
      var ep = sub.endpoint;
      return sub.unsubscribe().then(function () { return A.sb && A.user ? A.sb.from('push_subs').delete().eq('endpoint', ep) : null; }).then(function () { done('Obaveštenja su isključena'); });
    }).catch(function () { done('Obaveštenja su isključena'); });
  }
  function slim(it) { return { id: it.id, name: it.name, price: it.price, old: it.old, off: it.off, img: it.img, url: it.url, store: it.store, cat: it.cat, profile: it.profile, sizes: it.sizes || [] }; }
  function errText(e) {
    var m = String((e && e.message) || e || '');
    if (/rate limit|too many|security purposes/i.test(m)) return 'Previše pokušaja. Probaj ponovo za koji minut.';
    if (/expired|invalid.*(token|otp)|otp/i.test(m)) return 'Kod nije ispravan ili je istekao. Zatraži novi.';
    if (/fetch|network|load failed/i.test(m)) return 'Nema veze sa serverom. Proveri internet.';
    if (/relation|does not exist|schema cache|permission denied/i.test(m)) return 'Baza još nije podešena (tabele nedostaju).';
    return m || 'Nešto nije uspelo. Probaj ponovo.';
  }
  // preuzmi stanje sa naloga; novije stanje pobedjuje, sacuvano se uvek spaja
  function m3Get() { try { var m = JSON.parse(localStorage.getItem('ulov.m3') || 'null'); return m && m.lvl ? { lvl: m.lvl, stars: m.stars || {}, best: m.best || {}, chest: m.chest || {}, bst: m.bst || null } : null; } catch (e) { return null; } }
  function m3Merge(c) {
    if (!c || !c.lvl) return;
    try {
      var l = JSON.parse(localStorage.getItem('ulov.m3') || 'null') || { lvl: 1, stars: {}, best: {}, sound: true }, k;
      l.lvl = Math.max(l.lvl || 1, c.lvl); l.stars = l.stars || {}; l.best = l.best || {}; l.chest = l.chest || {};
      for (k in (c.stars || {})) l.stars[k] = Math.max(l.stars[k] || 0, c.stars[k]);
      for (k in (c.best || {})) l.best[k] = Math.max(l.best[k] || 0, c.best[k]);
      for (k in (c.chest || {})) l.chest[k] = Math.max(l.chest[k] || 0, c.chest[k]);
      if (!l.bst && c.bst) l.bst = c.bst;
      localStorage.setItem('ulov.m3', JSON.stringify(l));
    } catch (e) {}
  }
  function pull() {
    if (!A.sb || !A.user) return;
    A.sb.from('profiles').select('*').eq('id', A.user.id).maybeSingle().then(function (r) {
      if (r.error) { A.msg = errText(r.error); rerender(); return; }
      var row = r.data;
      if (row) {
        var cloudT = Date.parse(row.updated_at) || 0, localT = store.get('mod', 0), pr = row.prefs || {};
        applying = true;
        var first = store.get('syncedUser', '') !== A.user.id;
        if (cloudT > localT || !P.done || first) {
          if (isObj(pr.p) && isObj(pr.p.sizes)) { var lj = P.jr, lq = P.dq; P = fixPrefs(pr.p); P.done = true; P.jr = jrMerge(P.jr, lj); P.dq = dqMerge(P.dq, lq); if (!P.dq) delete P.dq; store.set('prefs', P); }
          if (!first) S.hidden = {}; cleanIds(pr.h).forEach(function (k) { S.hidden[k] = 1; }); store.set('hidden', S.hidden);
          A.prof = { nick: row.nick, avatar: row.avatar }; store.set('profile', A.prof);
        } else { if (pr.p && (pr.p.jr || pr.p.dq)) { P.jr = jrMerge(P.jr, pr.p.jr); P.dq = dqMerge(P.dq, pr.p.dq); if (!P.dq) delete P.dq; store.set('prefs', P); } if (!A.prof) { A.prof = { nick: row.nick, avatar: row.avatar }; store.set('profile', A.prof); } }
        // spajanje po artiklu: sta je obrisano na jednom uredjaju ne vraca se sa drugog, a ciljna cena sa jednog ne brise onu sa drugog
        tombScan();
        var ctb = isObj(pr.tb) ? pr.tb : {}, since = first ? 0 : (store.get('synced', 0) || 0), sv = isObj(row.saved) ? row.saved : {};
        // moje brisanje koje jos nije stiglo na nalog (novije od poslednjeg cuvanja) vazi; ako je vec bilo na nalogu a artikal je opet tu, neko ga je vratio
        var mine = function (k) { return TOMB[k] > since; }, theirs = function (k) { return !first && ctb[k] > since && !NEWK[k]; };
        Object.keys(sv).forEach(function (id) { if (!S.saved[id] && !mine('s:' + id)) { var it = sv[id]; if (!isObj(it)) return; it.group = (UC[it.cat] || { group: 'none' }).group; S.saved[id] = it; } });
        Object.keys(S.saved).forEach(function (id) { if (!sv[id] && theirs('s:' + id)) delete S.saved[id]; });
        var cw = cleanWatch(row.watch || {}), lw = S.watch, mw = {};
        Object.keys(cw).forEach(function (k) { if (k in lw) mw[k] = cloudT > localT ? cw[k] : lw[k]; else if (!mine('w:' + k)) mw[k] = cw[k]; });
        Object.keys(lw).forEach(function (k) { if (!(k in cw) && !theirs('w:' + k)) mw[k] = lw[k]; });
        S.watch = cleanWatch(mw); store.set('watch', S.watch);
        Object.keys(ctb).forEach(function (k) { if (typeof ctb[k] === 'number' && (!TOMB[k] || ctb[k] > TOMB[k])) TOMB[k] = ctb[k]; }); tombScan();
        store.set('saved', S.saved); jrSeed();
        m3Merge(pr.m3);
        var g = pr.g || {};
        G.best = Math.max(G.best || 0, g.best || 0); G.xp = Math.max(G.xp || 0, g.xp || 0); G.days = Math.max(G.days || 0, g.days || 0); store.set('game', G);
        applying = false;
        Promise.all(views().map(loadGender)).then(function () { push(true, true); claim(); loadOwn(); award('visit'); rwPending(); rerender(); });
      } else {
        if (!A.prof) { A.prof = { nick: '', avatar: 'lisica' }; }
        push(true); claim(); loadOwn(); award('visit'); rwPending(); rerender();
      }
    }, function (e) { A.msg = errText(e); rerender(); });
  }
  var pushT = null, applying = false;
  var TOMB = (function (x) { return isObj(x) ? x : {}; })(store.get('tomb', {})), NEWK = (function (x) { return isObj(x) ? x : {}; })(store.get('newk', {})), PREVK = { s: Object.keys(S.saved), w: Object.keys(S.watch) };
  function tombScan() {
    var now = Date.now(), ch = false, ps = {}, pw = {}, nch = false;
    PREVK.s.forEach(function (k) { ps[k] = 1; }); PREVK.w.forEach(function (k) { pw[k] = 1; });
    Object.keys(S.saved).forEach(function (k) { if (!ps[k] && !NEWK['s:' + k]) { NEWK['s:' + k] = 1; nch = true; } }); Object.keys(S.watch).forEach(function (k) { if (!pw[k] && !NEWK['w:' + k]) { NEWK['w:' + k] = 1; nch = true; } });
    if (nch) { try { localStorage.setItem('ulov.newk', JSON.stringify(NEWK)); } catch (e0) {} }
    PREVK.s.forEach(function (k) { if (!S.saved[k] && !TOMB['s:' + k]) { TOMB['s:' + k] = now; ch = true; } }); PREVK.w.forEach(function (k) { if (!(k in S.watch) && !TOMB['w:' + k]) { TOMB['w:' + k] = now; ch = true; } });
    Object.keys(S.saved).forEach(function (k) { if (TOMB['s:' + k]) { delete TOMB['s:' + k]; ch = true; } }); Object.keys(S.watch).forEach(function (k) { if (TOMB['w:' + k]) { delete TOMB['w:' + k]; ch = true; } });
    var ks = Object.keys(TOMB).filter(function (k) { if (now - TOMB[k] > 60 * 86400e3) { delete TOMB[k]; ch = true; return false; } return true; });
    if (ks.length > 400) { ks.sort(function (a, b) { return TOMB[a] - TOMB[b]; }).slice(0, ks.length - 400).forEach(function (k) { delete TOMB[k]; }); ch = true; }
    PREVK = { s: Object.keys(S.saved), w: Object.keys(S.watch) }; if (ch) { try { localStorage.setItem('ulov.tomb', JSON.stringify(TOMB)); } catch (e) {} }
  }
  // posle odjave (ili brisanja naloga) na uredjaju ne sme da ostane nista sto bi sledeca prijava prenela u drugi nalog
  function wipeAccount() {
    applying = true;
    var keep = {}; ['done', 'gender', 'view', 'sizes', 'storesOff', 'catsOff', 'scOff', 'minOff', 'onlyUlov'].forEach(function (k) { if (k in P) keep[k] = P[k]; });
    try { ['saved', 'watch', 'hidden', 'own', 'wallet', 'profile', 'wn', 'wlog', 'alseen', 'synced', 'syncedUser', 'mod', 'game', 'pend', 'tomb', 'newk', 'cloudT'].forEach(function (k) { localStorage.removeItem('ulov.' + k); }); localStorage.removeItem('ulov.m3'); localStorage.setItem('ulov.prefs', JSON.stringify(keep)); sessionStorage.setItem('ulov.bye', '1'); } catch (e) {}
    location.hash = '#'; location.reload();
  }
  function push(now, merged) {
    if (!A.sb || !A.user) return;
    clearTimeout(pushT);
    pushT = setTimeout(function () {
      // ako je nalog u medjuvremenu menjan sa drugog uredjaja, prvo spoji pa tek onda cuvaj (inace bi ovo cuvanje pregazilo tudje izmene)
      if (!merged && store.get('syncedUser', '') === A.user.id) {
        A.sb.from('profiles').select('*').eq('id', A.user.id).maybeSingle().then(function (r) {
          var ct = r && r.data ? Date.parse(r.data.updated_at) || 0 : 0;
          if (ct && ct !== store.get('cloudT', 0)) pull(); else push(true, true);
        }, function () { push(true, true); });
        return;
      }
      var nick = String(myNick()).trim().slice(0, 20); if (nick.length < 2) nick = 'Lovac';
      tombScan();
      var sv = {}; Object.keys(S.saved).slice(0, 300).forEach(function (id) { sv[id] = slim(S.saved[id]); });
      var ts = new Date().toISOString();
      A.sb.from('profiles').upsert({ id: A.user.id, nick: nick, avatar: myAv(), prefs: { p: P, h: Object.keys(S.hidden).slice(0, 2000), g: { best: G.best, xp: G.xp, days: G.days }, m3: m3Get(), tb: TOMB }, saved: sv, watch: S.watch, updated_at: ts })
        .then(function (r) {
          if (r.error) { A.msg = errText(r.error); return; }
          NEWK = {}; try { localStorage.removeItem('ulov.newk'); } catch (e9) {}
          A.synced = Date.now(); applying = true; store.set('synced', A.synced); store.set('syncedUser', A.user.id); store.set('mod', Date.parse(ts)); store.set('cloudT', Date.parse(ts)); applying = false;
          var el = document.getElementById('syncinfo'); if (el) el.textContent = 'sačuvano na nalogu ' + ago(A.synced);
        });
    }, now ? 0 : 1500);
  }
  /* ekran naloga */
  function account() {
    var p = A.prof || { nick: '', avatar: 'lisica' }, rk = rank(), g = guest(), js = jrStats(), ttl = myTitle(), m = m3Sum(), days = streakN();
    var nT = TITLES.filter(function (t) { return jr().u[t[0]] != null; }).length, nOwn = WR ? WR.ITEMS.filter(function (i) { return owns(i[0]); }).length : 0;
    var h = top('PROFIL', 'tvoj lik, zvanje, poeni i nalog', '');
    // lik (cela figura), nadimak, rang i zvanje; ispod niz, poeni i trofeji
    h += '<div class="me hero2 pf"><a class="mav" href="#wardrobe" aria-label="Tvoj lik · otvori garderobu">' + figure(myAv(), myWear() || {}, { w: 72 }) + '</a><div class="min"><b>' + esc(p.nick || (A.user ? 'Lovac' : 'Gost')) + '</b>' +
      '<div class="pftg"><span class="pill">' + (A.user ? rk.name : 'BEZ NALOGA') + '</span>' + (ttl ? '<a class="pft" href="#journal">' + ttl + '</a>' : '<a class="pft none" href="#journal">BEZ ZVANJA</a>') + '</div>' +
      '<dl class="pfs"><div><dt>NIZ</dt><dd>' + days + '<em> ' + danW(days) + '</em></dd></div><div class="on"><dt>POENI</dt><dd>' + rsd(g ? (PEND.total || 0) : (W.points || 0)) + (g && PEND.total ? '<em> čeka</em>' : '') + '</dd></div><div><dt>ULOVA</dt><dd>' + js.n + '</dd></div></dl></div></div>' +
      '<div class="ranks">' + RANKS.map(function (r) {
        var on = rk.name === r[1], past = !on && pts() >= r[0];
        return '<div class="rk' + (on ? ' on' : past ? ' past' : '') + '"><b>' + r[1] + '</b><small>' + (on ? 'ti si ovde' : r[0] ? 'od ' + r[0] + ' ' + poenW(r[0]) + '' : 'početak') + '</small></div>';
      }).join('') + '</div>' +
      '<div class="pfn">' + [['journal', 'DNEVNIK LOVA', js.all ? (js.n ? 'ušteda ' + rsd(js.save) + ' RSD' : js.aim + ' na nišanu') + ' · zvanja ' + nT + ' / ' + TITLES.length : 'ulovi i zvanja · još je prazan', jr().nw],
        ['wardrobe', 'GARDEROBA', g ? 'komadi za tvog lika · uz nalog' : 'imaš ' + nOwn + ' ' + komW(nOwn) + ' · ' + rsd(W.points || 0) + ' ' + poenW((W.points || 0)) + ''],
        ['game', 'IGRA ČOPOR', 'nivo ' + m[0] + ' · ' + m[1] + ' ' + zvW(m[1]) + ''],
        ['settings', 'PODEŠAVANJA', 'veličine, radnje, obaveštenja']].map(function (x) { return '<a class="pfe" href="#' + x[0] + '"><b>' + x[1] + (x[3] ? '<i class="dot" aria-label="novo"></i>' : '') + '</b><small>' + x[2] + '</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></a>'; }).join('') + '</div>' +
      '<div class="cols acc' + (g ? ' gst' : '') + '"><div>';
    var avs = '<div class="avgrid' + (WR && WR.AVP && WR.AVP.length === 4 ? ' av16' : '') + '">' + AV.map(function (a) {
      return '<button class="avb' + (myAv() === a[0] ? ' on' : '') + '" data-act="avatar" data-id="' + a[0] + '" aria-label="' + a[1] + '" aria-pressed="' + (myAv() === a[0]) + '">' + avatar(a[0], 160) + '</button>';
    }).join('') + (WR && WR.AVP ? WR.AVP.map(function (a) {
      var has = owns('av_' + a[0]);
      return '<button class="avb prem' + (myAv() === a[0] ? ' on' : '') + (has ? '' : ' lock') + '" data-act="' + (has ? 'avatar' : 'avlock') + '" data-id="' + a[0] + '" aria-label="' + esc(a[1]) + (has ? '' : ', osvaja se: ' + esc(WR.source('av_' + a[0]))) + '" aria-pressed="' + (myAv() === a[0]) + '">' + avatar(a[0], 160) + (has ? '' : '<svg class="lk" viewBox="0 0 22 22" aria-hidden="true"><path d="M6 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.500"/><rect x="3" y="10" width="16" height="11" fill="currentColor"/></svg>') + '</button>';
    }).join('') : '') + '</div>';
    if (g) {
      h += '<div class="grp" style="margin-top:0">TVOJ LOVAC</div>' + avs + dqBlock() + '</div><div>';
    } else {
      h += '<div class="grp" style="margin-top:0">NADIMAK</div><input id="nick" class="fld" maxlength="20" autocomplete="nickname" placeholder="kako da te zovemo" value="' + esc(p.nick || '') + '" aria-label="Nadimak">' +
        '<div class="grp">AVATAR</div>' + avs + '<div class="list grow pfl"><a class="row" href="#journal"><div>Zvanje pored nadimka<small>' + (ttl ? ttl.toLowerCase() + ' · menja se u dnevniku lova' : 'osvoji ga u dnevniku lova') + '</small></div><span class="pill">DNEVNIK</span></a></div></div><div>';
    }
    h += '<div class="grp" style="margin-top:0">' + (A.user ? 'NALOG' : 'PRIJAVA') + '</div>';
    if (A.user) {
      h += '<div class="list grow"><div class="row"><div style="min-width:0"><span class="clip">' + esc(A.user.email || 'prijavljen') + '</span><small id="syncinfo">' + (A.synced ? 'sačuvano na nalogu ' + ago(A.synced) : 'povezujem…') + '</small></div><span class="pill">PRIJAVLJEN</span></div>' +
        '<div class="row"><div style="flex:1;min-width:0"><label for="npass">Nova lozinka</label><small>ako želiš da je promeniš</small><input id="npass" class="imp" type="password" autocomplete="new-password" placeholder="najmanje 8 znakova"></div><button class="btn sm" data-act="setpass">SAČUVAJ</button></div>' +
        '<div class="row"><div>Odjava<small>podaci ostaju na ovom uređaju i na nalogu</small></div><button class="btn sm" data-act="signout">ODJAVI SE</button></div>' +
        '<div class="row"><div>Obriši nalog<small>' + (A.del ? 'briše se mejl, nadimak, poeni, rezultat i sve sačuvano na nalogu · ne može da se vrati' : 'trajno uklanja nalog i sve podatke uz njega') + '</small></div><button class="btn sm' + (A.del ? ' danger' : '') + '" data-act="delacc">' + (A.del ? 'POTVRDI BRISANJE' : 'OBRIŠI') + '</button></div></div>';
    } else if (A.step === 'link') {
      h += '<p class="mute lead">Poslali smo link za prijavu na <b style="color:var(--ink)">' + esc(A.email) + '</b>. Otvori mejl na ovom uređaju i klikni na link. Posle prijave možeš da postaviš novu lozinku.</p>' +
        '<div class="two"><button class="btn" data-act="sendlink">POŠALJI PONOVO</button><button class="btn" data-act="othermail">NAZAD</button></div>';
    } else {
      h += '<div class="bonus"><b>TVOJE STVARI SVUDA</b><small>sačuvano, ciljne cene i veličine na telefonu i računaru · uz to +' + (100 + (PEND.total || 0)) + ' poena za tvog lovca</small></div>' +
        '<input id="email" class="fld" type="email" inputmode="email" autocomplete="email" placeholder="tvoj mejl" value="' + esc(A.email) + '" aria-label="Mejl">' +
        '<input id="pass" class="fld" style="margin-top:8px" type="password" autocomplete="current-password" placeholder="lozinka (najmanje 8 znakova)" value="' + esc(A.pass || '') + '" aria-label="Lozinka">' +
        '<a class="cta' + (A.busy ? ' busy' : '') + '" href="#" data-act="login">' + (A.busy ? 'SAMO TREN…' : 'PRIJAVI SE') + '</a>' +
        '<div class="two"><button class="btn" data-act="signup">NAPRAVI NALOG</button><button class="btn" data-act="sendlink">ZABORAVLJENA LOZINKA</button></div>';
    }
    if (A.msg) h += '<div class="row warn" role="status"><div>' + esc(A.msg) + '</div></div>';
    if (g) h += '<div class="grp">SA NALOGOM DOBIJAŠ</div><div class="list perks grow">' + [['Isti podaci svuda', 'veličine, sačuvano, praćenje i dnevnik na telefonu i računaru'], ['Ništa se ne gubi', 'ako promeniš telefon ili obrišeš pregledač, sve te čeka na nalogu'], ['Poeni i garderoba', 'za dolazak, zadatke i sačuvan artikal · troše se na komade za tvog lovca'], ['Mesto na rang listi', 'tvoj zbir u igri Čopor vide i drugi']].map(function (x) { return '<div class="row"><i class="lk" aria-hidden="true"></i><div>' + x[0] + '<small>' + x[1] + '</small></div></div>'; }).join('') + '</div>';
    else h += dqBlock();
    return h + '</div></div>';
  }

  /* poeni: dodeljuje ih server (funkcija award), ovde se samo prikazuju */
  var W = store.get('wallet', null) || { points: 0, earned: 0, streak: 0 };
  var AMT = { visit: 10, game: 20, save: 5, watch: 5, share: 5, like: 5, quests: 15 }, PEND = store.get('pend', null) || { total: 0, day: '', k: {} }, NUDGE = null;
  function today() { return dayKey(new Date()); }
  function guest() { return !A.user && !hasSession(); }
  function award(kind) {
    if (!A.user) {                                      // gost: poeni se sabiraju sa strane i cekaju nalog (ista pravila kao na serveru)
      if (!guest() || !AMT[kind]) return;
      if (PEND.day !== today()) { PEND.day = today(); PEND.k = {}; }
      if (PEND.k[kind]) return;
      PEND.k[kind] = 1; PEND.total = Math.min(300, (PEND.total || 0) + AMT[kind]); store.set('pend', PEND);
      return;
    }
    if (!A.sb) return;
    A.sb.rpc('award', { p_kind: kind }).then(function (r) {
      if (r.error || !r.data) return;
      var row = Array.isArray(r.data) ? r.data[0] : r.data; if (!row) return;
      var gain = (row.points || 0) - (W.points || 0);
      W = { points: row.points || 0, earned: row.earned || 0, streak: row.streak || 0 }; applying = true; store.set('wallet', W); applying = false;
      if (gain > 0) { toast('+' + gain + ' ' + poenW(gain) + ''); rerender(); }
      if (kind === 'visit') { claimRewards(); if (PACK) PACK.touch(packCtx()); }
    }, function () {});
  }

  function claim() {                                    // bonus dobrodoslice + poeni koji su cekali; server ga daje samo jednom po nalogu
    if (!A.sb || !A.user) return;
    A.sb.rpc('welcome', { p_pending: PEND.total || 0 }).then(function (r) {
      if (r.error || !r.data) return;
      var row = Array.isArray(r.data) ? r.data[0] : r.data; if (!row) return;
      var gain = (row.points || 0) - (W.points || 0);
      W = { points: row.points || 0, earned: row.earned || 0, streak: row.streak || 0 }; applying = true; store.set('wallet', W); applying = false;
      PEND = { total: 0, day: '', k: {} }; store.set('pend', PEND);
      if (gain > 0) toast('+' + gain + ' ' + poenW(gain) + ' dobrodošlice'); rerender();
    }, function () {});
  }
  function nudge() {                                    // poziv gostu da napravi nalog: najvise jednom dnevno, moze da se zatvori
    if (!guest() || !earned()) return '';
    var n = NUDGE || (store.get('nudgeDay', '') !== today() ? { t: 'Sačuvano na svim uređajima', s: 'Sa nalogom su ti sačuvane stvari i ciljne cene i na telefonu i na računaru' + (PS ? ', a javljamo ti kad pojeftine.' : '.') } : null);
    if (!n) return '';
    return '<div class="nudge"><div class="nin"><b>' + esc(n.t) + '</b><small>' + esc(n.s) + '</small></div><a class="pill" href="#account">NAPRAVI NALOG</a><button class="nx" data-act="nudgex" aria-label="Zatvori">' + XICON + '</button></div>';
  }

  /* igra Copor (spoji tri): partija je na stranici igra/, a ovde su ulaz, napredak i vrh rang liste */
  var GB = null, GBat = 0;
  function loadGameBoard() {
    if (Date.now() - GBat < 45000) return; GBat = Date.now();
    loadSb().then(function (sb) { return sb.from('board').select('id,nick,avatar,best,streak').order('best', { ascending: false }).limit(4); })
      .then(function (r) { GB = r.error ? [] : (r.data || []); if (location.hash === '#game') rerender(); loadLooks(GB.map(function (x) { return x.id; })); }, function () { GB = []; });
  }
  function loadLooks(ids) {
    if (!ids.length || !WR || !A.sb) return;
    A.sb.from('looks').select('id,wear').in('id', ids).then(function (r) {
      if (r.error || !r.data) return; r.data.forEach(function (x) { LOOKS[x.id] = WR.clean(x.wear); }); if (location.hash === '#game') rerender();
    }, function () {});
  }
  function hub() {
    var m = null; try { m = JSON.parse(localStorage.getItem('ulov.m3') || 'null'); } catch (e) {}
    m = m && m.lvl ? m : { lvl: 1, stars: {}, best: {} };
    var MAX = 80, tot = 0, st = 0, k; for (k in m.best) tot += m.best[k]; for (k in (m.chest || {})) tot += m.chest[k]; for (k in m.stars) st += m.stars[k];   // zbir kao u igri: rekordi po nivou + nagrade zona
    var from = Math.max(1, Math.min(MAX - 4, m.lvl - 2)), nodes = '';
    for (var n = from; n < from + 5; n++) {
      var s = m.stars[n] || 0, cls = n < m.lvl || s ? 'done' : n === m.lvl ? 'cur' : 'lock';
      nodes += '<div class="ghn ' + cls + '">' + (cls === 'lock' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="11" width="12" height="8"/><path d="M9 11V8.500a3 3 0 0 1 6 0V11"/></svg>' : '<b>' + n + '</b>') + '<i>' + (cls === 'done' ? '★★★'.slice(0, s) + '<em>' + '★★★'.slice(s) + '</em>' : cls === 'cur' ? 'SADA' : '') + '</i></div>';
    }
    // zona u kojoj je igrac: ime i boja kao na mapi u igri
    var GZ = [['ŠUMARAK', '#c8ff2e'], ['PROPLANAK', '#ffd23f'], ['POTOK', '#39d0ff'], ['KLISURA', '#ff7a3d'], ['BRDO', '#b48cff'], ['MAGLA', '#bfe9ff'], ['GREBEN', '#ff7ab8'], ['VRH', '#f4f4f0']];
    var zi = Math.min(GZ.length - 1, Math.floor((Math.min(MAX, m.lvl) - 1) / 10)), zn = Math.min(10, Math.max(0, m.lvl - 1 - zi * 10));
    var L = m.lives || { n: 5, t: 0 }, ln = L.n; if (ln < 5 && L.t) ln = Math.min(5, ln + Math.floor((Date.now() - L.t) / 1200000)); ln = Math.max(0, Math.min(5, ln || 0));
    var zit = WR && !(m.chest && m.chest[(zi + 1) * 10]) ? WR.zoneItem(zi + 1) : null;
    var hearts = ''; for (var hi = 0; hi < 5; hi++) hearts += '<svg viewBox="0 0 24 24" class="' + (hi < ln ? 'on' : '') + '" aria-hidden="true"><path d="M12 20s-7-4.400-7-9.500A4 4 0 0 1 12 8a4 4 0 0 1 7 2.500C19 15.600 12 20 12 20z"/></svg>';
    var h = top('ČOPOR', 'igra u ULOV-u · spoji tri · ' + MAX + ' nivoa');
    h += '<div class="ghero" style="--zc:' + GZ[zi][1] + '"><div class="ghz"><span>ZONA ' + (zi + 1) + ' OD ' + GZ.length + '</span><b>' + GZ[zi][0] + '</b><span class="ghl" role="img" aria-label="Životi: ' + ln + ' od 5">' + hearts + '</span></div>' +
      '<div class="ghtop"><div class="ghlvl"><small>SLEDEĆI NIVO</small><b>' + m.lvl + '</b></div>' +
      '<div class="ghav" aria-hidden="true">' + avatar('lisica', 56) + avatar('vuk', 56) + avatar('sova', 56) + avatar('zec', 56) + '</div></div>' +
      '<div class="ghpath" aria-hidden="true">' + nodes + '</div>' +
      '<div class="ghzp"><div class="ometer"><i style="width:' + Math.max(2, zn * 10) + '%"></i></div><p><span>' + zn + ' / 10 u zoni</span><span>' + (zit ? 'nagrada zone: ' + esc(zit[2]) : 'nagrada zone: +500 bodova i pojačanja') + '</span></p>' + (m.ws >= 1 ? '<p class="ghws"><span>niz pobeda: ' + m.ws + '</span><span>' + (m.ws < 3 ? 'još ' + (3 - m.ws) + ' do strele na startu' : m.ws < 5 ? 'strela na startu · još ' + (5 - m.ws) + ' do bombe' : 'strela i bomba na startu') + '</span></p>' : '') + (function () { var d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); return m.lvl >= 4 ? '<p class="ghws"><span>dnevni lov' + ((m.dd === k) && m.dn ? ' · niz ' + m.dn : '') + '</span><span>' + (m.dd === k ? 'ulovljen · novi sutra' : 'čeka te · nagrada za pobedu') + '</span></p>' : ''; })() + '</div>' +
      '<div class="ghst"><div><small>BODOVI</small><b>' + rsd(tot) + '</b></div><div><small>ZVEZDICE</small><b>' + st + '<em> / ' + (MAX * 3) + '</em></b></div><div><small>PREĐENO</small><b>' + (m.lvl - 1) + '<em> / ' + MAX + '</em></b></div></div>' +
      '<a class="cta" href="igra/">IGRAJ NIVO ' + m.lvl + ' →</a></div>';
    var rows = (GB || []).slice(0, A.user ? 4 : 3).map(function (r, i) {
      return '<div class="row brow' + (A.user && r.id === A.user.id ? ' mine' : '') + '"><span class="bn">' + (i + 1) + '</span>' + avatar(r.avatar, 36, LOOKS[r.id]) + '<div class="bnick"><span class="clip">' + esc(r.nick) + '</span><small>nivo ' + ((r.streak || 0) + 1) + '</small></div><b>' + rsd(r.best) + '</b></div>';
    });
    var want = GB ? 0 : 1;
    while (rows.length < want) rows.push('<div class="row brow free"><span class="bn">' + (rows.length + 1) + '</span><span class="ghfree"></span><div class="bnick"><span class="clip">' + (GB ? 'Slobodno mesto' : 'Učitavam…') + '</span><small>' + (GB ? 'pređi nivo i zauzmi ga' : 'treba internet veza') + '</small></div><b>—</b></div>');
    if (!A.user) rows.push('<a class="row lock" href="#account"><div>Sa nalogom<small>mesto na rang listi, nagrade za niz i komadi iz garderobe</small></div><span class="pill">NALOG</span></a>');
    var ic = function (p) { return '<span class="ghic"><svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg></span>'; };
    h += '<div class="ghs">' + dqBlock() + streakStrip() + '<a class="row wdlink" href="#wardrobe"><div>Garderoba<small>' + (guest() ? 'komadi za tvog lika · probaj kako stoje' : wantLine() ? esc(wantLine().toLowerCase()) : 'imaš ' + (W.points || 0) + ' ' + poenW((W.points || 0)) + ' · potroši ih na komade za lika') + '</small></div><span class="pill">OTVORI</span></a></div>';
    if (PACK) h += '<div class="ghp">' + PACK.hubHtml(packCtx()) + '</div>';
    h += '<div class="cols gh"><div><div class="grp">RANG LISTA</div><div class="list">' + rows.join('') + '</div></div>' +
      '<div><div class="grp">KAKO SE IGRA</div><div class="list">' +
      '<div class="row">' + ic('<rect x="3" y="9" width="5" height="6"/><rect x="9.500" y="9" width="5" height="6"/><rect x="16" y="9" width="5" height="6"/>') + '<div>Spoji tri iste<small>prevuci figuru na susedno polje</small></div></div>' +
      '<div class="row">' + ic('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>') + '<div>Četiri u nizu prave strelu<small>čisti ceo red ili kolonu</small></div></div>' +
      '<div class="row">' + ic('<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>') + '<div>Ugao ili T pravi bombu<small>čisti polja oko sebe</small></div></div>' +
      '<div class="row">' + ic('<path d="M7 7l9 9M17 8v9H8"/>') + '<div>Pet u nizu pravi ULOV<small>čisti sve figure jedne vrste</small></div></div></div></div></div>';
    return h;
  }
  function accountAct(act, id) {
    if (act === 'avlock') { toast('Retki ulov · osvaja se: ' + (WR ? WR.source('av_' + id) : '')); return true; }
    if (act === 'avatar') { A.prof = A.prof || { nick: '', avatar: 'lisica' }; if (A.prof.avatar !== id) { A.prof.avatar = id; store.set('profile', A.prof); var an = AV.filter(function (x) { return x[0] === id; })[0]; toast('Tvoj lovac: ' + (an ? an[1] : id)); } return true; }
    if (act === 'othermail') { A.step = ''; A.code = ''; A.msg = ''; return true; }
    if (act === 'login' || act === 'signup' || act === 'sendlink') {
      var ee = document.getElementById('email'), em = String((ee && ee.value) || A.email || '').trim().toLowerCase(), pe = document.getElementById('pass'), pw = pe ? pe.value : (A.pass || '');
      A.email = em; A.pass = pw;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { A.msg = 'Upiši ispravan mejl.'; return true; }
      if (act !== 'sendlink' && pw.length < 8) { A.msg = 'Lozinka mora imati najmanje 8 znakova.'; return true; }
      if (A.busy) return true;
      A.busy = true; A.msg = ''; A.email = em;
      loadSb().then(function (sb) {
        if (act === 'login') return sb.auth.signInWithPassword({ email: em, password: pw });
        if (act === 'signup') return sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.origin + location.pathname } });
        return sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: false } });
      }).then(function (r) {
        A.busy = false;
        if (r.error) A.msg = /invalid login/i.test(r.error.message || '') ? 'Mejl ili lozinka nisu tačni. Ako nemaš nalog, tapni NAPRAVI NALOG.' : /already registered|already been registered/i.test(r.error.message || '') ? 'Nalog sa ovim mejlom već postoji. Tapni PRIJAVI SE.' : errText(r.error);
        else if (act === 'sendlink') A.step = 'link';
        else if (act === 'signup' && !(r.data && r.data.session)) A.msg = 'Nalog je napravljen. Potvrdi ga klikom na link koji smo poslali na mejl, pa se prijavi.';
        else { A.pass = ''; toast(act === 'signup' ? 'Nalog je napravljen' : 'Prijavljen si'); }
        rerender();
      }, function (e) { A.busy = false; A.msg = errText(e); rerender(); });
      return true;
    }
    if (act === 'setpass') {
      var np = document.getElementById('npass'), nv = np ? np.value : '';
      if (nv.length < 8) { A.msg = 'Lozinka mora imati najmanje 8 znakova.'; return true; }
      A.sb.auth.updateUser({ password: nv }).then(function (r) { A.msg = r.error ? errText(r.error) : ''; if (!r.error) toast('Lozinka je sačuvana'); rerender(); });
      return true;
    }
    if (act === 'pushon') { pushOn(); return true; }
    if (act === 'pushoff') { pushOff(); return true; }
    if (act === 'delacc') {
      if (!A.del) { A.del = true; rerender(); setTimeout(function () { if (A.del) { A.del = false; if (location.hash === '#account') rerender(); } }, 8000); return true; }
      A.del = false; if (!A.sb || !A.user) return true;
      A.sb.rpc('delete_me').then(function (r) {
        if (r.error) { toast('Brisanje nije uspelo, probaj kasnije'); rerender(); return; }
        ['profile', 'wallet', 'synced', 'mod', 'pushOn', 'pend'].forEach(function (k) { try { localStorage.removeItem('ulov.' + k); } catch (e) {} });
        A.sb.auth.signOut().then(function () { A.user = null; A.prof = null; wipeAccount(); });
      }, function () { toast('Brisanje nije uspelo, probaj kasnije'); });
      return true;
    }
    if (act === 'signout') { if (A.sb) { clearTimeout(pushT); A.sb.auth.signOut().then(function () { A.user = null; wipeAccount(); }); } return true; }
    return false;
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'email') A.email = t.value;
    else if (t.id === 'pass') A.pass = t.value;
    else if (t.id === 'nick') { A.prof = A.prof || { nick: '', avatar: 'lisica' }; A.prof.nick = t.value.slice(0, 20); store.set('profile', A.prof); var nm = document.querySelector('.me .min b'); if (nm) nm.textContent = A.prof.nick || (A.user ? 'Lovac' : 'Gost'); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (e.target.id === 'pass' || e.target.id === 'email') { accountAct('login'); rerender(); }
  });

  /* ---------- dnevnik lova: trag svakog artikla koji je sacuvan (s), stigao do ciljne cene (c), dobio tvoju velicinu (v)
     ili otvoren u radnji (g). Cuva se u P.jr, pa ide na nalog sa ostalim podesavanjima. Bez servera: racuna se na uredjaju. ---------- */
  var JR_MAX = 150, JLIM = 8;
  // izmena koju nije napravio korisnik (prelazak dana, zapis koji je stigao sam): cuva se bez pomeranja vremena izmene,
  // da stanje sa ovog uredjaja ne pregazi novije stanje naloga sa drugog uredjaja
  function quiet(k, v) { var a = applying; applying = true; store.set(k, v); applying = a; }
  function artW(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'artikal' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'artikla' : 'artikala'; }
  function art(n) { return rsd(n) + ' ' + artW(n); }
  function trofW(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'trofej' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'trofeja' : 'trofeja'; }
  function few(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 1 : 2; }
  function poenW(n) { return few(n) === 0 ? 'poen' : 'poena'; }
  function zvW(n) { return ['zvezdica', 'zvezdice', 'zvezdica'][few(n)]; }
  function komW(n) { return few(n) === 0 ? 'komad' : 'komada'; }
  function zvanjaW(n) { return ['novo zvanje', 'nova zvanja', 'novih zvanja'][few(n)]; }
  function danW(n) { return n % 10 === 1 && n % 100 !== 11 ? 'dan' : 'dana'; }
  function jr() { var j = P.jr; if (!j || typeof j !== 'object' || Array.isArray(j)) j = P.jr = {}; if (!Array.isArray(j.l)) j.l = []; if (!j.u || typeof j.u !== 'object') j.u = {}; if (!j.q || typeof j.q !== 'object') j.q = {}; return j; }
  function jrKey(e) { return e.k + '|' + e.i + (e.k === 'c' ? '|' + (e.t || 0) : ''); }
  function jrAdd(k, it, t, d) {
    if (!it || !it.id) return false;
    var J = jr(), e = { k: k, i: String(it.id), n: String(it.name || '').slice(0, 70), s: it.store || '', p: Math.round(it.price) || 0, o: Math.round(Math.max(it.old || 0, it.price || 0)) || 0, c: it.cat || '', d: d == null ? Date.now() : d };
    if (t) e.t = t;
    var key = jrKey(e); if (J.l.some(function (x) { return jrKey(x) === key; })) return false;
    if (e.d) J.l.unshift(e); else J.l.push(e);
    if (J.l.length > JR_MAX) J.l.length = JR_MAX;
    return true;
  }
  function jrClean(j) {
    var o = { l: [], u: {}, t: '', q: {} }; if (!j || typeof j !== 'object') return o; if (j.v === 1) o.v = 1; if (j.v2 === 1) o.v2 = 1; if (j.nw) { o.nw = +j.nw || 1; if (typeof j.nwt === 'string') o.nwt = j.nwt.slice(0, 40); }
    if (j.q && typeof j.q === 'object') Object.keys(j.q).slice(0, 40).forEach(function (k) { if (k.length < 200 && +j.q[k] > Date.now() - 14 * 864e5) o.q[k] = +j.q[k]; });
    (Array.isArray(j.l) ? j.l : []).slice(0, 400).forEach(function (e) {
      if (!e || typeof e !== 'object' || typeof e.k !== 'string' || e.k.length !== 1 || 'scvgk'.indexOf(e.k) < 0 || typeof e.i !== 'string' || e.i.length > 200) return;
      var x = { k: e.k, i: e.i, n: String(e.n || '').slice(0, 70), s: String(e.s || '').slice(0, 30), p: Math.round(+e.p) || 0, o: Math.round(+e.o) || 0, c: String(e.c || '').slice(0, 20), d: +e.d || 0 };
      if (+e.t) x.t = Math.round(+e.t); o.l.push(x);
    });
    if (j.u && typeof j.u === 'object') TITLES.forEach(function (t) { if (j.u[t[0]] != null) o.u[t[0]] = +j.u[t[0]] || 0; });
    if (typeof j.t === 'string' && TI[j.t]) o.t = j.t;
    if (j.seen) o.seen = 1;
    return o;
  }
  // dva dnevnika (uredjaj i nalog) postaju jedan: svaki trag jednom, zvanje ostaje osvojeno
  function jrMerge(a, b) {
    a = jrClean(a); b = jrClean(b); var seen = {}, l = [];
    a.l.concat(b.l).forEach(function (e) { var k = jrKey(e); if (!seen[k]) { seen[k] = 1; l.push(e); } });
    l.sort(function (x, y) { return y.d - x.d; }); a.l = l.slice(0, JR_MAX);
    Object.keys(b.u).forEach(function (k) { a.u[k] = a.u[k] != null ? Math.min(a.u[k], b.u[k]) : b.u[k]; });
    a.t = a.t || b.t; if (b.seen) a.seen = 1; if (b.v === 1) a.v = 1; if (b.v2 === 1 && a.v2 === 1) a.v2 = 1; else delete a.v2; if (b.nw) a.nw = 1;
    Object.keys(b.q).forEach(function (k) { if (!a.q[k]) a.q[k] = b.q[k]; }); a.l.forEach(function (e) { if (e.k === 'k') delete a.q[e.i]; });
    return a;
  }
  // stari korisnik: dnevnik se prvi put puni onim sto vec ima (sacuvano i istorija pracenja), bez datuma gde ga ne znamo
  function jrSeed() {
    var J = jr(), have = {}, ch = false; J.l.forEach(function (e) { if (e.k === 's') have[e.i] = 1; });
    Object.keys(S.saved).forEach(function (id) { var it = S.saved[id]; if (!have[id] && it && it.id) ch = jrAdd('s', it, 0, 0) || ch; });
    if (J.v !== 1) {
      store.get('wlog', []).forEach(function (x) {
        var id = String(x.k || '').split('|')[0], sv = S.saved[id]; if (!id) return;
        jrAdd(x.t ? 'c' : 'v', { id: id, name: x.n, store: x.s, price: x.p, old: sv ? sv.old : x.p, cat: sv ? sv.cat : '' }, x.t || 0, x.d || 0);
      });
      J.v = 1; if (!J.l.length) J.seen = 1; ch = true;
    }
    if (J.v2 !== 1) { J.u = {}; J.v2 = 1; ch = true; }                             // zvanja po novim pravilima: ulov je samo ono sto je potvrdjeno
    if (ch) { jrCheck(true); quiet('prefs', P); }
  }
  // ULOVLJENO je samo ono sto je korisnik potvrdio (otvorio u radnji pa odgovorio DA). Samo to ulazi u ustedu.
  // Sve ostalo (sacuvano, cilj, velicina, otvoreno u radnji) je NA NISANU: trag bez tvrdnje o kupovini.
  function jrStats() {
    var J = jr(), got = {}, all = {}, s = { n: 0, save: 0, max: 0, top: null, cat: {}, grp: {}, st: {}, days: {}, k: { s: 0, c: 0, v: 0, g: 0, k: 0 } };
    J.l.forEach(function (e) {
      s.k[e.k] = (s.k[e.k] || 0) + 1; if (e.d) s.days[dayKey(new Date(e.d))] = 1; all[e.i] = 1;
      if (e.k !== 'k' || got[e.i]) return;
      var sv = Math.max(0, e.o - e.p), off = e.o > e.p ? Math.min(99, Math.round(100 * sv / e.o)) : 0;
      got[e.i] = 1; s.n++; s.save += sv; if (e.c) s.cat[e.c] = (s.cat[e.c] || 0) + 1; var g = (UC[e.c] || {}).group; if (g && g !== 'none') s.grp[g] = 1; if (e.s) s.st[e.s] = 1;
      if (off > s.max || !s.top) { s.max = Math.max(s.max, off); s.top = e; }
    });
    s.all = Object.keys(all).length; s.aim = Object.keys(all).filter(function (k) { return !got[k]; }).length;
    s.nd = Object.keys(s.days).length; s.ng = Object.keys(s.grp).length; s.ns = Object.keys(s.st).length;
    s.w = Object.keys(S.watch).length + s.k.c; s.q = (P.dq && +P.dq.n) || 0; s.sn = streakN(); s.set = 0;
    if (WR && WR.setProgress && !guest()) { var sp = WR.setProgress(OWN); for (var sk in sp) if (sp[sk].full) s.set = 1; }
    return s;
  }
  // zvanja: [oznaka, naziv, uslov, koliko je sada, koliko treba, kako se ispisuje napredak]
  var TITLES = [
    ['nisan', 'NA NIŠANU', 'postavi prvu ciljnu cenu', function (s) { return s.w; }, 1],
    ['niz3', 'TRI DANA ZAREDOM', 'niz od 3 dana', function (s) { return s.sn; }, 3],
    ['ulov1', 'PRVI ULOV', 'potvrdi da si uzeo artikal koji si otvorio u radnji', function (s) { return s.n; }, 1],
    ['u50', 'ULOV OD −50%', 'ulovljen artikal sa popustom od 50% ili više', function (s) { return s.max; }, 50, 'pct'],
    ['strpljiv', 'STRPLJIV LOVAC', 'cena stigne do tvog cilja', function (s) { return s.k.c; }, 1],
    ['broj', 'DOČEKAN BROJ', 'stigne veličina koju si čekao', function (s) { return s.k.v; }, 1],
    ['patike', 'LOVAC NA PATIKE', '3 ulova iz obuće', function (s) { return s.cat.obuca || 0; }, 3],
    ['outfit', 'OD GLAVE DO PETE', 'ulov iz gornjih delova, donjih delova i obuće', function (s) { return s.ng; }, 3],
    ['u70', 'ULOV OD −70%', 'ulovljen artikal sa popustom od 70% ili više', function (s) { return s.max; }, 70, 'pct'],
    ['revir', 'TRI REVIRA', 'ulovi iz 3 različite radnje', function (s) { return s.ns; }, 3],
    ['u10k', '10 000 U DŽEPU', 'potvrđena ušteda od 10 000 RSD', function (s) { return s.save; }, 10000, 'rsd'],
    ['sedam', 'SEDAM DANA U LOVU', 'niz od 7 dana', function (s) { return s.sn; }, 7],
    ['komplet', 'KOMPLET', 'sakupi sve komade jedne linije u garderobi', function (s) { return s.set; }, 1],
    ['snajper', 'SNAJPER', '3 dostignute ciljne cene', function (s) { return s.k.c; }, 3],
    ['zbirka', 'ZBIRKA', '10 ulova', function (s) { return s.n; }, 10],
    ['redovan', 'REDOVAN', 'sva tri dnevna zadatka 10 dana', function (s) { return s.q; }, 10]
  ], TI = {};
  TITLES.forEach(function (t) { TI[t[0]] = t; });
  function myTitle() { var J = P.jr; return J && J.t && J.u && J.u[J.t] != null && TI[J.t] ? TI[J.t][1] : ''; }
  // provera zvanja posle svake promene u dnevniku; novo zvanje se javlja jednom
  function jrCheck(silent) {
    var J = jr(), s = jrStats(), fresh = [];
    TITLES.forEach(function (t) { if (J.u[t[0]] == null && t[3](s) >= t[4]) { J.u[t[0]] = silent ? 0 : Date.now(); fresh.push(t); } });
    if (!fresh.length) return false;
    if (!J.t) J.t = fresh[0][0];
    if (!silent) { J.nw = (+J.nw || 0) + fresh.length; J.nwt = fresh[fresh.length - 1][1]; dqRefresh(); }                 // javlja se mirno, porukom u ZA TEBE
    return true;
  }
  // dostignut cilj i pristigla velicina ostavljaju trag cim se podaci ucitaju, ne samo kad se otvori Pracenje
  function jrScan(al) {
    var ch = false;
    al.forEach(function (a) { if (a.kind === 'cilj') ch = jrAdd('c', a.it, a.was) || ch; else if (a.kind === 'vel') ch = jrAdd('v', a.it) || ch; });
    if (ch) { jrCheck(); quiet('prefs', P); }
  }
  function jdate(t) { if (!t) return 'ranije'; var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
  var JK = { s: 'SAČUVANO', c: 'CILJ', v: 'VELIČINA', g: 'U RADNJI', k: 'ULOVLJENO' };
  function askRow(id, nm) { return '<div class="row ask"><div>Jesi li uzeo?<small>' + (nm ? esc(nm) + ' · ' : '') + 'samo potvrđeno ulazi u uštedu</small></div><span class="askb"><button class="btn sm on" data-act="jyes" data-id="' + esc(id) + '">DA</button><button class="btn sm" data-act="jno" data-id="' + esc(id) + '">NE</button></span></div>'; }
  function jrow(e) {
    var live = byId(e.i), off = e.o > e.p ? Math.min(99, Math.round(100 * (e.o - e.p) / e.o)) : 0;
    var inner = '<div class="jn"><b>' + esc(e.n) + '</b><small>' + esc(storeName(e.s)) + ' · ' + rsd(e.p) + ' RSD' + (off ? ' · −' + off + '%' : '') + (e.k === 'c' && e.t ? ' · cilj ' + rsd(e.t) : '') + '</small></div><div class="jt"><span class="wtag' + (e.k === 's' ? ' wait' : '') + '">' + JK[e.k] + '</span><i>' + jdate(e.d) + '</i></div>';
    return live ? '<a class="row jrow" href="#i-' + encodeURIComponent(e.i) + '">' + inner + '</a>' : '<div class="row jrow">' + inner + '</div>';
  }
  var TGO = { niz3: 'game', komplet: 'wardrobe', nisan: 'watch', ulov1: 'saved', u50: 'best', outfit: '', patike: 'c-obuca', u70: 'best', revir: '', u10k: 'best', strpljiv: 'watch', broj: 'watch', zbirka: 'best', sedam: '', snajper: 'watch', redovan: 'game' };
  function tprog(t, cur) { return t[5] === 'pct' ? (cur ? 'najviše −' + cur + '%' : 'još ništa') : t[5] === 'rsd' ? rsd(cur) + ' / ' + rsd(t[4]) : cur + ' / ' + t[4]; }
  function journal() {
    var J = jr(), s = jrStats(), nT = TITLES.filter(function (t) { return J.u[t[0]] != null; }).length, lim = S.jlim || JLIM;
    var got = J.l.filter(function (e) { return e.k === 'k'; }), gotId = {}, RK = { c: 3, v: 2, g: 1, s: 0 }, byI = {}, aim = [], ask = Object.keys(J.q);
    got.forEach(function (e) { gotId[e.i] = 1; });
    J.l.forEach(function (e) { if (e.k === 'k' || gotId[e.i]) return; var o = byI[e.i]; if (!o) { byI[e.i] = e; aim.push(e); } else if (RK[e.k] > RK[o.k]) { aim[aim.indexOf(o)] = e; byI[e.i] = e; } });
    var h = top('DNEVNIK LOVA', 'šta si ulovio i šta ti je na nišanu', 'account');
    h += '<div class="sum3"><div class="on"><small>UŠTEDA RSD</small><b>' + rsd(s.save) + '</b></div><div><small>ULOVLJENO</small><b>' + s.n + '</b></div><div><small>NA NIŠANU</small><b>' + s.aim + '</b></div></div>';
    h += '<div class="cols jr"><div>';
    if (ask.length) h += '<div class="grp" style="margin-top:0">OTVORIO SI U RADNJI</div>' + ask.slice(0, 5).map(function (id) { var e = J.l.filter(function (x) { return x.i === id; })[0], it = byId(id); return askRow(id, shortName(it ? it.name : e ? e.n : 'artikal')); }).join('');
    if (got.length) h += '<div class="grp"' + (ask.length ? '' : ' style="margin-top:0"') + '>ULOVLJENO · ' + s.n + '</div>';
    if (got.length) h += '<div class="list">' + got.map(function (e) { var off = e.o > e.p ? Math.min(99, Math.round(100 * (e.o - e.p) / e.o)) : 0; return '<div class="row jrow"><div class="jn"><b>' + esc(e.n) + '</b><small>' + esc(storeName(e.s)) + ' · ' + rsd(e.p) + ' RSD' + (off ? ' · −' + off + '% · ušteda ' + rsd(e.o - e.p) : '') + ' · ' + jdate(e.d) + '</small></div><button class="btn sm" data-act="jundo" data-id="' + esc(e.i) + '" aria-label="Nije ulovljeno, ukloni">UKLONI</button></div>'; }).join('') + '</div>';
    h += '<div class="grp">NA NIŠANU · ' + s.aim + '</div>';
    if (!aim.length) h += '<div class="list grow"><a class="row" href="#best"><div>Sačuvaj prvi artikal<small>tapni srce · javljamo kad mu padne cena</small></div><span class="pill">NAJJAČI ULOV</span></a><a class="row" href="#watch"><div>Postavi ciljnu cenu<small>donosi zvanje NA NIŠANU</small></div><span class="pill">PRAĆENJE</span></a></div>';
    else h += '<div class="list jlist">' + aim.slice(0, lim).map(jrow).join('') + '</div>' + (aim.length > lim ? '<button class="btn jmore" data-act="jmore">PRIKAŽI JOŠ ' + Math.min(JLIM * 2, aim.length - lim) + '</button>' : '');
    h += '</div><div><div class="grp" style="margin-top:0">ZVANJA · ' + nT + ' / ' + TITLES.length + '</div><div class="ttg">' + TITLES.map(function (t) {
      var ok = J.u[t[0]] != null, cur = Math.min(t[4], t[3](s)), on = ok && J.t === t[0];
      var body = '<b>' + t[1] + '</b><small>' + t[2] + '</small>' + (ok ? '<em>' + (on ? 'NOSIŠ' : J.u[t[0]] ? 'OSVOJENO ' + jdate(J.u[t[0]]) : 'OSVOJENO') + '</em>' : '<span class="ometer"><i style="width:' + Math.round(100 * cur / t[4]) + '%"></i></span><em>' + tprog(t, cur) + '</em>');
      return ok ? '<button class="tt got' + (on ? ' on' : '') + '" data-act="jtitle" data-id="' + t[0] + '" aria-pressed="' + on + '">' + body + '</button>' : '<a class="tt" href="#' + TGO[t[0]] + '">' + body + '</a>';
    }).join('') + '</div><p class="mute jnote">Tapni osvojeno zvanje i ono stoji pored tvog nadimka. Ušteda je razlika između stare cene i cene po kojoj si uzeo, samo za artikle koje si potvrdio.</p>';
    if (myTitle()) h += '<button class="btn jshare" data-act="jshare">PODELI ZVANJE: ' + myTitle() + '</button>';
    return h + '<a class="cta end" href="#best">U LOV: NAJJAČI ULOVI →</a></div></div>';
  }

  /* ---------- dnevni zadaci: tri mala zadatka dnevno, po jedan iz svake grupe (pregled, akcija, zabava).
     Stanje je u P.dq (dan, izabrani zadaci, sta je gotovo). Poene daju postojece vrste na serveru; bonus za sva tri
     daje funkcija quest_bonus iz supabase-portal.sql, a dok je nema u bazi sve radi, samo bez tog bonusa. ---------- */
  var QB = 15;
  var QUESTS = {
    vidi: ['ULOV DANA', 'Pogledaj današnji ulov', 'otvori NOVO ili NAJJAČI ULOV', function () { return visible(true).some(isNew) ? '#new' : '#best'; }],
    kat: ['2 KATEGORIJE', 'Obiđi dve kategorije', 'otvori bilo koje dve sa početne', function () { var c = dqCat(); return c ? '#c-' + c : '#'; }],
    trazi: ['PRETRAGA', 'Potraži nešto', 'upiši šta tražiš u pretragu na početnoj', function () { return '#'; }],
    u50: ['ULOV −50%', 'Otvori ulov od −50% ili više', 'u NAJJAČEM ULOVU poređaj po popustu', function () { return '#best'; }, function () { return visible(true).some(function (i) { return i.ulov && i.off >= 50; }); }],
    pad: ['POJEFTINILO', 'Pogledaj šta je pojeftinilo', 'obaveštenja su u PRAĆENJU', function () { return '#watch'; }, function () { return alerts().length > 0; }],
    sacuvaj: ['SAČUVAJ', 'Sačuvaj artikal', 'tapni srce na artiklu', function () { return '#best'; }, function () { return Object.keys(S.saved).length < 280; }],
    cilj: ['POSTAVI CILJ', 'Postavi ciljnu cenu', 'na artiklu izaberi −10%, −20% ili −30%', function () { return '#watch'; }, function () { return Object.keys(S.watch).length < 38; }],
    radnja: ['U RADNJU', 'Otvori artikal u radnji', 'na artiklu tapni KUPI NA…', function () { return '#best'; }],
    podeli: ['PODELI', 'Podeli jedan ulov', 'na artiklu tapni PODELI', function () { return '#best'; }, function () { return !!(navigator.share || navigator.clipboard); }],
    pravilo: ['PRAVILO', 'Dodaj pravilo praćenja', 'brend ili kategorija, javljamo kad stigne novo', function () { return '#watch'; }, function () { return (P.rules || []).length < 4; }],
    nivo: ['PREĐI NIVO', 'Pređi nivo u igri Čopor', 'nov nivo ili nova zvezdica', function () { return '#game'; }, function () { var m = m3Get(); return !m || m.lvl <= 80; }],
    garderoba: ['GARDEROBA', 'Probaj komad u garderobi', 'tapni bilo koji komad', function () { return '#wardrobe'; }, function () { return !!WR; }],
    dnevnik: ['DNEVNIK', 'Otvori dnevnik lova', 'tvoji ulovi i zvanja', function () { return '#journal'; }, function () { return jr().l.length > 0; }]
  };
  var QGROUPS = [['vidi', 'kat', 'trazi', 'u50', 'pad'], ['sacuvaj', 'cilj', 'radnja', 'podeli', 'pravilo'], ['nivo', 'nivo', 'garderoba', 'dnevnik']];
  function dqCat() { var n = {}, best = '', q = P.dq || {}; visible(true).forEach(function (i) { n[i.cat] = (n[i.cat] || 0) + 1; }); Object.keys(n).forEach(function (c) { if ((q.cats || []).indexOf(c) < 0 && (!best || n[c] > n[best])) best = c; }); return best; }
  function m3Sum() { var m = m3Get(), st = 0, k; if (m) for (k in m.stars) st += m.stars[k]; return [m ? m.lvl : 1, st]; }
  function hash32(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dqPick(day, prev, first) {
    if (first) return ['vidi', 'sacuvaj', 'nivo'];                       // prvi dan: krug kroz ceo portal
    var seed = store.get('seed', 0); if (!seed) { seed = 1 + Math.floor(Math.random() * 1e9); store.set('seed', seed); }
    return QGROUPS.map(function (g, gi) {
      var ok = g.filter(function (id) { var q = QUESTS[id]; try { return !q[4] || q[4](); } catch (e) { return false; } });
      var fresh = ok.filter(function (id) { return prev.indexOf(id) < 0; }), pool = fresh.length ? fresh : ok.length ? ok : [g[0]];
      return pool[hash32(day + '|' + seed + '|' + gi) % pool.length];
    });
  }
  function dq() {
    var q = P.dq, t = today();
    if (!q || typeof q !== 'object' || q.d !== t || !Array.isArray(q.ids) || q.ids.length !== 3 || q.ids.some(function (id) { return !QUESTS[id]; })) {
      var prev = q && Array.isArray(q.ids) ? q.ids : [], m = m3Sum();
      q = P.dq = { d: t, ids: dqPick(t, prev, !q || !q.d), done: {}, n: (q && +q.n) || 0, lv: m[0], st: m[1], cats: [] };
      quiet('prefs', P);
    }
    if (!q.done || typeof q.done !== 'object') q.done = {};
    return q;
  }
  function dqN(q) { return q.ids.filter(function (id) { return q.done[id]; }).length; }
  function dqMerge(a, b) {                                              // isti dan na dva uredjaja: gotovo je ono sto je gotovo na bilo kom
    var ok = function (q) { return q && typeof q === 'object' && typeof q.d === 'string' && Array.isArray(q.ids); };
    if (!ok(a)) return ok(b) ? b : undefined; if (!ok(b)) return a;
    if (a.d !== b.d) { var nw = a.d > b.d ? a : b; nw.n = Math.max(+a.n || 0, +b.n || 0); return nw; }
    a.done = a.done || {}; Object.keys(b.done || {}).forEach(function (k) { a.done[k] = 1; }); a.n = Math.max(+a.n || 0, +b.n || 0); a.b = a.b || b.b; return a;
  }
  function dqHit(id) {
    if (!P.done) return;
    var q = dq(); if (q.ids.indexOf(id) < 0 || q.done[id]) return;
    q.done[id] = 1; var n = dqN(q);
    if (n === 3 && !q.b) { q.b = 1; q.n = (q.n || 0) + 1; }
    savePrefs();
    if (n === 3) { BUDJ = Date.now() + 4300; qpop('SVA TRI ZADATKA', A.user ? 'Novi zadaci stižu sutra.' : '+' + QB + ' ' + poenW(QB) + ' čeka tvoj nalog.'); questBonus(); jrCheck(); }
    else if (!TIP && (CURH === '' || CURH === 'game' || CURH === 'account')) toast('Zadatak ' + n + ' od 3 je gotov');
    dqRefresh();
  }
  // posle zadatka menja se samo traka sa zadacima, ekran se ne crta iznova
  function dqRefresh() {
    var b = document.getElementById('bud'); if (b) b.outerHTML = bud();
    var l = document.getElementById('dqb'); if (l) l.outerHTML = dqBlock();
  }
  function questBonus() {
    if (!A.user) { award('quests'); return; }
    if (!A.sb) return;
    A.sb.rpc('quest_bonus').then(function (r) {
      if (!r || r.error || !r.data) return;                              // funkcija jos nije u bazi: zadaci rade, bonus ceka
      var row = Array.isArray(r.data) ? r.data[0] : r.data; if (!row || row.points == null) return;
      var gain = (row.points || 0) - (W.points || 0);
      W = { points: row.points || 0, earned: row.earned || 0, streak: row.streak || 0 }; quiet('wallet', W);
      if (gain > 0) toast('+' + gain + ' ' + poenW(gain) + ' za sva tri zadatka');
    }, function () {});
  }
  // igra cuva napredak u ulov.m3: nov nivo ili nova zvezdica od jutros znaci da je zadatak gotov
  function dqGame() {
    if (!P.done || !P.dq || P.dq.d !== today() || P.dq.ids.indexOf('nivo') < 0 || P.dq.done.nivo) return;
    var m = m3Sum(); if (m[0] > (P.dq.lv || 1) || m[1] > (P.dq.st || 0)) { award('game'); dqHit('nivo'); }
  }
  function dqField(id) {
    var q = P.dq, Q = QUESTS[id], dn = !!q.done[id];
    return '<a class="dqf' + (dn ? ' done' : '') + '" href="' + esc(Q[3]()) + '"' + (id === 'trazi' ? ' data-act="dqsearch"' : id === 'u50' ? ' data-act="dqoff"' : '') + ' aria-label="' + esc(Q[1]) + (dn ? ' · gotovo' : '') + '"><i class="dqc" aria-hidden="true"></i><span>' + Q[0] + '</span></a>';
  }
  function dqBlock() {
    var q = dq(), n = dqN(q);
    return '<div id="dqb"><div class="grp">DNEVNI ZADACI · ' + n + ' / 3</div><div class="list dql">' + q.ids.map(function (id) {
      var Q = QUESTS[id], dn = !!q.done[id];
      return '<a class="row dqrow' + (dn ? ' done' : '') + '" href="' + esc(Q[3]()) + '"' + (id === 'trazi' ? ' data-act="dqsearch"' : id === 'u50' ? ' data-act="dqoff"' : '') + '><i class="dqc" aria-hidden="true"></i><div>' + Q[1] + '<small>' + Q[2] + '</small></div><span class="pill' + (dn ? ' dn' : '') + '">' + (dn ? 'GOTOVO' : 'KRENI') + '</span></a>';
    }).join('') + '<div class="row dqsum' + (n === 3 ? ' on' : '') + '"><div>' + (n === 3 ? 'Sva tri su gotova' : 'Nagrada za sva tri') + '<small>' + (n === 3 ? 'novi zadaci stižu sutra' : 'novi zadaci svakog dana · ukupno dana sa sva tri: ' + (q.n || 0)) + '</small></div><b class="lime">+' + QB + '</b></div></div></div>';
  }
  // poruka koja se vidi na svakom ekranu kad su sva tri gotova: lik poskoci
  function qpop(t, s) {
    var e = document.getElementById('qpop'); if (!e) { e = document.createElement('div'); e.id = 'qpop'; e.setAttribute('role', 'status'); e.setAttribute('aria-live', 'polite'); e.onclick = function () { e.className = ''; }; document.body.appendChild(e); }
    e.innerHTML = '<div class="qpf" aria-hidden="true">' + figure(myAv(), myWear() || {}, { w: 44, cls: 'jump' }) + '</div><div class="qpt"><b>' + esc(t) + '</b><small>' + esc(s) + '</small></div>';
    e.offsetWidth; e.className = 'on'; clearTimeout(qpop.t); qpop.t = setTimeout(function () { e.className = ''; }, 5200);
  }

  var BIP = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); BIP = e; dqRefresh(); });
  // vredna radnja: nesto sacuvano, nesto praceno ili predjen nivo. Tek tada nudimo nalog i precicu na pocetni ekran
  function earned() { return Object.keys(S.saved).length > 0 || Object.keys(S.watch).length > 0 || m3Sum()[0] > 1; }
  /* ---------- lik na pocetnoj: cela figura, jedna korisna recenica iz stvarnih podataka i tri dnevna zadatka ---------- */
  var BUDJ = 0;
  function shortName(n, max) {
    n = String(n || '').replace(/^(Muške|Muška|Muški|Ženske|Ženska|Ženski)\s+/i, '').trim(); max = max || 26; if (n.length <= max) return n;
    var w = n.slice(0, max + 1).split(/\s+/); w.pop();
    while (w.length > 1 && /^(na|sa|s|od|do|za|u|i|ili|bez|pod|po|od|iz|the|with|and|of|·|-|&)$/i.test(w[w.length - 1])) w.pop();
    return (w.join(' ') || n.slice(0, max)).replace(/[\s·,-]+$/, '') + '…';
  }
  function alKey(a) { return a.it.id + '|' + a.kind + '|' + a.it.price; }
  function alNew(al) { var seen = store.get('alseen', {}); return al.filter(function (a) { return !seen[alKey(a)]; }); }
  function alMark(al) { var o = {}; al.forEach(function (a) { o[alKey(a)] = 1; }); store.set('alseen', o); }
  // ZA TEBE: sve sto se tice bas ovog korisnika, redom po vaznosti. Prva plocica je recenica lika, ostale staju u traku koja klizi u stranu
  function budChips(q) {
    var n = dqN(q), out = [], all = alerts(), seen = store.get('alseen', {}), J = jr(), g = guest();
    all.sort(function (a, b) { var r = { cilj: 0, vel: 1, pad: 2 }; return (seen[alKey(a)] ? 1 : 0) - (seen[alKey(b)] ? 1 : 0) || r[a.kind] - r[b.kind]; });
    all.filter(function (a) { return seen[alKey(a)]; }).slice(0, 3).forEach(function (a) {   // nevidjene promene su kartice sa slikom iznad (balHtml)
      var nm = shortName(a.it.name), t = a.kind === 'cilj' ? 'Cilj dostignut: ' + nm + ' · ' + rsd(a.it.price) + ' RSD' : a.kind === 'vel' ? 'Stigao tvoj broj: ' + nm : 'Pala cena: ' + nm + ' · −' + rsd(a.was - a.it.price) + ' RSD';
      out.push({ t: t, h: '#i-' + encodeURIComponent(a.it.id), c: seen[alKey(a)] ? '' : 'hot' });
    });
    if (!out.length && !all.length) { var nsv = Object.keys(S.saved).length, nfr = 0; try { nfr = fold(visible(true).filter(isNew)).length; } catch (e0) {} if (nfr) out.push({ t: nfr + ' ' + (nfr % 10 === 1 && nfr % 100 !== 11 ? 'novo sniženje' : nfr % 10 > 1 && nfr % 10 < 5 && (nfr % 100 < 12 || nfr % 100 > 14) ? 'nova sniženja' : 'novih sniženja') + ' u tvojoj veličini', h: '#new', c: 'hot' }); if (nsv) out.push({ t: 'Čuvaš ' + nsv + ' ' + (nsv % 10 === 1 && nsv % 100 !== 11 ? 'stvar' : 'stvari') + ' · danas bez promene', h: '#saved', c: '' }); }
    if (NUDGE) out.push({ t: NUDGE.t, h: '#account', c: 'hot' });
    if (J.nw) out.push({ t: J.nw > 1 ? J.nw + ' ' + zvanjaW(J.nw) + ' u dnevniku lova' : 'Novo zvanje: ' + (J.nwt || myTitle() || 'pogledaj dnevnik'), h: '#journal', c: 'hot' });
    else if (J.l.length && !J.seen) { var s = jrStats(); out.push({ t: 'Tvoj dnevnik lova: ' + s.aim + ' na nišanu', h: '#journal', c: 'hot' }); }
    var st = streakN(), wl = wantLine();
    out.push({ t: n === 3 ? 'Sva tri zadatka su gotova · novi stižu sutra' : n === 2 ? 'Još jedan zadatak do nagrade' : n === 1 ? 'Još dva zadatka do nagrade' : 'Tri zadatka za danas · nagrada +' + QB + ' ' + poenW(QB) + '', h: '#game', c: '' });
    if (wl) out.push({ t: wl, h: '#wardrobe', c: wl.indexOf('Imaš') === 0 ? 'hot' : '' });
    // dnevni lov iz igre: ako danas nije odigran, lik ga pomene i ovde (isti kljuc dana kao u igri)
    try { var m3 = JSON.parse(localStorage.getItem('ulov.m3') || 'null'), dd = new Date(), dk = dd.getFullYear() + '-' + (dd.getMonth() + 1) + '-' + dd.getDate(); if (m3 && (m3.lvl || 1) >= 4 && m3.dd !== dk) out.push({ t: 'Dnevni lov u igri čeka · nagrada za pobedu', h: 'igra/', c: '' }); } catch (e) {}
    // od brojaca ovde stoje samo niz i poeni (zvanje je pored nadimka); ostali su na svojim ekranima
    if (!g) out.push({ t: 'Niz ' + st + ' ' + danW(st) + ' · ' + rsd(W.points || 0) + ' ' + poenW((W.points || 0)) + '', h: '#account', c: '' });
    else if (PEND.total && earned()) out.push({ t: PEND.total + ' ' + poenW(PEND.total) + ' te čeka · uz nalog još 100', h: '#account', c: '' });
    else if (st > 1) out.push({ t: 'Niz ' + st + ' ' + danW(st), h: '#game', c: '' });
    var pd = window.ULOV_PACK && window.ULOV_PACK._st && window.ULOV_PACK._st.data;                 // copor: samo citanje
    if (!pd && st >= 3 && window.ULOV_PACK && !g) out.push({ t: 'Pozovi nekog u čopor', h: '#pack', c: '' });
    if (!standalone() && !store.get('a2hs', 0) && earned() && (BIP || isIos())) out.push({ t: 'Dodaj ULOV na početni ekran', h: '#', c: '', a: 'a2hs' });
    out.sort(function (a, b) { return (b.c ? 1 : 0) - (a.c ? 1 : 0); });
    return out.slice(0, 3);
  }
  // promene na sacuvanom i pracenom koje korisnik jos nije video: kartica sa slikom iznad glavnog broja (telefon jedna, racunar do tri)
  function balHtml() {
    var al = alNew(alerts()), r = { cilj: 0, vel: 1, pad: 2 }, aw = '', J = jr(), qk = Object.keys(J.q)[0];
    if (qk) { var qe = J.l.filter(function (x) { return x.i === qk; })[0], qi = byId(qk) || (qe ? { name: qe.n, store: qe.s, price: qe.p } : null);       // od odgovora zavisi dnevnik: kartica, ne poruka koja prodje
      if (qi) aw = '<div class="balc askc"><div class="ph stripes">' + (qi.img ? img(qi) : '') + '</div><div class="bali"><small>OTVORIO SI U RADNJI · ' + esc(storeName(qi.store).toUpperCase()) + '</small><b>' + esc(qi.name) + '</b><span>Jesi li uzeo?</span></div><span class="askb"><button class="btn sm on" data-act="jyes" data-id="' + esc(qk) + '">DA</button><button class="btn sm" data-act="jno" data-id="' + esc(qk) + '">NE</button></span></div>'; }
    if (S.away) { aw += ''; var fg = visible(true).filter(function (i) { return i.ulov && isNew(i); }).length; aw += '<a class="row away" href="#' + (al.length ? 'watch' : 'new') + '"><div>Dok te nije bilo · ' + S.away + ' ' + danW(S.away) + '<small>' + (function () { var fa = fold(visible(true).filter(isNew)).length; return fa ? fa + ' ' + (fa % 10 === 1 && fa % 100 !== 11 ? 'novo sniženje' : fa % 10 > 1 && fa % 10 < 5 && (fa % 100 < 12 || fa % 100 > 14) ? 'nova sniženja' : 'novih sniženja') + ' u tvom broju' + (fg ? ', dobrih ulova: ' + Math.min(fg, fa) : '') : 'nema novih sniženja u tvom broju'; })() + (al.length ? ' · promena na tvojim artiklima: ' + al.length : '') + '</small></div><span class="pill">VIDI</span></a>'; }
    if (!al.length) return aw;
    al.sort(function (a, b) { return r[a.kind] - r[b.kind]; });
    return aw + '<div class="bal n' + Math.min(3, al.length) + (qk ? ' hasq' : '') + '">' + al.slice(0, 3).map(function (a) {
      var it = a.it, d = a.kind === 'pad' ? a.was - it.price : 0;
      return '<a class="balc" href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + '</div><div class="bali"><small>' + (a.kind === 'cilj' ? 'CILJ DOSTIGNUT' : a.kind === 'vel' ? 'STIGAO TVOJ BROJ' : 'POJEFTINILO') + ' · ' + esc(storeName(it.store).toUpperCase()) + '</small><b>' + esc(it.name) + '</b><span>' + rsd(it.price) + ' RSD' + (d > 0 ? '<s>' + rsd(a.was) + '</s>' : a.kind === 'cilj' ? '<em>cilj ' + rsd(a.was) + '</em>' : '') + '</span></div><i>' + (d > 0 ? '−' + rsd(d) : a.kind === 'cilj' ? 'CILJ ✓' : 'BROJ ✓') + '</i></a>';
    }).join('') + (qk ? '<a class="balm m" href="#watch">promena na tvojim artiklima: ' + al.length + ' →</a>' : al.length > 1 ? '<a class="balm m" href="#watch">još ' + (al.length - 1) + ' u PRAĆENJU →</a>' : '') + (al.length > 3 ? '<a class="balm d" href="#watch">još ' + (al.length - 3) + ' u PRAĆENJU →</a>' : '') + '</div>';
  }
  function bud() {
    if (!WR) return '';
    var q = dq(), ch = budChips(q), n = dqN(q);
    return '<div class="bud" id="bud"><a class="bfig" href="#wardrobe" aria-label="Tvoj lik · otvori garderobu">' + '<span class="fig bhd' + (Date.now() < BUDJ ? ' jump' : '') + '">' + avatar(myAv(), 104, myWear() || {}) + '</span></a>' +
      '<div class="bin"><div class="btop"><div class="bza" role="list" aria-label="Za tebe">' + ch.map(function (c) { return '<a role="listitem" class="bch' + (c.c ? ' ' + c.c : '') + '" href="' + esc(c.h) + '"' + (c.a ? ' data-act="' + c.a + '"' : '') + '>' + esc(c.t) + '</a>'; }).join('') + '</div><span class="bside"><b class="bcnt" aria-label="Gotovo zadataka: ' + n + ' od 3">' + n + '/3</b>' + (ch.length > 1 ? '<span class="bdots" aria-hidden="true">' + ch.map(function (c, k) { return '<i' + (k ? '' : ' class="on"') + '></i>'; }).join('') + '</span>' : '') + '</span></div><div class="dq3">' + q.ids.map(dqField).join('') + '</div></div></div>';
  }
  // na telefonu se vidi jedna po jedna poruka (cela, bez secenja); same se smenjuju, a mogu i prstom
  var BZT = 0;
  function bzDots() { var z = document.querySelector('#bud .bza'), d = document.querySelectorAll('#bud .bdots i'); if (!z || !d.length) return -1; var k = Math.round(z.scrollLeft / Math.max(1, z.clientWidth)); for (var i = 0; i < d.length; i++) d[i].className = i === k ? 'on' : ''; return k; }
  document.addEventListener('scroll', function (e) { if (e.target && e.target.classList && e.target.classList.contains('bza')) bzDots(); }, true);
  document.addEventListener('touchstart', function (e) { if (e.target.closest && e.target.closest('.bza')) BZT = Date.now(); }, { passive: true });
  setInterval(function () {
    var z = document.querySelector('#bud .bza'); if (!z || document.hidden || Date.now() - BZT < 9000 || z.scrollWidth <= z.clientWidth + 4) return;
    var n = z.children.length, k = (bzDots() + 1) % n; try { z.scrollTo({ left: k * z.clientWidth, behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) { z.scrollLeft = k * z.clientWidth; }
  }, 5000);
  // prvi ulazak u danu: lik mahne (poskoci) kad se uvodni ekran skloni
  function budWave() {
    if (store.get('budDay', '') === today() || REDUCED) return;
    var f = document.querySelector('#bud .fig'); if (!f) return;   // traka jos nije na ekranu (prvo podesavanje): mahne kad se pojavi
    store.set('budDay', today()); BUDJ = Date.now() + 4300; f.classList.add('jump');
  }

  /* ---------- prvi minut: podesavanje kao kratka prica u cetiri koraka ---------- */
  var OB = 0, OBT = [
    ['ŠTA LOVIŠ', 'ŠTA LOVIŠ', 'Izaberi ponudu i veličine. Prikazujemo samo ono što ima u tvom broju.'],
    ['KO LOVI', 'IZABERI SVOG LOVCA', 'On te dočekuje na početnoj i nosi ono što osvojiš. Možeš ga promeniti kad god hoćeš.']], OBN = OBT.length;
  function obBest(its) { var seen = {}; return its.filter(function (i) { if (!i.ulov || i.group === 'none' || seen[i.name] || seen['s:' + i.store]) return false; seen[i.name] = 1; seen['s:' + i.store] = 1; return true; }).slice(0, 3); }
  function ob3(best, cls) { return best.length === 3 ? '<div class="ob3' + (cls ? ' ' + cls : '') + '">' + best.map(function (it) { return '<a class="obc" href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + (it.off > 0 ? '<span class="off">−' + it.off + '%</span>' : '') + '</div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + ' RSD</div></a>'; }).join('') + '</div>' : ''; }
  // prvo korist (sta lovis, sa pravim ulovima i zivim brojem), pa lik; posle toga pravo na pocetnu, gde lik javi prvi ulov
  function setup() {
    var st = Math.max(0, Math.min(OBN - 1, OB)), T = OBT[st], av = (A.prof && A.prof.avatar) || 'lisica', body = '', its = visible(true), n = fold(its).length;
    var name = (AV.filter(function (a) { return a[0] === av; })[0] || AV[0])[1], cnt = n ? rsd(n) + ' ' + artW(n).toUpperCase() : '';
    if (st === 0) {
      var b3 = ob3(obBest(its), 'sm');
      body = (b3 ? '<div class="grp" style="margin-top:0">' + (GROUPS.some(function (g) { return views().some(function (v) { return (szOf(v)[g[0]] || []).length; }); }) ? 'U TVOJOJ VELIČINI SADA' : 'NA SNIŽENJU SADA') + '</div>' + b3 : '') +
        '<div class="grp"' + (b3 ? '' : ' style="margin-top:0"') + '>ZA KOGA</div>' + genderPicker() + sizePicker() + '<p class="mute" style="font-size:12px">Možeš izabrati više veličina. Ako u nekoj grupi ne izabereš nijednu, prikazujemo sve. Pratimo sve radnje; koje gledaš biraš kasnije u podešavanjima.</p>';
    } else {
      body = '<div class="obst"><div class="obfig">' + figure(av, {}, { w: 104 }) + '</div><div class="obwho"><small>TVOJ LOVAC</small><b>' + esc(name) + '</b>' +
        '<p class="obnote">Nosi ono što kupiš poenima i osvojiš u igri.</p></div></div>' +
        '<div class="grp">ŽIVOTINJA</div><div class="avgrid obav">' + AV.map(function (a) { return '<button class="avb' + (av === a[0] ? ' on' : '') + '" data-act="avatar" data-id="' + a[0] + '" aria-label="' + a[1] + '" aria-pressed="' + (av === a[0]) + '">' + avatar(a[0], 160) + '</button>'; }).join('') + '</div>';
    }
    var prog = '<div class="obp" role="img" aria-label="Korak ' + (st + 1) + ' od ' + OBN + '">' + OBT.map(function (x, k) { return '<i class="' + (k < st ? 'done' : k === st ? 'cur' : '') + '"></i>'; }).join('') + '</div>';
    return '<div class="setup ob s' + st + '"><div class="sintro"><div class="brand big">' + LOGO + '<b>ULOV</b></div>' + prog + '<p class="obk">PODESI SVOJ ULOV · ' + (st + 1) + ' / ' + OBN + ' · ' + T[0] + '</p><h1>' + T[1] + '</h1><p class="mute">' + T[2] + '</p></div><div class="sform">' + loadErr() + body +
      '<div class="obf' + (st ? '' : ' one') + '">' + (st ? '<button class="btn" data-act="obback">NAZAD</button>' : '') + (st < OBN - 1 ? '<button class="cta" data-act="obnext">' + (cnt ? 'VIDI ' + cnt + ' →' : 'DALJE →') + '</button>' : '<a class="cta" href="#" data-act="finish">' + (cnt ? 'U LOV · ' + cnt + ' →' : 'KRENI U LOV →') + '</a>') + '</div>' +
      (st === 0 ? '<p class="mute obacc">Već imaš nalog? <a class="lime" href="#account">Prijavi se</a> i sve se samo vrati.</p><p class="mute obacc"><a class="lime" href="#about">Šta je ULOV i odakle su cene</a></p>' : '') + '</div></div>';
  }

  /* ---------- start ---------- */
  var t0 = Date.now();
  function seen() { try { if (sessionStorage.getItem('ulov.intro')) return true; sessionStorage.setItem('ulov.intro', '1'); } catch (e) {} return false; }
  function everSeen() { try { if (localStorage.getItem('ulov.introSeen')) return true; localStorage.setItem('ulov.introSeen', '1'); } catch (e) {} return false; }
  function done() {
    if (P.done) jrSeed();
    route(true);
    var wait = seen() ? 0 : Math.max(0, (everSeen() ? 400 : 1500) - (Date.now() - t0));
    setTimeout(function () { var i = document.getElementById('intro'); if (i) { i.classList.add('out'); setTimeout(function () { i.remove(); }, 400); } setTimeout(budWave, 350); }, wait);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { dqGame(); if (P.dq && P.dq.d !== today() && P.done && (location.hash === '' || location.hash === '#' || location.hash === '#game')) rerender(); } });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { dqGame(); rerender(); } });
  }
  function getJson(u, ver) { var opt = ver ? {} : { cache: 'no-store' }, tm = 0; try { var ac = new AbortController(); opt.signal = ac.signal; tm = setTimeout(function () { ac.abort(); }, 20000); } catch (e) {} return fetch(u + (ver ? '?v=' + ver : '?t=' + Date.now()), opt).then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  // artikli se ucitavaju po radnji i polu: samo ono sto ovom korisniku treba
  function loadGender(g) {
    var jobs = Object.keys(S.data.stores).filter(function (id) { return S.data.stores[id].profiles.indexOf(g) >= 0 && !S.loaded[id + '-' + g]; }).map(function (id) {
      S.loaded[id + '-' + g] = 1;
      return getJson('data/' + id + '-' + g + '.json', S.data.stores[id].updated || S.data.updated || 0).then(function (d) { S.okd[id + '-' + g] = 1;
        (d.items || []).forEach(function (it) { it.store = id; it.profile = g; it.group = (UC[it.cat] || { group: 'none' }).group; it.sizes = normSizes(it.sizes); it.eq = sizeEq(it); it.col = colorOf(it); it.low = !!(it.low && it.first && Date.now() / 36e5 - it.first > 14 * 24); it.brand = brandOf(it); it.name = String(it.name || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); it.mk = modelKey(it); it.name = clearName(it); S.data.items.push(it); });
      }).catch(function () { delete S.loaded[id + '-' + g]; if (g === P.gender) S.failed = (S.failed || 0) + 1; });
    });
    if (!jobs.length) return Promise.resolve();
    S.loading = true; if (g === P.gender) S.failed = 0;
    return Promise.all(jobs).then(function () { S.loading = false; strictUlov(); MK = {}; S.data.items.forEach(function (it) { if (it.mk) (MK[it.mk] || (MK[it.mk] = [])).push(it); }); S.data.items.sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); }); });   // ista ocena: uvek isti redosled, ne po tome koja je radnja prva stigla
  }
  // 4) otvorena aplikacija sama trazi nove podatke kad se korisnik vrati posle bar 45 minuta
  var FETCHT = Date.now(), REFB = false;
  function refreshData() {
    if (REFB || S.loading || Date.now() - FETCHT < 45 * 60e3) return; REFB = true; FETCHT = Date.now();
    getJson('data/index.json').then(function (d) {
      var same = (d.updated || 0) <= S.data.updated && Object.keys(d.stores || {}).every(function (k) { return S.data.stores[k] && (S.data.stores[k].updated || 0) >= (d.stores[k].updated || 0); });
      if (same) return;
      S.data.updated = d.updated || 0; S.data.stores = d.stores || {}; S.data.planned = d.planned || []; S.data.cats = d.cats || []; S.data.items = []; S.loaded = {}; S.okd = {}; IDXN = -1; S.error = '';
      return Promise.all(views().map(loadGender)).then(function () { if (location.hash.indexOf('#i-') !== 0 || true) rerender(); });
    }).catch(function () {}).then(function () { REFB = false; });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshData(); });
  window.addEventListener('focus', refreshData);
  getJson('data/index.json')
    .then(function (d) { S.data.updated = d.updated || 0; S.data.stores = d.stores || {}; S.data.planned = d.planned || []; S.data.cats = d.cats || []; return loadGender(P.gender).then(function () { if (P.view === 'b') loadGender(P.gender === 'm' ? 'z' : 'm').then(function () { rerender(); }); }); })
    .catch(function (e) { S.error = 'Proveri internet vezu (' + e.message + ').'; })
    .then(done);
  if (hasSession()) loadSb().catch(function () {}); else award('visit');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();

/* ---------- izgled: prelazi izmedju ekrana, ulazak kartica pri skrolu, brojaci, slike, pokazivac u navigaciji.
   Samo izgled: nista ovde ne menja podatke ni rute. Bez ovog dela aplikacija radi isto, samo bez pokreta. ---------- */
(function () {
  var app = document.getElementById('app'), nav = document.getElementById('nav'), root = document.documentElement;
  if (!app || !window.MutationObserver) return;
  var RED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lastHash = null, lastDepth = 0, io = null;
  root.classList.add('dz');
  function depth(h) { return h.indexOf('#i-') === 0 ? 2 : /^#(c-|r-|w=|best|new|stores|status|about|account|wardrobe|journal|pack)/.test(h) ? 1 : 0; }
  // slike se pojave kad se ucitaju; vec ucitane (kes) su odmah tu
  document.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG') t.classList.add('ld'); }, true);
  function imgs() { var a = app.querySelectorAll('img:not(.ld)'); for (var i = 0; i < a.length; i++) if (a[i].complete && a[i].naturalWidth) a[i].classList.add('ld'); }
  // veliki brojevi se odbroje pri ulasku na ekran
  function count(el) {
    var tn = el.firstChild; if (!tn || tn.nodeType !== 3) return;
    var full = tn.nodeValue, m = /^(\D*)(\d[\d ]*)(\D*)$/.exec(full); if (!m) return;
    var target = parseInt(m[2].replace(/ /g, ''), 10), sp = m[2].indexOf(' ') > 0, t0 = performance.now(); if (!(target > 9)) return;
    (function step(t) {
      var k = Math.min(1, (t - t0) / 650), v = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (sp) v = v.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      tn.nodeValue = k < 1 ? m[1] + v + m[3] : full; if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  // kartice: one koje su na ekranu ulaze stepenasto odmah, ostale kad skrol dodje do njih (jednom po kartici)
  function show(el, i) { el.style.setProperty('--i', i); el.classList.add('rv'); }
  function cards(dir) {
    if (io) { io.disconnect(); io = null; }
    if (RED) return;
    var a = app.querySelectorAll('.grid .card,.cats .cat,.rail a,.wrow'), vh = window.innerHeight, n = 0, late = [];
    for (var i = 0; i < a.length; i++) {
      var r = a[i].getBoundingClientRect();
      if (r.top >= vh) late.push(a[i]);
      else if (r.bottom > 0 && dir !== 'still' && dir !== 'back') show(a[i], Math.min(n++, 9));
    }
    if (!late.length || !window.IntersectionObserver) return;
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, p = el.parentNode.getBoundingClientRect(), r = e.boundingClientRect;
        io.unobserve(el); show(el, Math.max(0, Math.min(5, Math.round((r.left - p.left) / Math.max(1, r.width)))));
      });
    });
    late.forEach(function (el) { io.observe(el); });
  }
  // pokazivac aktivne stavke klizi sa jedne na drugu
  function ind() {
    var on = nav && nav.querySelector('a.on'); if (!nav) return;
    if (!on) { nav.style.setProperty('--io', '0'); return; }
    nav.style.setProperty('--ix', on.offsetLeft + 'px'); nav.style.setProperty('--iy', on.offsetTop + 'px');
    nav.style.setProperty('--iw', on.offsetWidth + 'px'); nav.style.setProperty('--ih', on.offsetHeight + 'px'); nav.style.setProperty('--io', '1');
    if (!nav.classList.contains('ir')) requestAnimationFrame(function () { requestAnimationFrame(function () { nav.classList.add('ir'); }); });
  }
  function polish() {
    var h = location.hash, d = depth(h), dir = h === lastHash ? 'still' : lastHash === null ? 'tab' : d > lastDepth ? 'fwd' : d < lastDepth ? (lastDepth === 1 && h.length > 1 ? 'tab' : 'back') : d ? 'fwd' : 'tab';
    if (RED) dir = 'still';
    root.setAttribute('data-dir', dir); lastHash = h; lastDepth = d;
    imgs(); cards(dir); ind();
    if (dir === 'tab' || dir === 'fwd') { var b = app.querySelectorAll('.sum3 b,.hero .stats b,.ghst b'); for (var i = 0; i < b.length; i++) count(b[i]); }
  }
  new MutationObserver(polish).observe(app, { childList: true });
  window.addEventListener('resize', ind);
})();
