// «Pasa, la oficina está abierta»: el reel del equipo en 30 s, con el elenco 2027, la oficina de noche y la marca v2.
// Cuatro escenas que se funden una en la otra. La misma pieza sirve en vertical (9:16, TikTok y Reels) y en horizontal.
import React from 'react';
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { G } from './guion';
import { Cierre, Equipo as Juntos, Inicio, Oficina, Problema } from './escenas';

export const FPS = 30;
export const DURACION = Math.round(G.total * FPS);

// Un tramo del guion: empieza medio fundido antes de su momento y termina medio fundido después, y entra fundiéndose
// sobre el anterior (salvo el primero)
const Tramo: React.FC<{ desde: number; hasta: number; nombre: string; children: React.ReactNode }> = ({ desde, hasta, nombre, children }) => {
  const { fps } = useVideoConfig();
  const inicio = Math.max(0, desde - G.FUNDE / 2), fin = Math.min(G.total, hasta + G.FUNDE / 2);
  return (
    <Sequence from={Math.round(inicio * fps)} durationInFrames={Math.round((fin - inicio) * fps)} name={nombre}>
      <Inicio.Provider value={inicio}><Fundido primero={desde === 0}>{children}</Fundido></Inicio.Provider>
    </Sequence>
  );
};
const Fundido: React.FC<{ primero: boolean; children: React.ReactNode }> = ({ primero, children }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  return <AbsoluteFill style={{ opacity: primero ? 1 : interpolate(f / fps, [0, G.FUNDE], [0, 1], { extrapolateRight: 'clamp' }) }}>{children}</AbsoluteFill>;
};

export const Equipo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#0B1533' }}>
    <Tramo desde={0} hasta={G.oficina} nombre="El problema"><Problema /></Tramo>
    <Tramo desde={G.oficina} hasta={G.equipo} nombre="La oficina"><Oficina /></Tramo>
    <Tramo desde={G.equipo} hasta={G.cierre} nombre="El equipo"><Juntos /></Tramo>
    <Tramo desde={G.cierre} hasta={G.total} nombre="Cierre"><Cierre /></Tramo>
    <Audio src={staticFile('audio/equipo.wav')} />
  </AbsoluteFill>
);
