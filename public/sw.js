const CACHE_NAME = "hdk-guvenlik-v3";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          // Eski tüm önbellekleri temizle
          return caches.delete(key);
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", (event) => {
  // Sadece GET isteklerini işle ve API isteklerine dokunma
  if (event.request.method !== "GET" || event.request.url.includes("/api/")) {
    return;
  }

  // Network-First Stratejisi: Her zaman sunucudan taze veriyi çek
  // Yalnızca internet bağlantısı yoksa önbelleğe başvur
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});
