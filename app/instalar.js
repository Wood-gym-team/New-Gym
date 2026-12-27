// Instalar Woodgym desde el navegador.
// - Aviso arriba al abrir la app en el navegador (Chrome/Edge/Android con beforeinstallprompt; iPhone con el paso de Compartir).
//   Con × no vuelve a salir solo en 14 días.
// - Botón fijo "Instalar app" bajo el logo de Inicio (Italo, 2026-12-09), siempre en el navegador:
//   con el evento abre la instalación; sin él muestra cómo hacerlo desde el menú del navegador.
//   Si la app ya está instalada (getInstalledRelatedApps, Chrome en Android), dice "Abrir aplicación".
// - window.WG_INSTALAR: estado() → 'instalar' | 'abrir' | null (dentro de la app), abrir() hace lo que toca.
//   Avisa los cambios con el evento 'wg-instalar'.
// - Nada de esto corre dentro de un iframe (artefacto). En pr/N/ la × se recuerda aparte.
(() => {
  const prueba = location.pathname.match(/\/pr\/\d+\//);
  const CLAVE = 'gym-instalar-cerrado' + (prueba ? '-' + prueba[0] : '');
  const DIAS = 14;
  const dentroDeLaApp = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  let enIframe = true;
  try { enIframe = window.top !== window.self; } catch {}
  if (enIframe) return;
  let cerradoHace = false;
  try {
    const t = Number(localStorage.getItem(CLAVE));
    cerradoHace = !!t && Date.now() - t < DIAS * 864e5;
  } catch {}

  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua);
  let evento = null;
  let caja = null;
  let instalada = false;
  const avisar = () => window.dispatchEvent(new Event('wg-instalar'));
  window.WG_INSTALAR = {
    estado: () => dentroDeLaApp ? null : instalada && !evento ? 'abrir' : 'instalar',
    abrir: () => accion(true),
  };

  // ¿Ya está instalada? Chrome en Android (y en computador) lo dice si el manifiesto se nombra a sí mismo
  // en related_applications. En iPhone no hay forma de saberlo.
  if (!dentroDeLaApp && navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then((apps) => {
      if (apps && apps.length) { instalada = true; avisar(); }
    }).catch(() => {});
  }

  const css = `
.inst { position: fixed; z-index: 90; top: calc(8px + env(safe-area-inset-top, 0px)); left: 50%; transform: translate(-50%, -140%); width: min(448px, calc(100% - 16px)); display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 8px 6px 8px 10px; background: color-mix(in srgb, var(--surface) 92%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border: 1px solid var(--line); box-shadow: 0 6px 20px rgba(0,0,0,.25); color: var(--ink); font-family: inherit; transition: transform .35s ease; }
.inst.ver { transform: translate(-50%, 0); }
/* entrenando tapaba el cronómetro, la pausa y el ■ (Franco 2026-12-27) */
html:has(.sw-stop) .inst { display: none; }
.inst img { width: 34px; height: 34px; border-radius: 8px; flex: none; }
.inst-t { flex: 1; min-width: 0; font-weight: 600; font-size: var(--t-texto); line-height: 1.2; }
.inst-b { border: 1px solid color-mix(in srgb, var(--accent) 55%, var(--line)); background: color-mix(in srgb, var(--accent) 19%, var(--surface)); color: var(--ink); font: inherit; font-weight: 600; font-size: var(--t-texto); padding: 8px 12px; min-height: 36px; }
.inst-x { border: 0; background: none; color: var(--muted); font-size: var(--t-numero); line-height: 1; width: 36px; height: 36px; flex: none; }
.inst-p { flex-basis: 100%; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px; font-size: var(--t-texto); padding: 4px 0 2px; text-align: center; }
.inst-p svg { width: 20px; height: 20px; flex: none; }
.inst-n { order: 9; flex-basis: 100%; margin: 0; padding: 6px 4px 2px; border-top: 1px solid var(--line); font-size: var(--t-chico); line-height: 1.35; color: var(--muted); text-align: center; }`;

  // Íconos: Compartir de Safari y los tres puntos del menú de Chrome
  const compartir = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-label="Compartir"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  const menu = '<svg viewBox="0 0 24 24" fill="currentColor" aria-label="Menú"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  // Por qué se instala desde la web (Italo, 2026-12-09): para que quien no nos conoce confíe.
  const NOTA = 'Woodgym está en marcha blanca, el paso previo para postular a Google Play y App Store. Por eso se instala directo desde woodgym.fit: es segura y no descarga archivos.';

  function cerrar(recordar) {
    if (!caja) return;
    if (recordar) { try { localStorage.setItem(CLAVE, String(Date.now())); } catch {} }
    const c = caja; caja = null;
    c.classList.remove('ver');
    setTimeout(() => c.remove(), 400);
  }

  function pista(html) {
    if (!caja) return;
    let p = caja.querySelector('.inst-p');
    if (!p) { p = document.createElement('div'); p.className = 'inst-p'; caja.appendChild(p); }
    p.innerHTML = html;
  }

  function mostrar(titulo = 'Instalar Woodgym', boton = 'Instalar') {
    if (dentroDeLaApp) return;
    if (!caja) {
      if (!document.getElementById('inst-css')) {
        const s = document.createElement('style'); s.id = 'inst-css'; s.textContent = css; document.head.appendChild(s);
      }
      caja = document.createElement('div');
      caja.className = 'inst';
      caja.setAttribute('role', 'region');
      caja.innerHTML = '<img src="iconos/icono-192.png" alt=""><div class="inst-t"></div><button type="button" class="inst-b"></button><button type="button" class="inst-x" aria-label="Cerrar">×</button>';
      caja.querySelector('.inst-x').onclick = () => cerrar(true);
      caja.querySelector('.inst-b').onclick = () => accion(true);
      document.body.appendChild(caja);
      requestAnimationFrame(() => requestAnimationFrame(() => caja && caja.classList.add('ver')));
    }
    caja.setAttribute('aria-label', titulo);
    caja.querySelector('.inst-t').textContent = titulo;
    caja.querySelector('.inst-b').textContent = boton;
    caja.querySelector('.inst-b').hidden = false;
  }

  // La aclaración sale solo al tocar Instalar o Abrir, nunca en el aviso inicial ni junto al botón (Italo, 2026-12-09).
  function nota() {
    if (!caja || caja.querySelector('.inst-n')) return;
    const n = document.createElement('p'); n.className = 'inst-n'; n.textContent = NOTA; caja.appendChild(n);
  }

  async function accion(desdeAviso) {
    if (dentroDeLaApp) return;
    if (evento) {
      // Primero la aclaración con su propio botón; recién al confirmar se abre la ventana de Chrome,
      // que si no tapa la aclaración (Italo, 2026-12-09).
      if (!caja || !caja.dataset.listo) {
        mostrar('Instalar Woodgym', 'Instalar app');
        nota();
        caja.dataset.listo = '1';
        return;
      }
      const e = evento; evento = null;
      e.prompt();
      try { await e.userChoice; } catch {}
      cerrar(false);
      avisar();
      return;
    }
    if (instalada) {
      mostrar('Woodgym ya está instalada', 'Abrir');
      nota();
      if (desdeAviso && android) {
        // Android: pedirle al sistema que abra esta dirección con la app instalada; si no puede, se queda aquí.
        const aqui = location.href.split('#')[0];
        location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(aqui)};end`;
      }
      pista('Ábrela desde el ícono <b>Woodgym</b> de tu pantalla de inicio');
      return;
    }
    mostrar();
    nota();
    caja.querySelector('.inst-b').hidden = true; // sin evento el botón no puede hacer más: manda la pista
    if (ios) pista(`Toca ${compartir} y luego <b>Agregar a pantalla de inicio</b>`);
    else if (android) pista(`Toca ${menu} arriba y luego <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>`);
    else pista(`En el menú ${menu} del navegador, elige <b>Instalar Woodgym</b>`);
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    evento = e;
    instalada = false;
    avisar();
    if (!cerradoHace) setTimeout(() => mostrar(), 1500);
  });
  window.addEventListener('appinstalled', () => { instalada = true; evento = null; cerrar(true); avisar(); });
  if (ios && !dentroDeLaApp && !cerradoHace) setTimeout(() => mostrar(), 2000);
})();
