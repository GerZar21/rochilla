/* Funcionamiento sin conexión: primero la red (para tener siempre la última versión) y, si no hay, la copia guardada. */
const CACHE = 'mi-rodilla-v8'; /* el prefijo es interno (nombre antiguo de la app); solo se sube el número */
const ARCHIVOS = ['./', './index.html', './estilos.css?v=8', './app.js?v=8', './protocolo.js?v=8', './aprender.js?v=8', './dibujos.js?v=8', './manifest.webmanifest', './iconos/icono-192.png', './iconos/icono-180.png', './iconos/icono-512.png', './iconos/icono-512-maskable.png', './iconos/logo.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  /* Con buena red, la última versión. Si en 3 segundos no ha llegado (metro, hospital, sótano), se abre la guardada. */
  const red = fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); } return r; });
  const guardada = () => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  const ESPERA = new Promise(ok => setTimeout(ok, 3000));
  e.respondWith(Promise.race([red.catch(() => null), ESPERA.then(() => null)]).then(r => r || guardada()).then(r => r || red));
  e.waitUntil(red.catch(() => {}));
});
