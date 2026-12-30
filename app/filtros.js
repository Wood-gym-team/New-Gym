// Filtros para elegir ejercicios (Francois 2026-12-28): un ícono junto al buscador abre todas las opciones y se pueden
// juntar varias. Sirve en todas las listas donde se elige uno: Ejercicios, Crear y Editar rutina, Entrenamiento rápido,
// agregar a hoy, buscar un sustituto y «Ordena tus opciones». «Según mi objetivo» usa solo el equipo.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX…): úsalos solo dentro de funciones.
// Sus botones están al final, en FILTROS_ACC.
//
// Dentro de un grupo se suman (Mancuernas o Bandas); entre grupos se exigen todos (Mancuernas, y además Pecho).
// El equipo y «Sin banco» se recuerdan (ajustes.datos.filtro), porque dependen de dónde entrena la persona.
// Músculos, tipo y nivel parten de cero cada vez, como las zonas (Italo 2026-12-14): los limpia filOlvida().
const FIL_EQ = [
  { k: 'casa', n: 'Casa sin equipo', ok: e => e.casa, i: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>' },
  { k: 'calistenia', n: 'Calistenia', ok: e => e.cal, i: '<path d="M3 4h18"/><path d="M8 4v4l4 3 4-3V4"/><circle cx="12" cy="7" r="1.6"/><path d="M12 11v5M12 16l-2 5M12 16l2 5"/>' },
  { k: 'mancuernas', n: 'Mancuernas', ok: e => e.eq === 'Mancuernas', i: '<path d="M8.5 12h7"/><rect x="5" y="7" width="3.5" height="10" rx="1.2"/><rect x="15.5" y="7" width="3.5" height="10" rx="1.2"/><path d="M2.5 10v4M21.5 10v4"/>' },
  { k: 'barra', n: 'Barra', ok: e => e.eq === 'Barra', i: '<path d="M1.5 12h21"/><rect x="4.5" y="5" width="2.6" height="14" rx="1"/><rect x="16.9" y="5" width="2.6" height="14" rx="1"/>' },
  { k: 'maquina', n: 'Máquinas', ok: e => e.eq === 'Máquina' || e.eq === 'Smith', i: '<path d="M5 21V3h14v18M3 21h18"/><rect x="9" y="11" width="6" height="7" rx="1"/><path d="M12 3v8M9 14.5h6"/>' },
  { k: 'polea', n: 'Poleas', ok: e => e.eq === 'Polea', i: '<path d="M3 3h18M12 3v2"/><circle cx="12" cy="8" r="3"/><path d="M15 8v7M15 15l-4 5h8z"/>' },
  { k: 'banda', n: 'Bandas', ok: e => e.eq === 'Banda elástica', i: '<path d="M12 12C9.5 8.5 8 7 6 7a5 5 0 0 0 0 10c2 0 3.5-1.5 6-5s4-5 6-5a5 5 0 0 1 0 10c-2 0-3.5-1.5-6-5z"/>' },
  { k: 'otro', n: 'Otros', ok: e => e.eq === 'Otro' || e.eq === 'Aire libre' || (e.eq === 'Sin máquina' && !e.casa && !e.cal), i: '<path d="M9 9.5C7.5 6 9 3.5 12 3.5S16.5 6 15 9.5"/><circle cx="12" cy="14.5" r="6"/>' },
];
const FIL_GYM = '<path d="M3 21h18M5 21V8l7-4 7 4v13"/><path d="M9.5 14h5"/><path d="M9.5 11.5v5M14.5 11.5v5"/>';
const LUG_PIN = '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>', LUG_MAX = 20; // un lugar que agregó la persona: ícono y letras del nombre
const FIL_TIPO = [['comp', 'Compuestos', 'Varios músculos'], ['iso', 'Aislados', 'Un músculo'], ['cardio', 'Cardio', 'Por minutos']];
const FIL_MAS = [['comun', 'Los más comunes', e => e.b], ['facil', 'Sin los avanzados', e => !e.dif]];
const FIL_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/></svg>';
const FIL_X = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg>';

const fil = () => S.fil || (S.fil = { eq: [], banco: false, tipo: null, mas: [] });
function ponerFiltro(f) { Object.assign(fil(), { eq: (f?.eq || []).filter(k => FIL_EQ.some(x => x.k === k)), banco: f?.banco === true }); }
function filGuardar() { const { eq, banco } = fil(), v = { eq: [...eq], banco }; enCola(() => DB.ajustes.guardar({ filtro: v })); }
function filOlvida() { const f = fil(); f.tipo = null; f.mas = []; S.filVer = false; S.pkGrupo = null; S.pkMus = []; }

// zona y músculos elegidos: los de la lista de Ejercicios (ex) o los de elegir uno para una rutina (pk)
const filCual = () => S.pick || S.altSheet ? 'pk' : 'ex';
const filZona = () => S[filCual() + 'Grupo'] || null, filMusculos = () => S[filCual() + 'Mus'] || [];

// el cardio que no pide máquina se ve igual al entrar a Cardio: para trotar no importa si marcaste «Mancuernas»
const filEquipoOk = e => { const f = fil(); return (e.cardio && e.eq !== 'Máquina' && filZona() === 'Cardio' || !f.eq.length || FIL_EQ.some(x => f.eq.includes(x.k) && x.ok(e))) && !(f.banco && e.banco); };
// todo menos los músculos, que los ve exzOrden
function filOk(id) {
  const e = EX[id], f = fil();
  return filEquipoOk(e) && (!f.tipo || f.tipo === (e.cardio ? 'cardio' : e.comp ? 'comp' : 'iso')) && FIL_MAS.every(([k, , ok]) => !f.mas.includes(k) || ok(e));
}
const filHay = () => { const f = fil(); return !!(f.eq.length || f.banco || f.tipo || f.mas.length || filZona() || filMusculos().length); };
const filCuantos = () => { const f = fil(); return f.eq.length + (f.banco ? 1 : 0) + (f.tipo ? 1 : 0) + f.mas.length + (filMusculos().length || (filZona() ? 1 : 0)); };
// cuántos ejercicios quedan en la lista que está atrás
function filTotal() {
  const pk = filCual() === 'pk', q = ((pk ? S.pick && S.q : S.exQ) || '').trim(), usados = pk ? pkUsados() : [];
  const { prin, apoyo } = exzOrden(filZona(), filMusculos(), id => !usados.includes(id) && (!pk || pkMismo(EX[id])) && filOk(id) && (!q || exCoincide(EX[id], q)));
  return prin.length + apoyo.length;
}

function filBoton() {
  const n = filCuantos();
  return `<button class="ex-filtro${n ? ' on' : ''}" data-a="filAbrir" aria-haspopup="dialog" aria-label="Filtros${n ? `, ${n} puesto${n > 1 ? 's' : ''}` : ''}">${FIL_ICO}${n ? `<span class="fil-n" aria-hidden="true">${n}</span>` : ''}</button>`;
}
// lo que está puesto, a la vista y para quitar de un toque. La zona y sus músculos ya se ven en la fila de arriba (conFila)
function filPuestos(conFila = true) {
  const f = fil(), z = filZona(), l = [
    ...FIL_EQ.filter(x => f.eq.includes(x.k)).map(x => ['eq:' + x.k, x.n]),
    ...(f.banco ? [['banco', 'Sin banco']] : []),
    ...(z && conFila ? [] : filMusculos().length ? filMusculos().map(m => ['mus:' + m, m]) : z ? [['zona', z]] : []),
    ...FIL_TIPO.filter(x => x[0] === f.tipo).map(x => ['tipo', x[1]]),
    ...FIL_MAS.filter(x => f.mas.includes(x[0])).map(x => ['mas:' + x[0], x[1]]),
  ];
  return l.length ? `<div class="fil-puestos" role="group" aria-label="Filtros puestos">${l.map(([v, n]) => `<button class="fil-puesto" data-a="filQuita" data-v="${v}" aria-label="Quitar ${n}">${n}${FIL_X}</button>`).join('')}</div>` : '';
}
const filVacio = () => `<div class="fil-vacio"><p class="small muted">Ningún ejercicio calza con lo que buscas.</p>${filHay() ? '<button class="btn ghost" data-a="filLimpiar">Quitar los filtros</button>' : ''}</div>`;

// equipo: en la ventana de filtros y en «Según mi objetivo»
function filEquipo() {
  const f = fil(), t = (k, n, i, on) => `<button class="fil-eq${on ? ' on' : ''}" data-a="filEq" data-v="${k}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg><span>${n}</span></button>`;
  return `<div class="fil-eqs" role="group" aria-label="Con qué entrenas">${t('', 'Gimnasio completo', FIL_GYM, !f.eq.length)}${FIL_EQ.map(x => t(x.k, x.n, x.i, f.eq.includes(x.k))).join('')}</div>`;
}
const filChip = (a, v, n, on, sub) => `<button class="fil-chip${on ? ' on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${on}">${n}${sub ? `<span class="muted">${sub}</span>` : ''}</button>`;
const filBanco = () => filChip('filBanco', '', 'Sin banco', fil().banco);
function filSheet() {
  const f = fil(), z = EXZ.find(x => x.n === filZona()), mus = filMusculos().length ? filMusculos() : z ? z.mus : [], n = filTotal();
  return `<div class="sheet-bg" data-a="filCerrar"><div class="sheet pick fil-sheet" data-a="noop" role="dialog" aria-label="Filtros">
    <h2>Filtros</h2>
    <section><h3>¿Con qué entrenas?</h3><p class="small muted">Puedes elegir varios.</p>${filEquipo()}</section>
    <section><h3>Músculos</h3><div class="fil-chips">${EXZ.flatMap(x => x.mus).map(m => filChip('filMus', m, m, mus.includes(m))).join('')}</div></section>
    <section><h3>Tipo de ejercicio</h3><div class="fil-chips">${FIL_TIPO.map(([k, t, s]) => filChip('filTipo', k, t, f.tipo === k, s)).join('')}</div></section>
    <section><h3>Además</h3><div class="fil-chips">${filBanco()}${FIL_MAS.map(([k, t]) => filChip('filMas', k, t, f.mas.includes(k))).join('')}</div></section>
    <div class="fil-pie"><button class="btn ghost" data-a="filLimpiar" ${filHay() ? '' : 'disabled'}>Limpiar</button><button class="btn primary" data-a="filCerrar" aria-live="polite">${n ? `Ver ${n} ejercicio${n > 1 ? 's' : ''}` : 'Sin ejercicios'}</button></div>
  </div></div>`;
}
// Mientras se eligen filtros, la lista de atrás se queda como estaba y cambia al cerrar: rehacer 361 filas en cada toque se nota.
let FIL_ATRAS = null;
function filCongela(html) {
  if (!S.filVer) { FIL_ATRAS = null; return html(); }
  return FIL_ATRAS ??= html();
}

// El armador reparte series por músculo: el cardio se agrega aparte (cardioSlot)
const sinCardio = () => Object.fromEntries(Object.entries(EX).filter(([, e]) => !e.cardio));
// Plan a la medida: solo con lo que la persona tiene, y sin los ejercicios que piden mucha técnica
function filCatalogo() {
  const f = fil(); if (!f.eq.length && !f.banco) return sinCardio();
  return Object.fromEntries(Object.entries(EX).filter(([, e]) => !e.cardio && filEquipoOk(e) && (e.b || !e.dif)));
}

const filPon = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
const FILTROS_ACC = {
  filAbrir() { S.filVer = true; FIL_ATRAS = null; },
  filCerrar() { S.filVer = false; },
  filEq(v) {
    const f = fil(); f.eq = v ? filPon(f.eq, v) : []; filGuardar();
    if (S.base) { S.base.ver = null; S.base.preview = false; }
  },
  filBanco() { const f = fil(); f.banco = !f.banco; filGuardar(); if (S.base) { S.base.ver = null; S.base.preview = false; } },
  filTipo(v) { const f = fil(); f.tipo = f.tipo === v ? null : v; },
  filMas(v) { const f = fil(); f.mas = filPon(f.mas, v); },
  // músculos de cualquier zona a la vez. Si son todos de una zona, arriba queda marcada esa zona
  filMus(v) {
    const c = filCual(), z = EXZ.find(x => x.n === filZona()), l = filPon(filMusculos().length ? filMusculos() : z ? z.mus : [], v);
    const una = l.length ? EXZ.find(x => l.every(m => x.mus.includes(m))) : null;
    S[c + 'Grupo'] = una ? una.n : null; S[c + 'Mus'] = una && una.mus.length === l.length ? [] : l;
  },
  filQuita(v) {
    const [k, x] = v.split(':');
    if (k === 'eq') FILTROS_ACC.filEq(x); else if (k === 'banco') FILTROS_ACC.filBanco(); else if (k === 'tipo') fil().tipo = null;
    else if (k === 'mas') FILTROS_ACC.filMas(x); else if (k === 'mus') FILTROS_ACC.filMus(x); else if (k === 'zona') S[filCual() + 'Grupo'] = null;
  },
  filLimpiar() {
    const f = fil(), c = filCual(), guarda = f.eq.length || f.banco;
    Object.assign(f, { eq: [], banco: false, tipo: null, mas: [] }); S[c + 'Grupo'] = null; S[c + 'Mus'] = [];
    if (guarda) filGuardar();
  },
};
