/* ULOV · garderoba za avatar: izmisljeni komadi (nisu artikli radnji), crtani preko avatara u okviru 64x64.
   Cene ovde su samo za prikaz; kupovinu i cenu proverava server (funkcija buy_item). */
(function (root) {
  var K = '#0b0b0c', W = '#f4f4f0', L = '#c8ff2e';
  // ---- likovi (12 originalnih avatara) ----
  function eyes(y, dx, r, c) { return '<circle cx="' + (32 - dx) + '" cy="' + y + '" r="' + r + '" fill="' + (c || K) + '"/><circle cx="' + (32 + dx) + '" cy="' + y + '" r="' + r + '" fill="' + (c || K) + '"/>'; }
  // 12 originalnih avatara: [id, ime, pozadina, crtez u okviru 64x64]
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
  var GUEST = ['gost', 'Gost', '#26262a', '<circle cx="32" cy="25" r="11" fill="#6f6f78"/><path d="M10 60c2-14 10-21 22-21s20 7 22 21z" fill="#6f6f78"/>'];

  // gde su oci i celo svake zivotinje: [y ociju, razmak ociju od sredine, y cela (donja ivica kape)]
  var AN = { lisica: [33, 9, 25], vuk: [32, 10, 23], soko: [34, 10, 21], sova: [30, 10, 21], ris: [32, 9, 23], medved: [31, 9, 21], jelen: [33, 8, 24], zec: [37, 8, 27], jazavac: [35, 9, 24], vepar: [30, 9, 21], jez: [40, 8, 31], macka: [34, 10, 22] };
  var SLOTS = [['top', 'GORNJI DEO'], ['jkt', 'JAKNA'], ['bot', 'DONJI DEO'], ['shoe', 'OBUĆA'], ['bag', 'TORBA'], ['hat', 'GLAVA'], ['eye', 'NAOČARE'], ['neck', 'VRAT'], ['bg', 'POZADINA'], ['bdg', 'ZNAČKA']];
  var HEADSLOTS = ['bg', 'hat', 'eye', 'neck', 'bdg'];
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
    ['bdg_zvezda', 'bdg', 'Zvezda', 50, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M54 4.500l1.8 3.7 4 .600-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.600z" fill="#ffd23f"/>'; }],
    ['bdg_munja', 'bdg', 'Munja', 90, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M56 3.500l-6 7.500h3.500L52 16.500l6.5-8H55z" fill="#39d0ff"/>'; }],
    ['bdg_srce', 'bdg', 'Srce', 70, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M54 15s-5.5-3.4-5.5-7.2A2.9 2.9 0 0 1 54 6.6a2.9 2.9 0 0 1 5.5 1.2C59.5 11.6 54 15 54 15z" fill="#ff5d8f"/>'; }],
    ['bdg_ulov', 'bdg', 'Ulov', 150, function () { return '<rect x="46.75" y="2.75" width="14.5" height="14.5" fill="' + L + '" stroke="' + K + '" stroke-width="1.5"/><path d="M50 6l7 7M58 8v6h-6" fill="none" stroke="' + K + '" stroke-width="2.2"/>'; }]
  ];
  // komadi koji se ne kupuju: po jedan za svaku zonu igre Copor i jedan za niz od 7 dana. Peti clan je crtez, sesti izvor ('z1'..'z8', 'niz').
  var EARN = [
    ['hat_sumarak', 'hat', 'Venac', 0, function (a) { var y = a[2], h = '', i; for (i = 0; i < 7; i++) { var x = 14 + i * 6, up = i % 2 ? 7 : 10; h += '<path d="M' + x + ' ' + (y - 1) + 'q3-' + up + ' 6 0q-3 3-6 0z" fill="' + (i % 2 ? '#7fd11b' : L) + '" stroke="#2f5d0a" stroke-width=".8"/>'; } return h + '<rect x="13" y="' + (y - 2) + '" width="38" height="3" fill="#2f5d0a"/><circle cx="32" cy="' + (y - 9) + '" r="2.6" fill="#ff5d8f"/><circle cx="32" cy="' + (y - 9) + '" r="1" fill="#ffd23f"/>'; }, 'z1'],
    ['bg_proplanak', 'bg', 'Livada', 0, function () { return '<rect width="64" height="64" fill="#8fd3ff"/><circle cx="50" cy="13" r="8" fill="#ffd23f"/><path d="M50 1v4M50 21v4M38 13h4M58 13h4M41.5 4.500l3 3M55.5 18.500l3 3M58.5 4.500l-3 3M44.5 18.500l-3 3" stroke="#ffd23f" stroke-width="1.6"/><path d="M0 44q16-12 32 0t32-4v24H0z" fill="#ffd23f"/><path d="M0 52q16-10 32 0t32-2v14H0z" fill="#e0a800"/><circle cx="9" cy="47" r="1.8" fill="' + W + '"/><circle cx="56" cy="46" r="1.8" fill="' + W + '"/><circle cx="20" cy="56" r="1.8" fill="#ff5d8f"/>'; }, 'z2'],
    ['neck_potok', 'neck', 'Talas', 0, function () { return '<path d="M6 64V55q6.5-5 13 0t13 0 13 0 13 0v9z" fill="#39d0ff" stroke="' + K + '" stroke-width=".9"/><path d="M6 60q6.5-4 13 0t13 0 13 0 13 0" fill="none" stroke="' + W + '" stroke-width="1.6"/><circle cx="32" cy="54" r="2.4" fill="' + W + '" stroke="' + K + '" stroke-width=".8"/>'; }, 'z3'],
    ['eye_klisura', 'eye', 'Gogle', 0, function (a) { var y = a[0], d = a[1], x = 32 - d - 9, w = 2 * d + 18; return '<path d="M' + (x - 3) + ' ' + (y - 1) + 'h' + (w + 6) + '" stroke="#3b2a22" stroke-width="3"/><rect x="' + x + '" y="' + (y - 6.5) + '" width="' + w + '" height="13" rx="5" fill="#ff7a3d" stroke="' + K + '" stroke-width="1.2"/><rect x="' + (x + 2.5) + '" y="' + (y - 4) + '" width="' + (w / 2 - 4) + '" height="8" rx="3" fill="#ffd23f"/><rect x="' + (x + w / 2 + 1.5) + '" y="' + (y - 4) + '" width="' + (w / 2 - 4) + '" height="8" rx="3" fill="#ffd23f"/><path d="M' + (x + 5) + ' ' + (y + 2) + 'l4-4M' + (x + w / 2 + 4) + ' ' + (y + 2) + 'l4-4" stroke="' + W + '" stroke-width="1.4" opacity=".85"/>'; }, 'z4'],
    ['hat_brdo', 'hat', 'Šlem', 0, function (a) { var y = a[2]; return '<path d="M13 ' + (y - 6) + 'q-7-3-7-13 5 6 10 7zM51 ' + (y - 6) + 'q7-3 7-13-5 6-10 7z" fill="' + W + '" stroke="' + K + '" stroke-width=".9"/><path d="M13 ' + y + 'c0-12 8-17 19-17s19 5 19 17z" fill="#b48cff" stroke="' + K + '" stroke-width=".9"/><path d="M32 ' + (y - 17) + 'v17" stroke="#7a52d6" stroke-width="3"/><rect x="12" y="' + (y - 3) + '" width="40" height="4.5" fill="#7a52d6" stroke="' + K + '" stroke-width=".9"/><circle cx="32" cy="' + (y - .8) + '" r="2.2" fill="#ffd23f"/>'; }, 'z5'],
    ['bg_magla', 'bg', 'Magla', 0, function () { return '<rect width="64" height="64" fill="#5b7f98"/><path d="M0 40l14-18 10 10 12-16 14 16 14-10v42H0z" fill="#3d5a70"/><rect y="14" width="64" height="6" rx="3" fill="#bfe9ff" opacity=".55"/><rect x="-6" y="30" width="48" height="7" rx="3.5" fill="#bfe9ff" opacity=".7"/><rect x="24" y="44" width="48" height="7" rx="3.5" fill="#bfe9ff" opacity=".6"/><rect y="56" width="64" height="8" fill="#bfe9ff" opacity=".5"/>'; }, 'z6'],
    ['neck_greben', 'neck', 'Ogrtač', 0, function () { return '<path d="M4 64V56l14-6 14 7 14-7 14 6v8z" fill="#ff7ab8" stroke="' + K + '" stroke-width=".9"/><path d="M18 50l14 7 14-7 2 6-16 8-16-8z" fill="' + W + '" stroke="' + K + '" stroke-width=".9"/><path d="M32 57l-3.5 3.500L32 64l3.5-3.500z" fill="#ffd23f" stroke="' + K + '" stroke-width=".8"/>'; }, 'z7'],
    ['hat_vrh', 'hat', 'Vrh', 0, function (a) { var y = a[2]; return '<ellipse cx="32" cy="' + (y - 18) + '" rx="15" ry="3.5" fill="none" stroke="#ffe98a" stroke-width="2"/><path d="M13 ' + (y + 1) + 'V' + (y - 14) + 'l6.5 6 6-10 6.5 8 6.5-8 6 10 6.5-6v15z" fill="' + W + '" stroke="' + K + '" stroke-width=".9"/><path d="M13 ' + (y - 3) + 'h38v4H13z" fill="#ffd23f" stroke="' + K + '" stroke-width=".9"/><path d="M32 ' + (y - 10) + 'l2.5 3-2.5 3-2.5-3z" fill="#39d0ff"/><circle cx="21" cy="' + (y - 6) + '" r="1.5" fill="#ff5d8f"/><circle cx="43" cy="' + (y - 6) + '" r="1.5" fill="#ff5d8f"/>'; }, 'z8'],
    ['bdg_plamen', 'bdg', 'Plamen', 0, function () { return '<rect x="46" y="2" width="16" height="16" fill="' + K + '"/><path d="M54 3.500c1 3 4.5 4.5 4.5 8.500a4.5 4.5 0 0 1-9 0c0-1.8 1-3 2-4 .2 1.5 1 2.3 1.8 2.500C52.8 8 53 5.5 54 3.500z" fill="#ff7a3d"/><path d="M54 10c.8 1.2 2 1.8 2 3.400a2 2 0 0 1-4 0c0-1.4 1.2-2 2-3.400z" fill="#ffd23f"/>'; }, 'niz7'],
    ['bg_vatra', 'bg', 'Vatra', 0, function () { return '<rect width="64" height="64" fill="#2a0f12"/><path d="M0 64V40q8-14 12 0 6-22 12-4 4-20 10 0 6-24 12-2 5-14 10 2 4-8 8 4v24z" fill="#ff5d3d"/><path d="M0 64V50q8-10 12 0 6-14 12-2 5-12 10 0 6-14 12-2 6-8 10 2 4-4 8 2v14z" fill="#ff9a3d"/><path d="M0 64v-6q10-8 16 0 8-10 16 0 8-10 16 0 8-8 16 0v6z" fill="#ffd23f"/>'; }, 'niz30'],
    ['neck_medalja', 'neck', 'Medalja', 0, function () { return '<path d="M20 50l12 9 12-9" fill="none" stroke="#39d0ff" stroke-width="4"/><path d="M20 50l12 9 12-9" fill="none" stroke="' + W + '" stroke-width="1.2"/><circle cx="32" cy="59" r="5" fill="#ffd23f" stroke="' + K + '" stroke-width="1"/><path d="M29.8 57.500l4 3.500M34.2 58v3.200h-3.2" fill="none" stroke="' + K + '" stroke-width="1.3"/>'; }, 'r1000'],
    ['bdg_majstor', 'bdg', 'Majstor', 0, function () { return '<rect x="45" y="1" width="18" height="18" fill="#ffd23f" stroke="' + K + '" stroke-width="1.2"/><path d="M48 15V7.500l3 2.5 3-4.5 3 4.5 3-2.500V15z" fill="' + K + '"/><rect x="48" y="15.2" width="12" height="1.6" fill="' + K + '"/>'; }, 'r3000']
  ];
  EARN.forEach(function (i) { ITEMS.push(i); });
  var BY = {}; ITEMS.forEach(function (i) { BY[i[0]] = i; });
  // retkost: 0 obican, 1 redak, 2 legendaran, 3 osvojen (ne kupuje se)
  var RAR = ['OBIČAN', 'REDAK', 'LEGENDARAN', 'OSVOJEN', 'PREMIUM'];
  function rarity(id) { var i = BY[id]; if (!i) return 0; if (i[6] && i[6].prem) return 4; if (i[5]) return 3; return i[3] >= 400 ? 2 : i[3] >= 150 ? 1 : 0; }
  // kako se dolazi do komada koji se ne kupuje
  function source(id) { var i = BY[id], z = i && i[5]; if (!z) return ''; return z === 'niz7' ? '7 dana' : z === 'niz30' ? '30 dana' : z === 'r1000' ? 'rang lovac' : z === 'r3000' ? 'rang majstor' : 'zona ' + z.slice(1); }
  function zoneItem(z) { for (var k = 0; k < EARN.length; k++) if (EARN[k][5] === 'z' + z) return EARN[k]; return null; }
  // ceo lik kao SVG: pozadina lika, pozadina iz garderobe, zivotinja, komadi
  function svg(id, size, wear, cls) {
    var a = id === 'gost' ? GUEST : AV[0]; for (var i = 0; i < AV.length; i++) if (AV[i][0] === id) a = AV[i];
    var l = wear && id !== 'gost' ? layers(a[0], wear) : null;
    return '<svg class="' + (cls || 'av') + '" viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" role="img" aria-label="' + a[1] + '"><rect width="64" height="64" fill="' + a[2] + '"/>' + (l ? l.bg : '') + a[3] + (l ? l.over : '') + '</svg>';
  }
  // cist izbor: samo poznati komadi, najvise jedan po mestu
  // ---- cela figura: telo u delovima (noge, trup, ruke, glava) da moze da se pomera; odeca se crta po delu tela. Okvir 120x216. ----
  var GOLD = '#ffd23f';
  var FUR = { lisica: '#ff6a2b', vuk: '#c9c9c4', soko: '#5b4636', sova: '#7a5a3c', ris: '#e2b67a', medved: '#6b4a32', jelen: '#b5804f', zec: '#f4f4f0', jazavac: '#f4f4f0', vepar: '#3b2a22', jez: '#e7cfa8', macka: '#17171a' };
  var HSC = { lisica: 1.16, vuk: 1.08, ris: 1.06, jelen: 1.1, jez: 1.04, jazavac: 1.06 };   // glave crtane za kvadrat nisu iste velicine
  var BSH = {
    m: { torso: [[31, 70], [89, 70], [85, 134], [35, 134]], arm: [[31, 70], [21, 76], [15, 128], [27, 130], [34, 88]], hand: [[14, 127], [28, 129], [27, 141], [14, 139]], leg: [[35, 132], [59.5, 132], [57.5, 198], [39, 198]], foot: [[35, 196], [59, 196], [59, 208], [30, 208], [30, 203]], sx: 31, bx: 35 },
    z: { torso: [[39, 70], [81, 70], [75, 103], [85, 134], [35, 134], [45, 103]], arm: [[39, 70], [30, 76], [26, 126], [35, 128], [41, 88]], hand: [[25, 125], [36, 127], [35, 138], [25, 136]], leg: [[35, 132], [59.5, 132], [55.5, 198], [43, 198]], foot: [[39, 196], [57.5, 196], [57.5, 207], [35, 207], [35, 202]], sx: 39, bx: 35 }
  };
  var UID = 0;
  function pp(a) { return a.map(function (p) { return p.join(','); }).join(' '); }
  function poly(pts, fill) { return '<polygon points="' + pp(pts) + '" fill="' + fill + '"/>'; }
  function flip(pts) { return pts.map(function (p) { return [120 - p[0], p[1]]; }); }
  function cuff(s, c, y, h) { var a = s.arm; return poly([[a[2][0] - 1, y], [a[3][0] + 1, y + 2], [a[3][0] + 0.5, y + 2 + h], [a[2][0] - 1.5, y + h]], c); }
  // komad odece: crtez po delu tela (leva strana; desna se dobija ogledanjem)
  var GAR = {
    farmerke: function (s, o) { var c = o.fill || '#3d6fb4', d = o.dark || '#2f5a96'; return { leg: poly(s.leg, c) + '<path d="M' + (s.leg[0][0] + 4) + ' 140L' + (s.leg[3][0] + 3) + ' 190" stroke="' + d + '" stroke-width="1.2"/><rect x="' + (s.leg[3][0] - 0.5) + '" y="191" width="' + (s.leg[2][0] - s.leg[3][0] + 1) + '" height="5" fill="' + (o.hem || '#9cc0ee') + '"/>', belt: '<rect x="' + s.bx + '" y="130" width="' + (120 - 2 * s.bx) + '" height="7" fill="' + d + '"/><rect x="56" y="130" width="8" height="7" fill="#c9a77a"/><path d="M60 137v15" stroke="' + d + '" stroke-width="1.5"/>' }; },
    trenerka: function (s, o) { return { leg: poly(s.leg, o.fill || '#17171a') + '<path d="M' + (s.leg[0][0] + 3.5) + ' 138L' + (s.leg[3][0] + 3) + ' 191" stroke="' + (o.line || L) + '" stroke-width="2.5"/><rect x="' + (s.leg[3][0] - 1) + '" y="191" width="' + (s.leg[2][0] - s.leg[3][0] + 2) + '" height="7" fill="' + (o.cuff || '#2c2f30') + '"/>', belt: '<rect x="' + s.bx + '" y="130" width="' + (120 - 2 * s.bx) + '" height="6" fill="' + (o.cuff || '#2c2f30') + '"/><path d="M57 136v6M63 136v6" stroke="' + W + '" stroke-width="1.3"/>' }; },
    majica: function (s, o) { var c = o.fill || W, a = s.arm; return { torso: poly(s.torso, c) + '<path d="M50 70q10 10 20 0" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="2.5"/>' + (o.print ? '<path d="M54 92l9 9M65 93v9h-9" fill="none" stroke="' + o.print + '" stroke-width="3"/>' : ''), arm: poly([a[0], a[1], [a[1][0] - 2.5, 100], [a[4][0] - 2, 102], a[4]], c) }; },
    duks: function (s, o) { var c = o.fill || L, d = o.trim || '#9fd41a'; return { back: '<path d="M32 70q28-30 56 0l-4 8H36z" fill="' + d + '"/>', torso: poly(s.torso, c) + '<path d="M44 112h32l-3 16H47z" fill="' + d + '"/><rect x="' + (s.bx + 0.5) + '" y="128" width="' + (120 - 2 * s.bx - 1) + '" height="6" fill="' + d + '"/><path d="M48 70q12 12 24 0" fill="none" stroke="' + d + '" stroke-width="5"/><path d="M54 76v14M66 76v14" stroke="' + (o.cord || W) + '" stroke-width="1.8"/>', arm: poly(s.arm, c) + cuff(s, d, 122, 7) }; },
    bomber: function (s, o) { var fill = o.fill || '#2c3a2f', trim = o.trim || '#17171a', zip = o.zip || '#c9c9c4', lp = s.torso.length > 4 ? [s.torso[0], [51, 70], [51, 134], s.torso[4], s.torso[5]] : [s.torso[0], [51, 70], [51, 134], s.torso[3]];
      var panel = poly(lp, fill) + '<rect x="' + (s.bx - 0.5) + '" y="126" width="' + (51.5 - s.bx) + '" height="8" fill="' + trim + '"/><path d="M' + s.sx + ' 70h21l-4 9H' + (s.sx + 5) + 'z" fill="' + trim + '"/><path d="M50.3 79v47" stroke="' + zip + '" stroke-width="1.6"/>' + (o.pocket ? '<path d="M' + (s.bx + 5) + ' 108l8 10" stroke="' + zip + '" stroke-width="1.6"/>' : '');
      return { torsoOver: panel + '<g transform="translate(120 0) scale(-1 1)">' + panel + poly(lp, 'rgba(0,0,0,.16)') + '</g>', arm: poly(s.arm, fill) + cuff(s, trim, 121, 8) + (o.stripe ? '<path d="M' + (s.arm[1][0] + 2) + ' 84L' + (s.arm[2][0] + 3) + ' 118" stroke="' + o.stripe + '" stroke-width="2.2"/>' : ''), clip: lp }; },
    patike: function (s, o) { var f = s.foot; return { foot: poly(f, o.fill || W) + '<rect x="' + f[3][0] + '" y="' + (f[3][1] - 4) + '" width="' + (f[2][0] - f[3][0]) + '" height="4" fill="' + (o.sole || '#c9c9c4') + '"/><path d="M' + (f[0][0] + 7) + ' 199.5h9" stroke="' + (o.line || L) + '" stroke-width="2.5"/>' }; },
    cizme: function (s, o) { var f = s.foot, c = o.fill || '#3b2a22'; return { leg: '<rect x="' + (s.leg[3][0] - 1.5) + '" y="180" width="' + (s.leg[2][0] - s.leg[3][0] + 3) + '" height="18" fill="' + c + '"/><rect x="' + (s.leg[3][0] - 1.5) + '" y="180" width="' + (s.leg[2][0] - s.leg[3][0] + 3) + '" height="4" fill="' + (o.top || '#5b4636') + '"/>', foot: poly(f, c) + '<rect x="' + f[3][0] + '" y="' + (f[3][1] - 4) + '" width="' + (f[2][0] - f[3][0]) + '" height="4" fill="' + K + '"/>' }; },
    torba: function (s, o) { return { over: '<path d="M' + (120 - s.sx - 3) + ' 71L' + (s.bx + 5) + ' 126" stroke="' + K + '" stroke-width="3.5"/><rect x="' + (s.bx - 6) + '" y="119" width="23" height="19" fill="' + (o.fill || '#17171a') + '" stroke="' + (o.edge || K) + '" stroke-width="1.2"/><rect x="' + (s.bx - 6) + '" y="119" width="23" height="6" fill="rgba(0,0,0,.35)"/><rect x="' + (s.bx + 3.5) + '" y="123" width="4" height="4" fill="' + GOLD + '"/>' }; }
  };
  // komadi za telo: [id, mesto, naziv, cena, null, izvor, { g: kroj, o: boje, prem: premium linija }]. Cena 0 = osnovni komad koji svi imaju.
  var MONO = ['#141414', GOLD];
  var BODY = [
    ['top_bela', 'top', 'Bela', 0, null, '', { g: 'majica', o: { print: K } }],
    ['top_crna', 'top', 'Crna', 60, null, '', { g: 'majica', o: { fill: '#17171a', print: L } }],
    ['top_duks', 'top', 'Duks', 180, null, '', { g: 'duks', o: {} }],
    ['top_duks_crni', 'top', 'Tamni', 180, null, '', { g: 'duks', o: { fill: '#1b1b1f', trim: '#2c2f30', cord: L } }],
    ['jkt_bomber', 'jkt', 'Bomber', 250, null, '', { g: 'bomber', o: { pocket: 1, stripe: L } }],
    ['jkt_bomber_crni', 'jkt', 'Crni', 250, null, '', { g: 'bomber', o: { fill: '#1b1b1f', trim: '#2c2f30', pocket: 1 } }],
    ['jkt_bomber_lime', 'jkt', 'Limeta', 320, null, '', { g: 'bomber', o: { fill: L, trim: '#17171a', zip: '#17171a', pocket: 1 } }],
    ['jkt_mono', 'jkt', 'Mono', 900, null, '', { g: 'bomber', o: { mono: MONO, trim: GOLD, zip: GOLD, shine: 1 }, prem: 1 }],
    ['bot_farmerke', 'bot', 'Farmerke', 0, null, '', { g: 'farmerke', o: {} }],
    ['bot_farmerke_crne', 'bot', 'Crne', 120, null, '', { g: 'farmerke', o: { fill: '#22252a', dark: '#17171a', hem: '#3a3d44' } }],
    ['bot_trenerka', 'bot', 'Trenerka', 150, null, '', { g: 'trenerka', o: {} }],
    ['bot_zlatna', 'bot', 'Zlatna', 500, null, '', { g: 'trenerka', o: { line: GOLD, cuff: GOLD }, prem: 1 }],
    ['shoe_bele', 'shoe', 'Bele', 0, null, '', { g: 'patike', o: {} }],
    ['shoe_crne', 'shoe', 'Crne', 120, null, '', { g: 'patike', o: { fill: '#17171a', sole: '#f4f4f0' } }],
    ['shoe_cizme', 'shoe', 'Čizme', 200, null, '', { g: 'cizme', o: {} }],
    ['shoe_zlatne', 'shoe', 'Zlatne', 600, null, '', { g: 'patike', o: { fill: '#17171a', sole: GOLD, line: GOLD }, prem: 1 }],
    ['bag_crna', 'bag', 'Crna', 150, null, '', { g: 'torba', o: {} }],
    ['bag_lime', 'bag', 'Limeta', 180, null, '', { g: 'torba', o: { fill: L } }],
    ['bag_roze', 'bag', 'Roze', 180, null, '', { g: 'torba', o: { fill: '#ff5d8f' } }],
    ['bag_mono', 'bag', 'Mono', 700, null, '', { g: 'torba', o: { mono: MONO, edge: GOLD }, prem: 1 }]
  ];
  var BASE = { top: 'top_bela', bot: 'bot_farmerke', shoe: 'shoe_bele' };
  BODY.forEach(function (i) { ITEMS.push(i); BY[i[0]] = i; });   // sta lik nosi kad nista nije izabrano
  function figHead(av, wear) {
    var a = AV[0], i; for (i = 0; i < AV.length; i++) if (AV[i][0] === av) a = AV[i];
    var an = AN[a[0]], l = layers(a[0], wear), sc = HSC[a[0]] || 1, eyes = '';
    var draw = a[3].replace(/<(circle|ellipse) cx="([\d.]+)" cy="([\d.]+)"[^>]*\/>/g, function (m, t, cx, cy) { if (Math.abs(+cy - an[0]) < 0.6 && (Math.abs(+cx - (32 - an[1])) < 0.6 || Math.abs(+cx - (32 + an[1])) < 0.6)) { eyes += m; return ''; } return m; });
    return '<g class="hd"><g transform="translate(28 2) translate(32 60) scale(' + sc + ') translate(-32 -60)">' + draw + '<g class="ey" style="transform-origin:32px ' + an[0] + 'px">' + eyes + '</g>' + l.over + '</g></g>';
  }
  // cela figura. g = 'm' ili 'z', wear = izbor po mestima, o = { cls, vb (isecak), w (sirina u px) }
  function fig(av, g, wear, o) {
    o = o || {}; if (av === 'gost' || !FUR[av]) av = 'lisica';
    var s = BSH[g === 'z' ? 'z' : 'm'], fur = FUR[av], c = clean(wear), parts = { leg: '', foot: '', belt: '', back: '', torso: '', torsoOver: '', arm: '', over: '' }, defs = '', shine = '', k;
    ['bot', 'shoe', 'top', 'jkt', 'bag'].forEach(function (slot) {
      var id = c[slot] || BASE[slot], it = id && BY[id]; if (!it || !it[6]) return;
      var oo = {}, src = it[6].o || {}; for (k in src) oo[k] = src[k];
      if (oo.mono) { var pid = 'um' + (++UID); defs += '<pattern id="' + pid + '" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="12" height="12" fill="' + oo.mono[0] + '"/><path d="M2.5 2.5l4 4M7 3.2v3.6H3.4" fill="none" stroke="' + oo.mono[1] + '" stroke-width="1.1"/><rect x="8.6" y="8.6" width="1.8" height="1.8" fill="' + oo.mono[1] + '"/></pattern>'; oo.fill = 'url(#' + pid + ')'; }
      var r = GAR[it[6].g](s, oo); for (k in parts) if (r[k]) parts[k] += r[k];
      if (oo.shine && r.clip && !o.still) { var cid = 'uc' + (++UID); defs += '<clipPath id="' + cid + '">' + poly(r.clip, '#000') + poly(flip(r.clip), '#000') + poly(s.arm, '#000') + poly(flip(s.arm), '#000') + '</clipPath><linearGradient id="g' + cid + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'; shine = '<g clip-path="url(#' + cid + ')"><rect class="sw" x="-40" y="60" width="26" height="90" fill="url(#g' + cid + ')" transform="skewX(-18)"/></g>'; }
    });
    var leg = poly(s.leg, fur) + parts.leg + poly(s.foot, fur) + parts.foot, arm = poly(s.arm, fur) + poly(s.hand, fur) + parts.arm;
    var mirror = function (x, extra) { return '<g transform="translate(120 0) scale(-1 1)">' + x + (extra || '') + '</g>'; };
    var l = layers(av, c), vb = o.vb || '0 -8 120 224', dim = vb.split(' '), w = o.w || 120;
    return '<svg class="fig' + (o.cls ? ' ' + o.cls : '') + '" viewBox="' + vb + '" width="' + w + '" height="' + Math.round(w * dim[3] / dim[2]) + '" role="img" aria-label="Tvoj lik">' + (defs ? '<defs>' + defs + '</defs>' : '') +
      (l.bg ? '<svg x="' + dim[0] + '" y="' + dim[1] + '" width="' + dim[2] + '" height="' + dim[3] + '" viewBox="0 0 64 64" preserveAspectRatio="xMidYMid slice">' + l.bg + '</svg>' : '') +
      '<ellipse class="shd" cx="60" cy="209" rx="36" ry="4.5" fill="rgba(0,0,0,.4)"/><g class="all"><g class="lg">' + leg + mirror(leg, poly(s.leg, 'rgba(0,0,0,.14)')) + parts.belt + '</g>' +
      '<g class="up">' + parts.back + '<rect x="52" y="56" width="16" height="16" fill="' + fur + '"/>' + poly(s.torso, fur) + parts.torso + poly(s.torso.map(function (p) { return [Math.max(60, p[0]), p[1]]; }), 'rgba(0,0,0,.12)') + parts.torsoOver +
      '<g class="aL" style="transform-origin:' + (s.sx + 2) + 'px 73px">' + arm + '</g>' + mirror('<g class="aR" style="transform-origin:' + (s.sx + 2) + 'px 73px">' + arm + poly(s.arm, 'rgba(0,0,0,.16)') + '</g>') + parts.over + shine + figHead(av, c) + '</g></g></svg>';
  }
  // isecak figure za plocicu u garderobi: vidi se deo tela na kom je komad
  var CROP = { top: '20 54 80 80', jkt: '20 54 80 80', bot: '20 128 80 80', shoe: '30 152 60 60', bag: '14 92 62 62' };
  function tile(av, g, id) { var it = BY[id], w = {}; if (!it) return ''; w[it[1]] = id; return it[6] ? fig(av, g, w, { vb: CROP[it[1]], cls: 'st', still: 1, w: 72 }) : svg(av, 72, w); }
  function clean(w) { var o = {}; if (w && typeof w === 'object') SLOTS.forEach(function (s) { var id = w[s[0]]; if (typeof id === 'string' && BY[id] && BY[id][1] === s[0]) o[s[0]] = id; }); return o; }
  // slojevi za avatar: pozadina ide ispod zivotinje, ostalo preko
  function layers(av, w) {
    var a = AN[av] || AN.lisica, c = clean(w), over = '';
    ['neck', 'eye', 'hat', 'bdg'].forEach(function (s) { if (c[s] && BY[c[s]][4]) over += BY[c[s]][4](a); });
    return { bg: c.bg ? BY[c.bg][4](a) : '', over: over };
  }
  root.ULOV_WEAR = { SLOTS: SLOTS, ITEMS: ITEMS, EARN: EARN, BY: BY, AV: AV, GUEST: GUEST, RAR: RAR, clean: clean, layers: layers, rarity: rarity, source: source, zoneItem: zoneItem, svg: svg, fig: fig, tile: tile, BODY: BODY, BASE: BASE, HEADSLOTS: HEADSLOTS, free: function (id) { var i = BY[id]; return !!(i && i[6] && i[3] === 0); } };
})(typeof window !== 'undefined' ? window : globalThis);
