// Semana adaptada: repartir lo que falta en los días que de verdad se puede entrenar, y dejar una rutina siempre en un lugar
// (Franco 2026-12-29). De dónde sale cada número: ciencia/numeros.json y docs/planificacion.md. Se carga ANTES que el código
// principal y comparte sus nombres (S, EX, RUT…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
//
// En la cuenta (ajustes.datos): adapta { l: lunes, dias: [4, 5], min: 60 } y rutLugar { rutina: lugar }. Hay dos formas:
//   mapa: tus rutinas enteras caben, una por día. Son las mismas de siempre, en otro día solo por esta semana (7 listas de id).
//   ids { '4': id } y cambio [[4, 6]]: hay menos días que rutinas o menos tiempo, y se juntan en sesiones nuevas. No se guarda el
//   reparto: se calcula de nuevo con cada sesión, así lo que no se hizo pasa solo al día siguiente.
// Nunca dos entrenamientos el mismo día (Francois 2026-12-30). Tus rutinas guardadas no se tocan. El lunes ya no vale.
const PISO_SEM = 4;     // series semanales por músculo que van primero (Iversen 2021)
const TOPE_SESION = 10; // series de un músculo en una sesión (Schoenfeld: 8 a 10; sobre 11 no se nota una mejora clara, Remmert 2025)
const MISMO_EJ = 5;     // series de un mismo ejercicio en un día (criterio)

const adaptaHoy = () => S.adapta && S.adapta.l === claveDia(lunesHoy()) ? S.adapta : null;
const rutAdap = d => RUT.filter(r => r.adap && r.adap.d === d && r.slots.length);
// rutinas de un día de esta semana: en una semana adaptada, de hoy en adelante mandan las repartidas
// (parte: el plan se creó ese día, así que antes no había nada que hacer)
const semDe = d => { const a = adaptaHoy(); if (!a) return semIds(d); if (a.mapa) return a.parte > d ? [] : adaptaMapa(d); return d >= hoyDia() && d < 7 ? rutAdap(d).map(r => r.id) : a.parte > d ? [] : semIds(d); };
const adaptaMapa = d => (adaptaHoy()?.mapa?.[d] || []).filter(id => RUT.some(r => r.id === id && !interna(r)));

// ---------- Qué falta ----------
// Los ejercicios de tus rutinas de esta semana con las series que quedan. dia: el que tenían; k: dónde se hacen.
// enCurso: la sesión abierta cuenta como hecha, para no repetir sus series en otro día.
function adaptaFalta() {
  const tipo = semTipo(), hechas = {}, abierta = RUT[S.rut] && enCursoAhora() ? RUT[S.rut] : null;
  if (PEND_DATOS) PEND_DATOS.ses.filter(s => s.id !== PEND_DATOS.sid).forEach(s => PEND_DATOS.ser.forEach(x => { if (x.sesion_id === s.id && !x.drop_de && x.slot_id) hechas[x.slot_id] = (hechas[x.slot_id] || 0) + 1; }));
  if (abierta) DAY.forEach((d, si) => { hechas[d.id] = (hechas[d.id] || 0) + Math.max(nS(si), logsFor(si).length); });
  const de = d => adaptaHoy()?.mapa ? adaptaMapa(d) : semIds(d), conDias = [0, 1, 2, 3, 4, 5, 6].some(d => de(d).length), xs = []; let g = 0;
  const suma = (r, dia) => { g++; r.slots.forEach(d => {
    const e = EX[d.alts[0]]; if (!e || d.recup) return;
    const n = serSem(d.sets, tipo), ya = Math.min(n, hechas[d.id] || 0); hechas[d.id] = (hechas[d.id] || 0) - ya;
    xs.push({ d, e, dia, r, g, k: rutLugarDe(r), n: n - ya, de: n });
  }); };
  if (conDias) for (let d = 0; d < 7; d++) { if (!(S.comodinAparte && d === semRecup())) de(d).forEach(id => suma(RUT.find(r => r.id === id), d)); }
  else RUT.filter(r => !interna(r)).forEach(r => suma(r, null));
  // una rutina con el 80 % de sus series hechas está hecha (la misma medida del visto en la semana)
  const hecho = {}; xs.forEach(x => { const t = hecho[x.g] ??= [0, 0]; t[0] += x.de - x.n; t[1] += x.de; });
  return xs.filter(x => x.n > 0 && hecho[x.g][0] < hecho[x.g][1] * .8);
}
// ¿Caben tus rutinas enteras, una por día? Entonces no se inventa nada: van las mismas, separando los mismos músculos (reparto.js)
function adaptaEnteras(dias, min, todo) {
  const gs = [...new Set(todo.map(x => x.g))].map(g => { const xs = todo.filter(x => x.g === g); return { xs, r: xs[0].r, d: xs[0].dia, mus: musDirectos(xs.map(x => x.d)) }; });
  if (!gs.length || gs.length > dias.length || gs.some(g => g.xs.some(x => x.n < x.de) || rutMins(g.xs.map(x => ({ ...x.d, sets: x.n }))) > (min || SIN_TOPE) + 5)) return null;
  const van = Reparto.ordenar(gs, dias, { previas: semPrevias(), suyos: gs.map(g => g.d) }), mapa = Array.from({ length: 7 }, () => []);
  gs.forEach((g, i) => { if (van[i] != null) mapa[van[i]].push(g.r.id); }); return mapa;
}
const enCursoAhora = () => S.logs.length > 0 || !!S.startAt;
const adaptaMeta = m => META[m] ? META[m][0] * semMeta(lunesHoy()) : 0;
const sumaMus = (t, e, n) => { e.p.forEach(m => t[m] = (t[m] || 0) + n); e.s.forEach(m => t[m] = (t[m] || 0) + n * .5); };

// ---------- El reparto ----------
// Con menos días o menos tiempo que rutinas, se juntan serie por serie, en tres vueltas: primero que cada músculo llegue a 4 en la
// semana, después a tu meta y al final lo que pedían tus rutinas. En cada paso va la serie que más cubre por minuto: por eso los
// ejercicios de varios músculos salen primero. Límites: una sesión por día y en un solo lugar, el tiempo que tienes y 10 series de un
// músculo por sesión. Las piernas se separan un día si se puede (Sousa 2024). El orden exacto es criterio: ningún estudio lo fija.
// → { dias: [{ d, k, t, mus, items }], mapa (si caben enteras), mus, queda }
const adaptaLibre = d => d >= hoyDia() && !(d === hoyDia() && (ACTIV.dias.has(diaNum(new Date())) || enCursoAhora()));
function adaptaReparto(dias, min) {
  const todo = adaptaFalta(), libres = dias.filter(adaptaLibre), mapa = adaptaEnteras(libres, min, todo), ya = { ...weekly(enCursoAhora()) };
  const mus = va => Object.keys(META).filter(m => META[m]).map(m => ({ m, ya: ya[m] || 0, va: va[m] || 0, meta: adaptaMeta(m) }));
  if (mapa) {
    const va = { ...ya }, usa = new Set();
    const D = libres.map(d => { const y = { d, t: 0, mus: {}, items: [] }, id = mapa[d][0]; if (!id) return y;
      const g = todo.find(x => x.r.id === id && !usa.has(x.g)).g; usa.add(g); const xs = todo.filter(x => x.g === g); xs.forEach(x => { sumaMus(y.mus, x.e, x.n); sumaMus(va, x.e, x.n); });
      return Object.assign(y, { r: xs[0].r, k: xs[0].k, t: rutMins(xs.map(x => ({ ...x.d, sets: x.n }))), items: xs.map(x => ({ d: x.d, k: x.k, n: x.n, dia: x.dia })) }); });
    return { dias: D, mapa, mus: mus(va), queda: 0 };
  }
  // un lugar por día. Si hay ejercicios de varios, se prueba cuántos días dar a cada uno y gana lo que mejor cubre la semana;
  // con menos días que lugares, los del que queda fuera se cambian por otros que se puedan hacer donde sí se entrena
  const ks = [...new Set(todo.map(x => x.k))], peso = k => todo.reduce((a, x) => a + (x.k === k ? serMins(x.d, x.n) : 0), 0); ks.sort((a, b) => peso(b) - peso(a));
  const van = ks.slice(0, Math.max(1, libres.length)), n = libres.length, planes = [];
  const parte = (i, quedan, xs) => { if (i === van.length - 1) { planes.push([...xs, quedan]); return; } for (let a = 1; a <= quedan - (van.length - 1 - i); a++) parte(i + 1, quedan - a, [...xs, a]); };
  if (van.length && n) parte(0, n, []);
  const alterna = cu => { const q = [...cu], out = []; while (out.length < n) { const i = q.map((_, i) => i).filter(i => q[i] > 0).sort((a, b) => (van[a] === out.at(-1)) - (van[b] === out.at(-1)) || q[b] - q[a])[0]; q[i]--; out.push(van[i]); } return out; };
  const nota = R => R.mus.reduce((a, x) => a + (x.meta ? 3 * Math.min(1, x.va / Math.min(PISO_SEM, x.meta)) + Math.min(1, x.va / x.meta) : 0), 0);
  let mejor = null; (planes.length ? planes : [[]]).forEach(cu => { const R = adaptaJunta(todo, libres, min, alterna(cu), ya, mus); if (!mejor || nota(R) > nota(mejor) + 1e-9) mejor = R; });
  // lo que la persona cambió de día en esta semana
  (adaptaHoy()?.cambio || []).forEach(([a, b]) => { const x = mejor.dias.find(y => y.d === a), z = mejor.dias.find(y => y.d === b); if (x && z) { x.d = b; z.d = a; } }); mejor.dias.sort((a, b) => a.d - b.d);
  return mejor;
}
function adaptaJunta(todo0, dias, min, lugar, ya, mus) {
  const van = new Set(lugar), usados = new Set(todo0.filter(x => van.has(x.k)).map(x => x.d.alts[0]));
  const todo = todo0.map(x => {
    if (van.has(x.k) || !lugar.length) return { ...x };
    const id = lugarMejor(x.d, lugar[0], usados); if (!id) return { ...x, sin: true }; usados.add(id);
    return { ...x, k: lugar[0], e: EX[id], d: { ...x.d, alts: [id, ...x.d.alts.filter(y => y !== id && lugarOk(lugar[0], EX[y]))].slice(0, MAXALT), type: EX[id].comp ? 'comp' : 'iso', name: EX[id].n, ...(sinCarga(id) ? { liv: true } : {}) } };
  });
  const xs = todo.filter(x => !x.e.cardio && !x.sin), cs = todo.filter(x => x.e.cardio && !x.sin), previas = semPrevias();
  const D = dias.map((d, i) => ({ d, k: lugar[i], t: 0, mus: {}, items: [] })), va = { ...ya };
  const minutos = (x, it, n) => serMins(x.d, n, it ? it.n : 0) + (it ? 0 : cambioMins());
  // ¿las piernas quedarían en dos días seguidos?
  const seguido = (x, y) => x.e.p.some(m => Reparto.PIERNAS.includes(m)) && [...D.filter(z => z !== y).map(z => [z.d, z.mus]), ...Object.entries(previas).map(([d, m]) => [+d, m])].some(([d, m]) => Math.abs(d - y.d) === 1 && Reparto.PIERNAS.some(p => (m[p] || 0) >= 2)) ? 1 : 0;
  const dia = x => {
    const cabe = D.filter(y => {
      if (y.k !== x.k) return false;
      const it = y.items.find(i => i.d.alts[0] === x.d.alts[0]);
      if (it && it.n >= MISMO_EJ || y.t + minutos(x, it, 1) > (min || SIN_TOPE) + .5) return false;
      return x.e.p.every(m => (y.mus[m] || 0) + 1 <= TOPE_SESION) && x.e.s.every(m => (y.mus[m] || 0) + .5 <= TOPE_SESION);
    });
    // sigue donde ya empezó; si no, en un día sin ese mismo ejercicio, donde ese músculo tenga menos series y quede más tiempo
    const rep = y => y.items.some(i => i.d.alts[0] === x.d.alts[0]) ? 1 : 0, lleno = y => Math.max(...x.e.p.map(m => y.mus[m] || 0)) / TOPE_SESION + y.t / (min || 60);
    return cabe.find(y => y === x.en) || !x.en && cabe.sort((a, b) => rep(a) - rep(b) || seguido(x, a) - seguido(x, b) || lleno(a) - lleno(b) || (b.d === x.dia) - (a.d === x.dia))[0] || null;
  };
  const vuelta = tope => { for (;;) {
    let mejor = null;
    xs.forEach(x => {
      if (x.n < 1) return;
      const g = tope ? [[x.e.p, 1], [x.e.s, .5]].reduce((a, [ms, k]) => a + ms.reduce((b, m) => { const q = tope(m), f = q - (va[m] || 0); return b + (f > 0 ? Math.min(k, f) * f / q : 0); }, 0), 0) : 1;
      // una serie de más solo porque ayuda de refilón a otro músculo no vale: su músculo principal tiene que necesitarla
      if (!g || tope && !x.e.p.some(m => tope(m) - (va[m] || 0) > 0)) return;
      const y = dia(x); if (!y) return;
      const it = y.items.find(i => i.d.alts[0] === x.d.alts[0]), p = g / minutos(x, it, 1);
      if (!mejor || p > mejor.p + 1e-9) mejor = { x, y, it, p };
    });
    if (!mejor) return;
    const { x, y, it } = mejor; y.t += minutos(x, it, 1); x.n--; x.en = y; sumaMus(va, x.e, 1); sumaMus(y.mus, x.e, 1);
    if (it) it.n++; else y.items.push({ d: x.d, k: x.k, n: 1, dia: x.dia });
  } };
  vuelta(m => Math.min(PISO_SEM, adaptaMeta(m))); vuelta(adaptaMeta); vuelta(null);
  // el cardio va al final, con lo que quede de tiempo: en su día si cabe, o en el que tenga más espacio
  cs.forEach(x => {
    const y = D.filter(y => y.k === x.k && !y.items.some(i => i.d.alts[0] === x.d.alts[0]) && y.t + minutos(x, null, 1) <= (min || SIN_TOPE) + .5).sort((a, b) => (b.d === x.dia) - (a.d === x.dia) || a.t - b.t)[0];
    if (y) { y.t += minutos(x, null, 1); y.items.push({ d: x.d, k: x.k, n: 1, dia: x.dia }); x.n--; }
  });
  const orden = i => slotCardio(i.d) ? -1 : PRANK[i.d.prio] ?? 0;
  D.forEach(y => { y.items.sort((a, b) => orden(b) - orden(a)); });
  return { dias: D, mus: mus(va), queda: todo.reduce((a, x) => a + x.n, 0) };
}
// Las sesiones de la semana adaptada cuando hubo que juntar rutinas: una por día, en un solo lugar.
// Viven solo en el celular, como Series pendientes. La que estás haciendo no cambia hasta terminarla.
function armarAdapta() {
  const a = adaptaHoy(), abierta = enCursoAhora() && RUT[S.rut]?.adap ? RUT[S.rut] : null;
  const ids = ['rut', 'edRut', 'lastDone', 'rutVer'].map(x => [x, RUT[S[x]] && RUT[S[x]].id]);
  for (let i = RUT.length - 1; i >= 0; i--) if (RUT[i].adap && RUT[i] !== abierta) RUT.splice(i, 1);
  if (a && !a.mapa && PEND_LISTO) {
    // el día que ya se entrenó no recibe otra sesión (adaptaLibre)
    const idDe = d => a.ids?.[d] || a.ids?.[Object.keys(a.ids || {}).find(c => c.startsWith(`${d}:`))]; // «4:gym» era la forma de antes
    adaptaReparto(a.dias, a.min).dias.forEach(y => {
      const id = idDe(y.d); if (!id || !y.items.length || abierta?.id === id) return;
      const slots = y.items.map(i => ({ ...i.d, sets: i.n, alts: [...i.d.alts], reps: [...i.d.reps], bi: undefined }));
      RUT.push({ id, name: adaptaNombre(slots), auto: true, adap: { d: y.d, k: y.k }, last: null, slots });
    });
  }
  ids.forEach(([x, id]) => { if (id == null) return; const i = RUT.findIndex(r => r.id === id); S[x] = i >= 0 ? i : x === 'rutVer' ? null : Math.max(0, Math.min(S[x], RUT.length - 1)); });
  if (!S.logs.length && !S.startAt && RUT.length) useDay(S.edSheet ? S.edRut : S.rut);
}
// Un nombre corto y conocido: el de una lista de zonas («Espalda · Tríceps») no cabía en la semana y repetido confundía
function adaptaNombre(slots) {
  const t = { p: 0, e: 0, i: 0, a: 0 }; slots.forEach(d => { const m = EX[d.alts[0]]?.p[0]; if (m) t[Reparto.PIERNAS.includes(m) ? 'p' : ['pecho', 'lat', 'tri', 'front'].includes(m) ? 'e' : ['abs', 'obl'].includes(m) ? 'a' : 'i'] += d.sets; });
  const n = t.p + t.e + t.i; if (!n) return t.a ? 'Abdomen' : slots.some(slotCardio) ? 'Cardio' : '';
  return t.p / n >= .75 ? 'Pierna' : t.p / n > .2 ? 'Cuerpo completo' : t.e / n >= .8 ? 'Empuje' : t.i / n >= .8 ? 'Tirón' : 'Torso';
}
function adaptaPoner(v) { S.adapta = v; enCola(() => DB.ajustes.guardar({ adapta: v })); rehacerPend(); }
function adaptaCon(dias, min) {
  const { mapa } = adaptaReparto(dias, min), ids = {}, parte = adaptaHoy()?.parte; if (!mapa) dias.forEach(d => { ids[d] = nuevoId(); });
  // de los días que ya pasaron queda lo que se hizo; lo que se saltó ya va en los que vienen
  if (mapa) for (let d = 0; d < 7; d++) if (!adaptaLibre(d)) mapa[d] = [...new Set(HIST.filter(h => diaNum(h.f) === lunesHoy() + d && RUT.some(r => r.id === h.rid && !interna(r))).map(h => h.rid))];
  S.semDia = null; adaptaPoner({ l: claveDia(lunesHoy()), dias, min, suya: true, ...(mapa ? { mapa } : { ids }), ...(parte != null ? { parte } : {}) });
}

// ---------- Mover, cambiar y quitar en la semana ----------
// Lo mismo arrastrando que con los botones (Francois 2026-12-30). Si el día de llegada ya tiene una, se cambian entre ellas: así nunca
// quedan dos el mismo día. En una semana adaptada vale solo por esta semana; si no, queda así todas las semanas.
const semSolo = () => planEsta() && !!adaptaHoy();
const semNombre = id => { if (id === SEM_COMODIN) return 'Series pendientes'; const r = RUT.find(x => x.id === id); return r ? sinPlan(r.name) : ''; };
function semAntes() { const sem = semNorm(S.semana), a = S.adapta || null; return () => { S.semana = sem; semGuardar(); adaptaPoner(a); render(); }; }
// cambia solo esta semana, aunque no estuviera adaptada: lo que quedó sin hacer un día no cambia las semanas que vienen
function semEsta(id, de, a) {
  const w = adaptaHoy(), mapa = [0, 1, 2, 3, 4, 5, 6].map(d => [...semDe(d)]); mapa[de] = mapa[de].filter(x => x !== id); if (a != null) mapa[a] = [id];
  adaptaPoner({ ...(w || { l: claveDia(lunesHoy()), min: S.temporada?.min || 0 }), dias: [...new Set([...(w ? w.dias : [0, 1, 2, 3, 4, 5, 6].filter(d => mapa[d].length)), ...(a != null ? [a] : [])])].sort((p, q) => p - q), mapa });
}
function semMover(id, de, a) {
  // lo que quedó sin hacer un día que ya pasó va a un día libre, solo por esta semana: no se cambia por otra, que quedaría en el pasado
  if (a < 7 && de < 7 && semIdo(de)) {
    if (semIdo(a) || semDe(a).length) { avisoBreve(semIdo(a) ? 'Ese día ya pasó' : `El ${SEM_L[a].toLowerCase()} ya tiene ${semNombre(semDe(a)[0])}. Elige un día libre`); return; }
    const volver = semAntes(); semEsta(id, de, a);
    S.semDia = a; S.rutVer = null; avisoBreve(`${semNombre(id)}: esta semana, el ${SEM_L[a].toLowerCase()}`, volver); return;
  }
  const w = adaptaHoy(), solo = semSolo(), volver = semAntes(), otra = semDe(a)[0], n = semNombre(id), n2 = otra && otra !== id ? semNombre(otra) : '';
  if (solo && !w.mapa) { // sesiones juntadas: se cambian los días, y el contenido se calcula igual
    const x = { ...w, ids: { ...w.ids } }; if (rutAdap(a).length) x.cambio = [...(w.cambio || []), [de, a]]; else { x.dias = [...w.dias.filter(d => d !== de && d !== a), a].sort((p, q) => p - q); x.ids[a] = nuevoId(); }
    adaptaPoner(x);
  } else {
    const xs = solo ? w.mapa.map(l => [...l]) : semNorm(S.semana);
    if (de < 7) { const van = xs[a].filter(x => x !== id); xs[de] = [...xs[de].filter(x => x !== id), ...van]; xs[a] = [id]; } else if (!xs[a].includes(id)) xs[a].push(id);
    if (solo) adaptaPoner({ ...w, mapa: xs }); else { S.semana = xs; semGuardar(); }
  }
  S.semDia = a; S.rutVer = null; const dia = d => SEM_L[d].toLowerCase();
  avisoBreve(`${n}: ${solo ? 'esta semana, el' : 'ahora va el'} ${dia(a)}${n2 && de < 7 ? `. ${n2} pasa al ${dia(de)}` : ''}`, volver);
}
function semSacar(id, d) {
  const w = adaptaHoy(), solo = semSolo(), volver = semAntes(), n = semNombre(id);
  if (semIdo(d) && !w) semEsta(id, d); else if (solo) adaptaPoner(w.mapa ? { ...w, mapa: w.mapa.map((l, i) => i === d ? l.filter(x => x !== id) : l) } : { ...w, dias: w.dias.filter(x => x !== d) });
  else { semQuitar(id, d); semGuardar(); }
  avisoBreve(`${n} ya no va el ${SEM_L[d].toLowerCase()}${solo || semSolo() ? ' esta semana' : ''}`, volver);
}

// ---------- La ventana ----------
const adaptaPuede = () => PEND_LISTO && !sinRutinas() && adaptaFalta().length > 0;
function adaptaAbrir() {
  const a = adaptaHoy(), hoy = hoyDia(), entrenado = ACTIV.dias.has(diaNum(new Date()));
  // de partida, los días que ya tenías puestos de hoy en adelante; si no queda ninguno, hoy
  let dias = a ? a.dias.filter(adaptaLibre) : [0, 1, 2, 3, 4, 5, 6].filter(d => adaptaLibre(d) && semIds(d).length);
  if (!dias.length) dias = [entrenado && hoy < 6 ? hoy + 1 : hoy];
  const largo = Math.max(0, ...tempRuts().map(r => rutMins(r.slots))) || 60;
  S.adF = { dias, min: a ? a.min : S.temporada?.min ?? Math.ceil(largo / 5) * 5 };
}
const diasTxt = ds => lista(ds.map(d => d === hoyDia() ? 'hoy' : SEM_L[d].toLowerCase()));
function adaptaSheet() {
  const f = S.adF, hoy = hoyDia(), p = adaptaReparto(f.dias, f.min), dias = p.dias.filter(y => y.items.length), baja = p.mus.filter(x => x.va < x.meta - .25), piso = baja.filter(x => x.va < Math.min(PISO_SEM, x.meta) - .25);
  const varios = new Set(dias.map(y => y.k)).size > 1, quedan = f.dias.filter(adaptaLibre).length - dias.length;
  const filaDia = y => { const n = y.items.reduce((a, i) => a + (slotCardio(i.d) ? 0 : i.n), 0), car = y.items.reduce((a, i) => a + (slotCardio(i.d) ? minSlot(i.d) * 60 : 0), 0);
    return `<li><b>${y.d === hoy ? 'Hoy' : SEM_L[y.d]}</b><span><b>${esc(y.r ? sinPlan(y.r.name) : adaptaNombre(y.items.map(i => ({ ...i.d, sets: i.n }))))}</b><small class="muted">${hechoTxt(n, car)}${varios ? ` · ${esc(lugarDe(y.k).n)}` : ''}</small></span><span class="small nw">~${Math.round(y.t)}&nbsp;min</span></li>`; };
  const barra = x => { const w = v => Math.min(100, Math.round(v / x.meta * 100)), falta = x.va < x.meta - .25;
    return `<div class="ad-m" role="img" aria-label="${MUS[x.m]}: llevas ${fmt(x.ya)}, terminas con ${fmt(x.va)} de ${fmt(x.meta)}"><span>${MUS[x.m]}</span><i><b style="width:${w(x.va)}%"></b><b class="ya" style="width:${w(x.ya)}%"></b></i><span class="nw${falta ? ' ad-falta' : ''}">${fmt(Math.round(x.va * 2) / 2)}/${fmt(Math.round(x.meta * 2) / 2)}</span></div>`; };
  const res = !f.dias.length ? 'Elige al menos un día.' : !dias.length ? 'Ya no queda nada por repartir esta semana.'
    : p.mapa ? `Haces tus rutinas enteras, una por día.${quedan > 0 ? ` ${quedan > 1 ? `Te sobran ${quedan} días` : 'Te sobra 1 día'} para descansar.` : ''}`
    : !baja.length ? 'Con esto llegas a tu meta en todos los músculos.'
    : !p.queda ? 'Cabe todo lo que te faltaba de tus rutinas.'
    : piso.length ? `${lista(piso.map(x => MUS[x.m]))} ${piso.length === 1 ? 'queda' : 'quedan'} con menos de ${PISO_SEM} series, el mínimo recomendado. Suma tiempo o un día si puedes.`
    : `${baja.length === p.mus.length ? '' : `Llegas a tu meta en ${p.mus.length - baja.length} de ${p.mus.length} músculos. `}${baja.length === p.mus.length ? 'Todos' : 'Los demás'} quedan con ${PISO_SEM} series o más. Lo que no cabe se suelta y el lunes partes normal.`;
  return `<div class="sheet-bg" data-a="adCerrar"><div class="sheet pick ad-sheet" data-a="noop" role="dialog" aria-label="Adaptar esta semana">
    <h2>¿Qué días puedes entrenar?</h2>
    <div class="ad-dias" role="group" aria-label="Días que te quedan">${[0, 1, 2, 3, 4, 5, 6].map(d => `<button class="fil-chip${f.dias.includes(d) ? ' on' : ''}" data-a="adDia" data-v="${d}" aria-pressed="${f.dias.includes(d)}" aria-label="${SEM_L[d]}${d === hoy ? ', hoy' : ''}"${adaptaLibre(d) ? '' : ' disabled'}>${DIAS_1[d]}${d === hoy ? `<small>${adaptaLibre(d) ? 'hoy' : 'hecho'}</small>` : ''}</button>`).join('')}</div>
    <section class="temp-q"><h2>¿Cuánto tiempo cada día?</h2>${tiempoHtml(f.min, 'adMin')}</section>
    ${dias.length ? `<ul class="ad-plan">${dias.map(filaDia).join('')}</ul><p class="ad-res${piso.length ? ' ad-falta' : ''}" aria-live="polite">${res}</p>
    <details class="pl-mus"><summary>Series por músculo</summary><div class="ad-mus">${p.mus.map(barra).join('')}</div><p class="small muted ad-ley"><i class="ya"></i>Ya hiciste<i></i>Lo que harás</p></details>` : `<p class="ad-res" aria-live="polite">${res}</p>`}
    <button class="btn primary block" data-a="adPoner"${dias.length ? '' : ' disabled'}>Adaptar mi semana</button>
    ${adaptaHoy() ? '<button class="btn ghost block" data-a="adQuitar">Volver a mi semana de siempre</button>' : '<p class="small muted">Vale solo por esta semana. Tus rutinas no cambian.</p><button class="btn ghost block" data-a="tempTipo" data-v="suave">Mejor una semana de descarga</button><p class="small muted">La mitad de las series, con el mismo peso, para recuperarte.</p>'}
    ${fuentesHtml(['pedersen2024', 'pelland2026', 'nippard_descarga', 'yang2018', 'remmert2025', 'schoenfeld_sesion', 'iversen2021', 'sousa2024', 'feigenbaum_perdido', 'sbs_adaptar'])}
  </div></div>`;
}
// lo que dice la línea de la semana (semanaLinea, en temporada.js) cuando está adaptada
function adaptaTxt() {
  const faltaron = diasSaltados(); if (faltaron.length) return [saltadosTxt(faltaron), 'Reparte lo que falta en los días que puedas'];
  const quedan = [0, 1, 2, 3, 4, 5, 6].filter(d => adaptaLibre(d) && semDe(d).length);
  if (adaptaHoy().parte != null && !adaptaHoy().suya) return quedan.length ? ['¿Cambió tu semana?', `Te toca ${diasTxt(quedan)}. Elige otros días`] : ['Esta semana ya está', 'Tu plan sigue el lunes'];
  return ['Semana adaptada', quedan.length ? `Te queda ${diasTxt(quedan)}` : 'Hiciste lo que cabía. El lunes partes normal'];
}

// ---------- Una rutina siempre en el mismo lugar ----------
const rutLugarDe = r => { const k = r?.adap?.k || (S.rutLugar || {})[r?.id]; return k ? lugarDe(k).k : lugarBase(); };
function rutLugarPoner(id, k) {
  const x = { ...(S.rutLugar || {}) }; if (k === lugarBase()) delete x[id]; else x[id] = k;
  S.rutLugar = x; enCola(() => DB.ajustes.guardar({ rutLugar: x })); rehacerPend();
}
// los ejercicios de una rutina como se harán en su lugar: { número: ejercicio } solo los que cambian (null: no hay con qué)
// lo que la persona ya hizo en ese lugar va primero (versiones.js)
function rutCambios(r, k = rutLugarDe(r)) {
  const x = verFijos(r, k), usados = new Set([...r.slots.map(d => d.alts[0]).filter(id => EX[id] && lugarOk(k, EX[id])), ...Object.values(x)]);
  r.slots.forEach((d, i) => { if (x[i] || !EX[d.alts[0]] || lugarOk(k, EX[d.alts[0]])) return; x[i] = lugarMejor(d, k, usados); if (x[i]) usados.add(x[i]); });
  return x;
}
const rutLugarBtn = r => { const l = lugarDe(rutLugarDe(r)); return `<button class="lug-b rut-lug" data-a="lugAbrir" data-v="rut:${r.id}" aria-haspopup="dialog" aria-label="${esc(r.name)} se entrena en: ${l.n}. Cambiar"><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><b>${l.n}</b><span class="fold-chev" aria-hidden="true">›</span></button>`; };

// en la tarjeta de la rutina: dónde se hace y sus ejercicios como saldrán ahí
const rutLugarHtml = r => r.auto ? (r.adap && r.adap.k !== lugarBase() ? `<p class="small muted">En ${lugarDe(r.adap.k).m}</p>` : '') : rutLugarBtn(r);
// tipo: cómo es la semana que se mira; en una de descarga salen las series que de verdad tocan
// foto: con el dibujo de cada ejercicio, como en la página del plan
function rutLista(r, tipo = 'normal', foto = false, k) {
  const x = r.auto && !r.adap ? {} : rutCambios(r, k);
  return r.slots.map((d, i) => { const id = x[i] || d.alts[0], falta = x[i] === null;
    return `<li>${foto ? exFoto(id, 'pk-pic') : ''}<span>${esc((EX[id] || {}).n || d.name)}${falta ? ' <span class="muted">(ahí no hay cómo)</span>' : ''}</span><span class="small muted nw">${dosisTxt(x[i] && sinCarga(id) ? { ...d, liv: true } : d, serSem(d.sets, tipo), id)}</span></li>`; }).join('');
}

const ADAPTA_ACC = {
  adAbrir() { S.tiempoOtro = false; adaptaAbrir(); },
  adCerrar() { S.adF = null; },
  adDia(v) { const f = S.adF, d = +v; if (!f || !adaptaLibre(d)) return; f.dias = f.dias.includes(d) ? f.dias.filter(x => x !== d) : [...f.dias, d].sort((a, b) => a - b); },
  adMin(v) { if (S.adF) S.adF.min = tiempoOk(v); },
  adPoner() {
    const f = S.adF, era = S.adapta || null; if (!f || !f.dias.length) return;
    S.adF = null; adaptaCon(f.dias, f.min);
    avisoBreve('Semana adaptada', () => { adaptaPoner(era); render(); });
  },
  adQuitar() { S.adF = null; adaptaPoner(null); },
  lugRut(v) { const [id, k] = v.split(':'); if (RUT.some(r => r.id === id)) { lugarRutina(id, lugarDe(k).k); avisoBreve(`${RUT.find(r => r.id === id).name}: siempre en ${lugarDe(k).m}`); } },
};
