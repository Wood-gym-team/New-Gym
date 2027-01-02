import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { LETRA, ZONA } from '../marca.ts';

/** Una palabra y los segundos en que la voz la dice. */
export type Palabra = { t: string; de: number; a: number };

const NARANJO = '#F39D4A'; // el miel de Tronco suave: se lee sobre el fondo casi negro y no se confunde con el muñeco

/** Tiempos de prueba cuando todavía no hay voz: cada palabra dura según su largo. Con la voz, salen del audio. */
export const aOjo = (frases: string[], desde = 0): Palabra[][] => {
  let s = desde;
  return frases.map((f) => {
    const ps = f.split(' ').map((t) => { const de = s; s += 0.16 + t.length * 0.042; return { t, de, a: s }; });
    s += /[.,:]$/.test(f) ? 0.22 : 0;
    return ps;
  });
};

/** Letras que siguen a la voz (Francois, 2027-01-02): una frase corta a la vez y un recuadro en la palabra que suena. */
export const Letras = ({ frases, size = 82, abajo = ZONA.abajo + 20 }: { frases: Palabra[][]; size?: number; abajo?: number }) => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps;
  const n = frases.findLastIndex((f) => s >= f[0].de);
  if (n < 0) return null;
  const f = frases[n];
  const k = interpolate(s, [f[0].de, f[0].de + 0.14], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const suena = f.findLastIndex((p) => s >= p.de);
  return (
    <div style={{
      position: 'absolute', left: ZONA.lado, right: ZONA.lado, bottom: abajo, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 2px',
      fontFamily: LETRA, fontWeight: 700, fontSize: size, lineHeight: 1.25, letterSpacing: '-.01em', opacity: k, scale: 0.94 + 0.06 * k,
    }}>
      {f.map((p, i) => {
        const va = i === suena && s < p.a + 0.25;
        const salta = va ? interpolate(s, [p.de, p.de + 0.1], [0.9, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) }) : 1;
        return (
          <span key={i} style={{
            padding: '2px 16px', borderRadius: 20, scale: salta, background: va ? NARANJO : 'transparent', color: va ? '#1B120A' : '#FFFFFF',
            textShadow: va ? 'none' : '0 4px 14px rgba(0,0,0,.85), 0 0 4px rgba(0,0,0,.9)',
          }}>{p.t}</span>
        );
      })}
    </div>
  );
};
