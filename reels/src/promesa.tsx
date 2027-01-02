// Las escenas del reel de la promesa de Año Nuevo. Por ahora son cuadros fijos, para aprobar el diseño antes de animar.
// Dos lugares nada más: el fondo Wood y un gimnasio con vista a un jardín. Los muñecos, ilustrados, y el gimnasio salen de herramientas/muneco-3d/escenas.py
import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { LETRA } from './marca.ts';
import { Logo } from './piezas/basicas.tsx';

export const MIEL = '#F39D4A';
export const CREMA = '#FFF1DF';
export const NOCHE = '#0B0A09';
export const PASTILLA = 'linear-gradient(180deg, #FFBE7A, #F39D4A 55%, #D97B26)';
export const BRILLO = `0 0 14px rgba(255,170,90,.9), 0 0 60px rgba(243,140,50,.65), 0 0 150px rgba(243,120,40,.45)`;
/** Lo mismo sobre el gimnasio: con sombra detrás, para que se lea contra el ventanal. */
export const SOBRE = '0 4px 10px rgba(0,0,0,.85), 0 0 34px rgba(0,0,0,.9), 0 0 80px rgba(0,0,0,.8)';

export const Caja = ({ x, y, an, al, s, children }: { x: number; y: number; an?: number; al?: number; s?: CSSProperties; children?: ReactNode }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: an, height: al, ...s }}>{children}</div>
);

/** Una capa del tamaño de la pantalla: el muñeco ya viene en su lugar, sin fondo. */
const Capa = ({ n, s }: { n: string; s?: CSSProperties }) => <Img src={staticFile(`promesa/${n}.webp`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...s }} />;

export const Texto = ({ x = 540, y, size, children, s }: { x?: number; y: number; size: number; children: ReactNode; s?: CSSProperties }) => (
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

const Escenario = ({ luz = '50% 40%', fuerza = 1, paso, gym, children }: { luz?: string; fuerza?: number; paso?: number; gym?: string; children: ReactNode }) => (
  <AbsoluteFill style={{ background: NOCHE, overflow: 'hidden' }}>
    {gym ? (
      <>
        <Capa n={`${gym}-fondo`} s={{ filter: 'blur(2px) brightness(1.45) saturate(1.1)', scale: '1.02' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,7,6,.6), transparent 28%)' }} />
      </>
    ) : (
      <>
        <Img src={staticFile('fondo.webp')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 46% at ${luz}, rgba(190,98,34,${0.5 * fuerza}), rgba(90,44,16,${0.26 * fuerza}) 48%, transparent 78%)` }} />
      </>
    )}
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
  <Escenario luz="40% 46%" fuerza={1.15}>
    <AbsoluteFill style={{ scale: '.88', transformOrigin: '50% 0', translate: '0 85px' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 0 26px rgba(243,140,50,.85)) drop-shadow(0 0 90px rgba(243,120,40,.4))' }}>
        <defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5A3116" /><stop offset=".55" stopColor="#24140B" /><stop offset="1" stopColor="#120B07" /></linearGradient></defs>
        <polygon points="672,1326 96,1413 77,411 677,426" fill="url(#v)" stroke={CREMA} strokeWidth={11} strokeLinejoin="round" />
        <polygon points="180,413 290,416 96,900 92,700" fill="rgba(255,255,255,.07)" /><polygon points="340,418 380,419 104,1130 102,1040" fill="rgba(255,255,255,.06)" />
      </svg>
      <Capa n="promesa-reflejo" />
      <Capa n="promesa" s={{ maskImage: 'linear-gradient(90deg, #000 84%, transparent)' }} />
    </AbsoluteFill>
    <Texto y={248} size={212} s={{ textShadow: BRILLO, letterSpacing: '-.03em' }}>2027</Texto>
    <Voz t="¡llego a mi *prime!*" y={1400} />
  </Escenario>
);

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const Dias = () => (
  <Escenario luz="66% 46%" paso={1}>
    <Paso n={1} t="Define tus días" />
    {DIAS.map((d, i) => {
      const si = i % 2 === 1;
      return (
        <Caja key={d} x={574} y={444 + i * 124} an={408} al={108} s={{ borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', background: si ? PASTILLA : 'rgba(255,255,255,.07)', boxShadow: si ? '0 0 60px rgba(243,140,50,.5), inset 0 4px 0 rgba(255,255,255,.45)' : 'inset 0 2px 0 rgba(255,255,255,.12)', fontFamily: LETRA, fontWeight: 700, fontSize: 56, letterSpacing: '-.02em', color: si ? '#1B120A' : 'rgba(255,255,255,.45)' }}>
          {d}
          {si && <svg viewBox="0 0 24 24" width={52} height={52}><path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="#1B120A" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </Caja>
      );
    })}
    <Capa n="dias" />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 64%, #080706 82%)' }} />
    <Voz t="Sé *realista*" y={1395} />
  </Escenario>
);

const Sentadilla = () => (
  <Escenario gym="sentadilla" paso={2}>
    <Capa n="sentadilla" />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,7,6,.55) 12%, transparent 32%, transparent 70%, #080706 92%)' }} />
    <Paso n={2} t="Cada músculo" />
    <div style={{ position: 'absolute', left: 108, top: 420, fontFamily: LETRA, fontWeight: 700, color: CREMA, fontSize: 150, lineHeight: 1, letterSpacing: '-.05em', textShadow: SOBRE }}>2×<span style={{ fontSize: 62, letterSpacing: '-.02em', marginLeft: 22 }}>por semana</span></div>
    <Voz t="dos veces por *semana*" y={1400} />
  </Escenario>
);

const Descanso = () => {
  const [R, X, Y] = [345, 395, 880];
  const C = 2 * Math.PI * R;
  return (
    <Escenario gym="descanso" paso={2}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD09A" /><stop offset="1" stopColor="#E8802A" /></linearGradient></defs>
        <circle cx={X} cy={Y} r={R} fill="rgba(0,0,0,.25)" stroke="rgba(255,255,255,.16)" strokeWidth={22} />
        <circle cx={X} cy={Y} r={R} fill="none" stroke="url(#g)" strokeWidth={22} strokeLinecap="round" strokeDasharray={`${C * 0.7} ${C}`} transform={`rotate(-90 ${X} ${Y})`} style={{ filter: 'drop-shadow(0 0 22px rgba(243,140,50,.9))' }} />
      </svg>
      <Capa n="descanso" />
      <Paso n={2} t="Y descansa" />
      <Texto x={838} y={800} size={165} s={{ textShadow: SOBRE }}>48 h</Texto>
      <Voz t="48 horas de *descanso*" y={1400} />
    </Escenario>
  );
};

const Progreso = () => (
  <Escenario gym="progreso" paso={3}>
    <Capa n="progreso" />
    <Paso n={3} t="Progresa" />
    {[['Mes 3', '50 kg'], ['Mes 2', '45 kg'], ['Mes 1', '40 kg']].map(([m, k], i) => (
      <Caja key={m} x={56} y={496 + i * 118} an={270 - i * 28} al={102} s={{ borderRadius: 28, background: i ? `rgba(20,14,10,${0.82 - i * 0.1})` : PASTILLA, boxShadow: i ? 'inset 0 2px 0 rgba(255,255,255,.14)' : '0 0 60px rgba(243,140,50,.55), inset 0 4px 0 rgba(255,255,255,.45)', color: i ? 'rgba(255,255,255,.8)' : '#1B120A', fontFamily: LETRA, fontWeight: 700, padding: '12px 24px', letterSpacing: '-.02em', lineHeight: 1.1 }}>
        <div style={{ fontSize: 28, opacity: 0.8 }}>{m}</div><div style={{ fontSize: 46 }}>{k}</div>
      </Caja>
    ))}
    <Texto x={810} y={640} size={130} s={{ textShadow: SOBRE }}>+5 kg</Texto>
    <Voz t="un poco más de *peso*" y={1400} />
  </Escenario>
);

const Descarga = () => (
  <Escenario luz="50% 46%" paso={4}>
    <Paso n={4} t="Descarga" />
    {[420, 500, 580, 660, 740, 330].map((h, i) => (
      <Caja key={i} x={70 + i * 160} y={1330 - h} an={140} al={h} s={{ borderRadius: 30, background: i === 5 ? PASTILLA : 'linear-gradient(180deg, rgba(243,157,74,.38), rgba(243,157,74,.06))', boxShadow: i === 5 ? '0 0 80px rgba(243,140,50,.6), inset 0 5px 0 rgba(255,255,255,.45)' : 'inset 0 3px 0 rgba(255,210,160,.3)', textAlign: 'center', paddingTop: 22, fontFamily: LETRA, fontWeight: 700, lineHeight: 1.1, color: i === 5 ? '#1B120A' : 'rgba(255,235,210,.8)', fontSize: 56 }}>{i === 2 || i === 3 ? '' : i + 1}</Caja>
    ))}
    <Texto x={270} y={470} size={54} s={{ letterSpacing: '-.02em', opacity: 0.8 }}>Tus semanas</Texto>
    <Capa n="descarga" />
    <Voz t="Eso se llama *descarga*" y={1400} />
  </Escenario>
);

const Camino = () => (
  <Escenario luz="74% 46%" fuerza={1.2}>
    {([['Hoy', 306, 535, 0.6], ['3 meses', 548, 505, 0.8], ['Tu prime', 846, 455, 1]] as const).map(([t, x, y, o], i) => <Texto key={t} x={x} y={y} size={i === 2 ? 84 : 54} s={{ letterSpacing: '-.02em', opacity: o, textShadow: i === 2 ? BRILLO : undefined }}>{t}</Texto>)}
    <Capa n="camino" />
    <Voz t="repite, con *paciencia*" y={1400} />
  </Escenario>
);

const Cierre = () => (
  <Escenario gym="cierre">
    <Caja x={357} y={600} an={320} al={320} s={{ borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,220,.95), rgba(255,180,100,.55) 26%, transparent 66%)' }} />
    <Capa n="cierre" />
    <Caja x={290} y={285}><Logo ancho={500} /></Caja>
    <Voz t="Envíaselo a ese *amigo*" y={1430} />
  </Escenario>
);

export const CUADROS = { promesa: Promesa, dias: Dias, sentadilla: Sentadilla, descanso: Descanso, progreso: Progreso, descarga: Descarga, camino: Camino, cierre: Cierre };
