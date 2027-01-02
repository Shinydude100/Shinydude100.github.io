// =================================================================
// daca.me — Minimal Zero-Dependency Service Worker (/sw.js)
// Sentinel Hardened: Strict same-origin GET only, AbortController
// guarded network fetches, and hard bypass for /api/*, /admin/*, /mcp.
// =================================================================
'use strict';

const CACHE_VERSION = 'v2';
const ASSET_CACHE = `daca-assets-${CACHE_VERSION}`;
const PAGE_CACHE = `daca-pages-${CACHE_VERSION}`;
const MAX_CACHE_ENTRIES = 64;
const NAV_TIMEOUT_MS = 4000;
const ASSET_TIMEOUT_MS = 8000;

const PRECACHE_ASSETS = [
  '/assets/core.css',
  '/assets/critical.css',
  '/assets/home.css',
  '/assets/chevron-down.svg',
  '/script.js',
  '/command-palette.js',
  '/neuro-spectacle.js',
  '/fonts/inter-latin-wght-normal.woff2',
  '/fonts/space-grotesk-latin-wght-normal.woff2',
  '/fonts/jetbrains-mono-latin-wght-normal.woff2',
];

function isExcludedPath(pathname) {
  return (
    pathname === '/sw.js' ||
    pathname === '/api' ||
    pathname.startsWith('/api/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/mcp' ||
    pathname.startsWith('/mcp/') ||
    pathname === '/messages' ||
    pathname.startsWith('/messages/')
  );
}

function isImmutableFont(pathname) {
  return pathname.startsWith('/fonts/') && pathname.endsWith('.woff2');
}

function isStaticAsset(pathname, destination) {
  if (
    destination === 'style' ||
    destination === 'script' ||
    destination === 'font' ||
    destination === 'image'
  ) {
    return true;
  }
  return /\.(?:css|js|woff2|svg|png|ico|webp|avif)$/i.test(pathname);
}

function isHtmlRequest(request, pathname) {
  if (request.mode === 'navigate' || request.destination === 'document') {
    return true;
  }
  const accept = request.headers.get('accept') || '';
  return accept.includes('text/html') && (pathname.endsWith('/') || pathname.endsWith('.html'));
}

function isCacheableResponse(response, requireHtml) {
  if (!response || !response.ok || response.status !== 200 || response.type !== 'basic') {
    return false;
  }
  const cacheControl = (response.headers.get('cache-control') || '').toLowerCase();
  if (cacheControl.includes('no-store') || cacheControl.includes('private')) {
    return false;
  }
  if (requireHtml) {
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    return contentType.includes('text/html');
  }
  return true;
}

async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timerId);
  }
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  for (let i = 0; i < excess; i++) {
    await cache.delete(keys[i]);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(ASSET_CACHE);
        await Promise.allSettled(
          PRECACHE_ASSETS.map(async (assetUrl) => {
            const response = await fetchWithTimeout(assetUrl, ASSET_TIMEOUT_MS);
            if (isCacheableResponse(response, false)) {
              await cache.put(assetUrl, response);
            }
          })
        );
      } catch {
        // Offline or transient install failure degrades gracefully to runtime caching
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const validCaches = new Set([ASSET_CACHE, PAGE_CACHE]);
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => !validCaches.has(name))
          .map((staleName) => caches.delete(staleName))
      );
      await self.clients.claim();

      try {
        const windowClients = await self.clients.matchAll({ type: 'window' });
        const pageCache = await caches.open(PAGE_CACHE);
        await Promise.allSettled(
          windowClients.map(async (client) => {
            const clientUrl = new URL(client.url);
            if (clientUrl.origin !== self.location.origin) return;
            if (isExcludedPath(clientUrl.pathname)) return;
            const cacheKey = `${clientUrl.origin}${clientUrl.pathname}`;
            const existing = await pageCache.match(cacheKey);
            if (existing) return;
            const resp = await fetchWithTimeout(cacheKey, NAV_TIMEOUT_MS);
            if (isCacheableResponse(resp, true)) {
              await pageCache.put(cacheKey, resp);
            }
          })
        );
      } catch {
        // Ignore transient client-warming failures
      }
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Strictly bypass non-GET requests
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Strictly same-origin only and hard-exclude /api/*, /admin/*, /mcp, /messages, and ?eink=1
  if (url.origin !== self.location.origin) return;
  if (isExcludedPath(url.pathname) || url.searchParams.get('eink') === '1') return;

  // 1. Immutable self-hosted WOFF2 fonts: Cache-First
  if (isImmutableFont(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;

        const fresh = await fetchWithTimeout(request, ASSET_TIMEOUT_MS);
        if (isCacheableResponse(fresh, false)) {
          event.waitUntil(
            cache
              .put(request, fresh.clone())
              .then(() => trimCache(ASSET_CACHE, MAX_CACHE_ENTRIES))
              .catch(() => {})
          );
        }
        return fresh;
      })()
    );
    return;
  }

  // 2. Static CSS, JS, and icons: Stale-While-Revalidate
  if (isStaticAsset(url.pathname, request.destination)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSET_CACHE);
        const cached = await cache.match(request);

        const revalidatePromise = fetchWithTimeout(request, ASSET_TIMEOUT_MS)
          .then((fresh) => {
            if (isCacheableResponse(fresh, false)) {
              return cache
                .put(request, fresh.clone())
                .then(() => trimCache(ASSET_CACHE, MAX_CACHE_ENTRIES))
                .then(() => fresh);
            }
            return fresh;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(revalidatePromise);
          return cached;
        }

        const networkResp = await revalidatePromise;
        if (networkResp) return networkResp;
        return fetch(request, { signal: new AbortController().signal });
      })()
    );
    return;
  }

  // 3. Public static HTML routes: Stale-While-Revalidate with versioned cache busting
  if (isHtmlRequest(request, url.pathname)) {
    const cacheKey = `${url.origin}${url.pathname}`;
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGE_CACHE);
        const cached = await cache.match(cacheKey);

        const revalidatePromise = fetchWithTimeout(request, NAV_TIMEOUT_MS)
          .then((fresh) => {
            if (isCacheableResponse(fresh, true)) {
              return cache
                .put(cacheKey, fresh.clone())
                .then(() => trimCache(PAGE_CACHE, MAX_CACHE_ENTRIES))
                .then(() => fresh);
            }
            return fresh;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(revalidatePromise);
          return cached;
        }

        const networkResp = await revalidatePromise;
        if (networkResp) return networkResp;
        return fetch(request, { signal: new AbortController().signal });
      })()
    );
  }
});
