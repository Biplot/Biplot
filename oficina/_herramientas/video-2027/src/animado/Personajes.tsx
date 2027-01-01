// La hoja de personajes del video animado: los cuatro de pie, y caminando y mirando a la izquierda, para revisarlos.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ARCHITECT, CLIENTA, ENGINE, type Figura, MARTA, Persona, POSE, SUELO } from './figura';
import { caminata, mezclar, parpadeo, yDePie, zancada } from './anim';

const ELENCO: [string, Figura][] = [['Marta', MARTA], ['The Architect', ARCHITECT], ['The Engine', ENGINE], ['Clienta', CLIENTA]];

export const Personajes: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F8FB' }}>
      <svg width="100%" height="100%" viewBox={`-100 ${SUELO - 1000} 3600 2025`}>
        <rect x={-200} y={SUELO} width={4000} height={400} fill="#D3DEEC" />
        {ELENCO.map(([nombre, F], i) => {
          const quieto = { ...POSE, ojos: parpadeo(t, i), boca: 0.5 };
          const camina = mezclar(quieto, caminata(t / (zancada(F) / 480)), 1);
          return (
            <g key={nombre}>
              <Persona F={F} x={200 + i * 880} y={yDePie(F, quieto)} dir={1} p={quieto} />
              <Persona F={F} x={560 + i * 880} y={yDePie(F, camina)} dir={-1} p={camina} manoD={i === 2 ? 'pulgar' : 'puño'} manoI={i === 1 ? 'indice' : 'abierta'} />
              <text x={380 + i * 880} y={SUELO + 110} textAnchor="middle" fontFamily="DM Sans" fontWeight={700} fontSize={56} fill="#182A66">{nombre}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
