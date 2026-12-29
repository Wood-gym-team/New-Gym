// Planificación de entrenamiento y lugares (Franco 2026-12-28; en pantalla no se dice «temporada», Franco 2026-12-29). Los números y de dónde salen están en ciencia/numeros.json y
// docs/planificacion.md. Se carga ANTES que el código principal y comparte sus nombres (S, EX, RUT, DAY…): se pueden usar
// dentro de las funciones, pero no al cargar el archivo. Sus botones están al final, en TEMP_ACC.
//
// Cuatro niveles (Evans 2019): la temporada (macrociclo), bloques de 4 semanas (mesociclo), la semana (microciclo) y la sesión.
// En la cuenta (ajustes.datos): temporada { obj, nivel, dias, min, inicio, sem, rut, lugar… }, semanas { lunes: tipo } con las
// que la persona cambió a mano, lugar (dónde entrena siempre) y lugares { gym: { eq, banco } … } si cambió su equipo.

// ---------- La semana ----------
// series: cuántas quedan de las que pide la rutina. meta: qué parte de la meta de series basta esa semana, para que una semana
// suave no se vea como una falla. rir: cuántas repeticiones dejar en reserva.
const SEM_TIPOS = {
  normal: { n: 'Normal', s: 'Semana normal', d: 'Sube peso o repeticiones cuando puedas.', series: n => n, meta: 1 },
  // la mitad de las series y más lejos del fallo, con el mismo peso (Jeff Nippard: 30 a 50 % menos, esfuerzo de 6 a 8 de 10)
  suave: { n: 'Descarga', s: 'Semana de descarga', d: 'Haces cerca de la mitad de las series, con el mismo peso y sin llegar cerca del fallo, para recuperarte.', series: n => Math.ceil(n / 2), meta: .5, rir: '2-4', fte: ['nippard_descarga', 'bell2023'] },
  // una serie por ejercicio sin bajar el peso mantiene lo ganado (Spiering 2021); con un tercio de las series el músculo no bajó (Bickel 2011)
  minima: { n: 'Corta', s: 'Semana corta', d: 'Haces una serie por ejercicio, con tu peso de siempre. Alcanza para mantener lo ganado.', series: () => 1, meta: 1 / 3, fte: ['spiering2021', 'bickel2011'] },
  // después de 14 días o más sin entrenar: mitad del volumen y luego 30 % menos (Caterisano 2019)
  vuelta1: { n: 'Vuelta', s: 'Semana de vuelta', d: 'Vuelves con la mitad de las series.', series: n => Math.ceil(n * .5), meta: .5, rir: '2-4', fte: ['caterisano2019'] },
  // la meta es la mitad y no 70 %: un ejercicio de 2 series queda en 1, y con 70 % hacer lo que pide la semana no alcanzaría
  vuelta2: { n: 'Vuelta', s: 'Segunda semana de vuelta', d: 'Un 30 % menos de series que lo normal.', series: n => Math.max(1, Math.round(n * .7)), meta: .5, fte: ['caterisano2019'] },
};
const BLOQUE = 4, SUAVE_CADA = 8, PAUSA_DIAS = 14;
// Cada cuántas semanas va una de descarga (Franco 2026-12-29: se ven y se eligen). Jeff Nippard: entre 4 y 8. 0: ninguna fija.
const DESCARGA_CADA = [4, 6, 8, 0];
// lo que eligió la persona; si no eligió, cada 8, y ninguna con menos de un año entrenando (Jeff Nippard)
const descCada = t => t.desc ?? (t.nivel === 'principiante' ? 0 : SUAVE_CADA);
const lunesHoy = () => lunesNum(diaNum(new Date()));
const numClave = k => Date.parse(k + 'T00:00:00Z') / 864e5;

// Las semanas del plan: [{ l, tipo, n }]. La de descarga llega en la semana 4, 6 u 8 seguida, según descCada. Si la adelantaste
// o tuviste una corta, se vuelve a contar desde ahí; si la dejaste para después, pasa a la semana siguiente.
function tempSemanas(t = S.temporada) {
  if (!t) return [];
  let seguidas = 0; const ini = numClave(t.inicio), cada = descCada(t);
  return Array.from({ length: t.sem }, (_, i) => {
    const l = ini + 7 * i, puesta = (S.semanas || {})[claveDia(l)];
    const tipo = SEM_TIPOS[puesta] ? puesta : cada && seguidas >= cada - 1 && i < t.sem - 1 ? 'suave' : 'normal';
    seguidas = tipo === 'normal' ? seguidas + 1 : 0;
    return { l, tipo, n: i + 1 };
  });
}
function semTipo(l = lunesHoy()) {
  const puesta = (S.semanas || {})[claveDia(l)];
  return SEM_TIPOS[puesta] ? puesta : tempSemanas().find(x => x.l === l)?.tipo || 'normal';
}
const semMeta = l => SEM_TIPOS[semTipo(l)].meta;
const serSem = (n, tipo = semTipo()) => SEM_TIPOS[tipo].series(n); // series de esta semana de un ejercicio que pide n
function semPonerTipo(tipo, l = lunesHoy()) {
  const x = { ...(S.semanas || {}) }; x[claveDia(l)] = tipo; S.semanas = x;
  enCola(() => DB.ajustes.guardar({ semanas: x })); rehacerPend(); armarComodin(); if (S.tab === 'hoy' && !S.home) aplicarSemana();
}
// Al cambiar o terminar la temporada, las semanas que ya pasaron quedan anotadas: si no, una suave de antes se leería como floja
function tempFijar() {
  const hoy = lunesHoy(), x = { ...(S.semanas || {}) };
  tempSemanas().forEach(s => { if (s.l < hoy && s.tipo !== 'normal') x[claveDia(s.l)] = s.tipo; });
  S.semanas = x; return x;
}
const tempActual = () => tempSemanas().find(x => x.l === lunesHoy()) || null;
const tempFin = t => numClave(t.inicio) + 7 * t.sem - 1; // último día, un domingo

// ---------- Volver después de parar ----------
const diasSinEntrenar = () => { const hoy = diaNum(new Date()), ds = [...ACTIV.dias.keys()].filter(d => d < hoy); return ds.length ? hoy - Math.max(...ds) : null; };
// se propone solo si aún no se decidió qué hacer esta semana ni se entrenó hoy
const hayVuelta = () => { const d = diasSinEntrenar(); return d >= PAUSA_DIAS && !(S.semanas || {})[claveDia(lunesHoy())] && !ACTIV.dias.has(diaNum(new Date())) ? d : null; };

// ---------- Subir de a poco ----------
// Se parte con pocas series y se sube según cómo respondió la persona (Sousa 2024), sin pasar del rango de su experiencia (Jeff
// Nippard). El paso de 1 serie es el más chico que hay: ningún estudio fija cuánto subir cada semana. Se propone y la persona decide.
function tempSubir() {
  const t = S.temporada, l = lunesHoy(), act = tempActual(); if (!t || !act || act.n === 1 || !['musculo', 'fuerza', 'peso'].includes(t.obj)) return [];
  if (t.subida === claveDia(l) || semTipo(l) !== 'normal' || semTipo(l - 7) !== 'normal') return [];
  const antes = ACTIV.sem.get(l - 7)?.mus || {}, plan = tempPlan(), tope = SERIES_NIVEL[t.nivel][1];
  return Object.keys(META).filter(m => plan[m] > 0 && (antes[m] || 0) >= Math.min(META[m][0], plan[m]) && plan[m] + 1 <= tope && !(avanceDe([m])?.pct < -.5) && tempSlot(m))
    .sort((a, b) => plan[a] - plan[b]).slice(0, 3);
}
const tempRuts = () => [0, 1, 2, 3, 4, 5, 6].flatMap(d => semIds(d)).map(id => RUT.find(r => r.id === id)).filter(Boolean);
// series por músculo que pide la semana completa
function tempPlan() {
  const t = {}; tempRuts().forEach(r => r.slots.forEach(d => { const e = EX[d.alts[0]]; if (!e || d.recup) return; e.p.forEach(m => t[m] = (t[m] || 0) + d.sets); e.s.forEach(m => t[m] = (t[m] || 0) + d.sets * .5); }));
  return t;
}
const tempSlot = m => tempRuts().flatMap(r => r.slots).filter(d => EX[d.alts[0]]?.p.includes(m) && d.sets < 5).sort((a, b) => a.sets - b.sets)[0];

// ---------- Lugares ----------
// Cambiar de lugar cambia los ejercicios de hoy, no la rutina: mismos músculos, mismas series y mismo esfuerzo. El músculo crece
// parecido con pesos livianos o altos si se llega cerca del fallo (Lopez 2020), y el tipo de equipo no cambia el resultado (ACSM 2026).
const LUGARES = [
  { k: 'gym', n: 'Gimnasio', eq: [], i: FIL_GYM },
  { k: 'casa', n: 'Casa', eq: ['casa'], i: FIL_EQ[0].i },
  { k: 'parque', n: 'Parque', eq: ['casa', 'calistenia'], i: FIL_EQ[1].i },
];
const LIVIANO_DESDE = 15, LIVIANO_HASTA = 40; // cargas livianas: 15 a 40 repeticiones cerca del fallo (Iversen 2021)
const lugarDe = k => LUGARES.find(x => x.k === k) || LUGARES[0];
const lugarEq = k => { const l = lugarDe(k), x = (S.lugares || {})[l.k]; return { eq: x ? x.eq : l.eq, banco: x?.banco === true }; };
const lugarOk = (k, e) => { const { eq, banco } = lugarEq(k); return (!eq.length || FIL_EQ.some(x => eq.includes(x.k) && x.ok(e))) && !(banco && e.banco); };
const lugarBase = () => lugarDe(S.lugarBase).k, lugarHoy = () => S.lugar || lugarBase();
const lugarTxt = k => { const { eq, banco } = lugarEq(k); return (eq.length ? FIL_EQ.filter(x => eq.includes(x.k)).map(x => x.k === 'casa' ? 'Sin equipo' : x.n).join(', ') : 'Todo el equipo') + (banco ? ', sin banco' : ''); };
const sinCarga = id => ['Sin máquina', 'Banda elástica'].includes(EX[id]?.eq) && !usaCuerpo(id) && !enSeg(id);
// El rango de un ejercicio sin peso que elegir, puesto por el lugar de hoy o en una rutina armada para la casa o el parque
// (d.liv): si el peso no se puede subir, se llega cerca del fallo con más repeticiones
function rangoLugar(d, id) {
  if (d.liv && sinCarga(id)) return [d.reps[0], Math.max(d.reps[1], LIVIANO_HASTA)];
  const si = S.hoyEx ? DAY.indexOf(d) : -1;
  return si >= 0 && S.hoyEx[si] === id && sinCarga(id) ? [d.reps[0], Math.max(d.reps[1], LIVIANO_HASTA)] : null;
}
// El mejor reemplazo con lo que hay: de los que la persona puso, el más parecido; si ninguno sirve, el más parecido de todos con el mismo músculo principal
function lugarMejor(d, k, usados) {
  const a = EX[d.alts[0]]; if (!a) return null;
  const sirve = id => !usados.has(id) && lugarOk(k, EX[id]) && (!EX[id].dif || a.dif);
  const mio = d.alts.filter(sirve).sort((x, y) => ordenPar(d.alts[0], x) - ordenPar(d.alts[0], y))[0]; if (mio) return mio;
  const lista = Object.keys(EX).filter(id => sirve(id) && EX[id].p.includes(a.p[0])).map(id => ({ id, o: ordenPar(d.alts[0], id) }));
  return lista.sort((x, y) => x.o - y.o)[0]?.id || null;
}
// Pone los ejercicios de hoy según el lugar. Lo que ya tiene series no se toca. Si no hay cómo trabajar un ejercicio, sus series
// pasan a otro de hoy con el mismo músculo principal; si tampoco hay, queda fuera y se avisa.
function lugarPoner(k) {
  S.extra = S.extra || {}; Object.entries(S.lugMas || {}).forEach(([si, n]) => { S.extra[si] = (S.extra[si] || 0) - n; });
  const con = si => logsFor(si).length > 0, antes = S.hoyEx || {};
  S.lugar = k; S.lugMas = {}; S.sinLugar = []; S.hoyEx = {};
  DAY.forEach((_, si) => { if (con(si) && antes[si]) S.hoyEx[si] = antes[si]; });
  const usados = new Set(DAY.flatMap((_, si) => con(si) || lugarOk(k, exOf(si)) ? [exIdOf(si)] : [])), faltan = [];
  DAY.forEach((d, si) => {
    if (con(si) || lugarOk(k, exOf(si))) return;
    const id = lugarMejor(d, k, usados); if (id) { S.hoyEx[si] = id; usados.add(id); } else faltan.push(si);
  });
  faltan.forEach(si => {
    const m = exOf(si).p[0], n = nS(si), a = DAY.map((_, j) => j).filter(j => !faltan.includes(j) && !isDone(j) && exOf(j).p.includes(m) && nS(j) + n <= 6).sort((x, y) => nS(x) - nS(y))[0];
    S.sinLugar.push(si); if (a != null) { S.extra[a] = (S.extra[a] || 0) + n; S.lugMas[a] = (S.lugMas[a] || 0) + n; }
  });
  if (S.sinLugar.includes(S.si)) S.si = viewOrder().find(j => !isDone(j) && !S.sinLugar.includes(j)) ?? S.si;
  S.guiaPeso = null; S.draft = makeDraft(S.si);
}
// Al abrir la sesión: las series de esta semana y el lugar de siempre. Con series marcadas ya no cambia nada solo.
function aplicarSemana() {
  const r = RUT[S.rut]; if (!r || r.libre || S.logs.length) return;
  const tipo = semTipo();
  if ((S.semPuesta || 'normal') !== tipo && !r.auto) {
    S.extra = S.extra || {}; Object.entries(S.semMas || {}).forEach(([si, n]) => { S.extra[si] = (S.extra[si] || 0) - n; });
    S.semMas = {}; S.semPuesta = tipo;
    DAY.forEach((d, si) => { const n = serSem(d.sets, tipo) - d.sets; if (n) { S.semMas[si] = n; S.extra[si] = (S.extra[si] || 0) + n; } });
    S.draft = makeDraft(S.si);
  }
  if (!S.lugar) { S.lugar = rutLugarDe(r); if (DAY.some((_, si) => !lugarOk(S.lugar, exOf(si)))) lugarPoner(S.lugar); }
}
function sesionAvisos() {
  const r = RUT[S.rut]; if (!r || r.libre || !DAY.length) return '';
  const l = lugarDe(lugarHoy()), tipo = S.semPuesta || 'normal', fuera = (S.sinLugar || []).filter(si => DAY[si]);
  const solos = fuera.filter(si => !Object.keys(S.lugMas || {}).some(a => exOf(+a).p.includes(exOf(si).p[0])));
  return `<div class="ses-lugar"><button class="lug-b" data-a="lugAbrir" aria-haspopup="dialog" aria-label="Hoy entrenas en: ${l.n}. Cambiar"><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><b>${l.n}</b><span class="fold-chev" aria-hidden="true">›</span></button>
    ${tipo === 'normal' ? '' : `<button class="lug-b" data-a="semAbrir" aria-haspopup="dialog"><i class="tsem ${tipo}" aria-hidden="true"></i><b>${SEM_TIPOS[tipo].s}</b><span class="fold-chev" aria-hidden="true">›</span></button>`}</div>
    ${Object.keys(S.hoyEx || {}).length && !S.logs.length ? `<p class="small muted ses-lugar-t">Cambiamos ${plural(Object.keys(S.hoyEx).length, 'ejercicio', 'ejercicios')} por otros para los mismos músculos, ${S.lugar === rutLugarDe(r) && S.lugar !== lugarBase() ? `porque esta rutina la haces en ${l.n.toLowerCase()}` : 'solo por hoy'}. Sin pesas, llega cerca del fallo: así rinden parecido.</p>` : ''}
    ${!r.auto && lugarHoy() !== rutLugarDe(r) ? `<button class="btn ghost block" data-a="lugRut" data-v="${r.id}:${lugarHoy()}">Hacer siempre «${esc(r.name)}» en ${l.n.toLowerCase()}</button>` : ''}
    ${solos.length ? `<div class="note warn"><b>Aquí no hay cómo entrenar ${esc([...new Set(solos.map(si => MUS[exOf(si).p[0]].toLowerCase()))].join(', '))}.</b><span>Queda pendiente para otro día de esta semana.</span></div>` : ''}`;
}
function lugarSheet() {
  const hoy = lugarHoy(), ses = S.lugVer === 'ses', base = lugarBase(), r = String(S.lugVer).startsWith('rut:') && RUT.find(x => x.id === S.lugVer.slice(4)), va = ses ? hoy : r ? rutLugarDe(r) : base;
  const fila = l => { const on = l.k === va, ed = S.lugEd === l.k, { eq, banco } = lugarEq(l.k);
    return `<div class="lug-f${on ? ' on' : ''}"><button class="lug-e" data-a="lugIr" data-v="${l.k}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><span><b>${l.n}</b><small>${lugarTxt(l.k)}</small></span>${on ? '<span class="lug-ok" aria-hidden="true">✓</span>' : ''}</button>
      <button class="sec-link small" data-a="lugEditar" data-v="${l.k}" aria-expanded="${ed}">Equipo</button></div>
      ${ed ? `<div class="fil-chips lug-eq">${FIL_EQ.map(x => filChip('lugEq', `${l.k}:${x.k}`, x.n, !eq.length || eq.includes(x.k))).join('')}${filChip('lugEq', `${l.k}:banco`, 'Tiene banco', !banco)}</div>` : ''}`; };
  return `<div class="sheet-bg" data-a="lugCerrar"><div class="sheet pick" data-a="noop" role="dialog" aria-label="Dónde entrenas">
    <h2>${ses ? '¿Dónde entrenas hoy?' : r ? `¿Dónde haces siempre «${esc(r.name)}»?` : '¿Dónde entrenas?'}</h2>
    <p class="small muted">Cambian los ejercicios; los músculos y las series siguen iguales. Tu avance no se pierde.</p>
    ${LUGARES.map(fila).join('')}
    ${ses && hoy !== base ? `<button class="btn block" data-a="lugSiempre">Entrenar siempre en ${lugarDe(hoy).n.toLowerCase()}</button>` : ''}
    <button class="btn primary block" data-a="lugCerrar">Listo</button>
  </div></div>`;
}

// ---------- Crear la temporada ----------
const TEMP_OBJ = {
  musculo: ['Ganar músculo', 'Series suficientes para crecer, cerca del fallo.', ['acsm2026', 'pelland2026']],
  fuerza: ['Ganar fuerza', 'Días pesados (5 a 8) y días medios (8 a 12).', ['acsm2026', 'moesgaard2022']],
  peso: ['Bajar de peso', 'Las pesas cuidan tu músculo. La comida no la planificamos.', ['roth2022', 'lopez2022']],
  mantener: ['Mantenerme', 'Pocas series: no pierdes lo ganado.', ['spiering2021', 'nippard_series']],
};
const TEMP_NIVEL = { principiante: 'Menos de 1 año', intermedio: '1 a 4 años', avanzado: 'Más de 4 años' };
const SERIES_MANTENER = [4, 8]; // Jeff Nippard: 4 a 8 series semanales por músculo para mantener
const TEMP_DIAS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const tempSeries = f => f.obj === 'mantener' ? SERIES_MANTENER : SERIES_NIVEL[f.nivel];
const tempMetas = f => Object.fromEntries(Object.keys(META_BASE).map(m => [m, [...tempSeries(f)]]));
function tempArmar(f) {
  const k = lugarBase(), cat = Object.fromEntries(Object.entries(EX).filter(([, e]) => lugarOk(k, e) && (k === 'gym' && !lugarEq(k).eq.length || e.b || !e.dif)));
  const p = ArmarRutina.armar({ dias: f.dias, minutos: f.min || SIN_TOPE, objetivo: f.obj === 'mantener' ? 'forma' : f.obj, series: tempSeries(f)[0], foco: [], ondula: f.obj === 'fuerza', ...armarRitmo() }, { EX: cat, META: tempMetas(f) });
  if (k !== 'gym') p.rutinas.forEach(r => r.slots.forEach(d => { if (sinCarga(d.alts[0])) d.liv = true; }));
  return p;
}
// ---------- Cuánto dura la sesión ----------
// Lo que dure, o el máximo que ponga la persona, el que sea (Franco 2026-12-29). 0: sin máximo.
const TIEMPOS = [45, 60, 90, 120], SIN_TOPE = 999, TIEMPO_MIN = 15, TIEMPO_MAX = 300;
const tiempoOk = v => { const n = Math.round(numeroIngresado(v)); return Number.isFinite(n) && n > 0 ? Math.max(TIEMPO_MIN, Math.min(TIEMPO_MAX, n)) : 0; };
const horasTxt = n => n < 60 ? `${n}\u00a0min` : `${Math.floor(n / 60)}\u00a0h${n % 60 ? `\u00a0${n % 60}` : ''}`;
// a: el botón que recibe los minutos; p: lo que va delante del número en data-v
function tiempoHtml(n, a, p = '') {
  const paso = (d, t, l) => `<button data-a="${a}" data-v="${p}${tiempoOk((n || 60) + d)}" aria-label="${l}">${t}</button>`;
  const otro = S.tiempoOtro || n && !TIEMPOS.includes(n);
  return `<div class="fil-chips">${filChip('tiempoFijo', `${a}|${p}0`, 'Lo que dure', !n && !otro)}${TIEMPOS.map(x => filChip('tiempoFijo', `${a}|${p}${x}`, horasTxt(x), n === x && !otro)).join('')}${filChip('tiempoOtro', '', 'Otro', !!otro)}</div>
    ${otro ? `<div class="tmin"><span class="small muted">Máximo</span><span class="meta-ctl">${paso(-5, '−', '5 minutos menos')}<input class="cell" inputmode="numeric" data-tmin="${a},${p}" value="${n || ''}" placeholder="–" aria-label="Máximo de minutos por sesión">${paso(5, '+', '5 minutos más')}</span><span class="small muted">min</span></div>` : ''}`;
}
// Acorta una rutina propia hasta que quepa: saca una serie a la vez, del ejercicio cuyo músculo queda mejor cubierto en la semana.
// El orden es criterio; que cada músculo no baje del mínimo antes que los demás viene de Iversen 2021.
function tempAcortar(slots, max, plan) {
  let xs = slots.map(d => ({ ...d }));
  const cubre = d => Math.min(...EX[d.alts[0]].p.map(m => (plan[m] || 0) / (META[m]?.[0] || PISO_SEM)));
  while (rutMins(xs) > max && xs.reduce((a, d) => a + d.sets, 0) > 1) {
    const con = xs.filter(d => d.sets > 1), d = (con.length ? con : xs).sort((a, b) => cubre(b) - cubre(a) || a.prio === b.prio && b.sets - a.sets || PRANK[a.prio] - PRANK[b.prio])[0];
    d.sets--; sumaMus(plan, EX[d.alts[0]], -1); xs = slots.map(o => xs.find(x => x.id === o.id)).filter(x => x?.sets > 0);
  }
  return xs;
}
// las rutinas propias que pasan del máximo: [{ r, slots, antes, dps }]
function tempLargas(max) {
  if (!max) return [];
  const plan = tempPlan();
  return [...new Set(tempRuts())].filter(r => rutMins(r.slots) > max && r.slots.every(d => EX[d.alts[0]])).map(r => { const slots = tempAcortar(r.slots, max, plan); return { r, slots, antes: rutMins(r.slots), dps: rutMins(slots) }; });
}
const entreTxt = ns => { const a = Math.min(...ns), b = Math.max(...ns); return a === b ? `${a} min` : `entre ${a} y ${b} min`; };
function tempTiempoTxt(f) {
  if (!f.nuevas) {
    const xs = tempLargas(f.min), ns = tempRuts().map(r => rutMins(r.slots));
    return xs.length ? `Acortamos ${lista(xs.map(x => `${esc(x.r.name)} (de ${x.antes} a ${x.dps} min)`))}. Las originales quedan guardadas.` : `Tus rutinas duran ${entreTxt(ns)}.${f.min ? ' Ya caben.' : ''}`;
  }
  const p = tempArmar(f), txt = `Tus sesiones durarían ${entreTxt(p.rutinas.map(minsArmado))}.`; if (!f.min) return txt;
  const libre = tempArmar({ ...f, min: 0 }), bajo = Object.keys(META).filter(m => (p.semana[m] || 0) < Math.min(PISO_SEM, libre.semana[m] || 0));
  return bajo.length ? `${txt} <b class="ad-falta">Es poco tiempo: ${esc(lista(bajo.map(m => MUS[m].toLowerCase())))} ${bajo.length > 1 ? 'quedan' : 'queda'} con menos de ${PISO_SEM} series por semana. Suma minutos o días.</b>` : txt;
}

// ---------- Descargas ----------
const tempDescargas = t => tempSemanas(t).filter(x => x.tipo === 'suave');
function descHtml(t, a, p = '') {
  const cada = descCada(t), xs = tempDescargas(t).filter(x => x.l >= lunesHoy());
  const txt = cada ? (xs.length ? '' : 'En este plan ya no alcanza a caer ninguna. Elige un número más chico si la quieres.')
    : t.nivel === 'principiante' ? 'Con menos de un año entrenando casi no hace falta. Si te cansas, la pides ese día.' : 'La pides cuando te sientas cansado.';
  return `<p class="small muted">Una semana más liviana para recuperarte: cerca de la mitad de las series, con el mismo peso. ¿Cada cuántas semanas la quieres?</p>
    <div class="fil-chips">${DESCARGA_CADA.map(n => filChip(a, p + n, n ? `Cada ${n}` : 'Sin fecha fija', cada === n)).join('')}</div>
    ${txt ? `<p class="small muted">${txt}</p>` : `<div class="desc-fs">${xs.slice(0, 13).map(x => `<span><i class="tsem suave" aria-hidden="true">D</i>Semana ${x.n} · ${fechaCorta(x.l)}</span>`).join('')}</div>`}`;
}
const fechaCorta = l => { const f = numDia(l); return `${f.getDate()} ${MESES_C[f.getMonth()]}`; };
const rangoSem = l => { const a = numDia(l), b = numDia(l + 6); return `${a.getDate()}${a.getMonth() === b.getMonth() ? '' : ` ${MESES_C[a.getMonth()]}`} al ${b.getDate()} ${MESES_C[b.getMonth()]}`; };

function tempNueva() {
  const f = S.tempF, chip = (c, v, n, sub) => filChip('tempPon', `${c}:${v}`, n, String(f[c]) === String(v), sub), ruts = tempRuts().length, pausa = diasSinEntrenar();
  const q = (t, cont, ayuda = '') => `<section class="temp-q"><h2>${t}</h2><div class="fil-chips">${cont}</div>${ayuda ? `<p class="small muted">${ayuda}</p>` : ''}</section>`;
  const [lo, hi] = tempSeries(f), l = lunesHoy(), t = { ...f, inicio: claveDia(l) };
  const largo = f.sem <= 12 ? '' : f.nivel === 'principiante' ? ' Si estás empezando, te conviene hacer 3 meses y renovar.' : ' Es un marco: lo puedes cambiar cuando quieras.';
  return `${q('¿Qué buscas?', Object.entries(TEMP_OBJ).map(([k, x]) => chip('obj', k, x[0])).join(''), TEMP_OBJ[f.obj][1])}
    ${q('¿Hace cuánto entrenas?', Object.entries(TEMP_NIVEL).map(([k, n]) => chip('nivel', k, n)).join(''))}
    ${q('¿Cuánto dura el plan?', [[8, '2 meses'], [12, '3 meses', 'Recomendado'], [24, '6 meses'], [52, '1 año']].map(([k, n, s]) => chip('sem', k, n, s)).join(''), `Termina el ${fechaTxt(numDia(l + 7 * f.sem - 1))}.${largo}`)}
    ${ruts ? q('¿Con qué rutinas?', chip('nuevas', 'false', 'Las mías') + chip('nuevas', 'true', 'Armar nuevas')) : ''}
    ${f.nuevas ? `${q('¿Cuántos días por semana?', [2, 3, 4, 5, 6].map(n => chip('dias', n, String(n))).join(''))}
      <section class="temp-q"><h2>¿Dónde entrenas?</h2><button class="lug-b" data-a="lugAbrir" data-v="base" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true">${lugarDe(lugarBase()).i}</svg><b>${lugarDe(lugarBase()).n}</b><span class="fold-chev" aria-hidden="true">›</span></button></section>` : ''}
    <section class="temp-q"><h2>¿Cuánto tiempo tienes por sesión?</h2>${tiempoHtml(f.min, 'tempPon', 'min:')}<p class="small muted" aria-live="polite">${tempTiempoTxt(f)}</p></section>
    <section class="temp-q"><h2>Semanas de descarga</h2>${descHtml(t, 'tempPon', 'desc:')}</section>
    <div class="temp-res"><b>Así queda tu plan</b>${tempTira(false, t)}${tempLeyenda(tempSemanas(t))}<ul class="small">
      <li>${plural(f.sem, 'semana', 'semanas')}, en bloques de ${BLOQUE}.</li>
      <li>${f.nuevas ? `${plural(f.dias, 'día', 'días')} por semana. Tu meta parte en ${lo} series por músculo a la semana${f.obj === 'mantener' ? '' : ` y puede subir hasta ${hi}`}.` : 'Tus rutinas y tus metas siguen igual.'}</li>
      ${pausa >= PAUSA_DIAS ? `<li>Llevas ${pausa} días sin entrenar: partes con dos semanas de vuelta.</li>` : ''}
      ${f.nuevas && ruts ? '<li>Tus rutinas de ahora quedan guardadas. Si terminas el plan, puedes volver a tu semana anterior.</li>' : ''}</ul></div>
    <button class="btn primary block" data-a="tempCrear">Empezar mi plan</button>
    ${fuentesHtml(TEMP_OBJ[f.obj][2].concat('evans2019', 'nippard_series', 'nippard_descarga', 'rogerson2024'))}`;
}
const fuentesHtml = ks => `<details class="small fte"><summary>¿De dónde sale?</summary>${[...new Set(ks)].map(fuenteLink).join('')}</details>`;

// ---------- Esta semana: ¿cómo vienes? ----------
// Una pregunta por situación y lo que cambia, dibujado (Franco 2026-12-29: con «Normal, Suave, Mínima» no se entendía para qué era)
const semPuntos = n => `<span class="sem-pts" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
function semSheet() {
  const l = S.semVer, tipo = semTipo(l), hoy = l === lunesHoy(), a = hoy && !adaptaHoy() && adaptaPuede();
  const op = (k, t, d) => `<button class="lug-e sem-op${tipo === k ? ' on' : ''}" data-a="tempTipo" data-v="${k}" aria-pressed="${tipo === k}"><span><b>${t}</b><small>${d}</small></span>${semPuntos(serSem(4, k))}</button>`;
  return `<div class="sheet-bg" data-a="semCerrar"><div class="sheet pick" data-a="noop" role="dialog" aria-label="Elegir cómo será la semana">
    <h2>${hoy ? '¿Cómo vienes esta semana?' : `¿Cómo será la semana del ${rangoSem(l)}?`}</h2>
    <p class="small muted">Ajustamos cuántas series haces. Cada punto es una serie de un ejercicio.</p>
    ${op('normal', hoy ? 'Bien' : 'Normal', 'Entrenas tu rutina completa.')}
    ${op('suave', hoy ? 'Cansado' : 'De descarga', 'Semana de descarga: cerca de la mitad de las series, con el mismo peso, para recuperarte.')}
    ${op('minima', hoy ? 'Casi sin tiempo' : 'Con poco tiempo', 'Semana corta: 1 serie por ejercicio. No avanzas, pero mantienes lo ganado.')}
    ${a ? `<button class="lug-e sem-op" data-a="semDias"><span><b>Puedo menos días</b><small>Eliges qué días y cuánto rato, y repartimos lo que te falta.</small></span><span class="fold-chev" aria-hidden="true">›</span></button>` : ''}
    ${fuentesHtml(['nippard_descarga', 'rogerson2024', 'spiering2021', 'bickel2011'])}
  </div></div>`;
}
const flechaMini = '<span class="cump-mini-v" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg></span>';
// Una sola línea en Inicio, Rutinas y Planificación para todo lo que cambia una semana: antes había dos parecidas y no se
// sabía cuál tocar (2026-12-29)
function semanaLinea() {
  if (sinRutinas() || hayVuelta()) return '';
  const T = SEM_TIPOS[semTipo()], salto = semTipo() === 'normal' && !adaptaHoy() && adaptaPuede() ? rutSaltadas().map(x => x.r.name) : [];
  const [a, t, sub] = adaptaHoy() ? ['adAbrir', ...adaptaTxt()]
    : semTipo() !== 'normal' ? ['semAbrir', `Esta es una ${T.s.toLowerCase()}`, `${T.d} Toca para cambiarla.`]
    : salto.length ? ['adAbrir', `Te saltaste ${salto.length > 1 ? `${salto.length} rutinas` : esc(salto[0])}`, 'Reparte lo que falta en los días que puedas']
    : ['semAbrir', '¿Cambió tu semana?', 'Menos días, poco tiempo o cansancio: la ajustamos'];
  return `<section class="inicio-seccion temp-aviso sem-lin"><button class="temp-mini" data-a="${a}" aria-haspopup="dialog"><span><b>${t}</b><span class="small muted">${sub}</span></span>${flechaMini}</button></section>`;
}

// ---------- Ver el plan: la parte «Planificación» de Entrenamiento (Franco 2026-12-29) ----------
const tempTira = (chica = false, t = S.temporada) => { const xs = tempSemanas(t), hoy = lunesHoy(), bs = []; for (let i = 0; i < xs.length; i += BLOQUE) bs.push(xs.slice(i, i + BLOQUE));
  return `<div class="ttira${chica ? ' chica' : ''}" role="img" aria-label="Semana ${xs.find(x => x.l === hoy)?.n || xs.length} de ${xs.length}">${bs.map(b => `<span>${b.map(x => `<i class="tsem ${x.tipo}${x.l < hoy ? (ACTIV.sem.has(x.l) ? ' ya' : '') : x.l === hoy ? ' hoy' : ''}">${x.tipo === 'suave' && !chica ? 'D' : ''}</i>`).join('')}</span>`).join('')}</div>`; };
// la leyenda explica solo lo que sale dibujado
const tempLeyenda = xs => { const hoy = lunesHoy(), hay = k => xs.some(x => x.tipo === k), it = (c, n, d = '') => `<span><i class="tsem ${c}">${d}</i>${n}</span>`;
  return `<div class="legend temp-leg">${xs.some(x => x.l < hoy && ACTIV.sem.has(x.l)) ? it('ya', 'Entrenada') : ''}${xs.some(x => x.l === hoy) ? it('normal hoy', 'Esta semana') : ''}${it('normal', 'Normal')}${hay('suave') ? it('suave', 'Descarga', 'D') : ''}${hay('minima') ? it('minima', 'Corta') : ''}${hay('vuelta1') || hay('vuelta2') ? it('vuelta1', 'De vuelta') : ''}</div>`; };
// El calendario: una fila por semana y una columna por día. Tocar una semana abre lo que toca cada día.
function planDias(x) {
  const hoy = lunesHoy(), dh = diaNum(new Date());
  return [0, 1, 2, 3, 4, 5, 6].map(d => { const n = x.l + d, ids = x.l < hoy ? [] : x.l === hoy ? semDe(d) : semIds(d);
    return { d, n, hizo: ACTIV.dias.get(n), rs: ids.map(id => RUT.find(r => r.id === id)).filter(Boolean), hoy: n === dh, pasado: n < dh }; });
}
function planSemana1(x) {
  const abierta = S.planSem === x.l, T = SEM_TIPOS[x.tipo], hoy = lunesHoy(), dias = planDias(x);
  const celda = y => `<span class="pl-d${y.hizo ? ' ya' : y.rs.length && !y.pasado ? ' va' : ''}${y.hoy ? ' hoy' : ''}">${numDia(y.n).getDate()}</span>`;
  const fila = y => {
    const nom = SEM_L[y.d], f = fechaCorta(y.n);
    if (y.hizo && !y.rs.length) return `<li><b>${nom} ${f}</b><span class="small muted">Entrenaste ${plural(y.hizo.n, 'serie', 'series')}</span></li>`;
    return y.rs.map(r => { const sl = r.adap ? r.slots : r.slots.map(d => ({ ...d, sets: serSem(d.sets, x.tipo) }));
      return `<li><b>${nom} ${f}</b><span class="small muted">${esc(r.name)} · ${plural(sl.length, 'ejercicio', 'ejercicios')} · ${plural(sl.reduce((a, d) => a + d.sets, 0), 'serie', 'series')} · ~${rutMins(sl)}&nbsp;min</span></li>`; }).join('');
  };
  const det = dias.map(fila).join('');
  return `<div class="pl-s ${x.tipo}${x.l === hoy ? ' esta' : ''}"><button class="pl-f" data-a="planSem" data-v="${x.l}" aria-expanded="${abierta}" aria-label="Semana ${x.n}, del ${rangoSem(x.l)}, ${T.n.toLowerCase()}"><span class="pl-n"><b>${x.n}</b>${x.tipo === 'normal' ? '' : `<small>${T.n}</small>`}</span>${dias.map(celda).join('')}</button>
    ${abierta ? `<div class="pl-det"><p class="small"><b>${T.s}</b> · ${rangoSem(x.l)}${x.tipo === 'normal' ? '' : `<br><span class="muted">${T.d}</span>`}</p>${det ? `<ul>${det}</ul>` : `<p class="small muted">${x.l < hoy ? 'No entrenaste esta semana.' : 'Sin rutinas puestas.'}</p>`}
      ${x.l >= hoy ? `<button class="btn block" data-a="semAbrir" data-v="${x.l}">${x.l === hoy ? 'Cambiar esta semana' : `Cambiar la semana ${x.n}`}</button>` : ''}</div>` : ''}</div>`;
}
function planCalendario() {
  const xs = tempSemanas(), hoy = lunesHoy(), bs = []; for (let i = 0; i < xs.length; i += BLOQUE) bs.push(xs.slice(i, i + BLOQUE));
  const act = Math.max(0, bs.findIndex(b => b.some(x => x.l === hoy))), ver = S.planBl ?? act, b = bs[ver] || bs[0], i = bs.indexOf(b);
  const ir = (k, t, l) => `<button class="pl-ir" data-a="planBl" data-v="${k}" aria-label="${l}"${bs[k] ? '' : ' disabled'}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="${t}"/></svg></button>`;
  return `<section class="temp-q pl"><h2>Calendario</h2><p class="small muted">Toca una semana para ver qué haces cada día.</p>
    <div class="pl-cab">${ir(i - 1, 'M8 2L2 8l6 6', 'Bloque anterior')}<span><b>Bloque ${i + 1} de ${bs.length}</b><small class="muted">${fechaCorta(b[0].l)} al ${fechaCorta(b.at(-1).l + 6)}</small></span>${ir(i + 1, 'M2 2l6 6-6 6', 'Bloque siguiente')}</div>
    <div class="pl-f pl-t" aria-hidden="true"><span class="pl-n">Sem.</span>${DIAS_1.map(d => `<span>${d}</span>`).join('')}</div>
    ${b.map(planSemana1).join('')}
    <div class="legend pl-leg"><span><i class="pl-d ya"></i>Entrenaste</span><span><i class="pl-d va"></i>Toca entrenar</span></div></section>`;
}
function planDatos(t) {
  const [lo, hi] = tempSeries(t), ruts = tempRuts(), ns = ruts.map(r => rutMins(r.slots)), dias = [0, 1, 2, 3, 4, 5, 6].filter(d => semIds(d).length), plan = tempPlan();
  const f = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<section class="temp-q"><h2>Los datos de tu plan</h2><dl class="pl-dl">
      ${f('Objetivo', TEMP_OBJ[t.obj][0])}${f('Experiencia', TEMP_NIVEL[t.nivel])}
      ${f('Desde y hasta', `${fechaCorta(numClave(t.inicio))} al ${fechaCorta(tempFin(t))}`)}
      ${f('Días', dias.length ? mayus(lista(dias.map(d => SEM_L[d].toLowerCase()))) : 'Sin días puestos')}
      ${ns.length ? f('Cada sesión', `${mayus(entreTxt(ns))}${t.min ? `<br>Máximo ${horasTxt(t.min)}` : ''}`) : ''}
      ${f('Lugar', lugarDe(lugarBase()).n)}${t.rut ? f('Series por músculo', `De ${lo} a ${hi} por semana`) : ''}
      ${f('Al entrenar', { fuerza: 'Días pesados de 5 a 8 repeticiones y medios de 8 a 12', mantener: 'Mismo peso, pocas series' }[t.obj] || 'Primero más repeticiones, después más peso')}</dl></section>
    <details class="pl-mus"><summary>Series por músculo cada semana</summary><dl class="pl-dl">${Object.keys(MUS).filter(m => plan[m]).sort((a, b) => plan[b] - plan[a]).map(m => f(MUS[m], `${fmt(plan[m])}${META[m] ? ` <span class="muted">de ${META[m][0]}</span>` : ''}`)).join('')}</dl></details>
    <section class="temp-q"><h2>Semanas de descarga</h2>${descHtml(t, 'tempDesc')}</section>`;
}
function tempContenido() {
  if (S.tempF) return tempNueva();
  const t = S.temporada;
  if (!t) return `<div class="temp-cab"><b class="temp-n">Tu plan de entrenamiento</b></div><ul class="temp-que"><li>Dices qué buscas, cuántos días y cuánto rato.</li><li>La app te arma las rutinas o usa las tuyas.</li><li>Ves en un calendario qué toca cada día y cuándo recuperarte.</li></ul><button class="btn primary block" data-a="tempAbrir">Crear mi plan</button>`;
  const a = tempActual(), dif = tempOtroLugar(t), xs = tempSemanas(), falta = xs.filter(x => x.l > lunesHoy()).length;
  return `<div class="temp-cab"><span class="small muted">${TEMP_OBJ[t.obj][0]}</span><b class="temp-n">${a ? `Semana ${a.n} <small>de ${t.sem}</small>` : 'Plan terminado'}</b>
      <span class="small muted">${a ? `${SEM_TIPOS[a.tipo].s} · ${falta ? `quedan ${plural(falta, 'semana', 'semanas')}` : 'última semana'}` : `Fue hasta el ${fechaTxt(numDia(tempFin(t)))}`}</span></div>
    ${tempTira()}${tempLeyenda(xs)}
    ${a ? tempSubirHtml() + semanaLinea() : ''}
    ${dif ? tempRehacerHtml() : ''}
    ${a ? '' : '<button class="btn primary block" data-a="tempAbrir">Crear otro plan</button>'}
    ${planCalendario()}${planDatos(t)}
    ${fuentesHtml(TEMP_OBJ[t.obj][2].concat('evans2019', 'nippard_descarga', 'rogerson2024', 'coleman2024'))}
    ${S.tempFinConf ? `<div class="note warn"><b>¿Terminar el plan?</b><span>Tus entrenamientos y rutinas se conservan.</span></div><button class="btn block" data-a="tempTerminar" data-v="no">Seguir con mi plan</button>${t.semAntes ? '<button class="btn block" data-a="tempTerminar" data-v="antes">Terminar y volver a mi semana anterior</button>' : ''}<button class="btn block" data-a="tempTerminar" data-v="si">${t.semAntes ? 'Terminar y dejar mi semana así' : 'Terminar'}</button>` : '<button class="btn ghost block" data-a="tempTerminar">Terminar el plan</button>'}`;
}
// arriba en Entrenamiento, cuando hay un plan: las rutinas de siempre o el plan
const planTabs = () => `<div class="seg ent-seg" role="group" aria-label="Qué ver">${[[null, 'Rutinas'], ['plan', 'Planificación']].map(([k, n]) => `<button class="${S.entVer === k || !k && !S.entVer ? 'on' : ''}" data-a="entVer" data-v="${k || ''}" aria-pressed="${k ? S.entVer === k : !S.entVer}">${n}</button>`).join('')}</div>`;
// Las rutinas de la temporada se armaron para otro lugar. Con una de ellas en curso se espera: no se cambia a mitad de camino
const tempOtroLugar = t => !!t.rut && t.lugar !== lugarBase() && !t.rut.some(id => enCurso(RUT.findIndex(r => r.id === id)));
const tempRehacerHtml = () => `<section class="inicio-seccion temp-aviso"><b>Ahora entrenas en ${lugarDe(lugarBase()).n.toLowerCase()}</b><span class="small muted">Tus rutinas se armaron para ${lugarDe(S.temporada.lugar).n.toLowerCase()}. Rehacerlas cambia sus ejercicios por otros para tu equipo; tus días, tus series y tu avance siguen.</span>
    <div class="temp-bs"><button class="btn" data-a="tempRehacer">Rehacer mis rutinas</button><button class="btn ghost" data-a="tempRehacer" data-v="no">Dejarlas así</button></div></section>`;
function tempSubirHtml() {
  const ms = tempSubir(); if (!ms.length) return '';
  return `<section class="inicio-seccion temp-aviso"><b>Cumpliste la semana pasada</b><span class="small muted">Puedes sumar 1 serie a la semana de ${esc(lista(ms.map(m => MUS[m].toLowerCase())))}.</span>
    <div class="temp-bs"><button class="btn" data-a="tempSuma">Sumar</button><button class="btn ghost" data-a="tempSuma" data-v="no">Seguir igual</button></div></section>`;
}
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const lista = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${/^h?i(?!e)/i.test(xs.at(-1)) ? 'e' : 'y'} ${xs.at(-1)}`;
// En Inicio: lo que pide una decisión y, debajo, la temporada en una línea
function tempInicio() {
  const t = S.temporada, a = tempActual(), v = hayVuelta(), tipo = semTipo();
  const vuelta = v ? `<section class="inicio-seccion temp-aviso"><b>Llevas ${v} días sin entrenar</b><span class="small muted">Lo más seguro es volver con la mitad de las series esta semana y un 30 % menos la próxima.</span>
      <div class="temp-bs"><button class="btn" data-a="tempVuelta" data-v="si">Volver de a poco</button><button class="btn ghost" data-a="tempVuelta" data-v="no">Hacerla completa</button></div>${fuentesHtml(['caterisano2019'])}</section>` : '';
  return `${vuelta}${t && a && tempOtroLugar(t) ? tempRehacerHtml() : ''}${v ? '' : tempSubirHtml()}
    <section class="inicio-seccion"><button class="temp-mini" data-a="tempVer"><span><b>${!t ? 'Planificación de entrenamiento' : a ? `Tu plan: semana ${a.n} de ${t.sem}` : 'Terminaste tu plan'}</b><span class="small muted">${!t ? (tipo === 'normal' ? 'Rutinas y calendario según lo que buscas' : `Esta es una ${SEM_TIPOS[tipo].s.toLowerCase()}`) : a ? `${TEMP_OBJ[t.obj][0]} · ${SEM_TIPOS[tipo].s.toLowerCase()}` : 'Mira cómo te fue y crea otro'}</span></span>${flechaMini}</button>
    ${t && a ? tempTira(true) : ''}</section>`;
}

// ---------- Botones ----------
const tempGuardar = t => { S.temporada = t; enCola(() => DB.ajustes.guardar({ temporada: t })); };
// Los ejercicios de una rutina armada, listos para guardar
const slotsDe = r => r.slots.map(d => ({ ...nuevoSlot(d.alts[0]), sets: d.sets, reps: [...d.reps], alts: d.alts.filter(x => EX[x]), ...(d.liv ? { liv: true } : {}) }));
// Cada ejercicio nuevo hereda el lugar (id) de uno del mismo músculo: así lo que ya hiciste esta semana sigue contando
function ponerSlots(r, nuevos) {
  const viejos = [...r.slots], saca = f => { const i = viejos.findIndex(f); return i < 0 ? null : viejos.splice(i, 1)[0].id; };
  nuevos.forEach(d => { d.hereda = saca(x => EX[x.alts[0]]?.p[0] === EX[d.alts[0]].p[0]); });
  nuevos.forEach(d => { d.id = d.hereda || saca(() => true) || d.id; delete d.hereda; });
  r.slots.splice(0, r.slots.length, ...nuevos);
}
const TEMP_ACC = {
  tempAbrir() {
    const ex = S.guia?.experiencia;
    S.tempF = { obj: 'musculo', nivel: TEMP_NIVEL[ex] ? ex : 'principiante', sem: 12, dias: 3, min: tempRuts().length ? 0 : 60, desc: null, nuevas: !tempRuts().length }; S.tiempoOtro = false; S.tab = 'hoy'; S.home = true; S.atrasLista = false; S.entVer = 'plan'; S.pag = 'temporada'; window.scrollTo(0, 0);
  },
  tempPon(v) {
    const [c, x] = v.split(':'), f = S.tempF; if (!f) return;
    if (c === 'obj' && TEMP_OBJ[x]) f.obj = x; else if (c === 'nivel' && TEMP_NIVEL[x]) f.nivel = x;
    else if (c === 'nuevas') f.nuevas = x === 'true'; else if (['sem', 'dias'].includes(c)) f[c] = +x; else if (c === 'min') f.min = tiempoOk(x);
    else if (c === 'desc' && DESCARGA_CADA.includes(+x)) f.desc = +x;
  },
  tempCrear() {
    const f = S.tempF; if (!f) return;
    const l = lunesHoy(), pausa = diasSinEntrenar(), semanas = tempFijar(), t = { obj: f.obj, nivel: f.nivel, sem: f.sem, min: f.min, desc: descCada(f), inicio: claveDia(l) }, sube = { semanas };
    if (pausa >= PAUSA_DIAS) { semanas[claveDia(l)] = 'vuelta1'; semanas[claveDia(l + 7)] = 'vuelta2'; }
    if (f.nuevas) {
      const p = tempArmar(f), ids = guardarRutinas(p.rutinas);
      Object.assign(t, { rut: ids, dias: f.dias, lugar: lugarBase(), metasAntes: metasPropias() });
      t.semAntes = S.semana || [];
      S.semana = Array.from({ length: 7 }, () => []); TEMP_DIAS[f.dias].forEach((d, i) => S.semana[d].push(ids[i % ids.length]));
      META = tempMetas(f); sube.metas = metasPropias(); sube.semana = S.semana;
    } else if (tempLargas(f.min).length) {
      // copias más cortas de las rutinas que pasan del máximo; las originales no cambian y se puede volver a la semana de antes
      const nuevo = {}, lug = { ...(S.rutLugar || {}) };
      tempLargas(f.min).forEach(({ r, slots }) => {
        const id = nuevoId(), at = RUT.findIndex(interna), i = at < 0 ? RUT.length : at; nuevo[r.id] = id; if (lug[r.id]) lug[id] = lug[r.id];
        RUT.splice(i, 0, { id, name: `${r.name} · ${f.min} min`, last: null, slots: slots.map(d => ({ ...d, id: nuevoId(), alts: [...d.alts], reps: [...d.reps] })) }); if (S.rut >= i) S.rut++;
      });
      t.semAntes = S.semana || []; S.semana = Array.from({ length: 7 }, (_, d) => semIds(d).map(id => nuevo[id] || id));
      sube.semana = S.semana; sube.rutLugar = S.rutLugar = lug;
    }
    sube.temporada = S.temporada = t; S.semanas = semanas; S.tempF = null;
    enCola(() => DB.ajustes.guardar(sube)); rehacerPend(); armarComodin(); TEMP_ACC.tempVer();
    // creado a mitad de semana, sin haber entrenado: los días que ya pasaron no quedan como faltas, se reparten en los que quedan
    const hoy = hoyDia(), ds = f.nuevas ? TEMP_DIAS[f.dias] : [], quedan = ds.filter(d => d >= hoy);
    if (quedan.length < ds.length && !ACTIV.sem.has(l)) { adaptaCon([...new Set([hoy, ...quedan])], f.min || 60, { parte: hoy }); avisoBreve('Tu plan está listo. Esta semana parte hoy.'); } else avisoBreve('Tu plan está listo');
  },
  tempTipo(v) {
    const l = S.semVer ?? lunesHoy(), era = semTipo(l); S.semVer = null; if (!SEM_TIPOS[v]) return;
    semPonerTipo(v, l); if (v !== era) avisoBreve(`${l === lunesHoy() ? 'Esta semana' : `La semana del ${fechaCorta(l)}`}: ${SEM_TIPOS[v].n.toLowerCase()}`, () => { semPonerTipo(era, l); render(); });
  },
  semAbrir(v) { S.semVer = v ? +v : lunesHoy(); },
  semCerrar() { S.semVer = null; },
  semDias() { S.semVer = null; adaptaAbrir(); },
  tiempoOtro() { S.tiempoOtro = true; },
  tiempoFijo(v) { const [a, x] = v.split('|'); S.tiempoOtro = false; (TEMP_ACC[a] || ADAPTA_ACC[a])(x); },
  // la parte «Planificación» de Entrenamiento, haya plan o no
  tempVer() {
    S.tempFinConf = false; S.planSem = null; S.planBl = null; window.scrollTo(0, 0);
    Object.assign(S, { pag: null, tab: 'hoy', home: true, atrasLista: false, entVer: 'plan', rutVer: null });
  },
  entVer(v) { S.entVer = v || null; S.planSem = null; S.planBl = null; S.tempFinConf = false; },
  planSem(v) { S.planSem = S.planSem === +v ? null : +v; },
  planBl(v) { S.planBl = +v; S.planSem = null; },
  // cambiar cada cuánto va la descarga vale de aquí en adelante: lo que ya pasó, y esta semana, quedan como estaban
  tempDesc(v) {
    const t = S.temporada; if (!t || !DESCARGA_CADA.includes(+v)) return;
    const x = { ...(S.semanas || {}) }; tempSemanas().forEach(s => { if (s.l <= lunesHoy()) x[claveDia(s.l)] = s.tipo; });
    S.semanas = x; S.temporada = { ...t, desc: +v }; const u = S.temporada; enCola(() => DB.ajustes.guardar({ semanas: x, temporada: u })); rehacerPend();
  },
  tempVuelta(v) {
    const l = lunesHoy(); if (v !== 'si') return semPonerTipo('normal');
    semPonerTipo('vuelta2', l + 7); semPonerTipo('vuelta1', l); avisoBreve('Listo: esta semana, la mitad de las series');
  },
  tempSuma(v) {
    const ms = tempSubir(), t = S.temporada; if (!t) return;
    const mas = { ...(t.mas || {}) }; // lo que se ha ido sumando, para no perderlo si se rehacen las rutinas
    if (v !== 'no') avisoBreve(`Sumada 1 serie de ${lista(ms.map(m => MUS[m].toLowerCase()))}`);
    if (v !== 'no') ms.forEach(m => { const d = tempSlot(m); if (d) { d.sets++; mas[m] = (mas[m] || 0) + 1; } });
    tempGuardar({ ...t, mas, subida: claveDia(lunesHoy()) }); rehacerPend();
  },
  // Cambió el lugar de siempre: las mismas rutinas (mismo id, mismos días), con ejercicios para el equipo nuevo
  tempRehacer(v) {
    const t = S.temporada; if (!t?.rut) return;
    if (v !== 'no') {
      const p = tempArmar(t);
      t.rut.forEach((id, i) => { const k = RUT.findIndex(r => r.id === id), r = p.rutinas[i]; if (k < 0 || !r || !r.slots.length || enCurso(k)) return; ponerSlots(RUT[k], slotsDe(r)); });
      Object.entries(t.mas || {}).forEach(([m, n]) => { for (; n > 0; n--) { const d = tempSlot(m); if (d) d.sets++; } });
      useDay(S.rut);
    }
    tempGuardar({ ...t, lugar: lugarBase() }); rehacerPend();
  },
  tempTerminar(v) {
    if (!v || v === 'no') { S.tempFinConf = !v; return; }
    const t = S.temporada, semanas = tempFijar(), sube = { temporada: null, semanas }; if (!t) return;
    if (v === 'antes' && t.semAntes) {
      S.semana = semNorm(t.semAntes); sube.semana = S.semana;
      if (t.metasAntes) { sube.metas = t.metasAntes; META = metasDe(sube.metas); }
    }
    S.temporada = null; S.tempFinConf = false; enCola(() => DB.ajustes.guardar(sube)); rehacerPend(); armarComodin();
  },
  lugAbrir(v) { S.lugVer = v === 'base' || v?.startsWith('rut:') ? v : 'ses'; S.lugEd = null; },
  lugCerrar() { S.lugVer = null; S.lugEd = null; },
  lugIr(k) {
    if (S.lugVer === 'ses') { lugarPoner(lugarDe(k).k); S.lugVer = null; }
    else if (S.lugVer?.startsWith('rut:')) rutLugarPoner(S.lugVer.slice(4), lugarDe(k).k);
    else TEMP_ACC.lugBase(k);
  },
  lugBase(k) { S.lugarBase = lugarDe(k).k; const v = S.lugarBase; enCola(() => DB.ajustes.guardar({ lugar: v })); },
  lugSiempre() { TEMP_ACC.lugBase(lugarHoy()); S.lugVer = null; },
  lugEditar(k) { S.lugEd = S.lugEd === k ? null : k; },
  lugEq(v) {
    const [k, x] = v.split(':'), a = lugarEq(k), todo = FIL_EQ.map(f => f.k); let eq = a.eq.length ? [...a.eq] : todo, banco = a.banco;
    if (x === 'banco') banco = !banco; else eq = filPon(eq, x);
    if (!eq.length) return; if (eq.length === todo.length) eq = [];
    S.lugares = { ...(S.lugares || {}), [k]: { eq, banco } }; const g = S.lugares; enCola(() => DB.ajustes.guardar({ lugares: g }));
    if (S.lugVer === 'ses' && lugarHoy() === k) lugarPoner(k);
  },
};
