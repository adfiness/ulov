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
      rpc: function (name) { window.__sbCalls.push('rpc:' + name); return ok([{ points: 110, earned: 110, streak: 1 }]); }
    };
  } };
})();
