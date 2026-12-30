// En qué día va cada rutina: una por día y con descanso entre las que trabajan lo mismo (Francois 2026-12-30: «¿desde cuándo un
// entrenador va a recomendar entrenar 2 veces al día?»). Lógica pura, sin pantalla: la usan crear el plan, cambiar cuántos días y
// adaptar la semana. Las reglas y sus fuentes: docs/planificacion.md («En qué día va cada rutina») y ciencia/numeros.json.
//
//   Reparto.ordenar(rs, dias, { previas, ciclo, hoy, suyos })
//     rs: [{ mus: { músculo: series directas } }] en el orden del plan
//     dias: los días en que se puede entrenar, 0 a 6 (lunes a domingo)
//     previas: { día: mus } lo que ya se entrenó; los días de la semana pasada van en negativo (-1 es el domingo)
//     ciclo: true si la semana se repite: el domingo queda al lado del lunes
//     hoy: si viene, se prefiere partir ese día
//     suyos: el día que ya tenía cada una, para no moverla sin motivo
//   → [día o null por cada rutina]. null: había menos días que rutinas y esa queda fuera.
(function (raiz) {
  'use strict';
  const PIERNAS = ['cuad', 'isq', 'glu', 'pant'];
  // Las piernas piden 48 a 72 horas y el tren superior suele estar listo en 24 (Sousa 2024): piernas dos días seguidos es lo que
  // más se evita; repetir otro músculo al día siguiente se evita si se puede. Cuánto pesa cada cosa es criterio.
  const PESA = { piernas: 100, resto: 12, junto: 2, orden: 1, fuera: 6, hoy: 4, mover: 3 };
  const SERIES_CUENTAN = 2; // con menos series directas no se toma como haber entrenado ese músculo

  const comunes = (a, b) => Object.keys(a).filter(m => a[m] >= SERIES_CUENTAN && b[m] >= SERIES_CUENTAN);
  function choque(a, b, separan) {
    if (separan !== 1) return 0;
    const ms = comunes(a, b);
    return (ms.some(m => PIERNAS.includes(m)) ? PESA.piernas : 0) + (ms.some(m => !PIERNAS.includes(m)) ? PESA.resto : 0) + PESA.junto;
  }
  function ordenar(rs, dias, { previas = {}, ciclo = false, hoy = null, suyos = null } = {}) {
    const D = [...new Set(dias)].sort((a, b) => a - b), n = Math.min(rs.length, D.length), pre = Object.entries(previas).map(([d, mus]) => [+d, mus]);
    let mejor = null, costo = Infinity;
    const puestos = []; // [día, rutina]
    const alFinal = () => {
      let c = 0;
      if (ciclo && puestos.length > 1) { const [a, x] = puestos[0], [z, y] = puestos[puestos.length - 1]; c += choque(rs[x].mus, rs[y].mus, a + 7 - z); }
      if (hoy != null && puestos.length && puestos[0][0] !== hoy) c += PESA.hoy;
      return c;
    };
    const seguir = (i, c) => {
      if (c >= costo) return;
      if (puestos.length === n) { const t = c + alFinal(); if (t < costo) { costo = t; mejor = puestos.map(x => [...x]); } return; }
      if (D.length - i < n - puestos.length) return;
      const d = D[i];
      for (let k = 0; k < rs.length; k++) {
        if (puestos.some(x => x[1] === k)) continue;
        const ant = puestos[puestos.length - 1];
        const mas = (ant ? choque(rs[ant[1]].mus, rs[k].mus, d - ant[0]) : 0) + pre.reduce((a, [p, mus]) => a + choque(mus, rs[k].mus, Math.abs(d - p)), 0)
          + (k > puestos.length ? PESA.orden * (k - puestos.length) : 0) + (k >= n ? PESA.fuera : 0) + (suyos && suyos[k] != null && suyos[k] !== d ? PESA.mover : 0);
        puestos.push([d, k]); seguir(i + 1, c + mas); puestos.pop();
      }
      seguir(i + 1, c); // ese día queda libre
    };
    seguir(0, 0);
    const res = rs.map(() => null); (mejor || []).forEach(([d, k]) => { res[k] = d; }); return res;
  }
  // Cuántos entrenamientos caben en lo que queda de la semana, en proporción: con 4 por semana y 5 días por delante, 3
  const cuantosQuedan = (n, hechos, dias) => Math.max(0, Math.min(n - hechos, dias, Math.max(1, Math.round(n * dias / 7))));

  const api = { ordenar, cuantosQuedan, choque, PIERNAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Reparto = api;
})(typeof window !== 'undefined' ? window : globalThis);
