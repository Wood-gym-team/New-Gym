// Copia a public/ lo que usan los reels. Los originales siguen en app/: nada se duplica en el repo.
import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { AQUI, ejerciciosDe, REELS, REPO } from './comun.mjs';

const pub = join(AQUI, 'public');
rmSync(pub, { recursive: true, force: true });
mkdirSync(join(pub, 'mov'), { recursive: true });
const copia = (de, a) => copyFileSync(join(REPO, de), join(pub, a));

copia('app/fuentes/google-sans.woff2', 'google-sans.woff2');
copia('app/fondos/tronco-wood.webp', 'fondo.webp');
copia('app/iconos/logo-wood.png', 'logo-letras.png');
copia('app/iconos/logo-madera.webp', 'logo-madera.webp');
for (const id of new Set(REELS.flatMap((r) => [...ejerciciosDe(r)]))) for (const t of ['avif', 'webp']) copia(`app/mov/${id}.${t}`, `mov/${id}.${t}`);
cpSync(join(AQUI, 'figuras'), pub, { recursive: true }); // los muñecos sueltos, por reel
// los cuadros y la voz de los reels en 3D: pesan mucho y no van al repo (LEEME.md)
if (existsSync(join(AQUI, 'cuadros'))) cpSync(join(AQUI, 'cuadros'), join(pub, 'cuadros'), { recursive: true });
console.log('Listo: public/');
