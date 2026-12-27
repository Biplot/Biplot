// Registro de los personajes en vector (versión oficina).
import { architect } from './architect.mjs';
import * as EQ from './equipo.mjs';
import * as AB from './aby.mjs';
import * as FE from './felipe.mjs';
import * as MA from './mascotas.mjs';
import { ELENCO_2027 } from './elenco2027.mjs';
// Los trazos de antes del rediseño de diciembre de 2026: quedan guardados, fuera de la oficina.
export const ANTERIORES = {
  architect, lupe: EQ.lupe, bucle: EQ.bucle, grilla: EQ.grilla, tamandua: EQ.tamandua, engine: EQ.engine,
  aby: AB.abyUrbana, atlas: MA.atlas, plotty: MA.plotty
};
export const VECTOR = {
  ...ELENCO_2027, celda: EQ.celda, faro: EQ.faro, pepa: EQ.pepa, 'aby-elegante': AB.abyElegante,
  felipe: FE.felipe, 'felipe-elegante': FE.felipeElegante
};
