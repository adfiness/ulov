// Cuva ljusku aplikacije da se otvara i bez mreze. Podaci se uvek traze sveze.
const CACHE = 'ulov-v100';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'wear.js', 'lik3d.js', 'lik3d-data.js', 'lik3d/three.min.js', 'copor.js', 'copor.css', 'fonts/fonts.css', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/data/')) return;
  // mreza prvo, kes kao rezerva: nova verzija stize cim ima interneta
  // u kes ide samo uspesan odgovor: greska servera ne sme da zameni dobru sacuvanu verziju
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});

// obavestenja: prikaz i otvaranje pravog ekrana kad se tapne
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'ULOV', { body: m.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: m.tag || 'ulov', data: { url: m.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  // otvara se samo adresa unutar aplikacije
  let url = (e.notification.data && e.notification.data.url) || './';
  try { if (new URL(url, self.registration.scope).origin !== location.origin) url = './'; } catch (x) { url = './'; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
