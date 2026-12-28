// Permite que la página de prueba abra aunque no haya internet (usa la última copia guardada)
const CACHE = 'joscafe-prueba-v1';
const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js'];
const PAGINA = new URL('prueba.html', self.location).href;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([PAGINA, ...LIBS].map(u => c.add(new Request(u, {mode: 'cors'}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = e.request.url.split('?')[0].split('#')[0];
  if (e.request.method !== 'GET' || (url !== PAGINA && !LIBS.includes(url))) return;
  // Primero internet (para recibir cambios); si no hay, la copia guardada
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(url, copia)); }
    return r;
  }).catch(() => caches.match(url)));
});
