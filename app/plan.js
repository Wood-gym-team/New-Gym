// La página «Tu plan» (Francois 2026-12-31): todo lo del plan junto, en su propia página, como un tablero que se entiende de una mirada:
// anillo, cifras, muñecos y barras, y casi nada que leer. En Entrenamiento queda un solo bloque que la abre (planBloque).
// Se carga ANTES que el código principal: sus nombres (S, RUT…) solo se usan dentro de las funciones. Los cálculos del plan están en temporada.js.
const PLAN_CHK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6.3l2.1 2.1L9.2 4"/></svg>';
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
    <div class="sec-t"><span class="eyebrow">Entrenamientos</span></div>
    ${planSemanaHtml(a)}
    ${planMusculos(t)}
    <section class="inicio-seccion"><h2>Semanas</h2>${tempRuta()}</section>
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
// La semana que se mira. Una que pasó muestra lo que se entrenó de verdad, nunca el plan (REGLAS.md 28)
function planSemanaHtml(a) {
  const l = planLunes(), cab = a ? planCabecera() : '', otra = planEsta() ? '' : planLinea();
  if (l < lunesHoy()) {
    const hs = HIST.filter(h => h.id !== S.sesionId && diaNum(h.f) >= l && diaNum(h.f) < l + 7), n = [0, 1, 2, 3, 4, 5, 6].reduce((s, d) => s + actSeries(l + d), 0), D = hs.length ? datosSesiones() : null;
    return `${cab}${hs.length ? `<div class="hs-list">${hs.map(h => hsTarjeta(h, D)).join('')}</div>` : `<p class="small muted sem-libre">${n ? `Entrenaste ${plural(n, 'serie', 'series')}` : 'Sin entrenar'}</p>`}${otra}`;
  }
  const rs = planRuts(), tipo = a ? semTipo(l) : 'normal';
  return `${cab}${planEsta() && adaptaHoy() ? '<p class="small muted plan-nota">Esta semana la adaptaste. Aquí ves tu semana de siempre.</p>' : ''}
    ${rs.length ? `<div class="plan-es">${rs.map(r => planEntreno(r, tipo, l)).join('')}</div>` : '<p class="small muted sem-libre">Tu semana no tiene rutinas. Ponlas en sus días desde Entrenamiento.</p>'}${otra}`;
}
// Un entrenamiento: el día, el nombre que le puso la persona, el muñeco y sus músculos en barras. Al tocarlo se abre con sus ejercicios
const PLAN_MUS = 4; // los que más trabaja; el resto lo dice el muñeco
function planEntreno(r, tipo, l) {
  const slots = r.slots.map(d => ({ ...d, sets: serSem(d.sets, tipo) })), mus = Object.entries(tempPlan([{ slots }])).sort((x, y) => y[1] - x[1]), max = Math.max(1, ...mus.map(x => x[1])), k = RUT.indexOf(r), on = S.planVe === r.id;
  const ds = semDiasDe(r.id), dias = ds.length > 2 ? ds.map(d => SEM_L[d].slice(0, 3)).join(', ') : lista(ds.map(d => SEM_L[d])), lug = planEnUno() ? '' : lugarDe(rutLugarDe(r)).n;
  const h = HIST.find(h => h.rid === r.id && h.id !== S.sesionId && diaNum(h.f) >= l && diaNum(h.f) < l + 7), dh = h && diaNum(h.f) - l, n = planSeries(slots);
  // si lo hizo otro día, se dice cuál
  const hecho = h ? `<span class="plan-ok">${PLAN_CHK}Hecho${ds.includes(dh) ? '' : ` el ${SEM_L[dh].toLowerCase()}`}</span>` : enCurso(k) ? '<span class="plan-ok">En curso</span>' : '';
  return `<section class="inicio-seccion plan-e${on ? ' on' : ''}" data-plan="${r.id}"><button class="plan-e-b" data-a="planVe" data-v="${r.id}" aria-expanded="${on}">
      <span class="plan-e-d"><span>${dias}${lug ? ` · ${esc(lug)}` : ''}</span>${hecho}</span>
      <span class="plan-e-n"><b>${esc(sinPlan(r.name))}</b><span class="fold-chev${on ? ' open' : ''}" aria-hidden="true">›</span></span>
      ${r.slots.length ? `<span class="plan-e-c">${rutFoco(r)}<span class="plan-e-m">${mus.slice(0, PLAN_MUS).map(([m, n]) => `<span><small>${MUS[m]}<em>${fmt(n)}</em></small><i aria-hidden="true"><b style="width:${Math.round(100 * n / max)}%"></b></i></span>`).join('')}</span></span>
      <span class="plan-cif">${planCifra(slots.length, slots.length === 1 ? 'ejercicio' : 'ejercicios')}${n ? planCifra(n, n === 1 ? 'serie' : 'series') : ''}${planCifra(rutMins(slots), 'min')}</span>` : '<span class="small muted">Sin ejercicios</span>'}</button>
    ${on ? `<ol class="plan-ex">${rutLista(r, tipo, true)}</ol>${enCurso(k) ? '' : `<div class="rut-hace"><button class="btn" data-a="rutEdit" data-v="${k}">Editar</button><button class="btn" data-a="nomAbrir" data-v="${r.id}" aria-haspopup="dialog" aria-label="Cambiar el nombre de ${esc(r.name)}">Nombre</button></div>`}` : ''}</section>`;
}
// Lo que trabaja la semana entera: el muñeco siempre a la vista y el detalle por músculo cerrado
function planMusculos(t) {
  const plan = Object.entries(tempPlan()); if (!plan.length) return '';
  const on = S.planAb === 'mus', con = Object.keys(MUS).filter(m => META[m]), ok = con.filter(m => (tempPlan()[m] || 0) >= META[m][0]).length;
  return `<section class="inicio-seccion plan-mus"><h2>Músculos de la semana</h2><div class="plan-figs" aria-hidden="true">${musFigs(plan)}</div>
    ${planFila('planAbrir', 'mus', 'Series por músculo', con.length ? `${ok} de ${con.length} en tu meta` : 'Cuántas hace cada uno', on)}${on ? `<div class="plan-ab">${planDatos(t)}${fuentesHtml(TEMP_OBJ[t.obj][2].concat('evans2019', 'nippard_descarga', 'rogerson2024', 'coleman2024'))}</div>` : ''}</section>`;
}
// Lo que se puede cambiar: cada fila dice cómo está hoy
function planCambios(t, a) {
  const n = tempN(), on = S.planAb === 'cal', cada = descCada(t);
  return `<section class="inicio-seccion temp-pag"><h2>Cambiar</h2>
    <div class="plan-fs">${a ? planFila('tempAjustar', '', 'Objetivo, días y tiempo', `${TEMP_OBJ[t.obj][0]} · ${plural(n, 'día', 'días')}${t.min ? ` · hasta ${horasTxt(t.min)}` : ''}`) : planFila('tempAbrir', '', 'Crear otro plan', 'Con lo que quieras lograr ahora')}
    ${a && !tempOtroLugar(t) ? planLugaresHtml(t) : ''}
    ${a ? `${planFila('planAbrir', 'cal', 'Descargas', cada ? `Cada ${cada} semanas` : 'Sin fecha fija', on)}${on ? `<div class="plan-ab">${descHtml(t, 'tempDesc')}</div>` : ''}` : ''}
    ${a ? consejosHtml(consejosDelPlan(), 'plan') : ''}
    ${planFila('tempTerminar', '', 'Dejar de seguir este plan', 'Tus rutinas y entrenamientos se quedan', !!S.tempFinConf)}</div>
    ${S.tempFinConf ? `<div class="note warn" role="alert"><b>¿Dejar este plan?</b><span>Tus entrenamientos y todas tus rutinas se conservan${Object.keys(t.guar || {}).length ? ', como están ahora' : ''}.</span></div>${t.semAntes ? '<button class="btn block" data-a="tempTerminar" data-v="antes">Dejarlo y volver a mi semana de antes</button>' : ''}<button class="btn block" data-a="tempTerminar" data-v="si">${t.semAntes ? 'Dejarlo y conservar estos días' : 'Sí, dejarlo'}</button><button class="btn ghost block" data-a="tempTerminar" data-v="no">Seguir con mi plan</button>` : ''}</section>`;
}
// Abre la página. de: 'inicio' si se llegó desde su bloque de Inicio, para volver ahí
function planAbre(de = null) {
  Object.assign(S, { tab: 'hoy', home: true, atrasLista: false, pag: 'plan', planDe: de, planVe: null, planAb: null, planLug: false, consAb: null, planY: 0, rutVer: null, semHoja: null, todasVer: false, tempFinConf: false });
}
function planCierra() { const de = S.planDe; Object.assign(S, { pag: null, planDe: null, planSem: null, semDia: null, tempFinConf: false }); if (de === 'inicio') S.tab = 'inicio'; }
const PLAN_ACC = {
  planPag() { planAbre(); },
  planIni() { S.planSem = null; planAbre('inicio'); },
  planVe(id) { S.planVe = S.planVe === id ? null : id; },
};
