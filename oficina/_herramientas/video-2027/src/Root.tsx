import React from 'react';
import { Composition, Folder } from 'remotion';
import { DURACION, Equipo, FPS } from './equipo/Equipo';

// Los videos de la nueva temporada de BiPlot.TV, con el elenco 2027 (antes de abrir: node preparar.mjs)
export const RemotionRoot: React.FC = () => (
  <Folder name="Equipo">
    <Composition id="Equipo" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1920} height={1080} />
    <Composition id="EquipoVertical" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} />
  </Folder>
);
