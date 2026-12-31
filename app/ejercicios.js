// Ejercicios: zonas y músculos, la lista con búsqueda y filtros (filtros.js), la ficha (cómo se hace), la ficha completa
// (exAccSheet) y elegir uno para un slot (pickerHtml).
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Sus botones están al final, en EJERCICIOS_ACC.
// Carrusel por grupo muscular en Entrenamiento (Italo 2026-12-05): cada tarjeta muestra el muñeco recortado a su zona,
// con sus músculos en rojo. Van primero los grupos que más entrenaste en las últimas 4 semanas.
const EXC_GRUPOS = [
  { n: 'Pecho', m: ['pecho'], v: '175,150,470,330' },
  { n: 'Espalda', m: ['espalda', 'trap', 'lumbar'], v: '785,130,465,370' },
  { n: 'Pierna', m: ['cuad', 'isq', 'glu', 'adu', 'pant'], v: '215,470,390,610' },
  { n: 'Hombros', m: ['front', 'lat', 'post'], v: '160,130,500,300' },
  { n: 'Bíceps', m: ['bi', 'ante'], v: '137,200,542,360' },
  { n: 'Tríceps', m: ['tri'], v: '747,200,542,360' },
  { n: 'Abdomen', m: ['abs'], v: '270,250,280,280' },
];
// el foco de Armar rutina sigue con Brazos junto: así lo entiende ArmarRutina (ZONAS en armar-rutina.js)
const FOCO_GRUPOS = [...EXC_GRUPOS.filter(g => !['Bíceps', 'Tríceps'].includes(g.n)).slice(0, 4), { n: 'Brazos', m: ['bi', 'tri', 'ante'], v: '137,200,542,360' }, EXC_GRUPOS.find(g => g.n === 'Abdomen')];
const exFoto = (id, cls) => IMG[id] ? `<img class="${cls}" src="${IMG[id]}" alt="" loading="lazy">` : `<span class="${cls} sin-foto" aria-hidden="true"></span>`;
// Filtro por zonas (Italo y Franco 2026-12-11): arriba van 3 zonas genéricas y «Ver todos». Al tocar una zona se abre
// la hoja con sus músculos (tarjetas con el muñeco chico) y de ahí la lista de ejercicios. El tren superior se separa
// en Empuje y Tirón (Italo 2026-12-13) para que se entienda qué mueve cada músculo.
const EXZ_MUS = {
  'Pecho': { m: ['pecho'], v: '175,150,470,330' },
  'Hombros': { m: ['front', 'lat'], v: '160,130,500,300' },
  'Tríceps': { m: ['tri'], v: '747,200,542,360' },
  'Espalda': { m: ['espalda'], v: '785,130,465,370' },
  'Trapecio': { m: ['trap'], v: '820,100,400,260' },
  'Hombro posterior': { m: ['post'], v: '790,130,456,300' },
  'Bíceps': { m: ['bi'], v: '137,200,542,360' },
  'Antebrazo': { m: ['ante'], v: '137,330,542,300' },
  'Cuádriceps': { m: ['cuad'], v: '240,450,340,380' },
  'Glúteos': { m: ['glu'], v: '845,400,350,300' },
  'Isquiotibiales': { m: ['isq'], v: '845,500,350,350' },
  'Aductores': { m: ['adu'], v: '240,470,340,300' },
  'Pantorrillas': { m: ['pant'], v: '845,720,350,330' },
  'Abdomen': { m: ['abs'], v: '270,250,280,280', sinEnf: 'oblicuos' },
  // los oblicuos cuentan como abdomen (se filtra por el campo enfoque de data/ejercicios.json), pero el muñeco los pinta aparte (fig)
  'Oblicuos': { m: ['abs'], fig: ['obl'], v: '250,300,200,200', enf: 'oblicuos' },
  'Lumbar': { m: ['lumbar'], v: '850,330,340,250' },
};
const EXZ = [
  // el tren superior va separado en Empuje y Tirón (Italo 2026-12-13): de frente lo que empuja, de espalda lo que tira
  { n: 'Empuje', v: '137,30,542,540', secs: [['', ['Pecho', 'Hombros', 'Tríceps']]] },
  { n: 'Tirón', v: '747,30,541,540', secs: [['', ['Espalda', 'Trapecio', 'Hombro posterior', 'Bíceps', 'Antebrazo']]] },
  { n: 'Core', v: '137,30,542,540', secs: [['', ['Abdomen', 'Oblicuos', 'Lumbar']]] },
  { n: 'Tren inferior', v: '262,470,296,610', secs: [['', ['Cuádriceps', 'Glúteos', 'Isquiotibiales', 'Aductores', 'Pantorrillas']]] },
  { n: 'Cardio', cardio: true, secs: [] }, // no se busca por músculo: va directo a su lista (Francois 2026-12-29)
];
EXZ.forEach(z => { z.mus = z.secs.flatMap(([, ns]) => ns); z.m = [...new Set(z.mus.flatMap(n => EXZ_MUS[n].m))]; z.fig = [...new Set(z.mus.flatMap(n => EXZ_MUS[n].fig || EXZ_MUS[n].m))]; });
// obl va siempre explícito: así «Abdomen» pinta solo el centro y «Oblicuos» solo los costados
const exzLv = ms => { const o = { obl: { v: 0 } }; ms.forEach(m => o[m] = { v: 1 }); return o; };
const exzFig = (ms, v) => window.MUNECO.html(exzLv(ms), v);
const exzTodosIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>';
// ejercicios de una zona o de un músculo: los que lo trabajan como principal (y aparte, los que lo trabajan de secundario)
// g: { m, enf, sinEnf } de una zona o un músculo; enf deja solo los ejercicios con ese enfoque y sinEnf los saca
const exzIds = (g, sec) => Object.keys(EX).filter(id => {
  const e = EX[id], enf = e.enf || []; if (g.cardio) return !sec && !!e.cardio;
  if (g.enf && !enf.includes(g.enf)) return false; if (g.sinEnf && enf.includes(g.sinEnf)) return false;
  return sec ? !e.p.some(m => g.m.includes(m)) && e.s.some(m => g.m.includes(m)) : e.p.some(m => g.m.includes(m));
});
// fila de zonas: en Entrenamiento, arriba de la ventana de ejercicios y al elegir un ejercicio para un slot
// (Italo 2026-12-14), donde marca la zona elegida. a: prefijo de las acciones (ex = Entrenamiento, pk = elegir ejercicio)
function excFila(enHoja, a = 'ex', grupo = S.exGrupo) {
  const on = n => enHoja && (grupo || ((S[a + 'Mus'] || []).length ? '' : 'Todos')) === n ? ' on' : '';
  return `<div class="exc exz" role="list" aria-label="Ejercicios por zona">
    ${EXZ.map(z => `<button class="exc-it${on(z.n)}" role="listitem" data-a="${a}Zona" data-v="${z.n}" aria-pressed="${!!on(z.n)}"><span class="exc-fig">${z.cardio ? `<span class="exz-ico">${CARDIO_ICO}</span>` : exzFig(z.fig, z.v)}</span><span class="exc-n">${z.n}</span></button>`).join('')}
    <button class="exc-it exz-todos${on('Todos')}" role="listitem" data-a="${a}Todos" aria-pressed="${!!on('Todos')}"><span class="exc-fig"><span class="exz-ico">${exzTodosIco}</span></span><span class="exc-n">Ver todos</span></button>
  </div>`;
}
// fichas con los músculos de la zona elegida, bajo la fila de zonas; se pueden elegir varias (Francois 2026-12-28)
function exzChips(grupo, mus = [], a = 'ex') {
  const z = EXZ.find(x => x.n === grupo); if (!z?.mus.length) return '';
  const on = v => v ? mus.includes(v) : !mus.length;
  return `<div class="exz-chips" role="group" aria-label="Músculo">${[['Todo', ''], ...z.mus.map(n => [n, n])].map(([n, v]) => `<button class="exz-chip${on(v) ? ' on' : ''}" data-a="${a}Mus" data-v="${v}" aria-pressed="${on(v)}">${n}</button>`).join('')}</div>`;
}
// ejercicios de la zona o de los músculos elegidos, en orden alfabético: los que los trabajan como principal y,
// con músculos elegidos, aparte los que lo trabajan de apoyo. ok: los demás filtros (búsqueda, equipo, ya usados)
function exzOrden(grupo, mus, ok) {
  const z = EXZ.find(x => x.n === grupo), ms = (mus || []).map(m => EXZ_MUS[m]).filter(Boolean), g = ms.length ? ms : z ? [z] : null;
  const de = sec => [...new Set((ms.length || !sec ? g : []).flatMap(x => exzIds(x, sec)))], uno = g ? de(false) : Object.keys(EX);
  const orden = ids => ids.filter(ok).sort((a, b) => EX[a].n.localeCompare(EX[b].n, 'es'));
  return { prin: orden(uno), apoyo: ms.length ? orden(de(true).filter(id => !uno.includes(id))) : [] };
}
// hoja con los músculos de una zona (Italo 2026-12-11)
function exZonaSheet() {
  // «Ver todos» muestra todas las zonas con sus músculos en una sola hoja (Italo 2026-12-11)
  const todas = S.exZona === 'Todos', z = todas ? null : EXZ.find(x => x.n === S.exZona); if (!todas && !z) return '';
  const n = (todas ? Object.keys(EX) : exzIds(z)).filter(filOk).length; // con el equipo que ya tenía puesto
  const card = nm => { const g = EXZ_MUS[nm]; return `<button class="exz-card" data-a="exMus" data-v="${nm}"><span class="exz-circ">${exzFig(g.fig || g.m, g.v)}</span><span class="exz-cn">${nm}</span></button>`; };
  return `<div class="sheet-bg" data-a="exZonaCerrar"><div class="sheet pick exz-sheet" data-a="noop">
    <div class="ex-cab"><button class="ex-volver" data-a="exZonaCerrar"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg>Volver</button><span class="ex-cab-t">${todas ? 'Músculos' : z.n}</span></div>
    ${todas ? `<button class="exz-card exz-cardio" data-a="exMus" data-v="Cardio"><span class="exz-circ"><span class="exz-ico">${CARDIO_ICO}</span></span><span class="exz-cn">Cardio</span></button>` : ''}
    ${(todas ? EXZ.filter(x => !x.cardio) : [z]).map(zz => `${todas ? `<h3 class="exz-zona">${zz.n}</h3>` : ''}${zz.secs.map(([t, ns]) => `${t ? `<span class="eyebrow exz-sec">${t}</span>` : ''}<div class="exz-grid">${ns.map(card).join('')}</div>`).join('')}`).join('')}
    <button class="btn primary block exz-ver" data-a="exMus" data-v="">${n === 1 ? 'Ver el ejercicio' : n ? `Ver los ${n} ejercicios` : 'Ver ejercicios'}</button>
  </div></div>`;
}
function exCarrusel() {
  return `<div class="sec-t"><span class="eyebrow">Ejercicios</span></div>${excFila(false)}`;
}
// al abrir la ventana desde Entrenamiento, los muñecos suben desde donde estaban hasta arriba de la ventana
let EXC_FLIP = null;

function excFlip() {
  const antes = EXC_FLIP; EXC_FLIP = null; if (!antes) return;
  const hoja = document.querySelector('.ex-sheet'); if (!hoja || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  hoja.querySelectorAll('.exc-it').forEach((b, i) => {
    const a = antes[i]; if (!a) return; const d = b.getBoundingClientRect();
    b.animate([{ transform: `translate(${a.left - d.left}px, ${a.top - d.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
  });
  hoja.animate([{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(hoja).backgroundColor }], { duration: 300, easing: 'ease-out' });
  hoja.querySelectorAll('.ex-sheet-cuerpo').forEach(c => c.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 80, easing: 'ease-out', fill: 'backwards' }));
}
function exTodosItems() {
  const q = (S.exQ || '').trim();
  const ok = id => filOk(id) && (!q || exCoincide(EX[id], q));
  const fila = id => { const e = EX[id]; return `<button class="alt pk" data-a="exVer" data-v="${id}">${exFoto(id, 'pk-pic')}<span style="min-width:0"><span class="name">${esc(e.n)}</span><br><span class="sub">${e.eq} · ${queTrabaja(e)}</span></span><span></span></button>`; };
  // con un músculo elegido, abajo van los que lo trabajan de apoyo (si no, Lumbar o Trapecio quedaban casi vacíos)
  const { prin, apoyo } = exzOrden(S.exGrupo, S.exMus, ok);
  if (!prin.length && !apoyo.length) return filVacio();
  return prin.map(fila).join('') + (apoyo.length ? `<span class="eyebrow alt-sec">También lo trabajan</span>${apoyo.map(fila).join('')}` : '');
}

function exTodosSheet() {
  return `<div class="sheet-bg" data-a="exTodosCerrar"><div class="sheet pick ex-sheet" data-a="noop">
    <div class="ex-sheet-top">
      <div class="ex-cab"><button class="ex-volver" data-a="exTodosCerrar"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg>Volver</button><span class="ex-cab-t">Ejercicios</span></div>
      ${excFila(true)}
      ${exzChips(S.exGrupo, S.exMus)}</div>
    <div class="ex-sheet-cuerpo">
      <div class="ex-busca"><input class="txt" data-in="exQ" inputmode="search" placeholder="Busca un ejercicio" aria-label="Buscar un ejercicio" value="${esc(S.exQ || '')}">${filBoton()}</div>
      ${filPuestos()}
      <div class="alts pick-list" id="exLista">${exTodosItems()}</div>
    </div>
  </div></div>`;
}
function exAccSheet() {
  const id = S.exAcc, x = EX[id], d = { alts: [id] }, curso = enCurso(S.rut) && RUT[S.rut];
  const ruts = RUT.map((r, k) => [r, k]).filter(([r]) => !interna(r));
  // los sustitutos salen de la misma familia de movimiento; los parecidos, solo si hay pocos, como al cambiar uno en la sesión
  const sus = sugAlts(d, 3), cerca = sugCerca(d, 2 - sirvenOcupado(d, sus)), filas = ids => `<div class="alts">${ids.map(o => altFila(o, null, 'exVerSus', o, '', parecidoHtml(id, o))).join('')}</div>`;
  return `<div class="sheet-bg" data-a="exAccCerrar"><div class="sheet exi exa" data-a="noop">
    ${(S.exAccDe || []).length ? `<button class="exa-volver" data-a="exAccAtras"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg>Volver</button>` : ''}
    <div class="exa-tit"><span class="eyebrow">${x.eq}</span><h2>${esc(x.n)}</h2></div>
    ${IMG[id] ? `<div class="exi-pics">${exMov(id)}</div>` : ''}
    ${x.cardio ? '' : `<div class="exa-mus"><div class="exi-fig">${exFoco(x)}</div>${exiMus(x)}</div>`}
    ${(S.exAccDe || []).length ? porqueHtml(S.exAccDe.at(-1), id) : ''}
    ${curso ? `<button class="btn primary block" data-a="exAccHoy">Agregar a ${esc(RUT[S.rut].name)} (en curso)</button>` : ''}
    <button class="btn ${curso ? 'ghost' : 'primary'} block" data-a="exAccRut" aria-expanded="${!!S.exAccRut}">Agregar a una rutina</button>
    ${S.exAccRut ? `<div class="exa-ruts">${ruts.map(([r, k]) => `<button data-a="exAccRutGo" data-v="${k}">${esc(r.name)}</button>`).join('')}<button data-a="exAccNueva">+ Crear rutina nueva</button></div>` : ''}
    <button class="btn ghost block" data-a="empLibre" data-v="${id}">Entrenamiento rápido</button>
    ${x.cardio ? exiTecnica(id) : `<h3 class="exi-h">Ejercicios sustitutos</h3>
    ${sus.length ? `<p class="small muted cambia-dif">Hacen el mismo movimiento. Toca uno para ver qué cambia.</p>${filas(sus)}` : ''}
    ${cerca.ids.length ? `<span class="eyebrow alt-sec">Parecidos, no iguales</span><p class="small muted cambia-dif">${cerca.d}</p>${filas(cerca.ids)}` : ''}
    ${sus.length + cerca.ids.length ? '' : '<p class="small muted cambia-dif">Ningún otro ejercicio hace este mismo movimiento.</p>'}
    ${exiTecnica(id)}`}
  </div></div>`;
}

// Un cardio se reemplaza por otro cardio, y uno de fuerza por otro de fuerza: unos van en minutos y los otros en series
const pkMismo = e => S.pick === 'meta' ? !e.cardio : S.pick === 'new' || S.pick === 'today' || !DAY[S.ed] || slotCardio(DAY[S.ed]) === !!e.cardio;
const pkUsados = () => S.pick === 'meta' || S.pick === 'new' || S.pick === 'today' ? [] : (DAY[S.ed] || { alts: [] }).alts;
function pickerHtml() {
  const fresh = S.pick === 'meta' || S.pick === 'new' || S.pick === 'today';
  const used = pkUsados();
  const ref = fresh ? null : EX[DAY[S.ed].alts[0]];
  const q = (S.q || '').trim();
  const fila = id => { const e = EX[id]; return `<button class="alt pk" data-a="pickEx" data-v="${id}">${IMG[id] ? `<img class="pk-pic" src="${IMG[id]}" alt="" loading="lazy">` : '<span class="letter">+</span>'}<span style="min-width:0"><span class="name">${e.n}</span><br><span class="sub">${e.eq} · ${queTrabaja(e)}${e.s.length ? ` (+ ${e.s.map(m=>MUS[m].toLowerCase()).join(', ')})` : ''}</span></span>${ref ? parecidoHtml(DAY[S.ed].alts[0], id) : '<span></span>'}</button>`; };
  // con una zona elegida arriba (Italo 2026-12-14): la misma lista que el filtro de Entrenamiento, completa y en orden
  if (S.pkGrupo || (S.pkMus || []).length) {
    const { prin, apoyo } = exzOrden(S.pkGrupo, S.pkMus, id => !used.includes(id) && pkMismo(EX[id]) && filOk(id) && (!q || exCoincide(EX[id], q)));
    if (!prin.length && !apoyo.length) return filVacio();
    return prin.map(fila).join('') + (apoyo.length ? `<span class="eyebrow alt-sec">También lo trabajan</span>${apoyo.map(fila).join('')}` : '');
  }
  let list = Object.entries(EX).filter(([id, e]) => !used.includes(id) && pkMismo(e) && filOk(id) && (!q || exCoincide(e, q)));
  const par = {}; if (ref) { list.forEach(([id]) => { par[id] = ordenPar(DAY[S.ed].alts[0], id); }); list.sort((a, b) => par[a[0]] - par[b[0]]); }
  if (S.pick === 'meta') list.sort((a, b) => !!REC.st?.[b[0]] - !!REC.st?.[a[0]]); // primero los que ya hace
  // al agregar una opción, sin buscar nada, arriba van los que reemplazan mejor a la opción A (Italo 2026-12-10)
  let sug = '';
  if (ref && !q && S.cambiarK == null) {
    const ids = altOtros(DAY[S.ed]).slice(0, 3).map(([id]) => id);
    if (ids.length) sug = `<span class="eyebrow alt-sec">Sugeridos</span>${ids.map(id => `<button class="alt pk pk-sug" data-a="pickEx" data-v="${id}">${IMG[id] ? `<img class="pk-pic" src="${IMG[id]}" alt="" loading="lazy">` : '<span class="letter">+</span>'}<span style="min-width:0"><span class="name">${EX[id].n}</span><br><span class="sub">${EX[id].eq} · ${EX[id].p.map(m=>MUS[m]).join(', ')}</span></span>${parecidoHtml(DAY[S.ed].alts[0], id)}</button>`).join('')}${list.length > ids.length ? '<span class="eyebrow alt-sec">Todos</span>' : ''}`;
    list = list.filter(([id]) => !ids.includes(id));
  }
  return sug + list.slice(0, filHay() ? list.length : 12).map(([id]) => fila(id)).join('') || filVacio(); // con un filtro puesto salen todos
}

// muñeco con el enfoque del ejercicio, en su ficha (los 3 puntitos): principal entero, secundario a la mitad (Italo 2026-12-01).
// Va sobre un cuerpo gris: principal en rojo y secundarios en dorado apagado, para que mande el principal (Franco 2026-12-26)
function exFoco(e) {
  const lv = {}; e.s.forEach(m => lv[m] = { v: .5 }); e.p.forEach(m => lv[m] = { v: 1 });
  return `<span class="bf-fig">${window.MUNECO.html(lv, 'frente', true)}</span><span class="bf-fig">${window.MUNECO.html(lv, 'espalda', true)}</span>`;
}
// lo que comparten la ficha de la sesión (exInfoSheet) y la de la lista de ejercicios (exAccSheet)
// Cada músculo dice qué lo respalda (Franco 2026-12-28): si creció en un estudio, si solo se midió activo, o si falta el estudio.
// Al tocarlo se ve el dato y su fuente (data/evidencia-musculos.json y ciencia/).
const EVID_TXT = { crecio: 'Creció', activo: 'Se activó', sin: 'Sin estudio' };
const evidDe = (x, m) => CATALOGO.EVID[x.g]?.[m] || { n: 'sin', t: 'No encontramos un estudio que lo mida en este movimiento', f: [] };
function exiMus(x) {
  const fila = (m, sec) => { const v = evidDe(x, m); return `<details class="ev-m"><summary><i class="${sec ? 'sec' : ''}" aria-hidden="true"></i><span><b>${MUS[m]}</b><small>${sec ? 'De apoyo' : 'Principal'}</small></span><span class="ev-chip ${v.n}">${EVID_TXT[v.n]}</span></summary><div><p>${esc(v.t)}.</p>${v.f.map(fuenteLink).join('')}</div></details>`; };
  return `<div class="ev-lista">${x.p.map(m => fila(m)).join('')}${x.s.map(m => fila(m, true)).join('')}</div>`;
}
const fuenteLink = k => { const f = FUENTES[k]; return f ? `<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.a)}</a>` : ''; };
function exiTecnica(id) {
  const t = TEC[id] || { como: [EX[id].tec], ojo: [] };
  return `<h3 class="exi-h">Cómo se hace</h3><ol class="exi-l">${t.como.map(c => `<li>${c}</li>`).join('')}</ol>
    ${t.ojo.length ? `<h3 class="exi-h">Cosas que cuidar</h3><ul class="exi-l ojo">${t.ojo.map(c => `<li>${c}</li>`).join('')}</ul>` : ''}`;
}
function exInfoSheet(id) {
  const x = EX[id];
  const enSesion = S.tab === 'hoy' && S.exInfoSlot != null && DAY[S.exInfoSlot] && exIdOf(S.exInfoSlot) === id;
  return `<div class="sheet-bg" data-a="exInfoClose"><div class="sheet exi" data-a="noop">
    <span class="eyebrow">${x.eq}</span><h2>${x.n}</h2>
    ${IMG[id] ? `<div class="exi-pics">${exMov(id)}</div>` : ''}
    ${enSesion && !conAyuda('cambiar') ? '<button class="btn ghost block" data-a="exInfoCambia">Cambiar a un ejercicio sustituto</button>' : ''}
    ${x.cardio ? '' : `<div class="exi-fig">${exFoco(x)}</div>${exiMus(x)}`}
    ${exiTecnica(id)}
    ${enSesion && conAyuda('cambiar') && DAY[S.exInfoSlot].alts.length > 1 ? '<button class="btn ghost block" data-a="exInfoOcupada">Está ocupado: usar un reemplazo</button>' : ''}
    <button class="btn primary block" data-a="exInfoClose">Entendido</button>
  </div></div>`;
}

// búsqueda de ejercicios: sin tildes y con las palabras en cualquier orden (Italo 2026-12-09)
const exSinTilde = x => String(x || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const exCoincide = (e, q) => { const t = exSinTilde([e.n, e.eq, e.cardio ? 'cardio' : '', ...e.p.map(m => MUS[m]), ...(e.alias || [])].join(' ').replace(/[-()]/g, ' ')); return exSinTilde(q).split(/\s+/).filter(Boolean).every(w => t.includes(w)); };

// Lo que se agrega a una rutina tuya durante el entrenamiento va solo por hoy: sale al terminar (2026-12-24, pendiente desde la v1).
// Para dejarlo fijo está «Agregar a una rutina» o Editar. Sin rutina y Series pendientes no son rutinas guardadas: ahí se queda.
const soloHoy = d => interna(RUT[S.rut]) ? d : { ...d, recup: true };
const exaArriba = () => { const h = document.querySelector('.exa'); if (h) h.scrollTop = 0; };
// Botones de esta parte: act() (index.html) los llama con data-v y el ejercicio activo; al volver guarda y dibuja.
// Devuelven true si llamaron a otro botón, que ya lo hizo.
const EJERCICIOS_ACC = {
  // carrusel de ejercicios de Entrenamiento (Italo 2026-12-05): tocar uno ofrece qué hacer con él
  exVer(v) { S.exAcc = v; S.exAccRut = false; S.exAccDe = []; },
  // un sustituto abre su propia ficha, desde arriba; «Volver» regresa a la anterior
  exVerSus(v) { S.exAccDe = [...(S.exAccDe || []), S.exAcc]; S.exAcc = v; S.exAccRut = false; exaArriba(); },
  exAccAtras() { const de = [...(S.exAccDe || [])]; S.exAcc = de.pop() || null; S.exAccDe = de; S.exAccRut = false; exaArriba(); },
  exAccCerrar() { S.exAcc = null; S.exAccRut = false; S.exAccDe = []; },
  exTodos() {
    // desde Entrenamiento abre la hoja con todos los músculos; dentro de la ventana de ejercicios solo saca el filtro
    if (!S.exTodos) { S.exZona = 'Todos'; return; }
    S.exGrupo = null; S.exMus = [];
  },
  exZona(v) {
    // desde Entrenamiento abre la hoja de músculos de la zona; dentro de la ventana de ejercicios filtra por la zona
    if (S.exTodos) { S.exGrupo = v; S.exMus = []; return; }
    if (v === 'Cardio') { S.exQ = ''; S.exGrupo = v; S.exMus = []; S.exTodos = true; return; }
    S.exZona = v;
  },
  exZonaCerrar() { S.exZona = null; },
  exMus(v) {
    // desde la hoja de la zona abre la lista; dentro de la lista cambia el músculo
    if (S.exTodos) { S.exMus = v ? filPon(S.exMus || [], v) : []; return; }
    if (v === 'Cardio') { S.exZona = null; return EJERCICIOS_ACC.exZona(v); }
    S.exQ = ''; S.exGrupo = S.exZona === 'Todos' ? (v ? (EXZ.find(z => z.mus.includes(v)) || {}).n || null : null) : S.exZona;
    S.exTodos = true; S.exMus = v ? [v] : [];
  },
  // vuelve a la hoja de músculos de donde vino
  exTodosCerrar() { S.exTodos = false; },
  exAccRut() { S.exAccRut = !S.exAccRut; },
  exAccHoy() {
    const id = S.exAcc; S.exAcc = null; S.exTodos = false; S.exZona = null; if (!EX[id] || !RUT[S.rut]) return;
    useDay(S.rut); const order = viewOrder(); DAY.push(soloHoy(nuevoSlot(id))); const j = DAY.length - 1;
    order.push(j); S.view = order; S.fold[j] = false; if (j === S.si) S.draft = makeDraft(j);
    S.tab = 'hoy'; S.home = true; S.irRutina = true; S.atrasLista = false; pagIr(0);
  },
  exAccRutGo(v) {
    const id = S.exAcc, k = +v; S.exAcc = null; S.exAccRut = false; S.exTodos = false; S.exZona = null; if (!EX[id] || !RUT[k]) return;
    RUT[k].slots.push(nuevoSlot(id)); S.edRut = k; S.ed = null; S.edSheet = true; S.edAncla = RUT[k].slots[RUT[k].slots.length - 1].id;
  },
  exAccNueva() {
    const id = S.exAcc; S.exAcc = null; S.exTodos = false; S.exZona = null; if (!EX[id]) return;
    const sl = nuevoSlot(id), at = RUT.findIndex(interna);
    RUT.splice(at < 0 ? RUT.length : at, 0, { id: nuevoId(), name: nombreSugerido([sl]), last: null, slots: [sl] });
    S.edRut = at < 0 ? RUT.length - 1 : at; if (at >= 0 && S.rut >= at) S.rut++;
    S.ed = null; S.edSheet = true;
  },
  exInfo(v) { S.exInfo = v; S.exInfoSlot = null; },
  exInfoClose() { S.exInfo = null; S.exInfoSlot = null; },
  exInfoCambia() { const j = S.exInfoSlot; S.exInfo = null; S.exInfoSlot = null; if (j != null && DAY[j]) { act('cambia', j); return true; } },
  exInfoOcupada() { const j = S.exInfoSlot; S.exInfo = null; S.exInfoSlot = null; if (j != null && DAY[j]) { S.si = j; act('busy'); return true; } },
  pickOpen(v) { S.pick = v; S.q = ''; },
  // filtro por zonas al elegir un ejercicio (Italo 2026-12-14): misma fila que en Entrenamiento, filtra la lista
  pkZona(v) { S.pkGrupo = S.pkGrupo === v ? null : v; S.pkMus = []; },
  pkTodos() { S.pkGrupo = null; S.pkMus = []; },
  pkMus(v) { S.pkMus = v ? filPon(S.pkMus || [], v) : []; },
  pickClose() { S.pick = null; if (S.altHoy) { S.altHoy = false; S.ed = S.altHoyPrev; } if (S.cambiarK != null) { S.cambiarK = null; S.ed = S.sugPrevEd; } },
  pickEx(v) {
    const e = EX[v];
    if (S.pick === 'meta') { S.pick = null; if (e && S.miaF) S.miaF = { t: miaMide(v)[0], ej: v }; pagIr(0); return; } // Mis metas
    if (S.pick === 'today') {
      const order = viewOrder(); DAY.push(soloHoy(nuevoSlot(v)));
      const j = DAY.length - 1, a = S.insAfter;
      order.splice(a != null ? order.indexOf(a) + 1 : order.length, 0, j); S.view = order; S.fold[j] = false;
      if (a != null && S.insBi) act('biOn', `${a},${j}`);
      if (j === S.si) S.draft = makeDraft(j); // primer ejercicio de un entrenamiento libre: parte con su meta
      S.pick = null; S.insBi = false; return;
    }
    if (S.pick === 'new') {
      DAY.push(nuevoSlot(v));
      S.ed = null; S.edAncla = null; S.irNuevo = true;
      S.pick = null; resetSession(); return;
    } else if (S.cambiarK != null) {
      const i = S.ed; S.cambiarK = null;
      // sus sustitutos se quedan si trabajan lo mismo que el nuevo; los demás ya no sirven
      if (v !== DAY[i].alts[0]) edOpciones(i, d => { d.alts = [v, ...d.alts.slice(1).filter(x => x !== v && !e.cardio && EX[x].p[0] === EX[v].p[0])]; });
      S.pick = null; S.ed = S.sugPrevEd; return;
    } else if (DAY[S.ed].alts.length < MAXALT && !DAY[S.ed].alts.includes(v)) {
      DAY[S.ed].alts.push(v);
    }
    if (S.altHoy) { S.altHoy = false; S.pick = null; if (S.edSheet) { S.cambia = S.ed; S.cambiaAbre = null; } afterAltEdit(); S.ed = S.altHoyPrev; if (S.cambiaPick != null && DAY[S.cambiaPick]?.alts.includes(v)) ponerOpcion(S.cambiaPick, DAY[S.cambiaPick].alts.indexOf(v)); S.cambiaPick = null; return; }
    S.pick = null; afterAltEdit();
  },
};
