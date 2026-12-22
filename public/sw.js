const CACHE_NAME = "scripta-shell-v3";
const APP_ROUTES = [
  "/",
  "/guide",
  "/help",
  "/docs",
  "/contributing",
  "/privacy",
  "/terms",
  "/manifest.json",
  "/assets/scripta-logo.svg",
  "/icons/scripta-32.png",
  "/icons/scripta-192.png",
  "/icons/scripta-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          APP_ROUTES.map((route) =>
            cache.add(route).catch(() => {
              // A single unavailable route must not block offline support.
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("scripta-") && name !== CACHE_NAME)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function cacheResponse(request, response) {
  if (!response || !response.ok || response.type !== "basic") return;
  const copy = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
}

function networkFirst(request, fallbackUrl) {
  return fetch(request)
    .then((response) => {
      cacheResponse(request, response);
      return response;
    })
    .catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (fallbackUrl) {
        const fallback = await caches.match(fallbackUrl);
        if (fallback) return fallback;
      }
      return new Response("You are offline and this page is not cached yet.", {
        status: 503,
        statusText: "Offline",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    });
}

function cacheFirst(request) {
  return caches.match(request).then((cached) => {
    if (cached) {
      // Refresh in the background so updated assets are picked up next time.
      fetch(request)
        .then((response) => cacheResponse(request, response))
        .catch(() => {});
      return cached;
    }
    return fetch(request).then((response) => {
      cacheResponse(request, response);
      return response;
    });
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, "/"));
    return;
  }

  // Next.js client-side navigation payloads.
  if (
    request.headers.get("RSC") === "1" ||
    url.searchParams.has("_rsc")
  ) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.json"
  ) {
    event.respondWith(cacheFirst(request));
  }
});
