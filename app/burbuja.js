// Salió de index.html el 2026-12-23 sin cambiar el código. OJO: se carga DESPUÉS del código principal (al revés que cuenta.js,
// progreso.js e inicio.js), porque registra sus toques y tienen que quedar detrás de los de la app.
// ---------- Burbuja de comentarios (Italo 2026-12-03) ----------
// Se activa en Cuenta. Flota sobre toda la app (vive fuera de #root, así render() no la borra), se arrastra
// con el dedo y al tocarla deja comentar en general o marcar un punto de la pantalla y comentar ahí.
// Los comentarios van a Supabase (tabla comentarios) por DB.comentarios; si no hay señal, esperan en el celular.
const FB_ICONO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-5 4v-4h0.5"/><path d="M8 9h8M8 12h5"/></svg>';
const FB = { on: false, x: null, y: null, menu: false, card: null, marcando: false, ver: null, toast: null };
try { Object.assign(FB, JSON.parse(localStorage.getItem('gym-burbuja')) || {}); } catch {}
FB.menu = false; FB.card = null; FB.marcando = false; FB.ver = null;
const fbGuardar = () => { try { localStorage.setItem('gym-burbuja', JSON.stringify({ on: FB.on, x: FB.x, y: FB.y })); } catch {} };
const FB_TAM = 52;
function fbPos() {
  const w = innerWidth, h = innerHeight;
  if (FB.x == null) { FB.x = w - FB_TAM - 14; FB.y = h - FB_TAM - 96; }
  FB.x = Math.min(Math.max(6, FB.x), w - FB_TAM - 6); FB.y = Math.min(Math.max(6, FB.y), h - FB_TAM - 6);
  return { x: FB.x, y: FB.y };
}
// Dónde está el usuario: pestaña, rutina y ventana abierta (para saber de qué habla el comentario)
function fbVista() {
  const bgs = [...document.querySelectorAll('#root .sheet-bg')], sh = bgs.pop();
  const ventana = sh ? ((sh.querySelector('h2') || sh.querySelector('.eyebrow') || {}).textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) : null;
  const tab = { inicio: 'Inicio', hoy: 'Entrenamiento', progreso: 'Progreso', cuenta: 'Cuenta' }[S.tab] || S.tab;
  const rut = S.tab === 'hoy' && !S.home && RUT[S.rut] ? RUT[S.rut].name : null;
  const pantalla = [tab, S.tab === 'hoy' && S.home ? 'lista de rutinas' : rut, ventana ? `ventana "${ventana}"` : null].filter(Boolean).join(' · ');
  // ventanas que "Ver punto" sabe volver a abrir, con su desplazamiento interno
  const abierta = S.pag ? `pagina:${S.pag}` : S.cumpVer ? 'cumplimiento' : S.fzaVer ? 'fuerza' : S.bodySheet ? `musculos:${S.bodyMode || ''}` : null;
  const ventanaScroll = sh && sh.querySelector('.sheet') ? Math.round(sh.querySelector('.sheet').scrollTop) : 0;
  return { pantalla, vista: { tab: S.tab, home: !!S.home, rutina: rut, rutId: rut ? RUT[S.rut].id : null, ventana, abierta, ventanaScroll, scroll: Math.round(pagY()), ancho: innerWidth, alto: innerHeight } };
}
// Qué hay bajo el punto marcado, en palabras (botón, título o texto corto)
function fbElemento(x, y) {
  const el = document.elementFromPoint(x, y); if (!el || el.closest('#fb')) return null;
  // solo texto que se ve: textContent trae también los estilos de un contenedor grande (Italo 2026-12-03, PR 37)
  const visible = n => (n.innerText || '').trim().replace(/\s+/g, ' ');
  const c = el.closest('[aria-label]') || el.closest('button, a, input, h1, h2, h3, label, [data-a]');
  let t = c ? c.getAttribute('aria-label') || c.value || visible(c) : '';
  // en una zona vacía sube hasta el primer bloque chico con texto; si ya cubre un cuarto de la pantalla, no dice nada
  for (let n = c ? null : el; n && n !== document.body; n = n.parentElement) {
    const r = n.getBoundingClientRect(); if (r.width * r.height > innerWidth * innerHeight / 4) break;
    if ((t = visible(n))) break;
  }
  return (t || '').trim().replace(/\s+/g, ' ').slice(0, 80) || null;
}
function fbHTML() {
  if (!FB.on && !FB.ver || S.pantalla) return '';
  const p = fbPos(), pend = DB && DB.comentarios ? DB.comentarios.pendientes() : 0;
  let h = '';
  if (FB.on && !FB.marcando) h += `<button class="fb-burbuja" data-fb="burbuja" style="left:${p.x}px;top:${p.y}px" aria-label="Dejar un comentario" aria-expanded="${FB.menu}">${FB_ICONO}${pend ? `<i>${pend}</i>` : ''}</button>`;
  if (FB.menu) {
    const der = p.x + FB_TAM / 2 > innerWidth / 2, abajo = p.y + FB_TAM / 2 > innerHeight / 2;
    const st = `${der ? `right:${Math.max(8, innerWidth - p.x - FB_TAM)}px` : `left:${Math.max(8, p.x)}px`};${abajo ? `bottom:${innerHeight - p.y + 8}px` : `top:${p.y + FB_TAM + 8}px`}`;
    h += `<div class="fb-menu" style="${st}" role="menu">
      <button data-fb="escribir" role="menuitem">✎ Escribir comentario</button>
      <button data-fb="marcar" role="menuitem">⌖ Marcar un punto</button>
      <button class="fb-ocultar" data-fb="ocultar" role="menuitem">Quitar burbuja</button>
    </div>`;
  }
  if (FB.marcando) h += `<div class="fb-capa" data-fb="capa"></div><div class="fb-aviso">Toca donde quieres comentar <button data-fb="cancelar">Cancelar</button></div>`;
  const C = FB.card;
  if (C) {
    if (C.px != null) h += `<span class="fb-pin" style="left:${C.px}px;top:${C.py}px"><b>!</b></span>`;
    const arriba = C.px == null || C.py > innerHeight * .5;
    const st = arriba ? 'top:calc(12px + env(safe-area-inset-top, 0px))' : `top:${Math.min(C.py + 14, innerHeight - 260)}px`;
    h += `<div class="fb-card" style="${st}" role="dialog" aria-label="Comentario">
      <span class="eyebrow">${C.px != null ? 'Comentario en el punto marcado' : 'Comentario'}</span>
      <span class="fb-donde">${esc(C.pantalla)}${C.elemento ? ` · ${esc(C.elemento)}` : ''}</span>
      <textarea id="fbTexto" maxlength="2000" placeholder="¿Qué mejorarías o qué no funcionó?">${esc(C.texto || '')}</textarea>
      <div class="btn-row"><button class="btn ghost" data-fb="cerrar">Cancelar</button><button class="btn primary" data-fb="enviar" ${C.ocupado ? 'disabled' : ''}>${C.ocupado ? 'Enviando…' : 'Enviar'}</button></div>
    </div>`;
  }
  // un administrador revisando el punto de un comentario
  const V = FB.ver;
  if (V) {
    if (V.px != null) h += `<span class="fb-pin" style="left:${V.px}px;top:${V.py}px"><b>!</b></span>`;
    const arriba = V.px == null || V.py > innerHeight * .5;
    h += `<div class="fb-card" style="${arriba ? 'top:calc(12px + env(safe-area-inset-top, 0px))' : `top:${Math.min(V.py + 14, innerHeight - 220)}px`}" role="dialog" aria-label="Comentario">
      <span class="fb-donde">${esc(V.c.email || '')} · ${esc(V.c.pantalla || '')}${V.c.elemento ? ` · ${esc(V.c.elemento)}` : ''}</span>
      <p style="margin:0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(V.c.texto)}</p>
      <div class="btn-row"><button class="btn ghost" data-fb="verVolver">Volver a la lista</button><button class="btn primary" data-fb="verListo">Listo</button></div>
    </div>`;
  }
  if (FB.toast) h += `<div class="fb-toast" role="status">${esc(FB.toast)}</div>`;
  return h;
}
function fbRender() {
  let r = document.getElementById('fb');
  if (!r) { r = document.createElement('div'); r.id = 'fb'; document.body.appendChild(r); }
  // render() de la app llama acá seguido: si nada cambió no se toca (así no se pierde lo que se está escribiendo)
  if (fbHTML() === fbRender.ult) return;
  const t = document.getElementById('fbTexto');
  if (FB.card && t) FB.card.texto = t.value;
  r.innerHTML = fbRender.ult = fbHTML();
  const t2 = document.getElementById('fbTexto');
  if (t2 && FB.card && FB.card.foco) { FB.card.foco = false; t2.focus(); }
}
function fbAviso(txt) { FB.toast = txt; fbRender(); clearTimeout(fbAviso.t); fbAviso.t = setTimeout(() => { FB.toast = null; fbRender(); }, 2800); }
function fbAbrir(extra = {}) { FB.menu = false; FB.marcando = false; FB.card = { ...fbVista(), ...extra, foco: true }; fbRender(); }
async function fbEnviar() {
  const C = FB.card; if (!C || C.ocupado) return;
  const texto = (document.getElementById('fbTexto')?.value || '').trim();
  if (!texto) { document.getElementById('fbTexto')?.focus(); return; }
  C.texto = texto; C.ocupado = true; fbRender();
  const fila = { texto, pantalla: C.pantalla, vista: C.vista, x: C.x ?? null, y: C.y ?? null, elemento: C.elemento || null, version: VERSION.startsWith('__') ? 'local' : VERSION };
  let r;
  try { r = await DB.comentarios.enviar(fila); }
  catch (e) { console.warn('comentario', e); C.ocupado = false; fbRender(); fbAviso('No se pudo guardar el comentario. Inténtalo de nuevo.'); return; }
  FB.card = null;
  const u = DB.estado().usuario;
  fbAviso(r.enviado ? '¡Gracias! Comentario enviado.' : !u && DB.estado().nube ? 'Guardado. Se envía cuando entres a tu cuenta.' : 'Guardado. Se envía cuando haya señal.');
  if (S.tab === 'cuenta') render();
}
function fbAccion(a, ev) {
  if (a === 'escribir') fbAbrir();
  else if (a === 'marcar') { FB.menu = false; FB.marcando = true; fbRender(); }
  else if (a === 'cancelar') { FB.marcando = false; fbRender(); }
  else if (a === 'capa') {
    const x = ev.clientX, y = ev.clientY;
    FB.marcando = false; fbRender(); // se quita la capa para ver qué hay debajo
    const v = fbVista();
    v.vista.centroX = Math.round(x - innerWidth / 2); v.vista.paginaY = Math.round(y + pagY());
    fbAbrir({ ...v, px: x, py: y, x: +(x / innerWidth).toFixed(4), y: +(y / innerHeight).toFixed(4), elemento: fbElemento(x, y) });
  }
  else if (a === 'ocultar') { FB.on = false; FB.menu = false; fbGuardar(); fbRender(); if (S.tab === 'cuenta') render(); }
  else if (a === 'cerrar') { FB.card = null; fbRender(); }
  else if (a === 'enviar') fbEnviar();
  else if (a === 'verListo') { FB.ver = null; fbRender(); }
  else if (a === 'verVolver') { FB.ver = null; fbRender(); S.tab = 'cuenta'; render(); COM_ACC.comAbrir(); }
}
// arrastrar la burbuja: si el dedo se mueve más de 6 px es arrastre; si no, es un toque y abre el menú
const fbDrag = { id: null, x0: 0, y0: 0, bx: 0, by: 0, mov: false };
document.addEventListener('pointerdown', ev => {
  const b = ev.target.closest('.fb-burbuja'); if (!b) return;
  const p = fbPos(); Object.assign(fbDrag, { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, bx: p.x, by: p.y, mov: false });
  try { b.setPointerCapture(ev.pointerId); } catch {}
});
document.addEventListener('pointermove', ev => {
  if (fbDrag.id !== ev.pointerId) return;
  const dx = ev.clientX - fbDrag.x0, dy = ev.clientY - fbDrag.y0;
  if (!fbDrag.mov && Math.hypot(dx, dy) < 6) return;
  if (!fbDrag.mov) { fbDrag.mov = true; FB.menu = false; fbRender(); }
  FB.x = fbDrag.bx + dx; FB.y = fbDrag.by + dy; const p = fbPos();
  const b = document.querySelector('.fb-burbuja'); if (b) { b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.classList.add('arrastrando'); }
});
document.addEventListener('pointerup', ev => {
  if (fbDrag.id !== ev.pointerId) return;
  fbDrag.id = null;
  if (fbDrag.mov) { fbGuardar(); fbRender(); return; }
  FB.menu = !FB.menu; FB.card = null; fbRender();
});
document.addEventListener('pointercancel', ev => { if (fbDrag.id === ev.pointerId) { fbDrag.id = null; fbGuardar(); fbRender(); } });
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-fb]');
  if (!t) { if (FB.menu && !ev.target.closest('.fb-menu')) { FB.menu = false; fbRender(); } return; }
  if (t.dataset.fb === 'burbuja') return; // lo maneja pointerup
  ev.stopPropagation(); fbAccion(t.dataset.fb, ev);
}, true);
addEventListener('resize', () => { if (FB.on) fbRender(); });

// Cuenta: activar la burbuja, ver los propios (con su respuesta) y, para un administrador, ver todos
function comentariosFila() {
  const pend = DB && DB.comentarios ? DB.comentarios.pendientes() : 0;
  return cuentaFila('comAbrir', 'Comentarios', pend ? `${pend} esperando envío` : FB.on ? 'Burbuja activa para comentar' : 'Deja uno o mira las respuestas');
}
function comSheet() {
  const V = S.comVer; if (!V) return '';
  const lista = (V.filas || []).filter(c => V.filtro === 'todos' || (V.filtro === 'hechos' ? c.resuelto : !c.resuelto));
  const n = k => (V.filas || []).filter(c => k === 'todos' || (k === 'hechos' ? c.resuelto : !c.resuelto)).length;
  const fecha = iso => { const f = new Date(iso); return `${fechaTxt(f)} · ${horaTxt(iso)}`; };
  return `<div class="sheet-bg" data-a="comCerrar"><div class="sheet com-sheet" data-a="noop">
    ${V.mios ? '<h2>Mis comentarios</h2><p class="small muted">Aquí ves si ya se resolvió y la respuesta, si hay.</p>' : '<span class="eyebrow">Administrador</span><h2>Comentarios</h2>'}
    <div class="seg">${[['pend', 'Pendientes'], ['hechos', 'Resueltos'], ['todos', 'Todos']].map(([k, l]) => `<button class="${V.filtro === k ? 'on' : ''}" data-a="comFiltro" data-v="${k}">${l}${V.filas ? ` ${n(k)}` : ''}</button>`).join('')}</div>
    ${V.cargando ? ruedita('Cargando…') : V.error ? `<div class="note bad"><b>${esc(V.error)}</b></div>` : lista.length ? `<div class="com-list">${lista.map(c => `<div class="com-it ${c.resuelto && !V.mios ? 'hecho' : ''}">
      <p>${esc(c.texto)}</p>
      <span class="com-meta">${V.mios ? `${fecha(c.hecho_en || c.creado_en)} · ${c.resuelto ? 'Resuelto ✓' : 'Pendiente'}` : `${esc(c.email || 'sin correo')} · ${fecha(c.hecho_en || c.creado_en)}`}<br>${esc(c.pantalla || '')}${c.elemento ? ` · «${esc(c.elemento)}»` : ''}</span>
      ${c.respuesta ? `<div class="com-resp"><b>Respuesta${c.respondido_en ? ` · ${fecha(c.respondido_en)}` : ''}</b>${esc(c.respuesta)}</div>` : ''}
      ${V.mios ? '' : `<span class="com-acc">${c.x != null ? `<button data-a="comPunto" data-v="${c.id}">Ver punto</button>` : ''}<button data-a="comMarcar" data-v="${c.id}">${c.resuelto ? 'Reabrir' : 'Resuelto ✓'}</button></span>`}
    </div>`).join('')}</div>` : '<p class="small muted">No hay comentarios aquí.</p>'}
    <button class="btn ghost block" data-a="fbBoton">${FB.on ? 'Quitar la burbuja de comentar' : 'Dejar un comentario'}</button>
    <button class="btn primary block" data-a="comCerrar">Listo</button>
  </div></div>`;
}
const COM_ACC = {
  fbBoton() { FB.on = !FB.on; FB.menu = FB.on; FB.card = null; fbGuardar(); fbRender(); render(); },
  async comAbrir() {
    S.comVer = { filtro: S.esAdmin ? 'pend' : 'todos', mios: !S.esAdmin, cargando: true }; render();
    try { S.comVer.filas = await DB.comentarios.listar(); }
    catch (e) { S.comVer.error = e.estado === 0 ? 'Sin conexión.' : e.estado === 401 ? 'Entra a tu cuenta para ver tus comentarios.' : e.estado === 404 ? 'Falta crear la tabla de comentarios en Supabase.' : `No se pudieron leer: ${e.message || e}`; }
    if (S.comVer) { S.comVer.cargando = false; render(); }
  },
  comCerrar() { S.comVer = null; render(); },
  comFiltro(v) { if (S.comVer) { S.comVer.filtro = v; render(); } },
  async comMarcar(id) {
    const c = S.comVer && (S.comVer.filas || []).find(x => x.id === id); if (!c) return;
    c.resuelto = !c.resuelto; render();
    try { await DB.comentarios.marcar(id, c.resuelto); }
    catch (e) { c.resuelto = !c.resuelto; S.comVer.error = `No se pudo guardar: ${e.message || e}`; render(); }
  },
  // lleva a la pantalla donde se dejó el comentario y muestra el punto (aproximado si la pantalla es de otro tamaño)
  comPunto(id) {
    const c = S.comVer && (S.comVer.filas || []).find(x => x.id === id); if (!c) return;
    const v = c.vista || {};
    S.comVer = null;
    if (['inicio', 'hoy', 'progreso', 'cuenta'].includes(v.tab)) {
      S.tab = v.tab; S.home = v.tab === 'hoy' ? (v.home || !v.rutId) : S.home;
      if (v.tab === 'hoy' && v.rutId) { const k = RUT.findIndex(r => r.id === v.rutId); if (k >= 0) { S.rut = k; S.home = false; } else S.home = true; }
    }
    if (v.abierta === 'cumplimiento' || v.abierta === 'fuerza') { S.tab = 'progreso'; S.irA = v.abierta === 'fuerza' ? 'pg-fza' : 'pg-cump'; }
    else if (v.abierta && v.abierta.startsWith('pagina:')) { S.pag = v.abierta.slice(7); S.tab = S.pag === 'plan' ? 'hoy' : 'inicio'; if (S.pag === 'metas') { S.metasVer = true; S.metasAntes = JSON.stringify(metasPropias()); } }
    else if (v.abierta && v.abierta.startsWith('musculos:')) { S.bodySheet = true; const m = v.abierta.slice(9); if (m) S.bodyMode = m; }
    render();
    pagIr(v.scroll || 0);
    if (v.abierta && v.ventanaScroll) { const sh = [...document.querySelectorAll('#root .sheet-bg .sheet')].pop(); if (sh) sh.scrollTop = v.ventanaScroll; }
    const px = v.centroX != null ? innerWidth / 2 + v.centroX : c.x * innerWidth;
    const py = v.paginaY != null ? v.paginaY - pagY() : c.y * innerHeight;
    FB.ver = { c, px: Math.min(Math.max(14, px), innerWidth - 14), py: Math.min(Math.max(30, py), innerHeight - 10) };
    fbRender();
  },
};
