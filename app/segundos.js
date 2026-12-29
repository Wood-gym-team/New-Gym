// Ejercicios que se miden por tiempo (`por_tiempo` en data/ejercicios.json): plancha, plancha lateral, pinza de discos, paseo
// del granjero y escaladores (Franco 2026-12-26). La casilla de reps guarda segundos y no se pide RIR.
// En la nube es la misma columna `reps`, con `rir` vacío. Lo anotado antes tiene RIR: sigue leyéndose como repeticiones.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, DAY…): se pueden usar solo dentro de las funciones.
const enSeg = id => !!EX[id]?.seg;
// ¿Esta serie está en segundos? Una serie vieja del mismo ejercicio (con RIR) está en repeticiones
const serieEnSeg = (id, rir) => enSeg(id) && rir == null;
// Meta de segundos de un slot: la que pone la persona (slot.seg). No hay una de partida, porque ningún estudio dice cuánto hay que
// aguantar (Franco 2026-12-28; antes salía 20 a 40). Va aparte de reps porque A, B y C pueden ser de distinto tipo.
const SEG_LIBRE = [0, 0], SEG_PASO = 5, SEG_MAX = 300; // sin meta; de a cuántos segundos se ajusta y el tope de la casilla
const rangoDe = (d, id = d.alts[0]) => esCardio(id) ? [minSlot(d) * 60, minSlot(d) * 60] : enSeg(id) ? d.seg || SEG_LIBRE : rangoLugar(d, id) || d.reps;
const sinMeta = (d, id = d.alts[0]) => enSeg(id) && !rangoDe(d, id)[1];
const rangoTxt = (d, id = d.alts[0], largo = false) => esCardio(id) ? minTxt(minSlot(d) * 60) : sinMeta(d, id) ? 'por tiempo' : `${rangoDe(d, id).join('-')}${enSeg(id) ? ' s' : largo ? ' reps' : ''}`;
// En los que llevan peso (pinza, paseo) se sube el peso; en los que usan el cuerpo, los segundos
const segConPeso = id => EX[id].eq !== 'Sin máquina';

// Lo mismo que plan() de index.html, en segundos
function planSeg(si, inicio) {
  const id = exIdOf(si), [lo, hi] = rangoDe(DAY[si], id), n = nS(si), L = EX[id].last, parejo = Array.from({ length: n }, () => lo || null);
  if (!L) return { why: 'nuevo', w: inicio, reps: parejo };
  if (!L.rir?.every(x => x == null)) return { why: 'nuevo', w: S.pesosIniciales[id] ?? L.w, reps: parejo }; // la última vez se anotó en repeticiones: solo sirve el peso
  const conPeso = segConPeso(id) && L.w > 0, k = L.r.length - 1;
  if (conPeso && L.jump && L.r.some(x => x < lo)) return { why: 'grande', w: pesoMenor(id, L.w, 0, null, lo), reps: parejo, from: L.w };
  if (conPeso && hi && L.r[k] >= hi) return { why: 'peso', w: pesoMayor(id, L.w), reps: parejo, from: L.w };
  return { why: 'rep', w: L.w, reps: parejo.map((_, i) => { const b = L.r[i] ?? L.r[k]; return Math.max(lo, b); }) }; // lo de la vez anterior: es la marca que hay que pasar
}
// % frente a la misma serie de la vez anterior: solo con el mismo peso, porque no hay una cuenta que junte peso y tiempo
const pctSeg = (w0, r0, w, r) => (w0 || 0) === (w || 0) && r0 > 0 && r > 0 ? Math.round((r / r0 - 1) * 100) : null;
// Mensaje al marcar: el salto de peso muy grande, o la meta cumplida en la última serie
function mensajeSeg(si) {
  if (esCardio(exIdOf(si))) return null;
  const id = exIdOf(si), [lo, hi] = rangoDe(DAY[si], id), ls = logsFor(si), l = ls.at(-1), L = EX[id].last;
  if (L && segConPeso(id) && l.w > L.w && l.r < lo) return { cls: 'warn', t: 'El salto de peso fue muy grande.', s: `No llegaste a ${lo} segundos. Baja un poco el peso en la próxima serie.` };
  if (ls.length < nS(si) || !hi || l.r < hi) return null;
  return segConPeso(id) && l.w > 0
    ? { cls: 'info', t: 'Sube el peso la próxima vez.', s: `Aguantaste ${l.r} segundos en la última serie. La próxima vez prueba con ${fmt(toU(pesoMayor(id, l.w)))} ${S.unit}, desde ${lo} segundos.` }
    : { cls: 'info', t: 'La próxima vez, más segundos.', s: `Llegaste a ${l.r} segundos en la última serie. La próxima vez aguanta un poco más, o sube la meta en Editar rutina.` };
}

// ---------- Cronómetro de la serie ----------
// S.crono = { si, i, ex, at, meta, aviso }: la serie que se está midiendo. Vale solo si esa sigue siendo la serie que viene.
const CRONO_MAX = 3600;
function cronoDe(si) {
  const c = S.crono;
  return c && c.si === si && DAY[si] && exIdOf(si) === c.ex && logsFor(si).length === c.i && !isDone(si) ? c : null;
}
// acum y pausa: solo el cardio se puede pausar (cardio.js)
const cronoSeg = c => Math.min(esCardio(c.ex) ? CARDIO_TOPE * 60 : CRONO_MAX, Math.max(0, (c.acum || 0) + (c.pausa ? 0 : Math.floor((Date.now() - c.at) / 1000))));
// Al partir otro cronómetro, lo que llevaba el anterior queda anotado en su casilla
function cronoGuarda() { const c = S.crono; if (c && cronoDe(c.si)) cronoParar(c.si); }
function cronoHtml(si, ancho) {
  const c = cronoDe(si), n = c ? `<span class="crono-n">${cronoSeg(c)}</span>` : '';
  const ico = c ? '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1"/></svg>' : '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1.5v7l6-3.5z"/></svg>';
  return `<button class="${ancho ? 'btn ghost block crono-ancho' : 'crono'} ${c ? 'on' : ''}" data-a="crono" aria-label="${c ? 'Parar el cronómetro y anotar los segundos' : 'Medir la serie con el cronómetro'}">${ico}${ancho ? (c ? `<span>Parar · ${n} segundos</span>` : '<span>Medir con el cronómetro</span>') : n}</button>`;
}
// Para el cronómetro y deja los segundos en la casilla de la serie que viene
function cronoParar(si) {
  const c = cronoDe(si); if (c) S.crono = null;
  const s = c ? cronoSeg(c) : 0; if (!s) return;
  if (si === S.si) S.draft.r = s;
  preGuardar(si, c.i, 'r', s);
}
// Cada segundo, desde el setInterval de index.html. Al llegar a la meta avisa como el descanso: en la plancha no se mira la pantalla.
function cronoTick() {
  const c = S.crono && cronoDe(S.crono.si); if (!c) return;
  if (esCardio(c.ex)) { cardioTick(c); return; }
  const s = cronoSeg(c);
  document.querySelectorAll('.crono-n').forEach(e => { e.textContent = s; });
  if (c.meta && s >= c.meta && !c.aviso) { c.aviso = true; avisoDescanso(); }
}
const SEG_ACC = {
  crono(v, si) {
    if (!DAY[si] || !enSeg(exIdOf(si)) || isDone(si)) return;
    if (cronoDe(si)) { cronoParar(si); avisoCallar(); return; }
    audioListo(); RELOJ_ACC.restFin(); cronoGuarda(); // al partir la serie termina el descanso, y queda medido justo
    if (!S.startAt) S.startAt = Date.now();
    S.crono = { si, i: logsFor(si).length, ex: exIdOf(si), at: Date.now(), meta: S.draft.r, aviso: false };
  },
  edSeg(v) {
    const [k, n] = v.split(',').map(Number), d = DAY[S.ed], [lo, hi] = d.seg || SEG_LIBRE;
    d.seg = k ? [lo, Math.max(lo, Math.min(SEG_MAX, hi + n))] : [Math.max(0, Math.min(SEG_MAX, lo + n)), Math.max(hi, Math.min(SEG_MAX, lo + n))];
    if (!d.seg[1]) delete d.seg; // en cero vuelve a quedar sin meta
  },
};
