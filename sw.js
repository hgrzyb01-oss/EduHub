// NaukaPRO PWA: tylko zasoby z tej samej domeny, nigdy Firebase Auth / API.
const CACHE_NAME = "naukapro-shell-v4";
const OFFLINE_PAGE = "./offline.html";
const STATIC_ASSETS = [
  "./", "./index.html", OFFLINE_PAGE, "./manifest.json",
  "./assets/naukapro.svg", "./assets/icon-192.png",
  "./assets/icon-512.png", "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png", "./assets/styles/tokens.css",
  "./assets/styles/layout.css?v=5", "./assets/styles/catalog-b.css?v=13",
  "./src/app.js", "./assets/books.svg",
  "./src/core/config.js", "./src/core/utils.js",
  "./src/core/store.js", "./src/core/progress-session.mjs", "./src/core/logger.js",
  "./src/core/auth.js", "./src/brands/medical/data.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Jeden niedostępny zasób nie może uniemożliwiać instalacji PWA.
    await Promise.allSettled(STATIC_ASSETS.map((path) => cache.add(new Request(path, { cache: "reload" }))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) =>
      (name.startsWith("naukapro-") || name.startsWith("eduhub-")) && name !== CACHE_NAME
    ).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Nie przechwytuj zewnętrznych usług, logowania ani Firebase.
  if (url.origin !== self.location.origin || url.pathname.endsWith("/sw.js") || url.pathname.startsWith("/__/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      }).catch(async () =>
        (await caches.match(request)) ||
        (await caches.match(OFFLINE_PAGE)) ||
        Response.error()
      )
    );
    return;
  }

  event.respondWith(
    fetch(request).then(async (response) => {
      if (response.ok && response.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    }).catch(async () => (await caches.match(request)) || Response.error())
  );
});

