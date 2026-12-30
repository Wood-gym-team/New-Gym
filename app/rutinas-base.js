// Crear rutina: elegir cómo (crearSheet), armar un plan a la medida (con armar-rutina.js) y los planes listos (BASE_RUT).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en BASE_ACC.
// Rutinas base (Italo 2026-12-05): planes listos para quien parte. Tocar uno muestra sus rutinas; se copian y quedan como propias.
// Desde el 2026-12-09 (Italo) arriba se arma un plan a la medida con app/armar-rutina.js (la misma lógica podrá usarla la IA).
const ARM_OBJ = [['musculo', 'Ganar músculo'], ['fuerza', 'Ganar fuerza'], ['forma', 'Ponerse en forma']];
const ARM_AYUDA = {
  musculo: 'Repeticiones moderadas para ganar músculo.',
  fuerza: 'Menos repeticiones en ejercicios grandes y más descanso.',
  forma: 'Menos series y cargas que puedas mover con control.',
};
const minsArmado = r => rutMins(r.slots.map(d => ({ ...d, type: slotCardio(d) ? 'cardio' : EX[d.alts[0]].comp ? 'comp' : 'iso' })));
// El plan cabe en los minutos elegidos al ritmo real de la persona, el mismo con que se muestran sus minutos
function armarRitmo() {
  const ids = new Map(Object.entries(EX).map(([id, e]) => [e, id]));
  return { cambio: cambioMins(), costo: e => serMins({ type: e.comp ? 'comp' : 'iso', alts: [ids.get(e)] }, 3) / 3 };
}
function baseArmado() {
  const B = S.base;
  return window.ArmarRutina.armar({ dias: B.dias, minutos: B.min, objetivo: B.obj, foco: B.foco, ...armarRitmo() }, { EX: filCatalogo(), META });
}
function baseRutinas(p, clave) {
  const B = S.base;
  return p.rutinas.map((r, k) => {
    const id = `${clave}-${k}`, abierta = B.ver === id, series = r.slots.reduce((a, d) => a + d.sets, 0);
    return `<div class="base-plan">
      <button class="base-go" data-a="baseVer" data-v="${id}" aria-expanded="${abierta}">${rutFoco(r)}<span style="min-width:0"><b>${esc(r.n)}</b><span class="rut-meta small muted"><span>${r.slots.length} ejercicios</span><span>${series} series · ~${minsArmado(r)} min</span></span></span><span class="base-fl" aria-hidden="true">›</span></button>
      ${abierta ? `<div class="rut-det"><ol class="rut-exs arm-exs">${r.slots.map(d => `<li><span>${esc((EX[d.alts[0]] || {}).n || d.alts[0])}</span><span class="small muted nw">${dosisTxt(d)}</span>${d.alts.length > 1 ? `<span class="arm-alts small muted">Alternativas: ${d.alts.slice(1).map(x => esc((EX[x] || {}).n || x)).join(' · ')}</span>` : ''}</li>`).join('')}</ol></div>` : ''}
    </div>`;
  }).join('');
}
function crearSheet() {
  return `<div class="sheet-bg" data-a="crearCerrar"><div class="sheet crear-sheet" data-a="noop">
    <span class="eyebrow">Crear rutina</span><h2>¿Cómo la armas?</h2>
    <div class="crear-ops">
      <button class="crear-op" data-a="crearManual"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg><b>Personalizada</b><span class="small muted">Eliges cada ejercicio</span></button>
      <button class="crear-op" data-a="crearObjetivo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/></svg><b>Según mi objetivo</b><span class="small muted">Días, tiempo y meta</span></button>
    </div>
  </div></div>`;
}
function baseSheet() {
  const B = S.base, p = !B.listos && B.preview ? baseArmado() : null;
  const seg = (act, cur, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${cur === v ? 'on' : ''}" data-a="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  const lv = g => { const o = {}; g.m.forEach(m => o[m] = { v: 1 }); if (g.m.includes('lat')) o.front = { v: 1 }; return o; };
  const foco = `<div class="exc arm-foco" role="group" aria-label="Músculos que quieres priorizar">${FOCO_GRUPOS.map(g => { const on = B.foco.includes(g.n); return `<button class="exc-it${on ? ' on' : ''}" data-a="baseFoco" data-v="${g.n}" aria-pressed="${on}" ${!on && B.foco.length === 2 ? 'disabled' : ''}><span class="exc-fig">${window.MUNECO.html(lv(g), g.v)}</span><span class="exc-n">${g.n}</span></button>`; }).join('')}</div>`;
  const todas = { slots: p ? p.rutinas.flatMap(r => r.slots) : [] };
  const total = todas.slots.reduce((a, d) => a + d.sets, 0);
  const zonas = { Pecho: ['pecho'], Espalda: ['espalda'], Pierna: ['cuad', 'glu', 'isq', 'pant'], Hombros: ['lat', 'post', 'front'], Brazos: ['bi', 'tri'], Abdomen: ['abs'] };
  const base = p && B.foco.length ? window.ArmarRutina.armar({ dias: B.dias, minutos: B.min, objetivo: B.obj, foco: [], ...armarRitmo() }, { EX: filCatalogo(), META }) : null;
  const prioridad = base ? B.foco.map(z => {
    const diferencia = (zonas[z] || []).reduce((sum, m) => sum + (p.semana[m] || 0) - (base.semana[m] || 0), 0);
    return diferencia > 0 ? `${z}: más trabajo que en el plan equilibrado.` : `${z}: no aumentó el trabajo con esta combinación de días y tiempo.`;
  }).join(' ') : 'Plan equilibrado, sin una zona prioritaria.';
  const plan = (q, i) => `<div class="base-plan">
      <button class="base-go" data-a="baseVer" data-v="fijo${i}" aria-expanded="${B.ver === 'fijo' + i}">${rutFoco({ slots: q.rutinas.flatMap(r => r.slots) })}<span style="min-width:0"><b>${esc(q.n)}</b><span class="rut-meta small muted"><span>${q.rutinas.length === 1 ? '1 rutina' : `${q.rutinas.length} rutinas`}</span><span>${esc(q.veces)}</span></span></span><span class="base-fl" aria-hidden="true">›</span></button>
      ${B.ver === 'fijo' + i ? `<div class="rut-det">${q.rutinas.map(r => `${q.rutinas.length > 1 ? `<span class="eyebrow">${esc(r.n)}</span>` : ''}
        <ol class="rut-exs">${r.slots.map(d => `<li><span>${esc((EX[d.alts[0]] || {}).n || d.alts[0])}</span><span class="small muted nw">${dosisTxt(d)}</span></li>`).join('')}</ol>`).join('')}
        <button class="btn primary block" data-a="baseUsar" data-v="${i}">${q.rutinas.length === 1 ? 'Agregar a mis rutinas' : `Agregar las ${q.rutinas.length} a mis rutinas`}</button>
      </div>` : ''}
    </div>`;
  return `<div class="sheet-bg" data-a="baseCerrar"><div class="sheet emp-sheet base-sheet" data-a="noop">
    <span class="eyebrow">Según mi objetivo</span><h2>${B.listos ? 'Rutinas listas' : 'Arma tus rutinas'}</h2>
    ${B.listos ? `
      <p class="small muted arm-ayuda">Elige una opción para ver qué incluye antes de guardarla.</p>
      <div class="rut-list">${BASE_RUT.map(plan).join('')}</div>
      <button class="btn ghost block" data-a="baseListos">Volver</button>` : `
    <p class="small muted arm-ayuda">Cuéntanos cómo quieres entrenar y revisa las rutinas antes de guardarlas.${conAyuda('peso') ? ' Si no sabes qué peso usar, te guiamos al abrir el ejercicio.' : ''}</p>
    <div class="arm">
      <div class="arm-q"><span class="eyebrow">¿Cuántos días por semana?</span>${seg('baseDias', B.dias, [2, 3, 4, 5, 6].map(n => [n, n]))}</div>
      <div class="arm-q"><span class="eyebrow">¿Cuánto dura cada sesión?</span>${seg('baseMin', B.min, [45, 60, 75].map(n => [n, n + ' min']))}</div>
      <div class="arm-q"><span class="eyebrow">¿Con qué entrenas?</span>${filEquipo()}<div class="fil-chips arm-banco">${filBanco()}</div></div>
      <div class="arm-q"><span class="eyebrow">¿Qué quieres lograr?</span>${seg('baseObj', B.obj, ARM_OBJ)}<p class="small muted arm-ayuda">${ARM_AYUDA[B.obj]}</p></div>
      <div class="arm-q"><span class="eyebrow">¿Qué quieres priorizar? (opcional)</span>${foco}
        <p class="small muted arm-ayuda">${B.foco.length === 2 ? 'Seleccionaste 2 zonas. Quita una para cambiarla.' : B.foco.length === 1 ? 'Puedes elegir una zona más.' : 'Elige hasta 2 zonas o déjalo equilibrado.'}</p>
      </div>
    </div>
    <button class="btn ${p ? 'ghost' : 'primary'} block" data-a="basePrev" aria-expanded="${!!p}">${p ? 'Ocultar vista previa' : 'Ver mis rutinas'}</button>
    ${p ? `<div class="arm-res">
      <div class="arm-sem">${rutFoco(todas)}<span style="min-width:0"><b>${esc(p.n)}</b><span class="rut-meta small muted"><span>${p.rutinas.length === 1 ? '1 rutina' : `${p.rutinas.length} rutinas`}</span><span>${total} series a la semana</span></span></span></div>
      <p class="small muted arm-ayuda">${esc(prioridad)} Toca una rutina para ver sus ejercicios; puedes hacerlas en el orden que prefieras.</p>
      ${p.rutinas.some(r => r.slots.length < 3) ? '<div class="note warn"><b>Alcanza para pocos ejercicios.</b><span>Elige menos días o suma otro equipo.</span></div>' : ''}
      <div class="rut-list">${baseRutinas(p, 'arm')}</div>
      <details class="small"><summary>Cómo leer las rutinas</summary><p>3 × 8–12 significa 3 series de 8 a 12 repeticiones. Hay hasta 2 alternativas según el ejercicio, por si un equipo está ocupado. Los minutos son estimados.</p></details>
      ${p.rutinas.every(r => r.slots.length) ? '<button class="btn primary block" data-a="baseUsar" data-v="armado">Guardar en mis rutinas</button>' : ''}
    </div>` : ''}
    <button class="btn ghost block" data-a="baseListos">Prefiero rutinas listas</button>`}
    <button class="btn ghost block" data-a="baseCerrar">Cerrar</button>
  </div></div>`;
}

// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const BASE_ACC = {
  // «+ Crear rutina» pregunta cómo: a mano o según el objetivo (Italo 2026-12-22: lo de «Rutinas guiadas» va aquí dentro)
  // v: la carpeta donde queda, si se crea desde una
  rutNew(v) { S.nuevaCar = v || null; S.crearVer = S.empVer ? 'emp' : 'sem'; S.empVer = false; S.semAgrega = null; },
  crearCerrar() { S.crearVer = null; },
  crearObjetivo() { S.crearVer = null; S.base = { ver: null, dias: 3, min: 60, obj: 'musculo', foco: [] }; },
  crearManual() {
    if (S.crearVer === 'emp') { S.crearVer = null; act('empNueva'); return true; } S.crearVer = null; RUT.push({ id: nuevoId(), name: 'Rutina nueva', last: null, slots: [] });
    // creada mirando un día: queda en ese día (al aceptarla)
    { const d = semVista(); S.edNuevaDia = d < 7 ? d : null; }
    S.edRut = RUT.length - 1; S.ed = null; S.edSheet = true; S.edNueva = RUT[S.edRut].id; if (S.nuevaCar) carPoner([S.edNueva], S.nuevaCar);
  },
  empNueva() {
    S.empVer = false; S.tab = 'hoy'; S.home = true; S.atrasLista = false; window.scrollTo(0, 0);
    RUT.push({ id: nuevoId(), name: 'Rutina nueva', last: null, slots: [] }); S.edRut = RUT.length - 1; S.ed = null; S.edSheet = true;
    S.empNueva = RUT[S.edRut].id; S.edNueva = S.empNueva; S.edNuevaDia = null;
  },
  baseCerrar() { S.base = null; },
  baseVer(v) { if (S.base) S.base.ver = S.base.ver === v ? null : v; },
  baseListos() { if (S.base) { S.base.listos = !S.base.listos; S.base.ver = null; } },
  basePrev() { if (S.base) { S.base.preview = !S.base.preview; S.base.ver = null; } },
  baseDias(v) { if (S.base) { S.base.dias = +v; S.base.ver = null; S.base.preview = false; } },
  baseMin(v) { if (S.base) { S.base.min = +v; S.base.ver = null; S.base.preview = false; } },
  baseObj(v) { if (S.base) { S.base.obj = v; S.base.ver = null; S.base.preview = false; } },
  baseFoco(v) {
    if (S.base) {
      // hasta 2 zonas; sin ninguna, equilibrado
      const f = S.base.foco, i = f.indexOf(v);
      if (i >= 0) f.splice(i, 1); else if (f.length < 2) f.push(v);
      S.base.ver = null; S.base.preview = false;
    }
  },
  baseUsar(v) {
    const p = v === 'armado' ? (S.base && baseArmado()) : BASE_RUT[+v]; if (!p) return;
    const ids = guardarRutinas(p.rutinas); if (S.nuevaCar) { carPoner(ids, S.nuevaCar); S.carAb = { ...(S.carAb || {}), [S.nuevaCar]: true }; S.semDia = 7; }
    S.base = null; S.tab = 'hoy'; S.home = true; S.atrasLista = false; S.rutVer = RUT.findIndex(r => r.id === ids[0]); window.scrollTo(0, 0);
    setTimeout(() => { const el = document.querySelector(`.rut-item[data-id="${ids[0]}"]`); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120);
  },
};
// Suma rutinas armadas a las de la persona, con un nombre que no se repita. Devuelve sus id.
function guardarRutinas(rutinas, plan) {
  const at = RUT.findIndex(interna), ins = at < 0 ? RUT.length : at, usados = RUT.map(r => r.name);
  const libre = n => { let m = n, i = 2; while (usados.includes(m)) m = `${n} ${i++}`; usados.push(m); return m; };
  // en un plan no quedan como copias («Cuerpo completo A 2», Francois 2026-12-29): si un nombre ya existe, todas dicen «· plan»
  let de = '', i = 1; while (plan && rutinas.some(r => usados.includes(r.n + de))) de = i++ > 1 ? ` · plan ${i - 1}` : ' · plan';
  const nuevas = rutinas.map(r => ({ id: nuevoId(), name: libre(r.n + de), last: null, slots: slotsDe(r) }));
  // la "Rutina 1" vacía con que parte una cuenta nueva se reemplaza
  const vacia = RUT.findIndex(r => !interna(r) && !r.slots.length && r.name === 'Rutina 1');
  RUT.splice(ins, 0, ...nuevas); if (at >= 0 && S.rut >= at) S.rut += nuevas.length;
  if (vacia >= 0 && RUT.filter(r => !interna(r)).length > nuevas.length && rutCanDel(vacia) && !enCurso(vacia)) {
    const id = RUT[vacia].id;
    enCola(() => DB.rutinas.borrar(id)); delete guardados[id]; RUT.splice(vacia, 1); if (S.rut > vacia) S.rut--;
  }
  return nuevas.map(r => r.id);
}
