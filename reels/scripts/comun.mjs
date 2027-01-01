import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const AQUI = join(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = join(AQUI, '..');
export const { REELS } = await import('../src/reels/index.ts');

export const ficha = (clave) => {
  const ruta = join(REPO, 'ciencia/fichas', `${clave}.json`);
  return existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8')) : null;
};
export const ejerciciosDe = (r) => new Set(r.escenas.flatMap((e) => [e.ejercicio, ...(e.barras ?? []).map((b) => b.ejercicio)]).filter(Boolean));
export const fuentesDe = (r) => [...new Set(r.escenas.map((e) => e.fuente).filter(Boolean))];

/** Los reels que se pidieron por su id; sin ninguno, todos. */
export const elegidos = () => {
  const ids = process.argv.slice(2);
  const malos = ids.filter((id) => !REELS.some((r) => r.id === id));
  if (malos.length) {
    console.error(`No existe: ${malos.join(', ')}. Hay: ${REELS.map((r) => r.id).join(', ')}`);
    process.exit(1);
  }
  return ids.length ? REELS.filter((r) => ids.includes(r.id)) : REELS;
};

/** Corre Remotion y falla si falla. */
export const remotion = (...args) => new Promise((ok) => {
  const p = spawn('npx', ['remotion', ...args, '--log=error'], { cwd: AQUI, stdio: 'inherit' });
  p.on('exit', (codigo) => {
    if (codigo) process.exit(codigo);
    if (args[0] !== 'bundle') console.log(`Listo: reels/${args[3]}`);
    ok();
  });
});
