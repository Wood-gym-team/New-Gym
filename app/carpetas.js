// Carpetas para ordenar las rutinas (Francois 2026-12-30): cada persona les pone el nombre que quiera y guarda ahí las que
// quiera, también las que le armó la app. Una rutina está en una sola carpeta o en ninguna. Son solo para ordenar: no cambian
// los días, el plan ni dónde se entrena (eso son los lugares, en temporada.js).
// Se ven en Entrenamiento › Todas (viewInicio, en semana.js) y se arrastra hacia ellas en arrastrar.js.
// Se guardan en los ajustes de la cuenta, por clave y no en una lista, para que juntarAjustes conserve lo de dos aparatos:
// ajustes.datos.carpetas = { id: { n: nombre, o: posición } } y ajustes.datos.rutCarpeta = { rutina: carpeta }.
// Se carga ANTES que el código principal: sus nombres (S, RUT…) solo se usan dentro de las funciones.
const CAR_MAX = 30, CAR_ICO = '<svg class="car-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 18V6.5a1.5 1.5 0 0 1 1.5-1.5h4.2l2 2.3H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/></svg>';
const carpetas = () => Object.entries(S.carpetas || {}).filter(([, c]) => c?.n).map(([id, c]) => ({ id, n: String(c.n), o: c.o || 0 })).sort((a, b) => a.o - b.o || a.n.localeCompare(b.n, 'es'));
// la carpeta de una rutina; una que ya no existe es como no tener
const carDeRut = id => { const c = (S.rutCarpeta || {})[id]; return c && S.carpetas?.[c]?.n ? c : ''; };
const carRuts = c => RUT.filter(r => !interna(r) && r.id !== S.edNueva && carDeRut(r.id) === c);
function carGuardar(car, rut) {
  const sube = {}; if (car) sube.carpetas = S.carpetas = car; if (rut) sube.rutCarpeta = S.rutCarpeta = rut;
  enCola(() => DB.ajustes.guardar(sube));
}
function carPoner(ids, c) {
  const x = { ...(S.rutCarpeta || {}) }; ids.forEach(id => { if (c) x[id] = c; else delete x[id]; });
  carGuardar(null, x);
}
// Las rutinas de «Todas», por carpeta. fila(x, k) es la tarjeta de siempre; sin carpetas, la lista queda como estaba
function carListaHtml(filas) {
  const cs = carpetas(); if (!cs.length) return filas.join('');
  const de = c => filas.filter((t, k) => t && (interna(RUT[k]) ? '' : carDeRut(RUT[k].id)) === c).join('');
  const sueltas = filas.some((t, k) => t && RUT[k].id !== S.edNueva && (interna(RUT[k]) || !carDeRut(RUT[k].id)));
  return cs.map(c => { const rs = carRuts(c.id), ab = !!(S.carAb || {})[c.id];
    return `<section class="car${ab ? ' ab' : ''}" data-car="${c.id}"><div class="car-h"><button class="car-go" data-a="carVer" data-v="${c.id}" aria-expanded="${ab}">${CAR_ICO}<span><b>${esc(c.n)}</b><span class="small muted">${rs.length ? plural(rs.length, 'rutina', 'rutinas') : 'Vacía'}${rs.some(r => enCurso(RUT.indexOf(r))) ? '<span class="rut-tag ok">En curso</span>' : ''}</span></span><span class="fold-chev${ab ? ' open' : ''}" aria-hidden="true">›</span></button>
      <button class="rut-ed" data-a="carEditar" data-v="${c.id}" aria-label="Editar la carpeta ${esc(c.n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button></div>
      ${ab ? `<div class="car-in">${de(c.id)}<div class="car-mas"><button class="btn ghost" data-a="carEditar" data-v="${c.id}">Elegir rutinas</button><button class="btn ghost" data-a="rutNew" data-v="${c.id}">+ Crear rutina</button></div></div>` : ''}</section>`; }).join('')
    + (sueltas ? `<section class="car" data-car=""><span class="eyebrow car-sin">Sin carpeta</span>${de('')}</section>` : '');
}
// Una lista para elegir rutina, con el nombre de cada carpeta como título
function carGrupos(xs, item) {
  const gs = [...carpetas(), { id: '', n: 'Sin carpeta' }].map(c => [c.n, xs.filter(x => carDeRut(x.id) === c.id)]).filter(([, l]) => l.length);
  return gs.some(([n]) => n !== 'Sin carpeta') ? gs.map(([n, l]) => `<span class="eyebrow emp-dia">${esc(n)}</span>${l.map(item).join('')}`).join('') : xs.map(item).join('');
}
// En qué carpeta está una rutina, para cambiarla: va al abrir su tarjeta y en Editar rutina.
// Las carpetas son opcionales (Francois 2026-12-30): quien no tiene ninguna no ve este botón
const carBtn = r => { if (!carpetas().length) return ''; const c = carDeRut(r.id); return `<button class="lug-b rut-lug" data-a="carElegir" data-v="${r.id}" aria-haspopup="dialog" aria-label="Carpeta de ${esc(r.name)}: ${c ? esc(S.carpetas[c].n) : 'ninguna'}. Cambiar">${CAR_ICO}<b>${c ? esc(S.carpetas[c].n) : 'Sin carpeta'}</b><span class="fold-chev" aria-hidden="true">›</span></button>`; };
const carFila = (a, v, on, n, sub, ico = '') => `<div class="lug-f${on ? ' on' : ''}"><button class="lug-e" data-a="${a}" data-v="${v}" aria-pressed="${on}">${ico}<span><b>${n}</b>${sub ? `<small>${sub}</small>` : ''}</span>${on ? '<span class="lug-ok" aria-hidden="true">✓</span>' : ''}</button></div>`;
function carElegirSheet() {
  const r = RUT.find(x => x.id === S.carDe), va = carDeRut(r.id);
  return `<div class="sheet-bg" data-a="carElegirNo"><div class="sheet car-sheet" data-a="noop" role="dialog" aria-label="Elegir carpeta">
    <span class="eyebrow">${esc(r.name)}</span><h2>¿En qué carpeta va?</h2>
    <div>${carpetas().map(c => carFila('carPon', c.id, c.id === va, esc(c.n), '', CAR_ICO)).join('')}${carFila('carPon', '', !va, 'Sin carpeta', '')}</div>
    <button class="btn ghost block" data-a="carNueva" data-v="${r.id}">+ Nueva carpeta</button>
  </div></div>`;
}
// Crear o editar una carpeta: nombre, qué rutinas van y, si hay varias, en qué lugar de la lista
function carSheet() {
  const f = S.carF, rs = RUT.filter(r => !interna(r) && (r.id !== S.edNueva || f.r.includes(r.id))), n = carpetas().length;
  return `<div class="sheet-bg" data-a="carCerrar"><div class="sheet car-sheet" data-a="noop" role="dialog" aria-label="${f.id ? 'Editar carpeta' : 'Nueva carpeta'}">
    <h2>${f.id ? 'Editar carpeta' : 'Nueva carpeta'}</h2>
    <div><label class="small muted" for="carNom">Nombre</label>
    <input id="carNom" class="txt" data-in="carNom" maxlength="${CAR_MAX}" value="${esc(f.n)}" autocomplete="off"${f.mal ? ' aria-invalid="true" aria-describedby="carMal"' : ''}>
    ${f.mal ? `<p id="carMal" class="small car-mal" role="alert">${f.mal}</p>` : ''}</div>
    ${rs.length ? `<div><span class="small muted">Toca las rutinas que van aquí</span>${rs.map(r => { const on = f.r.includes(r.id), c = carDeRut(r.id); return carFila('carMarca', r.id, on, esc(r.name), c && c !== f.id ? `${on ? 'Sale de' : 'Está en'} «${esc(S.carpetas[c].n)}»` : ''); }).join('')}</div>` : ''}
    ${f.id && n > 1 ? `<div class="stepper"><span class="lab">Lugar en la lista</span><div class="ctl"><button data-a="carPos" data-v="-1" aria-label="Más arriba">−</button><span class="v">${f.pos + 1} de ${n}</span><button data-a="carPos" data-v="1" aria-label="Más abajo">+</button></div></div>` : ''}
    <button class="btn primary block" data-a="carListo">${f.id ? 'Guardar' : 'Crear carpeta'}</button>
    ${f.id ? '<button class="btn danger block" data-a="carQuitar">Eliminar carpeta</button><p class="small muted">Sus rutinas no se borran.</p>' : ''}
  </div></div>`;
}

// Las carpetas están en «Todas». Espera a que se cierre la ventana: en el iPhone, cerrarla devuelve la página a donde estaba
function carIr() { S.semDia = 7; S.rutVer = null; setTimeout(() => document.getElementById('rutTodas')?.scrollIntoView({ block: 'start' }), 120); }
const CAR_ACC = {
  carVer(v) { S.carAb = { ...(S.carAb || {}), [v]: !(S.carAb || {})[v] }; S.rutVer = null; },
  // el ícono de carpeta, junto a «+ Crear rutina» (Francois 2026-12-30): lleva a tus carpetas o, si no hay, a crear la primera
  carAbrir() { if (carpetas().length) carIr(); else { CAR_ACC.carNueva(); S.carF.ir = true; } },
  // v: la rutina con que parte (desde «¿En qué carpeta va?»)
  carNueva(v) { S.carDe = null; S.carF = { id: null, n: '', r: v ? [v] : [], pos: 0, mal: '' }; S.enfocar = '#carNom'; },
  carEditar(v) { if (S.carpetas?.[v]) S.carF = { id: v, n: S.carpetas[v].n, r: carRuts(v).map(r => r.id), pos: carpetas().findIndex(c => c.id === v), mal: '' }; },
  carCerrar() { S.carF = null; },
  carMarca(id) { const f = S.carF; if (f) f.r = f.r.includes(id) ? f.r.filter(x => x !== id) : [...f.r, id]; },
  carPos(v) { const f = S.carF; if (f) f.pos = Math.max(0, Math.min(carpetas().length - 1, f.pos + +v)); },
  carListo() {
    const f = S.carF; if (!f) return; const n = f.n.replace(/\s+/g, ' ').trim().slice(0, CAR_MAX), cs = carpetas();
    f.mal = !n ? 'Ponle un nombre' : cs.some(c => c.id !== f.id && c.n.toLowerCase() === n.toLowerCase()) ? 'Ya tienes una carpeta con ese nombre' : '';
    if (f.mal) { S.enfocar = '#carNom'; return; }
    const id = f.id && S.carpetas?.[f.id] ? f.id : nuevoId(), otras = cs.filter(c => c.id !== id);
    otras.splice(f.id ? f.pos : otras.length, 0, { id, n });
    // solo cambian las que se marcaron o desmarcaron
    const x = { ...(S.rutCarpeta || {}) }; RUT.forEach(r => { if (interna(r)) return; if (f.r.includes(r.id)) x[r.id] = id; else if (x[r.id] === id && r.id !== S.edNueva) delete x[r.id]; });
    carGuardar(Object.fromEntries(otras.map((c, o) => [c.id, { n: c.n, o }])), x);
    S.carF = null; S.carAb = { ...(S.carAb || {}), [id]: true };
    if (f.ir) carIr();
    if (!f.id) avisoBreve(`Carpeta «${n}» creada`);
  },
  // las rutinas quedan sin carpeta y nada más: por eso se hace de una, con «Deshacer»
  carQuitar() {
    const f = S.carF, c = S.carpetas?.[f?.id]; S.carF = null; if (!c) return;
    const id = f.id, eran = Object.entries(S.rutCarpeta || {}).filter(([, k]) => k === id).map(([r]) => r), x = { ...S.carpetas }, y = { ...(S.rutCarpeta || {}) };
    delete x[id]; eran.forEach(r => delete y[r]); carGuardar(x, y);
    avisoBreve(`Se eliminó la carpeta «${c.n}»`, () => { carGuardar({ ...(S.carpetas || {}), [id]: c }, { ...(S.rutCarpeta || {}), ...Object.fromEntries(eran.map(r => [r, id])) }); render(); });
  },
  carElegir(id) { S.carDe = id; },
  carElegirNo() { S.carDe = null; },
  carPon(c) { const id = S.carDe; S.carDe = null; if (!id || carDeRut(id) === c) return; carPoner([id], c); avisoBreve(c ? `Guardada en «${S.carpetas[c].n}»` : 'Ya no está en una carpeta'); },
};
