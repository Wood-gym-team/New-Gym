// Cálculos de entrenamiento que salen de un estudio (Franco 2026-12-28). Los números están en data/fuerza.json y cada fuente,
// en ciencia/. Aquí no se agrega nada sin fuente: REGLAS.md 20 a 24 y docs/ciencia.md.
// Se carga ANTES que el código principal y comparte sus nombres (EX, DAY…): se pueden usar solo dentro de las funciones.
const FUERZA = CATALOGO.FUERZA;
// Subir la carga 2 a 10 % al pasar la meta de repeticiones (ACSM 2009). Dentro de ese rango usamos 6 %.
const SUBIDA = .06;
// Drop set: bajar 20 %, lo que usó la mayoría de los estudios de la revisión de Sødal 2023 (Jeff Nippard recomienda 30 a 50 %).
const BAJADA_DROP = .2;
// Series por músculo a la semana según la experiencia, recomendación de Jeff Nippard: menos de 1 año, de 1 a 4 y más de 4.
const SERIES_NIVEL = { principiante: [8, 12], intermedio: [8, 15], avanzado: [12, 20] };

// ---------- Fuerza estimada ----------
// Qué parte de tu máximo es un peso con el que llegas al fallo en `reps` repeticiones, de 0 a 1. Entre dos filas de la tabla se
// va en línea recta. null = fuera de lo que midieron los estudios.
function parteDelMax(id, reps) {
  const t = FUERZA[FUERZA.familias[EX[id]?.g] || 'general'], p = FUERZA.porcentaje;
  if (!(reps >= 1) || reps > t.at(-1)) return null;
  const i = Math.max(1, t.findIndex(r => reps <= r));
  return (p[i - 1] + (p[i] - p[i - 1]) * (reps - t[i - 1]) / (t[i] - t[i - 1])) / 100;
}
// Tu máximo estimado (1RM) según una serie. Sin RIR no se sabe qué tan cerca del fallo quedó: no se calcula.
function maxEstimado(id, kg, reps, rir) {
  if (!(kg > 0) || !(reps > 0) || rir == null) return null;
  const parte = parteDelMax(id, reps + rir);
  return parte ? kg / parte : null;
}
// Con qué peso harías `meta` repeticiones y te quedarían `reserva`, según una serie que ya hiciste
function pesoPara(id, kg, reps, rir, meta, reserva) {
  const max = maxEstimado(id, kg, reps, rir), parte = parteDelMax(id, meta + reserva);
  return max && parte ? max * parte : null;
}
// Lo mismo, llevado a lo que permite el equipo. Al bajar, siempre baja al menos un paso; sin dato, un paso.
function pesoMenor(id, kg, reps, rir, meta) {
  const st = stepOf(EX[id]), w = pesoPara(id, kg, reps, rir, meta, 1);
  return Math.max(st, Math.min(kg - st, w ? Math.floor(w / st + 1e-6) * st : kg - st));
}
const pesoMayor = (id, kg) => Math.max(kg + stepOf(EX[id]), roundTo(kg * (1 + SUBIDA), stepOf(EX[id])));
