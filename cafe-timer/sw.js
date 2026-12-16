// Quests and Coffee offline cache. Loads fresh when online, falls back to the saved copy when offline.
// Bump VERSION whenever a picture, icon or sound changes.
const VERSION = 'cafe-timer-v3', P = '/cafe-timer/';
const CORE = ['', 'band.js', 'blue.webp', 'gold.webp', 'night.webp', 'mask.png', 'manifest.webmanifest', 'icon-192.png'].map(f => P + f);
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cafe-timer-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (key, res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSION).then(x => x.put(key, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(x => keep(P, x)).catch(() => caches.match(P)));
  if (u.pathname.endsWith('.js')) return e.respondWith(fetch(r).then(x => keep(r, x)).catch(() => caches.match(r)));
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(x => keep(r, x))));
});
