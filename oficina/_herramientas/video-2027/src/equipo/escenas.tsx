// Las escenas del video del equipo. Cada una mide su tiempo en segundos desde su propio comienzo (s), con los mismos
// momentos del guion (guion.ts), así la imagen cae junto con los golpes y las voces de la música.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, Logo, MONO, Noche, Papel, SANS, useCuadro } from '../marca';
import { COMPAS, DURA, EQUIPO, G, INTRO, MOTOR, PULSO, type Personaje } from './guion';

const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);          // entra rápido y se posa
const REBOTE = Easing.bezier(0.34, 1.56, 0.64, 1);     // se pasa un poco y vuelve
const useSegundos = () => { const f = useCurrentFrame(); const { fps } = useCuadro(); return f / fps; };
// Lo que se lleva escrito de una línea que se escribe desde t, a tantas letras por segundo
const escrito = (texto: string, s: number, t: number, letras: number) => texto.slice(0, Math.max(0, Math.floor((s - t) * letras)));
const ELENCO = (id: string) => staticFile(`elenco/${id}.webp`);
const CARA = (id: string) => staticFile(`elenco/caras/${id}.webp`);
const PLACA = (nombre: string) => staticFile(`placas/${nombre}.jpg`);

/* ───────── Intro: el problema, en cuatro frases ───────── */

const Palabras: React.FC<{ texto: string; s: number; t: number; tam: number; color?: string; resaltar?: number }> = ({ texto, s, t, tam, color = C.papel, resaltar }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: tam * 0.26, position: 'relative' }}>
    {resaltar !== undefined && (
      // El resaltador amarillo que pasa por detrás de la palabra
      <div style={{ position: 'absolute', left: -tam * 0.08, top: tam * 0.2, height: tam * 0.82, backgroundColor: C.resaltador,
        width: `${interpolate(s, [resaltar, resaltar + 0.32], [0, 104], { ...CL, easing: SUAVE })}%` }} />
    )}
    {texto.split(' ').map((p, i) => (
      <span key={i} style={{ position: 'relative', display: 'inline-block', fontFamily: SANS, fontWeight: 700, fontSize: tam, lineHeight: 1.1, letterSpacing: '-0.025em',
        color: resaltar !== undefined && s >= resaltar + 0.12 ? C.tinta : color,
        opacity: interpolate(s, [t + i * 0.06, t + i * 0.06 + 0.18], [0, 1], CL),
        translate: `0 ${interpolate(s, [t + i * 0.06, t + i * 0.06 + 0.45], [tam * 0.45, 0], { ...CL, easing: SUAVE })}px` }}>{p}</span>
    ))}
  </div>
);

// La planilla que no cuadra: las celdas se marcan una a una y el total da error
const Planilla: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const { u } = useCuadro();
  const filas = [['Pedido', 'Cant.', 'Precio', 'Total'], ['1042', '12', '4.990', '59.880'], ['1043', '8', '12.500', '100.000'], ['1044', '—', '7.990', '?'],
    ['1045', '30', '1.250', '37.500'], ['1046', '5', '19.900', '99.500'], ['TOTAL', '', '', '#¡REF!']];
  const malas = ['3-1', '3-3', '5-3', '6-3'];
  return (
    <div style={{ width: 640 * u, backgroundColor: C.papel, borderRadius: 18 * u, padding: 22 * u, boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,.45)`,
      scale: interpolate(s, [t, t + 0.5], [0.9, 1], { ...CL, easing: SUAVE }), opacity: interpolate(s, [t, t + 0.2], [0, 1], CL), rotate: '-2deg' }}>
      {filas.map((fila, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.1fr .8fr 1fr 1.2fr', borderBottom: i < filas.length - 1 ? `${1.5 * u}px solid ${C.cuadricula}` : 'none' }}>
          {fila.map((c, j) => {
            const mala = malas.indexOf(`${i}-${j}`), marca = mala >= 0 && s >= t + 0.55 + mala * 0.22, total = i === filas.length - 1 && j === 3;
            return (
              <div key={j} style={{ fontFamily: i === 0 ? SANS : MONO, fontWeight: i === 0 || i === filas.length - 1 ? 700 : 500, fontSize: 26 * u, padding: `${12 * u}px ${10 * u}px`,
                color: total || marca ? C.rojo : i === 0 ? C.suave : C.tinta, textAlign: j ? 'right' : 'left',
                backgroundColor: marca ? 'rgba(226,58,46,.12)' : total && s > t + 1.3 && Math.floor(s * 4) % 2 ? 'rgba(226,58,46,.16)' : 'transparent',
                outline: marca ? `${2.5 * u}px solid ${C.rojo}` : 'none', outlineOffset: -3 * u }}>{c}</div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// Los chats que nadie ordena (un aviso por cada «tin» de la música) y las tareas que se repiten (un visto por «tic»)
const Chats: React.FC<{ s: number; t: number; segunda: number }> = ({ s, t, segunda }) => {
  const { u } = useCuadro();
  const largos = [0.7, 0.45, 0.85, 0.5, 0.62, 0.38, 0.78, 0.55, 0.42, 0.7, 0.5, 0.66];
  return (
    <div style={{ position: 'relative', width: 600 * u, height: 640 * u, opacity: interpolate(s, [t, t + 0.15], [0, 1], CL) }}>
      {largos.map((l, i) => {
        const ti = 4.86 + i * 0.085, der = i % 3 === 1;
        return (
          <div key={i} style={{ position: 'absolute', top: i * 44 * u, [der ? 'right' : 'left']: 0, width: `${l * 100}%`, height: 36 * u, borderRadius: 18 * u,
            backgroundColor: der ? C.cielo : C.azul, opacity: s >= ti ? 0.95 - i * 0.03 : 0, scale: interpolate(s, [ti, ti + 0.12], [0.6, 1], { ...CL, easing: REBOTE }),
            transformOrigin: der ? 'right center' : 'left center' }} />
        );
      })}
      <div style={{ position: 'absolute', left: 40 * u, top: 250 * u, width: 520 * u, backgroundColor: C.papel, borderRadius: 18 * u, padding: `${18 * u}px ${24 * u}px`,
        boxShadow: `0 ${24 * u}px ${60 * u}px rgba(0,0,0,.5)`, opacity: interpolate(s, [segunda, segunda + 0.15], [0, 1], CL),
        translate: `0 ${interpolate(s, [segunda, segunda + 0.4], [40 * u, 0], { ...CL, easing: SUAVE })}px` }}>
        {Array.from({ length: 7 }, (_, j) => {
          const tj = 6.05 + j * 0.13, hecho = s >= tj;
          return (
            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 16 * u, padding: `${7 * u}px 0` }}>
              <div style={{ width: 28 * u, height: 28 * u, borderRadius: 7 * u, border: `${3 * u}px solid ${hecho ? C.tinta : C.cuadricula}`, backgroundColor: hecho ? C.tinta : 'transparent',
                color: C.papel, fontSize: 20 * u, lineHeight: `${22 * u}px`, textAlign: 'center', fontFamily: SANS, fontWeight: 700 }}>{hecho ? '✓' : ''}</div>
              <span style={{ fontFamily: SANS, fontSize: 26 * u, color: hecho ? C.suave : C.tinta, textDecoration: hecho ? 'line-through' : 'none' }}>Copiar el pedido a la planilla</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Intro: React.FC = () => {
  const s = useSegundos(), { u, vertical } = useCuadro();
  return (
    <Noche>
      {INTRO.map((c, k) => {
        const visible = interpolate(s, [c.t - 0.05, c.t + 0.1, c.fin, c.fin + 0.12], [0, 1, 1, 0], CL);
        if (!visible) return null;
        const tam = (vertical ? 92 : 104) * u, segunda = c.segunda ?? c.t;
        return (
          <AbsoluteFill key={k} style={{ opacity: visible, flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'flex-start' : 'center',
            justifyContent: vertical ? 'center' : 'space-between', padding: vertical ? `0 ${80 * u}px` : `0 ${150 * u}px`, gap: 80 * u }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: tam * 0.12, width: vertical || !(c.planillas || c.chats) ? '100%' : '52%' }}>
              <Palabras texto={c.lineas[0]} s={s} t={c.t} tam={tam} />
              {c.lineas[1] && <Palabras texto={c.lineas[1]} s={s} t={segunda} tam={tam} color={k === 2 ? C.cielo : C.papel} resaltar={k === 3 ? segunda + 0.1 : undefined} />}
            </div>
            {c.planillas && <Planilla s={s} t={c.t + 0.15} />}
            {c.chats && <Chats s={s} t={c.t} segunda={segunda} />}
          </AbsoluteFill>
        );
      })}
    </Noche>
  );
};

/* ───────── La oficina: el barrio de noche, el techo que se abre, BiPlot HQ ───────── */

export const Oficina: React.FC = () => {
  const s = useSegundos() + G.braam, { u, vertical, width } = useCuadro();
  // La cámara: el golpe la acerca de un salto y después empuja despacio hacia la oficina
  const zoom = interpolate(s, [G.braam, G.braam + 0.6, G.equipo], [1.2, 1.08, 1.26], { ...CL, easing: Easing.bezier(0.2, 0.8, 0.3, 1) });
  const foco = vertical ? '36% 42%' : '40% 42%';
  const imagen = (nombre: string, opacidad: number) => (
    <Img src={PLACA(nombre)} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: foco, opacity: opacidad, scale: zoom, transformOrigin: foco }} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche, overflow: 'hidden' }}>
      {imagen('barrio', interpolate(s, [G.braam, G.braam + 0.08], [0, 1], CL))}
      {imagen('barrio-abierto', interpolate(s, [G.techo, G.techo + 0.35], [0, 1], CL))}
      {/* El destello de cada golpe */}
      <AbsoluteFill style={{ backgroundColor: C.papel, opacity: Math.max(interpolate(s, [G.braam, G.braam + 0.25], [0.45, 0], CL), interpolate(s, [G.techo - 0.01, G.techo, G.techo + 0.3], [0, 0.35, 0], CL)) }} />
      {/* El título: la noche sube desde abajo para que se lea */}
      <AbsoluteFill style={{ background: vertical ? 'linear-gradient(0deg, rgba(11,21,51,.95) 8%, rgba(11,21,51,.55) 45%, rgba(11,21,51,0) 70%)'
        : 'linear-gradient(90deg, rgba(11,21,51,.92) 0%, rgba(11,21,51,.6) 38%, rgba(11,21,51,0) 62%)', opacity: interpolate(s, [G.titulo - 0.2, G.titulo + 0.3], [0, 1], CL) }} />
      <AbsoluteFill style={{ justifyContent: vertical ? 'flex-end' : 'center', padding: vertical ? `0 ${80 * u}px ${260 * u}px` : `0 ${150 * u}px` }}>
        <div style={{ fontFamily: MONO, fontSize: 30 * u, letterSpacing: '0.2em', color: C.cielo, opacity: interpolate(s, [G.titulo, G.titulo + 0.2], [0, 1], CL) }}>LA OFICINA DE BIPLOT</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 150 : 170) * u, letterSpacing: '-0.03em', lineHeight: 1.02, color: C.papel,
          opacity: interpolate(s, [G.titulo, G.titulo + 0.12], [0, 1], CL), scale: interpolate(s, [G.titulo, G.titulo + 0.5], [1.12, 1], { ...CL, easing: SUAVE }), transformOrigin: 'left center' }}>BiPlot HQ</div>
        <div style={{ height: 10 * u, backgroundColor: C.rojo, marginTop: 18 * u, width: interpolate(s, [G.titulo + 0.15, G.titulo + 0.6], [0, (vertical ? 0.5 : 0.24) * width], { ...CL, easing: SUAVE }) }} />
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 58 * u, color: C.niebla, marginTop: 34 * u, opacity: interpolate(s, [G.conoce, G.conoce + 0.25], [0, 1], CL),
          translate: `${interpolate(s, [G.conoce, G.conoce + 0.5], [-30 * u, 0], { ...CL, easing: SUAVE })}px 0` }}>Conoce al equipo <span style={{ color: C.rojo }}>→</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── El equipo: cada integrante, dos compases ───────── */

// Cómo va cada ilustración en el cuadro: las figuras de pie ocupan el alto; Plotty y Atlas, más anchos, se miden por el ancho
const FIGURA: Record<string, { alto: number; vertical: number; flota?: boolean; corre?: number }> = {
  plotty: { alto: 0.8, vertical: 0.42, flota: true }, atlas: { alto: 0.5, vertical: 0.32, flota: true, corre: 0.24 },
};

const Figura: React.FC<{ p: Personaje; s: number }> = ({ p, s }) => {
  const { u, vertical, height, width } = useCuadro(), f = FIGURA[p.id];
  const alto = (vertical ? f?.vertical ?? 0.57 : f?.alto ?? 0.95) * height;
  const flota = f?.flota ? Math.sin(s * 2.4) * 10 * u : 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: (f ? (vertical ? 0.12 : 0.07) : 0.0) * height,
      translate: `${vertical ? 0 : width * (f?.corre ?? 0.2)}px 0` }}>
      <Img src={ELENCO(p.id)} style={{ height: alto, maxWidth: (vertical ? 0.92 : 0.5) * width, objectFit: 'contain', filter: `drop-shadow(0 ${24 * u}px ${36 * u}px rgba(0,0,0,.5))`,
        opacity: interpolate(s, [0.3, 0.5], [0, 1], CL),
        translate: `${interpolate(s, [0.3, 0.95], [(vertical ? 0 : 160) * u, 0], { ...CL, easing: SUAVE })}px ${interpolate(s, [0.3, 0.95], [(vertical ? 120 : 0) * u, 0], { ...CL, easing: SUAVE }) + flota}px`,
        scale: f?.flota ? 1 : 1 + Math.sin(s * 1.9) * 0.004 }} />
    </AbsoluteFill>
  );
};

// La presentación de cada uno empieza 0,3 s antes de su corte: entra barriendo sobre la anterior y el corte cae justo
// cuando termina de entrar
export const ENTRA = 0.3;
export const Presentacion: React.FC<{ p: Personaje }> = ({ p }) => {
  const s = useSegundos(), { u, vertical, width, height } = useCuadro();
  const corte = ENTRA, habla = p.habla - p.t + ENTRA;
  const largo = p.nombre.length, anchoTexto = vertical ? width - 160 * u : width * 0.42;
  const tamNombre = Math.min((vertical ? 132 : 150) * u, anchoTexto / (largo * 0.56));
  const linea = escrito(p.linea, s, habla, p.letras), escribiendo = s < habla + p.linea.length / p.letras + 0.6;
  const tamPlaca = Math.min(560 * u, (vertical ? width * 0.95 : width * 0.62) / (p.placa.length * 0.62));
  const barrido = interpolate(s, [0, corte], [100, 0], { ...CL, easing: Easing.bezier(0.7, 0, 0.3, 1) });
  return (
    <>
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${barrido}%)`, backgroundColor: C.noche, overflow: 'hidden' }}>
      {/* Su rincón de la oficina, de fondo */}
      <Img src={PLACA('rincon-' + p.id)} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${3 * u}px) brightness(.62) saturate(.9)`,
        scale: interpolate(s, [0, DURA + ENTRA], [1.14, 1.04], CL) }} />
      <AbsoluteFill style={{ background: vertical ? 'linear-gradient(180deg, rgba(11,21,51,.96) 0%, rgba(11,21,51,.82) 30%, rgba(11,21,51,.25) 62%, rgba(11,21,51,.55) 100%)'
        : 'linear-gradient(90deg, rgba(11,21,51,.97) 0%, rgba(11,21,51,.86) 36%, rgba(11,21,51,.3) 70%, rgba(11,21,51,.5) 100%)' }} />
      {/* Su placa, gigante y calada, detrás de la figura */}
      <AbsoluteFill style={{ alignItems: vertical ? 'center' : 'flex-end', justifyContent: vertical ? 'center' : 'center', paddingRight: vertical ? 0 : 70 * u, paddingTop: vertical ? 0.2 * height : 0 }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: tamPlaca, lineHeight: 1, letterSpacing: '-0.04em', color: 'transparent', WebkitTextStroke: `${2.5 * u}px ${C.cielo}`,
          opacity: interpolate(s, [corte, corte + 0.4], [0, 0.3], CL), translate: `${interpolate(s, [corte, DURA + ENTRA], [40 * u, -40 * u], CL)}px 0` }}>{p.placa}</div>
      </AbsoluteFill>
      <Figura p={p} s={s} />
      {/* Su placa y su rol, su nombre (cae con el golpe) y su línea, que se escribe mientras habla */}
      <AbsoluteFill style={{ justifyContent: vertical ? 'flex-start' : 'center', padding: vertical ? `${190 * u}px ${80 * u}px` : `0 0 ${40 * u}px ${150 * u}px` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 * u, alignSelf: 'flex-start', border: `${2 * u}px solid rgba(157,195,255,.45)`, borderRadius: 999,
          padding: `${10 * u}px ${22 * u}px`, opacity: interpolate(s, [corte + 0.1, corte + 0.3], [0, 1], CL) }}>
          <div style={{ width: 14 * u, height: 14 * u, borderRadius: 99, backgroundColor: C.rojo }} />
          <span style={{ fontFamily: MONO, fontSize: 28 * u, letterSpacing: '0.16em', color: C.cielo }}>{p.placa} · {p.rol.toUpperCase()}</span>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: tamNombre, lineHeight: 1.04, letterSpacing: '-0.03em', color: C.papel, marginTop: 26 * u, whiteSpace: 'nowrap',
          opacity: interpolate(s, [corte + 0.28, corte + 0.36], [0, 1], CL), translate: `0 ${interpolate(s, [corte + 0.28, corte + 0.7], [-70 * u, 0], { ...CL, easing: REBOTE })}px` }}>{p.nombre}</div>
        {/* Su lema, debajo del nombre */}
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: (vertical ? 40 : 42) * u, lineHeight: 1.2, color: C.cielo, marginTop: 8 * u, maxWidth: anchoTexto,
          opacity: interpolate(s, [corte + 0.5, corte + 0.75], [0, 1], CL), translate: `${interpolate(s, [corte + 0.5, corte + 0.9], [-24 * u, 0], { ...CL, easing: SUAVE })}px 0` }}>{p.lema}</div>
        <div style={{ display: 'flex', gap: 18 * u, marginTop: 30 * u, maxWidth: anchoTexto, minHeight: 150 * u, opacity: interpolate(s, [habla - 0.15, habla], [0, 1], CL) }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 120 * u, lineHeight: 0.8, color: C.rojo }}>“</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: (vertical ? 54 : 56) * u, lineHeight: 1.22, color: C.papel }}>
            {linea}<span style={{ display: 'inline-block', width: 5 * u, height: 52 * u, marginLeft: 6 * u, translate: `0 ${8 * u}px`, backgroundColor: C.cielo,
              opacity: escribiendo && Math.floor(s * 3) % 2 === 0 ? 1 : 0 }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
    {/* El borde del barrido: la línea roja del medidor cruza el cuadro */}
    {barrido > 0 && barrido < 100 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${barrido}%`, width: 10 * u, translate: '-50% 0', backgroundColor: C.rojo }} />}
    </>
  );
};

// El medidor: la regla de las diez fases, debajo de las presentaciones, con la marca roja en la fase de quien habla
const FASE: Record<string, number> = { plotty: 0, lupe: 1, architect: 2, bucle: 3, engine: 4, grilla: 5, tamandua: 6, atlas: 9 };
export const Medidor: React.FC = () => {
  const s = useSegundos() + G.equipo - ENTRA, { u, vertical, width, height } = useCuadro();
  // Dónde va la marca: salta a la fase de cada uno en su corte; con Aby (prensa, sin fase) la regla se va
  let marca = 0;
  EQUIPO.forEach((p, i) => { const destino = FASE[p.id]; if (destino === undefined) return; const antes = i ? FASE[EQUIPO[i - 1].id] ?? destino : destino; if (s >= p.t - 0.1) marca = interpolate(s, [p.t - 0.1, p.t + 0.4], [antes, destino], { ...CL, easing: SUAVE }); });
  const aby = EQUIPO.find((p) => p.id === 'aby')!;
  const opacidad = interpolate(s, [G.equipo - 0.1, G.equipo + 0.3, aby.t - 0.1, aby.t + 0.2], [0, 1, 1, 0], CL);
  const ancho = vertical ? width - 160 * u : width * 0.4, x0 = vertical ? 80 * u : 150 * u, y = vertical ? 0.38 * height : height - 120 * u;
  return (
    <div style={{ position: 'absolute', left: x0, top: y, width: ancho, height: 60 * u, opacity: opacidad }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 3 * u, backgroundColor: 'rgba(157,195,255,.35)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, height: 3 * u, width: `${marca / 9 * 100}%`, backgroundColor: C.cielo }} />
      {MOTOR.map(([placa], i) => (
        <div key={placa} style={{ position: 'absolute', left: `${i / 9 * 100}%`, top: -8 * u, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * u }}>
          <div style={{ width: 3 * u, height: 18 * u, backgroundColor: i <= marca + 0.01 ? C.cielo : 'rgba(157,195,255,.45)' }} />
          <span style={{ fontFamily: MONO, fontSize: 20 * u, color: Math.abs(i - marca) < 0.5 ? C.papel : 'rgba(198,208,232,.6)' }}>{placa}</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: `${marca / 9 * 100}%`, top: -10 * u, translate: '-50% 0', width: 24 * u, height: 24 * u, borderRadius: 99, backgroundColor: C.rojo,
        boxShadow: `0 0 0 ${6 * u}px rgba(226,58,46,.25)` }} />
    </div>
  );
};

/* ───────── El motor: diez fases, un solo motor ───────── */

export const Motor: React.FC = () => {
  const s = useSegundos() + G.motor, { u, vertical, width, height } = useCuadro();
  const cols = vertical ? 1 : 5;
  const anchoCelda = vertical ? width - 160 * u : (width - 300 * u - 4 * 28 * u) / 5, altoCelda = vertical ? 112 * u : 250 * u;
  const x0 = vertical ? 80 * u : 150 * u, y0 = vertical ? 0.27 * height : 0.37 * height, gapX = vertical ? 0 : 28 * u, gapY = vertical ? 16 * u : 40 * u;
  const apilada = !vertical;
  // En zigzag: la primera fila de izquierda a derecha y la siguiente de vuelta, para que el hilo no se cruce
  const lugar = (i: number) => { const f = Math.floor(i / cols), c = f % 2 ? cols - 1 - (i % cols) : i % cols; return [x0 + c * (anchoCelda + gapX), y0 + f * (altoCelda + gapY)]; };
  const centros = MOTOR.map((_, i) => { const [x, y] = lugar(i); return [x + anchoCelda / 2, y + altoCelda / 2]; });
  const hilo = centros.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const th = G.motorPlacas + 9 * PULSO / 2 + 0.1;
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche, overflow: 'hidden' }}>
      <Img src={PLACA('oficina')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${6 * u}px) brightness(.4)`,
        scale: interpolate(s, [G.motor, G.elenco], [1.1, 1.2], CL) }} />
      <AbsoluteFill style={{ backgroundColor: 'rgba(11,21,51,.72)' }} />
      <div style={{ position: 'absolute', left: x0, top: vertical ? 0.12 * height : 0.16 * height, fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 110 : 120) * u, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
        <span style={{ color: C.papel, opacity: interpolate(s, [G.motor, G.motor + 0.1], [0, 1], CL) }}>Diez fases.</span>{vertical ? <br /> : ' '}
        <span style={{ color: C.cielo, opacity: interpolate(s, [G.motor + PULSO, G.motor + PULSO + 0.1], [0, 1], CL) }}>Un solo motor.</span>
      </div>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <path d={hilo} fill="none" stroke={C.rojo} strokeWidth={5 * u} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1"
          strokeDashoffset={interpolate(s, [th, G.motor + 4.2], [1, 0], { ...CL, easing: Easing.inOut(Easing.cubic) })} />
      </svg>
      {MOTOR.map(([placa, nombre, quien], i) => {
        const [x, y] = lugar(i), ti = G.motorPlacas + i * PULSO / 2, latido = interpolate(s, [G.motor + 4.2, G.motor + 4.5], [1.06, 1], CL);
        return (
          <div key={placa} style={{ position: 'absolute', left: x, top: y, width: anchoCelda, height: altoCelda, borderRadius: 22 * u, backgroundColor: C.tinta,
            border: `${2 * u}px solid rgba(157,195,255,.4)`, display: 'flex', flexDirection: apilada ? 'column' : 'row', alignItems: 'center', justifyContent: apilada ? 'center' : 'flex-start',
            gap: (apilada ? 12 : 24) * u, padding: `0 ${20 * u}px`, boxSizing: 'border-box', textAlign: apilada ? 'center' : 'left',
            opacity: interpolate(s, [ti, ti + 0.08], [0, 1], CL), scale: interpolate(s, [ti, ti + 0.3], [0.7, 1], { ...CL, easing: REBOTE }) * (s >= G.motor + 4.2 ? latido : 1) }}>
            <Img src={CARA(quien)} style={{ width: (apilada ? 112 : 82) * u, height: (apilada ? 112 : 82) * u, borderRadius: 99, backgroundColor: C.azul, border: `${3 * u}px solid ${C.cielo}`, flex: 'none' }} />
            <div style={{ display: 'flex', flexDirection: apilada ? 'column' : 'row', alignItems: 'baseline', gap: (apilada ? 4 : 20) * u, minWidth: 0 }}>
              <span style={{ fontFamily: MONO, fontSize: 28 * u, color: C.cielo, letterSpacing: '0.1em' }}>{placa}</span>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: (apilada ? (nombre.length > 14 ? 30 : 34) : 40) * u, lineHeight: 1.1, color: C.papel }}>{nombre}</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────── Todos juntos ───────── */

// Atlas va al final y flota sobre el grupo (es el que mira el negocio completo); Plotty, a la altura de la cintura
const EN_FILA = ['plotty', 'lupe', 'architect', 'bucle', 'engine', 'grilla', 'tamandua', 'aby', 'atlas'];
const FILAS_VERTICALES = [['plotty', 'lupe', 'architect', 'bucle', 'atlas'], ['engine', 'grilla', 'tamandua', 'aby']];
const ALTO_ELENCO: Record<string, number> = { plotty: 0.62, atlas: 0.46 };
const FLOTA_ELENCO: Record<string, number> = { plotty: 0.08, atlas: 0.5 };
export const Elenco: React.FC = () => {
  const s = useSegundos() + G.elenco, { u, vertical, height } = useCuadro();
  const filas = vertical ? FILAS_VERTICALES : [EN_FILA];
  const alto = vertical ? 0.3 * height : 0.52 * height;
  let k = 0;
  return (
    <Noche>
      <div style={{ position: 'absolute', left: 0, right: 0, top: vertical ? 0.12 * height : 0.1 * height, textAlign: 'center', fontFamily: SANS, fontWeight: 700,
        fontSize: (vertical ? 92 : 96) * u, lineHeight: 1.05, letterSpacing: '-0.03em', color: C.papel, padding: `0 ${80 * u}px`,
        opacity: interpolate(s, [G.elenco, G.elenco + 0.15], [0, 1], CL) }}>Del diagnóstico <span style={{ color: C.cielo }}>a la cosecha.</span></div>
      <AbsoluteFill style={{ flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: vertical ? 0.06 * height : 0.04 * height, gap: vertical ? 10 * u : 0 }}>
        {filas.map((fila, j) => (
          <div key={j} style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
            {fila.map((id, i) => {
              const ti = G.elenco + 0.05 + (k++) * 0.07, flota = (FLOTA_ELENCO[id] ?? 0) * alto + (FLOTA_ELENCO[id] ? Math.sin(s * 2.4 + i) * 8 * u : 0);
              return <Img key={id} src={ELENCO(id)} style={{ height: alto * (ALTO_ELENCO[id] ?? 1), marginLeft: i ? -(vertical ? 26 : 22) * u : 0, filter: `drop-shadow(0 ${14 * u}px ${24 * u}px rgba(0,0,0,.5))`,
                opacity: interpolate(s, [ti, ti + 0.12], [0, 1], CL), translate: `0 ${interpolate(s, [ti, ti + 0.5], [140 * u, 0], { ...CL, easing: SUAVE }) - flota}px` }} />;
            })}
          </div>
        ))}
      </AbsoluteFill>
      {/* El redoble termina en blanco: de ahí sale el cierre */}
      <AbsoluteFill style={{ backgroundColor: C.papel, opacity: interpolate(s, [G.cierre - 0.45, G.cierre], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }) }} />
    </Noche>
  );
};

/* ───────── El cierre y el remate de Plotty ───────── */

export const Cierre: React.FC = () => {
  const s = useSegundos() + G.cierre, { u, vertical, width, height } = useCuadro();
  // Cuando llega Plotty, la marca se corre para hacerle lugar
  const corre = interpolate(s, [G.remate, G.remate + 0.5], [0, 1], { ...CL, easing: SUAVE });
  const plottyAlto = (vertical ? 0.34 : 0.56) * height;
  const linea = escrito(G.remateLinea, s, G.remateHabla, G.remateLetras);
  return (
    <Papel>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 34 * u,
        translate: vertical ? `0 ${-0.2 * height * corre}px` : `${-0.2 * width * corre}px 0`, scale: 1 - 0.08 * corre }}>
        <div style={{ opacity: interpolate(s, [G.cierre, G.cierre + 0.1], [0, 1], CL), scale: interpolate(s, [G.cierre, G.cierre + 0.8], [1.3, 1], { ...CL, easing: SUAVE }) }}>
          <Logo alto={(vertical ? 170 : 200) * u} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 76 : 70) * u, letterSpacing: '-0.025em', color: C.tinta, textAlign: 'center', marginTop: 20 * u,
          opacity: interpolate(s, [G.cierre + COMPAS / 2, G.cierre + COMPAS / 2 + 0.2], [0, 1], CL),
          translate: `0 ${interpolate(s, [G.cierre + COMPAS / 2, G.cierre + COMPAS / 2 + 0.5], [24 * u, 0], { ...CL, easing: SUAVE })}px` }}>La oficina está abierta.</div>
        <div style={{ fontFamily: MONO, fontSize: 40 * u, color: C.suave, opacity: interpolate(s, [G.cierre + COMPAS, G.cierre + COMPAS + 0.2], [0, 1], CL) }}>biplot.cl/oficina</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40 * u, color: C.papel, backgroundColor: C.tinta, borderRadius: 999, padding: `${22 * u}px ${46 * u}px`, marginTop: 10 * u,
          opacity: interpolate(s, [G.cierre + COMPAS + 0.25, G.cierre + COMPAS + 0.45], [0, 1], CL),
          scale: interpolate(s, [G.cierre + COMPAS + 0.25, G.cierre + COMPAS + 0.7], [0.85, 1], { ...CL, easing: REBOTE }) }}>Agenda tu diagnóstico</div>
      </AbsoluteFill>
      {/* Plotty asoma y pregunta */}
      <div style={{ position: 'absolute', right: vertical ? undefined : 0.08 * width, left: vertical ? (width - plottyAlto * 900 / 1150) / 2 : undefined, bottom: 0,
        translate: `0 ${interpolate(s, [G.remate + 0.2, G.remate + 0.75], [plottyAlto * 1.05, 0], { ...CL, easing: REBOTE })}px` }}>
        <Img src={ELENCO('plotty')} style={{ height: plottyAlto, display: 'block', translate: `0 ${Math.sin(s * 2.4) * 8 * u + 0.06 * plottyAlto}px` }} />
        <div style={{ position: 'absolute', bottom: plottyAlto * 1.02, right: vertical ? undefined : -0.02 * width, left: vertical ? -0.12 * width : undefined,
          width: (vertical ? 0.78 : 0.3) * width, backgroundColor: C.tinta, color: C.papel, borderRadius: 28 * u, padding: `${24 * u}px ${30 * u}px`, boxSizing: 'border-box',
          fontFamily: SANS, fontWeight: 700, fontSize: 46 * u, lineHeight: 1.2, minHeight: 60 * u,
          opacity: interpolate(s, [G.remateHabla - 0.15, G.remateHabla], [0, 1], CL) }}>
          {linea || ' '}
          <div style={{ position: 'absolute', bottom: -22 * u, left: '42%', width: 0, height: 0, borderLeft: `${22 * u}px solid transparent`, borderRight: `${22 * u}px solid transparent`,
            borderTop: `${24 * u}px solid ${C.tinta}` }} />
        </div>
      </div>
    </Papel>
  );
};
