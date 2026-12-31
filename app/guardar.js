// Lo que se guarda: la fila de escrituras (enCola), la sesión en curso en el celular (guardarTodo, restaurarSesion), cada serie
// (registrarSerie, cambiarSerie, borrarSerie, drops), terminar, y leer de vuelta el registro, las rutinas y los ajustes.
// Todo pasa por DB (app/datos/), que escribe primero en el celular y sube cuando hay señal.
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Hilo de la sesión en curso: las series que esperan en la fila saben a qué sesión pertenecen aunque ya se haya terminado
let hilo = { id: null };

// Las escrituras van en fila, en orden, para que una serie nunca llegue antes que su sesión.
let cola = Promise.resolve();
const enCola = f => { cola = cola.then(f).catch(e => { console.error(e); S.errorGuardar = String(e.message || e); }); return cola; };

// Rutinas: se guarda la que cambió (se compara con la última versión guardada).
const guardados = {};
const filaRut = (r, k) => { r.slots.forEach(d => { if (!d.id) d.id = nuevoId(); }); return { id: r.id, nombre: r.name, orden: k, slots: r.slots.filter(d => !d.recup) }; };
// Sesión en curso: queda en el celular (localStorage) para seguirla si el teléfono cierra la app.
const SNAP = ['sesionId','logs','order','alt','chosen','extra','lugar','hoyEx','lugMas','sinLugar','semMas','semPuesta','view','startAt','pausedAt','pausedTotal','salidaAt','salidaNo','limiteNo','bi','units','restPref','si','fold','minutes','busy','pre','pesosIniciales','guiaSesion','lastAct','home','recupNo','pend','pendDia','pendListo','comDia','restAt','restEnd','restLen','restSlot','restEx','restFin','restAviso','restLog','restDe','descansos','crono','cardioModo'];
// el modo ejemplo guarda su sesión en curso aparte, para no pisar la de la cuenta o el invitado
// el modo pruebas también: su sesión en curso no pisa la real
const claveSes = () => `gym-sesion-${PRUEBAS ? 'pruebas-' : ''}${DB && DB.cuenta.usuario() ? DB.cuenta.usuario().id : 'invitado'}`;
function guardarTodo() {
  if (!DB || S.pantalla) return;
  RUT.forEach((r, k) => {
    if (r.libre || r.auto) return; // entrenamiento libre y comodín: no son rutinas guardadas, viajan con la sesión en curso
    if (r.id === S.edNueva) return; // la que se está creando se guarda recién al aceptarla con Listo (Italo 2026-12-14)
    const f = filaRut(r, k), j = JSON.stringify(f);
    if (guardados[r.id] !== j) { guardados[r.id] = j; enCola(() => DB.rutinas.guardar(f).catch(e => { delete guardados[r.id]; throw e; })); } // si falló, se reintenta al próximo guardado
  });
  try {
    if (S.sesionId || S.logs.length || S.startAt) {
      const o = { rutId: RUT[S.rut] && RUT[S.rut].id }; SNAP.forEach(k => o[k] = S[k]);
      if (RUT[S.rut]) { o.slots = RUT[S.rut].slots; o.rutNombre = RUT[S.rut].name; }
      if (RUT[S.rut] && RUT[S.rut].libre) o.libreRut = { id: RUT[S.rut].id, name: RUT[S.rut].name, slots: RUT[S.rut].slots };
      if (RUT[S.rut] && RUT[S.rut].slots.some(d => d.recup)) o.recupSlots = RUT[S.rut].slots.filter(d => d.recup);
      if (RUT[S.rut] && RUT[S.rut].auto) o.autoRut = { id: RUT[S.rut].id, name: RUT[S.rut].name, slots: RUT[S.rut].slots, adap: RUT[S.rut].adap };
      localStorage.setItem(claveSes(), JSON.stringify(o));
    } else localStorage.removeItem(claveSes());
  } catch (e) { console.warn(e); }
}
let guardarT = 0;
const guardarLuego = () => { clearTimeout(guardarT); guardarT = setTimeout(guardarTodo, 600); };

// Se toma al marcar la serie, no al guardarla: si se termina la sesión al tiro, la fila igual sabe cuál era
const sesionDe = () => ({ h: hilo, r: RUT[S.rut] || {}, inicio: new Date(S.startAt || Date.now()).toISOString() });
async function asegurarSesion({ h, r, inicio }) {
  if (h === hilo && S.sesionId) return S.sesionId;
  if (h.id) return h.id;
  const ses = await DB.sesiones.iniciar({ rutina_id: r.id || null, rutina_nombre: r.name || null, inicio });
  h.id = ses.id;
  if (h === hilo) { S.sesionId = ses.id; guardarTodo(); }
  return ses.id;
}
function filaSerie(si, l) {
  const d = DAY[si], k = d.alts.indexOf(l.ex), pb = biPartner(si), u = unidadDe(si);
  return { ejercicio_id: l.ex, slot_id: d.id || null, opcion: k >= 0 && k < 3 ? LET[k] : null, posicion: pos(si),
    numero: logsFor(si).indexOf(l) + 1, peso: enUnidad(l.w, u), unidad: u, reps: l.r, rir: l.rir, biserie_con: pb != null ? (DAY[pb].id || null) : null };
}
function registrarSerie(si, l) {
  const f = filaSerie(si, l), ses = sesionDe(); l.n = f.numero;
  enCola(async () => { const sid = await asegurarSesion(ses); await DB.series.agregar({ ...f, id: l.id, sesion_id: sid, ...(usaCuerpo(l.ex) ? { peso_corporal_kg: l.corporal } : {}) }); });
}
function cambiarSerie(si, l) {
  if (!l.id) return; const f = filaSerie(si, l);
  enCola(() => DB.series.cambiar(l.id, { peso: f.peso, unidad: f.unidad, reps: f.reps, rir: f.rir }));
  (l.drops || []).forEach(dp => cambiarDrop(si, dp));
}
function borrarSerie(l) {
  [l, ...(l.drops || [])].forEach(x => { if (x.id) enCola(() => DB.series.borrar(x.id)); });
}
function renumerar(si) {
  logsFor(si).forEach((l, i) => { if (l.id && l.n !== i + 1) { l.n = i + 1; enCola(() => DB.series.cambiar(l.id, { numero: i + 1 })); } });
}
function registrarDrop(si, l, dp) {
  const u = unidadDe(si), d = DAY[si], ses = sesionDe();
  const f = { ejercicio_id: l.ex, slot_id: d.id || null, posicion: pos(si), numero: l.n || logsFor(si).indexOf(l) + 1, peso: enUnidad(dp.w, u), unidad: u, reps: dp.r, rir: 0, drop_de: l.id };
  enCola(async () => { const sid = await asegurarSesion(ses); await DB.series.agregar({ ...f, id: dp.id, sesion_id: sid, ...(usaCuerpo(l.ex) ? { peso_corporal_kg: l.corporal ?? null } : {}) }); });
}
function cambiarDrop(si, dp) {
  if (!dp.id) return; const u = unidadDe(si);
  enCola(() => DB.series.cambiar(dp.id, { peso: enUnidad(dp.w, u), unidad: u, reps: dp.r }));
}
// los ejercicios agregados solo por hoy (Pendiente de la semana, día comodín) salen de la rutina al dejarla,
// también si se deja sin haber anotado series
function sacarRecup() { const sl = RUT[S.rut] && RUT[S.rut].slots; if (sl) for (let i = sl.length - 1; i >= 0; i--) if (sl[i].recup) sl.splice(i, 1); }
function terminarSesion() {
  const h = hilo, hubo = S.logs.length > 0; verAprende();
  if (S.sesionId) h.id = S.sesionId;
  hilo = { id: null };
  const salida = S.salidaAt;
  const des = notasDescansos(S.descansos), notas = des ? { notas: des } : {};
  // el id se mira al llegar su turno: la primera serie puede estar creando la sesión todavía
  enCola(() => !h.id ? null : salida ? DB.sesiones.cambiar(h.id, { fin: new Date(salida).toISOString(), ...notas }) : DB.sesiones.terminar(h.id, notas));
  if (hubo) { S.lastDone = S.rut; if (RUT[S.rut]) RUT[S.rut].last = fechaTxt(new Date()); }
  sacarRecup();
  try { localStorage.removeItem(claveSes()); } catch {}
  enCola(async () => { await recargarRegistro(); renderFondo(); });
}

// Lee del celular lo necesario para la progresión, el conteo semanal y el calendario.
// todas las series guardadas (sin borrar), para comparar un entrenamiento anterior con los de antes
let HISTORIA = [];
// Una lectura a la vez: si llega otro pedido mientras lee, queda una sola lectura más para después (nunca dos mezcladas).
let leyendo = null, leerOtra = null;
function recargarRegistro() {
  if (!leyendo) return leyendo = leerRegistro().finally(() => { leyendo = null; });
  return leerOtra = leerOtra || leyendo.catch(() => {}).then(() => { leerOtra = null; return recargarRegistro(); });
}
let diaLeido = null; // el conteo de la semana depende del día: si cambió, se vuelve a leer aunque no haya novedades
async function leerRegistro() {
  diaLeido = new Date().toDateString();
  const sid = S.sesionId;
  // toda la historia, leída una sola vez: de ahí salen los récords, la vez anterior de cada ejercicio y las 12 semanas
  const historia = await DB.series.entre('', '9999'), porEj = new Map(); HISTORIA = historia;
  historia.forEach(x => { const l = porEj.get(x.ejercicio_id); if (l) l.push(x); else porEj.set(x.ejercicio_id, [x]); });
  await Promise.all(Object.keys(EX).map(async id => {
    if (!porEj.has(id)) { EX[id].last = null; return; }
    // con las sesiones de ejemplo sumadas manda la regla de esa capa (lo real antes que lo de ejemplo)
    const u = EJEMPLO ? (await DB.series.ultimaVez(id, { sinSesion: sid }))?.series : ultimaDe(porEj.get(id), sid);
    const ss = (u || []).filter(x => !x.drop_de);
    EX[id].last = ss.length ? { w: kgDe(ss[ss.length - 1].peso, ss[ss.length - 1].unidad) ?? 0, ws: ss.map(x => kgDe(x.peso, x.unidad) ?? 0), r: ss.map(x => x.reps ?? 0), rir: ss.map(x => x.rir ?? null), corporal: usaCuerpo(id) ? ss.map(x => x.peso_corporal_kg) : undefined, pos: ss[0].posicion ?? null, jump: false } : null;
    if (ss.length) EX[id].last.jump = esSalto(id, EX[id].last.w, porEj.get(id).filter(x => x.sesion_id !== ss[0].sesion_id && x.hecha_en < ss[0].hecha_en), sid);
  }));
  const lunes = lunesDe(new Date()), desde = new Date(lunes); desde.setDate(desde.getDate() - 7 * 12);
  const ses = await DB.sesiones.listar({ desde: desde.toISOString() });
  const d0 = desde.toISOString(), d1 = new Date(Date.now() + 864e5).toISOString(), ser = historia.filter(x => x.hecha_en >= d0 && x.hecha_en < d1);
  calcFuerza(ser, desde);
  calcRecords(historia, sid); // récords: toda la historia
  calcActividad(historia); // rachas y calendario de Progreso
  const porSes = {};
  ser.forEach(x => { if (!x.drop_de) (porSes[x.sesion_id] = porSes[x.sesion_id] || []).push(x); });
  BASE = {}; BASE_DIR = {};
  ser.forEach(x => {
    if (x.drop_de || x.sesion_id === sid || new Date(x.hecha_en) < lunes) return;
    const e = EX[x.ejercicio_id]; if (!e) return;
    e.p.forEach(m => { BASE[m] = (BASE[m] || 0) + 1; BASE_DIR[m] = (BASE_DIR[m] || 0) + 1; }); e.s.forEach(m => BASE[m] = (BASE[m] || 0) + .5);
  });
  PEND = pendientesSemana(ses, ser, lunes, sid); PEND_LISTO = true;
  armarComodin();
  RUT.forEach(r => { r.last = null; });
  HIST = ses.filter(s => porSes[s.id]).map(s => {
    const k = RUT.findIndex(r => r.id === s.rutina_id), xs = porSes[s.id], f = new Date(s.inicio);
    if (k >= 0 && !RUT[k].last) RUT[k].last = fechaTxt(f);
    const bien = xs.filter(x => x.rir === 1 || x.rir === 2 || (x.rir === 0 && EX[x.ejercicio_id] && !EX[x.ejercicio_id].comp)).length;
    const conRir = xs.filter(x => !serieEnSeg(x.ejercicio_id, x.rir)).length; // las series por tiempo no llevan RIR: no cuentan en el esfuerzo
    return { f, fin: s.fin ? new Date(s.fin) : null, notas: s.notas || null, k, id: s.id, rid: s.rutina_id, nombre: s.rutina_nombre || (k >= 0 ? RUT[k].name : 'Sesión'), n: xs.length, nc: xs.filter(x => esCardio(x.ejercicio_id)).length, cardio: xs.reduce((t, x) => t + (esCardio(x.ejercicio_id) ? x.reps || 0 : 0), 0), sd: setsRut(k) ? Math.min(1, xs.length / setsRut(k)) : 1, ri: conRir ? bien / conRir : 1, ser: xs.map(x => ({ ex: x.ejercicio_id, rir: x.rir })) };
  }).sort((a, b) => a.f - b.f);
  const ult = [...HIST].reverse().find(h => h.k >= 0 && h.id !== sid);
  S.lastDone = ult ? ult.k : RUT.length - 1;
  // ejercicios de las rutinas (quietos y en movimiento): se piden para que el service worker las guarde y se vean sin señal
  pedirDibujos();
}
function pedirDibujos() { RUT.forEach(r => r.slots.forEach(d => d.alts.forEach(a => (IMG[a] ? [IMG[a], movDe(a, 'avif')] : []).forEach(src => { const im = new Image(); im.src = src; })))); }
// Los datos personales de la cuenta. Si es mujer, los ejercicios y el muñeco de Inicio pasan a su versión
function ponerPerfil(perfil) {
  S.perfil = perfil || {}; const ella = S.perfil.sexo === 'mujer';
  if (ella === ELLA) return;
  ELLA = ella; ponerDibujos(); pedirDibujos(); window.MUNECO3D.cuerpo(S.perfil.sexo);
}

// ¿La última vez se subió el peso? La sesión que sigue valida ese salto (plan, en index.html; regla de Italo 2026-11-24).
// Solo un salto normal: una diferencia grande suele ser otra rutina con otro rango, no una subida.
function esSalto(id, w, antes, sinSesion) {
  const ss = ultimaDe(antes, sinSesion).filter(x => !x.drop_de), u = ss[ss.length - 1], de = u ? kgDe(u.peso, u.unidad) ?? 0 : 0;
  return de > 0 && w - de > .6 && w - de <= Math.max(2 * stepOf(EX[id]), de * .15);
}
// Series de la última sesión en que se hizo un ejercicio, sin contar la de hoy (igual que DB.series.ultimaVez)
function ultimaDe(filas, sinSesion) {
  let u = null;
  for (const x of filas) if (x.sesion_id !== sinSesion && (!u || x.hecha_en > u.hecha_en)) u = x;
  return u ? filas.filter(x => x.sesion_id === u.sesion_id).sort((a, b) => a.numero - b.numero) : [];
}

async function cargarRutinas() {
  const filas = await DB.rutinas.listar();
  const idRut = RUT[S.rut] && RUT[S.rut].id; // se mira después de leer: puede haber cambiado mientras tanto
  const enSesion = (S.startAt || S.logs.length) && RUT[S.rut] ? RUT[S.rut].slots : null;
  const ed = S.edSheet && RUT[S.edRut], edId = ed && S.ed != null && ed.slots[S.ed] ? ed.slots[S.ed].id : null;
  const lib = RUT.find(r => r.libre), aut = RUT.filter(r => r.auto), borr = S.edNueva && RUT.find(r => r.id === S.edNueva);
  RUT.length = 0; Object.keys(guardados).forEach(k => delete guardados[k]);
  filas.forEach(f => {
    const slots = (f.slots || []).map(d => ({ ...d, alts: (d.alts || []).filter(a => EX[a]) })).filter(d => d.alts.length);
    const r = { id: f.id, name: f.nombre, last: null, slots, creado: f.creado_en };
    RUT.push(r); guardados[r.id] = JSON.stringify(filaRut(r, RUT.length - 1));
  });
  // sin rutinas también vale: si la persona las borró todas, no se crea una de relleno (Italo 2026-12-14)
  // la rutina que se está creando todavía no está en la nube: se conserva y Editar sigue apuntando a ella
  if (borr && !RUT.some(r => r.id === borr.id)) RUT.push(borr);
  if (borr && S.edSheet) S.edRut = RUT.indexOf(borr);
  if (lib) RUT.push(lib);
  RUT.push(...aut);
  if (idRut) S.rut = Math.max(0, RUT.findIndex(r => r.id === idRut));
  if (enSesion) {
    if (RUT[S.rut] && RUT[S.rut].id === idRut) {
      const de = enSesion[S.si] && enSesion[S.si].alts[S.alt[S.si] ?? 0]; calzarSesion(S.rut, enSesion);
      if (DAY[S.si] && exIdOf(S.si) !== de) S.draft = makeDraft(S.si);
    } else if (!S.logs.length) { if (S.sesionId) terminarSesion(); resetSession(true); S.home = true; } // se borró desde otro dispositivo antes de marcar algo
  }
  // Editar sigue en la misma rutina y en el mismo ejercicio; si ya no están, se cierra
  if (ed) {
    S.edRut = RUT.findIndex(r => r.id === ed.id);
    if (S.edRut < 0) { S.edSheet = false; S.edRut = S.rut; S.ed = null; S.pick = null; S.altSheet = false; }
    else if (edId) { const j = RUT[S.edRut].slots.findIndex(d => d.id === edId); S.ed = j < 0 ? null : j; if (j < 0) { S.pick = null; S.altSheet = false; } }
  }
  useDay(S.edSheet ? S.edRut : S.rut);
  await cargarAjustes();
}
// Metas y diseño de la cuenta. El tema también: se guarda en la cuenta (así lo puede
// cambiar el conector de IA y sigue a la persona en otro celular) y se copia al dispositivo.
async function cargarAjustes() {
  const a = await DB.ajustes.leer();
  // con «Series por semana» abierta no se pisa lo que se está editando: se guarda al cerrar
  if (!S.metasVer) META = metasDe(a.metas);
  S.yo = a.yo || {}; S.pesos = a.pesos || {}; S.habitos = a.habitos || {}; S.metasMias = a.metasMias || {}; S.inicio = a.inicio || {}; S.fotosFis = a.fotosFis || {};
  ponerPerfil(a.perfil); S.foto = fotoValida(a.foto); S.guia = a.guia || {}; S.aviso = a.aviso || {}; S.notif = a.notif || {}; S.notas = a.notas || {}; S.racha = a.racha || {}; if (!S.filVer) ponerFiltro(a.filtro);
  S.semana = semNorm(a.semana); S.semRecup = a.semanaComodin; S.comodinAparte = a.comodinAparte === true; S.comodinNo = a.comodinNo || null;
  S.temporada = a.temporada || null; S.semanas = a.semanas || {}; S.lugarBase = a.lugar || null; S.lugares = a.lugares || {}; S.rutLugar = a.rutLugar || {}; S.versiones = a.versiones || {}; S.carpetas = a.carpetas || {}; S.rutCarpeta = a.rutCarpeta || {}; S.adapta = a.adapta || null;
  S.diseno = a.diseno || {}; usarDiseno(); fisCargar(); // sin esperar: las fotos no detienen lo demás
  const tema = S.diseno.tema;
  if (Object.hasOwn(TEMAS, tema || '') && document.documentElement.dataset.theme !== tema) {
    aplicarTema(tema);
    try { localStorage.setItem(CLAVE_TEMA, tema); } catch {}
  }
  const acabado = S.diseno.acabado;
  if (Object.hasOwn(ACABADOS, acabado || '') && document.documentElement.dataset.acabado !== acabado) {
    aplicarAcabado(acabado);
    try { localStorage.setItem(CLAVE_ACABADO, acabado); } catch {}
  }
  const fondo = S.diseno.fondo;
  if (Object.hasOwn(FONDOS, fondo || '') && document.documentElement.dataset.fondo !== fondo) {
    aplicarFondo(fondo);
    try { localStorage.setItem(CLAVE_FONDO, fondo); } catch {}
  }
}
// La sesión en curso guarda todo por número de ejercicio. Si la rutina cambió desde otro dispositivo (o con el conector de IA),
// esos números ya no calzan: se buscan por su id y cada serie, opción y orden de hoy sigue con el suyo (2026-12-24).
// antes: los ejercicios como estaban en la sesión. Uno que ya no está en la rutina se queda solo por hoy si tiene series.
function calzarSesion(k, antes) {
  useDay(k);
  const sl = RUT[k].slots, usado = id => antes.some(d => d.id === id);
  const lugar = antes.map((d, i) => {
    const j = sl.findIndex(x => x.id === d.id); if (j >= 0) return j;
    // el mismo ejercicio en el mismo lugar, creado de nuevo con otro id
    if (sl[i] && !usado(sl[i].id) && String(sl[i].alts) === String(d.alts)) return i;
    return d.recup || S.logs.some(l => l.si === i) ? sl.push({ ...d, recup: true }) - 1 : null;
  });
  antes.forEach((d, i) => {
    if (lugar[i] == null || S.alt[i] == null && !S.chosen[i] && !S.logs.some(l => l.si === i)) return;
    const de = S.alt[i] ?? 0, a = Math.max(0, sl[lugar[i]].alts.indexOf(d.alts[de])); if (a !== de) S.alt[i] = a;
  });
  if (!lugar.some((j, i) => j !== i)) return;
  if (!S.edSheet && S.ed != null && lugar[S.ed] == null) { S.pick = null; S.altSheet = false; }
  if (!S.edSheet && S.ed != null) S.ed = lugar[S.ed] ?? null;
  S.view = S.view || antes.map((_, i) => i); // el orden de hoy no cambia
  correrSesion(i => lugar[i]);
}
// Aparta la sesión en curso que no deja abrir la app y la da por terminada. Devuelve cómo dejarla de nuevo en su lugar.
function apartarSesion() {
  const clave = claveSes(); let t = null; try { t = localStorage.getItem(clave); } catch {}
  if (!t) return null;
  try { localStorage.removeItem(clave); } catch {}
  let o = {}; try { o = JSON.parse(t) || {}; } catch {}
  RUT.length = 0; S.rut = 0; resetSession(true); S.home = true; S.irRutina = false;
  if (o.sesionId) enCola(() => DB.sesiones.terminar(o.sesionId));
  return () => { try { localStorage.setItem(clave, t); } catch {} };
}
function restaurarSesion() {
  let o = null; try { o = JSON.parse(localStorage.getItem(claveSes())); } catch { o = null; }
  if (!o) return;
  if (o.libreRut && !RUT.some(r => r.id === o.libreRut.id)) RUT.push({ ...o.libreRut, libre: true, last: null });
  if (o.autoRut && !RUT.some(r => r.id === o.autoRut.id)) { for (let i = RUT.length - 1; i >= 0; i--) if (RUT[i].auto && !RUT[i].adap === !o.autoRut.adap) RUT.splice(i, 1); RUT.push({ ...o.autoRut, auto: true, last: null }); }
  let k = RUT.findIndex(r => r.id === o.rutId);
  // la rutina se borró desde otro dispositivo en pleno entrenamiento: con series marcadas se sigue, como un entrenamiento sin rutina
  if (k < 0 && o.slots && o.slots.length && (o.logs || []).length) k = RUT.push({ id: o.rutId, name: o.rutNombre, slots: o.slots, libre: true, last: null }) - 1;
  // su rutina ya no existe y no hay series: se da por terminada. Una olvidada sigue viva: a las 5 horas se pregunta (revisarLimite)
  if (k < 0) {
    if (o.sesionId) { const fin = o.salidaAt || (o.lastAct && o.lastAct + SALIDA_EXTRA), des = notasDescansos(o.descansos), notas = des ? { notas: des } : {}; enCola(() => fin ? DB.sesiones.cambiar(o.sesionId, { fin: new Date(fin).toISOString(), ...notas }) : DB.sesiones.terminar(o.sesionId, notas)); }
    try { localStorage.removeItem(claveSes()); } catch {}
    return;
  }
  (o.recupSlots || []).forEach(d => { if (!RUT[k].slots.some(x => x.id === d.id)) RUT[k].slots.push(d); });
  SNAP.forEach(x => { if (x in o && o[x] !== undefined) S[x] = o[x]; });
  if (o.slots) calzarSesion(k, o.slots);
  S.rut = k; S.tab = 'hoy';
  if (!S.home) { S.home = true; S.irRutina = true; }
  return true;
}
