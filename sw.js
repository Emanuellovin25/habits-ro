const CACHE_NAME = 'daily-os-v4';
const urlsToCache = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names => Promise.all(
      names.map(n => n !== CACHE_NAME ? caches.delete(n) : null)
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Mesajele titluri/body per id - folosite la fallback
const NOTIF_CONTENT = {"morning": { title: 'Ziua este a ta 🌅', body: 'Bifează-ți habitele și pornește ziua bine.' }, "midday": { title: 'Tu poți. 🔥', body: 'You got this.' }, "evening": { title: 'Mâine e o nouă zi 🌙', body: 'Mai ai timp — bifează somn înainte de 23:00.' }};

// Primim mesaj de la pagina sa afisam o notificare imediata (fallback)
self.addEventListener('message', event => {
  if (!event.data) return;
  if (event.data.type === 'SHOW_NOTIF') {
    const n = NOTIF_CONTENT[event.data.id];
    if (!n) return;
    self.registration.showNotification(n.title, {
      body: n.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: event.data.id,
      renotify: true,
      vibrate: [200, 100, 200],
      requireInteraction: false
    });
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if (c.url.includes(self.location.origin) && 'focus' in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow('/');
    })
  );
});
