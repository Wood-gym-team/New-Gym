// Personaliza tu app (Francois 2026-12-31): la cuenta se crea sin preguntas y en Inicio un aviso invita a llenar los datos, uno
// por uno. Solo se pide lo que cambia algo en la app, y nunca lo que ya se sabe. Se puede dejar para después.
// Se carga ANTES que el código principal y comparte sus nombres (S, DB…): úsalos solo dentro de funciones.
//
// Lo guardado: peso, altura y sexo siguen en ajustes.datos.perfil; la experiencia, en guia; lo demás, en `yo`:
// { obj, n (días), min (0: sin máximo), lugs, sexoNo (prefiere no decirlo), aviso: 'chico' | 'no' }.
const PERS_DATOS = {
  obj: { n: 'Objetivo', t: '¿Qué buscas?', d: 'Decide tu plan y lo primero que ves en Inicio.' },
  exp: { n: 'Experiencia', t: '¿Hace cuánto entrenas?', d: 'Decide cuántas series te tocan y cuánta ayuda ves.' },
  n: { n: 'Días', t: '¿Cuántos días por semana?', d: 'Tu semana se reparte en esos días.' },
  min: { n: 'Tiempo', t: '¿Cuánto tiempo tienes por sesión?', d: 'Tus rutinas caben en ese tiempo.' },
  lugs: { n: 'Lugar', t: '¿Dónde entrenas?', d: 'Verás ejercicios que puedes hacer ahí.' },
  sexo: { n: 'Sexo', t: '¿Cuál es tu sexo?', d: 'Decide el muñeco que te muestra los ejercicios.' },
  peso: { n: 'Peso', t: '¿Cuánto pesas?', d: 'Calcula la carga de dominadas y fondos, y muestra cómo cambia.' },
  altura: { n: 'Altura', t: '¿Cuánto mides?', d: 'Te da una medida de cintura saludable en «Peso corporal».' },
};
const PERS_LIM = { peso: [25, 350, 'kg'], altura: [100, 250, 'cm'] }; // fuera de esto es un error al escribir

// Lo que se sabe de cada uno: lo que respondió o, si no, lo que dice su plan
function persVal(k) {
  const y = S.yo || {}, t = S.temporada, p = S.perfil || {};
  if (k === 'obj') return y.obj || t?.obj || null;
  if (k === 'exp') return S.guia?.experiencia || t?.nivel || null;
  if (k === 'n') return y.n || (t ? tempN() : null);
  if (k === 'min') return y.min ?? (t ? t.min || 0 : null);
  if (k === 'lugs') { const ks = (y.lugs || (t ? [...new Set(tempRuts().map(rutLugarDe))] : S.lugarBase ? [S.lugarBase] : [])).filter(x => lugares().some(l => l.k === x)); return ks.length ? ks : null; }
  if (k === 'sexo') return p.sexo || (y.sexoNo ? 'no' : null);
  return (k === 'peso' ? p.pesoKg : p.alturaCm) ?? null;
}
const persFaltan = () => Object.keys(PERS_DATOS).filter(k => persVal(k) == null);
function persTxt(k) {
  const v = persVal(k); if (v == null) return 'Por agregar';
  return k === 'obj' ? TEMP_OBJ[v][0] : k === 'exp' ? TEMP_NIVEL[v] : k === 'n' ? `${plural(v, 'día', 'días')} por semana` : k === 'min' ? (v ? `Hasta ${horasTxt(v)}` : 'Lo que dure')
    : k === 'lugs' ? lista(v.map(x => esc(lugarDe(x).n))) : k === 'sexo' ? SEXOS[v] || 'Sin responder' : `${fmt(v)} ${PERS_LIM[k][2]}`;
}
function persYo(cambio) { S.yo = { ...(S.yo || {}), ...cambio }; const yo = { ...S.yo }; enCola(() => DB.ajustes.guardar({ yo })); }
// La experiencia trae sus ayudas (como en Cuenta), salvo que la persona ya haya elegido alguna a mano
const persExp = v => guiaGuardar({ experiencia: v, ...(Object.keys(AYUDAS).some(k => k in (S.guia || {})) ? {} : NIVELES[v].trae) });
function persPerfil(cambio) { const perfil = { ...(S.perfil || {}), ...cambio }; enCola(() => DB.ajustes.guardar({ perfil })); ponerPerfil(perfil); }
// El equipo de los lugares elegidos queda puesto en los filtros, si la persona no los había tocado
const persEquipo = ks => { const xs = (ks || []).map(lugarEq); return !xs.length || xs.some(x => !x.eq.length) ? { eq: [], banco: false } : { eq: FIL_EQ.map(x => x.k).filter(k => xs.some(x => x.eq.includes(k))), banco: xs.every(x => x.banco) }; };
function persLugares(ks, antes) {
  const f = fil(), igual = JSON.stringify([[...f.eq].sort(), f.banco]) === JSON.stringify([[...antes.eq].sort(), antes.banco]);
  if (igual) { ponerFiltro(persEquipo(ks)); filGuardar(); }
  if (!S.temporada && !ks.includes(lugarBase())) TEMP_ACC.lugBase(ks[0]);
  persYo({ lugs: ks });
}
// Al crear o cambiar el plan, sus respuestas valen también aquí
function persDelPlan(f) {
  persYo({ obj: f.obj, n: f.n, min: f.min || 0, ...(f.lugs?.length ? { lugs: lugaresDe(f) } : {}) });
  if (S.guia?.experiencia !== f.nivel) persExp(f.nivel);
}

// ---------- El aviso de Inicio ----------
const persAnillo = (n, de) => `<span class="hoy-an" aria-hidden="true"><svg viewBox="0 0 56 56"><circle class="de" cx="28" cy="28" r="26"/>${n ? `<circle cx="28" cy="28" r="26" pathLength="100" stroke-dasharray="${Math.round(100 * n / de)} 100"/>` : ''}</svg><b class="num">${n}/${de}</b></span>`;
// Grande solo para quien está partiendo; quien ya entrena ve la línea chica, para no llenarle el Inicio
const persGrande = () => yaSeSabe() && !(S.yo || {}).aviso && persFaltan().length > 0 && (sinEntrenar() || sinRutinas());
function persAviso() {
  const faltan = persFaltan().length, de = Object.keys(PERS_DATOS).length, n = de - faltan, ver = S.yo?.aviso; if (!yaSeSabe() || !faltan || ver === 'no') return '';
  const cuanto = n ? `Te ${faltan === 1 ? 'falta 1 dato' : `faltan ${faltan} datos`}` : `${de} preguntas cortas`;
  if (!persGrande()) return `<section class="inicio-seccion pers-chico"><button class="pers-ir" data-a="persAbrir">${persAnillo(n, de)}<span><b>Personaliza tu app</b><small class="muted">${cuanto}</small></span>${flechaMini}</button><button class="pers-x" data-a="persAviso" data-v="no" aria-label="Quitar este aviso">${FIL_X}</button></section>`;
  return `<section class="inicio-seccion pers-av"><div class="pers-cab">${persAnillo(n, de)}<div><h2>Personaliza tu app</h2><p class="small muted">${cuanto}</p></div></div>
    <p>Dinos qué buscas y Woodgym se arma para ti: tu plan, tus ejercicios y tu Inicio.</p>
    <div class="temp-bs"><button class="btn primary" data-a="persAbrir">${n ? 'Completar' : 'Empezar'}</button><button class="btn ghost" data-a="persAviso" data-v="chico">Más tarde</button></div></section>`;
}
// Lo que va primero en Inicio según lo que busca. Sin objetivo queda como siempre
const PERS_ORDEN = { musculo: ['mus', 'cump', 'fza'], fuerza: ['fza', 'cump', 'mus'], peso: ['peso', 'cump', 'fza', 'mus'], mantener: ['cump', 'fza', 'mus'] };
const persOrden = () => PERS_ORDEN[persVal('obj')] || ['fza', 'cump', 'mus'];

// ---------- Inicio a tu gusto (Francois 2026-12-31): qué bloques se ven y en qué orden ----------
// ajustes.datos.inicio: { orden: [bloques], ver: { bloque: true | false } }. Solo guarda lo que la persona cambió: sin eso manda
// el objetivo. Los macros usan su propio interruptor (habitos.oculto), para que haya uno solo. «Hoy» va siempre primero.
const INI_BLOQUES = { plan: 'Tu plan', mias: 'Mis metas', mac: 'Macros', peso: 'Tu peso', fza: 'Avance de fuerza', cump: 'Cumplimiento', mus: 'Músculos de la semana' };
function iniOrden() {
  const base = ['plan', 'mias', 'mac', ...persOrden()], todos = [...base, ...Object.keys(INI_BLOQUES).filter(k => !base.includes(k))];
  const suyo = [...new Set(S.inicio?.orden || [])].filter(k => INI_BLOQUES[k]); return [...suyo, ...todos.filter(k => !suyo.includes(k))];
}
const iniVe = k => k === 'mac' ? !S.habitos?.oculto : S.inicio?.ver?.[k] ?? (k !== 'peso' || persOrden().includes('peso'));
const iniCambiado = () => !!(S.inicio?.orden || Object.keys(S.inicio?.ver || {}).length || S.habitos?.oculto);
function iniGuarda(x) { S.inicio = x; const inicio = { ...x }; enCola(() => DB.ajustes.guardar({ inicio })); }
const iniFila = () => cuentaFila('iniAbrir', 'Tu Inicio', 'Qué ves y en qué orden');
function iniPagina() {
  const ks = iniOrden(), fl = (k, i, d, n) => `<button class="mac-fl" data-a="iniMueve" data-v="${k}:${d}" aria-label="${d < 0 ? 'Subir' : 'Bajar'} ${n}"${i + d < 0 || i + d >= ks.length ? ' disabled' : ''}><svg viewBox="0 0 16 10" aria-hidden="true"><path d="${d < 0 ? 'M2 8l6-6 6 6' : 'M2 2l6 6 6-6'}"/></svg></button>`;
  return `<section class="inicio-seccion"><p class="small muted">Apaga lo que no quieras ver y sube lo que más te importa.</p><ul class="ini-l"><li><span><b>Qué te toca hoy</b></span><span class="small muted">Siempre primero</span></li>
      ${ks.map((k, i) => { const n = INI_BLOQUES[k], ve = iniVe(k); return `<li class="${ve ? '' : 'no'}"><span><b>${n}</b>${k === 'mias' && !miasLista().length ? '<small class="muted">Todavía no tienes</small>' : ''}</span>${fl(k, i, -1, n)}${fl(k, i, 1, n)}<label class="guia-fila"><input type="checkbox" role="switch" data-a="iniVer" data-v="${k}" aria-label="Mostrar ${n}" ${ve ? 'checked' : ''}></label></li>`; }).join('')}</ul></section>
    ${miasVivas().length ? '' : '<button class="btn ghost block" data-a="miaNueva">Crear una meta</button>'}
    ${iniCambiado() ? '<button class="btn ghost block" data-a="iniBase">Dejarlo como venía</button>' : ''}`;
}

// ---------- La página «Personaliza tu app»: la lista, o una pregunta a la vez ----------
const datosFila = () => { const f = persFaltan().length, o = persVal('obj'); return cuentaFila('persLista', 'Personaliza tu app', f ? `Te ${f === 1 ? 'falta 1' : `faltan ${f}`} por agregar` : [TEMP_OBJ[o][0], persTxt('peso'), persTxt('altura')].join(' · ')); };
const persOp = (k, v, n, sub, on) => `<button class="lug-e sem-op${on ? ' on' : ''}" data-a="persPon" data-v="${k}:${v}" aria-pressed="${on}"><span><b>${n}</b>${sub ? `<small>${sub}</small>` : ''}</span>${on ? '<span class="lug-ok" aria-hidden="true">✓</span>' : ''}</button>`;
function persCampo(k) {
  const v = persVal(k), ops = xs => `<div class="pers-ops">${xs.map(([x, n, sub]) => persOp(k, x, n, sub, v === x)).join('')}</div>`;
  if (k === 'obj') return ops(Object.entries(TEMP_OBJ).map(([x, [n, sub]]) => [x, n, sub]));
  if (k === 'exp') return ops(Object.entries(TEMP_NIVEL).map(([x, n]) => [x, n, NIVELES[x].nombre]));
  if (k === 'sexo') return ops([...Object.entries(SEXOS), ['no', 'Prefiero no decirlo']]);
  if (k === 'n') return `<div class="cuantos">${[2, 3, 4, 5, 6].map(n => `<button class="fil-chip${v === n ? ' on' : ''}" data-a="persPon" data-v="n:${n}" aria-pressed="${v === n}" aria-label="${n} días">${n}</button>`).join('')}</div>`;
  if (k === 'min') return ops([...new Set([...TIEMPOS, ...(v ? [v] : [])])].sort((a, b) => a - b).map(n => [n, horasTxt(n)]).concat([[0, 'Lo que dure', 'Sin máximo']]));
  if (k === 'lugs') return `<div class="pers-lug">${tempLugaresHtml(S.tempF)}</div>`;
  const [, , u] = PERS_LIM[k], F = S.persF;
  return `<label class="pers-num"><input class="txt" id="persNum" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${esc(F.txt ?? (v == null ? '' : fmt(v)))}" aria-label="${PERS_DATOS[k].n} en ${u === 'kg' ? 'kilos' : 'centímetros'}"${F.error ? ' aria-invalid="true" aria-describedby="persMal"' : ''}><span>${u}</span></label>${F.error ? `<p class="small fis-mal" id="persMal" role="alert">${F.error}</p>` : ''}`;
}
function persPagina() {
  const F = S.persF || {}, k = F.k;
  if (F.listo) return persListo();
  if (!k) return `<div class="cuenta"><section class="card cuenta-grupo">${Object.keys(PERS_DATOS).map(x => cuentaFila('persIr', PERS_DATOS[x].n, persTxt(x), { v: x })).join('')}</section></div>
    ${persDistinto() ? '<section class="inicio-seccion"><h2>Tu plan sigue como estaba</h2><p class="small muted">Se armó con otros datos.</p><button class="btn block" data-a="persPlan">Ajustar mi plan</button></section>' : ''}`;
  const D = PERS_DATOS[k], i = F.cola ? F.cola.indexOf(k) : -1, sigue = k === 'lugs' || PERS_LIM[k];
  return `<section class="inicio-seccion pers-paso">${F.cola ? `<div class="pers-pasos" role="img" aria-label="Pregunta ${i + 1} de ${F.cola.length}">${F.cola.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      <div><h2 id="persT">${D.t}</h2><p class="small muted">${D.d}</p></div>
      <div role="group" aria-labelledby="persT">${persCampo(k)}</div>
      ${sigue ? `<button class="btn primary block" data-a="persSigue">${F.cola ? 'Seguir' : 'Guardar'}</button>` : ''}
      ${F.cola ? '<button class="btn ghost block" data-a="persSalta">Saltar</button>' : ''}</section>`;
}
// Con un plan andando, cambiar los datos no lo toca: se ofrece ajustarlo
const persDistinto = () => { const t = S.temporada; return !!tempActual() && ((S.yo?.obj || t.obj) !== t.obj || (S.guia?.experiencia || t.nivel) !== t.nivel || (S.yo?.min ?? (t.min || 0)) !== (t.min || 0) || (S.yo?.n || tempN()) !== tempN()); };
// Qué cambió con lo que respondió: solo lo que de verdad pasó
function persListo() {
  const o = persVal('obj'), ex = persVal('exp'), ks = persVal('lugs'), hay = tempActual(), listo = !hay && persPlanListo(), faltan = persFaltan().length;
  const ve = { musculo: 'los músculos de la semana', fuerza: 'tu avance de fuerza', peso: 'tu peso', mantener: 'tu cumplimiento' }[o];
  const filas = [ve && !S.inicio?.orden && ['Inicio', `Muestra primero ${ve}`], listo && ['Tu plan', `${plural(persVal('n'), 'día', 'días')}, ${persVal('min') ? `hasta ${horasTxt(persVal('min'))}` : 'sin máximo de tiempo'}`], ex && !hay && ['Tus series', `${SERIES_NIVEL[ex].join(' a ')} por músculo a la semana`, o === 'mantener'], ks && ['Tus ejercicios', `Para ${lista(ks.map(k => esc(lugarDe(k).m)))}`]].filter(x => x && !x[2]);
  return `<section class="inicio-seccion pers-fin"><span class="fis-circ pers-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><h2>${filas.length ? 'Woodgym ya es más tuya' : 'Lo dejamos para después'}</h2>
      ${filas.length ? `<dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
      ${faltan ? `<p class="small muted">Te ${faltan === 1 ? 'falta 1 dato' : `faltan ${faltan} datos`}. Los agregas cuando quieras en Cuenta.</p>` : ''}
      ${persDistinto() ? '<button class="btn primary block" data-a="persPlan">Ajustar mi plan</button>' : listo ? '<button class="btn primary block" data-a="tempAbrir">Ver mi plan</button>' : ''}
      <button class="btn ${persDistinto() || listo ? 'ghost' : 'primary'} block" data-a="persFin">Ir a Inicio</button></section>`;
}
const persPlanListo = () => ['obj', 'exp', 'n', 'min', 'lugs'].every(k => persVal(k) != null);
function persPone(k) {
  S.persF = { ...S.persF, k, txt: null, error: null }; S.lugEd = null; S.lugNuevo = false;
  const ks = k === 'lugs' ? persVal('lugs') || [lugarBase()] : null; S.tempF = ks ? { form: true, solo: true, lugs: ks } : null; if (ks) S.persF.eq = persEquipo(persVal('lugs'));
  pagIr(0);
}
function persAvanza() {
  const F = S.persF, i = F.cola ? F.cola.indexOf(F.k) + 1 : 0; S.tempF = null;
  if (F.cola && i < F.cola.length) return persPone(F.cola[i]);
  S.persF = F.cola ? { listo: true } : {}; pagIr(0);
}
// Volver: la pregunta anterior; en la primera, se cierra
function persAtras() {
  const F = S.persF || {}, i = F.cola ? F.cola.indexOf(F.k) : -1;
  if (F.k && !F.cola) { S.tempF = null; S.persF = {}; pagIr(0); return true; }
  if (i > 0) { persPone(F.cola[i - 1]); return true; }
  S.persF = null; S.tempF = null; return false;
}

const PERS_ACC = {
  persAbrir() { const cola = persFaltan(); S.tab = 'inicio'; S.pag = 'datos'; S.persF = { cola }; if (cola.length) persPone(cola[0]); else S.persF = {}; pagIr(0); },
  persLista() { S.pag = 'datos'; S.persF = {}; S.persTab = S.tab; pagIr(0); },
  persIr(k) { if (PERS_DATOS[k]) persPone(k); },
  persAviso(v) { const era = S.yo?.aviso || null; persYo({ aviso: v }); if (v === 'no') avisoBreve('Los agregas cuando quieras en Cuenta → Personaliza tu app.', () => { persYo({ aviso: era }); render(); }); },
  persPon(v) {
    const [k, x] = v.split(':'); if (!S.persF || S.persF.k !== k) return;
    if (k === 'obj' && TEMP_OBJ[x]) persYo({ obj: x }); else if (k === 'exp' && NIVELES[x]) persExp(x);
    else if (k === 'n' || k === 'min') persYo({ [k]: +x }); else if (k === 'sexo') { persPerfil({ sexo: SEXOS[x] ? x : null }); persYo({ sexoNo: x === 'no' }); }
    persAvanza();
  },
  persSigue() {
    const F = S.persF, k = F?.k; if (!k) return;
    if (k === 'lugs') { persLugares(lugaresDe(S.tempF), F.eq); return persAvanza(); }
    const [lo, hi, u] = PERS_LIM[k]; F.txt = document.getElementById('persNum')?.value ?? ''; let n = numeroIngresado(F.txt); if (k === 'altura' && n > 1 && n < 2.5) n = Math.round(n * 100); // 1,75
    F.error = !F.txt.trim() ? 'Escribe un número o salta esta pregunta.' : !(n >= lo && n <= hi) ? `Escribe un número entre ${lo} y ${hi} ${u}.` : null; if (F.error && !F.cola) F.error = F.error.replace(' o salta esta pregunta', '');
    if (F.error) return;
    if (k === 'peso') pesoAnota(n); else persPerfil({ alturaCm: n });
    persAvanza();
  },
  persSalta() { persAvanza(); },
  persFin() { S.persF = null; S.pag = null; if (persFaltan().length && !S.yo?.aviso) persYo({ aviso: 'chico' }); },
  persPlan() { const v = { obj: persVal('obj'), nivel: persVal('exp'), min: persVal('min'), n: persVal('n') }; S.persF = null; TEMP_ACC.tempAjustar(); Object.assign(S.tempF, v); },
  iniAbrir() { S.iniTab = S.tab; S.pag = 'orden'; pagIr(0); },
  iniVer(k) { if (k === 'mac') habGuarda({ oculto: iniVe('mac') }); else if (INI_BLOQUES[k]) iniGuarda({ ...(S.inicio || {}), ver: { ...(S.inicio?.ver || {}), [k]: !iniVe(k) } }); },
  iniMueve(v) { const [k, d] = v.split(':'), ks = iniOrden(), i = ks.indexOf(k), j = i + +d; if (i < 0 || j < 0 || j >= ks.length) return; [ks[i], ks[j]] = [ks[j], ks[i]]; iniGuarda({ ...(S.inicio || {}), orden: ks }); },
  iniBase() { const era = S.inicio || {}, mac = S.habitos?.oculto, pon = (x, m) => { iniGuarda(x); if (!!S.habitos?.oculto !== !!m) habGuarda({ oculto: !!m }); }; pon({}, false); avisoBreve('Inicio quedó como venía', () => { pon(era, mac); render(); }); },
  tempLargo() { if (S.tempF) S.tempF.corto = false; pagIr(0); },
};
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'persNum') { ev.preventDefault(); act('persSigue'); } });
