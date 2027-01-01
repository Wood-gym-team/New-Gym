import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, T } from '../marca.ts';
import { Entra, Fuente, Logo, Muneco, Rico, Titulo, useAvance, Vidrio, Zona } from '../piezas/basicas.tsx';
import type * as E from '../tipos.ts';

const coma = (n: number, d: number) => n.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))(?<!,\d*)/g, '.');
const decimalesDe = (n: number) => (Number.isInteger(n) ? 0 : 1);

export const EscenaGancho = ({ e }: { e: E.Gancho }) => (
  <Zona>
    {/* sin animación de entrada: el primer cuadro ya se tiene que poder leer */}
    <Titulo size={T.gancho}>{e.texto}</Titulo>
    <Muneco id={e.ejercicio} />
  </Zona>
);

export const EscenaReloj = ({ e }: { e: E.Reloj }) => {
  const { fps } = useVideoConfig();
  const R = 300;
  const largo = 2 * Math.PI * R;
  // avanza hasta 1,2 s antes del final, para que el último tramo se alcance a leer quieto
  const s = interpolate(useCurrentFrame(), [0.5 * fps, (e.seg - 1.2) * fps], [0, e.hasta], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const actual = e.tramos.findLastIndex((t) => s >= t.desde);
  return (
    <Zona>
      <Entra><Titulo>{e.titulo}</Titulo></Entra>
      <Entra a={0.15} style={{ position: 'relative', alignSelf: 'center', width: 680, height: 680 }}>
        <svg viewBox="-340 -340 680 680" width={680} height={680}>
          <circle r={R} fill="none" stroke={COLOR.riel} strokeWidth={34} />
          <circle r={R} fill="none" stroke={COLOR.madera} strokeWidth={34} strokeLinecap="round" transform="rotate(-90)"
            strokeDasharray={largo} strokeDashoffset={largo * (1 - s / e.hasta)} />
          {e.tramos.filter((t) => t.desde).map((t) => (
            <line key={t.desde} y1={-R - 32} y2={-R + 32} stroke={COLOR.tinta} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(t.desde / e.hasta) * 360})`} />
          ))}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 190, fontWeight: 700, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums' }}>
          {Math.floor(s / 60)}:{String(Math.floor(s % 60)).padStart(2, '0')}
        </div>
      </Entra>
      <div style={{ minHeight: 2 * 1.25 * T.texto, fontSize: T.texto, fontWeight: 600, lineHeight: 1.25, textAlign: 'center', textWrap: 'balance' }}>
        <Rico>{e.tramos[actual].texto}</Rico>
      </div>
      <Fuente clave={e.fuente} />
    </Zona>
  );
};

const Barra = ({ b, i, max, unidad, chica }: { b: E.Barras['barras'][number]; i: number; max: number; unidad: string; chica: boolean }) => {
  const k = useAvance(0.5 + i * 0.7, 1.1);
  return (
    <Entra a={0.2 + i * 0.7} style={{ display: 'flex', flexDirection: 'column', gap: chica ? 10 : 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {b.ejercicio && <Muneco id={b.ejercicio} ancho={chica ? 200 : 264} />}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: T.texto, fontWeight: 600, lineHeight: 1.2 }}>{b.nombre}</div>
          <div style={{ fontSize: chica ? 88 : 120, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums', color: b.destaca ? COLOR.madera : COLOR.tinta }}>
            {coma(b.valor * k, decimalesDe(b.valor))}<span style={{ fontSize: T.nota, fontWeight: 500, letterSpacing: 0, color: COLOR.suave, marginLeft: 10 }}>{unidad}</span>
          </div>
        </div>
      </div>
      <div style={{ height: 34, borderRadius: 17, background: COLOR.riel }}>
        <div style={{ height: '100%', width: `${(b.valor / max) * k * 100}%`, borderRadius: 17, background: b.destaca ? COLOR.madera : COLOR.suave }} />
      </div>
    </Entra>
  );
};

export const EscenaBarras = ({ e }: { e: E.Barras }) => (
  <Zona style={{ gap: e.barras.length > 2 ? 36 : 56 }}>
    <Entra><Titulo>{e.titulo}</Titulo></Entra>
    <Vidrio style={{ padding: '44px 48px 56px', display: 'flex', flexDirection: 'column', gap: e.barras.length > 2 ? 34 : 52 }}>
      {e.barras.map((b, i) => <Barra key={b.nombre} b={b} i={i} max={Math.max(...e.barras.map((x) => x.valor))} unidad={e.unidad} chica={e.barras.length > 2} />)}
    </Vidrio>
    {e.nota && <Entra a={2} style={{ fontSize: T.texto, lineHeight: 1.25, textWrap: 'balance' }}>{e.nota}</Entra>}
    <Fuente clave={e.fuente} />
  </Zona>
);

export const EscenaDato = ({ e }: { e: E.Dato }) => {
  const k = useAvance(0.1, 1.1);
  const d = e.decimales ?? decimalesDe(e.valor);
  return (
    <Zona>
      <Entra>
        <div style={{ fontSize: T.grande, fontWeight: 700, lineHeight: 1, letterSpacing: '-.04em', color: COLOR.madera, fontVariantNumeric: 'tabular-nums' }}>{e.antes}{coma(e.valor * k, d)}{e.despues}</div>
        <Titulo>{e.texto}</Titulo>
      </Entra>
      {e.nota && <Entra a={0.9}><Vidrio style={{ padding: '40px 48px', fontSize: T.texto, lineHeight: 1.3 }}>{e.nota}</Vidrio></Entra>}
      <Fuente clave={e.fuente} a={1.1} />
    </Zona>
  );
};

export const EscenaLista = ({ e }: { e: E.Lista }) => (
  <Zona>
    <Entra><Titulo>{e.titulo}</Titulo></Entra>
    {e.puntos.map((p, i) => (
      <Entra key={p} a={0.5 + i * 1.1}>
        <Vidrio style={{ padding: '40px 48px', display: 'flex', alignItems: 'center', gap: 36, fontSize: T.texto, lineHeight: 1.25 }}>
          <b style={{ color: COLOR.madera, fontSize: T.titulo }}>{i + 1}</b><div style={{ textWrap: 'pretty' }}><Rico>{p}</Rico></div>
        </Vidrio>
      </Entra>
    ))}
    <Fuente clave={e.fuente} />
  </Zona>
);

export const EscenaEjercicio = ({ e }: { e: E.Ejercicio }) => (
  <Zona style={{ gap: 36 }}>
    <Entra><Titulo>{e.titulo}</Titulo></Entra>
    <Entra a={0.15}><Muneco id={e.ejercicio} /></Entra>
    <Entra a={0.5} style={{ fontSize: T.texto, lineHeight: 1.3, textWrap: 'balance' }}><Rico>{e.texto}</Rico></Entra>
    <Fuente clave={e.fuente} />
  </Zona>
);

export const EscenaCierre = ({ e }: { e: E.Cierre }) => (
  <Zona style={{ gap: 120 }}>
    <Entra><Titulo size={T.gancho}>{e.idea}</Titulo></Entra>
    <Entra a={0.7}><Logo ancho={660} /></Entra>
  </Zona>
);
