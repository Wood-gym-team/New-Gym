// Arrastres: «Ordena tus opciones» (ap), Editar rutina (ea), la lista de rutinas (rp) y la semana (sc).
// Los de la sesión (mover un slot, una opción o deslizar una serie) están en marcar.js.
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga DESPUÉS del código principal y antes que burbuja.js:
// registra toques al cargar y el orden entre ellos importa. En Android, sin animaciones ni capas nuevas (ver AGENTS.md).
const ap = { el: null, src: null, y0: 0, t: null, fant: null };
document.addEventListener('pointerdown', ev => {
  const h = ev.target.closest('.alt-sheet .alt-asa'); if (!h) return;
  const fila = h.closest('[data-arr]'); if (!fila) return;
  ev.preventDefault();
  const r = fila.getBoundingClientRect(), f = fila.cloneNode(true);
  f.classList.add('alt-fant'); Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
  document.body.appendChild(f); fila.classList.add('alt-orig');
  Object.assign(ap, { el: fila, src: fila.dataset.arr, y0: ev.clientY - r.top, t: null, fant: f });
  if (navigator.vibrate) navigator.vibrate(10);
});
document.addEventListener('pointermove', ev => {
  if (!ap.el) return; ev.preventDefault();
  ap.fant.style.top = (ev.clientY - ap.y0) + 'px';
  const mias = document.getElementById('altMias'); if (!mias) return;
  const filas = [...mias.children].filter(x => x !== ap.el), caja = mias.getBoundingClientRect();
  filas.forEach(x => x.classList.remove('drop-before', 'drop-after'));
  if (ev.clientY > caja.bottom + 30) { ap.t = null; return; }
  const i = filas.findIndex(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
  if (i >= 0) { filas[i].classList.add('drop-before'); ap.t = i; } else if (filas.length) { filas[filas.length - 1].classList.add('drop-after'); ap.t = filas.length; } else ap.t = 0;
}, { passive: false });
document.addEventListener('touchmove', ev => { if (ap.el) ev.preventDefault(); }, { passive: false });
function apSoltar() {
  if (!ap.el) return;
  const { src, t, fant } = ap; ap.el.classList.remove('alt-orig'); ap.el = null; fant.remove();
  lp.suppress = true; setTimeout(() => { lp.suppress = false; }, 350);
  const d = S.altSheet && DAY[S.ed]; if (!d || t == null) { render(); return; }
  altSoltar(d, src, t); afterAltEdit(); guardarTodo(); render();
}
document.addEventListener('pointerup', apSoltar);
document.addEventListener('pointercancel', apSoltar);

// ---------- Editar rutina: arrastrar slots y opciones A/B/C (Italo 2026-12-21, rehecho) ----------
// Mantener apretado un slot (o una opción A/B/C, si el slot tiene dos o más) lo levanta. Mientras lo mueves, los
// demás se corren al lugar que les tocaría, sin animaciones (en Android cada animación obligaba a redibujar y
// destellaba). Al soltar, todo ya está donde va: se guarda el orden y se redibuja una vez, reusando las fotos.
// No se redibuja mientras arrastras.
const ED_ESPERA = 380;
const ED_NO_ARRASTRA = 'input, textarea, select, .ed-move, .opt-info, .sug-act, .ed.open .ed-field, .ed.open .steppers, .ed.open .alts, .ed.open .btn';
function eaLimpiar() { clearTimeout(ea.timer); ea.timer = null; cancelAnimationFrame(ea.raf); ea.raf = 0; }
document.addEventListener('pointerdown', ev => {
  if (!S.edSheet || ea.el || (ev.pointerType === 'mouse' && ev.button > 0)) return;
  const card = ev.target.closest('.ed-pagina .card.ed[data-ed]'); if (!card || ev.target.closest(ED_NO_ARRASTRA)) return;
  const op = ev.target.closest('.ed-opts .opt[data-k]');
  const modo = op && card.querySelectorAll('.ed-opts .opt[data-k]').length > 1 ? 'op' : 'slot';
  Object.assign(ea, { modo, el: modo === 'op' ? op : card, si: +card.dataset.ed, x0: ev.clientX, y0: ev.clientY, xUlt: ev.clientX, yUlt: ev.clientY, activo: false, pendiente: false });
  ea.timer = setTimeout(eaLevantar, ED_ESPERA);
});
function eaLevantar() {
  if (!ea.el || !ea.el.isConnected) { ea.el = null; return; }
  ea.els = ea.modo === 'op' ? [...ea.el.parentNode.querySelectorAll('.opt[data-k]')] : [...document.querySelectorAll('.ed-pagina .card.ed[data-ed]')];
  ea.rects = ea.els.map(x => x.getBoundingClientRect());
  ea.sy0 = scrollY; ea.tops = ea.rects.map(r => r.top + scrollY); ea.altos = ea.rects.map(r => r.height);
  ea.k = ea.els.indexOf(ea.el); ea.t = ea.k; ea.activo = true;
  ea.el.classList.add('ed-alzado'); document.body.classList.add('ed-arrastrando');
  lp.suppress = true; if (navigator.vibrate) navigator.vibrate(15);
  eaMover();
}
// orden que quedaría si sueltas en t: índices originales en su nuevo lugar
const eaOrden = t => { const o = ea.els.map((_, j) => j); o.splice(ea.k, 1); o.splice(t, 0, ea.k); return o; };
function eaMover() {
  ea.raf = 0; if (!ea.activo) return;
  let sigue = false;
  if (ea.modo === 'slot') {
    if (ea.yUlt < 100) { scrollBy(0, -12); sigue = true; } else if (ea.yUlt > innerHeight - 80) { scrollBy(0, 12); sigue = true; }
    const dy = ea.yUlt - ea.y0 + (scrollY - ea.sy0), k = ea.k, centro = ea.tops[k] + dy + ea.altos[k] / 2;
    let t = 0; ea.els.forEach((_, j) => { if (j !== k && ea.tops[j] + ea.altos[j] / 2 < centro) t++; });
    if (t !== ea.t && navigator.vibrate) navigator.vibrate(6);
    ea.t = t;
    // dónde queda cada uno: se apilan en el nuevo orden con el mismo espacio entre tarjetas
    const n = ea.els.length, hueco = n > 1 ? ea.tops[1] - ea.tops[0] - ea.altos[0] : 0;
    let y = ea.tops[0];
    eaOrden(t).forEach(j => { if (j !== k) ea.els[j].style.transform = y === ea.tops[j] ? '' : `translateY(${y - ea.tops[j]}px)`; y += ea.altos[j] + hueco; });
    ea.el.style.transform = `translateY(${dy}px)`;
  } else {
    const dx = ea.xUlt - ea.x0, dy = ea.yUlt - ea.y0, R = ea.rects, k = ea.k;
    const cx = R[k].left + R[k].width / 2 + dx, cy = R[k].top + R[k].height / 2 + dy;
    let t = k, mejor = Infinity;
    R.forEach((q, j) => { const d = Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy); if (d < mejor) { mejor = d; t = j; } });
    if (t !== ea.t && navigator.vibrate) navigator.vibrate(6);
    ea.t = t;
    eaOrden(t).forEach((j, lugar) => { if (j !== k) ea.els[j].style.transform = lugar === j ? '' : `translate(${R[lugar].left - R[j].left}px, ${R[lugar].top - R[j].top}px)`; });
    ea.el.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  if (sigue) ea.raf = requestAnimationFrame(eaMover);
}
document.addEventListener('pointermove', ev => {
  if (!ea.el) return;
  if (!ea.activo) { if (Math.hypot(ev.clientX - ea.x0, ev.clientY - ea.y0) > 8) { eaLimpiar(); ea.el = null; } return; }
  ev.preventDefault(); ea.xUlt = ev.clientX; ea.yUlt = ev.clientY;
  if (!ea.raf) ea.raf = requestAnimationFrame(eaMover);
}, { passive: false });
document.addEventListener('touchmove', ev => { if (ea.activo) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.ed-pagina')) ev.preventDefault(); });
document.addEventListener('dragstart', ev => { if (ev.target.closest && ev.target.closest('.ed-pagina')) ev.preventDefault(); });
function eaSoltar() {
  if (!ea.el) return;
  const { activo, modo, k, t, si, els } = ea;
  eaLimpiar(); ea.el = null; ea.activo = false; document.body.classList.remove('ed-arrastrando');
  if (!activo) return;
  setTimeout(() => { lp.suppress = false; }, 350);
  const d = DAY[si];
  if (t !== k && modo === 'slot' && S.edRut === S.rut && S.logs.length) S.edMsg = 'Hay una sesión en curso con esta rutina. Termínala para mover o borrar ejercicios.';
  else if (t !== k && modo === 'slot') {
    const idEd = S.ed != null && DAY[S.ed] ? DAY[S.ed].id : null;
    const [x] = DAY.splice(k, 1); DAY.splice(t, 0, x);
    S.ed = idEd ? DAY.findIndex(z => z.id === idEd) : null; resetSession(); guardarTodo();
  } else if (t !== k && d) {
    // si la rutina está en curso, la opción de hoy sigue elegida aunque cambie de letra (sin elegir, es la A)
    const sel = S.edRut === S.rut ? d.alts[altIdx(si)] : null;
    const [x] = d.alts.splice(k, 1); d.alts.splice(t, 0, x);
    if (sel != null) S.alt[si] = Math.max(0, d.alts.indexOf(sel));
    guardarTodo();
  }
  els.forEach(x => { x.style.transform = ''; x.classList.remove('ed-alzado'); });
  ea.pendiente = false; render();
}
document.addEventListener('pointerup', eaSoltar);
// si el navegador corta el gesto (pasa en Android), se suelta donde iba, sin saltar de vuelta
document.addEventListener('pointercancel', eaSoltar);

// mantener apretada una rutina de la lista para cambiarla de lugar en la rotación (Italo 2026-11-30)
// mantener apretado para mover: rutinas en la lista (tipo 'rut') y slots en el editor (tipo 'ed') (Italo 2026-11-30)
const rp = { timer: null, active: false, el: null, k: null, y0: 0, x0: 0, target: null, tipo: null, caja: null, s0: 0 };
const RP_SEL = { rut: '.rut-item[data-rut]:not(.auto)', ed: '.ed-sheet .card.ed[data-ed]' };
const rpKey = x => +(rp.tipo === 'rut' ? x.dataset.rut : x.dataset.ed);
function rpLimpiar() { clearTimeout(rp.timer); rp.timer = null; document.querySelectorAll('.drop-before,.drop-after').forEach(x => x.classList.remove('drop-before', 'drop-after')); }
document.addEventListener('pointerdown', ev => {
  let c = ev.target.closest(RP_SEL.rut), tipo = 'rut';
  if (c && ev.target.closest('.rut-acts, .rut-det')) return;
  if (!c) return; // los slots de Editar rutina tienen su propio arrastre (ea)
  const caja = tipo === 'ed' ? c.closest('.ed-sheet') : null;
  Object.assign(rp, { el: c, tipo, caja, s0: caja ? caja.scrollTop : 0, k: tipo === 'rut' ? +c.dataset.rut : +c.dataset.ed, y0: ev.clientY, x0: ev.clientX, active: false, target: null });
  rp.timer = setTimeout(() => { rp.active = true; c.classList.add('dragging'); if (navigator.vibrate) navigator.vibrate(15); }, 450);
});
document.addEventListener('pointermove', ev => {
  if (!rp.el) return;
  if (!rp.active) { if (Math.hypot(ev.clientX - rp.x0, ev.clientY - rp.y0) > 8) { rpLimpiar(); rp.el = null; } return; }
  ev.preventDefault();
  if (rp.caja) { const r = rp.caja.getBoundingClientRect(); if (ev.clientY < r.top + 90) rp.caja.scrollTop -= 12; else if (ev.clientY > r.bottom - 70) rp.caja.scrollTop += 12; }
  rp.el.style.transform = `translate(${rp.tipo === 'rut' ? ev.clientX - rp.x0 : 0}px, ${ev.clientY - rp.y0 + (rp.caja ? rp.caja.scrollTop - rp.s0 : 0)}px)`;
  const items = [...document.querySelectorAll(RP_SEL[rp.tipo])].filter(x => x !== rp.el);
  document.querySelectorAll('.drop-before,.drop-after').forEach(x => x.classList.remove('drop-before', 'drop-after'));
  // rutina sobre un día de la semana: se suelta ahí (Italo 2026-12-10)
  const dia = rp.tipo === 'rut' ? semBajo(ev.clientX, ev.clientY) : null;
  rp.el.classList.toggle('hacia-dia', dia != null);
  // sobre los días, la tarjeta se achica a una etiqueta con el nombre que sigue al dedo
  if (dia != null && !rp.fant) { const r = RUT[rp.k]; rp.fant = document.createElement('div'); rp.fant.className = 'sem-fant'; rp.fant.textContent = r ? r.name : ''; document.body.appendChild(rp.fant); }
  if (dia == null && rp.fant) { rp.fant.remove(); rp.fant = null; }
  if (rp.fant) { rp.fant.style.left = ev.clientX + 'px'; rp.fant.style.top = ev.clientY + 'px'; }
  if (dia != null) { rp.target = { dia }; return; }
  const t = items.find(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
  if (t) { t.classList.add('drop-before'); rp.target = { k: rpKey(t), after: false }; }
  else if (items.length) { const l = items[items.length - 1]; l.classList.add('drop-after'); rp.target = { k: rpKey(l), after: true }; }
}, { passive: false });
document.addEventListener('touchmove', ev => { if (rp.active) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.rut-item, .card.ed')) ev.preventDefault(); });
function rpSoltar() {
  const was = rp.active, el = rp.el, tg = rp.target, k = rp.k, tipo = rp.tipo; rpLimpiar(); rp.el = null; rp.active = false;
  if (!was) return; lp.suppress = true; setTimeout(() => { lp.suppress = false; }, 350);
  // posición de cada una antes de soltar, para que el cambio de orden se vea deslizándose
  const sel = RP_SEL[tipo], antes = {}; document.querySelectorAll(sel).forEach(x => { antes[x.dataset.id] = x.getBoundingClientRect().top; });
  if (el) { el.classList.remove('dragging'); el.style.transform = ''; }
  semMarcar(null); if (el) el.classList.remove('hacia-dia'); if (rp.fant) { rp.fant.remove(); rp.fant = null; }
  if (!tg) { render(); deslizar(antes, sel); return; }
  if (tg.dia != null) { semSoltar(RUT[k] && RUT[k].id, semVista(), tg.dia); return; }
  const at = (tg.k > k ? tg.k - 1 : tg.k) + (tg.after ? 1 : 0);
  if (tipo === 'ed') {
    if (S.edRut === S.rut && S.logs.length) { S.edMsg = 'Hay una sesión en curso con esta rutina. Termínala para mover o borrar ejercicios.'; render(); deslizar(antes, sel); return; }
    const idEd = S.ed != null && DAY[S.ed] ? DAY[S.ed].id : null;
    const d = DAY.splice(k, 1)[0]; DAY.splice(at, 0, d);
    S.ed = idEd ? DAY.findIndex(x => x.id === idEd) : null; resetSession();
    guardarTodo(); render(); deslizar(antes, sel); return;
  }
  const idRut = RUT[S.rut] && RUT[S.rut].id, idEd = RUT[S.edRut] && RUT[S.edRut].id, idUlt = RUT[S.lastDone] && RUT[S.lastDone].id;
  const r = RUT.splice(k, 1)[0]; RUT.splice(at, 0, r);
  const en = id => Math.max(0, RUT.findIndex(x => x.id === id));
  S.rut = en(idRut); S.edRut = en(idEd); S.lastDone = en(idUlt);
  useDay(S.rut); guardarTodo(); render(); deslizar(antes, sel);
  enCola(async () => { await recargarRegistro(); setTimeout(renderFondo, 350); });
}
// Semana: qué día está bajo el dedo y qué pasa al soltar ahí.
function semBajo(x, y) {
  const t = [...document.querySelectorAll('.sem-dia[data-sem]')].find(e => { const r = e.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - 8 && y <= r.bottom; });
  const d = t ? +t.dataset.sem : null; semMarcar(d); return d;
}
function semMarcar(d) { document.querySelectorAll('.sem-dia').forEach(e => e.classList.toggle('sem-drop', d != null && +e.dataset.sem === d)); }
// de: día de donde viene (7 = desde Todas); a: día donde se suelta (7 = Todas, o sea quitarla del día)
function semSoltar(id, de, a) {
  if (!id || de === a) { render(); return; }
  // el muñeco lleva todo el día: sus rutinas y, si está ahí, el Comodín
  if (id === SEM_TODO) {
    if (a < 7 && semRecup() === de && RUT.some(x => x.auto)) semRecupPoner(a);
    semIds(de).forEach(r => { semQuitar(r, de); if (a < 7) semPoner(r, a); });
    semGuardar(); if (navigator.vibrate) navigator.vibrate(10); render(); return;
  }
  // el Comodín no se saca de la semana: solo cambia de día
  if (id === SEM_COMODIN) { if (a < 7) semRecupPoner(a); if (navigator.vibrate) navigator.vibrate(10); render(); return; }
  if (a === 7) semQuitar(id, de);
  else { if (de < 7) semQuitar(id, de); semPoner(id, a); }
  semGuardar(); if (navigator.vibrate) navigator.vibrate(10); render();
}
// mantener apretado el nombre de una rutina en un día del calendario para llevarla a otro día
const sc = { timer: null, active: false, el: null, de: null, id: null, x0: 0, y0: 0, dia: null, fant: null, fuera: false };
function scFin() { clearTimeout(sc.timer); sc.timer = null; if (sc.fant) sc.fant.remove(); sc.fant = null; semMarcar(null); }
document.addEventListener('pointerdown', ev => {
  const c = ev.target.closest && ev.target.closest('.sem-chip[data-chip], .sem-arr[data-chip]'); if (!c) return;
  const [de, id] = c.dataset.chip.split(',');
  Object.assign(sc, { el: c, de: +de, id, x0: ev.clientX, y0: ev.clientY, active: false, dia: null });
  sc.timer = setTimeout(() => {
    sc.active = true; if (navigator.vibrate) navigator.vibrate(15);
    const f = document.createElement('div'); f.className = 'sem-fant'; f.textContent = c.dataset.nom || c.textContent;
    f.style.left = sc.x0 + 'px'; f.style.top = sc.y0 + 'px'; document.body.appendChild(f); sc.fant = f; c.style.opacity = '.35';
  }, 320);
});
document.addEventListener('pointermove', ev => {
  if (!sc.el) return;
  if (!sc.active) { if (Math.hypot(ev.clientX - sc.x0, ev.clientY - sc.y0) > 8) { scFin(); sc.el = null; } return; }
  ev.preventDefault();
  sc.fant.style.left = ev.clientX + 'px'; sc.fant.style.top = ev.clientY + 'px';
  sc.dia = semBajo(ev.clientX, ev.clientY);
  // fuera del calendario: al soltar se saca del día (el Comodín no se saca de la semana)
  sc.fuera = sc.dia == null && sc.id !== SEM_COMODIN && semFuera(ev.clientX, ev.clientY);
  sc.fant.classList.toggle('fuera', sc.fuera);
}, { passive: false });
function semFuera(x, y) {
  const g = document.querySelector('.sem'); if (!g) return false;
  const r = g.getBoundingClientRect(); return x < r.left - 4 || x > r.right + 4 || y < r.top - 12 || y > r.bottom + 4;
}
document.addEventListener('touchmove', ev => { if (sc.active) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.sem-dia')) ev.preventDefault(); });
function scSoltar(ev) {
  const was = sc.active, el = sc.el, d = sc.dia, fuera = sc.fuera; scFin(); sc.el = null; sc.active = false; sc.fuera = false;
  if (!was) return; lp.suppress = true; setTimeout(() => { lp.suppress = false; }, 350);
  if (el) el.style.opacity = '';
  // si el navegador corta el gesto no se soltó nada: no se cambia la semana
  if (ev && ev.type === 'pointercancel') { render(); return; }
  if (fuera) { semSoltar(sc.id, sc.de, 7); return; }
  if (d == null) { render(); return; }
  semSoltar(sc.id, sc.de, d);
}
document.addEventListener('pointerup', scSoltar);
document.addEventListener('pointercancel', scSoltar);
function deslizar(antes, sel) {
  document.querySelectorAll(sel).forEach(x => {
    const dy = (antes[x.dataset.id] ?? 0) - x.getBoundingClientRect().top; if (!dy) return;
    x.style.transition = 'none'; x.style.transform = `translateY(${dy}px)`; void x.offsetWidth;
    x.style.transition = 'transform .3s ease'; x.style.transform = '';
  });
}
document.addEventListener('pointerup', rpSoltar);
document.addEventListener('pointercancel', rpSoltar);
