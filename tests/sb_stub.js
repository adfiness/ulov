/* Lazna Supabase biblioteka za testove: "oblak" je u localStorage['qa.cloud'] (profiles po id-u). */
(function () {
  function cloud() { try { return JSON.parse(localStorage.getItem('qa.cloud') || '{}'); } catch (e) { return {}; } }
  function saveCloud(c) { localStorage.setItem('qa.cloud', JSON.stringify(c)); }
  function ok(data) { return Promise.resolve({ data: data, error: null }); }
  window.__sbCalls = [];
  window.supabase = { createClient: function () {
    var cb = null, session = null;
    try { var t = JSON.parse(localStorage.getItem('sb-qa-auth-token') || 'null'); if (t) session = t; } catch (e) {}
    function fire(ev) { if (cb) cb(ev, session); }
    function builder(table) {
      var q = { table: table, op: 'select', filt: {}, row: null };
      var b = {
        select: function () { return b; }, order: function () { return b; }, limit: function () { return b; },
        eq: function (k, v) { q.filt[k] = v; return b; },
        in: function () { return b; },
        maybeSingle: function () { q.single = true; return b; },
        upsert: function (row) { q.op = 'upsert'; q.row = row; return b; },
        delete: function () { q.op = 'delete'; return b; },
        then: function (res, rej) {
          window.__sbCalls.push(q.op + ':' + table);
          var c = cloud();
          if (table === 'profiles') {
            c.profiles = c.profiles || {};
            if (q.op === 'upsert') { c.profiles[q.row.id] = JSON.parse(JSON.stringify(q.row)); saveCloud(c); return ok(null).then(res, rej); }
            return ok(c.profiles[q.filt.id] || null).then(res, rej);
          }
          if (table === 'wardrobe') return ok((c.own || []).map(function (x) { return { item: x }; })).then(res, rej);
          return ok(q.single ? null : []).then(res, rej);
        }
      };
      return b;
    }
    return {
      auth: {
        onAuthStateChange: function (f) { cb = f; setTimeout(function () { fire(session ? 'INITIAL_SESSION' : 'INITIAL_SESSION'); }, 0); return { data: { subscription: { unsubscribe: function () {} } } }; },
        signInWithPassword: function (o) {
          if (o.password !== 'test-lozinka-1') return Promise.resolve({ data: {}, error: { message: 'Invalid login credentials' } });
          session = { user: { id: 'u-' + o.email, email: o.email } }; localStorage.setItem('sb-qa-auth-token', JSON.stringify(session)); setTimeout(function () { fire('SIGNED_IN'); }, 0);
          return ok({ session: session });
        },
        signUp: function (o) { session = { user: { id: 'u-' + o.email, email: o.email } }; localStorage.setItem('sb-qa-auth-token', JSON.stringify(session)); setTimeout(function () { fire('SIGNED_IN'); }, 0); return ok({ session: session }); },
        signInWithOtp: function () { return ok({}); },
        updateUser: function () { return ok({}); },
        signOut: function () { session = null; localStorage.removeItem('sb-qa-auth-token'); setTimeout(function () { fire('SIGNED_OUT'); }, 0); return ok({}); }
      },
      from: builder,
      rpc: function (name, args) {
        window.__sbCalls.push('rpc:' + name);
        if (name === 'buy_item') {   // kao server: cena sa strane servera, jednom po komadu, skida poene
          var PR = { hat_kapa: 150, bdg_zvezda: 50, hat_kruna: 600, bg_zalazak: 200 }, c = cloud(); c.pts = c.pts == null ? 110 : c.pts; c.own = c.own || [];
          var pr = PR[args.p_item]; if (!pr) return Promise.resolve({ data: null, error: { message: 'nepoznat komad' } });
          if (c.own.indexOf(args.p_item) < 0) { if (c.pts < pr) return Promise.resolve({ data: null, error: { message: 'nema dovoljno poena' } }); c.pts -= pr; c.own.push(args.p_item); saveCloud(c); }
          return ok([{ points: c.pts, earned: 110, streak: 1 }]);
        }
        if (name === 'claim_rewards') { var c3 = cloud(); return ok({ points: c3.pts == null ? 110 : c3.pts, earned: 110, streak: 3, levels: 0, daily: 0, items: c3.gift || [], own: (c3.own || []).concat(c3.gift || []) }); }
        if (name === 'quest_bonus') {   // kao server: jednom dnevno; qa.noquest = funkcija jos nije pustena u bazi
          if (localStorage.getItem('qa.noquest')) return Promise.resolve({ data: null, error: { message: 'Could not find the function public.quest_bonus in the schema cache', code: 'PGRST202' } });
          var c4 = cloud(); c4.pts = c4.pts == null ? 110 : c4.pts; if (!c4.qb) { c4.qb = 1; c4.pts += 15; saveCloud(c4); }
          return ok([{ points: c4.pts, earned: 125, streak: 1 }]);
        }
        if (name.indexOf('pack_') === 0 || name === 'season_claim') {   // copor: jedan copor u "oblaku", clanovi su izmisljeni
          var cp = cloud(), me = { me: true, nick: 'Ja', avatar: 'vuk', fig: 'm', wear: {}, best: 4200, level: 12, today: true, wish: (args && args.p_wish) || [] };
          if (name === 'season_claim') return ok({ season: 'zima', days: 3, items: [] });
          if (name === 'pack_peek') return ok(args.p_code === 'K7M2QX' ? { name: 'Lovci na patike', n: 2 } : null);
          if (name === 'pack_top') return ok([{ name: 'Lovci na patike', n: 4, total: 21000, streak: 6 }, { name: 'Dva vuka', n: 2, total: 9000, streak: 2 }]);
          if (name === 'pack_create') { if (String(args.p_name || '').trim().length < 2) return Promise.resolve({ data: null, error: { message: 'ime copora mora da ima bar 2 znaka' } }); cp.pack = { code: 'K7M2QX', name: String(args.p_name).trim(), owner: true }; saveCloud(cp); }
          if (name === 'pack_join') { if (args.p_code !== 'K7M2QX') return Promise.resolve({ data: null, error: { message: 'ne postoji copor sa tim kodom' } }); cp.pack = { code: 'K7M2QX', name: 'Lovci na patike', owner: false }; saveCloud(cp); }
          if (name === 'pack_leave') { delete cp.pack; saveCloud(cp); return ok(null); }
          if (!cp.pack) return ok(null);
          return ok({ code: cp.pack.code, name: cp.pack.name, owner: cp.pack.owner, total: 7200, streak: 4, members: [me, { me: false, nick: 'Jovana', avatar: 'zec', fig: 'z', wear: { hat: 'hat_kapa' }, best: 3000, level: 7, today: false, wish: cp.wish2 || [] }] });
        }
        if (name === 'set_look') { var c2 = cloud(); c2.look = args.p_wear; saveCloud(c2); return ok(null); }
        return ok([{ points: 110, earned: 110, streak: 1 }]);
      }
    };
  } };
})();
