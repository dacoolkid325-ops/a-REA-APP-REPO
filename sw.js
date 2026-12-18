// a-REA service worker: background push notifications (Chrome, Edge, Firefox, iOS/iPadOS Home Screen app)
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('push', (event) => {
  let payload = {
    title: 'a-REA',
    body: 'You have a new update in a-REA!',
    url: './index.html',
    tag: undefined
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch (e) {
      payload.body = event.data.text();
    }
  }

  // iOS/Safari require every push to show a notification, so never skip showNotification.
  const options = {
    body: payload.body,
    icon: payload.icon || 'icons/icon-192.png',
    badge: 'icons/apple-touch-icon-iphone-60x60.png',
    vibrate: [150, 75, 150],
    tag: payload.tag || undefined,   // same tag as the in-app notification => no duplicates
    renotify: false,
    data: { url: payload.url || './index.html' }
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './index.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

// If the browser rotates/expires the push subscription, ask open pages to re-subscribe.
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      wins.forEach((w) => w.postMessage({ type: 'resubscribe' }));
    })
  );
});
