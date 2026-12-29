// Versión de revisión (artifact de Claude): reemplaza a app/datos/ solo en ese HTML.
// Capa de datos de REVISIÓN: misma interfaz que app/datos/index.js, pero todo en memoria
// (con copia en localStorage si el navegador lo deja). No habla con Supabase.
window.crearDatosDemo = async function ({ claveLocal } = {}) {
  // clave aparte: el modo pruebas de la app real guarda su copia en gym-pruebas-<cuenta> (Italo 2026-12-16)
  const CLAVE = claveLocal || 'gym-demo-v4'; // v4: sesiones en orden de fecha (avance de fuerza); v3: 12 semanas con ejemplos de buen cumplimiento (v2: series en la semana actual)
  const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36));
  const ahora = () => new Date().toISOString();
  let T = null;
  try { T = JSON.parse(localStorage.getItem(CLAVE)); } catch { T = null; }
  if (!T || !T.rutinas) T = sembrar();
  // semana de ejemplo (2026-12-10): lunes, miércoles y viernes con las 3 rutinas; se agrega una vez también a datos ya guardados
  if (!T.ajustes) T.ajustes = {};
  const aj = T.ajustes.invitado || { id: 'invitado', datos: {} };
  if (!aj.datos) aj.datos = {};
  if (!('semana' in aj.datos)) {
    const ids = Object.values(T.rutinas).filter((r) => !r.borrado).sort((a, b) => a.orden - b.orden).map((r) => r.id);
    aj.datos.semana = [[ids[0]], [], [ids[1]], [], [ids[2]], [], []].map((l) => l.filter(Boolean));
    T.ajustes.invitado = aj;
  }
  const persistir = () => { try { localStorage.setItem(CLAVE, JSON.stringify(T)); } catch {} };
  persistir();
  const oyentes = new Set();
  const estado = { nube: true, sincronizando: false, ultimaSync: null, error: null, pendientes: 0, debeEntrar: false };
  const avisar = () => { for (const f of oyentes) { try { f({ ...estado, usuario: null }); } catch (e) { console.error(e); } } };
  const copia = (f) => JSON.parse(JSON.stringify(f));
  const vivas = (xs) => xs.filter((f) => !f.borrado);
  function guardar(tabla, fila) {
    const f = { ...fila, actualizado_en: ahora() };
    if (!f.creado_en) f.creado_en = f.actualizado_en;
    if (f.borrado === undefined) f.borrado = false;
    T[tabla][f.id] = f; persistir(); setTimeout(avisar, 0);
    return copia(f);
  }
  function cambiar(tabla, id, c) { const a = T[tabla][id]; if (!a) throw new Error(`No existe ${tabla} ${id}`); return guardar(tabla, { ...a, ...c, id }); }
  const borrar = (tabla, id) => cambiar(tabla, id, { borrado: true });
  const todas = (t) => vivas(Object.values(T[t])).map(copia);

  const rutinas = {
    listar: async () => todas('rutinas').sort((a, b) => a.orden - b.orden),
    obtener: async (id) => { const r = T.rutinas[id]; return r && !r.borrado ? copia(r) : null; },
    guardar: async (r) => guardar('rutinas', { orden: 0, slots: [], ...r, id: r.id || nuevoId() }),
    borrar: async (id) => borrar('rutinas', id),
  };
  const sesiones = {
    iniciar: async ({ rutina_id = null, rutina_nombre = null, inicio = ahora() } = {}) => guardar('sesiones', { id: nuevoId(), rutina_id, rutina_nombre, inicio, fin: null, notas: null }),
    terminar: async (id, { notas } = {}) => cambiar('sesiones', id, { fin: ahora(), ...(notas !== undefined ? { notas } : {}) }),
    cambiar: async (id, c) => cambiar('sesiones', id, c),
    borrar: async (id) => borrar('sesiones', id),
    obtener: async (id) => { const s = T.sesiones[id]; return s && !s.borrado ? copia(s) : null; },
    listar: async ({ desde = '', hasta = '￿' } = {}) => todas('sesiones').filter((s) => s.inicio >= desde && s.inicio <= hasta).sort((a, b) => b.inicio.localeCompare(a.inicio)),
  };
  const series = {
    agregar: async (s) => guardar('series', { unidad: 'kg', peso: null, reps: null, rir: null, slot_id: null, opcion: null, posicion: null, drop_de: null, biserie_con: null, aviso_orden: null, hecha_en: ahora(), ...s, id: s.id || nuevoId() }),
    cambiar: async (id, c) => cambiar('series', id, c),
    borrar: async (id) => borrar('series', id),
    deSesion: async (sid) => todas('series').filter((f) => f.sesion_id === sid).sort((a, b) => (a.posicion ?? 0) - (b.posicion ?? 0) || a.numero - b.numero),
    async ultimaVez(ej, { sinSesion = null, hasta = '9999' } = {}) {
      const fs = todas('series').filter(f => f.ejercicio_id === ej && f.sesion_id !== sinSesion && f.hecha_en < hasta)
        .sort((a, b) => b.hecha_en.localeCompare(a.hecha_en));
      if (!fs.length) return null;
      const sid = fs[0].sesion_id;
      return { sesion: await sesiones.obtener(sid), series: fs.filter((f) => f.sesion_id === sid).sort((a, b) => a.numero - b.numero) };
    },
    entre: async (d, h) => todas('series').filter((f) => f.hecha_en >= d && f.hecha_en < h),
  };
  const ajustes = {
    leer: async () => { const a = T.ajustes.invitado; return a ? a.datos : {}; },
    guardar: async (c) => { const a = T.ajustes.invitado; return guardar('ajustes', { ...(a || {}), id: 'invitado', datos: { ...(a ? a.datos : {}), ...c } }); },
  };
  const creados = new Set();
  const cuenta = {
    usuario: () => null,
    // Crear cuenta entra directo (Confirm email sigue apagado); acá se sigue sin cuenta real.
    crear: async (email, _clave, _nombre, pesoKg, sexo) => { creados.add(email.toLowerCase()); await ajustes.guardar({ perfil: { pesoKg, ...(sexo ? { sexo } : {}) } }); try { localStorage.setItem('gym-invitado-ok', '1'); } catch {} return { confirmarCorreo: false }; },
    reenviarConfirmacion: async () => {},
    entrar: async (email) => { throw new Error(creados.has(email.toLowerCase()) ? 'Email not confirmed' : 'En esta versión de revisión no se entra de verdad.'); },
    salir: async () => {},
  };
  window.reiniciarDemo = () => { try { localStorage.removeItem(CLAVE); Object.keys(localStorage).filter((k) => k.startsWith('gym-sesion')).forEach((k) => localStorage.removeItem(k)); } catch {} location.reload(); };
  // En la versión de revisión, Cuenta muestra los ajustes de administrador y quedan solo en este navegador.
  const CLAVE_APP = 'gym-config-app';
  const app = {
    copia() { try { return JSON.parse(localStorage.getItem(CLAVE_APP)) || {}; } catch { return {}; } },
    leer: async () => app.copia(),
    esAdmin: async () => true,
    // números inventados para ver el gráfico de Uso en la versión de revisión (de la semana más nueva a la más vieja)
    errores: async () => [],
    metricas: async (n = 12) => Array.from({ length: n }, (_, i) => {
      const f = new Date(); f.setDate(f.getDate() - ((f.getDay() + 6) % 7) - 7 * i);
      const nuevas = [2, 3, 1, 4, 2, 5, 3, 1, 2, 3, 1, 2][i % 12], activos = [5, 7, 6, 8, 6, 7, 5, 4, 5, 4, 3, 2][i % 12];
      return { semana: f.toISOString().slice(0, 10), cuentas_nuevas: nuevas, activos, sesiones: activos * 3, siguen_4_semanas: i < 4 ? null : Math.round(nuevas / 3) };
    }),
    async guardar(c) { const d = { ...app.copia(), ...c }; try { localStorage.setItem(CLAVE_APP, JSON.stringify(d)); } catch {} return d; },
  };
  // Comentarios de la burbuja: en la versión de revisión quedan solo en este navegador.
  const CLAVE_COM = 'gym-demo-comentarios';
  const leerCom = () => { try { return JSON.parse(localStorage.getItem(CLAVE_COM)) || []; } catch { return []; } };
  const guardarCom = (c) => { try { localStorage.setItem(CLAVE_COM, JSON.stringify(c)); } catch {} };
  const comentarios = {
    pendientes: () => 0,
    async enviar(c) { guardarCom([{ ...c, id: nuevoId(), email: 'tú (versión de revisión)', hecho_en: ahora(), creado_en: ahora(), resuelto: false }, ...leerCom()]); return { enviado: true }; },
    subir: async () => true,
    listar: async () => leerCom(),
    async marcar(id, resuelto) { guardarCom(leerCom().map((c) => (c.id === id ? { ...c, resuelto } : c))); },
  };
  return { cuenta, rutinas, sesiones, series, ajustes, app, comentarios, sincronizar: async () => false, estado: () => ({ ...estado, usuario: null }), alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); } };

  // ---- Datos de ejemplo: 3 rutinas y unas 12 semanas de sesiones ----
  function sembrar() {
    const t = { rutinas: {}, sesiones: {}, series: {}, ajustes: {} };
    const sl = (name, sets, reps, prio, type, alts) => ({ id: nuevoId(), name, sets, reps, prio, type, alts });
    const R = [
      ['Pecho · Hombro · Tríceps', [
        sl('Press plano', 3, [6, 10], 'alta', 'comp', ['press_banca_barra', 'press_banca_mancuernas', 'press_banca_smith']),
        sl('Press inclinado', 3, [8, 10], 'media', 'comp', ['press_inclinado_mancuernas', 'press_inclinado_barra', 'press_inclinado_smith']),
        sl('Aperturas', 2, [12, 15], 'baja', 'iso', ['cruce_polea', 'pec_deck', 'aperturas_mancuernas']),
        sl('Hombro lateral', 3, [12, 15], 'baja', 'iso', ['lateral_mancuernas', 'lateral_maquina', 'lateral_polea']),
        sl('Press de hombro', 2, [8, 12], 'media', 'comp', ['press_hombro_mancuernas', 'press_militar_sentado', 'press_hombro_maquina']),
        sl('Tríceps', 3, [10, 12], 'baja', 'iso', ['triceps_polea', 'triceps_maquina', 'triceps_banda']),
      ]],
      ['Espalda · Bíceps', [
        sl('Tirón vertical', 3, [6, 10], 'alta', 'comp', ['dominadas', 'dominadas_asistidas', 'jalon_pecho']),
        sl('Remo pesado', 3, [6, 8], 'alta', 'comp', ['remo_barra', 'remo_mancuernas_dos', 'remo_smith']),
        sl('Remo sentado', 2, [10, 12], 'media', 'comp', ['remo_polea_baja', 'remo_maquina', 'remo_pecho_apoyado']),
        sl('Hombro posterior', 3, [12, 15], 'baja', 'iso', ['face_pull', 'remo_cara_cuerda', 'face_pull_banda']),
        sl('Bíceps', 3, [10, 12], 'baja', 'iso', ['curl_barra_z', 'curl_mancuernas', 'curl_polea']),
      ]],
      ['Pierna', [
        sl('Sentadilla', 3, [6, 8], 'alta', 'comp', ['sentadilla', 'sentadilla_smith', 'sentadilla_mancuernas']),
        sl('Bisagra de cadera', 3, [8, 10], 'alta', 'comp', ['peso_muerto_rumano', 'rumano_mancuernas', 'rumano_smith']),
        sl('Unilateral', 2, [8, 12], 'media', 'comp', ['bulgara', 'bulgara_smith', 'bulgara_sin_peso']),
        sl('Cuádriceps', 2, [12, 15], 'baja', 'iso', ['extension_cuadriceps', 'sissy', 'prensa_pies_bajos']),
        sl('Femoral', 2, [10, 12], 'baja', 'iso', ['curl_femoral_sentado', 'curl_femoral_tumbado']),
        sl('Pantorrillas', 3, [10, 15], 'baja', 'iso', ['gemelos_de_pie', 'gemelos_smith', 'gemelos_barra']),
      ]],
    ];
    const KG = { press_banca_barra: 65, press_inclinado_mancuernas: 22, cruce_polea: 12.5, lateral_mancuernas: 8, press_hombro_mancuernas: 20, triceps_polea: 25,
      dominadas: 0, remo_barra: 55, remo_polea_baja: 50, face_pull: 20, curl_barra_z: 25, sentadilla: 80, peso_muerto_rumano: 70, bulgara: 14,
      extension_cuadriceps: 45, curl_femoral_sentado: 40, gemelos_de_pie: 60 };
    const ids = R.map(([nombre, slots], k) => { const id = nuevoId(); const n = ahora(); t.rutinas[id] = { id, nombre, orden: k, slots, creado_en: n, actualizado_en: n, borrado: false }; return id; });
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    // días hacia atrás en que se entrenó (más o menos 3 por semana, con una semana floja)
    // y en la semana actual: el lunes completa y hoy a la mañana una a medias (si hoy es lunes, solo la de hoy),
    // para que el muñeco "Semana" salga pintado con distintos niveles
    const lun = (hoy.getDay() + 6) % 7; // días desde el lunes
    const viejas = [27, 25, 23, 20, 18, 13, 11, 9, 6, 4, 2].filter(d => d > lun).map((d, i) => [d, i % 3, 99, 19]);
    const actuales = lun >= 1 ? [[lun, 0, 99, 19], [0, 1, 3, 8]] : [[0, 0, 3, 8]];
    // semanas más antiguas con buen cumplimiento, para ver cómo se ve (Italo 2026-12-03):
    // cada rutina dos veces (lun a sáb), algunas con menos días para que haya de todo
    const dias = { 2: 6, 5: 6, 6: 6, 7: 4, 8: 6, 9: 5, 10: 6, 11: 3 };
    const enBuena = d => Object.keys(dias).some(w => d <= lun + 7 * w && d > lun + 7 * w - 7);
    const buenas = Object.entries(dias).sort((a, b) => b[0] - a[0]).flatMap(([w, n]) =>
      [0, 1, 2, 3, 4, 5].slice(0, n).map(j => [lun + 7 * w - j, j % 3, 99, 19]));
    const vez = {};
    // en orden de fecha, para que el peso suba con el tiempo y se vea el avance de fuerza
    [...buenas, ...viejas.filter(([d]) => !enBuena(d)), ...actuales].sort((a, b) => b[0] - a[0]).forEach(([dAtras, k, hasta, hora]) => {
      const [nombre, slots] = R[k];
      const ini = new Date(hoy); ini.setDate(ini.getDate() - dAtras); ini.setHours(hora, 10, 0, 0);
      const sid = nuevoId(), iso = ini.toISOString();
      let reloj = ini.getTime() + 4 * 60e3, n = 0;
      slots.forEach((d, si) => {
        const ex = d.alts[0], v = vez[ex] = (vez[ex] || 0) + 1;
        const base = KG[ex] ?? 10, paso = base >= 40 ? 2.5 : base > 0 ? 1 : 0;
        // sube ~1,5% cada 2 sesiones (redondeado al equipo); el curl se estanca y el tríceps baja, para que haya de todo
        const ritmo = { curl_barra_z: 0, triceps_polea: -0.008 }[ex] ?? 0.015, st = base >= 40 ? 2.5 : 1;
        const peso = paso ? Math.round(base * (1 + ritmo * Math.floor((v - 1) / 2)) / st) * st : 0;
        const corta = (dAtras === 13 && si >= 3) || si >= hasta; // sesiones recortadas por tiempo
        if (corta) return;
        for (let s = 1; s <= d.sets; s++) {
          reloj += (d.type === 'comp' ? 150 : 80) * 1e3;
          const reps = Math.max(d.reps[0], d.reps[1] - (s - 1) - (v % 2));
          const rir = s === d.sets ? 1 : 2;
          const id = nuevoId(), h = new Date(reloj).toISOString();
          t.series[id] = { id, sesion_id: sid, ejercicio_id: ex, numero: s, peso, unidad: 'kg', reps, rir, slot_id: d.id, opcion: 'A', posicion: si + 1, drop_de: null, biserie_con: null, aviso_orden: null, hecha_en: h, creado_en: h, actualizado_en: h, borrado: false };
          n++;
        }
      });
      t.sesiones[sid] = { id: sid, rutina_id: ids[k], rutina_nombre: nombre, inicio: iso, fin: new Date(reloj + 120e3).toISOString(), notas: null, creado_en: iso, actualizado_en: iso, borrado: false };
    });
    return t;
  }
};
