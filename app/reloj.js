// Tiempo de la sesión: descanso y su aviso (sonido y vibración), cronómetro, llegada y salida. Lo mueve cada segundo el
// setInterval del final de index.html.
// Salió de index.html el 2026-12-23 sin cambiar el código. Se carga ANTES que el código principal y comparte sus nombres
// (S, EX, RUT, DAY…): se pueden usar dentro de las funciones, pero no al cargar el archivo.
// Meta de descanso de un ejercicio: la de este entrenamiento, la que guardó para siempre en su rutina, o la de partida
const restBase = si => descTipo(DAY[si].type);
const restSecs = si => (S.restPref && S.restPref[si]) || DAY[si].descanso || restBase(si);

// Descanso como cronómetro (Italo 2026-12-22): cuenta hacia arriba desde que marcas la serie, con una meta (2:30
// compuesto, 1:15 aislado). Al llegar a la meta suena un aviso y vibra; el tiempo sigue corriendo en rojo.
// Va en una barra sobre las pestañas mientras se está en la sesión (Francois 2026-12-30; antes, arriba de la serie que viene).
// «Ajustar» abre la ventana para cambiar la meta y «Seguir» lo termina; si no, se cierra al marcar la serie siguiente.
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const restIni = () => S.restAt || (S.restEnd ? S.restEnd - S.restLen * 1000 : null);
const restPasado = () => { const a = restIni(); return a ? Math.max(0, Math.round((Date.now() - a) / 1000)) : 0; };
// Ejercicio donde está la serie que viene: el mismo; si ya terminó, el siguiente que falte. No depende del que estés tocando.
function restDonde() {
  if (!S.restEnd) return null;
  const r = S.restSlot; if (r == null || !DAY[r]) return S.si;
  const cortados = cutSet(), falta = j => !isDone(j) && !cortados.has(j), pb = biPartner(r);
  if (pb != null && falta(pb)) return pb;
  if (!isDone(r)) return r;
  const v = viewOrder(), i = v.indexOf(r);
  return [...v.slice(i + 1), ...v.slice(0, i)].find(falta) ?? r;
}
function restHtml() {
  const t = restPasado(), sobre = S.restLen && t >= S.restLen, p = S.restLen ? Math.min(1, t / S.restLen) : 0, antes = descansoAntes();
  // abajo y siempre a la vista, como el entrenamiento en curso, con botones escritos (Francois 2026-12-30: con los tres puntos
  // «el usuario tiene que adivinar»)
  return `<div class="ses-barra des-barra" role="region" aria-label="Descanso"><div class="rest ${S.restIn ? 'enter' : ''}${sobre ? ' over' : ''}" id="restBox" style="--p:${p.toFixed(3)}"><span class="rest-x"><span class="rest-fila"><span class="rest-barra" aria-hidden="true"></span><span class="rest-t"><b id="restT">${mmss(t)}</b> / ${mmss(S.restLen)}</span></span><span class="rest-que"><span class="rest-va">Descanso</span><span class="rest-ya">Ya puedes seguir</span>${antes ? `<span class="rest-ult">Última vez ${antes.ult}</span>` : ''}</span></span><button class="rest-mas" data-a="restAbrir" aria-label="Ajustar el tiempo de descanso">Ajustar</button><button class="rest-sigue" data-a="restFin" aria-label="Terminar el descanso y seguir">Seguir</button></div></div>`;
}
// Ventana de los tres puntos: S.restF = { s: meta en segundos, siempre }. «Siempre» queda en el ejercicio de la rutina
// (slot.descanso); en Sin rutina, Comodín y lo agregado solo por hoy no hay dónde guardarlo y no se ofrece.
const REST_MIN = 15, REST_MAX = 600;
const restFijable = si => !!DAY[si] && !DAY[si].recup && !interna(RUT[S.rut]);
// El cambio se guarda en el ejercicio que puso el tiempo: entre dos, el del descanso más largo
const restDeQuien = () => S.restDe ?? S.restSlot ?? S.si;
function restSheet() {
  const F = S.restF, si = restDeQuien(), antes = descansoAntes();
  return `<div class="sheet-bg" data-a="restNo"><div class="sheet rest-sheet" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="restTitulo">
    <span class="eyebrow">${esc(DAY[si].name)}</span><h2 id="restTitulo">Tiempo de descanso</h2>
    <div class="rest-ctl"><button data-a="restPaso" data-v="-15" aria-label="15 segundos menos" ${F.s <= REST_MIN ? 'disabled' : ''}>−</button><b id="restMeta" aria-live="polite">${mmss(F.s)}</b><button data-a="restPaso" data-v="15" aria-label="15 segundos más" ${F.s >= REST_MAX ? 'disabled' : ''}>+</button></div>
    ${antes ? `<p class="small muted rest-antes">Última vez ${antes.ult}${antes.prom ? ` · Promedio ${antes.prom}` : ''}</p>` : ''}
    ${restFijable(si) ? `<div class="seg" role="group" aria-label="Cuánto dura el cambio">${[['', 'Este entrenamiento'], ['1', 'Siempre']].map(([v, l]) => `<button class="${F.siempre === !!v ? 'on' : ''}" data-a="restModo" data-v="${v}" aria-pressed="${F.siempre === !!v}">${l}</button>`).join('')}</div>` : ''}
    <div class="btn-row"><button class="btn ghost" data-a="restFin">Terminar descanso</button><button class="btn primary" data-a="restOk">Guardar</button></div>
  </div></div>`;
}
function restGuardar() {
  const F = S.restF, si = restDeQuien();
  S.restPref = { ...(S.restPref || {}) };
  if (F.siempre && restFijable(si)) {
    delete S.restPref[si];
    if (F.s === restBase(si)) delete DAY[si].descanso; else DAY[si].descanso = F.s;
  } else S.restPref[si] = F.s;
  S.restAt = restIni(); S.restLen = F.s; S.restEnd = S.restAt + F.s * 1000; S.restAviso = restPasado() >= F.s; S.restF = null;
}
const RELOJ_ACC = {
  restAbrir: () => { if (S.restEnd) S.restF = { s: S.restLen, siempre: false }; },
  restNo: () => { S.restF = null; },
  restPaso: v => { if (S.restF) S.restF.s = Math.min(REST_MAX, Math.max(REST_MIN, S.restF.s + +v)); },
  restModo: v => { if (S.restF) S.restF.siempre = !!v; },
  restOk: () => { if (S.restF && S.restEnd) restGuardar(); S.restF = null; },
  restFin: () => { S.restF = null; if (!S.restEnd) return; S.restAt = restIni(); S.restFin = Date.now(); S.restEnd = null; },
  sw() {
    if (!S.startAt) S.startAt = Date.now();
    else if (S.pausedAt) { S.pausedTotal = (S.pausedTotal || 0) + Date.now() - S.pausedAt; S.pausedAt = null; S.salidaAt = null; }
    else S.pausedAt = Date.now();
  },
  // corregir la hora de llegada y de salida cuando se olvidó parar el cronómetro (Italo 2026-12-10)
  horaAbrir() { S.horaVer = true; S.horaFin = S.finConf; S.finConf = false; },
  horaNo() { S.horaVer = false; S.horaFinProp = null; if (S.horaFin) { S.finConf = true; S.horaFin = false; } },
  horaOk() { horaGuardar(); S.horaVer = false; S.salidaProp = null; S.horaFinProp = null; if (S.horaFin) { S.finConf = true; S.horaFin = false; } },
  // aviso de salida: se propone la hora de la última serie + 5 min (Italo 2026-12-10)
  salidaSi() { if (S.salidaProp) { S.pausedAt = Math.max(S.salidaProp, S.startAt); S.salidaAt = S.pausedAt; } S.salidaProp = null; S.finConf = true; },
  salidaCambiar() { S.horaFinProp = S.salidaProp; S.salidaProp = null; S.horaVer = true; },
  salidaNo() { S.salidaNo = S.lastAct; S.salidaProp = null; },
  // a las 5 horas (Franco 2026-12-27): corregir cuánto duró y terminar, o seguir
  limitePaso(v) { if (S.limite) S.limite.min = Math.min(Math.floor(limiteMax()), Math.max(1, S.limite.min + +v)); },
  limiteNo() { S.limite = null; S.limiteNo = Date.now(); S.salidaNo = S.lastAct; },
  limiteFin() {
    if (!S.limite) return;
    // el tiempo elegido es el total: las pausas ya no se descuentan
    S.pausedTotal = 0; S.pausedAt = S.salidaAt = S.startAt + S.limite.min * 60e3; S.limite = null; act('finish'); return true;
  },
  sesSeguir() { S.pag = null; act('empAbrir'); return true; },
};
// Deshacer una serie solo corta el descanso que partió con ella, no el de otro ejercicio (Italo 2026-12-23)
function descansoSinSerie(l) { if (l && (!S.restLog || S.restLog === l.id)) { S.restEnd = null; S.restAt = null; } }
// aviso al cumplir el descanso: tres notas que suben, repetidas según la duración elegida, y vibración al mismo ritmo
// (Italo 2026-12-22: el primero, dos notas cortas, era muy sutil para el gimnasio)
// Cada cuenta lo ajusta en Cuenta → Aviso de descanso: ajustes.datos.aviso = { sonido, vibra, volumen (10-100), veces }.
let AUDIO = null, AVISO_SAL = null;
const AVISO_BASE = { sonido: true, vibra: true, volumen: 50, veces: 2 };
const AVISO_DUR = [[1, '1 s'], [2, '2 s'], [3, '4 s'], [5, '6 s']]; // cada repetición dura 1,25 s
const avisoCfg = () => ({ ...AVISO_BASE, ...(S.aviso || {}) });
const audioListo = () => { try { AUDIO = AUDIO || new (window.AudioContext || window.webkitAudioContext)(); if (AUDIO.state !== 'running') AUDIO.resume(); } catch {} };
function tonoDescanso(ac, volumen, veces) {
  const t0 = ac.currentTime + .03, sal = ac.createGain();
  sal.gain.value = volumen / 50; sal.connect(ac.destination); // 100 queda justo bajo el máximo, sin saturar
  const nota = (d, f, largo) => [[1, .42], [2, .12], [3, .05]].forEach(([k, v]) => { // los armónicos la hacen oírse en un parlante chico
    const o = ac.createOscillator(), g = ac.createGain(), t = t0 + d; o.type = 'sine'; o.frequency.value = f * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(v * .6, t + largo * .5); g.gain.exponentialRampToValueAtTime(.001, t + largo);
    o.connect(g); g.connect(sal); o.start(t); o.stop(t + largo + .02);
  });
  for (let i = 0; i < veces; i++) { const d = i * 1.25; nota(d, 784, .22); nota(d + .24, 988, .22); nota(d + .48, 1175, .7); }
  return sal;
}
function avisoCallar() {
  if (AVISO_SAL) { AVISO_SAL.disconnect(); AVISO_SAL = null; }
  try { navigator.vibrate && navigator.vibrate(0); } catch {}
}
function avisoDescanso() {
  const A = avisoCfg();
  avisoCallar();
  if (A.vibra) try { navigator.vibrate && navigator.vibrate(Array.from({ length: A.veces }, () => [200, 60, 200, 60, 450, 280]).flat()); } catch {}
  if (!A.sonido || !AUDIO) return;
  audioListo();
  try { AVISO_SAL = tonoDescanso(AUDIO, A.volumen, A.veces); } catch {}
}
// Descansos registrados (Italo 2026-12-22): al marcar una serie se guarda cuánto descansaste antes de ella, entre
// series del mismo ejercicio o entre ejercicios. Si tocaste «Listo», hasta ahí; si no, hasta la marca menos lo que
// dura una serie (estimado, se muestra con ≈). Van en el resumen y, al terminar, en las notas de la sesión.
const SERIE_SEG = 40;
function anotarDescanso(si, nl) {
  const a = restIni(); if (!a) return;
  const fin = S.restFin || Date.now() - SERIE_SEG * 1000, s = Math.round((fin - a) / 1000);
  if (s > 0 && s < 3600) (S.descansos = S.descansos || []).push({ log: nl.id, de: S.restEx, a: nl.ex, s, tipo: S.restSlot === si || biPartner(si) === S.restSlot ? 'serie' : 'ejercicio', ...(S.restFin ? {} : { aprox: true }) });
}
function empezarDescanso(si) {
  S.restAt = S.restEnd = Date.now(); S.restSlot = si;
  // entre dos ejercicios vale el descanso más largo de los dos, en cualquier orden (Italo 2026-12-26)
  const sig = restDonde(); S.restDe = restSecs(sig) > restSecs(si) ? sig : si;
  S.restLen = restSecs(S.restDe); S.restEnd = S.restAt + S.restLen * 1000; S.restIn = true; S.restEx = exIdOf(si); S.restFin = null; S.restAviso = false; S.restF = null;
  S.restLog = S.logs.length ? S.logs[S.logs.length - 1].id : null;
}
// Minutos que le quedan a un ejercicio, con los tiempos reales de la persona (ritmo.js)
const slotMins = (si, setsLeft) => { if (esCardio(exIdOf(si)) && setsLeft !== 0) { const c = cronoDe(si), m = (preDe(si, 0).r ?? minSlot(DAY[si]) * 60) / 60; return c ? Math.max(1, (c.meta - cronoSeg(c)) / 60) : m + cambioMins(); } const van = logsFor(si).length; return serMins(DAY[si], setsLeft ?? nS(si) - van, van, restSecs(si), exIdOf(si)) + (van ? 0 : cambioMins()); };

// Minutos que faltan. Lo que ya pasó desde la última serie se descuenta, hasta lo que se demora la que viene: así la hora de
// término no se corre mientras descansa, y solo se atrasa si se pasa de lo habitual.
function faltaMins() {
  const cut = cutSet(), faltan = viewOrder().filter(si => !isDone(si) && !cut.has(si)), van = si => logsFor(si).length;
  const total = faltan.reduce((a, si) => a + slotMins(si, nS(si) - van(si)), 0);
  if (!faltan.length || !S.startAt || S.pausedAt || !S.lastAct || cardioAnda()) return total;
  const r = S.restEnd ? restDonde() : S.si, sig = faltan.includes(r) ? r : faltan[0];
  const una = serMins(DAY[sig], 1, van(sig), restSecs(sig), exIdOf(sig)) + (van(sig) ? 0 : cambioMins());
  return Math.max(1, total - Math.min(una, Math.max(0, Date.now() - S.lastAct) / 60e3)); // con una serie pendiente nunca llega a 0
}
// Lo que falta y, con el cronómetro corriendo o antes de partir, a qué hora termina (Italo 2026-12-26)
function faltaTxt() {
  const min = faltaMins(), left = Math.ceil(min - .5);
  if (!DAY.length) return ''; // entrenamiento rápido sin ejercicios: todavía no hay nada que terminar
  if (S.startAt && !min) return 'terminada';
  const hora = S.pausedAt ? '' : `<span class="nw">fin ~${hhmm(Date.now() + min * 60e3)}</span>`;
  return `<span class="nw">${S.startAt ? `faltan ~${Math.max(1, left)} min` : `rutina de ~${left} min`}</span>${min ? hora : ''}`;
}
function clockTxt() {
  const fm = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const run = S.startAt && !S.pausedAt;
  const btn = `<button class="sw ${run ? 'on' : S.startAt ? 'pausa' : ''}" data-a="sw" aria-label="${run ? 'Pausar cronómetro' : 'Iniciar cronómetro'}">${run ? '<svg viewBox="0 0 10 10"><rect x="2" y="1.5" width="2" height="7" rx=".5"/><rect x="6" y="1.5" width="2" height="7" rx=".5"/></svg>' : '<svg viewBox="0 0 10 10"><path d="M2.5 1.5v7l6-3.5z"/></svg>'}</button>`;
  // stop junto al cronómetro: termina el entrenamiento después de preguntar (Italo 2026-12-05)
  const stop = S.startAt ? `<button class="sw sw-stop" data-a="finPedir" aria-label="Terminar entrenamiento"><svg viewBox="0 0 10 10"><rect x="2" y="2" width="6" height="6" rx="1"/></svg></button>` : '';
  return `${btn}${stop}${S.startAt ? `<button class="sw-t" id="swT" data-a="horaAbrir" aria-label="Cambiar hora de llegada y salida">${fm(swElapsed())}</button>` : `<b class="sw-t" id="swT">${fm(swElapsed())}</b>`}<span class="sw-falta" id="swFalta">${faltaTxt()}</span>`;
}
const durTxt = ms => { const m = Math.round(ms / 60e3); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };
const hhmm = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
// la hora HH:MM más reciente que no pase de "hasta" (si ya pasó hoy es de hoy; si no, de ayer)
const horaAntes = (txt, hasta) => { const [h, m] = txt.split(':').map(Number), d = new Date(hasta); d.setHours(h, m, 0, 0); if (d.getTime() > hasta) d.setDate(d.getDate() - 1); return d.getTime(); };
// Si pasan 30 min sin registrar series con el cronómetro corriendo, se pregunta si ya saliste del gimnasio.
const SALIDA_PAUSA = 30 * 60e3, SALIDA_EXTRA = 5 * 60e3;
// Un entrenamiento sigue vivo aunque se cierre la app. A las 5 horas de empezado, también en pausa, se pregunta si se olvidó
// terminarlo; nunca se termina ni se borra solo (Franco 2026-12-27). «Sigo entrenando» vuelve a preguntar en una hora.
const LIMITE = 5 * 3600e3, LIMITE_OTRA = 3600e3;
// minutos que se proponen: hasta la salida anotada o, si no hay, la última serie + 5 min
const limiteMin = () => Math.max(1, Math.round((Math.min(Date.now(), S.salidaAt || (S.lastAct || S.startAt) + SALIDA_EXTRA) - S.startAt) / 60e3));
const limiteMax = () => Math.max(limiteMin(), Math.min(LIMITE, Date.now() - S.startAt) / 60e3);
function revisarLimite() {
  if (S.limite || !S.startAt || !RUT[S.rut] || Date.now() - S.startAt < LIMITE || S.limiteNo && Date.now() - S.limiteNo < LIMITE_OTRA) return false;
  S.limite = { min: limiteMin() }; S.salidaProp = null; return true;
}
function limiteSheet() {
  const n = S.logs.length, f = new Date(S.startAt), ayer = new Date(); ayer.setDate(ayer.getDate() - 1);
  const dia = f.toDateString() === new Date().toDateString() ? 'hoy' : f.toDateString() === ayer.toDateString() ? 'ayer' : `el ${fechaTxt(f)}`;
  return `<div class="sheet-bg" data-a="limiteNo"><div class="sheet limite-hoja" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="limiteTitulo">
    <span class="eyebrow">${esc(RUT[S.rut].name)}</span><h2 id="limiteTitulo">¿Se te olvidó terminar el entrenamiento?</h2>
    <p class="small muted">Lo empezaste ${dia} a las ${hhmm(S.startAt)}, hace más de ${Math.floor((Date.now() - S.startAt) / 3600e3)} horas. ${n ? `Anotaste ${n} serie${n === 1 ? '' : 's'}, la última a las ${hhmm(S.lastAct || S.startAt)}.` : 'No anotaste series, así que no hay nada que guardar.'}</p>
    ${n ? `<span class="small" id="limiteDur">¿Cuánto duró?</span>
    <div class="rest-ctl" role="group" aria-labelledby="limiteDur"><button data-a="limitePaso" data-v="-5" aria-label="5 minutos menos" ${S.limite.min <= 1 ? 'disabled' : ''}>−</button><b aria-live="polite">${durTxt(S.limite.min * 60e3)}</b><button data-a="limitePaso" data-v="5" aria-label="5 minutos más" ${S.limite.min >= Math.floor(limiteMax()) ? 'disabled' : ''}>+</button></div>
    <button class="btn primary block" data-a="limiteFin">Terminar y guardar</button>` : ''}
    <button class="btn ${n ? 'ghost' : 'primary'} block" data-a="limiteNo">Sigo entrenando</button>
    <button class="btn danger block" data-a="sesBorrar">Borrar entrenamiento</button>
  </div></div>`;
}
// Barra del entrenamiento en curso (Franco 2026-12-27, como la de Hevy): sale en toda la app menos dentro de la sesión, en
// Editar rutina y en Datos personales (ahí el teclado la subiría sobre lo que se escribe). Lleva el tiempo, el ejercicio y el basurero.
const barraVa = () => enCurso(S.rut) && !!RUT[S.rut] && !(S.tab === 'hoy' && !S.home) && !S.edSheet && S.pag !== 'perfil';
function barraTiempo() { const s = swElapsed(), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h ? `${h} h ` : ''}${h || m ? `${m} min ` : ''}${s % 60} s`; }
const descansoVa = () => !!S.restEnd && S.tab === 'hoy' && !S.home && !S.edSheet && !S.pag && !!DAY.length;
function barraHtml() {
  if (descansoVa()) return restHtml();
  if (!barraVa()) return '';
  const pausa = !!S.pausedAt;
  return `<div class="ses-barra${S.pag ? ' sola' : ''}${pausa ? ' pausa' : ''}" role="region" aria-label="Entrenamiento en curso">
    <button class="ses-ir" data-a="sesSeguir"><span class="ses-ico"><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M2 8l6-6 6 6"/></svg></span><span class="ses-x"><span class="solo-lector">Volver al entrenamiento. </span><span class="ses-l"><i aria-hidden="true"></i><b>${pausa ? 'En pausa' : 'Entrenamiento'}</b> <span id="sesT">${barraTiempo()}</span></span><span class="ses-ej small muted">${DAY[S.si] ? esc(exOf(S.si).n) : 'Sin ejercicios'}</span></span></button>
    <button class="ses-ico ses-basura" data-a="sesBorrar" aria-label="Borrar entrenamiento"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg></button>
  </div>`;
}
function revisarSalida() {
  if (revisarLimite()) return true;
  if (S.limite) return false;
  if (cardioAnda() || S.salidaProp || !S.startAt || S.pausedAt || !S.lastAct || !S.logs.length || S.salidaNo === S.lastAct) return false;
  if (Date.now() - S.lastAct < SALIDA_PAUSA) return false;
  S.salidaProp = S.lastAct + SALIDA_EXTRA; return true;
}
function salidaSheet() {
  return `<div class="sheet-bg" data-a="salidaNo"><div class="sheet" data-a="noop">
    <span class="eyebrow">Cronómetro</span><h2>¿Saliste a las ${hhmm(S.salidaProp)}?</h2>
    <p class="small muted">Tu última serie fue a las ${hhmm(S.lastAct)}.</p>
    <button class="btn primary block" data-a="salidaSi">Sí, terminar a esa hora</button>
    <div class="btn-row"><button class="btn ghost" data-a="salidaCambiar">Otra hora</button><button class="btn ghost" data-a="salidaNo">Sigo entrenando</button></div>
  </div></div>`;
}
function horaSheet() {
  return `<div class="sheet-bg" data-a="horaNo"><div class="sheet" data-a="noop">
    <span class="eyebrow">Cronómetro</span><h2>Llegada y salida</h2>
    <div class="hora-fila"><label>Llegada<input id="horaIni" class="txt" type="time" value="${hhmm(S.startAt)}"></label>
    <label>Salida<input id="horaFin" class="txt" type="time" value="${S.salidaAt || S.horaFinProp ? hhmm(S.salidaAt || S.horaFinProp) : ''}"></label></div>
    <div class="btn-row"><button class="btn ghost" data-a="horaNo">Cancelar</button><button class="btn primary" data-a="horaOk">Guardar</button></div>
  </div></div>`;
}
// Con salida, el cronómetro queda detenido en esa hora y la sesión se guarda con ella al terminar.
function horaGuardar() {
  const ini = (document.getElementById('horaIni') || {}).value, fin = (document.getElementById('horaFin') || {}).value, ahora = Date.now();
  const sal = fin ? horaAntes(fin, ahora) : null;
  if (ini) {
    const t = horaAntes(ini, sal || ahora);
    S.startAt = t; S.pausedTotal = 0; if (!sal && S.pausedAt) S.pausedAt = ahora;
    if (S.sesionId) { const sid = S.sesionId; enCola(() => DB.sesiones.cambiar(sid, { inicio: new Date(t).toISOString() })); }
  }
  if (sal) { S.pausedAt = Math.max(sal, S.startAt); S.salidaAt = S.pausedAt; }
  else if (S.salidaAt) { S.salidaAt = null; }
}
const swElapsed = () => !S.startAt ? 0 : Math.max(0, Math.round(((S.pausedAt || Date.now()) - S.startAt - (S.pausedTotal || 0)) / 1000));

// Con el entrenamiento a la vista, la pantalla no se apaga sola (2026-12-31). Al salir, al terminar o en pausa vuelve a lo
// normal, para no gastar batería. El celular la suelta al cambiar de app: se pide de nuevo al volver. Si no se puede, no pasa nada.
let vivaPide = false, viva = null;
async function pantallaViva(si = vivaPide) {
  vivaPide = !!si && !S.pausedAt;
  if (!vivaPide) { const v = viva; viva = null; v?.release().catch(() => {}); return; }
  if (viva || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  const pedida = viva = { release: async () => {} };
  try {
    const v = await navigator.wakeLock.request('screen');
    if (viva !== pedida) { v.release().catch(() => {}); return; } // se salió mientras se pedía
    viva = v; v.addEventListener('release', () => { if (viva === v) viva = null; });
  } catch (e) { if (viva === pedida) viva = null; } // batería baja o sin permiso
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pantallaViva(); });
