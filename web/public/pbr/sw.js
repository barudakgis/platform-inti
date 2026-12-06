/* PBR-GIS edisi Supabase — service worker 1.0.0-s1 */
const APP = 'pbr-supa-1.0.0-s1', TILES = 'pbr-tiles-v1', MAX_TILES = 3000;
const SHELL = ['./', './index.html', './config.js', './supabase.js', './supa-api.js', './engine.html', './engine-shim.js', './engine.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pbr-supa-') && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const isTile = u => /tile\.openstreetmap\.org|arcgisonline\.com|opentopomap\.org|\/\d+\/\d+\/\d+\.(png|jpe?g|webp)(\?|$)/.test(u);
async function trim() { const c = await caches.open(TILES), k = await c.keys(); for (let i = 0; i < k.length - MAX_TILES; i++) await c.delete(k[i]); }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.headers.has('range')) return; /* PMTiles/COG dibaca per bagian (Range) langsung dari server */
  const u = new URL(r.url);
  if (/supabase\.co$/.test(u.hostname)) return; // API & Auth Supabase tidak di-cache service worker
  if (isTile(r.url)) { e.respondWith(caches.open(TILES).then(async c => { const hit = await c.match(r); const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { c.put(r, res.clone()); trim(); } return res; }).catch(() => hit); return hit || net; })); return; }
  if (u.origin === location.origin) e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(APP).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
});
