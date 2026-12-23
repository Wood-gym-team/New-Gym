// Registro de errores de la app (Franco 2026-12-22): si algo falla en el celular de alguien, nos enteramos.
// Sin datos personales: no se guarda quién fue, y del error solo va el mensaje limpio, el lugar del código, la
// pantalla, la versión y el tipo de aparato. Espera en el celular y sube con la sincronización (datos/index.js).
// Se carga primero para alcanzar a ver también lo que falle al abrir.
(() => {
  const CLAVE = 'gym-errores-cola', MAX = 20;
  const leer = () => { try { const c = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(c) ? c : []; } catch { return []; } };
  const guardar = (c) => { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch { /* sin espacio: se pierde el aviso, no la app */ } };

  // Lo que va entre comillas puede ser algo que escribió la persona: se quita. Solo se deja el nombre de la propiedad
  // en «(reading 'x')», que es del código y sirve para encontrar la falla.
  const limpiar = (t) => String(t || '').split('\n')[0]
    .replace(/\((reading|setting) '([\w$]{1,40})'\)/g, '($1 $2)')
    .replace(/"[^"]*("|$)|'[^']*('|$)|`[^`]*(`|$)|«[^»]*(»|$)/g, '…')
    .replace(/\S+@\S+/g, '…').replace(/\b\w+:\/\/\S+/g, '…')
    .replace(/[0-9a-f]{8}-[0-9a-f-]{20,}/gi, '…').replace(/\d+([.,]\d+)?/g, '#').slice(0, 200);
  // Solo función, archivo y línea de los primeros pasos; el resto de la dirección no va.
  const lugar = (pila) => String(pila || '').split('\n')
    .map((l) => { const m = l.match(/([\w.-]+\.js|\/)(?:\?[^:\s]*)?:(\d+):(\d+)\)?\s*$/); if (!m) return null;
      const f = (l.match(/at (?:async )?([\w$.]+) \(/) || l.match(/^([\w$.]+)@/) || [])[1];
      return `${f ? f + ' ' : ''}${m[1] === '/' ? 'index.html' : m[1]}:${m[2]}`; })
    .filter(Boolean).slice(0, 5).join(' < ').slice(0, 400);
  const aparato = () => {
    const u = navigator.userAgent, ios = /iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
    const n = (u.match(/(?:Chrome|CriOS|Version|Firefox)\/(\d+)/) || [])[1] || '';
    return `${ios ? 'iPhone' : /Android/.test(u) ? 'Android' : 'Computador'} · ${/Firefox/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : 'Safari'} ${n}`.trim();
  };

  function anotar(e, donde) {
    try {
      if (!e || e.estado === 0 || e.estado === 401 || e.name === 'AbortError') return; // sin señal o sin sesión: no es una falla
      const mensaje = limpiar(e.message || e);
      if (!mensaje || /^Script error|Failed to fetch|Load failed|NetworkError|ResizeObserver loop/i.test(mensaje)) return;
      const f = { mensaje: donde ? `${donde}: ${mensaje}` : mensaje, lugar: lugar(e.stack), version: window.GYM_VERSION || 'local',
        pantalla: (window.GYM_PANTALLA && window.GYM_PANTALLA()) || 'abriendo', aparato: aparato() };
      const cola = leer(), igual = cola.find((x) => ['mensaje', 'lugar', 'version', 'pantalla', 'aparato'].every((k) => x[k] === f[k]));
      if (igual) igual.veces = Math.min(1000, igual.veces + 1);
      else if (cola.length < MAX) cola.push({ ...f, veces: 1 });
      else return;
      guardar(cola);
    } catch { /* anotar un error nunca puede botar la app */ }
  }
  addEventListener('error', (ev) => { if (ev.error || ev.message) anotar(ev.error || { message: ev.message, stack: `${ev.filename}:${ev.lineno}:${ev.colno}` }); });
  addEventListener('unhandledrejection', (ev) => anotar(ev.reason));

  // Saca la cola para mandarla; lo que no se pudo mandar vuelve con devolver().
  window.GYM_ERRORES = { anotar, leer,
    sacar() { const c = leer(); if (c.length) guardar([]); return c; },
    devolver(xs) { guardar([...xs, ...leer()].slice(0, MAX)); } };
})();
