// Pantalla de Inicio: resúmenes de fuerza y cumplimiento, músculos y volumen de la semana, y las páginas que se abren
// encima con ‹ para volver (PAGINAS / pagInicio, que también arma las de Cuenta, el resumen y el informe).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, META, HOY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
function viewInicioApp() {
  // siempre esta semana: mirar otra, en su página, no cambia el número de Inicio (Franco 2026-12-26)
  const d = cumpDatos(11, 1), { W, musR, col } = d, nueva = sinEntrenar();
  // del plan, un solo bloque que lo resume; crearlo, cambiarlo y adaptar la semana van en Entrenamiento (Francois 2026-12-29 y 30)
  // Inicio muestra solo los resúmenes; cada recuadro abre su propia página con ‹ para volver (Italo 2026-12-21;
  // antes llevaba a la pestaña Progreso o abría una ventana encima)
  const sola = sinRutinas() && !tempActual() && !enCurso(S.rut);
  // el orden depende de lo que la persona busca (Francois 2026-12-31). Sin entrenamientos, la fuerza no tiene qué mostrar
  const partes = { plan: () => sola && persGrande() ? '' : planInicio(sola), mias: miasInicio, mac: macInicio, peso: pesoMini, fza: () => nueva ? '' : fuerzaMini(), mus: musculosInicio, cump: () => `<section class="inicio-seccion">
      <button class="cump-mini" data-a="pag" data-v="cump" aria-label="Ver el detalle de cumplimiento">
        <span class="cump-n" style="--c:${col}">${W.pts ? `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28.5" pathLength="100" stroke-dasharray="${W.pts >= 100 ? '100 0' : `${W.pts} 100`}"/></svg>` : ''}<b>${W.pts}<small>%</small></b><span>series</span></span>
        <span class="cump-mini-t"><h2>${nueva ? 'Tu primera semana' : 'Cumplimiento'}</h2>
          <span class="small muted">${nueva ? 'Termina un entrenamiento y aquí verás tu avance.' : `Esta semana · ${musR.filter(x => x.a >= x.b).length}/${musR.length} músculos en meta`}</span>
</span>
        <span class="cump-mini-v" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg></span>
      </button>
      ${nueva ? '' : cumpBarras(d)}
    </section>` };
  return `${persAviso()}
    ${sola ? '' : hoyTarjeta()}
    ${iniOrden().filter(iniVe).map(k => partes[k]()).join('')}
    ${yaSeSabe() && !persGrande() ? '<button class="btn ghost block" data-a="iniAbrir">Ordenar mi Inicio</button>' : ''}`;
}

// Hoy (Francois 2026-12-30): lo principal es qué toca, con el nombre de la rutina. El anillo cuenta los días entrenados de los que
// tocan esta semana y, si te saltaste uno, un aviso corto. ▶ empieza; tocar el resto deja elegir otra. Un día sin rutina es libre.
function hoyTarjeta() {
  const d = hoyDia(), curso = enCurso(S.rut) && RUT[S.rut], { x, hecho, medias } = curso ? { x: curso } : hoyPlan(d), libre = !x && !hecho, sig = !x && hoySiguiente(d), crear = libre && sinRutinas();
  const nom = r => esc(r.name).replace(/ · /g, '&nbsp;· '), va = x || medias?.auto, { n, de } = diasSemana(), aviso = curso ? '' : saltadosTxt(diasSaltados());
  const que = x ? nom(x) : medias ? nom(medias.r) : hecho ? 'Ya entrenaste' : sig ? 'Día libre' : crear ? 'Crea tu primera rutina' : 'Elige una rutina';
  const dato = aviso ? `<span class="small hoy-av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.1"/></svg>${aviso}</span>`
    : x ? '' : `<span class="small muted">${medias ? faltanTxt(medias) : sig ? `Lo próximo: ${sig.dia}, ${nom(sig.x)}` : hecho ? 'Tu sesión ya quedó guardada.' : crear ? 'A mano o según tu objetivo.' : 'No tienes una puesta para hoy.'}</span>`;
  const c = a => `<circle cx="28" cy="28" r="26" ${a}/>`;
  return `<section class="hoy-c"><button class="hoy-t" data-a="${crear ? 'rutNew' : 'empAbrir'}">
      ${de ? `<span class="hoy-an" role="img" aria-label="${n} de ${plural(de, 'día', 'días')} esta semana"><svg viewBox="0 0 56 56" aria-hidden="true">${c('class="de"')}${n ? c(`pathLength="100" stroke-dasharray="${Math.round(100 * n / de)} 100"`) : ''}</svg><b class="num" aria-hidden="true">${n}/${de}</b><small aria-hidden="true">días</small></span>` : ''}
      <span class="hoy-x"><span class="small muted">${curso ? 'En curso' : '¿Qué te toca hoy?'}</span><h2>${que}</h2>${dato}</span>
      ${va ? '' : '<span class="cump-mini-v" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2 2l6 6-6 6"/></svg></span>'}</button>
    ${va ? `<button class="btn primary hoy-ir${curso ? ' curso' : ''}" ${curso ? 'data-a="empAbrir"' : `data-a="empGo" data-v="${RUT.indexOf(va)}"`} aria-label="${curso ? 'Seguir' : medias ? 'Hacer lo que falta' : 'Empezar'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg></button>` : ''}</section>`;
}
// los días entrenados de esta semana sobre los que tocan; con la semana adaptada valen los días que quedaron
function diasSemana() {
  const l = lunesHoy(), siete = [0, 1, 2, 3, 4, 5, 6], hechos = siete.filter(d => ACTIV.dias.has(l + d)), tocan = siete.filter(d => semDe(d).length);
  return { n: hechos.length, de: tocan.length ? adaptaHoy() ? new Set([...hechos, ...tocan]).size : Math.max(hechos.length, tocan.length) : 0 };
}
// los días que tenían rutina, ya pasaron y no se entrenó. Si la rutina se hizo otro día no cuenta (rutSaltadas), ni si ese día se
// entrenó otra cosa. Con la semana adaptada la persona ya lo resolvió: no se avisa.
function diasSaltados() {
  const w = adaptaHoy(), l = lunesHoy(), hoy = hoyDia(); if (w) return w.mapa ? [0, 1, 2, 3, 4, 5, 6].filter(d => d < hoy && semDe(d).length && !ACTIV.dias.has(l + d)) : [];
  const xs = rutSaltadas().flatMap(({ r, n }) => semDiasDe(r.id).filter(d => d < hoy && !ACTIV.dias.has(l + d)).sort((a, b) => a - b).slice(-n));
  return [...new Set(xs)].sort((a, b) => a - b);
}
const saltadosTxt = ds => !ds.length ? '' : ds.length === 1 ? `Te saltaste el ${SEM_L[ds[0]].toLowerCase()}` : `Te saltaste ${ds.length} días`;
// Lo que falta es lo que abre el botón: las series de Series pendientes
function faltanTxt({ auto }) {
  const n = auto ? auto.slots.reduce((t, d) => t + (slotCardio(d) ? 0 : d.sets), 0) : seriesPara(faltaDe(PEND));
  return `Te ${n === 1 ? 'falta 1 serie semanal' : `faltan ${n} series semanales`}`;
}
// En un día libre, lo próximo que toca en la semana (Franco 2026-12-26). Si ninguna rutina tiene día, no se sabe: devuelve null y se pregunta.
function hoySiguiente(d) {
  const rutsDe = k => semDe(k).map(id => RUT.find(r => r.id === id)).filter(r => r.slots.length);
  if (![0, 1, 2, 3, 4, 5, 6].some(k => rutsDe(k).length)) return null;
  const auto = !comDiaConRut() && RUT.find(r => r.auto && !r.adap && r.slots.length);
  for (let i = 1; i < 7; i++) {
    const k = (d + i) % 7, x = rutsDe(k)[0] || (k === semRecup() && auto);
    if (x) return { x, dia: i === 1 ? 'mañana' : SEM_L[k].toLowerCase() };
  }
  return null;
}
// Qué ofrece «Hoy» (Franco 2026-12-26): las rutinas del día y, en su día, Series pendientes (si ese día tiene rutinas propias, va
// dentro de ellas). Si ya entrenaste: la rutina del día que queda (x, queda) o la que dejaste a medias, bajo el 80 % de sus series.
function hoyPlan(d) {
  if (adaptaHoy() && !adaptaHoy().mapa) { const x = rutAdap(d)[0], hecho = !!semCump(d); return { x, queda: hecho, hecho, medias: null }; }
  const auto = !comDiaConRut() && RUT.find(r => r.auto && r.slots.length);
  const plan = semDe(d).map(id => RUT.find(r => r.id === id)).filter(r => r.slots.length);
  if (auto && d === semRecup()) plan.push(auto);
  if (!semCump(d)) return { x: plan[0] };
  const hoy = diaKey(new Date()), ses = HIST.filter(h => diaKey(h.f) === hoy), hechas = ses.map(h => RUT[h.k]);
  // se cuentan los entrenamientos: si cambiaste la rutina del día por otra, esa vale y no se insiste
  const x = ses.length < plan.length && plan.find(r => !hechas.includes(r));
  if (x) return { x, queda: true, hecho: true };
  const series = r => ses.reduce((t, h) => t + (RUT[h.k] === r ? h.n : 0), 0), total = r => r.slots.reduce((a, d) => a + serSem(d.sets), 0);
  const r = hechas.find(r => r && !interna(r) && series(r) < total(r) * .8);
  // si no quedó nada pendiente (ya llegaste al mínimo de esos músculos), no hay nada que completar
  const medias = r && Object.keys(faltaDe(PEND)).length && { r, auto };
  return { hecho: true, medias: medias || null };
}
// Inicio: el muñeco con lo que llevas en la semana. Se gira con el dedo (muneco-3d.js) y al tocarlo se abre el detalle por músculo
function musculosInicio() {
  const vol = volumenDatos();
  return `<section class="inicio-seccion inicio-musculos">
    <div class="slot-head"><h2>Músculos de la semana</h2><span class="mus-scale"><span>0%</span><i></i><span>100%</span></span></div>
    <p class="small vol-res">${vol.resumen}</p>
    <button class="body-card" data-a="pag" data-v="mus" aria-label="Ver el detalle por músculo. Con las flechas izquierda y derecha se gira el muñeco">${window.MUNECO3D.html(bodyLevels('semana'))}</button>
    ${volumenSemana(vol)}
  </section>`;
}
// Quien nunca ha entrenado no tiene semanas que mostrar (Franco 2026-12-26). En un celular nuevo espera la primera
// sincronización: antes de eso no se sabe si la persona ya tiene entrenamientos.
function yaSeSabe() {
  const e = DB ? DB.estado() : {};
  return PEND_LISTO && !(e.nube && e.usuario && (e.sincronizando || !e.ultimaSync));
}
const sinEntrenar = () => yaSeSabe() && ACTIV.desde == null;
const sinRutinas = () => yaSeSabe() && !RUT.some(r => r.slots.length);
// Cuántas series hay que hacer para cubrir lo que falta de cada músculo (Franco 2026-12-26). Un press suma al pecho y también al
// tríceps: sumar lo que falta por músculo daba series de más. Recorre tus rutinas serie por serie (sin rutinas, los ejercicios
// que has hecho) y cuenta solo las que todavía le sirven a su músculo principal. Lo que ninguno trabaja va de a una por músculo.
function seriesPara(falta) {
  const f = { ...falta }, propias = RUT.filter(r => !interna(r)).flatMap(r => r.slots.map(d => [EX[d.alts[0]], d.sets])).filter(([e]) => e);
  const xs = propias.length ? propias : Object.values(EX).filter(e => e.last).map(e => [e, 3]);
  let n = 0, antes;
  do {
    antes = n;
    xs.forEach(([e, sets]) => { for (let i = 0; i < sets && e.p.some(m => f[m] > 0); i++) { n++; e.p.forEach(m => { f[m] = (f[m] || 0) - 1; }); e.s.forEach(m => { f[m] = (f[m] || 0) - .5; }); } });
  } while (n > antes);
  return n + Object.values(f).reduce((t, x) => t + Math.max(0, Math.ceil(x)), 0);
}
// Volumen de la semana por grupo (Franco 2026-12-11): series que llevas contra la meta mínima de cada músculo
// (META, principal 1 y secundario 0,5) y cuántas faltan. Lo que sobra en un músculo no tapa lo que falta en otro
// del mismo grupo: "faltan" suma lo que le falta a cada músculo. Cuánto toca por día en lo que queda de semana va arriba,
// sobre el muñeco (etapa 4 del rediseño, Franco 2026-12-24): es lo primero que se busca.
function volumenDatos() {
  const lunes = new Date(HOY); lunes.setDate(HOY.getDate() - (HOY.getDay() + 6) % 7);
  const por = Object.fromEntries(musSemana(lunes).map(x => [x.m, x]));
  const filas = GRUPOS_MUS.map(([g, ms]) => {
    const xs = ms.map(m => por[m]).filter(x => x && x.b > 0);
    if (!xs.length) return null;
    const sum = f => xs.reduce((t, x) => t + f(x), 0);
    const meta = sum(x => x.b), hecho = sum(x => Math.min(x.a, x.b)), falta = sum(x => Math.max(0, x.b - x.a));
    return { g, meta, llevas: sum(x => x.a), falta, p: Math.round(hecho / meta * 100) };
  }).filter(Boolean).sort((a, b) => b.falta - a.falta);
  const falta = seriesPara(Object.fromEntries(Object.values(por).map(x => [x.m, Math.max(0, x.b - x.a)]))), dias = 7 - (HOY.getDay() + 6) % 7;
  const resumen = sinEntrenar() ? 'A medida que entrenes, el muñeco se pinta con lo que llevas en la semana.'
    : falta <= 0 ? 'Llegaste a la meta de todos los grupos esta semana.'
    : `Te ${falta === 1 ? 'falta' : 'faltan'} unas <b>${falta} series</b> y ${dias === 1 ? 'queda hoy' : `quedan ${dias} días con hoy`}: ${dias === 1 ? 'todo hoy' : `unas <b>${Math.ceil(falta / dias)} por día</b>`}.`;
  return { filas, resumen };
}
function volumenSemana({ filas }) {
  return `<div class="vol">
    <div class="vol-cab"><h3>Volumen de la semana</h3><button class="vol-editar" data-a="metasAbrir" aria-label="Editar las metas de series por semana">Metas <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button></div>
    ${filas.map(f => `<button class="vol-fila${f.falta <= 0 ? ' ok' : ''}" data-a="pag" data-v="mus" aria-label="${f.g}: ${fmt(f.llevas)} de ${fmt(f.meta)} series${f.falta > 0 ? `, faltan ${fmt(f.falta)}` : ', meta cumplida'}">
      <span class="vol-g">${f.g}</span>
      <span class="vol-barra" aria-hidden="true"><i style="width:${f.p}%"></i></span>
      <span class="vol-n num">${fmt(f.llevas)}<small>/${fmt(f.meta)}</small></span>
      <span class="vol-f">${f.falta > 0 ? `faltan ${fmt(f.falta)}` : '✓ meta'}</span>
    </button>`).join('')}
  </div>`;
}
// Editar las metas de series por semana de cada músculo (Italo 2026-12-16). Se guardan en la cuenta al cerrar.
// Metas según los años de experiencia (Franco 2026-12-28): las elige la persona; las de partida siguen siendo META_BASE
const metasPara = k => Object.fromEntries(Object.keys(META_BASE).map(m => [m, [...SERIES_NIVEL[k]]]));
const metasNivel = k => JSON.stringify(metasPara(k)) === JSON.stringify(Object.fromEntries(Object.keys(META_BASE).filter(m => META[m]).map(m => [m, META[m]]))) && Object.keys(META).length === Object.keys(META_BASE).length;
function metasContenido() {
  const total = Object.values(META).reduce((t, r) => t + r[0], 0);
  const fila = m => { const r = META[m]; return `<div class="meta-fila${r ? '' : ' sin'}">
      <span class="meta-n">${MUS[m]}</span>
      <span class="meta-ctl"><button data-a="metaPaso" data-v="${m},-1" aria-label="Menos series de ${MUS[m]}" ${r ? '' : 'disabled'}>−</button>
      <b class="num">${r ? r[0] : '—'}</b>
      <button data-a="metaPaso" data-v="${m},1" aria-label="Más series de ${MUS[m]}">+</button></span>
    </div>`; };
  const grupos = GRUPOS_MUS.map(([g, ms]) => ms.length === 1 && MUS[ms[0]] === g ? `<div class="meta-grupo solo">${fila(ms[0])}</div>` : `<div class="meta-grupo"><h3>${g}</h3>${ms.filter(m => MUS[m]).map(fila).join('')}</div>`).join('');
  const iguales = !Object.keys(metasPropias()).length;
  return `<p class="small muted">Mínimo de series duras por músculo · <b class="num">${fmt(total)}</b> en total</p>
    <label class="meta-com"><input type="checkbox" data-a="comodinAparte" ${S.comodinAparte ? 'checked' : ''}><span><b>Cumplir sin el día comodín</b><span class="small muted">Tu IA arma la semana para llegar a las metas sin contar lo que pones el día de Series pendientes</span></span></label>
    <div class="metas-nivel"><b>¿Hace cuánto entrenas?</b>
      <div class="seg">${Object.keys(NIVELES).map(k => `<button class="${metasNivel(k) ? 'on' : ''}" data-a="metasNivel" data-v="${k}" aria-pressed="${metasNivel(k)}">${{ principiante: 'Menos de 1 año', intermedio: '1 a 4 años', avanzado: 'Más de 4' }[k]}<small>${SERIES_NIVEL[k].join(' a ')} series</small></button>`).join('')}</div>
      <p class="small muted">Pone la misma meta en todos. Es la recomendación de Jeff Nippard; con cerca de 10 ya se crece bien (ACSM, 2026).</p><div class="fte">${fuenteLink('nippard_series')}${fuenteLink('acsm2026')}</div></div>
    ${grupos}
    <div class="metas-pie">
      <button class="btn block" data-a="metasPartida" ${iguales ? 'disabled' : ''}>Volver a las de partida</button>
      <button class="btn primary block" data-a="metasCerrar">Listo</button>
    </div>`;
}
function bodySheet() {
  const mode = S.bodyMode || 'hoy';
  return `<div class="sheet-bg" data-a="bodyClose"><div class="sheet" data-a="noop">
    <span class="eyebrow">Músculos</span><h2>${mode === 'hoy' ? 'Lo que llevas hoy' : 'Lo que llevas en la semana'}</h2>
    ${bodyContenido()}
    <button class="btn primary block" data-a="bodyClose">Cerrar</button>
  </div></div>`;
}
function bodyContenido() {
  const mode = S.bodyMode || 'hoy', lv = bodyLevels(mode);
  const rows = Object.keys(MUS).filter(m => lv[m] && !(mode === 'semana' && m === 'front' && !META.front)).map(m => `<div><span>${MUS[m]}${mode === 'semana' && lv[m].a ? `<small>${partesTxt(directasSemana(m), lv[m].a)}</small>` : ''}</span><span class="muted">${fmt(lv[m].a)}/${fmt(lv[m].b)}</span></div>`).join('');
  return `<div class="seg"><button class="${mode==='hoy'?'on':''}" data-a="bodyMode" data-v="hoy">Hoy</button><button class="${mode==='semana'?'on':''}" data-a="bodyMode" data-v="semana">Semana</button></div>
    <div class="body-big">${window.MUNECO.html(lv)}</div>
    <div class="mus-scale"><span>0%</span><i></i><span>100%</span></div>
    <div class="mus-list">${rows || '<span class="muted">Nada planificado.</span>'}</div>
    <p class="small muted">${mode === 'hoy' ? 'Series hechas sobre las que tocan hoy, cada una según su fuerza estimada frente a tu mejor marca (una serie a tu mejor marca cuenta 1; sin peso, 0). Principal cuenta 1, secundario 0,5.' : 'Series de la semana sobre el mínimo de cada músculo. Una directa cuenta 1 y una de apoyo, 0,5: fue la forma de contar que mejor explicó cuánto crece el músculo (Pelland, 2026).'}</p>${mode === 'hoy' ? '' : fuentesHtml(['pelland2026'])}`;
}

// Páginas de Inicio (Italo 2026-12-21): cada recuadro abre su página con ‹ para volver, igual que Editar rutina.
// Mismo contenido que tenían en Progreso o en su ventana; sin vidrio ni animaciones al abrir.
const PAGINAS = { fza: 'Avance de fuerza', cump: 'Cumplimiento', mus: 'Músculos', metas: 'Series por semana', admin: 'Ajustes de administrador', datos: 'Personaliza tu app', peso: 'Peso corporal', macros: 'Tus macros', guia: 'Experiencia y ayudas', aviso: 'Aviso de descanso', notif: 'Notificaciones', resumen: 'Resumen del entrenamiento', informe: 'Informe del entrenamiento', temporada: 'Planificación de entrenamiento', plan: 'Tu plan', ciencia: 'La ciencia de Woodgym', fotos: 'Fotos de progreso', mias: 'Mis metas', orden: 'Tu Inicio' };
// páginas que no son de Inicio: en qué pestaña viven
const PAG_TAB = { plan: 'hoy', temporada: 'hoy', admin: 'cuenta', guia: 'cuenta', aviso: 'cuenta', notif: 'cuenta', resumen: 'hoy', ciencia: 'cuenta', fotos: 'progreso', get datos() { return S.persTab || 'inicio'; }, get peso() { return S.pesoTab || 'inicio'; }, get mias() { return S.miasTab || 'inicio'; }, get orden() { return S.iniTab || 'inicio'; } };
function pagInicio() {
  const k = S.pag, d = cumpDatos();
  const cont = k === 'fza' ? `<section class="inicio-seccion">${fuerzaDetalle()}</section>`
    : k === 'cump' ? `<section class="inicio-seccion">${cumpDetalle(d)}</section>`
    : k === 'temporada' ? `<section class="inicio-seccion temp-pag">${S.tempF ? tempNueva() : ''}</section>`
    : k === 'plan' ? planPagina()
    : k === 'fotos' ? fisPagina()
    : k === 'ciencia' ? `<section class="inicio-seccion cien-pag">${cienciaContenido()}</section>`
    : k === 'mus' ? `<section class="inicio-seccion pag-mus">${bodyContenido()}</section>`
    : k === 'admin' ? `<section class="inicio-seccion admin-pag">${adminContenido()}</section>`
    : k === 'datos' ? persPagina()
    : k === 'peso' ? pesoPagina()
    : k === 'macros' ? macPagina()
    : k === 'mias' ? miasPagina()
    : k === 'orden' ? iniPagina()
    : k === 'aviso' ? `<section class="inicio-seccion perfil-pag">${avisoContenido()}</section>`
    : k === 'notif' ? `<section class="inicio-seccion perfil-pag">${notifContenido()}</section>`
    : k === 'guia' ? `<section class="inicio-seccion perfil-pag">${guiaContenido()}</section>`
    : k === 'resumen' ? `<section class="res-pag${Date.now() - (S.resAbre || 0) < 1500 ? ' entra' : ''}">${resumenHtml(S.finRes, undefined, `${libPorGuardar() ? libBoton : ''}${notifOferta()}`)}</section>`
    : k === 'informe' ? `<section class="res-pag">${S.hsVer ? resumenHtml(informeSesion(S.hsVer), '<button class="btn primary block" data-a="hsEditar">Ver detalle y editar</button>', libPorGuardar() ? libBoton : '') : ''}</section>`
    : `<section class="inicio-seccion metas-pag">${metasContenido()}</section>`;
  return `<header class="top top-sesion ed-cab">
      <button class="top-atras" data-a="pagCerrar" aria-label="Volver"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg></button>
      <div class="top-l"><h1>${PAGINAS[k]}</h1></div>
    </header>
    <div class="pagina" data-pag="${k}">${cont}</div>
    ${k === 'fza' || k === 'cump' ? detalleProgreso(d) : ''}
    ${k === 'cump' && S.cumpInfo ? cumpInfoSheet(d) : ''}
    ${k === 'fza' && S.fzaInfo ? fzaInfoSheet() : ''}`;
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const INICIO_ACC = {
  // páginas de Inicio (Italo 2026-12-21): se abren como Editar rutina, sin ventana encima ni cambio de pestaña
  pag(v) { S.pag = v; S.pesoF = S.macF = S.macDia = null; S.pesoTodas = false; if (v === 'peso') S.pesoTab = S.tab; if (v === 'fotos') fisSync(); if (v === 'mus') S.bodyMode = 'semana'; if (v === 'cump') S.calWeek = null; S.pgDetalle = null; S.cumpInfo = false; S.fzaInfo = false; },
  pagCerrar() { S.tempFinConf = false; if (S.pag === 'plan') { planCierra(); return; } if (S.pag === 'temporada' && S.tempF) { const edita = S.tempF.edita; S.tempF = null; if (edita) S.pag = 'plan'; else planVer(); return; } if (S.pag === 'informe') { CUENTA_ACC.hsSalir(); return true; } if (S.pag === 'metas') { act('metasCerrar'); return true; } if (S.pag === 'datos' && persAtras() || S.pag === 'mias' && miasAtras()) return; S.pag = null; S.pgDetalle = null; S.cumpInfo = false; S.fzaInfo = false; },
  // una barra de Cumplimiento abre su página en esa semana; el recuadro, en la actual
  calVer(v) { INICIO_ACC.pag('cump'); S.calWeek = +v; S.cumpRange = 1; },
  bodyOpen(v) { S.bodySheet = true; if (v) S.bodyMode = v; },
  bodyMode(v) { S.bodyMode = v; },
  bodyClose() { S.bodySheet = false; },
  metasAbrir() { S.metasVer = true; S.pag = 'metas'; S.metasTab = S.tab; S.metasAntes = JSON.stringify(metasPropias()); },
  // − / +: de 1 en 1; bajo 1 queda sin meta. El máximo sigue al mínimo con la misma holgura (2 si no tenía)
  metaPaso(v) {
    const [m, d] = String(v).split(','), r = META[m], n = (r ? r[0] : 0) + +d;
    if (!MUS[m] || n > 40) return;
    if (n < 1) delete META[m];
    else META[m] = [n, n + (r ? Math.max(0, r[1] - r[0]) : 2)];
  },
  metasPartida() { META = { ...META_BASE }; },
  metasNivel(k) { if (SERIES_NIVEL[k]) META = metasPara(k); },
  comodinAparte() { S.comodinAparte = !S.comodinAparte; rehacerPend(); const v = S.comodinAparte; enCola(() => DB.ajustes.guardar({ comodinAparte: v })); },
  metasCerrar() {
    S.metasVer = false; if (S.pag === 'metas') S.pag = null;
    const propias = metasPropias();
    // Series pendientes se rearma con las metas nuevas al tiro, sin esperar la próxima sincronización
    if (JSON.stringify(propias) !== S.metasAntes) { enCola(() => DB.ajustes.guardar({ metas: propias })); armarComodin(); }
  },
};
