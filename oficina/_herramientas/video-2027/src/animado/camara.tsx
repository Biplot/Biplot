// La cámara multiplano: cada capa del dibujo (el cielo, la pared, Marta, el escritorio, lo que está delante) vive a una
// distancia distinta. Cuando la cámara se mueve, lo cercano se desplaza más que lo lejano y eso da la profundidad.
// Cada capa se dibuja en pixeles del cuadro tal como se ve con la cámara de referencia (en 0, 0, 0 con focal 1000):
// así es fácil componer, y la cámara calcula cómo se ve desde cualquier otra posición.
import React from 'react';

export const W = 1080, H = 1920, F0 = 1000;
export type Cam = { x: number; y: number; z: number; f: number };
export const REFERENCIA: Cam = { x: 0, y: 0, z: 0, f: F0 };

// Cómo se ve una capa a la distancia Z: escala k y desplazamiento (pantalla = t + k · dibujo)
export const enCapa = (c: Cam, Z: number) => {
  const s0 = F0 / Z, s = c.f / (Z - c.z), k = s / s0;
  return { k, tx: W / 2 - (W / 2) * k - c.x * s, ty: H / 2 - (H / 2) * k - c.y * s };
};
export const aPantalla = (c: Cam, Z: number, [x, y]: [number, number]): [number, number] => {
  const { k, tx, ty } = enCapa(c, Z);
  return [tx + k * x, ty + k * y];
};
export const desdePantalla = (c: Cam, Z: number, [x, y]: [number, number]): [number, number] => {
  const { k, tx, ty } = enCapa(c, Z);
  return [(x - tx) / k, (y - ty) / k];
};
// Un punto de una capa visto en otra (para que la mano de Marta llegue al cuaderno, que está en el escritorio)
export const deCapaACapa = (c: Cam, de: number, a: number, p: [number, number]) => desdePantalla(c, a, aPantalla(c, de, p));

export const Capa: React.FC<{ c: Cam; z: number; desenfoque?: number; id?: string; children: React.ReactNode }> = ({ c, z, desenfoque = 0, id, children }) => {
  const { k, tx, ty } = enCapa(c, z);
  const filtro = desenfoque > 0.15 ? `desenfoque-${id ?? z}` : undefined;
  return (
    <g id={id}>
      {filtro && (
        <filter id={filtro} x="-20%" y="-20%" width="140%" height="140%" filterUnits="objectBoundingBox">
          <feGaussianBlur stdDeviation={(desenfoque / k).toFixed(2)} />
        </filter>
      )}
      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(5)})`} filter={filtro ? `url(#${filtro})` : undefined}>{children}</g>
    </g>
  );
};

// Un movimiento de grúa de una cámara a otra: la escala cambia en forma pareja (en logaritmo) y el centro avanza al
// ritmo con que cambia la escala, para que nada salga disparado por el cuadro.
export const grua = (a: Cam, b: Cam, u: number): Cam => {
  const f = Math.exp(Math.log(a.f) + (Math.log(b.f) - Math.log(a.f)) * u);
  const w = Math.abs(b.f - a.f) < 1e-6 ? u : (1 / f - 1 / a.f) / (1 / b.f - 1 / a.f);
  return { f, x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, z: a.z + (b.z - a.z) * u };
};
