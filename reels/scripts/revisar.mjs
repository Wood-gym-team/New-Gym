// Revisa los reels antes de exportar: fuentes, ejercicios, largo de los textos y si alcanzan a leerse.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ejerciciosDe, ficha, fuentesDe, REELS, REPO } from './comun.mjs';
import { CITAS } from '../src/citas.ts';

// Criterio propio, no ciencia: cuántos caracteres por segundo se leen cómodo, y cuánto cabe a este tamaño de letra.
const LETRAS_SEG = 17;
const LARGO = { gancho: 48, titulo: 44, texto: 90, punto: 60, idea: 60, nota: 60, tramo: 50, nombre: 16 };
const SEG_TOTAL = [10, 45];

const limpio = (t) => t.replaceAll('*', '');
let fallas = 0;
const ids = new Set();

for (const r of REELS) {
  const mal = (t) => { fallas++; console.log(`   FALLA · ${r.id}: ${t}`); };
  const largo = (t, max, que) => { if (t && limpio(t).length > max) mal(`${que} tiene ${limpio(t).length} letras y caben ${max}: «${limpio(t)}»`); };

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)) mal('el id va en minúsculas, sin tildes y con guiones');
  if (ids.has(r.id)) mal('hay otro reel con ese id');
  ids.add(r.id);
  if (r.escenas[0].tipo !== 'gancho') mal('la primera escena tiene que ser el gancho');
  if (r.escenas.at(-1).tipo !== 'cierre') mal('la última escena tiene que ser el cierre');
  if (!fuentesDe(r).length) mal('no tiene ninguna fuente');
  largo(r.portada, LARGO.gancho, 'la portada');

  const dura = r.escenas.reduce((s, e) => s + e.seg, 0);
  if (dura < SEG_TOTAL[0] || dura > SEG_TOTAL[1]) mal(`dura ${dura} s; va entre ${SEG_TOTAL.join(' y ')}`);

  for (const id of ejerciciosDe(r)) if (!existsSync(join(REPO, `app/mov/${id}.avif`))) mal(`no existe la animación «${id}» en app/mov/`);
  for (const clave of fuentesDe(r)) {
    const f = ficha(clave);
    if (!f) { mal(`no hay ficha «${clave}» en ciencia/fichas/`); continue; }
    if (!['texto', 'pagina'].includes(f.lectura)) mal(`«${clave}» no se leyó en el original (lectura: ${f.lectura}). Léela y corrige su ficha antes de publicar`);
    if (!CITAS[clave]) mal(`falta cómo se nombra «${clave}» en src/citas.ts`);
  }

  r.escenas.forEach((e, i) => {
    const q = `escena ${i + 1} (${e.tipo})`;
    if (!['gancho', 'cierre'].includes(e.tipo) && !e.fuente) mal(`${q}: falta la fuente`);
    largo(e.titulo, LARGO.titulo, `${q}: el título`);
    largo(e.texto, e.tipo === 'gancho' ? LARGO.gancho : e.tipo === 'dato' ? LARGO.titulo : LARGO.texto, `${q}: el texto`);
    largo(e.idea, LARGO.idea, `${q}: la idea`);
    largo(e.nota, LARGO.nota, `${q}: la nota`);
    for (const p of e.puntos ?? []) largo(p, LARGO.punto, `${q}: un punto`);
    for (const t of e.tramos ?? []) largo(t.texto, LARGO.tramo, `${q}: un tramo`);
    for (const b of e.barras ?? []) largo(b.nombre, LARGO.nombre, `${q}: un nombre`);
    if (e.tramos && (e.tramos[0].desde !== 0 || e.tramos.some((t, k) => k && t.desde <= e.tramos[k - 1].desde))) mal(`${q}: los tramos parten en 0 y van en orden`);
    const n = e.barras?.length ?? e.puntos?.length;
    if (n && (n < 2 || n > 3)) mal(`${q}: lleva 2 o 3 elementos, no ${n}`);

    const letras = [e.titulo, e.texto, e.idea, e.nota, ...(e.puntos ?? []), ...(e.tramos ?? []).map((t) => t.texto), ...(e.barras ?? []).map((b) => b.nombre)].filter(Boolean).map(limpio).join(' ').length;
    const pide = letras / LETRAS_SEG + 0.6; // lo que tarda en entrar
    if (e.seg < pide) mal(`${q}: dura ${e.seg} s y leerla toma unos ${pide.toFixed(1)}`);
    // En el reloj cada tramo sale solo, mientras el cronómetro lo recorre.
    (e.tramos ?? []).forEach((t, k) => {
      const corre = ((e.tramos[k + 1]?.desde ?? e.hasta) - t.desde) / e.hasta * (e.seg - 1.7);
      const ve = corre + (k === 0 ? 0.5 : 0) + (k === e.tramos.length - 1 ? 1.2 : 0);
      if (ve < limpio(t.texto).length / LETRAS_SEG) mal(`${q}: «${limpio(t.texto)}» se ve ${ve.toFixed(1)} s y no alcanza a leerse`);
    });
  });
}
console.log(fallas ? `${fallas} FALLA(S)` : `${REELS.length} reels: TODO OK`);
process.exit(fallas ? 1 : 0);
