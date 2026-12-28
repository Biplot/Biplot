// La marca v2 «El Medidor» en los videos: sus colores, DM Sans y DM Mono, el logotipo y el fondo de la noche
import React from 'react';
import { AbsoluteFill, staticFile, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/fonts';

// DM Sans (variable, 400 a 700) y DM Mono 500, desde public/fuentes/ (latín, licencia OFL): así se renderiza sin red
export const SANS = 'DM Sans', MONO = 'DM Mono';
loadFont({ family: SANS, url: staticFile('fuentes/DMSans.woff2'), weight: '400 700' });
loadFont({ family: MONO, url: staticFile('fuentes/DMMono-500.woff2'), weight: '500' });

export const C = {
  noche: '#0B1533', tinta: '#182A66', azul: '#1B2D6E', cielo: '#9DC3FF', papel: '#F6F8FB', rojo: '#E23A2E',
  resaltador: '#FFE14D', cuadricula: '#D3DEEC', suave: '#56618A', niebla: '#C6D0E8',
};

// Las medidas del cuadro: vertical (9:16) o no, y u, la unidad (1 = un lado corto de 1080 px)
export const useCuadro = () => {
  const { width, height, fps } = useVideoConfig();
  return { width, height, fps, vertical: height > width, u: Math.min(width, height) / 1080 };
};

// El logotipo: «BiPlot» en el color que se pida y la dona en rojo
export const Logo: React.FC<{ alto: number; color?: string }> = ({ alto, color = C.tinta }) => (
  <svg viewBox="0 -148 478.2 149.49" height={alto} width={alto * 478.2 / 149.49} aria-label="BiPlot">
    <path fill={color} d="M15.86 0L36.6 0L36.6 -148L15.86 -148L15.86 0ZM0 0L62.86 0L62.86 -21.36L0 -21.36L0 0ZM15.86 -65.64L62.86 -65.64L62.86 -87L15.86 -87L15.86 -65.64ZM0 -126.64L58.86 -126.64L58.86 -148L0 -148L0 -126.64ZM62.86 0C86.88 0 106.36 -19.48 106.36 -43.5C106.36 -67.52 86.88 -87 62.86 -87L62.86 -65.64C75.09 -65.64 85 -55.73 85 -43.5C85 -31.27 75.09 -21.36 62.86 -21.36ZM58.86 -65.64C81.6 -65.64 100.04 -84.08 100.04 -106.82C100.04 -129.56 81.6 -148 58.86 -148L58.86 -126.64C69.81 -126.64 78.68 -117.76 78.68 -106.82C78.68 -95.87 69.81 -87 58.86 -87ZM135.72 0L156.46 0L156.46 -100L135.72 -100L135.72 0ZM119.86 -80.77L156.46 -80.77L156.46 -100L119.86 -100L119.86 -80.77ZM119.86 0L172.32 0L172.32 -19.23L119.86 -19.23L119.86 0ZM146.09 -114C152.73 -114 158.12 -119.39 158.12 -126.03C158.12 -132.67 152.73 -138.06 146.09 -138.06C139.45 -138.06 134.06 -132.67 134.06 -126.03C134.06 -119.39 139.45 -114 146.09 -114ZM183.32 0L200.32 0L200.32 -148L183.32 -148L183.32 0ZM183.32 -64L229.32 -64L229.32 -81.51L183.32 -81.51L183.32 -64ZM183.32 -130.49L229.32 -130.49L229.32 -148L183.32 -148L183.32 -130.49ZM229.32 -64C252.52 -64 271.32 -82.8 271.32 -106C271.32 -129.2 252.52 -148 229.32 -148L229.32 -130.49C242.85 -130.49 253.81 -119.53 253.81 -106C253.81 -92.47 242.85 -81.51 229.32 -81.51ZM284.82 0L301.82 0L301.82 -148L284.82 -148L284.82 0ZM366.41 -101.39C338.91 -99.57 317.71 -76.42 318.32 -48.87C318.93 -21.31 341.12 0.88 368.67 1.49C396.23 2.09 419.38 -19.1 421.2 -46.6L403.63 -46.6C401.84 -28.8 386.55 -15.43 368.67 -16.03C350.79 -16.63 336.43 -30.98 335.84 -48.86C335.24 -66.75 348.61 -82.03 366.41 -83.82ZM444.2 0L461.2 0L461.2 -126L444.2 -126L444.2 0ZM431.2 -84.7L478.2 -84.7L478.2 -100L431.2 -100L431.2 -84.7Z" />
    <path fill={C.rojo} d="M421.2 -53.4C419.49 -79.16 398.97 -99.68 373.21 -101.39L373.21 -83.82C389.29 -82.2 402.01 -69.48 403.63 -53.4Z" />
  </svg>
);

// La noche de la oficina: el azul de fondo, la cuadrícula de puntos del papel milimetrado y una viñeta suave
export const Noche: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { u } = useCuadro();
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${C.azul} ${1.6 * u}px, transparent ${1.8 * u}px)`, backgroundSize: `${36 * u}px ${36 * u}px`, opacity: 0.9 }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(27,45,110,.55), rgba(11,21,51,0) 62%)' }} />
      {children}
    </AbsoluteFill>
  );
};

// El papel del cierre: blanco con la cuadrícula del medidor
export const Papel: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { u } = useCuadro();
  return (
    <AbsoluteFill style={{ backgroundColor: C.papel }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.cuadricula} ${1.2 * u}px, transparent ${1.2 * u}px), linear-gradient(90deg, ${C.cuadricula} ${1.2 * u}px, transparent ${1.2 * u}px)`, backgroundSize: `${54 * u}px ${54 * u}px`, opacity: 0.55 }} />
      {children}
    </AbsoluteFill>
  );
};
