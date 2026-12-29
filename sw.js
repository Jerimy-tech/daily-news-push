self.addEventListener('push', event => {
  let data = { title: 'News Update', body: 'You have a new notification', silent: false, requireInteraction: false };
  if (event.data) {
    try { data = event.data.json(); } catch (e) { data.body = event.data.text(); }
  }

  const options = {
    body: data.body,
    icon: 'https://cdn-icons-png.flaticon.com/512/2965/2965879.png',
    silent: data.silent || false,
    requireInteraction: data.requireInteraction || false,
    data: { url: data.url || '/' }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url || '/'));
});