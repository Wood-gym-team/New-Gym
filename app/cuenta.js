// Pantalla de Cuenta: ingreso, perfil, experiencia y ayudas, aviso de descanso, diseño, tus datos, conector de IA,
// ajustes de administrador (uso, errores, versiones de prueba) y modo pruebas.
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, DB, render, enCola…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Los botones van en CUENTA_ACC (dibujan ellos mismos); uso…, aviso… y guia…, en AJUSTES_ACC, al final (dibuja act()).
// ---------- Cuenta ----------
// Logo de Google (sus colores oficiales van dentro del dibujo, no en el tema)
const G_LOGO = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
function errorGoogle(err) {
  const m = String(err && err.message || err);
  return err && err.estado === 0 ? 'Sin conexión. Para entrar la primera vez necesitas señal.'
    : /provider is not enabled|unsupported provider/i.test(m) ? 'El inicio con Google todavía no está activado en Supabase.'
    : /otp_expired|expired|invalid.*link/i.test(m) ? 'El enlace del correo venció o ya se usó. Entra con tu correo y contraseña.'
    : /access_denied|cancel/i.test(m) ? 'Se canceló el inicio con Google.'
    : `No se pudo entrar con Google: ${m}`;
}
function viewLogin() {
  const L = S.loginF || {};
  const crear = L.modo === 'crear';
  const titulo = !CONFIG ? 'Conectar con la nube' : L.revisar ? 'Activa tu cuenta' : crear ? 'Crea tu cuenta' : 'Entra a tu cuenta';
  // Portada (Franco 2026-12-24): la marca arriba, un solo botón que manda y lo demás como enlace
  return `<main class="app lg">
    ${S.loginVolver ? '<button class="top-atras lg-volver" data-a="lgVolver" aria-label="Volver a la app"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg></button>' : ''}
    <header class="lg-marca${crear || L.revisar ? ' chica' : ''}"><span class="logo apilado" role="img" aria-label="Woodgym"></span>
      <h1>${titulo}</h1>${crear || L.revisar || !CONFIG ? '' : '<p class="muted">Registra tus series y sabe cuándo subir el peso.</p>'}</header>
    ${!CONFIG ? `<section class="lg-form">
      <p class="small muted">Esta copia no trae los datos de Supabase. Pega la Project URL y la publishable key (la pública, empieza con sb_publishable_). Quedan solo en este celular.</p>
      <input class="txt" id="cfgUrl" placeholder="https://xxxx.supabase.co" autocomplete="off">
      <input class="txt" id="cfgKey" placeholder="sb_publishable_..." autocomplete="off">
      <button class="btn primary block" data-a="cfgGuardar">Guardar y seguir</button></section>` : `
    <section class="lg-form">
      ${L.revisar ? '' : `<button class="btn block btn-google" data-a="lgGoogle" ${L.ocupado ? 'disabled' : ''}>${G_LOGO}${crear ? 'Seguir' : 'Entrar'} con Google</button>
      <p class="lg-o small muted">o con tu correo</p>`}
      ${L.revisar ? `<div class="note ok"><b>Revisa tu correo</b><span>Te mandamos un enlace a ${esc(L.revisar)}. Tócalo para activar la cuenta y entrar.</span></div>
      ${L.error ? `<div class="note bad"><b>${esc(L.error)}</b></div>` : ''}
      <button class="btn ghost block" data-a="lgReenviar" ${L.ocupado ? 'disabled' : ''}>${L.reenviado ? 'Correo reenviado ✓' : 'Reenviar correo'}</button>
      <button class="btn primary block" data-a="lgYaConfirme">Ya la confirmé: entrar</button>
    </section>` : `
      <label class="small muted" for="lgMail">Correo</label>
      <input class="txt" id="lgMail" type="email" autocomplete="email" inputmode="email" value="${esc(L.email || '')}">
      ${crear ? `<label class="small muted" for="lgNombre">Nombre</label>
      <input class="txt" id="lgNombre" type="text" autocomplete="name" autocapitalize="words" value="${esc(L.nombre || '')}">
      ${sexoCampo(L.sexo, 'small muted')}
      <label class="small muted" for="lgPeso">Peso corporal (kg)</label>
      <input class="txt" id="lgPeso" inputmode="decimal" required value="${esc(L.peso || '')}" aria-describedby="lgPesoAyuda">
      <small class="small muted" id="lgPesoAyuda">Para calcular la carga de dominadas, fondos y otros con tu cuerpo. Lo puedes cambiar en Cuenta.</small>` : ''}
      <label class="small muted" for="lgPass">Contraseña${crear ? ' (mínimo 6 caracteres)' : ''}</label>
      <input class="txt" id="lgPass" type="password" autocomplete="${crear ? 'new-password' : 'current-password'}">
      ${crear ? `<label class="small muted" for="lgPass2">Repetir contraseña</label>
      <input class="txt" id="lgPass2" type="password" autocomplete="new-password">
      <label class="small lg-acepto"><input type="checkbox" id="lgAcepto" ${L.acepto ? 'checked' : ''}><span>Acepto la <a href="privacidad.html">política de privacidad y los términos</a>, y que mis datos de entrenamiento se guarden en mi cuenta.</span></label>` : ''}
      ${L.error ? `<div class="note bad"><b>${esc(L.error)}</b></div>` : ''}
      ${L.sinConfirmar ? `<button class="btn ghost block" data-a="lgReenviar" ${L.ocupado ? 'disabled' : ''}>${L.reenviado ? 'Correo reenviado ✓' : 'Reenviar correo de confirmación'}</button>` : ''}
      <button class="btn primary block" data-a="lgEntrar" ${L.ocupado ? 'disabled' : ''}>${L.ocupado ? 'Un momento…' : crear ? 'Crear cuenta' : 'Entrar'}</button>
      <p class="lg-cambio">${crear ? '¿Ya tienes cuenta?' : '¿Eres nuevo?'} <button data-a="lgModo">${crear ? 'Entrar' : 'Crear cuenta'}</button></p>
    </section>`}`}
    <footer class="lg-pie"><button data-a="lgInvitado">Usar sin cuenta</button>
      <p class="small muted">Sin cuenta, tus datos quedan solo en este celular.</p>
      <p class="small muted lg-aviso">Al entrar aceptas la <a href="privacidad.html">política de privacidad y los términos</a>.</p></footer>
  </main>`;
}
// ---------- Opciones de diseño (Italo 2026-12-04) ----------
// Cada persona elige el fondo (el tema; parte en Wood y se guarda en este celular y en su cuenta) y el color del muñeco
// a carga máxima (en sus propios ajustes, DB.ajustes, se sincroniza con su cuenta). No cambia nada para los demás.
// Antes el color del muñeco era un ajuste de administrador para todos (2026-12-03).
const CORAL_ORIGINAL = '#de2b2b', CERO_ORIGINAL = '#e98111'; // 0%: la madera natural (--fig-base)
const hexARgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
const rgbAHex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
function hslARgb(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))));
}
function rgbAHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return { h: 0, s: 0, l: Math.round(l * 100) };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: Math.round((h * 60 + 360) % 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
const colorValido = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
// Pinta el muñeco y la escala de colores con los colores a 0% y 100% dados (sin guardarlos).
// Sin color a 0%, los músculos sin carga quedan en la madera natural.
function usarDiseno() {
  const d = S.diseno || {}, raiz = document.documentElement.style;
  const coral = colorValido(d.coral) ? d.coral : CORAL_ORIGINAL, cero = colorValido(d.cero) ? d.cero : null;
  raiz.setProperty('--fig-coral', coral);
  if (cero) {
    raiz.setProperty('--fig-base', cero);
    raiz.setProperty('--fig-naranja', rgbAHex(hexARgb(cero).map((v, i) => Math.round((v + hexARgb(coral)[i]) / 2))));
  } else { raiz.removeProperty('--fig-base'); raiz.removeProperty('--fig-naranja'); }
  for (const m of [window.MUNECO, window.MUNECO3D]) if (m && m.colores) m.colores({ coral: hexARgb(coral), cero: cero && hexARgb(cero) });
}
async function cargarConfigApp() {
  if (!DB || !DB.app) return;
  const [d, admin, plan] = await Promise.all([DB.app.leer(), DB.app.esAdmin(), DB.cuenta.plan ? DB.cuenta.plan() : { pro: false }]);
  S.configApp = d || {}; S.esAdmin = admin; S.plan = plan;
  if (S.esAdmin && !S.prs) prCargar();
  if (S.tab === 'cuenta') renderFondo();
}
// ---------- Versiones de prueba de los PR (Italo 2026-12-04) ----------
// Al publicar, cada PR abierto queda en pr/N/ y la lista en pr/lista.json
// (scripts/publicar/armar_sitio.py). Comparte cuenta y datos con la oficial.
const EN_PRUEBA = /\/pr\/\d+\/$/.test(location.pathname);
async function prCargar() {
  S.prs = { cargando: true };
  try {
    const r = await fetch(new URL(EN_PRUEBA ? '../lista.json' : 'pr/lista.json', location.href), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status === 404 ? 'Solo está en la app publicada.' : `Error ${r.status}`);
    S.prs = { lista: await r.json() };
    prLimpiar(S.prs.lista.map(p => p.numero));
  } catch (e) {
    S.prs = { error: e.message === 'Failed to fetch' ? 'Sin conexión.' : e.message };
  }
  if (S.tab === 'cuenta') render();
}
// Borra el service worker y las copias de las versiones de PR que ya se cerraron.
async function prLimpiar(abiertos) {
  try {
    for (const r of await navigator.serviceWorker.getRegistrations()) {
      const m = r.scope.match(/\/pr\/(\d+)\/$/);
      if (m && !abiertos.includes(+m[1])) r.unregister();
    }
    for (const k of await caches.keys()) {
      const m = k.match(/^gym-pr(\d+)-/);
      if (m && !abiertos.includes(+m[1])) caches.delete(k);
    }
  } catch {}
}
// Sin búsqueda muestra los 2 PR más recientes; con texto busca entre todos por número, título o rama (Italo 2026-12-04).
const prSinTilde = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function prItems() {
  const P = S.prs || {}, todos = (P.lista || []).slice().sort((a, b) => (b.actualizado || '').localeCompare(a.actualizado || ''));
  const q = prSinTilde(S.prQ).replace(/^#/, '').trim();
  const lista = !q ? todos.slice(0, 2)
    : /^\d+$/.test(q) ? todos.filter(p => String(p.numero).startsWith(q))
    : todos.filter(p => prSinTilde(p.titulo + ' ' + p.rama).includes(q));
  const fecha = x => new Date(x).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const items = lista.map(p => `<div class="pr-item">
      <span><b>#${p.numero} ${esc(p.titulo)}</b><span class="small muted">${p.borrador ? 'Borrador · ' : ''}actualizado ${fecha(p.actualizado)}${p.cambia_datos ? ' · <span style="color:var(--bad)">cambia los datos del celular</span>' : ''}</span></span>
      <button class="btn ghost" data-a="prAbrir" data-v="${p.numero}">Abrir</button>
    </div>`).join('');
  if (!todos.length) return '<p class="small muted">No hay PR abiertos.</p>';
  if (!items) return '<p class="small muted">Ningún PR abierto calza con eso.</p>';
  const mas = !q && todos.length > 2 ? `<p class="small muted">Hay ${todos.length - 2} más: escribe su número o nombre arriba.</p>` : '';
  return `<div class="pr-lista">${items}</div>${mas}`;
}
function prCard() {
  const P = S.prs || { cargando: true };
  return `<h3>Versiones de prueba</h3>
    <p class="small muted">Abre la app como queda con un PR abierto, con tu misma cuenta y datos, para probarla antes de aprobarlo. Arriba sale un aviso para volver a la oficial.</p>
    ${EN_PRUEBA ? `<button class="btn primary block" data-a="prOficial">Volver a la versión oficial</button>` : ''}
    ${P.cargando ? ruedita('Buscando…')
      : P.error ? `<p class="small muted">${esc(P.error)}</p>`
      : `<input class="txt" data-in="prQ" inputmode="search" placeholder="Otro PR: número o nombre" value="${esc(S.prQ || '')}" aria-label="Buscar otro PR">
        <div id="prLista">${prItems()}</div>`}
    <div class="btn-row"><button class="btn ghost" data-a="prActualizar" ${P.cargando ? 'disabled' : ''}>Actualizar lista</button></div>`;
}
// Uso de la app (2026-12-05): cuántos vuelven cada semana, solo números agregados (función metricas_uso)
async function usoCargar() {
  S.uso = { cargando: true };
  try { S.uso = { filas: await DB.app.metricas(12) }; }
  catch (e) { S.uso = { error: e.estado === 0 ? 'Sin conexión.' : e.estado === 404 ? 'Falta volver a correr supabase/esquema.sql.' : String(e.message || e) }; }
  if (S.tab === 'cuenta') render();
}
// Uso con gráfico (Italo 2026-12-22): la tabla entera era mucho; ahora gráfico por semana y la tabla solo al pedirla.
const USO_MODOS = { activos: ['Activos', 'Cuentas que entrenaron'], sesiones: ['Sesiones', 'Entrenamientos registrados'], cuentas_nuevas: ['Nuevas', 'Cuentas creadas'] };
function usoCard() {
  const U = S.uso || { cargando: true };
  const sem = d => { const f = new Date(d + 'T12:00:00'); return `${f.getDate()}/${f.getMonth() + 1}`; };
  const fila = r => `<tr><td>${sem(r.semana)}</td><td>${r.cuentas_nuevas}</td><td>${r.activos}</td><td>${r.sesiones}</td><td>${r.siguen_4_semanas == null ? '–' : r.cuentas_nuevas ? `${r.siguen_4_semanas} (${Math.round(r.siguen_4_semanas / r.cuentas_nuevas * 100)}%)` : r.siguen_4_semanas}</td></tr>`;
  const pie = `<div class="btn-row">${U.filas && U.filas.length ? `<button class="btn ghost" data-a="usoTabla">${S.usoTabla ? 'Ocultar tabla' : 'Ver tabla'}</button>` : ''}<button class="btn ghost" data-a="usoActualizar" ${U.cargando ? 'disabled' : ''}>Actualizar</button></div>`;
  if (U.cargando || U.error || !U.filas.length) return `<h3>Uso de la app</h3>${U.cargando ? ruedita('Cargando…') : `<p class="small muted">${U.error ? esc(U.error) : 'Todavía no hay datos.'}</p>`}${pie}`;
  // vienen de la más nueva a la más vieja
  const semanas = [...U.filas].reverse().map((r, i, xs) => ({ ...r, f0: new Date(r.semana + 'T12:00:00'), cur: i === xs.length - 1 }));
  const modo = USO_MODOS[S.usoModo] ? S.usoModo : 'activos';
  const tope = Math.max(2, ...semanas.map(x => +x[modo] || 0)), max = Math.ceil(tope / 2) * 2;
  const i = Math.min(S.usoSem ?? semanas.length - 1, semanas.length - 1), x = semanas[i];
  const siguen = x.siguen_4_semanas == null ? '' : x.cuentas_nuevas ? ` · siguen ${Math.round(x.siguen_4_semanas / x.cuentas_nuevas * 100)}%` : '';
  return `<h3>Uso de la app</h3>
    <div class="pg-opciones">
      <div class="pg-rango" role="group" aria-label="Mostrar uso por">${Object.entries(USO_MODOS).map(([k, [t]]) => `<button data-a="usoModo" data-v="${k}" aria-pressed="${k === modo}">${t}</button>`).join('')}</div>
      <span class="small muted">Por semana</span>
    </div>
    ${pgGraficoBarras(semanas, modo, [0, max / 2, max], i, 'usoSem', USO_MODOS[modo][1] + ' por semana', '', r => `${r.activos} activos, ${r.sesiones} sesiones, ${r.cuentas_nuevas} nuevas`)}
    <div>
      <p class="small muted">${x.cur ? 'Esta semana · en curso' : `Semana del ${fechaTxt(x.f0)}`}</p>
      <p><b>${x.activos} activos · ${x.sesiones} sesiones · ${x.cuentas_nuevas} nuevas</b><span class="small muted">${siguen}</span></p>
    </div>
    ${S.usoTabla ? `<p class="small muted">«Siguen» son las cuentas nuevas de esa semana que entrenaron 4 semanas después: la meta de la beta es 25-30%.</p>
      <table class="uso-tabla"><thead><tr><th>Semana</th><th>Nuevas</th><th>Activos</th><th>Sesiones</th><th>Siguen</th></tr></thead><tbody>${U.filas.map(fila).join('')}</tbody></table>` : ''}
    ${pie}`;
}
const ADMIN_FIG = { pecho: { v: 1 }, front: { v: .75 }, lat: { v: .75 }, bi: { v: .5 }, abs: { v: .25 }, cuad: { v: 1 }, adu: { v: .5 }, espalda: { v: .5 }, trap: { v: .75 }, tri: { v: .75 }, isq: { v: .25 }, glu: { v: .5 }, post: { v: 1 }, pant: { v: .5 } };
function adminFila() { return S.esAdmin ? cuentaFila('cuentaAdmin', 'Ajustes', PRUEBAS ? 'Estás en modo pruebas' : 'Modo pruebas, uso y versiones') : ''; }
// Errores de la app (Franco 2026-12-22): lo que falló en los celulares, sin decir de quién (tabla errores)
async function errCargar() {
  S.err = { cargando: true };
  try { S.err = { filas: await DB.app.errores() }; }
  catch (e) { S.err = { error: e.estado === 0 ? 'Sin conexión.' : e.estado === 404 ? 'Falta correr supabase/cambios/0001-errores.sql en Supabase.' : String(e.message || e) }; }
  if (S.tab === 'cuenta') render();
}
function errCard() {
  const E = S.err || { cargando: true };
  return `<h3>Errores de la app</h3>
    <p class="small muted">Lo que falló en los celulares en los últimos 90 días. No dice de quién.</p>
    ${E.cargando ? ruedita('Cargando…') : E.error ? `<p class="small muted">${esc(E.error)}</p>` : !E.filas.length ? '<p class="small muted">Sin errores.</p>'
      : E.filas.map(x => `<div><p><b>${esc(x.mensaje)}</b></p><p class="small muted">${x.veces} ${x.veces === 1 ? 'vez' : 'veces'} · última el ${fechaTxt(new Date(x.ultimo_en))} · ${esc(x.pantalla)} · ${esc(x.aparato)} · ${esc(x.version)}</p>${x.lugar ? `<p class="small muted" style="overflow-wrap:anywhere">${esc(x.lugar)}</p>` : ''}</div>`).join('')}
    <div class="btn-row"><button class="btn ghost" data-a="errActualizar" ${E.cargando ? 'disabled' : ''}>Actualizar</button></div>`;
}
function adminContenido() { return pruebasAdmin() + usoCard() + errCard() + prCard() + (PRUEBAS ? '' : ejemploAdmin()); }
// Un control de color: muestra, tres barras (tono, intensidad, luz) y "Volver al original"
const DIS = {
  cero: { titulo: 'Sin carga (0%)', orig: CERO_ORIGINAL, lMin: 15, lMax: 85 },
  coral: { titulo: 'A carga máxima (100%)', orig: CORAL_ORIGINAL, lMin: 15, lMax: 85 },
};
const disColor = k => { const x = S.diseno && S.diseno[k]; return colorValido(x) ? x.toLowerCase() : DIS[k].orig; };
function disControl(k, fig = '') {
  const D = DIS[k], x = disColor(k), { h, s, l } = rgbAHsl(hexARgb(x));
  return `<div class="dis-bloque">
    <div class="admin-color">${fig}
      <span class="admin-ctl">
        <span class="admin-cab">${D.titulo} <i class="dis-sw-${k}" style="background:${x}"></i></span>
        <input type="range" class="tono dis-${k}-h" data-in="dis" data-k="${k}" min="0" max="360" step="1" value="${h}" aria-label="Tono">
        <input type="range" class="dis-${k}-s" data-in="dis" data-k="${k}" min="0" max="100" step="1" value="${s}" aria-label="Intensidad" style="background:linear-gradient(90deg, hsl(${h},0%,${l}%), hsl(${h},100%,${l}%))">
        <input type="range" class="dis-${k}-l" data-in="dis" data-k="${k}" min="${D.lMin}" max="${D.lMax}" step="1" value="${Math.max(D.lMin, Math.min(D.lMax, l))}" aria-label="Luz" style="background:linear-gradient(90deg, hsl(${h},${s}%,${D.lMin}%), hsl(${h},${s}%,${D.lMax}%))">
      </span>
    </div>
    <button class="btn ghost dis-orig-${k}" data-a="disOriginal" data-v="${k}" ${x === D.orig ? 'disabled' : ''}>Volver al original</button>
  </div>`;
}
// En Cuenta, un botón abre la ventana "Opciones de diseño"; dentro, otro botón abre el color del muñeco,
// que se prueba en vivo y solo se guarda con "Confirmar" (Italo 2026-12-04: que no cambie por un toque sin querer).
// Instalar app (Italo 2026-12-09): botón chico bajo el nombre en Inicio. Solo sale si se puede instalar.
function instalarMini() {
  const e = window.WG_INSTALAR && window.WG_INSTALAR.estado();
  if (!e) return '';
  const ico = e === 'abrir' ? '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>' : '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>';
  return `<button class="inst-mini" data-a="instalarApp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico}</svg>${e === 'abrir' ? 'Abrir aplicación' : 'Instalar app'}</button>`;
}
window.addEventListener('wg-instalar', () => { if (S.tab === 'inicio') render(); });
function disenoFila() { return cuentaFila('disAbrir', 'Opciones de diseño', 'Fondo, acabado y color del muñeco', { v: 'menu' }); }
const ACABADOS = { vidrio: 'Vidrio', liso: 'Liso' }; // el primero es el que viene puesto
const FONDOS = { tronco: 'Tronco suave', miel: 'Woodgym', intenso: 'Tronco intenso', luz: 'Luz de estudio', listones: 'Listones', ondas: 'Ondas talladas' }; // solo con Vidrio; el primero es el que viene puesto
function disSheet() {
  if (S.disVer === 'muneco') return `<div class="sheet-bg" data-a="disCancelar"><div class="sheet" data-a="noop">
    <span class="eyebrow">Opciones de diseño</span><h2>Color del muñeco</h2>
    <div class="dis-bloque">
      <span class="admin-fig dis-fig">${window.MUNECO.html(ADMIN_FIG, 'frente')}</span>
      <span class="mus-scale small muted">0% <i></i> 100%</span>
    </div>
    ${disControl('cero')}
    ${disControl('coral')}
    <div class="btn-row dis-fin"><button class="btn ghost" data-a="disCancelar">Cancelar</button><button class="btn primary" data-a="disConfirmar">Confirmar</button></div>
  </div></div>`;
  return `<div class="sheet-bg" data-a="disCerrar"><div class="sheet dis-hoja" data-a="noop">
    <span class="eyebrow">Cuenta</span><h2>Opciones de diseño</h2>
    <p class="small muted">Solo cambian cómo ves tú la app.</p>
    <div class="dis-bloque">
      <label class="admin-cab" for="temaCuenta">Color del fondo</label>
      <select id="temaCuenta" class="txt">
        ${Object.entries(TEMAS).map(([id, { nombre }]) => `<option value="${id}" ${document.documentElement.dataset.theme === id ? 'selected' : ''}>${nombre}</option>`).join('')}
      </select>
    </div>
    <div class="dis-bloque">
      <span class="admin-cab" id="acabadoT">Acabado</span>
      <div class="seg" role="group" aria-labelledby="acabadoT">${Object.entries(ACABADOS).map(([id, nombre]) => { const si = document.documentElement.dataset.acabado === id; return `<button class="${si ? 'on' : ''}" aria-pressed="${si}" data-a="disAcabado" data-v="${id}">${nombre}</button>`; }).join('')}</div>
    </div>
    ${document.documentElement.dataset.acabado === 'vidrio' ? `<div class="dis-bloque">
      <span class="admin-cab" id="fondoT">Diseño del fondo</span>
      <div class="dis-fondos" role="group" aria-labelledby="fondoT">${Object.entries(FONDOS).map(([id, nombre]) => { const si = document.documentElement.dataset.fondo === id; return `<button class="${si ? 'on' : ''}" aria-pressed="${si}" data-a="disFondo" data-v="${id}"><i style="background-image: var(--f-${id})"></i>${nombre}</button>`; }).join('')}</div>
    </div>` : ''}
    <div class="dis-bloque">
      <span class="admin-cab">Color del muñeco</span>
      <button class="hs-row dis-muneco" data-a="disAbrir" data-v="muneco"><span class="admin-fig">${window.MUNECO.html(ADMIN_FIG, 'frente')}</span><span class="mus-scale small muted">0% <i></i> 100%</span><span class="muted">Cambiar ›</span></button>
    </div>
    <button class="btn primary block" data-a="disCerrar">Listo</button>
  </div></div>`;
}
// mover una barra: cambia el color en vivo; se guarda solo con "Confirmar"
function disMover(k) {
  const D = DIS[k], v = c => +document.querySelector(`.dis-${k}-${c}`).value, h = v('h'), s = v('s'), l = v('l'), x = rgbAHex(hslARgb(h, s, l));
  S.diseno = { ...(S.diseno || {}), [k]: x };
  if (x === D.orig) delete S.diseno[k];
  document.querySelector(`.dis-${k}-s`).style.background = `linear-gradient(90deg, hsl(${h},0%,${l}%), hsl(${h},100%,${l}%))`;
  document.querySelector(`.dis-${k}-l`).style.background = `linear-gradient(90deg, hsl(${h},${s}%,${D.lMin}%), hsl(${h},${s}%,${D.lMax}%))`;
  document.querySelector(`.dis-sw-${k}`).style.background = x;
  const o = document.querySelector(`.dis-orig-${k}`); if (o) o.disabled = x === D.orig;
  if (!disMover.pend) { disMover.pend = true; requestAnimationFrame(() => { disMover.pend = false; usarDiseno(); }); }
}
function disGuardar() { const d = { ...(S.diseno || {}) }; enCola(() => DB.ajustes.guardar({ diseno: d })); }

// La cuenta es su propia pestaña (Italo 2026-11-30); la de Esfuerzo se quitó (Italo 2026-12-01)
function cuentaAviso() { const e = DB ? DB.estado() : {}; return !!((e.usuario && e.debeEntrar) || S.errorGuardar); }
function viewCuenta() {
  const e = DB ? DB.estado() : {}, u = e.usuario;
  const est = !e.nube ? 'Sin nube: todo queda solo en este celular.'
    : !u ? 'Lo que anotes queda en este celular. Al entrar, se pasa a tu cuenta.'
    : e.debeEntrar ? 'Tu sesión venció. Vuelve a entrar para subir lo pendiente; no se pierde nada.'
    : e.sincronizando ? 'Sincronizando…'
    : e.pendientes && e.error && e.error !== 'Sin conexión' ? `No se ${e.pendientes > 1 ? 'pudieron' : 'pudo'} subir ${e.pendientes} cambio${e.pendientes > 1 ? 's' : ''}. Quedan guardados en el celular.`
    : e.pendientes ? `${e.pendientes} cambio${e.pendientes > 1 ? 's' : ''} esperando señal.`
    : `Todo guardado en la nube${e.ultimaSync ? ` · ${horaTxt(e.ultimaSync)}` : ''}.`;
  return `${cabeceraPestana('Cuenta', 'Tus datos y la nube', '')}
  <div class="cuenta">
    <section class="card cuenta-perfil">
      <div class="cuenta-quien"><h2>${u ? esc(u.nombre || u.email || '') : 'Sin cuenta'}</h2>
      ${u && u.nombre ? `<p class="small muted">${esc(u.email || '')}</p>` : ''}
      ${u && S.plan && S.plan.pro ? `<p class="small cuenta-pro">Woodgym Pro${S.plan.hasta ? ` · hasta el ${fechaTxt(new Date(S.plan.hasta))}` : ''}</p>` : ''}
      <p class="small muted">${est}${e.error && u ? ` (${esc(e.error)})` : ''}${S.errorGuardar ? ` · Error al guardar: ${esc(S.errorGuardar)}` : ''}</p>
      ${u ? `<button class="btn ghost" data-a="syncAhora">Sincronizar ahora</button>` : e.nube ? `<button class="btn primary" data-a="lgIr">Entrar o crear cuenta</button>` : ''}</div>
      ${fotoBoton()}
    </section>
    ${cuentaGrupo('Tú', [perfilFila(), guiaFila(), iaFila()])}
    ${cuentaGrupo('La app', [avisoFila(), disenoFila(), cuentaFila('pag', 'La ciencia de Woodgym', 'De dónde sale cada número', { v: 'ciencia' }), comentariosFila()])}
    ${cuentaGrupo('Tus datos', datosFilas())}
    ${cuentaGrupo('Administrador', [adminFila()])}
    <footer class="cuenta-pie">
      ${u ? '<button class="btn ghost" data-a="lgSalir">Cerrar sesión</button>' : ''}
      <p class="small muted">Versión ${VERSION.startsWith('__') ? 'local' : VERSION}</p>
    </footer>
  </div>`;
}
// Cuenta ordenada (Italo 2026-12-22): grupos con título chico y filas iguales (título, una línea de resumen y ›).
// Cada fila abre una ventana; nada se despliega dentro de la página.
const cuentaFila = (a, titulo, bajada, { href, clase = '', v } = {}) => {
  const dentro = `<span><b class="cuenta-titulo">${titulo}</b><span class="small muted">${bajada}</span></span><span class="fold-chev" aria-hidden="true">›</span>`;
  return href ? `<a class="hs-row cuenta-fila ${clase}" href="${href}">${dentro}</a>` : `<button class="hs-row cuenta-fila ${clase}" data-a="${a}"${v ? ` data-v="${v}"` : ''}>${dentro}</button>`;
};
const cuentaGrupo = (titulo, filas) => { filas = filas.filter(Boolean); return filas.length ? `<span class="eyebrow cuenta-eyebrow">${titulo}</span><section class="card cuenta-grupo">${filas.join('')}</section>` : ''; };
// Mujer u hombre: decide el muñeco que muestra los ejercicios (Franco 2026-12-26). Es opcional: tocar el elegido lo quita
const SEXOS = { mujer: 'Mujer', hombre: 'Hombre' };
const sexoCampo = (cur, clase) => `<span class="${clase}" id="sexoT">Sexo · opcional</span>
    <div class="seg" role="group" aria-labelledby="sexoT" aria-describedby="sexoAyuda">${Object.entries(SEXOS).map(([k, t]) => `<button type="button" class="${cur === k ? 'on' : ''}" data-a="sexoElegir" data-v="${k}" aria-pressed="${cur === k}">${t}</button>`).join('')}</div>
    <small class="small muted" id="sexoAyuda">Decide el muñeco que te muestra los ejercicios.</small>`;
function perfilFila() {
  const { pesoKg, alturaCm, sexo } = S.perfil || {};
  // desde Cuenta abre su propia página (Italo 2026-12-22); desde otras partes sigue siendo ventana
  return cuentaFila('perfilAbrir', 'Datos personales', `${SEXOS[sexo] ? `${SEXOS[sexo]} · ` : ''}${pesoKg ? `${fmt(pesoKg)} kg` : 'Peso por agregar'} · ${alturaCm ? `${fmt(alturaCm)} cm` : 'Altura por agregar'}`, { v: 'pagina' });
}
function guiaFila() {
  const todas = Object.keys(AYUDAS), n = todas.filter(conAyuda).length, nivel = NIVELES[S.guia?.experiencia];
  const ayudas = n === todas.length ? 'todas las ayudas' : n ? `${n} de ${todas.length} ayudas` : 'sin ayudas';
  return cuentaFila('guiaAbrir', 'Experiencia y ayudas', `${nivel ? nivel.nombre : 'Experiencia por elegir'} · ${ayudas}`);
}
function guiaContenido() {
  const cur = S.guia?.experiencia;
  return `<span class="eyebrow" id="guiaNivel">Tu experiencia</span>
    <div class="seg" role="group" aria-labelledby="guiaNivel">${Object.entries(NIVELES).map(([k, { nombre }]) => `<button class="${cur === k ? 'on' : ''}" data-a="guiaNivel" data-v="${k}" aria-pressed="${cur === k}">${nombre}</button>`).join('')}</div>
    <span class="eyebrow guia-sub">Ayudas al entrenar</span>
    <div>${Object.entries(AYUDAS).map(([k, [t, b]]) => `<label class="meta-com guia-fila"><span><b>${t}</b><span class="small muted">${b}</span></span><input type="checkbox" role="switch" data-a="guiaAyuda" data-v="${k}" ${conAyuda(k) ? 'checked' : ''}></label>`).join('')}</div>`;
}
// Aviso de descanso (Italo 2026-12-22): apagarlo, volumen y duración
function avisoFila() {
  const A = avisoCfg(), dur = (AVISO_DUR.find(([n]) => n === A.veces) || AVISO_DUR[1])[1];
  return cuentaFila('avisoAbrir', 'Aviso de descanso', A.sonido ? `Volumen ${A.volumen} % · ${dur}` : A.vibra && navigator.vibrate ? 'Solo vibración' : 'Apagado');
}
function avisoContenido() {
  const A = avisoCfg(), vibra = !!navigator.vibrate;
  const sw = (k, t) => `<label class="meta-com guia-fila"><span><b>${t}</b></span><input type="checkbox" role="switch" data-a="avisoSw" data-v="${k}" ${A[k] ? 'checked' : ''}></label>`;
  return `<div>${sw('sonido', 'Sonido')}${vibra ? sw('vibra', 'Vibración') : ''}</div>
    <div class="aviso-vol${A.sonido ? '' : ' apagado'}"><label for="avisoVol"><b>Volumen</b><span class="num" id="avisoVolN">${A.volumen} %</span></label>
      <input type="range" id="avisoVol" data-in="avisoVol" min="10" max="100" step="10" value="${A.volumen}" ${A.sonido ? '' : 'disabled'}></div>
    <b id="avisoDurT">Duración</b>
    <div class="seg" role="group" aria-labelledby="avisoDurT">${AVISO_DUR.map(([n, l]) => `<button class="${A.veces === n ? 'on' : ''}" data-a="avisoDur" data-v="${n}" aria-pressed="${A.veces === n}">${l}</button>`).join('')}</div>
    <button class="btn primary block" data-a="avisoProbar" ${A.sonido || (vibra && A.vibra) ? '' : 'disabled'}>Probar</button>`;
}
function avisoGuardar(cambio) {
  S.aviso = { ...(S.aviso || {}), ...cambio };
  const aviso = { ...S.aviso };
  enCola(() => DB.ajustes.guardar({ aviso }));
}
function guiaGuardar(cambio) {
  S.guia = { ...(S.guia || {}), ...cambio };
  if (!conAyuda('sesion')) S.guiaSesion = false;
  const guia = { ...S.guia };
  enCola(() => DB.ajustes.guardar({ guia }));
}
function perfilForm() {
  const F = S.perfilF;
  return `${F.pagina ? '' : '<h2 id="perfilTitulo">Datos personales</h2>'}
    <p class="small muted">Tu peso corporal se usa para calcular la carga de dominadas, fondos y otros ejercicios donde mueves tu cuerpo.</p>
    <label class="small" for="perfilPeso">Peso corporal (kg)</label>
    <input class="txt" id="perfilPeso" inputmode="decimal" value="${esc(F.peso)}" ${F.guardando ? 'disabled' : ''}>
    <label class="small" for="perfilAltura">Altura (cm) · opcional</label>
    <input class="txt" id="perfilAltura" inputmode="decimal" value="${esc(F.altura)}" ${F.guardando ? 'disabled' : ''}>
    ${sexoCampo(F.sexo, 'small')}
    ${F.error ? `<p class="small" role="alert">${esc(F.error)}</p>` : ''}
    <button class="btn primary block" data-a="perfilGuardar" ${F.guardando ? 'disabled' : ''}>${F.guardando ? 'Guardando…' : 'Guardar'}</button>
    ${F.pagina ? '' : `<button class="btn ghost block" data-a="perfilCerrar" ${F.guardando ? 'disabled' : ''}>${F.nuevo ? 'Ahora no' : 'Cancelar'}</button>`}`;
}
function perfilSheet() {
  return `<div class="sheet-bg sheet-arriba" data-a="perfilCerrar"><div class="sheet" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="perfilTitulo">
    ${perfilForm()}
  </div></div>`;
}
// Tus datos (2026-12-05): política, descargar todo y borrar la cuenta (lo piden la ley y las tiendas)
function datosFilas() {
  const u = DB && DB.estado().usuario;
  return [cuentaFila('', 'Privacidad y términos', 'Qué guardamos y para qué', { href: 'privacidad.html' }),
    DB && DB.exportar ? cuentaFila('datosBajar', 'Descargar mis datos', S.fis?.lista.length ? 'Un archivo con todo, menos tus fotos de progreso' : 'Un archivo con todo lo tuyo') : '',
    DB && DB.cuenta.borrar ? cuentaFila('datosBorrar', u ? 'Borrar mi cuenta' : 'Borrar los datos de este celular', 'Para siempre, no se puede deshacer', { clase: 'cuenta-peligro' }) : ''];
}
function borrarSheet() {
  const u = DB && DB.estado().usuario, B = S.borrarF;
  return `<div class="sheet-bg" data-a="datosBorrarNo"><div class="sheet" data-a="noop" role="dialog" aria-modal="true">
    <span class="eyebrow">Tus datos</span><h2>${u ? '¿Borrar tu cuenta?' : '¿Borrar los datos de este celular?'}</h2>
    <p class="small muted">${u ? 'Se borran para siempre tu cuenta, tus rutinas, sesiones, series, ajustes y comentarios, en la nube y en este celular, y tus fotos de progreso. No se puede deshacer.' : 'Se borran tus rutinas, sesiones, series y fotos de progreso guardadas en este celular. No se puede deshacer.'} Si quieres guardar una copia, descarga tus datos antes.</p>
    ${B.error ? `<div class="note bad"><b>${esc(B.error)}</b></div>` : ''}
    <button class="btn danger block" data-a="datosBorrarSi" ${B.ocupado ? 'disabled' : ''}>${B.ocupado ? 'Borrando…' : 'Sí, borrar todo'}</button>
    <button class="btn ghost block" data-a="datosBorrarNo" ${B.ocupado ? 'disabled' : ''}>Cancelar</button>
  </div></div>`;
}
// Conectar con tu IA (Italo 2026-12-07): solo Pro. Copia la dirección del conector (supabase/functions/mcp,
// docs/conector-ia.md) y abre los conectores de Claude. El botón de un toque llega cuando el conector esté en el directorio de Claude.
const urlConector = () => CONFIG && CONFIG.url ? CONFIG.url.replace(/\/+$/, '') + '/functions/v1/mcp' : null;
function iaFila() {
  const u = DB && DB.estado().usuario;
  if (!u || !S.plan || !S.plan.pro || !urlConector()) return '';
  return cuentaFila('iaAbrir', 'Conectar con tu IA', 'Pregúntale a Claude por tus rutinas y tu progreso');
}
function iaSheet() {
  const V = S.iaVer;
  return `<div class="sheet-bg" data-a="iaCerrar"><div class="sheet" data-a="noop">
    <span class="eyebrow">Woodgym Pro</span><h2>Conecta tu Claude</h2>
    <div class="ia-url"><code>${esc(urlConector())}</code><button class="btn ${V.copiado ? 'ghost' : 'primary'}" data-a="iaCopiar">${V.copiado ? 'Copiada ✓' : 'Copiar'}</button></div>
    <ol class="ia-pasos">
      <li>Copia la dirección.</li>
      <li>En Claude: <b>Configuración → Conectores → Agregar conector personalizado</b>. Pégala y ponle Woodgym.</li>
      <li>Toca <b>Conectar</b> y acepta en Woodgym.</li>
    </ol>
    <a class="btn primary block" href="https://claude.ai/settings/connectors" target="_blank" rel="noopener">Abrir Claude</a>
    <button class="btn ghost block" data-a="iaCerrar">Listo</button>
  </div></div>`;
}
// ---------- Modo pruebas ----------
const clavePruebas = u => `gym-pruebas-${u.id}`;
// Cambia rutinas, sesiones, series y ajustes por la copia de pruebas. La primera vez parte con las rutinas y
// sesiones de ejemplo y con los ajustes reales (diseño, metas, perfil), salvo la semana, que apunta a rutinas reales.
async function usarPruebas(u) {
  let nueva = true; try { nueva = !localStorage.getItem(clavePruebas(u)); } catch {}
  const p = await window.crearDatosDemo({ claveLocal: clavePruebas(u) });
  if (nueva) { const { semana, ...resto } = (await DB.ajustes.leer()) || {}; await p.ajustes.guardar(resto); }
  DB_REAL = DB;
  DB = { ...DB, rutinas: p.rutinas, sesiones: p.sesiones, series: p.series, ajustes: p.ajustes };
  pruebasAviso();
}
// Aviso fijo mientras se está en pruebas, para no confundirse con los datos reales.
function pruebasAviso() {
  const a = document.createElement('div');
  a.id = 'avisoPruebas';
  a.innerHTML = '<span>Modo pruebas</span><button type="button">Salir</button>';
  a.querySelector('button').onclick = () => CUENTA_ACC.pruebasSalir();
  document.body.append(a);
}
function pruebasAdmin() {
  const P = S.pruebasF || {};
  return `<h3>Modo pruebas</h3>
    <p class="small muted">Rutinas, sesiones y ajustes aparte, solo en este celular, para probar sin tocar tus datos reales. Parte con rutinas y sesiones de ejemplo.</p>
    ${PRUEBAS ? `<button class="btn primary block" data-a="pruebasSalir">Volver a mis datos reales</button>
      <button class="btn ghost block" data-a="pruebasTraer" ${P.ocupado ? 'disabled' : ''}>${P.traidas ? `Copiada${P.traidas === 1 ? '' : 's'} ${P.traidas} rutina${P.traidas === 1 ? '' : 's'} ✓` : 'Copiar acá mis rutinas reales'}</button>
      <button class="btn ghost block" data-a="pruebasBorrar">${P.borrar ? 'Toca otra vez para borrar todo lo de pruebas' : 'Empezar las pruebas de cero'}</button>`
      : `<button class="btn ghost block" data-a="pruebasEntrar">Entrar al modo pruebas</button>`}`;
}
function ejemploAdmin() {
  return `<h3>Sesiones de ejemplo</h3>
    <p class="small muted">Suma 12 semanas de sesiones inventadas a las tuyas, solo en este celular. No se suben a tu cuenta.</p>
    <button class="btn ghost block" data-a="${EJEMPLO ? 'ejSalir' : 'ejEntrar'}">${EJEMPLO ? 'Volver: quitar las de ejemplo' : 'Agregar sesiones de ejemplo'}</button>`;
}
// Junta las lecturas de sesiones y series con las de ejemplo; lo que se cambia en una de ejemplo queda en ejemplo.
async function sumarEjemplos() {
  const demo = await window.crearDatosDemo();
  const desdeDemo = new Set([...(await demo.sesiones.listar()).map(x => x.id), ...(await demo.series.entre('', '9999')).map(x => x.id)]);
  const de = id => desdeDemo.has(id);
  const { sesiones, series } = DB;
  DB = { ...DB,
    sesiones: { ...sesiones,
      listar: async o => [...await sesiones.listar(o), ...await demo.sesiones.listar(o)].sort((a, b) => b.inicio.localeCompare(a.inicio)),
      cambiar: (id, c) => de(id) ? demo.sesiones.cambiar(id, c) : sesiones.cambiar(id, c),
      borrar: id => de(id) ? demo.sesiones.borrar(id) : sesiones.borrar(id) },
    series: { ...series,
      entre: async (d, h) => [...await series.entre(d, h), ...await demo.series.entre(d, h)],
      ultimaVez: async (id, o) => (await series.ultimaVez(id, o))
        ?? demo.series.ultimaVez(id, { ...o, hasta: new Date(S.startAt || Date.now()).toISOString() }),
      deSesion: sid => de(sid) ? demo.series.deSesion(sid) : series.deSesion(sid),
      cambiar: (id, c) => de(id) ? demo.series.cambiar(id, c) : series.cambiar(id, c),
      borrar: id => de(id) ? demo.series.borrar(id) : series.borrar(id) },
  };
}
const CUENTA_ACC = {
  ejEntrar() { const u = DB.cuenta.usuario(); if (!u) return; try { localStorage.setItem('gym-ejemplo', u.id); } catch {} location.reload(); },
  ejSalir() { try { localStorage.removeItem('gym-ejemplo'); } catch {} location.reload(); },
  // al entrar o salir se guarda lo pendiente y se recarga: cada lado retoma su propia sesión en curso
  async pruebasEntrar() { const u = DB.cuenta.usuario(); if (!u) return; guardarTodo(); await cola; try { localStorage.setItem('gym-pruebas', u.id); } catch {} location.reload(); },
  async pruebasSalir() { guardarTodo(); await cola; try { localStorage.removeItem('gym-pruebas'); } catch {} location.reload(); },
  async pruebasTraer() {
    if (!PRUEBAS || !DB_REAL) return;
    const P = S.pruebasF = { ocupado: true }; render();
    guardarTodo(); await cola;
    const reales = await DB_REAL.rutinas.listar(), ya = await DB.rutinas.listar();
    let orden = ya.reduce((m, r) => Math.max(m, r.orden ?? 0), -1);
    // id nuevos (rutina y slots): la copia es independiente de la real
    for (const r of reales) await DB.rutinas.guardar({ nombre: r.nombre, orden: ++orden, slots: (r.slots || []).map(d => ({ ...d, id: nuevoId() })) });
    P.ocupado = false; P.traidas = reales.length;
    await cargarRutinas(); await recargarRegistro(); render();
  },
  pruebasBorrar() {
    const P = S.pruebasF = S.pruebasF || {};
    if (!P.borrar) { P.borrar = true; render(); return; }
    const u = DB.cuenta.usuario(); if (!u) return;
    try { localStorage.removeItem(clavePruebas(u)); localStorage.removeItem(claveSes()); } catch {}
    location.reload();
  },
  iaAbrir() { S.iaVer = {}; render(); },
  iaCerrar() { S.iaVer = null; render(); },
  async iaCopiar() {
    const t = urlConector();
    try { await navigator.clipboard.writeText(t); }
    catch {
      // sin permiso de portapapeles: se copia a la antigua
      const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select();
      try { document.execCommand('copy'); } catch { /* queda a la vista para copiarla a mano */ }
      x.remove();
    }
    if (S.iaVer) { S.iaVer.copiado = true; render(); }
  },
  async datosBajar() {
    await cola;
    const d = await DB.exportar();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }));
    a.download = `woodgym-mis-datos-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  },
  datosBorrar() { S.borrarF = S.borrarF ? null : {}; render(); },
  datosBorrarNo() { S.borrarF = null; render(); },
  async datosBorrarSi() {
    const B = S.borrarF; if (!B || B.ocupado) return;
    B.ocupado = true; B.error = null; render();
    try {
      const quien = fisQuien(); await cola; await DB.cuenta.borrar(); await fisBorrarBase(quien);
      try { localStorage.removeItem('gym-invitado-ok'); } catch {}
      location.reload();
    } catch (err) {
      B.ocupado = false;
      B.error = err.estado === 0 ? 'Sin conexión. Para borrar la cuenta necesitas señal.'
        : err.estado === 404 ? 'El borrado de cuentas todavía no está activado. Avísanos con un comentario y lo hacemos a mano.'
        : `No se pudo borrar: ${err.message || err}`;
      render();
    }
  },
  async hsAbrir(id) {
    const h = HIST.find(x => x.id === id); if (!h) return;
    S.hsVer = { id, rid: h.rid, nombre: h.nombre, f: h.f, fin: h.fin, notas: h.notas, series: await DB.series.deSesion(id) };
    S.semHoja = null; S.hsEditar = false; S.pag = 'informe'; S.hsTab = S.tab; pagIr(0); render();
  },
  hsEditar() { S.hsEditar = true; S.mal = null; render(); },
  async hsSalir() { const V = S.hsVer; S.hsVer = null; S.hsEditar = false; S.pag = null; if (V && V.cambio) await enCola(recargarRegistro); render(); },
  hsFold() { S.hsFold = !S.hsFold; render(); },
  async hsDel(id) {
    const V = S.hsVer; if (!V) return;
    const ids = [id, ...V.series.filter(x => x.drop_de === id).map(x => x.id)];
    V.series = V.series.filter(x => !ids.includes(x.id)); V.cambio = true;
    ids.forEach(i => enCola(() => DB.series.borrar(i))); render();
  },
  async hsBorrarSes() {
    const V = S.hsVer; if (!V) return;
    if (!V.confirmar) { V.confirmar = true; render(); return; }
    V.series.forEach(x => enCola(() => DB.series.borrar(x.id)));
    enCola(() => DB.sesiones.borrar(V.id));
    S.hsVer = null; S.hsEditar = false; S.pag = null; S.calDay = null; await enCola(recargarRegistro); render();
  },
  // cerrar el detalle vuelve al informe, que se redibuja con lo corregido
  hsCerrar() { S.hsEditar = false; render(); },
  lgModo() { const L = S.loginF; L.modo = L.modo === 'crear' ? 'entrar' : 'crear'; L.error = null; L.sinConfirmar = false; L.email = document.getElementById('lgMail')?.value || L.email; render(); },
  perfilAbrir(modo) {
    const { pesoKg, alturaCm, sexo } = S.perfil || {};
    S.perfilF = { peso: pesoKg ?? '', altura: alturaCm ?? '', sexo: sexo ?? null, nuevo: modo === 'nuevo', pagina: modo === 'pagina' };
    if (modo === 'pagina') { S.pag = 'perfil'; pagIr(0); render(); return; }
    render();
    document.getElementById('perfilPeso')?.focus({ preventScroll: true });
  },
  perfilCerrar() {
    if (S.perfilF?.guardando) return;
    if (S.perfilF?.pagina) S.pag = null;
    S.perfilF = null;
    render();
  },
  // sin redibujar: así no se pierde lo que ya está escrito en el formulario
  sexoElegir(v) {
    const F = S.perfilF || S.loginF; if (!F || F.guardando || F.ocupado) return;
    F.sexo = F.sexo === v ? null : v;
    document.querySelectorAll('[data-a="sexoElegir"]').forEach(b => { const on = b.dataset.v === F.sexo; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  },
  async perfilGuardar() {
    const F = S.perfilF;
    if (!F || F.guardando) return;
    F.peso = document.getElementById('perfilPeso').value.trim();
    F.altura = document.getElementById('perfilAltura').value.trim();
    const pesoKg = F.peso ? numeroIngresado(F.peso) : null;
    const alturaCm = F.altura ? numeroIngresado(F.altura) : null;
    F.error = (F.peso || F.nuevo) && !(Number.isFinite(pesoKg) && pesoKg > 0) ? 'Ingresa un peso mayor que cero.'
      : F.altura && !(Number.isFinite(alturaCm) && alturaCm > 0) ? 'Ingresa una altura mayor que cero.' : null;
    if (F.error) { render(); return; }
    F.guardando = true; render();
    try {
      const perfil = { pesoKg, alturaCm, sexo: F.sexo };
      await DB.ajustes.guardar({ perfil });
      ponerPerfil(perfil);
      if (F.pagina) S.pag = null;
      S.perfilF = null;
      // fuera de Cuenta, un aviso breve de dónde se cambian después (Italo 2026-12-10)
      if (S.tab !== 'cuenta') avisoBreve('Puedes cambiarlos cuando quieras en Cuenta → Datos personales.');
    } catch {
      F.error = 'El cambio no se pudo guardar. Intenta de nuevo.';
      F.guardando = false;
    }
    render();
  },
  async lgEntrar() {
    const L = S.loginF, val = (id) => document.getElementById(id)?.value || '';
    const email = val('lgMail').trim(), pass = val('lgPass'), crear = L.modo === 'crear';
    const nombre = val('lgNombre').trim(), pass2 = val('lgPass2');
    const peso = val('lgPeso').trim(), pesoKg = numeroIngresado(peso);
    const acepto = !!document.getElementById('lgAcepto')?.checked;
    L.email = email; L.nombre = nombre; L.peso = peso; L.acepto = acepto; L.sinConfirmar = false; L.reenviado = false;
    const falta = !email ? 'Falta el correo.'
      : crear && !nombre ? 'Falta tu nombre.'
      : crear && !(Number.isFinite(pesoKg) && pesoKg > 0) ? 'Ingresa tu peso corporal en kg.'
      : !pass ? 'Falta la contraseña.'
      : crear && pass.length < 6 ? 'La contraseña debe tener al menos 6 caracteres.'
      : crear && pass !== pass2 ? 'Las contraseñas no coinciden.'
      : crear && !acepto ? 'Para crear la cuenta tienes que aceptar la política de privacidad y los términos.' : null;
    if (falta) { L.error = falta; render(); return; }
    L.ocupado = true; L.error = null; render();
    try {
      if (crear) {
        const r = await DB.cuenta.crear(email, pass, nombre, pesoKg, L.sexo);
        if (r.confirmarCorreo) { L.ocupado = false; L.modo = 'entrar'; L.revisar = email; render(); return; }
      } else await DB.cuenta.entrar(email, pass);
      L.ocupado = false; await entrarApp();
    } catch (err) {
      L.ocupado = false;
      const m = String(err.message || err);
      L.sinConfirmar = /not confirmed/i.test(m);
      L.error = err.estado === 0 ? 'Sin conexión. Para entrar la primera vez necesitas señal.'
        : L.sinConfirmar ? 'Falta confirmar tu correo. Toca el enlace que te llegó.'
        : /invalid login/i.test(m) ? 'Correo o contraseña incorrectos.'
        : /already registered/i.test(m) ? 'Ese correo ya tiene cuenta. Entra con él.'
        : /rate limit|too many/i.test(m) ? 'Se mandaron muchos correos seguidos. Espera un rato y prueba de nuevo.'
        : /email.*invalid|invalid.*email/i.test(m) ? 'Ese correo no es válido.'
        : /password/i.test(m) ? 'La contraseña debe tener al menos 6 caracteres.' : m;
      render();
    }
  },
  async lgReenviar() {
    const L = S.loginF, email = L.revisar || (document.getElementById('lgMail')?.value || '').trim() || L.email;
    if (!email) { L.error = 'Falta el correo.'; render(); return; }
    L.ocupado = true; L.error = null; render();
    try { await DB.cuenta.reenviarConfirmacion(email); L.reenviado = true; }
    catch (err) {
      const m = String(err.message || err);
      L.error = err.estado === 0 ? 'Sin conexión.' : /rate limit|too many|seconds/i.test(m) ? 'Espera un poco antes de pedir otro correo.' : m;
    }
    L.ocupado = false; render();
  },
  lgYaConfirme() { const L = S.loginF; L.email = L.revisar || L.email; L.revisar = null; L.error = null; L.reenviado = false; L.modo = 'entrar'; render(); },
  async lgGoogle() {
    const L = S.loginF; L.ocupado = true; L.error = null; render();
    try { await DB.cuenta.google(); }
    catch (err) { L.ocupado = false; L.error = errorGoogle(err); render(); }
  },
  async lgInvitado() { try { localStorage.setItem('gym-invitado-ok', '1'); } catch {} await entrarApp(); },
  lgIr() { S.pantalla = 'login'; S.loginF = {}; S.loginVolver = true; render(); },
  lgVolver() { S.pantalla = null; S.loginVolver = false; render(); },
  async lgSalir() {
    if (S.logs.length && !confirmarSalida()) return;
    try { localStorage.removeItem('gym-invitado-ok'); } catch {}
    await cola; await DB.cuenta.salir(); location.reload();
  },
  syncAhora() { DB.sincronizar(); render(); },
  // Italo 2026-12-22: página propia, como Editar rutina (la ventana encima parpadeaba en Android)
  cuentaAdmin() { S.pag = 'admin'; if (!S.uso) usoCargar(); if (!S.err) errCargar(); pagIr(0); render(); },
  usoActualizar() { usoCargar(); render(); },
  errActualizar() { errCargar(); render(); },
  prActualizar() { prCargar(); render(); },
  prAbrir(n) {
    const p = (S.prs && S.prs.lista || []).find(x => x.numero === +n);
    if (p && p.cambia_datos && !confirm('Este PR cambia cómo se guardan los datos en el celular. Después la versión oficial podría no abrirlos hasta que se publique el cambio. ¿Abrir igual?')) return;
    // replace: el gesto atrás desde Inicio sale de la app, como en la oficial
    location.replace(new URL((EN_PRUEBA ? '../' : 'pr/') + (+n) + '/', location.href).href);
  },
  prOficial() { location.replace(new URL('../../', location.href).href); },
  instalarApp() { if (window.WG_INSTALAR) window.WG_INSTALAR.abrir(); },
  disAbrir(v) { if (v === 'muneco') S.disAntes = { ...(S.diseno || {}) }; S.disVer = v; render(); },
  disAcabado(v) {
    aplicarAcabado(v); try { localStorage.setItem(CLAVE_ACABADO, v); } catch {}
    S.diseno = { ...(S.diseno || {}), acabado: v }; disGuardar(); render();
  },
  disFondo(v) {
    aplicarFondo(v); try { localStorage.setItem(CLAVE_FONDO, v); } catch {}
    S.diseno = { ...(S.diseno || {}), fondo: v }; disGuardar(); render();
  },
  disCerrar() { S.disVer = null; render(); },
  disCancelar() { S.diseno = S.disAntes || S.diseno; usarDiseno(); S.disVer = 'menu'; render(); },
  disConfirmar() { disGuardar(); S.disVer = 'menu'; render(); },
  disOriginal(k) { const d = { ...(S.diseno || {}) }; delete d[k]; S.diseno = d; usarDiseno(); render(); },
  cfgGuardar() {
    const url = (document.getElementById('cfgUrl')?.value || '').trim().replace(/\/+$/, ''), clave = (document.getElementById('cfgKey')?.value || '').trim();
    if (!/^https:\/\/.+\.supabase\.co$/.test(url) || !clave || /^sb_secret_/.test(clave)) { alert('Revisa la URL (https://….supabase.co) y usa la publishable key, nunca la secret.'); return; }
    try { localStorage.setItem('gym-config', JSON.stringify({ url, clave })); } catch {}
    location.reload();
  },
};

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const AJUSTES_ACC = {
  usoModo(v) { S.usoModo = v; },
  usoSem(v) { S.usoSem = +v; },
  usoTabla() { S.usoTabla = !S.usoTabla; },
  // opcional por persona (Italo 2026-12-16): el día comodín es un extra y las metas se planifican sin él
  avisoAbrir() { S.pag = 'aviso'; pagIr(0); },
  avisoSw(v) { if (v === 'sonido' || v === 'vibra') { avisoGuardar({ [v]: !avisoCfg()[v] }); avisoCallar(); } },
  avisoDur(v) { avisoGuardar({ veces: +v }); audioListo(); avisoDescanso(); },
  avisoProbar() { audioListo(); avisoDescanso(); },
  guiaAbrir() { S.pag = 'guia'; pagIr(0); },
  guiaNivel(v) { if (NIVELES[v]) guiaGuardar({ experiencia: v, ...NIVELES[v].trae }); },
  guiaAyuda(v) { if (AYUDAS[v]) guiaGuardar({ [v]: !conAyuda(v) }); },
};
