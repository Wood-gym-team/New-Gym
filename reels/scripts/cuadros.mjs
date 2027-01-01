// Una sola imagen por reel con la portada y cada escena, para revisarlo sin exportar el video.
//   npm run cuadros              todos los reels
//   npm run cuadros -- <id>      uno
// Lo rayado es lo que tapa Instagram: ahí no puede haber texto.
import './preparar.mjs';
import { elegidos, remotion } from './comun.mjs';

await remotion('bundle', 'src/index.ts', '--out-dir', 'out/pagina'); // una vez, para todos
await Promise.all(elegidos().map((r) => remotion('still', 'out/pagina', `${r.id}-revision`, `out/${r.id}-revision.png`)));
