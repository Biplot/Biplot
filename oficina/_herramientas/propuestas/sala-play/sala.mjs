// BiPlot.Play, la sala de juegos de BiPlot, para las fotos de la propuesta: el mismo dibujo de la oficina
// (dibujos/barrio/salas-propias/play.mjs) y sus acercamientos (ZONAS: centro en el mundo y ancho de la ventana en
// píxeles del dibujo). salaPlay({ plotty: [x, y] }) deja a Plotty en ese punto (para la maqueta del recorrido).
export { salaPlay, play as sala } from '../../dibujos/barrio/salas-propias/play.mjs';
export { componer, P } from '../comun.mjs';
export const ZONAS = {
  entrada: [9.0, 6.0, 1.0, 900], visita: [3.0, 1.2, 1.1, 560], pasos: [8.8, 0.6, 1.3, 560], premios: [14.8, 1.0, 1.2, 560],
  maquinas: [0.9, 5.8, 1.2, 640], proximos: [0.9, 11.0, 1.1, 420], hockey: [8.4, 5.5, 1.0, 460], garra: [13.9, 6.9, 1.1, 360], fichas: [16.2, 9.0, 1.0, 420]
};
