/**
 * Forq service worker — explicit allow-list caching for an app that holds
 * household and personal data.
 *
 * The previous worker cached every successful same-origin GET, which meant
 * API responses, account/sync traffic and personalised payloads all landed in
 * a long-lived cache, and any offline API failure fell back to the app's HTML.
 * This worker inverts the default: nothing is cached unless this file says so.
 *
 * Strategy by class:
 *   - Navigations (the installed PWA shell): network-first, falling back to
 *     the precached '/' shell so the app opens offline. Only the '/' document
 *     is ever stored; a cached page is never served for anything else. The
 *     shell's own scripts are stored beside it and are never trimmed, because
 *     the fallback runs precisely when the network cannot supply them.
 *   - Static assets (hashed /_next/static bundles, fonts, icons, images with
 *     a static extension): cache-first from a versioned, size-capped cache.
 *   - Everything else — /api/*, auth, account, sync, household, image
 *     optimization, any request carrying credentials or answered with
 *     Set-Cookie — is network-only. No cache write, and on failure the request
 *     fails honestly. An offline API call never falls back to HTML.
 *
 * Caches are versioned per worker version; activation deletes every cache
 * name outside the current set, so an upgrade can never serve yesterday's
 * shell or leak stale personal data into the new version.
 */

const VERSION = 'v7'; // bumped with the manifest metadata update so installs pick up the new shell
const SHELL_CACHE = `forq-shell-${VERSION}`;
const ASSET_CACHE = `forq-assets-${VERSION}`;
const ACTIVE_CACHES = [SHELL_CACHE, ASSET_CACHE];

/** Precached on install: enough for the installed PWA to open offline. */
const SHELL = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/logo.svg',
];

/** Runtime asset caching is allow-list only. */
const ASSET_MAX_ENTRIES = 80;
const ASSET_EXT = /\.(?:js|mjs|css|woff2?|ttf|otf|png|svg|webp|jpg|jpeg|avif|gif|ico)$/i;

/**
 * A stored shell is only useful if its own scripts are still stored beside it.
 * The document names them, so it is also the list of what it needs.
 */
const SHELL_ASSET = /\/_next\/static\/[^"'\s<>\\]+/g;

const urlOf = (request) => new URL(request.url);

/** True when the request must never be cached or answered from a cache. */
const isPrivateRequest = (request) => {
  const url = urlOf(request);
  const path = url.pathname;
  // API, auth, account/sync/household surfaces all live under /api/* in this
  // app; the other prefixes are named explicitly so a future route outside
  // /api cannot quietly become cacheable.
  if (path.startsWith('/api/')) return true;
  if (path.startsWith('/auth')) return true;
  if (path === '/api') return true;
  // Next.js image optimization serves transformed, potentially user-selected
  // remote images; the response is not a stable static asset.
  if (path.startsWith('/_next/image')) return true;
  // Anything carrying credentials is personal by construction.
  if (request.headers.get('authorization')) return true;
  return false;
};

/** True when a response is safe to keep at all (never with a session cookie). */
const isCacheableResponse = (response) =>
  Boolean(response) && response.ok && !response.headers.get('set-cookie');

/** Static asset worth an offline copy: hashed bundles, fonts, icons, images. */
const isCacheableAsset = (request) => {
  if (isPrivateRequest(request)) return false;
  const { pathname } = urlOf(request);
  if (pathname.startsWith('/_next/static/')) return true;
  return ASSET_EXT.test(pathname);
};

/** The scripts the stored shell names, and therefore cannot hydrate without. */
const shellAssetPaths = async () => {
  // Read the shell this worker keeps. `caches.match` searches every cache in
  // creation order, so it can return a previous version's document.
  const shell = await (await caches.open(SHELL_CACHE)).match('/');
  if (!shell) return new Set();
  try {
    return new Set((await shell.text()).match(SHELL_ASSET) || []);
  } catch {
    return new Set();
  }
};

/**
 * Store the shell's own scripts beside it. A navigation that falls back to the
 * shell is by definition one where the network did not answer, so the scripts
 * cannot be fetched at that point: they have to already be here.
 */
const keepShellAssets = async () => {
  try {
    const paths = await shellAssetPaths();
    if (!paths.size) return;
    const cache = await caches.open(ASSET_CACHE);
    await Promise.all([...paths].map(async (path) => {
      if (await cache.match(path)) return;
      try {
        const response = await fetch(path);
        if (isCacheableResponse(response)) await cache.put(path, response.clone());
      } catch {
        // Offline install: the next online visit stores them instead.
      }
    }));
    await trimCache(ASSET_CACHE, ASSET_MAX_ENTRIES);
  } catch {
    // A shell we cannot read must never fail an install or a navigation.
  }
};

/** Trim a cache to its entry cap, oldest first, keeping the shell's scripts. */
const trimCache = async (cacheName, maxEntries) => {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const pinned = await shellAssetPaths();
  // A deployed asset can carry a query string (`?dpl=…`), so identity is the
  // path plus the query — comparing pathnames alone would unpin it.
  const evictable = keys.filter((key) => {
    const url = new URL(key.url);
    return !pinned.has(`${url.pathname}${url.search}`);
  });
  for (let i = 0; i < evictable.length - maxEntries; i += 1) {
    await cache.delete(evictable[i]);
  }
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(keepShellAssets)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => !ACTIVE_CACHES.includes(key)).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = urlOf(request);
  if (url.origin !== self.location.origin) return;

  // Private traffic is network-only. The fetch is handed back untouched: when
  // it fails offline it fails as a failed API call, never as cached HTML.
  if (isPrivateRequest(request)) return;

  const isNavigation = request.mode === 'navigate' || request.destination === 'document';

  if (isNavigation) {
    // Network-first shell: freshness online, the precached app offline at '/'.
    // Other routes must not silently receive the home document — Next would
    // hydrate Home into a URL the user expects to be a coach/demo page.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheableResponse(response) && url.pathname === '/') {
            const copy = response.clone();
            event.waitUntil(
              caches.open(SHELL_CACHE)
                .then((cache) => cache.put('/', copy))
                .then(keepShellAssets),
            );
          }
          return response;
        })
        .catch(() => (url.pathname === '/'
          ? caches.match('/')
          : Promise.resolve(null)).then((cached) => cached || new Response('Offline — this page has not been cached. Reconnect and open it once to make it available offline.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }))),
    );
    return;
  }

  if (!isCacheableAsset(request)) {
    // Same-origin but not a known-safe asset class: network only, no
    // fallback. Failing loudly beats inventing an answer from another page.
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!isCacheableResponse(response)) return response;
        const copy = response.clone();
        event.waitUntil(
          caches.open(ASSET_CACHE)
            .then((cache) => cache.put(request, copy))
            .then(() => trimCache(ASSET_CACHE, ASSET_MAX_ENTRIES)),
        );
        return response;
      }).catch(() => Response.error());
    }),
  );
});
