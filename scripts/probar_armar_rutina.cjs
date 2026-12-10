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
        assert.ok(alts.every(id => EX[id].pat === principal.pat && EX[id].p[0] === principal.p[0]));
      }
      assert.ok(duracion <= minutos, JSON.stringify({ dias, minutos, objetivo, foco, duracion }));
    }
  }
}
console.log('Armador: caso Brazos y %d combinaciones dentro del tiempo estimado.', combinaciones);
