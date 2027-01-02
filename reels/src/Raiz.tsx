import { loadFont } from '@remotion/fonts';
import { AbsoluteFill, Composition, Folder, Freeze, interpolate, Sequence, staticFile, Still, useCurrentFrame } from 'remotion';
import * as X from './escenas/escenas.tsx';
import { ALTO, ANCHO, FPS, LETRA, T, ZONA } from './marca.ts';
import { Fondo, Logo, Muneco, Titulo, Zona } from './piezas/basicas.tsx';
import { CUADROS } from './promesa.tsx';
import { DURA_P, FPS_P, PromesaVideo } from './promesa-video.tsx';
import { REELS } from './reels/index.ts';
import type { Escena, Reel } from './tipos.ts';

loadFont({ family: LETRA, url: staticFile('google-sans.woff2'), weight: '400 700' });

const cuadros = (e: Escena) => Math.round(e.seg * FPS);

const Dibuja = ({ e }: { e: Escena }) => {
  switch (e.tipo) {
    case 'gancho': return <X.EscenaGancho e={e} />;
    case 'reloj': return <X.EscenaReloj e={e} />;
    case 'barras': return <X.EscenaBarras e={e} />;
    case 'dato': return <X.EscenaDato e={e} />;
    case 'lista': return <X.EscenaLista e={e} />;
    case 'ejercicio': return <X.EscenaEjercicio e={e} />;
    case 'cierre': return <X.EscenaCierre e={e} />;
  }
};

/** Cada escena se va apagando al final; la última se queda. */
const Sale = ({ e, ultima }: { e: Escena; ultima: boolean }) => {
  const fin = cuadros(e);
  const o = interpolate(useCurrentFrame(), [fin - 7, fin], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity: ultima ? 1 : o }}><Dibuja e={e} /></AbsoluteFill>;
};

const Video = ({ n }: { n: number }) => {
  let desde = 0;
  return (
    <AbsoluteFill>
      <Fondo />
      {REELS[n].escenas.map((e, i, todas) => {
        const s = <Sequence key={i} name={e.tipo} from={desde} durationInFrames={cuadros(e)}><Sale e={e} ultima={i === todas.length - 1} /></Sequence>;
        desde += cuadros(e);
        return s;
      })}
    </AbsoluteFill>
  );
};

/** La imagen de portada. En el perfil se ve solo el centro (3:4), y la zona segura cabe ahí. */
const Portada = ({ n }: { n: number }) => {
  const g = REELS[n].escenas.find((e) => e.tipo === 'gancho');
  return (
    <AbsoluteFill>
      <Fondo />
      <Zona>
        <Logo ancho={460} />
        <Titulo size={T.gancho}>{REELS[n].portada}</Titulo>
        {g && <Muneco id={g.ejercicio} quieto />}
      </Zona>
    </AbsoluteFill>
  );
};

/** Para revisar de una mirada: cada escena casi al final, con rayas donde Instagram tapa. Ahí no puede haber texto. */
const COLUMNAS = 4;
const filas = (r: Reel) => Math.ceil((r.escenas.length + 1) / COLUMNAS);
const Revision = ({ n }: { n: number }) => {
  const raya = { position: 'absolute', background: 'repeating-linear-gradient(45deg, rgba(255,60,60,.4) 0 6px, transparent 6px 26px)' } as const;
  const rayas = (
    <>
      <div style={{ ...raya, inset: `0 0 auto`, height: ZONA.arriba }} />
      <div style={{ ...raya, inset: `auto 0 0`, height: ZONA.abajo }} />
      <div style={{ ...raya, top: ZONA.arriba, bottom: ZONA.abajo, left: 0, width: ZONA.lado }} />
      <div style={{ ...raya, top: ZONA.arriba, bottom: ZONA.abajo, right: 0, width: ZONA.lado }} />
    </>
  );
  const vistas = [<Portada key="p" n={n} />, ...REELS[n].escenas.map((e, i) => (
    <AbsoluteFill key={i}><Fondo /><Freeze frame={cuadros(e) - 9}><Dibuja e={e} /></Freeze></AbsoluteFill>
  ))];
  return (
    <AbsoluteFill style={{ background: '#000', display: 'grid', gridTemplateColumns: `repeat(${COLUMNAS}, ${ANCHO / 2}px)`, gridAutoRows: ALTO / 2 }}>
      {vistas.map((v, i) => (
        <div key={i} style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', width: ANCHO, height: ALTO, scale: 0.49, transformOrigin: '0 0' }}>{v}{rayas}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const total = (r: Reel) => r.escenas.reduce((s, e) => s + cuadros(e), 0);

export const Raiz = () => (
  <>
    {REELS.map((r, n) => (
      <Folder key={r.id} name={r.id}>
        <Composition id={r.id} component={Video} defaultProps={{ n }} durationInFrames={total(r)} fps={FPS} width={ANCHO} height={ALTO} />
        <Still id={`${r.id}-portada`} component={Portada} defaultProps={{ n }} width={ANCHO} height={ALTO} />
        {/* dura como el reel: Freeze no pasa del largo de su composición */}
        <Composition id={`${r.id}-revision`} component={Revision} defaultProps={{ n }} durationInFrames={total(r)} fps={FPS} width={COLUMNAS * ANCHO / 2} height={filas(r) * ALTO / 2} />
      </Folder>
    ))}
    <Composition id="promesa-2027" component={PromesaVideo} durationInFrames={DURA_P} fps={FPS_P} width={ANCHO} height={ALTO} />
    <Folder name="promesa-cuadros">
      {Object.entries(CUADROS).map(([id, C]) => <Still key={id} id={`promesa-${id}`} component={C} width={ANCHO} height={ALTO} />)}
    </Folder>
  </>
);
