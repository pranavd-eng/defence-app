// Defence System — Service Worker
// Handles offline caching + push notifications

const CACHE_NAME = 'defence-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@400;500;600;700&display=swap'
];

// Install — cache all assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — serve from cache, fallback to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        // Cache new successful GET requests
        if (event.request.method === 'GET' && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      });
    })
  );
});

// Push notifications — triggered by ESP32 via your server
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'DEFENCE ALERT';
  const options = {
    body: data.body || 'Breach detected',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    vibrate: [200, 100, 200, 100, 400],
    tag: 'defence-alert',
    renotify: true,
    requireInteraction: true,
    actions: [
      { action: 'attack', title: 'Attack' },
      { action: 'stay',   title: 'Stay' }
    ],
    data: { level: data.level || 1 }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

// Handle notification button clicks
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const action = event.action;
  const level = event.notification.data.level;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      // If app is open, send message to it
      if (clientList.length > 0) {
        clientList[0].postMessage({ type: 'notification_action', action, level });
        return clientList[0].focus();
      }
      // Otherwise open app
      return clients.openWindow('/');
    })
  );
});

// Background sync — retry failed MQTT publishes when back online
self.addEventListener('sync', event => {
  if (event.tag === 'mqtt-retry') {
    event.waitUntil(retryPendingMessages());
  }
});

async function retryPendingMessages() {
  // In production: read pending messages from IndexedDB and retry
  console.log('Retrying pending MQTT messages...');
}
