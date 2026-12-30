// Arma rutinas a la medida con ejercicios del catálogo (Italo 2026-12-09).
// Lógica pura, sin pantalla: la usa la ventana "Rutinas base" y la puede usar después la IA.
//
//   ArmarRutina.armar({ dias, minutos, objetivo, foco }, { EX, META })
//     dias: 2 a 6 (cuántas veces a la semana entrena: define cuántas rutinas y el volumen, no "Día 1, Día 2")
//     minutos: 45, 60 o 75 por sesión
//     objetivo: 'musculo' | 'fuerza' | 'forma' | 'peso'
//     series: series semanales por músculo a las que apunta; si no viene, las del objetivo
//     clase: 'completo' | 'torso' | 'pierna' | 'empuje' | 'tiron' arma un solo entrenamiento de esa clase y no un plan (Francois 2026-12-30)
//     vez: con clase, cuántas de esa clase ya tiene la persona: parte con otros ejercicios
//     ondula: true alterna días pesados y medios entre rutinas del mismo tipo (para fuerza)
//     ya: { músculo: series } que la persona ya hace en sus propias rutinas; se arma solo lo que falta (Francois 2026-12-29)
//     foco: zonas a priorizar, [] = equilibrado ('Pecho', 'Espalda', 'Pierna', 'Gluteo', 'Hombros', 'Brazos', 'Abdomen')
//     costo, cambio: minutos de una serie de un ejercicio (función) y de cambiar de ejercicio; si no vienen, los de partida
//     tope: series directas de un músculo en la semana que no se pasan
//     EX: catálogo (CATALOGO.EX); por: el catálogo de cada rutina, si cada una se hace en un lugar distinto; META: mínimo y máximo de series semanales por músculo
//   → { n, veces, rutinas: [{ n, slots: [{ alts, sets, reps }] }], semana: { músculo: series ponderadas } }
//
// Reglas que respeta (DECISIONES.md): cada slot con alternativas A/B/C de la misma familia (data/sustitutos.json);
// conteo ponderado (principal 1, secundario 0,5); rangos de reps para la regla de progresión con RIR 1-2;
// las rutinas se nombran por lo que trabajan, sin días numerados ni orden.
(function (raiz) {
  'use strict';
  const Parecido = raiz.Parecido || require('./parecido.js');

  // tipos de slot: qué patrones del catálogo sirven para cada uno
  const TIPOS = {
    rodilla: ['dominante_rodilla'], cadera: ['bisagra_cadera'], unilateral: ['unilateral_pierna'],
    cuad: ['extension_rodilla'], femoral: ['flexion_rodilla'], gemelo: ['flexion_plantar'],
    pecho: ['empuje_horizontal'], inclinado: ['empuje_inclinado'], hombro: ['empuje_vertical'],
    jalon: ['tiron_vertical'], remo: ['tiron_horizontal'], lateral: ['abduccion_hombro'],
    posterior: ['abduccion_horizontal'], aperturas: ['aduccion_horizontal'], triceps: ['extension_codo'],
    biceps: ['flexion_codo'], abdomen: ['flexion_tronco', 'anti_extension'], pullover: ['extension_hombro'],
  };
  // cada clase de rutina: los primeros "fijos" van siempre; el resto entra según lo que falte en la semana
  const CLASES = {
    // en cuerpo completo cada variante parte con básicos distintos, para que A, B y C no sean la misma rutina
    completo: { n: 'Cuerpo completo', fijos: 4, variantes: [['rodilla', 'pecho', 'jalon', 'cadera'], ['cadera', 'inclinado', 'remo', 'cuad'], ['rodilla', 'hombro', 'jalon', 'femoral']], tipos: ['rodilla', 'pecho', 'jalon', 'cadera', 'remo', 'hombro', 'lateral', 'femoral', 'biceps', 'triceps', 'abdomen', 'inclinado', 'gemelo', 'posterior', 'cuad', 'unilateral', 'aperturas'] },
    torso: { n: 'Torso', fijos: 4, tipos: ['pecho', 'remo', 'jalon', 'inclinado', 'hombro', 'lateral', 'posterior', 'triceps', 'biceps', 'aperturas', 'pullover'] },
    pierna: { n: 'Pierna', fijos: 3, tipos: ['rodilla', 'cadera', 'femoral', 'cuad', 'unilateral', 'gemelo', 'abdomen'] },
    empuje: { n: 'Empuje', fijos: 3, tipos: ['pecho', 'hombro', 'inclinado', 'lateral', 'triceps', 'aperturas'] },
    tiron: { n: 'Tirón', fijos: 3, tipos: ['jalon', 'remo', 'posterior', 'biceps', 'pullover', 'abdomen'] },
  };
  // cómo se reparten las rutinas según los días; letras solo para distinguir variantes, nunca un orden
  const REPARTO = {
    1: ['completo'],
    2: ['completo', 'completo'],
    3: ['completo', 'completo', 'completo'],
    4: ['torso', 'pierna', 'torso', 'pierna'],
    5: ['torso', 'pierna', 'empuje', 'tiron', 'pierna'],
    6: ['empuje', 'tiron', 'pierna', 'empuje', 'tiron', 'pierna'],
  };
  // Con rutinas propias, cada día que arma la app trabaja la mitad del cuerpo a la que más series le faltan. Es criterio.
  const ARRIBA = ['pecho', 'espalda', 'lat', 'post', 'bi', 'tri'], ABAJO = ['cuad', 'glu', 'isq', 'pant'], EMPUJE = ['pecho', 'lat', 'tri'], TIRON = ['espalda', 'post', 'bi'];
  function clasesPara(dias, falta0, objetivo) {
    const falta = { ...falta0 }, res = [];
    const pide = ms => { const xs = ms.filter(m => objetivo[m]); return xs.reduce((a, m) => a + Math.max(0, falta[m]) / objetivo[m], 0) / (xs.length || 1); };
    for (let i = 0; i < dias; i++) {
      const a = pide(ARRIBA), b = pide(ABAJO), e = pide(EMPUJE), t = pide(TIRON);
      const [c, ms] = i === dias - 1 && a > .3 && b > .3 ? ['completo', [...ARRIBA, ...ABAJO]] : b >= a ? ['pierna', ABAJO] : e - t > .4 ? ['empuje', EMPUJE] : t - e > .4 ? ['tiron', TIRON] : ['torso', ARRIBA];
      ms.forEach(m => falta[m] -= 5); res.push(c);
    }
    return res;
  }
  // zonas del foco → músculos (las mismas claves cortas del catálogo)
  const ZONAS = {
    Pecho: ['pecho'], Espalda: ['espalda'], Pierna: ['cuad', 'glu', 'isq', 'pant'], Gluteo: ['glu'],
    Hombros: ['lat', 'post', 'front'], Brazos: ['bi', 'tri'], Abdomen: ['abs'],
  };
  const OBJETIVOS = {
    // reps de compuestos y aislados, series semanales por músculo a las que apunta y series por slot (Franco 2026-12-28).
    // series: cerca de 10 para crecer (ACSM 2026) y 4 como mínimo que sirve cuando hay poco tiempo (Iversen 2021).
    // reps: entre 6 y 15 sirven para crecer (Iversen 2021). En fuerza, cerca del 80 % del máximo (ACSM 2026): son hasta 10
    // repeticiones al fallo (Nuzzo 2023), o sea 5 a 8 si se dejan 1 o 2 en reserva. 2 a 3 series por ejercicio (ACSM 2026).
    // peso: bajar de peso. 10 o más series semanales cuidan el músculo al comer menos (Roth 2022).
    musculo: { comp: [8, 12], iso: [10, 15], series: 10, setsComp: 3, setsIso: 2 },
    fuerza: { comp: [5, 8], iso: [8, 12], series: 10, setsComp: 3, setsIso: 2, pesado: true },
    forma: { comp: [10, 12], iso: [12, 15], series: 4, setsComp: 2, setsIso: 2 },
    peso: { comp: [8, 12], iso: [10, 15], series: 10, setsComp: 3, setsIso: 2 },
  };
  // quien parte aprende más fácil en máquinas y poleas; para fuerza, los básicos con barra
  const EQ_PARTE = ['Máquina', 'Polea', 'Smith', 'Mancuernas', 'Sin máquina', 'Barra', 'Banda elástica', 'Otro'];
  const EQ_FUERZA = ['Barra', 'Smith', 'Máquina', 'Mancuernas', 'Polea', 'Sin máquina', 'Banda elástica', 'Otro'];
  // músculos sin meta en la app que igual conviene cubrir: el mínimo de Iversen 2021
  const EXTRA = { abs: [4, 6] };
  const MINIMO = 4; // series semanales por músculo que van primero (Iversen 2021)

  // ejercicios que conviene poner primero en algunos tipos (si existen en el catálogo)
  const PREFIERE = {
    cadera: ['rumano_mancuernas', 'hip_thrust', 'peso_muerto_rumano'],
    cuad: ['extension_cuadriceps'],
  };
  const PREFIERE_GLUTEO = { cadera: ['hip_thrust', 'rumano_mancuernas'] };

  function opciones(tipo, EX, eqOrden, pref) {
    const pats = TIPOS[tipo], primero = (pref && pref[tipo]) || [];
    const lugar = id => { const i = primero.indexOf(id); return i < 0 ? 99 : i; };
    return Object.entries(EX).filter(([, e]) => pats.includes(e.pat))
      // primero los ejercicios básicos (los 61 de partida); los demás del catálogo completan las alternativas
      .sort(([ia, a], [ib, b]) => lugar(ia) - lugar(ib) || (b.b ? 1 : 0) - (a.b ? 1 : 0) || eqOrden.indexOf(a.eq) - eqOrden.indexOf(b.eq) || (b.comp - a.comp));
  }

  // A/B/C: la primera opción y las dos más parecidas de su misma familia (parecido.js); "vez" rota la A entre variantes
  function buscarAlts(tipo, EX, eqOrden, vez, pref) {
    const ops = opciones(tipo, EX, eqOrden, pref);
    if (!ops.length) return null;
    const a = ops[vez % Math.min(ops.length, 2)];
    return [a[0], ...Parecido.guardar(EX, a[0], [a[1].g])];
  }

  function armar(pref0, cat) {
    const EX = cat.EX, META = cat.META || {};
    const clase = CLASES[pref0.clase] ? pref0.clase : null, dias = clase ? 1 : Math.max(1, Math.min(6, +pref0.dias || 3));
    const obj = OBJETIVOS[pref0.objetivo] || OBJETIVOS.musculo;
    const foco = (pref0.foco || []).flatMap(z => ZONAS[z] || []);
    const eqOrden = obj.pesado ? EQ_FUERZA : EQ_PARTE;
    const pref = { ...(obj.pesado ? {} : PREFIERE), ...((pref0.foco || []).includes('Gluteo') ? PREFIERE_GLUTEO : {}) };
    const minutos = +pref0.minutos || 60;
    const costoSerie = pref0.costo || (e => (45 + (e.comp ? 150 : 75)) / 60), cambio = pref0.cambio ?? 2;

    // lo que la semana debería sumar por músculo (series ponderadas), sin pasar de la meta de la persona. Una zona priorizada
    // apunta al máximo de su meta y se cubre antes que el resto: el tiempo que toma sale de los demás músculos.
    const series = pref0.series || obj.series, objetivo = {}, falta = {};
    Object.entries({ ...EXTRA, ...META }).forEach(([m, r]) => {
      if (r) falta[m] = objetivo[m] = foco.includes(m) && !clase ? Math.max(r[0], r[1] || 0) : Math.min(r[0], series); // en un solo día el foco solo cambia el orden: no pasa de las series del objetivo
    });

    const ya = pref0.ya; if (ya) Object.keys(falta).forEach(m => falta[m] -= ya[m] || 0);
    const clases = clase ? [clase] : ya ? clasesPara(dias, falta, objetivo) : REPARTO[dias];
    const veces = {}; // cuántas rutinas de cada clase van, para nombrarlas A, B…
    clases.forEach(c => veces[c] = (veces[c] || 0) + 1);
    const visto = {};
    const por = cat.por || [], tope = pref0.tope || Infinity, dir = {}; // dir: series directas de la semana
    const pasa = (id, n) => EX[id].p.some(m => objetivo[m] && (dir[m] || 0) + n > tope), cuenta = (id, n) => EX[id].p.forEach(m => { dir[m] = (dir[m] || 0) + n; });
    const rutinas = clases.map((c, i) => {
      const k = visto[c] = (visto[c] || 0) + 1;
      return { i, clase: c, vez: k - 1 + (clase ? +pref0.vez || 0 : 0), n: CLASES[c].n + (veces[c] > 1 ? ' ' + 'ABCDEF'[k - 1] : ''), slots: [], series: 0, minutos: 0 };
    });
    // cuántas veces se usó cada tipo en la semana, para variar el ejercicio entre rutinas parecidas
    const usosTipo = {}, armadas = new Map(); // las opciones de un tipo no cambian mientras se arma: se buscan una vez
    const exDe = r => por[r.i] || EX, alternativas = (t, r, vez = 0) => { const E = exDe(r), k = `${por.indexOf(E)}${t}${vez % 2}`; if (!armadas.has(k)) armadas.set(k, buscarAlts(t, E, eqOrden, vez, pref)); const x = armadas.get(k); return x && [...x]; };
    if (clase && pref0.vez) CLASES[clase].tipos.forEach(t => usosTipo[t] = pref0.vez);

    const aporte = (id, sets) => {
      const e = EX[id], t = {};
      e.p.forEach(m => t[m] = (t[m] || 0) + sets);
      e.s.forEach(m => t[m] = (t[m] || 0) + sets * 0.5);
      return t;
    };
    const ganancia = (id, solo) => {
      const e = EX[id]; let g = 0;
      const va = m => solo && !solo.includes(m) ? 0 : Math.max(0, falta[m] || 0) / (objetivo[m] || 1);
      e.p.forEach(m => g += va(m));
      e.s.forEach(m => g += 0.5 * va(m));
      return g;
    };
    const poner = (r, tipo) => {
      const alts = alternativas(tipo, r, usosTipo[tipo]);
      if (!alts) return false;
      const e = EX[alts[0]];
      let sets = e.comp ? obj.setsComp : obj.setsIso;
      sets = Math.min(sets, Math.floor((minutos - r.minutos - cambio) / costoSerie(e)));
      if (sets < 2 || pasa(alts[0], sets)) return false;
      cuenta(alts[0], sets);
      usosTipo[tipo] = (usosTipo[tipo] || 0) + 1;
      const medio = pref0.ondula && r.vez % 2 === 1; // fuerza ondulante: un día pesado y otro medio (Moesgaard 2022)
      r.slots.push({ tipo, alts, sets, reps: [...(e.comp ? (medio ? OBJETIVOS.musculo.comp : obj.comp) : obj.iso)] });
      r.series += sets; r.minutos += cambio + sets * costoSerie(e);
      Object.entries(aporte(alts[0], sets)).forEach(([m, v]) => { if (m in falta) falta[m] -= v; });
      return true;
    };

    // 1) los básicos de cada rutina
    rutinas.forEach(r => {
      const c = CLASES[r.clase];
      (c.variantes ? c.variantes[r.vez % c.variantes.length] : c.tipos.slice(0, c.fijos)).forEach(t => { if (ya) { const a = alternativas(t, r, usosTipo[t]); if (!a || ganancia(a[0]) < .15) return; } poner(r, t); });
    });
    // 2) rondas: cada rutina suma el slot que más cubre lo que falta, mientras quepa
    //    (con zonas priorizadas, primero lo que cubre esas y después el resto)
    const rondas = solo => { for (let ronda = 0; ronda < 12; ronda++) {
      let puso = false;
      rutinas.forEach(r => {
        const libres = CLASES[r.clase].tipos.filter(t => !r.slots.some(s => s.tipo === t));
        let mejor = null, gMejor = 0.15;
        libres.forEach(t => {
          const alts = alternativas(t, r, usosTipo[t]);
          if (!alts || pasa(alts[0], 2) || r.minutos + cambio + 2 * costoSerie(EX[alts[0]]) > minutos) return;
          const g = ganancia(alts[0], solo);
          if (g > gMejor) { gMejor = g; mejor = t; }
        });
        if (mejor && poner(r, mejor)) puso = true;
      });
      if (!puso) break;
    } };
    // 3) si sobra tiempo y todavía falta, una serie más donde más rinde (máximo 4 por slot)
    const masSeries = solo => { for (let i = 0; i < 40; i++) {
      let mejor = null, gMejor = 0.25;
      rutinas.forEach(r => {
        r.slots.forEach(s => { if (s.sets < 4 && !pasa(s.alts[0], 1) && r.minutos + costoSerie(EX[s.alts[0]]) <= minutos) { const g = ganancia(s.alts[0], solo); if (g > gMejor) { gMejor = g; mejor = [r, s]; } } });
      });
      if (!mejor) break;
      const [r, s] = mejor;
      s.sets++; cuenta(s.alts[0], 1); r.series++; r.minutos += costoSerie(EX[s.alts[0]]);
      Object.entries(aporte(s.alts[0], 1)).forEach(([m, v]) => { if (m in falta) falta[m] -= v; });
    } };
    if (foco.length) { rondas(foco); masSeries(foco); }
    rondas(); masSeries();

    // 4) primero el mínimo de cada músculo (Iversen 2021) y después la meta: con poco tiempo, los básicos se llevaban los minutos y el
    //    hombro lateral o el bíceps quedaban cortos (auditoría 2026-12-31). Lo que no cabe sale de los músculos que tienen de sobra.
    if (!clase) alMinimo();
    function alMinimo() {
      const minimo = m => Math.min(MINIMO, objetivo[m]), lleva = m => objetivo[m] - falta[m], corto = () => Object.keys(falta).filter(m => objetivo[m] && lleva(m) < minimo(m) - 1e-9).sort((a, b) => lleva(a) - lleva(b));
      const suma = (r, s, n) => { const e = EX[s.alts[0]]; s.sets += n; cuenta(s.alts[0], n); r.series += n; r.minutos += n * costoSerie(e); Object.entries(aporte(s.alts[0], n)).forEach(([m, v]) => { if (m in falta) falta[m] -= v; }); };
      const saca = r => { // una serie de donde más sobra; una de 2 se va entera, con su cambio de ejercicio
        const xs = r.slots.map(s => { const n = s.sets > 2 ? 1 : s.sets, t = aporte(s.alts[0], n), ms = Object.keys(t).filter(m => objetivo[m]); return { s, n, queda: Math.min(...ms.map(m => (lleva(m) - t[m]) / minimo(m))) }; }).filter(x => x.queda >= 1).sort((a, b) => b.queda - a.queda || a.n - b.n);
        if (!xs.length || r.slots.length < 2) return false;
        const { s, n } = xs[0]; suma(r, s, -n); if (!s.sets) { r.slots.splice(r.slots.indexOf(s), 1); r.minutos -= cambio; } return true;
      };
      const foto = () => ({ f: { ...falta }, d: { ...dir }, r: rutinas.map(r => ({ slots: r.slots.map(s => ({ ...s })), series: r.series, minutos: r.minutos })), u: { ...usosTipo } });
      const vuelve = x => { Object.assign(falta, x.f); Object.keys(dir).forEach(m => { dir[m] = x.d[m] || 0; }); rutinas.forEach((r, i) => Object.assign(r, x.r[i], { slots: x.r[i].slots.map(s => ({ ...s })) })); Object.keys(usosTipo).forEach(k => { usosTipo[k] = x.u[k] || 0; }); };
      const debe = () => corto().reduce((a, m) => a + minimo(m) - lleva(m), 0), cabe = r => { while (r.minutos > minutos + 1e-9) if (!saca(r)) return false; return true; };
      for (let i = 0; i < 40; i++) {
        const m = corto(), antes = debe(), base = foto(); let mejor = null;
        const prueba = (r, pon) => { if (pon() !== false && cabe(r)) { const d = debe(); if (d < antes - .4 && (!mejor || d < mejor.d - 1e-9)) mejor = { d, x: foto() }; } vuelve(base); };
        for (const x of m) {
          const directo = Object.keys(TIPOS).some(t => { return rutinas.some(r => { const o = alternativas(t, r); return o && EX[o[0]].p.includes(x); }); }), sirve = e => e.p.includes(x) || !directo && e.s.includes(x); // sin equipo para trabajarlo directo, vale el de apoyo
          rutinas.forEach((r, k) => {
            r.slots.forEach((s, j) => { if (s.sets < 4 && sirve(EX[s.alts[0]])) prueba(r, () => suma(r, rutinas[k].slots[j], 1)); });
            CLASES[r.clase].tipos.filter(t => !r.slots.some(s => s.tipo === t)).forEach(t => {
              const alts = alternativas(t, r, usosTipo[t]); if (!alts || !sirve(EX[alts[0]])) return;
              prueba(r, () => { const e = EX[alts[0]]; usosTipo[t] = (usosTipo[t] || 0) + 1; const s = { tipo: t, alts, sets: 0, reps: [...(e.comp ? obj.comp : obj.iso)] }; r.slots.push(s); r.minutos += cambio; suma(r, s, 2); });
            });
          });
          if (mejor) break; // primero el que menos tiene
        }
        if (!mejor) break;
        vuelve(mejor.x);
      }
    }

    // compuestos pesados primero, aislados al final (el orden de la lista; se puede cambiar)
    const peso = s => { const e = EX[s.alts[0]]; return (e.comp ? 0 : 2) + (e.b ? 0 : 1) + (s.tipo === 'abdomen' ? 3 : 0); };
    rutinas.forEach(r => r.slots.sort((a, b) => peso(a) - peso(b)));

    const semana = {};
    rutinas.forEach(r => r.slots.forEach(s => Object.entries(aporte(s.alts[0], s.sets)).forEach(([m, v]) => semana[m] = (semana[m] || 0) + v)));
    return {
      n: clase ? CLASES[clase].n : nombrePlan(clases),
      veces: dias === 1 ? '1 vez por semana' : `${dias} veces por semana`,
      rutinas: rutinas.map(r => ({ n: r.n, slots: r.slots.map(({ alts, sets, reps }) => ({ alts, sets, reps })) })),
      semana,
    };
  }

  function nombrePlan(clases) {
    const u = [...new Set(clases)];
    if (u.length === 1 && u[0] === 'completo') return 'Cuerpo completo';
    if (u.join() === 'torso,pierna') return 'Torso y pierna';
    if (u.join() === 'empuje,tiron,pierna') return 'Empuje, tirón y pierna';
    return 'Torso, pierna, empuje y tirón';
  }

  const api = { armar, ZONAS: Object.keys(ZONAS), OBJETIVOS: Object.keys(OBJETIVOS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.ArmarRutina = api;
})(typeof window !== 'undefined' ? window : globalThis);
