// Planificación de entrenamiento y lugares (Franco 2026-12-28; en pantalla no se dice «temporada», Franco 2026-12-29). Los números y de dónde salen están en ciencia/numeros.json y
// docs/planificacion.md. Se carga ANTES que el código principal y comparte sus nombres (S, EX, RUT, DAY…): se pueden usar
// dentro de las funciones, pero no al cargar el archivo. Sus botones están al final, en TEMP_ACC.
//
// Cuatro niveles (Evans 2019): la temporada (macrociclo), las semanas completas hasta la descarga (mesociclo), la semana (microciclo) y la sesión.
// En la cuenta (ajustes.datos): temporada { obj, nivel, dias, min, inicio, sem, rut, lugar… }, semanas { lunes: tipo } con las
// que la persona cambió a mano, lugar (dónde entrena siempre) y lugares { gym: { eq, banco } … } si cambió su equipo.

// ---------- La semana ----------
// series: cuántas quedan de las que pide la rutina. meta: qué parte de la meta de series basta esa semana, para que una semana
// suave no se vea como una falla. rir: cuántas repeticiones dejar en reserva.
const SEM_TIPOS = {
  normal: { n: 'Completa', s: 'Semana completa', d: 'Sube peso o repeticiones cuando puedas.', r: 'Tu entrenamiento completo', series: n => n, meta: 1 },
  // la mitad de las series y más lejos del fallo, con el mismo peso (Jeff Nippard: 30 a 50 % menos, esfuerzo de 6 a 8 de 10)
  suave: { n: 'Descarga', s: 'Semana de descarga', h: 'Esta semana haces la mitad de las series', p: 'Es tu descarga, para recuperarte. El peso no cambia.', d: 'Haces cerca de la mitad de las series, con el mismo peso y sin llegar cerca del fallo, para recuperarte.', r: 'Más liviana, para recuperarte', series: n => Math.ceil(n / 2), meta: .5, rir: '2-4', fte: ['nippard_descarga', 'bell2023'] },
  // una serie por ejercicio sin bajar el peso mantiene lo ganado (Spiering 2021); con un tercio de las series el músculo no bajó (Bickel 2011)
  minima: { n: 'Con poco tiempo', s: 'Semana con poco tiempo', h: 'Esta semana haces 1 serie por ejercicio', p: 'La dejaste así por falta de tiempo. El peso no cambia y mantienes lo ganado.', d: 'Haces una serie por ejercicio, con tu peso de siempre. Alcanza para mantener lo ganado.', r: 'Solo lo más importante', series: () => 1, meta: 1 / 3, fte: ['spiering2021', 'bickel2011'] },
  // después de 14 días o más sin entrenar: mitad del volumen y luego 30 % menos (Caterisano 2019)
  vuelta1: { n: 'Vuelta', s: 'Semana de vuelta', h: 'Esta semana haces la mitad de las series', p: 'Porque vuelves después de parar.', d: 'Vuelves con la mitad de las series.', r: 'Vuelves de a poco', series: n => Math.ceil(n * .5), meta: .5, rir: '2-4', fte: ['caterisano2019'] },
  // la meta es la mitad y no 70 %: un ejercicio de 2 series queda en 1, y con 70 % hacer lo que pide la semana no alcanzaría
  vuelta2: { n: 'Vuelta', s: 'Segunda semana de vuelta', h: 'Esta semana haces un 30 % menos de series', p: 'Porque vuelves después de parar.', d: 'Un 30 % menos de series que lo normal.', r: 'Vuelves de a poco', series: n => Math.max(1, Math.round(n * .7)), meta: .5, fte: ['caterisano2019'] },
};
const SUAVE_CADA = 8, PAUSA_DIAS = 14;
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
// sem: 7 listas de rutinas; sin ella, la semana guardada
const tempRuts = sem => [0, 1, 2, 3, 4, 5, 6].flatMap(d => sem ? sem[d] : semIds(d)).map(id => RUT.find(r => r.id === id)).filter(Boolean);
// series por músculo que pide la semana completa
function tempPlan(ruts = tempRuts()) {
  const t = {}; ruts.forEach(r => r.slots.forEach(d => { const e = EX[d.alts[0]]; if (!e || d.recup) return; e.p.forEach(m => t[m] = (t[m] || 0) + d.sets); e.s.forEach(m => t[m] = (t[m] || 0) + d.sets * .5); }));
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
// La persona agrega los que quiera (hotel, trabajo, otro gimnasio): van en S.lugares con su nombre (n) y su equipo
const lugNombre = n => String(n || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, LUG_MAX);
const lugares = () => [...LUGARES.map(l => ({ ...l, m: l.n.toLowerCase() })), ...Object.entries(S.lugares || {}).filter(([k, x]) => x?.n && !LUGARES.some(l => l.k === k)).map(([k, x]) => ({ k, n: lugNombre(x.n), m: lugNombre(x.n), eq: x.eq || [], i: LUG_PIN, propio: true }))];
const lugarDe = k => { const xs = lugares(); return xs.find(x => x.k === k) || xs[0]; }; // m: el nombre dentro de una frase
const lugarEq = k => { const x = (S.lugares || {})[k], l = LUGARES.find(l => l.k === k) || x || LUGARES[0]; return { eq: x ? x.eq : l.eq, banco: x ? x.banco === true : !!l.eq?.length }; }; // en la casa o el parque no se supone que haya banco
const lugarOk = (k, e) => { const { eq, banco } = lugarEq(k); return (e.eq === 'Aire libre' || !eq.length || FIL_EQ.some(x => eq.includes(x.k) && x.ok(e))) && !(banco && e.banco); };
// Lo que puede haber en un lugar, con su nombre ahí. «Tu cuerpo» no se pregunta: siempre está
const LUG_EQ = [['calistenia', 'Barras de calistenia'], ['mancuernas', 'Mancuernas'], ['barra', 'Barra y discos'], ['banda', 'Bandas'], ['maquina', 'Máquinas'], ['polea', 'Poleas'], ['otro', 'Otros']];
const lugEquipoHtml = l => { const { eq, banco } = lugarEq(l.k), hay = k => !eq.length || eq.includes(k);
  return `<div class="lug-eq" role="group" aria-label="Qué hay en ${esc(l.n)}"><span class="small muted">¿Qué hay ahí? Tu cuerpo ya cuenta.</span><div class="fil-chips">${LUG_EQ.slice(0, 4).map(([k, n]) => filChip('lugEq', `${l.k}:${k}`, n, hay(k))).join('')}${filChip('lugEq', `${l.k}:banco`, 'Banco', !banco)}${LUG_EQ.slice(4).map(([k, n]) => filChip('lugEq', `${l.k}:${k}`, n, hay(k))).join('')}</div>${l.propio ? `<button class="sec-link small" data-a="lugQuitar" data-v="${l.k}">Quitar este lugar</button>` : ''}</div>`; };
const lugNuevoHtml = () => S.lugNuevo ? `<div class="lug-nuevo"><input id="lugNom" maxlength="${LUG_MAX}" placeholder="Nombre del lugar" aria-label="Nombre del lugar" autocomplete="off"><button class="btn" data-a="lugCrear">Agregar</button></div>` : '<button class="btn ghost block" data-a="lugOtro">+ Otro lugar</button>';
const lugarBase = () => lugarDe(S.lugarBase).k, lugarHoy = () => S.lugar || lugarBase();
const lugarTxt = k => { const { eq, banco } = lugarEq(k); return !eq.length ? `Todo el equipo${banco ? ', sin banco' : ''}` : [...LUG_EQ.filter(([x]) => eq.includes(x)).map(x => x[1]), ...(eq.length > 1 && !banco ? ['Banco'] : [])].join(', ') || 'Sin equipo'; };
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
  if (a.cardio) return [a.fuera, ...Object.keys(EX).filter(esCardio)].find(id => id && sirve(id)) || null; // la trotadora pasa a trote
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
    if (slotCardio(DAY[si])) { S.sinLugar.push(si); return; }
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
  const solos = fuera.filter(si => !slotCardio(DAY[si]) && !Object.keys(S.lugMas || {}).some(a => exOf(+a).p.includes(exOf(si).p[0])));
  return `<div class="ses-lugar"><button class="lug-b" data-a="lugAbrir" aria-haspopup="dialog" aria-label="Hoy entrenas en: ${l.n}. Cambiar"><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><b>${l.n}</b><span class="fold-chev" aria-hidden="true">›</span></button>
    ${tipo === 'normal' ? '' : `<span class="lug-b"><i class="tsem" aria-hidden="true"></i><b>${SEM_TIPOS[tipo].s}</b></span>`}</div>
    ${r.auto || S.logs.length ? '' : vueltaHtml()}
    ${Object.keys(S.hoyEx || {}).some(si => !slotCardio(DAY[si])) && !S.logs.length ? `<p class="small muted ses-lugar-t">Cambiamos ${plural(Object.keys(S.hoyEx).filter(si => !slotCardio(DAY[si])).length, 'ejercicio', 'ejercicios')} por otros para los mismos músculos, ${S.lugar === rutLugarDe(r) && S.lugar !== lugarBase() ? `porque esta rutina la haces en ${l.m}` : 'solo por hoy'}. Sin pesas, llega cerca del fallo: así rinden parecido.</p>` : ''}
    ${!r.auto && lugarHoy() !== rutLugarDe(r) ? `<button class="btn ghost block" data-a="lugRut" data-v="${r.id}:${lugarHoy()}">Hacer siempre «${esc(r.name)}» en ${l.m}</button>` : ''}
    ${solos.length ? `<div class="note warn"><b>Aquí no hay cómo entrenar ${esc([...new Set(solos.map(si => MUS[exOf(si).p[0]].toLowerCase()))].join(', '))}.</b><span>Queda pendiente para otro día de esta semana.</span></div>` : ''}`;
}
function lugarSheet() {
  const hoy = lugarHoy(), ses = S.lugVer === 'ses', base = lugarBase(), r = String(S.lugVer).startsWith('rut:') && RUT.find(x => x.id === S.lugVer.slice(4)), todas = S.lugVer === 'todas', nva = String(S.lugVer).startsWith('nva:') ? S.lugVer.slice(4) : null;
  const va = ses ? hoy : r ? rutLugarDe(r) : nva ? S.tempF?.lug?.[nva] || base : todas ? planEnUno() : base;
  // el equipo va dentro de la tarjeta de su lugar: suelto debajo no se sabía de cuál era (Francois 2026-12-30)
  const fila = l => { const on = l.k === va, ed = S.lugEd === l.k;
    return `<div class="lug-f${on ? ' on' : ''}"><div class="lug-c"><button class="lug-e" data-a="lugIr" data-v="${l.k}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><span><b>${esc(l.n)}</b><small>${lugarTxt(l.k)}</small></span>${on ? '<span class="lug-ok" aria-hidden="true">✓</span>' : ''}</button>
      <button class="sec-link small" data-a="lugEditar" data-v="${l.k}" aria-expanded="${ed}" aria-label="${ed ? 'Cerrar el' : 'Cambiar el'} equipo de ${esc(l.n)}">${ed ? 'Cerrar' : 'Equipo'}</button></div>${ed ? lugEquipoHtml(l) : ''}</div>`; };
  return `<div class="sheet-bg" data-a="lugCerrar"><div class="sheet pick" data-a="noop" role="dialog" aria-label="Dónde entrenas">
    <h2>${ses ? '¿Dónde entrenas hoy?' : r ? `¿Dónde haces siempre «${esc(r.name)}»?` : nva ? `¿Dónde haces «${esc(nva)}»?` : todas ? '¿Dónde haces todo tu plan?' : '¿Dónde entrenas?'}</h2>
    <p class="small muted">Cambian los ejercicios; los músculos y las series siguen iguales. Tu avance no se pierde.</p>
    ${lugares().map(fila).join('')}
    ${lugNuevoHtml()}
    ${ses && hoy !== base ? `<button class="btn block" data-a="lugSiempre">Entrenar siempre en ${lugarDe(hoy).m}</button>` : ''}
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
const TEMP_DIAS = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const tempSeries = f => f.obj === 'mantener' ? SERIES_MANTENER : SERIES_NIVEL[f.nivel];
const tempMetas = f => Object.fromEntries(Object.keys(META_BASE).map(m => [m, [...tempSeries(f)]]));
// Cada rutina va en el lugar que la persona elija (Francois 2026-12-30: «más personalizada y según necesidades de cada usuario»).
// En un plan nuevo está en f.lug, por nombre de rutina; en uno andando manda el lugar de cada rutina. Una sesión, un solo lugar.
function tempLugar(f, r, i) {
  const j = f.k ? f.k.indexOf(i) : i, x = j >= 0 && RUT.find(x => x.id === f.rut[j]); return x ? rutLugarDe(x) : lugarBase();
}
// Con más de un lugar elegido, la app propone dónde va cada rutina: donde más series se hacen con un peso que se puede subir.
// Cada lugar elegido recibe al menos una, si alcanzan los días. Es criterio, y se cambia de a una.
const lugaresDe = f => { const ks = (f.lugs || []).filter(k => lugares().some(l => l.k === k)); return ks.length ? ks : [lugarBase()]; };
const lugarRinde = (r, k) => r.slots.reduce((a, d) => { const e = EX[d.alts[0]]; return a + d.sets * (!lugarEq(k).eq.length || Parecido.seCarga(e) || e.cal ? 1 : .6); }, 0);
function tempReparteLugares(f, opciones) { // opciones: [{ n, por: { lugar: rutina } }]
  const ks = lugaresDe(f), va = opciones.map(o => f.lug?.[o.n] && ks.includes(f.lug[o.n]) ? f.lug[o.n] : [...ks].sort((a, b) => lugarRinde(o.por[b], b) - lugarRinde(o.por[a], a))[0]);
  if (opciones.length >= ks.length) ks.filter(k => !va.includes(k)).forEach(k => {
    const i = va.map((_, i) => i).filter(i => !f.lug?.[opciones[i].n] && va.filter(x => x === va[i]).length > 1).sort((a, b) => (lugarRinde(opciones[a].por[va[a]], va[a]) - lugarRinde(opciones[a].por[k], k)) - (lugarRinde(opciones[b].por[va[b]], va[b]) - lugarRinde(opciones[b].por[k], k)))[0];
    if (i != null) va[i] = k;
  });
  return va;
}
// cuántos días arma la app: en el formulario salen de los días por semana menos las rutinas propias
const tempDiasApp = f => f.n == null || !f.mias && !f.modo ? f.ds?.length || f.dias : f.form ? (f.modo === 'yo' ? 0 : f.modo === 'mix' ? Math.max(0, f.n - f.mias.length) : f.n) : f.ds?.length || f.dias;
function tempArmar(f) {
  const conCardio = f.cardio || 0, min = f.min && Math.max(TIEMPO_MIN, f.min - conCardio), dias = Math.min(6, tempDiasApp(f)); // el cardio cabe en el tiempo que puso la persona
  if (!dias) return { rutinas: [], semana: {} };
  const sirven = k => Object.fromEntries(Object.entries(EX).filter(([, e]) => !e.cardio && lugarOk(k, e) && (!lugarEq(k).eq.length || e.b || !e.dif)));
  const hechos = {}, armar = cat => ArmarRutina.armar({ dias, minutos: min || SIN_TOPE, objetivo: f.obj === 'mantener' ? 'forma' : f.obj, series: tempSeries(f)[0], ...(f.foco?.length ? {} : { tope: tempSeries(f)[1] }), foco: f.foco || [], ondula: f.obj === 'fuerza', ...(f.modo === 'mix' ? { ya: tempPlan(tempMias(f)) } : {}), ...armarRitmo() },
    { ...cat, META: tempMetas(f) }), en = k => hechos[k] ??= armar({ EX: sirven(k) });
  // el reparto de los días no depende del lugar: de cada lugar se toma la rutina que se hace ahí
  const nuevo = !f.rut || f.form && f.otraN, ks = lugaresDe(f), p = en(nuevo ? ks[0] : lugarBase());
  const van = nuevo ? tempReparteLugares(f, p.rutinas.map((r, i) => ({ n: r.n, por: Object.fromEntries(ks.map(k => [k, en(k).rutinas[i] || r])) }))) : p.rutinas.map((r, i) => tempLugar(f, r, i));
  // con más de un lugar la semana se arma junta: cada rutina con el equipo del suyo y las series sumadas entre todas. Por separado, un
  // músculo podía quedar corto en las dos (auditoría 2026-12-31)
  if (nuevo && new Set(van).size > 1) { const cats = Object.fromEntries([...new Set(van)].map(k => [k, sirven(k)])), q = armar({ EX: Object.assign({}, ...Object.values(cats)), por: van.map(k => cats[k]) }); return cierra(q, i => q.rutinas[i]); }
  return cierra(p, (i, k) => en(k).rutinas[i]);
  function cierra(p, de) {
    return { ...p, rutinas: p.rutinas.map((r, i) => {
      const k = van[i], x = de(i, k) || r, slots = x.slots.map(d => k !== 'gym' && lugarEq(k).eq.length && sinCarga(d.alts[0]) ? { ...d, liv: true } : { ...d });
      if (conCardio && slots.length) slots.push(cardioSlot(conCardio, k));
      return { ...r, slots, lug: k };
    }) };
  }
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
  if (slots.some(slotCardio)) { // el cardio no se toca: se acortan las series
    const pesas = slots.filter(d => !slotCardio(d)), fijo = rutMins(slots) - rutMins(pesas), q = tempAcortar(pesas, Math.max(1, max - fijo), plan);
    return slots.map(d => slotCardio(d) ? { ...d } : q.find(x => x.id === d.id)).filter(Boolean);
  }
  let xs = slots.map(d => ({ ...d }));
  const cubre = d => Math.min(...EX[d.alts[0]].p.map(m => (plan[m] || 0) / (META[m]?.[0] || PISO_SEM)));
  while (rutMins(xs) > max && xs.reduce((a, d) => a + d.sets, 0) > 1) {
    const con = xs.filter(d => d.sets > 1), d = (con.length ? con : xs).sort((a, b) => cubre(b) - cubre(a) || a.prio === b.prio && b.sets - a.sets || PRANK[a.prio] - PRANK[b.prio])[0];
    d.sets--; sumaMus(plan, EX[d.alts[0]], -1); xs = slots.map(o => xs.find(x => x.id === o.id)).filter(x => x?.sets > 0);
  }
  return xs;
}
// las rutinas propias que pasan del máximo: [{ r, slots, antes, dps }]
function tempLargas(max, sem) {
  if (!max) return [];
  const plan = tempPlan(tempRuts(sem));
  return [...new Set(tempRuts(sem))].filter(r => rutMins(r.slots) > max && r.slots.every(d => EX[d.alts[0]])).map(r => { const slots = tempAcortar(r.slots, max, plan); return { r, slots, antes: rutMins(r.slots), dps: rutMins(slots) }; });
}
const entreTxt = ns => { const a = Math.min(...ns), b = Math.max(...ns); return a === b ? `${a} min` : `entre ${a} y ${b} min`; };
function tempTiempoTxt(f) {
  if (f.modo === 'yo') {
    const a = tempColoca(f).asig, xs = tempLargas(f.min, a), ns = tempRuts(a).map(r => rutMins(r.slots)); if (!ns.length) return '';
    return xs.length ? `Acortamos ${lista(xs.map(x => `${esc(x.r.name)} (de ${x.antes} a ${x.dps} min)`))}. Las originales quedan guardadas.` : `Tus rutinas duran ${entreTxt(ns)}.${f.min ? ' Ya caben.' : ''}`;
  }
  if (!tempDiasApp(f)) return '';
  const p = tempArmar(f); if (!p.rutinas.some(r => r.slots.length)) return '';
  const txt = `${f.modo === 'mix' ? 'Las sesiones que arma la app' : 'Tus sesiones'} durarían ${entreTxt(p.rutinas.filter(r => r.slots.length).map(minsArmado))}.`; if (!f.min || f.modo === 'mix') return txt;
  const libre = tempArmar({ ...f, min: 0 }), bajo = Object.keys(META).filter(m => (p.semana[m] || 0) < Math.min(PISO_SEM, libre.semana[m] || 0));
  return bajo.length ? `${txt} <b class="ad-falta">Es poco tiempo: ${esc(lista(bajo.map(m => MUS[m].toLowerCase())))} ${bajo.length > 1 ? 'quedan' : 'queda'} con menos de ${PISO_SEM} series por semana. Suma minutos o días.</b>` : txt;
}

// ---------- Descargas ----------
const tempDescargas = t => tempSemanas(t).filter(x => x.tipo === 'suave');
function descHtml(t, a, p = '') {
  const cada = descCada(t), xs = tempDescargas(t).filter(x => x.l >= lunesHoy());
  const txt = cada ? (xs.length ? '' : 'En este plan ya no alcanza a caer ninguna. Elige un número más chico si la quieres.')
    : t.nivel === 'principiante' ? 'Con menos de un año entrenando casi no hace falta. Si la necesitas, la pides en «¿Cambió tu semana?».' : 'La pides cuando la necesites, en «¿Cambió tu semana?».';
  return `<p class="small muted">Una semana más liviana para recuperarte: cerca de la mitad de las series, con el mismo peso. ¿Cada cuántas semanas la quieres?</p>
    <div class="fil-chips">${DESCARGA_CADA.map(n => filChip(a, p + n, n ? `Cada ${n}` : 'Sin fecha fija', cada === n)).join('')}</div>
    ${txt ? `<p class="small muted">${txt}</p>` : `<div class="desc-fs">${xs.slice(0, 13).map(x => `<span><i class="tsem" aria-hidden="true"></i>${rangoSem(x.l)}</span>`).join('')}</div>`}`;
}
const fechaCorta = l => { const f = numDia(l); return `${f.getDate()} ${MESES_C[f.getMonth()]}`; };
const rangoSem = l => { const a = numDia(l), b = numDia(l + 6); return `${a.getDate()}${a.getMonth() === b.getMonth() ? '' : ` ${MESES_C[a.getMonth()]}`} al ${b.getDate()} ${MESES_C[b.getMonth()]}`; };

// ---------- Quién arma las rutinas ----------
// La app, la persona o entre los dos (Francois 2026-12-29: «lo más personalizado posible»). Con todo se puede cambiar después.
const TEMP_MODOS = {
  app: ['La app', 'Te arma la semana. Después cambias lo que quieras.'],
  yo: ['Yo', 'Usas tus rutinas o creas nuevas. La app te aconseja.'],
  mix: ['Entre los dos', 'Pones tus rutinas y la app completa lo que falta.'],
};
// las propias que entran al plan: en el formulario, las marcadas; en un plan andando, las que no armó la app
const tempMias = f => f.form ? f.mias.map(id => RUT.find(r => r.id === id && !interna(r) && r.slots.length)).filter(Boolean) : tempRuts().filter(r => !(f.rut || []).includes(r.id));
const DIAS_MAX = 6;
// series directas por músculo de una rutina: con eso se ve si dos trabajan lo mismo
const musDirectos = slots => { const t = {}; slots.forEach(d => { if (!d.recup) EX[d.alts[0]]?.p.forEach(m => t[m] = (t[m] || 0) + d.sets); }); return t; };
// Dónde va cada rutina en la semana, una por día (reparto.js). asig: 7 listas de ids propios; app: { día: número en p.rutinas }
function tempColoca(f) {
  const p = tempArmar(f), mias = f.modo === 'app' ? [] : tempMias(f), app = p.rutinas.map((r, k) => ({ k, r })).filter(x => x.r.slots.length), asig = Array.from({ length: 7 }, () => []), deApp = {};
  // las mismas rutinas de siempre y los mismos días: quedan donde la persona las tenía
  const ya = [0, 1, 2, 3, 4, 5, 6].map(d => semIds(d)), conAlgo = ya.filter(l => l.length);
  if (f.modo === 'yo' && conAlgo.length === f.n && conAlgo.every(l => l.length === 1) && [...new Set(conAlgo.flat())].sort().join() === mias.map(r => r.id).sort().join()) return { p, asig: ya, app: {}, deja: [] };
  const n = f.modo === 'yo' && mias.length ? Math.max(f.n, 1) : mias.length, propias = f.modo === 'yo' ? Array.from({ length: n }, (_, i) => mias[i % mias.length]).slice(0, f.n) : mias;
  const xs = [...propias.filter(Boolean).map(r => ({ id: r.id, mus: musDirectos(r.slots) })), ...app.map(x => ({ k: x.k, mus: musDirectos(x.r.slots) }))].slice(0, DIAS_MAX), dias = TEMP_DIAS[xs.length] || [];
  Reparto.ordenar(xs, dias, { ciclo: true }).forEach((d, i) => { if (d == null) return; if (xs[i].id) asig[d].push(xs[i].id); else deApp[d] = xs[i].k; });
  return { p, asig, app: deApp };
}
function tempAsignaNueva(id) { const f = S.tempF; if (!f || !RUT.some(r => r.id === id && r.slots.length) || f.mias.includes(id) || f.mias.length >= DIAS_MAX) return; f.mias = [...f.mias, id]; f.n = Math.max(f.n, f.mias.length); }
// Se marcan las rutinas y la app las reparte. Antes se pedían los días de cada una (Francois 2026-12-30: cada semana cambia)
function tempMiasHtml(f) {
  const todas = RUT.filter(r => !interna(r) && r.slots.length && !(f.edita && (S.temporada?.rut || []).includes(r.id))), va = r => f.mias.includes(r.id), ver = f.todas || !todas.some(va) || todas.length <= 6 ? todas : todas.filter(va), mas = todas.length - ver.length;
  return `<section class="temp-q"><h2>${todas.length ? '¿Cuáles quieres hacer?' : 'Tus rutinas'}</h2>
    ${todas.length ? '' : '<p class="small muted">Todavía no tienes rutinas. Crea la primera y vuelves aquí.</p>'}
    ${ver.map(r => `<button class="lug-e temp-mia${va(r) ? ' on' : ''}" data-a="tempMia" data-v="${r.id}" aria-pressed="${va(r)}"><i class="marca" aria-hidden="true">${va(r) ? '✓' : ''}</i><span><b>${esc(r.name)}</b><small>${plural(r.slots.length, 'ejercicio', 'ejercicios')} · ~${rutMins(r.slots)}&nbsp;min</small></span></button>`).join('')}
    ${mas ? `<button class="btn ghost block" data-a="tempPon" data-v="todas:1">Ver ${mas > 1 ? `mis otras ${mas} rutinas` : 'mi otra rutina'}</button>` : ''}
    <button class="btn block" data-a="tempRutNueva">${todas.length ? 'Crear otra rutina' : 'Crear mi primera rutina'}</button></section>`;
}
// La semana como queda: [{ d, n, slots, app }], con lo que pone la persona y lo que arma la app
function tempSemanaDe(f) {
  const { p, asig, app } = tempColoca(f);
  return [0, 1, 2, 3, 4, 5, 6].flatMap(d => [...asig[d].map(id => { const r = RUT.find(x => x.id === id); return { d, n: r.name, slots: r.slots, lug: rutLugarDe(r) }; }), ...(app[d] != null ? [{ d, n: p.rutinas[app[d]].n, slots: p.rutinas[app[d]].slots, lug: p.rutinas[app[d]].lug, app: true, k: app[d] }] : [])]);
}
const semanaEn7 = xs => Array.from({ length: 7 }, (_, d) => xs.filter(x => x.d === d));
function tempSemanaHtml(f, xs) {
  // al cambiar un plan, las que ya tiene conservan su nombre; al crearlo se les puede poner uno aquí mismo
  const ya = f.edita ? tempReusa(tempColoca({ ...f, otraN: true }).p, S.temporada).de : {}, nom = x => !x.app ? x.n : ya[x.k] ? nomQueda(ya[x.k], x.n) : nomLimpio(f.noms?.[x.n]) || x.n;
  return xs.map((x, i) => { const on = f.ver === i, mins = x.app ? minsArmado(x) : rutMins(x.slots);
    return `<div class="temp-dia"><button class="base-go" data-a="tempPon" data-v="ver:${i}" aria-expanded="${on}"><b class="temp-d">${SEM_L[x.d].slice(0, 3)}</b><span style="min-width:0"><b>${esc(nom(x))}</b><span class="rut-meta small muted"><span>${plural(x.slots.length, 'ejercicio', 'ejercicios')}</span><span>~${mins}&nbsp;min</span>${f.modo === 'mix' ? `<span>${x.app ? 'De la app' : 'Tuya'}</span>` : ''}</span></span><span class="base-fl" aria-hidden="true">›</span></button>
      ${x.app && lugaresDe(f).length > 1 ? lugBtn(`nva:${x.n}`, x.lug, x.n) : ''}
      ${on && x.app && !f.edita ? `<div class="nom-arm"><label class="small muted" for="nvaNom">Nombre de la rutina</label>${nomCampo('nvaNom', `nvaNom:${esc(x.n)}`, f.noms?.[x.n] ?? x.n, x.n)}</div>` : ''}${on ? `<ol class="rut-exs">${x.slots.map(d => `<li><span>${esc(EX[d.alts[0]]?.n || d.name)}</span><span class="small muted nw">${dosisTxt(d)}</span></li>`).join('')}</ol>` : ''}</div>`; }).join('');
}
// por qué todavía no se puede crear
const tempFalta = (f, xs) => f.modo !== 'app' && !tempMias(f).length ? (f.modo === 'mix' ? 'Marca al menos una rutina tuya, o elige que la arme la app.' : 'Marca al menos una rutina.') : f.modo !== 'app' && tempMias(f).length > f.n ? `Marcaste ${tempMias(f).length} rutinas para ${plural(f.n, 'día', 'días')}. Suma días o quita alguna.` : !xs.length ? 'No alcanza para armar una rutina. Suma minutos o equipo.' : '';

// El mismo dibujo al crear el plan y en «Tu plan»: una fila para todas y una por rutina
const lugBtn = (v, k, n) => { const l = k && lugarDe(k); return `<button class="lug-b" data-a="lugAbrir" data-v="${esc(v)}" aria-haspopup="dialog" aria-label="${esc(n)}: ${l ? l.n : 'varios lugares'}. Cambiar">${l ? `<svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg>` : ''}<b>${l ? l.n : 'Varios'}</b><span class="fold-chev" aria-hidden="true">›</span></button>`; };
const lugFila = (n, sub, btn) => `<div class="temp-lug"><span><b>${esc(n)}</b>${sub ? `<small class="muted">${sub}</small>` : ''}</span>${btn}</div>`;
const enUno = ks => new Set(ks).size === 1 ? ks[0] : null;
// Todo a la vista y con un toque: se marcan uno o varios lugares y lo que hay en cada uno (Francois 2026-12-30: «tiene que ser más
// fácil, no puede ser tan rígido»). Qué rutina va en cuál lo propone la app y se cambia en «Así queda tu semana».
function tempLugaresHtml(f) {
  const ks = lugaresDe(f);
  return `<p class="small muted">Puedes elegir más de uno.</p>${lugares().map(l => { const on = ks.includes(l.k), todo = !lugarEq(l.k).eq.length, abre = on && (!todo || S.lugEd === l.k);
    return `<div class="lug-f${on ? ' on' : ''}"><div class="lug-c"><button class="lug-e" data-a="tempPon" data-v="lugar:${l.k}" aria-pressed="${on}"><i class="marca" aria-hidden="true">${on ? '✓' : ''}</i><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><span><b>${esc(l.n)}</b>${abre ? '' : `<small>${lugarTxt(l.k)}</small>`}</span></button>${on && todo ? `<button class="sec-link small" data-a="lugEditar" data-v="${l.k}" aria-expanded="${abre}" aria-label="Cambiar el equipo de ${esc(l.n)}">${abre ? 'Cerrar' : 'Equipo'}</button>` : ''}</div>${abre ? lugEquipoHtml(l) : ''}</div>`; }).join('')}
    ${lugNuevoHtml()}`;
}
// Solo cuántos días: cuáles son cambia cada semana (Francois 2026-12-30). La app los reparte con descanso y después se mueven
const tempCuantos = f => `<section class="temp-q"><h2>¿Cuántos días por semana?</h2><div class="cuantos" role="group" aria-label="Días por semana">${[2, 3, 4, 5, 6].map(n => `<button class="fil-chip${f.n === n ? ' on' : ''}" data-a="tempPon" data-v="n:${n}" aria-pressed="${f.n === n}" aria-label="${n} días">${n}</button>`).join('')}</div><p class="small muted">Un entrenamiento por día. Lo cambias cuando quieras.</p></section>`;
function tempNueva() {
  const f = S.tempF, chip = (c, v, n, sub) => filChip('tempPon', `${c}:${v}`, n, String(f[c]) === String(v), sub), ruts = tempRuts().length, pausa = diasSinEntrenar(), edita = f.edita, act = tempActual()?.n || 1;
  const q = (t, cont, ayuda = '') => `<section class="temp-q"><h2>${t}</h2><div class="fil-chips">${cont}</div>${ayuda ? `<p class="small muted">${ayuda}</p>` : ''}</section>`;
  const [lo, hi] = tempSeries(f), l = edita ? numClave(S.temporada.inicio) : lunesHoy(), t = { ...f, inicio: claveDia(l) }, app = f.modo !== 'yo';
  const largo = f.sem <= 12 ? '' : f.nivel === 'principiante' ? ' Si estás empezando, te conviene hacer 3 meses y renovar.' : ' Es un marco: lo puedes cambiar cuando quieras.';
  const xs = tempSemanaDe(f), falta = tempFalta(f, xs);
  const cubre = f.modo === 'mix' && f.n > f.mias.length && !falta && !xs.some(x => x.app);
  const foco = app ? `<section class="temp-q"><h2>¿Quieres priorizar algo?</h2><p class="small muted">Opcional, hasta 2. Suman series; con poco tiempo, salen de los demás músculos.</p><div class="fil-chips">${FOCO_GRUPOS.map(g => filChip('tempPon', `foco:${g.n}`, g.n, f.foco.includes(g.n))).join('')}</div></section>` : '';
  const nombre = `<section class="temp-q"><h2><label for="planNom">Nombre de tu plan</label></h2>${nomCampo('planNom', 'planNom', f.nom || '', 'Ej.: Verano fuerte')}<p class="small muted">Opcional. Lo cambias cuando quieras.</p></section>`;
  return `${edita ? nombre : ''}${q('¿Qué buscas?', Object.entries(TEMP_OBJ).map(([k, x]) => chip('obj', k, x[0])).join(''), TEMP_OBJ[f.obj][1])}
    ${q('¿Hace cuánto entrenas?', Object.entries(TEMP_NIVEL).map(([k, n]) => chip('nivel', k, n)).join(''))}
    ${edita ? '' : `<section class="temp-q"><h2>¿Quién arma tus rutinas?</h2>${Object.entries(TEMP_MODOS).map(([k, [n, d]]) => `<button class="lug-e sem-op${f.modo === k ? ' on' : ''}" data-a="tempPon" data-v="modo:${k}" aria-pressed="${f.modo === k}"><span><b>${n}</b><small>${d}</small></span>${f.modo === k ? '<span class="lug-ok" aria-hidden="true">✓</span>' : ''}</button>`).join('')}</section>
`}
    ${app || f.mias.length ? tempCuantos(f) : ''}
    ${f.modo === 'app' ? '' : tempMiasHtml(f)}
    ${app && !edita ? `<section class="temp-q"><h2>¿Dónde entrenas?</h2>${tempLugaresHtml(f)}</section>` : ''}
    ${foco}
    ${edita && !app ? '' : `<section class="temp-q"><h2>¿Cuánto tiempo tienes por sesión?</h2>${tiempoHtml(f.min, 'tempPon', 'min:')}<p class="small muted" aria-live="polite">${tempTiempoTxt(f)}</p></section>`}
    ${app ? q('¿Cardio al final?', CARDIO_PLAN.map(n => filChip('tempPon', `cardio:${n}`, n ? `${n} min` : 'No', (f.cardio || 0) === n)).join(''), f.cardio ? `Después de las pesas, en las rutinas que arma la app. Lo cambias por el que quieras.` : '') : ''}
    ${q('¿Cuánto dura el plan?', [[8, '2 meses'], [12, '3 meses', 'Recomendado'], [24, '6 meses'], [52, '1 año']].filter(([k]) => k >= act).map(([k, n, s]) => chip('sem', k, n, s)).join(''), `Termina el ${fechaTxt(numDia(l + 7 * f.sem - 1))}.${largo}`)}
    ${edita ? `${f.n === tempN() && !tempCambianMias(f) ? '' : `<div class="temp-res"><b>Así queda tu semana</b>${tempSemanaHtml(f, xs)}</div>`}${tempEditaTxt(f)}` : `<section class="temp-q"><h2>Semanas de descarga</h2>${descHtml(t, 'tempPon', 'desc:')}</section>
    <div class="temp-res"><b>Así queda tu semana</b>${tempSemanaHtml(f, xs)}${cubre ? '<p class="small muted">Tus rutinas ya cubren lo que necesitas: la app no agrega nada.</p>' : ''}
      ${xs.length ? '<p class="small muted">Toca una para verla o cambiarle el nombre. Después puedes moverla, editarla o quitarla.</p>' : ''}</div>
    ${f.modo === 'app' ? '' : consejosHtml(consejos(semanaEn7(xs), { ...f, min: 0 }), 'form')}
    <div class="temp-res"><b>Así queda tu plan</b>${tempRuta(t)}<ul class="small">
      <li>${app ? `Tu meta parte en ${lo} series por músculo a la semana${f.obj === 'mantener' ? '' : ` y puede subir hasta ${hi}`}.` : 'Tus rutinas y tus metas siguen igual.'}</li>
      ${pausa >= PAUSA_DIAS ? `<li>Llevas ${pausa} días sin entrenar: partes con dos semanas de vuelta.</li>` : ''}
      ${f.modo === 'app' && ruts ? '<li>Tus rutinas de ahora quedan guardadas. Si terminas el plan, puedes volver a tu semana anterior.</li>' : ''}</ul></div>
    ${nombre}`}
    ${falta ? `<p class="small ad-falta" role="status">${falta}</p>` : ''}
    <button class="btn primary block" data-a="${edita ? 'tempGuardaCambios' : 'tempCrear'}"${falta ? ' disabled' : ''}>${edita ? 'Guardar cambios' : 'Empezar mi plan'}</button>
    ${fuentesHtml(TEMP_OBJ[f.obj][2].concat('evans2019', 'nippard_series', 'nippard_descarga', 'rogerson2024', 'rauch2020', 'bazvalle2019'))}`;
}

// ---------- Cambiar el plan sin perder lo que la persona tocó ----------
// Cómo dejó la app cada rutina que armó: si ya no calza, la persona la cambió y no se rehace
const tempHuella = r => r.slots.map(d => [d.alts.join('/'), d.sets, d.reps.join('-'), ...(d.min ? [d.min] : [])].join(':')).join('|');
const tempTocada = id => { const r = RUT.find(x => x.id === id), h = S.temporada?.hue?.[id]; return !!r && h != null && h !== tempHuella(r); };
const tempHuellas = (ids, antes = {}) => Object.fromEntries(ids.map(id => { const r = RUT.find(x => x.id === id); return [id, antes[id] ?? (r ? tempHuella(r) : '')]; }));
// Rehace las que la app armó y nadie tocó. Las tocadas se quedan. Para cambiar de lugar está tempMover
function tempRearmar(t) {
  const p = tempArmar(t), tocadas = Object.fromEntries((t.rut || []).filter(tempTocada).map(id => [id, t.hue[id]]));
  (t.rut || []).forEach((id, i) => {
    const k = RUT.findIndex(r => r.id === id), r = p.rutinas[(t.k || [])[i] ?? i]; if (k < 0 || enCurso(k) || id in tocadas || !r?.slots.length) return;
    ponerSlots(RUT[k], slotsDe(r)); if (t.de) t.de = { ...t.de, [id]: r.lug };
  });
  return tocadas;
}
// cuántos días tiene hoy la semana de siempre
const tempN = () => Math.max(1, [0, 1, 2, 3, 4, 5, 6].filter(d => semIds(d).length).length);
const tempPropias = () => [...new Set(tempRuts().filter(r => !(S.temporada?.rut || []).includes(r.id)).map(r => r.id))];
const tempCambianMias = f => f.modo !== 'app' && [...f.mias].sort().join() !== tempPropias().sort().join();
function tempEditaTxt(f) {
  const t = S.temporada, noms = ids => lista(ids.map(id => esc(sinPlan(RUT.find(r => r.id === id).name)))), hay = (t.rut || []).filter(id => RUT.some(r => r.id === id)), otra = f.n !== tempN() || tempCambianMias(f);
  const si = tempCambia(f) || otra && hay.length ? hay.filter(id => !tempTocada(id)) : [], no = hay.filter(id => tempTocada(id));
  return `<div class="temp-res"><b>Qué cambia</b><ul class="small">${otra ? `<li>Tu semana pasa de ${tempN()} a ${plural(f.n, 'día', 'días')}.</li>` : ''}${si.length ? `<li>La app ajusta ${noms(si)}.</li>` : ''}${no.length ? `<li>${noms(no)} ${no.length > 1 ? 'conservan' : 'conserva'} lo que tú cambiaste.</li>` : ''}<li>${hay.length && !si.length ? 'Tus rutinas no cambian. ' : ''}Sigues en la semana ${tempActual()?.n || 1} (${rangoSem(lunesHoy())}), con tu avance.</li></ul></div>`;
}
const tempCambia = f => { const t = S.temporada; return ['obj', 'nivel', 'min'].some(k => f[k] !== t[k]) || (f.cardio || 0) !== (t.cardio || 0) || (f.foco || []).join() !== (t.foco || []).join(); };
// Para deshacer: rutinas, plan y metas como estaban
function tempCopia() {
  const ruts = RUT.filter(r => !interna(r)).map(r => [r.id, r.name, JSON.stringify(r.slots)]), t = S.temporada, metas = metasPropias(), sem = semNorm(S.semana), lug = S.rutLugar, adapta = S.adapta || null;
  return () => {
    // las que nacieron con el cambio se van; las demás vuelven a como estaban
    RUT.filter(r => !interna(r) && !ruts.some(([id]) => id === r.id) && !enCurso(RUT.indexOf(r))).forEach(r => quitarRutina(RUT.indexOf(r)));
    ruts.forEach(([id, n, s]) => { const k = RUT.findIndex(r => r.id === id); if (k >= 0 && !enCurso(k)) { const x = JSON.parse(s); RUT[k].name = n; RUT[k].slots.splice(0, RUT[k].slots.length, ...x); } });
    META = metasDe(metas); Object.assign(S, { temporada: t, semana: sem, rutLugar: lug, adapta }); enCola(() => DB.ajustes.guardar({ temporada: t, metas, semana: sem, rutLugar: lug || {}, adapta })); useDay(S.rut); rehacerPend(); guardarTodo(); render();
  };
}
// Cambió cuántos días entrena, o qué rutinas propias usa: la app arma las que faltan, reutiliza las suyas del mismo tipo (con su
// avance y lo que la persona les cambió) y guarda aparte las que ya no van, por si después vuelve a ese número
const APP_NOMBRE = /^(Cuerpo completo|Torso|Pierna|Empuje|Tirón)( [A-F])?( \d+)?( · plan( \d+)?)?$/, tipoNombre = n => n.match(APP_NOMBRE)?.[1] || n;
// Qué rutina de la persona ocupa cada una de las que arma la app: { número: id }, y las que sobran. Una que renombró se reconoce
// por cómo se llamaba (orig)
const nomApp = (id, t) => t.orig?.[id] || RUT.find(r => r.id === id).name;
const nomQueda = (id, n, t = S.temporada) => { const r = RUT.find(r => r.id === id); return t.orig?.[id] || !APP_NOMBRE.test(r.name) ? r.name : n; };
function tempReusa(p, t) {
  const libres = [...(t.rut || []), ...(t.fuera || [])].filter(id => RUT.some(r => r.id === id)), de = {};
  p.rutinas.forEach((r, i) => {
    if (!r.slots.length) return;
    const cand = libres.filter(id => tipoNombre(nomApp(id, t)) === tipoNombre(r.n)), id = cand.find(id => sinPlan(nomApp(id, t)) === r.n) || cand[0];
    if (id) { libres.splice(libres.indexOf(id), 1); de[i] = id; }
  });
  return { de, libres };
}
function tempCambiarDias(f, t) {
  const tocadas = Object.fromEntries((t.rut || []).filter(tempTocada).map(id => [id, t.hue[id]])), { p, asig, app } = tempColoca({ ...f, otraN: true });
  const { de: ya, libres } = tempReusa(p, t), sufijo = (t.rut || []).filter(id => RUT.some(r => r.id === id)).map(id => nomApp(id, t).match(/ · plan( \d+)?$/)?.[0]).find(Boolean) || '', orig = { ...(t.orig || {}) }, idDe = {}, rut = [], k = [], de = { ...(t.de || {}) }, lug = { ...(S.rutLugar || {}) };
  p.rutinas.forEach((r, i) => {
    if (!r.slots.length) return;
    const mia = id => RUT.find(x => x.id === id), id = ya[i];
    let suyo = id, toca = true;
    if (id) { const x = mia(id); if (id in tocadas || enCurso(RUT.indexOf(x))) toca = false; else ponerSlots(x, slotsDe(r)); if (orig[id]) orig[id] = r.n + sufijo; else if (APP_NOMBRE.test(x.name)) x.name = r.n + sufijo; }
    else [suyo] = guardarRutinas([r], true);
    if (toca) { de[suyo] = r.lug; if (r.lug === lugarBase()) delete lug[suyo]; else lug[suyo] = r.lug; }
    idDe[i] = suyo; rut.push(suyo); k.push(i);
  });
  Object.entries(app).forEach(([d, i]) => { if (idDe[i]) asig[d].push(idDe[i]); });
  S.semana = asig; S.rutLugar = lug;
  Object.assign(t, { ds: Object.keys(app).map(Number), n: f.n, fuera: libres, de, orig }); if (rut.length || t.rut) Object.assign(t, { rut, k, hue: tempHuellas(rut, tocadas) }); delete t.guar; delete t.antes;
  return { semana: asig, rutLugar: lug };
}
// Las semanas que parten a la mitad: los días que ya pasaron no son faltas y lo que queda se reparte, uno por día (reparto.js)
const musDeDia = l => { const t = {}, a = ACTIV.dias.get(l); if (a?.ex) HISTORIA.forEach(x => { if (!x.drop_de && EX[x.ejercicio_id] && !esCardio(x.ejercicio_id) && diaNum(new Date(x.hecha_en)) === l) EX[x.ejercicio_id].p.forEach(m => t[m] = (t[m] || 0) + 1); }); return t; };
const semPrevias = () => { const l = lunesHoy(), hoy = hoyDia(), t = {}; for (let d = hoy; d >= hoy - 2; d--) { const m = musDeDia(l + d); if (Object.keys(m).length) t[d] = m; } return t; };
function tempPartir(n) {
  const l = lunesHoy(), hoy = hoyDia(), ya = ACTIV.dias.has(diaNum(new Date())) || enCursoAhora(), desde = ya ? hoy + 1 : hoy, dias = [0, 1, 2, 3, 4, 5, 6].filter(d => d >= desde), hechos = [0, 1, 2, 3, 4, 5, 6].filter(d => d <= hoy && ACTIV.dias.has(l + d)).length;
  const van = [0, 1, 2, 3, 4, 5, 6].filter(d => semIds(d).length);
  if (!hechos && van.every(d => d >= desde)) return null; // cabe entera, tal como quedó
  const m = Reparto.cuantosQuedan(n, hechos, dias.length), rs = van.map(d => ({ id: semIds(d)[0], d, mus: musDirectos(RUT.find(r => r.id === semIds(d)[0]).slots) }));
  // se eligen los días que mejor separan los mismos músculos, con las primeras rutinas del plan
  const mapa = Array.from({ length: 7 }, () => []); let mejor = null;
  if (m) { const combos = []; const junta = (i, xs) => { if (xs.length === m) { combos.push(xs); return; } if (i < dias.length) { junta(i + 1, [...xs, dias[i]]); junta(i + 1, xs); } }; junta(0, []);
    // repartidos: que el hueco más chico entre dos entrenamientos sea el más grande posible
    const hueco = xs => Math.min(9, ...xs.slice(1).map((d, i) => d - xs[i])); mejor = combos.sort((a, b) => hueco(b) - hueco(a) || a[0] - b[0] || a.at(-1) - b.at(-1))[0];
    Reparto.ordenar(rs, mejor, { previas: semPrevias(), hoy: desde }).forEach((d, i) => { if (d != null) mapa[d].push(rs[i].id); }); }
  return { l: claveDia(l), dias: mejor || [], min: S.temporada?.min || 0, mapa, parte: desde };
}

// ---------- Consejos ----------
// Avisan con su fuente y nunca bloquean: la persona decide (Francois 2026-12-29: «si está haciendo algo mal, que la app le dé un
// aviso o un consejo»). dias: 7 listas de { n | name, slots }. Dos días seguidos no se avisa: dieron lo mismo (Yang 2018).
const TOPE_DIA = 11; // series de un músculo en un día: sobre unas 11 ya no se nota una mejora clara (Remmert 2025)
// foco: zonas que pidió priorizar; esas pueden pasar del rango. De los rangos altos cuentan solo las series directas: las de apoyo
// también suman, pero avisar por ellas sería exagerado (y contradiría lo que arma la app). Es criterio.
function consejos(dias, { nivel, obj, min, foco = [] }) {
  const suma = rs => tempPlan(rs), directas = rs => { const t = {}; rs.forEach(r => r.slots.forEach(d => { if (!d.recup) EX[d.alts[0]]?.p.forEach(m => t[m] = (t[m] || 0) + d.sets); })); return t; }, dir = directas(dias.flat());
  const pedidos = new Set(FOCO_GRUPOS.filter(g => foco.includes(g.n)).flatMap(g => g.m)), plan = suma(dias.flat()), out = [], nom = ms => lista(ms.map(m => MUS[m].toLowerCase())), n = v => fmt(Math.round(v * 2) / 2);
  if (!dias.flat().length) return out;
  const poco = Object.keys(META).filter(m => (plan[m] || 0) < PISO_SEM);
  if (poco.length) out.push({ k: 'falta', ms: poco, t: `Poco trabajo de ${nom(poco)}`, d: `${poco.length > 1 ? 'Tienen' : 'Tiene'} menos de ${PISO_SEM} series a la semana, el mínimo recomendado para crecer.`, f: 'iversen2021' });
  dias.forEach((rs, d) => { const x = directas(rs), ms = Object.keys(x).filter(m => x[m] > TOPE_DIA); if (!ms.length) return;
    const ya = out.find(c => c.k === 'dia' && c.ms.join() === ms.join()); if (ya) { ya.dias.push(d); ya.t = `${mayus(lista(ya.dias.map(y => SEM_L[y].toLowerCase())))}: mucho de ${nom(ms)}`; return; } // la misma rutina en dos días es un solo consejo
    out.push({ k: 'dia', ms, dia: d, dias: [d], t: `${SEM_L[d]}: mucho de ${nom(ms)}`, d: `Son ${lista(ms.map(m => n(x[m])))} series. Sobre unas ${TOPE_DIA} en un mismo día casi no suman más: puedes pasar algunas a otro día.`, f: 'remmert2025' }); });
  if (SERIES_NIVEL[nivel]) { const tope = m => Math.max(SERIES_NIVEL[nivel][1], META[m]?.[1] || 0), ms = Object.keys(dir).filter(m => META[m] && !pedidos.has(m) && dir[m] > tope(m)); if (ms.length) out.push({ k: 'tope', ms, t: `Muchas series de ${nom(ms)}`, d: `${lista(ms.map(m => `${n(dir[m])}`))} a la semana. Para tu experiencia bastan ${lista([...new Set(ms.map(tope))].map(x => `hasta ${x}`))}: más cansa y suma poco.`, f: 'nippard_series' }); }
  if (obj === 'fuerza' && !dias.flat().some(r => r.slots.some(d => EX[d.alts[0]]?.comp && d.reps[1] <= 8))) out.push({ k: 'fuerza', ms: [], t: 'Ningún ejercicio pesado', d: 'Para ganar fuerza conviene hacer los ejercicios grandes con más peso, de 5 a 8 repeticiones.', f: 'acsm2026' });
  if (min) dias.forEach((rs, d) => { const m = rutMins(rs.flatMap(r => r.slots)); if (rs.length && m > min + 5) out.push({ k: 'min', ms: [], dia: d, t: `${SEM_L[d]} dura más que tu máximo`, d: `Son unos ${m} min y pusiste ${horasTxt(min)}. Quita series o pasa ejercicios a otro día.` }); });
  return out;
}
const consejoId = c => [c.k, c.dia ?? '', ...c.ms].join(':');
const consejosDelPlan = () => { const t = S.temporada; return t ? consejos([0, 1, 2, 3, 4, 5, 6].map(d => semIds(d).map(id => RUT.find(r => r.id === id))), t).filter(c => !(t.oculta || []).includes(consejoId(c)) && !(c.k === 'tope' && (t.modo || 'app') === 'app' && t.rut?.length && !t.rut.some(tempTocada))) : []; }; // si un músculo pasa de su rango en lo que armó la app es para que otro llegue a su mínimo: no se critica sola
const consejoIr = c => { const id = semIds(c.dia).find(id => { const x = tempPlan([RUT.find(r => r.id === id)]); return !c.ms.length || x[c.ms[0]]; }); return RUT.findIndex(r => r.id === id); };
// donde: 'form' (al crear el plan), 'plan' (Planificación) o 'ed' (Editar rutina)
function consejosHtml(cs, donde) {
  if (!cs.length) return '';
  const bs = c => { const x = []; const b = (a, v, t) => x.push(`<button class="btn" data-a="${a}" data-v="${v}">${t}</button>`);
    if (donde === 'form') { if (c.k === 'falta' && S.tempF.modo === 'yo') b('tempPon', 'modo:mix', 'Que la app complete'); }
    else if (donde === 'plan') { if (c.k === 'falta') b('consPon', c.ms.join(), 'Agregarlo'); if (c.k === 'fuerza') b('consFuerza', '', 'Ajustar repeticiones'); if (c.dia != null && consejoIr(c) >= 0) b('rutEdit', consejoIr(c), 'Editar la rutina'); }
    if (donde !== 'form' && S.temporada) x.push(`<button class="btn ghost" data-a="consNo" data-v="${consejoId(c)}">Lo quiero así</button>`);
    return x.length ? `<div class="temp-bs">${x.join('')}</div>` : ''; };
  // cerrados: se abren solo si la persona los toca (Francois 2026-12-30: abiertos eran «mucho ruido»)
  const on = S.consAb === donde;
  return `<section class="cons">${planFila('consAbrir', donde, cs.length > 1 ? `${cs.length} consejos` : '1 consejo', 'Opcionales: tú decides', on)}${!on ? '' : cs.map(c => `<div class="cons-1"><b>${c.t}</b><span class="small muted">${c.d}${c.f ? ` ${fuenteLink(c.f)}` : ''}</span>${bs(c)}</div>`).join('')}</section>`;
}
// Mientras edita: solo lo que tiene que ver con esa rutina. Sin día puesto, se mira sola
function consejosRutHtml(r) {
  if (!r?.slots.length || interna(r)) return '';
  const ds = semDiasDe(r.id), t = S.temporada, nivel = t?.nivel || S.guia?.experiencia, suyos = new Set(Object.keys(tempPlan([r])));
  const cs = ds.length ? consejos([0, 1, 2, 3, 4, 5, 6].map(d => semIds(d).map(id => RUT.find(x => x.id === id))), { nivel, obj: t?.obj, min: t?.min }) : consejos([[r], [], [], [], [], [], []], {}).filter(c => c.k === 'dia').map(c => ({ ...c, t: c.t.replace(/^Lunes: m/, 'M') }));
  return consejosHtml(cs.filter(c => !(t?.oculta || []).includes(consejoId(c))).filter(c => c.dia != null ? !ds.length || (c.dias || [c.dia]).some(d => ds.includes(d)) : c.k === 'tope' && c.ms.some(m => suyos.has(m))), 'ed');
}
// Agrega lo que falta: primero una serie más donde ya se trabaja y, si no hay, un ejercicio en la rutina más corta
function consejoAgregar(ms) {
  const hechos = [];
  ms.forEach(m => { for (let i = 0; i < 6 && (tempPlan()[m] || 0) < PISO_SEM; i++) {
    const libres = [...new Set(tempRuts())].filter(r => !enCurso(RUT.indexOf(r))), d = libres.flatMap(r => r.slots).filter(d => EX[d.alts[0]]?.p.includes(m) && d.sets < 4).sort((a, b) => a.sets - b.sets)[0];
    if (d) { d.sets++; continue; }
    const r = [...libres].sort((a, b) => rutMins(a.slots) - rutMins(b.slots))[0]; if (!r) return;
    const k = rutLugarDe(r), id = Object.keys(EX).filter(x => EX[x].p[0] === m && !EX[x].dif && !enSeg(x) && lugarOk(k, EX[x]) && !r.slots.some(d => d.alts.includes(x))).sort((x, y) => (EX[y].b ? 1 : 0) - (EX[x].b ? 1 : 0) || Parecido.seCarga(EX[y]) - Parecido.seCarga(EX[x]))[0]; if (!id) return;
    r.slots.push({ ...nuevoSlot(id), sets: 2, alts: [id, ...Parecido.guardar(EX, id, [EX[id].g]).filter(x => lugarOk(k, EX[x]))] }); hechos.push([id, r.name]);
  } });
  return hechos;
}
const fuentesHtml = ks => `<details class="small fte"><summary>¿De dónde sale?</summary>${[...new Set(ks)].map(fuenteLink).join('')}</details>`;

// ---------- Esta semana ----------
const flechaMini = '<span class="cump-mini-v" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg></span>';
// Una sola línea, en Rutinas, para todo lo que cambia una semana: antes había dos parecidas y no se
// sabía cuál tocar (2026-12-29)
function semanaLinea() {
  if (sinRutinas()) return '';
  if (hayVuelta()) return vueltaHtml();
  const T = SEM_TIPOS[semTipo()], salto = semTipo() === 'normal' && !adaptaHoy() && adaptaPuede() ? rutSaltadas().map(x => x.r.name) : [];
  // se dice qué haces y por qué, y se vuelve con un toque: «esta es una semana corta» no se entendía (Francois 2026-12-29)
  if (semTipo() !== 'normal' && !adaptaHoy()) return `<section class="inicio-seccion temp-aviso sem-lin"><b>${T.h}</b><span class="small muted">${T.p}</span>
    <div class="temp-bs"><button class="btn" data-a="semNormal">Hacer mi semana completa</button></div></section>`;
  if (!adaptaHoy() && !adaptaPuede()) return ''; // no queda nada por repartir
  const [a, t, sub] = adaptaHoy() ? ['adAbrir', ...adaptaTxt()]
    : salto.length ? ['adAbrir', `Te saltaste ${salto.length > 1 ? `${salto.length} rutinas` : esc(salto[0])}`, 'Reparte lo que falta en los días que puedas']
    : ['adAbrir', '¿Cambió tu semana?', 'Elige los días y el tiempo que tienes'];
  return `<section class="inicio-seccion temp-aviso sem-lin"><button class="temp-mini" data-a="${a}" aria-haspopup="dialog"><span><b>${t}</b><span class="small muted">${sub}</span></span>${flechaMini}</button></section>`;
}

// ---------- Ver el plan ----------
// El plan como un camino, contado con palabras: cada tramo dice qué semanas son, qué haces y cuándo. Reemplaza a los cuadritos
// con leyenda (Francois 2026-12-29: «no se entiende qué es cada bloque, ¿es una semana?»). Las semanas completas seguidas van juntas.
function tempTramos(t) {
  const ts = []; tempSemanas(t).forEach(x => { const u = ts.at(-1); if (u && x.tipo === 'normal' && u.tipo === 'normal') u.xs.push(x); else ts.push({ tipo: x.tipo, xs: [x] }); });
  return ts;
}
function tempRuta(t = S.temporada) {
  const ts = tempTramos(t), hoy = lunesHoy(), nuevo = t !== S.temporada, va = nuevo ? -1 : ts.findIndex(g => g.xs.some(x => x.l === hoy));
  const largo = ts.length > 6, // más tramos se abren con un botón
     ini = largo && !S.rutaTodo ? Math.min(Math.max(0, va), ts.length - 4) : 0, ver = largo && !S.rutaTodo ? ts.slice(ini, ini + 4) : ts;
  const fila = g => { const a = g.xs[0], z = g.xs.at(-1), n = g.xs.length, paso = !nuevo && z.l < hoy, hizo = g.xs.filter(x => ACTIV.sem.has(x.l)).length, aqui = ts.indexOf(g) === va;
    const nom = n > 1 ? `Semanas ${a.n} ${n === 2 ? 'y' : 'a'} ${z.n}` : `Semana ${a.n}`;
    const txt = paso ? (n > 1 ? `Entrenaste en ${hizo} de ${n}` : hizo ? 'Entrenaste' : 'Sin entrenar') : SEM_TIPOS[g.tipo].r;
    return `<li class="${g.tipo === 'normal' ? '' : 'otra'}${paso && hizo ? ' ya' : ''}${aqui ? ' aqui' : ''}"><b>${nom}${g.tipo === 'normal' ? '' : ` · ${SEM_TIPOS[g.tipo].n}`}</b><small>${n > 1 ? `${fechaCorta(a.l)} al ${fechaCorta(z.l + 6)}` : rangoSem(a.l)}</small><span>${txt}</span>${aqui ? `<em>${n > 1 ? `Esta semana: ${rangoSem(hoy)}` : 'Estás aquí'}</em>` : ''}${nuevo ? '' : `<button class="ruta-ir" data-a="planIr" data-v="${aqui ? hoy : a.l}" aria-label="Ver la semana ${aqui ? g.xs.find(x => x.l === hoy).n : a.n}"></button>`}</li>`; };
  const quedan = ini + ver.length < ts.length;
  return `<ol class="ruta">${ver.map(fila).join('')}<li class="fin"><b>${quedan ? `Hasta la semana ${t.sem}` : 'Fin del plan'}</b><small>${fechaCorta(tempFin(t))}</small></li></ol>
    ${largo ? `<button class="btn ghost block" data-a="tempRutaVer" aria-expanded="${!!S.rutaTodo}">${S.rutaTodo ? 'Ver menos' : `Ver las ${t.sem} semanas`}</button>` : ''}`;
}
// ---------- El plan dentro de Rutinas (Francois 2026-12-29: «que uno las vea ahí mismo y poder modificar ahí mismo») ----------
// La semana que se está mirando en la pizarra: con un plan se pasa a otras con las flechas; sin plan, siempre esta
const planLunes = () => S.planSem != null && tempActual() && tempSemanas().some(x => x.l === S.planSem) ? S.planSem : lunesHoy();
const planEsta = () => planLunes() === lunesHoy();
function planCabecera() {
  // las fechas mandan y el número acompaña: nadie sabe de memoria cuál es la semana 3 (Francois 2026-12-29)
  if (!tempActual()) return `<div class="pl-cab sola"><span><b>${rangoSem(lunesHoy())}</b><small class="muted">Esta semana</small></span></div>`;
  const xs = tempSemanas(), l = planLunes(), x = xs.find(x => x.l === l), i = xs.indexOf(x);
  const ir = (k, t, n) => `<button class="pl-ir" data-a="planSem" data-v="${xs[k]?.l ?? ''}" aria-label="${n}"${xs[k] ? '' : ' disabled'}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="${t}"/></svg></button>`;
  const esta = l === lunesHoy(), tipo = x.tipo === 'normal' ? '' : `<b class="pl-tipo">${SEM_TIPOS[x.tipo].n}</b>`;
  const que = [esta ? 'Esta semana' : '', tipo, esta && tipo ? '' : `Semana ${x.n} de ${xs.length}`].filter(Boolean).join(' · ');
  return `<div class="pl-cab">${ir(i - 1, 'M8 2L2 8l6 6', 'Semana anterior')}<span aria-live="polite"><b>${rangoSem(l)}</b><small class="muted">${que}</small></span>${ir(i + 1, 'M2 2l6 6-6 6', 'Semana siguiente')}</div>`;
}
// Debajo de la pizarra: esta semana, la línea de siempre; otra que viene, cambiarla; una que pasó, solo volver
function planLinea() {
  if (planEsta()) return semanaLinea();
  const l = planLunes(), x = tempSemanas().find(x => x.l === l), T = SEM_TIPOS[x.tipo];
  // un solo botón que dice lo que hace, sin preguntar cómo te sientes (Francois 2026-12-29)
  return `${l < lunesHoy() ? '' : `<section class="inicio-seccion temp-aviso"><b>${x.tipo === 'normal' ? 'Tu entrenamiento completo' : `Será una ${T.s.toLowerCase()}`}</b>${x.tipo === 'normal' ? '' : `<span class="small muted">${T.d}</span>`}
      <div class="temp-bs"><button class="btn" data-a="tempTipo" data-v="${x.tipo === 'normal' ? 'suave' : 'normal'}:${l}">${x.tipo === 'normal' ? 'Hacerla de descarga' : 'Hacerla completa'}</button></div></section>`}
    <button class="btn ghost block" data-a="planSem" data-v="${lunesHoy()}">Volver a esta semana</button>`;
}
// Cuántas series da el plan a cada músculo, frente a la meta (la marca). Lo demás del plan ya se dice en las otras filas
function planDatos(t) {
  const plan = tempPlan(), ms = Object.keys(MUS).filter(m => plan[m]).sort((a, b) => plan[b] - plan[a]), max = Math.max(1, ...ms.map(m => Math.max(plan[m], META[m]?.[0] || 0)));
  return `<div class="ad-mus">${ms.map(m => `<div class="ad-m"><span>${MUS[m]}</span><i><b class="ya" style="width:${Math.round(100 * plan[m] / max)}%"></b>${META[m] ? `<u style="left:${Math.round(100 * META[m][0] / max)}%"></u>` : ''}</i><span class="nw">${fmt(plan[m])}${META[m] ? ` <span class="muted">/ ${META[m][0]}</span>` : ''}</span></div>`).join('')}</div>
    <p class="small muted">La raya marca tu meta de la semana.${t.obj === 'fuerza' ? ' En fuerza hay días pesados, de 5 a 8 repeticiones, y medios, de 8 a 12.' : ''}</p>`;
}
// Una fila del plan: dice qué es y cómo está hoy; tocarla la abre o lleva a cambiarla. on: undefined si lleva a otra pantalla
const planFila = (a, v, t, sub, on, mal) => `<button class="temp-mini plan-f${mal ? ' mal' : ''}" data-a="${a}"${v ? ` data-v="${v}"` : ''}${on === undefined ? '' : ` aria-expanded="${on}"`}><span><b>${t}</b><span class="small muted">${sub}</span></span><span class="fold-chev${on ? ' open' : ''}" aria-hidden="true">›</span></button>`;
// El plan completo, debajo de las rutinas del día: en qué semana vas y una fila por cosa que se puede ver o cambiar. «Cambiar mi plan»,
// «Ver los detalles» y «Quitar este plan», uno bajo otro, no decían qué hacía cada uno (Francois 2026-12-30)
function planTarjeta() {
  const t = S.temporada;
  if (!t) return `<section class="inicio-seccion temp-aviso"><button class="temp-mini" data-a="tempAbrir"><span><b>Crear mi plan</b><span class="small muted">Qué haces cada semana y cuándo recuperarte, con tus rutinas o las de la app</span></span>${flechaMini}</button></section>`;
  const a = tempActual(), ab = S.planAb, desc = tempDescargas(t).find(x => x.l >= lunesHoy()), n = tempN();
  const fila = (k, tit, sub, cont) => `${planFila('planAbrir', k, tit, sub, ab === k)}${ab === k ? `<div class="plan-ab">${cont()}</div>` : ''}`;
  return `<section class="inicio-seccion temp-pag"><div class="temp-cab"><div class="nom-fila"><b class="temp-n">${nomPlan(t) ? `${a ? '' : 'Terminaste '}${esc(nomPlan(t))}` : a ? 'Tu plan' : 'Terminaste tu plan'}</b>${nomBtn('plan', nomPlan(t) || 'tu plan', nomPlan(t) ? 'Cambiar nombre' : 'Ponerle nombre')}</div>
      <span class="small muted">${a ? `Semana ${a.n} de ${t.sem} · ${rangoSem(a.l)}` : `Fue hasta el ${fechaTxt(numDia(tempFin(t)))}`}</span>${a ? `<span class="plan-barra" aria-hidden="true"><i style="width:${Math.round(100 * a.n / t.sem)}%"></i></span>` : ''}</div>
    ${a && !hayVuelta() ? tempSubirHtml() : ''}${tempOtroLugar(t) ? tempRehacerHtml() : ''}
    <div class="plan-fs">${a ? planFila('tempAjustar', '', 'Objetivo, días y tiempo', `${TEMP_OBJ[t.obj][0]} · ${plural(n, 'día', 'días')}${t.min ? ` · hasta ${horasTxt(t.min)}` : ''}`) : planFila('tempAbrir', '', 'Crear otro plan', 'Con lo que quieras lograr ahora')}
    ${a && !tempOtroLugar(t) ? planLugaresHtml(t) : ''}
    ${fila('cal', 'Semanas y descargas', a ? `${desc ? `Próxima descarga: ${rangoSem(desc.l)}` : 'Sin descargas con fecha'}` : 'Cómo fueron', () => `${tempRuta()}${a ? `${descHtml(t, 'tempDesc')}` : ''}`)}
    ${fila('mus', 'Series por músculo', 'Lo que trabajas cada semana', () => `${planDatos(t)}${fuentesHtml(TEMP_OBJ[t.obj][2].concat('evans2019', 'nippard_descarga', 'rogerson2024', 'coleman2024'))}`)}
    ${a ? consejosHtml(consejosDelPlan(), 'plan') : ''}
    ${planFila('tempTerminar', '', 'Dejar de seguir este plan', 'Tus rutinas y entrenamientos se quedan', !!S.tempFinConf)}</div>
    ${S.tempFinConf ? `<div class="note warn" role="alert"><b>¿Dejar este plan?</b><span>Tus entrenamientos y todas tus rutinas se conservan${Object.keys(t.guar || {}).length ? ', como están ahora' : ''}.</span></div>${t.semAntes ? '<button class="btn block" data-a="tempTerminar" data-v="antes">Dejarlo y volver a mi semana de antes</button>' : ''}<button class="btn block" data-a="tempTerminar" data-v="si">${t.semAntes ? 'Dejarlo y conservar estos días' : 'Sí, dejarlo'}</button><button class="btn ghost block" data-a="tempTerminar" data-v="no">Seguir con mi plan</button>` : ''}</section>`;
}
// ---------- Cambiar de lugar el plan ----------
// Cualquier rutina a cualquier lugar, una o todas, en cualquier dirección (Francois 2026-12-30). Cada rutina que armó la app
// recuerda cómo quedó en cada lugar, con lo que la persona le cambió: guar: { rutina: { lugar: { slots, hue } } }.
// de: para qué lugar están armados los ejercicios que tiene ahora. antes: dónde iba cada una antes del último cambio de todas.
const planRuts = () => [...new Set(tempRuts())], planEnUno = () => enUno(planRuts().map(rutLugarDe));
const tempDe = (t, id) => lugarDe(t.de?.[id] || t.lugar).k;
const copiaSlots = xs => xs.map(d => ({ ...d, alts: [...d.alts], reps: [...d.reps] }));
const lugaresTxt = ks => lista([...new Set(ks)].map(k => lugarDe(k).m));
// Cambió el lugar de siempre y hay rutinas armadas para otro. Con una de ellas en curso se espera: no se cambia a mitad de camino
const tempPorMover = t => (t?.rut || []).filter(id => RUT.some(r => r.id === id) && !(S.rutLugar || {})[id] && tempDe(t, id) !== lugarBase());
const tempOtroLugar = t => !!t.rut && !t.rut.some(id => enCurso(RUT.findIndex(r => r.id === id))) && tempPorMover(t).length > 0;
const tempQuieta = () => !planRuts().some(r => enCurso(RUT.indexOf(r)));
const planAntes = t => { const x = Object.fromEntries(Object.entries(t.antes || {}).filter(([id]) => planRuts().some(r => r.id === id))); return Object.entries(x).some(([id, k]) => rutLugarDe(RUT.find(r => r.id === id)) !== lugarDe(k).k) ? x : null; };
// a: { rutina: lugar }; todas: además cambia el lugar de siempre al más usado del plan
function tempMover(a, { todas = false, antes = null, vuelta = false } = {}) {
  const t = S.temporada, copia = tempCopia(), base = lugarBase(), lug = S.rutLugar || {}, era = antes || Object.fromEntries(planRuts().map(r => [r.id, rutLugarDe(r)]));
  if (todas) { const ks = planRuts().map(r => a[r.id] || rutLugarDe(r)), n = k => ks.filter(x => x === k).length, k = [...new Set(ks)].sort((x, y) => n(y) - n(x) || (y === base) - (x === base))[0], fijos = Object.fromEntries(planRuts().map(r => [r.id, rutLugarDe(r)])); a = { ...fijos, ...a }; if (k && k !== base) TEMP_ACC.lugBase(k); }
  const x = { ...lug }; Object.entries(a).forEach(([id, k]) => { if (k === lugarBase()) delete x[id]; else x[id] = k; }); S.rutLugar = x;
  const mias = (t.rut || []).filter(id => RUT.some(r => r.id === id)), de = Object.fromEntries(mias.map(id => [id, tempDe(t, id)])), hue = { ...(t.hue || {}) }, guar = { ...(t.guar || {}) }, plan = tempPlan(), hechas = [];
  const p = mias.some(id => a[id] && a[id] !== de[id] && !guar[id]?.[a[id]]) ? tempArmar(t) : null;
  mias.forEach(id => {
    const k = a[id], r = RUT.find(r => r.id === id); if (!k || k === de[id] || enCurso(RUT.indexOf(r))) return;
    // al volver sin nada guardado, esa rutina iba con reemplazos: sigue igual
    if (vuelta && !guar[id]?.[k]) return;
    const ya = guar[id]?.[k], suya = tempTocada(id), i = t.rut.indexOf(id), q = p?.rutinas[(t.k || [])[i] ?? i], faltan = r.slots.filter(d => EX[d.alts[0]] && !lugarOk(k, EX[d.alts[0]]));
    if (!ya && !(suya && faltan.length) && !q?.slots.length) return;
    guar[id] = { ...(guar[id] || {}), [de[id]]: { slots: copiaSlots(r.slots), hue: hue[id] } }; de[id] = k;
    if (ya) { r.slots.splice(0, r.slots.length, ...copiaSlots(ya.slots)); hue[id] = ya.hue; return; }
    // en la que cambió la persona se cambia solo lo que ahí no se puede hacer; si todo se puede, la app la arma para ese equipo
    if (suya && faltan.length) { const usados = new Set(r.slots.map(d => d.alts[0])); faltan.forEach(d => { const n = lugarMejor(d, k, usados); if (!n) return; usados.add(n); const propio = nombrePropio(d); d.alts = [n, ...d.alts.filter(y => y !== n)].slice(0, MAXALT); if (!propio) d.name = EX[n].n; }); return; }
    ponerSlots(r, slotsDe(q)); hechas.push(id);
  });
  // las series que la persona fue sumando no se pierden en las que se armaron de nuevo; si son solo algunas, sin pasar de lo que había
  Object.entries(t.mas || {}).forEach(([m, n]) => { for (; n > 0 && (hechas.length === mias.length || (tempPlan()[m] || 0) < (plan[m] || 0)); n--) { const d = RUT.filter(r => hechas.includes(r.id)).flatMap(r => r.slots).filter(d => EX[d.alts[0]]?.p.includes(m) && d.sets < 5).sort((x, y) => x.sets - y.sets)[0]; if (!d) break; d.sets++; } });
  Object.assign(hue, tempHuellas(hechas)); useDay(S.rut); tempGuardar({ ...t, lugar: lugarBase(), de, guar, ...(t.rut ? { hue } : {}), ...(todas || antes ? { antes: era } : {}) });
  const guarda = () => { const v = S.rutLugar; enCola(() => DB.ajustes.guardar({ rutLugar: v })); }; guarda(); rehacerPend();
  return () => { TEMP_ACC.lugBase(base); S.rutLugar = lug; guarda(); copia(); };
}
// Una sola rutina, desde su tarjeta o desde «Tu plan». A un lugar con menos equipo basta con los reemplazos de ese día, que no
// tocan la rutina; si ya hay una versión para ese lugar, o todo cabe ahí, se usa la de ese lugar
function lugarRutina(id, k) {
  const t = S.temporada, r = RUT.find(r => r.id === id); if (!r) return;
  if (t?.rut?.includes(id) && !enCurso(RUT.indexOf(r)) && tempDe(t, id) !== k && (t.guar?.[id]?.[k] || r.slots.every(d => !EX[d.alts[0]] || lugarOk(k, EX[d.alts[0]])))) tempMover({ [id]: k });
  else rutLugarPoner(id, k);
}
function planLugaresHtml(t) {
  const rs = planRuts(); if (!rs.length) return '';
  const on = !!S.planLug, quieta = tempQuieta(), antes = quieta && planAntes(t), van = antes ? lugaresTxt(Object.values(antes)) : '', hoy = lugaresTxt(rs.map(rutLugarDe));
  return `<div class="plan-lug">${planFila('planLug', '', 'Dónde entrenas', mayus(hoy), on)}
    ${on ? `${quieta && rs.length > 1 ? lugFila('Todas', '', lugBtn('todas', planEnUno(), 'Todas las rutinas')) : ''}${rs.map(r => lugFila(r.name, [0, 1, 2, 3, 4, 5, 6].filter(d => semIds(d).includes(r.id)).map(d => SEM_L[d]).join(', '), rutLugarBtn(r))).join('')}
      ${antes ? `<button class="btn block" data-a="tempVolver">${van === hoy ? 'Volver a como estaba antes' : `Volver a ${van}`}</button>` : ''}
      <p class="small muted">Cámbialo cuando quieras. Cada rutina recuerda cómo la dejaste en cada lugar.</p>` : ''}</div>`;
}
const tempRehacerHtml = () => { const ids = tempPorMover(S.temporada); return `<section class="inicio-seccion temp-aviso"><b>Ahora entrenas en ${lugarDe(lugarBase()).m}</b><span class="small muted">Tus rutinas se armaron para ${lugaresTxt(ids.map(id => tempDe(S.temporada, id)))}. Rehacerlas cambia sus ejercicios por otros para tu equipo. Las de ahora quedan guardadas, y tus días y tu avance siguen.</span>
    <div class="temp-bs"><button class="btn" data-a="tempRehacer">Rehacer mis rutinas</button><button class="btn ghost" data-a="tempRehacer" data-v="no">Dejarlas así</button></div></section>`; };
function tempSubirHtml() {
  const ms = tempSubir(); if (!ms.length) return '';
  return `<section class="inicio-seccion temp-aviso"><b>Cumpliste la semana pasada</b><span class="small muted">Puedes sumar 1 serie a la semana de ${esc(lista(ms.map(m => MUS[m].toLowerCase())))}.</span>
    <div class="temp-bs"><button class="btn" data-a="tempSuma">Sumar</button><button class="btn ghost" data-a="tempSuma" data-v="no">Seguir igual</button></div></section>`;
}
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const lista = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${/^h?i(?!e)/i.test(xs.at(-1)) ? 'e' : 'y'} ${xs.at(-1)}`;
// ---------- El plan en Inicio (Francois 2026-12-30: «solo un bloque que concentra toda la info» y, sin plan, motivar a crearlo) ----------
// Es un solo botón que lleva a Entrenamiento: aquí no se cambia nada
function planInicio(sola) {
  const t = S.temporada, a = tempActual();
  if (!yaSeSabe()) return '';
  if (!t || !a) {
    // sin rutinas ocupa el lugar de «Hoy»: dos tarjetas pidiendo crear algo confunden
    const txt = t ? `Fue hasta el ${fechaCorta(tempFin(t))}. Crea el siguiente para seguir avanzando.` : 'Sabrás qué hacer cada semana y cuándo recuperarte.';
    // el estudio mide cuánto ejercicio hace la gente, no músculo ni fuerza: no prometer más que eso
    const dato = t ? '' : '<p class="small muted">En 35 estudios, quienes planificaron cuándo hacer ejercicio se movieron más que quienes no.</p>';
    return `<section class="${sola ? 'hoy-c' : 'inicio-seccion'} plan-crear"><h2>${t ? 'Terminaste tu plan' : 'Crea tu plan de entrenamiento'}</h2><p>${txt}</p>${dato}
      <div class="temp-bs"><button class="btn${sola ? ' primary' : ''}" data-a="tempAbrir">${t ? 'Crear otro plan' : 'Crear mi plan'}</button>${sola ? '<button class="btn ghost" data-a="rutNew">Solo una rutina</button>' : ''}</div>${t ? '' : fuentesHtml(['peng2022'])}</section>`;
  }
  const l = lunesHoy(), tipo = semTipo(), desc = tempDescargas(t).find(x => x.l > l);
  const dato = (n, v) => `<span><small class="muted">${n}</small><b>${v}</b></span>`;
  return `<section class="inicio-seccion"><button class="plan-ini" data-a="planIni" aria-label="Ver tu plan en Entrenamiento">
      <span class="plan-t"><span><h2>${nomPlan(t) ? esc(nomPlan(t)) : `Tu plan: ${TEMP_OBJ[t.obj][0].toLowerCase()}`}</h2><span class="small muted">${nomPlan(t) ? 'Tu plan · ' : ''}Semana ${a.n} de ${t.sem} · ${rangoSem(l)}</span></span>${flechaMini}</span>
      <span class="plan-barra" aria-hidden="true"><i style="width:${Math.round(100 * a.n / t.sem)}%"></i></span>
      ${tipo !== 'normal' ? `<span class="small plan-hoy">${SEM_TIPOS[tipo].h}</span>` : adaptaHoy() ? '<span class="small plan-hoy">Esta semana está adaptada a tus días</span>' : ''}
      <span class="plan-d">${desc ? dato('Descarga', rangoSem(desc.l)) : ''}${dato('Termina', fechaCorta(tempFin(t)))}</span>
    </button></section>`;
}

// Después de parar 14 días o más. Sale en Entrenamiento y al abrir la rutina, para que nadie empiece sin verlo
function vueltaHtml() {
  const v = hayVuelta(); if (!v) return '';
  return `<section class="inicio-seccion temp-aviso"><b>Llevas ${v} días sin entrenar</b><span class="small muted">Lo más seguro es volver con la mitad de las series esta semana y un 30 % menos la próxima.</span>
      <div class="temp-bs"><button class="btn" data-a="tempVuelta" data-v="si">Volver de a poco</button><button class="btn ghost" data-a="tempVuelta" data-v="no">Hacerla completa</button></div>${fuentesHtml(['caterisano2019'])}</section>`;
}

// ---------- Botones ----------
const tempGuardar = t => { S.temporada = t; enCola(() => DB.ajustes.guardar({ temporada: t })); };
// Los ejercicios de una rutina armada, listos para guardar
const slotsDe = r => r.slots.map(d => ({ ...nuevoSlot(d.alts[0]), sets: d.sets, reps: [...d.reps], alts: d.alts.filter(x => EX[x]), ...(d.min ? { min: d.min } : {}), ...(d.liv ? { liv: true } : {}) }));
// Cada ejercicio nuevo hereda el lugar (id) de uno del mismo músculo: así lo que ya hiciste esta semana sigue contando
function ponerSlots(r, nuevos) {
  const viejos = [...r.slots], saca = f => { const i = viejos.findIndex(f); return i < 0 ? null : viejos.splice(i, 1)[0].id; };
  nuevos.forEach(d => { d.hereda = saca(x => EX[x.alts[0]]?.p[0] === EX[d.alts[0]].p[0]); });
  nuevos.forEach(d => { d.id = d.hereda || saca(() => true) || d.id; delete d.hereda; });
  r.slots.splice(0, r.slots.length, ...nuevos);
}
const planSubir = () => setTimeout(() => document.querySelector('.pl-cab')?.scrollIntoView({ block: 'start' }), 0);
// Entrenamiento, con la semana del plan a la vista
function planVer() {
  Object.assign(S, { pag: null, tab: 'hoy', home: true, atrasLista: false, rutVer: null, planSem: null, semDia: null, tempFinConf: false }); window.scrollTo(0, 0); planSubir();
}
const TEMP_ACC = {
  tempAbrir() {
    const ex = S.guia?.experiencia;
    const mias = [...new Set(tempRuts().map(r => r.id))].slice(0, DIAS_MAX), hay = mias.length; S.tempF = { form: true, obj: 'musculo', nivel: TEMP_NIVEL[ex] ? ex : 'principiante', sem: 12, n: hay ? Math.max(hay, Math.min(DIAS_MAX, Math.max(2, tempN()))) : 3, mias, min: hay ? 0 : 60, desc: null, modo: hay ? 'yo' : 'app', foco: [], lugs: [lugarBase()] }; S.tiempoOtro = false; S.lugEd = null; S.lugNuevo = false; S.tab = 'hoy'; S.home = true; S.atrasLista = false; S.pag = 'temporada'; window.scrollTo(0, 0);
  },
  tempPon(v) {
    const [c, x] = v.split(':'), f = S.tempF; if (!f) return;
    if (c === 'obj' && TEMP_OBJ[x]) f.obj = x; else if (c === 'nivel' && TEMP_NIVEL[x]) f.nivel = x;
    else if (c === 'modo' && TEMP_MODOS[x] && x !== f.modo) { f.modo = x; f.ver = null; if (x === 'mix' && f.mias.length >= f.n) f.n = Math.min(DIAS_MAX, f.mias.length + 1); if (x !== 'yo' && !f.min && !S.tiempoOtro) f.min = 60; }
    else if (c === 'n' && +x >= 1 && +x <= DIAS_MAX) { f.n = +x; f.ver = null; }
    else if (c === 'lugar') { const ks = lugaresDe(f), k = lugarDe(x).k; if (ks.length === 1 && ks[0] === k) return avisoBreve('Deja al menos un lugar'); f.lugs = ks.includes(k) ? ks.filter(y => y !== k) : [...ks, k]; f.ver = null; }
    else if (c === 'foco') { f.foco = f.foco.includes(x) ? f.foco.filter(z => z !== x) : f.foco.length < 2 ? [...f.foco, x] : f.foco; if (f.foco.length === 2 && !f.foco.includes(x)) avisoBreve('Puedes elegir hasta 2'); f.ver = null; }
    else if (c === 'ver') f.ver = f.ver === +x ? null : +x; else if (c === 'todas') f.todas = true; else if (c === 'sem') f.sem = +x; else if (c === 'min') f.min = tiempoOk(x); else if (c === 'cardio' && CARDIO_PLAN.includes(+x)) f.cardio = +x;
    else if (c === 'desc' && DESCARGA_CADA.includes(+x)) f.desc = +x;
  },
  // marcar una rutina propia; si son más que los días, los días suben solos
  tempMia(id) { const f = S.tempF; if (!f) return; if (!f.mias.includes(id) && f.mias.length >= DIAS_MAX) return avisoBreve(`Hasta ${DIAS_MAX} por semana`); f.mias = f.mias.includes(id) ? f.mias.filter(x => x !== id) : [...f.mias, id]; f.n = Math.max(f.n, f.mias.length); f.ver = null; },
  // crear una rutina propia sin salir del plan: al volver ya tiene un día puesto
  tempRutaVer() { S.rutaTodo = !S.rutaTodo; },
  tempRutNueva() {
    RUT.push({ id: nuevoId(), name: 'Rutina nueva', last: null, slots: [] }); const libre = [0, 2, 4, 1, 3, 5, 6].find(d => !semIds(d).length);
    S.edRut = RUT.length - 1; S.ed = null; S.edSheet = true; S.edNueva = RUT[S.edRut].id; S.edNuevaDia = S.tempF ? null : libre ?? 5;
  },
  tempAjustar() { const t = S.temporada; if (!t) return; S.tempF = { ...t, form: true, n: tempN(), mias: tempPropias(), modo: t.modo || (t.rut ? 'app' : 'yo'), foco: [...(t.foco || [])], lugs: [...new Set(tempRuts().map(rutLugarDe))], lug: null, min: t.min || 0, edita: true }; S.lugEd = null; S.lugNuevo = false; S.tiempoOtro = false; S.pag = 'temporada'; window.scrollTo(0, 0); },
  tempGuardaCambios() {
    const f = S.tempF, t = S.temporada; if (!f?.edita || !t || tempFalta(f, tempSemanaDe(f))) return;
    const otra = f.n !== tempN() || tempCambianMias(f);
    const volver = tempCopia(), cambia = tempCambia(f), u = { ...t, obj: f.obj, nivel: f.nivel, sem: f.sem, min: f.min, foco: f.foco, cardio: f.cardio || 0, nom: nomLimpio(f.nom) }, semanas = tempFijar(), sube = { semanas };
    if (otra) { if (t.rut) { META = tempMetas(u); sube.metas = metasPropias(); u.mas = {}; } Object.assign(sube, tempCambiarDias(f, u)); S.temporada = u; S.adapta = tempPartir(f.n); sube.adapta = S.adapta; useDay(S.rut); }
    else if (cambia && t.rut) { delete u.guar; delete u.antes; if (u.rut) u.de = Object.fromEntries(u.rut.map(id => [id, tempDe(t, id)])); META = tempMetas(u); sube.metas = metasPropias(); u.mas = {}; const tocadas = tempRearmar(u); u.hue = tempHuellas(t.rut, tocadas); useDay(S.rut); }
    sube.temporada = S.temporada = u; S.tempF = null; enCola(() => DB.ajustes.guardar(sube)); rehacerPend(); armarComodin(); planVer(); avisoBreve('Plan actualizado', volver);
  },
  consNo(v) { const t = S.temporada; if (t) tempGuardar({ ...t, oculta: [...new Set([...(t.oculta || []), v])] }); },
  consPon(v) {
    const volver = tempCopia(), ms = v.split(',').filter(m => MUS[m]), antes = tempPlan(), xs = consejoAgregar(ms), dps = tempPlan(); useDay(S.rut); rehacerPend();
    if (!ms.some(m => (dps[m] || 0) > (antes[m] || 0))) return avisoBreve('Con tu equipo no hay un ejercicio para eso');
    avisoBreve(xs.length ? `Agregado: ${lista(xs.map(([id]) => EX[id].n))}` : 'Series agregadas', volver);
  },
  // el primer ejercicio grande de cada rutina pasa a ser el pesado
  consFuerza() { const volver = tempCopia(); [...new Set(tempRuts())].forEach(r => { const d = r.slots.find(d => EX[d.alts[0]]?.comp && !enSeg(d.alts[0]) && Parecido.seCarga(EX[d.alts[0]])); if (d) { d.reps = [5, 8]; delete d.liv; } }); useDay(S.rut); rehacerPend(); avisoBreve('Repeticiones ajustadas', volver); },
  tempCrear() {
    const f = S.tempF; if (!f || f.edita || tempFalta(f, tempSemanaDe(f))) return;
    const l = lunesHoy(), pausa = diasSinEntrenar(), semanas = tempFijar(), t = { obj: f.obj, nivel: f.nivel, sem: f.sem, min: f.min, desc: descCada(f), inicio: claveDia(l), creado: claveDia(diaNum(new Date())), modo: f.modo, ...(nomLimpio(f.nom) ? { nom: nomLimpio(f.nom) } : {}) }, sube = { semanas };
    if (pausa >= PAUSA_DIAS) { semanas[claveDia(l)] = 'vuelta1'; semanas[claveDia(l + 7)] = 'vuelta2'; }
    // lo que arma la app se calcula antes de tocar la semana: en la mezcla mira qué cubren las rutinas propias
    const { p: q, asig, app } = tempColoca(f), p = f.modo === 'yo' ? null : q, antes = S.semana || []; t.n = f.n;
    if (JSON.stringify(asig) !== JSON.stringify(semNorm(antes).map((_, d) => semIds(d)))) { t.semAntes = antes; sube.semana = asig; }
    S.semana = asig;
    if (f.modo !== 'app' && tempLargas(f.min).length) {
      // copias más cortas de las rutinas que pasan del máximo; las originales no cambian y se puede volver a la semana de antes
      const nuevo = {}, lug = { ...(S.rutLugar || {}) };
      tempLargas(f.min).forEach(({ r, slots }) => {
        const id = nuevoId(), at = RUT.findIndex(interna), i = at < 0 ? RUT.length : at; nuevo[r.id] = id; if (lug[r.id]) lug[id] = lug[r.id];
        RUT.splice(i, 0, { id, name: `${r.name} · ${f.min} min`, last: null, slots: slots.map(d => ({ ...d, id: nuevoId(), alts: [...d.alts], reps: [...d.reps] })) }); if (S.rut >= i) S.rut++;
      });
      t.semAntes = antes; S.semana = Array.from({ length: 7 }, (_, d) => semIds(d).map(id => nuevo[id] || id));
      sube.semana = S.semana; sube.rutLugar = S.rutLugar = lug;
    }
    if (p?.rutinas.some(r => r.slots.length)) {
      const con = p.rutinas.map((r, k) => ({ r, k })).filter(x => x.r.slots.length), ids = guardarRutinas(con.map(x => x.r), true), idDe = Object.fromEntries(con.map((x, i) => [x.k, ids[i]]));
      // el nombre que les puso al crear el plan
      con.forEach((x, i) => { const n = nomLimpio(f.noms?.[x.r.n]), r = RUT.find(r => r.id === ids[i]); if (n && n !== x.r.n) { t.orig = { ...(t.orig || {}), [r.id]: r.name }; r.name = n; } });
      // el lugar de siempre pasa a ser el que más se usa en el plan
      const ls = con.map(x => x.r.lug), mas = [...new Set(ls)].sort((a, b) => ls.filter(x => x === b).length - ls.filter(x => x === a).length)[0]; if (f.modo === 'app' && mas !== lugarBase()) {
        // las otras rutinas de la persona siguen en el lugar donde estaban
        const era = lugarBase(); S.rutLugar = { ...Object.fromEntries(RUT.filter(r => !interna(r) && !ids.includes(r.id)).map(r => [r.id, era])), ...(S.rutLugar || {}) }; TEMP_ACC.lugBase(mas);
      }
      Object.assign(t, { rut: ids, k: con.map(x => x.k), ds: Object.keys(app).map(Number), foco: f.foco, ...(f.cardio ? { cardio: f.cardio } : {}), lugar: lugarBase(), de: Object.fromEntries(con.map((x, i) => [ids[i], x.r.lug])), metasAntes: metasPropias(), semAntes: antes, hue: tempHuellas(ids) });
      Object.entries(app).forEach(([d, i]) => { if (idDe[i]) S.semana[d].push(idDe[i]); });
      const otro = con.map((x, i) => [ids[i], x.r.lug]).filter(([, k]) => k !== lugarBase());
      if (otro.length || S.rutLugar) sube.rutLugar = S.rutLugar = { ...(S.rutLugar || {}), ...Object.fromEntries(otro) };
      META = tempMetas(f); sube.metas = metasPropias(); sube.semana = S.semana;
    }
    sube.temporada = S.temporada = t; S.semanas = semanas; S.tempF = null;
    // creado a mitad de semana: los días que ya pasaron no quedan como faltas, y se hace la parte que cabe, un entrenamiento por día
    sube.adapta = S.adapta = tempPartir(f.n); const x = S.adapta, van = x ? x.mapa.filter(l => l.length).length : 0;
    enCola(() => DB.ajustes.guardar(sube)); rehacerPend(); armarComodin(); planVer();
    avisoBreve(!x ? 'Tu plan está listo' : van ? `Tu plan está listo. Esta semana haces ${plural(van, 'entrenamiento', 'entrenamientos')}.` : 'Tu plan está listo. Parte el lunes.');
  },
  // «suave», o «suave:20816» para otra semana (su lunes)
  tempTipo(x) {
    const [v, n] = x.split(':'), l = n ? +n : lunesHoy(), era = semTipo(l); S.adF = null; if (!SEM_TIPOS[v]) return;
    semPonerTipo(v, l); if (v !== era) avisoBreve(`${l === lunesHoy() ? 'Esta semana' : `La semana del ${fechaCorta(l)}`}: ${SEM_TIPOS[v].n.toLowerCase()}`, () => { semPonerTipo(era, l); render(); });
  },
  semNormal() { TEMP_ACC.tempTipo('normal'); },
  tiempoOtro() { S.tiempoOtro = true; },
  tiempoFijo(v) { const [a, x] = v.split('|'); S.tiempoOtro = false; (TEMP_ACC[a] || ADAPTA_ACC[a])(x); },
  planIni() { planVer(); },
  planSem(v) { S.planSem = +v === lunesHoy() ? null : +v; S.semDia = null; S.rutVer = null; },
  planIr(v) { TEMP_ACC.planSem(v); planSubir(); },
  planAbrir(v) { S.planAb = S.planAb === v ? null : v; S.tempFinConf = false; },
  consAbrir(v) { S.consAb = S.consAb === v ? null : v; },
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
    const tocadas = Object.fromEntries((t.rut || []).filter(tempTocada).map(id => [id, t.hue[id]]));
    if (v !== 'no') ms.forEach(m => { const d = tempSlot(m); if (d) { d.sets++; mas[m] = (mas[m] || 0) + 1; } });
    tempGuardar({ ...t, mas, ...(t.rut ? { hue: tempHuellas(t.rut, tocadas) } : {}), subida: claveDia(lunesHoy()) }); rehacerPend();
  },
  planLug() { S.planLug = !S.planLug; },
  // a donde iba cada rutina antes del último cambio de todas
  tempVolver() { const x = planAntes(S.temporada || {}); if (!x || !tempQuieta()) return; avisoBreve(`Volviste a ${lugaresTxt(Object.values(x))}`, tempMover(x, { todas: true, vuelta: true })); },
  // Cambió el lugar de siempre: las mismas rutinas (mismo id, mismos días), con ejercicios para el equipo nuevo
  tempRehacer(v) {
    const t = S.temporada, ids = tempPorMover(t), k = lugarBase(); if (!t?.rut) return;
    if (v !== 'no') { const era = Object.fromEntries(planRuts().map(r => [r.id, ids.includes(r.id) ? tempDe(t, r.id) : rutLugarDe(r)])); avisoBreve('Rutinas listas para tu lugar', tempMover(Object.fromEntries(ids.map(id => [id, k])), { antes: era })); return; }
    const guar = { ...(t.guar || {}) }, de = { ...(t.de || {}) }; ids.forEach(id => { guar[id] = { ...(guar[id] || {}), [tempDe(t, id)]: { slots: copiaSlots(RUT.find(r => r.id === id).slots), hue: t.hue?.[id] } }; });
    t.rut.forEach(id => { de[id] = ids.includes(id) ? k : tempDe(t, id); }); tempGuardar({ ...t, lugar: k, de, guar }); rehacerPend();
  },
  tempTerminar(v) {
    if (!v || v === 'no') { S.tempFinConf = !v; return; }
    const t = S.temporada, semanas = tempFijar(), sube = { temporada: null, semanas }; if (!t) return;
    if (v === 'antes' && t.semAntes) {
      S.semana = semNorm(t.semAntes); sube.semana = S.semana;
      if (t.metasAntes) { sube.metas = t.metasAntes; META = metasDe(sube.metas); }
    }
    S.temporada = null; S.tempFinConf = false; enCola(() => DB.ajustes.guardar(sube)); rehacerPend(); armarComodin(); avisoBreve('Plan quitado');
  },
  lugAbrir(v) { S.lugVer = v === 'base' || v === 'todas' || /^(rut|nva):/.test(v || '') ? v : 'ses'; S.lugEd = null; S.lugNuevo = false; },
  lugCerrar() { S.lugVer = null; S.lugEd = null; S.lugNuevo = false; },
  lugIr(k) {
    if (S.lugVer === 'ses') { lugarPoner(lugarDe(k).k); S.lugVer = null; }
    else if (S.lugVer?.startsWith('rut:')) lugarRutina(S.lugVer.slice(4), lugarDe(k).k);
    else if (S.lugVer?.startsWith('nva:')) { if (S.tempF) { S.tempF.lug = { ...(S.tempF.lug || {}), [S.lugVer.slice(4)]: lugarDe(k).k }; S.tempF.lugs = [...new Set([...lugaresDe(S.tempF), lugarDe(k).k])]; S.tempF.ver = null; } }
    else if (S.lugVer === 'todas') { S.lugVer = null; if (tempQuieta() && planEnUno() !== k) avisoBreve(`Todo tu plan: ${lugarDe(k).m}`, tempMover(Object.fromEntries(planRuts().map(r => [r.id, lugarDe(k).k])), { todas: true })); }
    else { TEMP_ACC.lugBase(k); if (S.tempF) { delete S.tempF.lug; S.tempF.lugs = [lugarDe(k).k]; } }
  },
  lugBase(k) { S.lugarBase = lugarDe(k).k; const v = S.lugarBase; enCola(() => DB.ajustes.guardar({ lugar: v })); },
  lugSiempre() { TEMP_ACC.lugBase(lugarHoy()); S.lugVer = null; },
  lugOtro() { S.lugNuevo = true; setTimeout(() => document.getElementById('lugNom')?.focus(), 0); },
  // parte sin equipo y con la lista abierta, para marcar lo que hay
  lugCrear() {
    const n = lugNombre(document.getElementById('lugNom')?.value); if (!n) return avisoBreve('Escribe un nombre');
    if (lugares().some(l => l.m.toLowerCase() === n.toLowerCase())) return avisoBreve('Ya tienes un lugar con ese nombre');
    const k = nuevoId(); S.lugares = { ...(S.lugares || {}), [k]: { n, eq: ['casa'], banco: false } }; S.lugEd = k; S.lugNuevo = false; if (S.tempF && !S.lugVer) S.tempF.lugs = [...lugaresDe(S.tempF), k]; const g = S.lugares; enCola(() => DB.ajustes.guardar({ lugares: g }));
  },
  lugQuitar(k) {
    const usa = lugarBase() === k || S.lugar === k || Object.values(S.tempF?.lug || {}).includes(k) || S.tempF && !S.lugVer && lugaresDe(S.tempF).includes(k) && lugaresDe(S.tempF).length === 1 || RUT.some(r => (S.rutLugar || {})[r.id] === k); if (usa) return avisoBreve('Lo estás usando. Elige otro lugar antes de quitarlo');
    const x = { ...(S.lugares || {}) }, era = S.lugares, sube = g => { S.lugares = g; enCola(() => DB.ajustes.guardar({ lugares: g })); }; delete x[k]; S.lugEd = null; sube(x); avisoBreve('Lugar quitado', () => { sube(era); render(); });
  },
  lugEditar(k) { S.lugEd = S.lugEd === k ? null : k; },
  lugEq(v) {
    const [k, x] = v.split(':'), a = lugarEq(k), todo = FIL_EQ.map(f => f.k); let eq = a.eq.length ? [...a.eq] : todo, banco = a.banco;
    if (x === 'banco') banco = !banco; else eq = eq.includes(x) ? eq.filter(y => y !== x) : [...eq, x];
    if (!eq.includes('casa')) eq.push('casa'); // el cuerpo siempre está
    if (!eq.length) return; if (eq.length === todo.length) eq = [];
    S.lugares = { ...(S.lugares || {}), [k]: { ...((S.lugares || {})[k] || {}), eq, banco } }; const g = S.lugares; enCola(() => DB.ajustes.guardar({ lugares: g }));
    if (S.lugVer === 'ses' && lugarHoy() === k) lugarPoner(k);
  },
};
