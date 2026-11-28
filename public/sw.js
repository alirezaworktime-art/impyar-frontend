/* App shell (dm3, 2026-11-24): the home page opens at once from the last copy and is checked in the background;
   a new version is announced to the page («نسخه‌ی تازه»). Images / manifest: network first, last copy when offline. */
const C = 'implant-plan-v1';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const tag = r => r ? String(r.headers.get('ETag') || '').replace(/^W\//, '') : '';
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  const home = r.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname);
  const asset = /\.(png|webmanifest)$/.test(u.pathname);
  if (!home && !asset) return;
  if (asset) { e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || Response.error()))); return; }
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match('./');
    const net = fetch(r, { cache: 'no-cache' }).then(async res => {
      if (res.ok && res.status === 200) { const old = tag(hit), now = tag(res); await c.put('./', res.clone());
        if (hit && old && now && old !== now) { const L = await self.clients.matchAll({ type: 'window' }); L.forEach(w => w.postMessage({ dm3: 'new' })); } }
      return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  }));
});
