const CACHE_NAME = 'papan-skor-pwa-v3';

const CORE_ASSETS = [
  '/Papan-Skor/',
  '/Papan-Skor/index.html',
  '/Papan-Skor/manifest.json'
];

const OPTIONAL_ASSETS = [
  '/Papan-Skor/icon-192.png',
  '/Papan-Skor/icon-512.png'
];

const OPTIONAL_ASSETS = [
  './icon-192.png',
  './icon-512.png'
];

// Tahap Install: Simpan aset inti & ikon secara terpisah agar tidak gagal jika ikon belum terunggah
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS).catch(() => {});
      for (const asset of OPTIONAL_ASSETS) {
        await cache.add(asset).catch(() => {});
      }
    })
  );
});

// Tahap Activate: Hapus cache versi lama & langsung ambil kendali halaman
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      ))
      .then(() => self.clients.claim())
  );
});

// Tahap Fetch: Network-First dengan fallback otomatis ke index.html untuk navigasi
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/Papan-Skor/index.html', clone)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('/Papan-Skor/index.html').then((r) => r || caches.match('/Papan-Skor/')))
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(event.request, responseClone))
            .catch(() => {});
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
