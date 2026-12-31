// Pantalla de Progreso y sus cálculos: cumplimiento, fuerza estimada, récords y constancia. Inicio y la sesión también usan
// los cálculos (cumpDatos, calcFuerza, avanceDe, calcRecords, recDeLog, fuerzaMini).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, HIST, META…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en PROGRESO_ACC.
// Puntaje de cumplimiento (propuesta, pesos ajustables): músculos 55 + días 25 + esfuerzo 20
// músculos = promedio de cada músculo de (series duras / mínimo semanal), con tope 1
// El puntaje es solo el cumplimiento de series semanales: promedio, por músculo, de series duras sobre su mínimo (con tope). Antes sumaba días y esfuerzo (Italo 2026-12-03).
const CUMP = { dias: 3 };
const setsRut = k => RUT[k] ? RUT[k].slots.reduce((a, d) => a + d.sets, 0) : 0;
const ptsSesion = h => Math.round(70 * h.sd + 30 * h.ri);
function cumpSemana(l) {
  const fin = new Date(l); fin.setDate(l.getDate() + 7);
  const ss = HIST.filter(h => h.f >= l && h.f < fin);
  const plan = RUT.slice(0, CUMP.dias).reduce((a, x, k) => a + setsRut(k), 0) || 1;
  const hechas = Math.round(ss.reduce((a, h) => a + h.sd * setsRut(h.k), 0));
  const dias = Math.min(1, ss.length / CUMP.dias), series = Math.min(1, hechas / plan);
  const esf = ss.length ? ss.reduce((a, h) => a + h.ri * h.sd * setsRut(h.k), 0) / Math.max(1, hechas) : 0;
  const mm = musSemana(l), mus = mm.reduce((a, x) => a + Math.min(1, x.a / x.b), 0) / (mm.length || 1); // sin metas: 0, no NaN
  return { n: ss.length, hechas, plan, dias, series, mus, esf: Math.min(1, esf), pts: Math.round(mus * 100), cur: fin > HOY };
}
// series duras por músculo en la semana (principal 1, secundario 0,5) sobre el mínimo semanal (META)
// Series de todos los músculos (también los que no tienen meta) entre l y l + dias.
function seriesMusculos(l, dias = 7, directas) {
  const fin = new Date(l); fin.setDate(l.getDate() + dias); const t = {};
  // series reales de cada sesión (sin las bajadas de un drop set)
  HIST.filter(h => h.f >= l && h.f < fin).forEach(h => h.ser.forEach(x => {
    const e = EX[x.ex]; if (!e) return;
    e.p.forEach(m => t[m] = (t[m] || 0) + 1); if (!directas) e.s.forEach(m => t[m] = (t[m] || 0) + .5);
  }));
  return t;
}
// Por músculo, ordenado por zona y con sus músculos dentro (Italo 2026-12-03)
const GRUPOS_MUS = [['Pierna', ['cuad', 'glu', 'isq', 'adu', 'pant']], ['Espalda', ['espalda', 'trap', 'lumbar']], ['Pecho', ['pecho']], ['Hombros', ['front', 'lat', 'post']], ['Bíceps', ['bi', 'ante']], ['Tríceps', ['tri']], ['Abdomen', ['abs']]];
// Brazos se separó en Bíceps (con antebrazo) y Tríceps (Franco 2026-12-11)
function porMusculoCumplimiento({ musR, ws }) {
  const curso = nivelSemanas(ws) === 'curso';
  const metas = new Map(musR.map(x => [x.m, x]));
  const totales = seriesMusculos(ws[0].f0, 7 * ws.length), dir = seriesMusculos(ws[0].f0, 7 * ws.length, true);
  const grupos = [...GRUPOS_MUS].sort((a, b) => (a[1].length === 1) - (b[1].length === 1));
  return grupos.map(([grupo, musculos]) => {
    const conMeta = musculos.map(m => metas.get(m)).filter(Boolean);
    const enMeta = conMeta.filter(x => x.a >= x.b).length;
    const abierto = !!S.cumpGrupo?.[grupo];
    const resumen = conMeta.length ? `${enMeta} de ${conMeta.length} en meta` : 'Sin metas';
    const orden = [...musculos].sort((a, b) => (metas.get(a)?.p ?? Infinity) - (metas.get(b)?.p ?? Infinity));
    return `<section class="pg-grupo">
      ${pgGrupo(grupo, resumen, 'cumpGrupo', abierto, conMeta.length && enMeta === conMeta.length ? 'pg-tono-sube' : 'muted')}
      ${abierto ? `<div class="pg-hijos">
        <div class="pg-fila-detalle pg-tabla-cump small muted"><span>Músculo</span><span>Series / mínimo</span><span>Faltan</span></div>
        ${orden.map(m => {
          const x = metas.get(m), faltan = x ? Math.max(0, x.b - x.a) : 0;
          return `<div class="pg-fila-detalle pg-tabla-cump">
            <span>${esc(x?.n || MUS[m] || m)}${ws.length === 1 && totales[m] && !x?.n ? `<small>${partesTxt(dir[m] || 0, totales[m])}</small>` : ''}</span>
            <span class="pg-valor">${x ? `${fmt(x.a)} / ${fmt(x.b)}` : fmt(totales[m] || 0)}</span>
            ${!x ? '<span class="small muted">Sin meta</span>' : faltan > 0 ? `<strong${curso ? '' : ' class="pg-tono-baja"'}>${fmt(faltan)}</strong>` : '<span class="pg-tono-sube" aria-label="Meta alcanzada">✓</span>'}
          </div>`;
        }).join('')}
      </div>` : ''}
    </section>`;
  }).join('');
}
function musSemana(l) {
  const t = seriesMusculos(l), parte = semMeta(diaNum(l)); // en una semana suave o mínima basta con menos (temporada.js)
  const junta = diaNum(l) < GLU_DESDE && META.isq; // antes, glúteos e isquiotibiales se medían juntos
  if (junta) { const fin = new Date(l); fin.setDate(l.getDate() + 7); t.isq = HIST.filter(h => h.f >= l && h.f < fin).reduce((a, h) => a + h.ser.reduce((x, y) => x + (EX[y.ex] ? serieJunta(EX[y.ex]) : 0), 0), 0); }
  return Object.keys(META).filter(m => !(junta && m === 'glu')).map(m => { const b = Math.round(META[m][0] * parte * 10) / 10; return { m, ...(junta && m === 'isq' ? { n: 'Isquios y glúteos' } : {}), a: Math.round((t[m] || 0) * 10) / 10, b, p: Math.min(100, Math.round((t[m] || 0) / b * 100)) }; });
}
const nivel = p => p >= 80 ? '' : p >= 60 ? 'mid' : 'low';
// Color de una o más semanas de cumplimiento. La semana en curso no se juzga antes de terminar: va en gris brillante ('curso', --neutro) mientras
// completarla todavía pueda subir el color, y en verde apenas llega (Franco 2026-12-26; antes cada lunes partía en rojo).
// Las semanas anteriores a tu primer entrenamiento tampoco se juzgan: 'antes', apenas una marca (Franco 2026-12-26).
function nivelSemanas(ws) {
  if (ws.every(x => x.antes)) return 'antes';
  const prom = f => Math.round(ws.reduce((a, x) => a + f(x), 0) / ws.length), va = nivel(prom(x => x.pts));
  return va && nivel(prom(x => x.cur ? 100 : x.pts)) !== va ? 'curso' : va;
}
// ---------- Fuerza estimada (Italo 2026-12-04) ----------
// Sobrecarga progresiva: de cada serie sale un máximo estimado (maxEstimado en ciencia.js; sin RIR no se calcula). Por ejercicio se toma la mejor serie de cada semana.
// El avance de un ejercicio compara su primera semana con la última dentro de las 12 semanas;
// el de un músculo promedia el avance de los ejercicios donde es principal.
// Así se pueden comparar elevaciones laterales con sentadilla (todo en %).
let FZA = { sem: [], ex: {} };
const soloCuerpo = id => EX[id]?.eq === 'Sin máquina' && !usaCuerpo(id) && !enSeg(id);
// Lo que se muestra de un punto: kilos estimados o, sin peso, las repeticiones que podrías hacer hasta el fallo
const fzaVal = p => p.sinKg ? p.reps + p.rir : p.v;
const fzaTxt = p => p.sinKg ? `${p.reps + p.rir} reps` : `${fmt(Math.round(p.v * 2) / 2)} kg`;
// Avance de varios ejercicios juntos, semana a semana. Cada uno se compara solo consigo mismo. Uno nuevo entra con lo que ya
// llevabas y desde ahí suma o resta lo suyo: cambiar de ejercicio, de lugar o de rutina no baja lo avanzado (Franco 2026-12-28).
function avanceConjunto(xs) {
  const parte = xs.map(() => null), media = w => { const vs = xs.flatMap((x, i) => parte[i] == null ? [] : [parte[i] * x.pts.filter(p => p.w <= w).at(-1).v / x.pts[0].v]); return vs.length ? vs.reduce((a, v) => a + v, 0) / vs.length : 1; };
  return FZA.sem.map((_, w) => {
    if (!xs.some(x => x.pts.some(p => p.w === w))) return null;
    const va = media(w); xs.forEach((x, i) => { if (x.pts[0].w === w) parte[i] = va; });
    return (media(w) - 1) * 100;
  });
}
const avancePct = xs => xs.length ? avanceConjunto(xs).filter(v => v != null).at(-1) : null;
function calcFuerza(ser, desde) {
  desde = new Date(desde); desde.setDate(desde.getDate() + 7); // 12 semanas: las 11 anteriores y la actual
  const nSem = Math.round((lunesDe(new Date()) - desde) / 6048e5) + 1;
  const sem = Array.from({ length: nSem }, (_, i) => { const f = new Date(desde); f.setDate(f.getDate() + 7 * i); return f; });
  const ex = {}, conKg = new Set(ser.filter(x => +x.peso).map(x => x.ejercicio_id));
  ser.forEach(x => {
    if (x.drop_de || !EX[x.ejercicio_id] || enSeg(x.ejercicio_id)) return; // por tiempo no hay 1RM que estimar
    // Sin peso (flexiones, sentadilla al aire): la carga es siempre la misma, así que el avance sale solo de las repeticiones.
    // El 1 no son kilos: se compara contra sí mismo y se muestra en repeticiones (Franco 2026-12-28).
    const sinKg = soloCuerpo(x.ejercicio_id) && !conKg.has(x.ejercicio_id);
    const kg = sinKg ? 1 : cargaEfectiva(x.ejercicio_id, kgDe(x.peso, x.unidad), x.peso_corporal_kg);
    if (!(kg > 0) || !x.reps) return;
    const w = Math.round((lunesDe(new Date(x.hecha_en)) - desde) / 6048e5);
    if (w < 0 || w >= nSem) return;
    const v = maxEstimado(x.ejercicio_id, kg, x.reps, x.rir); if (!v) return;
    const e = ex[x.ejercicio_id] = ex[x.ejercicio_id] || {};
    if (!e[w] || v > e[w].v) e[w] = { w, v, kg, reps: x.reps, rir: x.rir, sinKg };
  });
  const out = {};
  Object.entries(ex).forEach(([id, e]) => {
    const pts = Object.values(e).sort((a, b) => a.w - b.w);
    out[id] = { pts, sinKg: pts[0].sinKg, pct: pts.length >= 2 ? (pts[pts.length - 1].v / pts[0].v - 1) * 100 : null };
  });
  FZA = { sem, ex: out };
}
// ---------- Récords personales (2026-12-05) ----------
// Por ejercicio, en toda la historia: mayor peso, mejor fuerza estimada y más reps con cada peso.
// Un récord cuenta solo si el ejercicio ya tenía series de una sesión anterior (la primera vez no es récord).
// REC_BASE: lo de antes de la sesión en curso (para celebrar al marcar). REC: todo, con la lista de récords (Progreso).
let REC_BASE = {}, REC = { st: {}, ev: [] };
const recClave = kg => String(Math.round((kg || 0) * 4) / 4);
// En un ejercicio por tiempo (seg) no hay fuerza estimada, y los segundos se comparan aparte de las reps que se anotaban antes.
const recNuevo = id => ({ id, seg: enSeg(id), kg: 0, kgR: 0, kgF: null, fz: 0, fzS: null, reps: {} });
const recCopia = s => ({ ...s, reps: { ...s.reps } });
function recTipos(s, kg, r, rir, carga = kg) {
  const t = [];
  if (!r || esCardio(s.id)) return t; // en cardio no hay récords: más rato no es la meta
  if (kg > 0 && kg > s.kg + 1e-6) t.push('peso'); // de 0 (sin peso) a con lastre también cuenta
  const enS = s.seg && rir == null;
  if (!s.seg && carga > 0 && s.fz > 0 && maxEstimado(s.id, carga, r, rir) > s.fz + 0.05) t.push('fuerza');
  const k = s.reps[recClave(kg) + (enS ? 's' : '')]; if (k && r > k.r) t.push('reps');
  return t;
}
function recAplicar(s, kg, r, rir, f, carga = kg) {
  if (!r) return;
  const enS = s.seg && rir == null, mismo = Math.abs(kg - s.kg) < 1e-6;
  if (kg > s.kg + 1e-6 || mismo && (enS && !s.kgS || enS === !!s.kgS && r > s.kgR)) { s.kg = kg; s.kgR = r; s.kgF = f; s.kgS = enS; }
  if (!s.seg && carga > 0) { const v = maxEstimado(s.id, carga, r, rir); if (v > s.fz) { s.fz = v; s.fzS = { kg: carga, r, rir, f }; } }
  const c = recClave(kg) + (enS ? 's' : ''); if (!s.reps[c] || r > s.reps[c].r) s.reps[c] = { kg, r, f, enS };
}
function calcRecords(ser, sid) {
  const filas = ser.filter(x => !x.drop_de && EX[x.ejercicio_id] && !esCardio(x.ejercicio_id) && x.reps)
    .sort((a, b) => a.hecha_en < b.hecha_en ? -1 : a.hecha_en > b.hecha_en ? 1 : (a.numero || 0) - (b.numero || 0));
  const st = {}, base = {}, ses1 = {}, ev = {};
  filas.forEach(x => {
    const id = x.ejercicio_id, kg = kgDe(x.peso, x.unidad) ?? 0, f = new Date(x.hecha_en);
    const carga = cargaEfectiva(id, kg, x.peso_corporal_kg);
    const s = st[id] = st[id] || recNuevo(id); ses1[id] = ses1[id] || x.sesion_id;
    if (ses1[id] !== x.sesion_id) {
      const t = recTipos(s, kg, x.reps, x.rir, carga);
      if (t.length) { // un récord por ejercicio y sesión, con todos sus tipos
        const k = x.sesion_id + '|' + id, e = ev[k] = ev[k] || { id, f, t: [] };
        t.forEach(y => { if (!e.t.includes(y)) e.t.push(y); }); e.f = f;
      }
    }
    recAplicar(s, kg, x.reps, x.rir, f, carga);
    if (x.sesion_id !== sid) recAplicar(base[id] = base[id] || recNuevo(id), kg, x.reps, x.rir, f, carga);
  });
  REC_BASE = base;
  REC = { st, ev: Object.values(ev).sort((a, b) => b.f - a.f) };
}
// Récords que rompe una serie de la sesión en curso, contra lo de antes y las series previas de hoy.
function recDeLog(l) {
  if (!l || !l.r || !REC_BASE[l.ex]) return [];
  const s = recCopia(REC_BASE[l.ex]);
  for (const x of S.logs) { if (x === l) break; if (x.ex === l.ex) recAplicar(s, x.w || 0, x.r, x.rir, null, cargaEfectiva(x.ex, x.w, x.corporal)); }
  return recTipos(s, l.w || 0, l.r, l.rir, cargaEfectiva(l.ex, l.w, l.corporal));
}
// avance de un grupo de músculos: promedio de los ejercicios (sin repetir) donde alguno es principal
function avanceDe(ms) {
  const ids = Object.keys(FZA.ex).filter(id => FZA.ex[id].pct != null && EX[id].p.some(m => ms.includes(m)));
  return ids.length ? { pct: avancePct(ids.map(id => FZA.ex[id])), n: ids.length } : null;
}
const pctTxt = p => `${p > 0.05 ? '+' : p < -0.05 ? '−' : ''}${fmt(Math.abs(p))}%`;
// El promedio va sin decimales: es una estimación, y un decimal la haría parecer una medida exacta (Franco 2026-12-27)
const pctEst = p => Math.abs(p) < 1 ? pctTxt(p) : `${p > 0 ? '+' : '−'}${Math.round(Math.abs(p))}%`;
const fzaNivel = p => p > 0.5 ? 'sube' : p < -0.5 ? 'baja' : 'igual';
function fuerzaResumen() {
  const con = Object.values(FZA.ex).filter(x => x.pct != null);
  return { pct: avancePct(con), n: con.length, suben: con.filter(x => x.pct > 0.5).length };
}
function porMusculoFuerza() {
  const grupos = GRUPOS_MUS.map(([g, ms]) => ({ g, ms, avance: avanceDe(ms) }));
  grupos.sort((a, b) => (a.avance?.pct ?? Infinity) - (b.avance?.pct ?? Infinity));
  const valor = a => a ? pctTxt(a.pct) : 'Sin comparación';
  const tono = a => a ? `pg-tono-${fzaNivel(a.pct)}` : 'muted';
  const fila = (nombre, a) => `<div class="pg-fila-detalle"><span>${esc(nombre)}</span><strong class="pg-valor ${tono(a)}">${valor(a)}</strong></div>`;
  return grupos.map(({ g, ms, avance }) => {
    const abierto = !!S.fzaGrupo?.[g];
    return `<section class="pg-grupo">
      ${ms.length === 1 ? fila(g, avance) : pgGrupo(g, valor(avance), 'fzaGrupo', abierto, tono(avance))}
      ${abierto && ms.length > 1 ? `<div class="pg-hijos">${ms.map(m => fila(MUS[m] || m, avanceDe([m]))).join('')}</div>` : ''}
    </section>`;
  }).join('');
}
// gráfico de la fuerza estimada semana a semana de un ejercicio
function graficoFuerza(id) {
  const x = FZA.ex[id], N = FZA.sem.length, W = 320, H = 130, L = 34, R = 10, T = 12, B = 22;
  const vs = x.pts.map(fzaVal), lo0 = Math.min(...vs), hi0 = Math.max(...vs), pad = Math.max(1, (hi0 - lo0) * .15);
  const lo = Math.max(0, lo0 - pad), hi = hi0 + pad;
  const X = w => L + (N > 1 ? w / (N - 1) : .5) * (W - L - R), Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const linea = x.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.w).toFixed(1)},${Y(fzaVal(p)).toFixed(1)}`).join('');
  const sel = S.fzaPt != null && x.pts.find(p => p.w === S.fzaPt) || x.pts[x.pts.length - 1];
  const eje = [lo0, hi0].filter((v, i, a) => i === 0 || Math.abs(v - a[0]) > .5).map((v, i) => `<text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${Math.round(v)}</text>${i === 0 ? '' : `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>`}`).join('');
  const meses = FZA.sem.map((f, w) => w === 0 || w === N - 1 || w === Math.floor((N - 1) / 2) ? `<text x="${X(w)}" y="${H - 6}" text-anchor="${w === 0 ? 'start' : w === N - 1 ? 'end' : 'middle'}">${f.getDate()}/${f.getMonth() + 1}</text>` : '').join('');
  const f0 = FZA.sem[sel.w];
  return `<div class="fza-graf">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fuerza estimada de ${esc(EX[id].n)} por semana">
      <g class="eje">${eje}${meses}</g>
      <path class="lin" d="${linea}"/>
      ${x.pts.map(p => `<circle class="pt ${p === sel ? 'sel' : ''}" cx="${X(p.w)}" cy="${Y(fzaVal(p))}" r="${p === sel ? 5 : 3.5}"/><rect class="hit" x="${X(p.w) - 12}" y="0" width="24" height="${H}" data-a="fzaPt" data-v="${p.w}"><title>${fzaTxt(p)}</title></rect>`).join('')}
    </svg>
    <p class="small fza-pt"><b>${fzaTxt(sel)}</b> ${sel.sinKg ? 'hasta el fallo, estimadas' : 'estimados'} · semana del ${f0.getDate()}/${f0.getMonth() + 1} · mejor serie ${sel.sinKg ? `${sel.reps} reps` : `${fmt(sel.kg)} kg × ${sel.reps}`}${sel.rir != null ? ` a RIR ${sel.rir}` : ''}</p>
  </div>`;
}
function porEjercicioFuerza() {
  const ids = Object.keys(FZA.ex).sort((a, b) => (FZA.ex[b].pct ?? -1e9) - (FZA.ex[a].pct ?? -1e9));
  if (!ids.length) return '<p class="small muted">Todavía no hay series en estas semanas.</p>';
  // cada ejercicio con dos barras: su fuerza estimada al empezar (gris) y ahora (color), en kg (Italo 2026-12-05)
  const fila = (id, max) => {
    const x = FZA.ex[id], ab = S.fzaEx === id, pri = x.pts[0], ult = x.pts[x.pts.length - 1], tope = x.sinKg ? Math.max(...x.pts.map(fzaVal)) : max, w = p => (fzaVal(p) / tope * 100).toFixed(1);
    return `<div class="fza-ex ${ab ? 'abierto' : ''}">
      <button class="fza-ex-t fza-ex-b" data-a="fzaEx" data-v="${id}" aria-expanded="${ab}" aria-label="${esc(EX[id].n)}: de ${fzaTxt(pri)} a ${fzaTxt(ult)} estimados">
        <span class="m">${esc(EX[id].n)}</span><span class="v ${x.pct == null ? 'muted' : fzaNivel(x.pct)}">${x.pct == null ? '1 semana' : pctTxt(x.pct)}</span>
        ${x.pct == null ? '' : `<span class="fza-ab ini"><i style="width:${w(pri)}%"></i><em>${fzaTxt(pri)}</em></span>`}
        <span class="fza-ab ahora ${x.pct == null ? '' : fzaNivel(x.pct)}"><i style="width:${w(ult)}%"></i><em>${fzaTxt(ult)}</em></span>
      </button>
      ${ab ? graficoFuerza(id) : ''}
    </div>`;
  };
  // agrupados por la zona de su músculo principal, cerrados; se abren al tocarlos (Italo 2026-12-05)
  const zona = id => (GRUPOS_MUS.find(([, ms]) => ms.includes(EX[id].p[0])) || ['Otros'])[0];
  const zonas = [...GRUPOS_MUS.map(([g]) => g), 'Otros'].map(g => [g, ids.filter(id => zona(id) === g)]).filter(([, xs]) => xs.length);
  return zonas.map(([g, xs]) => {
    const ab = !!(S.fzaZona && S.fzaZona[g]), con = xs.filter(id => FZA.ex[id].pct != null);
    const prom = avancePct(con.map(id => FZA.ex[id]));
    return `<div class="fza-zona ${ab ? 'abierta' : ''}">
      <button class="fza-ex-t fza-zona-t" data-a="fzaZona" data-v="${g}" aria-expanded="${ab}"><span class="m"><span class="fold-chev ${ab ? 'open' : ''}" aria-hidden="true">›</span>${g}</span><span class="muted small">${xs.length} ejercicio${xs.length === 1 ? '' : 's'}</span><span class="v ${prom == null ? 'muted' : fzaNivel(prom)}">${prom == null ? '–' : pctTxt(prom)}</span></button>
      ${ab ? `<div class="fza-zona-l"><div class="legend fza-leg"><span><i class="ini"></i>Al empezar</span><span><i></i>Ahora</span></div>${(m => xs.map(id => fila(id, m)).join(''))(Math.max(1, ...xs.filter(id => !FZA.ex[id].sinKg).map(id => Math.max(...FZA.ex[id].pts.map(p => p.v)))))}</div>` : ''}
    </div>`;
  }).join('');
}
// Avance de fuerza: en Inicio va el resumen; el detalle está en la pestaña Progreso (Italo 2026-12-04)
// en Inicio, bajo el resumen, el mismo gráfico de línea de su página, como Cumplimiento con sus barras (Italo 2026-12-21)
function fuerzaMini() {
  const r = fuerzaResumen();
  return `<section class="inicio-seccion">
    <button class="cump-mini" data-a="pag" data-v="fza" aria-label="Ver el avance de fuerza">
      ${fuerzaCabeza(r)}
      <span class="cump-mini-v" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg></span>
    </button>
    ${r.n ? `<button class="fza-inicio" data-a="pag" data-v="fza" aria-label="Ver el avance de fuerza">${pgGraficoFuerza(curvaFuerza(Object.entries(FZA.ex).filter(([, x]) => x.pct != null)), FZA.sem)}</button>` : ''}
  </section>`;
}
const fuerzaCabeza = r => `<span class="fza-n ${r.pct == null ? '' : fzaNivel(r.pct)}"><b>${r.pct == null ? '–' : pctEst(r.pct)}</b><span>fuerza</span></span>
      <span class="cump-mini-t"><h2>Avance de fuerza</h2>
        <span class="small muted">${r.n ? `Estimado · ${r.suben}/${r.n} ejercicios subiendo` : 'Registra peso y reps 2 semanas para verlo'}</span></span>`;
// El último punto es el mismo % del título
const curvaFuerza = comparables => avanceConjunto(comparables.map(([, x]) => x));
// Lo mismo en palabras y con un ejercicio de ejemplo en kilos: el que tiene más semanas y sube parecido al promedio (Franco 2026-12-27).
// Los que usan el peso del cuerpo no sirven de ejemplo: sus kilos lo incluyen y confunden.
function fuerzaEnPalabras(r, comparables) {
  const xs = comparables.filter(([id, x]) => !usaCuerpo(id) && !x.sinKg), largo = Math.max(0, ...xs.map(([, x]) => x.pts.length));
  const ej = xs.filter(([, x]) => x.pts.length === largo).sort((a, b) => Math.abs(a[1].pct - r.pct) - Math.abs(b[1].pct - r.pct))[0];
  const nivel = fzaNivel(r.pct), num = pctEst(Math.abs(r.pct)).replace('+', '').replace('%', '&nbsp;%');
  const kg = ej && [ej[1].pts[0].v, ej[1].pts.at(-1).v].map(v => Math.round(v));
  return `<p class="fza-dice">${nivel === 'igual' ? 'En promedio, levantarías <b>casi lo mismo</b> que al empezar.' : `En promedio, levantarías <b>cerca de un ${num} ${nivel === 'sube' ? 'más' : 'menos'}</b> que al empezar.`}
    ${ej ? `<span class="small muted">Por ejemplo, ${esc(EX[ej[0]].n)}: ${kg[0] === kg[1] ? `sigue en unos ${kg[0]}&nbsp;kg` : `de unos ${kg[0]} a unos ${kg[1]}&nbsp;kg`}, si hicieras una sola repetición.</span>` : ''}</p>`;
}
// Para qué sirve al entrenar. Cuándo subir el peso es la regla de la app (DECISIONES, 2026-11-24) y respeta «Mensajes de guía».
function fuerzaGuia(r) {
  const n = fzaNivel(r.pct);
  return `<div class="fza-guia"><b>Úsalo como guía para entrenar</b>
    <ul class="small">
      <li>${n === 'sube' ? 'Vas subiendo: lo que haces está funcionando.' : n === 'baja' ? 'Vas bajando: mira abajo qué ejercicios bajan.' : 'Te mantienes: mira abajo qué ejercicios suben y cuáles no.'}</li>
      ${conAyuda('mensajes') ? '<li>Sube el peso cuando tu última serie llegue al tope de repeticiones y te queden 1 o 2.</li>' : ''}
      <li>Mira varias semanas juntas: una sola puede subir o bajar sin que signifique algo.</li>
    </ul></div>`;
}
function fuerzaDetalle() {
  const r = fuerzaResumen(), n = FZA.sem.length;
  const comparables = Object.entries(FZA.ex).filter(([, x]) => x.pct != null).sort((a, b) => a[1].pct - b[1].pct);
  const curva = curvaFuerza(comparables);
  const tit = pgTitulo('fza', 'Avance de fuerza', {
    valor: r.pct == null ? '–' : pctEst(r.pct),
    cls: r.pct == null ? '' : fzaNivel(r.pct),
    sub: `Estimado con tus series · ${n} semanas`,
    graf: miniLinea(curva),
  });
  if (pgPlegada('fza')) return tit;
  const extremo = (label, [id, x]) => pgDestacado(label, EX[id].n, pctTxt(x.pct), `pg-tono-${fzaNivel(x.pct)}`);
  const mayor = comparables.at(-1), menor = comparables[0];
  return `${tit}<div class="pg-datos">
    ${r.n ? fuerzaEnPalabras(r, comparables) + pgGraficoFuerza(curva, FZA.sem) + fuerzaGuia(r) : '<p class="small muted">Registra series con su RIR en dos semanas para comparar.</p>'}
    ${mayor && mayor[1].pct > 0.5 ? extremo('Mayor avance', mayor) : ''}
    ${menor && menor[1].pct < -0.5 ? extremo('Mayor baja', menor) : ''}
    <div class="pg-lista-detalle">
      ${pgEnlace('Ver detalle por músculo', 'fzaMusculo')}
      ${pgEnlace('Ver detalle por ejercicio', 'fzaEjercicio')}
      <button class="hs-row pg-enlace" data-a="fzaInfo" aria-haspopup="dialog"><span>Cómo se calcula</span><span class="fold-chev" aria-hidden="true">›</span></button>
    </div>
  </div>`;
}
function fzaInfoSheet() {
  const ej = [8, 10].map(n => maxEstimado('press_banca_barra', 60, n, 2));
  return `<div class="sheet-bg" data-a="fzaInfo"><div class="sheet" data-a="noop"><span class="eyebrow">Avance de fuerza</span><h2>Cómo se calcula</h2>
      <p class="small"><b>Es una estimación:</b> con el peso, las repeticiones y las que te quedaban (RIR) de tu mejor serie de cada semana, la app calcula cuánto podrías levantar una sola vez. No es una prueba ni un peso que tengas que intentar.</p>
      <p class="small"><b>Ejemplo en press de banca:</b> 60 kg × 8 y te quedaban 2 equivale a unos ${Math.round(ej[0])} kg una vez. 60 kg × 10 y te quedaban 2, a unos ${Math.round(ej[1])} kg: con el mismo peso, un ${Math.round((ej[1] / ej[0] - 1) * 100)} % más.</p>
      <p class="small"><b>Cuándo es más confiable:</b> en series de 10 repeticiones o menos y cerca del fallo. En series largas se equivoca más.</p>
      <p class="small"><b>El porcentaje:</b> compara tu primera semana con datos y la última, dentro de las últimas ${FZA.sem.length} semanas, y promedia tus ejercicios. Cada uno se compara solo consigo mismo. Uno nuevo parte desde lo que ya llevabas: cambiar de ejercicio no baja tu avance.</p>
      <p class="small"><b>Qué cuenta:</b> los ejercicios con peso y los que haces solo con tu cuerpo, como las flexiones: en esos cuentan las repeticiones que podrías hacer. Las dominadas y los fondos cuentan con tu peso corporal, si lo anotaste en Cuenta → Datos personales. No cuentan los que van por tiempo ni las series sin RIR.</p>
      <p class="small"><b>Por ejercicio:</b> toca uno para ver su gráfico semana a semana, y toca un punto para ver la mejor serie de esa semana.</p>
      <p class="small muted">Es distinto del cumplimiento: ese mide cuántas series haces; esto estima si estás levantando más.</p>
      <div class="fte">${fuenteLink('nuzzo2023')}</div>
      <button class="btn primary block" data-a="fzaInfo">Entendido</button></div></div>`;
}
// Récords en Progreso (2026-12-05): cuántos rompiste en 4 semanas y, por ejercicio, tus mejores marcas.
function recordsDetalle() {
  const kg = v => `${fmt(Math.round(v * 4) / 4)} kg`, fch = f => f ? `${f.getDate()}/${f.getMonth() + 1}` : '';
  const hace = d => { const f = new Date(); f.setDate(f.getDate() - d); return f; };
  const n4 = REC.ev.filter(e => e.f >= hace(28)).length, ult = REC.ev[0];
  const porSem = FZA.sem.map(f0 => { const f1 = new Date(f0); f1.setDate(f1.getDate() + 7); return REC.ev.filter(e => e.f >= f0 && e.f < f1).length; });
  const tit = pgTitulo('rec', 'Récords', { valor: String(n4), unidad: ' en 4 sem.', sub: ult ? `Último: ${esc(EX[ult.id].n)} · ${fch(ult.f)}` : 'Todavía sin récords', graf: miniBarras(porSem) }, '<span class="small muted">Toda tu historia</span><button class="info-i" data-a="recInfo" aria-label="Qué cuenta como récord">i</button>');
  if (pgPlegada('rec')) return tit;
  // ejercicios con su último récord primero; después el resto por nombre
  const ultRec = {}; REC.ev.forEach(e => { if (!ultRec[e.id]) ultRec[e.id] = e; });
  const ids = Object.keys(REC.st).sort((a, b) => ((ultRec[b] && ultRec[b].f) || 0) - ((ultRec[a] && ultRec[a].f) || 0) || EX[a].n.localeCompare(EX[b].n));
  if (!ids.length) return `${tit}<p class="small muted">Registra series para ver tus mejores marcas.</p>`;
  const fila = id => {
    const x = REC.st[id], e = ultRec[id], ab = S.recEx === id, nuevo = e && e.f >= hace(7);
    const etiqueta = w => usaCuerpo(id) ? pesoCuerpoTxt(w, 'kg') : w > 0 ? kg(w) : 'Sin peso';
    const reps = Object.values(x.reps).sort((a, b) => b.kg - a.kg || !!b.enS - !!a.enS).slice(0, 8), un = s => s ? ' s' : '';
    const mejor = reps[0];
    const top = x.kg > 0 ? `${usaCuerpo(id) ? '+' : ''}${kg(x.kg)} × ${x.kgR}${un(x.kgS)}` : `${mejor.r} ${mejor.enS ? 's' : 'reps'}`;
    return `<div class="fza-ex rec-ex ${ab ? 'abierto' : ''}">
      <button class="rec-ex-t" data-a="recEx" data-v="${id}" aria-expanded="${ab}">
        <span class="m">${nuevo ? '<span class="rec-m" aria-label="Récord esta semana">★</span> ' : ''}${esc(EX[id].n)}</span>
        <span class="v">${top}</span>
        <span class="small muted rec-sub">${x.fz ? `Fuerza est. ${kg(x.fz)}` : etiqueta(mejor.kg)}${e ? ` · último récord ${fch(e.f)}` : ''}</span>
      </button>
      ${ab ? `<div class="rec-det">
        ${x.kg > 0 ? `<p class="small"><b>${usaCuerpo(id) ? 'Mayor lastre' : 'Mayor peso'}:</b> ${kg(x.kg)} × ${x.kgR}${un(x.kgS)} · ${fch(x.kgF)}</p>` : ''}
        ${x.fzS ? `<p class="small"><b>Mejor fuerza estimada:</b> ${kg(x.fz)} (${kg(x.fzS.kg)} × ${x.fzS.r}${x.fzS.rir != null ? ` a RIR ${x.fzS.rir}` : ''}) · ${fch(x.fzS.f)}</p>` : ''}
        <p class="small"><b>${EX[id].seg ? 'Más tiempo' : 'Más reps'} con cada peso</b></p>
        <div class="rec-chips">${reps.map(c => `<span>${etiqueta(c.kg)} <b>× ${c.r}${EX[id].seg ? c.enS ? ' s' : ' reps' : ''}</b></span>`).join('')}</div>
      </div>` : ''}
    </div>`;
  };
  return `${tit}<div class="fza-lista rec-lista">${ids.map(fila).join('')}</div>`;
}
function recInfoSheet() {
  return `<div class="sheet-bg" data-a="recInfo"><div class="sheet" data-a="noop"><span class="eyebrow">Récords</span><h2>Qué cuenta como récord</h2>
      <p class="small"><b>Mayor peso:</b> levantaste más kilos que nunca en ese ejercicio.</p>
      <p class="small"><b>Mejor fuerza estimada:</b> tu serie vale más que cualquiera anterior, sumando peso, reps y RIR (la misma cuenta de Avance de fuerza).</p>
      <p class="small"><b>Más reps con un peso:</b> hiciste más repeticiones que nunca con un peso que ya habías usado. En los ejercicios por tiempo, más segundos.</p>
      <p class="small muted">La primera vez que haces un ejercicio no cuenta: es tu punto de partida.</p>
      <button class="btn primary block" data-a="recInfo">Entendido</button></div></div>`;
}
// Datos de cumplimiento de las últimas 12 semanas (los usan Inicio y Progreso). semW: semana elegida (11 es la actual); R: cuántas
function cumpDatos(semW = S.calWeek ?? 11, R = S.cumpRange || 1) {
  const SEM = 12, lunes = new Date(HOY); lunes.setDate(HOY.getDate() - (HOY.getDay() + 6) % 7 - 7 * (SEM - 1));
  const NR = 0; // sin los cuadraditos por rutina: solo la barra de cada semana (Italo 2026-12-03)
  let celdas = '', sems = [];
  for (let w = 0; w < SEM; w++) {
    const f0 = new Date(lunes); f0.setDate(lunes.getDate() + w * 7);
    const f6 = new Date(f0); f6.setDate(f0.getDate() + 6);
    const c = { ...cumpSemana(f0), f0, f6 }; c.antes = !c.cur && (ACTIV.desde == null || diaNum(f6) < ACTIV.desde); sems.push(c);
    const mesNuevo = w > 0 && (f0.getMonth() !== f6.getMonth() || f0.getDate() === 1);
    celdas += `<span class="cal-mes ${mesNuevo ? 'corte' : ''}">${w === 0 || mesNuevo ? MESES_C[f6.getMonth()] : ''}</span>`;
    for (let k = 0; k < NR; k++) {
      const ss = HIST.filter(h => h.k === k && h.f >= f0 && h.f <= f6), h = ss[ss.length - 1];
      const key = h ? diaKey(h.f) : '';
      const q = h ? (ptsSesion(h) >= 85 ? 100 : ptsSesion(h) >= 70 ? 65 : 35) : 0;
      const cls = ['cal-d', h ? 'on' : '', h && S.calDay === key ? 'sel' : '', f0 > HOY ? 'fut' : ''].join(' ');
      celdas += `<button class="${cls}" ${h ? `style="--q:${q}%" data-a="calDay" data-v="${key}"` : 'disabled'} aria-label="Semana del ${fechaTxt(f0)} · ${RUT[k].name}${h ? `: ${fechaTxt(h.f)}, ${ptsSesion(h)} puntos` : ': no se hizo'}"></button>`;
    }
    celdas += `<button class="cal-sc ${nivelSemanas([c])} ${c.cur ? 'cur' : ''} ${w === semW ? 'sel' : ''}" style="height:${Math.max(2, c.pts * .48)}px" data-a="calVer" data-v="${w}" aria-label="Semana del ${fechaTxt(f0)}: ${c.antes ? 'todavía no entrenabas' : `${c.pts}% de series`}"></button>`;
  }
  const ws = sems.slice(Math.max(0, semW - R + 1), semW + 1);
  const avg = f => ws.reduce((a, x) => a + f(x), 0) / ws.length;
  const W = { pts: Math.round(avg(x => x.pts)), dias: avg(x => x.dias), series: avg(x => x.series), mus: avg(x => x.mus), esf: avg(x => x.esf), n: ws.reduce((a, x) => a + x.n, 0), hechas: ws.reduce((a, x) => a + x.hechas, 0), plan: ws.reduce((a, x) => a + x.plan, 0), cur: ws[ws.length - 1].cur, f0: ws[0].f0, f6: ws[ws.length - 1].f6 };
  const porSem = ws.map(w => musSemana(w.f0)), musR = Object.keys(META).map(m => {
    const all = porSem.flatMap(xs => xs.filter(x => x.m === m)), a = all.reduce((t, y) => t + y.a, 0), b = Math.round(all.reduce((t, y) => t + y.b, 0) * 10) / 10;
    return all.length ? { m, n: all.find(x => x.n)?.n, a, b, p: Math.min(100, Math.round(a / b * 100)) } : null;
  }).filter(Boolean);
  const col = { '': 'var(--ok)', mid: 'var(--warn)', low: 'var(--bad)', curso: 'var(--neutro)', antes: 'var(--neutro)' }[nivelSemanas(ws)];
  return { sems, celdas, semW, R, ws, W, musR, col, SEM, NR };
}
const cumpBarras = ({ celdas, NR }) => `<div class="cal-wrap solo"><div class="cal-dl"><span></span>${RUT.slice(0, NR).map((x, k) => `<span><b>${x.name.split(' · ')[0]}</b></span>`).join('')}<span class="eje" aria-hidden="true"><i>100%</i><i>50%</i><i>0</i></span></div><div class="cal">${celdas}</div></div>`;
function periodoCumplimiento({ W, ws }) {
  if (ws.length > 1) return `${ws.length} semanas hasta el ${fechaTxt(W.f6)}${W.cur ? ' · incluye la semana en curso' : ''}`;
  return W.cur ? 'Esta semana · en curso' : `Semana del ${fechaTxt(W.f0)}`;
}
function cumpDetalle(d) {
  const { sems, semW, R, W, musR, ws } = d, niv = nivelSemanas(ws);
  const enMeta = musR.filter(x => x.a >= x.b).length;
  const tit = pgTitulo('cump', 'Cumplimiento', {
    valor: W.pts, unidad: '%', cls: { '': 'sube', mid: 'mid', low: 'baja', curso: '', antes: '' }[niv],
    sub: pgPlegada('cump') ? `${enMeta} de ${musR.length} músculos en meta` : periodoCumplimiento(d),
    graf: miniBarras(sems.map(x => x.pts), (v, i) => nivelSemanas([sems[i]]) || 'ok', 100), // colores del gráfico de Inicio (Italo 2026-12-21)
  });
  if (pgPlegada('cump')) return tit;
  const pendientes = musR.filter(x => x.a < x.b).sort((a, b) => a.a / a.b - b.a / b.b);
  return `${tit}<div class="pg-datos">
    <p>${musR.length ? `${enMeta} de ${musR.length} músculos llegaron a su meta` : 'Todavía no hay metas configuradas.'}</p>
    <p class="small muted">Últimas ${sems.length} semanas</p>
    ${pgGraficoBarras(sems, 'pts', [0, 50, 100], semW, 'calWeek', 'Puntaje de cumplimiento', '%')}
    ${pendientes.length ? `<h3 class="pg-separador">Más lejos de la meta</h3>
      ${pendientes.slice(0, 2).map(x => pgDestacado('', MUS[x.m] || x.m, `${fmt(x.a)} de ${fmt(x.b)} series`, niv === 'curso' || niv === 'antes' ? '' : 'pg-tono-baja')).join('')}` : ''}
    ${pgEnlace('Ver todos los músculos', 'cumpMusculo')}
    <div class="pg-opciones">
      <span class="small muted">Ver por semanas</span>
      <div class="pg-rango" role="group" aria-label="Rango de semanas">${[1, 2, 4].map(n => `<button data-a="cumpRange" data-v="${n}" aria-pressed="${R === n}">${n} sem</button>`).join('')}</div>
      <button class="info-i" data-a="cumpInfo" aria-label="Cómo se calcula el cumplimiento">i</button>
    </div>
  </div>`;
}
function cumpInfoSheet({ R, ws, W }) {
  return `<div class="sheet-bg" data-a="cumpInfo"><div class="sheet" data-a="noop"><span class="eyebrow">Cumplimiento</span><h2>Cómo leerlo</h2><p class="small">${R === 1 ? (W.cur ? 'Esta semana, en curso.' : `Semana del ${fechaTxt(W.f0)}.`) : `Promedio de ${ws.length} semanas: del ${W.f0.getDate()} ${MESES_C[W.f0.getMonth()]} al ${W.f6.getDate()} ${MESES_C[W.f6.getMonth()]}${W.cur ? ' (incluye la semana en curso)' : ''}.`} Toca una barra para elegir una semana. Debajo puedes cambiar el rango a 1, 2 o 4 semanas.</p><p class="small"><b>El porcentaje:</b> cuánto llegó cada músculo a su mínimo semanal de series duras, en promedio (un músculo que pasa su mínimo cuenta 100%, no más). Es lo mismo de "Por músculo", resumido en un número. Verde desde 80, ámbar 60-79, rojo bajo 60. La semana en curso va en gris hasta que llegue a 80, porque todavía no termina.</p><p class="small"><b>Por músculo:</b> Series duras ${R === 1 ? 'de la semana' : `de las ${ws.length} semanas`} sobre tu mínimo semanal de cada músculo${R === 1 ? '' : ' (multiplicado por las semanas)'}. Principal cuenta 1, secundario 0,5. En cada grupo puedes ver cuántas series hiciste y cuántas faltan para llegar al mínimo.</p><button class="btn primary block" data-a="cumpInfo">Entendido</button></div></div>`;
}

// Constancia: entrenamientos y series de cada semana.
function constanciaHtml({ sems }) {
  const semanas = sems.map(x => {
    const fin = new Date(x.f0); fin.setDate(fin.getDate() + 7);
    const sesiones = HIST.filter(h => h.f >= x.f0 && h.f < fin);
    return { f0: x.f0, cur: x.cur, dias: new Set(sesiones.map(h => diaKey(h.f))).size, series: sesiones.reduce((a, h) => a + (h.n || 0), 0) };
  });
  const modo = S.pgConstModo === 'series' ? 'series' : 'dias', dias = modo === 'dias';
  const unidad = dias ? 'días' : 'series';
  const cerradas = semanas.filter(x => !x.cur);
  const promedio = xs => xs.length ? xs.reduce((suma, x) => suma + x[modo], 0) / xs.length : 0;
  const mostrar = n => dias ? n.toFixed(1).replace('.', ',') : String(Math.round(n));
  const semana = S.pgConstSemana ?? semanas.length - 1, sel = semanas[semana];
  const tit = pgTitulo('const', 'Constancia', {
    valor: mostrar(promedio(cerradas)), unidad: ` ${unidad} por semana`, sub: 'Promedio de semanas completas',
    // cada semana con el color de su cumplimiento, como el gráfico de Inicio (Italo 2026-12-21)
    graf: miniBarras(semanas.map(x => x[modo]), (v, i) => nivelSemanas([sems[i]]) || 'ok'),
  });
  if (pgPlegada('const')) return tit;
  const max = dias ? 7 : Math.max(10, Math.ceil(Math.max(...semanas.map(x => x.series)) / 10) * 10);
  const ult = promedio(cerradas.slice(-4)), ant = promedio(cerradas.slice(-8, -4));
  return `${tit}<div class="pg-datos">
    <div class="pg-opciones">
      <div class="pg-rango" role="group" aria-label="Mostrar constancia por">
        <button data-a="pgConstModo" data-v="dias" aria-pressed="${dias}">Días</button>
        <button data-a="pgConstModo" data-v="series" aria-pressed="${!dias}">Series</button>
      </div>
      <span class="small muted">Últimas ${semanas.length} semanas</span>
    </div>
    ${pgGraficoBarras(semanas, modo, [0, Math.floor(max / 2), max], semana, 'pgConstSemana', dias ? 'Días entrenados por semana' : 'Series por semana', '', x => `${x.dias} días, ${x.series} series`)}
    <div>
      <p class="small muted">${sel.cur ? 'Esta semana · en curso' : `Semana del ${fechaTxt(sel.f0)}`}</p>
      <p><b>${sel.dias} ${sel.dias === 1 ? 'día entrenado' : 'días entrenados'} · ${sel.series} ${sel.series === 1 ? 'serie' : 'series'}</b></p>
    </div>
    ${cerradas.length >= 8 ? `<h3 class="pg-separador">Comparación de semanas completas</h3>
      ${pgDestacado('', 'Últimas 4 semanas', `${mostrar(ult)} ${unidad}/sem`, ult > ant ? 'pg-tono-sube' : ult < ant ? 'pg-tono-baja' : '')}
      ${pgDestacado('', '4 semanas anteriores', `${mostrar(ant)} ${unidad}/sem`)}` : ''}
  </div>`;
}
// Pestaña Progreso: rachas y actividad (en rachas.js; Franco 2026-12-26), y gráficos de fuerza, cumplimiento y constancia (Italo 2026-12-05)
// Cada parte se pliega tocando su título; plegada muestra solo su número principal (Italo 2026-12-04)
// parten cerradas; se abren al tocar el título o al llegar desde Inicio (Italo 2026-12-04)
const pgPlegada = k => S.pag !== k && !(S.pgFold && S.pgFold[k] === false);
// Cada bloque muestra un resumen: valor grande, una línea corta y un mini gráfico de 12 semanas (Italo 2026-12-05)
const pgTitulo = (k, titulo, r, extra = '') => {
  // en su propia página (desde Inicio) va siempre abierto y el título no se pliega
  if (S.pag === k) return `<div class="pg-resumen pg-abierto pg-fijo"><span class="pg-resumen-texto">
      <span class="pg-resumen-valor ${r.cls || ''}">${r.valor}${r.unidad ? `<small>${r.unidad}</small>` : ''}</span>
      <span class="pg-resumen-sub">${r.sub}</span></span></div>${extra ? `<div class="pg-ctl">${extra}</div>` : ''}`;
  const ampliado = k !== 'rec' && !pgPlegada(k);
  return `<h2><button class="pg-resumen${ampliado ? ' pg-abierto' : ''}" data-a="pgFold" data-v="${k}" aria-expanded="${!pgPlegada(k)}" aria-labelledby="pg-titulo-${k}" aria-describedby="pg-valor-${k} pg-sub-${k}">
    <span class="pg-resumen-texto">
      <span class="pg-resumen-titulo" id="pg-titulo-${k}">${titulo}</span>
      <span class="pg-resumen-valor ${r.cls || ''}" id="pg-valor-${k}">${r.valor}${r.unidad ? `<small>${r.unidad}</small>` : ''}</span>
      <span class="pg-resumen-sub" id="pg-sub-${k}">${r.sub}</span>
    </span>
    ${ampliado ? '' : `<span class="pg-resumen-grafico" aria-hidden="true">${r.graf}</span>`}
    <span class="fold-chev ${pgPlegada(k) ? '' : 'open'}" aria-hidden="true">›</span>
  </button></h2>${!pgPlegada(k) && extra ? `<div class="pg-ctl">${extra}</div>` : ''}`;
};
// mini barras: una por semana; la última (en curso) más tenue
function miniBarras(vals, clase = () => '', max = Math.max(1, ...vals)) {
  const n = vals.length, w = 100 / n;
  return `<svg viewBox="0 0 100 36" preserveAspectRatio="none">${vals.map((v, i) => `<rect class="${clase(v, i)}${i === n - 1 ? ' cur' : ''}" x="${(i * w + w * .18).toFixed(2)}" width="${(w * .64).toFixed(2)}" y="${(36 - Math.max(1.5, v / max * 34)).toFixed(2)}" height="${Math.max(1.5, v / max * 34).toFixed(2)}" rx="1"/>`).join('')}</svg>`;
}
// mini línea: puntos con dato unidos; el último marcado
function miniLinea(vals) {
  const ps = vals.map((v, i) => [i, v]).filter(([, v]) => v != null);
  if (ps.length < 2) return '';
  const lo = Math.min(0, ...ps.map(p => p[1])), hi = Math.max(...ps.map(p => p[1]), lo + 1), X = i => (i / (vals.length - 1) * 96 + 2), Y = v => 33 - (v - lo) / (hi - lo) * 30;
  const d = ps.map(([i, v], k) => `${k ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(''), [ui, uv] = ps[ps.length - 1];
  return `<svg viewBox="0 0 100 36" preserveAspectRatio="none"><line class="base" x1="0" x2="100" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}"/><path d="${d}"/></svg><i class="pg-dot" style="left:${X(ui)}%;top:${(Y(uv) / 36 * 100).toFixed(1)}%"></i>`;
}
function pgDestacado(etiqueta, nombre, valor, clase = '') {
  return `<div class="pg-destacado">${etiqueta ? `<span class="small muted">${etiqueta}</span>` : ''}
    <b>${esc(nombre)}</b><strong class="${clase}">${valor}</strong>
  </div>`;
}
function pgEnlace(texto, destino) {
  return `<button class="hs-row pg-enlace" data-a="pgDetalle" data-v="${destino}" aria-haspopup="dialog"><span>${texto}</span><span class="fold-chev" aria-hidden="true">›</span></button>`;
}
function pgGrupo(nombre, resumen, accion, abierto, clase) {
  return `<button class="hs-row pg-enlace" data-a="${accion}" data-v="${esc(nombre)}" aria-expanded="${abierto}">
    <strong>${esc(nombre)}</strong><span class="pg-valor small ${clase}">${resumen}</span><span class="fold-chev${abierto ? ' open' : ''}" aria-hidden="true">›</span>
  </button>`;
}
// Ejes compartidos por el gráfico de línea y los selectores semanales.
function pgGrafico(semanas, ejes, nivel, etiqueta, trazado, referencia = null, rotulo = i => `${semanas[i].getDate()}/${semanas[i].getMonth() + 1}`) {
  const hitos = [0, Math.floor((semanas.length - 1) / 2), semanas.length - 1];
  return `<div class="pg-grafico" role="group" aria-label="${etiqueta}">
    <div class="pg-y" aria-hidden="true">${ejes.map(x => `<span style="--nivel:${nivel(x.v)}%">${x.t}</span>`).join('')}</div>
    <div class="pg-trazado">
      ${ejes.filter(x => nivel(x.v) > Math.min(...ejes.map(e => nivel(e.v)))).map(x => `<i class="pg-guia${x.v === referencia ? ' referencia' : ''}" aria-hidden="true" style="--nivel:${nivel(x.v)}%"></i>`).join('')}
      ${trazado}
    </div>
    <div class="pg-x" aria-hidden="true">${hitos.map(i => `<span>${rotulo(i)}</span>`).join('')}</div>
  </div>`;
}
function pgGraficoBarras(semanas, campo, marcas, seleccion, accion, etiqueta, unidad = '', rotulo = x => `${x[campo]}${unidad}`) {
  const max = marcas.at(-1), escala = x => x / max * 100;
  const ejes = marcas.map(v => ({ v, t: `${v}${unidad}` }));
  const barras = `<div class="pg-barras" style="--n:${semanas.length}">${semanas.map((x, i) => `
    <button class="pg-col" data-a="${accion}" data-v="${i}" aria-pressed="${i === seleccion}"
      aria-label="Semana del ${fechaTxt(x.f0)}${x.cur ? ' en curso' : ''}: ${rotulo(x)}">
      <span class="pg-b" style="--nivel:${escala(x[campo])}%"></span>
    </button>`).join('')}</div>`;
  return pgGrafico(semanas.map(x => x.f0), ejes, escala, etiqueta, barras, unidad === '%' ? 100 : null);
}
function pgGraficoFuerza(curva, semanas) {
  const valores = curva.filter(x => x != null);
  const inferior = Math.floor(Math.min(0, ...valores) / 4) * 4;
  const superior = Math.max(inferior + 4, Math.ceil(Math.max(0, ...valores) / 4) * 4);
  const escala = x => (x - inferior) / (superior - inferior) * 100;
  const marcas = inferior < 0 && superior > 0 ? [inferior, 0, superior] : [inferior, (inferior + superior) / 2, superior];
  const puntos = curva.flatMap((valor, w) => valor == null ? [] : [[w / (curva.length - 1) * 100, 100 - escala(valor)]]);
  const linea = puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const [x, y] = puntos.at(-1);
  const clase = `pg-tono-${fzaNivel(valores.at(-1))}`;
  const trazado = `<svg class="pg-linea ${clase}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${linea}"/></svg>
    <i class="pg-marca ${clase}" aria-hidden="true" style="left:${x}%;top:${y}%"></i>`;
  return pgGrafico(semanas, marcas.map(v => ({ v, t: pctTxt(v) })), escala, `Fuerza estimada, semana a semana: ${pctEst(valores.at(-1))} frente a la primera semana`, trazado, 0,
    i => i === semanas.length - 1 ? 'Esta semana' : `Hace ${semanas.length - 1 - i} sem.`);
}
function detalleProgreso(d) {
  const destino = S.pgDetalle;
  if (!destino) return '';
  const cumplimiento = destino === 'cumpMusculo', ejercicios = destino === 'fzaEjercicio';
  const titulo = cumplimiento ? 'Todos los músculos' : ejercicios ? 'Por ejercicio' : 'Por músculo';
  const contexto = cumplimiento ? periodoCumplimiento(d) : `Cambio en ${FZA.sem.length} semanas`;
  const contenido = cumplimiento ? porMusculoCumplimiento(d) : ejercicios ? porEjercicioFuerza() : porMusculoFuerza();
  return `<div class="sheet-bg" data-a="pgDetalle">
    <div class="sheet pg-hoja" data-a="noop" data-detalle="${destino}" role="dialog" aria-modal="true" aria-labelledby="pg-hoja-titulo">
      <button class="pg-volver" data-a="pgDetalle">‹ ${cumplimiento ? 'Cumplimiento' : 'Avance de fuerza'}</button>
      <h2 id="pg-hoja-titulo">${titulo}</h2>
      <p class="small muted">${contexto}</p>
      <div class="pg-lista-detalle">${contenido}</div>
      ${cumplimiento || ejercicios ? '' : '<p class="small muted">Se necesitan registros en dos semanas para comparar.</p>'}
    </div>
  </div>`;
}
function viewProgreso() {
  const d = cumpDatos();
  return `
    ${cabeceraPestana('Progreso', LEMA_ENTRENAMIENTO, 'iconos/paginas/progreso.webp')}
    <section class="inicio-seccion" id="pg-racha">${rachasDetalle()}</section>
    <section class="inicio-seccion" id="pg-act">${actividadDetalle()}</section>
    <section class="inicio-seccion" id="pg-mias">${miasResumen()}</section>
    <section class="inicio-seccion" id="pg-peso">${pesoResumen()}</section>
    <section class="inicio-seccion" id="pg-fotos">${fisResumen()}</section>
    ${(h => h && `<section class="inicio-seccion" id="pg-cardio">${h}</section>`)(cardioDetalle())}
    <section class="inicio-seccion" id="pg-fza">${fuerzaDetalle()}</section>
    <section class="inicio-seccion" id="pg-rec">${recordsDetalle()}</section>
    <section class="inicio-seccion" id="pg-cump">${cumpDetalle(d)}</section>
    <section class="inicio-seccion" id="pg-const">${constanciaHtml(d)}</section>
    ${detalleProgreso(d)}
    ${S.cumpInfo ? cumpInfoSheet(d) : ''}
    ${S.fzaInfo ? fzaInfoSheet() : ''}
    ${S.recInfo ? recInfoSheet() : ''}
    ${S.rachaInfo ? rachaInfoSheet() : ''}`;
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const PROGRESO_ACC = {
  calDay(v) { S.calDay = S.calDay === v ? null : v; },
  calWeek(v) { S.calWeek = +v; },
  cumpRange(v) { S.cumpRange = +v; },
  cumpInfo() { S.cumpInfo = !S.cumpInfo; },
  cumpGrupo(v) { S.cumpGrupo = { ...(S.cumpGrupo || {}), [v]: !(S.cumpGrupo && S.cumpGrupo[v]) }; },
  pgDetalle(v) {
    S.pgDetalle = v || null;
    if (v === 'cumpMusculo') S.cumpGrupo = {};
    if (v === 'fzaMusculo') S.fzaGrupo = {};
  },
  pgConstModo(v) { S.pgConstModo = v; },
  pgConstSemana(v) { S.pgConstSemana = +v; },
  pgFold(v) { S.pgFold = { ...(S.pgFold || {}), [v]: !pgPlegada(v) }; },
  fzaInfo() { S.fzaInfo = !S.fzaInfo; },
  fzaEx(v) { S.fzaEx = S.fzaEx === v ? null : v; S.fzaPt = null; },
  fzaPt(v) { S.fzaPt = +v; },
  fzaZona(v) { S.fzaZona = { ...(S.fzaZona || {}), [v]: !(S.fzaZona && S.fzaZona[v]) }; S.fzaEx = null; S.fzaPt = null; },
  fzaGrupo(v) { S.fzaGrupo = { ...(S.fzaGrupo || {}), [v]: !(S.fzaGrupo && S.fzaGrupo[v]) }; },
  recInfo() { S.recInfo = !S.recInfo; },
  recEx(v) { S.recEx = S.recEx === v ? null : v; },
};
