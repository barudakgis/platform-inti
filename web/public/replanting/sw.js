/* SawitGIS Replanting (Supabase) — service worker, folder /replanting/ saja.
 * - Berkas aplikasi: ambil dari internet dulu (selalu versi terbaru), simpan cadangan → bisa dibuka tanpa sinyal.
 *   config.js ikut dicadangkan agar aplikasi tetap tahu alamat Supabase saat dibuka tanpa sinyal.
 * - Supabase (data, login) dan domain lain (ubin peta, PMTiles): TIDAK disentuh. Data luring diurus aplikasi.
 */
var CACHE_VERSION = 'rpl-v1.3.0';
var CANGKANG = ['./', './index.html', './config.js', './supabase.js', './manifest.webmanifest', './ikon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE_VERSION).then(function (c) {
    return Promise.all(CANGKANG.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('rpl-') === 0 && k !== CACHE_VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(new URL('./', self.registration.scope).pathname) !== 0) return;
  if (req.headers.has('range') || /\.pmtiles$/i.test(url.pathname)) return;
  var kunci = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok && res.type === 'basic') { var salin = res.clone(); caches.open(CACHE_VERSION).then(function (c) { c.put(kunci, salin); }); }
    return res;
  }).catch(function () {
    return caches.match(kunci, { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
  }));
});
