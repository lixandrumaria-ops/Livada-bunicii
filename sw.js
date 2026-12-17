// Livada Bunicii – service worker
// Progresul jocului e în localStorage, NU în cache: schimbarea versiunii de aici nu îl atinge.
const VER = 'livada-v5';
const CORE = [
  './', 'index.html', 'css/style.css?v=5', 'js/game.js?v=5',
  'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  // grafica Livezii (primăvară) – ~1 MB, ca jocul să meargă și fără internet
  'assets/livada/primavara/fundal.webp',
  'assets/livada/primavara/nori.webp',
  'assets/livada/primavara/buruiana_1.webp',
  'assets/livada/primavara/buruiana_2.webp',
  'assets/livada/primavara/buruiana_3.webp',
  'assets/livada/primavara/gard_rupt.webp',
  'assets/livada/primavara/gard_nou.webp',
  'assets/livada/primavara/casa_veche.webp',
  'assets/livada/primavara/casa_renovata.webp',
  'assets/livada/primavara/fantana.webp',
  'assets/livada/primavara/banca.webp',
  'assets/livada/primavara/flori_hortensii.webp',
  'assets/livada/primavara/flori_lavanda.webp',
  'assets/livada/primavara/flori_margarete.webp',
  'assets/livada/primavara/cutie_postala.webp',
  'assets/livada/primavara/mar.webp',
  'assets/livada/primavara/leagan.webp',
  'assets/livada/primavara/straturi_legume.webp',
  'assets/livada/primavara/iaz.webp',
  'assets/livada/primavara/rata.webp',
  'assets/livada/primavara/stup.webp',
  'assets/livada/primavara/pisica.webp',
  'assets/livada/primavara/pisica_clipit.webp',
  'assets/livada/primavara/felinar.webp',
  'assets/livada/primavara/sperietoare.webp',
  'assets/livada/primavara/foisor.webp',
  'assets/livada/primavara/bunica.webp',
  'assets/livada/primavara/bunica_clipit.webp',
  'assets/livada/primavara/bunica_bucurie.webp',
  'assets/livada/primavara/caine.webp',
  'assets/livada/primavara/caine_clipit.webp',
  'assets/livada/primavara/prim_plan.webp'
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
