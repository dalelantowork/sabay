// Change VERSION whenever any file changes, so phones pick up the update.
const VERSION = 'sabay-12';
const FILES = ['./', 'style.css', 'app.js', 'move.js', 'quests.js', 'cloud.js', 'engine.js', 'ask.js', 'check.js', 'meals.js', 'foods.js', 'font.woff2', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sabay-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || new URL(e.request.url).pathname.includes('/api/')) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? new URL('./', self.registration.scope).href : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
