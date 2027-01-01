// «Son las once»: Marta, su pastelería, y The Architect y The Engine de BiPlot, en dibujos animados. 32 s en vertical.
// Diez dibujos (public/dibujos/) con un movimiento lento de cámara y una sola cosa que se mueve en cada uno, la voz que
// cuenta la historia, la música por debajo, un subtítulo amarillo de dos a cuatro palabras y el cierre con biplot.cl.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { C, Logo, MONO, Noche, SANS } from '../marca';
import { CIERRE, type Detalle, ESCENAS, FPS, FUNDE, TOTAL, VOZ_ENTRA, VOZ_TERMINA } from './guion';

export const DURACION = Math.round(TOTAL * FPS);
const lento = Easing.bezier(0.37, 0, 0.63, 1);
const fijo = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const TINTA = '#1E1A2B'; // la línea de tinta de los dibujos
const pct = (v: number) => `${v * 100}%`;

// Un brillo que respira: la luz de una lámpara, un letrero o una puerta
const Brillo: React.FC<{ x: number; y: number; r: number; color: string; fuerza: number; t: number; ritmo?: number }> = ({ x, y, r, color, fuerza, t, ritmo = 0.35 }) => (
  <div style={{ position: 'absolute', left: pct(x), top: pct(y), width: r * 2, height: r * 2, marginLeft: -r, marginTop: -r, borderRadius: '50%',
    background: `radial-gradient(circle, ${color} 0%, transparent 68%)`, mixBlendMode: 'screen',
    opacity: fuerza * (0.72 + 0.28 * Math.sin(t * Math.PI * 2 * ritmo)) }} />
);

// Un anillo rojo que se abre desde un punto y se apaga
const Onda: React.FC<{ x: number; y: number; t: number; desde: number; r0: number; r1: number; color: string; grosor: number }> = ({ x, y, t, desde, r0, r1, color, grosor }) => {
  const p = interpolate(t, [desde, desde + 0.9], [0, 1], fijo);
  if (p <= 0 || p >= 1) return null;
  const r = interpolate(p, [0, 1], [r0, r1], { easing: Easing.out(Easing.cubic) });
  return <div style={{ position: 'absolute', left: pct(x), top: pct(y), width: r * 2, height: r * 2, marginLeft: -r, marginTop: -r, borderRadius: '50%',
    border: `${grosor}px solid ${color}`, opacity: interpolate(p, [0, 0.15, 1], [0, 0.9, 0]) }} />;
};

// Aparece con un pequeño salto
const salto = (t: number, desde: number) => ({
  scale: interpolate(t, [desde, desde + 0.18, desde + 0.3], [0.4, 1.08, 1], { ...fijo, easing: Easing.out(Easing.quad) }),
  opacity: interpolate(t, [desde, desde + 0.12], [0, 1], fijo),
});

const Mensaje: React.FC<{ x: number; y: number; t: number; desde: number }> = ({ x, y, t, desde }) => {
  const s = salto(t, desde);
  return (
    <div style={{ position: 'absolute', left: pct(x), top: pct(y), width: 210, height: 70, borderRadius: 24, background: '#FFFFFF', border: `4px solid ${TINTA}`,
      boxShadow: '0 8px 18px rgba(0,0,0,.35)', scale: s.scale, opacity: s.opacity, transformOrigin: '20% 100%',
      translate: `0 ${interpolate(t, [desde, desde + 1.2], [18, 0], { ...fijo, easing: Easing.out(Easing.quad) })}px` }}>
      <div style={{ position: 'absolute', left: 16, top: 17, width: 30, height: 30, borderRadius: '50%', background: '#4CC38A', border: `3px solid ${TINTA}` }} />
      <div style={{ position: 'absolute', left: 60, top: 18, width: 124, height: 11, borderRadius: 6, background: '#C9CFDC' }} />
      <div style={{ position: 'absolute', left: 60, top: 38, width: 88, height: 11, borderRadius: 6, background: '#C9CFDC' }} />
    </div>
  );
};

// Motas de polvo en la luz de la mañana
const Polvo: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 16 }, (_, i) => {
      const x0 = 0.08 + random(`px${i}`) * 0.5, y0 = 0.1 + random(`py${i}`) * 0.45, r = 3 + random(`pr${i}`) * 4, fase = random(`pf${i}`) * 6;
      return <div key={i} style={{ position: 'absolute', left: pct(x0), top: pct(y0), width: r * 2, height: r * 2, borderRadius: '50%', background: '#FFF3D1',
        filter: 'blur(1.5px)', mixBlendMode: 'screen', opacity: 0.35 + 0.35 * Math.sin(t * 1.3 + fase) ** 2,
        translate: `${Math.sin(t * 0.7 + fase) * 14}px ${-t * 12}px` }} />;
    })}
  </>
);

// Chispas del taladro de The Engine
const Chispas: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <>
    {Array.from({ length: 12 }, (_, i) => {
      const vida = 0.55, desfase = random(`cd${i}`) * vida, ciclo = Math.floor((t + desfase) / vida), p = ((t + desfase) % vida) / vida;
      const ang = -Math.PI * (0.1 + 0.8 * random(`ca${i}-${ciclo}`)), largo = 60 + 70 * random(`cl${i}-${ciclo}`);
      return <div key={i} style={{ position: 'absolute', left: pct(x), top: pct(y), width: 16, height: 4, marginTop: -2, borderRadius: 2, background: '#FFEFB0',
        boxShadow: '0 0 8px #FFB84D', opacity: t < 0 ? 0 : 1 - p, rotate: `${ang}rad`, transformOrigin: '0 50%',
        translate: `${Math.cos(ang) * largo * p}px ${Math.sin(ang) * largo * p + 40 * p * p}px` }} />;
    })}
  </>
);

// La luz de la tarde que entra por la ventana
const Sol: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', left: '-30%', top: '-20%', width: '120%', height: '90%', rotate: '-28deg', filter: 'blur(22px)', mixBlendMode: 'screen',
    opacity: 0.32 + 0.06 * Math.sin(t * 1.2),
    background: 'repeating-linear-gradient(90deg, rgba(255,190,110,0) 0px, rgba(255,190,110,.55) 60px, rgba(255,190,110,0) 150px, rgba(255,190,110,0) 230px)',
    translate: `${t * 14}px 0` }} />
);

const Check: React.FC<{ x: number; y: number; t: number; desde: number }> = ({ x, y, t, desde }) => {
  const s = salto(t, desde);
  return (
    <svg viewBox="0 0 40 40" width={64} height={64} style={{ position: 'absolute', left: pct(x), top: pct(y), marginLeft: -32, marginTop: -32, scale: s.scale, opacity: s.opacity,
      filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.35))' }}>
      <circle cx="20" cy="20" r="17" fill="#3FA56B" stroke={TINTA} strokeWidth="3" />
      <path d="M12 20.5l5.5 5.5L28.5 14" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// Lo que se mueve dentro de cada dibujo (t: segundos desde que empieza la escena; negativo durante el fundido de entrada)
const Detalles: React.FC<{ detalle: Detalle; t: number }> = ({ detalle, t }) => {
  switch (detalle) {
    case 'lampara':
      return <><Brillo x={0.26} y={0.44} r={230} color="rgba(255,196,120,.7)" fuerza={0.55} t={t} /><Brillo x={0.2} y={0.6} r={150} color="rgba(170,215,255,.6)" fuerza={0.35} t={t} ritmo={0.9} /></>;
    case 'mensajes':
      return <><Brillo x={0.25} y={0.52} r={170} color="rgba(170,215,255,.6)" fuerza={0.4} t={t} /><Mensaje x={0.06} y={0.36} t={t} desde={0.35} /><Mensaje x={0.12} y={0.3} t={t} desde={0.95} /><Mensaje x={0.04} y={0.24} t={t} desde={1.55} /></>;
    case 'polvo':
      return <Polvo t={t} />;
    case 'letrero':
      return <Brillo x={0.65} y={0.28} r={300} color="rgba(190,220,255,.55)" fuerza={0.6} t={t} ritmo={0.5} />;
    case 'lampara-plano':
      return <Brillo x={0.38} y={0.36} r={210} color="rgba(255,196,120,.7)" fuerza={0.5} t={t} />;
    case 'circulo':
      return <><Onda x={0.49} y={0.46} t={t} desde={0.35} r0={95} r1={200} color={C.rojo} grosor={7} /><Onda x={0.49} y={0.46} t={t} desde={1.25} r0={95} r1={200} color={C.rojo} grosor={7} /></>;
    case 'chispas':
      return <><Brillo x={0.37} y={0.62} r={170} color="rgba(255,200,110,.8)" fuerza={0.45 + 0.35 * random(`fl${Math.round(t * 12)}`)} t={0} /><Chispas x={0.37} y={0.62} t={t} /></>;
    case 'formulario':
      return <><Onda x={0.55} y={0.605} t={t} desde={0.45} r0={10} r1={110} color="#FFFFFF" grosor={6} /><Brillo x={0.2} y={0.58} r={200} color="rgba(170,215,255,.6)" fuerza={interpolate(t, [0.9, 1.3], [0, 0.6], fijo)} t={t} /><Check x={0.3} y={0.5} t={t} desde={1.1} /></>;
    case 'sol':
      return <Sol t={t} />;
    case 'puerta':
      return <Brillo x={0.5} y={0.52} r={330} color="rgba(255,205,140,.6)" fuerza={0.5} t={t} ritmo={0.4} />;
  }
};

export const Subtitulo: React.FC<{ texto: string; t: number; dura: number; arriba?: string }> = ({ texto, t, dura, arriba = '69%' }) => {
  const entra = interpolate(t, [0.15, 0.45], [0, 1], { ...fijo, easing: Easing.out(Easing.quad) });
  const sale = interpolate(t, [dura - 0.3, dura - 0.1], [1, 0], fijo);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: arriba, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 80, lineHeight: 1.1,
      letterSpacing: -0.5, color: C.resaltador, WebkitTextStroke: `14px ${C.noche}`, paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(11,21,51,.55)',
      opacity: Math.min(entra, sale), translate: `0 ${(1 - entra) * 24}px` }}>{texto}</div>
  );
};

const Escena: React.FC<{ e: (typeof ESCENAS)[number]; inicio: number; fin: number }> = ({ e, inicio, fin }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const t = f / fps, p = t / (fin - inicio), propio = t - (e.desde - inicio);
  const zoom = interpolate(p, [0, 1], [e.camara.desde, e.camara.hasta], { easing: lento });
  const opacidad = e.desde === 0 ? 1 : interpolate(t, [0, FUNDE], [0, 1], fijo);
  return (
    <AbsoluteFill style={{ opacity: opacidad }}>
      <AbsoluteFill style={{ scale: zoom, transformOrigin: `${pct(e.camara.foco[0])} ${pct(e.camara.foco[1])}` }}>
        <Img src={staticFile(`dibujos/escena-${e.n}.webp`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <Detalles detalle={e.detalle} t={propio} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(11,21,51,0) 55%, rgba(11,21,51,.35) 100%)' }} />
      <Subtitulo texto={e.subtitulo} t={propio} dura={e.hasta - e.desde} />
    </AbsoluteFill>
  );
};

export const Cierre: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const entra = interpolate(t, [0, FUNDE], [0, 1], fijo);
  const logo = interpolate(t, [0.2, 0.9], [0, 1], { ...fijo, easing: Easing.out(Easing.cubic) });
  const web = interpolate(t, [0.7, 1.2], [0, 1], { ...fijo, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: entra }}>
      <Noche>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 56, paddingBottom: 120 }}>
          <div style={{ opacity: logo, scale: 0.94 + 0.06 * logo }}><Logo alto={150} color={C.papel} /></div>
          <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 60, color: C.cielo, letterSpacing: 2, opacity: web, translate: `0 ${(1 - web) * 16}px` }}>biplot.cl</div>
        </AbsoluteFill>
      </Noche>
    </AbsoluteFill>
  );
};

// La música entra suave, queda bajo la voz y sube un poco cuando la voz termina, antes de apagarse. Trae su propio
// final (el acorde a los 26,7 s), así que se repite un compás (4 tiempos a 72 por minuto) antes de que suba: el acorde
// cae cuando la voz dice «biplot punto ce ele». El corte va justo en un tiempo, con un cruce de dos cuadros.
const CORTE = 371, COMPAS = 100; // en cuadros: 12,37 s del video, justo antes de un tiempo; 3,33 s de música
const musica = (f: number) => {
  const t = f / FPS;
  return interpolate(t, [0, 0.8], [0, 1], fijo) * interpolate(t, [VOZ_TERMINA - 0.2, VOZ_TERMINA + 0.4], [0.24, 0.5], fijo) * interpolate(t, [TOTAL - 1.1, TOTAL], [1, 0], fijo);
};
export const Musica: React.FC = () => (
  <>
    <Sequence durationInFrames={CORTE + 2} name="Música"><Audio src={staticFile('dibujos/musica.mp3')} volume={(f) => musica(f) * interpolate(f, [CORTE, CORTE + 2], [1, 0], fijo)} /></Sequence>
    <Sequence from={CORTE} name="Música (un compás otra vez)">
      <Audio src={staticFile('dibujos/musica.mp3')} trimBefore={CORTE - COMPAS} volume={(f) => musica(f + CORTE) * interpolate(f, [0, 2], [0, 1], fijo)} />
    </Sequence>
  </>
);

export const Marta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.noche }}>
    {ESCENAS.map((e) => {
      const inicio = Math.max(0, e.desde - FUNDE / 2), fin = Math.min(TOTAL, e.hasta + FUNDE / 2);
      return (
        <Sequence key={e.n} from={Math.round(inicio * FPS)} durationInFrames={Math.round((fin - inicio) * FPS)} name={`${e.n}. ${e.subtitulo}`}>
          <Escena e={e} inicio={inicio} fin={fin} />
        </Sequence>
      );
    })}
    <Sequence from={Math.round((CIERRE - FUNDE / 2) * FPS)} name="Cierre"><Cierre /></Sequence>
    <Sequence from={Math.round(VOZ_ENTRA * FPS)} name="Voz"><Audio src={staticFile('dibujos/voz.mp3')} /></Sequence>
    <Musica />
  </AbsoluteFill>
);
