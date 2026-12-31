// Mis metas (Francois 2026-12-31): un número propio, además del objetivo del plan. Hasta tres a la vez, para no llenar Inicio.
// Woodgym no propone el número ni promete una fecha: ningún estudio dice cuánto va a subir cada persona. Muestra dónde vas.
// Guarda ajustes.datos.metasMias: { id: { t, ej, de, a, ini } }. Lo cumplido no se guarda, sale del registro.
//   t: 'kg' (kilos en una serie), 'reps', 'seg', 'peso' (peso corporal) o 'dias' (días entrenados desde que se creó)
//   de: dónde partía; a: la meta; ini: el día en que se puso
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, HISTORIA…): úsalos solo dentro de funciones.
const MIAS_MAX = 3, MIAS_VER = 7; // una cumplida se celebra en Inicio por una semana
const IMC_MIN = 18.5; // NICE NG246: el peso saludable de un adulto parte en un IMC de 18,5
const MIAS_TIPO = { ej: ['Un ejercicio', 'Más kilos, más repeticiones o tu primera dominada'], peso: ['Mi peso', 'Llegar a los kilos que buscas'], dias: ['Entrenar más días', 'Juntar días, a tu ritmo'] };
const MIAS_UN = { kg: 'kg', reps: 'reps', seg: 's', peso: 'kg', dias: 'días' };

// Lo mejor de un ejercicio, serie a serie, en orden. La ayuda de una banda o máquina no cuenta para las reps
let miasMemo = { de: null, m: new Map() };
function miasMarcas(t, ej) {
  if (miasMemo.de !== HISTORIA) miasMemo = { de: HISTORIA, m: new Map() };
  const k = `${t}:${ej}`; if (miasMemo.m.has(k)) return miasMemo.m.get(k);
  const xs = HISTORIA.filter(x => x.ejercicio_id === ej && !x.drop_de && x.reps > 0).map(x => {
    const kg = kgDe(x.peso, x.unidad) ?? 0, s = serieEnSeg(ej, x.rir);
    return { d: diaNum(new Date(x.hecha_en)), v: t === 'kg' ? kg : kg < 0 || s !== (t === 'seg') ? 0 : x.reps };
  }).filter(x => x.v > 0).sort((a, b) => a.d - b.d);
  miasMemo.m.set(k, xs); return xs;
}
const miasMejor = (t, ej) => Math.max(0, ...miasMarcas(t, ej).map(x => x.v));
// Dónde va una meta: ahora, cuánto lleva (0 a 1) y el día en que se cumplió
function miaVa(m) {
  const ini = numClave(m.ini); let ahora, hecha = null;
  if (m.t === 'dias') { const ds = [...ACTIV.dias.keys()].filter(d => d >= ini).sort((a, b) => a - b); ahora = ds.length; hecha = ds[m.a - 1] ?? null; }
  else if (m.t === 'peso') {
    const xs = pesosLista().filter(([k]) => k >= m.ini), baja = m.a < m.de, x = xs.find(([, v]) => baja ? v <= m.a : v >= m.a);
    ahora = xs.at(-1)?.[1] ?? m.de; hecha = x ? numClave(x[0]) : null;
  } else { ahora = miasMejor(m.t, m.ej); hecha = miasMarcas(m.t, m.ej).find(x => x.v >= m.a)?.d ?? null; }
  return { ahora, hecha, p: hecha != null ? 1 : Math.max(0, Math.min(.99, (ahora - m.de) / (m.a - m.de) || 0)) };
}
const miasLista = () => Object.entries(S.metasMias || {}).filter(([, m]) => m && MIAS_UN[m.t] && (!m.ej || EX[m.ej]) && m.a > 0 && /^\d{4}-\d\d-\d\d$/.test(m.ini)).map(([id, m]) => ({ id, ...m, ...miaVa(m) })).sort((a, b) => a.ini < b.ini ? -1 : a.ini > b.ini ? 1 : a.id < b.id ? -1 : 1);
const miasVivas = () => miasLista().filter(m => m.hecha == null);
const miaNum = (t, v) => `${t === 'kg' ? fmt(Math.round(v * 4) / 4) : fmt(v)} ${t === 'dias' && v === 1 ? 'día' : t === 'reps' && v === 1 ? 'rep' : MIAS_UN[t]}`;
const miaNom = m => m.t === 'peso' ? 'Mi peso' : m.t === 'dias' ? 'Días entrenados' : esc(EX[m.ej].n);
const miaMeta = m => `${m.t === 'kg' && usaCuerpo(m.ej) ? '+' : ''}${miaNum(m.t, m.a)}`;
function miasGuarda(x) { S.metasMias = x; const metasMias = { ...x }; enCola(() => DB.ajustes.guardar({ metasMias })); }

const miaFila = m => `<div class="mia"><div class="mia-t"><b>${miaNom(m)}</b><b class="num">${miaMeta(m)}</b></div>
    <span class="plan-barra" aria-hidden="true"><i style="width:${Math.round(100 * m.p)}%"></i></span><span class="small muted">${m.hecha != null ? `Cumplida el ${pesoDia(claveDia(m.hecha))}` : m.ahora > 0 ? `Vas en ${miaNum(m.t, m.ahora)}` : 'Todavía sin registro'}</span></div>`;
// En Inicio, solo si la persona se puso una
function miasInicio() {
  const hoy = diaNum(new Date()), xs = miasLista().filter(m => m.hecha == null || hoy - m.hecha < MIAS_VER); if (!xs.length) return '';
  return `<section class="inicio-seccion"><button class="plan-ini" data-a="miasAbrir" aria-label="Ver mis metas"><span class="plan-t"><h2>${xs.length === 1 ? 'Mi meta' : 'Mis metas'}</h2>${flechaMini}</span>${xs.map(miaFila).join('')}</button></section>`;
}
// En Progreso, para todos: desde aquí se crea la primera
function miasResumen() {
  const xs = miasVivas(), m = xs[0], ok = miasLista().length - xs.length;
  return `<h2><button class="pg-resumen" data-a="miasAbrir"><span class="pg-resumen-texto"><span class="pg-resumen-titulo">Mis metas</span>
      ${m ? `<span class="pg-resumen-valor">${miaMeta(m)}</span>` : ''}<span class="pg-resumen-sub">${m ? `${miaNom(m)}${xs.length > 1 ? ` y ${xs.length - 1} más` : ''}` : ok ? `${plural(ok, 'cumplida', 'cumplidas')}. Ponte otra.` : 'Ponte un número y mira cuánto te falta.'}</span></span>
    <span class="pg-resumen-grafico fis-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h11.5l-2.5 4 2.5 4H6"/></svg></span><span class="fold-chev" aria-hidden="true">›</span></button></h2>`;
}

// ---------- La página: la lista, o el formulario para una nueva ----------
function miasPagina() {
  if (S.miaF) return miaForm();
  const xs = miasLista(), va = xs.filter(m => m.hecha == null), ok = xs.filter(m => m.hecha != null).reverse();
  const fila = m => `<li>${miaFila(m)}<button class="pers-x" data-a="miaQuita" data-v="${esc(m.id)}" aria-label="Quitar la meta ${miaNom(m)}">${FIL_X}</button></li>`;
  return `${va.length ? `<section class="inicio-seccion"><ul class="mias">${va.map(fila).join('')}</ul></section>` : `<section class="inicio-seccion"><h2>Ponte una meta tuya</h2><p class="small muted">Tú pones el número. Se actualiza sola cuando entrenas o anotas tu peso.</p></section>`}
    ${va.length < MIAS_MAX ? `<button class="btn ${va.length ? 'ghost' : 'primary'} block" data-a="miaNueva">${va.length ? 'Agregar otra meta' : 'Crear una meta'}</button>` : `<p class="small muted mias-tope">Puedes tener ${MIAS_MAX} a la vez. Quita una para poner otra.</p>`}
    ${ok.length ? `<section class="inicio-seccion"><h2>Cumplidas</h2><ul class="mias">${ok.map(fila).join('')}</ul></section>` : ''}`;
}
// Qué se puede medir en un ejercicio: con peso, kilos; con el cuerpo, repeticiones (o segundos) y también lastre
const miaMide = ej => enSeg(ej) ? ['seg'] : pideKilos(ej) ? ['kg'] : usaCuerpo(ej) ? ['reps', 'kg'] : ['reps'];
function miaForm() {
  const F = S.miaF, t = F.t, op = (a, v, [n, sub]) => `<button class="lug-e sem-op" data-a="${a}" data-v="${v}"><span><b>${n}</b><small>${sub}</small></span></button>`;
  if (!t) return `<section class="inicio-seccion pers-paso"><h2>¿Qué quieres lograr?</h2><div class="pers-ops">${Object.entries(MIAS_TIPO).map(([k, x]) => op('miaTipo', k, x)).join('')}</div></section>`;
  const ej = t === 'kg' || t === 'reps' || t === 'seg', mide = ej ? miaMide(F.ej) : [], va = ej ? miasMejor(t, F.ej) : t === 'peso' ? pesoDelPerfil() : 0, hoyPeso = t === 'peso' && va == null;
  const pide = t === 'peso' ? '¿A cuánto quieres llegar?' : t === 'dias' ? '¿Cuántos días quieres juntar?' : t === 'kg' ? (usaCuerpo(F.ej) ? '¿Con cuánto lastre?' : '¿Cuántos kilos quieres levantar?') : t === 'seg' ? '¿Cuántos segundos?' : '¿Cuántas repeticiones seguidas?';
  const dice = t === 'dias' ? 'Se cuentan desde hoy.' : hoyPeso ? '' : va ? `Hoy vas en ${miaNum(t, va)}.` : 'Todavía no lo has registrado.';
  const campo = (id, v, u, n) => `<label class="pers-num"><input class="txt" id="${id}" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${esc(v || '')}" aria-label="${n}"${F.error ? ' aria-invalid="true" aria-describedby="miaMal"' : ''}><span>${u}</span></label>`;
  return `<section class="inicio-seccion pers-paso"><div>${ej ? `<span class="small muted">${esc(EX[F.ej].n)}</span>` : ''}<h2>${pide}</h2>${dice ? `<p class="small muted">${dice}</p>` : ''}</div>
      ${mide.length > 1 ? `<div class="seg" role="group" aria-label="Qué medir">${mide.map(k => `<button class="${k === t ? 'on' : ''}" data-a="miaMide" data-v="${k}" aria-pressed="${k === t}">${k === 'kg' ? 'Lastre' : 'Repeticiones'}</button>`).join('')}</div>` : ''}
      ${campo('miaNum', F.txt, MIAS_UN[t], pide)}
      ${hoyPeso ? `<div><h3>¿Cuánto pesas hoy?</h3>${campo('miaPeso', F.peso, 'kg', 'Tu peso de hoy')}</div>` : ''}
      ${F.error ? `<p class="small fis-mal" id="miaMal" role="alert">${F.error}</p>` : ''}${F.fte ? fuentesHtml(['nice_cintura']) : ''}
      <button class="btn primary block" data-a="miaGuarda">Guardar meta</button></section>`;
}
const miasCerrar = () => { S.miaF = null; };
// ‹: del número a elegir qué, y de ahí a la lista
function miasAtras() { if (!S.miaF) return false; S.miaF = S.miaF.t ? {} : null; pagIr(0); return true; }
// Qué está mal con el número, o '' si sirve
function miaMal(t, ej, n, de, F) {
  if (!(n > 0)) return 'Escribe un número.';
  if (t === 'peso') {
    const [lo, hi] = PERS_LIM.peso, alt = S.perfil?.alturaCm, min = alt ? Math.ceil(IMC_MIN * (alt / 100) ** 2) : 0;
    if (!(de >= lo && de <= hi)) return 'Escribe también cuánto pesas hoy.';
    if (n < lo || n > hi) return `Escribe un número entre ${lo} y ${hi} kg.`;
    if (n === de) return 'Ese ya es tu peso de hoy.';
    if (n < de && n < min) { F.fte = true; return `Para tu altura, el peso saludable de un adulto parte en ${min} kg. Pon ${min} o más.`; }
    return '';
  }
  if (t !== 'kg' && n !== Math.round(n)) return 'Escribe un número entero.';
  if (t === 'dias') return n > 1000 ? 'Pon hasta 1000 días.' : '';
  return fueraDeRango(t === 'kg' ? 'w' : 'r', n, t === 'seg', 'kg') || (n <= de ? `Ya llegaste a ${miaNum(t, de)}. Pon un número más alto.` : '');
}
const MIAS_ACC = {
  miasAbrir() { S.miasTab = S.tab; S.miaF = null; S.pag = 'mias'; pagIr(0); },
  miaNueva() { if (S.pag !== 'mias') MIAS_ACC.miasAbrir(); if (miasVivas().length < MIAS_MAX) S.miaF = {}; pagIr(0); },
  miaTipo(v) { if (v === 'ej') { filOlvida(); S.pick = 'meta'; S.q = ''; return; } if (MIAS_TIPO[v]) S.miaF = { t: v }; pagIr(0); },
  miaMide(t) { const F = S.miaF; if (F?.ej && miaMide(F.ej).includes(t)) S.miaF = { t, ej: F.ej }; },
  miaGuarda() {
    const F = S.miaF; if (!F?.t) return; F.txt = document.getElementById('miaNum')?.value ?? ''; F.fte = false;
    const pesaba = pesoDelPerfil(), ej = F.ej || null; let n = F.txt.trim() ? numeroIngresado(F.txt) : 0, de = F.t === 'dias' ? 0 : F.t === 'peso' ? pesaba : miasMejor(F.t, ej);
    if (F.t === 'peso' && pesaba == null) { F.peso = document.getElementById('miaPeso')?.value ?? ''; de = F.peso.trim() ? Math.round(numeroIngresado(F.peso) * 10) / 10 : null; }
    if (F.t === 'peso') n = Math.round(n * 10) / 10;
    F.error = miaMal(F.t, ej, n, de, F); if (F.error) return;
    if (F.t === 'peso' && pesaba == null) pesoAnota(de);
    miasGuarda({ ...(S.metasMias || {}), [nuevoId()]: { t: F.t, ...(ej ? { ej } : {}), de, a: n, ini: claveDia(diaNum(new Date())) } });
    S.miaF = null; pagIr(0); avisoBreve('Meta guardada. La verás en Inicio.');
  },
  miaQuita(id) { const era = S.metasMias || {}, x = { ...era }; delete x[id]; miasGuarda(x); avisoBreve('Meta quitada', () => { miasGuarda({ ...(S.metasMias || {}), [id]: era[id] }); render(); }); },
};
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ['miaNum', 'miaPeso'].includes(ev.target.id)) { ev.preventDefault(); act('miaGuarda'); } });
