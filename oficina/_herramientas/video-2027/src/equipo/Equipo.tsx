// «Pasa, la oficina está abierta»: el reel del equipo en 30 s, con el elenco 2027, la oficina de noche y la marca v2.
// La misma pieza sirve en vertical (9:16, TikTok y Reels) y en horizontal (16:9): las escenas se acomodan solas.
// audio: 'completo' (música y efectos) o 'efectos' (sólo los efectos, para ponerle encima un audio de la app).
import React from 'react';
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { DURA, EQUIPO, G } from './guion';
import { Cierre, Elenco, ENTRA, Intro, Medidor, Oficina, Presentacion } from './escenas';

export const FPS = 30;
export const DURACION = Math.round(G.total * FPS);
export type PropsEquipo = { audio: 'completo' | 'efectos' };

// Un tramo del guion, de desde a hasta (en segundos)
const Tramo: React.FC<{ desde: number; hasta: number; nombre: string; children: React.ReactNode }> = ({ desde, hasta, nombre, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(desde * fps)} durationInFrames={Math.round((hasta - desde) * fps)} name={nombre}>{children}</Sequence>;
};

export const Equipo: React.FC<PropsEquipo> = ({ audio }) => (
  <AbsoluteFill style={{ backgroundColor: '#0B1533' }}>
    <Tramo desde={0} hasta={G.oficina} nombre="El gancho"><Intro /></Tramo>
    <Tramo desde={G.oficina} hasta={G.equipo} nombre="La oficina"><Oficina /></Tramo>
    {EQUIPO.map((p) => (
      <Tramo key={p.id} desde={p.t - ENTRA} hasta={p.t + DURA} nombre={p.nombre}><Presentacion p={p} /></Tramo>
    ))}
    <Tramo desde={G.equipo - ENTRA} hasta={G.elenco} nombre="Medidor"><Medidor /></Tramo>
    <Tramo desde={G.elenco} hasta={G.cierre} nombre="Todos juntos"><Elenco /></Tramo>
    <Tramo desde={G.cierre} hasta={G.total} nombre="Cierre"><Cierre /></Tramo>
    <Audio src={staticFile(audio === 'efectos' ? 'audio/equipo-efectos.wav' : 'audio/equipo.wav')} />
  </AbsoluteFill>
);
