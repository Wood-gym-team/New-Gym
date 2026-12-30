// Cardio (Francois 2026-12-29): un ejercicio más, que se mide en minutos y no en series. Se agrega igual que un press de banca,
// a una rutina o a un entrenamiento rápido: «20 minutos de trote». Al hacerlo hay tres formas de anotarlo: el cronómetro, que
// cuenta lo que llevas; el temporizador, que cuenta lo que falta y avisa; o escribir los minutos.
// Se guarda como una serie en segundos (ver segundos.js): `reps` son los segundos, sin peso y con `rir` vacío. Los minutos de la
// rutina van en slot.min, con una sola serie. Los ejercicios son los que llevan `cardio` en data/ejercicios.json.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, DAY…): se pueden usar solo dentro de las funciones.
const CARDIO_MIN = 20, CARDIO_TOPE = 360; // minutos con que parte uno nuevo (el ejemplo de Francois) y el máximo que se puede anotar
const CARDIO_ICO = '<svg class="ico-cardio" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15.2 4 9.4A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.4C20 15.2 12 20 12 20z"/><path d="M4.6 12H9l1.5-2.6 2.6 4.8 1.4-2.2h4.9"/></svg>';
const esCardio = id => !!EX[id]?.cardio;
const slotCardio = d => esCardio(d?.alts?.[0]);
const minutosDe = seg => Math.max(1, Math.round(seg / 60));
const minTxt = seg => seg < 60 ? `${seg}\u00a0s` : `${minutosDe(seg)}\u00a0min`;
const minSlot = d => d.min || CARDIO_MIN;
const cardioOk = v => { const n = Math.round(numeroIngresado(v)); return Number.isFinite(n) && n > 0 ? Math.min(CARDIO_TOPE, n) : 0; };
const cardioPaso = (n, d) => Math.min(CARDIO_TOPE, Math.max(1, d > 0 ? Math.floor(n / 5) * 5 + 5 : Math.ceil(n / 5) * 5 - 5)); // de 5 en 5, a números redondos
// Lo que se lee bajo el nombre en las listas y qué tipo de ejercicio es
const queTrabaja = e => e.cardio ? 'Cardio' : e.p.map(m => MUS[m]).join(', ');
const tipoTxt = d => slotCardio(d) ? 'Cardio' : d.type === 'comp' ? 'Compuesto' : 'Aislado';
// «3 × 8-10» o, en cardio, «20 min»
const dosisTxt = (d, sets = d.sets, id = d.alts[0]) => esCardio(id) ? minTxt(minSlot(d) * 60) : `${sets} × ${rangoTxt(d, id)}`;
const relojTxt = s => s < 3600 ? mmss(s) : `${Math.floor(s / 3600)}:${mmss(s % 3600).padStart(5, '0')}`;

// ---------- En la sesión ----------
const cardioAnda = () => { const c = S.crono; return c && esCardio(c.ex) && cronoDe(c.si) ? c : null; };
const cardioModo = () => S.cardioModo === 'cuenta' ? 'cuenta' : 'libre'; // cuenta: temporizador. Se puede cambiar a mitad de camino
const cardioNum = (c, s) => cardioModo() === 'libre' ? relojTxt(s) : s <= c.meta ? relojTxt(c.meta - s) : `+${relojTxt(s - c.meta)}`;
const minCtl = (n, a, etiqueta) => `<span class="meta-ctl cardio-ctl"><button data-a="${a}" data-v="-1" aria-label="5 minutos menos">−</button><label class="cardio-min"><input class="cell" inputmode="numeric" data-cmin="${a}" value="${n}" aria-label="${etiqueta}"><span class="small muted">min</span></label><button data-a="${a}" data-v="1" aria-label="5 minutos más">+</button></span>`;
const cardioAntes = id => { const s = EX[id].last?.r?.[0]; return s ? `<p class="small muted cardio-antes">Última vez: <b>${minTxt(s)}</b></p>` : ''; };
const cardioSeg = () => `<div class="seg" role="group" aria-label="Cómo medir el tiempo">${[['libre', 'Cronómetro'], ['cuenta', 'Temporizador']].map(([k, n]) => `<button class="${cardioModo() === k ? 'on' : ''}" data-a="cardioModo" data-v="${k}" aria-pressed="${cardioModo() === k}">${n}</button>`).join('')}</div>`;
function cardioHtml(si) {
  const id = exIdOf(si), l = logsFor(si)[0], c = cronoDe(si), n = esc(EX[id].n);
  if (l) return `<div class="cardio cardio-ok"><button class="chk on" data-a="undo" aria-label="Desmarcar ${n}" aria-pressed="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.3l2.3 2.2 4.7-5"/></svg></button>${minCtl(minutosDe(l.r), 'cardioMin', `Minutos de ${n}`)}</div>${cardioAntes(id)}`;
  if (c) { const s = cronoSeg(c), cuenta = cardioModo() === 'cuenta';
    return `<div class="cardio andando${c.pausa ? ' pausa' : ''}">${cardioSeg()}
      <div class="cardio-reloj" role="timer"><b id="cardioT">${cardioNum(c, s)}</b><span class="small muted">${c.pausa ? 'En pausa' : cuenta ? `Temporizador de ${minTxt(c.meta)}` : `Meta: ${minTxt(c.meta)}`}</span></div>
      <div class="cardio-barra" aria-hidden="true"><i id="cardioB" style="transform:scaleX(${Math.min(1, s / c.meta).toFixed(4)})"></i></div>
      <div class="btn-row"><button class="btn" data-a="cardioPausa">${c.pausa ? 'Seguir' : 'Pausa'}</button><button class="btn cardio-go" data-a="log">Terminar</button></div>
      <button class="sec-link small" data-a="cardioCero">Borrar el tiempo y anotarlo a mano</button></div>`; }
  const m = minutosDe((si === S.si ? S.draft : makeDraft(si)).r || minSlot(DAY[si]) * 60);
  return `<div class="cardio">${minCtl(m, 'cardioMin', `Minutos de ${n}`)}${cardioAntes(id)}${cardioSeg()}
      <button class="btn block cardio-go" data-a="cardioGo"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z"/></svg>Empezar</button>
      <button class="btn ghost block" data-a="log">Ya lo hice: anotar <span class="cardio-n">${m}</span> min</button></div>`;
}
// Cada segundo, desde cronoTick (segundos.js): solo cambia el número y la barra
function cardioTick(c) {
  if (c.pausa) return;
  const s = cronoSeg(c), t = document.getElementById('cardioT'), b = document.getElementById('cardioB');
  if (t) t.textContent = cardioNum(c, s);
  if (b) b.style.transform = `scaleX(${Math.min(1, s / c.meta).toFixed(4)})`;
  if (cardioModo() === 'cuenta' && s >= c.meta && !c.aviso) { c.aviso = true; avisoDescanso(); }
}
// Los minutos de hoy: antes de hacerlo son la meta; después, corrigen lo anotado. La rutina guardada no cambia.
function cardioPoner(si, n) {
  const l = logsFor(si)[0]; if (!n || !slotCardio(DAY[si])) return;
  if (l) { l.r = n * 60; cambiarSerie(si, l); return; }
  preGuardar(si, 0, 'r', n * 60); if (si === S.si) S.draft.r = n * 60;
}
// Ventana para cambiarlo por otro: en cardio no hay porcentaje de parecido, se elige el que quieras
function cardioCambiaSheet() {
  const si = S.cambia, hoy = S.edSheet ? DAY[si].alts[0] : exIdOf(si), k = S.edSheet ? null : lugarHoy();
  const va = id => k && !lugarOk(k, EX[id]) ? 1 : 0, xs = Object.keys(EX).filter(id => esCardio(id) && id !== hoy).sort((a, b) => va(a) - va(b) || EX[a].n.localeCompare(EX[b].n, 'es'));
  return `<div class="sheet-bg" data-a="cambiaNo"><div class="sheet pick cambia-sheet" data-a="noop">
    <span class="eyebrow">En vez de ${esc(EX[hoy].n)}</span><h2>Cámbialo por</h2>
    <div class="alts">${xs.map(id => altFila(id, null, 'cardioPor', `${si},${id}`)).join('')}</div>
  </div></div>`;
}

// ---------- Al planificar ----------
// «¿Cardio al final?»: los minutos que la app agrega al final de cada rutina que arma. En el gimnasio, trotadora; en los demás, trote.
const CARDIO_PLAN = [0, 10, 20, 30];
const cardioSlot = (min, lugar) => ({ ...nuevoSlot(lugarOk(lugar, EX.trotadora) ? 'trotadora' : 'trote'), min });

// ---------- En Progreso ----------
// Minutos por semana. La referencia es de la Organización Mundial de la Salud (Bull 2020) y es para la salud, no una meta de la app.
const CARDIO_OMS = [150, 300], CARDIO_OMS_INTENSO = [75, 150];
const cardioSem = l => Math.round((ACTIV.sem.get(l)?.cardio || 0) / 60);
function cardioDetalle() {
  const l = lunesHoy(), sems = Array.from({ length: 8 }, (_, i) => ({ l: l - 7 * (7 - i), m: cardioSem(l - 7 * (7 - i)) })); if (!sems.some(x => x.m) && !RUT.some(r => r.slots.some(slotCardio))) return '';
  const hoy = sems.at(-1).m, max = Math.max(60, ...sems.map(x => x.m));
  const tit = pgTitulo('cardio', 'Cardio', { valor: String(hoy), unidad: ' min', sub: 'Esta semana', graf: miniBarras(sems.map(x => x.m)) });
  if (pgPlegada('cardio')) return tit;
  return `${tit}<div class="pg-datos"><div class="cardio-sems" role="img" aria-label="Minutos por semana: ${sems.map(x => `${fechaCorta(x.l)}, ${x.m}`).join('; ')}">${sems.map(x => `<span class="${x.l === l ? 'hoy' : ''}"><b class="small">${x.m || ''}</b><i style="height:${Math.round(70 * x.m / max)}px"></i><small>${fechaCorta(x.l)}</small></span>`).join('')}</div>
    <p class="small muted">La Organización Mundial de la Salud recomienda ${CARDIO_OMS.join(' a ')} minutos por semana, o ${CARDIO_OMS_INTENSO.join(' a ')} si es intenso. ${fuenteLink('bull2020')}</p></div>`;
}

const CARDIO_ACC = {
  cardioGo(v, si) {
    if (!DAY[si] || !esCardio(exIdOf(si)) || isDone(si) || cronoDe(si)) return;
    audioListo(); RELOJ_ACC.restFin(); cronoGuarda();
    if (!S.startAt) S.startAt = Date.now();
    S.crono = { si, i: 0, ex: exIdOf(si), at: Date.now(), acum: 0, pausa: false, meta: S.draft.r, aviso: false }; S.msg = null;
  },
  cardioPausa(v, si) {
    const c = cronoDe(si); if (!c) return; avisoCallar();
    if (c.pausa) Object.assign(c, { pausa: false, at: Date.now() }); else Object.assign(c, { acum: cronoSeg(c), pausa: true });
  },
  cardioCero(v, si) { if (!cronoDe(si)) return; const meta = S.crono.meta; S.crono = null; avisoCallar(); preGuardar(si, 0, 'r', meta); S.draft = makeDraft(si); },
  cardioModo(v, si) { S.cardioModo = v; const c = cardioAnda(); if (c) c.aviso = v === 'cuenta' && cronoSeg(c) >= c.meta; },
  cardioMin(v, si) { cardioPoner(si, cardioPaso(minutosDe(logsFor(si)[0]?.r ?? S.draft.r), +v)); },
  edMin(v) { const d = DAY[S.ed]; if (!slotCardio(d)) return; d.min = cardioPaso(minSlot(d), +v); resetSession(); },
  cardioPor(x) {
    const [n, v] = x.split(','), si = +n; if (!esCardio(v) || !slotCardio(DAY[si])) return;
    if (S.edSheet) { edOpciones(si, d => { d.alts = [v]; }); return; }
    if (logsFor(si).length) return;
    if (cronoDe(si)) S.crono.ex = v; // sigue corriendo: solo cambia de máquina
    if (interna(RUT[S.rut]) || DAY[si].recup) { const d = DAY[si]; if (!nombrePropio(d)) d.name = EX[v].n; d.alts = [v]; delete S.hoyEx?.[si]; }
    else S.hoyEx = { ...(S.hoyEx || {}), [si]: v }; // solo por hoy: la rutina queda igual
    S.draft = makeDraft(si);
  },
};
let cminDibujo; // como la casilla de minutos del plan: se anota y se dibuja un poco después, para no comerse el toque de un botón
document.addEventListener('change', ev => {
  const a = ev.target.dataset?.cmin; if (!a) return;
  useDay(S.edSheet ? S.edRut : S.rut);
  const n = cardioOk(ev.target.value), sc = ev.target.closest('[data-slot]');
  if (n) { if (a === 'edMin') { DAY[S.ed].min = n; resetSession(); } else if (sc) cardioPoner(+sc.dataset.slot, n); guardarTodo(); }
  clearTimeout(cminDibujo); cminDibujo = setTimeout(render, 250);
});
document.addEventListener('input', ev => {
  if (!ev.target.dataset?.cmin) return; clearTimeout(cminDibujo);
  const x = ev.target.closest('.cardio')?.querySelector('.cardio-n'), n = cardioOk(ev.target.value); if (x && n) x.textContent = n;
});
