// Dauerhafter lokaler Asset-Cache für Rednitzhembach 3D (umgeht das 10-Minuten-Limit von GitHub Pages).
// - Große, statische Daten (map/*, assets/cars/*, assets/animals/*, assets/tex/*, assets/audio/*, *.hdr, *.jpg, *.bin, *.bc1, *.etc, *.glb): Cache-First
// - HTML & JSON-Kataloge: Network-First mit Cache-Fallback, damit neue Versionen & Updates sofort erscheinen!

const ASSET_CACHE = 'rednitz-assets-v5';
const RUNTIME_CACHE = 'rednitz-runtime-v5';
const MAP_TILE_CACHE = 'rednitz-maptiles-v1';
const MAX_MAP_TILES = 600;

const IMMUTABLE_RE = /(\.(?:bc1|etc|ktx2|bin|gz|glb|hdr|ogg|mp3|wav|jpg|jpeg|png|webp|wasm|ttf|woff2?)(?:\?|$))/i;
const HASHED_BUNDLE_RE = /\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(?:js|css)$/i;
const DATA_JSON_RE = /(?:\/map\/[^/]+\.json|\/(?:infra|street|trails|places-info)\.json)$/i;
const MAP_TILE_HOSTS = new Set([
  'tile.openstreetmap.org',
  'tile.opentopomap.org',
  'geoservices.bayern.de',
]);

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== ASSET_CACHE && k !== RUNTIME_CACHE && k !== MAP_TILE_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  for (let i = 0; i < excess; i++) cache.delete(keys[i]).catch(() => {});
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Externe Kartenkacheln (OSM, OpenTopoMap, Bayern-WMS) dauerhaft cachen -> 0-ms-Zoomen/Verschieben auch nach Updates!
  if (MAP_TILE_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.open(MAP_TILE_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreVary: true });
        if (cached) return cached;
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) {
          cache.put(req, res.clone()).then(() => trimCache(MAP_TILE_CACHE, MAX_MAP_TILES)).catch(() => {});
        }
        return res;
      })
    );
    return;
  }

  // Nur eigene Origin cachen (keine anderen externen APIs, kein version.json)
  if (url.origin !== self.location.origin || url.pathname.endsWith('/version.json')) return;

  const isImmutable = IMMUTABLE_RE.test(url.pathname) || HASHED_BUNDLE_RE.test(url.pathname);

  if (isImmutable) {
    // Cache-First: nach dem ersten Laden ~0 ms Netzwerklatenz für Karte, Texturen, 3D-Modelle & gehashte Bundles
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreVary: true });
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.ok && res.status === 200) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      })
    );
    return;
  }

  // Stale-While-Revalidate für große Kartendaten-JSONs (roads.json, osm.json, buildings.json, places-info.json …):
  // Sofortiger 0-ms-Start aus dem Cache + leise Hintergrund-Aktualisierung!
  if (DATA_JSON_RE.test(url.pathname) && !url.pathname.endsWith('/map/meta.json')) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreVary: true });
        const net = fetch(req).then((res) => {
          if (res && res.ok && res.status === 200) cache.put(req, res.clone()).catch(() => {});
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // Network-First für index.html, credits.html -> neue Versionen erscheinen sofort!
  event.respondWith(
    caches.open(RUNTIME_CACHE).then(async (cache) => {
      try {
        const res = await fetch(req);
        if (res && res.ok && res.status === 200) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      } catch {
        const cached = await cache.match(req);
        if (cached) return cached;
        throw new Error('Offline und nicht im Cache');
      }
    })
  );
});
