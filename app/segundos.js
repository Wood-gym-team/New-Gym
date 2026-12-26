// Ejercicios que se miden por tiempo (`por_tiempo` en data/ejercicios.json): plancha, plancha lateral, pinza de discos, paseo
// del granjero y escaladores (Franco 2026-12-26). La casilla de reps guarda segundos y no se pide RIR.
// En la nube es la misma columna `reps`, con `rir` vacío. Lo anotado antes tiene RIR: sigue leyéndose como repeticiones.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, DAY…): se pueden usar solo dentro de las funciones.
const enSeg = id => !!EX[id]?.seg;
// ¿Esta serie está en segundos? Una serie vieja del mismo ejercicio (con RIR) está en repeticiones
const serieEnSeg = (id, rir) => enSeg(id) && rir == null;
// Meta de segundos de un slot: la suya (slot.seg) o la de partida. Va aparte de reps porque A, B y C pueden ser de distinto tipo.
const SEG_BASE = [20, 40], SEG_PASO = 5, SEG_MAX = 300;
const rangoDe = (d, id = d.alts[0]) => enSeg(id) ? d.seg || SEG_BASE : d.reps;
const rangoTxt = (d, id = d.alts[0], largo = false) => `${rangoDe(d, id).join('-')}${enSeg(id) ? ' s' : largo ? ' reps' : ''}`;
// En los que llevan peso (pinza, paseo) se sube el peso; en los que usan el cuerpo, los segundos
const segConPeso = id => EX[id].eq !== 'Sin máquina';
const segSubePeso = (id, w) => Math.max(w + stepOf(EX[id]), roundTo(w * 1.06, stepOf(EX[id])));

// Lo mismo que plan() de index.html, en segundos
function planSeg(si, inicio) {
  const id = exIdOf(si), [lo, hi] = rangoDe(DAY[si], id), n = nS(si), L = EX[id].last, parejo = Array.from({ length: n }, () => lo);
  if (!L) return { why: 'nuevo', w: inicio, reps: parejo };
  if (!L.rir?.every(x => x == null)) return { why: 'nuevo', w: S.pesosIniciales[id] ?? L.w, reps: parejo }; // la última vez se anotó en repeticiones: solo sirve el peso
  const conPeso = segConPeso(id) && L.w > 0, k = L.r.length - 1, st = stepOf(EX[id]);
  if (conPeso && L.jump && L.r.some(x => x < lo)) return { why: 'grande', w: Math.max(st, Math.min(L.w - st, roundTo(L.w * .95, st))), reps: parejo, from: L.w };
  if (conPeso && L.r[k] >= hi) return { why: 'peso', w: segSubePeso(id, L.w), reps: parejo, from: L.w };
  return { why: 'rep', w: L.w, reps: parejo.map((_, i) => { const b = L.r[i] ?? L.r[k]; return !conPeso ? b + SEG_PASO : b >= hi ? b : Math.min(hi, b + SEG_PASO); }) };
}
// % frente a la misma serie de la vez anterior: solo con el mismo peso, porque no hay una cuenta que junte peso y tiempo
const pctSeg = (w0, r0, w, r) => (w0 || 0) === (w || 0) && r0 > 0 && r > 0 ? Math.round((r / r0 - 1) * 100) : null;
// Mensaje al marcar: el salto de peso muy grande, o la meta cumplida en la última serie
function mensajeSeg(si) {
  const id = exIdOf(si), [lo, hi] = rangoDe(DAY[si], id), ls = logsFor(si), l = ls.at(-1), L = EX[id].last;
  if (L && segConPeso(id) && l.w > L.w && l.r < lo) return { cls: 'warn', t: 'El salto de peso fue muy grande.', s: `No llegaste a ${lo} segundos. Baja un poco el peso en la próxima serie.` };
  if (ls.length < nS(si) || l.r < hi) return null;
  return segConPeso(id) && l.w > 0
    ? { cls: 'info', t: 'Sube el peso la próxima vez.', s: `Aguantaste ${l.r} segundos en la última serie. La próxima vez prueba con ${fmt(toU(segSubePeso(id, l.w)))} ${S.unit}, desde ${lo} segundos.` }
    : { cls: 'info', t: 'La próxima vez, más segundos.', s: `Llegaste a ${l.r} segundos en la última serie. La próxima vez busca ${l.r + SEG_PASO}.` };
}

// ---------- Cronómetro de la serie ----------
// S.crono = { si, i, ex, at, meta, aviso }: la serie que se está midiendo. Vale solo si esa sigue siendo la serie que viene.
const CRONO_MAX = 3600;
function cronoDe(si) {
  const c = S.crono;
  return c && c.si === si && DAY[si] && exIdOf(si) === c.ex && logsFor(si).length === c.i && !isDone(si) ? c : null;
}
const cronoSeg = c => Math.min(CRONO_MAX, Math.max(0, Math.floor((Date.now() - c.at) / 1000)));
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
  const s = cronoSeg(c);
  document.querySelectorAll('.crono-n').forEach(e => { e.textContent = s; });
  if (c.meta && s >= c.meta && !c.aviso) { c.aviso = true; avisoDescanso(); }
}
const SEG_ACC = {
  crono(v, si) {
    if (!DAY[si] || !enSeg(exIdOf(si)) || isDone(si)) return;
    if (cronoDe(si)) { cronoParar(si); avisoCallar(); return; }
    audioListo(); RELOJ_ACC.restFin(); // al partir la serie termina el descanso, y queda medido justo
    if (!S.startAt) S.startAt = Date.now();
    S.crono = { si, i: logsFor(si).length, ex: exIdOf(si), at: Date.now(), meta: S.draft.r, aviso: false };
  },
  edSeg(v) {
    const [k, n] = v.split(',').map(Number), d = DAY[S.ed], [lo, hi] = d.seg || SEG_BASE;
    d.seg = k ? [lo, Math.max(lo, Math.min(SEG_MAX, hi + n))] : [Math.max(SEG_PASO, Math.min(hi, lo + n)), hi];
  },
};
