import React from 'react';
import { Composition, Folder } from 'remotion';
import { DURACION, Equipo, FPS } from './equipo/Equipo';
import { DURACION as DURACION_MARTA, Marta } from './dibujos/Marta';
import { FPS as FPS_MARTA } from './dibujos/guion';
import { Personajes } from './animado/Personajes';
import { CUADROS as CUADROS_TOMA1, FPS as FPS_TOMA1, Toma1 } from './animado/Toma1';

// Los videos de la nueva temporada de BiPlot.TV, con el elenco 2027 (antes de abrir: node preparar.mjs)
export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Dibujos">
      {/* «Son las once»: Marta y su pastelería, en dibujos animados. Vertical, 32 s, con voz y música (public/dibujos/) */}
      <Composition id="Marta" component={Marta} durationInFrames={DURACION_MARTA} fps={FPS_MARTA} width={1080} height={1920} />
    </Folder>
    <Folder name="Animado">
      {/* «Son las once» animado solo con código: la primera toma (el reloj, Marta escribiendo y los mensajes), de prueba */}
      <Composition id="Toma1" component={Toma1} durationInFrames={CUADROS_TOMA1} fps={FPS_TOMA1} width={1080} height={1920} />
      {/* La hoja de personajes dibujados con código, para revisarlos */}
      <Composition id="Personajes" component={Personajes} durationInFrames={60} fps={30} width={1920} height={1080} />
    </Folder>
    <Folder name="Equipo">
      {/* El reel: vertical, 30 s, para TikTok y Reels */}
      <Composition id="Equipo" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} />
      {/* En horizontal, para la tele de la oficina y la web */}
      <Composition id="EquipoHorizontal" component={Equipo} durationInFrames={DURACION} fps={FPS} width={1920} height={1080} />
    </Folder>
  </>
);
