/* ULOV · garderoba za avatar: izmisljeni komadi (nisu artikli radnji), crtani preko avatara u okviru 64x64.
   Cene ovde su samo za prikaz; kupovinu i cenu proverava server (funkcija buy_item). */
(function (root) {
  var K = '#0b0b0c', W = '#f4f4f0', L = '#c8ff2e';
  // gde su oci i celo svake zivotinje: [y ociju, razmak ociju od sredine, y cela (donja ivica kape)]
  var AN = { lisica: [33, 9, 25], vuk: [32, 10, 23], soko: [34, 10, 21], sova: [30, 10, 21], ris: [32, 9, 23], medved: [31, 9, 21], jelen: [33, 8, 24], zec: [37, 8, 27], jazavac: [35, 9, 24], vepar: [30, 9, 21], jez: [40, 8, 31], macka: [34, 10, 22] };
  var SLOTS = [['bg', 'POZADINA'], ['hat', 'GLAVA'], ['eye', 'NAOČARE'], ['neck', 'VRAT'], ['bdg', 'ZNAČKA']];
  // [id, mesto, naziv, cena, crtez(a) gde je a = [y ociju, razmak, y cela]]
  var ITEMS = [
    ['bg_noc', 'bg', 'Ponoć', 60, function () { return '<rect width="64" height="64" fill="#1d2020"/><path d="M0 0h64v64H0z" fill="none" stroke="' + L + '" stroke-width="4"/>'; }],
    ['bg_pruge', 'bg', 'Pruge', 120, function () { return '<rect width="64" height="64" fill="' + K + '"/><path d="M-8 24L24-8M-8 48L48-8M-8 72L72-8M16 72L72 16M40 72L72 40" stroke="' + L + '" stroke-width="7"/>'; }],
    ['bg_zalazak', 'bg', 'Zalazak', 200, function () { return '<rect width="64" height="64" fill="#ff7a3d"/><rect y="26" width="64" height="38" fill="#ff5d8f"/><circle cx="32" cy="27" r="16" fill="#ffd23f"/><rect y="40" width="64" height="24" fill="#7a3df0" opacity=".55"/>'; }],
    ['bg_zlato', 'bg', 'Zlato', 400, function () { return '<rect width="64" height="64" fill="#ffd23f"/><path d="M32 32L0 8v-8h10zM32 32L26 0h12zM32 32L54 0h10v8zM32 32L64 26v12zM32 32L0 26v12zM32 32L0 56v8h10zM32 32L54 64h10v-8zM32 32L26 64h12z" fill="#ffe98a"/>'; }],
    ['hat_traka', 'hat', 'Traka', 80, function (a) { var y = a[2]; return '<rect x="13" y="' + (y - 4) + '" width="38" height="6" fill="#ff5d8f"/><rect x="13" y="' + (y - 2) + '" width="38" height="2" fill="' + W + '"/>'; }],
    ['hat_kapa', 'hat', 'Kapa', 150, function (a) { var y = a[2]; return '<circle cx="32" cy="' + (y - 17) + '" r="4" fill="' + W + '"/><path d="M14 ' + (y - 3) + 'c0-9 8-13 18-13s18 4 18 13z" fill="' + L + '"/><rect x="12" y="' + (y - 5) + '" width="40" height="7" fill="' + K + '"/><path d="M18 ' + (y - 5) + 'v7M25 ' + (y - 5) + 'v7M32 ' + (y - 5) + 'v7M39 ' + (y - 5) + 'v7M46 ' + (y - 5) + 'v7" stroke="' + L + '" stroke-width="1.5"/>'; }],
    ['hat_kacket', 'hat', 'Kačket', 200, function (a) { var y = a[2]; return '<path d="M15 ' + (y - 1) + 'c0-10 7-14 17-14s17 4 17 14z" fill="' + K + '" stroke="' + W + '" stroke-width=".9"/><path d="M15 ' + (y - 1) + 'h34l11 3v3H15z" fill="' + L + '"/><rect x="28" y="' + (y - 11) + '" width="8" height="6" fill="' + L + '"/>'; }],
    ['hat_kruna', 'hat', 'Kruna', 600, function (a) { var y = a[2]; return '<path d="M15 ' + (y + 1) + 'V' + (y - 13) + 'l8.5 7 8.5-11 8.5 11 8.5-7v14z" fill="#ffd23f"/><rect x="15" y="' + (y - 3) + '" width="34" height="4" fill="#e0a800"/><circle cx="32" cy="' + (y - 7) + '" r="2.2" fill="#ff5d8f"/><circle cx="22" cy="' + (y - 5.5) + '" r="1.6" fill="#39d0ff"/><circle cx="42" cy="' + (y - 5.5) + '" r="1.6" fill="#39d0ff"/>'; }],
    ['eye_okrugle', 'eye', 'Okrugle', 100, function (a) { var y = a[0], d = a[1], f = function (c, w) { return '<circle cx="' + (32 - d) + '" cy="' + y + '" r="6.5" fill="none" stroke="' + c + '" stroke-width="' + w + '"/><circle cx="' + (32 + d) + '" cy="' + y + '" r="6.5" fill="none" stroke="' + c + '" stroke-width="' + w + '"/><path d="M' + (32 - d + 6.5) + ' ' + y + 'h' + (2 * d - 13) + '" stroke="' + c + '" stroke-width="' + w + '"/>'; }; return f(K, 4) + f('#ffd23f', 2); }],
    ['eye_crne', 'eye', 'Crne', 120, function (a) { var y = a[0], d = a[1]; return '<rect x="' + (32 - d - 7.5) + '" y="' + (y - 5) + '" width="15" height="10" rx="2" fill="' + K + '" stroke="' + W + '" stroke-width=".9"/><rect x="' + (32 + d - 7.5) + '" y="' + (y - 5) + '" width="15" height="10" rx="2" fill="' + K + '" stroke="' + W + '" stroke-width=".9"/><rect x="' + (32 - d) + '" y="' + (y - 4) + '" width="' + (2 * d) + '" height="2.5" fill="' + K + '"/><path d="M' + (32 - d - 5) + ' ' + (y - 2.5) + 'h5M' + (32 + d - 5) + ' ' + (y - 2.5) + 'h5" stroke="' + W + '" stroke-width="1.4" opacity=".7"/>'; }],
    ['eye_vizir', 'eye', 'Vizir', 250, function (a) { var y = a[0], d = a[1], x = 32 - d - 8, w = 2 * d + 16; return '<rect x="' + x + '" y="' + (y - 5.5) + '" width="' + w + '" height="11" rx="3" fill="' + K + '" stroke="' + W + '" stroke-width=".9"/><rect x="' + (x + 2) + '" y="' + (y - 3.5) + '" width="' + (w - 4) + '" height="7" rx="2" fill="#39d0ff"/><path d="M' + (x + 5) + ' ' + (y + 2.5) + 'l6-5M' + (x + 12) + ' ' + (y + 2.5) + 'l4-3.5" stroke="' + W + '" stroke-width="1.5" opacity=".8"/>'; }],
    ['eye_retro', 'eye', 'Retro', 160, function (a) { var y = a[0], d = a[1], f = function (x) { return '<path d="M' + (x - 8) + ' ' + (y - 5) + 'h16l-2 9h-10z" fill="' + W + '" stroke="' + K + '" stroke-width="1.2"/><path d="M' + (x - 5) + ' ' + (y - 2.5) + 'h10l-1 4.5h-7z" fill="#ff5d8f"/>'; }; return f(32 - d) + f(32 + d) + '<path d="M' + (32 - d + 7) + ' ' + (y - 3) + 'h' + (2 * d - 14) + '" stroke="' + K + '" stroke-width="2"/>'; }],
    ['neck_sal', 'neck', 'Šal', 100, function () { return '<path d="M10 54h44v10H10z" fill="#ff6a2b"/><path d="M10 57h44M10 61h44" stroke="' + W + '" stroke-width="1.5"/><path d="M40 54h9v10h-9z" fill="#e0531a"/>'; }],
    ['neck_kragna', 'neck', 'Jakna', 180, function () { return '<path d="M6 64V58l18-6 8 6 8-6 18 6v6z" fill="' + K + '" stroke="' + W + '" stroke-width=".9"/><path d="M24 52l8 6 8-6 3 5-11 7-11-7z" fill="#2c2f30"/><path d="M32 58v6" stroke="' + L + '" stroke-width="2"/>'; }],
    ['neck_lanac', 'neck', 'Lanac', 300, function () { return '<path d="M14 52c4 9 10 11 18 11s14-2 18-11" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="3 1.6"/><rect x="27" y="56" width="10" height="8" fill="' + L + '"/><path d="M29.5 58.500l4.5 3.500M34.5 59v3.500H31" fill="none" stroke="' + K + '" stroke-width="1.5"/>'; }],
    ['neck_leptir', 'neck', 'Leptir', 90, function () { return '<path d="M32 58l-11-6v12zM32 58l11-6v12z" fill="#ff5d8f" stroke="' + K + '" stroke-width="1"/><rect x="29.5" y="55.5" width="5" height="5" fill="' + K + '"/>'; }],
    ['bdg_zvezda', 'bdg', 'Zvezda', 50, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M54 4.500l1.8 3.7 4 .600-2.9 2.8.700 4-3.6-1.9-3.6 1.9.700-4-2.9-2.8 4-.600z" fill="#ffd23f"/>'; }],
    ['bdg_munja', 'bdg', 'Munja', 90, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M56 3.500l-6 7.500h3.500L52 16.500l6.5-8H55z" fill="#39d0ff"/>'; }],
    ['bdg_srce', 'bdg', 'Srce', 70, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M54 15s-5.5-3.4-5.5-7.2A2.9 2.9 0 0 1 54 6.6a2.9 2.9 0 0 1 5.5 1.2C59.500 11.600 54 15 54 15z" fill="#ff5d8f"/>'; }],
    ['bdg_ulov', 'bdg', 'Ulov', 150, function () { return '<rect x="46.75" y="2.75" width="14.5" height="14.5" fill="' + L + '" stroke="' + K + '" stroke-width="1.5"/><path d="M50 6l7 7M58 8v6h-6" fill="none" stroke="' + K + '" stroke-width="2.2"/>'; }]
  ];
  var BY = {}; ITEMS.forEach(function (i) { BY[i[0]] = i; });
  // cist izbor: samo poznati komadi, najvise jedan po mestu
  function clean(w) { var o = {}; if (w && typeof w === 'object') SLOTS.forEach(function (s) { var id = w[s[0]]; if (typeof id === 'string' && BY[id] && BY[id][1] === s[0]) o[s[0]] = id; }); return o; }
  // slojevi za avatar: pozadina ide ispod zivotinje, ostalo preko
  function layers(av, w) {
    var a = AN[av] || AN.lisica, c = clean(w), over = '';
    ['neck', 'eye', 'hat', 'bdg'].forEach(function (s) { if (c[s]) over += BY[c[s]][4](a); });
    return { bg: c.bg ? BY[c.bg][4](a) : '', over: over };
  }
  root.ULOV_WEAR = { SLOTS: SLOTS, ITEMS: ITEMS, BY: BY, clean: clean, layers: layers };
})(typeof window !== 'undefined' ? window : globalThis);
