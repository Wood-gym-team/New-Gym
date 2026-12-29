# Roadmap

Estado al 2026-12-25. Plan por etapas. Lo inmediato (y quién está en qué) vive en `BITACORA.md` y todo lo que falta, en `docs/auditoria.md`; al terminar algo, márcalo con `[x]` acá y anótalo en la bitácora.

## Ahora

- [ ] Recibir feedback de Italo sobre el prototipo y el mapa de calor.
- [x] Estilo de los ejercicios: animaciones propias con el modelo 3D de Italo (2026-12-25).

## PWA real (versión 1)

- [x] Carpeta `app/` con la PWA: `index.html`, `manifest.webmanifest`, service worker para que funcione sin internet en el gimnasio.
- [x] Pasar la UI del prototipo a la app, leyendo `data/` (vía `app/catalogo.js`).
- [x] App en blanco: el usuario arma sus días y slots en Editar.
- [x] Registro de series (ejercicio usado, posición en la sesión, peso, reps, RIR, drop sets).
- [x] Metas semanales por músculo editables en la app (2026-12-16).
- [ ] Regla de progresión completa (ver bitácora), con sesión anterior y meta de hoy.
- [ ] Conteo semanal ponderado con metas que define el usuario, y aviso del músculo atrasado.
- [x] Día 4 de rescate: la rutina Comodín (2026-12-05).
- [ ] Recorte por falta de tiempo según prioridad del slot.
- [ ] Sugerencia de ejercicio de relleno mientras se espera una máquina.

## Datos en Supabase

- [x] Esquema con cuentas y permisos por usuario (`supabase/esquema.sql`).
- [x] Capa de datos con copia local y sincronización (`app/datos/`).
- [x] Italo crea el proyecto Supabase (`supabase/LEEME.md`) y pasa URL + publishable key.
- [x] Conectar las pantallas de la PWA a `app/datos/`.

## Deploy

- [x] Publicación automática en GitHub Pages desde `main` (`.github/workflows/publicar.yml`).
- [x] Italo activa Pages y agrega las variables (`docs/instalar-en-el-celular.md`).
- [ ] Instalar en el celular como ícono de inicio.

## Después

- [ ] Gráficos de progresión por ejercicio y por músculo.
- [x] Semana suave y planificación por temporada (2026-12-28).
- [ ] Peso corporal y % de grasa (balanza Fitdays).
- [x] Animación propia para los 341 ejercicios (2026-12-25).
- [x] No depender de fotos de afuera (2026-12-25).
