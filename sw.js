// Change VERSION here, in js/core.js and in the ?v= links in index.html together (node tests/check.mjs verifies it)
const VERSION = '1.1.0', V = 'flux-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  ...['css/flux.css', 'js/core.js', 'js/logos.js', 'js/orbi.js', 'js/ui.js', 'js/pages.js', 'js/app.js', 'js/popups.js', 'js/sync.js', 'js/import.js', 'js/forms.js', 'js/start.js'].map(f => f + '?v=' + VERSION)];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
