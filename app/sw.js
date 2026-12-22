// Service worker: deja la app usable sin señal en el gimnasio.
// - Archivos de la app: primero la red (para recibir arreglos al tiro) y, si no hay señal,
//   tarda más de 3 s o el servidor responde con error (404, 500…), la copia guardada.
// - Fotos de ejercicios y fuentes: la copia guardada primero (no cambian).
// - Supabase no pasa por acá: la capa de datos ya guarda todo en el celular.
// - Las versiones de prueba de los PR (pr/N/) tampoco: tienen su propio service worker.
const VERSION = '__VERSION__';
const APP = `gym-app-${VERSION}`;
const FOTOS = 'gym-fotos-1';
const PRUEBAS = new URL('pr/', self.registration.scope).pathname;
const BASE = [
  './', 'index.html', 'catalogo.js', 'muneco.js', 'armar-rutina.js', 'mapa-muscular-madera-dorada.webp', 'config.js', 'manifest.webmanifest', 'instalar.js',
  'datos/index.js', 'datos/local.js', 'datos/remoto.js', 'datos-demo.js',
  'fuentes/woodgym-regular.woff', 'fuentes/woodgym-semibold.woff',
  'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/favicon.ico', 'iconos/logo.png', 'iconos/marca-wood.png', 'iconos/marca-gym.png', 'iconos/paginas/progreso.webp',
  'iconos/paginas/entrenamiento.webp', 'iconos/paginas/cuenta.webp',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(APP);
    // uno por uno: si falta config.js (copia local sin Supabase) no se cae todo
    await Promise.all(BASE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gym-app-') && k !== APP) await caches.delete(k);
    await self.clients.claim();
  })());
});

const conTiempo = (p, ms) => new Promise((ok, mal) => { const t = setTimeout(() => mal(new Error('lento')), ms); p.then((r) => { clearTimeout(t); ok(r); }, (e) => { clearTimeout(t); mal(e); }); });

// Con señal mala, el primer archivo que no llega a tiempo basta para saberlo: los demás salen al tiro de la copia guardada.
// Antes cada tanda (página, código, datos) esperaba sus propios 3 s y abrir la app tomaba unos 13 s. Además así
// no se mezclan archivos de dos versiones.
let malaHasta = 0;
const senalMala = () => { malaHasta = Date.now() + 15000; };
async function redPrimero(req) {
  const c = await caches.open(APP);
  const guardada = async () => await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
  if (req.mode !== 'navigate' && Date.now() < malaHasta) { const g = await guardada(); if (g) return g; }
  // cache: 'no-cache' (Franco 2026-12-11): GitHub Pages manda max-age=600 y sin esto el navegador entregaba
  // su copia de hasta 10 minutos aunque hubiera versión nueva. Así pregunta siempre (si no cambió, responde 304 y es liviano).
  const red = fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; });
  try {
    const r = await conTiempo(red, 3000);
    // Si la página se mudó (2026-12-07: de wood-gym-team.github.io/New-Gym/ a woodgym.fit), seguir
    // la redirección. Antes se entregaba la copia guardada y la app instalada en la dirección vieja
    // quedaba congelada en esa versión, sin poder leer pr/lista.json ("Sin conexión").
    if (r.type === 'opaqueredirect') return r;
    if (r.ok) return r;
    return await guardada() || r; // el servidor respondió con error: mejor la copia, si hay
  } catch {
    const g = await guardada();
    if (g) { senalMala(); red.catch(() => {}); return g; }
    return red; // no hay copia: que espere a la red
  }
}

// Íconos de los encabezados (Italo 2026-12-11): se entregan al tiro desde la copia guardada y se
// actualizan por detrás, así la pose no espera a la red al cambiar de pestaña.
const ICONOS = BASE.filter((u) => u.startsWith('iconos/')).map((u) => new URL(u, self.registration.scope).pathname);
async function iconoAlTiro(req) {
  const c = await caches.open(APP);
  const g = await c.match(req, { ignoreSearch: true });
  const red = fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; });
  if (g) { red.catch(() => {}); return g; }
  return red;
}

async function guardadoPrimero(req) {
  const c = await caches.open(FOTOS);
  const g = await c.match(req.url);
  if (g) return g;
  // las fotos de GitHub y Google Fonts permiten CORS: se guardan como respuesta normal (no opaca)
  const r = await fetch(req.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(req));
  if (r.ok || r.type === 'opaque') c.put(req.url, r.clone());
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin && u.pathname.startsWith(PRUEBAS)) return;
  if (u.origin === self.location.origin && ICONOS.includes(u.pathname)) { e.respondWith(iconoAlTiro(req)); return; }
  // fotos chicas de los ejercicios (app/fotos/): no cambian, se guardan la primera vez (Italo 2026-12-17)
  if (u.origin === self.location.origin && /\/fotos\/[^/]+\.jpg$/.test(u.pathname)) { e.respondWith(guardadoPrimero(req)); return; }
  if (u.origin === self.location.origin) { e.respondWith(redPrimero(req)); return; }
  if (u.hostname === 'raw.githubusercontent.com' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(guardadoPrimero(req));
  }
});
