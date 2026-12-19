const C = 'dakoku-yamashita-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C)
    .then(c => c.addAll(['./', './index.html', './manifest.json', './icon.svg']))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 画面はネット優先（更新がすぐ届く）。圏外の時だけ保存分を開く。
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(C).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
