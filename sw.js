// Livada Bunicii – service worker
// Progresul jocului e în localStorage, NU în cache: schimbarea versiunii de aici nu îl atinge.
const VER = 'livada-v3';
const CORE = [
  './', 'index.html', 'css/style.css?v=3', 'js/game.js?v=3',
  'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const put = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(VER).then(c => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;

  // Imagini din assets/ și iconițe: întâi din cache (nu se schimbă des, au nume fixe)
  if (same && (url.pathname.includes('/assets/') || /icon-\d+\.png$/.test(url.pathname))) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(req, res))));
    return;
  }

  // Fonturi Google: din cache, actualizate în fundal
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(r => {
      const net = fetch(req).then(res => put(req, res)).catch(() => r);
      return r || net;
    }));
    return;
  }

  // Pagina, codul și stilurile: întâi din rețea (ca actualizările să ajungă), altfel din cache
  e.respondWith(
    fetch(req).then(res => put(req, res)).catch(() =>
      caches.match(req).then(r => r ||
        caches.match(req, { ignoreSearch: true }).then(r2 => r2 ||
          (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
    )
  );
});
