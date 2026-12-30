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
  // premium likovi (redak ulov): ne biraju se slobodno, osvajaju se. Peti clan: { prem: 1, src: izvor }
  var AVP = [
    ['belivuk', 'Beli vuk', '#17324d', '<path d="M10 6l14 18H9zM54 6L40 24h15z" fill="' + W + '"/><path d="M13 12l7 10h-7zM51 12l-7 10h7z" fill="#9fdcf2"/><path d="M8 22h48l-6 20-18 16-18-16z" fill="' + W + '"/><path d="M8 22h14l6 8-10 2zM56 22H42l-6 8 10 2z" fill="#cfe2ec"/><path d="M32 30l12 12-12 16-12-16z" fill="#ffffff"/><path d="M14 42l18 16 18-16-18 11z" fill="#cfe2ec"/><path d="M32 16l3 4.500-3 4.500-3-4.500z" fill="#ffd23f"/>' + eyes(32, 10, 3.2, '#39d0ff') + eyes(32, 10, 1.4) + '<path d="M27 50h10l-5 6z" fill="' + K + '"/>', { prem: 1, src: 'niz14' }],
    ['zlatnisoko', 'Zlatni soko', '#3b1f66', '<path d="M24 12l8-10 8 10z" fill="#ffd23f"/><path d="M28 12l4-5 4 5z" fill="#fff3c4"/><circle cx="32" cy="33" r="23" fill="#fff3c4"/><path d="M9 33a23 23 0 0 1 46 0c-8-7-15-9-23-3-8-6-15-4-23 3z" fill="#e0a800"/><path d="M16 20l5 6M24 14l3 8M40 14l-3 8M48 20l-5 6M32 11v9" stroke="#ffe98a" stroke-width="1.6" fill="none"/><path d="M12 40q4 12 14 15M52 40q-4 12-14 15" stroke="#e0a800" stroke-width="1.600" fill="none" stroke-dasharray="2.500 2"/><circle cx="22" cy="34" r="6.500" fill="#17171a"/><circle cx="42" cy="34" r="6.500" fill="#17171a"/>' + eyes(34, 10, 3.2, '#ffd23f') + eyes(34, 10, 1.5) + '<path d="M26 40h12l-6 13z" fill="#17171a"/><path d="M29.500 47.500h5l-2.500 5.500z" fill="#ffd23f"/>', { prem: 1, src: 'r6000' }],
    ['panter', 'Panter', '#0f3d33', '<path d="M9 22a9 9 0 0 1 16-9zM55 22a9 9 0 0 0-16-9z" fill="#1b1b22"/><path d="M13 19a5 5 0 0 1 8-4zM51 19a5 5 0 0 0-8-4z" fill="#3d3d50"/><path d="M11 28c0-11 9-17 21-17s21 6 21 17c0 15-8 28-21 30-13-2-21-15-21-30z" fill="#1b1b22"/><path d="M32 11c12 0 21 6 21 17 0 4-.600 8-1.800 11.500C50 28 43 18 32 18z" fill="#2c2c3a"/><path d="M22 46c3 6 6 9 10 10 4-1 7-4 10-10l-10 3z" fill="#2c2c3a"/><ellipse cx="22" cy="32" rx="5.500" ry="3.800" fill="#ffd23f"/><ellipse cx="42" cy="32" rx="5.500" ry="3.800" fill="#ffd23f"/><ellipse cx="22" cy="32" rx="1.500" ry="3.400" fill="' + K + '"/><ellipse cx="42" cy="32" rx="1.500" ry="3.400" fill="' + K + '"/><path d="M15.500 28.500l13 1.500M48.500 28.500l-13 1.500" stroke="#0b0b0c" stroke-width="1.600"/><path d="M28.500 43h7l-3.500 4z" fill="#ffd23f"/><path d="M32 47v3M8 43l11 2M8 48l11-1M56 43l-11 2M56 48l-11-1" stroke="#ffd23f" stroke-width="1" fill="none"/>', { prem: 1, src: 'kol30' }],
    ['zlatniris', 'Zlatni ris', '#4d1f1f', '<path d="M12 4l10 20H10zM52 4L42 24h12z" fill="#f1e4c6"/><path d="M12 4l4 8-5 1zM52 4l-4 8 5 1z" fill="#ffd23f"/><path d="M10 22h44l4 22-12-2-14 16-14-16-12 2z" fill="#f1e4c6"/><path d="M6 44l12-2 3 3.500zM58 44l-12-2-3 3.500z" fill="#ffd23f"/><path d="M22 40l10 18 10-18-10 4z" fill="#ffffff"/><path d="M26 22l2 6M32 21v7M38 22l-2 6M13 33l6 1.500M12.500 38l6 .500M51 33l-6 1.500M51.500 38l-6 .500" stroke="#e0a800" stroke-width="2" fill="none"/>' + eyes(32, 9, 3.2, '#e0a800') + eyes(32, 9, 1.5) + '<path d="M28 46h8l-4 5z" fill="' + K + '"/><circle cx="24" cy="50" r="1.200" fill="#e0a800"/><circle cx="40" cy="50" r="1.200" fill="#e0a800"/>', { prem: 1, src: 'set' }]
  ];
  var GUEST = ['gost', 'Gost', '#26262a', '<circle cx="32" cy="25" r="11" fill="#6f6f78"/><path d="M10 60c2-14 10-21 22-21s20 7 22 21z" fill="#6f6f78"/>'];

  // gde su oci i celo svake zivotinje: [y ociju, razmak ociju od sredine, y cela (donja ivica kape)]
  var AN = { lisica: [33, 9, 25], vuk: [32, 10, 23], soko: [34, 10, 21], sova: [30, 10, 21], ris: [32, 9, 23], medved: [31, 9, 21], jelen: [33, 8, 24], zec: [37, 8, 27], jazavac: [35, 9, 24], vepar: [30, 9, 21], jez: [40, 8, 31], macka: [34, 10, 22], belivuk: [32, 10, 23], zlatnisoko: [34, 10, 21], panter: [32, 10, 21], zlatniris: [32, 9, 23] };
  var SLOTS = [['top', 'GORNJI DEO'], ['jkt', 'JAKNA'], ['bot', 'DONJI DEO'], ['shoe', 'OBUĆA'], ['bag', 'TORBA'], ['glv', 'RUKAVICE'], ['pose', 'STAV'], ['hat', 'GLAVA'], ['eye', 'NAOČARE'], ['neck', 'VRAT'], ['bg', 'POZADINA'], ['bdg', 'ZNAČKA']];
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
    ['eye_crne', 'eye', 'Crne', 120, function (a) { var y = a[0], d = a[1], f = function (x) { return '<rect x="' + (x - 7.5) + '" y="' + (y - 5) + '" width="15" height="10" rx="2.500" fill="#10141a" stroke="' + W + '" stroke-width="1.300"/><path d="M' + (x - 6.2) + ' ' + (y + 3.700) + 'l5.500-7.400h4.500l-5.500 7.400z" fill="#5b6b7d" opacity=".75"/><path d="M' + (x + 1.500) + ' ' + (y + 3.700) + 'l5-6.700v3.400l-2.500 3.300z" fill="#5b6b7d" opacity=".45"/>'; }; return '<rect x="' + (32 - d + 7) + '" y="' + (y - 4) + '" width="' + (2 * d - 14) + '" height="2.600" fill="' + W + '"/>' + f(32 - d) + f(32 + d); }],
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
    ['bdg_majstor', 'bdg', 'Majstor', 0, function () { return '<rect x="45" y="1" width="18" height="18" fill="#ffd23f" stroke="' + K + '" stroke-width="1.2"/><path d="M48 15V7.500l3 2.5 3-4.5 3 4.5 3-2.500V15z" fill="' + K + '"/><rect x="48" y="15.2" width="12" height="1.6" fill="' + K + '"/>'; }, 'r3000'],
    ['hat_zima', 'hat', 'Šubara', 0, function (a) { var y = a[2], fl = function (x) { return '<path d="M' + x + ' ' + (y - 1) + 'h10v14q-5 5-10 0z" fill="#b3202e" stroke="' + K + '" stroke-width=".800"/><path d="M' + (x + 1.500) + ' ' + (y + 9.500) + 'q3.500 3.500 7 0v3.300q-3.500 3.400-7 0z" fill="' + W + '"/>'; };
      return fl(9.500) + fl(44.500) + '<circle cx="32" cy="' + (y - 19) + '" r="4.300" fill="' + W + '" stroke="' + K + '" stroke-width=".800"/><path d="M12 ' + (y - 2) + 'c0-11 9-16 20-16s20 5 20 16z" fill="#d42a3a" stroke="' + K + '" stroke-width=".800"/><path d="M32 ' + (y - 18) + 'c11 0 20 5 20 16h-6c0-8-5-13-14-16z" fill="#b3202e"/><path d="M32 ' + (y - 15.500) + 'v8M28.500 ' + (y - 13.500) + 'l7 4M35.500 ' + (y - 13.500) + 'l-7 4" stroke="' + W + '" stroke-width="1.300"/><rect x="9" y="' + (y - 5.500) + '" width="46" height="7.500" rx="3.700" fill="' + W + '" stroke="' + K + '" stroke-width=".800"/><path d="M15 ' + (y - 3.500) + 'v3M22 ' + (y - 4) + 'v3M29 ' + (y - 3.500) + 'v3M36 ' + (y - 4) + 'v3M43 ' + (y - 3.500) + 'v3M49 ' + (y - 4) + 'v3" stroke="#c4d3dc" stroke-width="1.200"/>'; }, 'w1'],
    ['bg_zima', 'bg', 'Pahulje', 0, function () { var fk = function (x, y, s) { return '<path d="M' + x + ' ' + (y - s) + 'v' + 2 * s + 'M' + (x - s * .87) + ' ' + (y - s / 2) + 'l' + s * 1.74 + ' ' + s + 'M' + (x + s * .87) + ' ' + (y - s / 2) + 'l-' + s * 1.74 + ' ' + s + '" stroke="' + W + '" stroke-width="1"/>'; };
      return '<rect width="64" height="64" fill="#14284a"/><rect width="64" height="26" fill="#0e1d38"/><circle cx="51" cy="12" r="7" fill="#fff3c4"/><circle cx="48.500" cy="10" r="1.500" fill="#e6d49a"/><circle cx="53" cy="14.500" r="1" fill="#e6d49a"/><path d="M0 46q16-13 32-3t32-7v28H0z" fill="#3d6a9c"/><path d="M9 26l6.500 10h-3l5.500 9h-3.500l5.500 9H-2l5.500-9H0l5.500-9h-3zM55 30l5.500 9H58l5 8h-3l5 8H45l5-8h-3l5-8h-2.500z" fill="#16474a"/><path d="M9 26l3 4.600-3 1.400-3-1.400zM55 30l2.600 4.300-2.600 1.200-2.600-1.200zM3.300 40.500h11.400l-2.200 2-3.500-1.200-3.500 1.200zM50.500 43h9l-2 1.800-2.500-1-2.500 1z" fill="' + W + '"/><path d="M0 54q16-9 32-1t32-4v15H0z" fill="#eaf4ff"/><path d="M0 60q18-6 34-1t30-3v8H0z" fill="#bfd9f2"/>' + fk(12, 12, 3.4) + fk(34, 8, 2.4) + fk(27, 24, 2) + fk(58, 26, 2.2) + '<circle cx="22" cy="6" r="1" fill="' + W + '"/><circle cx="41" cy="20" r="1.100" fill="' + W + '"/><circle cx="5" cy="24" r="1" fill="' + W + '"/><circle cx="38" cy="34" r="1" fill="' + W + '"/><circle cx="20" cy="36" r="1.100" fill="' + W + '"/><circle cx="60" cy="6" r=".900" fill="' + W + '"/>'; }, 'w2'],
    ['neck_cvet', 'neck', 'Cvet', 0, function () { var fw = function (x, y, c) { return '<circle cx="' + (x - 2.300) + '" cy="' + y + '" r="2.100" fill="' + c + '"/><circle cx="' + (x + 2.300) + '" cy="' + y + '" r="2.100" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y - 2.300) + '" r="2.100" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y + 2.300) + '" r="2.100" fill="' + c + '"/><circle cx="' + x + '" cy="' + y + '" r="1.500" fill="#ffd23f" stroke="' + K + '" stroke-width=".500"/>'; };
      return '<path d="M11 52q8 9 21 9t21-9" fill="none" stroke="#2f8a2f" stroke-width="2.600"/><path d="M19 56.500l-3.500 3 4.500.500zM45 56.500l3.500 3-4.500.500zM26.500 60l-1.500 3.500 4-1zM37.500 60l1.500 3.500-4-1z" fill="#58c43a"/>' + fw(14, 53.500, '#ff5d8f') + fw(22.500, 58.500, W) + fw(32, 60, '#ff5d8f') + fw(41.500, 58.500, W) + fw(50, 53.500, '#ff5d8f'); }, 'p1'],
    ['bg_cvet', 'bg', 'Proleće', 0, function () { var tu = function (x, y, c) { return '<path d="M' + x + ' ' + (y + 4) + 'v9" stroke="#2f8a2f" stroke-width="1.400"/><path d="M' + (x - 3) + ' ' + (y - 2) + 'l1.500 2.500 1.500-3 1.500 3 1.500-2.500v5.500q-3 2.500-6 0z" fill="' + c + '"/>'; };
      return '<rect width="64" height="64" fill="#a8ecd6"/><circle cx="12" cy="12" r="7" fill="#fff3c4"/><path d="M34 14q4-5 8 0 5-2 6 3h-17q0-3 3-3zM46 26q3-4 7 0 4-1 5 3H43q0-3 3-3z" fill="' + W + '"/><path d="M0 46q14-12 30-3t34-5v26H0z" fill="#7fd858"/><path d="M0 54q16-8 32-1t32-3v14H0z" fill="#58c43a"/>' + tu(8, 45, '#ff5d8f') + tu(17, 50, '#ffd23f') + tu(47, 47, '#ff5d8f') + tu(56, 43, W) + tu(38, 52, '#b48cff') + '<circle cx="24" cy="20" r="1.400" fill="#ff8fb5"/><circle cx="52" cy="10" r="1.400" fill="#ff8fb5"/><circle cx="30" cy="33" r="1.200" fill="#ff8fb5"/><circle cx="6" cy="30" r="1.300" fill="#ff8fb5"/><circle cx="58" cy="34" r="1.200" fill="#ff8fb5"/>'; }, 'p2'],
    ['eye_leto', 'eye', 'Sunčane', 0, function (a) { var y = a[0], d = a[1], f = function (x) { return '<rect x="' + (x - 7.500) + '" y="' + (y - 5.500) + '" width="15" height="11" rx="5" fill="#ff5d8f" stroke="#ffd23f" stroke-width="1.400"/><path d="M' + (x - 6.300) + ' ' + (y - 1) + 'q0-3.500 4-3.500h4.600q4 0 4 3.500z" fill="#ff9a3d"/><path d="M' + (x - 4) + ' ' + (y + 2.500) + 'l4-5" stroke="' + W + '" stroke-width="1.400" opacity=".85"/>'; }; return '<path d="M' + (32 - d + 7) + ' ' + (y - 2) + 'q' + (d - 7) + '-3 ' + (2 * d - 14) + ' 0" fill="none" stroke="#ffd23f" stroke-width="1.600"/>' + f(32 - d) + f(32 + d); }, 'l1'],
    ['bg_leto', 'bg', 'Plaža', 0, function () { return '<rect width="64" height="64" fill="#5fd4ff"/><circle cx="46" cy="16" r="9" fill="#ffd23f"/><circle cx="46" cy="16" r="12.500" fill="none" stroke="#ffe98a" stroke-width="1.600" stroke-dasharray="2.500 3"/><rect y="34" width="64" height="14" fill="#1f8fe0"/><path d="M0 38q4-2.500 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0M4 43q4-2.500 8 0t8 0 8 0 8 0 8 0 8 0 8 0" fill="none" stroke="' + W + '" stroke-width="1.100" opacity=".8"/><path d="M0 48q16-5 32-1t32-3v20H0z" fill="#ffe2a0"/><path d="M0 57q18-4 34-1t30-2v10H0z" fill="#f2c877"/><path d="M-2 2q12-3 18 6-9-5-18-1zM-2 10q11-1 14 9-7-7-14-5zM-2-2q14-6 24 2-12-3-24 3z" fill="#1f9a4a"/><circle cx="50" cy="55" r="3.400" fill="#ff5d8f"/><path d="M46.800 54q3.200-2 6.400 0M50 51.600v6.800" stroke="' + W + '" stroke-width=".900" fill="none"/>'; }, 'l2'],
    ['hat_jesen', 'hat', 'Šešir', 0, function (a) { var y = a[2]; return '<path d="M17 ' + (y - 3) + 'c0-12 2-16 8-16 4 0 4 2.500 7 2.500s3-2.500 7-2.500c6 0 8 4 8 16z" fill="#96602e" stroke="' + K + '" stroke-width=".800"/><path d="M40 ' + (y - 19) + 'c5 .500 7 4.500 7 16h-5c0-8-.500-12-2-16z" fill="#7a4a22"/><rect x="17" y="' + (y - 8) + '" width="30" height="5" fill="#ff7a3d"/><path d="M6 ' + (y - 1) + 'q26-8 52 0l-1 3.500q-25-6.500-50 0z" fill="#7a4a22" stroke="' + K + '" stroke-width=".800"/><path d="M8.500 ' + (y - .300) + 'q23.500-6 47 0" fill="none" stroke="#b07a40" stroke-width="1"/><path d="M38 ' + (y - 12.500) + 'q5-1 6.500 4-5 1.500-6.500-4z" fill="#ffd23f" stroke="' + K + '" stroke-width=".600"/><path d="M38.500 ' + (y - 12) + 'l5.500 3.500" stroke="#e0a800" stroke-width=".800"/>'; }, 'j1'],
    ['bg_jesen', 'bg', 'Lišće', 0, function () { var lf = function (x, y, r, c) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><path d="M0-5q4.500 1.500 4.500 5.500T0 6q-4.500-1.500-4.500-5.500T0-5z" fill="' + c + '"/><path d="M0-4v11" stroke="rgba(0,0,0,.35)" stroke-width=".800"/></g>'; };
      return '<rect width="64" height="64" fill="#ffb25a"/><rect y="30" width="64" height="34" fill="#f0863a"/><circle cx="14" cy="24" r="9" fill="#ffe98a" opacity=".9"/><path d="M48 64V30M48 44l-9-8M48 38l8-7M48 50l10-6" stroke="#5a3418" stroke-width="2.600" fill="none"/><path d="M0 54q16-7 32-1t32-3v14H0z" fill="#a8481c"/><path d="M0 60q18-5 34-1t30-2v7H0z" fill="#7a2e12"/>' + lf(10, 10, 25, '#d6421f') + lf(30, 16, -30, '#ffd23f') + lf(56, 12, 50, '#d6421f') + lf(24, 38, 70, '#ffd23f') + lf(8, 44, -20, '#e86a1f') + lf(38, 30, 15, '#d6421f') + lf(58, 40, -50, '#ffd23f') + lf(20, 56, 40, '#ffd23f') + lf(44, 58, -35, '#e86a1f'); }, 'j2']
  ];
  EARN.forEach(function (i) { ITEMS.push(i); });
  var BY = {}; ITEMS.forEach(function (i) { BY[i[0]] = i; });
  // retkost: 0 obican, 1 redak, 2 legendaran, 3 osvojen (ne kupuje se)
  var RAR = ['OBIČAN', 'REDAK', 'LEGENDARAN', 'OSVOJEN', 'PREMIUM'];
  function rarity(id) { var i = BY[id]; if (!i) return 0; if (i[6] && i[6].prem) return 4; if (i[5]) return 3; return i[3] >= 400 ? 2 : i[3] >= 150 ? 1 : 0; }
  var SRC = { w1: '5 dana zime', w2: '12 dana zime', p1: '5 d. proleća', p2: '12 d. proleća', l1: '5 dana leta', l2: '12 dana leta', j1: '5 d. jeseni', j2: '12 d. jeseni', niz14: '14 dana', r6000: '6000 poena', kol30: '30 komada', set: 'ceo komplet' };
  // kako se dolazi do komada koji se ne kupuje
  function source(id) { var i = BY[id], z = i && i[5]; if (!z) return ''; return z === 'niz7' ? '7 dana' : z === 'niz30' ? '30 dana' : z === 'r1000' ? 'rang lovac' : z === 'r3000' ? 'rang majstor' : SRC[z] || 'zona ' + z.slice(1); }
  function zoneItem(z) { for (var k = 0; k < EARN.length; k++) if (EARN[k][5] === 'z' + z) return EARN[k]; return null; }
  // ceo lik kao SVG: pozadina lika, pozadina iz garderobe, zivotinja, komadi
  function svg(id, size, wear, cls) {
    var a = id === 'gost' ? GUEST : findAv(id) || AV[0];
    var l = wear && id !== 'gost' ? layers(a[0], wear) : null;
    return '<svg class="' + (cls || 'av') + '" viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" role="img" aria-label="' + a[1] + '"><rect width="64" height="64" fill="' + a[2] + '"/>' + (l ? l.bg : '') + a[3] + (l ? l.over : '') + (a[4] && a[4].prem ? '<path d="M1.500 1.500h61v61h-61z" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M52 0h12v12z" fill="#ffd23f"/>' : '') + '</svg>';
  }
  // cist izbor: samo poznati komadi, najvise jedan po mestu
  // ---- cela figura: telo u delovima (noge, trup, nadlaktica, podlaktica, saka, glava) da moze da zauzme stav i da se pomera.
  //      Odeca se crta po delu tela (leva strana; desna se dobija ogledanjem i senci se). Okvir 120x216. ----
  var GOLD = '#ffd23f', INK = '#23252b', SHD = 'rgba(0,0,0,.15)', DK = 'rgba(0,0,0,.26)', HL = 'rgba(255,255,255,.2)';
  var FUR = { lisica: '#ff6a2b', vuk: '#c9c9c4', soko: '#5b4636', sova: '#7a5a3c', ris: '#e2b67a', medved: '#6b4a32', jelen: '#b5804f', zec: '#f4f4f0', jazavac: '#f4f4f0', vepar: '#3b2a22', jez: '#e7cfa8', macka: '#17171a', belivuk: '#f4f4f0', zlatnisoko: '#e0a800', panter: '#1b1b22', zlatniris: '#f1e4c6' };
  var HSC = { lisica: 1.16, vuk: 1.08, ris: 1.06, jelen: 1.1, jez: 1.04, jazavac: 1.06, belivuk: 1.08, zlatniris: 1.06, panter: 1.02 };   // glave crtane za kvadrat nisu iste velicine
  var UID = 0;
  function n(x) { return Math.round(x * 100) / 100; }
  function pp(a) { return a.map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' '); }
  function poly(pts, fill, x) { return '<polygon points="' + pp(pts) + '" fill="' + fill + '"' + (x || '') + '/>'; }
  function P(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function S(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (x || '') + '/>'; }
  function ST(d, c, w) { return S(d, c || 'rgba(255,255,255,.5)', w || .7, ' stroke-dasharray="1.7 1.3"'); }   // sav
  function R(x, y, w, h, f, e) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + f + '"' + (e || '') + '/>'; }
  function C(x, y, r, f, e) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + r + '" fill="' + f + '"' + (e || '') + '/>'; }
  function mir(x) { return '<g transform="translate(120 0) scale(-1 1)">' + x + '</g>'; }
  function sym(h, shade) { return h + mir(h + (shade || '')); }
  // oblik tela: z = zenska figura (uza ramena, struk, kukovi, tanje ruke i noge, manje stopalo)
  function mk(z) {
    var s = { z: z, ax: z ? 38.5 : 29, hw: z ? 4.8 : 6.5, hx: z ? 36 : 35 };
    s.side = z ? 'H42.5L38 76Q40.5 92 45.5 105 36.5 118 36 134' : 'H35L30 76 35 134';
    s.half = function (xc) { return 'M' + xc + ' 70' + s.side + 'H' + xc + 'z'; };
    s.tx = function (y) { var t; if (!z) return y < 76 ? 35 - (y - 70) * 5 / 6 : 30 + (y - 76) * 5 / 58; if (y < 76) return 42.5 - (y - 70) * 4.5 / 6; if (y < 105) { t = (y - 76) / 29; return (1 - t) * (1 - t) * 38 + 2 * t * (1 - t) * 40.5 + t * t * 45.5; } t = (y - 105) / 29; return (1 - t) * (1 - t) * 45.5 + 2 * t * (1 - t) * 36.5 + t * t * 36; };
    s.leg = z ? [[36.5, 132], [59.5, 132], [55.5, 198], [45.5, 198]] : [[35, 132], [59.5, 132], [57.5, 198], [39, 198]];
    s.foot = z ? [[42, 196], [57, 196], [57, 207], [37.5, 207], [37.5, 203]] : [[35, 196], [59, 196], [59, 208], [30, 208], [30, 203]];
    s.lx = function (y) { return s.leg[0][0] + (s.leg[3][0] - s.leg[0][0]) * (y - 132) / 66; };
    s.rx = function (y) { return s.leg[1][0] + (s.leg[2][0] - s.leg[1][0]) * (y - 132) / 66; };
    var a = s.ax, h = s.hw;
    s.ua = [[a - h + 1.5, 70.5], [a + h, 70], [a + h, 103], [a - h, 103], [a - h, 74]];
    s.fa = [[a - h, 99], [a + h, 99], [a + h - 1, 128.5], [a - h + 1, 128.5]];
    s.hand = [[a - h + .5, 127], [a + h - .5, 127], [a + h - .5, 137], [a - h + 3, 140], [a - h + .5, 136]];
    s.S = [a + 1.5, 75]; s.E = [a, 101]; s.H = [z ? 48 : 47, 134];
    return s;
  }
  var SHP = { m: mk(false), z: mk(true) };
  // rukav: nadlaktica i podlaktica sa zglobovima (da se ruka savija bez rupe), nabor u laktu i svetla ivica
  function slv(s, c, o) {
    o = o || {}; var a = s.ax, h = s.hw, r = {};
    r.ua = C(a, 76, h, c) + poly(s.ua, c) + S('M' + n(a - h + .5) + ' 76V102', HL, .9) + (o.seam ? S('M' + n(a - h + 2) + ' 72.5q' + n(h) + ' 3 ' + n(2 * h - 2.5) + ' 0', o.seam, .9) : '');
    r.fa = C(a, 101, h, c) + poly(s.fa, c) + S('M' + n(a - h + .5) + ' 101L' + n(a - h + 1.4) + ' 126', HL, .9) + S('M' + n(a - h + 1) + ' 104q' + n(h * .8) + ' 2.6 ' + n(h * 1.5) + ' -.5M' + n(a + h - 1) + ' 108q-' + n(h * .7) + ' 2 -' + n(h * 1.2) + ' 0', DK, .8);
    if (o.cuff) r.fa += poly([[a - h + .2, 121.5], [a + h - .2, 121.5], [a + h - .6, 129.2], [a - h + .6, 129.2]], o.cuff) + (o.rib ? S('M' + n(a - h + 2.5) + ' 122.5v6M' + n(a - h + 5) + ' 122.5v6M' + n(a + h - 4.6) + ' 122.5v6M' + n(a + h - 2.2) + ' 122.5v6', o.rib, .7) : '');
    return r;
  }
  function shortSlv(s, c, hem, y) { var a = s.ax, h = s.hw; y = y || 96; return C(a, 76, h, c) + poly([[a - h + 1.5, 70.5], [a + h, 70], [a + h, y], [a - h - .7, y + 1.5], [a - h, 74]], c) + S('M' + n(a - h + .5) + ' 76V' + y, HL, .9) + S('M' + n(a - h - .3) + ' ' + (y - .8) + 'L' + n(a + h) + ' ' + (y - 2.2), hem || DK, .9); }
  // ---- krojevi ----
  var GAR = {
    majica: function (s, o) {
      var c = o.fill || W, d = o.rib || DK, t70 = s.tx(70), hem = o.crop ? 112 : 134, r = {};
      var body = o.crop ? 'M60 70H' + n(t70) + 'L' + n(s.tx(76)) + ' 76L' + n(s.tx(92)) + ' 92L' + n(s.tx(112)) + ' 112H60z' : s.half(60), h = P(body, c);
      if (o.stripe) { var y; for (y = 80; y < hem - 3; y += 9) h += R(s.tx(y + 2) - 1, y, 62 - s.tx(y + 2), 3.6, o.stripe); }
      h += S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(hem - 2) + .6) + ' ' + (hem - 2), HL, .9) + S('M' + n(s.tx(120) + 1.5) + ' 121q6 2.500 11 0', DK, .8) + (o.crop ? '' : ST('M' + n(s.tx(131) + 1) + ' 131.200H60', d));
      r.torso = sym(h, P(body, SHD));
      if (o.neck === 'roll') r.torso += R(51, 57, 18, 15, c) + R(60, 57, 9, 15, SHD) + S('M51 61.500h18M51 65.500h18', DK, .8) + S('M51.5 57v13', HL, .9);
      else r.torso += S('M50.5 70q9.5 9.500 19 0', d, 2.6) + S('M50.5 70q9.5 9.500 19 0', 'rgba(255,255,255,.25)', .7);
      if (o.print) r.torso += S('M54 91l9 9M65 92v9h-9', o.print, 3);
      if (o.long) { var sl = slv(s, c, { cuff: o.cuff || c }); r.ua = sl.ua; r.fa = sl.fa + (o.stripe ? R(s.ax - s.hw, 106, 2 * s.hw, 3.4, o.stripe) + R(s.ax - s.hw + .4, 114, 2 * s.hw - .8, 3.4, o.stripe) : ''); if (o.stripe) r.ua += R(s.ax - s.hw, 82, 2 * s.hw, 3.4, o.stripe) + R(s.ax - s.hw, 91, 2 * s.hw, 3.4, o.stripe); }
      else r.ua = shortSlv(s, c, d);
      return r;
    },
    duks: function (s, o) {
      var c = o.fill || L, d = o.trim || '#9fd41a', t70 = s.tx(70), r = {}, sl = slv(s, c, { cuff: d, rib: DK, seam: DK });
      r.back = '<path d="M' + n(t70 - 4) + ' 73q' + n(64 - t70) + ' -34 ' + n(2 * (64 - t70)) + ' 0l-4 6H' + n(t70) + 'z" fill="' + d + '"/>' + S('M' + n(t70 - 2) + ' 71q' + n(62 - t70) + ' -29 ' + n(2 * (62 - t70)) + ' 0', HL, 1);
      var h = P(s.half(60), c) + S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(126) + .6) + ' 126', HL, .9) + S('M51 71L' + n(s.tx(90) + 1) + ' 88', DK, .8) + S('M' + n(s.tx(104) + 2) + ' 103q5 3 9 1', DK, .8) +
        R(s.hx - .4, 127.5, 60.4 - s.hx, 6.5, d) + S('M' + (s.hx + 3) + ' 128.500v5M' + (s.hx + 7) + ' 128.500v5M' + (s.hx + 11) + ' 128.500v5M' + (s.hx + 15) + ' 128.500v5M' + (s.hx + 19) + ' 128.500v5M' + (s.hx + 23) + ' 128.500v5', DK, .7) +
        P('M60 109H' + n(s.z ? 49 : 45) + 'l-3 18.500H60z', d) + ST('M60 110.500H' + n(s.z ? 50 : 46.2) + 'l-2.600 15.500');
      r.torso = sym(h, P(s.half(60), SHD)) + S('M48.5 70q11.5 12 23 0', d, 5) + S('M48.5 71.500q11.5 12 23 0', DK, .8) + S('M55 77v13M65 77v13', o.cord || W, 1.7) + R(54, 89.5, 2, 3.5, o.tip || DK) + R(64, 89.5, 2, 3.5, o.tip || DK);
      if (o.mark) r.torso += S('M53.5 94v6.500q0 5.500 6.500 5.500t6.500 -5.500V94', o.mark, 3.4);
      r.ua = sl.ua; r.fa = sl.fa; return r;
    },
    kosulja: function (s, o) {
      var c = o.fill || '#cfe3ff', d = o.dark || '#8fb0e0', r = {}, sl = slv(s, c, { cuff: c, seam: DK }), a = s.ax, hw = s.hw;
      var h = P(s.half(60), c) + (o.stripe ? S('M' + n(s.tx(100) + 4) + ' 72V134M' + n(s.tx(100) + 9) + ' 71V134M54 78V134', o.stripe, .8) : '') + S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(130) + .6) + ' 130', HL, .9) + S('M' + n(s.tx(106) + 2) + ' 105q5 3 9 1M' + n(s.tx(122) + 1.5) + ' 122q5 2 9 0', DK, .8) + ST('M' + n(s.tx(79) + 1) + ' 79.500H52', d);
      r.torso = sym(h, P(s.half(60), SHD)) + R(57.6, 72, 4.8, 62, 'rgba(255,255,255,.35)') + S('M57.6 72v62M62.4 72v62', d, .7) + C(60, 84, 1.1, d) + C(60, 96, 1.1, d) + C(60, 108, 1.1, d) + C(60, 120, 1.1, d) +
        R(s.z ? 65.5 : 68, 88, 9, 9.5, 'none', ' stroke="' + d + '" stroke-width=".8"') + sym(P('M60 70.500L50 68.500 48.500 76 56 80.500z', c) + S('M60 70.500L50 68.500 48.500 76 56 80.500z', d, .8));
      if (o.bow) r.torso += P('M60 78l-8 -4.500v9zM60 78l8 -4.500v9zM58 82l-3 9h3.500zM62 82l3 9h-3.500z', o.bow) + R(58.2, 76, 3.6, 4, DK);
      r.ua = sl.ua; r.fa = sl.fa + S('M' + n(a - hw + .2) + ' 122H' + n(a + hw - .2), d, .8) + C(a + hw - 2.6, 125.5, .9, d); return r;
    },
    haljina: function (s, o, x) {
      var c = o.fill || '#ff5d8f', d = o.trim || '#d93b6e', len = o.len || 168, fl = o.flare == null ? 9 : o.flare, r = { nobot: 1 }, hx = s.hx;
      var top = s.z ? 'M60 78L47.5 70H42.5L38 76Q40.5 92 45.5 105 36.5 118 36 134H60z' : s.half(60);
      var h = P(top, c) + S('M' + n(s.tx(86) + .6) + ' 86L' + n(s.tx(104) + .6) + ' 104', HL, .9) + S('M' + n(s.tx(106) + 1.5) + ' 107q6 2.500 13 0', DK, .8);
      r.torso = sym(h, P(top, SHD)) + (o.belt ? R(s.tx(106), 103.5, 120 - 2 * s.tx(106), 4.6, o.belt) + R(57, 102.8, 6, 6, o.buckle || GOLD) + R(58.6, 104.4, 2.8, 2.8, o.belt) : '') + S('M' + n(s.tx(70) + 3) + ' 70.500L60 79L' + n(120 - s.tx(70) - 3) + ' 70.500', d, 1.6);
      var sk = 'M60 131H' + hx + 'L' + (hx - fl) + ' ' + len + 'H60z', sh = P(sk, c) + S('M' + (hx + .6) + ' 133L' + (hx - fl + .7) + ' ' + (len - 1), HL, .9) + S('M' + (hx + 9) + ' 136L' + (hx + 5 - fl * .6) + ' ' + (len - 2) + 'M' + (hx + 17) + ' 138L' + n(hx + 15 - fl * .3) + ' ' + (len - 2), DK, .9) + R(hx - fl, len - 3.4, 60 - hx + fl, 3.4, d) + (o.hemline ? S('M' + (hx - fl) + ' ' + (len - 5.5) + 'H60', o.hemline, 1) : '');
      r.skirt = sym(sh, P(sk, SHD)) + (o.slit ? P('M67 ' + len + 'l5 -' + (len - 150) + ' 5 ' + (len - 150) + 'z', x.fur) + S('M72 150l-5 ' + (len - 150), d, 1.2) : '');
      r.cl = [[[60, 131], [hx, 131], [hx - fl, len], [60, len]]]; r.cu = [top];
      r.ua = o.strap ? '' : shortSlv(s, c, d, 87);
      return r;
    },
    bomber: function (s, o) {
      var fill = o.fill || '#2c3a2f', trim = o.trim || INK, zip = o.zip || '#c9c9c4', xo = 51.5, pn = s.half(xo), sl = slv(s, fill, { cuff: trim, rib: o.ribc || 'rgba(255,255,255,.22)', seam: DK }), a = s.ax, hw = s.hw, hx = s.hx, r = {};
      var h = P(pn, fill) + S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(124) + .6) + ' 124', HL, .9) + S('M' + n(s.tx(100) + 2) + ' 99q4 3 8 1.500M' + n(s.tx(116) + 1.5) + ' 117q4 2 8 .500', DK, .8) +
        R(hx - .5, 126, xo + .5 - hx, 8, trim) + S('M' + (hx + 2.5) + ' 127v6M' + (hx + 5.5) + ' 127v6M' + (hx + 8.5) + ' 127v6M' + (hx + 11.5) + ' 127v6M' + (hx + 14.5) + ' 127v6', o.ribc || 'rgba(255,255,255,.22)', .7) +
        P('M' + n(s.tx(70)) + ' 70H' + xo + 'l-3.500 9.500H' + n(s.tx(70) + 5) + 'z', trim) + S('M' + n(s.tx(70) + 3) + ' 72.500H' + (xo - 1.5) + 'M' + n(s.tx(70) + 4.5) + ' 76H' + (xo - 2.8), o.ribc || 'rgba(255,255,255,.22)', .7) +
        S('M' + (xo - 1.1) + ' 79.500V126', zip, 1.5) + S('M' + (xo - 1.1) + ' 79.500V126', DK, .5, ' stroke-dasharray="1 1"') + (o.pocket ? S('M' + (hx + 5) + ' 107l7.500 10', zip, 1.5) + S('M' + (hx + 3.6) + ' 107.800l7.500 10', DK, .8) : '');
      r.jkt = R(xo - .5, 70, 2.6, 64, DK) + R(117.900 - xo, 70, 2.600, 64, DK) + sym(h, P(pn, SHD)) + R(hx, 134, 120 - 2 * hx, 2.6, DK);
      r.ua = sl.ua + (o.stripe ? S('M' + n(a + hw - 3) + ' 78V102', o.stripe, 2) : '') + (o.patch ? R(a - 3, 82, 6, 6, o.patch) + S('M' + (a - 1.6) + ' 83.600l3 3M' + (a + 1.7) + ' 84.500v2.400h-2.400', INK, .9) : ''); r.fa = sl.fa + (o.stripe ? S('M' + n(a + hw - 3) + ' 101L' + n(a + hw - 3.6) + ' 121', o.stripe, 2) : '');
      r.cu = [pn]; return r;
    },
    teksas: function (s, o) {
      var c = o.fill || '#4d7fc4', d = o.dark || '#2f5a96', st = o.st || '#f0b25a', xo = 52, pn = s.half(xo), sl = slv(s, c, { cuff: d, seam: d }), hx = s.hx, a = s.ax, hw = s.hw, r = {}, px = s.z ? 44.5 : 39;
      var h = P(pn, c) + P('M' + n(s.tx(92) + 3) + ' 100l3 -28h4l-2 28z', 'rgba(255,255,255,.13)') + S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(128) + .6) + ' 128', HL, .9) + ST('M' + n(s.tx(86) + 1) + ' 86H' + xo, st) +
        R(px, 89, xo - px - 2.5, 10, d) + P('M' + px + ' 89h' + (xo - px - 2.5) + 'v4l-' + n((xo - px - 2.5) / 2) + ' 2.500 -' + n((xo - px - 2.5) / 2) + ' -2.500z', c) + S('M' + px + ' 89h' + (xo - px - 2.5) + 'v4l-' + n((xo - px - 2.5) / 2) + ' 2.500 -' + n((xo - px - 2.5) / 2) + ' -2.500z', st, .7) + C(px + (xo - px - 2.5) / 2, 93.4, 1, '#d8d8d2') +
        ST('M' + (px + 1) + ' 101V127', st) + R(hx - .3, 127.5, xo + .3 - hx, 6.5, d) + ST('M' + (hx + 1) + ' 129H' + xo, st) + S('M' + (xo - 1.6) + ' 80V127', d, 1) + C(xo - 3.6, 92, 1.1, '#d8d8d2') + C(xo - 3.6, 104, 1.1, '#d8d8d2') + C(xo - 3.6, 116, 1.1, '#d8d8d2') + C(xo - 3.6, 130.6, 1.1, '#d8d8d2') +
        P('M' + n(s.tx(70) + 2) + ' 70H' + xo + 'l-1 11.500L' + n(s.tx(70) + 6) + ' 76z', c) + S('M' + n(s.tx(70) + 2) + ' 70H' + xo + 'l-1 11.500L' + n(s.tx(70) + 6) + ' 76z', d, .9) + ST('M' + n(s.tx(70) + 5) + ' 72H' + (xo - 1.5), st);
      r.jkt = R(xo - .5, 70, 2.6, 64, DK) + R(117.900 - xo, 70, 2.600, 64, DK) + sym(h, P(pn, SHD)) + R(hx, 134, 120 - 2 * hx, 2.6, DK);
      r.ua = sl.ua + ST('M' + n(a + hw - 2.5) + ' 78V102', st); r.fa = sl.fa + ST('M' + n(a - hw + 1) + ' 121H' + n(a + hw - 1), st) + C(a + hw - 2.6, 125.5, 1, '#d8d8d2'); r.cu = [pn]; return r;
    },
    kozna: function (s, o) {
      var c = o.fill || '#26272c', d = o.dark || '#14151a', m = o.metal || '#d8d8d2', xo = 52, pn = s.half(xo), sl = slv(s, c, { cuff: c, seam: 'rgba(255,255,255,.16)' }), hx = s.hx, a = s.ax, hw = s.hw, r = {};
      var h = P(pn, c) + P('M' + n(s.tx(90) + 2.5) + ' 104l2.500 -30h3.500l-1.500 30z', 'rgba(255,255,255,.16)') + S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(128) + .6) + ' 128', 'rgba(255,255,255,.3)', .9) + S('M' + n(s.tx(104) + 2) + ' 103q4 3 8 1M' + n(s.tx(118) + 1.5) + ' 119q4 2 8 .500', 'rgba(0,0,0,.45)', .8) +
        R(hx - .3, 127, xo + .3 - hx, 7, d) + R(hx + 4, 128.6, 5.5, 3.8, 'none', ' stroke="' + m + '" stroke-width=".9"') + S('M' + (hx + 4) + ' 113l8.500 -3', m, 1.4);
      var lap = P('M' + n(s.tx(70) + 2) + ' 70H' + xo + 'L' + (xo - 1) + ' 97L' + n(s.tx(80) + 5.5) + ' 82z', d) + S('M' + xo + ' 70L' + (xo - 1) + ' 97L' + n(s.tx(80) + 5.5) + ' 82', 'rgba(255,255,255,.28)', .8) + C(n(s.tx(80) + 8.5), 80.5, .9, m) + C(xo - 3, 90, .9, m);
      r.jkt = R(xo - .5, 70, 2.6, 64, DK) + R(117.900 - xo, 70, 2.600, 64, DK) + sym(h + lap, P(pn, SHD)) + S('M' + (xo - 1) + ' 97L' + (121 - xo) + ' 133', m, 1.4) + S('M' + (xo - 1) + ' 97L' + (121 - xo) + ' 133', DK, .5, ' stroke-dasharray="1 1"') + R(hx, 134, 120 - 2 * hx, 2.6, DK);
      r.ua = sl.ua + S('M' + n(a - hw + 1.5) + ' 80h' + n(2 * hw - 3), 'rgba(255,255,255,.16)', .8); r.fa = sl.fa + S('M' + n(a + hw - 2.4) + ' 112V128', m, 1.2); r.cu = [pn]; return r;
    },
    kaput: function (s, o) {
      var c = o.fill || '#7b6a58', d = o.dark || '#1b1d1e', b = o.btn || GOLD, xo = 53, len = o.len || 170, pn = s.half(xo), sl = slv(s, c, { cuff: c, seam: DK }), hx = s.hx, a = s.ax, hw = s.hw, r = {};
      var sk = 'M' + xo + ' 132H' + (hx - .5) + 'L' + (hx - 3.5) + ' ' + len + 'H' + xo + 'z';
      var h = P(pn, c) + P(sk, c) + S('M' + n(s.tx(84) + .6) + ' 84L' + n(s.tx(132) + .6) + ' 132L' + (hx - 2.9) + ' ' + (len - 1), HL, .9) + S('M' + (hx + 6) + ' 140L' + (hx + 4) + ' ' + (len - 2), DK, .9) +
        R(hx + 2, 137, 11, 3.2, d) + S('M' + (hx + 2) + ' 141.500h11', DK, .8) + R(hx - 3.5, len - 2.2, xo - hx + 3.5, 2.2, DK) +
        C(xo - 5, 104, 1.5, b) + C(xo - 5, 118, 1.5, b) + C(xo - 5, 132, 1.5, b);
      var lap = P('M' + n(s.tx(70) + 1.5) + ' 70H' + xo + 'L' + (xo - .5) + ' 100L' + n(s.tx(82) + 5) + ' 85l4 -2.500 -4.500 -4z', d) + S('M' + xo + ' 70L' + (xo - .5) + ' 100L' + n(s.tx(82) + 5) + ' 85l4 -2.500 -4.500 -4', 'rgba(255,255,255,.3)', .8);
      r.jkt = R(xo - .5, 70, 2.6, 64, DK) + R(117.900 - xo, 70, 2.600, 64, DK) + sym(h + lap, P(pn, SHD) + P(sk, SHD)) + (o.belt ? R(s.tx(110) - .5, 108, 121 - 2 * s.tx(110), 5, d) + R(56, 107.2, 7.5, 6.6, 'none', ' stroke="' + b + '" stroke-width="1.3"') : '') + S('M' + xo + ' 100V' + len, DK, .9);
      r.ua = sl.ua; r.fa = sl.fa + R(a - hw + .3, 120, 2 * hw - .6, 2.6, d) + C(a + hw - 2.6, 125.5, 1, b);
      r.cu = [pn, sk]; r.crop = '8 58 104 104'; return r;
    },
    puf: function (s, o) {
      var c = o.fill || '#eef3f6', d = o.dark || '#9fdcf2', b = o.btn || GOLD, xo = 52, hx = s.hx, a = s.ax, hw = s.hw, r = {}, y, pn = 'M' + xo + ' 68H' + n(s.tx(70) - 1);
      var ys = [70, 86, 102, 118, 134]; for (y = 0; y < 4; y++) pn += 'Q' + n(s.tx(ys[y] + 8) - 5.5) + ' ' + (ys[y] + 8) + ' ' + n(s.tx(ys[y + 1]) - (y === 3 ? 0 : 1.5)) + ' ' + ys[y + 1];
      pn += 'H' + xo + 'z';
      var h = P(pn, c) + S('M' + n(s.tx(86) - 1.5) + ' 86H' + xo + 'M' + n(s.tx(102) - 1.5) + ' 102H' + xo + 'M' + n(s.tx(118) - 1.5) + ' 118H' + xo, o.line || 'rgba(0,0,0,.3)', 1) + S('M' + n(s.tx(86)) + ' 88H' + xo + 'M' + n(s.tx(102)) + ' 104H' + xo + 'M' + n(s.tx(118)) + ' 120H' + xo, 'rgba(255,255,255,.5)', .8) +
        S('M' + n(s.tx(78) - 2.5) + ' 75q-2 4 -.500 8M' + n(s.tx(94) - 3) + ' 90q-2 4 -.500 8', 'rgba(255,255,255,.6)', 1) + R(xo - 3, 70, 3, 64, d) + C(xo - 1.5, 80, 1.3, b) + C(xo - 1.5, 96, 1.3, b) + C(xo - 1.5, 112, 1.3, b) + C(xo - 1.5, 128, 1.3, b) +
        P('M' + n(s.tx(70) + 1) + ' 71H' + xo + 'V60.500q-9 1 -' + n(xo - s.tx(70) - 3) + ' 6z', c) + S('M' + n(s.tx(70) + 3) + ' 67.500q5 -3.500 ' + n(xo - s.tx(70) - 3) + ' -4', d, .9);
      r.jkt = R(xo - .5, 70, 2.6, 64, DK) + R(117.900 - xo, 70, 2.600, 64, DK) + sym(h, P(pn, SHD)) + R(hx, 134, 120 - 2 * hx, 2.6, DK);
      var seg = function (y0, y1, w) { return '<rect x="' + n(a - hw - w) + '" y="' + y0 + '" width="' + n(2 * hw + 2 * w) + '" height="' + (y1 - y0) + '" rx="3.2" fill="' + c + '"/>' + S('M' + n(a - hw - w + 1.2) + ' ' + (y0 + 2.5) + 'v' + (y1 - y0 - 5), 'rgba(255,255,255,.6)', 1) + S('M' + n(a - hw - w + 1) + ' ' + (y1 - .4) + 'h' + n(2 * hw + 2 * w - 2), o.line || 'rgba(0,0,0,.3)', .9); };
      r.ua = C(a, 76, hw + 1.2, c) + seg(71, 82, 1.2) + seg(81.5, 93, 1.2) + seg(92.5, 104, 1.2); r.fa = C(a, 101, hw + 1, c) + seg(99, 110.5, 1) + seg(110, 121.5, .8) + R(a - hw + .4, 121, 2 * hw - .8, 8, d) + S('M' + n(a - hw + 2.5) + ' 122v6M' + n(a) + ' 122v6M' + n(a + hw - 2.5) + ' 122v6', 'rgba(0,0,0,.25)', .7);
      r.cu = [pn]; return r;
    },
    farmerke: function (s, o) {
      var c = o.fill || '#3d6fb4', d = o.dark || '#2a5290', st = o.st || '#f0b25a', hx = s.hx, lg = s.leg, r = {};
      r.leg = poly(lg, c) + poly([[lg[0][0] + 7, 140], [lg[0][0] + 13, 140], [s.lx(184) + 9, 184], [s.lx(184) + 5, 184]], 'rgba(255,255,255,.13)') + S('M' + (lg[0][0] + .6) + ' 134L' + n(lg[3][0] + .6) + ' 192', HL, .9) + ST('M' + n(lg[1][0] - 2) + ' 140L' + n(lg[2][0] - 1.8) + ' 191', st) +
        S('M' + n(s.lx(160) + 2) + ' 159q4 2.500 8 .500M' + n(s.lx(166) + 3) + ' 165q4 2 7 0M' + n(s.lx(186) + 1.5) + ' 187q4 1.500 7 0', DK, .8) + R(lg[3][0] - .6, 191.5, lg[2][0] - lg[3][0] + 1.2, 5.5, o.hem || '#9cc0ee') + S('M' + n(lg[3][0] - .6) + ' 191.500h' + n(lg[2][0] - lg[3][0] + 1.2), d, .8);
      r.hip = R(hx, 130, 120 - 2 * hx, 9, c) + R(60, 130, 60 - hx, 9, SHD) + R(hx, 130, 120 - 2 * hx, 5, d) + R(hx + 7, 129.4, 2.2, 6.2, c) + R(120 - hx - 9.2, 129.4, 2.2, 6.2, c) + R(49, 129.4, 2.2, 6.2, c) + R(68.8, 129.4, 2.2, 6.2, c) +
        C(60, 132.5, 1.7, o.btn || '#d9b25f') + S('M60 135v14', d, 1.2) + ST('M57.5 136v10.500q0 2.500 2.500 3.500', st) + S('M' + (hx + 1.5) + ' 136q1.500 8 10 9M' + (120 - hx - 1.5) + ' 136q-1.500 8 -10 9', st, .8);
      r.cl = [lg]; return r;
    },
    trenerka: function (s, o) {
      var c = o.fill || INK, ln = o.line || L, cf = o.cuff || '#3a3d44', hx = s.hx, lg = s.leg, r = {};
      r.leg = poly(lg, c) + S('M' + (lg[0][0] + .6) + ' 134L' + n(lg[3][0] + .6) + ' 190', HL, .9) + S('M' + (lg[0][0] + 4) + ' 138L' + n(lg[3][0] + 3.2) + ' 191', ln, 2.6) + (o.line2 ? S('M' + (lg[0][0] + 7.4) + ' 138L' + n(lg[3][0] + 6.2) + ' 191', o.line2, .9) : '') +
        S('M' + n(s.lx(158) + 7) + ' 157q4 2.500 9 .500M' + n(s.lx(164) + 8) + ' 163q4 2 8 0', 'rgba(255,255,255,.14)', .8) + (o.gloss ? poly([[lg[0][0] + 12, 138], [lg[0][0] + 15, 138], [s.lx(186) + 11.5, 186], [s.lx(186) + 9.5, 186]], 'rgba(255,255,255,.14)') : '') +
        R(lg[3][0] - 1, 190.5, lg[2][0] - lg[3][0] + 2, 7.5, cf) + S('M' + n(lg[3][0] + 2) + ' 191.500v5.500M' + n(lg[3][0] + 5.5) + ' 191.500v5.500M' + n(lg[3][0] + 9) + ' 191.500v5.500M' + n(lg[2][0] - 3) + ' 191.500v5.500', DK, .7);
      r.hip = R(hx, 130, 120 - 2 * hx, 9, c) + R(60, 130, 60 - hx, 9, SHD) + R(hx, 130, 120 - 2 * hx, 5.6, cf) + S('M' + (hx + 4) + ' 131v3.600M' + (hx + 9) + ' 131v3.600M' + (hx + 14) + ' 131v3.600M' + (hx + 19) + ' 131v3.600M' + (115 - hx) + ' 131v3.600M' + (110 - hx) + ' 131v3.600M' + (105 - hx) + ' 131v3.600M' + (100 - hx) + ' 131v3.600', DK, .7) +
        S('M57.5 135.600v7M62.5 135.600v8.500', o.cord || W, 1.3) + R(56.7, 142, 1.6, 2.4, ln) + R(61.7, 143.5, 1.6, 2.4, ln) + S('M60 139v9', DK, .8);
      r.cl = [lg]; return r;
    },
    sorc: function (s, o) {
      var c = o.fill || '#c9b89a', d = o.dark || '#8f7f63', hx = s.hx, lg = s.leg, yb = o.len || 166, r = {}, pl = [lg[0], lg[1], [s.rx(yb) + .6, yb], [s.lx(yb) - 1.6, yb]];
      r.leg = poly(pl, c) + S('M' + (lg[0][0] + .6) + ' 134L' + n(s.lx(yb) - 1) + ' ' + (yb - 1), HL, .9) + S('M' + n(s.lx(150) + 3) + ' 149q5 2.500 10 .500', DK, .8) + R(s.lx(yb) - 1.6, yb - 3.4, s.rx(yb) - s.lx(yb) + 2.2, 3.4, d) + ST('M' + n(s.lx(yb) - 1) + ' ' + (yb - 5) + 'h' + n(s.rx(yb) - s.lx(yb) + 1)) +
        (o.pocket ? R(lg[0][0] + 1.5, 148, 8, 9.5, d) + R(lg[0][0] + 1.5, 148, 8, 3, DK) + C(lg[0][0] + 5.5, 149.5, .8, W) : '');
      r.hip = R(hx, 130, 120 - 2 * hx, 9, c) + R(60, 130, 60 - hx, 9, SHD) + R(hx, 130, 120 - 2 * hx, 4.6, d) + C(60, 132.3, 1.5, o.btn || W) + S('M60 135v12', d, 1.1) + S('M' + (hx + 1.5) + ' 135.500q1.500 8 9 9M' + (120 - hx - 1.5) + ' 135.500q-1.500 8 -9 9', d, .9) + (o.cord ? S('M57.5 134.600v6M62.5 134.600v7', o.cord, 1.2) : '');
      r.cl = [pl]; return r;
    },
    kargo: function (s, o) {
      var c = o.fill || '#6f7a48', d = o.dark || '#4c5531', hx = s.hx, lg = s.leg, r = {}, px = s.lx(156) - .8, pw = s.z ? 9 : 11;
      r.leg = poly(lg, c) + S('M' + (lg[0][0] + .6) + ' 134L' + n(lg[3][0] + .6) + ' 190', HL, .9) + S('M' + n(s.lx(172) + .5) + ' 171.500h' + n(s.rx(172) - s.lx(172) - 1) + 'M' + n(s.lx(178) + .5) + ' 177.500h' + n(s.rx(178) - s.lx(178) - 1), d, .9) +
        R(px, 150, pw, 15, d) + R(px, 150, pw, 4.6, c) + S('M' + n(px) + ' 154.600h' + pw, DK, .8) + R(px, 150, pw, 15, 'none', ' stroke="rgba(0,0,0,.3)" stroke-width=".7"') + C(px + pw / 2, 152.3, .9, W) + S('M' + n(px + pw / 2) + ' 156v8', DK, .7) +
        S('M' + n(s.lx(162) + 12) + ' 162q4 2 7 0M' + n(s.lx(186) + 2) + ' 185q4 2 8 0', DK, .8) + R(lg[3][0] - 1, 192, lg[2][0] - lg[3][0] + 2, 6, d) + R(lg[3][0] + 1, 193.6, 4.5, 2.8, o.tab || L);
      r.hip = R(hx, 130, 120 - 2 * hx, 9, c) + R(60, 130, 60 - hx, 9, SHD) + R(hx, 130, 120 - 2 * hx, 5, d) + R(54, 129.5, 12, 6, INK) + R(57.5, 131, 5, 3, '#c9c9c4') + R(hx + 6, 129.4, 2.2, 6.2, c) + R(120 - hx - 8.2, 129.4, 2.2, 6.2, c) + S('M60 136v12', d, 1.1) + S('M' + (hx + 1.5) + ' 136l8 8M' + (120 - hx - 1.5) + ' 136l-8 8', d, .9);
      r.cl = [lg]; return r;
    },
    pantalone: function (s, o) {
      var c = o.fill || '#3a3d44', d = o.dark || '#1b1d1e', hx = s.hx, lg = s.leg, r = {}, mx = function (y) { return (s.lx(y) + s.rx(y)) / 2; };
      r.leg = poly(lg, c) + S('M' + (lg[0][0] + .6) + ' 134L' + n(lg[3][0] + .6) + ' 190', HL, .9) + S('M' + n(mx(140)) + ' 140L' + n(mx(190)) + ' 190', o.crease || 'rgba(255,255,255,.28)', .9) + S('M' + n(mx(140) + 1) + ' 140L' + n(mx(190) + 1) + ' 190', DK, .7) +
        (o.pipe ? S('M' + (lg[0][0] + 2.5) + ' 138L' + n(lg[3][0] + 2.2) + ' 191', o.pipe, 1.4) : '') + S('M' + n(s.lx(186) + 2) + ' 186q4 1.500 7 0', DK, .8) + R(lg[3][0] - .8, 191.5, lg[2][0] - lg[3][0] + 1.6, 6, o.cuff || d) + S('M' + n(lg[3][0] - .8) + ' 191.500h' + n(lg[2][0] - lg[3][0] + 1.6), 'rgba(255,255,255,.3)', .7) + (o.snap ? C(lg[3][0] + 3, 194.5, 1.1, o.snap) : '');
      r.hip = R(hx, 130, 120 - 2 * hx, 9, c) + R(60, 130, 60 - hx, 9, SHD) + R(hx, 130, 120 - 2 * hx, 4.8, d) + (o.btn ? R(56.5, 129.6, 7, 5.6, 'none', ' stroke="' + o.btn + '" stroke-width="1.2"') : C(60, 132.4, 1.4, '#c9c9c4')) + S('M60 135v13', d, 1.1) + S('M' + (hx + 1.5) + ' 135.500l7 9M' + (120 - hx - 1.5) + ' 135.500l-7 9', o.crease || d, .9);
      r.cl = [lg]; return r;
    },
    suknja: function (s, o) {
      var c = o.fill || '#ff5d8f', d = o.dark || '#d93b6e', hx = s.hx, len = o.len || 164, fl = o.flare == null ? 8 : o.flare, r = {}, i, sk = 'M60 130H' + hx + 'L' + (hx - fl) + ' ' + len + 'H60z';
      var h = P(sk, c) + S('M' + (hx + .6) + ' 135L' + (hx - fl + .7) + ' ' + (len - 1), HL, .9);
      if (o.pleat) for (i = 1; i <= 3; i++) h += S('M' + n(hx + i * 6.4) + ' 135L' + n(hx - fl + i * (6.4 + fl / 3.8)) + ' ' + len, d, 1) + S('M' + n(hx + i * 6.4 + 1) + ' 135L' + n(hx - fl + i * (6.4 + fl / 3.8) + 1.4) + ' ' + len, 'rgba(255,255,255,.22)', .8);
      else h += S('M' + (hx + 8) + ' 137L' + n(hx + 5 - fl * .6) + ' ' + (len - 3), DK, .8);
      h += o.hem ? R(hx - fl, len - 3, 60 - hx + fl, 3, o.hem) : S('M' + (hx - fl) + ' ' + (len - 1.6) + 'H60', d, 1);
      if (o.denim) h += ST('M' + (hx - fl + 1) + ' ' + (len - 4) + 'H60', o.denim) + S('M' + (hx + 1.5) + ' 136q1.500 8 10 9', o.denim, .8);
      r.skirt = sym(h, P(sk, SHD)) + R(hx, 129.5, 120 - 2 * hx, 5, o.band || d) + (o.buckle ? R(56.5, 128.8, 7, 6.4, 'none', ' stroke="' + o.buckle + '" stroke-width="1.3"') : o.denim ? C(60, 132, 1.5, '#d9b25f') + S('M60 134.500V' + len, o.denim, .8, ' stroke-dasharray="1.7 1.3"') : '');
      r.cl = [[[60, 130], [hx, 130], [hx - fl, len], [60, len]]]; r.legs = 1; return r;
    },
    patike: function (s, o) {
      var f = s.foot, c = o.fill || W, x0 = f[3][0], x1 = f[2][0], y = f[2][1], ln = o.line || L, r = {};
      r.foot = R(f[0][0] + 1, 193.5, x1 - f[0][0] - 2, 3.5, o.sock || W) + poly(f, c) + poly([[x0, y - 5], [x0 + 6, y - 10], [x0 + 9, y - 4], [x0, y - 4]], o.cap || 'rgba(0,0,0,.12)') + R(x0, y - 4, x1 - x0, 4, o.sole || '#c9c9c4') + R(x0, y - 4.6, x1 - x0, .9, DK) +
        poly([[x0 + 12, y - 9.5], [x0 + 19, y - 9.5], [x0 + 17, y - 5.5], [x0 + 10, y - 5.5]], ln) + S('M' + (f[0][0] + 3) + ' 198.500l5 1.600M' + (f[0][0] + 1.4) + ' 200.500l5 1.600', o.lace || 'rgba(0,0,0,.35)', .9) + S('M' + (x0 + .5) + ' ' + (y - 5.5) + 'L' + (f[0][0] + .4) + ' 196.500', HL, .8);
      r.cl = [f]; return r;
    },
    visoke: function (s, o) {
      var f = s.foot, c = o.fill || '#e23d3d', x0 = f[3][0], x1 = f[2][0], y = f[2][1], w = o.sole || W, r = {}, lx = s.lx(184) - 1.2, rx = s.rx(184) + 1.2;
      r.foot = poly([[lx, 184], [rx, 184], [x1, 197], [f[0][0], 197]], c) + poly(f, c) + poly([[x0, y - 5], [x0 + 5.5, y - 9.5], [x0 + 9, y - 4], [x0, y - 4]], w) + R(x0, y - 4, x1 - x0, 4, w) + R(x0, y - 2.2, x1 - x0, .9, o.line || INK) +
        S('M' + n(lx + 4) + ' 186.500l6 1.500M' + n(lx + 3.4) + ' 190l6 1.500M' + n(lx + 2.6) + ' 193.500l6 1.500M' + (f[0][0] + 2) + ' 197.500l6 1.500M' + (f[0][0] + .5) + ' 200.500l5.500 1.500', o.lace || W, 1) + R(lx, 184, rx - lx, 2.2, o.top || DK) + R(rx - 6.5, 188.5, 4.4, 4.4, o.patch || L) + S('M' + n(lx + .5) + ' 186L' + (f[0][0] + .5) + ' 197', HL, .8);
      r.cl = [f, [[lx, 184], [rx, 184], [x1, 197], [f[0][0], 197]]]; return r;
    },
    cizme: function (s, o) {
      var f = s.foot, c = o.fill || '#5a3d2b', d = o.dark || '#3b2a22', x0 = f[3][0], x1 = f[2][0], y = f[2][1], r = {}, lx = s.lx(178) - 1.6, rx = s.rx(178) + 1.6, i;
      r.foot = poly([[lx, 178], [rx, 178], [x1, 197], [f[0][0] - .5, 197]], c) + poly(f, c) + poly([[x0, y - 5], [x0 + 6, y - 10], [x0 + 10, y - 4], [x0, y - 4]], d) + R(x0 - .5, y - 4, x1 - x0 + 1, 4, o.sole || '#17171a') + S('M' + (x0 + 3) + ' ' + (y - 2) + 'v2M' + (x0 + 8) + ' ' + (y - 2) + 'v2M' + (x0 + 13) + ' ' + (y - 2) + 'v2M' + (x0 + 18) + ' ' + (y - 2) + 'v2M' + (x1 - 4) + ' ' + (y - 2) + 'v2', 'rgba(255,255,255,.25)', .9) +
        R(lx, 178, rx - lx, 4.4, o.top || '#7a5a3c') + S('M' + n(lx + .5) + ' 183L' + (f[0][0]) + ' 197', HL, .8);
      if (o.puf) { for (i = 0; i < 3; i++) r.foot += S('M' + n(lx + .4 - i * .3) + ' ' + (183.5 + i * 5) + 'h' + n(rx - lx + i * .6 - .8), o.puf, 1) + S('M' + n(lx + .4 - i * .3) + ' ' + (184.7 + i * 5) + 'h' + n(rx - lx + i * .6 - .8), 'rgba(255,255,255,.6)', .7); r.foot += C(rx - 3.4, 180.2, 1.2, o.btn || GOLD); }
      else r.foot += S('M' + n(lx + 5) + ' 185l6 1.500M' + n(lx + 4.2) + ' 189l6 1.500M' + n(lx + 3.2) + ' 193l6 1.500', o.lace || '#e7cfa8', 1) + R(rx - 3, 174.5, 2, 4.5, o.top || '#7a5a3c');
      r.cl = [f, [[lx, 178], [rx, 178], [x1, 197], [f[0][0] - .5, 197]]]; return r;
    },
    cipele: function (s, o) {
      var f = s.foot, c = o.fill || '#2c2f30', x0 = f[3][0], x1 = f[2][0], y = f[2][1], r = {};
      r.foot = R(f[0][0] + 1, 193, x1 - f[0][0] - 2, 4, o.sock || '#3a3d44') + poly(f, c) + poly([[x0, y - 5], [x0 + 6, y - 10], [x0 + 11, y - 3.4], [x0, y - 3.4]], o.cap || 'rgba(255,255,255,.14)') + S('M' + (x0 + 6.5) + ' ' + (y - 9.5) + 'l4.500 6', o.dot || L, .9, ' stroke-dasharray=".9 1.1"') +
        R(x0 - .4, y - 3.4, x1 - x0 + .8, 3.4, o.sole || L) + R(x1 - 6, y - 3.4, 6.4, 3.4, DK) + (o.panel ? poly([[x0 + 12, y - 10.5], [x1, y - 10.5], [x1, y - 3.4], [x0 + 12, y - 3.4]], o.panel) : '') + S('M' + (f[0][0] + 3) + ' 198.500l5 1.500M' + (f[0][0] + 1.6) + ' 200.600l5 1.500', o.lace || W, .9) + S('M' + (x0 + .5) + ' ' + (y - 5.5) + 'L' + (f[0][0] + .4) + ' 196.500', HL, .8);
      r.cl = [f]; return r;
    },
    stikle: function (s, o, x) {
      var f = s.foot, c = o.fill || '#e23d3d', x0 = f[3][0] - 1.5, x1 = f[2][0] + .5, y = f[2][1] + 1, r = { nofoot: 1 }, hh = o.h || 9, hy = y - hh, E = ' stroke="#0b0b0c" stroke-width=".800" stroke-linejoin="round"', r0 = '';
      // stopalo podignuto na petu: prsti dole levo, peta gore desno; cipela ima tamnu ivicu da se oblik vidi na svakom krznu
      var shoe = 'M' + x0 + ' ' + y + 'l1.200-4.200 6.500-3.800 4.800 3.500L' + (x1 - 5) + ' ' + (hy + .5) + 'l5-4v6.500l-2 ' + (hh - 3) + 'h-2.600l.600-' + (hh - 4.500) + 'L' + (x0 + 13.500) + ' ' + y + 'z';
      if (o.boot) { var lx = s.lx(172) - 1.2, rx = s.rx(172) + 1.2; r0 = '<path d="M' + n(lx) + ' 172H' + n(rx) + 'L' + x1 + ' ' + (hy - 3) + 'v6.500l-2 ' + (hh - 3) + 'h-2.600l.600-' + (hh - 4.500) + 'L' + (x0 + 13.500) + ' ' + y + 'H' + x0 + 'l1.200-4.200 6-3.600z" fill="' + c + '"' + E + '/>' + R(lx, 172, rx - lx, 2.6, o.top || DK) + S('M' + n(lx + .9) + ' 175.500L' + (x0 + 7.500) + ' 198.500', 'rgba(255,255,255,.35)', .9) + S('M' + n(rx - 2.400) + ' 175.500L' + (x1 - 2.200) + ' ' + (hy - 2), o.zip || '#c9c9c4', 1) + S('M' + (x0 + 2) + ' ' + (y - 3.800) + 'l5.500-3', 'rgba(255,255,255,.4)', .9); }
      else r0 = poly([[f[0][0], 195], [f[2][0], 195], [x1 - .6, hy], [x1 - 5, hy + 1], [x0 + 12.500, y - 4.500], [x0 + 7.700, y - 8]], x.fur) + '<path d="' + shoe + '" fill="' + c + '"' + E + '/>' + S('M' + (x0 + 2) + ' ' + (y - 3.800) + 'l5.500-3.200', 'rgba(255,255,255,.55)', 1) +
        (o.strap ? S('M' + (f[0][0] + 1) + ' 197.600L' + (x1 - .800) + ' ' + (hy - 1.500), '#0b0b0c', 2.800) + S('M' + (f[0][0] + 1) + ' 197.600L' + (x1 - .800) + ' ' + (hy - 1.500), o.strap, 1.600) + C(f[0][0] + 3.500, 197.700, 1, o.buckle || GOLD) : '');
      r.foot = r0 + R(x1 - 4.300, y - 1.300, 3.400, 1.300, o.tip || '#0b0b0c');
      r.cl = [[[x0, y], [x0 + 1.2, y - 4.2], [x0 + 7.7, y - 8], [x0 + 12.5, y - 4.5], [x1 - 5, hy + .5], [x1, hy - 3.5], [x1, hy + 3], [x1 - 2, y], [x1 - 4.6, y], [x1 - 4, hy + 4.5], [x0 + 13.5, y]]]; return r;
    },
    torba: function (s, o) {
      var c = o.fill || INK, e = o.edge || '#0b0b0c', m = o.metal || GOLD, bx = s.hx - 7, r = {};
      r.over = S('M' + n(120 - s.tx(72) - 4) + ' 71L' + (bx + 12) + ' 121', o.strap || '#0b0b0c', 3.4) + S('M' + n(120 - s.tx(72) - 5.2) + ' 71L' + (bx + 10.8) + ' 121', 'rgba(255,255,255,.22)', .8) + R(bx + 8.5, 116, 6, 4.5, 'none', ' stroke="' + m + '" stroke-width="1.2"') +
        R(bx, 119.5, 24, 19, c, ' stroke="' + e + '" stroke-width="1.1"') + P('M' + bx + ' 119.500h24v6.500l-12 4 -12 -4z', o.flap || 'rgba(0,0,0,.3)') + S('M' + bx + ' 126l12 4 12 -4', o.pipe || 'rgba(255,255,255,.25)', .8) + ST('M' + (bx + 1.8) + ' 136.800h20.400', o.st || 'rgba(255,255,255,.4)') + R(bx + 9.8, 127.6, 4.4, 4.8, m) + R(bx + 11.2, 129, 1.6, 2, '#0b0b0c') + S('M' + (bx + .9) + ' 121v16', HL, .8);
      r.cu = 0; r.overClip = [[[bx, 119.5], [bx + 24, 119.5], [bx + 24, 138.5], [bx, 138.5]]]; return r;
    },
    ranac: function (s, o) {
      var c = o.fill || '#3a3d44', d = o.dark || '#1b1d1e', a = o.accent || L, r = {}, sx = s.z ? 45.500 : 40, bx = s.tx(90) - 6;
      r.back = '<rect x="' + n(bx) + '" y="59" width="' + n(120 - 2 * bx) + '" height="72" rx="8" fill="' + c + '"/><rect x="' + n(bx) + '" y="62" width="4.500" height="64" rx="2" fill="rgba(255,255,255,.18)"/>' + R(60, 62, 60 - bx - 2, 66, SHD) + '<rect x="50" y="55" width="20" height="6" rx="2" fill="' + d + '"/>' + R(bx + 5, 61.500, 110 - 2 * bx, 1.600, a);
      r.pre = sym('<path d="M' + sx + ' 70h7l-1 52h-7z" fill="' + d + '"/>' + S('M' + (sx + 1) + ' 72l-.900 48', 'rgba(255,255,255,.3)', .9) + ST('M' + (sx + 5.600) + ' 72l-.900 48', a) + R(sx - 1.6, 98, 9, 4, a) + R(sx - 1.6, 98, 9, 1.2, DK), '') + S('M' + (sx + 6) + ' 89H' + (114 - sx), d, 2.2) + R(56.500, 86.800, 7, 4.400, a) + R(58.500, 88, 3, 2, d);
      return r;
    },
    pojas: function (s, o) {
      var c = o.fill || INK, a = o.accent || L, y = 121, x0 = s.z ? 47 : 43, r = {};
      r.over = S('M' + n(s.tx(118) - .5) + ' 118.500L' + n(120.5 - s.tx(127)) + ' 127', o.strap || '#0b0b0c', 3.6) + S('M' + n(s.tx(118) - .5) + ' 117.300L' + n(120.5 - s.tx(127)) + ' 125.800', 'rgba(255,255,255,.2)', .7) + '<rect x="' + x0 + '" y="' + (y - 4) + '" width="26" height="13.500" rx="4" fill="' + c + '" stroke="#0b0b0c" stroke-width=".9" transform="rotate(8 ' + (x0 + 13) + ' ' + (y + 3) + ')"/>' +
        '<g transform="rotate(8 ' + (x0 + 13) + ' ' + (y + 3) + ')">' + S('M' + (x0 + 3) + ' ' + (y + .2) + 'h20', a, 1.4) + R(x0 + 20, y - 1.2, 2.2, 4.4, GOLD) + S('M' + (x0 + 2.5) + ' ' + (y - 2.6) + 'h21', 'rgba(255,255,255,.25)', .8) + R(x0 + 4, y + 3.4, 5, 3.4, a) + '</g>' + R(120.5 - s.tx(127) - 6, 123.6, 4.5, 5, '#c9c9c4');
      r.overClip = 0; return r;
    },
    ceger: function (s, o) {
      var c = o.fill || '#e7cfa8', d = o.dark || '#1b1d1e', m = o.metal || GOLD, x0 = s.ax - s.hw - 9, x1 = x0 + 26, r = {};
      r.pre = S('M' + n(s.tx(70) + 2) + ' 70.500L' + (x0 + 7) + ' 110', d, 2.2);
      r.over = S('M' + n(s.tx(70) + 7) + ' 70.500L' + (x1 - 7) + ' 110', d, 2.4) + S('M' + n(s.tx(70) + 6) + ' 70.500L' + (x1 - 8) + ' 110', 'rgba(255,255,255,.22)', .7) + R(x0, 109, 26, 29, c, ' stroke="' + d + '" stroke-width="1.100"') + R(x0, 109, 26, 5.5, d) + S('M' + x0 + ' 114.500h26', m, .9) + R(x0 + 13, 115, 13, 23, SHD) + ST('M' + (x0 + 1.8) + ' 136h22.400', 'rgba(255,255,255,.5)') + R(x0 + 8.500, 120.500, 9, 9, m) + S('M' + (x0 + 10.6) + ' 122.600l4.400 4.400M' + (x0 + 15.3) + ' 123.800v3.500h-3.500', d, 1.2) + S('M' + (x0 + .9) + ' 116v21', HL, .8);
      r.overClip = [[[x0, 109], [x1, 109], [x1, 138], [x0, 138]]]; return r;
    },
    rukavice: function (s, o) {
      var c = o.fill || '#3b2a22', cf = o.cuff || c, a = s.ax, h = s.hw, r = {};
      r.hand = poly([[a - h, 126.5], [a + h, 126.5], [a + h, 137.5], [a - h + 3, 141], [a - h, 137]], c) + poly([[a + h - .5, 129], [a + h + 2.4, 130.5], [a + h + 2, 135.5], [a + h - .5, 135]], c) + S('M' + n(a - h + .6) + ' 128v8.500', HL, .9) +
        (o.knit ? S('M' + n(a - h + 2.6) + ' 130v7.500M' + n(a) + ' 130v8.500M' + n(a + h - 2.6) + ' 130v6.500', o.knit, .9) : S('M' + n(a - h + 3) + ' 132.500v5M' + n(a + .3) + ' 132.500v5.500', DK, .8) + S('M' + n(a - h + 1.5) + ' 130h' + n(2 * h - 3), o.st || 'rgba(255,255,255,.3)', .7, ' stroke-dasharray="1.5 1.2"')) +
        poly([[a - h - .7, 120.5], [a + h + .7, 120.5], [a + h + .4, 127.5], [a - h - .4, 127.5]], cf) + (o.knit ? S('M' + n(a - h + 1.6) + ' 121.500v5M' + n(a - h + 4) + ' 121.500v5M' + n(a + h - 4) + ' 121.500v5M' + n(a + h - 1.6) + ' 121.500v5', DK, .7) : '') + (o.btn ? C(a + h - 2.2, 124, 1.1, o.btn) : '') + (o.band ? R(a - h - .7, 123, 2 * h + 1.4, 1.8, o.band) : '');
      return r;
    }
  };
  // sare premium linija: sve nase (strelica dole-desno, slovo U, limeta, zlato, grafit)
  var PAT = {
    mono: '<pattern id="ID" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="14" height="14" fill="#141416"/><path d="M2.6 2.6l4.800 4.800M8 3.200v4.800H3.200" fill="none" stroke="' + GOLD + '" stroke-width="1.3"/><rect x="10" y="10" width="2.2" height="2.2" fill="' + GOLD + '"/></pattern>',
    karo: '<pattern id="ID" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="#3b4144"/><rect width="7" height="18" fill="#272b2d"/><rect width="18" height="7" fill="#1d2022" opacity=".7"/><path d="M12.500 0v18M0 12.500h18" stroke="' + L + '" stroke-width="1.300"/><path d="M3.500 0v18M0 3.500h18" stroke="' + W + '" stroke-width=".600" opacity=".55"/></pattern>',
    romb: '<pattern id="ID" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#e9f1f5"/><path d="M5 1.200l3.800 3.800 -3.800 3.800 -3.800 -3.800z" fill="#ffffff"/><path d="M0 5l5 -5 5 5 -5 5z" fill="none" stroke="#7fcfea" stroke-width=".9"/><rect x="4.300" y="-.700" width="1.400" height="1.400" fill="' + GOLD + '"/><rect x="4.300" y="9.300" width="1.400" height="1.400" fill="' + GOLD + '"/></pattern>',
    trag: '<pattern id="ID" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><rect width="22" height="22" fill="#5a2ee0"/><rect y="11" width="22" height="11" fill="#4a22c4"/><path d="M3 3l6 6M10.500 3.500V10H4" fill="none" stroke="#ff5d8f" stroke-width="2.600"/><path d="M14 14l4 4M19 14.300v4.500h-4.500" fill="none" stroke="#ff9a3d" stroke-width="1.700"/><rect x="15.500" y="4" width="3" height="3" fill="' + L + '"/></pattern>'
  };
  // iste sare za plocicu od 72 px: krupnije i sa manje elemenata, da se odmah vidi koja je linija
  var PAT_T = {
    mono: '<pattern id="ID" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="26" height="26" fill="#141416"/><path d="M6 6l10 10M17.500 7.500v10h-10" fill="none" stroke="' + GOLD + '" stroke-width="2.800"/></pattern>',
    karo: '<pattern id="ID" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="30" height="30" fill="#3b4144"/><rect width="13" height="30" fill="#24282a"/><rect width="30" height="13" fill="#1d2022" opacity=".7"/><path d="M21.500 0v30M0 21.500h30" stroke="' + L + '" stroke-width="2.400"/></pattern>',
    romb: '<pattern id="ID" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#e9f1f5"/><path d="M8 2.500l5.500 5.500-5.500 5.500-5.500-5.500z" fill="#ffffff"/><path d="M0 8l8-8 8 8-8 8z" fill="none" stroke="#5fc4e6" stroke-width="1.500"/></pattern>',
    trag: '<pattern id="ID" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><rect width="30" height="30" fill="#5a2ee0"/><path d="M6 6l11 11M19 7.500v11.500H7.500" fill="none" stroke="#ff5d8f" stroke-width="3.600"/><rect x="21" y="21" width="5" height="5" fill="' + L + '"/></pattern>'
  };
  // premium linije: [naziv, boja efekta, mesta koja cine komplet]
  var LINES = { mono: ['MONO', GOLD, ['jkt', 'bot', 'shoe', 'bag']], karo: ['KARO', L, ['jkt', 'bot', 'shoe', 'bag']], romb: ['ROMB', '#7fe3ff', ['jkt', 'bot', 'shoe', 'glv']], trag: ['TRAG', '#ff5d8f', ['top', 'shoe', 'bag', 'glv']] };
  // komadi za telo: [id, mesto, naziv, cena, null, izvor, { g: kroj, o: boje, prem: premium, line: linija, only: 'z' samo zenska figura }]. Cena 0 = osnovni komad koji svi imaju.
  var BODY = [
    ['top_bela', 'top', 'Bela', 0, null, '', { g: 'majica', o: { print: K } }],
    ['top_crna', 'top', 'Crna', 50, null, '', { g: 'majica', o: { fill: INK, print: L, rib: '#3a3d44' } }],
    ['top_duks', 'top', 'Duks', 90, null, '', { g: 'duks', o: {} }],
    ['top_duks_crni', 'top', 'Tamni', 90, null, '', { g: 'duks', o: { fill: INK, trim: '#3a3d44', cord: L, tip: L } }],
    ['jkt_bomber', 'jkt', 'Bomber', 100, null, '', { g: 'bomber', o: { pocket: 1, stripe: L } }],
    ['jkt_bomber_crni', 'jkt', 'Crni', 120, null, '', { g: 'bomber', o: { fill: INK, trim: '#3a3d44', pocket: 1, patch: L } }],
    ['jkt_bomber_lime', 'jkt', 'Limeta', 150, null, '', { g: 'bomber', o: { fill: L, trim: INK, zip: INK, pocket: 1, ribc: 'rgba(255,255,255,.3)' } }],
    ['jkt_mono', 'jkt', 'Mono', 900, null, '', { g: 'bomber', o: { fill: '@mono', trim: GOLD, zip: GOLD, ribc: 'rgba(0,0,0,.35)', shine: 1 }, prem: 1, line: 'mono' }],
    ['bot_farmerke', 'bot', 'Farmerke', 0, null, '', { g: 'farmerke', o: {} }],
    ['bot_farmerke_crne', 'bot', 'Crne', 70, null, '', { g: 'farmerke', o: { fill: '#2b2e35', dark: '#17171a', hem: '#454952', st: '#8a8f99', btn: '#c9c9c4' } }],
    ['bot_trenerka', 'bot', 'Trenerka', 80, null, '', { g: 'trenerka', o: {} }],
    ['bot_zlatna', 'bot', 'Zlatna', 500, null, '', { g: 'trenerka', o: { fill: '#141416', line: GOLD, line2: '#fff3c4', cuff: GOLD, cord: GOLD, gloss: 1, shine: 1 }, prem: 1, line: 'mono' }],
    ['shoe_bele', 'shoe', 'Bele', 0, null, '', { g: 'patike', o: {} }],
    ['shoe_crne', 'shoe', 'Crne', 70, null, '', { g: 'patike', o: { fill: INK, sole: W, cap: 'rgba(255,255,255,.12)', lace: 'rgba(255,255,255,.5)', sock: '#3a3d44' } }],
    ['shoe_cizme', 'shoe', 'Čizme', 100, null, '', { g: 'cizme', o: {} }],
    ['shoe_zlatne', 'shoe', 'Zlatne', 600, null, '', { g: 'patike', o: { fill: '#141416', sole: GOLD, line: GOLD, cap: GOLD, lace: GOLD, sock: GOLD, shine: 1 }, prem: 1, line: 'mono' }],
    ['bag_crna', 'bag', 'Crna', 70, null, '', { g: 'torba', o: {} }],
    ['bag_lime', 'bag', 'Limeta', 90, null, '', { g: 'torba', o: { fill: L, flap: 'rgba(0,0,0,.16)', st: 'rgba(0,0,0,.4)', pipe: 'rgba(0,0,0,.3)' } }],
    ['bag_roze', 'bag', 'Roze', 90, null, '', { g: 'torba', o: { fill: '#ff5d8f', flap: 'rgba(0,0,0,.16)' } }],
    ['bag_mono', 'bag', 'Mono', 700, null, '', { g: 'torba', o: { fill: '@mono', edge: GOLD, flap: 'rgba(255,210,63,.3)', pipe: GOLD, st: GOLD, shine: 1 }, prem: 1, line: 'mono' }],
    ['top_kosulja', 'top', 'Košulja', 70, null, '', { g: 'kosulja', o: { stripe: 'rgba(60,100,170,.35)' } }],
    ['top_pruge', 'top', 'Pruge', 60, null, '', { g: 'majica', o: { fill: W, stripe: '#22386b', long: 1, rib: '#22386b' } }],
    ['top_rolka', 'top', 'Rolka', 80, null, '', { g: 'majica', o: { fill: '#b8482f', long: 1, neck: 'roll' } }],
    ['top_trag', 'top', 'Trag', 400, null, '', { g: 'duks', o: { fill: '@trag', trim: '#ff5d8f', cord: L, tip: L, mark: L, shine: 1 }, prem: 1, line: 'trag' }],
    ['top_krop', 'top', 'Krop', 60, null, '', { g: 'majica', o: { fill: '#ff5d8f', crop: 1, rib: '#d93b6e', print: W }, only: 'z' }],
    ['top_bluza', 'top', 'Bluza', 80, null, '', { g: 'kosulja', o: { fill: '#f6efe2', dark: '#c9b89a', bow: '#8f7bff' }, only: 'z' }],
    ['top_haljina', 'top', 'Haljina', 150, null, '', { g: 'haljina', o: { belt: '#17171a' }, only: 'z' }],
    ['top_gala', 'top', 'Gala', 700, null, '', { g: 'haljina', o: { fill: '@mono', trim: GOLD, len: 190, flare: 5, strap: 1, slit: 1, belt: GOLD, buckle: '#141416', hemline: GOLD, shine: 1 }, prem: 1, line: 'mono', only: 'z' }],
    ['jkt_teksas', 'jkt', 'Teksas', 120, null, '', { g: 'teksas', o: {} }],
    ['jkt_kozna', 'jkt', 'Kožna', 220, null, '', { g: 'kozna', o: {} }],
    ['jkt_karo', 'jkt', 'Karo', 800, null, '', { g: 'kaput', o: { fill: '@karo', dark: '#17191a', btn: L, belt: 1, shine: 1 }, prem: 1, line: 'karo' }],
    ['jkt_romb', 'jkt', 'Romb', 800, null, '', { g: 'puf', o: { fill: '@romb', dark: '#7fcfea', line: 'rgba(40,120,150,.45)', shine: 1 }, prem: 1, line: 'romb' }],
    ['bot_sorc', 'bot', 'Šorc', 60, null, '', { g: 'sorc', o: { pocket: 1 } }],
    ['bot_kargo', 'bot', 'Kargo', 100, null, '', { g: 'kargo', o: {} }],
    ['bot_karo', 'bot', 'Karo', 450, null, '', { g: 'pantalone', o: { fill: '@karo', dark: '#17191a', crease: L, btn: L, shine: 1 }, prem: 1, line: 'karo' }],
    ['bot_romb', 'bot', 'Romb', 450, null, '', { g: 'pantalone', o: { fill: '@romb', dark: '#7fcfea', cuff: '#7fcfea', crease: 'rgba(40,120,150,.4)', pipe: GOLD, snap: GOLD, btn: GOLD, shine: 1 }, prem: 1, line: 'romb' }],
    ['bot_suknja', 'bot', 'Suknja', 70, null, '', { g: 'suknja', o: {}, only: 'z' }],
    ['bot_mini', 'bot', 'Mini', 80, null, '', { g: 'suknja', o: { fill: '#3d6fb4', dark: '#2a5290', len: 156, flare: 3, denim: '#f0b25a' }, only: 'z' }],
    ['bot_plisir', 'bot', 'Plisir', 450, null, '', { g: 'suknja', o: { fill: '@karo', dark: '#17191a', pleat: 1, len: 166, flare: 10, hem: L, buckle: L, shine: 1 }, prem: 1, line: 'karo', only: 'z' }],
    ['bot_mono', 'bot', 'Mono', 500, null, '', { g: 'suknja', o: { fill: '@mono', dark: '#000', len: 160, flare: 5, hem: GOLD, band: GOLD, shine: 1 }, prem: 1, line: 'mono', only: 'z' }],
    ['shoe_visoke', 'shoe', 'Visoke', 80, null, '', { g: 'visoke', o: {} }],
    ['shoe_karo', 'shoe', 'Karo', 400, null, '', { g: 'cipele', o: { fill: '@karo', cap: '#17191a', sock: L, shine: 1 }, prem: 1, line: 'karo' }],
    ['shoe_romb', 'shoe', 'Romb', 400, null, '', { g: 'cizme', o: { fill: '@romb', dark: '#7fcfea', top: '#7fcfea', sole: '#3a5560', puf: 'rgba(40,120,150,.45)', shine: 1 }, prem: 1, line: 'romb' }],
    ['shoe_trag', 'shoe', 'Trag', 250, null, '', { g: 'visoke', o: { fill: '@trag', sole: W, line: '#ff5d8f', lace: L, patch: L, top: '#ff5d8f', shine: 1 }, prem: 1, line: 'trag' }],
    ['shoe_stikle', 'shoe', 'Štikle', 90, null, '', { g: 'stikle', o: {}, only: 'z' }],
    ['shoe_salonke', 'shoe', 'Salonke', 70, null, '', { g: 'stikle', o: { fill: INK, h: 6, strap: INK, tip: '#3a3d44' }, only: 'z' }],
    ['shoe_cizmice', 'shoe', 'Čizmice', 150, null, '', { g: 'stikle', o: { fill: '#5a3d2b', boot: 1, top: '#3b2a22' }, only: 'z' }],
    ['shoe_lak', 'shoe', 'Lak', 500, null, '', { g: 'stikle', o: { fill: GOLD, h: 11, strap: GOLD, buckle: '#141416', tip: '#141416', shine: 1 }, prem: 1, line: 'mono', only: 'z' }],
    ['bag_ranac', 'bag', 'Ranac', 110, null, '', { g: 'ranac', o: {} }],
    ['bag_pojas', 'bag', 'Pojas', 80, null, '', { g: 'pojas', o: {} }],
    ['bag_karo', 'bag', 'Karo', 450, null, '', { g: 'ceger', o: { fill: '@karo', metal: L, shine: 1 }, prem: 1, line: 'karo' }],
    ['bag_trag', 'bag', 'Trag', 250, null, '', { g: 'ranac', o: { fill: '@trag', dark: '#2a1670', accent: L }, prem: 1, line: 'trag' }],
    ['glv_kozne', 'glv', 'Kožne', 90, null, '', { g: 'rukavice', o: { btn: '#d9b25f' } }],
    ['glv_vunene', 'glv', 'Vunene', 60, null, '', { g: 'rukavice', o: { fill: '#b8482f', cuff: '#e7cfa8', knit: 'rgba(0,0,0,.25)' } }],
    ['glv_romb', 'glv', 'Romb', 350, null, '', { g: 'rukavice', o: { fill: '@romb', cuff: '#7fcfea', btn: GOLD }, prem: 1, line: 'romb' }],
    ['glv_trag', 'glv', 'Trag', 300, null, '', { g: 'rukavice', o: { fill: '@trag', cuff: '#ff5d8f', band: L }, prem: 1, line: 'trag' }]
  ];
  var POSE_ITEMS = [
    ['pose_stav', 'pose', 'Stav', 0, null, '', { pose: 'stav' }],
    ['pose_dzep', 'pose', 'Džep', 0, null, '', { pose: 'dzep' }],
    ['pose_sef', 'pose', 'Šef', 80, null, '', { pose: 'sef' }],
    ['pose_pozdrav', 'pose', 'Pozdrav', 150, null, '', { pose: 'pozdrav' }]
  ];
  // stav: uglovi u stepenima. lL/lR noge (plus = stopalo napolje), up = [pomeraj, nagib trupa], hd = nagib glave, aL/aR = [rame, lakat] (plus = od tela), hide = saka koja se ne vidi
  var POSES = {
    tile: { lL: 0, lR: 0, up: [0, 0], hd: 0, aL: [5, 0], aR: [5, 0] },
    stav: { lL: -1, lR: 6, up: [-1.5, -1.6], hd: 2.5, aL: [5, -5], aR: [9, -10] },
    dzep: { lL: 5, lR: -1, up: [1.5, 1.6], hd: -3, aL: [7, -6], aR: [13, -34], hide: 'R' },
    sef: { lL: 2, lR: 4, up: [0, 0], hd: -2, aL: [4, -97], aR: [4, -105], hide: 'LR' },
    pozdrav: { lL: -1, lR: 5, up: [-1, -1.5], hd: 4, aL: [6, -6], aR: [158, -22] }
  };
  var BASE = { top: 'top_bela', bot: 'bot_farmerke', shoe: 'shoe_bele', pose: 'pose_stav' };   // sta lik nosi kad nista nije izabrano
  BODY.concat(POSE_ITEMS).forEach(function (i) { ITEMS.push(i); BY[i[0]] = i; });
  AVP.forEach(function (a) { BY['av_' + a[0]] = ['av_' + a[0], 'av', a[1], 0, null, a[4].src, { av: a[0] }]; });   // premium lik se vodi kao osvojen komad 'av_<id>' (nije u ITEMS)
  function findAv(id) { var i; for (i = 0; i < AV.length; i++) if (AV[i][0] === id) return AV[i]; for (i = 0; i < AVP.length; i++) if (AVP[i][0] === id) return AVP[i]; return null; }
  function figHead(av, wear, g) {
    var a = findAv(av) || AV[0], an = AN[a[0]], l = layers(a[0], wear), sc = HSC[a[0]] || 1, eyes = '';
    var draw = a[3].replace(/<(circle|ellipse) cx="([\d.]+)" cy="([\d.]+)"[^>]*\/>/g, function (m, t, cx, cy) { if (Math.abs(+cy - an[0]) < 0.6 && (Math.abs(+cx - (32 - an[1])) < 0.6 || Math.abs(+cx - (32 + an[1])) < 0.6)) { eyes += m; return ''; } return m; });
    return piv([60, 64], '', '', 'f-hd', '<g transform="translate(28 2) translate(32 60) scale(' + sc + ') translate(-32 -60)">' + draw + piv([32, an[0]], '', '', 'f-ey', eyes) + l.over + '</g>');
  }
  // KOMPLET linije = po jedan komad te linije na svakom mestu iz LINES[linija][2]. Jedini izuzetak: haljina iste linije (top) vazi umesto donjeg dela.
  // Isto pravilo koristi i server (supabase-likovi.sql, lik koji se osvaja kompletom), samo sto server gleda sta korisnik IMA, a oreol sta lik NOSI.
  function lineHas(k, slot, ids, g) {
    for (var i = 0; i < ids.length; i++) { var it = BY[ids[i]]; if (!it || !it[6] || it[6].line !== k || (g && it[6].only && it[6].only !== g)) continue; if (it[1] === slot || (slot === 'bot' && it[6].g === 'haljina')) return true; }
    return false;
  }
  function lineFull(k, ids, g) { for (var i = 0; i < LINES[k][2].length; i++) if (!lineHas(k, LINES[k][2][i], ids, g)) return false; return true; }
  // koju liniju lik nosi celu, ili ''
  function setOf(wear, g) { var c = clean(wear), ids = [], k; for (k in c) ids.push(c[k]); g = g === 'z' ? 'z' : 'm'; for (k in LINES) if (lineFull(k, ids, g)) return k; return ''; }
  // napredak po linijama za spisak komada koje korisnik ima: { mono: { have: 3, need: 4, full: false, miss: ['bag'] }, ... }
  function setProgress(own) { var o = {}, k; for (k in LINES) { var miss = LINES[k][2].filter(function (s) { return !lineHas(k, s, own || []); }); o[k] = { have: LINES[k][2].length - miss.length, need: LINES[k][2].length, full: !miss.length, miss: miss }; } return o; }
  var ATTR = false;   // kartica za deljenje: stav se upisuje kao SVG transform (slika mora da izgleda isto i bez CSS-a)
  // zglob: sadrzaj se okrece oko tacke o. Tacka se namesta SVG pomerajem (translate), pa CSS transform uvek radi oko (0,0):
  // ne oslanjamo se na transform-origin / transform-box, koje pregledaci na SVG grupama ne tumace isto.
  // c1 = klasa stava i reakcija (t = stav), c2 = klasa pokreta u mirovanju
  function piv(o, c1, t, c2, x) {
    return '<g transform="translate(' + o[0] + ' ' + o[1] + ')"><g' + (c1 ? ' class="' + c1 + '"' : '') + (t ? (ATTR ? ' transform="' + t.replace(/deg|px/g, '').replace(/,/g, ' ') + '"' : ' style="transform:' + t + '"') : '') + '>' + (c2 ? '<g class="' + c2 + '">' : '') + '<g transform="translate(' + (-o[0]) + ' ' + (-o[1]) + ')">' + x + '</g>' + (c2 ? '</g>' : '') + '</g></g>';
  }
  // cela figura. g = 'm' ili 'z', wear = izbor po mestima, o = { cls, vb (isecak), w (sirina u px), still (plocica: bez stava i sjaja), pose (stav mimo izbora) }
  function fig(av, g, wear, o) {
    o = o || {}; if (av === 'gost' || !FUR[av]) av = 'lisica'; g = g === 'z' ? 'z' : 'm';
    var s = SHP[g], fur = FUR[av], c = clean(wear), k, defs = '', pats = {}, X = { leg: '', foot: '', hip: '', skirt: '', back: '', torso: '', jkt: '', pre: '', ua: '', fa: '', hand: '', over: '' }, cu = [], cl = [], worn = {}, nofoot = false;
    var pi = BY[c.pose], pn = o.pose || (o.still ? 'tile' : pi && pi[6] && pi[6].pose) || 'stav', ps = POSES[pn] || POSES.stav;
    var ctx = { fur: fur, g: g };
    ['bot', 'shoe', 'top', 'jkt', 'bag', 'glv'].forEach(function (slot) {
      var it = BY[c[slot]]; if (!it || !it[6] || !it[6].g || (it[6].only && it[6].only !== g)) it = BY[BASE[slot]];
      if (it) worn[slot] = it;
    });
    ['top', 'bot', 'shoe', 'jkt', 'bag', 'glv'].forEach(function (slot) {
      var it = worn[slot]; if (!it) return;
      var oo = {}, src = it[6].o || {}, v, r, nb = worn.top && worn.top[6].g === 'haljina' && g === 'z';
      if (slot === 'bot' && nb) return;
      for (k in src) { v = src[k]; if (typeof v === 'string' && v.charAt(0) === '@') { v = v.slice(1); if (!pats[v]) { pats[v] = 'up' + (++UID); defs += (o.still ? PAT_T : PAT)[v].replace('ID', pats[v]); } v = 'url(#' + pats[v] + ')'; } oo[k] = v; }
      r = GAR[it[6].g](s, oo, ctx); for (k in X) if (r[k]) X[k] += r[k];
      if (r.nofoot) nofoot = true;
      if (oo.shine && !o.still) { (r.cu || []).forEach(function (d) { cu.push('<path d="' + d + '"/>', '<path d="' + d + '" transform="translate(120 0) scale(-1 1)"/>'); }); (r.overClip || []).forEach(function (p) { cu.push(poly(p, '#000')); }); (r.preClip || []).forEach(function (p) { cu.push(poly(p, '#000')); });
        (r.cl || []).forEach(function (p) { var sk = r.skirt || r.legs; cl.push(poly(p, '#000', sk ? '' : ' transform="rotate(' + ps.lL + ' ' + s.H[0] + ' ' + s.H[1] + ')"'), poly(p, '#000', ' transform="translate(120 0) scale(-1 1)' + (sk ? '' : ' rotate(' + ps.lR + ' ' + s.H[0] + ' ' + s.H[1] + ')') + '"')); }); }
    });
    var sw = '';
    if (cu.length || cl.length) { var gid = 'ug' + (++UID); defs += '<linearGradient id="' + gid + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'; sw = gid; }
    var shine = function (list, y, h) { if (!list.length) return ''; var id = 'uc' + (++UID); defs += '<clipPath id="' + id + '">' + list.join('') + '</clipPath>'; return '<g clip-path="url(#' + id + ')"><rect class="f-sw" x="-44" y="' + y + '" width="26" height="' + h + '" fill="url(#' + sw + ')" transform="skewX(-18)"/></g>'; };
    var set = o.still ? '' : setOf(c, g), aura = '';
    if (set) { var ag = 'ua' + (++UID), ac = LINES[set][1]; defs += '<radialGradient id="' + ag + '"><stop offset="0" stop-color="' + ac + '" stop-opacity=".5"/><stop offset=".6" stop-color="' + ac + '" stop-opacity=".16"/><stop offset="1" stop-color="' + ac + '" stop-opacity="0"/></radialGradient>';
      aura = '<g class="f-au"><ellipse cx="60" cy="112" rx="66" ry="112" fill="url(#' + ag + ')"/>' + [[14, 40, 1], [104, 58, .8], [9, 150, .7], [110, 132, 1], [96, 10, .6], [22, 96, .5]].map(function (q, i) { return piv([q[0], q[1]], '', '', 'f-sp f-sp' + (i % 3), '<path d="M' + q[0] + ' ' + (q[1] - 6 * q[2]) + 'l' + (1.6 * q[2]) + ' ' + (4.4 * q[2]) + ' ' + (4.4 * q[2]) + ' ' + (1.6 * q[2]) + ' -' + (4.4 * q[2]) + ' ' + (1.6 * q[2]) + ' -' + (1.6 * q[2]) + ' ' + (4.4 * q[2]) + ' -' + (1.6 * q[2]) + ' -' + (4.4 * q[2]) + ' -' + (4.4 * q[2]) + ' -' + (1.6 * q[2]) + ' ' + (4.4 * q[2]) + ' -' + (1.6 * q[2]) + 'z" fill="' + ac + '"/>'); }).join('') + '</g>'; }
    var rimL = S('M' + (s.leg[0][0] + .5) + ' 134L' + (s.leg[3][0] + .5) + ' 196', 'rgba(255,255,255,.1)', .9);
    var leg = poly(s.leg, fur) + rimL + X.leg + (nofoot ? '' : poly(s.foot, fur)) + X.foot, legSh = poly(s.leg, SHD) + (nofoot ? '' : poly(s.foot, SHD));
    var arm = function (sd) {
      var p = ps['a' + sd], hide = (ps.hide || '').indexOf(sd) >= 0, sh = sd === 'R', a = s.ax, h = s.hw;
      var fore = C(a, 101, h, fur) + poly(s.fa, fur) + X.fa + S('M' + n(a + h - .2) + ' 100L' + n(a + h - 1.2) + ' 128', 'rgba(0,0,0,.3)', 1.1) + '<g' + (hide ? ' class="f-hh" style="opacity:0"' : '') + '>' + poly(s.hand, fur) + poly([[a + h - .8, 129], [a + h + 1.8, 130.5], [a + h + 1.5, 135], [a + h - .8, 134.5]], fur) + X.hand + (sh ? poly(s.hand, SHD) : '') + '</g>' + (hide ? '<g class="f-pk">' + R(a - h - .5, 126.5, 2 * h + 1, 2.4, DK) + '</g>' : '') + (sh ? poly(s.fa, SHD) : '');
      return piv(s.S, 'f-as f-as' + sd, 'rotate(' + p[0] + 'deg)', 'f-a' + sd, C(a, 76, h, fur) + poly(s.ua, fur) + S('M' + n(a - h + .5) + ' 76V102', 'rgba(255,255,255,.1)', .9) + X.ua + (sh ? poly(s.ua, SHD) : '') + piv(s.E, 'f-ae f-ae' + sd, 'rotate(' + p[1] + 'deg)', 'f-f' + sd, fore));
    };
    var l = layers(av, c), vb = o.vb || '0 -8 120 224', dim = vb.split(' '), w = o.w || 120, swL = shine(cl, 126, 90), swU = shine(cu, 56, 120), aL = arm('L'), aR = arm('R');
    return '<svg class="fig p-' + pn + ' g-' + g + (set ? ' set s-' + set : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="' + vb + '" width="' + w + '" height="' + Math.round(w * dim[3] / dim[2]) + '" role="img" aria-label="Tvoj lik">' + (defs ? '<defs>' + defs + '</defs>' : '') +
      (l.bg ? '<svg x="' + dim[0] + '" y="' + dim[1] + '" width="' + dim[2] + '" height="' + dim[3] + '" viewBox="0 0 64 64" preserveAspectRatio="xMidYMid slice">' + l.bg + '</svg>' : '') + aura +
      (o.part === 'up' ? '' : '<ellipse class="f-shd" cx="60" cy="209" rx="36" ry="4.5" fill="rgba(0,0,0,.4)"/>') + piv([60, 208], 'f-all', '', '', (o.part === 'up' ? '' : '<g class="f-lg">' +
      mir(piv(s.H, 'f-lR', 'rotate(' + ps.lR + 'deg)', '', leg + legSh)) + piv(s.H, 'f-lL', 'rotate(' + ps.lL + 'deg)', '', leg) + X.hip + X.skirt + swL + '</g>') + (o.part === 'low' ? '' :
      piv([60, 134], 'f-pu', 'translate(' + ps.up[0] + 'px,0) rotate(' + ps.up[1] + 'deg)', 'f-up', X.back + R(52, 56, 16, 16, fur) + R(60, 56, 8, 16, SHD) + sym(P(s.half(60), fur), P(s.half(60), SHD)) + R(52, 64, 16, 7, 'rgba(0,0,0,.2)') + X.torso + X.jkt + X.pre +
      aL + mir(aR) + X.over + swU + (o.part ? '' : piv([60, 66], 'f-ph', 'rotate(' + ps.hd + 'deg)', '', figHead(av, c, g)))))) + '</svg>';
  }
  // kartica lika za deljenje (9:16, npr. prica na Instagramu): jedan samostalan SVG bez spoljnih fontova i bez CSS-a.
  // d = { av, fig ('m'/'z'), wear, nick, title (zvanje), big (veliki broj, npr. '12 400 RSD'), small (natpis uz broj, npr. 'USTEDA'), url, w (sirina u px, podrazumevano 1080) }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function card(d) {
    d = d || {}; var c = clean(d.wear), g = d.fig === 'z' ? 'z' : 'm', w = d.w || 1080, id = 'uk' + (++UID), F = ' font-family="\'Arial Black\',\'Helvetica Neue\',Helvetica,Arial,sans-serif" font-weight="900"', F2 = ' font-family="\'Helvetica Neue\',Helvetica,Arial,sans-serif" font-weight="700"';
    var bg = c.bg ? BY[c.bg][4](AN[d.av] || AN.lisica) : '', look = {}, k, set = setOf(c, g), ac = set ? LINES[set][1] : L; for (k in c) if (k !== 'bg') look[k] = c[k];
    ATTR = true; var f; try { f = fig(d.av, g, look, { w: 222, cls: 'card' }); } finally { ATTR = false; }
    f = f.replace('<svg class=', '<svg x="69" y="58" overflow="visible" class=').replace(/<rect class="f-sw"[^>]*\/>/g, '');
    // tekst nikad ne izlazi iz margina (24..336): velicina se smanjuje po proceni sirine, a textLength zakljucava sirinu bez obzira na font uredjaja
    var tx = function (s, x, y, size, ls, heavy, fill, end, op) {
      var raw = String(s), len = raw.length, k = heavy ? .8 : .68, est = len * (size * k + ls), fit = '';
      if (est > 312) { size = Math.floor(size * 312 / est * 10) / 10; est = 312; }
      if (len * (size * 1.05 + ls) > 312) fit = ' textLength="' + Math.round(est) + '" lengthAdjust="spacingAndGlyphs"';
      return '<text x="' + x + '" y="' + y + '"' + (end ? ' text-anchor="end"' : '') + ' font-size="' + size + '"' + (ls ? ' letter-spacing="' + ls + '"' : '') + ' fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : '') + fit + (heavy ? F : F2) + '>' + esc(raw) + '</text>';
    };
    var nickS = String(d.nick || 'Lovac').slice(0, 20).toUpperCase(), nick = esc(nickS), bigS = String(d.big == null ? '' : d.big).slice(0, 14), ns = nickS.length > 15 ? 20 : nickS.length > 11 ? 25 : 30, bs = bigS.length > 11 ? 32 : bigS.length > 8 ? 38 : 42;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640" width="' + w + '" height="' + Math.round(w * 16 / 9) + '" role="img" aria-label="ULOV kartica: ' + nick + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0b0c" stop-opacity="0"/><stop offset=".55" stop-color="#0b0b0c" stop-opacity=".88"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient><linearGradient id="' + id + 't" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0b0c" stop-opacity=".8"/><stop offset="1" stop-color="#0b0b0c" stop-opacity="0"/></linearGradient></defs>' +
      (bg ? '<svg width="360" height="640" viewBox="0 0 64 64" preserveAspectRatio="xMidYMid slice">' + bg + '</svg>' : '<rect width="360" height="640" fill="#141716"/><path d="M-40 420L400 150v120L-40 540z" fill="#1d2221"/><path d="M-40 250L400-20v40L-40 290z" fill="' + L + '" opacity=".9"/><path d="M-40 304L400 34v8L-40 312z" fill="' + L + '" opacity=".35"/><path d="M0 80h360M0 160h360M0 240h360M0 320h360M0 400h360M90 0v640M180 0v640M270 0v640" stroke="rgba(255,255,255,.035)" stroke-width="1"/>') +
      '<rect width="360" height="120" fill="url(#' + id + 't)"/><rect y="350" width="360" height="290" fill="url(#' + id + ')"/>' +
      '<rect x="24" y="24" width="34" height="34" fill="' + L + '"/><path d="M33 33l15 15M49.500 35.500V49.500H35.500" fill="none" stroke="' + K + '" stroke-width="5"/><path d="M70 24v28h17V24M99 24v28h17M127 27h17v25h-17zM155 24l9.500 26 9.500-26" fill="none" stroke="' + W + '" stroke-width="6.500" stroke-linejoin="miter" stroke-miterlimit="2"/>' +
      '<text x="336" y="46" text-anchor="end" font-size="9.500" letter-spacing="2" fill="' + W + '" opacity=".8"' + F2 + '>LOVAC NA SNIŽENJA</text>' + f +
      '<rect x="24" y="480" width="44" height="5" fill="' + ac + '"/>' + (set ? '<text x="76" y="485.500" font-size="9.500" letter-spacing="2" fill="' + ac + '"' + F2 + '>KOMPLET ' + LINES[set][0] + '</text>' : '') +
      tx(nickS, 24, 494 + ns * .8, ns, 0, 1, W) + (d.title ? tx(String(d.title).slice(0, 34).toUpperCase(), 24, 540, 11, 2.5, 0, L) : '') +
      (bigS ? (d.small ? tx(String(d.small).slice(0, 30).toUpperCase(), 24, 562, 10, 2.5, 0, W, 0, .8) : '') + tx(bigS, 24, d.small ? 596 : 590, bs, 0, 1, L) : '') +
      '<rect x="24" y="606" width="312" height="1" fill="rgba(255,255,255,.25)"/><text x="24" y="624" font-size="10.500" letter-spacing="1.500" fill="' + W + '" opacity=".85"' + F2 + '>' + esc(d.url || 'adfiness.github.io/ulov') + '</text><text x="336" y="624" text-anchor="end" font-size="10.500" letter-spacing="1.500" fill="' + L + '"' + F2 + '>NAĐI SVOJ ULOV ↘</text></svg>';
  }
  // isecak figure za plocicu u garderobi: vidi se deo tela na kom je komad
  var CROP = { top: '20 54 80 80', jkt: '20 54 80 80', bot: '20 128 80 80', shoe: '30 152 60 60', bag: '14 92 62 62', glv: '6 100 46 46', pose: '-2 12 124 124' };
  function tile(av, g, id) {
    var it = BY[id], w = {}; if (!it) return ''; w[it[1]] = id; if (!it[6]) return svg(av, 72, w);
    if (it[6].av) return svg(it[6].av, 72);
    if (it[6].only) g = it[6].only;
    if (it[6].pose) return fig(av, g, w, { vb: CROP.pose, cls: 'st', pose: it[6].pose, w: 72 });
    var gr = it[6].g, cr = it[6].crop || (gr === 'kaput' ? '8 58 104 104' : gr === 'ceger' ? (g === 'z' ? '12 82 62 62' : '2 82 62 62') : gr === 'haljina' ? '10 62 100 100' : gr === 'ranac' ? '20 54 80 80' : CROP[it[1]]);
    if (it[1] === 'glv' && g === 'z') cr = '14 100 46 46';
    if (it[1] === 'shoe') { var tall = gr === 'cizme' || gr === 'visoke' || (gr === 'stikle' && it[6].o.boot); cr = g === 'z' ? (tall ? '27 169 41 41' : '32 180 29 29') : (tall ? '24 171 40 40' : '27 177 34 34'); }
    // plocica crta samo deo tela koji se vidi u isecku (bez glave; gornji ili donji deo): manje cvorova, brzi skrol
    return fig(av, g, w, { vb: cr, cls: 'st', still: 1, w: 72, part: it[1] === 'bot' || it[1] === 'shoe' ? 'low' : gr === 'kaput' || gr === 'haljina' ? 'all' : 'up' });
  }
  function clean(w) { var o = {}; if (w && typeof w === 'object') SLOTS.forEach(function (s) { var id = w[s[0]]; if (typeof id === 'string' && BY[id] && BY[id][1] === s[0]) o[s[0]] = id; }); return o; }
  // slojevi za avatar: pozadina ide ispod zivotinje, ostalo preko
  function layers(av, w) {
    var a = AN[av] || AN.lisica, c = clean(w), over = '';
    ['neck', 'eye', 'hat', 'bdg'].forEach(function (s) { if (c[s] && BY[c[s]][4]) over += BY[c[s]][4](a); });
    return { bg: c.bg ? BY[c.bg][4](a) : '', over: over };
  }
  root.ULOV_WEAR = { SLOTS: SLOTS, ITEMS: ITEMS, EARN: EARN, BY: BY, AV: AV, AVP: AVP, GUEST: GUEST, RAR: RAR, LINES: LINES, POSES: POSES, clean: clean, layers: layers, rarity: rarity, source: source, zoneItem: zoneItem, svg: svg, fig: fig, tile: tile, card: card, setOf: setOf, setProgress: setProgress, BODY: BODY, BASE: BASE, HEADSLOTS: HEADSLOTS, free: function (id) { var i = BY[id]; return !!(i && i[6] && i[3] === 0 && !i[5]); } };
})(typeof window !== 'undefined' ? window : globalThis);
