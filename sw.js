// Guarda la app en el teléfono para que abra sin internet.
// Al publicar una versión nueva, cambia V para que se descargue.
const V = 'mt-v24';
const FONTS = 'mt-fonts';
const V3D = 'mt-3d';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V && k !== FONTS && k !== V3D).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  if (u.origin === location.origin) {
    if (r.mode === 'navigate') {
      // Abre al tiro desde el teléfono y actualiza en segundo plano.
      e.respondWith(caches.open(V).then(c => c.match('index.html').then(hit => {
        const net = fetch(r).then(res => { if (res.ok) c.put('index.html', res.clone()); return res; });
        return hit || net;
      })).catch(() => caches.match('index.html')));
      return;
    }
    if (u.pathname.endsWith('/three.module.min.js') || u.pathname.endsWith('/cuerpo.bin')) {
      // El motor 3D y el cuerpo se descargan la primera vez que abres un ejercicio en 3D y quedan guardados.
      e.respondWith(caches.open(V3D).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
      return;
    }
    e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
    return;
  }

  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(hit => hit || fetch(r).then(res => {
      c.put(r, res.clone());
      return res;
    }))));
  }
});
