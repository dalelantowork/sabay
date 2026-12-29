// Change VERSION whenever any file changes, so phones pick up the update.
const VERSION = 'sabay-21';
const FILES = ['./', 'style.css', 'app.js', 'exercises.js', 'move.js', 'fam.js', 'quests.js', 'pets.js', 'pet.js', 'park.js', 'cloud.js', 'engine.js', 'ask.js', 'check.js', 'meals.js', 'foods.js', 'font.woff2', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sabay-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || new URL(e.request.url).pathname.includes('/api/')) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? new URL('./', self.registration.scope).href : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
// Reminders: the server only knocks, and the words are fetched here so nothing personal passes through Google or Apple.
self.addEventListener('push', e => e.waitUntil(fetch('api/nudge', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(m => self.registration.showNotification(m.t || 'Sabay', { body: m.b || 'Time for a glass of water? 💧', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'sabay-nudge' }))));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });
