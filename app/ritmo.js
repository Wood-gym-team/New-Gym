// Lo que la app aprende de los tiempos reales de la persona (Italo 2026-12-26): cuánto se demora entre una serie y otra
// y al cambiar de ejercicio. Sirve para estimar los minutos y para mostrar en el cronómetro cuánto descansó la última vez.
// La meta de descanso no cambia: sigue siendo la guía.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, RUT, HISTORIA…): úsalos solo dentro de funciones.
//
// Todo sale de la hora de cada serie guardada, así aprende también de lo anotado antes de este cambio.
// Tiempo de una serie = desde que se marcó la anterior: el descanso más hacer la serie.
const RITMO_JUNTAS = 40, RITMO_MAX = { serie: 600, ejercicio: 1200 }; // segundos; más que eso es una pausa, no un descanso
// de partida: 45 s por serie más la meta de descanso, y 2 min por cambiar de ejercicio
const HACER_SEG = 45, CAMBIO_SEG = 120, descTipo = tipo => tipo === 'comp' ? 150 : 75;
// Promedio en que un descanso muy largo (conversar, esperar la máquina) no pesa más que el doble de lo habitual
function ritmoMedia(xs) {
  const o = [...xs].sort((a, b) => a - b), tope = 2 * o[o.length >> 1];
  return xs.reduce((a, x) => a + Math.min(x, tope), 0) / xs.length;
}
// Parte en lo previo y se acerca a lo medido a medida que hay más datos; k: cuántos datos vale lo previo
const ritmoMezcla = (previo, xs, k) => xs.length ? (k * previo + xs.length * ritmoMedia(xs)) / (k + xs.length) : previo;

// Tiempos de una sesión, con sus series en orden de hora. Dos marcas pegadas son una serie que se olvidó marcar: el tiempo
// se reparte entre ellas. Biseries y pausas largas no cuentan.
function ritmoSesion(xs) {
  const res = [];
  for (let i = 1; i < xs.length;) {
    let f = i; while (f + 1 < xs.length && xs[f + 1].t - xs[f].t < RITMO_JUNTAS) f++;
    const antes = xs[i - 1], grupo = xs.slice(i, f + 1), n = grupo.length, seg = (xs[f].t - antes.t) / n;
    const igual = grupo.every(x => x.ex === antes.ex && x.pos === antes.pos), tipo = igual ? 'serie' : 'ejercicio';
    if (seg >= RITMO_JUNTAS && seg <= RITMO_MAX[tipo] && (igual || n === 1) && ![antes, ...grupo].some(x => x.bi))
      grupo.forEach(x => res.push({ ex: x.ex, sid: x.sid, n: x.n, tipo, seg }));
    i = f + 1;
  }
  return res;
}
let RITMO = null;
function ritmo() {
  const sid = S.sesionId || null;
  if (RITMO && RITMO.de === HISTORIA && RITMO.sid === sid) return RITMO;
  const porSes = new Map(), porEx = new Map(), veces = { comp: [], iso: [] }, cambios = [];
  HISTORIA.filter(x => !x.drop_de && x.sesion_id !== sid && EX[x.ejercicio_id])
    .map(x => ({ ex: x.ejercicio_id, sid: x.sesion_id, n: x.numero, pos: x.posicion, bi: !!x.biserie_con || esCardio(x.ejercicio_id), // el cardio dura lo que dura: no enseña cuánto descansa
     t: Date.parse(x.hecha_en) / 1000 }))
    .sort((a, b) => a.t - b.t || a.n - b.n)
    .forEach(x => { const l = porSes.get(x.sid); if (l) l.push(x); else porSes.set(x.sid, [x]); });
  const metas = {}; RUT.forEach(r => r.slots.forEach(d => { if (d.descanso) d.alts.forEach(a => { metas[a] = d.descanso; }); }));
  porSes.forEach(xs => ritmoSesion(xs).forEach(m => {
    const l = porEx.get(m.ex); if (l) l.push(m); else porEx.set(m.ex, [m]);
    const tipo = EX[m.ex].comp ? 'comp' : 'iso';
    if (m.tipo === 'serie') veces[tipo].push(m.seg / (HACER_SEG + (metas[m.ex] || descTipo(tipo)))); else cambios.push(m);
  }));
  RITMO = { de: HISTORIA, sid, porEx, cambio: CAMBIO_SEG, listo: new Map(), veces: { comp: ritmoMezcla(1, veces.comp.slice(-40), 6), iso: ritmoMezcla(1, veces.iso.slice(-40), 6) } };
  // cambiar de ejercicio: lo que se demora de más frente a una serie normal del ejercicio que sigue
  const u = cambios.slice(-30), serie = m => { const tipo = EX[m.ex].comp ? 'comp' : 'iso'; return serSeg(tipo, metas[m.ex] || descTipo(tipo), m.ex); };
  if (u.length) RITMO.cambio = (6 * CAMBIO_SEG + u.length * Math.max(0, ritmoMedia(u.map(m => m.seg)) - u.reduce((a, m) => a + serie(m), 0) / u.length)) / (6 + u.length);
  return RITMO;
}
// Segundos de la serie n de un ejercicio, con su descanso. Va de lo general a lo propio: la meta, cómo descansa la persona en
// ese tipo de ejercicio, en ese ejercicio y en esa serie (con el cansancio, la última suele pedir más que la segunda).
function serSeg(tipo, desc, ex, n = 0) {
  const R = ritmo(), clave = `${tipo}|${desc}|${ex}|${n}`; if (R.listo.has(clave)) return R.listo.get(clave);
  const ms = (R.porEx.get(ex) || []).filter(m => m.tipo === 'serie'), seg = xs => xs.map(m => m.seg);
  const suyo = ritmoMezcla((HACER_SEG + desc) * (R.veces[tipo] || 1), seg(ms.slice(-12)), 4);
  const s = n ? ritmoMezcla(suyo, seg(ms.filter(m => m.n === n).slice(-6)), 3) : suyo;
  R.listo.set(clave, s); return s;
}
// Minutos de n series de un ejercicio de la rutina, cuando ya van «hechas»; y los de cambiar de ejercicio
function serMins(d, n, hechas = 0, desc = d.descanso || descTipo(d.type), ex = d.alts[0]) {
  if (esCardio(ex)) return n * minSlot(d);
  let s = 0; for (let i = 1; i <= n; i++) s += serSeg(d.type, desc, ex, hechas + i);
  return s / 60;
}
const cambioMins = () => ritmo().cambio / 60;

// Cuánto descansó antes de la serie que viene: la última vez (la misma serie, si la hizo) y en promedio. Es la hora entre
// marcas menos lo que dura la serie, por eso va con ≈. null si no hay con qué comparar.
function descansoAntes() {
  const j = S.restEnd ? restDonde() : null; if (j == null || !DAY[j] || isDone(j)) return null;
  if (j !== S.restSlot && biPartner(j) === S.restSlot) return null;
  const tipo = j === S.restSlot ? 'serie' : 'ejercicio', ms = (ritmo().porEx.get(exIdOf(j)) || []).filter(m => m.tipo === tipo); if (!ms.length) return null;
  const ult = ms.filter(m => m.sid === ms[ms.length - 1].sid), n = logsFor(j).length + 1;
  const txt = s => `≈${mmss(Math.max(0, Math.round((s - SERIE_SEG) / 5) * 5))}`;
  return { ult: txt((ult.find(m => m.n === n) || ult[ult.length - 1]).seg), prom: ms.length > 1 ? txt(ritmoMedia(ms.slice(-12).map(m => m.seg))) : null };
}
