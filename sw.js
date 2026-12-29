// Garde l'application disponible sans réseau. La page est relue en ligne à chaque ouverture, le reste vient du téléphone.
const C = 'patrimoine-20', F = ['./', './three.module.min.js', './manifest.webmanifest', './icone-192.png', './icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x.startsWith('patrimoine')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(C), net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
      const old = await c.match('./');
      if (!old) return net;
      return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(r => setTimeout(() => r(old), 2500))]);
    })());
    return;
  }
  e.respondWith(caches.open(C).then(async c => (await c.match(e.request)) || fetch(e.request)));
});
