/* Fabulous : permet d'installer le site comme une appli et de l'ouvrir hors connexion.
   Toujours le réseau d'abord (les mises à jour arrivent tout de suite), la copie locale seulement sans connexion. */
const CACHE = 'fabulous-v7';
const SHELL = [
  './', 'index.html', 'style.css', 'app.js', 'leaflet.css', 'leaflet.js', 'lieux.json', 'manifest.webmanifest',
  'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'qrcode.js',
  'bebas-neue-latin-400-normal.woff2', 'caveat-latin-wght-normal.woff2',
  'barlow-latin-400-normal.woff2', 'barlow-latin-500-normal.woff2', 'barlow-latin-600-normal.woff2', 'barlow-latin-700-normal.woff2',
];

const keyOf = url => {
  const u = new URL(url, self.registration.scope);
  return u.origin + (u.pathname.endsWith('/index.html') ? u.pathname.slice(0, -10) : u.pathname);
};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(f =>
    fetch(f, { cache: 'no-store' }).then(r => r.ok && c.put(keyOf(f), r))))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // carte, recherche, GitHub : jamais interceptés
  e.respondWith((async () => {
    const key = keyOf(req.url);
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)));
      }
      return res;
    } catch (err) {
      const hit = await caches.match(key);
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const home = await caches.match(keyOf('./'));
        if (home) return home;
      }
      throw err;
    }
  })());
});
