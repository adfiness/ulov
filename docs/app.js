/* ULOV - aplikacija. Podaci stizu iz data/items.json (pise ih skripta na GitHub Actions).
   Sve sto korisnik izabere (pol, velicine, radnje, kategorije) cuva se samo na ovom uredjaju. */
(function () {
  'use strict';
  var $app = document.getElementById('app'), $nav = document.getElementById('nav');
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('ulov.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('ulov.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var DEF = { done: false, gender: 'm', sizes: { top: [], bottom: [], shoes: [] }, storesOff: {}, catsOff: {}, minOff: 0, onlyUlov: false };
  var P = store.get('prefs', null) || DEF;
  for (var k0 in DEF) if (!(k0 in P)) P[k0] = DEF[k0];
  var S = {
    data: { updated: 0, items: [], cats: [], stores: {}, planned: [] }, loaded: {}, loading: false,
    saved: store.get('saved', {}), hidden: store.get('hidden', {}), watch: store.get('watch', {}),
    storeFilter: 'all', sort: 'score', q: '', prevVisit: store.get('lastVisit', 0), error: ''
  };
  function savePrefs() { store.set('prefs', P); }
  // jedinstvene kategorije za sve radnje (isti spisak kao u scraper/classify.mjs)
  var UCATS = [['jakne', 'Jakne i kaputi', 'top'], ['dzemperi', 'Džemperi', 'top'], ['duksevi', 'Dukserice', 'top'], ['majice', 'Majice', 'top'], ['kosulje', 'Košulje i bluze', 'top'], ['sakoi', 'Sakoi', 'top'], ['haljine', 'Haljine', 'top'], ['suknje', 'Suknje', 'bottom'], ['farmerke', 'Farmerke', 'bottom'], ['pantalone', 'Pantalone i trenerke', 'bottom'], ['sorcevi', 'Šorcevi', 'bottom'], ['obuca', 'Obuća', 'shoes'], ['torbe', 'Torbe i rančevi', 'none'], ['dodaci', 'Kape, šalovi, dodaci', 'none'], ['ves', 'Donji veš i pidžame', 'none'], ['kupaci', 'Kupaći', 'none'], ['ostalo', 'Ostalo', 'none']];
  var UC = {}; UCATS.forEach(function (u, i) { UC[u[0]] = { label: u[1], group: u[2], order: i }; });
  var GROUPS = [['top', 'Gornji delovi', 'majice, džemperi, jakne, košulje'], ['bottom', 'Donji delovi', 'farmerice, pantalone, šorcevi, suknje'], ['shoes', 'Obuća', 'patike, cipele, čizme']];
  var LOGO = '<svg viewBox="0 0 40 40" role="img" aria-label="ULOV"><rect width="40" height="40" fill="#c8ff2e"/><path d="M10.5 10.5L27 27M29 12V29H12" fill="none" stroke="#0b0b0c" stroke-width="5.5"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z"/></svg>';
  var XICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f4f4f0" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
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
  function catLabel(it) { return (UC[it.cat] || { label: it.cat }).label; }
  function isNew(it) { return (it.changedAt || 0) > (S.prevVisit || (Date.now() - 864e5)); }
  function mySizes(it) {
    var want = P.sizes[it.group] || [];
    if (it.group === 'none') return null;                                        // torbe, kape...: velicina nije bitna
    if (!want.length) return it.sizes && it.sizes.length ? it.sizes : null;      // korisnik nije birao: sve
    if (!it.sizes || !it.sizes.length) return [];                                // odeca bez poznate velicine: ne prikazuj
    // donji delovi sa slovnim velicinama (trenerke, sorcevi u sportskim radnjama): vazi velicina za gornje delove
    if (it.group === 'bottom' && (P.sizes.top || []).length && !it.sizes.some(function (s) { return /^\d/.test(s); })) want = P.sizes.top;
    return it.sizes.filter(function (s) { return want.indexOf(s) >= 0; });
  }
  function visible(noSearch) {
    var q = noSearch ? '' : norm(S.q.trim());
    return S.data.items.filter(function (it) {
      if (it.profile !== P.gender || S.hidden[it.id] || P.storesOff[it.store] || P.catsOff[it.cat]) return false;
      if (S.storeFilter !== 'all' && it.store !== S.storeFilter) return false;
      if (P.onlyUlov && !it.ulov) return false;
      if ((it.off || 0) < P.minOff) return false;
      var ms = mySizes(it); if (ms && !ms.length) return false;
      if (q && norm(it.name).indexOf(q) < 0) return false;
      return true;
    });
  }
  function byId(id) {
    for (var i = 0; i < S.data.items.length; i++) if (S.data.items[i].id === id) return S.data.items[i];
    return S.saved[id] || null;
  }
  function img(it) { return it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : ''; }
  function note(it) {
    if (it.low) return ['NAJNIŽA CENA DOSAD', 'lime'];
    if (it.ulov) return ['DOBAR ULOV', 'lime'];
    var ms = mySizes(it);
    return [ms && ms.length ? 'Ima ' + ms.slice(0, 4).join(', ') : '', ''];
  }
  function toast(t) {
    var e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; document.body.appendChild(e); }
    e.textContent = t; e.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.className = ''; }, 2200);
  }
  // dogadjaji za korisnika: dostignute ciljne cene i sacuvani artikli koji su pojeftinili
  function alerts() {
    var out = [];
    Object.keys(S.watch).forEach(function (id) { var it = liveById(id); if (it && it.price <= S.watch[id]) out.push({ kind: 'cilj', it: it, was: S.watch[id] }); });
    Object.keys(S.saved).forEach(function (id) { var it = liveById(id), old = S.saved[id]; if (it && old && it.price < old.price && !S.watch[id]) out.push({ kind: 'pad', it: it, was: old.price }); });
    return out;
  }
  function liveById(id) { for (var i = 0; i < S.data.items.length; i++) if (S.data.items[i].id === id) return S.data.items[i]; return null; }
  function details(it) {
    var d = it.d, h = '';
    if (!d) return '';
    if (d.t) h += '<p>' + esc(d.t) + '</p>';
    if (d.m && d.m.length) h += '<ul>' + d.m.map(function (l) { return '<li>' + esc(l.charAt(0).toUpperCase() + l.slice(1).toLowerCase()) + '</li>'; }).join('') + '</ul>';
    return h ? '<div class="grp">OPIS I SASTAV</div><div class="desc">' + h + '</div>' : '';
  }
  function priceHist(it) {
    var days = it.first ? Math.max(0, Math.round((Date.now() / 36e5 - it.first) / 24)) : 0, h = it.hist || [];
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
  function card(it) {
    var n = note(it);
    return '<div class="card"><div class="ph stripes">' + img(it) +
      '<a href="#i-' + encodeURIComponent(it.id) + '" aria-label="' + esc(it.name) + '" style="position:absolute;inset:0"></a>' +
      (isNew(it) ? '<span class="tag">NOVO</span>' : '') + (it.off > 0 ? '<span class="off">−' + it.off + '%</span>' : '') +
      '<button class="ib heart' + (S.saved[it.id] ? ' on' : '') + '" data-act="save" data-id="' + esc(it.id) + '" aria-label="Sačuvaj artikal">' + HEART + '</button>' +
      '<button class="ib hide" data-act="hide" data-id="' + esc(it.id) + '" aria-label="Sakrij artikal">' + XICON + '</button></div>' +
      '<div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + ' RSD' + (it.old > it.price ? '<s>' + rsd(it.old) + '</s>' : '') + '</div>' +
      '<div class="nt ' + n[1] + '"><span class="sn">' + esc(storeName(it.store).toUpperCase()) + '</span>' + (n[0] ? ' · ' + esc(n[0]) : '') + '</div></div>';
  }
  function grid(items) {
    var more = items.length > 120;
    return '<div class="grid">' + items.slice(0, 120).map(card).join('') + '</div>' + (more ? '<p class="mute" style="text-align:center;margin:24px 0 0;font-size:13px">Prikazano prvih 120 od ' + items.length + '. Suzi pretragom ili sortiranjem.</p>' : '');
  }
  function empty(t, d) { return '<div class="empty"><b>' + t + '</b>' + d + '</div>'; }
  function top(title, sub) { return '<div class="back"><a class="b" href="#" aria-label="Nazad">' + BACK + '</a><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>'; }
  function sizeOptions(group, gender) {
    // velicine koje stvarno postoje u ponudi za ovaj pol i grupu (retke, ispod 5 artikala, preskacemo)
    var cnt = {}, out = [];
    S.data.items.forEach(function (it) { if (it.profile === gender && it.group === group) it.sizes.forEach(function (s) { cnt[s] = (cnt[s] || 0) + 1; }); });
    Object.keys(cnt).forEach(function (s) { if (cnt[s] >= 5) out.push(s); });
    var num = out.filter(function (s) { return /^\d/.test(s); }).sort(function (a, b) { return parseFloat(a) - parseFloat(b); });
    var ORD = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    var let_ = out.filter(function (s) { return !/^\d/.test(s); }).sort(function (a, b) { var x = ORD.indexOf(a), y = ORD.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    return let_.concat(num);
  }
  function sizePicker() {
    return GROUPS.map(function (g) {
      var opts = sizeOptions(g[0], P.gender), mine = P.sizes[g[0]] || [];
      if (!opts.length) return '';
      return '<div class="grp">' + g[1].toUpperCase() + ' <span style="font-weight:500;letter-spacing:0;text-transform:none">· ' + g[2] + '</span></div><div class="pick">' +
        opts.map(function (s) { return '<button class="sz' + (mine.indexOf(s) >= 0 ? ' on' : '') + '" data-act="size" data-id="' + g[0] + '|' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>';
    }).join('');
  }
  function genderPicker() {
    return '<div class="two" style="margin-bottom:6px"><button class="btn big' + (P.gender === 'm' ? ' on' : '') + '" data-act="gender" data-id="m">MUŠKARCI</button><button class="btn big' + (P.gender === 'z' ? ' on' : '') + '" data-act="gender" data-id="z">ŽENE</button></div>';
  }

  /* ---------- ekrani ---------- */
  function setup() {
    return '<div class="setup"><div class="brand big">' + LOGO + '<b>ULOV</b></div><h1>PODESI SVOJ ULOV</h1><p class="mute">Izaberi za koga tražimo i koje veličine nosiš. Prikazujemo samo ono što ima u tvojoj veličini. Sve možeš kasnije da promeniš u podešavanjima.</p>' +
      '<div class="grp">ZA KOGA</div>' + genderPicker() + sizePicker() +
      '<p class="mute" style="font-size:12px">Možeš izabrati više veličina. Ako u nekoj grupi ne izabereš nijednu, prikazujemo sve.</p>' +
      '<a class="cta" href="#" data-act="finish">KRENI U LOV →</a></div>';
  }
  function home() {
    var items = visible(), fresh = items.filter(isNew);
    var maxOff = items.reduce(function (m, i) { return Math.max(m, i.off || 0); }, 0);
    var cats = {}, order = [];
    items.forEach(function (it) {
      if (!cats[it.cat]) { cats[it.cat] = { id: it.cat, label: catLabel(it), n: 0, fresh: 0, max: 0 }; order.push(it.cat); }
      var c = cats[it.cat]; c.n++; if (isNew(it)) c.fresh++; c.max = Math.max(c.max, it.off || 0);
    });
    order.sort(function (a, b) { return ((UC[a] || {}).order || 99) - ((UC[b] || {}).order || 99); });
    // najjaci ulov: najbolje ocenjeni, ali najvise dva po kategoriji i bez sitnih dodataka dok ima odece
    var best = [], perCat = {}, sorted = items.slice().sort(function (a, b) { return b.score - a.score; });
    for (var pass = 0; pass < 2 && best.length < 12; pass++) sorted.forEach(function (it) {
      if (best.length >= 12 || best.indexOf(it) >= 0) return;
      var key = it.store + '|' + it.name;                                        // ista stvar u drugoj boji: samo jednom
      if (pass === 0 && (it.group === 'none' || (perCat[it.cat] || 0) >= 2 || perCat[key])) return;
      perCat[it.cat] = (perCat[it.cat] || 0) + 1; perCat[key] = 1; best.push(it);
    });
    var nUlov = items.filter(function (i) { return i.ulov; }).length, hasNew = fresh.length > 0;
    var h = '<div class="top"><div class="brand">' + LOGO + '<b>ULOV</b></div><a class="sq" href="#settings" aria-label="Podešavanja" style="display:flex;align-items:center;justify-content:center;font-size:15px">' + (P.gender === 'm' ? 'M' : 'Ž') + '</a></div>';
    h += '<div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/></svg><input id="q" type="search" placeholder="Traži: jakna, farmerke, patike…" value="' + esc(S.q) + '" aria-label="Pretraga"></div>';
    if (S.error) h += '<div class="row"><div>Podaci nisu učitani<small>' + esc(S.error) + '</small></div></div>';
    if (S.q.trim()) return h + '<div class="sec"><h2>REZULTATI</h2><span class="mute">' + items.length + ' artikala</span></div>' + (items.length ? grid(items) : empty('NEMA', 'Ništa ne odgovara pretrazi u tvojim veličinama.'));
    if (!items.length) return h + empty('NEMA ULOVA', S.loading ? 'Učitavam artikle…' : S.data.items.length ? 'Za izabrane veličine i radnje trenutno nema artikala. Proveri <a class="lime" href="#settings">podešavanja</a>.' : 'Još nema podataka. Prva provera cena stiže za najviše tri sata.');
    h += '<a class="hero" href="#' + (hasNew ? 'new' : 'best') + '"><div class="r1"><div class="n d' + String(hasNew ? fresh.length : nUlov).length + '">' + (hasNew ? fresh.length : nUlov) + '</div><div class="t"><small>' + (hasNew ? 'DANAŠNJI ULOV' : 'TRENUTNO U PONUDI') + '</small><b>' +
      (hasNew ? (fresh.length === 1 ? 'NOVO SNIŽENJE' : 'NOVIH SNIŽENJA') : 'DOBRIH ULOVA') + '<br>U TVOJOJ VELIČINI</b></div></div>' +
      '<div class="r2"><span>AŽURIRANO ' + ago(S.data.updated).toUpperCase() + (maxOff ? ' · NAJVEĆE <span class="lime">−' + maxOff + '%</span>' : '') + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></div>' +
      '<div class="stats"><div><b>' + nUlov + '</b><small>DOBRIH ULOVA</small></div><div><b>−' + maxOff + '%</b><small>NAJVEĆI POPUST</small></div><div><b>' + items.length + '</b><small>ARTIKALA U TVOJOJ VELIČINI</small></div></div></a>';
    var tk = best.map(function (it) { return '−' + it.off + '% ' + esc(it.name.toUpperCase()) + ' ' + rsd(it.price) + ' RSD ↘ '; }).join('');
    h += '<div class="tick" aria-hidden="true"><div class="run"><span>' + tk + '</span><span>' + tk + '</span></div></div>';
    var chips = '<button class="chip' + (S.storeFilter === 'all' ? ' on' : '') + '" data-act="store" data-id="all">SVE RADNJE</button>';
    Object.keys(S.data.stores).forEach(function (id) {
      if (S.data.stores[id].profiles.indexOf(P.gender) < 0 || P.storesOff[id]) return;
      chips += '<button class="chip' + (S.storeFilter === id ? ' on' : '') + '" data-act="store" data-id="' + esc(id) + '">' + esc(storeName(id).toUpperCase()) + '</button>';
    });
    (S.data.planned || []).forEach(function (p) { chips += '<button class="chip" disabled>' + esc(p.name.toUpperCase()) + ' · USKORO</button>'; });
    h += '<div class="chips">' + chips + '</div>';
    h += '<div class="sec"><h2>NAJJAČI ULOV</h2><a class="lime" href="#best">VIDI SVE →</a></div><div class="rail">' + best.map(function (it) {
      return '<a href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + (it.off > 0 ? '<span class="off" style="font-size:20px;padding:5px 6px 4px">−' + it.off + '%</span>' : '') +
        '</div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + (it.old > it.price ? '<s>' + rsd(it.old) + '</s>' : '') + '</div></a>';
    }).join('') + '</div>';
    h += '<div class="sec"><h2>KATEGORIJE</h2><span class="mute">' + order.length + '</span></div><div class="cats">' + order.map(function (k) {
      var c = cats[k];
      return '<a class="cat' + (c.fresh ? ' new' : '') + '" href="#c-' + esc(c.id) + '"><div><b>' + esc(c.label) + '</b><small>' + c.n + ' artikala</small></div><i>−' + c.max + '%</i></a>';
    }).join('') + '</div>';
    return h;
  }
  var SORTS = [['score', 'Najbolji ulov'], ['off', 'Najveći popust'], ['price', 'Najniža cena'], ['priceD', 'Najviša cena'], ['new', 'Samo novo']];
  function listing(title, items) {
    var arr = items.slice();
    if (S.sort === 'off') arr.sort(function (a, b) { return b.off - a.off; });
    else if (S.sort === 'price') arr.sort(function (a, b) { return a.price - b.price; });
    else if (S.sort === 'priceD') arr.sort(function (a, b) { return b.price - a.price; });
    else if (S.sort === 'new') arr = arr.filter(isNew);
    else arr.sort(function (a, b) { return b.score - a.score; });
    return top(title, arr.length + ' artikala u tvojoj veličini') +
      '<div class="chips">' + SORTS.map(function (s) { return '<button class="chip' + (S.sort === s[0] ? ' on' : '') + '" data-act="sort" data-id="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      (arr.length ? grid(arr) : empty('PRAZNO', 'Nema artikala za ovaj prikaz.'));
  }
  function item(id) {
    var it = byId(id);
    if (!it) return top('ARTIKAL') + empty('NEMA GA', 'Ovaj artikal više nije na sniženju.');
    var gone = !S.data.items.some(function (x) { return x.id === id; });
    var labels = [];
    if (it.low) labels.push('NAJNIŽA CENA DOSAD');
    if (it.ulov) labels.push('DOBAR ULOV');
    if (it.old > it.price) labels.push('ušteda ' + rsd(it.old - it.price) + ' RSD');
    var want = P.sizes[it.group] || [];
    var sizes = (it.sizes || []).length ? '<div class="grp" style="margin-top:0">DOSTUPNE VELIČINE · ' + ago(S.data.updated) + '</div><div class="pick" style="margin-bottom:14px">' +
      it.sizes.map(function (s) { return '<span class="sz' + (want.indexOf(s) >= 0 ? ' on' : '') + '">' + esc(s) + '</span>'; }).join('') + '</div>' : '';
    return '<div class="item"><div class="ph stripes">' + img(it) + '<a class="bk" href="javascript:history.back()" aria-label="Nazad">' + BACK + '</a>' +
      (it.off > 0 ? '<span class="off">−' + it.off + '%</span>' : '') + '<span class="st">' + esc(storeName(it.store).toUpperCase()) + '</span></div>' +
      '<div class="bd"><p class="mute" style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:.12em">' + esc(catLabel(it).toUpperCase()) + '</p><h1>' + esc(it.name) + '</h1>' +
      '<div class="big">' + rsd(it.price) + ' RSD' + (it.old > it.price ? '<s>' + rsd(it.old) + ' RSD</s>' : '') + '</div><div class="lab lime">' + esc(labels.join(' · ')) + '</div>' +
      (gone ? '<div class="row"><div>Više nije na listi sniženja<small>cena iznad je poslednja koju smo videli</small></div></div>' : sizes) +
      '<div class="row"><label for="tgt">Prati cenu<small>označi kad padne na ovu cenu ili niže</small></label><input id="tgt" inputmode="numeric" placeholder="RSD" data-id="' + esc(it.id) + '" value="' + (S.watch[it.id] || '') + '"></div>' +
      '<a class="cta" href="' + esc(it.url) + '" target="_blank" rel="noopener">KUPI NA ' + esc(storeName(it.store).toUpperCase()) + ' ↗</a>' +
      '<div class="three"><button class="btn' + (S.saved[it.id] ? ' on' : '') + '" data-act="save" data-id="' + esc(it.id) + '">' + (S.saved[it.id] ? 'SAČUVANO' : 'SAČUVAJ') + '</button><button class="btn" data-act="share" data-id="' + esc(it.id) + '">PODELI</button><button class="btn" data-act="hide" data-id="' + esc(it.id) + '" data-back="1">SAKRIJ</button></div>' +
      (gone ? '' : details(it) + priceHist(it)) + '</div></div>';
  }
  function saved() {
    var arr = Object.keys(S.saved).map(byId).filter(Boolean);
    return top('SAČUVANO', arr.length + ' artikala') + (arr.length ? grid(arr) : empty('PRAZNO', 'Tapni srce na artiklu da ga sačuvaš ovde.'));
  }
  function watch() {
    var ids = Object.keys(S.watch), al = alerts(), fresh = visible(true).filter(isNew).length;
    var h = top('PRAĆENJE', 'obaveštenja i ciljne cene');
    h += '<div class="grp" style="margin-top:0">OBAVEŠTENJA</div>';
    if (!al.length && !fresh) h += '<div class="row"><div>Nema novosti<small>ovde stižu dostignute ciljne cene i pojeftinjenja sačuvanih artikala</small></div></div>';
    if (fresh) h += '<a class="row" href="#new"><div>' + fresh + ' novih sniženja u tvojoj veličini<small>od tvoje poslednje posete</small></div><span class="pill">VIDI</span></a>';
    al.forEach(function (a) {
      h += '<a class="wrow" href="#i-' + encodeURIComponent(a.it.id) + '"><div class="ph stripes">' + img(a.it) + '</div><div class="in"><b>' + esc(a.it.name) + '</b>' +
        (a.kind === 'cilj' ? 'Pala na ' + rsd(a.it.price) + ' RSD · tvoj cilj ' + rsd(a.was) + ' RSD<br><span class="pill" style="display:inline-block;margin-top:8px">CILJ DOSTIGNUT</span>'
          : 'Sada ' + rsd(a.it.price) + ' RSD · kad si sačuvao ' + rsd(a.was) + ' RSD<br><span class="pill" style="display:inline-block;margin-top:8px">POJEFTINILO</span>') + '</div></a>';
    });
    h += '<div class="grp">CILJNE CENE</div>';
    if (!ids.length) return h + '<div class="row"><div>Još ništa ne pratiš<small>otvori artikal i upiši cenu ispod koje želiš da ga kupiš</small></div></div>';
    return h + ids.map(function (id) {
      var it = byId(id), t = S.watch[id]; if (!it) return '';
      var hit = it.price <= t;
      return '<a class="wrow" href="#i-' + encodeURIComponent(id) + '"><div class="ph stripes">' + img(it) + '</div><div class="in"><b>' + esc(it.name) + '</b>Sada ' + rsd(it.price) + ' RSD · cilj ' + rsd(t) + ' RSD<br>' +
        (hit ? '<span class="pill" style="display:inline-block;margin-top:8px">CILJ DOSTIGNUT</span>' : '<span class="mute">fali još ' + rsd(it.price - t) + ' RSD</span>') + '</div></a>';
    }).join('');
  }
  function tog(on, act, id) { return '<button class="tg' + (on ? ' on' : '') + '" data-act="' + act + '" data-id="' + esc(id) + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '"><i></i></button>'; }
  function settings() {
    var rep = S.data.stores, nHidden = Object.keys(S.hidden).length;
    var h = top('PODEŠAVANJA') + '<div class="cols"><div><div class="grp" style="margin-top:0">ZA KOGA</div>' + genderPicker() + '<div class="grp">MOJE VELIČINE</div><p class="mute" style="font-size:12px;margin:0">Više veličina odjednom je u redu. Prazna grupa znači: prikaži sve.</p>' + sizePicker();
    var cn = {};
    S.data.items.forEach(function (it) { if (it.profile === P.gender && !P.storesOff[it.store]) cn[it.cat] = (cn[it.cat] || 0) + 1; });
    var catsHtml = '<div class="grp">KATEGORIJE</div><p class="mute" style="font-size:12px;margin:0">Isključi ono što ne želiš da gledaš.</p><div class="catpick">' + UCATS.filter(function (u) { return cn[u[0]]; }).map(function (u) {
      var on = !P.catsOff[u[0]];
      return '<button class="cp' + (on ? ' on' : '') + '" data-act="cattog" data-id="' + u[0] + '" aria-pressed="' + on + '"><span>' + esc(u[1]) + '</span><small>' + cn[u[0]] + '</small></button>';
    }).join('') + '</div>';
    h += '<div class="grp">PRIKAZ</div><div class="list"><div class="row"><div>Najmanji popust<small>sakrij sve ispod ovog procenta</small></div><div class="pick" style="margin:0">' +
      [0, 20, 30, 40, 50].map(function (v) { return '<button class="sz' + (P.minOff === v ? ' on' : '') + '" data-act="minoff" data-id="' + v + '">' + (v ? v + '%' : 'sve') + '</button>'; }).join('') + '</div></div>' +
      '<div class="row"><div>Samo dobri ulovi<small>prikaži samo ono što je ocenjeno kao dobra kupovina</small></div>' + tog(P.onlyUlov, 'onlyulov', '') + '</div>' +
      '<div class="row"><div>Sakriveni artikli<small>' + nHidden + ' sakriveno</small></div><button class="btn" style="height:36px;padding:0 12px" data-act="unhide">VRATI SVE</button></div></div>' + catsHtml + '</div><div>';
    h += '<div class="grp" style="margin-top:0">RADNJE</div><div class="list">' + Object.keys(S.data.stores).filter(function (id) { return S.data.stores[id].profiles.indexOf(P.gender) >= 0; }).map(function (id) {
      var r = rep[id] || {}, n = (r.counts || {})[P.gender] || 0;
      return '<div class="row"><div>' + esc(storeName(id)) + '<small>' + (r.blocked ? 'sajt je odbio proveru, stari podaci' : r.stale ? 'provera nije uspela, stari podaci' : n + ' artikala na sniženju') + '</small></div>' + tog(!P.storesOff[id], 'storetog', id) + '</div>';
    }).join('') + (S.data.planned || []).map(function (p) { return '<div class="row"><div>' + esc(p.name) + '<small>u pripremi</small></div><span class="mute" style="font-size:12px;font-weight:700">USKORO</span></div>'; }).join('') + '</div>' +
      '<p class="mute" style="font-size:12px">Nova radnja se ne dodaje ovde: za svaki sajt mora da se napiše čitač. Javi koju želiš i pojaviće se u ovoj listi.</p>';
    h += '<div class="grp">PRENOS PROFILA</div><div class="list"><div class="row"><div>Kopiraj profil<small>veličine, radnje, sačuvano i praćenje kao kod za drugi telefon</small></div><button class="btn" style="height:36px;padding:0 12px" data-act="export">KOPIRAJ</button></div>' +
      '<div class="row"><div style="flex:1;min-width:0"><label for="imp">Učitaj profil</label><small>nalepi kod sa drugog uređaja</small><input id="imp" class="imp" placeholder="kod profila" autocomplete="off"></div><button class="btn" style="height:36px;padding:0 12px" data-act="import">UČITAJ</button></div></div>';
    h += '<div class="grp">STANJE</div><div class="list"><div class="row"><div>Poslednja provera cena<small>ide na svaka tri sata</small></div><b>' + ago(S.data.updated) + '</b></div>' +
      '<div class="row"><div>Obaveštenja<small>stižu u sledećoj verziji; do tada gledaj oznaku NOVO</small></div><span class="mute" style="font-size:12px;font-weight:700">USKORO</span></div></div></div></div>';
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
  function route(animate) {
    var h = decodeURIComponent(location.hash.replace(/^#/, '')), tab = 'home', html;
    document.body.classList.toggle('nonav', !P.done);
    if (!P.done) { $app.innerHTML = setup(); $nav.innerHTML = ''; if (animate) enter(); return; }
    if (h.indexOf('i-') === 0) html = item(h.slice(2));
    else if (h.indexOf('c-') === 0) { var cid = h.slice(2), its = visible(true).filter(function (i) { return i.cat === cid; }); html = listing(its[0] ? catLabel(its[0]).toUpperCase() : cid.toUpperCase(), its); }
    else if (h === 'new') { var keep = S.sort; S.sort = 'new'; html = listing('NOVO', visible(true)); S.sort = keep; }
    else if (h === 'best') html = listing('NAJJAČI ULOV', visible(true).filter(function (i) { return i.ulov; }));
    else if (h === 'saved') { tab = 'saved'; html = saved(); }
    else if (h === 'watch') { tab = 'watch'; html = watch(); }
    else if (h === 'settings') { tab = 'settings'; html = settings(); }
    else html = home();
    $app.innerHTML = html;
    var T = [['home', '', 'ULOV', '<path d="M5.5 5.5L16.5 16.5M18 7V18H7" stroke-width="2.5"/>'],
      ['saved', 'saved', 'SAČUVANO', '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z"/>'],
      ['watch', 'watch', 'PRAĆENJE', '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'],
      ['settings', 'settings', 'PODEŠAV.', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>']];
    var nAl = alerts().length;
    var mine = GROUPS.map(function (g) { return (P.sizes[g[0]] || []).join('/'); }).filter(Boolean).join(' · ');
    $nav.innerHTML = '<a class="nbrand" href="#">' + LOGO + '<b>ULOV</b><small>LOVAC NA SNIŽENJA</small></a>' +
      T.map(function (t) { return '<a href="#' + t[1] + '" class="' + (t[0] === tab ? 'on' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + t[3] + '</svg><span>' + t[2] + '</span>' + (t[0] === 'watch' && nAl ? '<i class="dot">' + nAl + '</i>' : '') + '</a>'; }).join('') +
      '<div class="nfoot"><b>' + (P.gender === 'm' ? 'MUŠKARCI' : 'ŽENE') + '</b><small>' + esc(mine || 'sve veličine') + '</small><small>Ažurirano ' + ago(S.data.updated) + '</small></div>';
    if (animate) enter();
  }
  var lastHash = null;
  window.addEventListener('hashchange', function () { route(true); if (location.hash !== lastHash) window.scrollTo(0, 0); lastHash = location.hash; });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), pop = null;
    e.preventDefault();
    if (act === 'save') { if (S.saved[id]) delete S.saved[id]; else { var it = byId(id); if (it) { S.saved[id] = it; pop = id; } } store.set('saved', S.saved); }
    else if (act === 'hide') { S.hidden[id] = 1; store.set('hidden', S.hidden); if (b.getAttribute('data-back')) { history.back(); return; } }
    else if (act === 'share') {
      var sit = byId(id); if (!sit) return;
      var text = sit.name + ' · ' + rsd(sit.price) + ' RSD' + (sit.off ? ' (−' + sit.off + '%)' : '') + ' · ' + storeName(sit.store);
      if (navigator.share) navigator.share({ title: 'ULOV', text: text, url: sit.url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + sit.url).then(function () { toast('Link je kopiran'); }, function () { toast('Kopiranje nije uspelo'); });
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
        P = o.p; P.done = true; savePrefs();
        S.watch = o.w || {}; store.set('watch', S.watch);
        S.hidden = {}; (o.h || []).forEach(function (k) { S.hidden[k] = 1; }); store.set('hidden', S.hidden);
        (o.s || []).forEach(function (k) { var x = liveById(k); if (x) S.saved[k] = x; }); store.set('saved', S.saved);
        loadGender(P.gender).then(function () { route(); toast('Profil je učitan'); });
      } catch (e2) { toast('Kod nije ispravan'); }
      return;
    }
    else if (act === 'unhide') { S.hidden = {}; store.set('hidden', S.hidden); }
    else if (act === 'gender') { P.gender = id; P.sizes = { top: [], bottom: [], shoes: [] }; S.storeFilter = 'all'; savePrefs(); loadGender(id).then(function () { route(); }); }
    else if (act === 'size') { var pr = id.split('|'), arr = P.sizes[pr[0]] || (P.sizes[pr[0]] = []), ix = arr.indexOf(pr[1]); if (ix >= 0) arr.splice(ix, 1); else arr.push(pr[1]); savePrefs(); }
    else if (act === 'finish') { P.done = true; savePrefs(); location.hash = ''; route(true); window.scrollTo(0, 0); return; }
    else if (act === 'store') S.storeFilter = id;
    else if (act === 'sort') S.sort = id;
    else if (act === 'minoff') { P.minOff = parseInt(id, 10) || 0; savePrefs(); }
    else if (act === 'onlyulov') { P.onlyUlov = !P.onlyUlov; savePrefs(); }
    else if (act === 'storetog') { if (P.storesOff[id]) delete P.storesOff[id]; else P.storesOff[id] = 1; savePrefs(); }
    else if (act === 'cattog') { if (P.catsOff[id]) delete P.catsOff[id]; else P.catsOff[id] = 1; savePrefs(); }
    var y = window.scrollY; route(); window.scrollTo(0, y);
    if (pop) { var hb = $app.querySelector('.heart[data-id="' + pop.replace(/"/g, '') + '"]'); if (hb) hb.classList.add('pop'); }
  });
  var qT;
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'q') return;
    S.q = e.target.value; clearTimeout(qT);
    qT = setTimeout(function () { route(); var q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250);
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'tgt') return;
    var id = e.target.getAttribute('data-id'), v = parseInt(String(e.target.value).replace(/[^\d]/g, ''), 10);
    if (v > 0) S.watch[id] = v; else delete S.watch[id];
    store.set('watch', S.watch);
  });

  /* ---------- start ---------- */
  var t0 = Date.now();
  function seen() { try { if (sessionStorage.getItem('ulov.intro')) return true; sessionStorage.setItem('ulov.intro', '1'); } catch (e) {} return false; }
  function done() {
    route(true);
    var wait = seen() ? 0 : Math.max(0, 2300 - (Date.now() - t0));
    setTimeout(function () { var i = document.getElementById('intro'); if (i) { i.classList.add('out'); setTimeout(function () { i.remove(); }, 400); } }, wait);
    store.set('lastVisit', Date.now());
  }
  function getJson(u) { return fetch(u + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  // artikli se ucitavaju po radnji i polu: samo ono sto ovom korisniku treba
  function loadGender(g) {
    var jobs = Object.keys(S.data.stores).filter(function (id) { return S.data.stores[id].profiles.indexOf(g) >= 0 && !S.loaded[id + '-' + g]; }).map(function (id) {
      S.loaded[id + '-' + g] = 1;
      return getJson('data/' + id + '-' + g + '.json').then(function (d) {
        (d.items || []).forEach(function (it) { it.store = id; it.profile = g; it.group = (UC[it.cat] || { group: 'none' }).group; if (!it.sizes) it.sizes = []; S.data.items.push(it); });
      }).catch(function () { delete S.loaded[id + '-' + g]; });
    });
    if (!jobs.length) return Promise.resolve();
    S.loading = true;
    return Promise.all(jobs).then(function () { S.loading = false; S.data.items.sort(function (a, b) { return b.score - a.score; }); });
  }
  getJson('data/index.json')
    .then(function (d) { S.data.updated = d.updated || 0; S.data.stores = d.stores || {}; S.data.planned = d.planned || []; S.data.cats = d.cats || []; return loadGender(P.gender); })
    .catch(function (e) { S.error = 'Proveri internet vezu (' + e.message + ').'; })
    .then(done);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
