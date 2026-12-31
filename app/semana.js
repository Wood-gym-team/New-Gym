// Pantalla de Entrenamiento: la pizarra de los días de la semana (semHtml) y la lista de rutinas (viewInicio).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en SEMANA_ACC; lo que se arrastra está en arrastrar.js.
// Muñeco de un día de la semana (Italo 2026-12-10): suma las rutinas del día y muestra solo el lado que más trabajan.
const MUS_ESPALDA = new Set(['espalda', 'trap', 'lumbar', 'post', 'tri', 'isq', 'glu', 'pant']);
function semFig(ids) {
  const t = {};
  ids.forEach(id => { const r = RUT.find(x => x.id === id); if (!r) return;
    r.slots.forEach(d => { const e = EX[d.alts[0]]; if (!e) return; e.p.forEach(m => t[m] = (t[m] || 0) + d.sets); e.s.forEach(m => t[m] = (t[m] || 0) + d.sets * .5); }); });
  return semFigDe(t, ids.some(id => RUT.find(x => x.id === id)?.slots.some(slotCardio)));
}
function semFigDe(t, cardio) {
  const max = Math.max(0, ...Object.values(t)); if (!max) return cardio ? `<span class="sem-fig sem-cardio" aria-hidden="true">${CARDIO_ICO}</span>` : '';
  const lv = {}; let fr = 0, es = 0;
  Object.keys(t).forEach(m => { lv[m] = { v: Math.max(.3, t[m] / max) }; if (MUS_ESPALDA.has(m)) es += t[m]; else fr += t[m]; });
  return `<span class="sem-fig" aria-hidden="true">${window.MUNECO.html(lv, es > fr ? 'espalda' : 'frente')}</span>`;
}

// Semana de rutinas (Italo 2026-12-10): cada día de la semana tiene las rutinas que la persona le asignó.
// Es un plan flexible: un día vacío es día libre y nada obliga a seguirlo (DECISIONES: sin "Te toca").
// Se guarda en los ajustes de la cuenta (ajustes.datos.semana: 7 listas de ids de rutina, lunes primero).
const DIAS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'], SEM_L = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], DIAS_1 = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const hoyDia = () => (new Date().getDay() + 6) % 7;
// día del Comodín (Por recuperar): parte en el último de la semana y se puede mover (Italo 2026-12-10); va en ajustes.datos.semanaComodin
const semRecup = () => Number.isInteger(S.semRecup) && S.semRecup >= 0 && S.semRecup < 7 ? S.semRecup : 6;
const SEM_COMODIN = 'comodin';
const SEM_TODO = 'todo'; // al arrastrar el muñeco de un día se mueven todas sus rutinas (Italo 2026-12-10)
function semRecupPoner(d) { S.semRecup = d; enCola(() => DB.ajustes.guardar({ semanaComodin: d })); rehacerPend(); }
const semNorm = v => Array.from({ length: 7 }, (_, d) => Array.isArray(v && v[d]) ? [...new Set(v[d].filter(x => typeof x === 'string'))] : []);
// ids de un día que siguen existiendo como rutina propia
const semIds = d => { const ok = new Set(RUT.filter(r => !interna(r)).map(r => r.id)); return ((S.semana || [])[d] || []).filter(id => ok.has(id)); };
const semDiasDe = id => (S.semana || []).map((l, d) => l.includes(id) ? d : -1).filter(d => d >= 0);
function semGuardar() { S.semana = Array.from({ length: 7 }, (_, d) => semIds(d)); const v = S.semana; enCola(() => DB.ajustes.guardar({ semana: v })); rehacerPend(); }
function semPoner(id, d) { S.semana = semNorm(S.semana); if (!S.semana[d].includes(id)) S.semana[d].push(id); }
function semQuitar(id, d) { S.semana = semNorm(S.semana); S.semana[d] = S.semana[d].filter(x => x !== id); }
// día que se está mirando: el que tocaste; si no, hoy. 7 es ninguno en particular: la ventana «Todas» abierta o una semana sin rutinas
const semVista = () => S.todasVer ? 7 : S.semDia != null ? S.semDia : !planEsta() ? Math.max(0, semDelPlan().findIndex((l, d) => l.length || planLunes() < lunesHoy() && actSeries(planLunes() + d))) : (S.semana || []).some((_, d) => semIds(d).length) ? hoyDia() : 7;
// el día que se dibuja abajo de la pizarra: siempre uno. Todas las rutinas van en su ventana, no abajo (Francois 2026-12-31: «tengo 20
// rutinas, se va a llenar todo el screen»)
const semSel = () => { const d = S.semDia ?? semVista(); return d === 7 ? hoyDia() : d; };
// Lo que se entrenó de verdad en un día de la semana que se mira. Un día entrenado muestra esto y no lo planeado: Francois hizo Pierna
// el miércoles y salía «Empuje» con el visto (2026-12-31). Hoy, si puso dos rutinas y le queda una, todavía manda el plan.
function semHechos(d) {
  const n = planLunes() + d; if (d > 6 || n > diaNum(new Date())) return [];
  const xs = HIST.filter(h => diaNum(h.f) === n && !(h.id === S.sesionId && enCursoAhora()));
  return planEsta() && d === hoyDia() && xs.length < semDe(d).length ? [] : xs;
}
// Lo que tocaba un día que ya pasó (u hoy, si se entrenó otra cosa) y no se hizo en toda la semana ni está puesto más adelante
function semQuedo(d) {
  if (!planEsta() || d > hoyDia() || d === hoyDia() && !semHechos(d).length || adaptaHoy() && !adaptaHoy().mapa) return [];
  const hechas = new Set(HIST.filter(h => diaNum(h.f) >= lunesHoy()).flatMap(h => [h.rid, verBase(h.rid)])); // la sustituta cuenta como la del plan
  return semDe(d).filter(id => !hechas.has(id) && ![0, 1, 2, 3, 4, 5, 6].some(x => x > d && x >= hoyDia() && semDe(x).includes(id)));
}
// un día que ya no se puede llenar: pasó, o es hoy y ya se entrenó. Sin plan ni semana adaptada los días se ordenan para todas las
// semanas, así que ninguno queda fuera
const semIdo = d => d < 7 && planEsta() && !!(adaptaHoy() || tempActual()) && !adaptaLibre(d);
// rutinas de cada día de la semana que se mira: la de hoy puede estar adaptada, y de un día entrenado se ve lo hecho y no lo planeado
const semDelPlan = () => [0, 1, 2, 3, 4, 5, 6].map(d => semHechos(d).length ? [] : planEsta() ? semDe(d) : planLunes() < lunesHoy() ? [] : semIds(d));
// cumplimiento de un día de esta semana ya entrenado: series hechas sobre las de sus rutinas (tope 100%);
// en un día sin rutinas, lo completo de lo que se hizo. 'ok' desde 80%, si no 'mid' (Italo 2026-12-22: verde o naranjo)
function semCump(d) {
  const f = lunesDe(new Date()); f.setDate(f.getDate() + d);
  if (f > new Date()) return null;
  const k = diaKey(f), ses = HIST.filter(h => diaKey(h.f) === k); if (!ses.length) return null;
  // si hizo otra rutina, se mide con la que hizo y no con la que tocaba
  const ids = semDe(d), otra = !(adaptaHoy() && !adaptaHoy().mapa) && !ids.some(id => ses.some(h => h.rid === id)), queda = otra ? 0 : ids.reduce((a, id) => a + setsRut(RUT.findIndex(r => r.id === id)), 0);
  // en una semana adaptada, lo de hoy que ya se hizo no vuelve a salir: el plan es lo hecho más lo que queda
  const plan = queda + (adaptaHoy() && !adaptaHoy().mapa && d === hoyDia() ? ses.reduce((a, h) => a + (h.n || 0), 0) : 0);
  const pct = plan ? Math.min(1, ses.reduce((a, h) => a + (h.n || 0), 0) / plan) : ses.reduce((a, h) => a + h.sd, 0) / ses.length;
  return pct >= .8 ? 'ok' : 'mid';
}
const sinPlan = n => n.replace(/ · plan( \d+)?$/, '');
// La pizarra: una ficha por día, sin fechas (Franco 2026-12-24). El nombre arriba, un solo muñeco con los músculos de todas sus
// rutinas (Italo 2026-12-10: con un muñeco por rutina "quedaba flotando") y los nombres abajo.
const SEM_CHK = { ok: 'M3 6.3l2.1 2.1L9.2 4', mid: 'M3.4 6h5.2' };
function semHtml() {
  const esta = planEsta(), dias = semDelPlan(), sel = semSel(), hoy = esta ? hoyDia() : -1;
  // dentro de su plan, «· plan» sobra
  const nom = id => { const r = RUT.find(x => x.id === id); return r ? sinPlan(r.name) : ''; };
  // el Comodín (lo que falta de la semana) va en su día, que parte en el domingo (Italo 2026-12-10)
  const auto = esta && RUT.find(x => x.auto && !x.adap);
  // un nombre en hasta dos líneas; con más de una rutina se dice cuántas (dos nombres se encimaban, Francois 2026-12-30). El Comodín
  // siempre se ve: desde ahí se arrastra a otro día
  const mueve = d => esta && !semHechos(d).length && !(adaptaHoy() && d < hoyDia() && !semQuedo(d).length);
  const lineas = (d, ids, rec) => {
    const chip = id => `<span class="sem-chip"${mueve(d) ? ` data-chip="${d},${id}"` : ''}>${esc(nom(id))}</span>`, mas = t => `<span class="sem-mas">${t}</span>`;
    const l = rec ? [ids.length > 1 ? mas(`${ids.length} rutinas`) : ids.map(chip).join(''), `<span class="sem-chip sem-rec" data-chip="${d},${SEM_COMODIN}">${ids.length ? 'Pendientes' : esc(rec.name)}</span>`]
      : ids.length > 1 ? [mas(`${ids.length} rutinas`)] : ids.map(chip);
    const con = l.filter(Boolean); return `<span class="sem-lista${con.length > 1 ? ' dos' : ''}">${con.join('')}</span>`;
  };
  // lo hecho no se arrastra: ya pasó
  const hechoLinea = (d, ns, rec) => { const xs = rec ? ns.slice(0, -1) : ns, a = `<span class="${xs.length > 1 ? 'sem-mas' : 'sem-chip'}">${xs.length > 1 ? `${xs.length} rutinas` : esc(xs[0])}</span>`; return `<span class="sem-lista${rec ? ' dos' : ''}">${a}${rec ? `<span class="sem-chip sem-rec" data-chip="${d},${SEM_COMODIN}">Pendientes</span>` : ''}</span>`; };
  const dia = d => {
    const hs = semHechos(d), ids = dias[d], hizo = esta ? 0 : actSeries(planLunes() + d), rec = d === semRecup() && auto ? auto : null, nombres = [...new Set(hs.map(h => sinPlan(h.nombre))), ...ids.map(nom), ...(rec ? [rec.name] : [])], cump = esta ? semCump(d) : hizo ? 'ok' : null;
    return `<button class="sem-dia${d === hoy ? ' hoy' : ''}${d === sel ? ' sel' : ''}${nombres.length ? '' : ' vacio'}${cump ? ` cump-${cump}` : ''}"${mueve(d) && nombres.length ? ` data-chip="${d},${ids.length || !rec ? SEM_TODO : SEM_COMODIN}" data-nom="${esc(nombres.join(' · '))}"` : ''} data-a="semVer" data-v="${d}" data-sem="${d}" aria-pressed="${d === sel}" aria-label="${SEM_L[d]} ${fechaCorta(planLunes() + d)}${d === hoy ? ', hoy' : ''}${cump ? (cump === 'ok' ? ', cumplido' : ', cumplido en parte') : ''}: ${nombres.length ? nombres.map(esc).join(', ') : hizo ? plural(hizo, 'serie', 'series') : 'libre'}">
      <span class="sem-n">${SEM_L[d]}</span><span class="sem-f">${fechaCorta(planLunes() + d)}</span>${cump ? `<svg class="sem-chk" viewBox="0 0 12 12" aria-hidden="true"><path d="${SEM_CHK[cump]}"/></svg>` : ''}
      ${nombres.length ? `<span class="sem-arr"${mueve(d) ? ` data-chip="${d},${SEM_TODO}"` : ''} data-nom="${esc(nombres.join(' · '))}">${(hs.length ? semFigDe(hechoMus(hs), hs.some(h => h.cardio)) : semFig([...ids, ...(rec ? [rec.id] : [])])) || `<span class="sem-pesa" aria-hidden="true">${ICONS.hoy}</span>`}</span>${hs.length ? hechoLinea(d, nombres, rec) : lineas(d, ids, rec)}` : `<span class="sem-nada">${hizo ? plural(hizo, 'serie', 'series') : cump ? 'Entrenado' : planLunes() < lunesHoy() ? '–' : 'Libre'}</span>`}
    </button>`;
  };
  const n = RUT.filter(r => !interna(r) && r.id !== S.edNueva).length;
  return `<div class="sem" role="group" aria-label="Rutinas de la semana">${[0, 1, 2, 3, 4, 5, 6].map(dia).join('')}
    <button class="sem-dia sem-todas" data-a="semVer" data-v="7" data-sem="7" aria-haspopup="dialog" aria-label="Todas las rutinas">
      <span class="sem-n">Todas</span><span class="sem-arr"><span class="sem-cal" aria-hidden="true">${'<i></i>'.repeat(4)}</span></span><span class="sem-lista">${n} ${n === 1 ? 'rutina' : 'rutinas'}</span>
    </button></div>`;
}
// Día sin nada puesto: ni rutinas ni Series pendientes. Al tocarlo se ofrece agregar un entrenamiento (Franco 2026-12-24)
const semVacio = d => d < 7 && !semDe(d).length && !(adaptaHoy() && d >= hoyDia()) && !(d === semRecup() && RUT.some(x => x.auto));
function semAgregaSheet() {
  const d = S.semAgrega, xs = RUT.filter(x => !interna(x) && x.id !== S.edNueva);
  const item = x => { const dias = semDiasDe(x.id).map(d => SEM_L[d].slice(0, 3)).join(', ');
    return `<div class="rut-item" data-a="semAgregaPon" data-v="${d},${x.id}">
      <button class="rut-go" data-a="semAgregaPon" data-v="${d},${x.id}" aria-label="Agregar ${esc(x.name)} al ${SEM_L[d].toLowerCase()}">${rutFoco(x)}<span style="min-width:0"><b>${esc(x.name)}</b><span class="rut-meta small muted"><span>${x.slots.length ? `${x.slots.length} ejercicio${x.slots.length === 1 ? '' : 's'} · ~${rutMins(x.slots)}&nbsp;min` : 'Sin ejercicios'}</span>${dias ? `<span>${dias}</span>` : ''}</span></span></button>
      <span class="rut-play" aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M4.3 1.2h1.4v3.1h3.1v1.4H5.7v3.1H4.3V5.7H1.2V4.3h3.1z"/></svg></span>
    </div>`; };
  return `<div class="sheet-bg" data-a="semAgregaNo"><div class="sheet emp-sheet" data-a="noop">
    <span class="eyebrow">${SEM_L[d]}</span><h2>Agregar entrenamiento</h2>
    ${xs.length ? `<div class="rut-list">${carGrupos(xs, item)}</div>` : '<p class="small muted">Todavía no tienes rutinas. Crea la primera y queda puesta en este día.</p>'}
    <button class="btn ${xs.length ? 'ghost' : 'primary'} block" data-a="rutNew">+ Crear rutina</button>
  </div></div>`;
}
// A qué día se pasa una rutina. Dice qué hay en cada uno: con otra rutina, se cambian entre ellas
function semMueveSheet() {
  const { d: de, id } = S.semMueve, com = id === SEM_COMODIN, solo = !com && (semSolo() || semIdo(de)), n = semNombre(id);
  const fila = d => { const xs = semDe(d), ido = com ? d < hoyDia() : solo && semIdo(d); if (d === de || ido || !com && semIdo(de) && xs.length) return '';
    return `<button class="lug-e sem-op" data-a="semMueveA" data-v="${d}"><span><b>${SEM_L[d]}${d === hoyDia() ? ', hoy' : ''}</b><small>${xs.length ? com ? `Junto a ${esc(xs.map(semNombre).join(' y '))}` : `Se cambia con ${esc(xs.map(semNombre).join(' y '))}` : 'Libre'}</small></span><span class="fold-chev" aria-hidden="true">›</span></button>`; };
  return `<div class="sheet-bg" data-a="semMueveNo"><div class="sheet" data-a="noop" role="dialog" aria-label="Mover ${esc(n)}">
    <h2>¿A qué día pasa ${esc(n)}?</h2><p class="small muted">${com ? '' : solo ? 'Solo por esta semana. ' : 'Queda así todas las semanas. '}También puedes arrastrarla en el calendario.</p>
    <div class="mueve-l">${[0, 1, 2, 3, 4, 5, 6].map(fila).join('') || '<p class="small">No queda ningún día libre esta semana. Quita una rutina de un día para hacerle espacio.</p>'}</div>
    <button class="btn ghost block" data-a="semMueveNo">Cancelar</button>
  </div></div>`;
}
// Lo que se hace con la rutina de un día, con palabras y a la vista (Francois 2026-12-30: «eliminarla o editarla de manera fácil»)
const semHace = (x, k, d) => `<div class="rut-hace"><button class="btn" data-a="semMueve" data-v="${d},${x.id}" aria-haspopup="dialog">Mover</button>${x.auto ? '' : `<button class="btn" data-a="rutEdit" data-v="${k}">Editar</button><button class="btn" data-a="nomAbrir" data-v="${x.id}" aria-haspopup="dialog" aria-label="Cambiar el nombre de ${esc(x.name)}">Nombre</button>`}<button class="btn" data-a="semSaca" data-v="${d},${x.id}">Quitar</button></div>`;
// La ventana de un día: se abre al tocar su bloque y desde ahí se hace todo, con palabras (Francois 2026-12-31: quería eliminar o mover
// «directamente de los bloques de los 7 días»). Lo hecho se abre para verlo o borrarlo; lo que falta se empieza, se mueve o se quita.
function semHojaSheet() {
  const d = S.semHoja, hs = semHechos(d), ids = semDelPlan()[d], quedo = semQuedo(d), com = d === semRecup() && RUT.find(x => x.auto && !x.adap), D = hs.length ? datosSesiones() : null;
  const de = id => { const k = RUT.findIndex(r => r.id === id); return [RUT[k], k]; };
  const cab = (x, sub) => `<div class="hoja-r">${rutFoco(x)}<span style="min-width:0"><b>${esc(sinPlan(x.name))}</b><span class="small muted">${sub}</span></span></div>`;
  const dosis = x => x.slots.length ? `${plural(x.slots.length, 'ejercicio', 'ejercicios')} · ~${rutMins(x.slots.map(s => ({ ...s, sets: x.auto ? s.sets : serSem(s.sets) })))}&nbsp;min` : 'Sin ejercicios';
  const bot = (a, v, t) => `<button class="btn" data-a="${a}" data-v="${v}">${t}</button>`;
  let lleno = false; // un solo botón principal por ventana
  const empieza = (x, k) => { if (!x.slots.length) return ''; const p = lleno ? '' : ' primary'; lleno = true; return `<button class="btn${p} block" data-a="hojaIr" data-v="${k}">${enCurso(k) ? 'Seguir' : d === hoyDia() ? 'Empezar' : 'Empezar ahora'}</button>`; };
  const plan = id => { const [x, k] = de(id), fijo = enCurso(k) || adaptaHoy() && semIdo(d) && !quedo.includes(id); return `<section class="hoja-b">${cab(x, quedo.includes(id) ? 'Quedó sin hacer' : dosis(x))}${empieza(x, k)}${fijo ? '' : `<div class="rut-hace">${bot('semMueve', `${d},${id}`, 'Mover')}${x.auto ? '' : bot('rutEdit', k, 'Editar') + bot('nomAbrir', id, 'Nombre')}${bot('semSaca', `${d},${id}`, 'Quitar')}</div>`}</section>`; };
  const falta = quedo.filter(id => !ids.includes(id));
  return `<div class="sheet-bg" data-a="semHojaNo"><div class="sheet hoja-dia" data-a="noop" role="dialog" aria-label="${SEM_L[d]}">
    <h2>${SEM_L[d]} ${fechaCorta(planLunes() + d)}${d === hoyDia() ? ', hoy' : ''}</h2>
    ${hs.length ? `<p class="small muted">Lo que entrenaste. Tócalo para verlo, corregirlo o borrarlo.</p><div class="hs-list">${hs.map(h => hsTarjeta(h, D)).join('')}</div>` : ''}
    ${ids.map(plan).join('')}
    ${falta.map(id => { const [x] = de(id); return `<section class="hoja-b">${cab(x, 'Te tocaba este día y quedó sin hacer')}<div class="rut-hace">${bot('semMueve', `${d},${id}`, 'Mover')}${bot('semSaca', `${d},${id}`, 'Quitar')}</div></section>`; }).join('')}
    ${com ? `<section class="hoja-b">${cab(com, `Lo que te falta esta semana · ${dosis(com)}`)}${empieza(com, RUT.indexOf(com))}${enCurso(RUT.indexOf(com)) ? '' : `<div class="rut-hace">${bot('semMueve', `${d},${SEM_COMODIN}`, 'Mover')}${bot('comodinQuitar', '', 'Quitar')}</div>`}</section>` : ''}
  </div></div>`;
}
const hechoMus = hs => { const t = {}; hs.forEach(h => h.ser.forEach(({ ex }) => { const e = EX[ex]; if (!e) return; e.p.forEach(m => t[m] = (t[m] || 0) + 1); e.s.forEach(m => t[m] = (t[m] || 0) + .5); })); return t; };
// Eliminar una rutina con el basurero, siempre a la vista en su tarjeta (Franco 2026-12-27). Pregunta ahí mismo.
const rutBorraHtml = x => `<div class="rut-borra"><div class="note warn" role="alert"><b>¿Eliminar «${esc(x.name)}»?</b> Tus entrenamientos anteriores se mantienen.</div>
        <div class="btn-row"><button class="btn ghost" data-a="rutBorrarNo">Cancelar</button><button class="btn danger" data-a="rutBorrar" data-v="${x.id}">Sí, eliminar</button></div></div>`;
// Las tarjetas de las rutinas, una por cada una de RUT ('' la que no va): las del día sel o, con 7, todas
function rutTarjetas(sel) {
  const manda = !!S.todasVer === (sel === 7), ve = manda ? S.rutVer : null, borra = manda ? S.rutBorra : null; // con la ventana abierta, la tarjeta de atrás no se abre también
  const diasDe = id => [0, 1, 2, 3, 4, 5, 6].filter(d => (planEsta() ? semDe(d) : semIds(d)).includes(id));
  // Todas las rutinas en una sola lista, en el orden de la rotación; la que toca va marcada (Italo 2026-11-30).
  // sin "Día N" ni "Te toca" (Italo 2026-12-02): la persona decide qué entrena cada día
  const item = (x, k) => x.libre && !enCurso(k) ? '' : `<div class="rut-item${x.auto ? ' auto' : ''}${x.id === S.edNueva ? ' recien' : ''}" data-rut="${k}" data-id="${x.id}">
      <button class="rut-go" data-a="${x.slots.length ? 'rutVer' : 'rutEdit'}" data-v="${k}" aria-expanded="${ve === k}">${rutFoco(x)}<span style="min-width:0"><b>${esc(todas ? x.name : sinPlan(x.name))}</b><span class="rut-meta small muted">${x.auto && !x.adap && pendExTotal() ? `<span class="rut-pend-rojo">${pendExTotal()} serie${pendExTotal() > 1 ? 's' : ''} sin hacer</span>` : ''}<span>${x.slots.length ? `${x.slots.length} ejercicio${x.slots.length === 1 ? '' : 's'} · ~${rutMins(slotsDeSem(x))}\u00a0min` : 'Sin ejercicios'}</span>${todas && diasDe(x.id).length || enCurso(k) ? `<span>${todas ? diasDe(x.id).map(d => SEM_L[d].slice(0, 3)).join(', ') : ''}${enCurso(k) ? '<span class="rut-tag ok">En curso</span>' : ''}</span>` : ''}${comDia(x, sel) && !enCurso(k) && comDiaN(x) ? `<span class="rut-com">${comDiaN(x)} serie${comDiaN(x) > 1 ? 's' : ''} pendiente${comDiaN(x) > 1 ? 's' : ''}</span>` : ''}</span></span></button>
      <span class="rut-acts">${enDia(x) ? '' : x.auto ? (x.adap || enCurso(k) ? '' : `<button class="rut-ed" data-a="comodinQuitar" aria-label="Quitar ${esc(x.name)} por esta semana"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>`) : `<button class="rut-ed" data-a="rutEdit" data-v="${k}" aria-label="Editar ${esc(x.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>`}${rutBorrable(k) && !enCurso(k) && !enDia(x) ? `<button class="rut-ed rut-bas" data-a="rutBorrar" data-v="${x.id}" aria-label="Eliminar ${esc(x.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 10.5v5.5M13.8 10.5v5.5"/></svg></button>` : ''}${enCurso(k) ? `<button class="rut-stop" data-a="finPedir" aria-label="Terminar ${esc(x.name)}"><svg viewBox="0 0 10 10" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1"/></svg></button>` : ''}${x.slots.length && (esta || todas || enCurso(k)) ? `<button class="rut-play${enCurso(k) ? ' curso' : ''}" data-a="rutGo" data-v="${k}" aria-label="${enCurso(k) ? 'Seguir' : 'Empezar'} ${esc(x.name)}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z"/></svg></button>` : ''}</span>
      ${borra && borra.id === x.id ? rutBorraHtml(x) : ''}
      ${enDia(x) && !enCurso(k) && !(adaptaHoy() && !adaptaLibre(sel) && !semQuedo(sel).includes(x.id)) ? semHace(x, k, sel) : ''}
      ${ve === k && x.slots.length ? `<div class="rut-det">
        ${x.adap ? '<p class="small muted rut-porque">Junta lo que te falta esta semana, en los días y el tiempo que elegiste.</p>' : x.auto && !enCurso(k) ? `<p class="small muted rut-porque">La app la arma sola con lo que te falta esta semana para llegar a tus metas. Si no la quieres, quítala con la ✕.</p>` : ''}
        ${x.adap ? '' : x.auto ? `<div class="rut-dias" role="group" aria-label="Día de ${esc(x.name)}">${DIAS_1.map((l, d) => `<button data-a="semRecup" data-v="${d}" aria-pressed="${semRecup() === d}" aria-label="${SEM_L[d]}">${l}</button>`).join('')}</div>` : x.libre || !todas || adaptaHoy() ? '' : `<div class="rut-dias" role="group" aria-label="Días de ${esc(x.name)}">${DIAS_1.map((l, d) => `<button data-a="semTog" data-v="${d},${x.id}" aria-pressed="${semDiasDe(x.id).includes(d)}" aria-label="${SEM_L[d]}">${l}</button>`).join('')}</div>`}
        ${x.auto && !x.adap && pendExTotal() ? `<span class="eyebrow rut-pend-t rut-pend-rojo">Sin hacer en tus rutinas</span><ol class="rut-exs rut-pend rut-pend-rojo">${Object.entries(PEND_EX).map(([id, n]) => `<li><span>${esc((EX[id] || {}).n || id)}</span><span class="small nw">${n} serie${n > 1 ? 's' : ''}</span></li>`).join('')}</ol><span class="eyebrow rut-pend-t">Para recuperarlas</span>` : ''}
        ${x.libre ? '' : x.auto ? rutLugarHtml(x) : `<div class="rut-chips"><button class="lug-b rut-nom" data-a="nomAbrir" data-v="${x.id}" aria-haspopup="dialog" aria-label="Cambiar el nombre de ${esc(x.name)}">${LAPIZ}<b>Cambiar nombre</b></button>${rutLugarHtml(x)}${carBtn(x)}</div>`}
        <ol class="rut-exs">${rutLista(x, tipoDe(x))}</ol>
        ${enCurso(k) || !esta ? '' : pendResumenHtml(x, comDia(x, sel))}
        ${!esta && !enCurso(k) ? '' : `<button class="btn primary block rut-start" data-a="rutGo" data-v="${k}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z"/></svg>${enCurso(k) ? 'Seguir sesión' : 'Iniciar'}</button>`}
      </div>` : ''}
    </div>`;
  const esta = planEsta(), l = planLunes(), todas = sel === 7, delDia = todas ? null : new Set([...semDelPlan()[sel], ...semQuedo(sel)]); // y lo que quedó sin hacer ese día, si entrenó otra cosa
  // en un día de esta semana, su rutina lleva Mover, Editar y Quitar; el lápiz y el basurero quedan en «Todas»
  const enDia = x => esta && !todas && delDia.has(x.id) && (!x.auto || !!x.adap);
  const tipoDe = x => todas || x.auto ? 'normal' : semTipo(l), slotsDeSem = x => x.slots.map(d => ({ ...d, sets: serSem(d.sets, tipoDe(x)) }));
  // en un día: sus rutinas, más la que está en curso aunque no sea de ese día
  // el Comodín va en el domingo (o donde sea, si está en curso); no está entre "Todas" porque no es una rutina guardada
  // si el día comodín tiene rutinas propias, Series pendientes va dentro de ellas (Italo 2026-12-16)
  return RUT.map((x, k) => x.auto ? ((x.adap ? delDia?.has(x.id) : esta && sel === semRecup() && !comDiaConRut()) || enCurso(k) ? item(x, k) : '') : (delDia && !delDia.has(x.id) && !enCurso(k)) ? '' : item(x, k));
}
// La ventana de «Todas»: arriba tus carpetas y debajo las rutinas sueltas, sin llenar la pantalla (Francois 2026-12-31). Quien no usa
// carpetas ve solo sus rutinas; la primera carpeta se crea con el ícono de Entrenamiento
function todasSheet() {
  const titulo = carpetas().length ? 'Carpetas y rutinas' : 'Tus rutinas', lista = rutTarjetas(7), hay = lista.some((t, k) => t && RUT[k].id !== S.edNueva) || carpetas().length;
  return `<div class="sheet-bg" data-a="todasNo"><div class="sheet todas-sheet" data-a="noop" role="dialog" aria-label="${titulo}">
    <h2>${titulo}</h2>
    ${hay ? `<div class="rut-list">${carListaHtml(lista)}</div>` : '<p class="small muted">Todavía no tienes rutinas.</p><button class="btn primary block" data-a="rutNew">+ Crear rutina</button>'}
    ${carpetas().length ? '<button class="btn ghost block" data-a="carNueva">+ Nueva carpeta</button>' : ''}
  </div></div>`;
}
function viewInicio() {
  const esta = planEsta(), l = planLunes(), sel = semSel(), lista = rutTarjetas(sel);
  // sin tarjetas a la vista (la que se está creando no aparece hasta aceptarla): «Libre»
  const hechos = semHechos(sel), D = hechos.length ? datosSesiones() : null;
  const vacia = !hechos.length && !lista.some((t, k) => t && RUT[k].id !== S.edNueva), hay = RUT.some(r => !interna(r) && r.id !== S.edNueva) || carpetas().length;
  return `
    ${cabeceraPestana('Entrenamiento', LEMA_ENTRENAMIENTO, 'iconos/paginas/entrenamiento.webp')}
    ${enCurso(S.rut) && RUT[S.rut] ? '' : empLibreBoton('primary madera')}
    ${exCarrusel()}
    <div class="sec-t"><span class="eyebrow">Rutinas</span><span class="sec-bts">${hay ? `<button class="btn ghost sec-btn car-btn" data-a="carAbrir" aria-label="${carpetas().length ? 'Ver mis carpetas' : 'Crear una carpeta'}">${CAR_ICO}</button>` : ''}<button class="btn ghost sec-btn" data-a="rutNew">+ Crear rutina</button></span></div>
    ${planCabecera()}
    ${semHtml()}
    ${planLinea()}
    <div class="sec-t"><span class="eyebrow">${SEM_L[sel]} ${fechaCorta(l + sel)}${esta && sel === hoyDia() ? ' · hoy' : ''}</span></div>
    ${vacia ? `<p class="sem-libre small muted rut-sin">${!esta && actSeries(l + sel) ? `Entrenaste ${plural(actSeries(l + sel), 'serie', 'series')}` : l < lunesHoy() ? 'Sin entrenar' : 'Libre'}</p>` : ''}${hechos.length ? `<div class="hs-list sem-hecho">${hechos.map(h => hsTarjeta(h, D)).join('')}</div>` : ''}<div class="rut-list${vacia || hechos.length && !lista.some(Boolean) ? ' rut-vacia' : ''}">${lista.join('')}</div>
    ${esta && semVacio(sel) ? `<button class="btn ghost block sem-agregar" data-a="semAgrega" data-v="${sel}">+ Agregar entrenamiento</button>` : ''}
    ${semVista() === 7 && RUT.some(r => !interna(r) && r.id !== S.edNueva) ? '<button class="btn ghost block sem-agregar" data-a="semVer" data-v="7">Ver mis rutinas</button>' : ''}
    ${planBloque()}
    ${sesionesAnteriores()}`;
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const SEMANA_ACC = {
  rutVer(v) { S.rutVer = S.rutVer === +v ? null : +v; },
  // tocar un día vacío abre altiro la ventana para agregarle algo; si ya se entrenó ese día, queda solo el botón de abajo
  semVer(v) { S.rutVer = null; S.rutBorra = null; if (+v === 7) { S.todasVer = true; S.todasY = 0; return; } S.semDia = +v; if (!planEsta() || +v > 6) return; if (semHechos(+v).length || !semVacio(+v)) S.semHoja = +v; else if (!semCump(+v)) S.semAgrega = +v; },
  todasNo() { S.todasVer = false; S.rutVer = null; S.rutBorra = null; },
  semHojaNo() { S.semHoja = null; },
  hojaIr(v) { S.semHoja = null; act('rutGo', v); return true; },
  semAgrega(v) { S.semDia = +v; S.semAgrega = +v; },
  semAgregaNo() { S.semAgrega = null; },
  semAgregaPon(v) { const [d, id] = v.split(','); S.semAgrega = null; if (semSolo()) { semMover(id, 7, +d); return; } semPoner(id, +d); semGuardar(); },
  semMueve(v) { const [d, id] = v.split(','); S.semHoja = null; S.semMueve = { d: +d, id }; },
  semMueveNo() { S.semMueve = null; },
  semMueveA(v) { const m = S.semMueve; S.semMueve = null; if (m) { if (m.id === SEM_COMODIN) semRecupPoner(+v); else semMover(m.id, m.d, +v); } },
  semSaca(v) { S.semHoja = null; const [d, id] = v.split(','); semSacar(id, +d); },
  semRecup(v) { semRecupPoner(+v); },
  semTog(v) { const [d, id] = v.split(','); if (semDiasDe(id).includes(+d)) semQuitar(id, +d); else semPoner(id, +d); semGuardar(); },
  rutBorrar(id) {
    const k = RUT.findIndex(r => r.id === id), b = S.rutBorra; if (!rutBorrable(k)) return;
    if (enCurso(k)) return; // en curso no hay basurero: primero se termina con ■
    // la pregunta no queda detrás de las pestañas
    if (!b || b.id !== id) { S.rutBorra = { id, t: Date.now() }; setTimeout(() => [...document.querySelectorAll('.rut-borra')].at(-1)?.scrollIntoView({ block: 'nearest' }), 0); return; }
    if (Date.now() - b.t < 700) return; // un doble toque no la elimina
    const n = RUT[k].name; S.rutBorra = null; S.rutVer = null; quitarRutina(k); avisoBreve(`Se eliminó «${n}»`);
  },
  // la pregunta ya se cerró en act()
  rutBorrarNo() {},
  rutGo(v) {
    {
      const k = +v; if (!RUT[k] || !RUT[k].slots.length) return;
      if (k !== S.rut) { if (S.logs.length || S.sesionId) terminarSesion(); else sacarRecup(); S.rut = k; useDay(k); resetSession(true); }
      if (!S.pendListo) S.comDia = comDia(RUT[k], semVista()); S.todasVer = false;
      // el cronómetro parte al entrar al entrenamiento, no con la primera serie (Italo 2026-12-05)
      if (!S.startAt) { S.startAt = Date.now(); S.lastAct = Date.now(); }
      S.home = false; S.rutVer = null; S.atrasLista = true; pagIr(0);
    }
  },
  // botón de Inicio: elegir una rutina o crear una y entrar a la sesión (Italo 2026-12-04)
  empAbrir() { if (enCurso(S.rut) && RUT[S.rut]) { S.tab = 'hoy'; S.home = true; S.irRutina = true; S.atrasLista = false; pagIr(0); return; } S.empVer = true; },
  empCerrar() { S.empVer = false; },
  empGo(v) {
    S.empVer = false; S.tab = 'hoy'; S.home = true; S.atrasLista = false; S.edSheet = false; pagIr(0); {
      const k = +v; if (!RUT[k] || !RUT[k].slots.length) return;
      if (k !== S.rut) { if (S.logs.length || S.sesionId) terminarSesion(); else sacarRecup(); S.rut = k; useDay(k); resetSession(true); }
      if (!S.pendListo) S.comDia = comDia(RUT[k], hoyDia());
      if (!S.startAt) { S.startAt = Date.now(); S.lastAct = Date.now(); }
      S.rutVer = null; S.irRutina = true;
    }
  },
  // entrenamiento libre, sin rutina: parte vacío y se agregan ejercicios sobre la marcha (Italo 2026-12-04)
  empLibre(v) {
    S.empVer = false; S.tab = 'hoy'; S.home = true; S.atrasLista = false; S.edSheet = false; pagIr(0); {
      if (S.logs.length || S.sesionId) terminarSesion(); else sacarRecup();
      for (let i = RUT.length - 1; i >= 0; i--) if (RUT[i].libre) RUT.splice(i, 1);
      RUT.push({ id: nuevoId(), name: 'Entrenamiento rápido', libre: true, last: null, slots: [] });
      S.rut = RUT.length - 1; useDay(S.rut); resetSession(true);
      S.rutVer = null; S.insAfter = null; S.insBi = false; S.irRutina = true; S.startAt = Date.now(); S.lastAct = Date.now();
      // desde el carrusel de ejercicios: parte con ese ejercicio ya puesto
      if (v && EX[v]) { DAY.push(nuevoSlot(v)); S.draft = makeDraft(0); S.exAcc = null; S.exTodos = false; S.exZona = null; }

    }
  },
};
