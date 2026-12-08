/* Birthday PWA service worker (v4)
   - Bump VERSION whenever you change any file so phones drop the old cache.
   - Code files (html/css/js): network-first, so a fresh deploy shows up immediately when online.
   - Images/audio: cache-first, so the surprise works fully offline after the first visit.
   - Range requests are answered from cache: iOS Safari asks for audio in byte-ranges and
     breaks if a service worker returns a plain 200 for them. */
const VERSION = 'birthday-p2-v7';
const CORE_CACHE = `${VERSION}-core`;
const RUNTIME_CACHE = `${VERSION}-runtime`;

const CORE_ASSETS = [
  './', './index.html', './style.css', './advanced.css', './script.js', './advanced.js',
  './manifest.json', './offline.html', './og-image.jpg',
  './birthday-card-art.webp', './assets/celebration-overlay.webp', './assets/jyoti-original.webp',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  './icons/icon-192.svg', './icons/icon-512.svg'
];
const MEDIA_ASSETS = [
  './assets/happy-birthday-song.mp3', './assets/welcome-celebration.mp3', './assets/cake-party-beat.mp3',
  './assets/applause-cheering.mp3', './assets/hind-ke-sitara.mp3',
  './assets/shayari-1-tag-kardo.mp3', './assets/shayari-2-birthday-wishes.mp3', './assets/shayari-3-apne-us-dost.mp3'
];

/* One missing file must never abort the whole install, so each asset is cached on its own. */
const cacheEach = (cache, urls) => Promise.allSettled(urls.map(u => cache.add(new Request(u, { cache: 'reload' }))));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CORE_CACHE);
    await cacheEach(cache, CORE_ASSETS);
    await self.skipWaiting();
    cacheEach(cache, MEDIA_ASSETS);                 // media downloads in the background (not awaited)
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => ![CORE_CACHE, RUNTIME_CACHE].includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function rangeFromCache(req) {
  const cached = await caches.match(req.url, { ignoreVary: true });
  if (!cached) return fetch(req);                   // not cached yet: let the network answer the range
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return cached;
  const size = buf.byteLength;
  let start = m[1] === '' ? Math.max(0, size - parseInt(m[2], 10)) : parseInt(m[1], 10);
  let end = m[1] === '' || m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), {
    status: 206, statusText: 'Partial Content',
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes'
    }
  });
}

const putRuntime = (req, res) => { if (res && (res.ok || res.type === 'opaque')) caches.open(RUNTIME_CACHE).then(c => c.put(req, res.clone())); return res; };

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  // Only allow the two exact Google font hosts used by this site; do not trust lookalike domains.
  const fontHost = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !fontHost) return;

  // Page navigations: network first, then any cached copy (?name=… variants included), then offline page.
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res => putRuntime(req, res)).catch(async () =>
      (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./index.html')) || (await caches.match('./offline.html'))));
    return;
  }
  // Audio byte-range requests
  if (req.headers.has('range')) { event.respondWith(rangeFromCache(req)); return; }

  // Code: network first (fresh deploys), fall back to cache offline.
  if (sameOrigin && ['script', 'style', 'document', 'manifest'].includes(req.destination)) {
    event.respondWith(fetch(req).then(res => putRuntime(req, res)).catch(async () =>
      (await caches.match(req, { ignoreSearch: true })) || new Response('', { status: 504, statusText: 'Offline' })));
    return;
  }
  // Everything else (images, audio, fonts): cache first.
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => putRuntime(req, res))
    .catch(() => new Response('', { status: 504, statusText: 'Offline' }))));
});
