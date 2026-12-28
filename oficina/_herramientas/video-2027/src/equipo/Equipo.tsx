// «Pasa, la oficina está abierta»: el equipo de BiPlot en ~75 s, con el elenco 2027, la oficina de noche y la marca v2.
// La misma pieza sirve en horizontal (16:9) y en vertical (9:16): las escenas se acomodan solas al cuadro.
import React from 'react';
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { DURA, EQUIPO, G } from './guion';
import { Cierre, Elenco, ENTRA, Intro, Medidor, Motor, Oficina, Presentacion } from './escenas';

export const FPS = 30;
export const DURACION = Math.ceil(G.total * FPS);

// Un tramo del guion, de desde a hasta (en segundos)
const Tramo: React.FC<{ desde: number; hasta: number; nombre: string; children: React.ReactNode }> = ({ desde, hasta, nombre, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(desde * fps)} durationInFrames={Math.round((hasta - desde) * fps)} name={nombre}>{children}</Sequence>;
};

export const Equipo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#0B1533' }}>
    <Tramo desde={0} hasta={G.braam} nombre="Intro"><Intro /></Tramo>
    <Tramo desde={G.braam} hasta={G.equipo} nombre="La oficina"><Oficina /></Tramo>
    {EQUIPO.map((p) => (
      <Tramo key={p.id} desde={p.t - ENTRA} hasta={p.t + DURA} nombre={p.nombre}><Presentacion p={p} /></Tramo>
    ))}
    <Tramo desde={G.equipo - ENTRA} hasta={G.motor} nombre="Medidor"><Medidor /></Tramo>
    <Tramo desde={G.motor} hasta={G.elenco} nombre="El motor"><Motor /></Tramo>
    <Tramo desde={G.elenco} hasta={G.cierre} nombre="Todos juntos"><Elenco /></Tramo>
    <Tramo desde={G.cierre} hasta={G.total} nombre="Cierre"><Cierre /></Tramo>
    <Audio src={staticFile('audio/equipo.wav')} />
  </AbsoluteFill>
);
