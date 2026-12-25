// Sesión abierta, lo que se ve: las tarjetas (viewHoy, slotCard, foldedCard), la sesión guiada, el peso inicial, el detalle
// del %, el muñeco de hoy y las celebraciones. Marcar y corregir series está en marcar.js; guardarlas, en guardar.js.
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
function sesionGuiadaHtml() {
  const orden = viewOrder().filter(j => !cutSet().has(j));
  const si = S.si, hechas = orden.filter(isDone).length;
  const otra = orden.find(j => j !== si && !isDone(j));
  const salida = '<button class="btn ghost block" data-a="sesionVistaNormal">Volver a la vista normal</button>';
  if (!DAY[si] || !orden.includes(si)) return salida;
  const e = exOf(si), id = exIdOf(si), ls = logsFor(si), i = ls.length;
  const total = nS(si), done = isDone(si), dom = usaCuerpo(id), u = unidadDe(si);
  const [lo, hi] = DAY[si].reps;
  const esfuerzo = S.guiaEsfuerzo?.si === si && S.guiaEsfuerzo?.i === i ? S.guiaEsfuerzo.v : '';
  const exAlts = DAY[si].alts.flatMap((a, k) => k === altIdx(si) ? [] : [[EX[a], k]]);
  const ajuste = TEC[id]?.como?.[0], verAlts = S.guiaVerAlts === si;
  const mensaje = S.msg ? `<div class="note ${S.msg.cls}" role="status"><b>${esc(S.msg.t)}</b><span>${esc(S.msg.s)}</span></div>` : '';
  return `<section class="card cur-card sesion-guia" data-slot="${si}" aria-labelledby="sesionGuiaNombre">
      <span class="eyebrow">Sesión guiada · ${hechas} de ${orden.length} ejercicios listos</span>
      <div class="sesion-guia-cab">${exFoto(id, 'sesion-guia-foto')}<div>
        <span class="small muted">${esc(e.eq)}</span><h2 id="sesionGuiaNombre">${esc(e.n)}</h2>
      </div>${notaBoton(si)}</div>
      ${notaLinea(si)}
      ${done && S.restEnd ? restHtml() : ''}
      ${mensaje}
      ${done ? `
        <p><b>Ejercicio listo.</b> Registraste ${i} de ${total} series.</p>
        ${otra == null ? '<button class="btn primary block" data-a="finPedir">Terminar sesión</button>'
          : `<button class="btn primary block" data-a="next">Siguiente: ${esc(exOf(otra).n)}</button>`}
        <button class="btn ghost block" data-a="undo">Deshacer última serie</button>
      ` : `
        ${!i && ajuste ? `<p class="small">${esc(ajuste)}</p>` : ''}
        <button class="btn ghost block" data-a="exInfo" data-v="${id}">Cómo hacer el ejercicio</button>
        ${!i && exAlts.length ? `<button class="btn ghost block" data-a="sesionGuiaVerAlts" aria-expanded="${verAlts}">¿Está ocupado el equipo?</button>
          ${verAlts ? `<div class="sesion-guia-alts">${exAlts.map(([x, k]) => `<button class="btn ghost block" data-a="sesionGuiaAlternativa" data-v="${k}">${esc(x.n)} · ${esc(x.eq)}</button>`).join('')}</div>` : ''}` : ''}
        <div class="sesion-guia-serie">
          ${S.restEnd ? restHtml() : ''}
          <h3>Serie ${i + 1} de ${total}</h3>
          <p class="small muted">Meta: ${target(si, i).r} repeticiones${lo === hi ? '' : ` · Rango: ${lo}–${hi}`}</p>
          ${puedeGuiarPeso(si) ? `<button class="btn ghost block" data-a="pesoGuia">${S.pesosIniciales[id] == null ? 'Ayúdame a elegir el peso' : 'Cambiar peso inicial'}</button>` : ''}
          ${dom ? cargaHtml(si, i, S.draft.w) : ''}
          ${parecidoTxt(si)}${saltoTxt(si)}
          <div class="sesion-guia-campos">
            <label>Peso (${u})<input class="txt cell" inputmode="decimal" data-set="${i}" data-f="w" ${dom && modoCarga(S.draft.w, faltaCarga(si, i)) === 'banda' ? 'data-neg="1"' : ''} value="${esc(S.draft.w == null ? '' : dom ? conSigno(enUnidad(S.draft.w, u)) : enUnidad(S.draft.w, u))}"></label>
            <label>Repeticiones hechas<input class="txt cell" inputmode="numeric" data-set="${i}" data-f="r" value="${esc(S.draft.r)}"></label>
          </div>
          <label for="guiaReserva">¿Cuántas repeticiones más podías hacer bien?
            <select class="txt" id="guiaReserva">${[['', 'Selecciona una opción'], ['0', 'Ninguna'], ['1', 'Una'], ['2', 'Dos'], ['3', 'Tres o más']].map(([v, l]) => `<option value="${v}" ${esfuerzo === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>
          <button class="btn primary block" data-a="sesionGuiaRegistrar">Registrar serie ${i + 1}</button>
        </div>
      `}
    </section>
    ${salida}`;
}

function viewHoy() {
  if (S.home) return viewInicio();
  aplicarPend();
  if (S.guiaSesion && conAyuda('sesion')) return sesionGuiadaHtml();
  return `
    ${conAyuda('sesion') && DAY.length && !interna(RUT[S.rut]) ? '<button class="guia-entrada" data-a="sesionVistaGuiada">Guíame en esta sesión <span aria-hidden="true">›</span></button>' : ''}
    <!-- sin barra "‹ Rutinas · Editar" (Italo 2026-12-01): se vuelve con el gesto atrás o tocando Sesión, y se edita con las opciones de cada ejercicio -->
    ${S.returnTo != null ? `<div class="banner"><span>Haciendo esto mientras esperas <b>${DAY[S.returnTo].name.toLowerCase()}</b>.</span><button class="btn" data-a="back">Se liberó</button></div>` : ''}
    ${viewOrder().map((j, k, v) => (k ? biLink(v[k - 1], j) : '') + (S.fold[j] ? foldedCard(j) : slotCard(j)) + (S.hoyVacio && S.insAfter === j ? slotVacioCard(true) : '')).join('')}${(unitSlot = null, '')}
    ${recupHtml()}
    ${S.hoyVacio && S.insAfter == null ? slotVacioCard(true) : `<button class="btn ghost block" data-a="addToday" data-v="">+ Agregar ejercicio a hoy</button>`}
    ${S.logs.length || S.startAt ? `<button class="btn primary block" data-a="finPedir">Terminar sesión</button>` : ''}`;
}

function puedeGuiarPeso(si) {
  if (!conAyuda('peso') || !DAY[si] || !exOf(si) || exOf(si).last) return false;
  const id = exIdOf(si);
  return !logsFor(si).length && !S.logs.some(l => l.ex === id);
}

// La sesión que sigue a una subida de peso: por qué hoy se sugiere otro
function saltoTxt(si) {
  if (!conAyuda('mensajes') || logsFor(si).length || S.pesosIniciales[exIdOf(si)] != null) return '';
  const p = plan(si), u = unidadDe(si), kg = w => `${fmt(enUnidad(w, u))} ${u}`;
  return p.why === 'grande' ? `<p class="small muted">La vez pasada subiste a ${kg(p.from)} y no llegaste a ${DAY[si].reps[0]} repeticiones en todas las series. Hoy prueba con ${kg(p.w)}.</p>`
    : p.why === 'chico' ? `<p class="small muted">La vez pasada subiste a ${kg(p.from)} y te sobraron 3 o más repeticiones. Hoy puedes subir a ${kg(p.w)}.</p>` : '';
}
// De dónde sale el peso sugerido la primera vez, para que se entienda que es aproximado (Italo 2026-12-23)
function parecidoTxt(si) {
  const id = exIdOf(si), p = S.pesosIniciales[id] == null && !logsFor(si).some(l => l.ex === id) ? pesoParecido(si) : null;
  if (!p) return '';
  const u = unidadDe(si);
  return `<p class="small muted">Peso aproximado: hiciste ${esc(EX[p.de].n.toLowerCase())} con ${fmt(enUnidad(p.kg, u))} ${u}${EX[p.de].eq === 'Mancuernas' ? ' por mano' : ''}.</p>`;
}

function pesoInicialSheet() {
  const g = S.guiaPeso, e = EX[g.id], unidad = unidadDe(g.si);
  const dom = usaCuerpo(g.id), cuerpo = e.eq === 'Sin máquina';
  const [reps, maxReps] = DAY[g.si].reps;
  const series = nS(g.si);
  const rango = reps === maxReps ? reps : `${reps}–${maxReps}`;
  const probar = g.paso === 'probar', manual = g.paso === 'manual';
  const inicio = dom ? 'Parte con tu peso corporal si lo controlas; si no, usa una máquina con ayuda o una banda.'
    : cuerpo ? 'Prueba primero solo con tu peso corporal.'
    : e.eq === 'Barra' ? 'Prueba la barra sin discos solo si puedes controlarla. Si ya es pesada, usa una barra más liviana u otra variante.'
    : 'Parte con la carga más liviana que puedas mover con control.';
  const ajuste = g.ajuste === 'facil' ? (cuerpo
    ? 'Si estás aprendiendo, puedes quedarte con esa carga. Si usas ayuda y quieres probar más dificultad, reduce la ayuda un poco.'
    : 'Descansa. Si quieres, sube el mínimo que permita el equipo, anota la nueva carga y vuelve a probar. Si el salto es grande, quédate con la carga anterior.')
    : g.ajuste === 'dificil' ? (dom
      ? 'Descansa y quita lastre o aumenta la ayuda. Si no puedes controlar el movimiento, prueba otra variante.'
      : cuerpo ? 'Descansa y prueba una variante más fácil o con apoyo.'
      : 'Descansa, baja al ajuste anterior y vuelve a probar. Si ya estás en el mínimo, prueba una alternativa más fácil.') : '';
  const conocido = S.pesosIniciales[g.id];
  const valor = g.valor ?? (conocido != null ? enUnidad(conocido, unidad) : cuerpo ? 0 : '');
  const ayuda = dom ? '0 es solo tu cuerpo. Con lastre, anota +10; con banda o ayuda, −10.'
    : cuerpo ? 'Anota 0 si entrenas solo con tu peso corporal.'
    : e.eq === 'Mancuernas' ? 'Anota el peso de una mancuerna, no la suma.'
    : e.eq === 'Barra' ? 'Anota el peso total: barra más discos.'
    : 'Anota la carga que indica el equipo.';
  const campo = `<label for="pesoInicialValor">${probar ? 'Carga de prueba' : 'Peso'} (${unidad})
      <input class="txt" id="pesoInicialValor" inputmode="${dom ? 'text' : 'decimal'}" value="${esc(valor)}" aria-describedby="pesoUnidadAyuda" aria-invalid="${!!g.error}">
    </label><p class="small muted" id="pesoUnidadAyuda">${ayuda}</p>`;
  return `<div class="sheet-bg" data-a="pesoCerrar"><div class="sheet peso-inicial" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="pesoInicialTitulo">
    <span class="eyebrow">${esc(e.n)}</span>
    <h2 id="pesoInicialTitulo">${probar ? 'Prueba una carga' : 'Elige tu peso inicial'}</h2>
    <p><b>Tu plan para este ejercicio:</b> ${series} ${series === 1 ? 'serie' : 'series'} de ${rango} repeticiones. En la primera, apunta a ${reps}.</p>
    ${!probar && !manual ? `
      <p>No necesitas saber tu máximo. Busca una carga con la que puedas hacer las ${reps} repeticiones de tu primera serie y todavía te queden 2 o 3 más.</p>
      <button class="btn primary block" data-a="pesoPaso" data-v="probar">No sé qué peso usar</button>
      <button class="btn ghost block" data-a="pesoPaso" data-v="manual">Ya sé qué peso usar</button>` : ''}
    ${probar ? `
      <p>${inicio} Tu meta de prueba son <b>${reps} repeticiones</b>. Al llegar a esa meta, para y estima cuántas más podrías hacer con buena técnica. Para antes si pierdes el control o sientes dolor.</p>
      <details class="small"><summary>Cómo hacer el ejercicio</summary><ol>${TEC[g.id].como.map(paso => `<li>${esc(paso)}</li>`).join('')}</ol></details>
      <p class="small muted">La prueba no cuenta. Si necesitas ajustar la carga, descansa y prueba de nuevo. Si tienes dudas, quédate con la opción liviana.</p>` : ''}
    ${probar || manual ? campo : ''}
    ${g.error ? `<p class="small" role="alert">${esc(g.error)}</p>` : ''}
    ${probar ? `
      <b>¿Cómo te fue con la meta de ${reps} repeticiones?</b>
      <div class="peso-opciones">
        <button class="btn ghost block" data-a="pesoAjuste" data-v="facil">Hice ${reps} y me quedaban 4 o más</button>
        <button class="btn primary block" data-a="pesoAplicar">Hice ${reps} y me quedaban 2 o 3</button>
        <button class="btn ghost block" data-a="pesoAjuste" data-v="dificil">No llegué a ${reps} con control o me quedaban menos de 2</button>
      </div>
      ${ajuste ? `<p class="peso-ajuste" role="status">${ajuste}</p>` : ''}
      ${g.ajuste === 'facil' ? '<button class="btn ghost block" data-a="pesoAplicar">Usar esta carga liviana</button>' : ''}` : ''}
    ${manual ? '<button class="btn primary block" data-a="pesoAplicar">Usar en mi primera serie</button>' : ''}
    ${probar || manual ? '<p class="small muted">La carga queda lista para tu primera serie. La app solo la registra cuando tú la marcas.</p><button class="btn ghost block" data-a="pesoPaso" data-v="elegir">Volver</button>' : ''}
    <button class="btn ghost block" data-a="pesoCerrar">Cerrar</button>
  </div></div>`;
}

// Con qué va cada serie donde se mueve el cuerpo entero: banda, solo el cuerpo o lastre (Franco 2026-12-25)
const modoCarga = (w, falta) => falta || (w < 0 ? 'banda' : w > 0 ? 'lastre' : 'cuerpo');
function cargaHtml(si, i, w) {
  const falta = faltaCarga(si, i), m = modoCarga(w, falta), maq = exOf(si).eq === 'Máquina';
  return `<div class="carga"><div class="seg" role="group" aria-label="Con qué haces la serie ${i + 1}">${[['banda', maq ? 'Ayuda' : 'Banda'], ['cuerpo', 'Corporal'], ['lastre', 'Lastre']].map(([k, n]) =>
    `<button class="${m === k ? 'on' : ''}" aria-pressed="${m === k}" data-a="carga" data-v="${i},${k}">${n}</button>`).join('')}</div>${falta ? `<p class="small muted">${falta === 'lastre' ? 'Anota los kilos que agregas.' : maq ? 'Anota los kilos que te ayuda la máquina.' : 'Anota más o menos cuántos kilos te ayuda la banda.'}</p>` : ''}</div>`;
}
// Cambia la carga de una serie que aún no marcas. Los kilos parten de los últimos que usaste así; si no hay, se piden.
function ponerCarga(si, i, m) {
  if (i < logsFor(si).length || m === modoCarga(pesoFila(si, i), faltaCarga(si, i))) return;
  const s = m === 'banda' ? -1 : 1, id = exIdOf(si), antes = faltaCarga(si, i) ? S.pre[`${si}-${i}`].antes : pesoFila(si, i);
  const era = faltaCarga(si, i) ? {} : { [modoCarga(antes)]: antes }, guardado = { ...(S.pre[`${si}-${i}`]?.ex === id ? S.pre[`${si}-${i}`].kilos : {}), ...era };
  const usados = [guardado[m], ...Array.from({ length: nS(si) }, (_, j) => j === i ? null : pesoFila(si, j)), ...(exOf(si).last?.ws || [])];
  const w = m === 'cuerpo' ? 0 : usados.find(x => x * s > 0) ?? null;
  preGuardar(si, i, 'w', w ?? undefined); Object.assign(S.pre[`${si}-${i}`], { falta: w == null ? m : null, antes, kilos: guardado });
  if (w == null) S.enfocar = `[data-slot="${si}"] input.cell[data-set="${i}"][data-f="w"]`; else bajarPeso(si, i, antes, w);
  if (si === S.si) S.draft = { ...S.draft, w: makeDraft(si).w };
}

function slotCard(si) {
  unitSlot = si;
  const act0 = si === S.si, DR = act0 ? S.draft : makeDraft(si);
  const d = DAY[si], e = exOf(si), ls = logsFor(si), done = isDone(si), cut = cutSet();
  const dom = usaCuerpo(exIdOf(si));
  const p = pos(si), filler = findFiller(si);
  const allBusy = d.alts.every(x => S.busy[x]);

  const strip = DAY.map((x, j) => `<button class="chip-slot ${j===si?'cur':''} ${isDone(j)?'done':''} ${cut.has(j)?'cut':''}" data-a="jump" data-v="${j}" aria-label="${x.name}">
      <span class="n">${isDone(j) ? '✓' : j+1}</span><span class="l">${x.name}</span></button>`).join('');

  const alts = d.alts.map((id, k) => {
    const x = EX[id], on = k === altIdx(si), b = !!S.busy[id];
    return `<button class="opt ${on?'on':''} ${b?'busy':''}" data-a="pick" data-v="${k}" aria-pressed="${on}" aria-label="${LET[k]}: ${x.n}">
      <span class="opt-pic">${IMG[id] ? (on && act0 ? exMov(id) : `<img src="${IMG[id]}" alt="">`) : `<span class="opt-n">${SHORT[id] || x.n}</span>`}<span class="opt-l">${LET[k]}</span><span class="opt-info" role="button" tabindex="0" data-a="exInfo" data-v="${id}" aria-label="Técnica de ${x.n}"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="6" r="1.4"/><circle cx="6" cy="6" r="1.4"/><circle cx="10" cy="6" r="1.4"/></svg></span></span>
      <span class="opt-s">${!x.last ? 'Nuevo' : !usaCuerpo(id) ? `${fmt(x.last.w)} kg` : x.last.w ? `${conSigno(x.last.w)} kg` : 'Corporal'}</span>
      ${b ? '<span class="opt-b">Ocupado</span>' : ''}</button>`;
  }).join('');

  let swapHtml = '';
  if (S.swap && S.swap.none) {
    swapHtml = `<div class="note warn flash"><b>Las tres opciones están ocupadas.</b>${filler != null
      ? `<span>No esperes parado: haz ${DAY[filler].name.toLowerCase()} (${exOf(filler).n.toLowerCase()}) mientras se libera. No cansa ${muscles(si).filter(m=>m!=='front').map(m=>MUS[m].toLowerCase()).join(' ni ')}.</span>`
      : `<span>No queda un aislado que no interfiera. Descansa un poco más o pasa al siguiente compuesto.</span>`}</div>
      ${filler != null ? `<div class="btn-row"><button class="btn primary" data-a="filler" data-v="${filler}">Hacer ${DAY[filler].name.toLowerCase()}</button><button class="btn ghost" data-a="free">Se liberó una</button></div>` : ''}
      ${tag('esperar turno sin saber qué hacer mientras tanto')}`;
  } else if (S.swap) {
    swapHtml = `<div class="note info flash"><b>Cambiado: ${S.swap.to}.</b><span>Cuenta igual para la rutina. ${S.swap.from} quedó marcado como ocupado.</span></div>`;
  }

  const chosen = true; // opciones siempre compactas, la A elegida y las series a la vista
  const descansa = restDonde() === si; // el descanso va arriba de la serie que viene (Italo 2026-12-23)
  const msgH = S.msg ? `<div class="note ${S.msg.cls} flash"><b>${S.msg.t}</b><span>${S.msg.s}</span></div>` : '';
  const actions = isDone(si)
    // sin botón "Siguiente ejercicio" (Italo 2026-12-01): se pasa tocando el siguiente; "Volver a…" sí queda
    ? `${msgH}${S.returnTo != null ? `<div><button class="btn primary block" data-a="next">Volver a ${DAY[S.returnTo].name.toLowerCase()}</button></div>` : ''}`
    : msgH;
  const cf = !done && !ls.length && !S.conflictOk[si] ? conflictFor(si) : null;
  const conflictWarn = cf != null ? (() => { const m = share(si, cf).filter(x => x !== 'front').map(x => MUS[x].toLowerCase()); return `<div class="note warn ord-note"><div><b>Ojo: ${d.name.toLowerCase()} antes de ${DAY[cf].name.toLowerCase()}.</b><span>Cansa ${m.join(' y ') || 'los mismos músculos'}, que necesitas en ${DAY[cf].name.toLowerCase()} (prioridad alta). Puedes rendir menos ahí.</span></div><button class="ok-btn" data-a="conflictOk">OK</button></div>`; })() : '';
  const ordChanged = e.last && e.last.pos != null && e.last.pos !== p;
  const orderWarn = ordChanged && !S.orderOk[si] ? `<div class="note warn ord-note"><div><b>La última vez lo hiciste de ${ord(e.last.pos)}, hoy va de ${ord(p)}.</b><span>${p > e.last.pos ? 'Llegas más cansado: es normal rendir algo menos. No es pérdida de fuerza.' : 'Llegas más fresco: es normal rendir algo más.'}</span></div><button class="ok-btn" data-a="orderOk">OK</button></div>` : '';


  const g = guideFor(si);

  const logPanel = done ? `<div class="note ok"><b>${d.name}: listo.</b><span>${ls.map(l=>`${fmt(l.w)}×${l.r}`).join(' · ')}</span></div>
      ${S.msg ? `<div class="note ${S.msg.cls}"><b>${S.msg.t}</b><span>${S.msg.s}</span></div>` : ''}
      <div class="btn-row"><button class="btn ghost" data-a="undo">Deshacer serie</button>${S.returnTo != null ? `<button class="btn primary" data-a="next">Volver a ${DAY[S.returnTo].name.toLowerCase()}</button>` : ''}</div>`
    : `${ls.length ? `<div class="sets-done">${ls.map((l,i)=>`<span class="set-pill ${l.rir===0?'f':''}">${i+1}: ${fmt(l.w)}×${l.r} · ${l.rir===3?'3+':l.rir} RIR</span>`).join('')}</div>` : ''}
      ${S.msg ? `<div class="note ${S.msg.cls} flash"><b>${S.msg.t}</b><span>${S.msg.s}</span></div>` : ''}
      <div class="guide ${g.cls}"><span class="g1">${g.g1}</span><span class="g2">${g.g2}</span></div>
      ${tag(d.type==='comp' ? 'llegar al fallo en todo y necesitar descansos eternos' : 'no saber cuándo sí conviene llegar al fallo')}
      <div class="steppers">
        <div class="stepper"><span class="lab">Peso ${S.unit}</span><div class="ctl"><button data-a="w" data-v="-2.5" aria-label="Bajar peso">−</button><span class="v">${fmt(toU(S.draft.w))}</span><button data-a="w" data-v="2.5" aria-label="Subir peso">+</button></div></div>
        <div class="stepper"><span class="lab">Repeticiones</span><div class="ctl"><button data-a="r" data-v="-1" aria-label="Menos repeticiones">−</button><span class="v">${S.draft.r}</span><button data-a="r" data-v="1" aria-label="Más repeticiones">+</button></div></div>
      </div>
      <div><p class="small muted" style="margin-bottom:6px">¿Cuántas más podías hacer?</p>
      <div class="rir">${[[0,'Ninguna','fallo'],[1,'Una',''],[2,'Dos',''],[3,'3 o más','']].map(([v,l])=>`<button class="${S.draft.rir===v?'on':''}" data-a="rir" data-v="${v}"><span class="big">${v===3?'3+':v}</span><span class="tiny">${l}</span></button>`).join('')}</div></div>
      <button class="btn primary block" data-a="log">Registrar serie ${ls.length+1} de ${d.sets}</button>
      ${ls.length ? `<button class="btn ghost block" data-a="undo">Deshacer última</button>` : ''}`;

  const tp = timePlan();
  const wk = weekly(false);
  const timeRows = tp.rows.map(r => {
    const x = DAY[r.si], ex = exOf(r.si), c = tp.cut.has(r.si);
    let impact = `${Math.round(r.mins)} min`;
    if (c) {
      const m = ex.p[0], kept = DAY.map((dd,k)=>k).filter(k=>k!==r.si && !tp.cut.has(k) && !isDone(k));
      const indirect = kept.reduce((a,k)=>a + (exOf(k).p.includes(m)?nS(k)-logsFor(k).length:0) + (exOf(k).s.includes(m)?(nS(k)-logsFor(k).length)*0.5:0), 0) + S.logs.reduce((a,l)=>a+(EX[l.ex].p.includes(m)?1:EX[l.ex].s.includes(m)?0.5:0),0);
      impact = `−${x.sets} series de ${MUS[m].toLowerCase()}${indirect ? `, pero hoy igual sumas ${fmt(indirect)} con lo demás` : ''}. El día 4 lo recupera.`;
    }
    return `<div class="plan-row"><div><div class="what">${x.name} <span class="prio ${x.prio}">${x.prio}</span></div><div class="impact">${impact}</div></div><span class="${c?'tag-cut':'tag-keep'}">${c?'Recortar':'Hacer'}</span></div>`;
  }).join('');
  const totalMin = Math.round(tp.rows.filter(r=>!tp.cut.has(r.si)).reduce((a,r)=>a+r.mins,0));

  return `
    <section data-slot="${si}" class="card ${act0 ? 'cur-card' : ''} ${S.fold[si]?'folded':''} ${biPartner(si) != null ? (biFirst(si) ? 'bi-a' : 'bi-b') : ''}">
      <div class="slot-head">
        <button class="fold-btn" data-a="fold" aria-expanded="${!S.fold[si]}"><span class="fold-chev ${S.fold[si]?'':'open'}" aria-hidden="true">›</span><h2 class="slot-line">Slot ${si+1}: ${d.name}${S.fold[si] ? ` <span class="muted slot-type">· ${d.type==='comp'?'Compuesto':'Aislado'}</span>` : ''}</h2></button>
        <span class="slot-r">${pctSlot(si) == null ? '' : `<button class="pct-btn" data-a="pctInfo" data-v="${si}" aria-label="De dónde sale este porcentaje">${pctHtml(pctSlot(si))}</button>`}${notaBoton(si)}${prioIcon(d.prio)}</span>
      </div>
      ${S.fold[si] ? '' : `<p class="opt-cap"><span class="cap-n"><b>${LET[altIdx(si)]}</b> · ${e.n}</span>${faltanPend(si) ? `<span class="cap-pend">${faltanPend(si)} pendiente${faltanPend(si) > 1 ? 's' : ''}</span>` : ''}<span class="slot-type">· ${d.type==='comp'?'Compuesto':'Aislado'}</span></p>`}
      ${S.fold[si] ? `<button class="fold-sub" data-a="fold"><span>${e.n}</span><span class="muted"> · ${ls.length}/${nS(si)} series${faltanPend(si) ? ` · <span class="cap-pend">${faltanPend(si)} pendiente${faltanPend(si) > 1 ? 's' : ''}</span>` : ''}${ls.length ? ' · ' + ls.map(l=>`${fmt(toU(l.w))}×${l.r}`).join(', ') : ''}</span></button>` : `
      <div class="opts ${chosen ? 'mini' : ''}" style="grid-template-columns: repeat(${Math.max(3, d.alts.length)}, minmax(0,1fr)) 30px">${alts}${[...LET.slice(d.alts.length, 3)].map(l => `<button class="opt opt-add" data-a="altAddHoy" data-v="${si}" aria-label="Agregar opción ${l}"><span class="opt-pic"><span class="opt-l">${l}</span><span class="vacio-mas" aria-hidden="true">+</span></span></button>`).join('')}<button class="opt opt-more" data-a="altSheet" aria-label="Editar opciones">⋯</button></div>
      ${notaLinea(si)}
      ${act0 ? swapHtml : ''}
      ${puedeGuiarPeso(si) ? `<button class="btn ghost peso-inicial-entrada" data-a="pesoGuia">${S.pesosIniciales[exIdOf(si)] == null ? 'Elegir peso inicial' : 'Cambiar peso inicial'}</button>` : ''}
      ${parecidoTxt(si)}${saltoTxt(si)}
      ${chosen ? `<div class="setlist">
        ${dom ? `${pesoDelPerfil() == null ? '<button class="btn ghost peso-corporal-entrada" data-a="perfilAbrir">Agregar peso corporal</button>'
          : `<button class="peso-registrado small" data-a="perfilAbrir" aria-label="Cambiar tu peso corporal">Tu peso registrado: <b>${fmt(toU(pesoDelPerfil()))} ${S.unit}</b></button>`}` : ''}
        <div class="sl-row sl-h"><span></span><span class="cells"><button class="unit-sw" data-a="unit" aria-label="Cambiar a ${S.unit==='kg'?'libras':'kilos'}"><span class="${S.unit==='kg'?'on':''}">kg</span><span class="${S.unit==='lb'?'on':''}">lb</span></button><span>Reps</span><span>RIR</span></span><span class="antes">Última vez</span></div>
        ${Array.from({length: nS(si)}, (_, i) => {
          const l = ls[i], prev = e.last && e.last.r[i] != null ? `<b>${(dom ? conSigno : fmt)(toU(e.last.ws ? e.last.ws[i] : e.last.w))}×${e.last.r[i]}</b>${e.last.rir ? `<span>${e.last.rir[i] === 3 ? '3+' : e.last.rir[i]} RIR</span>` : ''}` : '–';
          const cur = i === ls.length;
          const lastIso = d.type === 'iso' && i === nS(si) - 1, pend = esPend(si, i);
          return `${cur && descansa ? restHtml() : ''}<div class="sl-swipe ${S.swiped === `${si}-${i}` ? 'open' : ''}" data-row="${i}"><div class="sl-row ${l ? 'done' : ''} ${cur ? 'cur' : ''} ${pend ? 'pend' : ''}"><button class="chk ${l ? 'on' : ''} ${cur ? 'cur' : ''}" data-a="${l ? (i === ls.length - 1 ? 'undo' : 'noop') : cur ? 'log' : 'noop'}" ${!l && !cur ? 'disabled' : ''} aria-label="Serie ${i+1} completa" aria-pressed="${!!l}">${l ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.3l2.3 2.2 4.7-5"/></svg>' : i + 1}</button><span class="cells">${(() => {
            const pre = preDe(si, i);
            const w = l ? l.w : cur ? DR.w : faltaCarga(si, i) ? null : pre.w ?? target(si, i).w, r = l ? l.r : cur ? DR.r : pre.r ?? target(si, i).r;
            const tg = target(si, i), ph = [toU(tg.w), tg.r];
            return `<label class="cellw"><input class="cell" inputmode="${dom && l ? 'text' : 'decimal'}" aria-label="Peso serie ${i+1}" data-set="${i}" data-f="w" ${dom && modoCarga(w, !l && faltaCarga(si, i)) === 'banda' ? 'data-neg="1"' : ''} value="${pesoCasilla(exIdOf(si), w)}" placeholder="${dom ? 'kg' : ph[0]}"></label><label class="cellw"><input class="cell" inputmode="numeric" aria-label="Repeticiones serie ${i+1}" data-set="${i}" data-f="r" value="${r ?? ''}" placeholder="${ph[1]}"></label><label class="cellw"><input class="cell" inputmode="numeric" aria-label="Repeticiones en reserva serie ${i+1}" data-set="${i}" data-f="rir" value="${(l ? l.rir : cur ? DR.rir : pre.rir ?? defRir(si, i)) ?? ''}" placeholder="${d.type === 'iso' && i === nS(si) - 1 ? '0' : '1-2'}"></label>`;
          })()}</span><span class="antes">${pend && !l ? '<span class="sl-pend">Pendiente</span>' : ''}<span class="ant-v">${pend && !l && prev === '–' ? '' : prev}${l && recDeLog(l).length ? `<span class="rec-m" title="${esc(recTexto({ si, t: recDeLog(l), w: l.w, r: l.r, ex: l.ex }))}" aria-label="Récord personal">★</span>` : ''}</span>${cur ? `<span class="pct-box">${pctHtml(pctSerie(si, i, DR.w, DR.r, DR.rir))}</span>` : ''}</span></div><button class="sl-del" data-a="delSetAt" data-v="${i}">Eliminar</button></div>${dom && !l ? cargaHtml(si, i, cur ? DR.w : faltaCarga(si, i) ? null : preDe(si, i).w ?? target(si, i).w) : ''}${l ? (l.drops || []).map((dp, k) => `<div class="sl-row sl-drop"><span class="drop-ar" aria-hidden="true">↳</span><span class="cells"><label class="cellw"><input class="cell" inputmode="decimal" aria-label="Peso bajada ${k+1} de la serie ${i+1}" data-drop="${i},${k}" data-f="w" ${usaCuerpo(l.ex) && dp.w < 0 ? 'data-neg="1"' : ''} value="${pesoCasilla(l.ex, dp.w)}"></label><label class="cellw"><input class="cell" inputmode="numeric" aria-label="Repeticiones bajada ${k+1} de la serie ${i+1}" data-drop="${i},${k}" data-f="r" value="${dp.r ?? ''}" placeholder="–"></label><span class="drop-t">Bajada</span></span><button class="drop-x" data-a="dropDel" data-v="${i},${k}" aria-label="Quitar bajada">✕</button></div>`).join('') + (i === ls.length - 1 && act0 ? `<div class="sl-dropadd"><button data-a="dropAdd">↓ Bajar peso y seguir (drop set)</button></div>` : '') : ''}`;
        }).join('')}${done && descansa ? restHtml() : ''}
        <div class="sl-add"><button data-a="addSet">+ Agregar serie</button>${act0 && !isDone(si) ? `<button class="drop-now" data-a="dropNow">↓ Drop set en la serie ${ls.length + 1}</button>` : ''}</div>
      </div>
      ${act0 ? actions : ''}` : ''}`}
    </section>`;
}

function foldedCard(j) {
  unitSlot = j;
  const x = DAY[j], ex = exOf(j), lg = logsFor(j), dn = isDone(j), ct = cutSet().has(j);
  const kg = l => `${(usaCuerpo(l.ex) ? conSigno : fmt)(toU(l.w))}×${l.r}`;
  const st = dn ? `✓ ${lg.map(kg).join(', ')}` : ct ? 'Se recorta hoy' : lg.length ? `${lg.length}/${nS(j)} series · ${lg.map(kg).join(', ')}` : `${nS(j)} series · ${x.reps[0]}-${x.reps[1]} reps`;
  return `<section class="card fold-card ${dn?'done':''} ${ct?'cut':''} ${biPartner(j) != null ? (biFirst(j) ? 'bi-a' : 'bi-b') : ''}" data-slot="${j}" data-a="fold">
      <div class="slot-head">
        <button class="fold-btn" data-a="fold" aria-expanded="false"><span class="fold-chev" aria-hidden="true">›</span><h2 class="slot-line">Slot ${j+1}: ${x.name} <span class="muted slot-type">· ${x.type==='comp'?'Compuesto':'Aislado'}</span></h2></button>
        <span class="slot-r">${notaBoton(j)}${prioIcon(x.prio)}</span>
      </div>
      <button class="fold-sub" data-a="fold"><span>${ex.n}</span><span class="muted"> · ${st}</span></button>
      ${restDonde() === j ? restHtml() : ''}
    </section>`;
}

function biLink(a, b) {
  if (S.bi[biKey(a, b)]) return `<div class="bi-link on"><span class="bi-tag">⇅ Biserie · sin descanso entre los dos</span><button data-a="biOff" data-v="${biKey(a, b)}">Separar</button></div>`;
  return `<div class="bi-link"><button data-a="biOn" data-v="${a},${b}" aria-label="Hacer ${DAY[a].name} y ${DAY[b].name} en biserie">⇅ Unir en biserie</button><span class="bi-sep" aria-hidden="true">·</span><button data-a="addToday" data-v="${a}" aria-label="Agregar un ejercicio después de ${DAY[a].name}">+ Agregar ejercicio</button></div>`;
}

// Detalle del % del encabezado del slot: serie por serie, hoy contra la vez anterior (Italo 2026-12-08).
function pctInfoSheet(si) {
  const L = exOf(si).last, ex = exIdOf(si), p = pctSlot(si), u = S.unit;
  const sv = (w, r, rir) => {
    const peso = usaCuerpo(ex) ? pesoCuerpoTxt(toU(w), u) : w > 0 ? `${fmt(toU(w))} ${u}` : '';
    return `${peso ? peso + ' × ' : ''}${r} reps · ${rir ?? 2} RIR`;
  };
  const filas = logsFor(si).map((l, i) => {
    const q = l.ex === ex ? pctSerie(si, i, l.w, l.r, l.rir, l.corporal ?? null) : null; if (q == null) return '';
    const w0 = L.ws ? L.ws[i] : L.w;
    return `<div class="pi-row"><span class="pi-n">${i + 1}</span><span class="pi-c"><span>${sv(l.w, l.r, l.rir)}</span><span class="small muted">antes ${sv(w0, L.r[i], L.rir ? L.rir[i] : 2)}</span></span>${pctHtml(q)}</div>`;
  }).join('');
  return `<div class="sheet-bg" data-a="pctInfo"><div class="sheet" data-a="noop"><span class="eyebrow">${esc(exOf(si).n)}</span><h2>${p === 0 ? 'Igual que la vez anterior' : `${pctSigno(p)} ${p > 0 ? 'mejor' : 'peor'} que la vez anterior`}</h2>
    <p class="small">Cada serie de hoy contra la misma serie de la última vez que hiciste este ejercicio. El número de arriba es el promedio.</p>
    <div class="pi-list">${filas}</div>
    <p class="small muted">Se compara la fuerza estimada: peso × (1 + (reps + RIR) / 30). Sube si levantas más peso, haces más reps o te queda más reserva.${usaCuerpo(ex) ? ' Aquí se usa tu peso corporal de cada día, más el lastre o menos la ayuda. Si falta el peso corporal, se comparan reps + RIR al mismo ajuste.'
      : !(L.ws ? L.ws.some(w => w > 0) : L.w > 0) ? ' Sin peso se comparan reps + RIR.' : ''}</p>
    <button class="btn primary block" data-a="pctInfo">Entendido</button></div></div>`;
}

// Muñeco de músculos: se pinta según lo que llevas hoy (o en la semana)
// Cuánto pinta una serie de hoy en el muñeco: su fuerza estimada frente a tu mejor marca en ese ejercicio
// (Italo 2026-12-05: 100 series sin peso no deberían pintar nada). Si el ejercicio nunca ha llevado peso
// (dominadas, flexiones), cada serie cuenta entera, como antes.
function intensidad(l) {
  const kg = cargaEfectiva(l.ex, l.w, l.corporal), hist = FZA.ex[l.ex];
  if (usaCuerpo(l.ex) && l.corporal == null) return 1;
  const hoy = S.logs.filter(x => x.ex === l.ex).map(x => fuerzaSerie(cargaEfectiva(x.ex, x.w, x.corporal), x.r, x.rir) || 0);
  const mejor = Math.max(0, ...(hist ? hist.pts.map(p => p.v) : []), ...hoy);
  if (!mejor) return 1;
  if (!kg || !l.r) return 0;
  return Math.min(1, e1rm(kg, l.r, l.rir) / mejor);
}
function bodyLevels(mode) {
  const lv = {};
  if (mode === 'semana') {
    const w = weekly(false);
    Object.keys(META).forEach(m => lv[m] = { v: Math.min(1, w[m] / META[m][0]), a: w[m], b: META[m][0] });
    if (!lv.front) lv.front = lv.lat && lv.pecho ? { ...lv.lat, v: lv.pecho.v } : null;
    return lv;
  }
  const plan = {}, done = {};
  const add = (t, e, k) => { e.p.forEach(m => t[m] = (t[m] || 0) + k); e.s.forEach(m => t[m] = (t[m] || 0) + k * 0.5); };
  const cut = cutSet();
  DAY.forEach((d, si) => { if (!cut.has(si) || logsFor(si).length) add(plan, exOf(si), Math.max(nS(si), logsFor(si).length)); });
  S.logs.forEach(l => add(done, EX[l.ex], intensidad(l)));
  Object.keys(plan).forEach(m => lv[m] = { v: Math.min(1, (done[m] || 0) / plan[m]), a: done[m] || 0, b: plan[m] });
  return lv;
}

function bodyFab(mode) {
  if (mode === 'semana') { const lv = bodyLevels('semana'); return `<button class="bodyfab" data-a="bodyOpen" data-v="semana" aria-label="Ver músculos de la semana"><span class="bf-figs"><span class="bf-fig">${window.MUNECO.html(lv, 'frente')}</span><span class="bf-fig">${window.MUNECO.html(lv, 'espalda')}</span></span><span class="bf-t">Semana</span></button>`; }
  const total = DAY.reduce((a, d, si) => a + (cutSet().has(si) && !logsFor(si).length ? 0 : Math.max(nS(si), logsFor(si).length)), 0);
  return `<button class="bodyfab ${S.pulse ? 'pulse' : ''}" data-a="bodyOpen" aria-label="Ver músculos trabajados">${(() => { const lv = bodyLevels('hoy'); return `<span class="bf-figs"><span class="bf-fig">${window.MUNECO.html(lv, 'frente')}</span><span class="bf-fig">${window.MUNECO.html(lv, 'espalda')}</span></span>`; })()}<span class="bf-lado"><span class="bf-t">${S.logs.length}/${total}</span></span></button>`;
}
const PRIO_TXT = { alta: 'Compuesto pesado. Se protege: nunca se recorta si falta tiempo.', media: 'Compuesto liviano. Se recorta solo si no alcanza con sacar los de prioridad baja.', baja: 'Aislado. Es lo primero que se recorta si falta tiempo; los compuestos ya lo trabajan de forma indirecta.' };
const prioSvg = lvl => { const n = { alta: 3, media: 2, baja: 1 }[lvl]; return `<svg viewBox="0 0 18 16" aria-hidden="true">${[0,1,2].map(i => `<rect x="${i*6+1}" y="${12 - i*5}" width="4" height="${4 + i*5}" rx="1" fill="currentColor" opacity="${i < n ? 1 : .25}"/>`).join('')}</svg>`; };
const prioIcon = lvl => `<button class="pico ${lvl}" data-a="prioSheet" aria-label="Prioridad ${lvl}">${prioSvg(lvl)}</button>`;

// Al marcar la serie el porcentaje salta como plata en un juego: verde sube, rojo cae.
function kaching(k) {
  const c = document.querySelector(`[data-slot="${k.si}"] [data-row="${k.i}"] .antes`); if (!c) return;
  const rc = c.getBoundingClientRect(), el = document.createElement('div'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.className = `kaching ${k.p > 0 ? 'up' : k.p < 0 ? 'down' : 'eq'}`; el.setAttribute('aria-hidden', 'true');
  el.style.left = `${rc.left + rc.width / 2}px`; el.style.top = `${rc.top + rc.height / 2}px`;
  document.body.appendChild(el);
  const t0 = performance.now(), dur = quieto ? 0 : 400, fin = Math.abs(k.p), sg = k.p > 0 ? '+' : k.p < 0 ? '−' : '';
  const paso = t => { const x = dur ? Math.min(1, (t - t0) / dur) : 1; el.textContent = `${sg}${Math.round(fin * (1 - Math.pow(1 - x, 3)))}%`; if (x < 1) requestAnimationFrame(paso); };
  paso(t0);
  setTimeout(() => el.remove(), 1200);
}
// Récord personal al marcar la serie: una placa dorada que sube sobre la fila, después del % (2026-12-05).
function recTexto(k) {
  const u = unidadDe(k.si);
  const peso = usaCuerpo(k.ex ?? exIdOf(k.si)) ? pesoCuerpoTxt(enUnidad(k.w, u), u).toLowerCase()
    : k.w > 0 ? `${fmt(enUnidad(k.w, u))} ${u}` : 'sin peso';
  return k.t.includes('peso') ? `Récord de peso · ${peso}` : k.t.includes('fuerza') ? 'Récord de fuerza' : `Récord · ${k.r} reps con ${peso}`;
}
function fiestaRecord(k) {
  const fila = document.querySelector(`[data-slot="${k.si}"] [data-row="${k.i}"]`); if (!fila) return;
  const rc = fila.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'record-pop'; el.setAttribute('role', 'status');
  el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0zM7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3M12 12v4M8.5 20h7M9.5 16h5v4h-5z"/></svg>${esc(recTexto(k))}`;
  el.style.left = `${rc.left + rc.width / 2}px`; el.style.top = `${rc.top}px`;
  if (k.tras) el.style.animationDelay = '.45s';
  document.body.appendChild(el);
  try { navigator.vibrate && navigator.vibrate([30, 50, 70]); } catch {}
  setTimeout(() => el.remove(), 3200);
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const SESION_ACC = {
  sesionVistaGuiada(v, si) {
    const disponibles = viewOrder().filter(j => !cutSet().has(j));
    const j = disponibles.includes(si) && !isDone(si) ? si : disponibles.find(k => !isDone(k)) ?? disponibles[0];
    if (j == null) return;
    S.guiaSesion = true; S.guiaEsfuerzo = null; S.guiaVerAlts = null;
    if (j !== si) { S.si = j; S.draft = makeDraft(j); S.msg = null; }
    S.fold[j] = false; window.scrollTo(0, 0);
  },
  sesionVistaNormal(v, si) {
    S.guiaSesion = false; S.guiaEsfuerzo = null;
    if (DAY[si]) S.fold[si] = false;
  },
  sesionGuiaVerAlts(v, si) { S.guiaVerAlts = S.guiaVerAlts === si ? null : si; },
  sesionGuiaAlternativa(v, si) {
    if (!S.guiaSesion || !DAY[si]?.alts[+v] || logsFor(si).length || +v === altIdx(si)) return;
    // Una alternativa puede necesitar otra carga: no reutilizar la que se digitó para el ejercicio anterior.
    for (const k of Object.keys(S.pre)) if (k.startsWith(`${si}-`)) delete S.pre[k];
    S.guiaVerAlts = null; act('pick', v); return true;
  },
  sesionGuiaRegistrar(v, si) {
    if (!S.guiaSesion || !DAY[si] || isDone(si)) return;
    const esfuerzo = S.guiaEsfuerzo;
    if (esfuerzo?.si !== si || esfuerzo.i !== logsFor(si).length || !['0', '1', '2', '3'].includes(esfuerzo.v)) {
      S.msg = { cls: 'info', t: 'Falta indicar el esfuerzo.', s: 'Elige cuántas repeticiones más podías hacer con control.' };
      return;
    }
    const valor = f => document.querySelector(`.sesion-guia [data-f="${f}"]`)?.value.trim() ?? '';
    const reps = Number(valor('r')), casilla = document.querySelector('.sesion-guia [data-f="w"]'), kg = kgDe(casilla ? numeroCasilla(casilla) : NaN, unidadDe(si));
    if (!/^\d+$/.test(valor('r')) || !Number.isSafeInteger(reps) || reps <= 0) {
      S.msg = { cls: 'info', t: 'Revisa las repeticiones.', s: 'Anota cuántas repeticiones completas hiciste.' };
      return;
    }
    if (!valor('w') || !Number.isFinite(kg) || (!usaCuerpo(exIdOf(si)) && kg < 0)) {
      S.msg = { cls: 'info', t: 'Revisa el peso.', s: 'Anota la carga que usaste.' };
      return;
    }
    Object.assign(S.draft, { w: kg, r: reps, rir: +esfuerzo.v }); act('log'); return true;
  },
  pick(v, si) {
    const k = +v, id = DAY[si].alts[k];
    // tocar la foto de la opción elegida abre cómo se hace (Italo 2026-12-22; antes la marcaba ocupada y saltaba a otra)
    if (k === altIdx(si) && !S.busy[id]) { S.exInfo = id; S.exInfoSlot = si; return; }
    S.chosen[si] = true; S.guiaEsfuerzo = null; delete S.busy[id]; S.alt[si] = k; S.draft = makeDraft(si); S.swap = null; S.showWhy = false;
  },
  busy(v, si) {
    const id = exIdOf(si); S.busy[id] = true;
    const next = DAY[si].alts.findIndex(x => !S.busy[x]);
    if (next >= 0) { const from = EX[id].n; S.alt[si] = next; S.draft = makeDraft(si); S.swap = { from, to: exOf(si).n }; S.showWhy = true; }
    else S.swap = { none: true };
  },
  free(v, si) { DAY[si].alts.forEach(x => delete S.busy[x]); S.swap = null; },
  filler(v, si) { const j = +v; S.returnTo = si; S.si = j; S.swap = null; S.draft = makeDraft(j); S.showWhy = false; S.fold[j] = false; S.scrollCur = true; },
  back() {
    const r = S.returnTo; S.returnTo = null; DAY[r].alts.forEach(x => delete S.busy[x]); S.alt[r] = 0;
    S.si = r; S.draft = makeDraft(r); S.swap = null; S.fold[r] = false; S.scrollCur = true;
  },
  jump(v, si) {
    const j = +v; if (j === si) { S.fold[j] = false; return; }
    { S.si = j; S.fold[j] = false; S.draft = makeDraft(j); S.swap = null; S.showWhy = false; S.scrollCur = true; }
  },
  sheetGo() { if (S.sheet.reorder) { S.view = S.sheet.reorder; S.sheet = null; return; } const j = S.sheet.go; S.sheet = null; S.si = j; S.fold[j] = false; S.draft = makeDraft(j); S.swap = null; S.showWhy = false; S.scrollCur = true; },
  sheetClose() { S.sheet = null; },
  w(v, si) { S.draft.w = usaCuerpo(exIdOf(si)) ? S.draft.w + Number(v) : Math.max(0, S.draft.w + Number(v)); },
  r(v) { S.draft.r = Math.max(0, S.draft.r + (+v)); },
  rir(v) { S.draft.rir = +v; },
  log(v, si) { marcarSerie(si); },
  carga(v, si) { const [i, m] = v.split(','); ponerCarga(si, +i, m); },
  next() {
    S.msg = null; // el descanso sigue corriendo al cambiar de ejercicio (Italo 2026-12-22)
    if (S.returnTo != null) { act('back'); return true; }
    const nx = viewOrder().find(j => !isDone(j) && !cutSet().has(j));
    if (nx != null) { S.si = nx; S.fold[nx] = false; S.draft = makeDraft(nx); S.showWhy = false; S.scrollCur = true; }
  },
  undo(v, si) { deshacerSerie(si); },
  unit() { S.unit = S.unit === 'kg' ? 'lb' : 'kg'; },
  addSet(v, si) { S.extra = S.extra || {}; S.extra[si] = (S.extra[si] || 0) + 1; S.draft = makeDraft(si); },
  delSetAt(v, si) { quitarSerie(si, v); },
  dropAdd(v, si) { agregarDrop(si); },
  dropNow(v, si) { if (isDone(si)) return; const n = logsFor(si).length; act('log'); if (logsFor(si).length === n) return true; if (S.si !== si) { S.si = si; S.draft = makeDraft(si); S.msg = null; S.scrollCur = false; } act('dropAdd'); return true; },
  dropDel(v, si) { quitarDrop(si, v); },
  prioSheet() { S.prioSheet = true; },
  prioClose() { S.prioSheet = false; },
  pctInfo(v) { S.pctInfo = v == null || S.pctInfo != null ? null : +v; },
  fold(v, si) { S.fold[si] = !S.fold[si]; },
  orderOk(v, si) { S.orderOk[si] = true; },
  conflictOk(v, si) { S.conflictOk[si] = true; },
  biOn(v) { const [a, b] = v.split(',').map(Number); Object.keys(S.bi).forEach(k => { const [x, y] = k.split('-').map(Number); if ([x, y].some(z => z === a || z === b)) delete S.bi[k]; }); S.bi[biKey(a, b)] = true; S.fold[a] = false; S.fold[b] = false; },
  biOff(v) { delete S.bi[v]; },
  // agregar en la sesión: primero aparece el slot vacío A/B/C, igual que al editar (Italo 2026-12-03)
  addToday(v) { S.insAfter = v === '' || v == null ? null : +v; S.insBi = false; S.hoyVacio = true; S.scrollVacio = true; },
  hoyVacioA() { S.pick = 'today'; S.q = ''; },
  hoyVacioNo() { S.hoyVacio = false; S.insAfter = null; },
  insBi(v) { S.insBi = v === '1'; },
  // cuadros vacíos con + en la tarjeta del slot: agregan la opción B o C ahí mismo (Italo 2026-12-03)
  altAddHoy(v) { S.altHoyPrev = S.ed; S.ed = +v; S.altHoy = true; S.pick = 'alt'; S.q = ''; },
  pesoGuia(v, si) { if (puedeGuiarPeso(si)) S.guiaPeso = { si, id: exIdOf(si), paso: 'elegir' }; },
  pesoCerrar() { S.guiaPeso = null; },
  pesoPaso(v) { if (S.guiaPeso) Object.assign(S.guiaPeso, { paso: v, ajuste: null, error: null }); },
  pesoAjuste(v) { if (S.guiaPeso) Object.assign(S.guiaPeso, { ajuste: v, error: null }); },
  pesoAplicar(v, si) {
    const g = S.guiaPeso;
    if (!g || !puedeGuiarPeso(g.si) || g.id !== exIdOf(g.si)) { S.guiaPeso = null; return; }
    const valor = (document.getElementById('pesoInicialValor')?.value || '').trim();
    const peso = kgDe(numeroIngresado(valor), unidadDe(g.si));
    const dom = usaCuerpo(g.id), corporal = pesoDelPerfil();
    if (!/^[+−-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(valor) || !Number.isFinite(peso) || (!dom && peso < 0)) {
      g.error = 'Escribe la carga que usaste.';
      g.valor = valor;
      return;
    }
    if (dom && peso < 0 && corporal != null && corporal + peso <= 0) {
      g.error = 'La ayuda debe ser menor que tu peso corporal registrado.';
      g.valor = valor;
      return;
    }
    S.pesosIniciales[g.id] = peso;
    if (S.pre[`${g.si}-0`]) delete S.pre[`${g.si}-0`].w;
    if (g.si === S.si) S.draft = makeDraft(si);
    S.guiaPeso = null;
  },
};
