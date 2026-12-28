// Las escenas del reel del equipo. Cada una mide su tiempo en segundos con los mismos momentos del guion (guion.ts),
// así la imagen cae junto con los golpes y los efectos del sonido. Están pensadas para el vertical (9:16) y se
// acomodan solas al horizontal.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, Logo, MONO, Noche, Papel, SANS, useCuadro } from '../marca';
import { DURA, EQUIPO, G, INTRO, MOTOR, type Personaje, type Tarjeta } from './guion';

const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);          // entra rápido y se posa
const REBOTE = Easing.bezier(0.34, 1.56, 0.64, 1);     // se pasa un poco y vuelve
const useSegundos = () => { const f = useCurrentFrame(); const { fps } = useCuadro(); return f / fps; };
// Lo que se lleva escrito de una línea que se escribe desde t, a tantas letras por segundo
const escrito = (texto: string, s: number, t: number, letras: number) => texto.slice(0, Math.max(0, Math.floor((s - t) * letras)));
const ELENCO = (id: string) => staticFile(`elenco/${id}.webp`);
const PLACA = (nombre: string) => staticFile(`placas/${nombre}.jpg`);

/* ───────── El gancho: un problema por segundo ───────── */

// Las palabras suben una tras otra; la primera tarjeta ya está casi entera en el primer cuadro (es la miniatura)
const Palabras: React.FC<{ texto: string; s: number; t: number; tam: number; color?: string; resaltar?: number }> = ({ texto, s, t, tam, color = C.papel, resaltar }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: tam * 0.26, position: 'relative' }}>
    {resaltar !== undefined && (
      // El resaltador amarillo que pasa por detrás de la palabra
      <div style={{ position: 'absolute', left: -tam * 0.08, top: tam * 0.2, height: tam * 0.82, backgroundColor: C.resaltador,
        width: `${interpolate(s, [resaltar, resaltar + 0.22], [0, 104], { ...CL, easing: SUAVE })}%` }} />
    )}
    {texto.split(' ').map((p, i) => (
      <span key={i} style={{ position: 'relative', display: 'inline-block', fontFamily: SANS, fontWeight: 700, fontSize: tam, lineHeight: 1.08, letterSpacing: '-0.03em',
        color: resaltar !== undefined && s >= resaltar + 0.08 ? C.tinta : color,
        opacity: interpolate(s, [t + i * 0.04, t + i * 0.04 + 0.1], [0, 1], CL),
        translate: `0 ${interpolate(s, [t + i * 0.04, t + i * 0.04 + 0.28], [tam * 0.4, 0], { ...CL, easing: SUAVE })}px` }}>{p}</span>
    ))}
  </div>
);

// La planilla que no cuadra: las celdas malas se marcan una a una y el total da error
const Planilla: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const { u } = useCuadro();
  const filas = [['Pedido', 'Cant.', 'Precio', 'Total'], ['1042', '12', '4.990', '59.880'], ['1043', '8', '12.500', '100.000'], ['1044', '—', '7.990', '?'],
    ['1045', '30', '1.250', '37.500'], ['1046', '5', '19.900', '99.500'], ['TOTAL', '', '', '#¡REF!']];
  const malas = ['3-1', '3-3', '5-3', '6-3'];
  return (
    <div style={{ width: 760 * u, backgroundColor: C.papel, borderRadius: 22 * u, padding: 26 * u, boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,.45)`,
      scale: interpolate(s, [t - 0.2, t + 0.25], [0.92, 1], { ...CL, easing: SUAVE }), rotate: '-2deg' }}>
      {filas.map((fila, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.1fr .8fr 1fr 1.2fr', borderBottom: i < filas.length - 1 ? `${1.5 * u}px solid ${C.cuadricula}` : 'none' }}>
          {fila.map((c, j) => {
            const mala = malas.indexOf(`${i}-${j}`), marca = mala >= 0 && s >= t + 0.25 + mala * 0.1, total = i === filas.length - 1 && j === 3;
            return (
              <div key={j} style={{ fontFamily: i === 0 ? SANS : MONO, fontWeight: i === 0 || i === filas.length - 1 ? 700 : 500, fontSize: 31 * u, padding: `${13 * u}px ${10 * u}px`,
                color: total || marca ? C.rojo : i === 0 ? C.suave : C.tinta, textAlign: j ? 'right' : 'left',
                backgroundColor: marca ? 'rgba(226,58,46,.14)' : 'transparent', outline: marca ? `${3 * u}px solid ${C.rojo}` : 'none', outlineOffset: -3 * u }}>{c}</div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// Los chats que nadie ordena: los avisos caen de a uno, cada vez más rápido
const Chats: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const { u } = useCuadro();
  const mensajes = ['¿Llegó el pedido?', 'Te mandé la planilla', '¿Cuál versión?', 'Urgente 🙏', '¿Quién lo tiene?', 'La final_v3', 'Ya lo pedí ayer', '¿Me confirmas?'];
  return (
    <div style={{ position: 'relative', width: 760 * u, height: 640 * u }}>
      {mensajes.map((m, i) => {
        const ti = t + 0.04 + i * 0.07, der = i % 3 === 1;
        return (
          <div key={i} style={{ position: 'absolute', top: i * 78 * u, [der ? 'right' : 'left']: 0, padding: `${14 * u}px ${24 * u}px`, borderRadius: 26 * u,
            borderBottomLeftRadius: der ? 26 * u : 6 * u, borderBottomRightRadius: der ? 6 * u : 26 * u,
            backgroundColor: der ? C.cielo : C.papel, color: C.tinta, fontFamily: SANS, fontWeight: 500, fontSize: 32 * u, whiteSpace: 'nowrap',
            opacity: s >= ti ? 1 : 0, scale: interpolate(s, [ti, ti + 0.12], [0.5, 1], { ...CL, easing: REBOTE }), transformOrigin: der ? 'right bottom' : 'left bottom' }}>{m}</div>
        );
      })}
    </div>
  );
};

// Las tareas que se repiten: la misma, una y otra vez, y cada una se marca
const Tareas: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const { u } = useCuadro();
  return (
    <div style={{ width: 760 * u, backgroundColor: C.papel, borderRadius: 22 * u, padding: `${22 * u}px ${30 * u}px`, boxShadow: `0 ${24 * u}px ${60 * u}px rgba(0,0,0,.5)`,
      scale: interpolate(s, [t, t + 0.25], [0.92, 1], { ...CL, easing: SUAVE }) }}>
      {Array.from({ length: 6 }, (_, j) => {
        const hecho = s >= t + 0.12 + j * 0.09;
        return (
          <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 20 * u, padding: `${11 * u}px 0` }}>
            <div style={{ width: 36 * u, height: 36 * u, borderRadius: 9 * u, border: `${3.5 * u}px solid ${hecho ? C.tinta : C.cuadricula}`, backgroundColor: hecho ? C.tinta : 'transparent',
              color: C.papel, fontSize: 26 * u, lineHeight: `${30 * u}px`, textAlign: 'center', fontFamily: SANS, fontWeight: 700, flex: 'none' }}>{hecho ? '✓' : ''}</div>
            <span style={{ fontFamily: SANS, fontSize: 32 * u, color: hecho ? C.suave : C.tinta, textDecoration: hecho ? 'line-through' : 'none' }}>Copiar el pedido a la planilla</span>
          </div>
        );
      })}
    </div>
  );
};

const Visual: React.FC<{ c: Tarjeta; s: number }> = ({ c, s }) =>
  c.visual === 'planilla' ? <Planilla s={s} t={c.t} /> : c.visual === 'chats' ? <Chats s={s} t={c.t} /> : c.visual === 'tareas' ? <Tareas s={s} t={c.t} /> : null;

export const Intro: React.FC = () => {
  const s = useSegundos(), { u, vertical } = useCuadro();
  // Cortes secos, uno por golpe; cada tarjeta entra con un empujón de cámara
  const c = INTRO.find((x) => s >= x.t && s < x.fin) ?? INTRO[INTRO.length - 1];
  const tam = (vertical ? 112 : 112) * u, empuje = interpolate(s, [c.t, c.fin], [1.04, 1], CL);
  return (
    <Noche>
      <AbsoluteFill style={{ flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'flex-start' : 'center', justifyContent: 'center',
        padding: vertical ? `0 ${80 * u}px ${120 * u}px` : `0 ${150 * u}px`, gap: (vertical ? 90 : 100) * u, scale: empuje }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: tam * 0.04, width: vertical || !c.visual ? '100%' : '48%' }}>
          {/* La primera tarjeta parte antes del cuadro 0, para que la miniatura ya diga algo */}
          <Palabras texto={c.lineas[0]} s={s} t={c.t === 0 ? -0.3 : c.t} tam={tam} />
          <Palabras texto={c.lineas[1]} s={s} t={(c.t === 0 ? -0.3 : c.t) + 0.08} tam={tam} color={c.resaltar ? C.papel : C.cielo} resaltar={c.resaltar} />
        </div>
        {c.visual && <div style={{ alignSelf: 'center' }}><Visual c={c} s={s} /></div>}
      </AbsoluteFill>
    </Noche>
  );
};

/* ───────── La oficina: el barrio de noche y el techo que se abre ───────── */

export const Oficina: React.FC = () => {
  const s = useSegundos() + G.oficina, { u, vertical, width } = useCuadro();
  // La cámara: el golpe la acerca de un salto y después empuja hacia la oficina
  // En vertical, el barrio cerrado se encuadra en el techo (BiPlot HQ) y el abierto, en la oficina por dentro
  const zoom = interpolate(s, [G.oficina, G.oficina + 0.4, G.equipo], vertical ? [1.12, 1, 1.12] : [1.22, 1.1, 1.3], { ...CL, easing: Easing.bezier(0.2, 0.8, 0.3, 1) });
  const imagen = (nombre: string, opacidad: number, foco: string) => (
    <Img src={PLACA(nombre)} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: foco, opacity: opacidad, scale: zoom, transformOrigin: foco }} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche, overflow: 'hidden' }}>
      {imagen('barrio', 1, vertical ? '44% 40%' : '40% 42%')}
      {imagen('barrio-abierto', interpolate(s, [G.techo, G.techo + 0.25], [0, 1], CL), vertical ? '38% 42%' : '40% 42%')}
      {/* El destello de cada golpe */}
      <AbsoluteFill style={{ backgroundColor: C.papel, opacity: Math.max(interpolate(s, [G.oficina, G.oficina + 0.2], [0.5, 0], CL), interpolate(s, [G.techo - 0.01, G.techo, G.techo + 0.25], [0, 0.4, 0], CL)) }} />
      {/* El título: la noche sube desde abajo para que se lea */}
      <AbsoluteFill style={{ background: vertical ? 'linear-gradient(0deg, rgba(11,21,51,.95) 10%, rgba(11,21,51,.55) 42%, rgba(11,21,51,0) 65%)'
        : 'linear-gradient(90deg, rgba(11,21,51,.92) 0%, rgba(11,21,51,.6) 38%, rgba(11,21,51,0) 62%)' }} />
      <AbsoluteFill style={{ justifyContent: vertical ? 'flex-end' : 'center', padding: vertical ? `0 ${80 * u}px ${420 * u}px` : `0 ${150 * u}px` }}>
        <div style={{ fontFamily: MONO, fontSize: 32 * u, letterSpacing: '0.2em', color: C.cielo }}>LA OFICINA DE BIPLOT</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 160 : 170) * u, letterSpacing: '-0.03em', lineHeight: 1.02, color: C.papel,
          scale: interpolate(s, [G.oficina, G.oficina + 0.4], [1.12, 1], { ...CL, easing: SUAVE }), transformOrigin: 'left center' }}>BiPlot HQ</div>
        <div style={{ height: 10 * u, backgroundColor: C.rojo, marginTop: 18 * u, width: interpolate(s, [G.oficina + 0.1, G.oficina + 0.5], [0, (vertical ? 0.5 : 0.24) * width], { ...CL, easing: SUAVE }) }} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64 * u, color: C.papel, marginTop: 34 * u, opacity: interpolate(s, [G.techo + 0.05, G.techo + 0.2], [0, 1], CL),
          translate: `${interpolate(s, [G.techo + 0.05, G.techo + 0.4], [-30 * u, 0], { ...CL, easing: SUAVE })}px 0` }}>Conoce al equipo <span style={{ color: C.rojo }}>→</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── El equipo: cada integrante, un compás ───────── */

// Cómo va cada ilustración en el cuadro: las figuras de pie ocupan el alto; Plotty y Atlas, más anchos, flotan
const FIGURA: Record<string, { alto: number; vertical: number; flota?: boolean; corre?: number }> = {
  plotty: { alto: 0.8, vertical: 0.44, flota: true }, atlas: { alto: 0.5, vertical: 0.34, flota: true, corre: 0.24 },
};

const Figura: React.FC<{ p: Personaje; s: number }> = ({ p, s }) => {
  const { u, vertical, height, width } = useCuadro(), f = FIGURA[p.id];
  const alto = (vertical ? f?.vertical ?? 0.6 : f?.alto ?? 0.95) * height;
  const flota = f?.flota ? Math.sin(s * 3) * 10 * u : 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: (f ? (vertical ? 0.13 : 0.07) : 0.0) * height,
      translate: `${vertical ? 0 : width * (f?.corre ?? 0.2)}px 0` }}>
      <Img src={ELENCO(p.id)} style={{ height: alto, maxWidth: (vertical ? 0.92 : 0.5) * width, objectFit: 'contain', filter: `drop-shadow(0 ${24 * u}px ${36 * u}px rgba(0,0,0,.5))`,
        opacity: interpolate(s, [0.15, 0.3], [0, 1], CL),
        translate: `${interpolate(s, [0.15, 0.6], [(vertical ? 0 : 160) * u, 0], { ...CL, easing: SUAVE })}px ${interpolate(s, [0.15, 0.6], [(vertical ? 140 : 0) * u, 0], { ...CL, easing: SUAVE }) + flota}px`,
        scale: interpolate(s, [0.6, DURA + ENTRA], [1, 1.03], CL) }} />
    </AbsoluteFill>
  );
};

// La presentación de cada uno empieza un poco antes de su corte: entra barriendo sobre la anterior y el corte (el
// golpe) cae justo cuando termina de entrar
export const ENTRA = 0.25;
export const Presentacion: React.FC<{ p: Personaje }> = ({ p }) => {
  const s = useSegundos(), { u, vertical, width, height } = useCuadro();
  const corte = ENTRA, anchoTexto = vertical ? width - 160 * u : width * 0.42;
  const tamNombre = Math.min((vertical ? 150 : 150) * u, anchoTexto / (p.nombre.length * 0.56));
  const tamPlaca = Math.min(560 * u, (vertical ? width * 0.95 : width * 0.62) / (p.placa.length * 0.62));
  const barrido = interpolate(s, [0, corte], [100, 0], { ...CL, easing: Easing.bezier(0.7, 0, 0.3, 1) });
  return (
    <>
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${barrido}%)`, backgroundColor: C.noche, overflow: 'hidden' }}>
        {/* Su rincón de la oficina, de fondo */}
        <Img src={PLACA('rincon-' + p.id)} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${3 * u}px) brightness(.6) saturate(.9)`,
          scale: interpolate(s, [0, DURA + ENTRA], [1.14, 1.04], CL) }} />
        <AbsoluteFill style={{ background: vertical ? 'linear-gradient(180deg, rgba(11,21,51,.96) 0%, rgba(11,21,51,.8) 28%, rgba(11,21,51,.2) 58%, rgba(11,21,51,.5) 100%)'
          : 'linear-gradient(90deg, rgba(11,21,51,.97) 0%, rgba(11,21,51,.86) 36%, rgba(11,21,51,.3) 70%, rgba(11,21,51,.5) 100%)' }} />
        {/* Su placa, gigante y calada, detrás de la figura */}
        <AbsoluteFill style={{ alignItems: vertical ? 'center' : 'flex-end', justifyContent: 'center', paddingRight: vertical ? 0 : 70 * u, paddingTop: vertical ? 0.24 * height : 0 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: tamPlaca, lineHeight: 1, letterSpacing: '-0.04em', color: 'transparent', WebkitTextStroke: `${2.5 * u}px ${C.cielo}`,
            opacity: interpolate(s, [corte, corte + 0.3], [0, 0.3], CL), translate: `${interpolate(s, [corte, DURA + ENTRA], [40 * u, -40 * u], CL)}px 0` }}>{p.placa}</div>
        </AbsoluteFill>
        <Figura p={p} s={s} />
        {/* Su placa y su rol, su nombre (cae con el golpe) y su lema */}
        <AbsoluteFill style={{ justifyContent: vertical ? 'flex-start' : 'center', padding: vertical ? `${230 * u}px ${80 * u}px` : `0 0 ${80 * u}px ${150 * u}px` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 * u, alignSelf: 'flex-start', border: `${2 * u}px solid rgba(157,195,255,.45)`, borderRadius: 999,
            padding: `${10 * u}px ${22 * u}px`, opacity: interpolate(s, [corte, corte + 0.12], [0, 1], CL) }}>
            <div style={{ width: 14 * u, height: 14 * u, borderRadius: 99, backgroundColor: C.rojo }} />
            <span style={{ fontFamily: MONO, fontSize: 30 * u, letterSpacing: '0.16em', color: C.cielo }}>{p.placa} · {p.rol.toUpperCase()}</span>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: tamNombre, lineHeight: 1.04, letterSpacing: '-0.03em', color: C.papel, marginTop: 22 * u, whiteSpace: 'nowrap',
            opacity: interpolate(s, [corte + 0.02, corte + 0.08], [0, 1], CL), translate: `0 ${interpolate(s, [corte + 0.02, corte + 0.35], [-70 * u, 0], { ...CL, easing: REBOTE })}px` }}>{p.nombre}</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: (vertical ? 50 : 46) * u, lineHeight: 1.2, color: C.cielo, marginTop: 12 * u, maxWidth: anchoTexto,
            opacity: interpolate(s, [corte + 0.2, corte + 0.35], [0, 1], CL), translate: `${interpolate(s, [corte + 0.2, corte + 0.5], [-24 * u, 0], { ...CL, easing: SUAVE })}px 0` }}>{p.lema}</div>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* El borde del barrido: la línea roja del medidor cruza el cuadro */}
      {barrido > 0 && barrido < 100 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${barrido}%`, width: 10 * u, translate: '-50% 0', backgroundColor: C.rojo }} />}
    </>
  );
};

// El medidor: la regla de las diez fases, debajo de las presentaciones, con la marca roja en la fase de quien está
const FASE: Record<string, number> = { plotty: 0, lupe: 1, architect: 2, bucle: 3, engine: 4, grilla: 5, tamandua: 6, atlas: 9 };
export const Medidor: React.FC = () => {
  const s = useSegundos() + G.equipo - ENTRA, { u, vertical, width, height } = useCuadro();
  // Dónde va la marca: salta a la fase de cada uno en su corte; con Aby (prensa, sin fase) la regla se va
  let marca = 0;
  EQUIPO.forEach((p, i) => { const destino = FASE[p.id]; if (destino === undefined) return; const antes = i ? FASE[EQUIPO[i - 1].id] ?? destino : destino; if (s >= p.t - 0.1) marca = interpolate(s, [p.t - 0.1, p.t + 0.3], [antes, destino], { ...CL, easing: SUAVE }); });
  const aby = EQUIPO.find((p) => p.id === 'aby')!;
  const opacidad = interpolate(s, [G.equipo - 0.1, G.equipo + 0.2, aby.t - 0.1, aby.t + 0.15], [0, 1, 1, 0], CL);
  const ancho = vertical ? width - 160 * u : width * 0.4, x0 = vertical ? 80 * u : 150 * u, y = vertical ? 0.345 * height : height - 120 * u;
  return (
    <div style={{ position: 'absolute', left: x0, top: y, width: ancho, height: 60 * u, opacity: opacidad }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 3 * u, backgroundColor: 'rgba(157,195,255,.35)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, height: 3 * u, width: `${marca / 9 * 100}%`, backgroundColor: C.cielo }} />
      {MOTOR.map(([placa], i) => (
        <div key={placa} style={{ position: 'absolute', left: `${i / 9 * 100}%`, top: -8 * u, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * u }}>
          <div style={{ width: 3 * u, height: 18 * u, backgroundColor: i <= marca + 0.01 ? C.cielo : 'rgba(157,195,255,.45)' }} />
          <span style={{ fontFamily: MONO, fontSize: 22 * u, color: Math.abs(i - marca) < 0.5 ? C.papel : 'rgba(198,208,232,.6)' }}>{placa}</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: `${marca / 9 * 100}%`, top: -10 * u, translate: '-50% 0', width: 24 * u, height: 24 * u, borderRadius: 99, backgroundColor: C.rojo,
        boxShadow: `0 0 0 ${6 * u}px rgba(226,58,46,.25)` }} />
    </div>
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
  const alto = vertical ? 0.29 * height : 0.52 * height;
  let k = 0;
  return (
    <Noche>
      <div style={{ position: 'absolute', left: 0, right: 0, top: vertical ? 0.13 * height : 0.1 * height, textAlign: 'center', fontFamily: SANS, fontWeight: 700,
        fontSize: (vertical ? 100 : 96) * u, lineHeight: 1.05, letterSpacing: '-0.03em', color: C.papel, padding: `0 ${80 * u}px`,
        scale: interpolate(s, [G.elenco, G.elenco + 0.3], [1.1, 1], { ...CL, easing: SUAVE }) }}>Del diagnóstico <span style={{ color: C.cielo }}>a la cosecha.</span></div>
      <AbsoluteFill style={{ flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: vertical ? 0.08 * height : 0.04 * height, gap: vertical ? 10 * u : 0 }}>
        {filas.map((fila, j) => (
          <div key={j} style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
            {fila.map((id, i) => {
              const ti = G.elenco + (k++) * 0.05, flota = (FLOTA_ELENCO[id] ?? 0) * alto + (FLOTA_ELENCO[id] ? Math.sin(s * 3 + i) * 8 * u : 0);
              return <Img key={id} src={ELENCO(id)} style={{ height: alto * (ALTO_ELENCO[id] ?? 1), marginLeft: i ? -(vertical ? 26 : 22) * u : 0, filter: `drop-shadow(0 ${14 * u}px ${24 * u}px rgba(0,0,0,.5))`,
                opacity: interpolate(s, [ti, ti + 0.1], [0, 1], CL), translate: `0 ${interpolate(s, [ti, ti + 0.4], [140 * u, 0], { ...CL, easing: SUAVE }) - flota}px` }} />;
            })}
          </div>
        ))}
      </AbsoluteFill>
      {/* El redoble termina en blanco: de ahí sale el cierre */}
      <AbsoluteFill style={{ backgroundColor: C.papel, opacity: interpolate(s, [G.cierre - 0.35, G.cierre], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }) }} />
    </Noche>
  );
};

/* ───────── El cierre: la marca, la invitación y la pregunta de Plotty ───────── */

export const Cierre: React.FC = () => {
  const s = useSegundos() + G.cierre, { u, vertical, width, height } = useCuadro();
  // Cuando llega Plotty, la marca se corre para hacerle lugar
  const corre = interpolate(s, [G.plotty - 0.1, G.plotty + 0.4], [0, 1], { ...CL, easing: SUAVE });
  const plottyAlto = (vertical ? 0.33 * height : 0.56 * height);
  const linea = escrito(G.preguntaLinea, s, G.pregunta + 0.1, G.preguntaLetras);
  const aparece = (t: number) => ({ opacity: interpolate(s, [t, t + 0.12], [0, 1], CL), translate: `0 ${interpolate(s, [t, t + 0.35], [24 * u, 0], { ...CL, easing: SUAVE })}px` });
  return (
    <Papel>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 34 * u,
        translate: vertical ? `0 ${-0.19 * height * corre}px` : `${-0.2 * width * corre}px 0`, scale: 1 - 0.06 * corre }}>
        <div style={{ scale: interpolate(s, [G.cierre, G.cierre + 0.6], [1.3, 1], { ...CL, easing: SUAVE }) }}>
          <Logo alto={(vertical ? 180 : 200) * u} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: (vertical ? 80 : 70) * u, letterSpacing: '-0.025em', color: C.tinta, textAlign: 'center', marginTop: 20 * u,
          ...aparece(G.cierre + 0.35) }}>La oficina está abierta.</div>
        <div style={{ fontFamily: MONO, fontSize: 42 * u, color: C.suave, ...aparece(G.cierre + 0.75) }}>biplot.cl/oficina</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42 * u, color: C.papel, backgroundColor: C.tinta, borderRadius: 999, padding: `${24 * u}px ${50 * u}px`, marginTop: 10 * u,
          opacity: interpolate(s, [G.cierre + 1.0, G.cierre + 1.12], [0, 1], CL),
          scale: interpolate(s, [G.cierre + 1.0, G.cierre + 1.4], [0.8, 1], { ...CL, easing: REBOTE }) }}>Agenda tu diagnóstico</div>
      </AbsoluteFill>
      {/* Plotty sube y pregunta */}
      <div style={{ position: 'absolute', right: vertical ? undefined : 0.08 * width, left: vertical ? (width - plottyAlto * 900 / 1150) / 2 : undefined, bottom: 0,
        translate: `0 ${interpolate(s, [G.plotty, G.plotty + 0.45], [plottyAlto * 1.05, 0], { ...CL, easing: REBOTE })}px` }}>
        <Img src={ELENCO('plotty')} style={{ height: plottyAlto, display: 'block', translate: `0 ${Math.sin(s * 3) * 8 * u + 0.06 * plottyAlto}px` }} />
        {/* En vertical, el globo deja libre el borde derecho, donde la app pone sus botones */}
        <div style={{ position: 'absolute', bottom: plottyAlto * 1.02, right: vertical ? undefined : -0.02 * width, left: vertical ? 70 * u - (width - plottyAlto * 900 / 1150) / 2 : undefined,
          width: vertical ? width - 220 * u : 0.3 * width, backgroundColor: C.tinta, color: C.papel, borderRadius: 28 * u, padding: `${24 * u}px ${30 * u}px`, boxSizing: 'border-box',
          fontFamily: SANS, fontWeight: 700, fontSize: 50 * u, lineHeight: 1.2,
          opacity: interpolate(s, [G.pregunta - 0.1, G.pregunta], [0, 1], CL), scale: interpolate(s, [G.pregunta - 0.1, G.pregunta + 0.2], [0.85, 1], { ...CL, easing: REBOTE }),
          transformOrigin: vertical ? '55% 100%' : '42% 100%' }}>
          {/* Mientras «piensa», tres puntos */}
          {linea || <span style={{ letterSpacing: '0.2em', color: C.cielo }}>{'···'}</span>}
          <div style={{ position: 'absolute', bottom: -22 * u, left: vertical ? '52%' : '42%', width: 0, height: 0, borderLeft: `${22 * u}px solid transparent`, borderRight: `${22 * u}px solid transparent`,
            borderTop: `${24 * u}px solid ${C.tinta}` }} />
        </div>
      </div>
    </Papel>
  );
};
