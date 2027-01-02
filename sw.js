const V = 'app-3', F = ['./', 'index.html', 'app.css', 'calc.js', 'mensajes.js', 'xlsx.js', 'app.js', 'icono.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('app-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Primero la red, para recibir mejoras; sin internet, la copia guardada.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/recordatorios.ics')) { e.respondWith(caches.open('calendario').then(c => c.match('recordatorios.ics')).then(r => r || new Response('', { status: 404 }))); return; }
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(k => k.put(e.request, c))); } return r; }).catch(() => caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }))));
});
