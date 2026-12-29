// Semana adaptada: repartir lo que falta en los días que de verdad se puede entrenar, y dejar una rutina siempre en un lugar
// (Franco 2026-12-29). De dónde sale cada número: ciencia/numeros.json y docs/planificacion.md. Se carga ANTES que el código
// principal y comparte sus nombres (S, EX, RUT…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
//
// En la cuenta (ajustes.datos): adapta { l: lunes, dias: [4, 5], min: 60, ids: { '4:gym': id } } y rutLugar { rutina: lugar }.
// No se guarda el reparto, solo los días y el tiempo: se calcula de nuevo con cada sesión, así lo que no se hizo pasa solo al
// día siguiente. Tus rutinas guardadas y los días de tu semana no se tocan. El lunes ya no vale.
const PISO_SEM = 4;     // series semanales por músculo que van primero (Iversen 2021)
const TOPE_SESION = 10; // series de un músculo en una sesión (Schoenfeld: 8 a 10; sobre 11 no se nota una mejora clara, Remmert 2025)
const MISMO_EJ = 5;     // series de un mismo ejercicio en un día (criterio)

const adaptaHoy = () => S.adapta && S.adapta.l === claveDia(lunesHoy()) ? S.adapta : null;
const rutAdap = d => RUT.filter(r => r.adap && r.adap.d === d && r.slots.length);
// rutinas de un día de esta semana: en una semana adaptada, de hoy en adelante mandan las repartidas
// (parte: el plan se creó ese día, así que antes no había nada que hacer)
const semDe = d => adaptaHoy() && d >= hoyDia() && d < 7 ? rutAdap(d).map(r => r.id) : adaptaHoy()?.parte > d ? [] : semIds(d);

// ---------- Qué falta ----------
// Los ejercicios de tus rutinas de esta semana con las series que quedan. dia: el que tenían; k: dónde se hacen.
// enCurso: la sesión abierta cuenta como hecha, para no repetir sus series en otro día.
function adaptaFalta() {
  const tipo = semTipo(), hechas = {}, abierta = RUT[S.rut] && enCursoAhora() ? RUT[S.rut] : null;
  if (PEND_DATOS) PEND_DATOS.ses.filter(s => s.id !== PEND_DATOS.sid).forEach(s => PEND_DATOS.ser.forEach(x => { if (x.sesion_id === s.id && !x.drop_de && x.slot_id) hechas[x.slot_id] = (hechas[x.slot_id] || 0) + 1; }));
  if (abierta) DAY.forEach((d, si) => { hechas[d.id] = (hechas[d.id] || 0) + Math.max(nS(si), logsFor(si).length); });
  const conDias = [0, 1, 2, 3, 4, 5, 6].some(d => semIds(d).length), xs = [];
  const suma = (r, dia) => r.slots.forEach(d => {
    const e = EX[d.alts[0]]; if (!e || d.recup) return;
    const n = serSem(d.sets, tipo), ya = Math.min(n, hechas[d.id] || 0); hechas[d.id] = (hechas[d.id] || 0) - ya;
    if (n > ya) xs.push({ d, e, dia, k: rutLugarDe(r), n: n - ya });
  });
  if (conDias) for (let d = 0; d < 7; d++) { if (!(S.comodinAparte && d === semRecup())) semIds(d).forEach(id => suma(RUT.find(r => r.id === id), d)); }
  else RUT.filter(r => !interna(r)).forEach(r => suma(r, null));
  return xs;
}
const enCursoAhora = () => S.logs.length > 0 || !!S.startAt;
const adaptaMeta = m => META[m] ? META[m][0] * semMeta(lunesHoy()) : 0;
const sumaMus = (t, e, n) => { e.p.forEach(m => t[m] = (t[m] || 0) + n); e.s.forEach(m => t[m] = (t[m] || 0) + n * .5); };

// ---------- El reparto ----------
// Serie por serie, en tres vueltas: primero que cada músculo llegue a 4 en la semana, después a tu meta y al final lo que pedían
// tus rutinas. En cada paso va la serie que más cubre por minuto: por eso los ejercicios de varios músculos salen primero.
// Límites: el tiempo que tienes y 10 series de un músculo por sesión. Los días seguidos valen igual (Yang 2018).
// El orden exacto y el día de cada ejercicio son criterio: ningún estudio lo fija.
function adaptaReparto(dias, min, cerrados = new Set()) {
  const todo = adaptaFalta(), xs = todo.filter(x => !x.e.cardio), cs = todo.filter(x => x.e.cardio), ya = { ...weekly(enCursoAhora()) }, hoy = hoyDia(), cargaHoy = {}, usado = {};
  if (PEND_DATOS) { const inicio = +new Date(new Date().setHours(0, 0, 0, 0)); PEND_DATOS.ser.forEach(x => { if (!x.drop_de && +new Date(x.hecha_en) >= inicio && EX[x.ejercicio_id]) sumaMus(cargaHoy, EX[x.ejercicio_id], 1); }); }
  const D = dias.filter(d => d >= hoy).map(d => ({ d, t: 0, mus: d === hoy ? { ...cargaHoy } : {}, items: [] }));
  // si hoy ya se hizo la parte de un lugar, lo que tomó se descuenta del tiempo del otro
  if (D[0]?.d === hoy) D[0].t = [...cerrados].some(c => +c.split(':')[0] === hoy) ? adaptaMinHoy() : 0;
  const va = { ...ya };
  const minutos = (x, it, n) => serMins(x.d, n, it ? it.n : 0) + (it ? 0 : cambioMins());
  const dia = x => {
    const cabe = D.filter(y => {
      if (cerrados.has(`${y.d}:${x.k}`)) return false;
      const it = y.items.find(i => i.k === x.k && i.d.alts[0] === x.d.alts[0]);
      if (it && it.n >= MISMO_EJ || y.t + minutos(x, it, 1) > (min || SIN_TOPE) + .5) return false;
      return x.e.p.every(m => (y.mus[m] || 0) + 1 <= TOPE_SESION) && x.e.s.every(m => (y.mus[m] || 0) + .5 <= TOPE_SESION);
    });
    // sigue donde ya empezó; si no, en un día sin ese mismo ejercicio, donde ese músculo tenga menos series y quede más tiempo
    const rep = y => y.items.some(i => i.d.alts[0] === x.d.alts[0]) ? 1 : 0, lleno = y => Math.max(...x.e.p.map(m => y.mus[m] || 0)) / TOPE_SESION + y.t / (min || 60);
    return cabe.find(y => y === x.en) || !x.en && cabe.sort((a, b) => rep(a) - rep(b) || lleno(a) - lleno(b) || (b.d === x.dia) - (a.d === x.dia))[0] || null;
  };
  const vuelta = tope => { for (;;) {
    let mejor = null;
    xs.forEach(x => {
      if (x.n < 1) return;
      const g = tope ? [[x.e.p, 1], [x.e.s, .5]].reduce((a, [ms, k]) => a + ms.reduce((b, m) => { const q = tope(m), f = q - (va[m] || 0); return b + (f > 0 ? Math.min(k, f) * f / q : 0); }, 0), 0) : 1;
      // una serie de más solo porque ayuda de refilón a otro músculo no vale: su músculo principal tiene que necesitarla
      if (!g || tope && !x.e.p.some(m => tope(m) - (va[m] || 0) > 0)) return;
      const y = dia(x); if (!y) return;
      const it = y.items.find(i => i.k === x.k && i.d.alts[0] === x.d.alts[0]), p = g / minutos(x, it, 1);
      if (!mejor || p > mejor.p + 1e-9) mejor = { x, y, it, p };
    });
    if (!mejor) return;
    const { x, y, it } = mejor; y.t += minutos(x, it, 1); x.n--; x.en = y; sumaMus(va, x.e, 1); sumaMus(y.mus, x.e, 1);
    if (it) it.n++; else y.items.push({ d: x.d, k: x.k, n: 1, dia: x.dia });
  } };
  vuelta(m => Math.min(PISO_SEM, adaptaMeta(m))); vuelta(adaptaMeta); vuelta(null);
  // el cardio va al final, con lo que quede de tiempo: en su día si cabe, o en el que tenga más espacio
  cs.forEach(x => {
    const y = D.filter(y => !cerrados.has(`${y.d}:${x.k}`) && !y.items.some(i => i.d.alts[0] === x.d.alts[0]) && y.t + minutos(x, null, 1) <= (min || SIN_TOPE) + .5).sort((a, b) => (b.d === x.dia) - (a.d === x.dia) || a.t - b.t)[0];
    if (y) { y.t += minutos(x, null, 1); y.items.push({ d: x.d, k: x.k, n: 1, dia: x.dia }); x.n--; }
  });
  const orden = i => slotCardio(i.d) ? -1 : PRANK[i.d.prio] ?? 0;
  D.forEach(y => { y.items.sort((a, b) => orden(b) - orden(a)); });
  const mus = Object.keys(META).filter(m => META[m]).map(m => ({ m, ya: ya[m] || 0, va: va[m] || 0, meta: adaptaMeta(m) }));
  return { dias: D, mus, queda: todo.reduce((a, x) => a + x.n, 0) };
}
// minutos de las sesiones adaptadas que ya se hicieron hoy
function adaptaMinHoy() {
  const ids = new Set(Object.values(adaptaHoy()?.ids || {})), hoy = diaKey(new Date()), vistos = {}; let t = 0;
  if (PEND_DATOS) PEND_DATOS.ses.filter(s => ids.has(s.rutina_id) && diaKey(new Date(s.inicio)) === hoy).forEach(s => PEND_DATOS.ser.forEach(x => {
    if (x.sesion_id !== s.id || x.drop_de || !EX[x.ejercicio_id]) return;
    if (esCardio(x.ejercicio_id)) { t += (x.reps || 0) / 60 + cambioMins(); return; }
    const d = { alts: [x.ejercicio_id], type: EX[x.ejercicio_id].comp ? 'comp' : 'iso' }, n = vistos[x.ejercicio_id] || 0; t += serMins(d, 1, n) + (n ? 0 : cambioMins()); vistos[x.ejercicio_id] = n + 1;
  }));
  return t;
}
// Las rutinas de la semana adaptada: una por día y, si ese día hay músculos que van en otro lugar, una por lugar.
// Viven solo en el celular, como Series pendientes. La que estás haciendo no cambia hasta terminarla.
function armarAdapta() {
  const a = adaptaHoy(), abierta = enCursoAhora() && RUT[S.rut]?.adap ? RUT[S.rut] : null;
  const ids = ['rut', 'edRut', 'lastDone', 'rutVer'].map(x => [x, RUT[S[x]] && RUT[S[x]].id]);
  for (let i = RUT.length - 1; i >= 0; i--) if (RUT[i].adap && RUT[i] !== abierta) RUT.splice(i, 1);
  if (a && PEND_LISTO) {
    const hechas = new Set(PEND_DATOS.ses.filter(s => s.id !== PEND_DATOS.sid && PEND_DATOS.ser.some(x => x.sesion_id === s.id)).map(s => s.rutina_id));
    const cerrados = new Set(Object.keys(a.ids || {}).filter(c => hechas.has(a.ids[c]) || abierta && abierta.id === a.ids[c]));
    adaptaReparto(a.dias, a.min, cerrados).dias.forEach(y => [...new Set(y.items.map(i => i.k))].forEach(k => {
      const id = a.ids?.[`${y.d}:${k}`]; if (!id) return;
      const slots = y.items.filter(i => i.k === k).map(i => ({ ...i.d, sets: i.n, alts: [...i.d.alts], reps: [...i.d.reps], bi: undefined }));
      RUT.push({ id, name: adaptaNombre(slots), auto: true, adap: { d: y.d, k }, last: null, slots });
    }));
  }
  ids.forEach(([x, id]) => { if (id == null) return; const i = RUT.findIndex(r => r.id === id); S[x] = i >= 0 ? i : x === 'rutVer' ? null : Math.max(0, Math.min(S[x], RUT.length - 1)); });
  if (!S.logs.length && !S.startAt && RUT.length) useDay(S.edSheet ? S.edRut : S.rut);
}
// por zona, las dos con más series («Pierna · Pecho»): con el nombre de cada músculo no cabía en la semana
const adaptaNombre = (slots, n = 2) => {
  const t = {}; slots.forEach(d => (EX[d.alts[0]]?.p || []).forEach(m => { const g = GRUPOS_MUS.find(x => x[1].includes(m)); if (g) t[g[0]] = (t[g[0]] || 0) + d.sets; }));
  return Object.keys(t).sort((a, b) => t[b] - t[a]).slice(0, n).join(' · ') || (slots.some(slotCardio) ? 'Cardio' : '');
};
function adaptaPoner(v) { S.adapta = v; enCola(() => DB.ajustes.guardar({ adapta: v })); rehacerPend(); }
function adaptaCon(dias, min, mas = {}) {
  const ids = {}; dias.forEach(d => LUGARES.forEach(l => { ids[`${d}:${l.k}`] = nuevoId(); }));
  S.semDia = null; adaptaPoner({ l: claveDia(lunesHoy()), dias, min, ids, ...mas });
}

// ---------- La ventana ----------
const adaptaPuede = () => PEND_LISTO && !sinRutinas() && adaptaFalta().length > 0;
function adaptaAbrir() {
  const a = adaptaHoy(), hoy = hoyDia(), entrenado = ACTIV.dias.has(diaNum(new Date()));
  // de partida, los días que ya tenías puestos de hoy en adelante; si no queda ninguno, hoy
  let dias = a ? a.dias.filter(d => d >= hoy) : [0, 1, 2, 3, 4, 5, 6].filter(d => d >= hoy && semIds(d).length && !(d === hoy && entrenado));
  if (!dias.length) dias = [entrenado && hoy < 6 ? hoy + 1 : hoy];
  const largo = Math.max(0, ...tempRuts().map(r => rutMins(r.slots))) || 60;
  S.adF = { dias, min: a ? a.min : S.temporada?.min ?? Math.ceil(largo / 5) * 5 };
}
const diasTxt = ds => lista(ds.map(d => d === hoyDia() ? 'hoy' : SEM_L[d].toLowerCase()));
function adaptaSheet() {
  const f = S.adF, hoy = hoyDia(), p = adaptaReparto(f.dias, f.min), dias = p.dias.filter(y => y.items.length), baja = p.mus.filter(x => x.va < x.meta - .25), piso = baja.filter(x => x.va < Math.min(PISO_SEM, x.meta) - .25);
  const varios = new Set(p.dias.flatMap(y => y.items.map(i => i.k))).size > 1;
  const filaDia = y => { const n = y.items.reduce((a, i) => a + (slotCardio(i.d) ? 0 : i.n), 0), car = y.items.reduce((a, i) => a + (slotCardio(i.d) ? minSlot(i.d) * 60 : 0), 0), ks = [...new Set(y.items.map(i => i.k))];
    return `<li><b>${y.d === hoy ? 'Hoy' : SEM_L[y.d]}</b><span class="small muted">${ks.map(k => `${varios ? `${lugarDe(k).n}: ` : ''}${esc(adaptaNombre(y.items.filter(i => i.k === k).map(i => ({ ...i.d, sets: i.n })), 3))}`).join('<br>')}</span><span class="small nw">${hechoTxt(n, car)}<br>~${Math.round(y.t)}&nbsp;min</span></li>`; };
  const barra = x => { const w = v => Math.min(100, Math.round(v / x.meta * 100)), falta = x.va < x.meta - .25;
    return `<div class="ad-m" role="img" aria-label="${MUS[x.m]}: llevas ${fmt(x.ya)}, terminas con ${fmt(x.va)} de ${fmt(x.meta)}"><span>${MUS[x.m]}</span><i><b style="width:${w(x.va)}%"></b><b class="ya" style="width:${w(x.ya)}%"></b></i><span class="nw${falta ? ' ad-falta' : ''}">${fmt(Math.round(x.va * 2) / 2)}/${fmt(Math.round(x.meta * 2) / 2)}</span></div>`; };
  const res = !f.dias.length ? 'Elige al menos un día.' : !dias.length ? 'Ya no queda nada por repartir esta semana.'
    : !baja.length ? 'Con esto llegas a tu meta en todos los músculos.'
    : !p.queda ? 'Cabe todo lo que te faltaba de tus rutinas.'
    : piso.length ? `${lista(piso.map(x => MUS[x.m]))} ${piso.length === 1 ? 'queda' : 'quedan'} con menos de ${PISO_SEM} series, el mínimo recomendado. Suma tiempo o un día si puedes.`
    : `${baja.length === p.mus.length ? '' : `Llegas a tu meta en ${p.mus.length - baja.length} de ${p.mus.length} músculos. `}${baja.length === p.mus.length ? 'Todos' : 'Los demás'} quedan con ${PISO_SEM} series o más. Lo que no cabe se suelta y el lunes partes normal.`;
  return `<div class="sheet-bg" data-a="adCerrar"><div class="sheet pick ad-sheet" data-a="noop" role="dialog" aria-label="Adaptar esta semana">
    <h2>¿Qué días puedes entrenar?</h2>
    <div class="ad-dias" role="group" aria-label="Días que te quedan">${[0, 1, 2, 3, 4, 5, 6].map(d => `<button class="fil-chip${f.dias.includes(d) ? ' on' : ''}" data-a="adDia" data-v="${d}" aria-pressed="${f.dias.includes(d)}" aria-label="${SEM_L[d]}${d === hoy ? ', hoy' : ''}"${d < hoy ? ' disabled' : ''}>${DIAS_1[d]}${d === hoy ? '<small>hoy</small>' : ''}</button>`).join('')}</div>
    <section class="temp-q"><h2>¿Cuánto tiempo cada día?</h2>${tiempoHtml(f.min, 'adMin')}</section>
    ${dias.length ? `<ul class="ad-plan">${dias.map(filaDia).join('')}</ul><p class="ad-res${piso.length ? ' ad-falta' : ''}" aria-live="polite">${res}</p>
    <div class="ad-mus">${p.mus.map(barra).join('')}</div><p class="small muted ad-ley"><i class="ya"></i>Ya hiciste<i></i>Lo que harás</p>` : `<p class="ad-res" aria-live="polite">${res}</p>`}
    <button class="btn primary block" data-a="adPoner"${dias.length ? '' : ' disabled'}>Adaptar mi semana</button>
    ${adaptaHoy() ? '<button class="btn ghost block" data-a="adQuitar">Volver a mi semana de siempre</button>' : '<p class="small muted">Vale solo por esta semana. Tus rutinas no cambian.</p><button class="btn ghost block" data-a="tempTipo" data-v="suave">Mejor una semana de descarga</button><p class="small muted">La mitad de las series, con el mismo peso, para recuperarte.</p>'}
    ${fuentesHtml(['pedersen2024', 'pelland2026', 'nippard_descarga', 'yang2018', 'remmert2025', 'schoenfeld_sesion', 'iversen2021', 'feigenbaum_perdido', 'sbs_adaptar'])}
  </div></div>`;
}
// lo que dice la línea de la semana (semanaLinea, en temporada.js) cuando está adaptada
function adaptaTxt() {
  const quedan = adaptaHoy().dias.filter(d => rutAdap(d).length);
  if (adaptaHoy().parte != null && quedan.length) return ['Tu plan parte esta semana', `Entrenas ${diasTxt(quedan)}. Toca para cambiar los días`];
  return ['Semana adaptada', quedan.length ? `Te queda ${diasTxt(quedan)}` : 'Hiciste lo que cabía. El lunes partes normal'];
}

// ---------- Una rutina siempre en el mismo lugar ----------
const rutLugarDe = r => { const k = r?.adap?.k || (S.rutLugar || {})[r?.id]; return k ? lugarDe(k).k : lugarBase(); };
function rutLugarPoner(id, k) {
  const x = { ...(S.rutLugar || {}) }; if (k === lugarBase()) delete x[id]; else x[id] = k;
  S.rutLugar = x; enCola(() => DB.ajustes.guardar({ rutLugar: x })); rehacerPend();
}
// los ejercicios de una rutina como se harán en su lugar: { número: ejercicio } solo los que cambian (null: no hay con qué)
function rutCambios(r) {
  const k = rutLugarDe(r), usados = new Set(r.slots.map(d => d.alts[0]).filter(id => EX[id] && lugarOk(k, EX[id]))), x = {};
  r.slots.forEach((d, i) => { if (!EX[d.alts[0]] || lugarOk(k, EX[d.alts[0]])) return; x[i] = lugarMejor(d, k, usados); if (x[i]) usados.add(x[i]); });
  return x;
}
const rutLugarBtn = r => { const l = lugarDe(rutLugarDe(r)); return `<button class="lug-b rut-lug" data-a="lugAbrir" data-v="rut:${r.id}" aria-haspopup="dialog" aria-label="${esc(r.name)} se entrena en: ${l.n}. Cambiar"><svg viewBox="0 0 24 24" aria-hidden="true">${l.i}</svg><b>${l.n}</b><span class="fold-chev" aria-hidden="true">›</span></button>`; };

// en la tarjeta de la rutina: dónde se hace y sus ejercicios como saldrán ahí
const rutLugarHtml = r => r.auto ? (r.adap && r.adap.k !== lugarBase() ? `<p class="small muted">En ${lugarDe(r.adap.k).n.toLowerCase()}</p>` : '') : rutLugarBtn(r);
// tipo: cómo es la semana que se mira; en una de descarga salen las series que de verdad tocan
function rutLista(r, tipo = 'normal') {
  const x = r.auto && !r.adap ? {} : rutCambios(r);
  return r.slots.map((d, i) => { const id = x[i] || d.alts[0], falta = x[i] === null;
    return `<li><span>${esc((EX[id] || {}).n || d.name)}${falta ? ' <span class="muted">(ahí no hay cómo)</span>' : ''}</span><span class="small muted nw">${dosisTxt(x[i] && sinCarga(id) ? { ...d, liv: true } : d, serSem(d.sets, tipo), id)}</span></li>`; }).join('');
}

const ADAPTA_ACC = {
  adAbrir() { S.tiempoOtro = false; adaptaAbrir(); },
  adCerrar() { S.adF = null; },
  adDia(v) { const f = S.adF, d = +v; if (!f || d < hoyDia()) return; f.dias = f.dias.includes(d) ? f.dias.filter(x => x !== d) : [...f.dias, d].sort((a, b) => a - b); },
  adMin(v) { if (S.adF) S.adF.min = tiempoOk(v); },
  adPoner() {
    const f = S.adF; if (!f || !f.dias.length) return;
    S.adF = null; adaptaCon(f.dias, f.min);
    avisoBreve('Semana adaptada', () => { adaptaPoner(null); render(); });
  },
  adQuitar() { S.adF = null; adaptaPoner(null); },
  lugRut(v) { const [id, k] = v.split(':'); if (RUT.some(r => r.id === id)) { rutLugarPoner(id, lugarDe(k).k); avisoBreve(`${RUT.find(r => r.id === id).name}: siempre en ${lugarDe(k).n.toLowerCase()}`); } },
};
