// Las escenas del reel del equipo. Cada una lee el tiempo en segundos del video entero (no de su tramo), con los
// mismos momentos del guion (guion.ts) que usa el sonido. Todo entra despacio y se funde: pocas cosas a la vez.
// Están pensadas para el vertical (9:16) y se acomodan solas al horizontal.
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, Logo, MONO, Noche, Papel, SANS, useCuadro } from '../marca';
import { EQUIPO, G, TEXTOS } from './guion';

const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);          // entra y se posa
const LENTO = Easing.bezier(0.45, 0, 0.55, 1);         // parte y termina despacio
// El segundo del video en que empieza el tramo (lo pone Equipo.tsx), para que cada escena lea el tiempo total
export const Inicio = createContext(0);
const useSegundos = () => { const f = useCurrentFrame(), { fps } = useCuadro(), inicio = useContext(Inicio); return f / fps + inicio; };
const ELENCO = (id: string) => staticFile(`elenco/${id}.webp`);
const PLACA = (nombre: string) => staticFile(`placas/${nombre}.jpg`);
// Aparece: se enciende y sube un poco, sin rebote
const aparece = (s: number, t: number, u: number, dur = 0.7) => ({
  opacity: interpolate(s, [t, t + dur * 0.6], [0, 1], CL),
  translate: `0 ${interpolate(s, [t, t + dur], [26 * u, 0], { ...CL, easing: SUAVE })}px`,
});

// Un titular de dos líneas; la segunda va en celeste, o se marca con el resaltador amarillo
const Titular: React.FC<{ lineas: string[]; tam: number; s: number; resaltar?: number; centro?: boolean }> = ({ lineas, tam, s, resaltar, centro }) => {
  const marca = resaltar === undefined ? 0 : interpolate(s, [resaltar, resaltar + 0.45], [0, 100], { ...CL, easing: LENTO });
  return (
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: tam, lineHeight: 1.1, letterSpacing: '-0.03em', color: C.papel, textAlign: centro ? 'center' : 'left' }}>
      <div>{lineas[0]}</div>
      <div style={{ position: 'relative', display: 'inline-block', color: resaltar === undefined ? C.cielo : C.papel }}>
        {resaltar !== undefined && <div style={{ position: 'absolute', left: '-0.08em', top: '0.18em', height: '0.84em', width: `calc(${marca}% + ${marca / 100 * 0.16}em)`, backgroundColor: C.resaltador }} />}
        <span style={{ position: 'relative' }}>{lineas[1]}</span>
        {/* La parte ya resaltada se lee en tinta */}
        {resaltar !== undefined && <span style={{ position: 'absolute', left: 0, top: 0, color: C.tinta, clipPath: `inset(0 ${100 - marca}% 0 0)` }}>{lineas[1]}</span>}
      </div>
    </div>
  );
};

/* ───────── El problema: la planilla que no cuadra, y que alguien ordena ───────── */

const FILAS = [['Pedido', 'Cant.', 'Precio', 'Total'], ['1042', '12', '4.990', '59.880'], ['1043', '8', '12.500', '100.000'], ['1044', '—', '7.990', '?'],
  ['1045', '30', '1.250', '37.500'], ['1046', '5', '19.900', '95.500'], ['TOTAL', '', '', '#¡REF!']];
// Las celdas malas, en el orden en que se marcan y se arreglan, con su valor bueno
const MALAS: [string, string][] = [['3-1', '20'], ['3-3', '159.800'], ['5-3', '99.500'], ['6-3', '456.680']];
const Planilla: React.FC<{ s: number }> = ({ s }) => {
  const { u } = useCuadro();
  return (
    <div style={{ width: 760 * u, backgroundColor: C.papel, borderRadius: 22 * u, padding: 26 * u, boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,.45)`,
      rotate: `${interpolate(s, [G.arreglos[0], G.arreglos[3] + 0.5], [-2, 0], { ...CL, easing: LENTO })}deg` }}>
      {FILAS.map((fila, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.1fr .8fr 1fr 1.2fr', borderBottom: i < FILAS.length - 1 ? `${1.5 * u}px solid ${C.cuadricula}` : 'none' }}>
          {fila.map((c, j) => {
            const k = MALAS.findIndex(([id]) => id === `${i}-${j}`);
            const rojo = k < 0 ? 0 : interpolate(s, [G.marcas[k], G.marcas[k] + 0.25], [0, 1], CL) * interpolate(s, [G.arreglos[k], G.arreglos[k] + 0.3], [1, 0], CL);
            const bien = k < 0 ? 0 : interpolate(s, [G.arreglos[k], G.arreglos[k] + 0.3], [0, 1], CL);
            const ultima = i === FILAS.length - 1;
            return (
              <div key={j} style={{ fontFamily: i === 0 ? SANS : MONO, fontWeight: i === 0 || ultima ? 700 : 500, fontSize: 31 * u, padding: `${13 * u}px ${10 * u}px`,
                color: rojo > 0.5 || (ultima && j === 3 && bien < 0.5) ? C.rojo : i === 0 ? C.suave : C.tinta, textAlign: j ? 'right' : 'left',
                backgroundColor: bien > 0 ? `rgba(157,195,255,${0.35 * bien})` : `rgba(226,58,46,${0.14 * rojo})`,
                boxShadow: `inset 0 0 0 ${3 * u}px rgba(226,58,46,${rojo})` }}>{k >= 0 && bien > 0.5 ? MALAS[k][1] : c}</div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Problema: React.FC = () => {
  const s = useSegundos(), { u, vertical } = useCuadro();
  const tam = (vertical ? 108 : 92) * u;
  // El primer titular ya está en el cuadro 0 (es la miniatura); el segundo lo reemplaza despacio
  const sale = interpolate(s, [G.ordenar - 0.4, G.ordenar], [1, 0], CL);
  return (
    <Noche>
      <AbsoluteFill style={{ flexDirection: vertical ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: (vertical ? 110 : 110) * u,
        padding: vertical ? `0 ${80 * u}px ${100 * u}px` : `0 ${150 * u}px`, scale: interpolate(s, [0, G.oficina + G.FUNDE], [1, 1.05], CL) }}>
        <div style={{ position: 'relative', width: vertical ? '100%' : '46%', height: tam * 2.25 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: sale }}><Titular lineas={TEXTOS.problema} tam={tam} s={s} /></div>
          <div style={{ position: 'absolute', inset: 0, ...aparece(s, G.ordenar, u, 0.8) }}><Titular lineas={TEXTOS.ordenar} tam={tam} s={s} resaltar={G.resaltar} /></div>
        </div>
        <Planilla s={s} />
      </AbsoluteFill>
    </Noche>
  );
};

/* ───────── La oficina: el barrio de noche, y el techo que se abre ───────── */

export const Oficina: React.FC = () => {
  const s = useSegundos(), { u, vertical, width } = useCuadro();
  // La cámara se acerca despacio todo el rato; en vertical, el barrio se encuadra en el techo y la oficina abierta, adentro
  const zoom = interpolate(s, [G.oficina - G.FUNDE, G.equipo + G.FUNDE], [1, 1.14], CL);
  const imagen = (nombre: string, opacidad: number, foco: string) => (
    <Img src={PLACA(nombre)} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: foco, opacity: opacidad, scale: zoom, transformOrigin: foco }} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche, overflow: 'hidden' }}>
      {imagen('barrio', 1, vertical ? '44% 40%' : '40% 42%')}
      {imagen('barrio-abierto', interpolate(s, [G.techo - 0.3, G.techo + 0.9], [0, 1], { ...CL, easing: LENTO }), vertical ? '38% 42%' : '40% 42%')}
      <AbsoluteFill style={{ background: vertical ? 'linear-gradient(0deg, rgba(11,21,51,.95) 10%, rgba(11,21,51,.55) 40%, rgba(11,21,51,0) 62%)'
        : 'linear-gradient(90deg, rgba(11,21,51,.92) 0%, rgba(11,21,51,.6) 38%, rgba(11,21,51,0) 62%)' }} />
      <AbsoluteFill style={{ justifyContent: vertical ? 'flex-end' : 'center', padding: vertical ? `0 ${80 * u}px ${420 * u}px` : `0 ${150 * u}px` }}>
        <div style={{ fontFamily: MONO, fontSize: 32 * u, letterSpacing: '0.2em', color: C.cielo, ...aparece(s, G.titulo, u) }}>LA OFICINA DE BIPLOT</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 160 : 170) * u, letterSpacing: '-0.03em', lineHeight: 1.02, color: C.papel, ...aparece(s, G.titulo + 0.2, u, 0.9) }}>BiPlot HQ</div>
        <div style={{ height: 10 * u, backgroundColor: C.rojo, marginTop: 18 * u, width: interpolate(s, [G.titulo + 0.5, G.titulo + 1.4], [0, (vertical ? 0.5 : 0.24) * width], { ...CL, easing: LENTO }) }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── El equipo, todos juntos ───────── */

// En vertical, como foto de grupo: atrás los cinco de pie y adelante, tapándoles las piernas, Plotty, Tamandúa y Atlas
// (que flota); en horizontal, una fila
const FILAS_VERTICALES = [['lupe', 'architect', 'bucle', 'engine', 'grilla'], ['plotty', 'tamandua', 'atlas']];
const ALTO: Record<string, number> = { plotty: 0.62, atlas: 0.46 };
const FLOTA: Record<string, number> = { plotty: 0.06, atlas: 0.22 };
export const Equipo: React.FC = () => {
  const s = useSegundos(), { u, vertical, height } = useCuadro();
  const filas = vertical ? FILAS_VERTICALES : [EQUIPO];
  const alto = vertical ? 0.33 * height : 0.52 * height;
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche, overflow: 'hidden' }}>
      {/* La oficina de fondo, desenfocada */}
      <Img src={PLACA('oficina')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${6 * u}px) brightness(.38) saturate(.85)`,
        scale: interpolate(s, [G.equipo - G.FUNDE, G.cierre + G.FUNDE], [1.12, 1.04], CL) }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,21,51,.85) 0%, rgba(11,21,51,.3) 45%, rgba(11,21,51,.75) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: vertical ? 0.14 * height : 0.09 * height, padding: `0 ${80 * u}px`, display: 'flex', justifyContent: 'center', ...aparece(s, G.lema, u, 0.9) }}>
        <Titular lineas={TEXTOS.equipo} tam={(vertical ? 100 : 84) * u} s={s} centro />
      </div>
      <AbsoluteFill style={{ flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: vertical ? 0.06 * height : 0.03 * height,
        scale: interpolate(s, [G.equipo, G.cierre + G.FUNDE], [1, 1.05], CL), transformOrigin: '50% 100%' }}>
        {filas.map((fila, j) => (
          <div key={j} style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', marginTop: j ? -0.3 * alto : 0 }}>
            {fila.map((id, i) => {
              const t = G.llegan + EQUIPO.indexOf(id) * G.paso, f = FLOTA[id] ?? 0;
              const flota = f * alto + (f ? Math.sin(s * 2 + i) * 8 * u : 0);
              return <Img key={id} src={ELENCO(id)} style={{ height: alto * (ALTO[id] ?? 1), marginLeft: i ? -(vertical ? 24 : 22) * u : 0, filter: `drop-shadow(0 ${14 * u}px ${24 * u}px rgba(0,0,0,.5))`,
                opacity: interpolate(s, [t, t + 0.5], [0, 1], CL), translate: `0 ${interpolate(s, [t, t + 1], [70 * u, 0], { ...CL, easing: SUAVE }) - flota}px` }} />;
            })}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── El cierre: la marca, la invitación y la pregunta de Plotty ───────── */

export const Cierre: React.FC = () => {
  const s = useSegundos(), { u, vertical, width, height } = useCuadro();
  // Cuando llega Plotty, la marca se corre despacio para hacerle lugar
  const corre = interpolate(s, [G.plotty - 0.2, G.plotty + 0.9], [0, 1], { ...CL, easing: LENTO });
  const plottyAlto = vertical ? 0.33 * height : 0.56 * height, plottyIzq = (width - plottyAlto * 900 / 1150) / 2;
  return (
    <Papel>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 34 * u,
        translate: vertical ? `0 ${-0.19 * height * corre}px` : `${-0.2 * width * corre}px 0`, scale: 1 - 0.06 * corre }}>
        <div style={{ opacity: interpolate(s, [G.logo, G.logo + 0.6], [0, 1], CL), scale: interpolate(s, [G.logo, G.logo + 1.2], [0.94, 1], { ...CL, easing: SUAVE }) }}>
          <Logo alto={(vertical ? 180 : 200) * u} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 80 : 70) * u, letterSpacing: '-0.025em', color: C.tinta, textAlign: 'center', marginTop: 20 * u,
          ...aparece(s, G.abierta, u) }}>La oficina está abierta.</div>
        <div style={{ fontFamily: MONO, fontSize: 42 * u, color: C.suave, ...aparece(s, G.url, u) }}>biplot.cl/oficina</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42 * u, color: C.papel, backgroundColor: C.tinta, borderRadius: 999, padding: `${24 * u}px ${50 * u}px`, marginTop: 10 * u,
          ...aparece(s, G.boton, u) }}>Agenda tu diagnóstico</div>
      </AbsoluteFill>
      {/* Plotty sube despacio y pregunta */}
      <div style={{ position: 'absolute', right: vertical ? undefined : 0.08 * width, left: vertical ? plottyIzq : undefined, bottom: 0,
        translate: `0 ${interpolate(s, [G.plotty, G.plotty + 1.1], [plottyAlto * 1.05, 0], { ...CL, easing: SUAVE })}px` }}>
        <Img src={ELENCO('plotty')} style={{ height: plottyAlto, display: 'block', translate: `0 ${Math.sin(s * 2) * 8 * u + 0.06 * plottyAlto}px` }} />
        {/* En vertical, el globo deja libre el borde derecho, donde la app pone sus botones */}
        <div style={{ position: 'absolute', bottom: plottyAlto * 1.02, right: vertical ? undefined : -0.02 * width, left: vertical ? 70 * u - plottyIzq : undefined,
          width: vertical ? width - 220 * u : 0.3 * width, backgroundColor: C.tinta, color: C.papel, borderRadius: 28 * u, padding: `${24 * u}px ${30 * u}px`, boxSizing: 'border-box',
          fontFamily: SANS, fontWeight: 700, fontSize: 50 * u, lineHeight: 1.2,
          opacity: interpolate(s, [G.pregunta, G.pregunta + 0.4], [0, 1], CL), scale: interpolate(s, [G.pregunta, G.pregunta + 0.7], [0.94, 1], { ...CL, easing: SUAVE }),
          transformOrigin: vertical ? '55% 100%' : '42% 100%' }}>
          {TEXTOS.pregunta}
          <div style={{ position: 'absolute', bottom: -22 * u, left: vertical ? '52%' : '42%', width: 0, height: 0, borderLeft: `${22 * u}px solid transparent`, borderRight: `${22 * u}px solid transparent`,
            borderTop: `${24 * u}px solid ${C.tinta}` }} />
        </div>
      </div>
    </Papel>
  );
};
