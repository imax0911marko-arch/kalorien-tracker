// Eigene Dateien offline verfügbar machen. Produktabfragen gehen immer direkt ins Netz.
const C = 'kalorien-v5';
const SHELL = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest'];
const STATIC = ['data/foods.json', 'vendor/zxing-reader.js', 'vendor/zxing_reader.wasm',
  'fonts/inter-400.woff2', 'fonts/inter-600.woff2', 'fonts/grotesk-600.woff2', 'fonts/grotesk-700.woff2',
  'icons/icon-180.png', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll([...SHELL, ...STATIC].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('kalorien-') && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// App-Dateien: neueste Version holen, bei schlechtem Netz nach 3 s die gespeicherte nehmen.
async function shell(req) {
  const cache = await caches.open(C);
  const hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) cache.put(req.url, r.clone());
    return r;
  });
  if (!hit) return net;
  net.catch(() => {});
  const slow = new Promise(res => setTimeout(() => res(hit), 3000));
  return Promise.race([net.then(r => (r.ok ? r : hit)).catch(() => hit), slow]);
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(vendor|fonts|icons|data)\//.test(u.pathname))
    e.respondWith(caches.match(e.request).then(h => h || fetch(e.request)));
  else e.respondWith(shell(e.request));
});
