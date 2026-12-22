const CACHE_NAME = "naukapro-shell-v1";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/naukapro.svg",
  "./assets/styles/tokens.css",
  "./assets/styles/layout.css",
  "./src/core/config.js",
  "./src/core/utils.js",
  "./src/core/store.js",
  "./src/core/logger.js",
  "./src/core/auth.js",
  "./src/brands/medical/data.js",
  "./src/core/src/admin/admin-guard.js",
  "./src/core/src/admin/src/admin/dashboard.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Nie cache'uj zapytań do Firebase, Auth ani zewnętrznych API
  if (
    req.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
