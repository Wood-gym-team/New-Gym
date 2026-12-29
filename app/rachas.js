// Rachas y Actividad, en Progreso (Franco 2026-12-26). Rachas: un fueguito por cada semana en que cumples una meta tuya.
// Actividad: el calendario de cuadritos, por semana, mes o año; más series, más color.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, META, HOY…): se pueden usar dentro de las
// funciones, pero no al cargar el archivo. Sus botones están al final, en RACHAS_ACC.
// Los días van como número entero (días desde 1970): sumar y restar no falla en el cambio de hora.
const diaNum = f => Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5;
const numDia = n => { const u = new Date(n * 864e5); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), 12); };
const lunesNum = n => n - (n + 3) % 7;
const mesNum = (n, d = 0) => { const f = numDia(n); return Date.UTC(f.getFullYear(), f.getMonth() + d, 1) / 864e5; }; // día 1 del mes de n, o d meses después
const claveDia = n => new Date(n * 864e5).toISOString().slice(0, 10);
const plural = (n, uno, varios) => `${n.toLocaleString('es-CL')} ${n === 1 ? uno : varios}`;

// Toda la historia, no solo las 12 semanas de HIST: por día, series, ejercicios y músculos; por semana, días y series por
// músculo (principal 1, secundario 0,5, como Cumplimiento). Un entrenamiento cuenta en el día en que partió.
let ACTIV = { dias: new Map(), sem: new Map(), desde: null };
function calcActividad(historia) {
  const ser = historia.filter(x => !x.drop_de), partio = new Map(), dias = new Map(), sem = new Map();
  ser.forEach(x => { const v = partio.get(x.sesion_id); if (!v || x.hecha_en < v) partio.set(x.sesion_id, x.hecha_en); });
  ser.forEach(x => {
    const n = diaNum(new Date(partio.get(x.sesion_id))), l = lunesNum(n), e = EX[x.ejercicio_id];
    if (!dias.has(n)) dias.set(n, { n: 0, nc: 0, cardio: 0, ex: new Set(), mus: {} });
    if (!sem.has(l)) sem.set(l, { dias: new Set(), mus: {}, junto: 0, cardio: 0 });
    const d = dias.get(n), s = sem.get(l); d.n++; d.ex.add(x.ejercicio_id); s.dias.add(n);
    if (e?.cardio) { d.nc++; d.cardio += x.reps || 0; s.cardio += x.reps || 0; }
    if (e) { e.p.forEach(m => { d.mus[m] = (d.mus[m] || 0) + 1; s.mus[m] = (s.mus[m] || 0) + 1; }); e.s.forEach(m => { s.mus[m] = (s.mus[m] || 0) + .5; }); s.junto += serieJunta(e); }
  });
  ACTIV = { dias, sem, desde: dias.size ? Math.min(...dias.keys()) : null };
}

// ---------- Rachas ----------
// Van por semana y no por día seguido: descansar es parte del entrenamiento. Dos metas: los días que te propones y tus
// series por músculo (las de «Series por semana»), que se cumplen desde 80 %, donde Cumplimiento ya se pone verde.
const RACHA = { dias: 3, cump: 80 };
// La meta de días rige desde la semana en que se puso: subirla no apaga los fueguitos que ya ganaste.
// En ajustes.datos.racha.dias, por el lunes de esa semana: { '2026-12-21': 4 }.
const metaDias = l => {
  const r = S.racha?.dias || {}, k = Object.keys(r).filter(x => x <= claveDia(l)).sort().at(-1);
  return Number.isInteger(r[k]) && r[k] >= 1 && r[k] <= 7 ? r[k] : RACHA.dias;
};
const diasDe = l => ACTIV.sem.get(l)?.dias.size || 0;
// el mismo puntaje de Cumplimiento (cumpSemana), pero para cualquier semana
function cumpDe(l) {
  const s = ACTIV.sem.get(l), junta = l < GLU_DESDE && META.isq, t = junta ? { ...s?.mus, isq: s?.junto } : s?.mus || {}, ms = Object.keys(META).filter(m => !(junta && m === 'glu')), parte = semMeta(l);
  return ms.length ? Math.round(ms.reduce((a, m) => a + Math.min(1, Math.round((t[m] || 0) * 10) / 10 / (META[m][0] * parte)), 0) / ms.length * 100) : 0;
}
const METAS_RACHA = {
  dias: { nombre: 'Días por semana', cumple: l => diasDe(l) >= metaDias(l) },
  series: { nombre: 'Series por músculo', cumple: l => cumpDe(l) >= RACHA.cump },
};
// La semana en curso suma si ya cumpliste; si todavía no, no corta la racha.
function rachaDe(k) {
  const hoy = lunesNum(diaNum(HOY)), r = { actual: 0, mejor: 0, total: 0, esta: METAS_RACHA[k].cumple(hoy) };
  if (ACTIV.desde == null) return r;
  for (let l = lunesNum(ACTIV.desde); l <= hoy; l += 7) {
    if (METAS_RACHA[k].cumple(l)) { r.actual++; r.total++; r.mejor = Math.max(r.mejor, r.actual); } else if (l < hoy) r.actual = 0;
  }
  return r;
}
const FUEGO_SVG = clase => `<svg class="fuego ${clase}" viewBox="0 0 24 24" aria-hidden="true"><path class="f1" d="M12.6 1.8c.7 3.3-.9 5.3-2.7 7.4C8 11.4 5.6 13.3 5.6 16.4 5.6 19.9 8.4 22.3 12 22.3s6.4-2.4 6.4-6.1c0-2.7-1.3-4.8-2.7-6.5-.3 1.2-.9 2-1.8 2.5.5-3.9.9-7.4-1.3-10.4z"/><path class="f2" d="M12 22.3c-2 0-3.4-1.3-3.4-3.2 0-2 1.7-2.9 2.7-5 1.9 1.3 4.1 2.7 4.1 5 0 1.9-1.4 3.2-3.4 3.2z"/></svg>`;
// Una semana de la tira: prendido, en curso (solo el contorno), no cumplida (un punto) o antes de empezar (nada)
function fueguitos(k, n) {
  const hoy = lunesNum(diaNum(HOY)), ini = ACTIV.desde == null ? hoy : lunesNum(ACTIV.desde);
  const sems = Array.from({ length: n }, (_, i) => hoy - 7 * (n - 1 - i));
  return sems.map(l => METAS_RACHA[k].cumple(l) ? FUEGO_SVG('on') : l === hoy ? FUEGO_SVG('curso') : `<i class="fuego-no${l < ini ? ' antes' : ''}"></i>`).join('');
}
function estadoDias(r) {
  const n = diaNum(HOY), l = lunesNum(n), van = diasDe(l), meta = metaDias(l), falta = meta - van;
  const quedan = 7 - (n - l) - (ACTIV.dias.has(n) ? 1 : 0), cuenta = `Esta semana: ${van} de ${plural(meta, 'día', 'días')}`;
  if (falta <= 0) return `${cuenta} · meta cumplida`;
  if (falta > quedan) return `${cuenta} · ${r.total ? 'ya no alcanza, pero tus fueguitos quedan' : 'el lunes parte otra'}`;
  return `${cuenta} · ${falta === 1 ? 'falta 1' : `faltan ${falta}`}`;
}
const estadoSeries = r => `Esta semana: ${cumpDe(lunesNum(diaNum(HOY)))}% de tus series · ${r.esta ? 'meta cumplida' : `se cumple con ${RACHA.cump}%`}`;
function rachaMeta(k) {
  const r = rachaDe(k), l = lunesNum(diaNum(HOY)), m = metaDias(l), n12 = 12, hechas = Array.from({ length: n12 }, (_, i) => l - 7 * i).filter(METAS_RACHA[k].cumple).length;
  const control = k === 'dias'
    ? `<span class="meta-ctl"><button data-a="rachaDias" data-v="-1" aria-label="Menos días por semana" ${m <= 1 ? 'disabled' : ''}>−</button><b class="num" aria-label="Meta: ${plural(m, 'día', 'días')} por semana">${m}</b><button data-a="rachaDias" data-v="1" aria-label="Más días por semana" ${m >= 7 ? 'disabled' : ''}>+</button></span>`
    : '<button class="vol-editar" data-a="metasAbrir" aria-label="Editar las metas de series por semana">Metas <span class="fold-chev" aria-hidden="true">›</span></button>';
  const f = i => { const d = numDia(l - 7 * i); return `<span>${d.getDate()}/${d.getMonth() + 1}</span>`; };
  return `<div class="racha">
    <div class="racha-cab"><h3>${METAS_RACHA[k].nombre}</h3>${k === 'dias' ? '<span class="small muted">Meta</span>' : ''}${control}</div>
    <div class="racha-n">${FUEGO_SVG(r.actual ? 'on' : 'curso')}<b>${r.actual}</b><span>${r.actual === 1 ? 'semana seguida' : 'semanas seguidas'}</span></div>
    <p class="small muted">${k === 'dias' ? estadoDias(r) : estadoSeries(r)}</p>
    <div class="racha-tira" role="img" aria-label="Últimas ${n12} semanas: ${plural(hechas, 'cumplida', 'cumplidas')}">${fueguitos(k, n12)}</div>
    <div class="pg-x racha-x" aria-hidden="true">${f(n12 - 1)}${f(0)}</div>
    <div class="racha-datos small"><span class="muted">Mejor racha <b>${plural(r.mejor, 'semana', 'semanas')}</b></span><span class="muted">Fueguitos ganados <b>${r.total}</b></span></div>
  </div>`;
}
function rachasDetalle() {
  const r = rachaDe('dias');
  const tit = pgTitulo('racha', 'Rachas', { valor: String(r.actual), unidad: r.actual === 1 ? ' semana' : ' semanas', sub: pgPlegada('racha') ? estadoDias(r).split(' · ')[0] : 'Un fueguito por cada semana que cumples', graf: `<span class="racha-mini">${fueguitos('dias', 6)}</span>` });
  return pgPlegada('racha') ? tit : `${tit}<div class="pg-datos">${Object.keys(METAS_RACHA).map(rachaMeta).join('')}
    <button class="info-i" data-a="rachaInfo" aria-label="Cómo funcionan las rachas">i</button></div>`;
}
function rachaInfoSheet() {
  return `<div class="sheet-bg" data-a="rachaInfo"><div class="sheet" data-a="noop"><span class="eyebrow">Rachas</span><h2>Cómo se ganan los fueguitos</h2>
      <p class="small"><b>Uno por semana:</b> cada semana en que cumples tu meta prende un fueguito, de lunes a domingo. No se piden días seguidos, porque descansar es parte del entrenamiento.</p>
      <p class="small"><b>Días por semana:</b> tú eliges cuántos días entrenar. Si cambias la meta, vale desde esta semana; las anteriores quedan con la que tenían.</p>
      <p class="small"><b>Series por músculo:</b> se cumple cuando llegas al ${RACHA.cump}% de tus metas de series, el mismo número de Cumplimiento. Si cambias esas metas, las semanas anteriores se vuelven a calcular.</p>
      <p class="small"><b>Si una semana no llegas,</b> la racha parte de nuevo, pero los fueguitos que ya ganaste y tu mejor racha quedan.</p>
      <button class="btn primary block" data-a="rachaInfo">Entendido</button></div></div>`;
}

// ---------- Actividad ----------
// Color por series del día, con cortes fijos para que un cuadrito signifique siempre lo mismo.
const ACT_CORTES = [1, 8, 15, 22];
const actNivel = n => ACT_CORTES.filter(c => n >= c).length;
const actSeries = n => ACTIV.dias.get(n)?.n || 0;
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ACT_SEM = 52; // el año: 52 semanas en dos mitades, para que quepa entero sin deslizar y los cuadritos se vean
// Lo que muestra cada vista: primer y último día. S.actRef es un día cualquiera de adentro (sin elegir: hoy).
function actPeriodo() {
  const hoy = diaNum(HOY), ref = Math.min(S.actRef ?? hoy, hoy), vista = ['semana', 'mes'].includes(S.actVista) ? S.actVista : 'anio';
  if (vista === 'semana') { const a = lunesNum(ref); return { vista, a, b: a + 6 }; }
  if (vista === 'mes') return { vista, a: mesNum(ref), b: mesNum(ref, 1) - 1 };
  // por año se avanza de 52 en 52 semanas, contadas desde la actual
  const fin = lunesNum(hoy) - 7 * ACT_SEM * Math.floor((lunesNum(hoy) - lunesNum(ref)) / (7 * ACT_SEM));
  return { vista, a: fin - 7 * (ACT_SEM - 1), b: fin + 6 };
}
function actTitulo({ vista, a, b }) {
  const f = numDia(a), g = numDia(b), corto = d => `${d.getDate()} ${MESES_C[d.getMonth()]}`;
  if (vista === 'mes') return `${MESES_L[f.getMonth()]} ${f.getFullYear()}`;
  if (vista === 'semana') return `${corto(f)} al ${corto(g)}`;
  return `${MESES_C[f.getMonth()]} ${f.getFullYear()} a ${MESES_C[g.getMonth()]} ${g.getFullYear()}`;
}
function actDiaBoton(n, dentro) {
  const s = actSeries(n), hoy = diaNum(HOY), f = numDia(n);
  return `<button class="act-dia n${actNivel(s)}${n === hoy ? ' hoy' : ''}" data-a="actDia" data-v="${n}" aria-pressed="${S.actDia === n}" ${n > hoy ? 'disabled' : ''} aria-label="${fechaTxt(f)}: ${s ? plural(s, 'serie', 'series') : 'sin entrenamiento'}">${dentro(f, s)}</button>`;
}
const actLetras = () => DIAS_1.map(d => `<span>${d}</span>`).join('');
function actSemana({ a }) {
  return `<div class="act-cal act-semana"><div class="act-letras" aria-hidden="true">${actLetras()}</div>${[0, 1, 2, 3, 4, 5, 6].map(i => actDiaBoton(a + i, (f, s) => `<b>${f.getDate()}</b><small>${s ? `${s}<br>${s === 1 ? 'serie' : 'series'}` : ''}</small>`)).join('')}</div>`;
}
function actMes({ a, b }) {
  const hueco = '<span></span>'.repeat(a - lunesNum(a));
  return `<div class="act-cal"><div class="act-letras" aria-hidden="true">${actLetras()}</div>${hueco}${Array.from({ length: b - a + 1 }, (_, i) => actDiaBoton(a + i, f => f.getDate())).join('')}</div>`;
}
// Cada mes es un solo botón que tapa sus columnas: un cuadrito es muy chico para el dedo, un mes entero no.
function actAnio({ a }) {
  const hoy = diaNum(HOY), col = ACT_SEM / 2;
  const mitad = ini => {
    // un mes parte en la columna de la semana que trae su día 1
    const cortes = []; for (let c = 0; c < col; c++) { const m = mesNum(ini + 7 * c + 6); if (cortes.at(-1)?.m !== m) cortes.push({ m, c }); }
    const meses = cortes.map(({ m, c }, i) => {
      const hasta = cortes[i + 1]?.c ?? col, f = numDia(m); let dias = 0; for (let n = m; n < mesNum(m, 1); n++) if (ACTIV.dias.has(n)) dias++;
      return `<button class="act-mes" data-a="actMes" data-v="${m}" ${m > hoy ? 'disabled' : ''} style="grid-column:${c + 1}/${hasta + 1}" aria-label="${MESES_L[f.getMonth()]} ${f.getFullYear()}: ${plural(dias, 'día entrenado', 'días entrenados')}">${hasta - c > 2 ? MESES_C[f.getMonth()] : ''}</button>`;
    }).join('');
    const dias = Array.from({ length: col * 7 }, (_, i) => { const n = ini + i; return `<i class="n${actNivel(actSeries(n))}${n === hoy ? ' hoy' : n > hoy ? ' fut' : ''}"></i>`; }).join('');
    return `<div class="act-mitad"><div class="act-lado" aria-hidden="true"><span>L</span><span>J</span><span>D</span></div><div class="act-meses">${meses}</div><div class="act-cuadros" aria-hidden="true">${dias}</div></div>`;
  };
  return mitad(a) + mitad(a + 7 * col);
}
// El día elegido: qué se trabajó y, si es de las últimas 12 semanas, su entrenamiento
function actDetalle() {
  const n = S.actDia, d = ACTIV.dias.get(n), f = numDia(n);
  if (!d) return `<div class="act-det"><b>${fechaTxt(f)}</b><p class="small muted">Sin entrenamiento.</p></div>`;
  const mus = Object.entries(d.mus).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([m]) => MUS[m] || m).join(', ');
  return `<div class="act-det"><b>${fechaTxt(f)} · ${hechoTxt(d.n - d.nc, d.cardio)} · ${plural(d.ex.size, 'ejercicio', 'ejercicios')}</b>${mus ? `<p class="small muted">${mus}</p>` : ''}
    ${HIST.filter(h => h.id !== S.sesionId && diaNum(h.f) === n).map(h => `<button class="hs-row pg-enlace" data-a="hsAbrir" data-v="${h.id}"><span>${esc(h.nombre)}</span><span class="fold-chev" aria-hidden="true">›</span></button>`).join('')}</div>`;
}
// Mini calendario del recuadro plegado: las últimas 16 semanas
function actMini() {
  const hoy = diaNum(HOY), ini = lunesNum(hoy) - 7 * 15;
  return `<span class="act-mini">${Array.from({ length: hoy - ini + 1 }, (_, i) => `<i class="n${actNivel(actSeries(ini + i))}"></i>`).join('')}</span>`;
}
function actividadDetalle() {
  const hoy = diaNum(HOY), en = (a, b) => [...ACTIV.dias].filter(([n]) => n >= a && n <= b), ult = ACTIV.dias.size ? Math.max(...ACTIV.dias.keys()) : null;
  const anio = en(lunesNum(hoy) - 7 * (ACT_SEM - 1), hoy).length;
  const tit = pgTitulo('act', 'Actividad', { valor: String(anio), unidad: anio === 1 ? ' día en un año' : ' días en un año', sub: ult == null ? 'Todavía sin entrenamientos' : `Último: ${fechaTxt(numDia(ult))}`, graf: actMini() });
  if (pgPlegada('act')) return tit;
  const p = actPeriodo(), xs = en(p.a, p.b), series = xs.reduce((t, [, d]) => t + d.n, 0), nombre = { semana: 'semana', mes: 'mes', anio: 'año' };
  const flecha = (v, t, no) => `<button data-a="actMover" data-v="${v}" aria-label="${t}" ${no ? 'disabled' : ''}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="${v < 0 ? 'M8 2L2 8l6 6' : 'M2 2l6 6-6 6'}"/></svg></button>`;
  return `${tit}<div class="pg-datos">
    <div class="pg-rango act-vistas" role="group" aria-label="Ver la actividad por">${Object.entries(nombre).map(([v, t]) => `<button data-a="actVista" data-v="${v}" aria-pressed="${p.vista === v}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <div class="act-nav">${flecha(-1, 'Anterior', ACTIV.desde == null || p.a <= ACTIV.desde)}<span><b>${actTitulo(p)}</b><span class="small muted">${plural(xs.length, 'día', 'días')} · ${plural(series, 'serie', 'series')}</span></span>${flecha(1, 'Siguiente', p.b >= hoy)}</div>
    ${p.vista === 'semana' ? actSemana(p) : p.vista === 'mes' ? actMes(p) : actAnio(p)}
    ${p.vista !== 'anio' && S.actDia >= p.a && S.actDia <= p.b ? actDetalle() : ''}
    <div class="act-ley small muted"><span>Series</span>${['0', ...ACT_CORTES.map(c => `${c}+`)].map((t, i) => `<span><i class="n${i}"></i>${t}</span>`).join('')}</div>
  </div>`;
}

// Botones de esta parte: act() (index.html) los llama con data-v; al volver guarda y dibuja.
const RACHAS_ACC = {
  rachaInfo() { S.rachaInfo = !S.rachaInfo; },
  rachaDias(v) {
    const l = lunesNum(diaNum(HOY)), n = metaDias(l) + +v; if (n < 1 || n > 7) return;
    const racha = { ...(S.racha || {}), dias: { ...(S.racha?.dias || {}), [claveDia(l)]: n } };
    S.racha = racha; enCola(() => DB.ajustes.guardar({ racha }));
  },
  actVista(v) { S.actVista = v; if (S.actDia != null) S.actRef = S.actDia; },
  actMover(v) {
    const p = actPeriodo(), ref = +v < 0 ? p.a - 1 : p.b + 1;
    S.actRef = Math.min(diaNum(HOY), ref); S.actDia = null;
  },
  actMes(v) { S.actVista = 'mes'; S.actRef = Math.min(diaNum(HOY), +v); S.actDia = null; },
  actDia(v) { S.actDia = S.actDia === +v ? null : +v; S.actRef = +v; },
};
