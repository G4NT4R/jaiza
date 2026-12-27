/*
 * Jaiza service worker.
 * Network-first for public pages (so the card, join page and landing stay fresh
 * online) with a runtime cache fallback offline, plus a precached offline shell.
 */
const VERSION = "jaiza-v1";
const CACHE_PREFIX = "jaiza-";
const OFFLINE_CACHE = `${VERSION}-offline`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const OFFLINE_URL = "/offline";
const PRECACHE = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

const CACHEABLE_PAGE_PREFIXES = ["/j/", "/card/"];
const CACHEABLE_PAGES = new Set(["/", "/conditions", "/confidentialite", "/mentions-legales"]);

function isCacheablePage(pathname) {
  return CACHEABLE_PAGES.has(pathname) || CACHEABLE_PAGE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/icon.svg" ||
    pathname === "/manifest.webmanifest"
  );
}

async function precacheOfflineShell(cache) {
  try {
    const response = await fetch(new Request(OFFLINE_URL, { cache: "reload", credentials: "include" }));
    if (!response || !response.ok) return;
    const html = await response.clone().text();
    await cache.put(OFFLINE_URL, response.clone());
    // Also precache the JS/CSS chunks referenced by the shell so retry works offline.
    const assets = new Set();
    for (const match of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
      assets.add(match[1].replace(/&amp;/g, "&"));
    }
    await Promise.all(
      Array.from(assets).map(async (url) => {
        try {
          const asset = await fetch(new Request(url, { cache: "reload", credentials: "include" }));
          if (asset && asset.ok) await cache.put(url, asset.clone());
        } catch {
          /* Best effort: a missing chunk must not block install. */
        }
      }),
    );
  } catch {
    /* Offline shell precache is best effort. */
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(OFFLINE_CACHE);
      await Promise.all([
        precacheOfflineShell(cache),
        ...PRECACHE.filter((url) => url !== OFFLINE_URL).map(async (url) => {
          try {
            const response = await fetch(new Request(url, { cache: "reload", credentials: "include" }));
            if (response && response.ok) await cache.put(url, response.clone());
          } catch {
            /* One missing precache entry must never block the install. */
          }
        }),
      ]);
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && !key.startsWith(VERSION))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

async function cacheResponse(cache, request, response) {
  try {
    if (response && response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
    }
  } catch {
    /* Opaque/partial responses and quota errors are non-fatal. */
  }
}

async function networkFirst(request, { navigation, cacheable }) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const response = await fetch(request);
    if (cacheable) await cacheResponse(cache, request, response);
    return response;
  } catch (error) {
    if (cacheable) {
      let cached = await cache.match(request);
      if (!cached && navigation) cached = await cache.match(request, { ignoreSearch: true });
      if (!cached && !navigation) {
        // Shell assets (JS/CSS chunks) are precached in the offline cache at install.
        const offlineCache = await caches.open(OFFLINE_CACHE);
        cached = await offlineCache.match(request);
      }
      if (cached) return cached;
      if (navigation) {
        const offline = await caches.open(OFFLINE_CACHE).then((c) => c.match(OFFLINE_URL));
        if (offline) return offline;
      }
    }
    throw error;
  }
}

async function offlineShell() {
  const offline = await caches.open(OFFLINE_CACHE).then((cache) => cache.match(OFFLINE_URL));
  if (offline) return offline;
  throw new Error("offline");
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  // Next.js RSC/prefetch requests are not document navigations: let the router handle failures.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;
  if (request.headers.has("range")) return;

  if (request.mode === "navigate") {
    const cacheable = isCacheablePage(url.pathname);
    event.respondWith(
      networkFirst(request, { navigation: true, cacheable }).catch(() => offlineShell()),
    );
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(networkFirst(request, { navigation: false, cacheable: true }));
  }
});
