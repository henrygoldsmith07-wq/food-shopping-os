import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/**
 * Service worker caching safety.
 *
 * Forq holds household and personal data, so the worker's contract is a
 * security boundary: nothing personal may ever enter a cache, and an offline
 * API request must fail as itself rather than be answered with app HTML.
 * These tests execute the real worker script in a harness that records which
 * requests are fetched, cached or answered from a cache.
 */

const swSource = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/sw.js'),
  'utf8',
);

// Cache names follow the worker's own VERSION, so bumping it to ship a new
// shell does not need a matching edit here.
const VERSION_NUMBER = Number(/const VERSION = 'v(\d+)'/.exec(swSource)[1]);
const CURRENT = `v${VERSION_NUMBER}`;
const PREVIOUS = `v${VERSION_NUMBER - 1}`;

const ORIGIN = 'https://forq.test';
const keyOf = (request) => {
  const raw = typeof request === 'string' ? request : request.url;
  return new URL(raw, ORIGIN).href;
};

class FakeResponse {
  constructor(body = '', init = {}) {
    this.body = body;
    this.status = init.status ?? 200;
    this.ok = this.status >= 200 && this.status < 300;
    this.headers = new Map(
      Object.entries(init.headers || {}).map(([k, v]) => [k.toLowerCase(), v]),
    );
  }

  clone() { return new FakeResponse(this.body, { status: this.status, headers: Object.fromEntries(this.headers) }); }

  async text() { return this.body; }
}

class FakeCache {
  constructor() { this.store = new Map(); }

  async addAll(urls) {
    for (const url of urls) this.store.set(keyOf(url), new FakeResponse(url));
  }

  async put(request, response) {
    this.store.set(keyOf(request), response);
  }

  async match(request) {
    return this.store.get(keyOf(request));
  }

  async keys() { return [...this.store.keys()].map((url) => ({ url })); }

  async delete(key) { return this.store.delete(keyOf(key)); }
}

class FakeCacheStorage {
  constructor() { this.caches = new Map(); }

  async open(name) {
    if (!this.caches.has(name)) this.caches.set(name, new FakeCache());
    return this.caches.get(name);
  }

  async keys() { return [...this.caches.keys()]; }

  async match(request) {
    for (const cache of this.caches.values()) {
      const hit = await cache.match(request);
      if (hit) return hit;
    }
    return undefined;
  }

  async delete(name) { return this.caches.delete(name); }
}

const makeRequest = (url, { method = 'GET', mode = 'cors', destination = '', headers = {} } = {}) => ({
  url: new URL(url, 'https://forq.test').href,
  method,
  mode,
  destination,
  headers: new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])),
  get(name) { return this.headers.get(name.toLowerCase()) || null; },
});

const loadWorker = () => {
  const handlers = {};
  const waits = [];
  const fetches = [];
  let fetchImpl = () => Promise.resolve(new FakeResponse('network'));

  const self = {
    location: new URL('https://forq.test/sw.js'),
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: () => {},
    clients: { claim: () => {} },
  };
  const caches = new FakeCacheStorage();

  const run = (type, request, { network } = {}) => {
    if (network) fetchImpl = network;
    let responded = null;
    let waited = null;
    const event = {
      request,
      respondWith: (promise) => { responded = promise; },
      waitUntil: (promise) => { waits.push(promise); waited = promise; },
    };
    handlers[type](event);
    return { responded, waited, fetches };
  };

  const fetchShim = (request) => {
    fetches.push(typeof request === 'string' ? request : request.url);
    return fetchImpl(request);
  };

  const factory = new Function('self', 'caches', 'fetch', 'Response', 'URL', swSource);
  factory(self, caches, fetchShim, FakeResponse, URL);

  return {
    handlers,
    caches,
    run,
    fetches,
    settle: async () => { await Promise.all(waits.splice(0, waits.length)); },
  };
};

describe('service worker caching is explicit and safe', () => {
  let worker;
  beforeEach(() => { worker = loadWorker(); });
  afterEach(() => vi.restoreAllMocks());

  const install = async () => {
    worker.run('install', makeRequest('/sw.js'));
    await worker.settle();
  };

  it('registers install, activate and fetch handlers', () => {
    expect(typeof worker.handlers.install).toBe('function');
    expect(typeof worker.handlers.activate).toBe('function');
    expect(typeof worker.handlers.fetch).toBe('function');
  });

  it('precaches the offline shell only', async () => {
    await install();
    const names = await worker.caches.keys();
    expect(names).toEqual([`forq-shell-${CURRENT}`]);
    const shell = await worker.caches.open(names[0]);
    expect((await shell.keys()).map((k) => k.url)).toContain('https://forq.test/');
  });

  it('removes obsolete caches on activation and keeps the current versions', async () => {
    await worker.caches.open(`forq-shell-${PREVIOUS}`);
    await worker.caches.open(`forq-assets-${PREVIOUS}`);
    await worker.caches.open(`forq-shell-${CURRENT}`);
    worker.run('activate', makeRequest('/sw.js'));
    await worker.settle();
    // Previous-version caches are gone; the current shell survives and assets start empty.
    const names = await worker.caches.keys();
    expect(names).toEqual([`forq-shell-${CURRENT}`]);
    // An assets cache still in use (created by a runtime write) also survives.
    await worker.caches.open(`forq-assets-${CURRENT}`);
    worker.run('activate', makeRequest('/sw.js'));
    await worker.settle();
    expect((await worker.caches.keys()).sort()).toEqual([`forq-assets-${CURRENT}`, `forq-shell-${CURRENT}`]);
  });

  it('never runtime-caches /api/* and never falls back to / HTML when offline', async () => {
    await install();
    const request = makeRequest('/api/sync/push', { destination: '' });
    const { responded } = worker.run('fetch', request, {
      network: () => Promise.reject(new Error('offline')),
    });
    // The private request is handed to the network untouched: no respondWith,
    // so the browser reports a failed fetch — never a cached document.
    expect(responded).toBe(null);
    for (const name of await worker.caches.keys()) {
      const cache = await worker.caches.open(name);
      expect((await cache.keys()).some((k) => k.url.includes('/api/'))).toBe(false);
    }
  });

  it('never caches authentication, account, sync or household endpoints', async () => {
    await install();
    for (const path of [
      '/api/auth/session',
      '/api/auth/callback/google',
      '/api/sync/pull',
      '/api/households/invite',
      '/api/health/vault',
    ]) {
      const { responded } = worker.run('fetch', makeRequest(path), {
        network: () => Promise.resolve(new FakeResponse('personal')),
      });
      expect(responded).toBe(null);
    }
    await worker.settle();
    for (const name of await worker.caches.keys()) {
      const cache = await worker.caches.open(name);
      const keys = (await cache.keys()).map((k) => k.url);
      expect(keys.some((url) => url.includes('/api/'))).toBe(false);
    }
  });

  it('never caches requests that carry credentials', async () => {
    await install();
    const { responded } = worker.run(
      'fetch',
      makeRequest('/icon.svg', { headers: { authorization: 'Bearer secret' } }),
      { network: () => Promise.resolve(new FakeResponse('authed')) },
    );
    expect(responded).toBe(null);
    await worker.settle();
  });

  it('never caches a response that sets a cookie', async () => {
    await install();
    const { responded, waited } = worker.run(
      'fetch',
      makeRequest('/logo.svg', { destination: 'image' }),
      { network: () => Promise.resolve(new FakeResponse('svg', { headers: { 'Set-Cookie': 'session=1' } })) },
    );
    await responded;
    await worker.settle();
    const cache = await worker.caches.open(`forq-assets-${CURRENT}`);
    expect(await cache.match('https://forq.test/logo.svg')).toBe(undefined);
  });

  it('caches known static assets cache-first and serves them offline', async () => {
    await install();
    const request = makeRequest('/_next/static/chunks/main-abc123.js', { destination: 'script' });
    const { responded } = worker.run('fetch', request, {
      network: () => Promise.resolve(new FakeResponse('bundle')),
    });
    expect((await responded).body).toBe('bundle');
    await worker.settle();

    // Second request is served from cache with no network call.
    worker.fetches.length = 0;
    const again = worker.run('fetch', request, {
      network: () => Promise.reject(new Error('offline')),
    });
    expect((await again.responded).body).toBe('bundle');
    expect(worker.fetches).toHaveLength(0);
  });

  it('serves the precached shell for the home route when offline', async () => {
    await install();
    const { responded } = worker.run('fetch', makeRequest('/', { mode: 'navigate', destination: 'document' }), {
      network: () => Promise.reject(new Error('offline')),
    });
    const response = await responded;
    expect(response.body).toBe('/');
  });

  it('does not serve the home document at another route when offline', async () => {
    await install();
    const { responded } = worker.run('fetch', makeRequest('/plan', { mode: 'navigate', destination: 'document' }), {
      network: () => Promise.reject(new Error('offline')),
    });
    const response = await responded;
    expect(response.status).toBe(503);
    expect(response.body).toMatch(/has not been cached/);
  });

  it('returns a plain 503 when the shell itself is unavailable offline', async () => {
    worker.run('install', makeRequest('/sw.js'));
    await worker.settle();
    // Empty the shell cache to simulate a broken install.
    (await worker.caches.open(`forq-shell-${CURRENT}`)).store.clear();
    const { responded } = worker.run('fetch', makeRequest('/plan', { mode: 'navigate' }), {
      network: () => Promise.reject(new Error('offline')),
    });
    const response = await responded;
    expect(response.status).toBe(503);
  });

  it('keeps non-navigational unknown same-origin GETs network-only', async () => {
    await install();
    const { responded, waited } = worker.run('fetch', makeRequest('/readiness-report.json'), {
      network: () => Promise.resolve(new FakeResponse('report')),
    });
    await responded;
    await worker.settle();
    const cache = await worker.caches.open(`forq-assets-${CURRENT}`);
    expect(await cache.match('https://forq.test/readiness-report.json')).toBe(undefined);
  });

  it('caps the asset cache so it cannot grow without bound', async () => {
    await install();
    for (let i = 0; i < 120; i += 1) {
      const { responded } = worker.run('fetch', makeRequest(`/_next/static/chunk-${i}.js`, { destination: 'script' }), {
        network: () => Promise.resolve(new FakeResponse(`c${i}`)),
      });
      await responded;
      await worker.settle();
    }
    const cache = await worker.caches.open(`forq-assets-${CURRENT}`);
    const keys = await cache.keys();
    expect(keys.length).toBeLessThanOrEqual(80);
  });

  it('ignores cross-origin and non-GET requests entirely', async () => {
    await install();
    const cross = makeRequest('https://cdn.example.com/lib.js', { destination: 'script' });
    cross.url = 'https://cdn.example.com/lib.js';
    expect(worker.run('fetch', cross).responded).toBe(null);
    expect(worker.run('fetch', makeRequest('/api/sync', { method: 'POST' })).responded).toBe(null);
  });

  it('stores the shell\'s own scripts beside it, so a fallback navigation can still start the app', async () => {
    await install();
    const shellHtml = [
      '<!doctype html><html><head>',
      '<script src="/_next/static/chunks/main-abc123.js"></script>',
      '</head><body><script src="/_next/static/chunks/app-def456.js"></script></body></html>',
    ].join('');
    const network = (request) => {
      const url = typeof request === 'string' ? request : request.url;
      return Promise.resolve(url.endsWith('/')
        ? new FakeResponse(shellHtml, { headers: { 'Content-Type': 'text/html' } })
        : new FakeResponse(`body:${url}`));
    };

    const { responded } = worker.run(
      'fetch',
      makeRequest('/', { mode: 'navigate', destination: 'document' }),
      { network },
    );
    expect((await responded).body).toBe(shellHtml);
    await worker.settle();

    // A navigation only falls back to this shell when the network did not
    // answer, so these scripts cannot be fetched at that moment.
    const assets = await worker.caches.open(`forq-assets-${CURRENT}`);
    for (const url of [
      'https://forq.test/_next/static/chunks/main-abc123.js',
      'https://forq.test/_next/static/chunks/app-def456.js',
    ]) {
      expect(await assets.match(url)).toBeTruthy();
    }
  });

  it('never trims the shell\'s scripts out of the asset cache', async () => {
    await install();
    const needed = [
      '/_next/static/chunks/main-abc123.js',
      '/_next/static/chunks/app-def456.js?dpl=release',
    ];
    // The stored shell and the two scripts it needs are the oldest entries,
    // which is exactly what an oldest-first trim removes first.
    await (await worker.caches.open(`forq-shell-${CURRENT}`)).put(
      '/',
      new FakeResponse(needed.map((url) => `<script src="${url}"></script>`).join('')),
    );
    const assets = await worker.caches.open(`forq-assets-${CURRENT}`);
    for (const url of needed) await assets.put(url, new FakeResponse(`body:${url}`));

    for (let i = 0; i < 120; i += 1) {
      const { responded } = worker.run('fetch', makeRequest(`/_next/static/chunk-${i}.js`, { destination: 'script' }), {
        network: () => Promise.resolve(new FakeResponse(`c${i}`)),
      });
      await responded;
      await worker.settle();
    }

    for (const url of needed) {
      expect(await assets.match(`https://forq.test${url}`)).toBeTruthy();
    }
  });

  it('pins the shell it keeps, not a previous version\'s', async () => {
    // An upgrade installs beside the previous version's cache, and
    // `caches.match` searches caches in creation order.
    const previous = await worker.caches.open(`forq-shell-${PREVIOUS}`);
    await previous.put('/', new FakeResponse('<script src="/_next/static/chunks/old-111.js"></script>'));

    worker.run('install', makeRequest('/sw.js'));
    await worker.settle();

    const assets = await worker.caches.open(`forq-assets-${CURRENT}`);
    expect(await assets.match('https://forq.test/_next/static/chunks/old-111.js')).toBeFalsy();
  });
});
