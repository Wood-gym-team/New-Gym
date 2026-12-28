// Editar rutina (edPagina, viewRutina), sus opciones A/B/C (edTiles) y «Ordena tus opciones» (altSheetHtml).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en EDITAR_ACC; lo que se arrastra está en arrastrar.js.
// Editar rutina: página propia con ‹ para volver (Italo 2026-12-21; antes una ventana encima de Entrenamiento).
// Sin la pantalla de atrás, sin vidrio y sin animaciones al abrir: en Android la ventana superpuesta parpadeaba
// y dejaba partes en blanco al arrastrar.
function edPagina() {
  const nueva = S.edNueva && RUT[S.edRut] && RUT[S.edRut].id === S.edNueva;
  return `<header class="top top-sesion ed-cab">
      <button class="top-atras" data-a="edClose" aria-label="Volver"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg></button>
      <div class="top-l"><h1>${nueva ? 'Nueva rutina' : 'Editar rutina'}</h1></div>
    </header>
    <section class="ed-pagina" data-pag="ed">${viewRutina()}</section>`;
}
// ---------- Ordena tus opciones (Italo 2026-12-10) ----------
// Arriba las opciones del slot, que se ordenan arrastrando por las tres líneas. Abajo el resto de los ejercicios,
// primero los que se parecen a la opción A. Uno de abajo se puede arrastrar hacia arriba (entra en esa posición y
// saca la última) o tocar para elegir cuál reemplaza. Tocar una de arriba ofrece con cuál cambiarla: si es otra
// opción, se intercambian; si no, la reemplaza.
const ASA = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M4 10h12M4 14h12"/></svg>';
function altOtros(d, sin) {
  const a = EX[d.alts[0]] || {}, p = a.p || [], cerca = CERCA[a.g]?.f || [], pt = x => (x.g === a.g ? 6 : cerca.includes(x.g) ? 3 : 0) + (x.p[0] === p[0] ? 2 : 0) + (x.pat === a.pat ? 2 : 0) + (x.p.some(m => p.includes(m)) || x.s.some(m => p.includes(m)) ? 1 : 0);
  return Object.entries(EX).filter(([id]) => !(sin || d.alts).includes(id))
    .sort((x, y) => pt(y[1]) - pt(x[1]) || x[1].n.localeCompare(y[1].n, 'es'));
}
// La lista de abajo parte con S.altN ejercicios y crece al bajar: dibujar los 300 de una vez demoraba la ventana (2026-12-24)
const ALT_TANDA = () => Math.max(24, Math.ceil(innerHeight / 35)); // en una pantalla muy alta, 24 no alcanzan para poder bajar
const altOtroFila = id => S.altElige ? altFila(id, null, 'altPone', `${id},${S.altElige.k}`)
  : altFila(id, null, 'altAbre', id, `id:${id}`, '', S.altAbre === id ? altDet(id, 'Agregar', 'altOtro', id) : '');
const altTanda = (d, de, a) => altOtros(d).slice(de, a).map(([id]) => altOtroFila(id)).join('');
document.addEventListener('scroll', ev => {
  const h = ev.target; if (!h.classList || !h.classList.contains('alt-sheet') || h.scrollTop + 2 * h.clientHeight < h.scrollHeight) return;
  const l = document.getElementById('altOtros'), d = DAY[S.ed]; if (!l || !d || S.altN >= Object.keys(EX).length) return;
  l.insertAdjacentHTML('beforeend', altTanda(d, S.altN, S.altN + ALT_TANDA())); S.altN += ALT_TANDA();
}, { capture: true, passive: true });
// Al tocar un ejercicio cambian solo las filas distintas: la lista no se mueve ni se vuelven a cargar sus fotos
const ALT_HOJA = '[data-a="altSheetClose"] > .alt-sheet';
function altFilas(r, nuevo) {
  const a = r.querySelector(ALT_HOJA), b = nuevo.querySelector(ALT_HOJA); if (!a || !b || r.querySelectorAll('.sheet-bg').length > 1 || nuevo.children.length > 1) return false;
  for (const l of ['#altMias', '#altOtros']) {
    const x = [...a.querySelector(l).children], y = [...b.querySelector(l).children];
    if (x.length !== y.length) a.querySelector(l).replaceChildren(...y); else y.forEach((f, i) => { if (!f.isEqualNode(x[i])) x[i].replaceWith(f); });
  }
  return true;
}
const altFila = (id, l, a, v, asa, extra, det, va = !!det) => `<div class="alt alt-f${va ? ' abierta' : ''}" data-a="${a}" data-v="${v}" role="button" tabindex="0" aria-expanded="${va}"${asa ? ` data-arr="${asa}"` : ''}>${l != null ? `<span class="alt-pic-l">${exFoto(id, 'alt-pic')}<span class="alt-l">${l}</span></span>` : `${exFoto(id, 'alt-pic')}`}<span style="min-width:0"><span class="name">${esc(EX[id].n)}</span><br><span class="sub">${EX[id].eq} · ${EX[id].p.map(m => MUS[m]).join(', ')}</span></span>${extra || ''}${asa ? `<span class="alt-asa" aria-label="Arrastrar">${ASA}</span>` : '<span></span>'}${det || ''}</div>`;
// Detalle compacto al tocar una fila: fotos, músculos, el consejo clave y el botón para cambiarla o agregarla.
function altDet(id, btn, a, v) {
  const e = EX[id], tip = (TEC[id] && (TEC[id].ojo[0] || TEC[id].como[0])) || '';
  return `<div class="alt-det">${IMG[id] ? `<div class="alt-det-fotos">${exMov(id)}</div>` : ''}
    <span class="sub">${e.p.map(m => MUS[m]).join(', ')}${e.s.length ? ` · también ${e.s.map(m => MUS[m]).join(', ')}` : ''}</span>
    ${tip ? `<span class="alt-det-tip">${esc(tip)}</span>` : ''}
    <button class="btn primary block" data-a="${a}" data-v="${v}">${btn}</button></div>`;
}
function altSheetHtml() {
  const d = DAY[S.ed], x = S.altElige;
  if (x) {
    // segundo paso: con qué cambiar una opción (x.k) o cuál opción reemplaza un ejercicio de abajo (x.id)
    if (x.id) return `<div class="sheet-bg" data-a="altEligeNo"><div class="sheet pick alt-sheet" data-a="noop">
      <span class="eyebrow">${esc(EX[x.id].n)}</span><h2>¿Cuál reemplaza?</h2>
      <div class="alts">${d.alts.map((id, k) => altFila(id, k + 1, 'altPone', `${x.id},${k}`)).join('')}
      ${d.alts.length < MAXALT ? `<button class="alt alt-nueva" data-a="altPone" data-v="${x.id},${d.alts.length}"><span class="letter">${d.alts.length + 1}</span><span>Agregar como otro reemplazo</span><span></span></button>` : ''}</div>
      <button class="btn ghost block" data-a="altEligeNo">Volver</button></div></div>`;
    const id = d.alts[x.k];
    return `<div class="sheet-bg" data-a="altEligeNo"><div class="sheet pick alt-sheet" data-a="noop">
      <span class="eyebrow">En vez de ${esc(EX[id].n)}</span><h2>Cambiar por…</h2>
      ${d.alts.length > 1 ? `<span class="eyebrow alt-sec">Tus opciones</span><div class="alts">${d.alts.map((o, k) => k === x.k ? '' : altFila(o, k + 1, 'altPone', `${o},${x.k}`)).join('')}</div>` : ''}
      <span class="eyebrow alt-sec">Otros ejercicios</span>
      <div class="alts" id="altOtros">${altTanda(d, 0, S.altN)}</div>
      <button class="btn ghost block" data-a="altEligeNo">Volver</button></div></div>`;
  }
  return `<div class="sheet-bg" data-a="altSheetClose"><div class="sheet pick alt-sheet" data-a="noop">
    <div class="alt-top">
      <div class="alt-cab"><span style="min-width:0"><span class="eyebrow">${esc(d.name)}</span><h2>Ordena tus opciones</h2></span><span class="alt-cab-b"><button class="btn ghost" data-a="altCancela">Cancelar</button><button class="btn primary" data-a="altSheetClose">Listo</button></span></div>
      <div class="alts" id="altMias">${d.alts.map((id, k) => altFila(id, k + 1, 'altAbre', `k:${k}`, `k:${k}`, '', S.altAbre === `k:${k}` ? altDet(id, 'Cambiar ejercicio', 'altToca', k) : '')).join('')}</div>
    </div>
    <span class="eyebrow alt-sec">Otros ejercicios</span>
    <div class="alts" id="altOtros">${altTanda(d, 0, S.altN)}</div>
  </div></div>`;
}
// Pone el ejercicio id en la posición k: si ya es opción, se intercambian; si no, reemplaza (o se agrega si k es nueva).
function altPoner(d, id, k) {
  const a = d.alts, j = a.indexOf(id);
  if (j >= 0) { [a[j], a[k]] = [a[k], a[j]]; return; }
  if (k < a.length) d.noSug = [...(d.noSug || []), a[k]];
  a[k] = id;
}
// Soltar al arrastrar: src 'k:2' (una opción) o 'id:press_banca' (uno de abajo); t = posición de llegada.
function altSoltar(d, src, t) {
  const a = d.alts;
  if (src.startsWith('k:')) { const k = +src.slice(2), [x] = a.splice(k, 1); a.splice(Math.min(t, a.length), 0, x); return; }
  const id = src.slice(3); if (a.includes(id)) return;
  a.splice(Math.min(t, a.length), 0, id);
  if (a.length > Math.max(3, MAXALT - 1)) d.noSug = [...(d.noSug || []), a.pop()];
}

// ---------- Sustitutos (Franco 2026-12-27) ----------
// Cada ejercicio está en una familia (data/sustitutos.json): misma articulación que manda, mismo músculo principal y posición
// parecida. Dentro de ella van por porcentaje de parecido con el principal (Franco 2026-12-28): 60 % el movimiento y 40 % los
// músculos. Los pesos son nuestros, no de un estudio; el criterio, los estudios y lo que no está probado: docs/sustitutos.md.
const FATIGA = { baja: 0, media: 1, alta: 2 }, CERCA = CATALOGO.CERCA;
const EQ_TIPO = { Barra: 'libre', Mancuernas: 'libre', Smith: 'guiado', 'Máquina': 'guiado', Polea: 'guiado', 'Sin máquina': 'cuerpo', 'Banda elástica': 'banda' };
// 0 el mismo; 1 del mismo tipo (la Smith también se parece a la barra); 2 otro; 3 banda, que cambia la resistencia en el recorrido
const eqDist = (a, b) => a === b ? 0 : a === 'Banda elástica' || b === 'Banda elástica' ? 3 : (EQ_TIPO[a] || a) === (EQ_TIPO[b] || b) || (a === 'Smith' && b === 'Barra') || (a === 'Barra' && b === 'Smith') ? 1 : 2;
const mueveCuerpo = e => e.eq === 'Sin máquina' || !!e.cuerpo;
// Qué cambia del movimiento y cuánto resta cada cosa, de 0 a 1. Los nombres también eligen la explicación y el estudio (porque.js).
function movCambia(a, b) {
  return [
    a.g !== b.g ? ['familia', 0.5] : a === b || (a.mej && a.mej === b.mej) ? null : ['variante', 0.3], // otro movimiento; el mismo con otro ángulo, agarre o postura; el mismo con otro equipo
    !a.lado !== !b.lado && ['lado', 0.1],                // a dos brazos o piernas, o a uno
    mueveCuerpo(a) !== mueveCuerpo(b) && ['cuerpo', 0.15], // se mueve el cuerpo, o se mueve la carga
    !a.seg !== !b.seg && ['segundos', 0.2],              // se aguanta, o se repite
    a.eq !== b.eq && ['equipo', [0, 0.03, 0.06, 0.12][eqDist(a.eq, b.eq)]],
  ].filter(Boolean);
}
// Cuánto del movimiento se conserva, de 0 a 1
const parecidoMov = (a, b) => Math.max(0, movCambia(a, b).reduce((q, [, r]) => q - r, 1));
// Qué músculos comparten: principal 1 y secundario 0,5, igual que en las series de la semana. x son los de a, y los de b.
function musCuenta(a, b) {
  const pesos = e => Object.fromEntries([...e.s.map(m => [m, 0.5]), ...e.p.map(m => [m, 1])]), x = pesos(a), y = pesos(b);
  let comun = 0, total = 0; const todos = [...new Set([...Object.keys(x), ...Object.keys(y)])];
  todos.forEach(m => { comun += Math.min(x[m] || 0, y[m] || 0); total += Math.max(x[m] || 0, y[m] || 0); });
  return { x, y, comun, total, liviano: (a.fac || 0) !== (b.fac || 0), comunes: todos.filter(m => x[m] && y[m]).sort((m, n) => x[n] - x[m]), soloA: todos.filter(m => !y[m]), soloB: todos.filter(m => !x[m]) };
}
// Cuánto coincide el estímulo, de 0 a 1. La carga muy liviana baja a la mitad.
function parecidoMus(a, b) { const c = musCuenta(a, b); return c.comun / c.total * (c.liviano ? 0.5 : 1); }
const parecido = (idA, idB) => { const a = EX[idA], b = EX[idB]; return Math.round(60 * parecidoMov(a, b) + 40 * parecidoMus(a, b)); };
const mismaMaquina = (a, b) => !!a.pu && a.pu === b.pu;
// Lo que se ve a la derecha de cada sustituto. Con la misma máquina lo dice, porque esa va al final aunque se parezca más.
const parecidoHtml = (idA, id) => `<span class="alt-par">${idA === id ? 'Principal' : `${parecido(idA, id)} %`}${idA !== id && mismaMaquina(EX[idA], EX[id]) ? '<small>misma máquina</small>' : ''}</span>`;
// Los n mejores de esas familias, de mayor a menor parecido. La misma máquina va solo si no alcanza con los demás: ocupada no sirve.
// Con el mismo porcentaje van antes los que no repiten equipo, los que cansan parecido y los más comunes.
function mejoresCambios(d, familias, n, fuera = []) {
  const a = EX[d.alts[0]]; if (!a) return [];
  const no = [...d.alts, ...(d.noSug || []), ...fuera], eqs = d.alts.map(x => EX[x] && EX[x].eq), res = [];
  const xs = Object.entries(EX).filter(([id, e]) => !no.includes(id) && familias.includes(e.g) && e.p[0] === a.p[0] && (!e.dif || a.dif))
    .map(([id, e]) => ({ id, eq: e.eq, c: (mismaMaquina(a, e) ? 1e6 : 0) - parecido(d.alts[0], id) * 1000 + familias.indexOf(e.g) * 100 + Math.abs(FATIGA[a.fat] - FATIGA[e.fat]) - (e.b ? 0.8 : 0) }));
  while (res.length < n && xs.length) {
    const pt = x => x.c + eqs.filter(q => q === x.eq).length * 3; let k = 0;
    xs.forEach((x, i) => { if (pt(x) < pt(xs[k])) k = i; });
    const [x] = xs.splice(k, 1); res.push(x.id); eqs.push(x.eq);
  }
  return res;
}
// Sustitutos de verdad: solo de la misma familia. Si no hay, no se rellena con otros (Italo 2026-11-30: hay que confirmarlos)
function sugAlts(d, n) {
  const a = EX[d.alts[0]], falta = n ?? Math.max(0, 3 - d.alts.length);
  return a && falta ? mejoresCambios(d, [a.g], falta) : [];
}
// Parecidos: sirven si no hay más, y siempre se dice qué cambia. Un sustituto que usa el mismo equipo ocupado no cuenta.
const sirvenOcupado = (d, ids) => { const a = EX[d.alts[0]]; return ids.filter(id => EX[id].eq !== a.eq && !(a.pu && EX[id].pu === a.pu)).length; };
function sugCerca(d, n) { const c = CERCA[(EX[d.alts[0]] || {}).g]; return c && n > 0 ? { ids: mejoresCambios(d, c.f, n), d: c.d } : { ids: [], d: '' }; }
// Las opciones del slot como se ven en Sesión (fotos A/B/C), más las sugeridas por confirmar.
// Qué es cada recuadro, en vez de las letras A, B y C (Franco 2026-12-27)
const ED_ROT = '<div class="ed-rot small muted"><span>Tu ejercicio</span><span>Si está ocupado</span></div>';
function edTiles(d, i) {
  const pic = id => `<span class="opt-pic">${IMG[id] ? `<img src="${IMG[id]}" alt="" draggable="false">` : `<span class="opt-n">${SHORT[id] || EX[id].n}</span>`}<span class="opt-info" role="button" tabindex="0" data-a="exInfo" data-v="${id}" aria-label="Técnica de ${EX[id].n}"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="6" r="1.4"/><circle cx="6" cy="6" r="1.4"/><circle cx="10" cy="6" r="1.4"/></svg></span></span>`;
  const mine = d.alts.map((id, k) => `<div class="opt" data-k="${id}">${pic(id)}<span class="opt-s">${EX[id].n}</span><span class="sug-act ${d.alts.length > 1 ? '' : 'uno'}">${d.alts.length > 1 ? `<button data-a="altQuitar" data-v="${i},${k}" aria-label="Quitar ${EX[id].n}">✕</button>` : ''}<button class="chg" data-a="altCambiar" data-v="${i},${k}" aria-label="Cambiar ${EX[id].n}">Cambiar</button></span></div>`);
  const sug = sugAlts(d).map(id => `<div class="opt sug">${pic(id)}<span class="opt-s">${EX[id].n}</span>
      <span class="sug-act"><button data-a="sugNo" data-v="${i},${id}" aria-label="Elegir otro en vez de ${EX[id].n}">Otro</button><button class="ok" data-a="sugOk" data-v="${i},${id}" aria-label="Agregar ${EX[id].n}">✓</button></span></div>`);
  const all = mine.concat(sug);
  return `${ED_ROT}<div class="opts ed-opts">${all.join('')}</div>`;
}
// Slot recién agregado, todavía sin ejercicios: A lleva "Agregar ejercicio"; B y C esperan a que elijas A
function slotVacioCard(hoy) {
  const accA = hoy ? 'data-a="hoyVacioA"' : 'data-a="pickOpen" data-v="new"', n = hoy ? (S.insAfter != null ? viewOrder().indexOf(S.insAfter) + 2 : DAY.length + 1) : DAY.length + 1;
  const quitar = hoy ? 'hoyVacioNo' : DAY.length ? 'slotVacioNo' : '';
  const hueco = a => `<div class="opt vacio${a ? ' a' : ''}"${a ? ` role="button" tabindex="0" ${accA}` : ''}><span class="opt-pic">${a ? '<span class="vacio-mas" aria-hidden="true">+</span>' : ''}</span><span class="opt-s">${a ? 'Agregar ejercicio' : hoy ? 'Opcional' : 'Te sugerimos uno'}</span></div>`;
  return `<section class="card ed vacio-card" id="slotVacio">
    <div class="ed-head"><span class="ed-title"><span class="num ed-n">${n}</span><span style="min-width:0"><b>Ejercicio nuevo</b><br><span class="small muted">Elige cuál vas a hacer</span></span></span>${quitar ? `<span class="ed-move"><button class="ed-more" data-a="${quitar}" aria-label="Quitar ejercicio nuevo">✕</button></span>` : ''}</div>
    ${ED_ROT}<div class="opts ed-opts">${hueco(true)}${hueco()}${hueco()}</div>
  </section>`;
}
const ED_NO = 'Ya registraste series de este ejercicio hoy. Bórralas en la sesión o termina el entrenamiento para eliminarlo.';
function viewRutina() {
  const slots = DAY.map((d, i) => {
    const open = S.ed === i;
    const head = `<div class="ed-head">
        <button class="ed-title" data-a="edOpen" data-v="${i}"><span class="num ed-n">${i+1}</span><span style="min-width:0"><b>${d.name}</b><br><span class="small muted">${d.sets} series × ${rangoTxt(d, d.alts[0], true)}</span></span></button>
        <span class="ed-move"><button class="ed-more" data-a="edMenu" data-v="${i}" aria-label="Más opciones de ${d.name}" aria-expanded="${S.slotMenu === i}"><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="6" r="1.4"/><circle cx="6" cy="6" r="1.4"/><circle cx="10" cy="6" r="1.4"/></svg></button>${S.slotMenu === i ? `<span class="ed-menu" role="menu">${S.edNo === i ? `<span class="ed-menu-no" role="status">${ED_NO}</span>` : `<button role="menuitem" class="bad" data-a="edDel" data-v="${i}">${S.edDelConf === i ? 'Sí, eliminar ejercicio' : 'Eliminar ejercicio'}</button>`}</span>` : ''}</span>
      </div>`;
    const tiles = edTiles(d, i);
    if (!open) return `<section class="card ed" data-ed="${i}" data-id="${d.id}">${head}${tiles}</section>`;
    const alts = altRows(d);
    const seg = (act, cur, opts) => `<div class="seg">${opts.map(([v,l]) => `<button class="${cur===v?'on':''}" data-a="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const step = (lab, act, val, de = '', n = 1) => `<div class="stepper"><span class="lab">${lab}</span><div class="ctl"><button data-a="${act}" data-v="${de}-${n}">−</button><span class="v">${val}</span><button data-a="${act}" data-v="${de}${n}">+</button></div></div>`;
    // reps, segundos o los dos, según lo que sean las alternativas (2026-12-26)
    const deReps = d.alts.some(a => !enSeg(a)), deSeg = d.alts.some(enSeg), sg = d.seg || SEG_BASE;
    return `<section class="card ed open" data-ed="${i}" data-id="${d.id}">${head}${tiles}
      <label class="small muted" for="edName">Nombre en la rutina</label>
      <input id="edName" class="txt" data-in="edName" value="${d.name.replace(/"/g,'&quot;')}">
      <div class="steppers ed3">${step('Series','edSets',d.sets)}${deReps ? step('Reps mín.','edLo',d.reps[0]) + step('Reps máx.','edHi',d.reps[1]) : ''}${deSeg ? `${deReps ? '<span></span>' : ''}${step('Seg. mín.', 'edSeg', sg[0], '0,', SEG_PASO)}${step('Seg. máx.', 'edSeg', sg[1], '1,', SEG_PASO)}` : ''}</div>
      <div class="ed-field"><span class="small muted">Prioridad (qué se recorta primero si falta tiempo)</span>${seg('edPrio', d.prio, [['alta','Alta'],['media','Media'],['baja','Baja']])}</div>
      <div class="ed-field"><span class="small muted">Tipo (define qué tan cerca del fallo ir)</span>${seg('edType', d.type, [['comp','Compuesto'],['iso','Aislado']])}</div>
      <div class="ed-field"><span class="small muted">Tu ejercicio y sus reemplazos, en orden</span><div class="alts">${alts}</div>
      ${d.alts.length < MAXALT ? `<button class="btn ghost block" data-a="pickOpen" data-v="alt">+ Agregar reemplazo</button>` : ''}</div>
      ${tag('armar tu rutina a tu manera, con plan B y C listos antes de llegar al gimnasio')}
      ${S.edNo === i ? `<div class="note warn" role="status">${ED_NO}</div>` : `<button class="btn danger block" data-a="edDel" data-v="${i}">${S.edDelConf === i ? 'Toca de nuevo para eliminarlo' : 'Eliminar ejercicio'}</button>`}
    </section>`;
  }).join('');
  return `
    <!-- sin la fila de días "Día 1 · Día 2 · + Nueva" (Italo 2026-12-02): se cambia de rutina y se crea una desde la lista de Sesión -->
    <label class="small muted" for="rutName">Nombre de la rutina</label>
    <input id="rutName" class="txt" data-in="rutName" value="${RUT[S.edRut].name.replace(/"/g,'&quot;')}">
    <p class="small muted">${DAY.length ? 'Los cambios se guardan solos.' : 'Rutina vacía. Agrega el primer ejercicio; después puedes cambiar el orden manteniendo apretado un ejercicio.'}</p>
    ${S.edMsg ? `<div class="note warn"><b>${S.edMsg}</b></div>` : ''}
    ${slots}
    ${S.slotVacio ? slotVacioCard() : `<button class="btn primary block" data-a="slotVacio">+ Agregar ${DAY.length ? 'ejercicio' : 'el primer ejercicio'}</button>`}
    <!-- Listo va abajo, donde queda el dedo al terminar, y lejos de Eliminar (Italo 2026-12-14) -->
    <button class="btn primary block ed-listo" data-a="edClose">Listo</button>
    ${S.edNueva && RUT[S.edRut] && RUT[S.edRut].id === S.edNueva ? (S.rutCancConf ? `<div class="note warn ed-quitar"><b>¿Seguro que quieres cancelar?</b> Se borra esta rutina nueva con lo que le agregaste.</div>
    <div class="btn-row"><button class="btn ghost" data-a="rutCancNo">Seguir creando</button><button class="btn danger" data-a="rutCancelar">Sí, cancelar</button></div>`
      : `<button class="btn ghost block ed-quitar" data-a="rutCancelar">Cancelar</button>`)
      : rutBorrable(S.edRut) ? (S.rutDelNo ? `<div class="note warn" role="status">Esta rutina tiene un entrenamiento en curso. Termínalo antes de eliminarla.</div>` : S.rutDelConf ? `<div class="note warn"><b>¿Eliminar "${esc(RUT[S.edRut].name)}"?</b> Se borra la rutina con sus ejercicios. Tus sesiones anteriores se mantienen.</div>
    <div class="btn-row"><button class="btn ghost" data-a="rutDelNo">Cancelar</button><button class="btn danger" data-a="rutDel">Sí, eliminar</button></div>`
      : `<button class="btn danger block ed-quitar" data-a="rutDel">Eliminar rutina</button>`) : ''}
`;
}

// arrastre en Editar rutina (los gestos están en arrastrar.js; render() lo mira para no redibujar mientras se arrastra)
const ea = { modo: null, timer: null, activo: false, pendiente: false, el: null, els: [], tops: [], altos: [], rects: [], k: 0, t: 0, si: 0, x0: 0, y0: 0, sy0: 0, xUlt: 0, yUlt: 0, raf: 0 };

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const EDITAR_ACC = {
  rutEdit(v) { S.edRut = +v; S.ed = null; S.pick = null; S.edSheet = true; },
  edClose() {
    S.edSheet = false; S.ed = null; S.edMsg = null; S.slotVacio = false;
    // rutina recién creada que se cierra sin ejercicios (Listo, ✕ o atrás): no se guarda (Italo 2026-12-14)
    if (S.edNueva) { const k = RUT.findIndex(r => r.id === S.edNueva); S.edNueva = null;
      if (k >= 0 && !RUT[k].slots.length) { S.empNueva = null; quitarRutina(k); return; }
      if (k >= 0 && S.edNuevaDia != null) { semPoner(RUT[k].id, S.edNuevaDia); semGuardar(); } S.edNuevaDia = null; }
    // rutina creada desde "Empezar entrenamiento": al cerrar Editar se entra a la sesión si ya tiene ejercicios
    if (S.empNueva) { const k = RUT.findIndex(r => r.id === S.empNueva); S.empNueva = null;
      if (k >= 0 && RUT[k].slots.length) { guardarTodo(); act('empGo', k); return true; } }
  },
  edOpen(v) { S.edMsg = null; S.edAncla = DAY[+v] && DAY[+v].id; S.ed = S.ed === +v ? null : +v; S.pick = null; },
  edMenu(v) { S.slotMenu = S.slotMenu === +v ? null : +v; S.edDelConf = null; },
  edDel(v) {
    // con un entrenamiento en curso se puede eliminar un slot que todavía no tiene series de hoy (Italo 2026-12-14);
    // el aviso sale ahí mismo, no arriba de la ventana, donde no se veía y parecía que la app se pegaba
    const j = +v, enSes = S.edRut === S.rut && S.logs.length;
    if (enSes && logsFor(j).length) { S.edNo = j; return; }
    if (S.edDelConf !== j) { S.edDelConf = j; return; }
    DAY.splice(j, 1); S.ed = null; S.edDelConf = null; S.slotMenu = null;
    if (enSes) sacarSlotDeSesion(j); else resetSession();
  },
  edSets(v) { const d = DAY[S.ed]; d.sets = Math.min(8, Math.max(1, d.sets + (+v))); resetSession(); },
  edLo(v) { const d = DAY[S.ed]; d.reps[0] = Math.max(1, Math.min(d.reps[1], d.reps[0] + (+v))); },
  edHi(v) { const d = DAY[S.ed]; d.reps[1] = Math.max(d.reps[0], Math.min(30, d.reps[1] + (+v))); },
  edPrio(v) { DAY[S.ed].prio = v; },
  edType(v) { DAY[S.ed].type = v; },
  // slot nuevo: primero aparece vacío con A/B/C; al elegir la A se sugieren B y C (Italo 2026-12-02)
  slotVacio() { S.slotVacio = true; S.ed = null; S.edAncla = null; S.scrollVacio = true; },
  slotVacioNo() { S.slotVacio = false; },
  sugOk(v) {
    const [i, id] = v.split(','), d = DAY[+i]; if (!d || !EX[id]) return;
    if (d.alts.length < MAXALT && !d.alts.includes(id)) d.alts.push(id); resetSession();
  },
  sugNo(v) {
    const [i, id] = v.split(','), d = DAY[+i]; if (!d || !EX[id]) return;
    // "Otro": abre la lista para que elijas tú; la sugerida se descarta solo si eliges otro
    S.sugPrevEd = S.ed; S.ed = +i; S.sugRep = id; S.pick = 'alt'; S.q = '';
  },
  altCambiar(v) { const [i, k] = v.split(',').map(Number); if (!DAY[i]) return; S.sugPrevEd = S.ed; S.ed = i; S.cambiarK = k; S.pick = 'alt'; S.q = ''; },
  altQuitar(v) { const [i, k] = v.split(',').map(Number), d = DAY[i]; if (!d || d.alts.length < 2) return;
    // con la rutina en curso, la opción de hoy sigue elegida aunque cambie de letra
    const sel = S.edRut === S.rut ? d.alts[altIdx(i)] : null, [x] = d.alts.splice(k, 1); d.noSug = [...(d.noSug || []), x];
    if (sel != null) S.alt[i] = Math.max(0, d.alts.indexOf(sel)); resetSession(); if (sel != null) S.draft = makeDraft(S.si); },
  altMove(v) { const [i, d] = v.split(',').map(Number); move(DAY[S.ed].alts, i, d); afterAltEdit(); },
  altDel(v) { const a = DAY[S.ed].alts; if (a.length > 1) { a.splice(+v, 1); afterAltEdit(); } },
  altSheet(v, si) { S.ed = si; S.altSheet = true; S.altN = ALT_TANDA(); S.altY = 0; S.altElige = null; S.altAbre = null; const d = DAY[si]; S.altCopia = d ? { alts: [...d.alts], noSug: [...(d.noSug || [])], alt: S.alt[si] } : null; },
  // Cancelar deja las opciones como estaban al abrir la hoja
  altCancela() { const d = DAY[S.ed], c = S.altCopia; if (d && c) { d.alts = [...c.alts]; d.noSug = [...c.noSug]; afterAltEdit(); S.alt[S.ed] = c.alt || 0; S.draft = makeDraft(S.si); } S.altSheet = false; S.altElige = null; S.altAbre = null; S.altCopia = null; },
  altAbre(v) { S.altAbre = S.altAbre === v ? null : v; },
  altSheetClose() { S.altSheet = false; S.altElige = null; S.altAbre = null; S.altCopia = null; },
  altToca(v) { S.altElige = { k: +v }; S.altAbre = null; },
  altOtro(v) { S.altElige = { id: v }; S.altAbre = null; },
  altEligeNo() { S.altElige = null; },
  altPone(v) { const i = v.lastIndexOf(','), id = v.slice(0, i), k = +v.slice(i + 1); const d = DAY[S.ed]; if (d && EX[id]) { altPoner(d, id, k); afterAltEdit(); } S.altElige = null; },
  rutDel() {
    const k = S.edRut; if (!rutBorrable(k)) return;
    if (k === S.rut && S.logs.length) { S.rutDelNo = true; return; }
    // primer toque pide confirmar; al borrar se cierra la ventana y vuelves a la lista de rutinas (Italo 2026-12-01)
    if (!S.rutDelConf) { S.rutDelConf = true; return; }
    S.rutDelConf = false;
    quitarRutina(k);
    S.edSheet = false; S.tab = 'hoy'; S.home = true; window.scrollTo(0, 0);
  },
  // la confirmación ya se limpió arriba
  rutDelNo() {},
  // Cancelar mientras se crea una rutina: pide confirmar y la borra como si no se hubiera creado (Italo 2026-12-14)
  rutCancelar() {
    if (!S.edNueva || !RUT[S.edRut] || RUT[S.edRut].id !== S.edNueva) return;
    // sin ejercicios no hay nada que perder: se cancela sin preguntar (Italo 2026-12-14)
    if (!S.rutCancConf && RUT[S.edRut].slots.length) { S.rutCancConf = true; return; }
    S.rutCancConf = false; S.edNueva = null; S.empNueva = null; S.slotVacio = false; S.rutDelConf = true; act('rutDel'); return true;
  },
  // la confirmación ya se limpió arriba
  rutCancNo() {},
};
