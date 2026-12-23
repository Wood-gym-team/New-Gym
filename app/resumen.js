// Resumen al terminar (resumenSesion, resumenHtml), informe de un entrenamiento anterior (informeSesion) y la lista de
// entrenamientos anteriores (sesionesAnteriores, hsSheet).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// ---------- Resumen al terminar (Italo 2026-12-22) ----------
// Al terminar una sesión con series se abre una página con lo que hiciste: duración, series, volumen, récords,
// avance frente a la última vez, descansos y músculos trabajados. Se arma antes de cerrar la sesión.
function resumenSesion() {
  const r = RUT[S.rut] || {}, orden = viewOrder().filter(j => !cutSet().has(j) || logsFor(j).length);
  const plan = orden.reduce((t, j) => t + nS(j), 0), ejs = [], mus = {};
  let vol = 0;
  S.logs.forEach(l => {
    if (l.w > 0 && l.r) vol += l.w * l.r; (l.drops || []).forEach(dp => { if (dp.w > 0 && dp.r) vol += dp.w * dp.r; });
    const e = EX[l.ex]; if (!e) return; e.p.forEach(m => mus[m] = (mus[m] || 0) + 1); e.s.forEach(m => mus[m] = (mus[m] || 0) + .5);
  });
  orden.forEach(j => { const ls = logsFor(j); if (ls.length) ejs.push({ n: exOf(j).n, nuevo: !exOf(j).last, series: ls.length, de: nS(j), pct: pctSlot(j), sets: ls.map(l => `${fmt(toU(l.w))}×${l.r}`).join(' · ') }); });
  const recs = S.logs.map(l => { const t = recDeLog(l); return t.length ? { n: (EX[l.ex] || {}).n, t: recTexto({ si: l.si, t, w: l.w, r: l.r, ex: l.ex }) } : null; }).filter(Boolean);
  const ds = S.descansos || [], prom = t => { const x = ds.filter(d => d.tipo === t); return x.length ? Math.round(x.reduce((a, d) => a + d.s, 0) / x.length) : null; };
  return { nombre: r.name || 'Entrenamiento', fecha: fechaTxt(new Date(S.startAt || Date.now())), dur: swElapsed(), hechas: S.logs.length, plan, ejs, vol, unidad: S.unit, recs,
    desc: { serie: prom('serie'), ejercicio: prom('ejercicio'), total: ds.reduce((a, d) => a + d.s, 0), aprox: ds.some(d => d.aprox), n: ds.length },
    mus: Object.entries(mus).sort((a, b) => b[1] - a[1]).slice(0, 6) };
}
function resumenHtml(R, pie = '<button class="btn primary block" data-a="pagCerrar">Listo</button>') {
  if (!R) return '';
  const h = R.dur == null ? '–' : R.dur >= 3600 ? `${Math.floor(R.dur / 3600)} h ${Math.round(R.dur % 3600 / 60)} min` : `${Math.round(R.dur / 60)} min`;
  const dato = (v, l) => `<div class="res-dato"><b>${v}</b><span class="small muted">${l}</span></div>`;
  const ax = R.desc.aprox ? '≈' : '';
  return `<div class="card res-cab"><span class="eyebrow">${esc(R.fecha)}</span><h2>${esc(R.nombre)}</h2>
      <div class="res-datos">${dato(h, 'Duración')}${dato(R.plan ? `${R.hechas}<small>/${R.plan}</small>` : R.hechas, 'Series')}${dato(R.ejs.length, 'Ejercicios')}${R.vol ? dato(`${Math.round(toU(R.vol)).toLocaleString('es-CL')}<small> ${S.unit}</small>`, 'Peso movido') : ''}</div></div>
    ${R.recs.length ? `<span class="eyebrow cuenta-eyebrow">Récords</span><section class="card res-lista">${R.recs.map(x => `<div class="res-fila res-rec"><b>★ ${esc(x.n)}</b><span class="small">${esc(x.t)}</span></div>`).join('')}</section>` : ''}
    <span class="eyebrow cuenta-eyebrow">Ejercicios</span><section class="card res-lista">${R.ejs.map(x => `<div class="res-fila"><span style="min-width:0"><b>${esc(x.n)}</b><span class="small muted">${x.de ? `${x.series}/${x.de}` : x.series} serie${!x.de && x.series === 1 ? '' : 's'} · ${esc(x.sets)}</span></span>${x.pct != null ? pctHtml(x.pct) : x.nuevo !== false ? '<span class="small muted">Nuevo</span>' : ''}</div>`).join('')}</section>
    ${R.desc.n ? `<span class="eyebrow cuenta-eyebrow">Descansos</span><section class="card"><div class="res-datos">${dato(R.desc.serie == null ? '–' : ax + mmss(R.desc.serie), 'Entre series')}${dato(R.desc.ejercicio == null ? '–' : ax + mmss(R.desc.ejercicio), 'Entre ejercicios')}${dato(ax + mmss(R.desc.total), 'En total')}</div></section>` : ''}
    ${R.mus.length ? `<span class="eyebrow cuenta-eyebrow">Músculos trabajados</span><section class="card res-lista">${R.mus.map(([m, n]) => `<div class="res-fila"><span>${MUS[m]}</span><span class="small muted">${fmt(n)} serie${n === 1 ? '' : 's'}</span></div>`).join('')}</section>` : ''}
    ${pie}`;
}
// Informe de un entrenamiento anterior (Italo 2026-12-22): el mismo resumen del final, armado con lo guardado.
// Avance y récords se comparan con las sesiones de antes de esa. Los descansos salen de las notas de la sesión;
// si no tiene (sesiones antiguas), se estiman con la hora de cada serie menos lo que dura una serie (≈).
function informeSesion(V) {
  const xs = V.series.filter(x => !x.drop_de && !x.borrado), kg = x => kgDe(x.peso, x.unidad) ?? 0, mus = {}, grupos = [];
  let vol = 0;
  V.series.forEach(x => { const w = kg(x); if (w > 0 && x.reps) vol += w * x.reps; });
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
    const ps = g.filas.map((x, i) => pu[i] ? pctEntre(g.ex, kg(pu[i]), pu[i].reps ?? 0, pu[i].rir ?? 2, pu[i].peso_corporal_kg, kg(x), x.reps ?? 0, x.rir, x.peso_corporal_kg) : null).filter(p => p != null);
    if (prev.length) {
      const st = recNuevo(); prev.forEach(x => { if (x.reps) recAplicar(st, kg(x), x.reps, x.rir, null, cargaEfectiva(g.ex, kg(x), x.peso_corporal_kg)); });
      let rec = null;
      enOrden(g.filas).forEach(x => {
        if (!x.reps) return; const w = kg(x), c = cargaEfectiva(g.ex, w, x.peso_corporal_kg), t = recTipos(st, w, x.reps, x.rir, c);
        if (t.length && (!rec || (t.includes('peso') && !rec.t.includes('peso')) || (t.includes('fuerza') && !rec.t.includes('peso') && !rec.t.includes('fuerza')))) rec = { t, w, r: x.reps };
        recAplicar(st, w, x.reps, x.rir, null, c);
      });
      if (rec) { const p = esDominada(g.ex) ? pesoDominadaTxt(toU(rec.w), S.unit).toLowerCase() : rec.w > 0 ? `${fmt(toU(rec.w))} ${S.unit}` : 'sin peso';
        recs.push({ n: e.n, t: rec.t.includes('peso') ? `Récord de peso · ${p}` : rec.t.includes('fuerza') ? 'Récord de fuerza' : `Récord · ${rec.r} reps con ${p}` }); }
    }
    return { n: e.n, nuevo: !prev.length, series: g.filas.length, pct: ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : null, sets: g.filas.map(x => `${fmt(x.peso ?? 0)}×${x.reps ?? 0}`).join(' · ') };
  });
  let ds = [];
  try { ds = (JSON.parse(V.notas || '{}').descansos) || []; } catch {}
  if (!ds.length) {
    const ord = [...xs].sort((a, b) => new Date(a.hecha_en) - new Date(b.hecha_en));
    ord.forEach((x, i) => { if (!i || x.biserie_con) return; const s = Math.round((new Date(x.hecha_en) - new Date(ord[i - 1].hecha_en)) / 1000) - SERIE_SEG; if (s > 0 && s < 3600) ds.push({ s, tipo: x.ejercicio_id === ord[i - 1].ejercicio_id ? 'serie' : 'ejercicio', aprox: true }); });
  }
  const prom = t => { const x = ds.filter(d => d.tipo === t); return x.length ? Math.round(x.reduce((a, d) => a + d.s, 0) / x.length) : null; };
  return { nombre: V.nombre, fecha: fechaTxt(V.f), dur: V.fin && V.fin > V.f ? Math.round((V.fin - V.f) / 1000) : null, hechas: xs.length, plan: null, ejs, vol, recs,
    desc: { serie: prom('serie'), ejercicio: prom('ejercicio'), total: ds.reduce((a, d) => a + d.s, 0), aprox: ds.some(d => d.aprox), n: ds.length },
    mus: Object.entries(mus).sort((a, b) => b[1] - a[1]).slice(0, 6) };
}
// los descansos van como JSON en sesiones.notas (sin cambiar la base): {"descansos":[{de, a, s, tipo, aprox}]}
const notasDescansos = ds => ds && ds.length ? JSON.stringify({ descansos: ds.map(({ de, a, s, tipo, aprox }) => ({ de, a, s, tipo, ...(aprox ? { aprox } : {}) })) }) : null;

// Entrenamientos anteriores: abajo y discretos en Entrenamiento (Italo 2026-12-16; antes en Cuenta desde el 2026-12-03)
function sesionesAnteriores() {
  const todas = HIST.filter(h => h.id !== S.sesionId).reverse(), lista = todas.slice(0, S.histTodas ? 200 : 3);
  return `<div class="sec-t"><span class="eyebrow">Entrenamientos anteriores</span>${todas.length > lista.length ? `<button class="sec-link small" data-a="hsTodas">Ver todos (${todas.length})</button>` : ''}</div>
  <section class="hs-bajo">${lista.length ? `<div class="hs-list">${lista.map(h => `<button class="hs-row" data-a="hsAbrir" data-v="${h.id}"><span><b>${fechaTxt(h.f)}</b> · ${esc(h.nombre)}</span><span class="small muted">${h.n} serie${h.n === 1 ? '' : 's'} ›</span></button>`).join('')}</div>`
    : '<p class="small muted">Todavía no hay entrenamientos. Los que termines aparecen aquí y los puedes revisar, corregir o borrar.</p>'}</section>`;
}
function hsSheet() {
  const V = S.hsVer; if (!V) return '';
  const grupos = [];
  V.series.filter(x => !x.drop_de).forEach(x => { let g = grupos.find(g => g.ex === x.ejercicio_id && g.pos === x.posicion); if (!g) grupos.push(g = { ex: x.ejercicio_id, pos: x.posicion, filas: [] }); g.filas.push(x); });
  const fila = (x, drop) => `<div class="hs-set ${drop ? 'drop' : ''}"><span class="hs-n">${drop ? '↳' : x.numero}</span>
      <label class="cellw"><input class="cell" inputmode="${esDominada(x.ejercicio_id) ? 'text' : 'decimal'}" data-hs="${x.id}" data-f="peso" value="${x.peso ?? ''}" aria-label="Peso"><span class="u">${x.unidad || 'kg'}</span></label>
      <label class="cellw"><input class="cell" inputmode="numeric" data-hs="${x.id}" data-f="reps" value="${x.reps ?? ''}" aria-label="Repeticiones"><span class="u">reps</span></label>
      ${drop ? '<span></span>' : `<label class="cellw"><input class="cell" inputmode="numeric" data-hs="${x.id}" data-f="rir" value="${x.rir ?? ''}" aria-label="RIR"><span class="u">RIR</span></label>`}
      <button class="hs-del" data-a="hsDel" data-v="${x.id}" aria-label="Borrar serie">✕</button></div>`;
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
