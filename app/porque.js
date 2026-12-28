// ---------- Por qué se parece un sustituto (Franco 2026-12-28) ----------
// «quiero que al apretar los ejercicios se vea el detalle de por qué se parece y la razón de ese porcentaje».
// Todo sale de la misma cuenta que ordena la lista (movCambia y musCuenta, en editar-rutina.js): así el detalle siempre cuadra.
// Los estudios vienen de data/estudios.json. Dicen qué importa comparar; los puntos que se restan son estimación nuestra
// (docs/sustitutos.md), y eso se dice en pantalla. Se carga antes que el código principal: usa S, EX, etc. solo dentro de funciones.
const EST = CATALOGO.ESTUDIOS, MOVIMIENTO = CATALOGO.MOVIMIENTO;
const MIDIO = { crecimiento: 'Midió crecimiento', fuerza: 'Midió fuerza', activacion: 'Midió activación, que no asegura crecimiento', revision: 'Revisión de estudios' };
const EQ_MIN = { 'Sin máquina': 'sin máquina', Smith: 'Smith' }, eqTxt = e => EQ_MIN[e.eq] || e.eq.toLowerCase();
// Cada diferencia de movimiento, en simple. `a` es el principal y `b` el sustituto.
const CAMBIO_TXT = {
  familia: () => 'Es otro tipo de movimiento',
  variante: () => 'Cambia el ángulo, el agarre o la postura',
  lado: (a, b) => b.lado ? 'Se hace a un lado y luego al otro' : 'Se hace con los dos lados a la vez',
  cuerpo: (a, b) => mueveCuerpo(b) ? 'Mueves tu cuerpo en vez de una carga' : 'Mueves una carga en vez de tu cuerpo',
  segundos: (a, b) => b.seg ? 'Se aguanta quieto en vez de repetir' : 'Se repite en vez de aguantar quieto',
  equipo: (a, b) => `Cambia el equipo: ${eqTxt(b)} en vez de ${eqTxt(a)}`,
};
// Hasta 3 estudios para este par: primero los que comparan justo esos ejercicios, después los que respaldan lo que cambia.
function estudiosDe(idA, idB) {
  const a = EX[idA], b = EX[idB], esta = (l, id) => l.includes(id) || l.includes(`familia:${EX[id].g}`);
  const directos = EST.casos.filter(({ entre: [x, y] }) => (esta(x, idA) && esta(y, idB)) || (esta(x, idB) && esta(y, idA))).map(c => c.estudio);
  const banda = (a.eq === 'Banda elástica') !== (b.eq === 'Banda elástica'), tipos = [EQ_TIPO[a.eq], EQ_TIPO[b.eq]].sort().join();
  const claves = movCambia(a, b).map(([k]) => k).filter(k => k !== 'equipo' && k !== 'cuerpo');
  if (banda) claves.push('banda'); else if (tipos === 'guiado,libre') claves.push('equipo'); // Haugen comparó peso libre con máquinas, nada más
  const otros = claves.flatMap(k => EST.generales[k] || []);
  return { directos: directos.slice(0, 2), otros: [...new Set(otros)].slice(0, 3 - Math.min(2, directos.length)) };
}
const estudioHtml = k => {
  const e = EST.estudios[k];
  return `<li><p>${esc(e.resultado)}</p><p class="pq-chico">${e.midio.length > 1 ? 'Midió ' + e.midio.map(m => m === 'activacion' ? 'activación' : m).join(' y ') : MIDIO[e.midio[0]]} · ${esc(e.muestra)}</p>
    <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.autores)}, ${e.anio}<span class="solo-lector"> (abre el estudio en otra página)</span></a></li>`;
};
const pqBarra = (t, pct, pts, de) => `<div class="pq-parte"><p class="pq-cab"><b>${t}: ${pct} %</b><span class="pq-chico">${pts} de ${de} puntos</span></p><div class="pq-barra" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
const pqPunto = (ok, t, resta) => `<li class="${ok ? 'ok' : 'no'}"><i aria-hidden="true">${ok ? '✓' : ''}</i><span>${t}</span>${resta ? `<b>−${resta} %</b>` : ''}</li>`;
// Los puntos de cada parte van enteros y suman justo el porcentaje de la lista
function porquePuntos(idA, idB) {
  const total = parecido(idA, idB), mov = Math.min(total, Math.round(60 * parecidoMov(EX[idA], EX[idB])));
  return { total, mov, mus: total - mov };
}
function porqueHtml(idA, idB) {
  const a = EX[idA], b = EX[idB], pts = porquePuntos(idA, idB), cambia = movCambia(a, b), c = musCuenta(a, b);
  const nom = l => l.map(m => MUS[m]).join(', '), num = n => String(n).replace('.', ',');
  const roles = c.comunes.filter(m => c.x[m] !== c.y[m]), iguales = c.comunes.filter(m => c.x[m] === c.y[m]);
  const { directos, otros } = estudiosDe(idA, idB), otra = a.g !== b.g;
  return `<section class="pq" aria-label="Por qué se parece">
    <h3 class="pq-tit">Por qué se parece ${pts.total}&nbsp;% a ${esc(a.n)}</h3>
    ${pqBarra('Movimiento', Math.round(100 * parecidoMov(a, b)), pts.mov, 60)}<ul>
      ${otra ? pqPunto(false, `<b>${esc(b.n)}:</b> ${esc(MOVIMIENTO[b.g])}<br><b>${esc(a.n)}:</b> ${esc(MOVIMIENTO[a.g])}`) : pqPunto(true, `Los dos hacen esto: ${esc(MOVIMIENTO[a.g][0].toLowerCase() + MOVIMIENTO[a.g].slice(1))}`)}
      ${cambia.map(([k, r]) => pqPunto(false, CAMBIO_TXT[k](a, b), Math.round(100 * r))).join('')}</ul></div>
    ${pqBarra('Músculos', Math.round(100 * parecidoMus(a, b)), pts.mus, 40)}<ul>
      ${iguales.length ? pqPunto(true, `Trabajan igual: ${nom(iguales)}`) : ''}
      ${roles.map(m => pqPunto(false, `${MUS[m]}: ${c.y[m] > c.x[m] ? 'aquí es el principal' : 'aquí solo ayuda'}`)).join('')}
      ${c.soloA.length ? pqPunto(false, `Aquí no trabaja: ${nom(c.soloA)}`) : ''}
      ${c.soloB.length ? pqPunto(false, `Aquí se suma: ${nom(c.soloB)}`) : ''}
      ${c.liviano ? pqPunto(false, `${b.fac ? 'La carga puede quedar corta' : 'La carga es bastante mayor'}: esta parte vale la mitad`) : ''}</ul>
      <p class="pq-chico">El músculo principal vale 1 y cada secundario 0,5. Comparten ${num(c.comun)} de ${num(c.total)}.</p></div>
    <div class="pq-parte"><p class="pq-cab"><b>Qué dicen los estudios</b></p>
      ${directos.length ? `<ul class="pq-est">${directos.map(estudioHtml).join('')}</ul>` : '<p class="pq-chico">No encontramos un estudio que compare justo estos dos ejercicios.</p>'}
      ${otros.length ? `<p class="pq-chico">Sobre lo que cambia entre los dos:</p><ul class="pq-est">${otros.map(estudioHtml).join('')}</ul>` : ''}
      <p class="pq-chico">Los estudios dicen qué importa comparar. Cuánto resta cada diferencia es una estimación de Woodgym, no un dato medido.</p>
      <details class="pq-como"><summary>Cómo se calcula el ${pts.total} %</summary>
        <p>Movimiento vale 60 y músculos 40: ${pts.mov} + ${pts.mus} = ${pts.total}. El movimiento parte en 100 % y se resta lo que cambia. En los músculos se divide lo que comparten por todo lo que trabajan entre los dos.</p>
        <p>Por qué un secundario vale 0,5:</p><ul class="pq-est">${EST.generales.musculos.map(estudioHtml).join('')}</ul></details></div>
  </section>`;
}
