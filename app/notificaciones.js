// Notificaciones (Francois, 2026-12-31): un solo botón y llegan todas, sin elegir por tipo. Como máximo una al día, más el fin del
// descanso si se salió de la app. Por qué estas y con qué estudios: docs/notificaciones.md.
// La app calcula los próximos avisos (acá está el plan) y los deja en la nube con su hora; la nube los manda si siguen siendo
// ciertos. Se cambian solos cada vez que cambia algo. Se carga ANTES que el código principal y comparte sus nombres (S, RUT…):
// se pueden usar dentro de las funciones, pero no al cargar el archivo.

// Frases de verdad, de entrevistas abiertas una por una (docs/notificaciones.md): `o` es lo que dijo, `t` la traducción.
// No agregues ninguna sin su fuente: hay muchas inventadas dando vueltas.
const FRASES = [
  { q: 'Jeff Nippard', t: 'Sé constante, entrena duro, diviértete.', o: 'be consistent, train hard, have fun', f: 'https://www.boxrox.com/7-things-i-wish-i-knew-when-i-started-lifting/' },
  { q: 'Arnold Schwarzenegger', t: 'Sin una meta, sin una visión, no tienes nada.', o: 'without a goal, without a vision, you have nothing', f: 'https://tim.blog/2023/10/03/arnold-schwarzenegger-be-useful-transcript/' },
  { q: 'Chris Bumstead', t: 'Darme más tiempo para recuperarme me hizo más fuerte.', o: 'Allowing myself to have more time to recover made me stronger', f: 'https://breakingmuscle.com/chris-bumstead-recovery-training-morning-routine/' },
  { q: 'David Goggins', t: 'Hazlo, y hazlo, y hazlo, y hazlo.', o: 'Do it and do it and do it and do it', f: 'https://singjupost.com/david-goggins-how-to-build-immense-inner-strength-transcript/' },
  { q: 'Arnold Schwarzenegger', t: 'La mayoría de mis lecciones las aprendí en el gimnasio.', o: 'Most of my lessons are learned in the gym', f: 'https://tim.blog/2023/10/03/arnold-schwarzenegger-be-useful-transcript/' },
];

// ---------- Qué avisos tocan ----------
const NOTIF_DIAS = 7; // sin abrir la app una semana, el plan guardado ya no es de fiar: de ahí en adelante, solo los de volver
const NOTIF_MEDIODIA = 12 * 60 + 30;
// Media hora antes de cuando suele llegar (la mitad de sus últimos entrenamientos). Con menos de 3 no se sabe: mediodía
function notifHora() {
  const xs = HIST.filter(h => h.id !== S.sesionId).slice(-20).map(h => h.f.getHours() * 60 + h.f.getMinutes()).sort((a, b) => a - b);
  return xs.length < 3 ? NOTIF_MEDIODIA : Math.min(21 * 60, Math.max(7 * 60, xs[xs.length >> 1] - 30));
}
const notifCuando = (n, min) => { const f = numDia(n); f.setHours(Math.floor(min / 60), min % 60, 0, 0); return f; };
const notifCorta = (t, n = 44) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
// Las rutinas puestas un día cualquiera. Después del último día del plan ya no se sabe
function notifRuts(n) {
  const l = lunesNum(n), d = n - l; if (l !== lunesHoy() && S.temporada && n > tempFin(S.temporada)) return [];
  return (l === lunesHoy() ? semDe(d) : semIds(d)).map(id => RUT.find(r => r.id === id)).filter(r => r?.slots.length);
}
const notifNom = rs => rs.map(r => notifCorta(sinPlan(r.name), rs.length > 1 ? 24 : 44)).join(' y ');
function notifDosis(rs, tipo) {
  const sl = rs.flatMap(r => r.slots), m = Math.round(sl.reduce((a, d) => a + serMins(d, serSem(d.sets, tipo)) + cambioMins(), 0));
  return `${plural(sl.length, 'ejercicio', 'ejercicios')}, unos ${m} min`;
}
const notifMus = rs => new Set(rs.flatMap(r => r.slots.flatMap(d => EX[d.alts[0]]?.p || [])));
// Lo mejor de los últimos 7 días: el ejercicio en que más subió su peso máximo. Solo si ya lo había hecho dos veces antes
function notifLogro() {
  const corte = Date.now() - 7 * 864e5, t = new Map();
  HISTORIA.forEach(x => {
    const id = x.ejercicio_id, kg = kgDe(x.peso, x.unidad); if (!EX[id] || x.drop_de || !(kg > 0) || !(x.reps > 0) || usaCuerpo(id) || esCardio(id) || x.rir == null) return;
    const o = t.get(id) || { a: 0, b: 0, ses: new Set() }; t.set(id, o);
    if (Date.parse(x.hecha_en) >= corte) o.b = Math.max(o.b, kg); else { o.a = Math.max(o.a, kg); o.ses.add(x.sesion_id); }
  });
  const mejor = [...t].filter(([, o]) => o.ses.size > 1 && o.b > o.a).sort((x, y) => y[1].b / y[1].a - x[1].b / x[1].a)[0]; if (!mejor) return null;
  const [id, o] = mejor, k = v => `${fmt(toU(v))} ${S.unit}`;
  return { titulo: `Subiste a ${k(o.b)}`, cuerpo: `En ${notifCorta(EX[id].n, 60)}. Tu máximo anterior era ${k(o.a)}.`, ruta: 'progreso' };
}
const notifFrase = n => { const x = FRASES[Math.floor(n / 7) % FRASES.length]; return { titulo: `«${x.t}»`, cuerpo: `${x.q}, traducido del inglés`, ruta: 'inicio' }; };

// Todos los avisos por venir, en orden de importancia dentro de cada hora: la nube manda el primero del día que siga siendo cierto.
// Las fechas de las condiciones van como «2026-12-31»: sin_entrenar_desde (no ha entrenado desde ese día) y cuenta_desde con minimo y maximo.
function notifLista() {
  const hoy = diaNum(new Date()), hora = notifHora(), xs = [], pon = (tipo, n, min, x) => xs.push({ tipo, cuando: notifCuando(n, min).toISOString(), ...x });
  const T = S.temporada, fin = T ? tempFin(T) : null;
  if (T && fin + 1 >= hoy && fin + 1 < hoy + 55) pon('plan', fin + 1, NOTIF_MEDIODIA, { titulo: 'Terminaste tu plan', cuerpo: 'Mira cómo te fue y arma el que sigue.', ruta: 'plan', cuenta_desde: claveDia(fin - 13), minimo: 1 });
  const logro = notifLogro();
  for (let n = hoy; n < hoy + NOTIF_DIAS; n++) {
    const l = lunesNum(n), d = n - l, rs = notifRuts(n), ya = ACTIV.dias.has(n) || n === hoy && enCursoAhora(), tipo = semTipo(l);
    if (rs.length) {
      if (!ya) pon('hoy', n, hora, { titulo: `Hoy toca ${notifNom(rs)}`, cuerpo: `${notifDosis(rs, tipo)}.${tipo === 'suave' ? ' Es tu semana de descarga.' : ''}`, ruta: 'inicio', sin_entrenar_desde: claveDia(n) });
    } else if (!ya) {
      // lo de ayer se puede hacer hoy solo si hoy está libre: nunca dos entrenamientos el mismo día. El lunes no se arrastra la semana pasada.
      // Si mañana tocan los mismos músculos, no se sugiere hacerlo hoy: necesitan descanso
      const ayer = d ? notifRuts(n - 1) : [];
      if (ayer.length && !ACTIV.dias.has(n - 1)) {
        const m = notifMus(notifRuts(n + 1)), choca = [...notifMus(ayer)].some(x => m.has(x));
        pon('salto', n, NOTIF_MEDIODIA, { titulo: `Ayer quedó ${notifNom(ayer)}`, cuerpo: choca ? 'Acomoda tu semana para no perderla.' : 'Hoy tienes el día libre: hazla hoy o muévela a otro día.', ruta: 'entrenamiento', sin_entrenar_desde: claveDia(n - 1) });
      }
      const meta = metaDias(l);
      if (d === 6 && meta > 1) pon('falta', n, NOTIF_MEDIODIA, { titulo: 'Te falta un día para cumplir tu semana', cuerpo: `Llevas ${meta - 1} de ${meta}. Hoy es el último para lograrlo.`, ruta: 'inicio', cuenta_desde: claveDia(l), minimo: meta - 1, maximo: meta - 1, sin_entrenar_desde: claveDia(n) });
      // dos días libres de la semana, siempre los mismos: el primero un logro suyo y el otro, una frase
      const libres = [0, 1, 2, 3, 4, 5].filter(k => !notifRuts(l + k).length), i = libres.indexOf(d);
      if (i === 0) pon('motiva', n, NOTIF_MEDIODIA, logro || notifFrase(n));
      else if (i > 0 && i === libres.length >> 1) pon('motiva', n, NOTIF_MEDIODIA, notifFrase(n));
    }
    const van = diasDe(l), meta = metaDias(l);
    if (d === 6 && l === lunesHoy() && van) {
      const racha = rachaDe('dias').actual;
      pon('semana', n, 19 * 60 + 30, { titulo: van >= meta ? `¡Cumpliste tu semana! ${van} de ${meta} días` : `Entrenaste ${plural(van, 'día', 'días')} esta semana`, cuerpo: van >= meta && racha > 1 ? `Llevas ${racha} semanas seguidas. Mira tu avance.` : 'Mira tu avance.', ruta: 'progreso', cuenta_desde: claveDia(l), minimo: van, maximo: van });
    }
  }
  // Volver: tres intentos cada vez más espaciados y después, silencio
  const r = notifRuts(hoy)[0] || RUT.find(x => !interna(x) && x.slots.length), sin = { sin_entrenar_desde: claveDia(hoy + 1) };
  pon('volver', hoy + 8, NOTIF_MEDIODIA, r ? { titulo: 'Tu rutina te espera', cuerpo: `Vuelve hoy con ${notifNom([r])}: ${notifDosis([r], 'normal')}.`, ruta: 'entrenamiento', ...sin } : { titulo: '¿Entrenas hoy?', cuerpo: 'Arma tu rutina en Woodgym y parte.', ruta: 'entrenamiento', ...sin });
  pon('volver', hoy + 15, NOTIF_MEDIODIA, { titulo: 'Retoma cuando quieras', cuerpo: ACTIV.dias.size ? 'Woodgym te propone cómo volver después de la pausa.' : 'Tu primer entrenamiento está a un toque.', ruta: 'entrenamiento', ...sin });
  pon('volver', hoy + 29, NOTIF_MEDIODIA, ACTIV.dias.size ? { titulo: 'Tu progreso sigue acá', cuerpo: `Tienes ${plural(ACTIV.dias.size, 'día entrenado', 'días entrenados')} en Woodgym. ¿Sumamos otro?`, ruta: 'inicio', ...sin } : { ...notifFrase(hoy + 29), ...sin });
  const ya = Date.now();
  return xs.filter(x => Date.parse(x.cuando) > ya).map((x, i) => [x, i]).sort(([a, i], [b, j]) => a.cuando.localeCompare(b.cuando) || i - j).map(([x]) => x);
}
// Con la app en segundo plano el celular no deja sonar nada: se le pide a la nube. Al volver, se cancela
function notifVivo() {
  const xs = [], ya = Date.now(), pon = (tipo, t, titulo, cuerpo) => { if (t > ya + 5e3) xs.push({ tipo, cuando: new Date(t).toISOString(), titulo, cuerpo, ruta: 'sesion' }); };
  if (S.restEnd && S.restLen) { const j = restDonde(), id = j != null && DAY[j] && exIdOf(j); pon('descanso', S.restEnd, 'Terminó tu descanso', EX[id] ? `Sigue con ${notifCorta(EX[id].n, 80)}.` : 'Sigue con tu entrenamiento.'); }
  const c = cardioAnda(); if (c && !c.pausa && cardioModo() === 'cuenta' && c.meta) pon('cardio', ya + (c.meta - cronoSeg(c)) * 1000, 'Terminó tu cardio', `Cumpliste ${minTxt(c.meta)}.`);
  if (enCursoAhora() && !S.pausedAt && S.lastAct && !c) pon('abierto', S.lastAct + SALIDA_PAUSA, 'Tu entrenamiento sigue abierto', 'Vuelve para seguir o para terminarlo.');
  return xs;
}

// ---------- Este celular ----------
const NOTIF_CLAVE = 'gym-notif'; // { u: de quién, e: dirección, dia: la última vez que se confirmó, l: huella de lo último que se subió }
const notifLee = () => { try { return JSON.parse(localStorage.getItem(NOTIF_CLAVE)) || {}; } catch { return {}; } };
const notifAnota = x => { try { if (x) localStorage.setItem(NOTIF_CLAVE, JSON.stringify(x)); else localStorage.removeItem(NOTIF_CLAVE); } catch {} };
const notifYo = () => DB && !PRUEBAS && !EJEMPLO && DB.avisos ? DB.cuenta.usuario() : null;
const notifOn = () => { const u = notifYo(); return !!u && notifLee().u === u.id && window.Notification?.permission === 'granted'; };
const esIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
function notifEstado() {
  if (!notifYo()) return DB && !DB.cuenta.usuario() ? 'cuenta' : 'no';
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return esIphone() && window.WG_INSTALAR?.estado() ? 'instalar' : 'no';
  if (Notification.permission === 'denied') return 'bloqueado';
  return notifOn() ? 'si' : S.notifF?.llave ? 'lista' : S.notifF?.falla || 'espera';
}
// La llave se pide antes de tocar el botón: así, si la nube no está lista, no se gasta el permiso, que se pregunta una sola vez
async function notifPreparar() {
  if (S.notifF?.llave || S.notifF?.pide || !notifYo() || !navigator.onLine) { if (!navigator.onLine && !S.notifF?.llave) S.notifF = { falla: 'red' }; return; }
  S.notifF = { ...S.notifF, pide: true, falla: null };
  try { S.notifF = { llave: await DB.avisos.llave() }; } catch (e) { S.notifF = { falla: e.estado === 0 ? 'red' : 'pronto' }; }
  if (S.pag === 'notif' || S.pag === 'resumen') renderFondo();
}
const notifBytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function notifSuscribir(llave) {
  const reg = await navigator.serviceWorker.ready, k = notifBytes(llave); let s = await reg.pushManager.getSubscription();
  if (s && s.options.applicationServerKey && String(new Uint8Array(s.options.applicationServerKey)) !== String(k)) { await s.unsubscribe(); s = null; }
  s = s || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
  await DB.avisos.guardarAparato(s.toJSON()); return s.endpoint;
}
async function notifApagar() {
  const { e, u } = notifLee(); notifAnota(null); clearTimeout(notifReloj);
  if (!e) return;
  try { if (notifYo()?.id === u) await DB.avisos.quitarAparato(e); } catch {}
  try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe(); } catch {} // sin esto, si la nube no contestó, seguirían llegando
}

// ---------- Subir ----------
let notifReloj = null, notifCola = Promise.resolve(), notifHayVivo = false;
const notifEnCola = f => (notifCola = notifCola.then(f).catch(e => { console.warn('notificaciones', e.message); }));
const notifZona = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const notifManda = (lista, grupo) => DB.avisos.guardar(lista.map(x => ({ ...x, zona: notifZona() })), grupo);
async function notifSubir() {
  clearTimeout(notifReloj); notifReloj = null;
  if (!notifOn() || S.pantalla || !yaSeSabe()) return;
  const hoy = claveDia(diaNum(new Date())); let a = notifLee();
  if (a.dia !== hoy) { // una vez al día se confirma la dirección: el navegador a veces la cambia
    const e = await notifSuscribir(S.notifF?.llave || await DB.avisos.llave()); if (!notifOn()) return;
    a = { ...a, e, dia: hoy, l: null }; notifAnota(a);
  }
  const xs = notifLista(), l = JSON.stringify(xs); if (l === a.l) return;
  await notifManda(xs, 'plan'); if (notifOn()) notifAnota({ ...notifLee(), l });
}
// Cada cambio de datos lo vuelve a pedir; se espera un poco para juntar varios
function notifProgramar(ms = 3000) { if (!notifOn()) return; clearTimeout(notifReloj); notifReloj = setTimeout(() => notifEnCola(notifSubir), ms); }
function notifVista() {
  if (!notifOn()) return;
  if (document.visibilityState === 'hidden') {
    const xs = S.pantalla ? [] : notifVivo(); if (xs.length) { notifHayVivo = true; notifEnCola(() => notifManda(xs, 'vivo')); }
    if (notifReloj) notifEnCola(notifSubir);
  } else { if (notifHayVivo) { notifHayVivo = false; notifEnCola(() => notifManda([], 'vivo')); } notifProgramar(); }
}
// Tocar un aviso abre lo que dice
function notifIr(ruta) {
  if (S.pantalla || S.edSheet || !ruta) return;
  if (ruta === 'plan' && S.temporada) planAbre();
  else if (ruta === 'sesion' && enCursoAhora()) Object.assign(S, { tab: 'hoy', home: false, pag: null });
  else Object.assign(S, { tab: { entrenamiento: 'hoy', plan: 'hoy', sesion: 'hoy', progreso: 'progreso' }[ruta] || 'inicio', home: true, pag: null });
  pagIr(0); render();
}
function notifArrancar() {
  document.addEventListener('visibilitychange', notifVista);
  DB.alCambiar(e => { if (!e.sincronizando) notifProgramar(); });
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.abrir) notifIr(e.data.abrir); });
  if (notifHayVivoAlAbrir()) notifEnCola(() => notifManda([], 'vivo'));
  notifProgramar();
}
const notifHayVivoAlAbrir = () => notifOn() && enCursoAhora(); // la app se cerró del todo durante un descanso y volvió a abrirse
function notifRuta() { // viene de tocar un aviso con la app cerrada: ?abrir=…
  const q = new URLSearchParams(location.search), r = q.get('abrir'); if (!r) return null;
  q.delete('abrir'); history.replaceState(history.state, '', location.pathname + (q.size ? '?' + q : '') + location.hash); return r;
}

// ---------- Pantalla ----------
const NOTIF_TXT = { si: 'Activadas', lista: 'Apagadas', espera: 'Apagadas', red: 'Apagadas', pronto: 'Apagadas', bloqueado: 'Bloqueadas en el celular', instalar: 'Primero instala la app', cuenta: 'Entra a tu cuenta para activarlas', no: 'No disponibles aquí' };
const notifFila = () => cuentaFila('notifAbrir', 'Notificaciones', NOTIF_TXT[notifEstado()]);
// un aviso como se ve en el celular
const notifMuestra = (x, pie) => `<div class="notif-m"><img src="iconos/icono-192.png" alt="" width="36" height="36"><span><b>${esc(x.titulo)}</b><span class="small">${esc(x.cuerpo)}</span>${pie ? `<span class="small muted">${pie}</span>` : ''}</span></div>`;
function notifPronto() { // el próximo que se sabe seguro que toca: los que dependen de no haber entrenado van igual, porque hoy es cierto
  const x = notifLista().find(y => y.tipo === 'hoy' || y.tipo === 'motiva'); if (!x) return '';
  const f = new Date(x.cuando), n = diaNum(f) - diaNum(new Date());
  return notifMuestra(x, `${n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : SEM_L[(f.getDay() + 6) % 7]} a las ${hhmm(+f)}`);
}
const NOTIF_AVISA = '<p class="small muted">Te llega como máximo una al día: qué toca hoy, lo que quedó pendiente, tus avances y frases para motivarte. Además, el fin de tu descanso si sales de la app.</p>';
function notifContenido() {
  const e = notifEstado(), F = S.notifF || {}, pie = '<p class="small muted">Las frases son citas de entrevistas públicas. Sus autores no tienen relación con Woodgym.</p>';
  if (e === 'si') return `<h2>Están activadas</h2>${notifPronto() ? `<span class="eyebrow">La próxima</span>${notifPronto()}` : ''}${NOTIF_AVISA}
    <button class="btn block" data-a="notifProbar" ${F.ocupado ? 'disabled' : ''}>${F.ocupado ? 'Enviando…' : 'Enviar una de prueba'}</button>
    ${F.probada ? '<p class="small" role="status">Enviada. Bloquea el celular: llega en unos 15 segundos.</p>' : ''}${F.error ? `<p class="small bad" role="alert">${esc(F.error)}</p>` : ''}
    <button class="btn ghost block" data-a="notifNo">Apagar notificaciones</button>${pie}`;
  const boton = `<button class="btn primary block" data-a="notifSi" ${e === 'lista' && !F.ocupado ? '' : 'disabled'}>${F.ocupado ? 'Activando…' : 'Activar notificaciones'}</button>`;
  const que = {
    lista: `${boton}<p class="small muted">Las apagas aquí cuando quieras.</p>`, espera: boton,
    red: '<p class="small">Necesitas señal para activarlas.</p><button class="btn block" data-a="notifAbrir">Reintentar</button>',
    pronto: '<p class="small" role="status">Todavía no están listas. Vuelve a mirar en unos días.</p>',
    bloqueado: `<p class="small">Las bloqueaste antes en este celular. Para activarlas: ${esIphone() ? 'Ajustes → Notificaciones → Woodgym → Permitir.' : 'mantén apretado el ícono de Woodgym → Información → Notificaciones → Permitir.'}</p>`,
    instalar: '<p class="small">En iPhone llegan solo con Woodgym instalada en tu pantalla de inicio. Instálala, ábrela desde ahí y vuelve aquí.</p><button class="btn primary block" data-a="instalarApp">Cómo instalarla</button>',
    cuenta: '<p class="small">Necesitas una cuenta para que te lleguen con la app cerrada.</p><button class="btn primary block" data-a="lgIr">Entrar o crear cuenta</button>',
    no: '<p class="small">Este navegador no recibe notificaciones. Prueba con Woodgym instalada en tu celular.</p>',
  }[e];
  return `<h2>Que no se te pase un entrenamiento</h2>${notifPronto() || notifMuestra({ titulo: 'Hoy toca Pierna', cuerpo: '6 ejercicios, unos 55 min.' }, 'Ejemplo')}${NOTIF_AVISA}${que}${F.error ? `<p class="small bad" role="alert">${esc(F.error)}</p>` : ''}${pie}`;
}
// Se ofrece al terminar un entrenamiento, que es cuando tiene sentido. Con «Ahora no» no vuelve a salir
function notifOferta() {
  if (S.notif?.no || !yaSeSabe()) return ''; const e = notifEstado(); if (e === 'espera') { notifPreparar(); return ''; }
  if (e !== 'lista') return '';
  return `<section class="card notif-of"><h3>¿Te aviso cuando toque el próximo?</h3>${notifPronto()}<div class="btn-row"><button class="btn ghost" data-a="notifDespues">Ahora no</button><button class="btn" data-a="notifSi" ${S.notifF?.ocupado ? 'disabled' : ''}>${S.notifF?.ocupado ? 'Activando…' : 'Activar'}</button></div></section>`;
}
const NOTIF_ACC = {
  notifAbrir() { S.pag = 'notif'; if (S.notifF && !S.notifF.llave) S.notifF = null; else if (S.notifF) S.notifF = { llave: S.notifF.llave }; notifPreparar(); pagIr(0); },
  notifDespues() { S.notif = { ...S.notif, no: true }; const notif = S.notif; enCola(() => DB.ajustes.guardar({ notif })); avisoBreve('Puedes activarlas en Cuenta → Notificaciones.'); },
  notifSi() {
    const { llave } = S.notifF || {}, u = notifYo(); if (!llave || !u || S.notifF.ocupado) return;
    S.notifF = { llave, ocupado: true };
    const permiso = Notification.requestPermission(); // al tiro: el iPhone solo pregunta si viene directo del toque
    (async () => {
      let error = null;
      try {
        if (await permiso !== 'granted') error = Notification.permission === 'denied' ? null : 'Falta que aceptes el permiso del celular.';
        else {
          const e = await notifSuscribir(llave); notifAnota({ u: u.id, e, dia: claveDia(diaNum(new Date())) }); await notifSubir();
          if (S.pag === 'resumen') avisoBreve('Listo, notificaciones activadas.');
        }
      } catch (err) { error = err.estado === 0 ? 'Sin conexión. Prueba de nuevo.' : 'No se pudieron activar. Prueba de nuevo.'; console.warn('notificaciones', err.message); window.GYM_ERRORES?.anotar(err, 'activar notificaciones'); }
      S.notifF = { llave, error }; if (error && S.pag === 'resumen') avisoBreve(error); render();
    })();
  },
  notifNo() { S.notifF = S.notifF?.llave ? { llave: S.notifF.llave } : null; notifApagar(); notifPreparar(); avisoBreve('Notificaciones apagadas en este celular.'); },
  notifProbar() {
    if (S.notifF?.ocupado) return; const llave = S.notifF?.llave; S.notifF = { llave, ocupado: true };
    const x = notifLista().find(y => y.tipo === 'hoy') || notifFrase(diaNum(new Date()));
    const { titulo, cuerpo, ruta } = x;
    notifManda([{ tipo: 'prueba', cuando: new Date(Date.now() + 8e3).toISOString(), titulo: x.tipo === 'hoy' ? titulo.replace('Hoy toca', 'Prueba: toca') : titulo, cuerpo, ruta }], 'prueba')
      .then(() => { S.notifF = { llave, probada: true }; }, e => { S.notifF = { llave, error: e.estado === 0 ? 'Sin conexión. Prueba de nuevo.' : 'No se pudo enviar. Prueba de nuevo.' }; }).then(() => render());
  },
};
