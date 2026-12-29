// Ejecutar con node scripts/probar_armar_rutina.cjs.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { armar, ZONAS, OBJETIVOS } = require('../app/armar-rutina');

const leer = ruta => readFileSync(join(__dirname, '..', ruta), 'utf8');
const { window } = { window: {} };
runInNewContext(leer('app/catalogo.js'), { window });
const EX = window.CATALOGO.EX;
const linea = leer('app/index.html').match(/^const META_BASE = (\{[^\n]+\});$/m);
assert.ok(linea, 'No se encontraron las metas de partida de la app');
const META = runInNewContext('(' + linea[1] + ')');
const cat = { EX, META };

const config = { dias: 3, minutos: 60, objetivo: 'musculo' };
const equilibrado = armar({ ...config, foco: [] }, cat);
const brazos = armar({ ...config, foco: ['Brazos'] }, cat);
assert.notDeepEqual(brazos.rutinas, equilibrado.rutinas);
assert.ok(brazos.semana.bi + brazos.semana.tri > equilibrado.semana.bi + equilibrado.semana.tri);

let combinaciones = 0;
const focos = [[], ...ZONAS.map(z => [z]), ...ZONAS.flatMap((a, i) => ZONAS.slice(i + 1).map(b => [a, b]))];
for (let dias = 2; dias <= 6; dias++) for (const minutos of [45, 60, 75]) {
  for (const objetivo of OBJETIVOS) for (const foco of focos) {
    combinaciones++;
    const p = armar({ dias, minutos, objetivo, foco }, cat);
    assert.equal(p.rutinas.length, dias);
    for (const r of p.rutinas) {
      assert.ok(r.slots.length >= 3);
      let duracion = 0;
      for (const { alts, sets, reps } of r.slots) {
        assert.ok(sets >= 2 && sets <= 4 && reps[0] <= reps[1]);
        assert.ok(alts.length >= 1 && alts.length <= 3);
        const principal = EX[alts[0]];
        duracion += 2 + sets * (principal.comp ? 3.25 : 2);
        assert.ok(alts.every(id => EX[id].g === principal.g && EX[id].p[0] === principal.p[0]));
      }
      assert.ok(duracion <= minutos, JSON.stringify({ dias, minutos, objetivo, foco, duracion }));
    }
  }
}
console.log('Armador: caso Brazos y %d combinaciones dentro del tiempo estimado.', combinaciones);

// ---------- Parecido entre ejercicios (Francois 2026-12-29): app/parecido.js y docs/parecido.md ----------
const P = require('../app/parecido'), par = (a, b, pesos) => pesos ? conPesos(a, b, pesos) : P.exacto(EX[a], EX[b]);
function conPesos(a, b, w) { const c = P.criterios(EX[a], EX[b]), k = Object.keys(c); return !c.art || !c.mus ? 0 : 100 * k.reduce((n, x) => n + c[x] * w[x], 0) / k.reduce((n, x) => n + w[x], 0); }
// Lo que dicen los estudios: el segundo se parece más al primero que el tercero. Las fuentes de cada uno, en docs/parecido.md
const CASOS = `sentadilla sentadilla_smith prensa
sentadilla sentadilla_frontal prensa
gemelos_de_pie gemelos_smith gemelos_sentado
triceps_cuerda_sobre_cabeza triceps_mancuerna_sobre_cabeza triceps_polea
curl_femoral_tumbado curl_femoral_de_pie curl_femoral_sentado
press_banca_barra press_banca_mancuernas press_inclinado_barra
press_banca_barra press_banca_smith aperturas_mancuernas
press_banca_barra flexiones_con_peso aperturas_mancuernas
remo_barra remo_mancuernas_dos remo_pecho_apoyado
peso_muerto_rumano rumano_mancuernas peso_muerto
hip_thrust puente_gluteo_barra sentadilla
lateral_mancuernas lateral_polea press_hombro_mancuernas
jalon_pecho dominadas remo_polea_baja
curl_barra curl_mancuernas curl_martillo
fondos_paralelas fondos_barra_recta fondos_banco
crunch crunch_polea elevacion_piernas`.split('\n').map(x => x.split(' '));
for (const [a, b, c] of CASOS) assert.ok(par(a, b) > par(a, c), `${a}: ${b} (${par(a, b)}) debe parecerse más que ${c} (${par(a, c)})`);
// Los pesos son criterio nuestro: la Smith tiene que ganarle a la prensa con cualquier peso razonable (de la mitad a 3 veces)
let azar = 7; const rnd = () => (azar = azar * 16807 % 2147483647) / 2147483647, firme = CASOS.map(() => 0), VECES = 2000;
for (let i = 0; i < VECES; i++) { const w = Object.fromEntries(Object.keys(P.PESO).map(k => [k, 0.5 + 2.5 * rnd()])); CASOS.forEach(([a, b, c], j) => { firme[j] += par(a, b, w) > par(a, c, w); }); }
assert.equal(firme[0], VECES, 'la Smith sobre la prensa no depende de los pesos');
const ids = Object.keys(EX);
for (const a of ids) for (const b of ids) { const x = P.parecido(EX[a], EX[b]); assert.ok(Number.isInteger(x) && x >= 0 && x <= 100 && (x === 100) === (a === b), `${a} y ${b}: ${x}`); assert.ok(Math.abs(P.exacto(EX[a], EX[b]) - P.exacto(EX[b], EX[a])) < 1e-9, `${a} y ${b}: igual en los dos sentidos`); }
// El parecido no dice cuánto se puede cargar: con un ejercicio que lleva peso, una banda o el cuerpo solo van después de todos los
// que también lo llevan (Francois 2026-12-29: el jalón con banda salía antes que las dominadas)
for (const a of ids) { const xs = P.reemplazos(EX, a, [EX[a].g]).filter(x => x.par >= P.BUENO && !x.pu), i = xs.findIndex(x => P.cuestaSubir(EX[a], EX[x.id])); assert.ok(i < 0 || xs.slice(i).every(x => P.cuestaSubir(EX[a], EX[x.id])), `${a}: uno con banda o sin peso quedó antes que uno que se carga`); }
{ const xs = P.reemplazos(EX, 'jalon_pecho', ['tiron_vertical']).map(x => x.id); assert.ok(xs.indexOf('dominadas') < xs.indexOf('jalon_banda') && xs.indexOf('dominadas_asistidas') < xs.indexOf('jalon_banda')); }
assert.ok(['dominadas', 'dominadas_asistidas', 'fondos_paralelas', 'flexiones_con_peso', 'sentadilla_goblet'].every(i => P.seCarga(EX[i])) && !['jalon_banda', 'flexiones', 'sentadilla_peso_corporal', 'remo_trx'].some(i => P.seCarga(EX[i])));
// Ningún plan de la app puede traer un reemplazo que no sea bueno ni en otro orden que del más al menos parecido
const revisar = (alts, donde) => { const [a, ...r] = alts, xs = r.map(x => par(a, x)), or = r.map((x, i) => 200 * P.grupo(EX[a], EX[x]) - xs[i]); assert.ok(or.every((x, i) => !i || x >= or[i - 1] - 1e-9), `${donde}: ${alts} no van del más al menos parecido`); assert.ok(xs.every(x => x >= P.BUENO) || !P.guardar(EX, a, [EX[a].g]).length, `${donde}: ${alts} trae uno poco parecido`); };
for (const plan of window.CATALOGO.BASE) for (const r of plan.rutinas) for (const d of r.slots) revisar(d.alts, `rutina base ${plan.n}`);
for (const [, l] of leer('app/datos-demo.js').matchAll(/ sl\('.*\['([^\]]*)'\]\)/g)) revisar(l.split("', '"), 'datos de ejemplo');
for (const dias of [2, 3, 4, 5, 6]) for (const objetivo of OBJETIVOS) for (const r of armar({ dias, minutos: 75, objetivo, foco: [] }, cat).rutinas) for (const d of r.slots) revisar(d.alts, `armada ${dias} días, ${objetivo}`);
console.log(`Parecido: ${CASOS.length} casos de estudios bien ordenados. Con pesos al azar se mantienen: ${firme.map(x => Math.round(100 * x / VECES)).join(', ')} %.`);
