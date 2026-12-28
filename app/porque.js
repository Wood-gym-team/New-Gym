// ---------- Por qué se parece un sustituto (Franco 2026-12-28) ----------
// «no quiero que tenga tanto texto… explicaciones precisas y más explicación visual, con data analysis, ya sea con gráfico de radar».
// Se lee de una mirada: el porcentaje, un radar, los músculos de los dos lado a lado y etiquetas cortas. Todo sale de la misma
// cuenta que ordena la lista (movCambia y musCuenta, en editar-rutina.js), así el dibujo siempre calza con el número.
// Se carga antes que el código principal: usa S, EX, etc. solo dentro de funciones.
const EST = CATALOGO.ESTUDIOS;
const EQ_CORTO = { 'Banda elástica': 'Banda' }, eqTxt = e => EQ_CORTO[e.eq] || e.eq, minus = t => t[0].toLowerCase() + t.slice(1);
// Cada diferencia, en pocas palabras. `a` es el principal y `b` el sustituto.
const CAMBIO_TXT = {
  familia: () => 'Otro movimiento',
  variante: () => 'Otra postura o agarre',
  lado: (a, b) => b.lado ? 'De a un lado' : 'Los dos lados juntos',
  cuerpo: (a, b) => mueveCuerpo(b) ? 'Mueves tu cuerpo' : 'Mueves una carga',
  segundos: (a, b) => b.seg ? 'Se aguanta' : 'Se repite',
  equipo: (a, b) => b.eq === 'Sin máquina' ? 'Sin equipo' : a.eq === 'Sin máquina' ? `Con ${minus(eqTxt(b))}` : `${eqTxt(b)}, no ${minus(eqTxt(a))}`,
};
const pqNivel = p => p >= 95 ? 'Casi idéntico' : p >= 85 ? 'Muy parecido' : p >= 70 ? 'Parecido' : 'Cambia bastante';
// Los cinco lados del radar, de 0 a 100. Los tres primeros son lo que resta el movimiento; los otros dos, los músculos.
function porqueEjes(idA, idB) {
  const a = EX[idA], b = EX[idB], resta = Object.fromEntries(movCambia(a, b)), c = musCuenta(a, b);
  const queda = (...k) => Math.round(100 - 100 * k.reduce((s, x) => s + (resta[x] || 0), 0));
  const apoyo = new Set([...a.s, ...b.s]), comun = a.s.filter(m => b.s.includes(m)).length;
  return [['Movimiento', queda('familia', 'variante')], ['Equipo', queda('equipo')], ['Forma de hacerlo', queda('lado', 'cuerpo', 'segundos')],
    ['Músculos de apoyo', apoyo.size ? Math.round(100 * comun / apoyo.size) : 100], ['Músculo principal', a.p[0] === b.p[0] ? 100 : c.y[a.p[0]] ? 50 : 0]];
}
function radarHtml(ejes) {
  const cx = 150, cy = 112, r = 72, en = (i, v) => { const t = -Math.PI / 2 + i * 2 * Math.PI / ejes.length; return [cx + r * v / 100 * Math.cos(t), cy + r * v / 100 * Math.sin(t)].map(n => n.toFixed(1)); };
  const linea = f => ejes.map((e, i) => en(i, f(e)).join()).join(' ');
  // nombre arriba y número abajo, por fuera de cada punta
  const rot = [[150, 28, 'middle'], [230, 78, 'start'], [204, 192, 'start'], [96, 192, 'end'], [70, 78, 'end']];
  return `<svg class="pq-radar" viewBox="0 12 300 210" role="img" aria-label="${ejes.map(([n, v]) => `${n}: ${v} de 100`).join('. ')}">
    ${[50, 100].map(v => `<polygon class="pq-red" points="${linea(() => v)}"/>`).join('')}${ejes.map((_, i) => `<path class="pq-red" d="M${cx} ${cy}L${en(i, 100).join(' ')}"/>`).join('')}
    <polygon class="pq-a" points="${linea(() => 100)}"/><g class="pq-b"><polygon points="${linea(e => e[1])}"/>${ejes.map((e, i) => { const [x, y] = en(i, e[1]); return `<circle cx="${x}" cy="${y}" r="4"/>`; }).join('')}</g>
    ${ejes.map(([n, v], i) => { const [x, y, d] = rot[i], p = n.split(' '), t = p.length > 1 ? [p[0], p.slice(1).join(' ')] : p; return `<text x="${x}" y="${y}" text-anchor="${d}">${t.length > 1 ? `${t[0]}<tspan x="${x}" dy="13">${t[1]}</tspan>` : i ? n : `${n} <tspan class="pq-num">${v}</tspan>`}${i ? `<tspan class="pq-num" x="${x}" dy="15">${v}</tspan>` : ''}</text>`; }).join('')}
  </svg>`;
}
// Etiquetas de lo que se mantiene y lo que cambia
function porqueTags(idA, idB) {
  const a = EX[idA], b = EX[idB], cambia = movCambia(a, b), c = musCuenta(a, b), hay = k => cambia.some(x => x[0] === k), nom = l => minus(l.map(m => MUS[m]).join(' y '));
  const si = [!hay('familia') && !hay('variante') && 'Mismo movimiento', !c.soloA.length && !c.soloB.length && a.p[0] === b.p[0] ? 'Mismos músculos' : a.p[0] === b.p[0] && 'Mismo músculo principal'].filter(Boolean);
  const no = [...cambia.map(([k]) => CAMBIO_TXT[k](a, b)), a.p[0] !== b.p[0] && 'Otro músculo principal', c.soloB.length && `Suma ${nom(c.soloB)}`, c.soloA.length && `Sin ${nom(c.soloA)}`, c.liviano && (b.fac ? 'Más liviano' : 'Más carga')].filter(Boolean);
  return { si, no };
}
// Un solo estudio, y solo si habla justo de estos dos ejercicios: si no, no sale nada (Franco 2026-12-28)
function estudioDe(idA, idB) {
  const a = EX[idA], b = EX[idB], esta = (l, id) => l.includes(id) || l.includes(`familia:${EX[id].g}`);
  const caso = EST.casos.find(({ entre: [x, y] }) => (esta(x, idA) && esta(y, idB)) || (esta(x, idB) && esta(y, idA)));
  if (caso) return caso.estudio;
  // el mismo ejercicio, con pesas libres o en máquina
  const libre = e => e.eq === 'Barra' || e.eq === 'Mancuernas', maq = e => e.eq === 'Máquina' || e.eq === 'Smith';
  return a.mej && a.mej === b.mej && ((libre(a) && maq(b)) || (maq(a) && libre(b))) ? EST.equipo : null;
}
function estudioHtml(k) {
  const e = EST.estudios[k], tope = e.barras && Math.max(...e.barras.map(x => x[1]));
  return `<div class="pq-est"><span class="eyebrow">${/estudios$/.test(e.muestra) ? 'Repaso de' : 'Estudio con'} ${esc(e.muestra)}</span><b>${esc(e.titular)}</b>
    ${e.barras ? `<div class="pq-barras"><span>${esc(e.mide)}</span>${e.barras.map(([n, v]) => `<div><span>${esc(n)}</span><i><i style="width:${100 * v / tope}%"></i></i><b>+${fmt(v)}&nbsp;%</b></div>`).join('')}</div>` : ''}
    <a href="${esc(e.url)}" target="_blank" rel="noopener">Ver estudio: ${esc(e.autor)}, ${e.anio}</a></div>`;
}
function porqueHtml(idA, idB) {
  const a = EX[idA], b = EX[idB], total = parecido(idA, idB), { si, no } = porqueTags(idA, idB), est = estudioDe(idA, idB);
  const lado = (e, c) => `<div><p class="${c}"><i aria-hidden="true"></i>${esc(e.n)}</p><div class="exi-fig">${exFoco(e)}</div></div>`;
  return `<section class="pq" aria-label="Por qué se parece">
    <h3 class="pq-tit"><b>${total}&nbsp;%</b><span>${pqNivel(total)}<small>a ${esc(a.n)}</small></span></h3>
    ${radarHtml(porqueEjes(idA, idB))}
    <div class="pq-dos">${lado(a, 'pq-la')}${lado(b, 'pq-lb')}</div>
    <ul class="pq-tags">${si.map(t => `<li class="ok"><i aria-hidden="true">✓</i>${t}</li>`).join('')}${no.map(t => `<li><i aria-hidden="true">≠</i><span class="solo-lector">Cambia: </span>${t}</li>`).join('')}</ul>
    ${est ? estudioHtml(est) : ''}
    <details class="pq-como"><summary>Cómo se calcula</summary><p>60 % movimiento y 40 % músculos. Es una estimación de Woodgym basada en estudios, no una medición.</p></details>
  </section>`;
}
