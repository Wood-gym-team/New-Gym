// Notas propias de cada ejercicio (Italo 2026-12-23): se escriben al entrenar y se ven la próxima vez que toca ese
// ejercicio, en cualquier rutina. Van en los ajustes de la cuenta: ajustes.datos.notas = { ejercicio: { 'AAAA-MM-DD': texto } }.
// Por fecha y no en una lista, para que juntarAjustes conserve lo anotado en dos aparatos.
// Se carga ANTES que el código principal y comparte sus nombres (S, EX, DAY…): se usan solo dentro de las funciones.
const NOTAS_MAX = 5; // por ejercicio; al pasarse sale la más vieja
const notaDia = () => { const f = new Date(S.startAt || Date.now()), d = n => String(n).padStart(2, '0'); return `${f.getFullYear()}-${d(f.getMonth() + 1)}-${d(f.getDate())}`; }; // el día en que partió la sesión: si pasa la medianoche sigue siendo la misma nota
const notasDe = ex => Object.entries((S.notas || {})[ex] || {}).sort((a, b) => a[0] < b[0] ? 1 : -1); // de la más nueva a la más vieja
const notaFecha = dia => { if (dia === notaDia()) return 'Hoy'; const [a, m, d] = dia.split('-').map(Number); return fechaTxt(new Date(a, m - 1, d)); };
function notasCon(notas, ex, dia, texto) {
  const r = { ...(notas || {}) }, x = { ...(r[ex] || {}) };
  if (texto) x[dia] = texto; else delete x[dia];
  const dias = Object.keys(x).sort().slice(-NOTAS_MAX);
  if (dias.length) r[ex] = Object.fromEntries(dias.map(d => [d, x[d]])); else delete r[ex];
  return r;
}
function notaPoner(ex, dia, texto) {
  if (((S.notas || {})[ex]?.[dia] || '') === texto) return;
  S.notas = notasCon(S.notas, ex, dia, texto);
  enCola(async () => DB.ajustes.guardar({ notas: notasCon((await DB.ajustes.leer()).notas, ex, dia, texto) }));
}
const notaGuardar = () => { const F = S.notaF; if (F) notaPoner(F.ex, F.dia, F.t.trim()); };

const NOTA_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3.5h12v8.5l-4.5 4.5H4zM16 12h-4.5v4.5M7 7.5h6M7 10.5h3"/></svg>';
function notaBoton(si) {
  const ex = exIdOf(si), hay = notasDe(ex).length;
  return `<button class="nota-btn ${hay ? 'hay' : ''}" data-a="nota" data-v="${ex}" aria-label="${hay ? 'Ver o agregar nota' : 'Agregar nota'} de ${esc(EX[ex].n)}">${NOTA_SVG}</button>`;
}
function notaLinea(si) {
  const ex = exIdOf(si), n = notasDe(ex)[0]; if (!n) return '';
  return `<button class="nota-linea" data-a="notaVer" data-v="${ex}"><b>${notaFecha(n[0])}</b><span>${esc(n[1])}</span></button>`;
}
function notaSheet() {
  const F = S.notaF, antes = notasDe(F.ex).filter(([d]) => d !== F.dia);
  return `<div class="sheet-bg" data-a="notaCerrar"><div class="sheet nota-sheet" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="notaTitulo">
    <span class="eyebrow">${esc(EX[F.ex].n)}</span><h2 id="notaTitulo">Nota para la próxima vez</h2>
    <textarea id="notaTexto" class="txt" rows="3" maxlength="300" aria-labelledby="notaTitulo" placeholder="Ej.: me costó, partir con menos peso">${esc(F.t)}</textarea>
    ${antes.length ? `<div class="nota-antes">${antes.map(([d, t]) => `<div><p><b>${notaFecha(d)}</b>${esc(t)}</p><button data-a="notaBorrar" data-v="${d}" aria-label="Borrar la nota del ${notaFecha(d)}"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg></button></div>`).join('')}</div>` : ''}
    <button class="btn primary block" data-a="notaCerrar">Listo</button>
  </div></div>`;
}
function notaAbrir(ex) { const dia = notaDia(); S.notaF = { ex, dia, t: (S.notas || {})[ex]?.[dia] || '' }; render(); }
const NOTAS_ACC = {
  // el ícono abre listo para escribir; la línea abre para leer, sin levantar el teclado
  nota(ex) { notaAbrir(ex); const t = document.getElementById('notaTexto'); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } },
  notaVer(ex) { notaAbrir(ex); },
  notaCerrar() { notaGuardar(); S.notaF = null; render(); }, // se guarda al cerrar, como sea que se cierre
  notaBorrar(dia) { if (S.notaF) notaPoner(S.notaF.ex, dia, ''); render(); },
};
document.addEventListener('input', ev => { if (ev.target.id === 'notaTexto' && S.notaF) S.notaF.t = ev.target.value; });
// si se cambia de app a medio escribir, lo escrito queda guardado
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') notaGuardar(); });
