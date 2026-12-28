/* ULOV - aplikacija. Podaci stizu iz data/items.json koji pise skripta na GitHub Actions. */
(function () {
  'use strict';
  var $app = document.getElementById('app'), $nav = document.getElementById('nav');
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('ulov.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('ulov.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var S = {
    data: { updated: 0, items: [], report: {} },
    profile: store.get('profile', 'm'),
    saved: store.get('saved', {}),     // id -> kopija artikla
    hidden: store.get('hidden', {}),   // id -> 1
    watch: store.get('watch', {}),     // id -> ciljna cena
    onlyUlov: store.get('onlyUlov', false),
    storeFilter: 'all', sort: 'score',
    prevVisit: store.get('lastVisit', 0), error: ''
  };
  var STORES = { reserved: 'Reserved', bershka: 'Bershka', ff: 'Fashion&Friends' };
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
  function isNew(it) {
    var since = S.prevVisit || (Date.now() - 864e5);
    return (it.changedAt || 0) > since;
  }
  function visible() {
    return S.data.items.filter(function (it) {
      return it.profile === S.profile && !S.hidden[it.id] &&
        (S.storeFilter === 'all' || it.store === S.storeFilter) && (!S.onlyUlov || it.ulov);
    });
  }
  function byId(id) {
    for (var i = 0; i < S.data.items.length; i++) if (S.data.items[i].id === id) return S.data.items[i];
    return S.saved[id] || null;
  }
  function img(it) {
    return it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
  }
  function note(it) {
    if (it.low) return ['NAJNIŽA CENA DOSAD', 'lime'];
    if (it.ulov) return ['DOBAR ULOV', 'lime'];
    return [it.size ? 'Veličina ' + it.size + ' dostupna' : '', ''];
  }
  function card(it) {
    var n = note(it);
    return '<div class="card"><div class="ph stripes">' + img(it) +
      '<a href="#i-' + encodeURIComponent(it.id) + '" aria-label="' + esc(it.name) + '" style="position:absolute;inset:0"></a>' +
      (isNew(it) ? '<span class="tag">NOVO</span>' : '') +
      (it.off > 0 ? '<span class="off">−' + it.off + '%</span>' : '') +
      '<button class="ib heart' + (S.saved[it.id] ? ' on' : '') + '" data-act="save" data-id="' + esc(it.id) + '" aria-label="Sačuvaj artikal">' + HEART + '</button>' +
      '<button class="ib hide" data-act="hide" data-id="' + esc(it.id) + '" aria-label="Sakrij artikal">' + XICON + '</button></div>' +
      '<div class="nm">' + esc(it.name) + '</div>' +
      '<div class="pr">' + rsd(it.price) + ' RSD' + (it.old > it.price ? '<s>' + rsd(it.old) + '</s>' : '') + '</div>' +
      '<div class="nt ' + n[1] + '">' + esc(n[0]) + '</div></div>';
  }
  function grid(items) { return '<div class="grid">' + items.map(card).join('') + '</div>'; }
  function empty(t, d) { return '<div class="empty"><b>' + t + '</b>' + d + '</div>'; }
  function top(title, sub) {
    return '<div class="back"><a class="b" href="#" aria-label="Nazad">' + BACK + '</a><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>';
  }

  /* ---------- ekrani ---------- */
  function home() {
    var items = visible(), fresh = items.filter(isNew);
    var maxOff = items.reduce(function (m, i) { return Math.max(m, i.off || 0); }, 0);
    var cats = {}, order = [];
    items.forEach(function (it) {
      if (!cats[it.cat]) { cats[it.cat] = { id: it.cat, label: it.catLabel || it.cat, size: it.size, n: 0, fresh: 0, max: 0 }; order.push(it.cat); }
      var c = cats[it.cat]; c.n++; if (isNew(it)) c.fresh++; c.max = Math.max(c.max, it.off || 0);
    });
    var best = items.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
    var perStore = {};
    fresh.forEach(function (i) { perStore[i.store] = (perStore[i.store] || 0) + 1; });
    var strip = Object.keys(perStore).map(function (k) { return (STORES[k] || k).toUpperCase() + ' ' + perStore[k]; }).join(' · ');
    var h = '<div class="top"><div class="brand">' + LOGO + '<b>ULOV</b></div><div class="prof">' +
      '<button class="sq' + (S.profile === 'm' ? ' on' : '') + '" data-act="profile" data-id="m" aria-label="Muškarci">M</button>' +
      '<button class="sq' + (S.profile === 'z' ? ' on' : '') + '" data-act="profile" data-id="z" aria-label="Žene">Ž</button></div></div>';
    if (S.error) h += '<div class="row"><div>Podaci nisu učitani<small>' + esc(S.error) + '</small></div></div>';
    if (!items.length) {
      return h + empty(S.profile === 'z' ? 'USKORO' : 'NEMA ULOVA', S.profile === 'z'
        ? 'Ženski profil čeka Bershku. Stiže čim Reserved proradi kako treba.'
        : 'Još nema podataka. Prva provera cena stiže za najviše tri sata.');
    }
    var nUlov = items.filter(function (i) { return i.ulov; }).length, hasNew = fresh.length > 0;
    h += '<a class="hero" href="#' + (hasNew ? 'new' : 'best') + '"><div class="r1"><div class="n">' + (hasNew ? fresh.length : nUlov) + '</div><div class="t"><small>' + (hasNew ? 'DANAŠNJI ULOV' : 'TRENUTNO U PONUDI') + '</small><b>' +
      (hasNew ? (fresh.length === 1 ? 'NOVO SNIŽENJE' : 'NOVIH SNIŽENJA') : 'DOBRIH ULOVA') + '<br>U TVOJOJ VELIČINI</b></div></div>' +
      '<div class="r2"><span>' + esc(strip || 'AŽURIRANO ' + ago(S.data.updated).toUpperCase()) + (maxOff ? ' · NAJVEĆE <span class="lime">−' + maxOff + '%</span>' : '') +
      '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></div>' +
      '<div class="stats"><div><b>' + items.filter(function (i) { return i.ulov; }).length + '</b><small>DOBRIH ULOVA</small></div><div><b>−' + maxOff + '%</b><small>NAJVEĆI POPUST</small></div><div><b>' + items.length + '</b><small>ARTIKALA U TVOJOJ VELIČINI</small></div></div></a>';
    var tk = best.map(function (it) { return '−' + it.off + '% ' + esc(it.name.toUpperCase()) + ' ' + rsd(it.price) + ' RSD ↘ '; }).join('');
    h += '<div class="tick" aria-hidden="true"><div class="run"><span>' + tk + '</span><span>' + tk + '</span></div></div>';
    h += '<div class="chips">' +
      '<button class="chip' + (S.storeFilter === 'all' ? ' on' : '') + '" data-act="store" data-id="all">SVE</button>' +
      '<button class="chip' + (S.storeFilter === 'reserved' ? ' on' : '') + '" data-act="store" data-id="reserved">RESERVED</button>' +
      '<button class="chip" disabled>F&amp;F TORBE · USKORO</button><button class="chip" disabled>BERSHKA · USKORO</button></div>';
    h += '<div class="sec"><h2>NAJJAČI ULOV</h2><a class="lime" href="#best">VIDI SVE →</a></div><div class="rail">' +
      best.map(function (it) {
        return '<a href="#i-' + encodeURIComponent(it.id) + '"><div class="ph stripes">' + img(it) + (it.off > 0 ? '<span class="off" style="font-size:20px;padding:5px 6px 4px">−' + it.off + '%</span>' : '') +
          '</div><div class="nm">' + esc(it.name) + '</div><div class="pr">' + rsd(it.price) + (it.old > it.price ? '<s>' + rsd(it.old) + '</s>' : '') + '</div></a>';
      }).join('') + '</div>';
    h += '<div class="sec"><h2>KATEGORIJE</h2><span class="mute">' + ago(S.data.updated) + '</span></div><div class="cats">' +
      order.map(function (k) {
        var c = cats[k];
        return '<a class="cat' + (c.fresh ? ' new' : '') + '" href="#c-' + esc(c.id) + '"><div><b>' + esc(c.label) + '</b><small>' + c.n + (c.size ? ' u ' + esc(c.size) : '') +
          (c.fresh ? ' · ' + c.fresh + ' novo' : '') + '</small></div><i>−' + c.max + '%</i></a>';
      }).join('') + '</div>';
    return h;
  }
  var SORTS = [['score', 'Najbolji ulov'], ['off', 'Najveći popust'], ['price', 'Najniža cena'], ['new', 'Samo novo']];
  function listing(title, items, sub) {
    var arr = items.slice();
    if (S.sort === 'off') arr.sort(function (a, b) { return b.off - a.off; });
    else if (S.sort === 'price') arr.sort(function (a, b) { return a.price - b.price; });
    else if (S.sort === 'new') arr = arr.filter(isNew);
    else arr.sort(function (a, b) { return b.score - a.score; });
    return top(title, (sub ? sub + ' · ' : '') + arr.length + ' artikala') +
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
    return '<div class="item"><div class="ph stripes">' + img(it) +
      '<a class="bk" href="javascript:history.back()" aria-label="Nazad">' + BACK + '</a>' +
      (it.off > 0 ? '<span class="off">−' + it.off + '%</span>' : '') + '<span class="st">' + esc((STORES[it.store] || it.store).toUpperCase()) + '</span></div>' +
      '<div class="bd"><h1>' + esc(it.name) + '</h1>' + (it.color ? '<p class="mute" style="margin:4px 0 0;font-size:12px">' + esc(it.color) + '</p>' : '') +
      '<div class="big">' + rsd(it.price) + ' RSD' + (it.old > it.price ? '<s>' + rsd(it.old) + ' RSD</s>' : '') + '</div>' +
      '<div class="lab lime">' + esc(labels.join(' · ')) + '</div>' +
      (gone ? '<div class="row"><div>Više nije na listi sniženja<small>cena iznad je poslednja koju smo videli</small></div></div>' :
        (it.size ? '<div class="row"><div>Tvoja veličina<small>dostupna pri poslednjoj proveri, ' + ago(S.data.updated) + '</small></div><span class="sizechip">' + esc(it.size) + '</span></div>' : '')) +
      '<div class="row"><label for="tgt">Prati cenu<small>označi kad padne na ovu cenu ili niže</small></label>' +
      '<input id="tgt" inputmode="numeric" placeholder="RSD" data-id="' + esc(it.id) + '" value="' + (S.watch[it.id] || '') + '"></div>' +
      '<a class="cta" href="' + esc(it.url) + '" target="_blank" rel="noopener">KUPI NA ' + esc((STORES[it.store] || it.store).toUpperCase()) + ' ↗</a>' +
      '<div class="two"><button class="btn' + (S.saved[it.id] ? ' on' : '') + '" data-act="save" data-id="' + esc(it.id) + '">' + (S.saved[it.id] ? 'SAČUVANO' : 'SAČUVAJ') + '</button>' +
      '<button class="btn" data-act="hide" data-id="' + esc(it.id) + '" data-back="1">SAKRIJ</button></div></div></div>';
  }
  function saved() {
    var arr = Object.keys(S.saved).map(function (id) { return byId(id); }).filter(Boolean);
    return top('SAČUVANO', arr.length + ' artikala') + (arr.length ? grid(arr) : empty('PRAZNO', 'Tapni srce na artiklu da ga sačuvaš ovde.'));
  }
  function watch() {
    var ids = Object.keys(S.watch);
    if (!ids.length) return top('PRAĆENJE') + empty('PRAZNO', 'Otvori artikal i upiši cenu ispod koje želiš da ga kupiš.');
    return top('PRAĆENJE', ids.length + ' artikala') + ids.map(function (id) {
      var it = byId(id), t = S.watch[id];
      if (!it) return '';
      var hit = it.price <= t;
      return '<a class="wrow" href="#i-' + encodeURIComponent(id) + '"><div class="ph stripes">' + img(it) + '</div><div class="in"><b>' + esc(it.name) + '</b>' +
        'Sada ' + rsd(it.price) + ' RSD · cilj ' + rsd(t) + ' RSD<br>' + (hit ? '<span class="pill" style="display:inline-block;margin-top:8px">CILJ DOSTIGNUT</span>' : '<span class="mute">fali još ' + rsd(it.price - t) + ' RSD</span>') + '</div></a>';
    }).join('');
  }
  function settings() {
    var rep = S.data.report || {}, nHidden = Object.keys(S.hidden).length;
    return top('PODEŠAVANJA') +
      '<div class="grp">PROFIL</div><div class="list">' +
      '<div class="row"><div>Muškarci<small>Reserved · S, donji delovi 29, obuća 43</small></div>' + (S.profile === 'm' ? '<span class="pill">AKTIVAN</span>' : '<button class="btn" style="height:36px;padding:0 12px" data-act="profile" data-id="m">IZABERI</button>') + '</div>' +
      '<div class="row"><div>Žene<small>Bershka · XS/S, donji 32/34, patike 39, štikle 38 · uskoro</small></div>' + (S.profile === 'z' ? '<span class="pill">AKTIVAN</span>' : '<button class="btn" style="height:36px;padding:0 12px" data-act="profile" data-id="z">IZABERI</button>') + '</div></div>' +
      '<div class="grp">PRIKAZ</div><div class="list">' +
      '<div class="row"><div>Samo dobri ulovi<small>sakrij sve što nije ocenjeno kao dobra kupovina</small></div><button class="btn' + (S.onlyUlov ? ' on' : '') + '" style="height:36px;padding:0 12px" data-act="onlyulov">' + (S.onlyUlov ? 'UKLJ.' : 'ISKLJ.') + '</button></div>' +
      '<div class="row"><div>Sakriveni artikli<small>' + nHidden + ' sakriveno</small></div><button class="btn" style="height:36px;padding:0 12px" data-act="unhide">VRATI SVE</button></div></div>' +
      '<div class="grp">RADNJE</div><div class="list">' + (Object.keys(rep).length ? Object.keys(rep).map(function (k) {
        var r = rep[k];
        return '<div class="row"><div>' + esc(r.name || k) + '<small>' + (r.blocked ? 'sajt je odbio proveru, prikazani su stari podaci' : r.stale ? 'provera nije našla artikle, prikazani su stari podaci' : r.items + ' artikala u tvojim veličinama') + '</small></div><span class="' + (r.blocked || r.stale ? 'mute' : 'lime') + '" style="font-weight:700">' + (r.blocked || r.stale ? 'PROBLEM' : 'RADI') + '</span></div>';
      }).join('') : '<div class="row"><div>Još nema provere</div></div>') + '</div>' +
      '<div class="grp">STANJE</div><div class="list"><div class="row"><div>Poslednja provera cena<small>sledeća za najviše tri sata</small></div><b>' + ago(S.data.updated) + '</b></div>' +
      '<div class="row"><div>Obaveštenja<small>stižu u sledećoj verziji; do tada gledaj oznaku NOVO</small></div><span class="mute">USKORO</span></div></div>';
  }

  /* ---------- ruter ---------- */
  function route(animate) {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    var tab = 'home', html;
    if (h.indexOf('i-') === 0) html = item(h.slice(2));
    else if (h.indexOf('c-') === 0) {
      var cid = h.slice(2), its = visible().filter(function (i) { return i.cat === cid; });
      html = listing(its[0] ? (its[0].catLabel || cid).toUpperCase() : cid.toUpperCase(), its, its[0] && its[0].size ? 'veličina ' + its[0].size : '');
    }
    else if (h === 'new') { var keep = S.sort; S.sort = 'new'; html = listing('NOVO', visible()); S.sort = keep; }
    else if (h === 'best') html = listing('NAJJAČI ULOV', visible().filter(function (i) { return i.ulov; }));
    else if (h === 'saved') { tab = 'saved'; html = saved(); }
    else if (h === 'watch') { tab = 'watch'; html = watch(); }
    else if (h === 'settings') { tab = 'settings'; html = settings(); }
    else html = home();
    $app.innerHTML = html;
    var T = [['home', '', 'ULOV', '<path d="M5.5 5.5L16.5 16.5M18 7V18H7" stroke-width="2.5"/>'],
      ['saved', 'saved', 'SAČUVANO', '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z"/>'],
      ['watch', 'watch', 'PRAĆENJE', '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'],
      ['settings', 'settings', 'PODEŠAV.', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>']];
    $nav.innerHTML = '<a class="nbrand" href="#">' + LOGO + '<b>ULOV</b><small>LOVAC NA SNIŽENJA</small></a>' + T.map(function (t) { return '<a href="#' + t[1] + '" class="' + (t[0] === tab ? 'on' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + t[3] + '</svg><span>' + t[2] + '</span></a>'; }).join('') +
      '<div class="nfoot"><div class="prof"><button class="sq' + (S.profile === 'm' ? ' on' : '') + '" data-act="profile" data-id="m" aria-label="Muškarci">M</button><button class="sq' + (S.profile === 'z' ? ' on' : '') + '" data-act="profile" data-id="z" aria-label="Žene">Ž</button></div><small>Ažurirano ' + ago(S.data.updated) + '</small></div>';
    if (animate) enter();
  }
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enter() {
    if (REDUCED) return;
    $app.classList.remove('in'); void $app.offsetWidth; $app.classList.add('in');
    var n = $app.querySelector('.hero .n');
    if (n) {
      var target = parseInt(n.textContent, 10) || 0, t0 = performance.now();
      if (target > 0) (function step(t) {
        var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
        n.textContent = Math.round(target * e);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
  }
  var lastHash = null;
  window.addEventListener('hashchange', function () { route(true); if (location.hash !== lastHash) window.scrollTo(0, 0); lastHash = location.hash; });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
    e.preventDefault();
    if (act === 'save') { if (S.saved[id]) delete S.saved[id]; else { var it = byId(id); if (it) S.saved[id] = it; } store.set('saved', S.saved); var pop = id; }
    else if (act === 'hide') { S.hidden[id] = 1; store.set('hidden', S.hidden); if (b.getAttribute('data-back')) { history.back(); return; } }
    else if (act === 'unhide') { S.hidden = {}; store.set('hidden', S.hidden); }
    else if (act === 'profile') { S.profile = id; store.set('profile', id); }
    else if (act === 'store') S.storeFilter = id;
    else if (act === 'sort') S.sort = id;
    else if (act === 'onlyulov') { S.onlyUlov = !S.onlyUlov; store.set('onlyUlov', S.onlyUlov); }
    var y = window.scrollY; route(); window.scrollTo(0, y);
    if (pop && S.saved[pop]) { var hb = $app.querySelector('.heart[data-id="' + pop.replace(/"/g, '') + '"]'); if (hb) hb.classList.add('pop'); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'tgt') return;
    var id = e.target.getAttribute('data-id'), v = parseInt(String(e.target.value).replace(/[^\d]/g, ''), 10);
    if (v > 0) S.watch[id] = v; else delete S.watch[id];
    store.set('watch', S.watch);
  });

  /* ---------- start ---------- */
  var t0 = Date.now();
  function done() {
    route(true);
    var wait = Math.max(0, 2300 - (Date.now() - t0));
    if (sessionStorageSeen()) wait = 0;
    setTimeout(function () { var i = document.getElementById('intro'); if (i) { i.classList.add('out'); setTimeout(function () { i.remove(); }, 400); } }, wait);
    store.set('lastVisit', Date.now());
  }
  function sessionStorageSeen() { try { if (sessionStorage.getItem('ulov.intro')) return true; sessionStorage.setItem('ulov.intro', '1'); } catch (e) {} return false; }
  fetch('data/items.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { S.data = d; S.data.items = d.items || []; store.set('cache', d); })
    .catch(function (e) { var c = store.get('cache', null); if (c) { S.data = c; } S.error = c ? '' : 'Proveri internet vezu (' + e.message + ').'; })
    .then(done);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
