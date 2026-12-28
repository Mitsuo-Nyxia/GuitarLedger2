const CACHE_NAME = 'guitar-log-ii-v6';
const ASSETS = ['./index.html', './manifest.webmanifest', './icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('guitar-log-ii-') && k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname;
  const isApp = path === new URL('./', self.location).pathname || path === new URL('./index.html', self.location).pathname;
  if (isApp) {
    // 正常な応答だけを保存し、エラー時は保存済みを使う
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(async res => {
      if (!res.ok) return (await caches.match('./index.html')) || res;
      const copy = res.clone();
      await caches.open(CACHE_NAME).then(c => c.put('./index.html', copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(async res => {
    if (res.ok) { const copy = res.clone(); await caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {}); }
    return res;
  })));
});
