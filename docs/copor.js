/* ULOV · čopor (grupa od 2 do 5 članova) i sezone. Poseban fajl: app.js ga zove preko window.ULOV_PACK.
   Server: funkcije pack_get, pack_create, pack_join, pack_leave, pack_touch, pack_top, season_claim (supabase-copor.sql).
   Dok funkcije ne postoje u bazi, ekran to kaže i ništa ne puca. */
(function (root) {
  var ST = { data: undefined, at: 0, busy: false, off: false, top: null, topAt: 0, code: '', season: null, seasonAt: 0, msg: '', peek: null, peekFor: '' };
  try { ST.code = String(localStorage.getItem('ulov.inv') || '').slice(0, 6); } catch (e0) {}
  var MISSING = /could not find|does not exist|schema cache|PGRST202|42883/i;
  var SEASONS = [
    { id: 'zima', name: 'ZIMSKA SEZONA', from: [12, 10], to: [2, 20], items: [['hat_zima', 5], ['bg_zima', 12]] },
    { id: 'prolece', name: 'PROLEĆNA SEZONA', from: [3, 10], to: [5, 10], items: [['neck_cvet', 5], ['bg_cvet', 12]] },
    { id: 'leto', name: 'LETNJA SEZONA', from: [6, 15], to: [8, 25], items: [['eye_leto', 5], ['bg_leto', 12]] },
    { id: 'jesen', name: 'JESENJA SEZONA', from: [9, 10], to: [11, 30], items: [['hat_jesen', 5], ['bg_jesen', 12]] }
  ];
  function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
  function seasonNow(now) {
    var d = now || new Date(), v = md(d), i, s, a, b;
    for (i = 0; i < SEASONS.length; i++) {
      s = SEASONS[i]; a = s.from[0] * 100 + s.from[1]; b = s.to[0] * 100 + s.to[1];
      if (a <= b ? (v >= a && v <= b) : (v >= a || v <= b)) {
        var end = new Date(d.getFullYear() + (a > b && v >= a ? 1 : 0), s.to[0] - 1, s.to[1], 23, 59, 59);
        return { s: s, left: Math.max(0, Math.ceil((end - d) / 864e5)) };
      }
    }
    return null;
  }
  // dani dolaska u sezoni: sa servera kad postoji, inace brojimo na uredjaju
  function localDays(id) {
    var o = {}; try { o = JSON.parse(localStorage.getItem('ulov.sdays') || '{}') || {}; } catch (e) {}
    var d = new Date(), key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (!o[id]) o = {}; if (!o[id]) o[id] = [];
    if (o[id].indexOf(key) < 0) { o[id].push(key); if (o[id].length > 120) o[id].shift(); try { localStorage.setItem('ulov.sdays', JSON.stringify(o)); } catch (e2) {} }
    return o[id].length;
  }
  function err(r) { return r && r.error ? ((r.error.message || '') + ' ' + (r.error.code || '')) : ''; }
  function human(m) {
    if (/vec si u coporu/.test(m)) return 'Već si u čoporu.';
    if (/ne postoji copor/.test(m)) return 'Ne postoji čopor sa tim kodom.';
    if (/copor je pun/.test(m)) return 'Taj čopor je pun (5 članova).';
    if (/bar 2 znaka/.test(m)) return 'Ime čopora mora da ima bar 2 znaka.';
    return 'Nije uspelo. Proveri vezu pa probaj ponovo.';
  }
  function wishIds(c) { return (c.savedIds || []).slice(0, 30); }
  function take(c, r) { var d = r && r.data; if (Array.isArray(d)) d = d[0]; ST.data = d && d.code ? d : null; ST.at = Date.now(); ST.off = false; }
  // dolazak: belezi dan i moje zelje, vraca stanje copora; zove se najvise jednom u 5 minuta
  function touch(c, force) {
    if (!c.sb || !c.user || ST.busy || (!force && Date.now() - ST.at < 300000)) return;
    ST.at = Date.now();
    c.sb.rpc('pack_touch', { p_wish: wishIds(c) }).then(function (r) {
      var m = err(r); if (m) { if (MISSING.test(m)) { ST.off = true; ST.data = null; } else if (ST.data === undefined) ST.data = null; }
      else take(c, r);
      if (location.hash === '#pack' || location.hash === '#game') c.rerender();
    }, function () { if (ST.data === undefined) ST.data = null; });
    if (!ST.season || Date.now() - ST.seasonAt > 600000) { ST.seasonAt = Date.now(); c.sb.rpc('season_claim').then(function (r) {
      var d = r && !r.error && r.data; if (Array.isArray(d)) d = d[0]; if (!d || typeof d !== 'object') return; ST.season = d;
      if (d.items && d.items.length && c.reward) c.reward(d.items, 'SEZONSKI KOMAD'); if (location.hash === '#game' || location.hash === '#pack') c.rerender();
    }, function () {}); }
  }
  function loadTop(c) {
    if (!c.sb || Date.now() - ST.topAt < 120000) return; ST.topAt = Date.now();
    c.sb.rpc('pack_top').then(function (r) { var d = r && !r.error && r.data; ST.top = Array.isArray(d) ? d : []; if (location.hash === '#pack') c.rerender(); }, function () { ST.top = []; });
  }
  function seasonHtml(c) {
    var sn = seasonNow(); if (!sn) return '';
    var days = ST.season && ST.season.season === sn.s.id ? (ST.season.days || 0) : localDays(sn.s.id), WR = c.WR;
    var tiers = sn.s.items.map(function (it) {
      var item = WR && WR.BY[it[0]], got = c.owns && c.owns(it[0]), k = Math.min(1, days / it[1]);
      return '<div class="pk-tier' + (got ? ' got' : '') + '"><span class="pk-tv">' + (item && WR.tile ? WR.tile(c.av, c.fig, it[0]) : '<i class="pk-q">?</i>') + '</span><div><small>' + it[1] + ' DANA</small><b>' + c.esc(item ? item[2] : 'Komad') + '</b><span class="ometer"><i style="width:' + Math.round(k * 100) + '%"></i></span><em>' + (got ? 'OSVOJENO' : Math.min(days, it[1]) + ' / ' + it[1]) + '</em></div></div>';
    }).join('');
    return '<div class="grp">' + sn.s.name + ' · još ' + sn.left + (sn.left === 1 ? ' dan' : ' dana') + '</div><div class="pk-season">' + tiers + '</div><p class="mute pk-p">' + (c.guest ? 'Dani se broje i sada. Komad ulazi u garderobu kad napraviš nalog; posle sezone ne može ni da se kupi ni da se osvoji.' : 'Svaki dan kad dođeš u sezoni se broji. Ovi komadi ne mogu da se kupe, a posle sezone ni da se osvoje.') + '</p>';
  }
  function clan(n) { var m = n % 100, k = n % 10; return k === 1 && m !== 11 ? ' član' : k >= 2 && k <= 4 && (m < 12 || m > 14) ? ' člana' : ' članova'; }
  function hubHtml(c) {
    var d = ST.data, sub = c.guest ? 'grupa od 2 do 5 članova: zajednički niz i želje' : ST.off ? 'još nije uključen na serveru' : d ? 'danas ' + d.members.filter(function (m) { return m.today; }).length + ' od ' + d.members.length + ' · niz ' + d.streak + (d.streak === 1 ? ' dan' : ' dana') + (function () { var x = d.members.filter(function (m) { return !m.today && !m.me; })[0]; return x ? ' · podseti: ' + c.esc(x.nick) : ' · svi su tu'; })() : 'napravi ga ili uđi kodom: zajednički niz i zajedničke želje';
    return seasonHtml(c) + '<a class="row pk-link" href="#pack"><div>' + (d ? c.esc(d.name) : 'Moj čopor') + '<small>' + sub + '</small></div><span class="pill">' + (d ? 'OTVORI' : 'POGLEDAJ') + '</span></a>';
  }
  function member(c, m) {
    return '<div class="pk-m' + (m.me ? ' mine' : '') + '"><span class="pk-f">' + (c.WR && c.WR.fig ? c.WR.fig(m.avatar, m.fig, m.wear, { cls: 'st', still: 1, w: 96 }) : c.avatar(m.avatar, 64, m.wear)) + '</span><b>' + c.esc(m.nick) + '</b><small>nivo ' + m.level + ' · ' + c.rsd(m.best) + '</small>' + (m.today || m.me ? '<em class="' + (m.today ? 'on' : '') + '">' + (m.today ? 'DANAS TU' : 'NIJE DANAS') + '</em>' : '<button class="pk-rem" data-act="pkremind" data-id="' + c.esc(m.nick) + '" aria-label="Podseti člana ' + c.esc(m.nick) + ' da dođe danas">PODSETI</button>') + '</div>';
  }
  function screen(c) {
    var h = c.top('MOJ ČOPOR', 'tvoja grupa: zajednički niz, bodovi i želje', 'game'), inv = inviteHtml(c);
    if (c.guest) return h + (inv || '<div class="pk-empty"><b>GRUPA OD 2 DO 5</b><p>Napravi čopor sa partnerom ili društvom. Niz raste svaki dan kad dođu bar dva člana, bodovi se sabiraju, a liste želja vidite jedni drugima. Za čopor treba nalog.</p><a class="cta" href="#account">NAPRAVI NALOG</a></div>') + topHtml(c);
    touch(c); loadTop(c);
    if (ST.off) return h + '<div class="row warn"><div>Čopor još nije uključen na serveru<small>pojaviće se čim se baza dopuni</small></div></div>' + topHtml(c);
    if (ST.data === undefined) return h + '<div class="row"><div>Učitavam…<small>treba internet veza</small></div></div>';
    var d = ST.data, msg = ST.msg ? '<div class="row warn" role="status"><div>' + c.esc(ST.msg) + '</div></div>' : '';
    if (!d) {
      return h + msg + inv + '<div class="cols pk"><div><div class="grp" style="margin-top:0">NAPRAVI ČOPOR</div><input id="pkname" class="fld" maxlength="20" placeholder="ime čopora" aria-label="Ime čopora" autocomplete="off"><button class="cta' + (ST.busy ? ' busy' : '') + '" data-act="pkcreate">' + (ST.busy ? 'SAMO TREN…' : 'NAPRAVI') + '</button><p class="mute pk-p">Dobijaš kod od šest znakova koji šalješ onima koje zoveš. Najviše pet članova.</p></div>' +
        '<div><div class="grp" style="margin-top:0">UĐI KODOM</div><input id="pkcode" class="fld" maxlength="6" placeholder="kod, npr. K7M2QX" aria-label="Kod čopora" autocomplete="off" autocapitalize="characters" value="' + c.esc(ST.code) + '"><button class="cta' + (ST.busy ? ' busy' : '') + '" data-act="pkjoin">' + (ST.busy ? 'SAMO TREN…' : 'UĐI') + '</button><p class="mute pk-p">Kod ti šalje neko ko je već u čoporu.</p></div></div>' + topHtml(c);
    }
    var seats = ''; for (var i = d.members.length; i < 5; i++) seats += '<button class="pk-m free" data-act="pkshare"><span class="pk-f"><i>+</i></span><b>Slobodno</b><small>pozovi kodom</small><em>POZOVI</em></button>';
    var mine = {}, wish = [], gone = 0;
    d.members.forEach(function (m) { (m.wish || []).forEach(function (id) { var it = c.liveById(id); if (!it) { gone++; return; } if (!mine[id]) { mine[id] = { it: it, who: [] }; wish.push(mine[id]); } mine[id].who.push(m.me ? 'ti' : m.nick); }); });
    wish.sort(function (a, b) { return b.who.length - a.who.length || (b.it.off || 0) - (a.it.off || 0); });
    h += msg + '<div class="pk-head"><div class="pk-hn"><small>TVOJ ČOPOR</small><b>' + c.esc(d.name) + '</b></div><div class="pk-code"><small>KOD ZA POZIV</small><b>' + c.esc(d.code) + '</b></div><button class="btn on" data-act="pkshare">POZOVI</button></div>' +
      '<div class="sum3"><div><small>ČLANOVA</small><b>' + d.members.length + '<em> / 5</em></b></div><div class="' + (d.streak ? 'on' : '') + '"><small>NIZ DANA</small><b>' + d.streak + '</b></div><div><small>BODOVI</small><b>' + c.rsd(d.total) + '</b></div></div>' +
      '<p class="mute pk-p">Niz raste svaki dan kad dođu bar dva člana. Danas: ' + d.members.filter(function (m) { return m.today; }).length + ' od ' + d.members.length + '.</p>' +
      '<div class="grp">ČLANOVI</div><div class="pk-ms">' + d.members.map(function (m) { return member(c, m); }).join('') + seats + '</div>' +
      '<div class="grp">ŽELJE ČOPORA</div>' + (wish.length ? '<div class="list">' + wish.slice(0, 20).map(function (w) {
        return '<a class="row" href="#i-' + encodeURIComponent(w.it.id) + '"><div style="min-width:0;flex:1"><span class="clip">' + c.esc(w.it.name) + '</span><small>' + c.rsd(w.it.price) + ' RSD' + (w.it.off ? ' · −' + w.it.off + '%' : '') + ' · želi: ' + c.esc(w.who.join(', ')) + '</small></div><span class="pill">VIDI</span></a>';
      }).join('') + '</div>' : '<div class="row"><div>Još nema želja<small>sve što članovi sačuvaju srcem pojavi se ovde</small></div></div>') +
      (gone ? '<p class="mute pk-p">Još ' + gone + ' sa lista nije u ponudi koju gledaš ili više nije na sniženju.</p>' : '') +
      topHtml(c) + '<div class="grp">IZLAZAK</div><div class="row"><div>Napusti čopor<small>' + (ST.leave ? 'tvoje želje i dolasci se brišu iz čopora' : 'možeš kasnije da uđeš u drugi ili napraviš svoj') + '</small></div><button class="btn sm' + (ST.leave ? ' danger' : '') + '" data-act="pkleave">' + (ST.leave ? 'POTVRDI' : 'NAPUSTI') + '</button></div>';
    return h;
  }
  // poziv: ko dodje linkom vidi u koji copor ulazi (ime i broj clanova), pre forme i pre naloga
  function peek(c) {
    if (!ST.code || ST.peekFor === ST.code) return; ST.peekFor = ST.code; ST.peek = null;
    var go = function (sb) { if (!sb) return; sb.rpc('pack_peek', { p_code: ST.code }).then(function (r) { var d = r && !r.error && r.data; if (Array.isArray(d)) d = d[0]; ST.peek = d && d.name ? d : false; if (location.hash === '#pack') c.rerender(); }, function () { ST.peek = false; }); };
    if (c.sb) go(c.sb); else if (c.loadSb) c.loadSb().then(go, function () {});
  }
  function inviteHtml(c) {
    if (!ST.code || ST.data) return ''; peek(c);
    var p = ST.peek, full = p && p.n >= 5;
    return '<div class="pk-inv"><small>POZVAN SI U ČOPOR</small><b>' + (p ? c.esc(p.name) : 'KOD ' + c.esc(ST.code)) + '</b><p>' + (p ? p.n + (p.n === 1 ? ' član' : p.n < 5 ? ' člana' : ' članova') + (full ? ' · čopor je pun' : ' · ima mesta za tebe') : p === false ? 'Kod trenutno ne možemo da proverimo.' : 'Proveravam kod…') + '</p>' +
      (c.guest ? '<a class="cta" href="#account">NAPRAVI NALOG I UĐI</a>' : '<button class="cta' + (ST.busy ? ' busy' : '') + '" data-act="pkjoin"' + (full ? ' disabled' : '') + '>' + (ST.busy ? 'SAMO TREN…' : 'UĐI U ČOPOR') + '</button>') +
      '<button class="btn" data-act="pkskip">NE SADA</button></div>';
  }
  function topHtml(c) {
    var t = ST.top; if (!t || !t.length) return '';
    return '<div class="grp">ČOPORI NA VRHU</div><div class="list">' + t.slice(0, 5).map(function (p, i) { return '<div class="row pk-top"><span class="bn">' + (i + 1) + '</span><div style="min-width:0;flex:1"><span class="clip">' + c.esc(p.name) + '</span><small>' + p.n + clan(p.n) + ' · niz ' + p.streak + '</small></div><b>' + c.rsd(p.total) + '</b></div>'; }).join('') + '</div>';
  }
  function run(c, name, args) {
    if (ST.busy || !c.sb || !c.user) return; ST.busy = true; ST.msg = ''; c.rerender();
    c.sb.rpc(name, args).then(function (r) {
      ST.busy = false; var m = err(r);
      if (m) { if (MISSING.test(m)) ST.off = true; else ST.msg = human(m); }
      else if (name === 'pack_leave') { ST.data = null; ST.leave = false; c.toast('Napustio si čopor'); }
      else { take(c, r); ST.code = ''; try { localStorage.removeItem('ulov.inv'); } catch (e3) {} c.toast(name === 'pack_create' ? 'Čopor je napravljen' : 'Ušao si u čopor'); touch(c, true); }
      c.rerender();
    }, function () { ST.busy = false; ST.msg = 'Nema veze sa serverom.'; c.rerender(); });
  }
  function act(a, id, c) {
    if (a === 'pkcreate') { var n = document.getElementById('pkname'); run(c, 'pack_create', { p_name: n ? n.value : '' }); return true; }
    if (a === 'pkjoin') { var k = document.getElementById('pkcode'); if (k && k.value.trim()) ST.code = k.value.trim().toUpperCase(); run(c, 'pack_join', { p_code: ST.code }); return true; }
    if (a === 'pkskip') { ST.code = ''; ST.peek = null; ST.peekFor = ''; try { localStorage.removeItem('ulov.inv'); } catch (e) {} c.rerender(); return true; }
    if (a === 'pkleave') { if (!ST.leave) { ST.leave = true; c.rerender(); return true; } run(c, 'pack_leave', {}); return true; }
    if (a === 'pkremind') {
      var dd = ST.data; if (!dd) return true;
      var ru = location.origin + location.pathname, rt = (id ? id + ', f' : 'F') + 'ališ danas za naš niz' + (dd.streak > 1 ? ' od ' + dd.streak : '') + ' u čoporu ' + dd.name + ' na ULOV-u.';
      if (navigator.share) navigator.share({ title: 'ULOV · čopor', text: rt, url: ru }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(rt + ' ' + ru).then(function () { c.toast('Poruka je kopirana, pošalji je'); }, function () { c.toast('Javi članu da dođe danas'); });
      else c.toast('Javi članu da dođe danas');
      return true;
    }
    if (a === 'pkshare') {
      var d = ST.data; if (!d) return true;
      var url = location.origin + location.pathname + '#p=' + d.code, text = 'Uđi u moj čopor na ULOV-u: ' + d.name + ' (kod ' + d.code + ')';
      if (navigator.share) navigator.share({ title: 'ULOV · čopor', text: text, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { c.toast('Poziv je kopiran'); }, function () { c.toast('Kod: ' + d.code); });
      else c.toast('Kod: ' + d.code);
      return true;
    }
    return false;
  }
  // link poziva (#p=KOD): pamti kod i vodi na ekran copora
  function invite(code) { ST.code = String(code || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6); ST.leave = false; try { localStorage.setItem('ulov.inv', ST.code); } catch (e) {} }
  root.ULOV_PACK = { screen: screen, act: act, hubHtml: hubHtml, seasonHtml: seasonHtml, touch: touch, invite: invite, seasonNow: seasonNow, _st: ST };
})(typeof window !== 'undefined' ? window : globalThis);
