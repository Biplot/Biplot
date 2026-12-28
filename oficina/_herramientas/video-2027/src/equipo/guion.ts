/*
 * «Pasa, la oficina está abierta» · el guion del video del equipo, con el elenco 2027
 * Lo comparten la imagen (Equipo.tsx) y el sonido (preparar.mjs lo pasa a ../../teaser/musica.mjs): todo en segundos, a
 * 100 pulsos por minuto (un pulso = 0,6 s y un compás = 2,4 s), para que los cortes, los golpes y la voz de cada
 * personaje caigan juntos. Los textos salen de datos.js (rol, placa y frase de cada uno). Node lo lee tal cual (sólo
 * tipos que se borran), así que no lleva enums ni imports.
 */

export type Voz = { tono: number; timbre: 'robot' | 'voz' | 'filtro' | 'motor' | 'nasal' | 'cristal'; ritmo: number };
export type Personaje = {
  id: string; nombre: string; placa: string; rol: string; linea: string;
  // Su voz: el tono (Hz), el timbre y las sílabas por segundo de su balbuceo (../../teaser/musica.mjs)
  voz: Voz;
  t: number; habla: number; letras: number;
};

export const PULSO = 0.6, COMPAS = 2.4, BPM = 100;
export const DURA = 2 * COMPAS;                       // cada personaje: dos compases
const INICIO = 14.4;

// El orden es el del motor: de la recepción (E0) a la cosecha (E9); Aby, la corresponsal, cierra la presentación
const BASE: Omit<Personaje, 't' | 'habla' | 'letras'>[] = [
  { id: 'plotty', nombre: 'Plotty', placa: 'E0', rol: 'Recepción', linea: 'Tres preguntas y te digo por dónde partir.', voz: { tono: 540, timbre: 'robot', ritmo: 15 } },
  { id: 'lupe', nombre: 'Lupe', placa: 'E1', rol: 'Diagnóstico', linea: 'Lo que no se mide, no se mejora.', voz: { tono: 320, timbre: 'voz', ritmo: 13 } },
  { id: 'architect', nombre: 'The Architect', placa: 'E2', rol: 'Estrategia y proyectos', linea: 'Primero el plano, después la máquina.', voz: { tono: 150, timbre: 'filtro', ritmo: 11 } },
  { id: 'bucle', nombre: 'Bucle', placa: 'E3', rol: 'Datos y desarrollo', linea: 'Vamos de a poco, pero que funcione.', voz: { tono: 165, timbre: 'voz', ritmo: 12 } },
  { id: 'engine', nombre: 'The Engine', placa: 'E4', rol: 'Ejecución y puesta en marcha', linea: 'Deja que eso lo haga el sistema.', voz: { tono: 110, timbre: 'motor', ritmo: 11 } },
  { id: 'grilla', nombre: 'Grillo', placa: 'E5', rol: 'Diseño', linea: 'Si no se entiende, lo dibujo de nuevo.', voz: { tono: 190, timbre: 'voz', ritmo: 13 } },
  { id: 'tamandua', nombre: 'Tamandúa', placa: 'E6', rol: 'Validación', linea: 'Si se puede romper, lo rompo yo antes.', voz: { tono: 300, timbre: 'nasal', ritmo: 14 } },
  { id: 'atlas', nombre: 'Atlas', placa: '360°', rol: 'El bibliotecario', linea: 'Desde aquí arriba se ve todo.', voz: { tono: 440, timbre: 'cristal', ritmo: 9 } },
  { id: 'aby', nombre: 'Aby', placa: 'PRENSA', rol: 'La corresponsal', linea: 'Tres, dos, uno… estamos al aire.', voz: { tono: 360, timbre: 'voz', ritmo: 14 } },
];
export const EQUIPO: Personaje[] = BASE.map((p, i) => ({ ...p, t: INICIO + i * DURA, habla: INICIO + i * DURA + 1.15, letras: 30 }));
const FIN_EQUIPO = INICIO + EQUIPO.length * DURA;     // 57,6

// El motor, fase por fase (datos.js, fases): placa, nombre y quién la lleva
export const MOTOR: [string, string, string][] = [['E0', 'Calificación', 'plotty'], ['E1', 'Diagnóstico', 'lupe'], ['E2', 'Camino', 'architect'],
  ['E3', 'Datos', 'bucle'], ['E4', 'Modelo y permisos', 'engine'], ['E5', 'Construcción', 'grilla'], ['E6', 'Validación', 'tamandua'],
  ['E7', 'Puesta en marcha', 'engine'], ['E8', 'Medición', 'lupe'], ['E9', 'Cosecha', 'atlas']];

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
  remate: FIN_EQUIPO + 6 * COMPAS,          // Plotty: «¿Qué te está quitando tiempo?»
  remateHabla: FIN_EQUIPO + 6 * COMPAS + 0.7,
  remateLinea: '¿Qué te está quitando tiempo?',
  remateLetras: 20,
  total: FIN_EQUIPO + 6 * COMPAS + 3.4,
};
