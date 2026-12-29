// Cuánto se parecen dos ejercicios, de 0 a 100 (Francois 2026-12-29). El método, sus fuentes y cómo se comprobó: docs/parecido.md.
// Lógica pura, sin pantalla: la usan la ventana de reemplazos, el armador de rutinas (armar-rutina.js) y las pruebas.
//
// La cuenta es el coeficiente de Gower (1971): cada criterio da de 0 a 1 y el parecido es su promedio. Los criterios salen de
// los estudios. Cuenta doble lo que, al cambiarlo, cambia qué músculo crece (articulaciones, músculos y ángulo). Ese doble es
// criterio nuestro: ningún estudio da un número. Lo especial (un lado, muy liviano, aguantar) cuenta solo si alguno lo tiene.
(function (raiz) {
  'use strict';
  const PESO = { art: 2, mus: 2, ang: 2, pos: 1, eq: 1, lado: 1, liv: 1, seg: 1 };
  const BUENO = 70; // desde aquí reemplaza bien; menos es «Parecido, no igual». También es criterio nuestro

  const iguales = (x, y) => { const n = x.filter(z => y.includes(z)).length; return n / (x.length + y.length - n); };
  const pesoMus = e => Object.fromEntries([...e.s.map(m => [m, 0.5]), ...e.p.map(m => [m, 1])]);
  function musculos(a, b) {
    const x = pesoMus(a), y = pesoMus(b), t = [...new Set([...Object.keys(x), ...Object.keys(y)])], suma = f => t.reduce((n, m) => n + f(x[m] || 0, y[m] || 0), 0);
    return suma(Math.min) / suma(Math.max);
  }
  // 0 el mismo; 1 del mismo tipo (la Smith también se parece a la barra); 2 otro tipo; 3 banda, que cambia la resistencia en el recorrido
  const TIPO = { Barra: 'libre', Mancuernas: 'libre', Smith: 'guiado', 'Máquina': 'guiado', Polea: 'guiado' };
  function equipoDist(a, b) {
    const A = a.m.c === 'cuerpo', B = b.m.c === 'cuerpo', banda = 'Banda elástica';
    if (A && B) return a.eq === b.eq ? 0 : 1;
    if (A !== B) return (A ? b : a).eq === banda ? 3 : 2;
    if (a.eq === b.eq) return 0;
    if (a.eq === banda || b.eq === banda) return 3;
    return TIPO[a.eq] && TIPO[a.eq] === TIPO[b.eq] || [a.eq, b.eq].sort().join() === 'Barra,Smith' ? 1 : 2;
  }
  // a y b son ejercicios del catálogo. Devuelve qué tan igual es cada criterio, de 0 a 1.
  function criterios(a, b) {
    const x = a.m, y = b.m, r = {
      art: iguales(x.a, y.a),
      mus: musculos(a, b),
      ang: x.g !== y.g ? 0 : (x.v || '') === (y.v || '') ? 1 : 0.5,
      pos: ((x.p === y.p) + (x.t === y.t) + (x.c === y.c)) / 3,
      eq: 1 - equipoDist(a, b) / 3,
    };
    if (x.u || y.u) r.lado = +(!x.u === !y.u);
    if (a.fac || b.fac) r.liv = +(!a.fac === !b.fac);
    if (a.seg || b.seg) r.seg = +(!a.seg === !b.seg);
    return r;
  }
  // Sin decimales. 100 es solo el mismo ejercicio; sin una articulación o un músculo en común es 0.
  function exacto(a, b) {
    if (a === b) return 100;
    if (!a.m || !b.m) return 0; // el cardio no se compara
    const c = criterios(a, b), k = Object.keys(c); if (!c.art || !c.mus) return 0;
    return Math.round(1e6 * k.reduce((n, x) => n + c[x] * PESO[x], 0) / k.reduce((n, x) => n + PESO[x], 0)) / 1e4; // redondeado para que un empate sea empate
  }
  const parecido = (a, b) => a === b ? 100 : Math.min(99, Math.round(exacto(a, b)));
  // Aparte del parecido: si se le puede subir el peso de a poco. Una banda o el cuerpo solo se parecen en el gesto, pero cuesta
  // más medir y subir la carga (Iversen 2021: el equipo convencional si lo hay; Jeff Nippard: que sea fácil progresar). Por eso
  // van después de los que sí, en su propio grupo, cuando el ejercicio de la persona sí usa carga (Francois 2026-12-29).
  // Dominadas y fondos se cargan con lastre o con ayuda: esos cuentan como los demás.
  const seCarga = e => !!e.m && (!!e.cuerpo || !!e.m.k || !(e.eq === 'Banda elástica' || e.fac || e.m.c === 'cuerpo' && ['Sin máquina', 'Otro', 'Barra'].includes(e.eq)));
  const cuestaSubir = (a, b) => seCarga(a) && !seCarga(b);
  // En qué grupo va: 0 reemplaza bien, 1 reemplaza bien pero cuesta subirle el peso, 2 parecido, no igual
  const grupo = (a, b) => exacto(a, b) < BUENO ? 2 : +cuestaSubir(a, b);
  const mismaMaquina = (a, b) => !!a.pu && a.pu === b.pu;
  // Todos los de esas familias que pueden reemplazar a id: por grupo y, dentro de cada uno, del más al menos parecido. La misma máquina va al final: ocupada no
  // sirve. Un ejercicio avanzado no reemplaza a uno que no lo es. Si empatan, antes el más común.
  function reemplazos(EX, id, familias, no = []) {
    const a = EX[id], mus = e => [...e.p, ...e.s];
    return Object.entries(EX).filter(([i, e]) => i !== id && !no.includes(i) && familias.includes(e.g) && mus(a).includes(e.p[0]) && mus(e).includes(a.p[0]) && (!e.dif || a.dif))
      .map(([i, e]) => ({ id: i, par: exacto(a, e), gr: grupo(a, e), pu: +mismaMaquina(a, e), b: +!e.b }))
      .sort((x, y) => x.pu - y.pu || x.gr - y.gr || y.par - x.par || x.b - y.b);
  }

  // Los n que quedan guardados en una rutina que arma la app: los más parecidos que se hacen con otro equipo, porque el del
  // principal está ocupado. Los que repiten equipo entran solo si no alcanza, y las bandas y el cuerpo solo, al final.
  function guardar(EX, id, familias, n = 2) {
    const xs = reemplazos(EX, id, familias).filter(x => x.par >= BUENO && !x.pu).map(x => x.id), eqs = [EX[id].eq], cuesta = x => cuestaSubir(EX[id], EX[x]) || EX[x].eq === 'Banda elástica', res = [], otra = x => !res.some(y => mismaMaquina(EX[x], EX[y]));
    for (const x of xs) if (res.length < n && !cuesta(x) && !eqs.includes(EX[x].eq)) { res.push(x); eqs.push(EX[x].eq); }
    for (const x of [...xs.filter(x => !cuesta(x)), ...xs]) if (res.length < n && !res.includes(x) && otra(x)) res.push(x);
    return res.sort((x, y) => xs.indexOf(x) - xs.indexOf(y));
  }

  const api = { PESO, BUENO, criterios, exacto, parecido, seCarga, cuestaSubir, grupo, reemplazos, guardar, mismaMaquina };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Parecido = api;
})(typeof window !== 'undefined' ? window : globalThis);
