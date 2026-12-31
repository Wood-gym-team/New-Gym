// Cambiar el nombre de una rutina o del plan desde donde se ve, sin entrar a Editar (Francois 2026-12-30: «que sea fácil de hacer,
// que esté a la vista»). Una sola ventana, nomSheet, para los dos: se abre con «Nombre» o «Cambiar nombre».
// Se carga ANTES que el código principal: sus nombres (S, RUT…) solo se usan dentro de las funciones.
const NOM_MAX = 40, nomLimpio = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, NOM_MAX);
const LAPIZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
const nomBtn = (v, de, t = 'Cambiar nombre') => `<button class="sec-link nom-btn" data-a="nomAbrir" data-v="${v}" aria-haspopup="dialog" aria-label="${t}: ${esc(de)}">${LAPIZ}${t}</button>`;
const nomPlan = t => t?.nom || '';
// Un campo que se ve editable: el lápiz va adentro
const nomCampo = (id, dato, valor, vacio = '') => `<span class="nom-campo"><input id="${id}" class="txt" data-in="${dato}" maxlength="${NOM_MAX}" value="${esc(valor)}"${vacio ? ` placeholder="${esc(vacio)}"` : ''} autocomplete="off" autocapitalize="sentences" enterkeyhint="done">${LAPIZ}</span>`;
// Los entrenamientos de esta semana, y el que está en curso, toman el nombre nuevo: si no, el calendario seguiría con el viejo y
// parecería que no se guardó. Los de semanas anteriores conservan el que tenían.
function nomSesiones(id, nombre) {
  const xs = HIST.filter(h => h.rid === id && diaNum(h.f) >= lunesHoy()), R = S.finRes, h = enCurso(RUT.findIndex(r => r.id === id)) ? hilo : null, ses = h && S.sesionId;
  xs.forEach(x => { x.nombre = nombre; });
  if (R?.rid === id) R.nombre = nombre;
  const fin = R?.rid === id ? R.retomar?.h : null;
  // la recién terminada o en curso puede estar creándose todavía: su id se mira al llegar su turno
  enCola(async () => { for (const s of new Set([...xs.map(x => x.id), ses, h?.id, fin?.id])) if (s) await DB.sesiones.cambiar(s, { rutina_nombre: nombre }); });
}
// orig: cómo llamaba la app a una rutina suya que la persona renombró. Con eso el plan la reconoce al cambiar de días y no le
// vuelve a poner su nombre (tempReusa, en temporada.js)
function nomMarca(id, era) {
  const t = S.temporada; if (!t || t.orig?.[id] || ![...(t.rut || []), ...(t.fuera || [])].includes(id)) return;
  tempGuardar({ ...t, orig: { ...(t.orig || {}), [id]: era } });
}
function rutNombre(id, nombre) {
  const r = RUT.find(r => r.id === id); if (!r || interna(r) || !nombre || r.name === nombre) return;
  const era = r.name; r.name = nombre; nomMarca(id, era); nomSesiones(id, nombre);
}
// En Editar rutina se escribe directo. Lo escrito vale mientras no quede vacío: una rutina sin nombre no se puede distinguir
function edNomEscribe(v) {
  const r = RUT[S.edRut]; if (!r) return;
  if (S.edNom?.id !== r.id) S.edNom = { id: r.id, era: r.name };
  r.name = v.trim() ? v : S.edNom.era;
}
function edNomListo() {
  const e = S.edNom, r = e && RUT.find(r => r.id === e.id); S.edNom = null; if (!r) return;
  r.name = nomLimpio(r.name) || e.era; if (r.name === e.era) return;
  nomMarca(r.id, e.era); nomSesiones(r.id, r.name);
}
function nomSheet() {
  const f = S.nomF, plan = f.v === 'plan', t = plan ? 'Nombre de tu plan' : 'Nombre de la rutina';
  return `<div class="sheet-bg" data-a="nomCerrar"><div class="sheet nom-sheet" data-a="noop" role="dialog" aria-label="${t}">
    <h2><label for="nomTxt">${t}</label></h2>
    ${nomCampo('nomTxt', 'nomTxt', f.n, plan ? 'Ej.: Verano fuerte' : '')}
    ${f.mal ? '<p class="small car-mal" role="alert">Escribe un nombre</p>' : plan && f.era ? '<p class="small muted">Déjalo vacío para quitarle el nombre.</p>' : ''}
    <button class="btn primary block" data-a="nomListo">Guardar nombre</button>
  </div></div>`;
}
const NOMBRES_ACC = {
  // v: el id de la rutina, o «plan»
  nomAbrir(v) {
    const r = RUT.find(r => r.id === v); if (v === 'plan' ? !S.temporada : !r || interna(r)) return;
    const n = v === 'plan' ? nomPlan(S.temporada) : sinPlan(r.name); S.nomF = { v, n, era: n, mal: false }; S.enfocar = '#nomTxt';
  },
  nomCerrar() { S.nomF = null; },
  nomListo() {
    const f = S.nomF, n = nomLimpio(f?.n); if (!f) return;
    if (!n && f.v !== 'plan') { f.mal = true; S.enfocar = '#nomTxt'; return; }
    S.nomF = null; if (n === f.era) return;
    if (f.v === 'plan') {
      const pone = x => { const t = { ...S.temporada }; if (x) t.nom = x; else delete t.nom; tempGuardar(t); };
      pone(n); avisoBreve(n ? `Tu plan ahora se llama «${n}»` : 'Tu plan quedó sin nombre', () => { if (S.temporada) { pone(f.era); render(); } }); return;
    }
    const era = RUT.find(r => r.id === f.v)?.name, orig = S.temporada?.orig?.[f.v]; if (!era) return;
    rutNombre(f.v, n);
    avisoBreve(`Ahora se llama «${n}»`, () => {
      rutNombre(f.v, era);
      if (!orig && S.temporada?.orig?.[f.v]) { const o = { ...S.temporada.orig }; delete o[f.v]; tempGuardar({ ...S.temporada, orig: o }); }
      guardarTodo(); render();
    });
  },
};
// Enter o «Listo» del teclado guarda. Al entrar a un nombre que puso la app queda elegido, para escribir encima
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' || ev.isComposing || !ev.target.closest?.('.nom-campo')) return;
  ev.preventDefault(); if (ev.target.id === 'nomTxt') act('nomListo'); else ev.target.blur();
});
document.addEventListener('focusin', ev => { if (ev.target.id === 'nomTxt' || ev.target.id === 'rutName' && ev.target.value === 'Rutina nueva') ev.target.select(); });
