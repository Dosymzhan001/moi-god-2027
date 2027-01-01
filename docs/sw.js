/* Сайт открывается и без интернета: свежие файлы берём из сети, запасные из телефона */
const NAME = 'moi-god-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'index.html', 'app.js', 'cloud.js', 'config.js', 'city.js', 'img/city.webp', 'img/city-n.webp']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== NAME).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  const save = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(NAME).then(x => x.put(e.request, c)); } return r; };
  if (font || u.pathname.includes('/img/')) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(save)));
  else e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request, {ignoreSearch: true}).then(h => h || caches.match('index.html'))));
});
