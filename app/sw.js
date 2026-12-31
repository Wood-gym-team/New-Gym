// Service worker: deja la app usable sin señal en el gimnasio.
// - Archivos de la app: la copia guardada primero (Franco 2026-12-22), así abre al tiro aun con mala señal. Las versiones
//   nuevas llegan por detrás: al publicar cambia este archivo, el navegador baja la versión entera aparte y, recién
//   cuando está completa, reemplaza a la anterior y la app se recarga (ver el final de index.html).
// - Lo demás del sitio: primero la red y, si no hay señal, tarda más de 3 s o responde con error, la copia guardada.
// - Ejercicios en movimiento y fondos: la copia guardada primero (un dibujo corregido cambia su ?v=). La letra va con los archivos de la app.
// - Supabase no pasa por acá: la capa de datos ya guarda todo en el celular.
// - Las versiones de prueba de los PR (pr/N/) tampoco: tienen su propio service worker.
const VERSION = '__VERSION__';
const APP = `gym-app-${VERSION}`;
const FOTOS = 'gym-fotos-1';
const PRUEBAS = new URL('pr/', self.registration.scope).pathname;
const BASE = [
  './', 'index.html', 'catalogo.js', 'muneco.js', 'muneco-3d.js', 'muneco-3d-datos.js', 'parecido.js', 'reparto.js', 'armar-rutina.js', 'mapa-muscular-madera-dorada.webp', 'config.js', 'errores.js', 'manifest.webmanifest', 'instalar.js', 'cuenta.js', 'foto-perfil.js', 'fisico.js', 'personaliza.js', 'peso.js', 'habitos.js', 'metas-mias.js', 'progreso.js', 'rachas.js', 'inicio.js', 'burbuja.js',
  'ejercicios.js', 'filtros.js', 'temporada.js', 'versiones.js', 'plan.js', 'adaptar.js', 'comodin.js', 'rutinas-base.js',
  'carpetas.js', 'nombres.js', 'semana.js', 'editar-rutina.js', 'arrastrar.js',
  'fuentes.js', 'ciencia.js', 'porque.js', 'sesion.js', 'ritmo.js', 'reloj.js', 'segundos.js', 'cardio.js', 'resumen.js', 'notificaciones.js', 'notas.js', 'guardar.js', 'marcar.js',
  'datos/index.js', 'datos/local.js', 'datos/remoto.js', 'datos-demo.js',
  'fuentes/google-sans.woff2',
  'iconos/icono-192.png', 'iconos/insignia.png', 'iconos/icono-512.png', 'iconos/favicon.ico', 'iconos/logo-madera.webp', 'iconos/logo-wood.png', 'iconos/logo-apilado-madera.webp', 'iconos/logo-apilado-wood.png', 'iconos/paginas/progreso.webp',
  'iconos/paginas/entrenamiento.webp',
  'fondos/tronco-wood.webp', 'fondos/tronco-wood-foco.webp', // el fondo que viene puesto
];

// En el computador (sin publicar) no hay versión: se pide siempre a la red para ver los cambios.
const PUBLICADA = !VERSION.startsWith('__');
const OPCIONALES = ['config.js']; // no está si la app se publica sin Supabase

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(APP);
    // Todo o nada: si falta un archivo o llega de otra versión, la instalación falla, se sigue con la anterior y el
    // navegador reintenta después. ?v= evita copias viejas a medio camino.
    try {
      await Promise.all(BASE.map(async (u) => {
        const r = await fetch(new Request(PUBLICADA ? `${u}?v=${VERSION}` : u, { cache: 'reload' }));
        if (!r.ok) { if (OPCIONALES.includes(u)) return; throw new Error(`${u}: ${r.status}`); }
        if (u === 'index.html' && !(await r.clone().text()).includes(VERSION)) throw new Error('index.html de otra versión');
        await c.put(u, r);
      }));
    } catch (err) { await caches.delete(APP); throw err; }
    await self.skipWaiting();
  })());
});

// A veces Chrome deja la versión nueva bajada pero sin activar, aunque ya se pidió arriba: la app lo pide de nuevo (2026-12-23).
self.addEventListener('message', (e) => { if (e.data === 'activar') e.waitUntil(self.skipWaiting()); });

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gym-app-') && k !== APP) await caches.delete(k);
    // las fotos viejas de GitHub ya no se usan (2026-12-25): se sacan del celular
    const fotos = await caches.open(FOTOS); for (const k of await fotos.keys()) if (k.url.startsWith('https://raw.githubusercontent.com/')) await fotos.delete(k);
    await self.clients.claim();
  })());
});

// Notificaciones (2026-12-31): las manda supabase/functions/avisos y las calcula notificaciones.js.
const ventanas = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => { const u = new URL(c.url); return u.href.startsWith(self.registration.scope) && !u.pathname.startsWith(PRUEBAS); });
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* llegó vacío: igual hay que mostrar algo, si no el celular quita el permiso */ }
  e.waitUntil((async () => {
    const etiqueta = d.grupo === 'vivo' ? 'vivo' : 'woodgym';
    await self.registration.showNotification(d.titulo || 'Woodgym', { body: d.cuerpo || 'Tienes algo nuevo en tu entrenamiento.', tag: etiqueta, renotify: true, lang: 'es', icon: 'iconos/icono-192.png', badge: 'iconos/insignia.png', data: { ruta: d.ruta || 'inicio' }, ...(d.grupo === 'vivo' ? { vibrate: [200, 100, 200] } : {}) });
    // volvió justo a la app: el descanso ya se ve y suena ahí
    if (d.grupo === 'vivo' && (await ventanas()).some((c) => c.visibilityState === 'visible')) for (const n of await self.registration.getNotifications({ tag: etiqueta })) n.close();
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const ruta = e.notification.data?.ruta || 'inicio';
  e.waitUntil((async () => {
    const [c] = await ventanas();
    if (c) { await c.focus().catch(() => {}); c.postMessage({ abrir: ruta }); } else await self.clients.openWindow(`./?abrir=${encodeURIComponent(ruta)}`);
  })());
});

const conTiempo = (p, ms) => new Promise((ok, mal) => { const t = setTimeout(() => mal(new Error('lento')), ms); p.then((r) => { clearTimeout(t); ok(r); }, (e) => { clearTimeout(t); mal(e); }); });

async function redPrimero(req) {
  const c = await caches.open(APP);
  const guardada = async () => await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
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
    if (g) { red.catch(() => {}); return g; }
    return red; // no hay copia: que espere a la red
  }
}

const PROPIOS = new Set(BASE.map((u) => new URL(u, self.registration.scope).pathname));
async function copiaPrimero(req) {
  const c = await caches.open(APP), g = await c.match(req, { ignoreSearch: true });
  if (!g) return redPrimero(req);
  // Si la página se mudó de dirección, la copia la dejaría congelada (pasó el 2026-12-07): se mira por detrás y, si
  // hay redirección, se borra la copia de la página (no la de
  // sus archivos, que la apertura en curso todavía usa) y la próxima apertura sigue a la dirección nueva.
  if (req.mode === 'navigate') {
    fetch(req.url, { cache: 'no-cache', redirect: 'manual' }).then((r) => { if (r.type === 'opaqueredirect') return Promise.all(['./', 'index.html'].map((x) => c.delete(x))); }).catch(() => {});
  }
  return g;
}

async function guardadoPrimero(req) {
  const c = await caches.open(FOTOS);
  const g = await c.match(req.url);
  if (g) return g;
  const r = await fetch(req.url);
  if (r.ok) c.put(req.url, r.clone()).then(async () => { // si llegó un dibujo nuevo (?v=2), se bota el anterior
    for (const k of await c.keys(req.url, { ignoreSearch: true })) if (k.url !== req.url) await c.delete(k);
  });
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin && u.pathname.startsWith(PRUEBAS)) return;
  if (u.origin === self.location.origin && PUBLICADA && PROPIOS.has(u.pathname)) { e.respondWith(copiaPrimero(req)); return; }
  // ejercicios en movimiento (app/mov/) y dibujos del fondo (app/fondos/, 2026-12-25): se guardan la primera vez; si un dibujo cambia, cambia su ?v= (Italo 2026-12-17).
  // Igual el muñeco mujer de Inicio (2026-12-26): solo lo baja quien lo usa
  if (u.origin === self.location.origin && /\/(mov\/(mujer\/)?[^/]+\.(webp|avif)|fondos\/[^/]+\.webp|muneco-3d-mujer\.js)$/.test(u.pathname)) { e.respondWith(guardadoPrimero(req)); return; }
  if (u.origin === self.location.origin) e.respondWith(redPrimero(req));
});
