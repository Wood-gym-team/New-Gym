// ---------- Por qué se parece un sustituto (Franco 2026-12-28) ----------
// «no quiero que tenga tanto texto… más explicación visual». Hubo un radar, pero sus variables no se entendían a la primera.
// Ahora son las dos partes del porcentaje, movimiento y músculos: cada una con su barra, los dos ejercicios lado a lado y
// una frase con lo que se hace en ellos. Todo sale de la misma cuenta que ordena la lista (movCambia y musCuenta, en
// editar-rutina.js). Se carga antes que el código principal: usa S, EX, etc. solo dentro de funciones.
const EST = CATALOGO.ESTUDIOS, MOVIMIENTO = CATALOGO.MOVIMIENTO;
const minus = t => t[0].toLowerCase() + t.slice(1), eqTxt = e => e.eq === 'Smith' ? 'Smith' : minus(e.eq);
const listaY = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0] || '';
// Lo que cambia sin ser otro movimiento, en pocas palabras. `a` es el principal y `b` el sustituto.
const CAMBIO_TXT = {
  equipo: (a, b) => `${eqTxt(b)} en vez de ${eqTxt(a)}`,
  lado: (a, b) => b.lado ? 'de a un lado' : 'los dos lados juntos',
  cuerpo: (a, b) => mueveCuerpo(b) ? 'mueves tu propio cuerpo' : 'mueves una carga y no tu cuerpo',
  segundos: (a, b) => b.seg ? 'aguantas en vez de repetir' : 'repites en vez de aguantar',
};
const pqNivel = p => p >= 95 ? 'Casi idéntico' : p >= 85 ? 'Muy parecido' : p >= 70 ? 'Parecido' : 'Cambia bastante';
function porqueMov(a, b) {
  const cambia = movCambia(a, b), hay = k => cambia.some(x => x[0] === k), otros = Object.keys(CAMBIO_TXT).filter(k => hay(k) && !(k === 'equipo' && hay('cuerpo') && [a.eq, b.eq].includes('Sin máquina'))).map(k => CAMBIO_TXT[k](a, b));
  return (hay('familia') ? `Aquí <b>${MOVIMIENTO[b.g]}</b>. En el tuyo, ${MOVIMIENTO[a.g]}.` : `En los dos <b>${MOVIMIENTO[a.g]}</b>${hay('variante') ? ', con otra postura o agarre' : ''}.`)
    + (otros.length ? ` Cambia: ${listaY(otros)}.` : '');
}
function porqueMus(a, b) {
  const c = musCuenta(a, b), nom = l => minus(listaY(l.map(m => minus(MUS[m])))), otro = a.p[0] !== b.p[0];
  return [c.comunes.length ? `${c.soloA.length || c.soloB.length || otro ? 'En común' : 'Los mismos'}: <b>${nom(c.comunes)}</b>.` : '', otro && `Aquí manda ${nom(b.p)}.`,
    c.soloB.length && `Aquí se suma ${nom(c.soloB)}.`, c.soloA.length && `Aquí falta ${nom(c.soloA)}.`, c.liviano && (b.fac ? 'Puede quedarte liviano.' : 'Es bastante más pesado.')].filter(Boolean).join(' ');
}
// Un estudio sale solo si midió justo estos dos ejercicios (Franco 2026-12-28: que lo diga literal, con números)
const estudioDe = (idA, idB) => Object.keys(EST).find(k => idA !== idB && idA in EST[k].valores && idB in EST[k].valores) || null;
function estudioHtml(k, idA, idB) {
  const e = EST[k], crece = e.midio === 'crecimiento', x = e.valores[idA], y = e.valores[idB], tope = Math.max(x, y);
  const dif = Math.round(100 * y / x) - 100, Mus = e.musculo[0].toUpperCase() + e.musculo.slice(1);
  // en la activación el ejercicio de la persona vale 100: los estudios usan escalas distintas
  const titular = crece ? e.titular : Math.abs(dif) <= 5 ? `${Mus} trabajó casi igual en los dos` : `${Mus} trabajó un ${Math.abs(dif)}&nbsp;% ${dif < 0 ? 'menos' : 'más'} que en ${esc(minus(EX[idA].n))}`;
  const fila = (id, v, c) => `<div><p><span>${esc(EX[id].n)}</span><b>${crece ? `+${fmt(v)}&nbsp;%` : Math.round(100 * v / x)}</b></p><i class="pq-barra ${c}"><i style="width:${100 * v / tope}%"></i></i></div>`;
  return `<div class="pq-est"><span class="eyebrow">${/estudios$/.test(e.muestra) ? 'Repaso de' : 'Estudio con'} ${esc(e.muestra)}</span><b>${titular}</b>
    <span class="pq-chico">${crece ? `Cuánto creció ${e.musculo}${e.nota ? `, ${e.nota}` : ''}` : `Tu ejercicio vale 100`}</span>${fila(idA, x, 'tuyo')}${fila(idB, y, '')}
    <a href="${esc(e.url)}" target="_blank" rel="noopener">Ver estudio: ${esc(e.autor)}, ${e.anio}</a></div>`;
}
function porqueHtml(idA, idB) {
  const a = EX[idA], b = EX[idB], total = parecido(idA, idB), est = estudioDe(idA, idB);
  const parte = (t, v, dibujo, frase) => `<div class="pq-parte"><p class="pq-cab"><b>${t}</b><b>${Math.round(100 * v)}&nbsp;%</b></p><div class="pq-barra" aria-hidden="true"><i style="width:${100 * v}%"></i></div>${dibujo}<p>${frase}</p></div>`;
  const dos = f => `<div class="pq-dos">${f(idA, a)}${f(idB, b)}</div>`;
  return `<section class="pq" aria-label="Por qué se parece">
    <h3 class="pq-tit"><b>${total}&nbsp;%</b><span>${pqNivel(total)}<small>a ${esc(a.n)}</small></span></h3>
    ${parte('Mismo movimiento', parecidoMov(a, b), dos((id, e) => `<figure>${IMG[id] ? exMov(id) : ''}<figcaption><small>${id === idA ? 'Tu ejercicio' : 'Sustituto'}</small>${esc(e.n)}</figcaption></figure>`), porqueMov(a, b))}
    ${parte('Mismos músculos', parecidoMus(a, b), dos((id, e) => `<div class="exi-fig">${exFoco(e)}</div>`) + `<p class="pq-ley" aria-hidden="true"><i></i>Principal${a.s.length + b.s.length ? '<i class="sec"></i>De apoyo' : ''}</p>`, porqueMus(a, b))}
    ${est ? estudioHtml(est, idA, idB) : ''}
    <details class="pq-como"><summary>Cómo se calcula</summary><p>60 % movimiento y 40 % músculos. Es una estimación de Woodgym basada en estudios, no una medición.</p></details>
  </section>`;
}
