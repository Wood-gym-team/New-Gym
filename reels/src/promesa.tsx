// Las escenas del reel de la promesa de Año Nuevo. Por ahora son cuadros fijos, para aprobar el diseño antes de animar.
// Un escenario casi negro, el muñeco grande y un solo objeto con luz por escena. Los muñecos salen de herramientas/muneco-3d/figuras.py
import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { LETRA } from './marca.ts';
import { Logo } from './piezas/basicas.tsx';

const MIEL = '#F39D4A';
const CREMA = '#FFF1DF';
const NOCHE = '#0B0A09';
const PASTILLA = 'linear-gradient(180deg, #FFBE7A, #F39D4A 55%, #D97B26)';
const BRILLO = `0 0 14px rgba(255,170,90,.9), 0 0 60px rgba(243,140,50,.65), 0 0 150px rgba(243,120,40,.45)`;

const Caja = ({ x, y, an, al, s, children }: { x: number; y: number; an?: number; al?: number; s?: CSSProperties; children?: ReactNode }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: an, height: al, ...s }}>{children}</div>
);

/** Un muñeco: x es su centro; pies, dónde pisa. */
const Fig = ({ n, x, pies, al, s, sombra = true }: { n: string; x: number; pies: number; al: number; s?: CSSProperties; sombra?: boolean }) => (
  <>
    {sombra && <Caja x={x - al * 0.26} y={pies - al * 0.045} an={al * 0.52} al={al * 0.075} s={{ borderRadius: '50%', background: 'rgba(0,0,0,.85)', filter: 'blur(16px)' }} />}
    <Img src={staticFile(`promesa/${n}.webp`)} style={{ position: 'absolute', left: x, top: pies - al, height: al, translate: '-50% 0', maxWidth: 'none', ...s }} />
  </>
);

const Texto = ({ x = 540, y, size, children, s }: { x?: number; y: number; size: number; children: ReactNode; s?: CSSProperties }) => (
  <div style={{ position: 'absolute', left: x, top: y, translate: '-50% 0', fontFamily: LETRA, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: '-.04em', color: CREMA, whiteSpace: 'nowrap', ...s }}>{children}</div>
);

/** Lo que va diciendo la voz. La palabra entre asteriscos es la que suena. */
const Voz = ({ t, y = 1345 }: { t: string; y?: number }) => (
  <div style={{ position: 'absolute', left: 90, right: 90, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 0', fontFamily: LETRA, fontWeight: 700, fontSize: 80, lineHeight: 1.22, letterSpacing: '-.015em' }}>
    {t.split(' ').map((p, i) => {
      const va = p.startsWith('*');
      return <span key={i} style={{ padding: '0 13px 4px', borderRadius: 22, background: va ? MIEL : undefined, color: va ? '#1B120A' : '#fff', rotate: va ? '-2deg' : undefined, textShadow: va ? undefined : '0 4px 16px rgba(0,0,0,.95), 0 0 5px rgba(0,0,0,.9)' }}>{p.replaceAll('*', '')}</span>;
    })}
  </div>
);

const Escenario = ({ luz = '50% 40%', fuerza = 1, paso, children }: { luz?: string; fuerza?: number; paso?: number; children: ReactNode }) => (
  <AbsoluteFill style={{ background: NOCHE, overflow: 'hidden' }}>
    <Img src={staticFile('fondo.webp')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 46% at ${luz}, rgba(190,98,34,${0.5 * fuerza}), rgba(90,44,16,${0.26 * fuerza}) 48%, transparent 78%)` }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 62%, rgba(8,7,6,.55) 76%, #080706 96%)' }} />
    {children}
    {paso && (
      <div style={{ position: 'absolute', left: 108, right: 108, top: 272, display: 'flex', gap: 14 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.18)', overflow: 'hidden' }}>
            <div style={{ width: i < paso ? '100%' : i === paso ? '55%' : 0, height: '100%', background: MIEL, borderRadius: 6 }} />
          </div>
        ))}
      </div>
    )}
  </AbsoluteFill>
);

/** El paso en que va: número y nombre, arriba. */
const Paso = ({ n, t }: { n: number; t: string }) => (
  <div style={{ position: 'absolute', left: 108, top: 308, display: 'flex', alignItems: 'center', gap: 22, fontFamily: LETRA, fontWeight: 700, color: '#fff', fontSize: 64, letterSpacing: '-.03em', lineHeight: 1.1 }}>
    <span style={{ width: 88, height: 88, borderRadius: 28, background: PASTILLA, color: '#1B120A', display: 'grid', placeItems: 'center', fontSize: 66 }}>{n}</span>{t}
  </div>
);

const Promesa = () => (
  <Escenario luz="62% 42%" fuerza={1.1}>
    <Texto y={232} size={400} s={{ color: CREMA, textShadow: BRILLO, letterSpacing: '-.05em' }}>2027</Texto>
    <Caja x={425} y={618} an={555} al={750} s={{ borderRadius: 44, background: 'radial-gradient(ellipse at 50% 35%, #4A2710, #150D08 75%)', border: `9px solid ${CREMA}`, boxShadow: `${BRILLO}, inset 0 0 70px rgba(0,0,0,.7)`, overflow: 'hidden' }}>
      <Fig n="prime" x={269} pies={975} al={925} sombra={false} />
      <Caja x={-120} y={-100} an={110} al={1200} s={{ background: 'rgba(255,255,255,.07)', rotate: '24deg', translate: '180px 0' }} />
      <Caja x={60} y={-100} an={36} al={1200} s={{ background: 'rgba(255,255,255,.06)', rotate: '24deg', translate: '180px 0' }} />
    </Caja>
    <Caja x={0} y={1290} an={1080} al={630} s={{ background: 'linear-gradient(180deg, transparent, #080706 30%)', opacity: 0.6 }} />
    <Fig n="flaco" x={265} pies={1395} al={800} />
    <Voz t="¡llego a mi *prime!*" y={1395} />
  </Escenario>
);

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const Dias = () => (
  <Escenario luz="50% 48%" paso={1}>
    <Paso n={1} t="Tus días" />
    {DIAS.map((d, i) => {
      const si = i % 2 === 0 && i < 5;
      const y = si ? 1020 : 1115;
      return (
        <Caja key={i} x={38 + i * 145} y={y} an={134} al={900} s={{ borderRadius: 34, background: si ? PASTILLA : 'linear-gradient(180deg, #35302B, #1B1815 40%)', boxShadow: si ? '0 0 70px rgba(243,140,50,.55), inset 0 6px 0 rgba(255,255,255,.45)' : 'inset 0 4px 0 rgba(255,255,255,.14)', textAlign: 'center', paddingTop: 30, fontFamily: LETRA, fontWeight: 700, fontSize: 84, lineHeight: 1, color: si ? '#1B120A' : 'rgba(255,255,255,.45)' }}>{d}</Caja>
      );
    })}
    <Caja x={0} y={1110} an={1080} al={810} s={{ background: 'linear-gradient(180deg, transparent, #080706 36%)' }} />
    <Fig n="salto" x={150} pies={990} al={520} sombra={false} s={{ opacity: 0.16, filter: 'blur(5px)' }} />
    <Fig n="salto" x={265} pies={965} al={545} sombra={false} s={{ opacity: 0.3, filter: 'blur(3px)' }} />
    <Fig n="salto" x={430} pies={990} al={590} sombra={false} />
    <Texto x={810} y={470} size={330} s={{ textShadow: BRILLO }}>3</Texto>
    <Texto x={810} y={790} size={74} s={{ letterSpacing: '-.02em' }}>días</Texto>
    <Voz t="Sé *realista*" y={1395} />
  </Escenario>
);

const Descanso = () => {
  const R = 400;
  const C = 2 * Math.PI * R;
  return (
    <Escenario luz="50% 46%" paso={2}>
      <Paso n={2} t="Tu descanso" />
      <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ position: 'absolute', left: 0, top: 400, overflow: 'visible' }}>
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD09A" /><stop offset="1" stopColor="#E8802A" /></linearGradient></defs>
        <circle cx={540} cy={470} r={R} fill="rgba(0,0,0,.34)" stroke="rgba(255,255,255,.13)" strokeWidth={40} />
        <circle cx={540} cy={470} r={R} fill="none" stroke="url(#g)" strokeWidth={40} strokeLinecap="round" strokeDasharray={`${C * 0.7} ${C}`} transform="rotate(-90 540 470)" style={{ filter: 'drop-shadow(0 0 26px rgba(243,140,50,.8))' }} />
        {Array.from({ length: 48 }, (_, i) => <line key={i} x1={540} x2={540} y1={470 - R + 38} y2={470 - R + (i % 12 ? 54 : 76)} stroke={i / 48 < 0.7 ? '#FFD09A' : 'rgba(255,255,255,.35)'} strokeWidth={i % 12 ? 5 : 9} strokeLinecap="round" transform={`rotate(${i * 7.5} 540 470)`} />)}
      </svg>
      <Fig n="pierna" x={540} pies={1330} al={890} />
      <Texto x={800} y={480} size={178} s={{ textShadow: '0 0 50px #000, 0 8px 30px #000' }}>48 h</Texto>
      <Voz t="48 horas de *descanso*" y={1385} />
    </Escenario>
  );
};

const Progreso = () => (
  <Escenario luz="74% 36%" fuerza={1.1} paso={3}>
    <Paso n={3} t="Progresa" />
    {[{ n: 'mes1', y: 1190 }, { n: 'mes2', y: 1090 }, { n: 'mes3', y: 990 }].map(({ n, y }, i) => (
      <Caja key={n} x={i * 360} y={y} an={360} al={1000} s={{ borderRadius: '30px 30px 0 0', background: i === 2 ? PASTILLA : `linear-gradient(180deg, ${i ? '#6B3D1A' : '#3A2617'}, #17100B 45%)`, boxShadow: i === 2 ? '0 0 90px rgba(243,140,50,.5), inset 0 6px 0 rgba(255,255,255,.45)' : 'inset 0 4px 0 rgba(255,255,255,.16)', textAlign: 'center', paddingTop: 44, fontFamily: LETRA, fontWeight: 700, fontSize: 58, letterSpacing: '-.02em', color: i === 2 ? '#1B120A' : 'rgba(255,255,255,.75)' }}>Mes {i + 1}</Caja>
    ))}
    <Caja x={0} y={1130} an={1080} al={790} s={{ background: 'linear-gradient(180deg, transparent, #080706 36%)' }} />
    <Fig n="mes1" x={185} pies={1210} al={440} s={{ filter: 'brightness(.62)' }} />
    <Fig n="mes2" x={530} pies={1110} al={480} s={{ filter: 'brightness(.8)' }} />
    <Fig n="mes3" x={846} pies={1012} al={560} />
    <Texto x={290} y={480} size={140} s={{ textShadow: BRILLO, rotate: '-6deg' }}>+1 rep</Texto>
    <Voz t="una repetición *más*" y={1395} />
  </Escenario>
);

const Descarga = () => (
  <Escenario luz="50% 42%" fuerza={0.8} paso={4}>
    <Paso n={4} t="Descarga" />
    <Caja x={400} y={415} an={280} al={60} s={{ borderRadius: '26px 26px 0 0', background: '#4A4540' }} />
    <Caja x={205} y={465} an={670} al={850} s={{ borderRadius: 90, border: '16px solid #4A4540', background: 'rgba(10,8,7,.75)', boxShadow: 'inset 0 0 90px rgba(0,0,0,.8)' }}>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: 30, right: 30, bottom: 30 + i * 194, height: 172, borderRadius: 42, background: i < 2 ? PASTILLA : 'rgba(255,255,255,.05)', boxShadow: i < 2 ? '0 0 60px rgba(243,140,50,.5)' : undefined, opacity: i === 1 ? 0.75 : 1 }} />)}
    </Caja>
    <Caja x={0} y={1180} an={1080} al={740} s={{ background: 'linear-gradient(180deg, transparent, #080706 40%)' }} />
    <Fig n="cansado" x={520} pies={1345} al={720} />
    <svg viewBox="0 0 24 24" width={190} height={190} style={{ position: 'absolute', left: 560, top: 490, filter: 'drop-shadow(0 0 30px rgba(243,140,50,.9))' }}><path d="M13.5 1.5 4 13.5h6.5L9 22.5 19.5 10H13z" fill={CREMA} /></svg>
    <Voz t="Eso se llama *descarga*" y={1395} />
  </Escenario>
);

const Cierre = () => (
  <Escenario luz="50% 42%" fuerza={1.25}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2 + 0.12; const r0 = i % 2 ? 120 : 90; const r1 = i % 2 ? 200 : Math.sin(a) < -0.6 ? 290 : 380; return <line key={i} x1={556 + Math.cos(a) * r0} y1={718 + Math.sin(a) * r0} x2={556 + Math.cos(a) * r1} y2={718 + Math.sin(a) * r1} stroke={i % 3 ? MIEL : CREMA} strokeWidth={i % 2 ? 9 : 13} strokeLinecap="round" opacity={0.85} />; })}
    </svg>
    <Caja x={396} y={558} an={320} al={320} s={{ borderRadius: '50%', background: 'radial-gradient(circle, #FFF6EA, rgba(255,190,120,.75) 28%, transparent 68%)' }} />
    <Fig n="puno_flaco" x={312} pies={1330} al={860} />
    <Fig n="puno_prime" x={790} pies={1330} al={880} />
    <Caja x={290} y={275}><Logo ancho={500} /></Caja>
    <Voz t="Envíaselo a ese *amigo*" y={1395} />
  </Escenario>
);

export const CUADROS = { promesa: Promesa, dias: Dias, descanso: Descanso, progreso: Progreso, descarga: Descarga, cierre: Cierre };
