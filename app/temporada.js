// Planificación por temporada y lugares (Franco 2026-12-28). Los números y de dónde salen están en ciencia/numeros.json y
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
  normal: { n: 'Normal', d: 'Sube peso o repeticiones cuando puedas.', series: n => n, meta: 1 },
  // la mitad de las series y más lejos del fallo, con el mismo peso (Jeff Nippard: 30 a 50 % menos, esfuerzo de 6 a 8 de 10)
  suave: { n: 'Suave', d: 'La mitad de las series, con el mismo peso y sin llegar cerca del fallo.', series: n => Math.ceil(n / 2), meta: .5, rir: '2-4', fte: ['nippard_descarga', 'bell2023'] },
  // una serie por ejercicio sin bajar el peso mantiene lo ganado (Spiering 2021); con un tercio de las series el músculo no bajó (Bickel 2011)
  minima: { n: 'Mínima', d: 'Una serie por ejercicio, con tu peso de siempre. Alcanza para mantener.', series: () => 1, meta: 1 / 3, fte: ['spiering2021', 'bickel2011'] },
  // después de 14 días o más sin entrenar: mitad del volumen y luego 30 % menos (Caterisano 2019)
  vuelta1: { n: 'Vuelta 1', d: 'Vuelves con la mitad de las series.', series: n => Math.ceil(n * .5), meta: .5, rir: '2-4', fte: ['caterisano2019'] },
  // la meta es la mitad y no 70 %: un ejercicio de 2 series queda en 1, y con 70 % hacer lo que pide la semana no alcanzaría
  vuelta2: { n: 'Vuelta 2', d: 'Un 30 % menos de series que lo normal.', series: n => Math.max(1, Math.round(n * .7)), meta: .5, fte: ['caterisano2019'] },
};
const BLOQUE = 4, SUAVE_CADA = 8, PAUSA_DIAS = 14;
const lunesHoy = () => lunesNum(diaNum(new Date()));
const numClave = k => Date.parse(k + 'T00:00:00Z') / 864e5;

// Las semanas de la temporada: [{ l, tipo, n }]. La suave llega después de 7 semanas seguidas de trabajo (la octava). Si la
// adelantaste o tuviste una mínima, se vuelve a contar desde ahí; si la dejaste para después, pasa a la semana siguiente.
// Con menos de un año entrenando no se programa (Jeff Nippard).
function tempSemanas(t = S.temporada) {
  if (!t) return [];
  let seguidas = 0; const ini = numClave(t.inicio);
  return Array.from({ length: t.sem }, (_, i) => {
    const l = ini + 7 * i, puesta = (S.semanas || {})[claveDia(l)];
    const tipo = SEM_TIPOS[puesta] ? puesta : t.nivel !== 'principiante' && seguidas >= SUAVE_CADA - 1 && i < t.sem - 1 ? 'suave' : 'normal';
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
  enCola(() => DB.ajustes.guardar({ semanas: x })); rehacerPend(); armarComodin();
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
// El mejor reemplazo con lo que hay: primero el mismo movimiento, después uno parecido y al final otro del mismo músculo principal
function lugarMejor(d, k, usados) {
  const a = EX[d.alts[0]]; if (!a) return null;
  const sirve = id => !usados.has(id) && lugarOk(k, EX[id]) && (!EX[id].dif || a.dif);
  const mio = d.alts.find(sirve); if (mio) return mio;
  const cerca = CERCA[a.g]?.f || [];
  const lista = Object.keys(EX).filter(id => sirve(id) && EX[id].p.includes(a.p[0])).map(id => ({ id, n: EX[id].g === a.g ? 0 : cerca.includes(EX[id].g) ? 1 : 2, o: ordenPar(d.alts[0], id), b: EX[id].b ? 0 : 1 }));
  return lista.sort((x, y) => x.n - y.n || x.b - y.b || x.o - y.o)[0]?.id || null;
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
    ${tipo === 'normal' ? '' : `<button class="lug-b" data-a="pag" data-v="temporada"><i class="tsem ${tipo}" aria-hidden="true"></i><b>Semana ${SEM_TIPOS[tipo].n.toLowerCase()}</b><span class="fold-chev" aria-hidden="true">›</span></button>`}</div>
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
  const p = ArmarRutina.armar({ dias: f.dias, minutos: f.min, objetivo: f.obj === 'mantener' ? 'forma' : f.obj, series: tempSeries(f)[0], foco: [], ondula: f.obj === 'fuerza', ...armarRitmo() }, { EX: cat, META: tempMetas(f) });
  if (k !== 'gym') p.rutinas.forEach(r => r.slots.forEach(d => { if (sinCarga(d.alts[0])) d.liv = true; }));
  return p;
}
function tempNueva() {
  const f = S.tempF, chip = (c, v, n, sub) => filChip('tempPon', `${c}:${v}`, n, String(f[c]) === String(v), sub), ruts = tempRuts().length, pausa = diasSinEntrenar();
  const q = (t, cont, ayuda = '') => `<section class="temp-q"><h2>${t}</h2><div class="fil-chips">${cont}</div>${ayuda ? `<p class="small muted">${ayuda}</p>` : ''}</section>`;
  const [lo, hi] = tempSeries(f), fin = numDia(lunesHoy() + 7 * f.sem - 1);
  return `${q('¿Qué buscas?', Object.entries(TEMP_OBJ).map(([k, x]) => chip('obj', k, x[0])).join(''), TEMP_OBJ[f.obj][1])}
    ${q('¿Hace cuánto entrenas?', Object.entries(TEMP_NIVEL).map(([k, n]) => chip('nivel', k, n)).join(''))}
    ${q('¿Cuánto dura?', [[8, '2 meses'], [12, '3 meses'], [24, '6 meses'], [52, '1 año']].map(([k, n]) => chip('sem', k, n)).join(''), `Termina el ${fechaTxt(fin)}.`)}
    ${ruts ? q('¿Con qué rutinas?', chip('nuevas', 'false', 'Las mías') + chip('nuevas', 'true', 'Armar nuevas')) : ''}
    ${f.nuevas ? `${q('¿Cuántos días por semana?', [2, 3, 4, 5, 6].map(n => chip('dias', n, String(n))).join(''))}
      ${q('¿Cuánto tiempo por sesión?', [45, 60, 75].map(n => chip('min', n, `${n} min`)).join(''))}
      <section class="temp-q"><h2>¿Dónde entrenas?</h2><button class="lug-b" data-a="lugAbrir" data-v="base" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true">${lugarDe(lugarBase()).i}</svg><b>${lugarDe(lugarBase()).n}</b><span class="fold-chev" aria-hidden="true">›</span></button></section>` : ''}
    <div class="temp-res"><b>Tu plan</b><ul class="small">
      <li>${f.nuevas ? `${plural(f.dias, 'día', 'días')} por semana. Tu meta parte en ${lo} series por músculo${f.obj === 'mantener' ? '' : ` y puede subir hasta ${hi}`}.` : 'Tus rutinas y tus metas siguen igual.'}</li>
      <li>${f.nivel === 'principiante' ? 'Sin semanas suaves programadas: con menos de un año casi no hacen falta.' : f.sem > SUAVE_CADA ? `Una semana suave cada ${SUAVE_CADA}, para recuperarte.` : 'Puedes pedir una semana suave cuando la necesites.'}</li>
      ${pausa >= PAUSA_DIAS ? `<li>Llevas ${pausa} días sin entrenar: partes con dos semanas de vuelta.</li>` : ''}
      ${f.nuevas && ruts ? '<li>Tus rutinas de ahora quedan guardadas. Si terminas la temporada, puedes volver a tu semana anterior.</li>' : ''}</ul></div>
    <button class="btn primary block" data-a="tempCrear">Empezar temporada</button>
    ${fuentesHtml(TEMP_OBJ[f.obj][2].concat('evans2019', 'nippard_series'))}`;
}
const fuentesHtml = ks => `<details class="small fte"><summary>¿De dónde sale?</summary>${[...new Set(ks)].map(fuenteLink).join('')}</details>`;

// ---------- Ver la temporada ----------
const tempTira = (chica = false) => { const xs = tempSemanas(), hoy = lunesHoy(), bs = []; for (let i = 0; i < xs.length; i += BLOQUE) bs.push(xs.slice(i, i + BLOQUE));
  return `<div class="ttira${chica ? ' chica' : ''}" role="img" aria-label="Semana ${tempActual()?.n || xs.length} de ${xs.length}">${bs.map(b => `<span>${b.map(x => `<i class="tsem ${x.tipo}${x.l < hoy ? (ACTIV.sem.has(x.l) ? ' ya' : '') : x.l === hoy ? ' hoy' : ''}"></i>`).join('')}</span>`).join('')}</div>`; };
function tempContenido() {
  if (S.tempF) return tempNueva();
  const t = S.temporada, tipo = semTipo(), T = SEM_TIPOS[tipo];
  const elegir = `<section class="temp-q"><h2>Esta semana</h2><p class="small muted">${T.d}</p>
      <div class="fil-chips">${filChip('tempTipo', 'normal', 'Normal', tipo === 'normal')}${filChip('tempTipo', 'suave', 'Suave', tipo === 'suave', 'Estoy cansado')}${filChip('tempTipo', 'minima', 'Mínima', tipo === 'minima', 'Sin tiempo')}${/^vuelta/.test(tipo) ? filChip('tempTipo', tipo, T.n, true) : ''}</div>
      ${T.fte ? fuentesHtml(T.fte) : ''}</section>`;
  if (!t) return `<p>Elige un objetivo y la app ordena tus semanas: cuándo subir, cuándo descansar y qué hacer si cambia tu semana.</p><button class="btn primary block" data-a="tempAbrir">Planificar mi temporada</button>${elegir}`;
  const a = tempActual(), prox = tempSemanas().find(x => x.l > lunesHoy() && x.tipo === 'suave'), dif = tempOtroLugar(t);
  const falta = tempSemanas().filter(x => x.l > lunesHoy()).length;
  return `<div class="temp-cab"><span class="small muted">${TEMP_OBJ[t.obj][0]}</span><b class="temp-n">${a ? `Semana ${a.n} <small>de ${t.sem}</small>` : 'Terminada'}</b>
      <span class="small muted">${a ? `Bloque ${Math.ceil(a.n / BLOQUE)} de ${Math.ceil(t.sem / BLOQUE)} · ${falta ? `quedan ${plural(falta, 'semana', 'semanas')}` : 'última semana'}` : `Fue hasta el ${fechaTxt(numDia(tempFin(t)))}`}</span></div>
    ${tempTira()}
    <div class="legend temp-leg"><span><i class="tsem ya"></i>Entrenada</span><span><i class="tsem normal"></i>Normal</span><span><i class="tsem suave"></i>Suave</span><span><i class="tsem minima"></i>Mínima</span></div>
    ${a ? tempSubirHtml() + elegir : ''}
    ${prox ? `<p class="small muted">Próxima semana suave: ${fechaTxt(numDia(prox.l))}. Si te cansas antes, adelántala.</p>` : ''}
    ${dif ? tempRehacerHtml() : ''}
    ${fuentesHtml(TEMP_OBJ[t.obj][2].concat('evans2019', 'nippard_descarga', 'coleman2024'))}
    ${a ? '' : '<button class="btn primary block" data-a="tempAbrir">Planificar otra</button>'}
    ${S.tempFinConf ? `<div class="note warn"><b>¿Terminar la temporada?</b><span>Tus entrenamientos y rutinas se conservan.</span></div>${t.semAntes ? '<button class="btn block" data-a="tempTerminar" data-v="antes">Terminar y volver a mi semana anterior</button>' : ''}<button class="btn block" data-a="tempTerminar" data-v="si">${t.semAntes ? 'Terminar y dejar mi semana así' : 'Terminar'}</button>` : '<button class="btn ghost block" data-a="tempTerminar">Terminar temporada</button>'}`;
}
// Las rutinas de la temporada se armaron para otro lugar. Con una de ellas en curso se espera: no se cambia a mitad de camino
const tempOtroLugar = t => !!t.rut && t.lugar !== lugarBase() && !t.rut.some(id => enCurso(RUT.findIndex(r => r.id === id)));
const tempRehacerHtml = () => `<section class="inicio-seccion temp-aviso"><b>Ahora entrenas en ${lugarDe(lugarBase()).n.toLowerCase()}</b><span class="small muted">Tus rutinas se armaron para ${lugarDe(S.temporada.lugar).n.toLowerCase()}. Rehacerlas cambia sus ejercicios por otros para tu equipo; tus días, tus series y tu avance siguen.</span>
    <div class="temp-bs"><button class="btn" data-a="tempRehacer">Rehacer mis rutinas</button><button class="btn ghost" data-a="tempRehacer" data-v="no">Dejarlas así</button></div></section>`;
function tempSubirHtml() {
  const ms = tempSubir(); if (!ms.length) return '';
  return `<section class="inicio-seccion temp-aviso"><b>Cumpliste la semana pasada</b><span class="small muted">Puedes sumar 1 serie de ${esc(lista(ms.map(m => MUS[m].toLowerCase())))}.</span>
    <div class="temp-bs"><button class="btn" data-a="tempSuma">Sumar</button><button class="btn ghost" data-a="tempSuma" data-v="no">Seguir igual</button></div></section>`;
}
const lista = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${/^h?i(?!e)/i.test(xs.at(-1)) ? 'e' : 'y'} ${xs.at(-1)}`;
// En Inicio: lo que pide una decisión y, debajo, la temporada en una línea
function tempInicio() {
  if (sinEntrenar() && sinRutinas()) return '';
  const t = S.temporada, a = tempActual(), v = hayVuelta(), tipo = semTipo();
  const vuelta = v ? `<section class="inicio-seccion temp-aviso"><b>Llevas ${v} días sin entrenar</b><span class="small muted">Lo más seguro es volver con la mitad de las series esta semana y un 30 % menos la próxima.</span>
      <div class="temp-bs"><button class="btn" data-a="tempVuelta" data-v="si">Volver de a poco</button><button class="btn ghost" data-a="tempVuelta" data-v="no">Hacerla completa</button></div>${fuentesHtml(['caterisano2019'])}</section>` : '';
  const flecha = '<span class="cump-mini-v" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg></span>';
  return `${vuelta}${t && a && tempOtroLugar(t) ? tempRehacerHtml() : ''}${v ? '' : tempSubirHtml()}
    <section class="inicio-seccion"><button class="temp-mini" data-a="pag" data-v="temporada" aria-label="${t ? 'Ver tu temporada' : 'Planificar tu temporada'}"><span><b>${!t ? 'Planifica tu temporada' : a ? `Semana ${a.n} de ${t.sem}` : 'Terminaste tu temporada'}</b><span class="small muted">${!t ? (tipo === 'normal' ? 'Semanas ordenadas según tu objetivo' : `Esta semana: ${SEM_TIPOS[tipo].n.toLowerCase()}`) : a ? `${TEMP_OBJ[t.obj][0]} · semana ${SEM_TIPOS[tipo].n.toLowerCase()}` : 'Mira cómo te fue y planifica otra'}</span></span>${flecha}</button>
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
    S.tempF = { obj: 'musculo', nivel: TEMP_NIVEL[ex] ? ex : 'principiante', sem: 12, dias: 3, min: 60, nuevas: !tempRuts().length }; S.tab = 'inicio'; S.pag = 'temporada'; window.scrollTo(0, 0);
  },
  tempPon(v) {
    const [c, x] = v.split(':'), f = S.tempF; if (!f) return;
    if (c === 'obj' && TEMP_OBJ[x]) f.obj = x; else if (c === 'nivel' && TEMP_NIVEL[x]) f.nivel = x;
    else if (c === 'nuevas') f.nuevas = x === 'true'; else if (['sem', 'dias', 'min'].includes(c)) f[c] = +x;
  },
  tempCrear() {
    const f = S.tempF; if (!f) return;
    const l = lunesHoy(), pausa = diasSinEntrenar(), semanas = tempFijar(), t = { obj: f.obj, nivel: f.nivel, sem: f.sem, inicio: claveDia(l) }, sube = { semanas };
    if (pausa >= PAUSA_DIAS) { semanas[claveDia(l)] = 'vuelta1'; semanas[claveDia(l + 7)] = 'vuelta2'; }
    if (f.nuevas) {
      const p = tempArmar(f), ids = guardarRutinas(p.rutinas);
      Object.assign(t, { rut: ids, dias: f.dias, min: f.min, lugar: lugarBase(), metasAntes: metasPropias() });
      t.semAntes = S.semana || [];
      S.semana = Array.from({ length: 7 }, () => []); TEMP_DIAS[f.dias].forEach((d, i) => S.semana[d].push(ids[i % ids.length]));
      META = tempMetas(f); sube.metas = metasPropias(); sube.semana = S.semana;
    }
    sube.temporada = S.temporada = t; S.semanas = semanas; S.tempF = null; S.tempFinConf = false;
    enCola(() => DB.ajustes.guardar(sube)); rehacerPend(); armarComodin(); window.scrollTo(0, 0);
  },
  tempTipo(v) { if (SEM_TIPOS[v]) semPonerTipo(v); },
  tempVuelta(v) {
    const l = lunesHoy(); if (v !== 'si') return semPonerTipo('normal');
    semPonerTipo('vuelta2', l + 7); semPonerTipo('vuelta1', l);
  },
  tempSuma(v) {
    const ms = tempSubir(), t = S.temporada; if (!t) return;
    const mas = { ...(t.mas || {}) }; // lo que se ha ido sumando, para no perderlo si se rehacen las rutinas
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
    if (!v) { S.tempFinConf = true; return; }
    const t = S.temporada, semanas = tempFijar(), sube = { temporada: null, semanas }; if (!t) return;
    if (v === 'antes' && t.semAntes) {
      S.semana = semNorm(t.semAntes); sube.semana = S.semana;
      sube.metas = t.metasAntes || {}; META = metasDe(sube.metas);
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
