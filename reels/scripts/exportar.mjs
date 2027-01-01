// Deja en out/<id>/ todo lo que se sube: el video, la portada y el texto con sus fuentes.
//   npm run exportar -- <id>     uno (sin id, todos)
import './preparar.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AQUI, elegidos, ficha, fuentesDe, remotion } from './comun.mjs';
import { CITAS } from '../src/citas.ts';

const reels = elegidos();
await remotion('bundle', 'src/index.ts', '--out-dir', 'out/pagina');
for (const r of reels) {
  const carpeta = `out/${r.id}`;
  mkdirSync(join(AQUI, carpeta), { recursive: true });
  const fuentes = fuentesDe(r).map((c) => `${CITAS[c]}. ${ficha(c).titulo}. ${ficha(c).url}`);
  writeFileSync(join(AQUI, carpeta, 'texto.txt'), `${r.descripcion}\n\nFuente${fuentes.length > 1 ? 's' : ''}:\n${fuentes.join('\n')}\n\n${r.etiquetas.map((t) => `#${t}`).join(' ')}\n`);
  await remotion('still', 'out/pagina', `${r.id}-portada`, `${carpeta}/portada.png`);
  await remotion('render', 'out/pagina', r.id, `${carpeta}/${r.id}.mp4`);
}
