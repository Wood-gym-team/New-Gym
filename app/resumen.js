// Resumen al terminar (resumenSesion, resumenHtml) y volver a esa sesión (paraRetomar, retomarSesion), informe de un entrenamiento anterior (informeSesion) y la lista de
// entrenamientos anteriores (sesionesAnteriores, hsSheet).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// ---------- Resumen al terminar (Italo 2026-12-22) ----------
// Al terminar una sesión con series se abre una página con lo que hiciste: duración, series, volumen, récords,
// avance frente a la última vez, descansos y músculos trabajados. Se arma antes de cerrar la sesión.
function resumenSesion() {
  const r = RUT[S.rut] || {}, orden = viewOrder().filter(j => !cutSet().has(j) || logsFor(j).length);
  const plan = orden.reduce((t, j) => t + (slotCardio(DAY[j]) ? 0 : nS(j)), 0), ejs = [], mus = {};
  let vol = 0;
  let reps = 0; const f0 = new Date(S.startAt || Date.now());
  S.logs.forEach(l => {
    if (!esCardio(l.ex) && !serieEnSeg(l.ex, l.rir)) reps += l.r || 0;
    vol += kilosMovidos(l.ex, l.w, l.r, l.rir); (l.drops || []).forEach(dp => { vol += kilosMovidos(l.ex, dp.w, dp.r, 0); });
    const e = EX[l.ex]; if (!e) return; e.p.forEach(m => mus[m] = (mus[m] || 0) + 1); e.s.forEach(m => mus[m] = (mus[m] || 0) + .5);
  });
  orden.forEach(j => { const ls = logsFor(j); if (ls.length) ejs.push({ id: exIdOf(j), n: exOf(j).n, cardio: slotCardio(DAY[j]), nuevo: !exOf(j).last, series: ls.length, de: nS(j), pct: pctSlot(j), sets: ls.map(l => serieTxt(l.ex, l.w, l.r, l.rir)).join(' · ') }); });
  const dur = swElapsed(), hechas = S.logs.filter(l => !esCardio(l.ex)).length;
  // lo que quedó sin hacer, en el orden de hoy: cada fila lleva su botón para volver a ese ejercicio (Italo 2026-12-23)
  const faltan = orden.map(j => ({ j, n: exOf(j).n, cardio: slotCardio(DAY[j]) && dosisTxt(DAY[j]), series: logsFor(j).length, de: nS(j) })).filter(x => x.series < x.de);
  const recs = S.logs.map(l => { const t = recDeLog(l); return t.length ? { n: (EX[l.ex] || {}).n, t: recTexto({ si: l.si, t, w: l.w, r: l.r, rir: l.rir, ex: l.ex }) } : null; }).filter(Boolean);
  const ds = S.descansos || [], prom = t => { const x = ds.filter(d => d.tipo === t); return x.length ? Math.round(x.reduce((a, d) => a + d.s, 0) / x.length) : null; };
  return { rid: interna(r) ? null : r.id, nombre: r.name || 'Entrenamiento', fecha: fechaTxt(new Date(S.startAt || Date.now())), dur, hechas, final: true, antes: resAntes({ rid: r.id, nombre: r.name, f: f0, sid: S.sesionId || hilo.id, vol, reps }), semana: resSemana(), cardio: S.logs.reduce((t, l) => t + (esCardio(l.ex) ? l.r : 0), 0), plan, ejs, faltan, vol, unidad: S.unit, recs,
    desc: { serie: prom('serie'), ejercicio: prom('ejercicio'), total: ds.reduce((a, d) => a + d.s, 0), aprox: ds.some(d => d.aprox), n: ds.length },
    mus: Object.entries(mus).sort((a, b) => b[1] - a[1]) };
}
// Copia de la sesión justo antes de terminarla, para poder retomarla desde el resumen. Lleva sus ejercicios enteros
// (los de solo por hoy salen de la rutina al terminar) y la vez anterior de cada uno, que después pasa a ser la de hoy.
function paraRetomar() {
  const r = RUT[S.rut] || {}, o = {}, last = {}; SNAP.forEach(k => o[k] = S[k]);
  DAY.forEach(d => d.alts.forEach(a => { last[a] = EX[a].last || null; }));
  S.logs.forEach(l => { if (EX[l.ex]) last[l.ex] = EX[l.ex].last || null; });
  return { h: hilo, sesion: JSON.stringify(o), rut: JSON.stringify({ id: r.id, name: r.name, slots: r.slots, libre: r.libre, auto: r.auto, adap: r.adap }), last };
}
// Vuelve a abrir la sesión recién terminada en el ejercicio si: es la misma sesión, no una nueva. El rato que pasó
// en el resumen no cuenta en el cronómetro.
function retomarSesion(si) {
  const R = S.finRes && S.finRes.retomar; if (!R || S.pag !== 'resumen' || enCurso(S.rut)) return;
  const o = JSON.parse(R.sesion), g = JSON.parse(R.rut), ahora = Date.now();
  let k = RUT.findIndex(r => r.id === g.id);
  if (k < 0) k = RUT.push({ ...g, libre: !g.auto, last: null }) - 1;
  // los mismos ejercicios y en el mismo lugar: la sesión los guarda por número
  const sl = RUT[k].slots, hoy = g.slots.map(d => (!g.auto && sl.find(x => x.id === d.id)) || (g.auto || g.libre ? d : { ...d, recup: true }));
  if (!g.auto) sl.forEach(d => { if (!hoy.includes(d)) hoy.push(d); });
  sl.splice(0, sl.length, ...hoy);
  Object.entries(R.last).forEach(([id, x]) => { if (EX[id]) EX[id].last = x; });
  resetSession(true); Object.assign(S, o);
  hilo = R.h; S.sesionId = hilo.id || o.sesionId || null;
  S.pausedTotal = (o.pausedTotal || 0) + Math.max(0, ahora - (o.pausedAt || R.t));
  Object.assign(S, { pausedAt: null, salidaAt: null, salidaNo: null, limite: null, limiteNo: ahora, lastAct: ahora, restEnd: null, restAt: null, restFin: null, restAviso: false, restLog: null, restF: null, returnTo: null, msg: null });
  S.rut = k; useDay(k); S.si = DAY[si] ? si : 0; S.fold[S.si] = false; S.draft = makeDraft(S.si);
  Object.assign(S, { finRes: null, pag: null, libGuardar: null, tab: 'hoy', home: false, atrasLista: true, scrollCur: true });
  const h = hilo;
  // en la fila: si la sesión todavía se estaba creando o cerrando, esto va después
  enCola(async () => { if (h === hilo && !S.sesionId) S.sesionId = h.id; if (h.id) await DB.sesiones.cambiar(h.id, { fin: null }); });
  enCola(async () => { await recargarRegistro(); renderFondo(); });
}
function resumenHtml(R, pie = '<button class="btn primary block" data-a="pagCerrar">Listo</button>', arriba = '') {
  if (!R) return '';
  const h = R.dur == null ? '–' : R.dur >= 3600 ? `${Math.floor(R.dur / 3600)} h ${Math.floor(R.dur % 3600 / 60)} min` : `${Math.round(R.dur / 60)} min`;
  const dato = (v, l, c = '') => `<div class="res-dato ${c}"><b>${v}</b><span class="small muted">${l}</span></div>`;
  const ax = R.desc.aprox ? '≈' : '', deSer = n => plural(n, 'serie', 'series');
  const faltan = R.faltan || [], nFalta = faltan.reduce((t, x) => t + x.de - x.series, 0), [t, sub] = resFrase(R), max = R.mus[0]?.[1] || 1, W = R.semana;
  return `<section class="card res-cab${R.recs.length ? ' oro' : ''}"><div class="nom-fila"><span class="eyebrow">${esc(R.fecha)} · ${esc(R.nombre)}</span>${R.final && RUT.some(r => r.id === R.rid && !interna(r)) ? nomBtn(R.rid, R.nombre) : ''}</div><h2>${t}</h2><p>${sub}</p>
      ${R.mus.length ? `<div class="res-cuerpo"><div class="res-figs" aria-hidden="true">${musFigs(R.mus)}</div><ul class="res-mus" aria-label="Series por músculo">${R.mus.slice(0, 5).map(([m, n]) => `<li><span>${MUS[m]}</span><b>${fmt(n)}</b><i><u style="width:${Math.round(n / max * 100)}%"></u></i></li>`).join('')}</ul></div><p class="small muted res-nota">Series por músculo. Las de apoyo cuentan la mitad.</p>` : ''}
      <div class="res-datos">${dato(h, 'Duración')}${R.plan || R.hechas ? dato(R.plan ? `${R.hechas}<small>/${R.plan}</small>` : R.hechas, 'Series', faltan.some(x => !x.cardio) ? 'mal' : '') : ''}${R.cardio ? dato(minTxt(R.cardio), 'Cardio') : ''}${R.vol ? dato(`${milTxt(toU(R.vol))}<small> ${S.unit}</small>`, 'Peso movido') : dato(R.ejs.length, R.ejs.length === 1 ? 'Ejercicio' : 'Ejercicios')}</div></section>
    ${arriba}
    ${R.recs.length ? `<section class="card res-recs"><h3>${R.recs.length > 1 ? 'Tus récords' : 'Tu récord'}</h3>${R.recs.map(x => `<div class="res-rec"><span class="res-copa">${TROFEO}</span><span><b>${esc(x.n)}</b><span class="small">${esc(x.t)}</span></span></div>`).join('')}</section>` : ''}
    ${nFalta ? `<section class="card res-lista res-falta"><h3>${faltan.some(x => x.cardio) ? 'Pendiente' : `Series pendientes · ${nFalta}`}</h3>${faltan.map(x => `<div class="res-fila"><span style="min-width:0"><b>${esc(x.n)}</b><span class="small">${x.series ? `Falta${x.de - x.series === 1 ? '' : 'n'} ${deSer(x.de - x.series)}` : `Sin hacer · ${x.cardio || deSer(x.de)}`}</span></span><button class="btn" data-a="resRetomar" data-v="${x.j}" aria-label="Retomar ${esc(x.n)}">Retomar</button></div>`).join('')}</section>` : ''}
    ${R.antes ? resBarras(R.antes, R.final ? 'Hoy' : R.fecha.replace(/^\S+ /, '')) : ''}
    ${W ? `<section class="card res-sem"><h3>Tu semana</h3><p class="small">${!W.de ? `<b>${plural(W.n, 'día entrenado', 'días entrenados')}</b> esta semana` : W.n >= W.de ? `<b>Completa:</b> ${plural(W.n, 'día entrenado', 'días entrenados')}` : `<b>${W.n} de ${W.de}</b> días entrenados. Te queda${W.de - W.n === 1 ? ' 1' : `n ${W.de - W.n}`}`}</p><div class="res-dias" aria-hidden="true">${W.dias.map((x, d) => `<span class="${x}"><i>${x === 'ya' ? '✓' : ''}</i><small>${'LMMJVSD'[d]}</small></span>`).join('')}</div></section>` : ''}
    <section class="card res-lista"><h3>Ejercicios</h3>${R.ejs.map(x => `<div class="res-fila res-ej">${x.id ? exFoto(x.id, 'pk-pic') : ''}<span><b>${esc(x.n)}</b><span class="small muted">${x.cardio ? esc(x.sets) : `${x.de ? `<em class="res-n ${x.series < x.de ? 'mal' : ''}">${x.series < x.de ? '' : '✓ '}${x.series}/${x.de}</em>` : deSer(x.series)}${x.de ? ' series' : ''} · ${esc(x.sets)}`}</span></span>${x.pct != null ? pctHtml(x.pct) : x.nuevo !== false ? '<span class="small muted res-1a">Primera vez</span>' : ''}</div>`).join('')}</section>
    ${R.desc.n ? `<section class="card"><h3>Descansos</h3><div class="res-datos">${dato(R.desc.serie == null ? '–' : ax + mmss(R.desc.serie), 'Entre series')}${dato(R.desc.ejercicio == null ? '–' : ax + mmss(R.desc.ejercicio), 'Entre ejercicios')}${dato(ax + mmss(R.desc.total), 'En total')}</div></section>` : ''}
    ${pie}`;
}
// ---------- Guardar como rutina un entrenamiento sin rutina (Franco 2026-12-27) ----------
// La oferta no se pierde: sale al terminar, queda en el resumen y después en Entrenamientos anteriores, donde la rutina
// se arma con las series guardadas (sirve aunque se haya cerrado la app o sea otro celular).
const NOMBRES_LIBRE = ['Entrenamiento rápido', 'Sin rutina']; // «Sin rutina» se llamó hasta el 2026-12-27
const libBoton = '<button class="btn ghost block" data-a="libPedir">Guardar como rutina</button>';
// los ejercicios como quedaron hoy: [id, series], en el orden en que se ven
const libOrden = () => viewOrder().map(j => [DAY[j].id, nS(j), slotCardio(DAY[j]) && minutosDe(logsFor(j)[0]?.r ?? makeDraft(j).r)]);
function libPorGuardar() {
  if (S.pag === 'resumen') { const g = S.finRes && S.finRes.lib; return g && RUT.some(r => r.libre && r.id === g.id) ? g : null; }
  const V = S.pag === 'informe' && S.hsVer; if (!V || !NOMBRES_LIBRE.includes(V.nombre) || RUT.some(r => !interna(r) && r.id === V.rid)) return null;
  const slots = slotsDeSeries(V.series); return slots.length ? { ses: V.id, slots, nombre: nombreSugerido(slots) } : null;
}
// Las series de una sesión → los ejercicios de una rutina: las que hiciste, y las alternativas que usaste en el mismo lugar
function slotsDeSeries(series) {
  const g = new Map();
  series.filter(x => !x.drop_de && !x.borrado && EX[x.ejercicio_id]).forEach(x => {
    const k = x.slot_id || `${x.ejercicio_id}-${x.posicion}`; let d = g.get(k);
    if (!d) g.set(k, d = { ...nuevoSlot(x.ejercicio_id), sets: 0 });
    if (!d.alts.includes(x.ejercicio_id) && d.alts.length < MAXALT) d.alts.push(x.ejercicio_id);
    if (slotCardio(d)) { d.sets = 1; d.min = minutosDe(x.reps || CARDIO_MIN * 60); } else d.sets++;
  });
  return [...g.values()];
}
// g: { id, orden } de la sesión recién hecha, o { ses, slots } de una anterior
function guardarLibre(g, nom) {
  const idDe = k => RUT[k] && RUT[k].id, act_ = idDe(S.rut), ult = idDe(S.lastDone), k = g.ses ? -1 : RUT.findIndex(r => r.libre && r.id === g.id);
  if (!g.ses && k < 0) return;
  let r;
  if (g.ses) {
    r = { id: nuevoId(), name: nom, last: null, slots: g.slots };
    enCola(() => DB.sesiones.cambiar(g.ses, { rutina_id: r.id }));
    if (S.hsVer && S.hsVer.id === g.ses) S.hsVer.rid = r.id;
  } else {
    // la misma rutina deja de ser interna: conserva su id y el de sus ejercicios, así la sesión ya hecha queda unida a ella
    r = RUT[k]; delete r.libre; r.name = nom; RUT.splice(k, 1);
    const pos = id => { const i = g.orden.findIndex(o => o[0] === id); return i < 0 ? 99 : i; };
    r.slots.sort((a, b) => pos(a.id) - pos(b.id)).forEach(d => { const o = g.orden.find(o => o[0] === d.id); if (o && !slotCardio(d)) d.sets = Math.max(1, o[1]); if (o?.[2]) d.min = o[2]; });
  }
  const at = RUT.findIndex(interna); RUT.splice(at < 0 ? RUT.length : at, 0, r);
  const en = id => Math.max(0, RUT.findIndex(x => x.id === id));
  S.rut = en(act_); S.lastDone = en(ult); useDay(S.rut);
  guardarTodo(); enCola(async () => { await recargarRegistro(); renderFondo(); });
  avisoBreve(`«${nom}» quedó en tus rutinas`);
}
function sesBorrarSheet() {
  const n = S.logs.length, lib = RUT[S.rut].libre && RUT[S.rut].slots.length;
  return `<div class="sheet-bg" data-a="finNo"><div class="sheet" data-a="noop">
    <span class="eyebrow">Entrenamiento en curso</span><h2>¿Borrar este entrenamiento?</h2>
    <p class="small muted">${n ? `Se ${n === 1 ? 'borra la serie que anotaste' : `borran las ${n} series que anotaste`} y no se puede recuperar.` : 'Todavía no anotas series.'}${lib ? n ? '' : ' Puedes quedarte con los ejercicios que agregaste.' : ' Tu rutina no cambia.'}</p>
    ${lib && !n ? '<button class="btn primary block" data-a="libSinSeries">Guardar como rutina</button>' : ''}
    <button class="btn danger block" data-a="sesBorrarSi">Sí, borrar</button>
    <button class="btn ghost block" data-a="finNo">${S.limite ? 'Volver' : 'Continuar entrenamiento'}</button>
  </div></div>`;
}
// Termina la sesión en curso sin dejarla guardada: se van sus series (también de la nube); la rutina queda igual
function borrarSesion() {
  const h = hilo; if (S.sesionId) h.id = S.sesionId;
  hilo = { id: null }; sacarRecup();
  // en la fila: si una serie todavía se estaba guardando, primero termina y después se borra
  enCola(async () => { if (!h.id) return; for (const x of await DB.series.deSesion(h.id)) await DB.series.borrar(x.id); await DB.sesiones.borrar(h.id); });
  if (RUT[S.rut] && RUT[S.rut].libre) quitarRutina(S.rut); else resetSession(true);
  try { localStorage.removeItem(claveSes()); } catch {}
  // desde la barra se borra sin moverse de la pantalla en que se está
  if (S.tab === 'hoy' && !S.home) window.scrollTo(0, 0);
  Object.assign(S, { finConf: false, home: true, atrasLista: false });
  enCola(async () => { await recargarRegistro(); renderFondo(); });
  avisoBreve('Entrenamiento borrado');
}
// Informe de un entrenamiento anterior (Italo 2026-12-22): el mismo resumen del final, armado con lo guardado.
// Avance y récords se comparan con las sesiones de antes de esa. Los descansos salen de las notas de la sesión;
// si no tiene (sesiones antiguas), se estiman con la hora de cada serie menos lo que dura una serie (≈).
function informeSesion(V) {
  const xs = V.series.filter(x => !x.drop_de && !x.borrado), kg = x => kgDe(x.peso, x.unidad) ?? 0, mus = {}, grupos = [];
  let vol = 0, reps = 0;
  V.series.forEach(x => { vol += kilosMovidos(x.ejercicio_id, kg(x), x.reps, x.rir); if (!x.drop_de && !x.borrado && !esCardio(x.ejercicio_id) && !serieEnSeg(x.ejercicio_id, x.rir)) reps += x.reps || 0; });
  xs.forEach(x => {
    let g = grupos.find(g => g.ex === x.ejercicio_id && g.pos === x.posicion); if (!g) grupos.push(g = { ex: x.ejercicio_id, pos: x.posicion, filas: [] }); g.filas.push(x);
    const e = EX[x.ejercicio_id]; if (e) { e.p.forEach(m => mus[m] = (mus[m] || 0) + 1); e.s.forEach(m => mus[m] = (mus[m] || 0) + .5); }
  });
  const antes = HISTORIA.filter(x => !x.drop_de && x.sesion_id !== V.id && new Date(x.hecha_en) < V.f);
  // mismo cálculo que al entrenar: % por serie frente a la misma serie de la vez anterior (pctEntre), promediado,
  // y récords con recTipos sobre toda la historia de antes de esa sesión
  const enOrden = ls => [...ls].sort((a, b) => a.hecha_en < b.hecha_en ? -1 : a.hecha_en > b.hecha_en ? 1 : (a.numero || 0) - (b.numero || 0));
  const recs = [], ejs = grupos.map(g => {
    const e = EX[g.ex] || { n: g.ex }, prev = enOrden(antes.filter(x => x.ejercicio_id === g.ex));
    const ult = prev.length ? prev[prev.length - 1].sesion_id : null, pu = prev.filter(x => x.sesion_id === ult);
    const ps = g.filas.map((x, i) => pu[i] ? pctEntre(g.ex, kg(pu[i]), pu[i].reps ?? 0, pu[i].rir, pu[i].peso_corporal_kg, kg(x), x.reps ?? 0, x.rir, x.peso_corporal_kg) : null).filter(p => p != null);
    if (prev.length) {
      const st = recNuevo(g.ex); prev.forEach(x => { if (x.reps) recAplicar(st, kg(x), x.reps, x.rir, null, cargaEfectiva(g.ex, kg(x), x.peso_corporal_kg)); });
      let rec = null;
      enOrden(g.filas).forEach(x => {
        if (!x.reps) return; const w = kg(x), c = cargaEfectiva(g.ex, w, x.peso_corporal_kg), t = recTipos(st, w, x.reps, x.rir, c);
        if (t.length && (!rec || (t.includes('peso') && !rec.t.includes('peso')) || (t.includes('fuerza') && !rec.t.includes('peso') && !rec.t.includes('fuerza')))) rec = { t, w, r: x.reps, s: serieEnSeg(g.ex, x.rir) };
        recAplicar(st, w, x.reps, x.rir, null, c);
      });
      if (rec) { const p = usaCuerpo(g.ex) ? pesoCuerpoTxt(toU(rec.w), S.unit).toLowerCase() : rec.w > 0 ? `${fmt(toU(rec.w))} ${S.unit}` : 'sin peso';
        recs.push({ n: e.n, t: rec.t.includes('peso') ? `Récord de peso · ${p}` : rec.t.includes('fuerza') ? 'Récord de fuerza' : rec.s ? `Récord · ${rec.r} segundos${rec.w > 0 ? ` con ${p}` : ''}` : `Récord · ${rec.r} reps con ${p}` }); }
    }
    return { id: g.ex, n: e.n, cardio: !!e.cardio, nuevo: !prev.length, series: g.filas.length, pct: ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : null, sets: g.filas.map(x => serieTxt(g.ex, kg(x), x.reps ?? 0, x.rir)).join(' · ') };
  });
  let ds = [];
  try { ds = (JSON.parse(V.notas || '{}').descansos) || []; } catch {}
  if (!ds.length) {
    const ord = [...xs].sort((a, b) => new Date(a.hecha_en) - new Date(b.hecha_en));
    ord.forEach((x, i) => { if (!i || x.biserie_con || esCardio(x.ejercicio_id)) return; const s = Math.round((new Date(x.hecha_en) - new Date(ord[i - 1].hecha_en)) / 1000) - SERIE_SEG; if (s > 0 && s < 3600) ds.push({ s, tipo: x.ejercicio_id === ord[i - 1].ejercicio_id ? 'serie' : 'ejercicio', aprox: true }); });
  }
  const prom = t => { const x = ds.filter(d => d.tipo === t); return x.length ? Math.round(x.reduce((a, d) => a + d.s, 0) / x.length) : null; };
  return { antes: resAntes({ rid: V.rid, nombre: V.nombre, f: V.f, sid: V.id, vol, reps }), nombre: V.nombre, fecha: fechaTxt(V.f), dur: V.fin && V.fin > V.f ? Math.round((V.fin - V.f) / 1000) : null, hechas: xs.filter(x => !esCardio(x.ejercicio_id)).length, cardio: xs.reduce((t, x) => t + (esCardio(x.ejercicio_id) ? x.reps || 0 : 0), 0), plan: null, ejs, vol, recs,
    desc: { serie: prom('serie'), ejercicio: prom('ejercicio'), total: ds.reduce((a, d) => a + d.s, 0), aprox: ds.some(d => d.aprox), n: ds.length },
    mus: Object.entries(mus).sort((a, b) => b[1] - a[1]) };
}
// ---------- Lo que se compara y se celebra (Francois 2026-12-30) ----------
// De cada sesión guardada: peso movido, repeticiones y ejercicios con récord, con el mismo cálculo de siempre (recTipos). Se recorre
// la historia una sola vez y se guarda hasta que cambie (HISTORIA se reemplaza entera).
let datosSes = { de: null, xs: new Map() };
function datosSesiones() {
  if (datosSes.de === HISTORIA) return datosSes.xs;
  const xs = new Map(), st = {}, vista = {};
  [...HISTORIA].sort((a, b) => a.hecha_en < b.hecha_en ? -1 : a.hecha_en > b.hecha_en ? 1 : (a.numero || 0) - (b.numero || 0)).forEach(x => {
    const id = x.ejercicio_id, d = xs.get(x.sesion_id) || { vol: 0, reps: 0, recs: new Set() }, kg = kgDe(x.peso, x.unidad) ?? 0; xs.set(x.sesion_id, d);
    d.vol += kilosMovidos(id, kg, x.reps, x.rir);
    if (x.drop_de || !x.reps || !EX[id] || esCardio(id)) return;
    if (!serieEnSeg(id, x.rir)) d.reps += x.reps;
    const c = cargaEfectiva(id, kg, x.peso_corporal_kg); st[id] = st[id] || recNuevo(id); vista[id] = vista[id] || x.sesion_id;
    if (vista[id] !== x.sesion_id && recTipos(st[id], kg, x.reps, x.rir, c).length) d.recs.add(id); // la primera vez no hay qué superar
    recAplicar(st[id], kg, x.reps, x.rir, null, c);
  });
  datosSes = { de: HISTORIA, xs }; return xs;
}
// La semana con el día de hoy ya contado: ya, toca (queda por hacer) o libre
function resSemana() {
  const l = lunesHoy(), hoy = hoyDia(), dias = [0, 1, 2, 3, 4, 5, 6].map(d => d === hoy || ACTIV.dias.has(l + d) ? 'ya' : d > hoy && semDe(d).length ? 'toca' : ''), n = dias.filter(x => x === 'ya').length, w = diasSemana();
  return { dias, n, de: w.de ? Math.max(w.de, n) : 0 };
}
// La misma rutina, las últimas veces: peso movido o, si alguna fue sin peso, repeticiones. Con otra rutina no se compara: no son
// los mismos ejercicios. null si es la primera vez.
function resAntes({ rid, nombre, f, sid, vol, reps }) {
  const xs = HIST.filter(h => h.id !== sid && h.f < f && (rid && h.rid === rid || h.nombre === nombre && !NOMBRES_LIBRE.includes(nombre))).slice(-5); if (!xs.length) return null;
  const D = datosSesiones(), ds = xs.map(h => ({ f: h.f, vol: 0, reps: 0, ...D.get(h.id) })), kilos = vol > 0 && ds.every(d => d.vol > 0);
  if (!kilos && !(reps > 0 && ds.every(d => d.reps > 0))) return null;
  return { kilos, v: kilos ? vol : reps, xs: ds.map(d => ({ f: fechaCorta(diaNum(d.f)), v: kilos ? d.vol : d.reps })) };
}
const milTxt = n => Math.round(n).toLocaleString('es-CL', { useGrouping: 'always' });
// Lo primero que se lee: lo mejor que pasó, siempre con un dato real. Nada de felicitar por algo que no ocurrió
function resFrase(R) {
  const con = R.ejs.filter(x => x.pct != null), suben = con.filter(x => x.pct > 0).length, falta = (R.faltan || []).length, n = R.recs.length;
  const hizo = hechoTxt(R.hechas, R.cardio), dif = R.antes ? R.antes.v - R.antes.xs.at(-1).v : 0, u = R.antes?.kilos ? S.unit : 'repeticiones', mas = dif > 0 ? `${milTxt(R.antes.kilos ? toU(dif) : dif)} ${u} más que la vez anterior` : '';
  if (n) return [n > 1 ? `¡${n} récords nuevos!` : '¡Récord nuevo!', suben ? `Y mejoraste en ${suben} de ${plural(con.length, 'ejercicio', 'ejercicios')}.` : 'Nunca lo habías hecho mejor.'];
  if (mas) return ['¡Superaste tu última vez!', `${mas}.`];
  if (suben) return [suben === con.length && suben > 1 ? '¡Subiste en todo!' : `¡Subiste en ${plural(suben, 'ejercicio', 'ejercicios')}!`, `${hizo} hechas.`.replace(/(min|1 serie) hechas/, '$1')];
  if (!con.length && !R.antes && R.hechas && R.ejs.some(x => x.nuevo)) return [R.final && !falta ? '¡Entrenamiento completo!' : '¡Buen comienzo!', 'Ya tienes tu punto de partida. La próxima vez verás cuánto subes.'];
  return [R.final && !falta ? '¡Entrenamiento completo!' : '¡Buen trabajo!', `Sumaste ${hizo} a tu semana.`];
}
const musFigs = (mus, v = ['frente', 'espalda']) => { const max = Math.max(1, ...mus.map(x => x[1])), lv = Object.fromEntries(mus.map(([m, n]) => [m, { v: Math.max(.3, n / max) }])); return v.map(x => `<span class="bf-fig">${window.MUNECO.html(lv, x)}</span>`).join(''); };
// Las últimas veces como columnas desde cero; la de ahora, con el color del tema
function resBarras(A, fecha) {
  const xs = [...A.xs, { f: fecha, v: A.v, hoy: true }], max = Math.max(...xs.map(x => x.v)), t = v => milTxt(A.kilos ? toU(v) : v), dif = A.v - A.xs.at(-1).v, pct = Math.round(100 * dif / A.xs.at(-1).v);
  return `<section class="card res-comp"><h3>${A.kilos ? 'Peso movido' : 'Repeticiones'}, vez a vez</h3>
    <p class="small">${dif ? `<b>${t(Math.abs(dif))}${A.kilos ? ` ${S.unit}` : ''} ${dif > 0 ? 'más' : 'menos'}</b> que el ${A.xs.at(-1).f}${pct ? ` (${dif > 0 ? '+' : '−'}${Math.abs(pct)}&nbsp;%)` : ''}` : `<b>Lo mismo</b> que el ${A.xs.at(-1).f}`}</p>
    <div class="res-cols" role="img" aria-label="${xs.map(x => `${x.f}: ${t(x.v)}`).join(', ')}">${xs.map(x => `<span class="${x.hoy ? 'hoy' : ''}"><small>${t(x.v)}</small><i style="height:${Math.max(4, Math.round(100 * x.v / max))}px"></i><small>${x.f}</small></span>`).join('')}</div></section>`;
}

// los descansos van como JSON en sesiones.notas (sin cambiar la base): {"descansos":[{de, a, s, tipo, aprox}]}
const notasDescansos = ds => ds && ds.length ? JSON.stringify({ descansos: ds.map(({ de, a, s, tipo, aprox }) => ({ de, a, s, tipo, ...(aprox ? { aprox } : {}) })) }) : null;

// «12 series», «12 series · 20 min» o, si fue solo cardio, «20 min»
const hechoTxt = (series, cardio) => [series || !cardio ? plural(series, 'serie', 'series') : '', cardio ? `${minTxt(cardio)}${series ? ' de cardio' : ''}` : ''].filter(Boolean).join(' · ');
// Entrenamientos anteriores: tarjetas de vidrio con los músculos de ese día, cuánto duró y si hubo récords (Francois 2026-12-30;
// antes una línea discreta, Italo 2026-12-16)
function hsTarjeta(h, D) {
  const mus = {}, d = D.get(h.id) || { vol: 0, recs: new Set() }, seg = h.fin && h.fin > h.f ? Math.round((h.fin - h.f) / 1000) : 0, n = d.recs.size;
    h.ser.forEach(({ ex }) => { const e = EX[ex]; if (!e) return; e.p.forEach(m => mus[m] = (mus[m] || 0) + 1); e.s.forEach(m => mus[m] = (mus[m] || 0) + .5); });
    const dato = (v, l) => `<span><b>${v}</b><small>${l}</small></span>`;
    return `<button class="hs-row hs-card" data-a="hsAbrir" data-v="${h.id}"><span class="rut-fig" aria-hidden="true">${musFigs(Object.entries(mus))}</span>
      <span class="hs-t"><small class="muted">${hsCuando(h.f)}</small><b class="hs-nom">${esc(h.nombre)}</b>
      <span class="hs-d">${seg ? dato(seg >= 3600 ? `${Math.floor(seg / 3600)} h ${Math.floor(seg % 3600 / 60)} min` : `${Math.max(1, Math.round(seg / 60))} min`, 'Duración') : ''}${h.n - h.nc || !h.cardio ? dato(h.n - h.nc, h.n - h.nc === 1 ? 'Serie' : 'Series') : ''}${h.cardio ? dato(minTxt(h.cardio), 'Cardio') : d.vol ? dato(`${milTxt(toU(d.vol))} ${S.unit}`, 'Peso movido') : ''}</span>
      ${n ? `<span class="hs-rec">${TROFEO}${plural(n, 'récord', 'récords')}</span>` : ''}</span><span class="fold-chev" aria-hidden="true">›</span></button>`;
}
function sesionesAnteriores() {
  const todas = HIST.filter(h => h.id !== S.sesionId).reverse(), lista = todas.slice(0, S.histN || 3), D = lista.length ? datosSesiones() : null;
  return `<div class="sec-t"><span class="eyebrow">Entrenamientos anteriores</span>${todas.length ? `<span class="small muted">${todas.length}</span>` : ''}</div>
  <section class="hs-bajo">${lista.length ? `<div class="hs-list">${lista.map(h => hsTarjeta(h, D)).join('')}</div>${todas.length > lista.length ? '<button class="btn ghost block" data-a="hsMas">Ver más entrenamientos</button>' : ''}`
    : '<p class="small muted">Todavía no hay entrenamientos. Los que termines aparecen aquí y los puedes revisar, corregir o borrar.</p>'}</section>`;
}
const hsCuando = f => { const n = diaNum(new Date()) - diaNum(f); return n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : mayus(fechaTxt(f)); };
function hsSheet() {
  const V = S.hsVer; if (!V) return '';
  const grupos = [];
  V.series.filter(x => !x.drop_de).forEach(x => { let g = grupos.find(g => g.ex === x.ejercicio_id && g.pos === x.posicion); if (!g) grupos.push(g = { ex: x.ejercicio_id, pos: x.posicion, filas: [] }); g.filas.push(x); });
  const enS = x => !x.drop_de && serieEnSeg(x.ejercicio_id, x.rir);
  // el cardio se corrige en minutos (marcar.js los pasa a segundos)
  const filaCardio = x => `<div class="hs-set"><span class="hs-n">✓</span><label class="cellw"><input class="cell" inputmode="numeric" data-hs="${x.id}" data-f="reps" ${casillaVal('hs', x.id, 'reps', minutosDe(x.reps || 0))} aria-label="Minutos"><span class="u">min</span></label><span></span><span></span><button class="hs-del" data-a="hsDel" data-v="${x.id}" aria-label="Borrar">✕</button></div>${malHtml('hs', x.id)}`;
  const fila = (x, drop) => esCardio(x.ejercicio_id) ? filaCardio(x) : `<div class="hs-set ${drop ? 'drop' : ''}"><span class="hs-n">${drop ? '↳' : x.numero}</span>
      <label class="cellw"><input class="cell" inputmode="${usaCuerpo(x.ejercicio_id) ? 'text' : 'decimal'}" data-hs="${x.id}" data-f="peso" ${casillaVal('hs', x.id, 'peso', usaCuerpo(x.ejercicio_id) ? conSigno(x.peso) : x.peso ?? '')} aria-label="Peso"><span class="u">${x.unidad || 'kg'}</span></label>
      <label class="cellw"><input class="cell" inputmode="numeric" data-hs="${x.id}" data-f="reps" ${casillaVal('hs', x.id, 'reps', x.reps ?? '')} aria-label="${enS(x) ? 'Segundos' : 'Repeticiones'}"><span class="u">${enS(x) ? 'seg' : 'reps'}</span></label>
      ${drop || enS(x) ? '<span></span>' : `<label class="cellw"><input class="cell" inputmode="numeric" data-hs="${x.id}" data-f="rir" value="${x.rir ?? ''}" aria-label="RIR"><span class="u">RIR</span></label>`}
      <button class="hs-del" data-a="hsDel" data-v="${x.id}" aria-label="Borrar serie">✕</button></div>${malHtml('hs', x.id)}`;
  return `<div class="sheet-bg" data-a="hsCerrar"><div class="sheet" data-a="noop">
    <span class="eyebrow">${fechaTxt(V.f)}</span><h2>${esc(V.nombre)}</h2>
    <div class="hora-fila"><label>Llegada<input class="txt" type="time" data-hsh="inicio" value="${hhmm(V.f)}"></label>
    <label>Salida<input class="txt" type="time" data-hsh="fin" value="${V.fin ? hhmm(V.fin) : ''}"></label></div>
    ${V.fin && V.fin > V.f ? `<p class="small muted">Duración ${durTxt(V.fin - V.f)}</p>` : ''}
    ${grupos.length ? grupos.map(g => `<div class="hs-ex"><b>${esc(EX[g.ex] ? EX[g.ex].n : g.ex)}</b>${g.filas.map(x => fila(x, false) + V.series.filter(d => d.drop_de === x.id).map(d => fila(d, true)).join('')).join('')}</div>`).join('') : '<p class="small muted">Esta sesión ya no tiene series.</p>'}
    <p class="small muted">Los cambios se guardan al salir de cada casilla.</p>
    <button class="btn ${V.confirmar ? 'danger' : 'ghost'} block" data-a="hsBorrarSes">${V.confirmar ? 'Toca de nuevo para borrar la sesión entera' : 'Borrar sesión'}</button>
    <button class="btn primary block" data-a="hsCerrar">Listo</button>
  </div></div>`;
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const RESUMEN_ACC = {
  hsMas() { S.histN = (S.histN || 3) + 10; },
  // el stop de la lista pregunta antes de terminar (Italo 2026-12-05)
  // con el cronómetro del cardio andando, terminar la sesión también lo termina: sus minutos quedan anotados
  finPedir() { const c = cardioAnda(); if (c && cronoSeg(c) >= 60) { S.si = c.si; S.draft = makeDraft(c.si); marcarSerie(c.si); render.parcial = false; } S.finConf = true; },
  finNo() { S.finConf = false; },
  finSi() { S.finConf = false; act('finish'); return true; },
  finish() {
    // al terminar una sesión sin rutina se ofrece guardarla como rutina; la sesión queda guardada igual (Italo 2026-12-05)
    const r = RUT[S.rut], ofrecer = r && r.libre && S.logs.length && r.slots.length;
    const res = S.logs.length ? { ...resumenSesion(), retomar: { ...paraRetomar(), t: S.salidaAt || Date.now() } } : null;
    const lib = ofrecer ? { id: r.id, nombre: nombreSugerido(r.slots), orden: libOrden() } : null;
    terminarSesion(); resetSession(true); S.home = true; window.scrollTo(0, 0);
    if (lib) S.libGuardar = lib;
    if (res) { res.lib = lib; S.finRes = res; S.tab = 'hoy'; S.pag = 'resumen'; S.resAbre = Date.now(); }
  },
  // volver a la sesión recién terminada (Italo 2026-12-23)
  resRetomar(v) { retomarSesion(+v); },
  libPedir() { S.libGuardar = libPorGuardar(); },
  libGuardarNo() { S.libGuardar = null; },
  // sin series anotadas no hay sesión que guardar: se conservan los ejercicios como rutina, o se descarta
  libSinSeries() {
    const r = RUT[S.rut]; S.finConf = false; if (!r || !r.libre || S.logs.length || !r.slots.length) return;
    const g = { id: r.id, orden: libOrden() }; terminarSesion(); resetSession(true); guardarLibre(g, nombreSugerido(r.slots));
    S.home = true; window.scrollTo(0, 0);
  },
  // borrar el entrenamiento en curso, en cualquier momento (Franco 2026-12-27). Sin nada puesto se va al tiro; si no, pregunta
  sesBorrar() {
    const r = RUT[S.rut]; if (!r) return;
    if (r.libre && !r.slots.length && !S.logs.length) { borrarSesion(); return; }
    S.finConf = 'borrar'; S.borraT = Date.now();
  },
  sesBorrarSi() {
    if (S.finConf === 'borrar' && Date.now() - S.borraT < 700) return; // un doble toque no lo borra
    borrarSesion();
  },
  libGuardarSi() {
    const g = S.libGuardar; S.libGuardar = null; if (!g) return;
    const el = document.getElementById('libNombre'); guardarLibre(g, ((el && el.value) || '').trim() || g.nombre);
  },
};
