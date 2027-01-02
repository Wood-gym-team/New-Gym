// El primer reel: la promesa de Año Nuevo. El personaje sale cuadro por cuadro de herramientas/muneco-3d/reel_promesa.py (carpeta cuadros/, ver LEEME.md).
// Los momentos están en segundos y siguen a la voz (promesa-voz.ts). Dos lugares: el gimnasio de madera con plantas y el fondo Wood.
import type { ReactNode } from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { LETRA } from './marca.ts';
import { Logo } from './piezas/basicas.tsx';
import type { Palabra } from './piezas/letras.tsx';
import { BRILLO, Caja, CREMA, MIEL, NOCHE, PASTILLA, SOBRE, Texto } from './promesa.tsx';
import { FRASES } from './promesa-voz.ts';
import { CAMINO } from './promesa-camino.ts';

export const FPS_P = 24; // los mismos del personaje
const lim = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const va = (x: number, a: number, b: number, de = 0, hasta = 1) => interpolate(x, [a, b], [de, hasta], { ...lim, easing: Easing.inOut(Easing.cubic) });
const salta = (x: number, a: number) => interpolate(x, [a, a + 0.28], [0, 1], { ...lim, easing: Easing.out(Easing.back(2.2)) });
const num = (i: number) => String(i).padStart(3, '0');

/** El personaje en un momento: `i` es el cuadro dibujado. */
const Fig = ({ n, i, children, x = 0, y = 0 }: { n: string; i: number; children?: ReactNode; x?: number; y?: number }) => (
  <><Img src={staticFile(`cuadros/${n}/${n}_${num(i)}.webp`)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, translate: `${x}px ${y}px` }} />{children}</>
);

/** El lugar. La cámara se acerca de a poco y al entrar da un golpe corto, para que cada corte se sienta. */
const Lugar = ({ gym, luz = '50% 40%', dura, zoom = 0.06, sube = 0, mueve = 0, children, sobre }: { gym?: string; luz?: string; dura: number; zoom?: number; sube?: number; mueve?: number; children: ReactNode; sobre?: ReactNode }) => {
  const s = useCurrentFrame() / FPS_P;
  const golpe = interpolate(s, [0, 0.3], [0.07, 0], { ...lim, easing: Easing.out(Easing.cubic) });
  const k = s / dura;
  return (
    <AbsoluteFill style={{ background: NOCHE, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: 1.04 + k * zoom * 0.55 + golpe, translate: `${mueve * k * 0.5}px ${sube}px` }}>
        {gym
          ? <Img src={staticFile(`cuadros/fondos/${gym}-fondo.webp`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'blur(2px) brightness(1.45) saturate(1.1)' }} />
          : <>
            <Img src={staticFile('fondo.webp')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} />
            <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 46% at ${luz}, rgba(190,98,34,.55), rgba(90,44,16,.28) 48%, transparent 78%)` }} />
          </>}
      </AbsoluteFill>
      {gym && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,7,6,.8), transparent 34%)' }} />}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 62%, rgba(8,7,6,.55) 76%, #080706 96%)' }} />
      <AbsoluteFill style={{ scale: 1.02 + k * zoom + golpe, translate: `${mueve * k}px ${sube}px`, transformOrigin: '50% 45%' }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 64%, rgba(8,7,6,.5) 74%, rgba(8,7,6,.94) 92%)' }} />
      {sobre}
    </AbsoluteFill>
  );
};

/** Arriba: en qué paso va, con una barra que avanza, y su nombre. `p` va de 0 a 1 dentro del paso. */
const Paso = ({ n, t, p, entra = 0 }: { n: number; t: string; p: number; entra?: number }) => {
  const k = salta(useCurrentFrame() / FPS_P, entra);
  return (
    <>
      <div style={{ position: 'absolute', left: 108, right: 108, top: 272, display: 'flex', gap: 14 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.22)', overflow: 'hidden' }}>
            <div style={{ width: `${i < n ? 100 : i === n ? p * 100 : 0}%`, height: '100%', background: MIEL, borderRadius: 6 }} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 108, top: 308, display: 'flex', alignItems: 'center', gap: 22, fontFamily: LETRA, fontWeight: 700, color: '#fff', fontSize: 64, letterSpacing: '-.03em', lineHeight: 1.1, textShadow: SOBRE }}>
        <span style={{ width: 88, height: 88, borderRadius: 28, background: PASTILLA, color: '#1B120A', display: 'grid', placeItems: 'center', fontSize: 66, textShadow: 'none', scale: k, rotate: `${(1 - k) * -40}deg` }}>{n}</span>
        <span style={{ opacity: Math.min(1, k * 1.2), translate: `${(1 - k) * 40}px 0` }}>{t}</span>
      </div>
    </>
  );
};

/** Un aviso corto que aparece de golpe. */
const Chapa = ({ a, x, y, size = 64, oscura, children }: { a: number; x: number; y: number; size?: number; oscura?: boolean; children: ReactNode }) => {
  const k = salta(useCurrentFrame() / FPS_P, a);
  return k <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: k, padding: '14px 34px 18px', borderRadius: 34, whiteSpace: 'nowrap', background: oscura ? 'rgba(14,11,9,.82)' : PASTILLA, color: oscura ? CREMA : '#1B120A', fontFamily: LETRA, fontWeight: 700, fontSize: size, lineHeight: 1.1, letterSpacing: '-.03em', boxShadow: oscura ? 'inset 0 2px 0 rgba(255,255,255,.14)' : '0 0 70px rgba(243,140,50,.5), inset 0 4px 0 rgba(255,255,255,.45)' }}>{children}</div>
  );
};

/** Las letras siguen a la voz: una frase corta a la vez y la pastilla en la palabra que suena (Francois, 2027-01-02). */
const Letras = ({ y = 1352 }: { y?: number }) => {
  const s = useCurrentFrame() / FPS_P;
  const n = FRASES.findLastIndex((f: Palabra[]) => s >= f[0].de - 0.04);
  if (n < 0) return null;
  const f = FRASES[n];
  if (s > f[f.length - 1].a + 0.55) return null;
  const k = interpolate(s, [f[0].de - 0.04, f[0].de + 0.1], [0, 1], { ...lim, easing: Easing.out(Easing.cubic) });
  const suena = Math.max(0, f.findLastIndex((p) => s >= p.de - 0.03));
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', fontFamily: LETRA, fontWeight: 700, fontSize: 84, lineHeight: 1.22, letterSpacing: '-.02em', opacity: k, scale: 0.9 + 0.1 * k }}>
      {f.map((p, i) => {
        const si = i === suena;
        const g = si ? interpolate(s, [p.de - 0.03, p.de + 0.1], [0.86, 1], { ...lim, easing: Easing.out(Easing.back(2)) }) : 1;
        return <span key={i} style={{ padding: '0 14px 5px', borderRadius: 22, scale: g, rotate: si ? '-2deg' : undefined, background: si ? MIEL : undefined, color: si ? '#1B120A' : '#fff', textShadow: si ? undefined : '0 4px 16px rgba(0,0,0,.95), 0 0 5px rgba(0,0,0,.9)' }}>{p.t}</span>;
      })}
    </div>
  );
};

type P = { s: number; f: number; d: number }; // segundos y cuadros desde que parte la escena, y cuánto dura

// El espejo está frente a él, así que la cámara lo ve por detrás y a su reflejo de frente.
const MARCO = '852,1222 200,1301 174,365 873,391';
const Espejo = ({ s, f, d }: P) => (
  <Lugar gym="espejo" dura={d} zoom={0.13} sube={-10} sobre={<Texto y={222} size={200} s={{ textShadow: BRILLO, letterSpacing: '-.03em', scale: String(0.7 + 0.3 * salta(s, 0.02)) }}>2027</Texto>}>
    <AbsoluteFill style={{ clipPath: `polygon(${MARCO.split(' ').map((q) => q.split(',').map((v) => `${v}px`).join(' ')).join(',')})` }}>
      <Img src={staticFile('cuadros/fondos/triste-fondo.webp')} style={{ position: 'absolute', width: 1080, height: 1920, left: -120, top: 0, scale: '-1 1', filter: 'blur(7px) brightness(.62)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 360px 620px at 478px 800px, rgba(243,150,70,.34), rgba(20,11,6,.35) 80%)' }} />
      <Fig n="reflejo" i={Math.min(71, f)} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><polygon points="360,340 500,340 160,1060 160,760" fill="rgba(255,255,255,.08)" /><polygon points="560,340 600,340 180,1270 180,1180" fill="rgba(255,255,255,.07)" /></svg>
    </AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 0 22px rgba(243,140,50,.9)) drop-shadow(0 0 70px rgba(243,120,40,.45))' }}><polygon points={MARCO} fill="none" stroke={CREMA} strokeWidth={10} strokeLinejoin="round" /></svg>
    <Fig n="espejo" i={Math.min(71, f)} />
  </Lugar>
);

const Prime = ({ s, f, d }: P) => (
  <Lugar gym="prime" dura={d} zoom={0.1}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 560px 760px at 50% 42%, rgba(255,170,90,${0.34 * va(s, 0, 0.5)}), transparent 72%)` }} />
    <Fig n="prime" i={Math.min(43, f)} />
  </Lugar>
);

const Triste = ({ f, d }: P) => (
  <Lugar gym="triste" dura={d} zoom={0.05}>
    <AbsoluteFill style={{ background: 'rgba(6,6,8,.42)' }} />
    <Fig n="triste" i={Math.min(41, f)} />
  </Lugar>
);

// Camina por el año: primero a oscuras y sin saber por dónde; cuando la voz dice «un plan», el camino se enciende.
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const Anio = ({ s, f, d }: P) => {
  const on = 2.3; // «un plan»
  const k = va(s, on, on + 0.4);
  const x0 = 540 - (s - on) * 515; // a la velocidad de sus pasos
  return (
    <Lugar dura={d} zoom={0.04} luz="50% 42%" sobre={<>
      <AbsoluteFill style={{ background: `rgba(5,4,4,${0.5 * (1 - k)})` }} />
      {s < on && [[250, 560, 0.25, 190], [850, 470, 0.75, 250], [800, 890, 1.25, 150]].map(([x, y, a, z], i) => <Texto key={i} x={x} y={y + Math.sin(s * 3 + i * 2) * 14} size={z} s={{ scale: String(salta(s, a)), rotate: `${[-12, 10, 16][i]}deg`, opacity: 0.9, textShadow: BRILLO }}>?</Texto>)}
      {k > 0 && <Texto y={300} size={128} s={{ textShadow: BRILLO, scale: String(0.7 + 0.3 * salta(s, on)), opacity: k }}>Tu plan 2027</Texto>}
    </>}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1212, height: 10, background: 'rgba(255,255,255,.12)' }} />
      <div style={{ position: 'absolute', left: Math.min(540, x0), width: Math.max(0, 560 - Math.min(540, x0)), top: 1209, height: 16, borderRadius: 8, background: MIEL, boxShadow: '0 0 40px rgba(243,140,50,.9)', opacity: k }} />
      {MESES.map((m, i) => {
        const x = x0 + 70 + i * 232;
        const ya = x < 545;
        return x < -140 || x > 1220 ? null : (
          <div key={m} style={{ position: 'absolute', left: x, top: 1217, opacity: k }}>
            <div style={{ position: 'absolute', translate: '-50% -50%', width: 52, height: 52, borderRadius: 26, background: ya ? PASTILLA : '#2b2420', boxShadow: ya ? '0 0 34px rgba(243,140,50,.8)' : 'inset 0 0 0 4px rgba(255,255,255,.25)' }} />
            <div style={{ position: 'absolute', top: 38, translate: '-50% 0', fontFamily: LETRA, fontWeight: 700, fontSize: 44, color: ya ? CREMA : 'rgba(255,255,255,.55)' }}>{m}</div>
          </div>
        );
      })}
      <Fig n="anda" i={f % 26} y={-142} />
    </Lugar>
  );
};

// La semana real. Las medidas salen de herramientas/muneco-3d/calendario.py: la mano del personaje calza con cada día.
const DIAS: [string, string, string, number, boolean, string][] = [['LUN', 'Entrena', 'sentadilla', 60, true, '50% 46%'], ['MAR', 'Trabajo', 'trabaja', 24, false, '52% 40%'], ['MIÉ', 'Entrena', 'muerto', 60, true, '50% 50%'], ['JUE', 'Estudio', 'estudia', 24, false, '50% 45%'], ['VIE', 'Entrena', 'banca', 84, true, '50% 50%'], ['SÁB', 'Cena familiar', 'cena', 40, false, '50% 42%'], ['DOM', 'Con su hija', 'hija', 24, false, '42% 60%']];
const Semana = ({ s, f, d }: P) => {
  const [K, X, Y] = [1.22, 92, 404];
  const t = f / 128;
  const u = Math.min(6.999, Math.max(0, (t - 0.07) / 0.9 * 7));
  const act = Math.floor(u);
  const r = u - act;
  const ab = act ? va(r, 0, 0.3) : 1;
  let y = 84;
  return (
    <Lugar dura={d} zoom={0.02} luz="66% 46%" sobre={<Paso n={1} t="Define tus días" p={s / d} />}>
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${X}px, ${Y}px) scale(${K})` }}>
        <Caja x={390} y={24} an={314} al={738} s={{ borderRadius: 22, background: '#201b17', boxShadow: '0 20px 70px rgba(0,0,0,.6), 0 0 80px rgba(243,140,50,.16)' }} />
        <Caja x={390} y={24} an={314} al={52} s={{ borderRadius: '22px 22px 0 0', background: '#7a4722', display: 'grid', placeItems: 'center', fontFamily: LETRA, fontWeight: 700, fontSize: 25, color: CREMA }}>Mi semana</Caja>
        {[0.2, 0.8].map((q) => <Caja key={q} x={386 + 314 * q} y={12} an={8} al={26} s={{ borderRadius: 4, background: '#d6bea0' }} />)}
        {DIAS.map(([dia, que, mini, n, si, pos], i) => {
          const a = i === act ? ab : i === act - 1 ? 1 - ab : 0;
          const al = 55 + 245 * a;
          const top = y;
          y += al + 6;
          const visto = i < act || (i === act && r > 0.4);
          const k = i === act ? salta(r, 0.4) : 1;
          return (
            <Caja key={dia} x={400} y={top} an={294} al={al} s={{ borderRadius: 13, overflow: 'hidden', background: '#0e0b09', boxShadow: a > 0.5 ? `0 0 0 ${2.5 * a}px #E88A2E` : undefined }}>
              <Img src={staticFile(`cuadros/mini/${mini}_${num(f % n)}.webp`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, opacity: 0.45 + 0.55 * a }} />
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(14,11,9,${0.8 * (1 - a)}), transparent 62%), linear-gradient(180deg, rgba(14,11,9,${0.8 * a}), transparent 34%)` }} />
              <div style={{ position: 'absolute', left: 14, right: 12, top: 0, height: 55, display: 'flex', alignItems: 'center', fontFamily: LETRA, color: CREMA, fontSize: 22, fontWeight: 700 }}>
                <span style={{ width: 58 }}>{dia}</span>
                <span style={{ flex: 1, fontSize: 19, fontWeight: 500, opacity: visto || a > 0.5 ? 1 : 0 }}>{que}</span>
                {visto && <svg viewBox="0 0 24 24" width={34} height={34} style={{ scale: k }}><circle cx={12} cy={12} r={12} fill={si ? '#E88A2E' : '#5a524c'} />{si ? <path d="M6.5 12.5 10.5 16.5 17.5 8" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M8 8 16 16 M16 8 8 16" stroke="#e1d6ca" strokeWidth={2.4} strokeLinecap="round" />}</svg>}
              </div>
            </Caja>
          );
        })}
      </AbsoluteFill>
      <Fig n="elige" i={Math.min(127, f)} x={X + 360 * K - 540 - 10 * K} y={Y + 450 * K - 960} />
    </Lugar>
  );
};

const Sentadilla = ({ s, f, d }: P) => {
  const m = f % 80;
  return (
    <Lugar gym="sentadilla" dura={d} zoom={0.09} sobre={<>
      <Paso n={2} t="Cada músculo" p={va(s, 0, d) * 0.24} />
      <div style={{ position: 'absolute', left: 108, top: 424, fontFamily: LETRA, fontWeight: 700, color: CREMA, fontSize: 150, lineHeight: 1, letterSpacing: '-.05em', textShadow: SOBRE, scale: salta(s, 1.95), transformOrigin: '0 50%' }}>2×<span style={{ fontSize: 62, letterSpacing: '-.02em', marginLeft: 22 }}>por semana</span></div>
    </>}>
      <Fig n="sentadilla" i={m <= 40 ? m : 80 - m} />
    </Lugar>
  );
};

// Los músculos se recuperan lejos del gimnasio: el rojo de las piernas se va mientras pasan las horas.
const Descanso = ({ s, f, d }: P) => {
  const h = Math.round(va(s, 0.5, 3.1) * 48);
  const C = 2 * Math.PI * 190;
  return (
    <Lugar dura={d} zoom={0.08} luz="50% 48%" sobre={<>
      <Paso n={2} t="Y descansa" p={0.24 + 0.32 * s / d} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={540} cy={650} r={190} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={18} />
        <circle cx={540} cy={650} r={190} fill="none" stroke={MIEL} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${C * h / 48} ${C}`} transform="rotate(-90 540 650)" style={{ filter: 'drop-shadow(0 0 20px rgba(243,140,50,.9))' }} />
      </svg>
      <Texto y={575} size={142} s={{ textShadow: SOBRE, fontVariantNumeric: 'tabular-nums' }}>{h} h</Texto>
    </>}>
      <Fig n="duerme" i={Math.min(107, f)} y={170} />
    </Lugar>
  );
};

const Investiga = ({ s, f, d }: P) => (
  <Lugar dura={d} zoom={0.1} luz="50% 44%" sobre={<Paso n={2} t="Organízate" p={0.56 + 0.2 * s / d} />}>
    <Fig n="estudia" i={f % 48} />
  </Lugar>
);

const Experto = ({ s, f, d }: P) => (
  <Lugar gym="experto" dura={d} zoom={0.06} sube={-20} sobre={<>
    <Paso n={2} t="Pregunta" p={0.76 + 0.12 * s / d} />
    <div style={{ position: 'absolute', left: 384, top: 446, width: 300, height: 176, scale: salta(s, 0.15), transformOrigin: '100% 100%', borderRadius: 44, background: CREMA, boxShadow: '0 16px 50px rgba(0,0,0,.5)' }}>
      <div style={{ position: 'absolute', right: 26, bottom: -26, width: 60, height: 60, background: CREMA, clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 34, top: 30 + i * 42, display: 'flex', alignItems: 'center', gap: 16, opacity: va(s, 0.3 + i * 0.22, 0.45 + i * 0.22) }}>
          <svg viewBox="0 0 24 24" width={32} height={32}><path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="#C4691B" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ height: 14, width: [172, 124, 154][i], borderRadius: 7, background: '#5b4636' }} />
        </div>
      ))}
    </div>
  </>}>
    <Fig n="experto" i={Math.min(37, f)} />
  </Lugar>
);

const Loca = ({ s, f, d }: P) => {
  const t = 5 + 9 * va(s, 0, d);
  return (
    <Lugar gym="loca" dura={d} zoom={0.16} sobre={<>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 50%, transparent 55%, rgba(170,30,14,.45))', opacity: va(s, 0.1, 0.5) }} />
      <Paso n={2} t="Sin improvisar" p={0.88 + 0.12 * s / d} />
      <svg viewBox="0 0 24 24" width={230} height={230} style={{ position: 'absolute', left: 425, top: 470, scale: salta(s, 0.62), filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.7))' }}><circle cx={12} cy={12} r={11} fill="#C8321E" /><path d="M7.6 7.6 16.4 16.4 M16.4 7.6 7.6 16.4" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" /></svg>
    </>}>
      <AbsoluteFill style={{ translate: `${Math.sin(f * 2.6) * t * 0.5}px ${Math.cos(f * 3.3) * t * 0.4}px` }}><Fig n="loca" i={Math.min(33, f)} /></AbsoluteFill>
    </Lugar>
  );
};

/** Doce semanas que se van llenando. */
const Semanas = ({ k, y }: { k: number; y: number }) => (
  <div style={{ position: 'absolute', left: 108, right: 108, top: y, display: 'flex', gap: 9, alignItems: 'center' }}>
    {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ flex: 1, height: 40, borderRadius: 11, marginRight: i % 4 === 3 && i < 11 ? 13 : 0, background: i < k * 12 ? PASTILLA : 'rgba(20,15,12,.6)', boxShadow: i < k * 12 ? '0 0 24px rgba(243,140,50,.45)' : 'inset 0 0 0 3px rgba(255,255,255,.2)' }} />)}
  </div>
);
const Press = ({ s, f, d }: P) => (
  <Lugar gym="press" dura={d} zoom={0.1} sube={40} sobre={<>
    <Paso n={3} t={s < 3.15 ? 'La misma rutina' : 'Progresa'} p={s / d} />
    <div style={{ opacity: va(s, 1.3, 1.6) }}><Semanas k={va(s, 1.7, 7.2)} y={436} /><div style={{ position: 'absolute', left: 108, top: 488, fontFamily: LETRA, fontWeight: 700, fontSize: 46, color: CREMA, textShadow: SOBRE }}>3 meses</div></div>
    {s < 6.2 && <Chapa a={5.25} x={540} y={640} size={70}>+1 repetición</Chapa>}
    <Chapa a={6.4} x={540} y={640} size={70}>+ peso</Chapa>
  </>}>
    <Fig n="press" i={Math.min(179, f)} />
  </Lugar>
);

/** Cuánto exige cada semana: sube de a poco y en la descarga baja. */
const Carga = ({ s, hasta, baja }: { s: number; hasta: number; baja?: boolean }) => (
  <div style={{ position: 'absolute', right: 108, top: 436, height: 190, display: 'flex', alignItems: 'flex-end', gap: 10 }}>
    {[74, 96, 118, 140, 162, 184, 62].map((h, i) => {
      const ult = i === 6;
      const k = ult ? (baja ? salta(s, 0.25) : 0) : va(s, hasta * i / 6, hasta * (i + 1) / 6);
      const alta = !baja && i > 2;
      return <div key={i} style={{ width: 40, height: h * k, borderRadius: 12, background: ult || alta ? PASTILLA : 'rgba(243,157,74,.42)', boxShadow: ult ? '0 0 50px rgba(243,140,50,.8)' : undefined }} />;
    })}
  </div>
);
const Dolor = ({ s, f, d }: P) => (
  <Lugar gym="dolor" dura={d} zoom={0.1} sube={-30} sobre={<>
    <Paso n={4} t="¿Mucha fatiga?" p={0.5 * s / d} />
    <Carga s={s} hasta={2.3} />
    <Chapa a={1.35} x={232} y={482} size={38} oscura>Semana 4 a 8</Chapa>
  </>}>
    <Fig n="dolor" i={Math.min(107, f)} y={60} />
  </Lugar>
);
const Liviano = ({ s, f, d }: P) => (
  <Lugar gym="liviano" dura={d} zoom={0.05} sobre={<><Paso n={4} t="Descarga" p={0.5 + 0.27 * s / d} /><Carga s={s} hasta={0.01} baja /><Chapa a={0.55} x={262} y={482} size={50}>Menos peso</Chapa></>}>
    <Fig n="liviano" i={Math.min(59, f)} y={50} />
  </Lugar>
);
const Estira = ({ s, f, d }: P) => (
  <Lugar gym="estira" dura={d} zoom={0.1} sobre={<Paso n={4} t="Descarga" p={0.77 + 0.23 * s / d} entra={-1} />}>
    <Fig n="estira" i={Math.min(51, f)} />
  </Lugar>
);

// La escalera. Dónde va cada nombre sale de la misma cámara con que se dibujó (promesa-camino.ts).
const Escalera = ({ s, f, d }: P) => {
  const i = Math.min(169, f);
  const p = CAMINO[i];
  const brasa = (n: number) => { const r = (q: number) => ((Math.sin(n * q) * 43758.5) % 1 + 1) % 1; return [p[6] + (r(12.9) - 0.5) * 760, p[7] + 420 - ((r(78.2) * 900 + s * (60 + 90 * r(3.7))) % 900), 3 + r(9.1) * 6, r(5.3)]; };
  const brilla = 0.75 + 0.25 * Math.sin(s * 3.2);
  return (
    <Lugar dura={d} zoom={0} luz="60% 42%" sobre={<>
      <Texto x={p[0]} y={p[1] - 92} size={48} s={{ letterSpacing: '-.02em', opacity: p[0] > 40 ? 0.85 : 0, textShadow: SOBRE }}>Hoy</Texto>
      <Texto x={p[2]} y={p[3] - 96} size={52} s={{ letterSpacing: '-.02em', opacity: va(s, 0.15, 0.5) * (p[2] > 130 ? 1 : 0) * (1 - va(s, 6, 6.3)), textShadow: SOBRE }}>3 meses</Texto>
      <Texto y={290} size={150} s={{ textShadow: BRILLO, scale: String(0.6 + 0.4 * salta(s, 2.55)), opacity: va(s, 2.5, 2.7) }}>Tu prime</Texto>
    </>}>
      <div style={{ position: 'absolute', left: p[6] - 560, top: p[7] - 620, width: 1120, height: 1120, opacity: brilla, background: 'radial-gradient(circle, rgba(255,214,150,.85), rgba(250,160,70,.42) 30%, rgba(240,120,40,.12) 55%, transparent 70%)' }} />
      <div style={{ position: 'absolute', left: p[6] - 900, top: p[7] - 960, width: 1800, height: 1800, opacity: 0.5, rotate: `${s * 5}deg`, background: 'repeating-conic-gradient(rgba(255,200,130,.5) 0 7deg, transparent 7deg 22.5deg)', maskImage: 'radial-gradient(circle, transparent 8%, #000 16%, transparent 52%)' }} />
      <Fig n="sube" i={i} />
      {Array.from({ length: 34 }, (_, n) => brasa(n)).map(([x, y, r, o], n) => <div key={n} style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: '#FFC985', boxShadow: '0 0 14px 3px rgba(255,160,70,.8)', opacity: 0.25 + 0.6 * o }} />)}
    </Lugar>
  );
};

const Final = ({ s, f, d }: P) => {
  const k = va(s, 3.75, 4.4);
  return (
    <Lugar gym="final" dura={d} zoom={0.06} sube={-50} sobre={<>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 480px 170px at 540px 330px, rgba(8,7,6,.85), transparent)' }} />
      <div style={{ position: 'absolute', left: 290, top: 272, opacity: va(s, 0.1, 0.5) }}><Logo ancho={500} /></div>
      <div style={{ position: 'absolute', left: 540, top: 560, translate: '-50% -50%', scale: salta(s, 0.2) * (1 + 0.05 * Math.sin(s * 7)) }}>
        <div style={{ width: 148, height: 148, borderRadius: 74, background: PASTILLA, display: 'grid', placeItems: 'center', boxShadow: '0 0 80px rgba(243,140,50,.65), inset 0 5px 0 rgba(255,255,255,.45)' }}>
          <svg viewBox="0 0 24 24" width={82} height={82} style={{ translate: '-4px 4px' }}><path d="M21.5 2.5 2.8 9.2l7.4 3.6 3.6 7.4z M21.5 2.5 10.2 12.8" fill="none" stroke="#1B120A" strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round" /></svg>
        </div>
      </div>
    </>}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 330px 560px at 250px 860px, rgba(255,180,100,${0.38 * k}), transparent 72%)` }} />
      <Fig n="final" i={Math.min(147, f)} />
    </Lugar>
  );
};

/** Cada escena y el segundo en que parte. */
const TOMAS: [string, number, (p: P) => ReactNode][] = [
  ['espejo', 0, Espejo], ['prime', 2.98, Prime], ['triste', 4.8, Triste], ['año', 6.45, Anio], ['semana', 11.42, Semana], ['sentadilla', 16.78, Sentadilla], ['descanso', 20.0, Descanso], ['investiga', 24.6, Investiga],
  ['experto', 27.58, Experto], ['loca', 29.18, Loca], ['press', 30.6, Press], ['dolor', 38.1, Dolor], ['liviano', 42.6, Liviano], ['estira', 45.0, Estira], ['escalera', 47.25, Escalera], ['final', 54.38, Final]];
export const DURA_P = Math.round(60.5 * FPS_P);
const Toma = ({ C, d }: { C: (p: P) => ReactNode; d: number }) => { const f = useCurrentFrame(); return <>{C({ s: f / FPS_P, f, d })}</>; };

export const PromesaVideo = ({ voz = true }: { voz?: boolean }) => (
  <AbsoluteFill style={{ background: NOCHE }}>
    {TOMAS.map(([n, de, C], i) => {
      const a = Math.round(de * FPS_P);
      const b = i + 1 < TOMAS.length ? Math.round(TOMAS[i + 1][1] * FPS_P) : DURA_P;
      return <Sequence key={n} name={n} from={a} durationInFrames={b - a}><Toma C={C} d={(b - a) / FPS_P} /></Sequence>;
    })}
    <Letras />
    {voz && <Audio src={staticFile('cuadros/voz.mp3')} />}
  </AbsoluteFill>
);
