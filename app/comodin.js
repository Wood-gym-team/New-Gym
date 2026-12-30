// Comodín (rutina automática con lo que falta en la semana) y lo pendiente dentro de otra rutina (PEND, PEND_EX, recupSug).
// Salió de index.html el 2026-12-23. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en PEND_ACC.
// ---------- Comodín (Italo 2026-12-05) ----------
// Rutina automática con lo que quedó sin hacer esta semana (PEND), sin pasar del mínimo de series de cada músculo (META).
// Lo que todavía viene en la semana no es pendiente (Italo 2026-12-23): antes contaba todo lo que faltaba para el mínimo.
// Además, si las rutinas de la semana no alcanzan la meta de un músculo, esa diferencia va al Comodín (meta 6, rutina de 5 → 1).
// No repite el ejercicio que quedó pendiente: elige los que más cubren lo que falta (principal 1, secundario 0,5),
// así una serie de laterales y una de press militar pendientes pueden volverse 2 de press. Prefiere ejercicios
// que ya hiciste (tienen vez anterior y meta para progresar) y los de tus rutinas. Se rearma sola con cada sesión
// terminada o al cambiar la semana, y se va cuando no falta nada.
const COMODIN = { maxSeries: 18, maxEj: 6, minSets: 1, maxSets: 3 };
// falta: series que faltan por músculo; o: topes (los del Comodín o más chicos para sumar a otra rutina)
function planComodin(falta, o = COMODIN) {
  falta = { ...falta }; const peso = {};
  Object.keys(falta).forEach(m => { peso[m] = META[m] ? falta[m] / META[m][0] : Math.min(1, falta[m] / 6); });
  const enRut = new Set(); RUT.forEach(r => { if (!interna(r)) r.slots.forEach(d => d.alts.forEach(a => enRut.add(a))); });
  // lo que cubren n series de e sin pasarse de lo que falta, pesado por lo atrasado que va cada músculo; con resta = true lo descuenta
  const cubre = (e, n, f, resta) => {
    const r = resta ? f : { ...f }; let g = 0;
    for (let i = 0; i < n; i++) [[e.p, 1], [e.s, .5]].forEach(([ms, k]) => ms.forEach(m => { const x = Math.min(k, r[m] || 0); g += x * (peso[m] || 0); r[m] = (r[m] || 0) - x; }));
    return g;
  };
  const slots = [], usados = {}; let total = 0;
  while (slots.length < o.maxEj && o.maxSeries - total >= o.minSets) {
    let mejor = null;
    Object.entries(EX).forEach(([id, e]) => {
      if (slots.some(d => d.alts.includes(id)) || o.fuera && o.fuera.has(id) || !e.p.some(m => falta[m] >= 1)) return;
      const n = Math.min(o.maxSets, o.maxSeries - total, Math.max(o.minSets, Math.ceil(Math.max(...e.p.map(m => falta[m] || 0)))));
      let p = cubre(e, n, falta) / n;
      if (e.last) p *= 1.3; else if (enRut.has(id)) p *= 1.15; else if (!e.b) p *= .85; // si no, los básicos del catálogo
      if (e.p.some(m => usados[m])) p *= .4; // mejor repartir entre músculos que cargar uno solo
      if (!mejor || p > mejor.p) mejor = { id, n, p };
    });
    if (!mejor) break;
    const e = EX[mejor.id]; cubre(e, mejor.n, falta, true); e.p.forEach(m => usados[m] = true);
    const d = nuevoSlot(mejor.id); d.sets = mejor.n; d.alts = [mejor.id, ...sugAlts(d)].slice(0, 3);
    slots.push(d); total += mejor.n;
  }
  // compuestos primero, igual que en una rutina armada a mano
  return slots.sort((a, b) => PRANK[b.prio] - PRANK[a.prio]);
}
// ---------- Pendiente de la semana dentro de otra rutina (Italo 2026-12-05) ----------
// PEND: por músculo, las series que quedaron sin hacer esta semana en los slots de tus rutinas, menos las que ya
// recuperaste con series de más (de más en un slot, ejercicios fuera de la rutina, Comodín o Sin rutina).
// Cuentan las rutinas ya hechas a medias y las que tenían día, ese día ya pasó y no se hicieron (Italo 2026-12-23).
let PEND = {}, PEND_LISTO = false;
// PEND_EX (Italo 2026-12-22): por ejercicio, esas mismas series sin hacer (menos las que ya se recuperaron de más en
// ese ejercicio, y sin los ejercicios cuyo músculo ya se recuperó con otro). Se muestran en rojo en Series pendientes.
let PEND_EX = {};
const pendExTotal = () => Object.values(PEND_EX).reduce((t, n) => t + n, 0);
// Series del Comodín dentro de la tabla del ejercicio (Italo 2026-12-09): al abrir una rutina que tiene un ejercicio
// que también está en el Comodín (Por recuperar), sus series pendientes se agregan solas al final de ese ejercicio,
// con otro color. Se pueden borrar como cualquier serie; si no se hacen, siguen en el Comodín para otro día.
function aplicarPend() {
  if (S.pendListo || !PEND_LISTO) return;
  S.pendListo = true; if (sinPend()) return; // en una semana suave o mínima no se recupera nada
  const r = RUT[S.rut]; if (!r || interna(r) || S.logs.length) return;
  S.extra = S.extra || {}; S.pend = {}; S.pendDia = {};
  const sumar = (si, n) => { S.extra[si] = (S.extra[si] || 0) + n; S.pend[si] = n; };
  if (S.comDia) {
    // en el día comodín, los ejercicios que hagan falta se suman al final, solo por hoy (como «+ Agregar ejercicio a hoy»)
    const p = planDia(r); S.pendDia = p.cubre; Object.entries(p.mas).forEach(([si, n]) => sumar(+si, n));
    p.nuevos.forEach(c => DAY.push({ ...c, id: nuevoId(), alts: [...c.alts], recup: true, pendCom: true }));
  } else {
    // la diferencia entre las rutinas y la meta es solo del día comodín: en los otros días se suma nada más lo que quedó sin hacer
    const com = planComodin(faltaDe(pendDe(r)));
    DAY.forEach((d, si) => { const c = com.find(x => x.alts[0] === exIdOf(si)); if (c) sumar(si, c.sets); });
  }
  S.draft = makeDraft(S.si);
}
// Día comodín (Italo 2026-12-16): el día de Series pendientes puede tener sus propias rutinas (ej. abdominales).
// Al entrenar una de ellas ese día, se le suma lo que falte de la semana (planDia). Así el día comodín es un día de rutina más.
const comDia = (r, d) => !!(r && !interna(r) && r.slots.length && d === semRecup() && semIds(d).includes(r.id)); // aunque no haya nada que sumarle (comDiaN 0)
// el día comodín tiene rutinas propias: Series pendientes va dentro de ellas y no como tarjeta aparte
const comDiaConRut = () => semIds(semRecup()).some(id => { const r = RUT.find(x => x.id === id); return r && r.slots.length; });
// las series de r que hacen falta para la semana en el día comodín, propias (3 series) y sumadas (+2): [nombre, texto] por ejercicio
function comDiaSuma(r) {
  const p = planDia(r), n = id => (EX[id] || {}).n || id, ser = k => `${k} serie${k > 1 ? 's' : ''}`;
  return [...r.slots.flatMap((d, i) => { const c = p.cubre[i] || 0, k = p.mas[i] || 0; return c || k ? [[n(d.alts[0]), c && k ? `${ser(c)} +${k}` : k ? `+${ser(k)}` : ser(c)]] : []; }), ...p.nuevos.map(c => [n(c.alts[0]), `${c.sets} × ${rangoTxt(c)}`])];
}
const comDiaN = r => { const p = planDia(r); return [...Object.values(p.cubre), ...Object.values(p.mas), ...p.nuevos.map(c => c.sets)].reduce((t, n) => t + n, 0); };
// lo pendiente sin contar a r si se saltó: lo suyo se recupera al hacerla
const pendDe = r => rutSaltadas().some(x => x.r === r) ? calcPend(r.id).t : PEND;
// Qué se le suma a r en el día comodín (Italo 2026-12-23), en este orden: lo que sus ejercicios ya cubren no se pide
// (principal 1, secundario 0,5); más series del ejercicio que ya trabaja ese músculo; si solo lo trabaja como secundario,
// hasta 2 series más si con eso alcanza; y al final, ejercicios nuevos. mas: { posición en r.slots: series }.
// cubre: igual, pero las series propias de r que hacen falta. También van como «Pendiente»: si no, parece que se pueden saltar.
function planDia(r) {
  const mas = {}, cubre = {}, slots = r.slots.map((d, i) => ({ i, d, e: EX[d.alts[0]] })).filter(x => x.e && !x.d.recup);
  const hechas = PEND_DATOS ? PEND_DATOS.ses.filter(s => s.id !== PEND_DATOS.sid).map(s => s.rutina_id) : [];
  const delDia = semIds(semRecup()).map(id => RUT.find(x => x.id === id)).filter(x => x === r || !hechas.includes(x.id));
  const f = faltaDe(pendDe(r), planSemana(delDia));
  const baja = (e, n) => { e.p.forEach(m => { if (f[m]) f[m] -= n; }); e.s.forEach(m => { if (f[m]) f[m] -= n * .5; }); };
  delDia.filter(x => x !== r).forEach(x => x.slots.forEach(d => { if (EX[d.alts[0]] && !d.recup) baja(EX[d.alts[0]], d.sets); }));
  const pide = () => Object.keys(f).filter(m => f[m] >= 1).sort((a, b) => f[b] - f[a]);
  ['p', 's'].forEach(k => pide().forEach(m => { if (f[m] >= 1) slots.forEach(x => {
    while (x.e[k].includes(m) && f[m] > 0 && (cubre[x.i] || 0) < x.d.sets) { cubre[x.i] = (cubre[x.i] || 0) + 1; baja(x.e, 1); }
  }); }));
  let total = 0; const suma = (x, n) => { mas[x.i] = (mas[x.i] || 0) + n; total += n; baja(x.e, n); };
  const menos = xs => xs.sort((a, b) => (mas[a.i] || 0) - (mas[b.i] || 0))[0];
  pide().forEach(m => { if (f[m] < 1) return; while (f[m] > 0 && total < COMODIN.maxSeries) {
    const x = menos(slots.filter(x => x.e.p.includes(m) && (mas[x.i] || 0) < COMODIN.maxSets)); if (!x) break; suma(x, 1);
  } });
  pide().forEach(m => {
    const n = Math.ceil(f[m] / .5), x = menos(slots.filter(x => x.e.s.includes(m) && !mas[x.i])); if (f[m] >= 1 && x && n <= 2 && total + n <= COMODIN.maxSeries) suma(x, n);
  });
  const queda = {}; pide().forEach(m => { queda[m] = f[m]; });
  return { cubre, mas, nuevos: planComodin(queda, { ...COMODIN, maxSeries: COMODIN.maxSeries - total, fuera: new Set(slots.map(x => x.d.alts[0])) }) };
}
// ¿la serie i del ejercicio es de las que hacen falta? Las propias del día comodín van primero; las sumadas, al final
const esPend = (si, i) => i < ((S.pendDia || {})[si] || 0) || i >= nS(si) - nPend(si);
const faltanPend = si => Array.from({ length: nS(si) }, (_, i) => i).filter(i => i >= logsFor(si).length && esPend(si, i)).length;
const nPend = si => DAY[si] && DAY[si].pendCom ? nS(si) : Math.min((S.pend || {})[si] || 0, Math.max(0, (S.extra || {})[si] || 0));
let PEND_DATOS = null; // sesiones y series con que se calcula, para rehacerlo si cambia la semana sin leer todo de nuevo
function pendientesSemana(ses, ser, lunes, sid) {
  PEND_DATOS = { ses: ses.filter(s => new Date(s.inicio) >= lunes), ser, lunes, sid };
  const { t, ex } = calcPend(); PEND_EX = ex; return t;
}
// al cambiar los días de la semana cambia lo que quedó pendiente
function rehacerPend() {
  if (!PEND_LISTO) return;
  const { t, ex } = calcPend(); PEND = t; PEND_EX = ex; armarComodin();
}
// Cada rutina propia en esta semana. saltadas: veces que tenía día, ese día ya pasó y no se hizo; vienen: las que faltan
// de hoy en adelante. Los días anteriores a crear la rutina no se deben (van como si vinieran, para no pedirlos por la
// meta) y, si la persona cumple sin el día comodín, los de ese día no cuentan. Sin ninguna rutina con día, cada una va una vez en la semana (igual que revisar_volumen del conector).
function rutSemana() {
  if (!PEND_DATOS) return [];
  const { ses, ser, lunes, sid } = PEND_DATOS, conSeries = new Set(ser.map(x => x.sesion_id)), conDias = [0, 1, 2, 3, 4, 5, 6].some(d => semIds(d).length);
  return RUT.filter(r => !interna(r)).map(r => {
    const suyas = ses.filter(s => s.rutina_id === r.id && conSeries.has(s.id));
    if (!conDias) return { r, saltadas: 0, vienen: suyas.some(s => s.id !== sid) ? 0 : 1 };
    let pasados = 0, total = 0;
    semDiasDe(r.id).forEach(d => {
      const fin = new Date(lunes); fin.setDate(fin.getDate() + d + 1);
      if (S.comodinAparte && d === semRecup()) return;
      total++; if (fin <= new Date() && r.creado && new Date(r.creado) < fin) pasados++;
    });
    return { r, saltadas: Math.max(0, pasados - suyas.length), vienen: Math.max(0, total - Math.max(pasados, suyas.filter(s => s.id !== sid).length)) };
  });
}
const rutSaltadas = () => rutSemana().filter(x => x.saltadas > 0).map(x => ({ r: x.r, n: x.saltadas }));
// series por músculo de las rutinas que todavía vienen esta semana; delDia: las del día comodín, que se cuentan aparte
function planSemana(delDia = []) {
  const t = {};
  rutSemana().forEach(({ r, vienen }) => { const n = vienen - (!S.comodinAparte && delDia.includes(r) ? 1 : 0); if (n > 0) r.slots.forEach(d => {
    const e = EX[d.alts[0]]; if (!e || d.recup) return; e.p.forEach(m => t[m] = (t[m] || 0) + d.sets * n); e.s.forEach(m => t[m] = (t[m] || 0) + d.sets * n * .5);
  }); });
  return t;
}
// t: series pendientes por músculo; ex: por ejercicio. sinRut: rutina saltada que se va a hacer ahora, se descuenta una vez
function calcPend(sinRut) {
  const t = {}, porEx = {}, { ses, ser, sid } = PEND_DATOS; if (sinPend()) return { t, ex: porEx };
  const add = (id, k) => { const e = EX[id]; if (!e) return; porEx[id] = (porEx[id] || 0) + k; e.p.forEach(m => t[m] = (t[m] || 0) + k); e.s.forEach(m => t[m] = (t[m] || 0) + k * .5); };
  ses.forEach(s => {
    if (s.id === sid) return;
    const xs = ser.filter(x => x.sesion_id === s.id && !x.drop_de); if (!xs.length) return;
    // si la persona cumple sin el día comodín, la rutina de ese día es extra: no deja nada pendiente y todo lo que hace recupera
    const dias = semDiasDe(s.rutina_id), extra = S.comodinAparte && dias.length && dias.every(d => d === semRecup());
    const r = extra ? null : RUT.find(x => x.id === s.rutina_id && !interna(x)), porSlot = {};
    xs.forEach(x => (porSlot[x.slot_id] = porSlot[x.slot_id] || []).push(x));
    if (r) r.slots.forEach(d => { const h = porSlot[d.id] || [], f = d.sets - h.length; if (f > 0) add(h.length ? h[0].ejercicio_id : d.alts[0], f); });
    Object.entries(porSlot).forEach(([sl, h]) => { const d = r && r.slots.find(x => x.id === sl); h.slice(d ? d.sets : 0).forEach(x => add(x.ejercicio_id, -1)); });
  });
  rutSaltadas().forEach(({ r, n }) => { const k = r.id === sinRut ? n - 1 : n; if (k) r.slots.forEach(d => add(d.alts[0], d.sets * k)); });
  Object.keys(t).forEach(m => { if (t[m] < 1) delete t[m]; });
  const ex = {}; Object.entries(porEx).forEach(([id, n]) => { if (n >= 1 && EX[id].p.some(m => t[m])) ex[id] = Math.round(n); });
  return { t, ex };
}
// Lo que falta por músculo, sin pasar del mínimo de la semana: lo pendiente y, con plan (lo que viene en la semana),
// también lo que las rutinas no alcanzan a cubrir de la meta
function faltaDe(pend, plan) {
  if (sinPend()) return {};
  const hecho = weekly(false), falta = {};
  Object.keys(META).forEach(m => {
    if (!META[m]) return;
    const f = META[m][0] - (hecho[m] || 0), n = Math.min(f, Math.max(pend[m] || 0, plan ? f - (plan[m] || 0) : 0)); if (n >= 1) falta[m] = n;
  });
  return falta;
}
// Qué proponer hoy: primero sumar series a un ejercicio de la rutina que trabaje ese músculo; si ninguno lo trabaja,
// agregar un ejercicio que cubra lo que falta (falta tríceps y pecho → un press). Nunca pasa del mínimo de la semana.
function recupSug() {
  const r = RUT[S.rut]; if (!r || interna(r) || S.recupNo) return null;
  const mas = DAY.map((d, si) => [exOf(si), d.recup ? Math.max(nS(si), logsFor(si).length) : ((S.extra || {})[si] || 0)]), cut = cutSet();
  return sugPend(pendDe(r), weekly(true), mas, viewOrder().filter(si => !DAY[si].recup && !cut.has(si)).map(si => ({ si, e: exOf(si) })));
}
// pend: lo pendiente por músculo; proj: la semana contando la rutina; mas: [ejercicio, series] que ya se le sumaron; filas: ejercicios que pueden llevar más
function sugPend(pend, proj, mas, filas) {
  const hoy = {}, rem = {};
  mas.forEach(([e, k]) => { if (k > 0) { e.p.forEach(m => hoy[m] = (hoy[m] || 0) + k); e.s.forEach(m => hoy[m] = (hoy[m] || 0) + k * .5); } });
  Object.entries(pend).forEach(([m, p]) => { let f = p - (hoy[m] || 0); if (META[m]) f = Math.min(f, META[m][0] - (proj[m] || 0)); if (f >= 1) rem[m] = f; });
  if (!Object.keys(rem).length) return null;
  const sets = [];
  filas.forEach(({ si, e }) => {
    const ms = e.p.filter(m => rem[m] >= 1); if (!ms.length) return;
    const n = Math.min(2, Math.round(Math.max(...ms.map(m => rem[m]))));
    for (let i = 0; i < n; i++) [[e.p, 1], [e.s, .5]].forEach(([xs, k]) => xs.forEach(m => { if (rem[m]) rem[m] -= k; }));
    sets.push({ si, n });
  });
  const queda = {}; Object.entries(rem).forEach(([m, f]) => { if (f >= 1) queda[m] = f; });
  const ex = Object.keys(queda).length ? planComodin(queda, { maxEj: 2, maxSeries: 6, minSets: 1, maxSets: 3 }) : [];
  return sets.length || ex.length ? { sets, ex } : null;
}
// Lo pendiente al final del resumen de una rutina, antes de empezarla, con el tiempo extra (Italo 2026-12-26).
// Es lo mismo que sale adentro: lo que se suma solo (aplicarPend) y lo que se propone (recupSug). El tiempo no cuenta
// las series propias de la rutina que hacen falta el día comodín (cubre): esas ya están en los minutos de la rutina.
function pendResumen(r, esComDia) {
  if (!PEND_LISTO || !r || interna(r)) return null;
  let filas, mas = {}, nuevos;
  if (esComDia) { const p = planDia(r); ({ mas, nuevos } = p); filas = comDiaSuma(r); }
  else {
    const pend = pendDe(r), slots = r.slots.map((d, si) => ({ si, d, e: EX[d.alts[0]] })).filter(x => x.e), com = planComodin(faltaDe(pend));
    slots.forEach(({ si, d }) => { const c = com.find(c => c.alts[0] === d.alts[0]); if (c) mas[si] = c.sets; });
    const proj = weekly(false);
    slots.forEach(({ si, d, e }) => { const n = d.sets + (mas[si] || 0); e.p.forEach(m => proj[m] = (proj[m] || 0) + n); e.s.forEach(m => proj[m] = (proj[m] || 0) + n * .5); });
    const g = sugPend(pend, proj, slots.map(({ si, e }) => [e, mas[si] || 0]), slots) || { sets: [], ex: [] };
    g.sets.forEach(x => { mas[x.si] = (mas[x.si] || 0) + x.n; }); nuevos = g.ex;
    filas = [...slots.filter(x => mas[x.si]).map(x => [x.e.n, `+${mas[x.si]} serie${mas[x.si] > 1 ? 's' : ''}`]), ...nuevos.map(d => [EX[d.alts[0]].n, `${d.sets} × ${rangoTxt(d)}`])];
  }
  return filas.length ? { filas, min: Math.round(Object.entries(mas).reduce((t, [si, n]) => t + serMins(r.slots[si], n, r.slots[si].sets), 0) + nuevos.reduce((t, d) => t + serMins(d, d.sets) + cambioMins(), 0)) } : null;
}
function pendResumenHtml(r, esComDia) {
  const g = pendResumen(r, esComDia); if (!g) return '';
  return `<div class="eyebrow rut-pend-t rut-pend-min"><span>${esComDia ? 'Día comodín · Series pendientes' : 'Pendiente de la semana'}</span>${g.min ? `<span class="nw">+${g.min}\u00a0min</span>` : ''}</div><ol class="rut-exs rut-pend">${g.filas.map(([n, t]) => `<li><span>${esc(n)}</span><span class="small nw">${t}</span></li>`).join('')}</ol>`;
}
function recupHtml() {
  const g = recupSug(); if (!g) return '';
  const ser = n => `${n} serie${n > 1 ? 's' : ''}`;
  const fila = (nombre, sub, a, v) => `<div class="recup-it"><span style="min-width:0"><b>${esc(nombre)}</b><span class="small muted">${sub}</span></span><button class="recup-add" data-a="${a}" data-v="${v}" aria-label="Agregar ${esc(nombre)}">+</button></div>`;
  return `<section class="recup"><div class="recup-top"><span class="eyebrow">Pendiente de la semana</span><button class="recup-x" data-a="recupNo" aria-label="Ocultar">×</button></div>
    ${g.sets.map(x => fila(exOf(x.si).n, `+${ser(x.n)}`, 'recupSet', `${x.si},${x.n}`)).join('')}
    ${g.ex.map(d => { const e = EX[d.alts[0]]; return fila(e.n, `${ser(d.sets)} · ${e.p.map(m => MUS[m]).join(', ')}`, 'recupEj', `${d.alts[0]},${d.sets}`); }).join('')}
  </section>`;
}
function comodinId() {
  const k = `gym-comodin-${DB && DB.cuenta.usuario() ? DB.cuenta.usuario().id : 'invitado'}`;
  try { let id = localStorage.getItem(k); if (!id) { id = nuevoId(); localStorage.setItem(k, id); } return id; } catch { return nuevoId(); }
}
// Se puede quitar por lo que queda de la semana (Franco 2026-12-27): ajustes.datos.comodinNo es el lunes de la semana en que se quitó.
// Lo pendiente que se suma dentro de tus rutinas sigue igual.
// En una semana suave, mínima o adaptada no se acumula nada: lo que falta ya está repartido (adaptar.js)
const sinPend = () => semTipo() !== 'normal' || !!adaptaHoy();
const semanaDeHoy = () => diaKey(lunesDe(new Date()));
function comodinQuitar(v) { S.comodinNo = v; enCola(() => DB.ajustes.guardar({ comodinNo: v })); armarComodin(); }
function armarComodin() { armarComodinSolo(); armarAdapta(); }
function armarComodinSolo() {
  const k = RUT.findIndex(r => r.auto && !r.adap);
  if (k >= 0 && enCurso(k)) return; // el que estás haciendo no cambia hasta terminarlo
  const ids = ['rut', 'edRut', 'lastDone'].map(x => [x, RUT[S[x]] && RUT[S[x]].id]);
  const ver = S.rutVer != null && RUT[S.rutVer] ? RUT[S.rutVer].id : null;
  const antes = k >= 0 ? RUT.splice(k, 1)[0] : null;
  // sin rutinas propias no hay nada que completar: antes, con una sola serie anotada, armaba una de 18 (Franco 2026-12-27)
  const hay = PEND_LISTO && S.comodinNo !== semanaDeHoy() && RUT.some(r => !interna(r) && r.slots.length);
  const slots = hay ? planComodin(faltaDe(PEND, planSemana())) : [];
  if (slots.length) RUT.push({ id: antes ? antes.id : comodinId(), name: 'Series pendientes', auto: true, last: antes ? antes.last : null, slots });
  ids.forEach(([x, id]) => { const i = RUT.findIndex(r => r.id === id); S[x] = i >= 0 ? i : Math.min(S[x], RUT.length - 1); });
  if (ver) { const i = RUT.findIndex(r => r.id === ver); S.rutVer = i >= 0 ? i : null; }
  if (S.edSheet && antes && RUT[S.edRut] && RUT[S.edRut].id === antes.id) S.edSheet = false;
  if (!S.logs.length && !S.startAt) useDay(S.rut);
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const PEND_ACC = {
  comodinQuitar() { S.semHoja = null;
    if (enCurso(RUT.findIndex(r => r.auto && !r.adap))) return;
    comodinQuitar(semanaDeHoy()); avisoBreve('Series pendientes ya no sale esta semana', () => { comodinQuitar(null); render(); });
  },
  recupNo() { S.recupNo = true; },
  recupSet(v) { const [j, n] = v.split(',').map(Number); if (!DAY[j]) return; S.extra = S.extra || {}; S.extra[j] = (S.extra[j] || 0) + n; S.fold[j] = false; if (j === S.si) S.draft = makeDraft(j); },
  recupEj(v) {
    // va solo en la sesión de hoy: no queda guardado en la rutina (se saca al terminar)
    const [id, n] = v.split(','); if (!EX[id]) return;
    const order = viewOrder(), d = nuevoSlot(id); d.sets = +n || 1; d.recup = true; d.alts = [id, ...sugAlts(d)].slice(0, 3);
    DAY.push(d); const j = DAY.length - 1; order.push(j); S.view = order; S.fold[j] = false; if (j === S.si) S.draft = makeDraft(j);
  },
};
