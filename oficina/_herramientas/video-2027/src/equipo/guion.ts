/*
 * «Pasa, la oficina está abierta» · el guion del video del equipo, con el elenco 2027
 * Lo comparten la imagen (Equipo.tsx) y el sonido (preparar.mjs lo pasa a ../../teaser/musica.mjs): todo en segundos, a
 * 100 pulsos por minuto (un pulso = 0,6 s y un compás = 2,4 s), para que los cortes, los golpes y la voz de cada
 * personaje caigan juntos. Los textos de cada integrante (nombre, rol, placa, lema y la frase que dice) y las fases del
 * motor vienen de oficina/datos.js, por elenco.ts (lo genera preparar.mjs): aquí sólo van el orden, los tiempos y las
 * voces. Node lo lee tal cual (sólo tipos que se borran), así que no lleva enums.
 */
import { ELENCO, FASES } from './elenco.ts';

export type Voz = { tono: number; timbre: 'robot' | 'voz' | 'filtro' | 'motor' | 'nasal' | 'cristal'; ritmo: number };
export type Personaje = {
  id: string; nombre: string; placa: string; rol: string; lema: string; linea: string;
  // Su voz: el tono (Hz), el timbre y las sílabas por segundo de su balbuceo (../../teaser/musica.mjs)
  voz: Voz;
  t: number; habla: number; letras: number;
};

export const PULSO = 0.6, COMPAS = 2.4, BPM = 100;
export const DURA = 2 * COMPAS;                       // cada personaje: dos compases
const INICIO = 14.4;

// El orden es el del motor: de la recepción (E0) a la cosecha (E9); Aby, la corresponsal, cierra la presentación
const VOCES: [string, Voz][] = [
  ['plotty', { tono: 540, timbre: 'robot', ritmo: 15 }],
  ['lupe', { tono: 320, timbre: 'voz', ritmo: 13 }],
  ['architect', { tono: 150, timbre: 'filtro', ritmo: 11 }],
  ['bucle', { tono: 165, timbre: 'voz', ritmo: 12 }],
  ['engine', { tono: 110, timbre: 'motor', ritmo: 11 }],
  ['grilla', { tono: 190, timbre: 'voz', ritmo: 13 }],
  ['tamandua', { tono: 300, timbre: 'nasal', ritmo: 14 }],
  ['atlas', { tono: 440, timbre: 'cristal', ritmo: 9 }],
  ['aby', { tono: 360, timbre: 'voz', ritmo: 14 }],
];
export const EQUIPO: Personaje[] = VOCES.map(([id, voz], i) => {
  const e = ELENCO[id];
  return { id, nombre: e.nombre, placa: e.placa, rol: e.rol, lema: e.lema, linea: e.frase, voz, t: INICIO + i * DURA, habla: INICIO + i * DURA + 1.15, letras: 30 };
});
const FIN_EQUIPO = INICIO + EQUIPO.length * DURA;     // 57,6

// El motor, fase por fase (datos.js, fases): placa, nombre y quién la lleva
export const MOTOR = FASES;

// La intro: cuatro frases, una por compás (planillas: la planilla que no cuadra; chats: los avisos y las tareas)
export const INTRO = [
  { t: 0.35, fin: 2.3, lineas: ['Todo negocio tiene un proceso', 'que se come las horas.'] },
  { t: 2.4, fin: 4.7, lineas: ['Planillas que no cuadran.'], planillas: true },
  { t: 4.8, fin: 7.1, lineas: ['Chats que nadie ordena.', 'Tareas que se repiten.'], chats: true, segunda: 6.0 },
  { t: 7.2, fin: 9.45, lineas: ['Alguien tenía que', 'ordenarlo.'], segunda: 8.4 },
];

export const G = {
  PULSO, COMPAS, BPM, DURA, EQUIPO, MOTOR, intro: INTRO,
  braam: 9.6,                     // la oficina aparece, cerrada, de noche
  techo: 10.8,                    // se va el techo: adentro está el equipo
  titulo: 12.0,                   // BiPlot HQ
  conoce: 13.2,                   // «Conoce al equipo»
  equipo: INICIO,
  motor: FIN_EQUIPO,              // «Diez fases. Un solo motor.»: una placa por medio pulso
  motorPlacas: FIN_EQUIPO + 0.6,
  elenco: FIN_EQUIPO + 2 * COMPAS,          // todos juntos: «Del diagnóstico a la cosecha.»
  cierre: FIN_EQUIPO + 3 * COMPAS,          // el golpe final con la marca
  remate: FIN_EQUIPO + 6 * COMPAS,          // Plotty vuelve con su frase, ahora como invitación
  remateHabla: FIN_EQUIPO + 6 * COMPAS + 0.7,
  remateLinea: ELENCO.plotty.frase,
  remateLetras: 20,
  total: FIN_EQUIPO + 6 * COMPAS + 3.4,
};
