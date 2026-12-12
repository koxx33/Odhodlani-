// Odhodlaní – offline režim + aktualizace jen po potvrzení hráče.
// Maže jen vlastní staré mezipaměti – ostatní hry na koxx33.github.io nechává být.
const PREFIX = 'odhodlani-';
const VERSION = PREFIX + '0.5.0';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  // nová verze se stáhne do zásoby a počká, dokud hráč nepotvrdí „Aktualizovat“
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'SKIP') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (url.pathname.endsWith('version.json')) return; // informace o nové verzi vždy ze sítě
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(VERSION).then(c => c.match('./index.html')).then(hit => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(hit => hit || fetch(req)));
});
