// La página «Tu plan» (Francois 2026-12-31): todo lo del plan junto, en su propia página, como un tablero que se entiende de una mirada:
// anillo, cifras, muñecos y barras, y casi nada que leer. En Entrenamiento queda un solo bloque que la abre (planBloque).
// Se carga ANTES que el código principal: sus nombres (S, RUT…) solo se usan dentro de las funciones. Los cálculos del plan están en temporada.js.
const planCifra = (v, l) => `<span><b>${v}</b><small>${l}</small></span>`;
const planSeries = slots => slots.reduce((n, d) => n + (slotCardio(d) ? 0 : d.sets), 0); // el cardio no es una serie
const planTitulo = t => nomPlan(t) ? esc(nomPlan(t)) : TEMP_OBJ[t.obj][0];

// ---------- El bloque en Entrenamiento: un solo botón ----------
function planBloque() {
  const t = S.temporada, a = tempActual();
  if (!t) return `<section class="inicio-seccion temp-aviso"><button class="temp-mini" data-a="tempAbrir"><span><b>Crear mi plan</b><span class="small muted">Qué haces cada semana y cuándo recuperarte</span></span>${flechaMini}</button></section>`;
  // lo que espera una respuesta está adentro: aquí solo se avisa
  const aviso = !a ? '' : tempOtroLugar(t) ? 'Cambiaste de lugar: revisa tus rutinas' : !hayVuelta() && tempSubir().length ? 'Puedes sumar una serie' : '';
  return `<section class="inicio-seccion plan-bl"><button class="plan-ini" data-a="planPag" aria-label="Abrir tu plan">
      <span class="plan-t"><span><h2>${a ? 'Tu plan' : 'Terminaste tu plan'}</h2><span class="small muted">${planTitulo(t)}${a ? ` · Semana ${a.n} de ${t.sem}` : ''}</span></span>${flechaMini}</span>
      ${a ? `<span class="plan-barra" aria-hidden="true"><i style="width:${Math.round(100 * a.n / t.sem)}%"></i></span>` : ''}${aviso ? `<span class="small plan-hoy">${aviso}</span>` : ''}
    </button></section>`;
}

// ---------- La página ----------
function planPagina() {
  const t = S.temporada, a = tempActual(); if (!t) return '';
  return `${planPanel(t, a)}
    ${a && !hayVuelta() ? tempSubirHtml() : ''}${tempOtroLugar(t) ? tempRehacerHtml() : ''}
    ${planRutinas()}
    ${planMusculos(t)}
    ${planCalendario(t, a)}
    ${planCambios(t, a)}`;
}
// En qué semana vas y las cifras del plan: series y minutos son los de una semana completa
function planPanel(t, a) {
  const rs = tempRuts(), n = a ? a.n : t.sem, mins = [...new Set(rs)].map(r => rutMins(r.slots)).filter(Boolean), series = rs.reduce((s, r) => s + planSeries(r.slots), 0);
  const c = x => `<circle cx="42" cy="42" r="38.5" ${x}/>`, prom = mins.length ? Math.round(mins.reduce((x, y) => x + y, 0) / mins.length) : 0, desc = a && tempDescargas(t).find(x => x.l >= lunesHoy());
  return `<section class="inicio-seccion plan-pan"><div class="plan-top">
      <span class="plan-an" role="img" aria-label="Semana ${n} de ${t.sem}"><svg viewBox="0 0 84 84" aria-hidden="true">${c('class="de"')}${c(`pathLength="100" stroke-dasharray="${Math.round(100 * n / t.sem)} 100"`)}</svg><b class="num" aria-hidden="true">${n}/${t.sem}</b><small aria-hidden="true">semanas</small></span>
      <div class="plan-nom"><b class="temp-n">${planTitulo(t)}</b><span class="small muted">${a ? '' : 'Terminado · '}${nomPlan(t) ? `${TEMP_OBJ[t.obj][0]} · ` : ''}${fechaCorta(numClave(t.inicio))} al ${fechaCorta(tempFin(t))}</span>${nomBtn('plan', nomPlan(t) || 'tu plan', nomPlan(t) ? 'Cambiar nombre' : 'Ponerle nombre')}</div></div>
    <div class="plan-cif">${planCifra(tempN(), tempN() === 1 ? 'día' : 'días')}${planCifra(series, 'series')}${prom ? planCifra(prom, 'min por día') : ''}${desc ? planCifra(fechaCorta(desc.l), 'descarga') : ''}</div></section>`;
}
// Las rutinas del plan, cada una una vez y como son siempre. Qué toca cada día y qué se hizo se ve en el calendario de Entrenamiento y no
// se repite aquí (Francois 2026-12-31: «los entrenamientos por semana lo vemos en el otro calendario»)
function planRutinas() {
  const rs = planRuts();
  return `<div class="sec-t"><span class="eyebrow">Rutinas del plan</span>${rs.length ? `<span class="small muted">${rs.length}</span>` : ''}</div>
    ${rs.length ? `<div class="plan-es">${rs.map(planRutina).join('')}</div>` : '<p class="small muted sem-libre">Tu plan no tiene rutinas. Ponlas en sus días desde Entrenamiento.</p>'}`;
}
// Una rutina: el nombre que le puso la persona, el muñeco, sus músculos en barras, sus cifras y sus ejercicios en fotos. Al tocarla se
// abre con el nombre de cada ejercicio, sus series y repeticiones
const PLAN_MUS = 4, PLAN_FOTOS = 4; // los músculos que más trabaja, el resto lo dice el muñeco; y las fotos que caben en una fila
function planRutina(r) {
  const mus = Object.entries(tempPlan([r])).sort((x, y) => y[1] - x[1]), max = Math.max(1, ...mus.map(x => x[1])), k = RUT.indexOf(r), on = S.planVe === r.id;
  const veces = semDiasDe(r.id).length, otros = [...verLugares(r).map(k => lugarDe(k).n), ...verRuts(r).map(x => x.name)], lug = planEnUno() && !otros.length ? '' : [lugarDe(rutLugarDe(r)).n, ...otros].join(' · '), v = on ? verVista(r) : null, n = planSeries(r.slots), cambia = rutCambios(r), ids = r.slots.map((d, i) => cambia[i] || d.alts[0]);
  const mas = ids.length > PLAN_FOTOS ? ids.length - PLAN_FOTOS + 1 : 0, fotos = ids.slice(0, mas ? PLAN_FOTOS - 1 : PLAN_FOTOS);
  return `<section class="inicio-seccion plan-e${on ? ' on' : ''}" data-plan="${r.id}"><button class="plan-e-b" data-a="planVe" data-v="${r.id}" aria-expanded="${on}">
      ${lug || enCurso(k) ? `<span class="plan-e-d"><span>${esc(lug)}</span>${enCurso(k) ? '<span class="plan-ok">En curso</span>' : ''}</span>` : ''}
      <span class="plan-e-n"><b>${esc(sinPlan(r.name))}</b><span class="fold-chev${on ? ' open' : ''}" aria-hidden="true">›</span></span>
      ${r.slots.length ? `<span class="plan-e-c">${rutFoco(r)}<span class="plan-e-m">${mus.slice(0, PLAN_MUS).map(([m, n]) => `<span><small>${MUS[m]}<em>${fmt(n)}</em></small><i aria-hidden="true"><b style="width:${Math.round(100 * n / max)}%"></b></i></span>`).join('')}</span></span>
      <span class="plan-cif">${planCifra(r.slots.length, r.slots.length === 1 ? 'ejercicio' : 'ejercicios')}${n ? planCifra(n, n === 1 ? 'serie' : 'series') : ''}${planCifra(rutMins(r.slots), 'min')}${veces > 1 ? planCifra(veces, 'veces por semana') : ''}</span>
      ${on ? '' : `<span class="plan-fo" aria-hidden="true">${fotos.map(id => exFoto(id, 'pk-pic')).join('')}${mas ? `<span class="plan-mas">+${mas}</span>` : ''}</span>`}` : '<span class="small muted">Sin ejercicios</span>'}</button>
    ${on && r.slots.length ? verChips(r) : ''}${v ? `<ol class="plan-ex">${v.x ? rutLista(v.x, 'normal', true) : rutLista(r, 'normal', true, v.k)}</ol>${verBotones(r, v)}` : on ? `<ol class="plan-ex">${rutLista(r, 'normal', true)}</ol>${enCurso(k) ? '' : `<div class="rut-hace"><button class="btn" data-a="rutEdit" data-v="${k}">Editar</button><button class="btn" data-a="nomAbrir" data-v="${r.id}" aria-haspopup="dialog" aria-label="Cambiar el nombre de ${esc(r.name)}">Nombre</button></div>`}` : ''}</section>`;
}
// Lo que trabaja la semana entera: el muñeco siempre a la vista y el detalle por músculo cerrado
function planMusculos(t) {
  const plan = Object.entries(tempPlan()); if (!plan.length) return '';
  const on = S.planAb === 'mus', con = Object.keys(MUS).filter(m => META[m]), ok = con.filter(m => (tempPlan()[m] || 0) >= META[m][0]).length;
  return `<section class="inicio-seccion plan-mus"><h2>Músculos de la semana</h2><div class="plan-figs" aria-hidden="true">${musFigs(plan)}</div>
    ${planFila('planAbrir', 'mus', 'Series por músculo', con.length ? `${ok} de ${con.length} en tu meta` : 'Cuántas hace cada uno', on)}${on ? `<div class="plan-ab">${planDatos(t)}${fuentesHtml(TEMP_OBJ[t.obj][2].concat('evans2019', 'nippard_descarga', 'rogerson2024', 'coleman2024'))}</div>` : ''}</section>`;
}
// El calendario del plan, mes a mes (Francois 2026-12-31: «cómo se va a organizar durante estos 3 meses», «cuándo me toca la descarga»,
// «si la quiero modificar»). Cada fila es una semana: al tocarla se ve qué toca cada día y se puede hacer de descarga o completa.
// Un día que pasó muestra si se entrenó, nunca lo planeado (REGLAS.md 28).
const planMesDe = l => { const f = numDia(l); return f.getFullYear() * 12 + f.getMonth(); };
function planCalendario(t, a) {
  const xs = tempSemanas(t), hoy = diaNum(new Date()), ini = xs[0].l, fin = tempFin(t), m0 = planMesDe(ini), m1 = planMesDe(fin), m = Math.max(m0, Math.min(m1, S.planMes ?? planMesDe(hoy)));
  const d1 = diaNum(new Date(Math.floor(m / 12), m % 12, 1)), dz = diaNum(new Date(Math.floor(m / 12), m % 12 + 1, 1)) - 1, filas = []; for (let l = lunesNum(d1); l <= dz; l += 7) filas.push(l);
  const de = l => xs.find(x => x.l === l), suyas = filas.map(de).filter(Boolean);
  // se parte mirando esta semana o, en otro mes, la primera de descarga
  const sel = suyas.find(x => x.l === S.planCal) || suyas.find(x => x.l === lunesHoy()) || suyas.find(x => x.tipo !== 'normal') || suyas[0];
  const ids = (l, d) => l === lunesHoy() && a ? semDe(d) : semIds(d);
  const celda = (l, d) => { const n = l + d, x = de(l), hizo = ACTIV.dias.has(n), va = x && n >= hoy && !hizo ? ids(l, d) : [];
    return `<span class="pc-c${n < d1 || n > dz ? ' fuera' : ''}${n === hoy ? ' hoy' : ''}"><b>${numDia(n).getDate()}</b>${x && hizo && n <= hoy ? '<svg class="pc-ok" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6.3l2.1 2.1L9.2 4"/></svg>' : va.length ? semFig(va) : ''}</span>`; };
  const fila = l => { const x = de(l), T = x && SEM_TIPOS[x.tipo], otra = x && x.tipo !== 'normal';
    return `<button class="pc-w${otra ? ' otra' : ''}${x && x === sel ? ' sel' : ''}" data-a="planCal" data-v="${l}"${x ? ` aria-pressed="${x === sel}" aria-label="Semana ${x.n}, ${rangoSem(l)}: ${T.n.toLowerCase()}"` : ` disabled aria-label="${rangoSem(l)}, fuera del plan"`}>${otra ? `<em>${T.n}</em>` : ''}${[0, 1, 2, 3, 4, 5, 6].map(d => celda(l, d)).join('')}</button>`; };
  const ir = (n, p, txt) => `<button class="pl-ir" data-a="planMes" data-v="${n}" aria-label="${txt}"${n < m0 || n > m1 ? ' disabled' : ''}><svg viewBox="0 0 10 16" aria-hidden="true"><path d="${p}"/></svg></button>`;
  const cada = descCada(t), on = S.planAb === 'cal';
  return `<section class="inicio-seccion plan-cal"><h2>Calendario</h2>
    <div class="pc-n">${ir(m - 1, 'M8 2L2 8l6 6', 'Mes anterior')}<b aria-live="polite">${mayus(MESES_L[m % 12])} ${Math.floor(m / 12)}</b>${ir(m + 1, 'M2 2l6 6-6 6', 'Mes siguiente')}</div>
    <div class="pc"><div class="pc-d" aria-hidden="true">${DIAS_1.map(d => `<span>${d}</span>`).join('')}</div>${filas.map(fila).join('')}</div>
    ${sel ? planCalSemana(sel, xs.length, ids, hoy, a) : ''}
    ${a ? `${planFila('planAbrir', 'cal', 'Descargas', cada ? `Cada ${cada} semanas` : 'Sin fecha fija', on)}${on ? `<div class="plan-ab">${descHtml(t, 'tempDesc')}</div>` : ''}` : ''}</section>`;
}
function planCalSemana(x, n, ids, hoy, a) {
  const T = SEM_TIPOS[x.tipo], normal = x.tipo === 'normal', dias = [0, 1, 2, 3, 4, 5, 6].flatMap(d => {
    if (x.l + d < hoy || ACTIV.dias.has(x.l + d)) { const hs = [...new Set(HIST.filter(h => h.id !== S.sesionId && diaNum(h.f) === x.l + d).map(h => sinPlan(h.nombre)))], s = actSeries(x.l + d); return s ? [[d, hs.map(esc).join(' y ') || 'Entrenado', plural(s, 'serie', 'series')]] : []; }
    return ids(x.l, d).map(id => RUT.find(r => r.id === id)).filter(Boolean).map(r => [d, esc(sinPlan(r.name)), `${rutMins(r.slots.map(s => ({ ...s, sets: r.auto ? s.sets : serSem(s.sets, x.tipo) })))}&nbsp;min`]);
  });
  return `<div class="pc-det"><span><b>${rangoSem(x.l)}</b><br><span class="small muted">${x.l === lunesHoy() ? 'Esta semana · ' : ''}Semana ${x.n} de ${n} · ${T.n}</span></span>
    ${dias.length ? `<ul>${dias.map(([d, b, c]) => `<li><span class="muted">${SEM_L[d].slice(0, 3)}</span><span>${b}</span><span class="muted nw">${c}</span></li>`).join('')}</ul>` : `<p class="small muted sem-libre">${x.l < lunesHoy() ? 'Sin entrenar' : 'Sin rutinas'}</p>`}
    ${a && x.l >= lunesHoy() ? `<button class="btn block" data-a="tempTipo" data-v="${normal ? 'suave' : 'normal'}:${x.l}">${normal ? 'Hacerla de descarga' : 'Hacerla completa'}</button>` : ''}</div>`;
}
// Lo que se puede cambiar: cada fila dice cómo está hoy
function planCambios(t, a) {
  const n = tempN();
  return `<section class="inicio-seccion temp-pag"><h2>Cambiar</h2>
    <div class="plan-fs">${a ? planFila('tempAjustar', '', 'Objetivo, días y tiempo', `${TEMP_OBJ[t.obj][0]} · ${plural(n, 'día', 'días')}${t.min ? ` · hasta ${horasTxt(t.min)}` : ''}`) : planFila('tempAbrir', '', 'Crear otro plan', 'Con lo que quieras lograr ahora')}
    ${a && !tempOtroLugar(t) ? planLugaresHtml(t) : ''}
    ${a ? consejosHtml(consejosDelPlan(), 'plan') : ''}
    ${planFila('tempTerminar', '', 'Dejar de seguir este plan', 'Tus rutinas y entrenamientos se quedan', !!S.tempFinConf)}</div>
    ${S.tempFinConf ? `<div class="note warn" role="alert"><b>¿Dejar este plan?</b><span>Tus entrenamientos y todas tus rutinas se conservan${Object.keys(t.guar || {}).length ? ', como están ahora' : ''}.</span></div>${t.semAntes ? '<button class="btn block" data-a="tempTerminar" data-v="antes">Dejarlo y volver a mi semana de antes</button>' : ''}<button class="btn block" data-a="tempTerminar" data-v="si">${t.semAntes ? 'Dejarlo y conservar estos días' : 'Sí, dejarlo'}</button><button class="btn ghost block" data-a="tempTerminar" data-v="no">Seguir con mi plan</button>` : ''}</section>`;
}
// Abre la página. de: 'inicio' si se llegó desde su bloque de Inicio, para volver ahí
function planAbre(de = null) {
  Object.assign(S, { tab: 'hoy', home: true, atrasLista: false, pag: 'plan', planDe: de, planVe: null, planVer: null, planMes: null, planCal: null, planAb: null, planLug: false, consAb: null, planY: 0, rutVer: null, semHoja: null, todasVer: false, tempFinConf: false });
}
function planCierra() { const de = S.planDe; Object.assign(S, { pag: null, planDe: null, tempFinConf: false }); if (de === 'inicio') S.tab = 'inicio'; }
const PLAN_ACC = {
  planPag() { planAbre(); },
  planIni() { S.planSem = null; planAbre('inicio'); },
  planVe(id) { S.planVe = S.planVe === id ? null : id; S.planVer = null; },
  planMes(v) { S.planMes = +v; S.planCal = null; },
  planCal(v) { S.planCal = +v; },
};
