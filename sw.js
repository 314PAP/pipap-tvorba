const CACHE_NAME = "pipap-app-v11";
const APP_SHELL = [
  "./index.html",
  "./sekce.html",
  "./navod.html",
  "./manifest.webmanifest",
  "./favicon.png",
  "./logo.jpg",
  "./assets/icons/pipap-180.png",
  "./assets/icons/pipap-192.png",
  "./assets/icons/pipap-512.png",
  "./assets/site.css",
  "./assets/app.js",
  "./assets/catalog.js",
  "./assets/guides.js",
  "./assets/motion.js",
  "./assets/matrix-ui.js",
  "./assets/circuit-trails.js",
  "./assets/pwa.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const oldCaches = (await caches.keys())
      .filter((name) => name.startsWith("pipap-app-") && name !== CACHE_NAME);
    await Promise.all(oldCaches.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "ACTIVATE_NOW") event.waitUntil(self.skipWaiting());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && response.type === "basic") {
        try {
          await cache.put(request, response.clone());
        } catch (error) {
          console.error("Offline cache update failed", error);
        }
      }
      return response;
    } catch (error) {
      const pathRequest = new Request(`${url.origin}${url.pathname}`);
      const cachedResponse = await cache.match(request) || await cache.match(pathRequest);
      if (cachedResponse) return cachedResponse;

      if (request.mode === "navigate") {
        const homePage = await cache.match(new URL("./index.html", self.registration.scope).href);
        if (homePage) return homePage;
      }
      throw error;
    }
  })());
});
