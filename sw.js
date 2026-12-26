// Base+ service worker: the app opens offline; online, every open fetches the newest version.
const C = 'baseplus-v64';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon-180.png', './fonts/chakra-petch-latin-500-normal.woff2', './fonts/chakra-petch-latin-700-normal.woff2', './fonts/barlow-condensed-latin-600.woff2', './fonts/barlow-condensed-latin-700.woff2', './fonts/barlow-condensed-latin-800.woff2', './fonts/chakra-petch-latin-600-normal.woff2', './fonts/geist-latin-var.woff2', './fonts/grenze-gotisch-latin-600.woff2', './fonts/im-fell-dw-pica-latin-400-italic.woff2', './fonts/im-fell-dw-pica-latin-400.woff2', './fonts/noto-serif-display-latin-300.woff2', './fonts/saira-extra-condensed-latin-500-normal.woff2', './fonts/saira-extra-condensed-latin-700-normal.woff2', './fx/hilt.webp', './fx/ragged.webp', './fx/rust.webp', './fx/steel.webp', './fx/tile.webp'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

// v42 quest alerts: show the emergency quest the night run encrypted for this phone; a tap opens Base+ on Main.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  const title = d.title || 'Emergency quest';
  e.waitUntil(self.registration.showNotification(title, { body: d.body || 'Open Base+ for your quest.', tag: d.tag || 'eq', renotify: true, image: d.image || 'eq-alert.jpg', icon: 'eq-icon-192.png', badge: 'badge-96.png', data: { url: d.url || './#today' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#today', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope)) { c.focus(); return c.navigate(url).catch(() => {}); } }
    return self.clients.openWindow(url);
  }));
});
