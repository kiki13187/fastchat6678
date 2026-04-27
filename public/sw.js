self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Nouveau message';
  const options = {
    body: data.body || 'Vous avez reçu un nouveau message sur FastChat',
    icon: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastChat&backgroundColor=5865f2',
    badge: 'https://api.dicebear.com/7.x/bottts/svg?seed=FastChat&backgroundColor=5865f2',
    data: data.url || '/'
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});
