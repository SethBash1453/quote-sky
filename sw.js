// Keeps a copy of the app on the phone so it opens offline. It never sees your quotes.
const NAME = 'quote-sky-fcd73947c8';
const FILES = ["./", "index.html", "store.js", "extra.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/fraunces-latin-ext.woff2", "fonts/fraunces-latin.woff2", "fonts/frauncesi-latin-ext.woff2", "fonts/frauncesi-latin.woff2", "fonts/jersey-20-latin-ext.woff2", "fonts/jersey-20-latin.woff2", "fonts/shrikhand-latin-ext.woff2", "fonts/shrikhand-latin.woff2", "fonts/yuji-syuku-latin-ext.woff2", "fonts/yuji-syuku-latin.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('quote-sky-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, {ignoreSearch: true})).then(hit => hit || fetch(e.request)));
});
