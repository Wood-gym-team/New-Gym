// Aviso "Instalar Woodgym" arriba de la pantalla cuando se abre la app en el navegador.
// - Chrome/Edge/Android: usa el evento beforeinstallprompt y el botón abre la instalación del navegador.
// - iPhone/iPad: no existe ese evento; el botón muestra cómo agregarla a la pantalla de inicio.
// - No sale si la app ya está instalada ni dentro de un iframe (artefacto). En las versiones de prueba (pr/N/)
//   sí sale, para verlo, y la × se recuerda aparte.
// - Al cerrarlo con × no vuelve a salir solo en 14 días, pero en Cuenta queda "Instalar aplicación"
//   (window.WG_INSTALAR: puede() dice si se puede instalar, abrir() lo hace; avisa con el evento 'wg-instalar').
(() => {
  const prueba = location.pathname.match(/\/pr\/\d+\//);
  const CLAVE = 'gym-instalar-cerrado' + (prueba ? '-' + prueba[0] : '');
  const DIAS = 14;
  const instalada = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  let enIframe = true;
  try { enIframe = window.top !== window.self; } catch {}
  if (enIframe) return;
  let cerradoHace = false;
  try {
    const t = Number(localStorage.getItem(CLAVE));
    cerradoHace = !!t && Date.now() - t < DIAS * 864e5;
  } catch {}

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let evento = null;
  let caja = null;
  let yaInstalada = instalada;
  const avisar = () => window.dispatchEvent(new Event('wg-instalar'));
  window.WG_INSTALAR = {
    puede: () => !yaInstalada && (!!evento || ios),
    abrir: () => { mostrar(); if (caja) caja.querySelector('.inst-b').click(); },
  };

  const css = `
.inst { position: fixed; z-index: 90; top: calc(8px + env(safe-area-inset-top, 0px)); left: 50%; transform: translate(-50%, -140%); width: min(448px, calc(100% - 16px)); display: flex; align-items: center; gap: 10px; padding: 8px 6px 8px 10px; background: color-mix(in srgb, var(--surface) 92%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border: 1px solid var(--line); box-shadow: 0 6px 20px rgba(0,0,0,.25); color: var(--ink); font-family: inherit; transition: transform .35s ease; }
.inst.ver { transform: translate(-50%, 0); }
.inst img { width: 34px; height: 34px; border-radius: 8px; flex: none; }
.inst-t { flex: 1; min-width: 0; font-weight: 600; font-size: 14px; line-height: 1.2; }
.inst-b { border: 1px solid color-mix(in srgb, var(--accent) 55%, var(--line)); background: color-mix(in srgb, var(--accent) 19%, var(--surface)); color: var(--ink); font: inherit; font-weight: 600; font-size: 14px; padding: 8px 12px; min-height: 36px; }
.inst-x { border: 0; background: none; color: var(--muted); font-size: 22px; line-height: 1; width: 36px; height: 36px; flex: none; }
.inst-ios { flex-basis: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 14px; padding: 4px 0 2px; }
.inst-ios svg { width: 20px; height: 20px; flex: none; }
.inst.abierto { flex-wrap: wrap; }`;

  // Ícono de Compartir de Safari (cuadro con flecha hacia arriba)
  const compartir = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-label="Compartir"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';

  function cerrar(recordar) {
    if (!caja) return;
    if (recordar) { try { localStorage.setItem(CLAVE, String(Date.now())); } catch {} }
    const c = caja; caja = null;
    c.classList.remove('ver');
    setTimeout(() => c.remove(), 400);
  }

  function mostrar() {
    if (caja || yaInstalada) return;
    if (!document.getElementById('inst-css')) {
      const s = document.createElement('style'); s.id = 'inst-css'; s.textContent = css; document.head.appendChild(s);
    }
    caja = document.createElement('div');
    caja.className = 'inst';
    caja.setAttribute('role', 'region');
    caja.setAttribute('aria-label', 'Instalar la app');
    caja.innerHTML = `<img src="iconos/icono-192.png" alt=""><div class="inst-t">Instalar Woodgym</div><button type="button" class="inst-b">Instalar</button><button type="button" class="inst-x" aria-label="Cerrar">×</button>`;
    caja.querySelector('.inst-x').onclick = () => cerrar(true);
    caja.querySelector('.inst-b').onclick = async () => {
      if (evento) {
        const e = evento; evento = null;
        e.prompt();
        try { await e.userChoice; } catch {}
        cerrar(false);
        avisar();
      } else if (ios && !caja.querySelector('.inst-ios')) {
        caja.classList.add('abierto');
        const p = document.createElement('div');
        p.className = 'inst-ios';
        p.innerHTML = `Toca ${compartir} y luego <b>Agregar a pantalla de inicio</b>`;
        caja.appendChild(p);
      }
    };
    document.body.appendChild(caja);
    requestAnimationFrame(() => requestAnimationFrame(() => caja && caja.classList.add('ver')));
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    evento = e;
    avisar();
    if (!cerradoHace) setTimeout(mostrar, 1500);
  });
  window.addEventListener('appinstalled', () => { yaInstalada = true; evento = null; cerrar(true); avisar(); });
  if (ios && !instalada && !cerradoHace) setTimeout(mostrar, 2000);
})();
