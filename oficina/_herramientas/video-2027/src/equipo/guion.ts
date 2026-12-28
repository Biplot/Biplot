// El guion del reel del equipo (30 s), en segundos. Lo leen la imagen (escenas.tsx) y el sonido (sonido.mjs), así lo
// que aparece cae con la música. Es calmo a propósito: cuatro escenas largas que se funden, a 80 pulsos por minuto (un
// compás = 3 s), con poco texto y sin presentar a cada integrante.
//   0–6    el problema: la planilla que no cuadra, y alguien que la ordena
//   6–12   la oficina de noche: BiPlot HQ, y el techo que se abre
//   12–21  el equipo, todos juntos
//   21–30  la marca, la invitación y la pregunta de Plotty
// Aby no sale: la corresponsal va a ser una persona real (tampoco salía en La visita).
import { ELENCO } from './elenco.ts';

export const BPM = 80, PULSO = 60 / BPM, COMPAS = 4 * PULSO;
// Lo que dura el fundido de una escena a la siguiente
export const FUNDE = 0.6;
// Los que salen, en el orden en que llegan
export const EQUIPO = ['plotty', 'lupe', 'architect', 'bucle', 'engine', 'grilla', 'tamandua', 'atlas'];
export const TEXTOS = {
  problema: ['Planillas que', 'no cuadran.'],
  ordenar: ['Alguien tenía que', 'ordenarlo.'],
  equipo: ['Del diagnóstico', 'a la cosecha.'],
  pregunta: ELENCO.plotty.frase,
};
export const G = {
  BPM, PULSO, COMPAS, FUNDE, total: 30,
  // El problema: las celdas malas se marcan de a una; después se arreglan de a una
  marcas: [0.6, 1.05, 1.5, 1.95], ordenar: 3, resaltar: 3.5, arreglos: [3.9, 4.2, 4.5, 4.8],
  // La oficina
  oficina: 6, titulo: 6.5, techo: 9,
  // El equipo: llegan de a uno, y después el texto
  equipo: 12, llegan: 12.3, paso: 0.3, lema: 15,
  // El cierre
  cierre: 21, logo: 21.3, abierta: 21.9, url: 22.4, boton: 22.9, plotty: 24.3, pregunta: 25.1,
};
