// Herramientas para animar: claves en el tiempo, la caminata, el parpadeo y el brazo que alcanza un punto.
import { Easing, interpolate } from 'remotion';
import { articulaciones, type Figura, type Pose, type Punto, SUELO } from './figura';

export const suave = Easing.bezier(0.42, 0, 0.58, 1);
export const fijo = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Claves [segundo, valor]: entre una y otra, suave. Dos claves en el mismo segundo = salto.
export const kf = (t: number, claves: [number, number][], easing: (x: number) => number = suave): number => {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [t1, v1] = claves[i];
    if (t < t1) {
      const [t0, v0] = claves[i - 1];
      return t1 > t0 ? interpolate(t, [t0, t1], [v0, v1], { easing }) : v1;
    }
  }
  return claves[claves.length - 1][1];
};

// Una pose que cambia en el tiempo: cada parte con sus propias claves
export type Pista = Partial<Record<keyof Pose, [number, number][]>>;
export const pista = (t: number, base: Pose, p: Pista): Pose => {
  const r = { ...base };
  for (const k of Object.keys(p) as (keyof Pose)[]) r[k] = kf(t, p[k] as [number, number][]);
  return r;
};
export const mezclar = (a: Pose, b: Partial<Pose>, k: number): Pose => {
  const r = { ...a };
  for (const key of Object.keys(b) as (keyof Pose)[]) r[key] = a[key] + ((b[key] as number) - a[key]) * k;
  return r;
};

const cos = (d: number) => Math.cos((d * Math.PI) / 180);
const sin = (d: number) => Math.sin((d * Math.PI) / 180);

// La caminata: piernas y brazos según la fase (una vuelta = dos pasos)
export const AMPLITUD = 26;
export const caminata = (fase: number, A = AMPLITUD): Partial<Pose> => {
  const w = fase * 2 * Math.PI, s = Math.sin(w), c = Math.cos(w);
  return {
    pD: A * s, pI: -A * s, rD: 48 * Math.max(0, c) ** 1.3, rI: 48 * Math.max(0, -c) ** 1.3,
    hD: -A * 0.8 * s, hI: A * 0.8 * s, cD: 16 + 20 * Math.max(0, -s), cI: 16 + 20 * Math.max(0, s), inc: 4,
  };
};
// Cuánto avanza una vuelta de la caminata
export const zancada = (F: Figura, A = AMPLITUD) => 4 * (F.muslo + F.pierna) * sin(A) * 0.92;

// La altura de la cadera para que el pie más bajo toque el suelo
export const yDePie = (F: Figura, p: Pose, escala = 1) => {
  const pierna = (a: number, r: number) => F.muslo * cos(a) + F.pierna * cos(a - r);
  return SUELO - (Math.max(pierna(p.pD, p.rD), pierna(p.pI, p.rI)) + F.pie) * escala;
};

// El parpadeo: 1 con los ojos abiertos, baja a 0 un instante cada tres o cuatro segundos
export const parpadeo = (t: number, semilla: number) => {
  const periodo = 3.2 + (semilla % 3) * 0.45, u = (t + semilla * 0.77) % periodo;
  return u < 0.14 ? Math.abs(u - 0.07) / 0.07 : 1;
};

// Los ángulos de hombro y codo para que la mano llegue a un punto del mundo
export const alcanzar = (F: Figura, q: { x: number; y: number; dir: number; p: Pose; escala?: number }, brazo: 'D' | 'I', objetivo: Punto, codoAbajo = true): [number, number] => {
  const e = q.escala ?? 1;
  const lx = (objetivo[0] - q.x) / (q.dir * e), ly = (objetivo[1] - q.y) / e;
  const a = (-q.p.inc * Math.PI) / 180;
  const tx = lx * Math.cos(a) - ly * Math.sin(a), ty = lx * Math.sin(a) + ly * Math.cos(a);
  const J = articulaciones(F), h = brazo === 'D' ? J.hombroD : J.hombroI;
  const dx = tx - h[0], dy = ty - h[1], A = F.brazo, B = F.antebrazo;
  const d = Math.min(A + B - 0.5, Math.max(Math.abs(A - B) + 0.5, Math.hypot(dx, dy)));
  const base = (Math.atan2(dx, dy) * 180) / Math.PI;
  const alfa = (Math.acos((A * A + d * d - B * B) / (2 * A * d)) * 180) / Math.PI;
  const gamma = (Math.acos((A * A + B * B - d * d) / (2 * A * B)) * 180) / Math.PI;
  const s = codoAbajo ? -1 : 1;
  return [base + s * alfa, -s * (180 - gamma)];
};

// Dónde queda la muñeca en el mundo (para dibujar lo que tiene en la mano o lo que sale de ahí)
export const manoEn = (F: Figura, q: { x: number; y: number; dir: number; p: Pose; escala?: number }, brazo: 'D' | 'I'): Punto => {
  const J = articulaciones(F), h = brazo === 'D' ? J.hombroD : J.hombroI;
  const a = brazo === 'D' ? q.p.hD : q.p.hI, c = brazo === 'D' ? q.p.cD : q.p.cI;
  const codo: Punto = [h[0] + sin(a) * F.brazo, h[1] + cos(a) * F.brazo];
  const m: Punto = [codo[0] + sin(a + c) * F.antebrazo, codo[1] + cos(a + c) * F.antebrazo];
  const th = (q.p.inc * Math.PI) / 180, e = q.escala ?? 1;
  const rx = m[0] * Math.cos(th) - m[1] * Math.sin(th), ry = m[0] * Math.sin(th) + m[1] * Math.cos(th);
  return [q.x + q.dir * e * rx, q.y + e * ry];
};
