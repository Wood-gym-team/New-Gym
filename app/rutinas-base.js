// Crear rutina: elegir cómo (crearSheet), armar un plan a la medida (con armar-rutina.js) y los planes listos (BASE_RUT).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en BASE_ACC.
// «Según mi objetivo» arma UN entrenamiento, el del día que se está mirando (Francois 2026-12-30); la semana entera es del plan
// (temporada.js). Lo arma app/armar-rutina.js con `clase`. Las rutinas base de Italo (2026-12-05) quedan como listas, de a una.
const ARM_CLASES = [['completo', 'Cuerpo completo'], ['torso', 'Torso'], ['pierna', 'Pierna'], ['empuje', 'Empuje'], ['tiron', 'Tirón']];
// músculos que se pintan en cada una, el recorte del muñeco y las zonas que tiene sentido priorizar
const ARM_FIG = {
  completo: { m: ['pecho', 'front', 'lat', 'bi', 'abs', 'cuad', 'pant'], v: 'frente', z: ['Pecho', 'Espalda', 'Pierna', 'Hombros', 'Brazos', 'Abdomen'] },
  torso: { m: ['pecho', 'front', 'lat', 'bi'], v: '137,30,542,540', z: ['Pecho', 'Espalda', 'Hombros', 'Brazos'] },
  pierna: { m: ['cuad', 'glu', 'isq', 'pant'], v: '262,470,296,610', z: [] },
  empuje: { m: ['pecho', 'front', 'lat', 'tri'], v: '137,30,542,540', z: ['Pecho', 'Hombros', 'Brazos'] },
  tiron: { m: ['espalda', 'post', 'bi', 'trap'], v: '747,30,541,540', z: ['Espalda', 'Hombros', 'Brazos'] },
};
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
function baseArmado(foco = S.base.foco) {
  const B = S.base, n = ARM_CLASES.find(c => c[0] === B.clase)[1];
  const vez = RUT.filter(r => !interna(r) && r.slots.length && r.name.startsWith(n)).length; // la segunda de «Torso» trae otros ejercicios
  return window.ArmarRutina.armar({ clase: B.clase, vez, minutos: B.min, objetivo: B.obj, foco, ...armarRitmo() }, { EX: filCatalogo(), META });
}
// Las listas, cada una por separado: los planes de BASE_RUT repiten «Pierna»
const baseListas = () => BASE_RUT.flatMap(p => p.rutinas).filter((r, i, xs) => xs.findIndex(x => x.n === r.n) === i);
const baseBoton = () => S.base.dia == null ? 'Guardar en mis rutinas' : `Guardar para el ${SEM_L[S.base.dia].toLowerCase()}`;
const baseMeta = r => `<span class="rut-meta small muted"><span>${r.slots.length} ejercicio${r.slots.length === 1 ? '' : 's'}</span><span>${r.slots.reduce((a, d) => a + d.sets, 0)} series · ~${minsArmado(r)} min</span></span>`;
const baseEjercicios = r => `<ol class="rut-exs arm-exs">${r.slots.map(d => `<li><span>${esc((EX[d.alts[0]] || {}).n || d.alts[0])}</span><span class="small muted nw">${dosisTxt(d)}</span>${d.alts.length > 1 ? `<span class="arm-alts small muted">Sustitutos: ${d.alts.slice(1).map(x => esc((EX[x] || {}).n || x)).join(' · ')}</span>` : ''}</li>`).join('')}</ol>`;
// el nombre se elige antes de guardarla (Francois 2026-12-30); vacío, queda el de la app
const baseNombre = r => `<div class="nom-arm"><label class="small muted" for="baseNom">Nombre de la rutina</label>${nomCampo('baseNom', 'baseNom', S.base.nom ?? r.n, r.n)}</div>`;
function crearSheet() {
  return `<div class="sheet-bg" data-a="crearCerrar"><div class="sheet crear-sheet" data-a="noop">
    <span class="eyebrow">Crear rutina</span><h2>¿Cómo la armas?</h2>
    <div class="crear-ops">
      <button class="crear-op" data-a="crearManual"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg><b>Personalizada</b><span class="small muted">Eliges cada ejercicio</span></button>
      <button class="crear-op" data-a="crearObjetivo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/></svg><b>Según mi objetivo</b><span class="small muted">Qué entrenar, tiempo y equipo</span></button>
    </div>
  </div></div>`;
}
function baseSheet() {
  const B = S.base, r = !B.listos && B.preview ? baseArmado().rutinas[0] : null, fig = ARM_FIG[B.clase];
  const seg = (act, cur, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${cur === v ? 'on' : ''}" data-a="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  const figura = (a, v, n, on, ms, vista, no) => `<button class="exc-it${on ? ' on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${on}"${no ? ' disabled' : ''}><span class="exc-fig">${window.MUNECO.html(exzLv(ms), vista)}</span><span class="exc-n">${n}</span></button>`;
  const clases = `<div class="exc arm-foco arm-clases" role="group" aria-label="Qué quieres entrenar">${ARM_CLASES.map(([k, n]) => figura('baseClase', k, n, B.clase === k, ARM_FIG[k].m, ARM_FIG[k].v)).join('')}</div>`;
  const zonas = FOCO_GRUPOS.filter(g => fig.z.includes(g.n));
  const foco = `<div class="exc arm-foco" role="group" aria-label="Músculos que quieres priorizar">${zonas.map(g => { const on = B.foco.includes(g.n); return figura('baseFoco', g.n, g.n, on, g.m.includes('lat') ? [...g.m, 'front'] : g.m, g.v, !on && B.foco.length === 2); }).join('')}</div>`;
  const lista = (q, i) => `<div class="base-plan">
      <button class="base-go" data-a="baseVer" data-v="fijo${i}" aria-expanded="${B.ver === 'fijo' + i}">${rutFoco(q)}<span style="min-width:0"><b>${esc(q.n)}</b>${baseMeta(q)}</span><span class="base-fl" aria-hidden="true">›</span></button>
      ${B.ver === 'fijo' + i ? `<div class="rut-det">${baseEjercicios(q)}${baseNombre(q)}<button class="btn primary block" data-a="baseUsar" data-v="${i}">${baseBoton()}</button></div>` : ''}
    </div>`;
  return `<div class="sheet-bg" data-a="baseCerrar"><div class="sheet emp-sheet base-sheet" data-a="noop">
    <span class="eyebrow">Según mi objetivo${B.dia == null ? '' : ` · ${SEM_L[B.dia]}`}</span><h2>${B.listos ? 'Rutinas listas' : 'Arma tu entrenamiento'}</h2>
    ${B.listos ? `
      <p class="small muted arm-ayuda">Elige una para ver qué incluye antes de guardarla.</p>
      <div class="rut-list">${baseListas().map(lista).join('')}</div>
      <button class="btn ghost block" data-a="baseListos">Volver</button>` : `
    <p class="small muted arm-ayuda">Dinos qué quieres entrenar y te armamos un entrenamiento. Lo revisas antes de guardarlo.${conAyuda('peso') ? ' Si no sabes qué peso usar, te guiamos al abrir el ejercicio.' : ''}</p>
    <div class="arm">
      <div class="arm-q"><span class="eyebrow">¿Qué quieres entrenar?</span>${clases}</div>
      <div class="arm-q"><span class="eyebrow">¿Cuánto tiempo tienes?</span>${seg('baseMin', B.min, [30, 45, 60, 75].map(n => [n, n + ' min']))}</div>
      <div class="arm-q"><span class="eyebrow">¿Con qué entrenas?</span>${filEquipo()}<div class="fil-chips arm-banco">${filBanco()}</div></div>
      <div class="arm-q"><span class="eyebrow">¿Qué quieres lograr?</span>${seg('baseObj', B.obj, ARM_OBJ)}<p class="small muted arm-ayuda">${ARM_AYUDA[B.obj]}</p></div>
      ${zonas.length ? `<div class="arm-q"><span class="eyebrow">¿Qué quieres priorizar? (opcional)</span>${foco}
        <p class="small muted arm-ayuda">${B.foco.length === 2 ? 'Seleccionaste 2 zonas. Quita una para cambiarla.' : B.foco.length === 1 ? 'Puedes elegir una zona más.' : 'Elige hasta 2 zonas o déjalo equilibrado.'}</p>
      </div>` : ''}
    </div>
    <button class="btn ${r ? 'ghost' : 'primary'} block" data-a="basePrev" aria-expanded="${!!r}">${r ? 'Ocultar vista previa' : 'Ver mi entrenamiento'}</button>
    ${r ? `<div class="arm-res">
      ${r.slots.length ? `<div class="arm-sem">${rutFoco(r)}<span style="min-width:0"><b>${esc(r.n)}</b>${baseMeta(r)}</span></div>` : ''}
      ${r.slots.length < 3 ? `<div class="note warn"><b>${r.slots.length ? 'Alcanza para pocos ejercicios.' : 'No hay ejercicios para esto con tu equipo.'}</b><span>Elige otra parte del cuerpo o suma otro equipo.</span></div>` : ''}
      ${r.slots.length ? `${baseEjercicios(r)}
      <details class="small"><summary>Cómo leer la rutina</summary><p>3 × 8–12 significa 3 series de 8 a 12 repeticiones. Los sustitutos son por si un equipo está ocupado. Los minutos son estimados.</p></details>
      ${baseNombre(r)}<button class="btn primary block" data-a="baseUsar" data-v="armado">${baseBoton()}</button>` : ''}
    </div>` : ''}
    <button class="btn ghost block" data-a="baseListos">Prefiero una rutina lista</button>
    ${S.temporada ? '' : '<button class="btn ghost block" data-a="basePlan">Quiero planificar toda la semana</button>'}`}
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
  // un solo entrenamiento: queda en el día que se está mirando, igual que «Personalizada»
  crearObjetivo() {
    const d = S.crearVer === 'emp' || S.nuevaCar ? 7 : semVista(); S.crearVer = null;
    S.base = { ver: null, clase: 'completo', min: 60, obj: 'musculo', foco: [], dia: d < 7 ? d : null };
  },
  crearManual() {
    if (S.crearVer === 'emp') { S.crearVer = null; act('empNueva'); return true; } S.crearVer = null; RUT.push({ id: nuevoId(), name: 'Rutina nueva', last: null, slots: [] });
    // creada mirando un día: queda en ese día (al aceptarla)
    { const d = semVista(); S.edNuevaDia = d < 7 ? d : null; }
    S.edRut = RUT.length - 1; S.ed = null; S.edSheet = true; S.edNueva = RUT[S.edRut].id; if (S.nuevaCar) carPoner([S.edNueva], S.nuevaCar);
  },
  empNueva() {
    S.empVer = false; S.tab = 'hoy'; S.home = true; S.atrasLista = false; pagIr(0);
    RUT.push({ id: nuevoId(), name: 'Rutina nueva', last: null, slots: [] }); S.edRut = RUT.length - 1; S.ed = null; S.edSheet = true;
    S.empNueva = RUT[S.edRut].id; S.edNueva = S.empNueva; S.edNuevaDia = null;
  },
  baseCerrar() { S.base = null; },
  baseVer(v) { if (S.base) S.base.ver = S.base.ver === v ? null : v; if (S.base) delete S.base.nom; },
  baseListos() { if (S.base) { S.base.listos = !S.base.listos; S.base.ver = null; delete S.base.nom; } },
  basePrev() { if (S.base) { S.base.preview = !S.base.preview; S.base.ver = null; } },
  baseClase(v) { if (S.base && ARM_FIG[v]) { S.base.clase = v; delete S.base.nom; S.base.foco = S.base.foco.filter(z => ARM_FIG[v].z.includes(z)); S.base.ver = null; S.base.preview = false; } },
  basePlan() { S.base = null; act('tempAbrir'); return true; },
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
    const dia = S.base?.dia ?? null, r = v === 'armado' ? S.base && baseArmado().rutinas[0] : baseListas()[+v]; if (!r || !r.slots.length) return;
    const nom = nomLimpio(S.base?.nom), ids = guardarRutinas([nom ? { ...r, n: nom } : r]); if (dia != null) { semPoner(ids[0], dia); semGuardar(); S.semDia = dia; avisoBreve(`${RUT.find(x => x.id === ids[0]).name}: listo para el ${SEM_L[dia].toLowerCase()}`); } if (S.nuevaCar) { carPoner(ids, S.nuevaCar); S.carAb = { ...(S.carAb || {}), [S.nuevaCar]: true }; }
    if (dia == null) SEMANA_ACC.semVer(7); // sin día, se ve en la ventana «Todas»
    S.base = null; S.tab = 'hoy'; S.home = true; S.atrasLista = false; S.rutVer = RUT.findIndex(r => r.id === ids[0]); pagIr(0);
    setTimeout(() => { const el = [...document.querySelectorAll(`.rut-item[data-id="${ids[0]}"]`)].at(-1); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120);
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
