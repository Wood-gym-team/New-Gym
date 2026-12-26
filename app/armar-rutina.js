// Arma rutinas a la medida con ejercicios del catálogo (Italo 2026-12-09).
// Lógica pura, sin pantalla: la usa la ventana "Rutinas base" y la puede usar después la IA.
//
//   ArmarRutina.armar({ dias, minutos, objetivo, foco }, { EX, META })
//     dias: 2 a 6 (cuántas veces a la semana entrena: define cuántas rutinas y el volumen, no "Día 1, Día 2")
//     minutos: 45, 60 o 75 por sesión
//     objetivo: 'musculo' | 'fuerza' | 'forma'
//     foco: zonas a priorizar, [] = equilibrado ('Pecho', 'Espalda', 'Pierna', 'Gluteo', 'Hombros', 'Brazos', 'Abdomen')
//     costo, cambio: minutos de una serie de un ejercicio (función) y de cambiar de ejercicio; si no vienen, los de partida
//     EX: catálogo (CATALOGO.EX), META: mínimo y máximo de series semanales por músculo
//   → { n, veces, rutinas: [{ n, slots: [{ alts, sets, reps }] }], semana: { músculo: series ponderadas } }
//
// Reglas que respeta (DECISIONES.md): cada slot con alternativas A/B/C del mismo patrón y músculo principal;
// conteo ponderado (principal 1, secundario 0,5); rangos de reps para la regla de progresión con RIR 1-2;
// las rutinas se nombran por lo que trabajan, sin días numerados ni orden.
(function (raiz) {
  'use strict';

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
  // zonas del foco → músculos (las mismas claves cortas del catálogo)
  const ZONAS = {
    Pecho: ['pecho'], Espalda: ['espalda'], Pierna: ['cuad', 'isq', 'pant'], Gluteo: ['isq'],
    Hombros: ['lat', 'post', 'front'], Brazos: ['bi', 'tri'], Abdomen: ['abs'],
  };
  const OBJETIVOS = {
    // reps de compuestos y aislados, cuánto del mínimo semanal apunta a cubrir y series por slot
    musculo: { comp: [8, 12], iso: [10, 15], vol: 0.85, setsComp: 3, setsIso: 2 },
    fuerza: { comp: [5, 8], iso: [8, 12], vol: 0.7, setsComp: 3, setsIso: 2, pesado: true },
    forma: { comp: [10, 12], iso: [12, 15], vol: 0.6, setsComp: 2, setsIso: 2 },
  };
  // quien parte aprende más fácil en máquinas y poleas; para fuerza, los básicos con barra
  const EQ_PARTE = ['Máquina', 'Polea', 'Smith', 'Mancuernas', 'Sin máquina', 'Barra', 'Banda elástica', 'Otro'];
  const EQ_FUERZA = ['Barra', 'Smith', 'Máquina', 'Mancuernas', 'Polea', 'Sin máquina', 'Banda elástica', 'Otro'];
  // series que caben en una sesión (compuestos 2-3 min de descanso, aislados 60-90 s)
  const SERIES_SESION = { 45: 13, 60: 17, 75: 21 };
  // músculos sin meta en la app que igual conviene cubrir un poco
  const EXTRA = { abs: [4, 6] };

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

  // A/B/C: la primera opción y hasta dos más del mismo patrón y músculo principal; "vez" rota la A entre variantes
  function alternativas(tipo, EX, eqOrden, vez, pref) {
    const ops = opciones(tipo, EX, eqOrden, pref);
    if (!ops.length) return null;
    const a = ops[vez % Math.min(ops.length, 2)];
    const mismas = ops.filter(([id, e]) => id !== a[0] && e.pat === a[1].pat && e.p[0] === a[1].p[0]);
    return [a[0], ...mismas.slice(0, 2).map(([id]) => id)];
  }

  function armar(pref0, cat) {
    const EX = cat.EX, META = cat.META || {};
    const dias = Math.max(1, Math.min(6, +pref0.dias || 3));
    const obj = OBJETIVOS[pref0.objetivo] || OBJETIVOS.musculo;
    const foco = (pref0.foco || []).flatMap(z => ZONAS[z] || []);
    const eqOrden = obj.pesado ? EQ_FUERZA : EQ_PARTE;
    const pref = { ...(obj.pesado ? {} : PREFIERE), ...((pref0.foco || []).includes('Gluteo') ? PREFIERE_GLUTEO : {}) };
    const minutos = +pref0.minutos || 60;
    const costoSerie = pref0.costo || (e => (45 + (e.comp ? 150 : 75)) / 60), cambio = pref0.cambio ?? 2;
    let tope = SERIES_SESION[minutos] || SERIES_SESION[60];
    if (obj.pesado) tope -= 2; // más descanso entre series

    // lo que la semana debería sumar por músculo (series ponderadas)
    const falta = {};
    Object.entries({ ...EXTRA, ...META }).forEach(([m, r]) => {
      if (!r) return;
      let f = obj.vol;
      if (foco.length) f *= foco.includes(m) ? 1.35 : 0.9;
      falta[m] = r[0] * f;
    });
    // Normaliza contra la meta sin foco. Así el peso del foco no se cancela al comparar candidatos.
    const objetivo = Object.fromEntries(Object.entries({ ...EXTRA, ...META }).filter(([, r]) => r)
      .map(([m, r]) => [m, r[0] * obj.vol]));

    const clases = REPARTO[dias];
    const veces = {}; // cuántas rutinas de cada clase van, para nombrarlas A, B…
    clases.forEach(c => veces[c] = (veces[c] || 0) + 1);
    const visto = {};
    const rutinas = clases.map(c => {
      const k = visto[c] = (visto[c] || 0) + 1;
      return { clase: c, vez: k - 1, n: CLASES[c].n + (veces[c] > 1 ? ' ' + 'ABC'[k - 1] : ''), slots: [], series: 0, minutos: 0 };
    });
    // cuántas veces se usó cada tipo en la semana, para variar el ejercicio entre rutinas parecidas
    const usosTipo = {};

    const aporte = (id, sets) => {
      const e = EX[id], t = {};
      e.p.forEach(m => t[m] = (t[m] || 0) + sets);
      e.s.forEach(m => t[m] = (t[m] || 0) + sets * 0.5);
      return t;
    };
    const ganancia = id => {
      const e = EX[id]; let g = 0;
      e.p.forEach(m => g += Math.max(0, falta[m] || 0) / ((objetivo[m] || 1)));
      e.s.forEach(m => g += 0.5 * Math.max(0, falta[m] || 0) / ((objetivo[m] || 1)));
      return g;
    };
    const poner = (r, tipo) => {
      const alts = alternativas(tipo, EX, eqOrden, usosTipo[tipo] || 0, pref);
      if (!alts) return false;
      const e = EX[alts[0]];
      let sets = e.comp ? obj.setsComp : obj.setsIso;
      sets = Math.min(sets, tope - r.series, Math.floor((minutos - r.minutos - cambio) / costoSerie(e)));
      if (sets < 2) return false;
      usosTipo[tipo] = (usosTipo[tipo] || 0) + 1;
      r.slots.push({ tipo, alts, sets, reps: [...(e.comp ? obj.comp : obj.iso)] });
      r.series += sets; r.minutos += cambio + sets * costoSerie(e);
      Object.entries(aporte(alts[0], sets)).forEach(([m, v]) => { if (m in falta) falta[m] -= v; });
      return true;
    };

    // 1) los básicos de cada rutina
    rutinas.forEach(r => {
      const c = CLASES[r.clase];
      (c.variantes ? c.variantes[r.vez % c.variantes.length] : c.tipos.slice(0, c.fijos)).forEach(t => poner(r, t));
    });
    // 2) rondas: cada rutina suma el slot que más cubre lo que falta, mientras quepa
    for (let ronda = 0; ronda < 12; ronda++) {
      let puso = false;
      rutinas.forEach(r => {
        if (tope - r.series < 2) return;
        const libres = CLASES[r.clase].tipos.filter(t => !r.slots.some(s => s.tipo === t));
        let mejor = null, gMejor = 0.15;
        libres.forEach(t => {
          const alts = alternativas(t, EX, eqOrden, usosTipo[t] || 0, pref);
          if (!alts || r.minutos + cambio + 2 * costoSerie(EX[alts[0]]) > minutos) return;
          const g = ganancia(alts[0]);
          if (g > gMejor) { gMejor = g; mejor = t; }
        });
        if (mejor && poner(r, mejor)) puso = true;
      });
      if (!puso) break;
    }
    // 3) si sobra tiempo y todavía falta, una serie más donde más rinde (máximo 4 por slot)
    for (let i = 0; i < 40; i++) {
      let mejor = null, gMejor = 0.25;
      rutinas.forEach(r => {
        if (r.series >= tope) return;
        r.slots.forEach(s => { if (s.sets < 4 && r.minutos + costoSerie(EX[s.alts[0]]) <= minutos) { const g = ganancia(s.alts[0]); if (g > gMejor) { gMejor = g; mejor = [r, s]; } } });
      });
      if (!mejor) break;
      const [r, s] = mejor;
      s.sets++; r.series++; r.minutos += costoSerie(EX[s.alts[0]]);
      Object.entries(aporte(s.alts[0], 1)).forEach(([m, v]) => { if (m in falta) falta[m] -= v; });
    }

    // compuestos pesados primero, aislados al final (el orden de la lista; se puede cambiar)
    const peso = s => { const e = EX[s.alts[0]]; return (e.comp ? 0 : 2) + (e.fat === 'alta' ? 0 : 1) + (s.tipo === 'abdomen' ? 3 : 0); };
    rutinas.forEach(r => r.slots.sort((a, b) => peso(a) - peso(b)));

    const semana = {};
    rutinas.forEach(r => r.slots.forEach(s => Object.entries(aporte(s.alts[0], s.sets)).forEach(([m, v]) => semana[m] = (semana[m] || 0) + v)));
    return {
      n: nombrePlan(clases),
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
