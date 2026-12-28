import React from 'react';
import { Composition, Folder } from 'remotion';
import { DURACION, Equipo, FPS, type PropsEquipo } from './equipo/Equipo';

// Los videos de la nueva temporada de BiPlot.TV, con el elenco 2027 (antes de abrir: node preparar.mjs)
export const RemotionRoot: React.FC = () => (
  <Folder name="Equipo">
    {/* El reel: vertical, 30 s, para TikTok y Reels */}
    <Composition id="Equipo" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} defaultProps={{ audio: 'completo' } as PropsEquipo} />
    {/* El mismo, sólo con los efectos (sin música), para usar un audio de TikTok o Instagram */}
    <Composition id="EquipoEfectos" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} defaultProps={{ audio: 'efectos' } as PropsEquipo} />
    {/* En horizontal, para la tele de la oficina y la web */}
    <Composition id="EquipoHorizontal" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1920} height={1080} defaultProps={{ audio: 'completo' } as PropsEquipo} />
  </Folder>
);
