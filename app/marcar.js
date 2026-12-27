// Lo que se toca en la sesión: marcar, deshacer y borrar series y drops, corregir en las casillas, deslizar para eliminar y
// mantener apretado para mover una opción o un ejercicio. También el toque de todos los botones (data-a → act).
// Salió de index.html el 2026-12-23 sin cambiar lo que hace. Se carga DESPUÉS del código principal y antes que arrastrar.js y
// burbuja.js: registra toques al cargar y el orden entre ellos importa.
let MARCADA = 0; // cuándo se marcó la última: el segundo toque de un doble toque no la desmarca
function marcarSerie(si) {
  const seg = enSeg(exIdOf(si)), n = logsFor(si).length, casilla = f => `[data-slot="${si}"] input.cell[data-set="${n}"][data-f="${f}"]`;
  if (malDe(si, n)) { S.enfocar = casilla(S.mal.f); return; }
  if (seg) { cronoParar(si); S.draft.rir = null; if (!(S.draft.r > 0)) { S.msg = { cls: 'info', t: 'Faltan los segundos.', s: 'Anota cuántos segundos aguantaste o mídelos con el cronómetro.' }; return; } }
  if (S.draft.w == null) {
    const carga = faltaCarga(si, n);
    S.msg = carga ? { cls: 'info', t: 'Faltan los kilos.', s: carga === 'lastre' ? 'Anota cuánto lastre usaste.' : 'Anota cuántos kilos te ayudó la banda.' } : null;
    if (!carga) S.mal = { si, k: String(n), f: 'w', txt: '', que: 'Faltan los kilos. Si fue sin peso, escribe 0.', ex: exIdOf(si), falta: true };
    S.enfocar = casilla('w'); return;
  }
  if (!seg && S.draft.rir == null) { // se pregunta bajo la serie: elegirlo la registra (rirPideHtml)
    S.rirPide = { si, i: n }; S.msg = null; render.parcial = true;
    requestAnimationFrame(() => document.querySelector('.rir-pide')?.scrollIntoView({ block: 'nearest' }));
    return;
  }
  const nl = { id: nuevoId(), si, ex: exIdOf(si), w: S.draft.w, r: S.draft.r, rir: S.draft.rir };
  if (usaCuerpo(nl.ex)) {
    nl.corporal = pesoDelPerfil();
    if (nl.corporal != null && nl.w < 0 && nl.corporal + nl.w <= 0) {
      S.msg = { cls: 'info', t: 'Revisa la ayuda.', s: 'Debe ser menor que tu peso corporal registrado.' };
      return;
    }
  }
  if (!S.order.includes(si)) S.order.push(si);
  audioListo(); anotarDescanso(si, nl); render.parcial = true; MARCADA = Date.now();
  S.rirPide = null; if (S.pre[`${si}-${n}`]) delete S.pre[`${si}-${n}`].rir; // si después se borra, la que ocupe su lugar no lo hereda
  S.logs.push(nl); S.guiaEsfuerzo = null; registrarSerie(si, nl); S.pulse = true; { const kp = pctSerie(si, logsFor(si).length - 1, nl.w, nl.r, nl.rir, nl.corporal ?? null); S.kaching = kp == null ? null : { si, i: logsFor(si).length - 1, p: kp }; const rt = recDeLog(nl); S.recFiesta = rt.length ? { si, i: logsFor(si).length - 1, t: rt, w: nl.w, r: nl.r, rir: nl.rir, ex: nl.ex, tras: kp != null } : null; } S.lastAct = Date.now(); if (!S.startAt) S.startAt = Date.now();
  S.msg = !conAyuda('mensajes') ? null : seg ? mensajeSeg(si) : feedback(si, S.draft.rir); if (S.msg && S.msg.cls === 'ok') S.msg = null; // solo se avisa cuando hay algo que corregir
  const pn = conAyuda('mensajes') && !seg ? progressionNote(si) : null; if (pn) S.msg = { cls:'info', t:'Sube el peso la próxima vez.', s:pn };
  empezarDescanso(si);
  S.draft = makeDraft(si); S.swap = null;
  const pb = biPartner(si);
  if (pb != null && !isDone(pb) && !cutSet().has(pb)) {
    const fb = S.msg;
    if (biFirst(si)) { S.restEnd = null; S.restAt = null; S.msg = { cls:'info', t:`Biserie: pasa directo a ${DAY[pb].name.toLowerCase()}.`, s:`Sin descanso entre los dos.${fb ? ' ' + fb.t : ''}` }; }
    else S.msg = { cls:'info', t:`Vuelta lista. Descansa y vuelve a ${DAY[pb].name.toLowerCase()}.`, s: fb ? `${DAY[si].name}: ${fb.t}` : '' };
    S.si = pb; S.fold[pb] = false; S.draft = makeDraft(pb); S.scrollCur = true;
  }
}
// Lo que se va junto con una serie: su registro en la nube, el descanso anotado antes de ella y el que partió al marcarla
function sacarSerie(l) {
  S.logs.splice(S.logs.indexOf(l), 1); borrarSerie(l);
  if (!logsFor(l.si).length) S.order = S.order.filter(x => x !== l.si);
  S.descansos = (S.descansos || []).filter(x => x.log !== l.id); descansoSinSerie(l);
}
// Deja listo cómo volver atrás al desmarcar o borrar una serie: la serie con sus bajadas, el descanso que cortó y cuántas eran.
// El aviso con «Deshacer» se va al tocar cualquier otro botón, así que nada más cambió mientras tanto.
function paraVolver(l) {
  const copia = v => Array.isArray(v) ? [...v] : v && typeof v === 'object' ? { ...v } : v, foto = ks => Object.fromEntries(ks.map(k => [k, copia(S[k])]));
  const at = S.logs.indexOf(l), antes = foto(['order', 'descansos', 'extra', 'pend']), descanso = foto(['restEnd', 'restAt', 'restLen', 'restSlot', 'restEx', 'restFin', 'restAviso', 'restLog', 'restDe']);
  return () => {
    Object.assign(S, antes, S.restEnd ? {} : descanso);
    if (l) {
      S.logs.splice(at, 0, l); renumerar(l.si);
      [l, ...(l.drops || [])].forEach(x => { if (x.id) enCola(() => DB.series.cambiar(x.id, { borrado: false })); });
    }
    S.msg = null; S.rirPide = null; S.draft = makeDraft(S.si); guardarTodo(); render();
  };
}
function deshacerSerie(si) {
  const l = logsFor(si).at(-1); S.msg = null; S.rirPide = null;
  if (l) {
    const volver = paraVolver(l); sacarSerie(l);
    // lo anotado queda en su fila: volver a marcarla es un toque
    if (l.ex === exIdOf(si)) ['w', 'r', 'rir'].forEach(f => { if (l[f] != null) preGuardar(si, logsFor(si).length, f, l[f]); });
    avisoBreve('Serie desmarcada', volver);
  }
  S.draft = makeDraft(si);
}
function quitarSerie(si, v) {
  const i = +v, l = logsFor(si)[i];
  if (l || nS(si) > 1) avisoBreve('Serie eliminada', paraVolver(l));
  if (l) { sacarSerie(l); renumerar(si); }
  if (nS(si) > 1) { if (i >= nS(si) - nPend(si)) S.pend[si] = nPend(si) - 1; S.extra = S.extra || {}; S.extra[si] = (S.extra[si] || 0) - 1; }
  S.swiped = null; S.msg = null; S.rirPide = null; if (S.mal?.si === si) S.mal = null; S.draft = makeDraft(si);
}
function agregarDrop(si) {
  const ls = logsFor(si), l = ls[ls.length - 1]; if (!l) return; l.drops = l.drops || []; const base = l.drops.length ? l.drops[l.drops.length - 1].w : l.w; const dp = { id: nuevoId(), w: usaCuerpo(l.ex) ? base - stepOf(exOf(si)) : dropW(base), r: null }; l.drops.push(dp); registrarDrop(si, l, dp); if (S.restEnd && S.restSlot === si) { S.restAt = Date.now(); S.restEnd = S.restAt + S.restLen * 1000; S.restAviso = false; }
}
function quitarDrop(si, v) {
  const [i, k] = v.split(',').map(Number), l = logsFor(si)[i]; if (l && l.drops && l.drops[k]) { const dp = l.drops.splice(k, 1)[0]; if (dp.id) enCola(() => DB.series.borrar(dp.id)); }
}

// deslizar una serie a la izquierda muestra "Eliminar": la fila sigue al dedo y al soltar se abre o se cierra
const SW_W = 84;
let swX = null, swY = 0, swRow = null, swEl = null, swBase = 0, swDrag = false;
document.addEventListener('pointerdown', ev => {
  const r = ev.target.closest('.sl-swipe'); swX = ev.clientX; swY = ev.clientY; swDrag = false;
  swRow = r ? `${r.closest("[data-slot]").dataset.slot}-${r.dataset.row}` : null;
  swEl = r ? r.querySelector('.sl-row') : null; swBase = r && r.classList.contains('open') ? -SW_W : 0;
});
document.addEventListener('pointermove', ev => {
  if (swX == null || !swEl) return;
  const dx = ev.clientX - swX, dy = ev.clientY - swY;
  if (!swDrag) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return; swDrag = true; swEl.style.transition = 'none'; }
  let x = swBase + dx;
  if (x < -SW_W) x = -SW_W - (-SW_W - x) * 0.3; // resistencia más allá del botón
  if (x > 0) x = 0;
  swEl.style.transform = `translateX(${x}px)`;
});
document.addEventListener('pointerup', ev => {
  if (swX == null) return; const dx = ev.clientX - swX; swX = null;
  if (swDrag && swEl) {
    const x = swBase + dx, open = x < -SW_W / 2;
    swEl.style.transition = ''; swEl.style.transform = open ? `translateX(${-SW_W}px)` : '';
    const was = S.swiped; S.swiped = open ? swRow : (S.swiped === swRow ? null : S.swiped);
    swDrag = false; swEl = null; lp.suppress = true; setTimeout(() => { lp.suppress = false; }, 350);
    if (S.swiped !== was) setTimeout(render, 200);
    return;
  }
  swEl = null;
  if (S.swiped != null && Math.abs(dx) < 5 && !ev.target.closest('.sl-del')) { S.swiped = null; render(); }
});
document.addEventListener('pointercancel', () => { if (swEl) { swEl.style.transition = ''; swEl.style.transform = ''; } swX = null; swEl = null; swDrag = false; });

// mantener apretada una opción A/B/C en la sesión para moverla a otra posición (Italo 2026-12-10)
const op = { timer: null, active: false, el: null, si: null, k: null, x0: 0, y0: 0, t: null };
function opFin() { clearTimeout(op.timer); op.timer = null; document.querySelectorAll('.opts .drop-before,.opts .drop-after').forEach(x => x.classList.remove('drop-before', 'drop-after')); }
const opHermanos = () => [...op.el.parentNode.querySelectorAll('.opt[data-a="pick"]')];
document.addEventListener('pointerdown', ev => {
  if (S.tab !== 'hoy' || ev.target.closest('.opt-info')) return;
  const o = ev.target.closest('section[data-slot] .opts .opt[data-a="pick"]'); if (!o) return;
  const sec = o.closest('[data-slot]'); if (DAY[+sec.dataset.slot].alts.length < 2) return;
  Object.assign(op, { el: o, si: +sec.dataset.slot, k: +o.dataset.v, x0: ev.clientX, y0: ev.clientY, active: false, t: null });
  op.timer = setTimeout(() => { op.active = true; o.classList.add('dragging'); if (navigator.vibrate) navigator.vibrate(15); }, 450);
});
document.addEventListener('pointermove', ev => {
  if (!op.el) return;
  if (!op.active) { if (Math.hypot(ev.clientX - op.x0, ev.clientY - op.y0) > 8) { opFin(); op.el = null; } return; }
  ev.preventDefault();
  op.el.style.transform = `translateX(${ev.clientX - op.x0}px)`;
  const hs = opHermanos(), otros = hs.filter(x => x !== op.el);
  otros.forEach(x => x.classList.remove('drop-before', 'drop-after'));
  const i = otros.findIndex(x => { const r = x.getBoundingClientRect(); return ev.clientX < r.left + r.width / 2; });
  if (i >= 0) { otros[i].classList.add('drop-before'); op.t = i; } else { otros[otros.length - 1].classList.add('drop-after'); op.t = otros.length; }
}, { passive: false });
document.addEventListener('touchmove', ev => { if (op.active) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.opts .opt')) ev.preventDefault(); });
const opSoltar = () => {
  if (!op.el) return;
  const was = op.active, el = op.el, si = op.si, k = op.k, t = op.t; opFin(); op.el = null; op.active = false;
  if (!was) return; lp.suppress = true; setTimeout(() => { lp.suppress = false; }, 350);
  el.classList.remove('dragging'); el.style.transform = '';
  if (t == null || t === k) { render(); return; }
  const a = DAY[si].alts, sel = exIdOf(si), [x] = a.splice(k, 1); a.splice(t, 0, x);
  S.alt[si] = a.indexOf(sel); guardarTodo(); render();
};
document.addEventListener('pointerup', opSoltar);
document.addEventListener('pointercancel', opSoltar);

// mantener apretado el encabezado de un slot para moverlo
const lp = { timer: null, active: false, el: null, slot: null, y0: 0, x0: 0, target: null, suppress: false };
function lpEnd() { clearTimeout(lp.timer); lp.timer = null; document.querySelectorAll('.drop-before,.drop-after').forEach(x => x.classList.remove('drop-before', 'drop-after')); }
document.addEventListener('pointerdown', ev => {
  const h = ev.target.closest('.slot-head'); const c = h && h.closest('[data-slot]'); if (!c || S.tab !== 'hoy') return;
  Object.assign(lp, { el: c, slot: +c.dataset.slot, y0: ev.clientY, x0: ev.clientX, active: false, target: null });
  lp.timer = setTimeout(() => { lp.active = true; c.classList.add('dragging'); if (navigator.vibrate) navigator.vibrate(15); }, 450);
});
document.addEventListener('pointermove', ev => {
  if (!lp.el) return;
  if (!lp.active) { if (Math.hypot(ev.clientX - lp.x0, ev.clientY - lp.y0) > 8) { lpEnd(); lp.el = null; } return; }
  ev.preventDefault();
  lp.el.style.transform = `translateY(${ev.clientY - lp.y0}px)`;
  if (ev.clientY < 110) scrollBy(0, -14); else if (ev.clientY > innerHeight - 90) scrollBy(0, 14);
  const cards = [...document.querySelectorAll('main [data-slot]')].filter(x => x !== lp.el);
  document.querySelectorAll('.drop-before,.drop-after').forEach(x => x.classList.remove('drop-before', 'drop-after'));
  let t = cards.find(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
  if (t) { t.classList.add('drop-before'); lp.target = { slot: +t.dataset.slot, after: false }; }
  else if (cards.length) { const l = cards[cards.length - 1]; l.classList.add('drop-after'); lp.target = { slot: +l.dataset.slot, after: true }; }
}, { passive: false });
document.addEventListener('touchmove', ev => { if (lp.active) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.slot-head')) ev.preventDefault(); });
const lpDrop = () => {
  const was = lp.active, el = lp.el, tg = lp.target, j = lp.slot; lpEnd(); lp.el = null; lp.active = false;
  if (!was) return; lp.suppress = true; setTimeout(() => { lp.suppress = false; }, 350);
  if (el) { el.classList.remove('dragging'); el.style.transform = ''; }
  if (!tg) { render(); return; }
  const oldV = viewOrder(), nv = oldV.filter(x => x !== j); let at = nv.indexOf(tg.slot) + (tg.after ? 1 : 0); nv.splice(at, 0, j);
  const c = reorderCheck(oldV, nv, j);
  if (c) {
    const m = share(c.lo, c.hi).filter(x => x !== 'front').map(x => MUS[x].toLowerCase());
    S.sheet = { title: `${DAY[c.lo].name} antes de ${DAY[c.hi].name}`, body: `${DAY[c.lo].name} cansa ${m.join(' y ') || 'los mismos músculos'}, que vas a necesitar en ${DAY[c.hi].name.toLowerCase()} (prioridad ${DAY[c.hi].prio}). Es posible que rindas menos ahí y no notes el progreso que esperas.`, foot: 'Si igual lo haces, la app guarda el orden y ajusta la comparación con la vez anterior.', reorder: nv };
  } else S.view = nv;
  render();
};
document.addEventListener('pointerup', lpDrop);
document.addEventListener('pointercancel', lpDrop);

// cada tarjeta abierta es su propio ejercicio: tocar dentro la vuelve la activa
function selSlot(ev) {
  const c = ev.target.closest && ev.target.closest('[data-slot]'); if (!c) return;
  const j = +c.dataset.slot; if (j === S.si) return;
  S.si = j; S.draft = makeDraft(j); S.swap = null; S.msg = null; S.showWhy = false;
}
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'guiaReserva') {
    S.guiaEsfuerzo = { si: S.si, i: logsFor(S.si).length, v: t.value };
    return;
  }
  if (t.id === 'avisoVol') { avisoGuardar({ volumen: +t.value }); audioListo(); avisoDescanso(); return; }
  if (t.id === 'temaCuenta') {
    aplicarTema(t.value);
    try { localStorage.setItem(CLAVE_TEMA, t.value); } catch {}
    S.diseno = { ...(S.diseno || {}), tema: t.value }; disGuardar();
    return;
  }
  // llegada y salida de una sesión anterior (Italo 2026-12-10): la salida se toma después de la llegada
  if (t.dataset && t.dataset.hsh && S.hsVer && t.value) {
    const V = S.hsVer, [h, m] = t.value.split(':').map(Number), h0 = HIST.find(x => x.id === V.id);
    if (t.dataset.hsh === 'inicio') {
      const d = new Date(V.f); d.setHours(h, m, 0, 0); V.f = d; if (h0) h0.f = d;
      if (V.fin) { const e = new Date(d); e.setHours(V.fin.getHours(), V.fin.getMinutes(), 0, 0); if (e <= d) e.setDate(e.getDate() + 1); V.fin = e; }
      enCola(() => DB.sesiones.cambiar(V.id, { inicio: d.toISOString(), ...(V.fin ? { fin: V.fin.toISOString() } : {}) }));
    } else {
      const d = new Date(V.f); d.setHours(h, m, 0, 0); if (d <= V.f) d.setDate(d.getDate() + 1); V.fin = d;
      enCola(() => DB.sesiones.cambiar(V.id, { fin: d.toISOString() }));
    }
    if (h0) h0.fin = V.fin; V.cambio = true; render(); return;
  }
  if (t.dataset && t.dataset.hs && S.hsVer) {
    const x = S.hsVer.series.find(y => y.id === t.dataset.hs), f = t.dataset.f, raw = t.value.trim();
    const v = raw === '' ? null : numeroIngresado(raw);
    if (!x || (v != null && (!Number.isFinite(v) || (v < 0 && (f !== 'peso' || !usaCuerpo(x.ejercicio_id)))))) { render(); return; }
    if (f === 'rir' && v == null && enSeg(x.ejercicio_id)) { render(); return; } // sin RIR se leería como segundos
    const que = v == null || f === 'rir' ? '' : fueraDeRango(f === 'peso' ? 'w' : 'r', f === 'peso' ? kgDe(v, x.unidad) : v, !x.drop_de && serieEnSeg(x.ejercicio_id, x.rir), x.unidad || 'kg');
    if (que) { ponerMal(t, 'hs', x.id, que); return; }
    if (malDe('hs', x.id, f)) quitarMal();
    x[f] = f === 'peso' || v == null ? v : f === 'rir' ? Math.min(10, Math.round(v)) : Math.round(v); S.hsVer.cambio = true;
    enCola(() => DB.series.cambiar(x.id, { [f]: x[f] }));
    return;
  }
  if (t.dataset && t.dataset.drop != null) {
    selSlot(ev);
    const [i, k] = t.dataset.drop.split(',').map(Number), f = t.dataset.f, raw = t.value.trim(), v = numeroCasilla(t);
    const l = logsFor(S.si)[i], dp = l?.drops?.[k], que = raw && Number.isFinite(v) ? fueraDeRango(f, f === 'w' ? fromU(v) : Math.round(v), false) : '';
    if (que) { ponerMal(t, S.si, t.dataset.drop, que); return; }
    if (malDe(S.si, t.dataset.drop, f)) quitarMal();
    if (raw && Number.isFinite(v) && dp && (v >= 0 || (f === 'w' && usaCuerpo(l.ex)))) {
      dp[f] = f === 'w' ? fromU(v) : Math.round(v); cambiarDrop(S.si, dp);
    }
    guardarTodo(); renderTrasCasilla(); return;
  }
  if (!t.dataset || t.dataset.set == null) return;
  selSlot(ev);
  const i = +t.dataset.set, f = t.dataset.f, raw = t.value.trim(), n = numeroCasilla(t);
  const si = S.si, l = logsFor(si)[i], v = f === 'w' ? fromU(n) : f === 'rir' ? Math.min(10, Math.round(n)) : Math.round(n); // la nube solo acepta reps enteras y RIR de 0 a 10
  const guiada = !!t.closest('.sesion-guia');
  const que = raw && Number.isFinite(v) ? fueraDeRango(f, v, l ? serieEnSeg(l.ex, l.rir) : enSeg(exIdOf(si))) : '';
  if (que) { if (!guiada) ponerMal(t, si, i, que); return; } // la guiada lo dice al registrar
  if (malDe(si, i, f)) quitarMal();
  if (!raw || !Number.isFinite(v) || (v < 0 && (f !== 'w' || !usaCuerpo(l?.ex ?? exIdOf(si))))) { if (!guiada) renderTrasCasilla(); return; }
  const antes = f !== 'w' ? null : faltaCarga(si, i) ? S.pre[`${si}-${i}`].antes : pesoFila(si, i);
  if (f === 'r' && cronoDe(si)?.i === i) S.crono = null; // lo escribió a mano: manda eso
  if (l) { l[f] = v; cambiarSerie(si, l); }
  else if (i === logsFor(si).length) { S.draft[f] = v; preGuardar(si, i, f, v); }
  else preGuardar(si, i, f, v);
  if (f === 'w' && antes !== v) bajarPeso(si, i, antes, v);
  guardarTodo();
  if (!guiada) renderTrasCasilla();
});
// Cambiar el peso de una serie lo copia a las de abajo que aún no marcas (Italo 2026-12-22), salvo las que ya
// cambiaste a mano (tienen otro peso que el que tenía esta). Así no hay que corregirlas una por una.
function pesoFila(si, i) {
  const l = logsFor(si)[i]; if (l) return l.w;
  if (i === logsFor(si).length && si === S.si) return S.draft ? S.draft.w : null;
  if (faltaCarga(si, i)) return null;
  return preDe(si, i).w ?? target(si, i).w;
}
function bajarPeso(si, i, antes, v) {
  const n = logsFor(si).length;
  for (let j = Math.max(i + 1, n); j < nS(si); j++) {
    if (pesoFila(si, j) !== antes) break;
    preGuardar(si, j, 'w', v);
    if (j === n && S.si === si && S.draft) S.draft.w = v;
    const c = document.querySelector(`[data-slot="${si}"] input.cell[data-set="${j}"][data-f="w"]`); if (c && c !== document.activeElement) { c.value = pesoCasilla(exIdOf(si), v); if (usaCuerpo(exIdOf(si)) && v < 0) c.dataset.neg = 1; else delete c.dataset.neg; }
  }
}
// Un número que no puede ser no se guarda: sigue escrito, en rojo y con qué corregir debajo, y la serie no se marca hasta
// arreglarlo. Se pinta a mano porque al pasar a otra casilla no se redibuja; render() lo deja igual (casillaVal y malHtml).
function ponerMal(t, si, k, que) {
  quitarMal(); S.mal = { si, k: String(k), f: t.dataset.f, txt: t.value.trim(), que, ex: si === 'hs' ? null : exIdOf(si) };
  t.setAttribute('aria-invalid', 'true'); t.setAttribute('aria-describedby', 'casillaMal');
  (t.closest('.sl-swipe') || t.closest('.sl-row, .hs-set')).insertAdjacentHTML('afterend', malHtml(si, k));
}
function quitarMal() {
  S.mal = null; document.getElementById('casillaMal')?.remove();
  document.querySelectorAll('.cell[aria-invalid]').forEach(c => { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); });
}
// Al pasar de una casilla de la serie (peso, reps, RIR) a otra, no se redibuja: redibujar borra la casilla
// donde ibas y el celular cierra el teclado (Italo, 2026-12-10). El valor ya quedó guardado; se dibuja
// cuando el foco sale de las casillas o al tocar un botón.
function renderTrasCasilla() {
  renderPendiente = true;
  // el cambio se avisa antes de que el foco llegue a la casilla nueva: se espera a que llegue
  setTimeout(() => { if (renderPendiente && !esCasilla(document.activeElement)) { renderPendiente = false; render(); } }, 0);
}
document.addEventListener('focusout', ev => {
  if (renderPendiente && !esCasilla(ev.relatedTarget)) setTimeout(() => { if (renderPendiente && !esCasilla(document.activeElement)) { renderPendiente = false; render(); } }, 0);
});
document.addEventListener('input', ev => {
  const fila = ev.target.dataset && ev.target.dataset.set != null && ev.target.closest('.sl-row.cur');
  if (fila) {
    const box = fila.querySelector('.pct-box'), sc = ev.target.closest('[data-slot]'); if (!box || !sc) return;
    const v = f => { const raw = fila.querySelector(`[data-f="${f}"]`)?.value.trim(), x = numeroIngresado(raw); return raw && Number.isFinite(x) ? x : null; };
    const cw = fila.querySelector('[data-f="w"]'), nw = cw && cw.value.trim() ? numeroCasilla(cw) : NaN, w = Number.isFinite(nw) ? nw : null;
    const j = +sc.dataset.slot, kg = w == null ? null : fromU(w), r = v('r'), mal = fueraDeRango('w', kg ?? 0) || (r && fueraDeRango('r', r, enSeg(exIdOf(j))));
    box.innerHTML = mal ? '' : pctHtml(pctVivo(j, +ev.target.dataset.set, kg, r, v('rir')));
    return;
  }
  if (ev.target.id === 'pesoInicialValor' && S.guiaPeso) {
    S.guiaPeso.valor = ev.target.value;
    return;
  }
  const k = ev.target.dataset && ev.target.dataset.in; if (!k) return;
  if (k === 'edName') { DAY[S.ed].name = ev.target.value; }
  if (k === 'rutName') { RUT[S.edRut].name = ev.target.value; }
  if (k === 'edName' || k === 'rutName') guardarLuego();
  if (k === 'avisoVol') { document.getElementById('avisoVolN').textContent = `${ev.target.value} %`; return; }
  if (k === 'dis') { disMover(ev.target.dataset.k); return; }
  if (k === 'prQ') { S.prQ = ev.target.value; const l = document.getElementById('prLista'); if (l) l.innerHTML = prItems(); return; }
  if (k === 'exQ') { S.exQ = ev.target.value; const l = document.getElementById('exLista'); if (l) l.innerHTML = exTodosItems(); return; }
  if (k === 'q') { S.q = ev.target.value; const l = document.getElementById('pickList'); if (l) l.innerHTML = pickerHtml(); }
});
document.addEventListener('click', ev => {
  if (lp.suppress) { lp.suppress = false; ev.preventDefault(); return; }
  const b = ev.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'undo' && Date.now() - MARCADA < 700) return; // un doble toque al ✓ la borraba (2026-12-27)
  quitarDeshacer(); selSlot(ev);
  act(b.dataset.a, b.dataset.v);
});
