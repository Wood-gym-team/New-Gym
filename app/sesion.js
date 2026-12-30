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
  const [lo, hi] = rangoDe(DAY[si], id), seg = enSeg(id);
  const esfuerzo = S.guiaEsfuerzo?.si === si && S.guiaEsfuerzo?.i === i ? S.guiaEsfuerzo.v : '';
  const ajuste = TEC[id]?.como?.[0];
  const cardio = esCardio(id);
  const mensaje = S.msg ? `<div class="note ${S.msg.cls}" role="status"><b>${esc(S.msg.t)}</b><span>${esc(S.msg.s)}</span></div>` : '';
  return `<section class="card cur-card sesion-guia" data-slot="${si}" aria-labelledby="sesionGuiaNombre">
      <span class="eyebrow">Sesión guiada · ${hechas} de ${orden.length} ejercicios listos</span>
      <div class="sesion-guia-cab">${exFoto(id, 'sesion-guia-foto')}<div>
        <span class="small muted">${esc(e.eq)}</span><h2 id="sesionGuiaNombre">${esc(e.n)}</h2>
      </div>${notaBoton(si)}</div>
      ${notaLinea(si)}
      ${mensaje}
      ${done ? `
        ${cardio ? cardioHtml(si) : `<p><b>Ejercicio listo.</b> Registraste ${i} de ${total} series.</p>`}
        ${otra == null ? '<button class="btn primary block" data-a="finPedir">Terminar sesión</button>'
          : `<button class="btn primary block" data-a="next">Siguiente: ${esc(exOf(otra).n)}</button>`}
        ${cardio ? '' : '<button class="btn ghost block" data-a="undo">Deshacer última serie</button>'}
      ` : `
        ${!i && ajuste ? `<p class="small">${esc(ajuste)}</p>` : ''}
        <button class="btn ghost block" data-a="exInfo" data-v="${id}">Cómo hacer el ejercicio</button>
        ${!i ? `<button class="btn ghost block" data-a="cambia" data-v="${si}">${cardio ? 'Cambiar por otro cardio' : 'Cambiar a un ejercicio sustituto'}</button>` : ''}
        ${cardio ? `<div class="sesion-guia-serie">${cardioHtml(si)}</div>` : `<div class="sesion-guia-serie">
          <h3>Serie ${i + 1} de ${total}</h3>
          <p class="small muted">${target(si, i).r ? `Meta: ${target(si, i).r} ${seg ? 'segundos' : 'repeticiones'}` : 'Aguanta lo que puedas con buena técnica'}${lo === hi ? '' : ` · Rango: ${lo}–${hi}`}</p>
          ${puedeGuiarPeso(si) ? `<button class="btn ghost block" data-a="pesoGuia">${S.pesosIniciales[id] == null ? 'Ayúdame a elegir el peso' : 'Cambiar peso inicial'}</button>` : ''}
          ${dom ? cargaHtml(si, i, S.draft.w) : ''}
          ${parecidoTxt(si)}${saltoTxt(si)}
          <div class="sesion-guia-campos">
            <label>Peso (${u})<input class="txt cell" inputmode="decimal" data-set="${i}" data-f="w" ${dom && modoCarga(S.draft.w, faltaCarga(si, i)) === 'banda' ? 'data-neg="1"' : ''} value="${esc(S.draft.w == null ? '' : dom ? conSigno(enUnidad(S.draft.w, u)) : enUnidad(S.draft.w, u))}"></label>
            <label>${seg ? 'Segundos' : 'Repeticiones hechas'}<input class="txt cell" inputmode="numeric" data-set="${i}" data-f="r" value="${esc(S.draft.r ?? '')}"></label>
          </div>
          ${seg ? cronoHtml(si, true) : `<label for="guiaReserva">¿Cuántas repeticiones más podías hacer bien?
            <select class="txt" id="guiaReserva">${[['', 'Selecciona una opción'], ['0', 'Ninguna'], ['1', 'Una'], ['2', 'Dos'], ['3', 'Tres o más']].map(([v, l]) => `<option value="${v}" ${esfuerzo === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>`}
          <button class="btn primary block" data-a="sesionGuiaRegistrar">Registrar serie ${i + 1}</button>
        </div>`}
      `}
    </section>
    ${salida}`;
}

// Entrenamiento rápido recién abierto: una sola cosa que hacer (Franco 2026-12-27)
const sesionVaciaHtml = () => `<section class="ses-vacia"><span class="ses-vacia-ico" aria-hidden="true">${ICONS.hoy}</span>
      <h2>Agrega tu primer ejercicio</h2><p class="small muted">Vas sumando ejercicios mientras entrenas. Al terminar puedes guardarlo como rutina.</p>
      <button class="btn primary block" data-a="addToday" data-v="">+ Agregar ejercicio</button></section>`;
function viewHoy() {
  if (S.home) return viewInicio();
  aplicarSemana(); aplicarPend();
  if (S.guiaSesion && conAyuda('sesion')) return sesionGuiadaHtml();
  const lib = !!(RUT[S.rut] || {}).libre;
  return `
    ${sesionAvisos()}
    ${conAyuda('sesion') && DAY.length && !interna(RUT[S.rut]) ? '<button class="guia-entrada" data-a="sesionVistaGuiada">Guíame en esta sesión <span aria-hidden="true">›</span></button>' : ''}
    <!-- sin barra "‹ Rutinas · Editar" (Italo 2026-12-01): se vuelve con el gesto atrás o tocando Sesión, y se edita con las opciones de cada ejercicio -->
    ${S.returnTo != null ? `<div class="banner"><span>Haciendo esto mientras esperas <b>${DAY[S.returnTo].name.toLowerCase()}</b>.</span><button class="btn" data-a="back">Se liberó</button></div>` : ''}
    ${viewOrder().map((j, k, v) => (k ? biLink(v[k - 1], j) : '') + (S.fold[j] ? foldedCard(j) : slotCard(j))).join('')}${(unitSlot = null, '')}
    ${recupHtml()}
    ${lib && !DAY.length ? sesionVaciaHtml() : `<button class="btn ghost block" data-a="addToday" data-v="">+ Agregar ejercicio${lib ? '' : ' a hoy'}</button>`}
    ${lib && !S.logs.length ? `<button class="btn ghost block ses-descartar" data-a="sesBorrar">Borrar entrenamiento</button>` : S.logs.length || S.startAt ? `<button class="btn primary block" data-a="finPedir">Terminar sesión</button><button class="btn ghost block ses-descartar" data-a="sesBorrar">Borrar entrenamiento</button>` : ''}`;
}

function puedeGuiarPeso(si) {
  if (!conAyuda('peso') || !DAY[si] || !exOf(si) || exOf(si).last || esCardio(exIdOf(si))) return false;
  const id = exIdOf(si);
  return !logsFor(si).length && !S.logs.some(l => l.ex === id);
}

// La sesión que sigue a una subida de peso: por qué hoy se sugiere otro
function saltoTxt(si) {
  if (!conAyuda('mensajes') || logsFor(si).length || S.pesosIniciales[exIdOf(si)] != null) return '';
  const p = plan(si), u = unidadDe(si), kg = w => `${fmt(enUnidad(w, u))} ${u}`;
  return p.why === 'grande' ? `<p class="small muted">La vez pasada subiste a ${kg(p.from)} y no llegaste a ${rangoDe(DAY[si], exIdOf(si))[0]} ${enSeg(exIdOf(si)) ? 'segundos' : 'repeticiones'} en todas las series. Hoy prueba con ${kg(p.w)}.</p>`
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
  const [reps, maxReps] = rangoDe(DAY[g.si], g.id), seg = enSeg(g.id), un = seg ? 'segundos' : 'repeticiones';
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
    <p><b>Tu plan para este ejercicio:</b> ${series} ${series === 1 ? 'serie' : 'series'}${reps ? ` de ${rango} ${un}. En la primera, apunta a ${reps}` : ' por tiempo'}.</p>
    ${!probar && !manual ? `
      <p>No necesitas saber tu máximo. ${seg ? `Busca una carga con la que aguantes ${reps ? `${reps} segundos` : 'un rato'} con buena técnica y todavía te quede un poco.` : `Busca una carga con la que puedas hacer las ${reps} repeticiones de tu primera serie y todavía te queden 2 o 3 más.`}</p>
      <button class="btn primary block" data-a="pesoPaso" data-v="probar">No sé qué peso usar</button>
      <button class="btn ghost block" data-a="pesoPaso" data-v="manual">Ya sé qué peso usar</button>` : ''}
    ${probar ? `
      <p>${inicio} Tu meta de prueba son <b>${reps} ${un}</b>. Al llegar a esa meta, para y estima ${seg ? 'si podías seguir' : 'cuántas más podrías hacer'} con buena técnica. Para antes si pierdes el control o sientes dolor.</p>
      <details class="small"><summary>Cómo hacer el ejercicio</summary><ol>${TEC[g.id].como.map(paso => `<li>${esc(paso)}</li>`).join('')}</ol></details>
      <p class="small muted">La prueba no cuenta. Si necesitas ajustar la carga, descansa y prueba de nuevo. Si tienes dudas, quédate con la opción liviana.</p>` : ''}
    ${probar || manual ? campo : ''}
    ${g.error ? `<p class="small" role="alert">${esc(g.error)}</p>` : ''}
    ${probar ? `
      <b>¿Cómo te fue con la meta de ${reps} ${un}?</b>
      <div class="peso-opciones">
        <button class="btn ghost block" data-a="pesoAjuste" data-v="facil">${seg ? `Aguanté ${reps} y podía mucho más` : `Hice ${reps} y me quedaban 4 o más`}</button>
        <button class="btn primary block" data-a="pesoAplicar">${seg ? `Aguanté ${reps} y podía un poco más` : `Hice ${reps} y me quedaban 2 o 3`}</button>
        <button class="btn ghost block" data-a="pesoAjuste" data-v="dificil">${seg ? `No llegué a ${reps} con control o fue lo justo` : `No llegué a ${reps} con control o me quedaban menos de 2`}</button>
      </div>
      ${ajuste ? `<p class="peso-ajuste" role="status">${ajuste}</p>` : ''}
      ${g.ajuste === 'facil' ? '<button class="btn ghost block" data-a="pesoAplicar">Usar esta carga liviana</button>' : ''}` : ''}
    ${manual ? '<button class="btn primary block" data-a="pesoAplicar">Usar en mi primera serie</button>' : ''}
    ${probar || manual ? '<p class="small muted">La carga queda lista para tu primera serie. La app solo la registra cuando tú la marcas.</p><button class="btn ghost block" data-a="pesoPaso" data-v="elegir">Volver</button>' : ''}
    <button class="btn ghost block" data-a="pesoCerrar">Cerrar</button>
  </div></div>`;
}

// Con qué va cada serie donde se mueve el cuerpo entero: banda, solo el cuerpo o lastre (Franco 2026-12-25). En la tabla sale
// solo mientras se corrige el peso de esa serie, flotando bajo ella: fijo en cada fila era mucho ruido (Francois 2026-12-30).
// 0 es solo el cuerpo, +10 lastre y −20 banda, con su nombre chico en la casilla (.carga-flota y .cellw::after en index.html).
const modoCarga = (w, falta) => falta || (w < 0 ? 'banda' : w > 0 ? 'lastre' : 'cuerpo');
function cargaHtml(si, i, w) {
  const falta = faltaCarga(si, i), m = modoCarga(w, falta), maq = exOf(si).eq === 'Máquina';
  return `<div class="carga"><div class="seg" role="group" aria-label="Con qué haces la serie ${i + 1}">${[['banda', maq ? 'Ayuda' : 'Banda'], ['cuerpo', 'Corporal'], ['lastre', 'Lastre']].map(([k, n]) =>
    `<button class="${m === k ? 'on' : ''}" aria-pressed="${m === k}" data-a="carga" data-v="${i},${k}">${n}</button>`).join('')}</div>${falta ? `<p class="small muted">${falta === 'lastre' ? 'Anota los kilos que agregas.' : maq ? 'Anota los kilos que te ayuda la máquina.' : 'Anota más o menos cuántos kilos te ayuda la banda.'}</p>` : ''}</div>`;
}
// Elegida mientras se escribe el peso: vale el número que está en la casilla, aunque todavía no se haya guardado. Al elegir se cierra
function cargaEscrita(si, i, m) {
  const c = document.activeElement; if (!c?.matches?.(`[data-slot="${si}"] .setlist input.cell[data-set="${i}"][data-f="w"]`)) return false;
  const n = Math.abs(numeroIngresado(c.value)), nuevo = c.value !== c.defaultValue && n > 0;
  if (m === 'cuerpo' || !nuevo) { c.value = c.defaultValue; c.blur(); return false; }
  if (fueraDeRango('w', fromU(n))) return true; // lo dice la casilla al salir de ella
  const w = (m === 'banda' ? -1 : 1) * fromU(n);
  preGuardar(si, i, 'w', w); if (i === logsFor(si).length && si === S.si) S.draft.w = w;
  c.value = pesoCasilla(exIdOf(si), w); c.blur(); if (malDe(si, i, 'w')) quitarMal();
  return true;
}
// Cambia la carga de una serie que aún no marcas. Los kilos parten de los últimos que usaste así; si no hay, se piden.
function ponerCarga(si, i, m) {
  if (i < logsFor(si).length || m === modoCarga(pesoFila(si, i), faltaCarga(si, i))) return;
  const s = m === 'banda' ? -1 : 1, id = exIdOf(si), antes = faltaCarga(si, i) ? S.pre[`${si}-${i}`].antes : pesoFila(si, i);
  const era = faltaCarga(si, i) ? {} : { [modoCarga(antes)]: antes }, guardado = { ...(S.pre[`${si}-${i}`]?.ex === id ? S.pre[`${si}-${i}`].kilos : {}), ...era };
  const usados = [guardado[m], ...Array.from({ length: nS(si) }, (_, j) => j === i ? null : pesoFila(si, j)), ...(exOf(si).last?.ws || [])];
  const w = m === 'cuerpo' ? 0 : usados.find(x => x * s > 0) ?? null;
  preGuardar(si, i, 'w', w ?? undefined); Object.assign(S.pre[`${si}-${i}`], { falta: w == null ? m : null, antes, kilos: guardado });
  if (w == null) S.enfocar = `[data-slot="${si}"] input.cell[data-set="${i}"][data-f="w"]`;
  if (si === S.si) S.draft = { ...S.draft, w: makeDraft(si).w };
}

// Al marcar sin el RIR se pregunta bajo la serie: un toque lo anota y la registra (Franco 2026-12-27). Las mismas opciones de la
// sesión guiada; 3 se lee como «3 o más» en toda la app, y para anotar otro número está la casilla.
function rirPideHtml(si, i) {
  const p = S.rirPide; if (!p || p.si !== si || p.i !== i || si !== S.si || S.draft.rir != null) return '';
  return `<div class="rir-pide" role="group" aria-labelledby="rirPideT"><b id="rirPideT">¿Cuántas repeticiones más podías hacer?</b><div class="rir">${[['0', 'Ninguna'], ['1', 'Una'], ['2', 'Dos'], ['3+', 'Tres o más']].map(([n, txt], v) =>
    `<button data-a="rir" data-v="${v}"><span class="big">${n}</span><span class="tiny">${txt}</span></button>`).join('')}</div></div>`;
}
// Casilla con un número que no puede ser (S.mal, ver ponerMal en marcar.js). k: la serie, la bajada «serie,bajada» o, en un
// entrenamiento anterior (si = 'hs'), el id de la fila.
// Vale para el ejercicio en que se escribió, y «faltan los kilos» se va si llegan por otro lado (Elegir peso inicial).
function malDe(si, k, f) {
  const m = S.mal; if (!m || m.si !== si || m.k !== String(k) || (f != null && m.f !== f)) return null;
  return (si !== 'hs' && m.ex !== exIdOf(si)) || (m.falta && pesoFila(si, +k) != null) ? null : m;
}
const casillaVal = (si, k, f, v) => { const m = malDe(si, k, f); return m ? `value="${esc(m.txt)}" aria-invalid="true" aria-describedby="casillaMal"` : `value="${v}"`; };
const malHtml = (si, k) => { const m = malDe(si, k); return m ? `<p class="cell-mal" id="casillaMal" role="alert">${m.que}</p>` : ''; };

// El número es el lugar en que se hace hoy. Si no le pusiste nombre propio, el título es el ejercicio de ahora (Franco 2026-12-27)
const nombrePropio = d => d.name !== (EX[d.alts[0]] || {}).n && !d.alts.some(a => EX[a].n === d.name);
const ejTitulo = si => `${viewOrder().indexOf(si) + 1}. ${nombrePropio(DAY[si]) ? DAY[si].name : exOf(si).n}`;
const ejCap = si => nombrePropio(DAY[si]) ? exOf(si).n : exIdOf(si) !== DAY[si].alts[0] ? `En vez de ${EX[DAY[si].alts[0]].n}` : '';
// ---------- Cambiar el ejercicio (Franco 2026-12-27) ----------
// Antes estaban siempre a la vista las opciones A, B y C, y quien abría la app por primera vez no sabía qué eran. Ahora se ve
// el ejercicio y un botón que dice para qué sirve; los reemplazos, con foto y nombre, están adentro.
const CAMBIA_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h14M14.5 5l3.5 3.5L14.5 12M20 15.5H6M9.5 12L6 15.5 9.5 19"/></svg>';
// «Ocultar mensaje» lo saca de todos los ejercicios y en su lugar quedan las flechas sobre la animación, que abren lo mismo.
// Antes era un ojo, y parecía que ocultaba la animación (Franco 2026-12-28). Se vuelve a mostrar desde la lista de reemplazos.
const cambiaFlechas = si => `<button class="ej-flechas" data-a="cambia" data-v="${si}" aria-label="Cambiar ${esc(exOf(si).n)} por un ejercicio sustituto">${CAMBIA_ICO}</button>`;
function cambiaFila(si, mueve) {
  const id = exIdOf(si), n = EX[id].n, boton = conAyuda('cambiar'); // apagado: se cambia con las flechas o desde «Cómo se hace»
  return `<div class="ej-fila ${boton ? '' : 'solo'}"><button class="opt on" data-a="pick" data-v="${altIdx(si)}" aria-label="Cómo se hace ${esc(n)}">
      <span class="opt-pic">${IMG[id] ? (mueve ? exMov(id) : `<img src="${IMG[id]}" alt="">`) : `<span class="opt-n">${SHORT[id] || n}</span>`}<span class="ej-tipo">${tipoTxt(DAY[si])}</span><span class="opt-info" role="button" tabindex="0" data-a="pick" data-v="${altIdx(si)}" aria-label="Técnica de ${n}"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="6" r="1.4"/><circle cx="6" cy="6" r="1.4"/><circle cx="10" cy="6" r="1.4"/></svg></span></span></button>
      ${boton ? `<div class="ej-lado"><button class="ej-cambia" data-a="cambia" data-v="${si}"><span class="small muted">${slotCardio(DAY[si]) ? '¿Prefieres otro?' : '¿Está ocupado o no puedes hacer este ejercicio?'}</span><span class="ej-pas">${CAMBIA_ICO}<b>${slotCardio(DAY[si]) ? 'Cambiar por otro cardio' : 'Cambiar a un ejercicio sustituto'}</b></span></button>${mueve ? '<button class="sec-link ej-ocultar" data-a="cambiaVer">Ocultar mensaje</button>' : ''}</div>` : cambiaFlechas(si)}</div>`;
}
// En la sesión cambia el ejercicio de hoy; en Editar rutina (ed) elige los sustitutos que quedan guardados
function cambiaSheet() {
  if (slotCardio(DAY[S.cambia])) return cardioCambiaSheet();
  const ed = S.edSheet, si = S.cambia, d = DAY[si], k = ed ? 0 : altIdx(si), ppal = d.alts[0];
  // tocar uno muestra por qué se parece, con el botón para cambiar (Franco 2026-12-28; antes un toque cambiaba al tiro)
  const boton = (id, a, v) => !ed ? `<button class="btn primary block" data-a="${a}" data-v="${v}">Cambiar por este</button>`
    : a === 'cambiaPor' ? `<button class="btn primary block" data-a="edSusMas" data-v="${si},${id}">Agregar a mis sustitutos</button>`
    : `<button class="btn primary block" data-a="edSusPpal" data-v="${si},${id}">Usar como principal</button><button class="btn ghost block" data-a="edSusNo" data-v="${si},${id}">Quitar de mis sustitutos</button>`;
  const fila = (id, a, v, mio) => { const va = S.cambiaAbre === id;
    return altFila(id, null, 'cambiaVe', id, '', parecidoHtml(ppal, id, mio), '', va) + (va ? `<div class="cambia-det">${boton(id, a, v)}${id === ppal ? '<p class="small muted cambia-dif">Es tu ejercicio principal: los demás se comparan con él.</p>' : porqueHtml(ppal, id)}</div>` : '');
  };
  // Todos juntos, del más al menos parecido: antes los de la rutina iban siempre arriba y una prensa quedaba sobre la Smith
  // para la sentadilla (Francois 2026-12-29). En la rutina guardada conservan el orden que les puso la persona.
  const porPar = (x, y) => (x.id === ppal ? -1 : ordenCambio(ppal, x.id)) - (y.id === ppal ? -1 : ordenCambio(ppal, y.id)), cabe = d.alts.length < MAXALT;
  const mios = d.alts.map((id, j) => ({ id, j })).filter(x => x.j !== k).sort(porPar);
  // al menos cuatro; y siguen hasta que haya dos con otro equipo, por si lo ocupado es la barra
  const sug = cabe ? sugAlts(d, 12) : [], sirven = n => sirvenOcupado(d, [...mios.map(x => x.id), ...sug.slice(0, n)].filter(id => buenCambio(ppal, id)));
  let n = Math.max(2, 4 - mios.length); while (n < Math.min(sug.length, 6) && sirven(n) < 2) n++;
  // y siempre uno con banda o sin equipo, si lo hay, por si es lo único a mano
  const lista = sug.slice(0, n), facil = id => Parecido.cuestaSubir(EX[ppal], EX[id]);
  if (cabe && ![...mios.map(x => x.id), ...lista].some(facil)) lista.push(...sugAlts(d, 99).filter(facil).slice(0, 1));
  const otros = lista.map(id => ({ id }));
  // los parecidos salen solo si hay pocos sustitutos de verdad
  const cerca = cabe ? sugCerca(d, 2 - sirven(n)) : { ids: [], d: '' };
  const una = x => fila(x.id, x.j == null ? 'cambiaPor' : 'cambiaA', x.j ?? x.id, !ed && x.j != null), bloque = (t, xs, nota = '') => xs.length ? `${t ? `<span class="eyebrow alt-sec">${t}</span>` : ''}${nota}<div class="alts">${xs.map(una).join('')}</div>` : '';
  const todos = ed ? [...otros] : [...mios, ...otros].sort(porPar), suave = x => facil(x.id), buenos = todos.filter(x => buenCambio(ppal, x.id)), suaves = buenos.filter(suave), menos = [...(ed ? [] : mios.filter(x => !buenCambio(ppal, x.id))), ...cerca.ids.map(id => ({ id }))].sort(porPar);
  return `<div class="sheet-bg" data-a="cambiaNo"><div class="sheet pick cambia-sheet" data-a="noop">
    <span class="eyebrow">${ed ? `Si está ocupado ${esc(EX[ppal].n)}` : `En vez de ${esc(exOf(si).n)}`}</span><h2>${ed ? 'Sustitutos' : 'Cámbialo por'}</h2>
    ${mios.length + otros.length + cerca.ids.length ? `<p class="small muted cambia-dif">${k ? `Se comparan con ${esc(EX[ppal].n)}, tu ejercicio principal. ` : ''}El porcentaje es cuánto se parece. Toca uno para ver qué cambia.</p>` : ''}
    ${ed ? bloque('Los tuyos', mios) : ''}
    ${bloque(ed ? mios.length ? 'También sirven' : 'Te sugerimos' : '', buenos.filter(x => !suave(x)))}
    ${bloque('Con banda o tu propio cuerpo', suaves, '<p class="small muted cambia-dif">Sirven si no tienes otro equipo, pero cuesta más ir subiendo el peso.</p>')}
    ${bloque('Parecidos, no iguales', menos, cerca.d && menos.every(x => x.j == null) ? `<p class="small muted cambia-dif">${cerca.d}</p>` : '')}
    ${mios.length + otros.length + cerca.ids.length ? '' : '<p class="small muted cambia-dif">Ningún otro ejercicio hace este mismo movimiento.</p>'}
    ${ed ? (d.alts.length < MAXALT ? `<button class="btn ghost block" data-a="altAddHoy" data-v="${si}">Buscar otro ejercicio</button>` : `<p class="small muted cambia-dif">Tienes el máximo de ${MAXALT - 1} sustitutos. Quita uno para agregar otro.</p>`) : `<button class="btn ghost block" data-a="cambiaMas">${d.alts.length < MAXALT ? 'Buscar otro ejercicio' : 'Editar mis opciones'}</button>`}
    ${!ed && d.alts.length > 1 && d.alts.length < MAXALT ? '<button class="sec-link small cambia-orden" data-a="altSheet">Ordenar mis opciones</button>' : ''}
    ${ed || conAyuda('cambiar') ? '' : '<button class="sec-link small cambia-orden" data-a="cambiaVer">Volver a mostrar el mensaje en cada ejercicio</button>'}
  </div></div>`;
}
// Pone la opción k en la sesión de hoy; las series ya marcadas quedan con el ejercicio en que se hicieron
function ponerOpcion(si, k) {
  // el sustituto puede necesitar otra carga: en la guiada no se reutiliza lo que se digitó para el anterior
  if (S.guiaSesion && k !== altIdx(si) && !logsFor(si).length) for (const x of Object.keys(S.pre)) if (x.startsWith(`${si}-`)) delete S.pre[x];
  if (S.hoyEx) delete S.hoyEx[si]; S.chosen[si] = true; S.guiaEsfuerzo = null; delete S.busy[DAY[si].alts[k]]; S.alt[si] = k; S.draft = makeDraft(S.si); S.swap = null; S.showWhy = false;
}

// Cómo se termina una serie, dicho junto a su círculo (Francois 2026-12-30: «los usuarios no pueden adivinar eso»). Sale en la
// serie que toca hasta que la persona termina PISTA_SERIES en este celular; con todo anotado, el número ya es un ✓ y el texto cambia.
const CLAVE_PISTA = 'gym-pista-serie', PISTA_SERIES = 6, PISTA_NUM = 2; // «toca el 1» solo en las dos primeras: «si no, va a generar ruido» (Francois 2026-12-30)
const pistaVan = () => { try { return +localStorage.getItem(CLAVE_PISTA) || 0; } catch { return PISTA_SERIES; } };
const pistaSuma = () => { const n = pistaVan(); if (n < PISTA_SERIES) try { localStorage.setItem(CLAVE_PISTA, n + 1); } catch {} };
// «Toca el 1» además se va solo a los PISTA_SEG segundos («que dure un tiempo determinado»): pistaTick, cada segundo desde index.html
const PISTA_SEG = 6, PISTA = { k: null, t: 0, vista: new Set() };
function pistaTick() {
  const p = document.querySelector('.card.va .sl-pista:not(.solo-ok)'); if (!p) return;
  const k = p.dataset.k; if (PISTA.k !== k) { PISTA.k = k; PISTA.t = Date.now(); return; }
  if (Date.now() - PISTA.t < PISTA_SEG * 1000) return;
  PISTA.vista.add(k); const fin = () => p.classList.add('solo-ok');
  // si ya dice «Toca el ✓», se queda; si no, se cierra suave para que las filas de abajo no salten
  if (!p.querySelector('.pi-num').offsetParent || matchMedia('(prefers-reduced-motion: reduce)').matches) return fin();
  p.style.overflow = 'hidden'; p.animate([{ height: `${p.offsetHeight}px`, opacity: 1 }, { height: `${p.offsetHeight}px`, opacity: 0, offset: .5 }, { height: 0, paddingBottom: 0, opacity: 0 }], { duration: 450, easing: 'ease-out' }).onfinish = fin;
}
const pistaClave = (si, i) => `${S.startAt || 0}-${si}-${i}`;
const pistaHtml = (si, i) => pistaVan() >= PISTA_SERIES ? '' : `<p class="sl-pista${pistaVan() < PISTA_NUM && !PISTA.vista.has(pistaClave(si, i)) ? '' : ' solo-ok'}" data-k="${pistaClave(si, i)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V3M3.5 7.5L8 3l4.5 4.5"/></svg><span class="pi-num">Al terminar la serie, toca el ${i + 1}</span><span class="pi-ok">Toca el ✓ para terminar la serie</span></p>`;
// El único ejercicio con su serie destacada: el activo o, si ya está listo, el que sigue (Francois 2026-12-30: con la primera
// serie de cada ejercicio destacada no se sabía cuál tocaba)
function ejVa() {
  const cut = cutSet(), libre = j => !isDone(j) && !cut.has(j), o = viewOrder();
  return libre(S.si) ? S.si : o.slice(o.indexOf(S.si) + 1).find(libre) ?? o.find(libre) ?? null;
}
function slotCard(si) {
  unitSlot = si;
  const act0 = si === S.si, DR = act0 ? S.draft : makeDraft(si);
  const d = DAY[si], e = exOf(si), ls = logsFor(si), done = isDone(si), cut = cutSet();
  const dom = usaCuerpo(exIdOf(si)), seg = enSeg(exIdOf(si));
  const p = pos(si), filler = findFiller(si);

  let swapHtml = '';
  if (S.swap && S.swap.none) {
    swapHtml = `<div class="note warn flash"><b>No quedan reemplazos libres.</b>${filler != null
      ? `<span>No esperes parado: haz ${DAY[filler].name.toLowerCase()} (${exOf(filler).n.toLowerCase()}) mientras se libera. No cansa ${muscles(si).filter(m=>m!=='front').map(m=>MUS[m].toLowerCase()).join(' ni ')}.</span>`
      : `<span>No queda un aislado que no interfiera. Descansa un poco más o pasa al siguiente compuesto.</span>`}</div>
      ${filler != null ? `<div class="btn-row"><button class="btn primary" data-a="filler" data-v="${filler}">Hacer ${DAY[filler].name.toLowerCase()}</button><button class="btn ghost" data-a="free">Se liberó una</button></div>` : ''}
      ${tag('esperar turno sin saber qué hacer mientras tanto')}`;
  } else if (S.swap) {
    swapHtml = `<div class="note info flash"><b>Cambiado: ${S.swap.to}.</b><span>Cuenta igual para la rutina. ${S.swap.from} quedó marcado como ocupado.</span></div>`;
  }

  const chosen = true; // opciones siempre compactas, la A elegida y las series a la vista
  const msgH = S.msg ? `<div class="note ${S.msg.cls} flash"><b>${S.msg.t}</b><span>${S.msg.s}</span></div>` : '';
  const actions = isDone(si)
    // sin botón "Siguiente ejercicio" (Italo 2026-12-01): se pasa tocando el siguiente; "Volver a…" sí queda
    ? `${msgH}${S.returnTo != null ? `<div><button class="btn primary block" data-a="next">Volver a ${DAY[S.returnTo].name.toLowerCase()}</button></div>` : ''}`
    : msgH;
  return `
    <section data-slot="${si}" class="card ${act0 ? 'cur-card' : ''} ${si === ejVa() ? 'va' : ''} ${S.fold[si]?'folded':''} ${biPartner(si) != null ? (biFirst(si) ? 'bi-a' : 'bi-b') : ''}">
      <div class="slot-head">
        <button class="fold-btn" data-a="fold" aria-expanded="${!S.fold[si]}"><span class="fold-chev ${S.fold[si]?'':'open'}" aria-hidden="true">›</span><h2 class="slot-line">${ejTitulo(si)}${S.fold[si] ? ` <span class="muted slot-type">· ${tipoTxt(d)}</span>` : ''}</h2></button>
        <span class="slot-r">${pctSlot(si) == null ? '' : `<button class="pct-btn" data-a="pctInfo" data-v="${si}" aria-label="De dónde sale este porcentaje">${pctHtml(pctSlot(si))}</button>`}${notaBoton(si)}${slotCardio(d) ? '' : prioIcon(d.prio)}</span>
      </div>
      ${S.fold[si] || !(ejCap(si) || faltanPend(si)) ? '' : `<p class="opt-cap">${ejCap(si) ? `<span class="cap-n">${ejCap(si)}</span>` : ''}${faltanPend(si) ? `<span class="cap-pend">${faltanPend(si)} pendiente${faltanPend(si) > 1 ? 's' : ''}</span>` : ''}</p>`}
      ${S.fold[si] ? `<button class="fold-sub" data-a="fold"><span>${e.n}</span><span class="muted"> · ${slotCardio(d) ? dosisTxt(d) : `${ls.length}/${nS(si)} series`}${faltanPend(si) ? ` · <span class="cap-pend">${faltanPend(si)} pendiente${faltanPend(si) > 1 ? 's' : ''}</span>` : ''}${ls.length ? ' · ' + ls.map(l => serieTxt(l.ex, l.w, l.r, l.rir)).join(', ') : ''}</span></button>` : `
      ${cambiaFila(si, act0)}
      ${notaLinea(si)}
      ${act0 ? swapHtml : ''}
      ${puedeGuiarPeso(si) ? `<button class="btn ghost peso-inicial-entrada" data-a="pesoGuia">${S.pesosIniciales[exIdOf(si)] == null ? 'Elegir peso inicial' : 'Cambiar peso inicial'}</button>` : ''}
      ${parecidoTxt(si)}${saltoTxt(si)}
      ${slotCardio(d) ? `${cardioHtml(si)}${act0 ? actions : ''}` : chosen ? `<div class="setlist"${dom && e.eq === 'Máquina' ? ' data-ayuda' : ''}>
        ${dom ? `${pesoDelPerfil() == null ? '<button class="btn ghost peso-corporal-entrada" data-a="perfilAbrir">Agregar peso corporal</button>'
          : `<button class="peso-registrado small" data-a="perfilAbrir" aria-label="Cambiar tu peso corporal">Tu peso registrado: <b>${fmt(toU(pesoDelPerfil()))} ${S.unit}</b></button>`}` : ''}
        <div class="sl-row sl-h"><span></span><span class="cells"><button class="unit-sw" data-a="unit" aria-label="Cambiar a ${S.unit==='kg'?'libras':'kilos'}"><span class="${S.unit==='kg'?'on':''}">kg</span><span class="${S.unit==='lb'?'on':''}">lb</span></button><span>${seg ? 'Seg' : 'Reps'}</span><span>${seg ? '' : 'RIR'}</span></span><span class="antes">Última vez</span></div>
        ${Array.from({length: nS(si)}, (_, i) => {
          const l = ls[i], prev = e.last && e.last.r[i] != null ? `<b>${antesTxt(serieTxt(exIdOf(si), e.last.ws ? e.last.ws[i] : e.last.w, e.last.r[i], e.last.rir?.[i]))}</b>${e.last.rir?.[i] != null ? `<span>${e.last.rir[i] === 3 ? '3+' : e.last.rir[i]} RIR</span>` : ''}` : '–';
          const cur = i === ls.length;
          const pend = esPend(si, i), rec = l && recDeLog(l).length ? recTexto({ si, t: recDeLog(l), w: l.w, r: l.r, rir: l.rir, ex: l.ex }) : '';
          return `<div class="sl-swipe ${S.swiped === `${si}-${i}` ? 'open' : ''}" data-row="${i}"><div class="sl-row ${l ? 'done' : ''} ${cur ? 'cur' : ''} ${pend ? 'pend' : ''}"><button class="chk ${l ? 'on' : ''} ${rec ? 'rec' : ''} ${cur ? 'cur' : ''}" data-a="${l ? (i === ls.length - 1 ? 'undo' : 'noop') : cur ? 'log' : 'noop'}" ${!l && !cur ? 'disabled' : ''} aria-label="${cur ? `Terminar la serie ${i+1}` : `Serie ${i+1} completa`}${rec ? `. ${esc(rec)}` : ''}" aria-pressed="${!!l}">${rec ? TROFEO : `${l ? '' : `<span>${i + 1}</span>`}${l || cur ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.3l2.3 2.2 4.7-5"/></svg>' : ''}`}</button><span class="cells">${(() => {
            const pre = preDe(si, i);
            const w = l ? l.w : cur ? DR.w : faltaCarga(si, i) ? null : pre.w ?? target(si, i).w, r = l ? l.r : cur ? DR.r : pre.r ?? target(si, i).r;
            const tg = target(si, i), ph = [toU(tg.w), tg.r];
            return `<label class="cellw"><input class="cell" inputmode="${dom && l ? 'text' : 'decimal'}" aria-label="Peso serie ${i+1}" data-set="${i}" data-f="w" ${dom && modoCarga(w, !l && faltaCarga(si, i)) === 'banda' ? 'data-neg="1"' : ''} ${casillaVal(si, i, 'w', pesoCasilla(exIdOf(si), w))} placeholder="${dom ? 'kg' : ph[0] ?? S.unit}"></label><label class="cellw"><input class="cell" inputmode="numeric" aria-label="${seg ? 'Segundos' : 'Repeticiones'} serie ${i+1}" data-set="${i}" data-f="r" ${casillaVal(si, i, 'r', r ?? '')} placeholder="${ph[1] ?? 's'}"></label>${seg && l?.rir == null ? cur ? cronoHtml(si) : '<span></span>' : `<label class="cellw"><input class="cell" inputmode="numeric" aria-label="Repeticiones en reserva serie ${i+1}" data-set="${i}" data-f="rir" value="${(l ? l.rir : cur ? DR.rir : pre.rir) ?? ''}" placeholder="${metaRir(si, i)}"></label>`}`;
          })()}</span><span class="antes">${pend && !l ? '<span class="sl-pend">Pendiente</span>' : ''}<span class="ant-v">${pend && !l && prev === '–' ? '' : prev}</span>${cur ? `<span class="pct-box">${pctHtml(malDe(si, i) ? null : pctVivo(si, i, DR.w, DR.r, DR.rir))}</span>` : ''}</span></div><button class="sl-del" data-a="delSetAt" data-v="${i}">Eliminar</button></div>${malHtml(si, i)}${cur ? rirPideHtml(si, i) : ''}${dom && !l ? `<div class="carga-flota">${cargaHtml(si, i, cur ? DR.w : faltaCarga(si, i) ? null : preDe(si, i).w ?? target(si, i).w)}</div>` : ''}${cur && !(S.rirPide?.si === si && S.rirPide.i === i) ? pistaHtml(si, i) : ''}${l ? (l.drops || []).map((dp, k) => `<div class="sl-row sl-drop"><span class="drop-ar" aria-hidden="true">↳</span><span class="cells"><label class="cellw"><input class="cell" inputmode="decimal" aria-label="Peso bajada ${k+1} de la serie ${i+1}" data-drop="${i},${k}" data-f="w" ${usaCuerpo(l.ex) && dp.w < 0 ? 'data-neg="1"' : ''} ${casillaVal(si, `${i},${k}`, 'w', pesoCasilla(l.ex, dp.w))}></label><label class="cellw"><input class="cell" inputmode="numeric" aria-label="Repeticiones bajada ${k+1} de la serie ${i+1}" data-drop="${i},${k}" data-f="r" ${casillaVal(si, `${i},${k}`, 'r', dp.r ?? '')} placeholder="–"></label><span class="drop-t">Bajada</span></span><button class="drop-x" data-a="dropDel" data-v="${i},${k}" aria-label="Quitar bajada">✕</button></div>${malHtml(si, `${i},${k}`)}`).join('') : ''}`;
        }).join('')}
        <div class="sl-add"><button data-a="addSet">+ Agregar serie</button>${dropBoton(si, act0, seg)}</div>
      </div>
      ${act0 ? actions : ''}` : ''}`}
    </section>`;
}

// Un solo botón de drop set (Francois 2026-12-30): baja el peso en la última serie marcada; si aún no hay, marca la primera y baja
function dropBoton(si, act0, seg) {
  const ls = logsFor(si), u = ls[ls.length - 1];
  if (!act0 || (u ? serieEnSeg(u.ex, u.rir) : seg || isDone(si))) return '';
  return `<button class="drop-now" data-a="${u ? 'dropAdd' : 'dropNow'}">↓ Drop set · serie ${ls.length || 1}</button>`;
}

// En «Última vez» mandan los números: el × y la unidad van más chicos y suaves, y los decimales con punto, como en las casillas (Franco, 2026-12-30)
const antesTxt = t => t.replace(',', '.').replace('×', '<i class="por">×</i>').replace(/ (reps|s|min)$/, ' <i>$1</i>');

function foldedCard(j) {
  unitSlot = j;
  const x = DAY[j], ex = exOf(j), lg = logsFor(j), dn = isDone(j), ct = cutSet().has(j);
  const kg = l => serieTxt(l.ex, l.w, l.r, l.rir);
  const st = dn ? `✓ ${lg.map(kg).join(', ')}` : ct ? 'Se recorta hoy' : lg.length ? `${lg.length}/${nS(j)} series · ${lg.map(kg).join(', ')}` : slotCardio(x) ? dosisTxt(x) : `${nS(j)} series · ${rangoTxt(x, exIdOf(j), true)}`;
  return `<section class="card fold-card ${dn?'done':''} ${ct?'cut':''} ${biPartner(j) != null ? (biFirst(j) ? 'bi-a' : 'bi-b') : ''}" data-slot="${j}" data-a="fold">
      <div class="slot-head">
        <button class="fold-btn" data-a="fold" aria-expanded="false"><span class="fold-chev" aria-hidden="true">›</span><h2 class="slot-line">${ejTitulo(j)} <span class="muted slot-type">· ${tipoTxt(x)}</span></h2></button>
        <span class="slot-r">${notaBoton(j)}${slotCardio(x) ? '' : prioIcon(x.prio)}</span>
      </div>
      <button class="fold-sub" data-a="fold"><span>${ex.n}</span><span class="muted"> · ${st}</span></button>
    </section>`;
}

function biLink(a, b) {
  if (S.bi[biKey(a, b)]) return `<div class="bi-link on"><span class="bi-tag">⇅ Biserie · sin descanso entre los dos</span><button data-a="biOff" data-v="${biKey(a, b)}">Separar</button></div>`;
  const cardio = slotCardio(DAY[a]) || slotCardio(DAY[b]); // con cardio no hay biserie
  return `<div class="bi-link">${cardio ? '' : `<button data-a="biOn" data-v="${a},${b}" aria-label="Hacer ${DAY[a].name} y ${DAY[b].name} en biserie">⇅ Unir en biserie</button><span class="bi-sep" aria-hidden="true">·</span>`}<button data-a="addToday" data-v="${a}" aria-label="Agregar un ejercicio después de ${DAY[a].name}">+ Agregar ejercicio</button></div>`;
}

// Detalle del % del encabezado del slot: serie por serie, hoy contra la vez anterior (Italo 2026-12-08).
function pctInfoSheet(si) {
  const L = exOf(si).last, ex = exIdOf(si), p = pctSlot(si), u = S.unit;
  const sv = (w, r, rir) => {
    const peso = usaCuerpo(ex) ? pesoCuerpoTxt(toU(w), u) : w > 0 ? `${fmt(toU(w))} ${u}` : '';
    return `${peso ? peso + ' × ' : ''}${serieEnSeg(ex, rir) ? `${r} segundos` : `${r} reps${rir == null ? '' : ` · ${rir} RIR`}`}`;
  };
  const filas = logsFor(si).map((l, i) => {
    const q = l.ex === ex ? pctSerie(si, i, l.w, l.r, l.rir, l.corporal ?? null) : null; if (q == null) return '';
    const w0 = L.ws ? L.ws[i] : L.w;
    return `<div class="pi-row"><span class="pi-n">${i + 1}</span><span class="pi-c"><span>${sv(l.w, l.r, l.rir)}</span><span class="small muted">antes ${sv(w0, L.r[i], L.rir?.[i])}</span></span>${pctHtml(q)}</div>`;
  }).join('');
  return `<div class="sheet-bg" data-a="pctInfo"><div class="sheet" data-a="noop"><span class="eyebrow">${esc(exOf(si).n)}</span><h2>${p === 0 ? 'Igual que la vez anterior' : `${pctSigno(p)} ${p > 0 ? 'mejor' : 'peor'} que la vez anterior`}</h2>
    <p class="small">Cada serie de hoy contra la misma serie de la última vez que hiciste este ejercicio. El número de arriba es el promedio.</p>
    <div class="pi-list">${filas}</div>
    <p class="small muted">${enSeg(ex) ? 'Se comparan los segundos que aguantaste con el mismo peso. Si cambiaste el peso, esa serie no lleva porcentaje.' : `Se compara tu máximo estimado: el peso que podrías levantar una sola vez, según cuántas repeticiones logra la gente con cada parte de su máximo (Nuzzo, 2023). Sube si levantas más peso, haces más reps o te queda más reserva.${usaCuerpo(ex) ? ' Aquí se usa tu peso corporal de cada día, más el lastre o menos la ayuda. Si falta el peso corporal, se comparan reps + RIR al mismo ajuste.'
      : !(L.ws ? L.ws.some(w => w > 0) : L.w > 0) ? ' Sin peso se comparan reps + RIR.' : ''}`}</p>
    <button class="btn primary block" data-a="pctInfo">Entendido</button></div></div>`;
}

// Muñeco de músculos: se pinta según lo que llevas hoy (o en la semana)
// Cuánto pinta una serie de hoy en el muñeco: su fuerza estimada frente a tu mejor marca en ese ejercicio
// (Italo 2026-12-05: 100 series sin peso no deberían pintar nada). Si el ejercicio nunca ha llevado peso
// (dominadas, flexiones), cada serie cuenta entera, como antes.
function intensidad(l) {
  const kg = cargaEfectiva(l.ex, l.w, l.corporal), hist = FZA.ex[l.ex];
  if (enSeg(l.ex) || usaCuerpo(l.ex) && l.corporal == null) return 1;
  const hoy = S.logs.filter(x => x.ex === l.ex).map(x => maxEstimado(x.ex, cargaEfectiva(x.ex, x.w, x.corporal), x.r, x.rir) || 0);
  const mejor = Math.max(0, ...(hist ? hist.pts.map(p => p.v) : []), ...hoy);
  if (!mejor) return 1;
  if (!kg || !l.r) return 0;
  return Math.min(1, (maxEstimado(l.ex, kg, l.r, l.rir) ?? mejor) / mejor);
}
function bodyLevels(mode) {
  const lv = {};
  if (mode === 'semana') {
    const w = weekly(false), parte = semMeta(lunesHoy());
    Object.keys(META).forEach(m => { const b = Math.round(META[m][0] * parte * 10) / 10; lv[m] = { v: Math.min(1, w[m] / b), a: w[m], b }; });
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
// Récord personal: en la serie sale solo un trofeo en lugar del ✓. Al marcarla llama la atención un momento y después queda quieto (Francois 2026-12-30).
const TROFEO = '<svg class="trofeo" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H4.5c0 3 1.2 4.6 3.6 5M16 5h3.5c0 3-1.2 4.6-3.6 5M12 13v4M8.5 20h7M10 20v-3h4v3"/></svg>';
function recTexto(k) {
  const u = unidadDe(k.si);
  const peso = usaCuerpo(k.ex ?? exIdOf(k.si)) ? pesoCuerpoTxt(enUnidad(k.w, u), u).toLowerCase()
    : k.w > 0 ? `${fmt(enUnidad(k.w, u))} ${u}` : 'sin peso';
  return k.t.includes('peso') ? `Récord de peso · ${peso}` : k.t.includes('fuerza') ? 'Récord de fuerza' : serieEnSeg(k.ex ?? exIdOf(k.si), k.rir) ? `Récord · ${k.r} segundos${k.w > 0 ? ` con ${peso}` : ''}` : `Récord · ${k.r} reps con ${peso}`;
}
function fiestaRecord(k) {
  const c = document.querySelector(`[data-slot="${k.si}"] [data-row="${k.i}"] .chk.rec`); if (!c) return;
  try { navigator.vibrate && navigator.vibrate([30, 50, 70]); } catch {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const oro = getComputedStyle(c).getPropertyValue('--oro'), sombra = (px, a) => `0 0 0 ${px}px color-mix(in srgb, ${oro} ${a}%, transparent)`;
  c.animate([{ boxShadow: sombra(0, 80) }, { boxShadow: sombra(12, 0) }], { duration: 700, iterations: 2, easing: 'ease-out' });
  c.querySelector('svg').animate([
    { transform: 'scale(.3) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.7) rotate(12deg)', opacity: 1, offset: .22 },
    { transform: 'scale(1.5) rotate(-10deg)', offset: .4 }, { transform: 'scale(1.35) rotate(7deg)', offset: .58 },
    { transform: 'scale(1.15) rotate(-3deg)', offset: .76 }, { transform: 'none' }], { duration: 1500, easing: 'ease-out' });
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const SESION_ACC = {
  sesionVistaGuiada(v, si) {
    const disponibles = viewOrder().filter(j => !cutSet().has(j));
    const j = disponibles.includes(si) && !isDone(si) ? si : disponibles.find(k => !isDone(k)) ?? disponibles[0];
    if (j == null) return;
    S.guiaSesion = true; S.guiaEsfuerzo = null;
    if (j !== si) { S.si = j; S.draft = makeDraft(j); S.msg = null; }
    S.fold[j] = false; window.scrollTo(0, 0);
  },
  sesionVistaNormal(v, si) {
    S.guiaSesion = false; S.guiaEsfuerzo = null;
    if (DAY[si]) S.fold[si] = false;
  },
  sesionGuiaRegistrar(v, si) {
    if (!S.guiaSesion || !DAY[si] || isDone(si)) return;
    const esfuerzo = S.guiaEsfuerzo, seg = enSeg(exIdOf(si)), medida = seg && cronoDe(si) ? cronoSeg(S.crono) : 0;
    if (!seg && (esfuerzo?.si !== si || esfuerzo.i !== logsFor(si).length || !['0', '1', '2', '3'].includes(esfuerzo.v))) {
      S.msg = { cls: 'info', t: 'Falta indicar el esfuerzo.', s: 'Elige cuántas repeticiones más podías hacer con control.' };
      return;
    }
    const valor = f => document.querySelector(`.sesion-guia [data-f="${f}"]`)?.value.trim() ?? '';
    const reps = medida || Number(valor('r')), casilla = document.querySelector('.sesion-guia [data-f="w"]'), kg = kgDe(casilla ? numeroCasilla(casilla) : NaN, unidadDe(si));
    if (!/^\d+$/.test(valor('r')) || !Number.isSafeInteger(reps) || reps <= 0) {
      S.msg = { cls: 'info', t: seg ? 'Revisa los segundos.' : 'Revisa las repeticiones.', s: seg ? 'Anota cuántos segundos aguantaste.' : 'Anota cuántas repeticiones completas hiciste.' };
      return;
    }
    if (!valor('w') || !Number.isFinite(kg) || (!usaCuerpo(exIdOf(si)) && kg < 0)) {
      S.msg = { cls: 'info', t: 'Revisa el peso.', s: 'Anota la carga que usaste.' };
      return;
    }
    const que = fueraDeRango('r', reps, seg) || fueraDeRango('w', kg);
    if (que) { S.msg = { cls: 'info', t: 'Revisa lo que anotaste.', s: que }; return; }
    Object.assign(S.draft, { w: kg, r: reps, rir: seg ? null : +esfuerzo.v }); act('log'); return true;
  },
  pick(v, si) {
    const k = +v, id = DAY[si].alts[k];
    // tocar la foto de la opción elegida abre cómo se hace (Italo 2026-12-22; antes la marcaba ocupada y saltaba a otra)
    const abre = k === altIdx(si);
    if (!abre || S.busy[id]) ponerOpcion(si, k);
    if (abre) { S.exInfo = id; S.exInfoSlot = si; } // siempre, también si estaba marcada ocupada (Franco 2026-12-27)
  },
  cambia(v) { const j = +v; if (!DAY[j]) return; if (j !== S.si) { S.si = j; S.draft = makeDraft(j); } S.cambia = j; S.cambiaAbre = null; },
  // se abre de a uno; el que tocaste se queda bajo el dedo aunque se cierre otro más arriba
  cambiaVe(v) {
    const fila = () => document.querySelector(`.cambia-sheet [data-a="cambiaVe"][data-v="${v}"]`), y = fila()?.getBoundingClientRect().top;
    S.cambiaAbre = S.cambiaAbre === v ? null : v;
    queueMicrotask(() => { const f = fila(); if (f && y != null) { f.closest('.sheet').scrollTop += f.getBoundingClientRect().top - y; f.focus({ preventScroll: true }); } });
  },
  cambiaNo() {},
  cambiaVer() {
    const ver = !conAyuda('cambiar'); guiaGuardar({ cambiar: ver });
    if (!ver) avisoBreve('Oculto. Para cambiar un ejercicio, toca las flechas.', () => { guiaGuardar({ cambiar: true }); render(); }); else document.getElementById('avisoBreve')?.remove();
  },
  cambiaA(v, si) { ponerOpcion(si, +v); },
  cambiaPor(v, si) { const a = DAY[si].alts; if (!EX[v] || a.length >= MAXALT) return; if (!a.includes(v)) a.push(v); ponerOpcion(si, a.indexOf(v)); },
  // al elegir en la lista completa queda puesto (pickEx, en ejercicios.js)
  cambiaMas(v, si) { if (DAY[si].alts.length >= MAXALT) { act('altSheet'); return true; } act('altAddHoy', si); S.cambiaPick = si; return true; },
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
  rir(v) { const drop = S.rirPide?.drop; S.rirPide = null; S.draft.rir = +v; act(drop ? 'dropNow' : 'log'); return true; },
  log(v, si) { marcarSerie(si); },
  carga(v, si) { const [i, m] = v.split(','); if (!cargaEscrita(si, +i, m)) ponerCarga(si, +i, m); },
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
  dropNow(v, si) { if (isDone(si)) return; const n = logsFor(si).length; act('log'); if (logsFor(si).length === n) { if (S.rirPide) S.rirPide.drop = true; return true; } if (S.si !== si) { S.si = si; S.draft = makeDraft(si); S.msg = null; S.scrollCur = false; } act('dropAdd'); return true; },
  dropDel(v, si) { quitarDrop(si, v); },
  prioSheet() { S.prioSheet = true; },
  prioClose() { S.prioSheet = false; },
  pctInfo(v) { S.pctInfo = v == null || S.pctInfo != null ? null : +v; },
  fold(v, si) { S.fold[si] = !S.fold[si]; },
  biOn(v) { const [a, b] = v.split(',').map(Number); Object.keys(S.bi).forEach(k => { const [x, y] = k.split('-').map(Number); if ([x, y].some(z => z === a || z === b)) delete S.bi[k]; }); S.bi[biKey(a, b)] = true; S.fold[a] = false; S.fold[b] = false; },
  biOff(v) { delete S.bi[v]; },
  // se elige el ejercicio de inmediato, también dentro de una rutina (Franco 2026-12-28; antes salía primero un recuadro vacío)
  addToday(v) { S.insAfter = v === '' || v == null ? null : +v; S.insBi = false; S.pick = 'today'; S.q = ''; },
  insBi(v) { S.insBi = v === '1'; },
  // cuadros vacíos con + en la tarjeta del slot: agregan la opción B o C ahí mismo (Italo 2026-12-03)
  altAddHoy(v) { S.cambiaPick = null; S.altHoyPrev = S.ed; S.ed = +v; S.altHoy = true; S.pick = 'alt'; S.q = ''; },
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
