import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, AnimatedImage, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CITAS } from '../citas.ts';
import { ALTO, ANCHO, COLOR, LETRA, T, ZONA } from '../marca.ts';

const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);

/** De 0 a 1 entre dos momentos de la escena, en segundos. */
export const useAvance = (desde: number, dura: number) => {
  const { fps } = useVideoConfig();
  return interpolate(useCurrentFrame(), [desde * fps, (desde + dura) * fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SUAVE });
};

/** Lo que trae adentro sube un poco y aparece. */
export const Entra = ({ a = 0, children, style }: { a?: number; children: ReactNode; style?: CSSProperties }) => {
  const k = useAvance(a, 0.6);
  return <div style={{ opacity: k, translate: `0 ${(1 - k) * 44}px`, ...style }}>{children}</div>;
};

/** La madera de la app, que se acerca muy lento durante todo el reel. */
export const Fondo = () => {
  const { durationInFrames } = useVideoConfig();
  const k = interpolate(useCurrentFrame(), [0, durationInFrames], [1.04, 1.16]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#161514' }}>
      <Img src={staticFile('fondo.webp')} style={{ width: ANCHO, height: ALTO, objectFit: 'cover', scale: k }} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgba(0,0,0,.3), rgba(0,0,0,.12) 45%, rgba(0,0,0,.4))' }} />
    </AbsoluteFill>
  );
};

/** La zona que Instagram no tapa. Todo texto va adentro. */
export const Zona = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{
    position: 'absolute', left: ZONA.lado, right: ZONA.lado, top: ZONA.arriba, bottom: ZONA.abajo,
    display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 56,
    fontFamily: LETRA, color: COLOR.tinta, ...style,
  }}>{children}</div>
);

/** Vidrio translúcido, sin color propio. */
export const Vidrio = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{
    background: COLOR.vidrio, border: `2px solid ${COLOR.lineaVidrio}`, borderRadius: 48, backdropFilter: 'blur(28px)',
    boxShadow: 'inset 0 2px 0 rgba(255,255,255,.1), 0 30px 80px rgba(0,0,0,.28)', ...style,
  }}>{children}</div>
);

/** Texto donde *esto* va en color madera. */
export const Rico = ({ children }: { children: string }) => (
  <>{children.split('*').map((t, i) => (i % 2 ? <span key={i} style={{ color: COLOR.madera }}>{t}</span> : t))}</>
);

export const Titulo = ({ children, size = T.titulo }: { children: string; size?: number }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-.02em', textWrap: 'balance' }}><Rico>{children}</Rico></div>
);

/** El logo viene en dos capas: las letras blancas y lo de madera. */
export const Logo = ({ ancho }: { ancho: number }) => (
  <div style={{ position: 'relative', width: ancho, aspectRatio: '988 / 240' }}>
    {['logo-letras.png', 'logo-madera.webp'].map((f) => <Img key={f} src={staticFile(f)} style={{ position: 'absolute', inset: 0, width: '100%' }} />)}
  </div>
);

/** El ejercicio, de app/mov/: en movimiento o quieto. Siempre sobre su fondo casi negro, nunca directo sobre la madera: el muñeco se confunde (Francois, 2026-12-30). */
export const Muneco = ({ id, ancho = ANCHO - 2 * ZONA.lado, quieto = false }: { id: string; ancho?: number; quieto?: boolean }) => {
  const alto = Math.round(ancho / 1.5);
  return (
    <div style={{ width: ancho, height: alto, flexShrink: 0, borderRadius: ancho > 400 ? 48 : 24, overflow: 'hidden', background: COLOR.fotoFondo }}>
      {quieto
        ? <Img src={staticFile(`mov/${id}.webp`)} style={{ width: ancho, height: alto, display: 'block' }} />
        : <AnimatedImage src={staticFile(`mov/${id}.avif`)} width={ancho} height={alto} fit="contain" style={{ display: 'block' }} />}
    </div>
  );
};

/** De dónde sale lo que se afirma. Va en toda escena con un dato. */
export const Fuente = ({ clave, a = 0.5 }: { clave: string; a?: number }) => (
  <Entra a={a} style={{ fontSize: T.nota, color: COLOR.suave, fontWeight: 500 }}>Fuente: {CITAS[clave]}</Entra>
);
