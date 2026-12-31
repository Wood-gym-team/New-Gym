// Hábito de macros (Francois 2026-12-31): «solamente el número, o el hábito de que cumplió los macronutrientes del día».
// Un toque en Inicio lo marca. La app no calcula macros ni recomienda dietas: los números son los que la persona quiera anotar.
// Guarda ajustes.datos.habitos: { macros: { '2026-12-31': { ok: 1, p, c, g } }, oculto: true si no lo quiere en Inicio }.
// Se carga ANTES que el código principal y comparte sus nombres (S, DB…): úsalos solo dentro de funciones.
const MACROS = { p: 'Proteína', c: 'Carbohidratos', g: 'Grasas' }, MACRO_MAX = 2000; // más es un error al escribir

const macDe = n => (S.habitos?.macros || {})[claveDia(n)] || null, macOk = n => !!macDe(n)?.ok;
function habGuarda(cambio) { S.habitos = { ...(S.habitos || {}), ...cambio }; const habitos = S.habitos; enCola(() => DB.ajustes.guardar({ habitos })); }
function macPoner(n, x) { const m = { ...(S.habitos?.macros || {}) }, k = claveDia(n); if (x && Object.values(x).some(v => v)) m[k] = x; else delete m[k]; habGuarda({ macros: m }); }
// Días seguidos: el de hoy todavía no corta la racha
function macRacha() {
  const hoy = diaNum(new Date()); let n = macOk(hoy) ? hoy : hoy - 1, r = 0; while (macOk(n)) { r++; n--; }
  let mejor = 0, va = 0, antes = null;
  Object.entries(S.habitos?.macros || {}).filter(([, x]) => x.ok).map(([k]) => numClave(k)).sort((a, b) => a - b).forEach(d => { va = d - 1 === antes ? va + 1 : 1; antes = d; mejor = Math.max(mejor, va); });
  return { r, mejor };
}
const MAC_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function macInicio() {
  if (S.habitos?.oculto || !yaSeSabe()) return '';
  const hoy = diaNum(new Date()), ok = macOk(hoy), { r } = macRacha(), l = lunesHoy();
  return `<section class="inicio-seccion mac"><button class="mac-ok${ok ? ' on' : ''}" data-a="macHoy" aria-pressed="${ok}" aria-label="Cumplí mis macros de hoy">${MAC_OK}</button>
    <button class="mac-ir" data-a="pag" data-v="macros"><span><h2>${ok ? 'Macros cumplidos' : '¿Cumpliste tus macros hoy?'}</h2><span class="small muted">${r ? `${plural(r, 'día seguido', 'días seguidos')}` : 'Toca el círculo al terminar el día'}</span>
      <span class="mac-sem" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="${macOk(l + i) ? 'on' : ''}${l + i === hoy ? ' hoy' : ''}"></i>`).join('')}</span></span>${flechaMini}</button></section>`;
}
function macPagina() {
  const hoy = diaNum(new Date()), sel = Math.min(S.macDia ?? hoy, hoy), x = macDe(sel) || {}, { r, mejor } = macRacha(), a = mesNum(sel), b = mesNum(sel, 1) - 1, f = numDia(a), F = S.macF?.n === sel ? S.macF : null;
  const cuando = sel === hoy ? 'Hoy' : sel === hoy - 1 ? 'Ayer' : fechaTxt(numDia(sel)), mes = Array.from({ length: b - a + 1 }, (_, i) => a + i);
  return `<section class="inicio-seccion"><div class="mac-cifras"><span><b class="num">${r}</b><small>${r === 1 ? 'día seguido' : 'días seguidos'}</small></span><span><b class="num">${mejor}</b><small>mejor racha</small></span><span><b class="num">${mes.filter(macOk).length}</b><small>este mes</small></span></div>
      <div class="mac-mes"><button class="mac-fl" data-a="macMes" data-v="-1" aria-label="Mes anterior">‹</button><h2>${MESES_L[f.getMonth()]} ${f.getFullYear()}</h2><button class="mac-fl" data-a="macMes" data-v="1" aria-label="Mes siguiente" ${b >= hoy ? 'disabled' : ''}>›</button></div>
      <div class="act-cal mac-cal"><div class="act-letras" aria-hidden="true">${actLetras()}</div>${'<span></span>'.repeat(a - lunesNum(a))}${mes.map(n => `<button class="act-dia${macOk(n) ? ' si' : ''}${n === hoy ? ' hoy' : ''}" data-a="macDia" data-v="${n}" aria-pressed="${n === sel}" ${n > hoy ? 'disabled' : ''} aria-label="${fechaTxt(numDia(n))}: ${macOk(n) ? 'cumplido' : 'sin marcar'}">${numDia(n).getDate()}</button>`).join('')}</div></section>
    <section class="inicio-seccion"><div class="mac-dia"><button class="mac-ok${x.ok ? ' on' : ''}" data-a="macMarca" data-v="${sel}" aria-pressed="${!!x.ok}" aria-label="Cumplí mis macros: ${cuando}">${MAC_OK}</button><span><h2>${cuando}</h2><span class="small muted">${x.ok ? 'Macros cumplidos' : 'Toca el círculo si los cumpliste'}</span></span></div>
      <div role="group" aria-labelledby="macNT"><p id="macNT"><b>Tus números</b> <span class="small muted">opcional, en gramos</span></p><div class="mac-nums">${Object.entries(MACROS).map(([k, n]) => `<label><span class="small muted">${n}</span><input class="txt" id="mac-${k}" inputmode="numeric" autocomplete="off" value="${esc(F ? F[k] : x[k] ?? '')}"></label>`).join('')}</div></div>
      ${F?.error ? `<p class="small fis-mal" role="alert">${F.error}</p>` : ''}<button class="btn primary block" data-a="macGuardar" data-v="${sel}">Guardar números</button>
      <p class="small muted">Tú decides tus macros: Woodgym no los calcula ni recomienda dietas.</p></section>
    <section class="inicio-seccion"><label class="meta-com guia-fila"><span><b>Mostrar en Inicio</b></span><input type="checkbox" role="switch" data-a="macVer" ${S.habitos?.oculto ? '' : 'checked'}></label></section>`;
}
const macMarca = n => macPoner(n, { ...(macDe(n) || {}), ok: macOk(n) ? 0 : 1 });
const HABITOS_ACC = {
  macHoy() { macMarca(diaNum(new Date())); },
  macMarca(n) { macMarca(+n); },
  macDia(n) { S.macDia = +n; S.macF = null; },
  macMes(v) { const hoy = diaNum(new Date()), a = mesNum(Math.min(S.macDia ?? hoy, hoy), +v); S.macDia = Math.min(hoy, mesNum(a, 1) - 1); S.macF = null; },
  macGuardar(v) {
    const n = +v, F = S.macF = { n }, x = { ...(macDe(n) || {}) };
    for (const k of Object.keys(MACROS)) { F[k] = document.getElementById(`mac-${k}`)?.value.trim() ?? ''; const g = numeroIngresado(F[k]); if (!F[k]) delete x[k]; else if (g >= 0 && g <= MACRO_MAX) x[k] = Math.round(g); else F.error = `${MACROS[k]}: escribe un número entre 0 y ${fmt(MACRO_MAX)}.`; }
    if (F.error) return; S.macF = null; macPoner(n, x); avisoBreve('Números guardados.');
  },
  macVer() { habGuarda({ oculto: !S.habitos?.oculto }); },
};
