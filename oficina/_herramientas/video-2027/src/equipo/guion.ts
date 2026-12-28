/*
 * «Pasa, la oficina está abierta» · el guion del reel del equipo (30 s, para TikTok y Reels), con el elenco 2027
 * Lo comparten la imagen (Equipo.tsx) y el sonido (../../sonido.mjs, que lo lee preparar.mjs): todo en segundos, a
 * 120 pulsos por minuto (un pulso = 0,5 s y un compás = 2 s), para que cada corte caiga en un golpe. Sin voces: la
 * música y los efectos acompañan lo que pasa en pantalla. Los textos de cada integrante (nombre, rol, placa y lema) y
 * las fases vienen de oficina/datos.js, por elenco.ts (lo genera preparar.mjs); aquí van el orden y los tiempos.
 *   0–4 s    el gancho: cuatro golpes, un problema por segundo, hasta «ordenarlo»
 *   4–6 s    la oficina de noche y el techo que se abre
 *   6–24 s   los nueve, uno por compás
 *   24–26 s  todos juntos
 *   26–30 s  la marca, la invitación y la pregunta de Plotty (su frase)
 * Node lo lee tal cual (sólo tipos que se borran), así que no lleva enums.
 */
import { ELENCO, FASES } from './elenco.ts';

export type Personaje = { id: string; nombre: string; placa: string; rol: string; lema: string; t: number };
export type Tarjeta = { t: number; fin: number; lineas: string[]; visual?: 'planilla' | 'chats' | 'tareas'; resaltar?: number };

export const PULSO = 0.5, COMPAS = 2, BPM = 120;
export const DURA = COMPAS;                       // cada integrante: un compás
const INICIO = 6;

// El orden es el del motor: de la recepción (E0) a la cosecha (E9); Aby, la corresponsal, cierra la presentación
const ORDEN = ['plotty', 'lupe', 'architect', 'bucle', 'engine', 'grilla', 'tamandua', 'atlas', 'aby'];
export const EQUIPO: Personaje[] = ORDEN.map((id, i) => {
  const e = ELENCO[id];
  return { id, nombre: e.nombre, placa: e.placa, rol: e.rol, lema: e.lema, t: INICIO + i * DURA };
});
const FIN_EQUIPO = INICIO + EQUIPO.length * DURA;     // 24

// El motor, fase por fase (datos.js, fases): placa, nombre y quién la lleva
export const MOTOR = FASES;

// El gancho: un problema por segundo, cada uno con lo suyo en pantalla
export const INTRO: Tarjeta[] = [
  { t: 0, fin: 1, lineas: ['Planillas que', 'no cuadran.'], visual: 'planilla' },
  { t: 1, fin: 2, lineas: ['Chats que', 'nadie ordena.'], visual: 'chats' },
  { t: 2, fin: 3, lineas: ['Tareas que', 'se repiten.'], visual: 'tareas' },
  { t: 3, fin: 4, lineas: ['Alguien tenía que', 'ordenarlo.'], resaltar: 3.35 },
];

export const G = {
  PULSO, COMPAS, BPM, DURA, EQUIPO, MOTOR, intro: INTRO,
  oficina: 4,                     // el barrio de noche, con BiPlot HQ en el techo
  techo: 5,                       // se va el techo: «Conoce al equipo»
  equipo: INICIO,
  elenco: FIN_EQUIPO,             // todos juntos: «Del diagnóstico a la cosecha.»
  cierre: FIN_EQUIPO + COMPAS,    // la marca y la invitación
  plotty: FIN_EQUIPO + COMPAS + 1.6,        // Plotty sube
  pregunta: FIN_EQUIPO + COMPAS + 2,        // y pregunta: su frase, escrita en su globo
  preguntaLinea: ELENCO.plotty.frase,
  preguntaLetras: 28,
  total: 30,
};
