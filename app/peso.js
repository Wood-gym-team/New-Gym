// Peso corporal con historia (Francois 2026-12-31): antes se pisaba y no se veía el cambio. Es un número por día en
// ajustes.datos.pesos ({ '2026-12-31': 80.4 }); el último es también el del perfil, el que usan dominadas y fondos.
// Sin juicio: ni verde ni rojo, porque subir o bajar es bueno o malo según lo que busca cada persona.
// Se carga ANTES que el código principal y comparte sus nombres (S, DB…): úsalos solo dentro de funciones.
const CINTURA = { parte: .5, imcMax: 35 }; // NICE NG246: cintura bajo la mitad de la altura, en adultos con IMC bajo 35

const pesosLista = () => Object.entries(S.pesos || {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d$/.test(k) && v > 0).sort(([a], [b]) => a < b ? -1 : 1);
// Deja los pesos y el del perfil al día, y los guarda juntos
function pesoPoner(pesos) {
  S.pesos = pesos; const ult = pesosLista().at(-1), perfil = { ...(S.perfil || {}), ...(ult ? { pesoKg: ult[1] } : {}) };
  enCola(() => DB.ajustes.guardar({ pesos, perfil })); S.perfil = perfil;
}
const pesoHoy = () => claveDia(diaNum(new Date()));
const pesoAnota = (kg, dia = pesoHoy()) => pesoPoner({ ...(S.pesos || {}), [dia]: Math.round(kg * 10) / 10 });
const pesoCambio = xs => { const d = Math.round((xs.at(-1)[1] - xs[0][1]) * 10) / 10; return d ? `${d > 0 ? '+' : '−'}${fmt(Math.abs(d))} kg` : 'Igual'; };
const pesoDia = k => { const f = numDia(numClave(k)); return `${f.getDate()} ${MESES_C[f.getMonth()]}${f.getFullYear() === new Date().getFullYear() ? '' : ` ${f.getFullYear()}`}`; };

function pesoGrafico(xs) {
  const vs = xs.map(x => x[1]), a = numClave(xs[0][0]), b = numClave(xs.at(-1)[0]), lo = Math.floor(Math.min(...vs) - .5), hi = Math.ceil(Math.max(...vs) + .5), Y = v => (v - lo) / (hi - lo) * 100, X = k => (numClave(k) - a) / (b - a || 1) * 100;
  const d = xs.map(([k, v], i) => `${i ? 'L' : 'M'}${X(k).toFixed(2)} ${(100 - Y(v)).toFixed(2)}`).join(' '), ult = xs.at(-1);
  return pgGrafico([a, Math.round((a + b) / 2), b].map(numDia), [lo, (lo + hi) / 2, hi].map(v => ({ v, t: fmt(v) })), Y, `Tu peso, del ${pesoDia(xs[0][0])} al ${pesoDia(ult[0])}: de ${fmt(vs[0])} a ${fmt(vs.at(-1))} kg`,
    `<svg class="pg-linea peso-linea" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg><i class="peso-pt" style="left:100%;top:${100 - Y(ult[1])}%" aria-hidden="true"></i>`);
}
// En Inicio, solo si busca bajar de peso
function pesoMini() {
  const xs = pesosLista(), hoy = xs.at(-1)?.[0] === pesoHoy(), v = xs.at(-1)?.[1] ?? pesoDelPerfil();
  return `<section class="inicio-seccion"><button class="cump-mini peso-mini" data-a="pag" data-v="peso" aria-label="Ver tu peso">
      <span class="peso-n"><b class="num">${v == null ? '–' : fmt(v)}</b><small>kg</small></span><span class="cump-mini-t"><h2>Tu peso</h2><span class="small muted">${xs.length > 1 ? `${pesoCambio(xs)} desde el ${pesoDia(xs[0][0])}` : hoy ? 'Con otra medición verás tu cambio' : 'Anótalo para ver tu cambio'}</span></span>${flechaMini}</button></section>`;
}
// En Progreso, para todos
function pesoResumen() {
  const xs = pesosLista();
  return `<h2><button class="pg-resumen" data-a="pag" data-v="peso"><span class="pg-resumen-texto"><span class="pg-resumen-titulo">Peso corporal</span>
      ${xs.length ? `<span class="pg-resumen-valor">${fmt(xs.at(-1)[1])}<small> kg</small></span>` : ''}<span class="pg-resumen-sub">${xs.length > 1 ? `${pesoCambio(xs)} desde el ${pesoDia(xs[0][0])}` : xs.length ? `Anotado el ${pesoDia(xs[0][0])}` : 'Anótalo cuando quieras y mira cómo cambia.'}</span></span>
    <span class="pg-resumen-grafico fis-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16.5" rx="3"/><path d="M8 11a4 4 0 0 1 8 0zM12 11l1.5-2.2"/></svg></span><span class="fold-chev" aria-hidden="true">›</span></button></h2>`;
}
function pesoPagina() {
  const xs = pesosLista(), F = S.pesoF || {}, hoy = pesoHoy(), alt = S.perfil?.alturaCm, kg = pesoDelPerfil(), va = alt && !(kg / (alt / 100) ** 2 >= CINTURA.imcMax);
  return `<section class="inicio-seccion">${xs.length > 1 ? `<div class="slot-head"><h2>${fmt(xs.at(-1)[1])} kg</h2><span class="small muted">${pesoCambio(xs)} desde el ${pesoDia(xs[0][0])}</span></div>${pesoGrafico(xs)}` : `<h2>${xs.length ? `${fmt(xs[0][1])} kg` : 'Mira cómo cambia tu peso'}</h2><p class="small muted">${xs.length ? 'Con otra medición verás aquí tu cambio.' : 'Anótalo cuando quieras: cada día, cada semana o cada mes.'}</p>`}
      <div class="peso-form"><label class="fis-campo"><b>Fecha</b><input class="txt" type="date" id="pesoDia" value="${F.dia || hoy}" max="${hoy}"></label><label class="fis-campo"><b>Peso (kg)</b><input class="txt" id="pesoKg" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${esc(F.txt || '')}"${F.error ? ' aria-invalid="true" aria-describedby="pesoMal"' : ''}></label></div>
      ${F.error ? `<p class="small fis-mal" id="pesoMal" role="alert">${F.error}</p>` : ''}<button class="btn primary block" data-a="pesoGuardar">Anotar</button></section>
    ${va ? `<section class="inicio-seccion"><h2>Tu cintura</h2><p class="peso-cin">Menos de <b class="num">${fmt(Math.floor(alt * CINTURA.parte))} cm</b></p><p class="small muted">La mitad de tu altura: es lo que se recomienda a los adultos para cuidar la salud. Mídela sobre el ombligo, después de botar el aire.</p>${fuentesHtml(['nice_cintura'])}</section>` : ''}
    ${xs.length ? `<section class="inicio-seccion"><h2>Tus mediciones</h2><ul class="peso-lista">${[...xs].reverse().slice(0, S.pesoTodas ? 9999 : 8).map(([k, v]) => `<li><span class="muted">${pesoDia(k)}</span><b class="num">${fmt(v)} kg</b><button class="pers-x" data-a="pesoQuita" data-v="${k}" aria-label="Quitar ${fmt(v)} kg del ${pesoDia(k)}">${FIL_X}</button></li>`).join('')}</ul>${xs.length > 8 && !S.pesoTodas ? `<button class="btn ghost block" data-a="pesoMas">Ver las ${xs.length}</button>` : ''}</section>` : ''}`;
}
const PESO_ACC = {
  pesoGuardar() {
    const F = S.pesoF = { txt: document.getElementById('pesoKg')?.value ?? '', dia: document.getElementById('pesoDia')?.value || pesoHoy() }, n = numeroIngresado(F.txt), [lo, hi] = PERS_LIM.peso;
    F.error = !F.txt.trim() ? 'Escribe tu peso.' : !(n >= lo && n <= hi) ? `Escribe un número entre ${lo} y ${hi} kg.` : F.dia > pesoHoy() ? 'La fecha no puede ser después de hoy.' : null; if (F.error) return;
    const era = { ...(S.pesos || {}) }, eraPeso = pesoDelPerfil(), dia = F.dia; pesoAnota(n, dia); S.pesoF = null;
    avisoBreve(`Anotado: ${fmt(S.pesos[dia])} kg`, () => { S.perfil = { ...S.perfil, pesoKg: eraPeso }; pesoPoner(era); render(); });
  },
  pesoQuita(k) { const era = { ...(S.pesos || {}) }, x = { ...era }; delete x[k]; pesoPoner(x); avisoBreve('Medición quitada', () => { pesoPoner(era); render(); }); },
  pesoMas() { S.pesoTodas = true; },
};
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'pesoKg') { ev.preventDefault(); act('pesoGuardar'); } });
