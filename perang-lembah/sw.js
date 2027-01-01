// Perang Lembah: simpan file game di HP supaya cepat dibuka dan tetap jalan saat sinyal jelek.
// File game selalu dicoba ambil dari internet dulu (versi terbaru menang), simpanan hanya dipakai kalau internet gagal.
const CACHE = 'perang-lembah-v1';
const CORE = ['./', 'index.html', 'game.js', 'fighters.json', 'manifest.webmanifest', 'ikon/ikon-192.png', 'ikon/ikon-512.png', 'ikon/apple-touch-icon.png'];
const CDN = ['cdn.jsdelivr.net', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) { // file game: internet dulu, simpanan kalau gagal
    e.respondWith(fetch(req).then(res => { if (res && res.ok && !url.pathname.endsWith('version.json')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? 'index.html' : req, cp)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  } else if (CDN.includes(url.hostname)) { // Three.js dan huruf: pakai simpanan, sambil diperbarui di belakang
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; }).catch(() => hit); return hit || net; }));
  }
});
