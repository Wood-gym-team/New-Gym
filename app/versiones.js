// La misma rutina en otro lugar (Francois 2026-12-31): si un día no se puede ir donde siempre y se entrena en otra parte, lo que se hizo
// ahí queda guardado en el plan y la próxima vez vuelve igual, «para no ir generando nuevas rutinas cada vez que la necesite».
// Se guarda solo qué ejercicio reemplaza a cada uno: las series son siempre las de la rutina, así el volumen de la semana se mantiene.
// También se puede sumar como sustituta una rutina que la persona ya tiene; si la entrena, cuenta como la del plan.
// En la cuenta: ajustes.datos.versiones = { rutina: { lug: { lugar: { id del ejercicio en la rutina: ejercicio } }, rut: { otra: true } } }.
// Se carga ANTES que el código principal: sus nombres (S, RUT…) solo se usan dentro de las funciones.
const verDe = id => (S.versiones || {})[id] || {};
function verPoner(id, v) {
  const x = { ...(S.versiones || {}) }; if (v) x[id] = v; else delete x[id];
  S.versiones = x; enCola(() => DB.ajustes.guardar({ versiones: x }));
}
const verPonerLugar = (id, k, m) => { const v = verDe(id), lug = { ...(v.lug || {}) }; if (m) lug[k] = m; else delete lug[k]; verPoner(id, { ...v, lug }); };
// Qué ejercicio va en cada hueco de la rutina en ese lugar: lo que se guardó al entrenar ahí o, si el plan pasó por ese lugar, los que
// tenía entonces (temporada.guar), de a uno por músculo
function verMapa(r, k) {
  const m = verDe(r.id).lug?.[k]; if (m) return m;
  const t = S.temporada, g = t && t.guar?.[r.id]?.[k]; if (!g || k === tempDe(t, r.id)) return {};
  const quedan = g.slots.map(d => d.alts[0]).filter(id => EX[id]), x = {};
  r.slots.forEach(d => { const e = EX[d.alts[0]], i = e ? quedan.findIndex(id => EX[id].p[0] === e.p[0] && !!EX[id].cardio === !!e.cardio) : -1; if (i >= 0) x[d.id] = quedan.splice(i, 1)[0]; });
  return x;
}
// lo guardado que se puede hacer ahí y no repite otro ejercicio: { número: ejercicio }. salta: los que hoy no se tocan
function verFijos(r, k, salta = () => false) {
  const m = verMapa(r, k), sirve = d => EX[m[d.id]] && lugarOk(k, EX[m[d.id]]), x = {};
  const usados = new Set(r.slots.filter((d, i) => salta(i) || !sirve(d) && EX[d.alts[0]] && lugarOk(k, EX[d.alts[0]])).map(d => d.alts[0]));
  r.slots.forEach((d, i) => { if (salta(i) || !sirve(d) || usados.has(m[d.id])) return; usados.add(m[d.id]); x[i] = m[d.id]; });
  return x;
}
// Los otros lugares de una rutina, además del suyo
function verLugares(r) {
  const t = S.temporada, suyo = rutLugarDe(r), ks = [...Object.keys(verDe(r.id).lug || {}), ...Object.keys(t?.guar?.[r.id] || {}), ...(t?.rut?.includes(r.id) ? [tempDe(t, r.id)] : [])];
  return [...new Set(ks)].filter(k => k !== suyo && lugares().some(l => l.k === k));
}
const verRuts = r => Object.keys(verDe(r.id).rut || {}).map(id => RUT.find(x => x.id === id)).filter(x => x && x !== r && !interna(x));
// de qué rutina del plan es sustituta: al entrenarla, esa queda hecha
const verBase = id => Object.keys(S.versiones || {}).find(b => S.versiones[b]?.rut?.[id] && RUT.some(r => r.id === b));

// Al terminar un entrenamiento en otro lugar, se recuerda con qué se hizo cada ejercicio. Lo cambiado a mano ese día también queda
function verAprende() {
  const r = RUT[S.rut], k = S.lugar; if (!r || interna(r) || !k || !S.logs.length || DAY !== r.slots) return;
  if (r.slots.every(d => d.recup || !EX[d.alts[0]] || lugarOk(k, EX[d.alts[0]]))) return; // se pudo hacer tal cual
  const m = {}; r.slots.forEach((d, si) => { const id = exIdOf(si); if (d.recup || (S.sinLugar || []).includes(si) || !EX[id] || id === d.alts[0] || !lugarOk(k, EX[id])) return; if (!d.id) d.id = nuevoId(); m[d.id] = id; });
  if (!Object.keys(m).length) return;
  const era = verDe(r.id).lug?.[k]; if (JSON.stringify(era) === JSON.stringify(m)) return;
  verPonerLugar(r.id, k, m);
  if (!era && planRuts().includes(r)) avisoBreve(`Guardada en tu plan para ${lugarDe(k).m}`, () => { verPonerLugar(r.id, k, null); render(); });
}

// ---------- En la página del plan ----------
// Lo que se está mirando de una rutina abierta: null es la del plan; { k } en otro lugar; { x } una rutina propia que la reemplaza
function verVista(r) {
  const [t, v] = String(S.planVer || '').split(':');
  if (t === 'lug' && verLugares(r).includes(v)) return { k: v };
  const x = t === 'rut' && verRuts(r).find(x => x.id === v); return x ? { x } : null;
}
function verChips(r) {
  const v = verVista(r);
  return `<div class="fil-chips plan-ver" role="group" aria-label="Dónde haces ${esc(r.name)}">${filChip('planVer', '', esc(lugarDe(rutLugarDe(r)).n), !v)}${verLugares(r).map(k => filChip('planVer', `lug:${k}`, esc(lugarDe(k).n), v?.k === k)).join('')}${verRuts(r).map(x => filChip('planVer', `rut:${x.id}`, esc(x.name), v?.x === x)).join('')}<button class="fil-chip" data-a="lugAbrir" data-v="ver:${r.id}" aria-haspopup="dialog">+ Otro lugar</button></div>`;
}
function verBotones(r, v) {
  const x = v.x || r, k = RUT.indexOf(x), curso = enCurso(RUT.indexOf(r)) || enCurso(k), suya = v.x || verDe(r.id).lug?.[v.k];
  return `<div class="rut-hace">${curso ? '' : `<button class="btn" data-a="verEmpieza" data-v="${r.id}:${v.k || ''}:${v.x?.id || ''}">Empezar ahora</button>`}${v.x && !curso ? `<button class="btn" data-a="rutEdit" data-v="${k}">Editar</button>` : ''}${suya ? `<button class="btn" data-a="verQuitar" data-v="${r.id}">Quitar</button>` : ''}</div>`;
}
// En la ventana de lugares, abajo: usar una rutina propia en vez de la que arma la app
function verMiasHtml(r) {
  const xs = RUT.filter(x => !interna(x) && x.slots.length && x.id !== S.edNueva && !planRuts().includes(x) && !verBase(x.id)); if (!xs.length) return '';
  return `<button class="btn ghost block" data-a="verMias" aria-expanded="${!!S.verMias}">Usar una rutina que ya tengo</button>${S.verMias ? xs.map(x => `<div class="lug-f"><button class="lug-e" data-a="verRut" data-v="${r.id}:${x.id}"><span><b>${esc(x.name)}</b><small>${plural(x.slots.length, 'ejercicio', 'ejercicios')} · ~${rutMins(x.slots)}&nbsp;min</small></span></button></div>`).join('') : ''}`;
}
// Se eligió un lugar en esa ventana: la app arma la rutina para ahí
function verAgregar(id, k) {
  const r = RUT.find(r => r.id === id); S.lugVer = null; S.verMias = false; if (!r) return;
  if (!verLugares(r).includes(k)) {
    const x = rutCambios(r, k), m = {}; Object.entries(x).forEach(([i, ex]) => { const d = r.slots[i]; if (!ex) return; if (!d.id) d.id = nuevoId(); m[d.id] = ex; });
    if (!Object.keys(x).length) { avisoBreve(`En ${lugarDe(k).m} la puedes hacer igual`); return; }
    if (!Object.keys(m).length) { avisoBreve(`En ${lugarDe(k).m} no hay cómo hacer esta rutina`); return; }
    verPonerLugar(id, k, m);
  }
  S.planVe = id; S.planVer = `lug:${k}`;
}
const VER_ACC = {
  planVer(v) { S.planVer = v || null; },
  verMias() { S.verMias = !S.verMias; },
  verRut(v) { const [id, otra] = v.split(':'), x = verDe(id); S.lugVer = null; S.verMias = false; verPoner(id, { ...x, rut: { ...(x.rut || {}), [otra]: true } }); S.planVe = id; S.planVer = `rut:${otra}`; },
  verEmpieza(v) {
    const [id, k, otra] = v.split(':'), i = RUT.findIndex(r => r.id === (otra || id)); if (i < 0 || !RUT[i].slots.length) return;
    S.pag = null; S.planDe = null; act('rutGo', String(i)); if (k && !S.logs.length) { lugarPoner(k); render(); } return true;
  },
  verQuitar(id) {
    const r = RUT.find(r => r.id === id), v = r && verVista(r), era = v && verDe(id); if (!v) return; S.planVer = null;
    if (v.x) { const rut = { ...era.rut }; delete rut[v.x.id]; verPoner(id, { ...era, rut }); } else verPonerLugar(id, v.k, null);
    avisoBreve(v.x ? `«${v.x.name}» ya no reemplaza a esta rutina` : `Se quitó la de ${lugarDe(v.k).m}`, () => { verPoner(id, era); render(); });
  },
};
