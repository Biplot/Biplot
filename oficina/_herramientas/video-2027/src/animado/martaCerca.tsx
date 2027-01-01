// Marta de cerca, sentada de frente en su escritorio, mirando un poco hacia su izquierda (nuestra izquierda). Es un
// dibujo más detallado que el de cuerpo entero: párpados que pesan, pupilas, bostezo, pelo suelto y sombras.
// El cuerpo (pelo de atrás, torso y cabeza) se dibuja detrás del escritorio; los brazos, delante. Todo en pixeles de la
// capa de Marta, con el origen en la base del cuello.
import React from 'react';

export const TINTA = '#231B26';
const PIEL = '#C98B65', PIEL_SOMBRA = '#A66A4B', PIEL_LUZ = '#E6AD84', PARPADO = '#B47552';
const PELO = '#3B2A22', PELO_LUZ = '#5E4536', CANA = '#B3A89E';
const CAMISA = '#D8878E', CAMISA_LUZ = '#E8A3A8', CAMISA_SOMBRA = '#B0616E', DELANTAL = '#F3EAD8', DELANTAL_SOMBRA = '#D9CBB0';

export type P = [number, number];
export type Gesto = {
  cab: number; cabX: number; cabY: number; // giro de la cabeza (grados, + hacia nuestra derecha) y desplazamiento
  hombros: number; // cuánto suben los hombros (px)
  ojos: number; aprieta: number; // 1 abiertos … 0 cerrados; apretados (en el bostezo)
  mirX: number; mirY: number; // hacia dónde miran las pupilas, -1 … 1
  cejas: number; cejasY: number; // -1 preocupada … 1 enojada; subir o bajar las cejas (px)
  boca: number; // 0 cerrada … 1 bostezo
  punta: P; // la punta del lápiz (con el que escribe), en la capa de Marta
  manoI: P; // la muñeca de la otra mano, apoyada en el cuaderno
  mechon: number; // el vaivén del pelo suelto
};

const txt = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const rad = (g: number) => (g * Math.PI) / 180;

// El codo para que la mano llegue a un punto (queda siempre abajo: apoyado en el escritorio)
const codo = (S: P, W: P, L1: number, L2: number): P => {
  const dx = W[0] - S[0], dy = W[1] - S[1];
  const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 1, Math.hypot(dx, dy)));
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const px = S[0] + a * ux, py = S[1] + a * uy;
  const e1: P = [px - h * uy, py + h * ux], e2: P = [px + h * uy, py - h * ux];
  return e1[1] > e2[1] ? e1 : e2;
};

// Un brazo (o lo que sea alargado) que se angosta: tramos con contorno de tinta y articulaciones redondas
const tramos = (pts: P[], anchos: number[]) => {
  const formas: string[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / L, ny = (bx - ax) / L, wa = anchos[i] / 2, wb = anchos[i + 1] / 2;
    formas.push(`M ${ax + nx * wa} ${ay + ny * wa} L ${bx + nx * wb} ${by + ny * wb} L ${bx - nx * wb} ${by - ny * wb} L ${ax - nx * wa} ${ay - ny * wa} Z`);
  }
  pts.forEach(([x, y], i) => formas.push(`M ${x - anchos[i] / 2} ${y} a ${anchos[i] / 2} ${anchos[i] / 2} 0 1 0 ${anchos[i]} 0 a ${anchos[i] / 2} ${anchos[i] / 2} 0 1 0 ${-anchos[i]} 0 Z`));
  return formas.join(' ');
};
const Miembro: React.FC<{ pts: P[]; anchos: number[]; color: string; borde?: number }> = ({ pts, anchos, color, borde = 4.5 }) => {
  const d = tramos(pts, anchos);
  return (
    <>
      <path d={d} fill={TINTA} stroke={TINTA} strokeWidth={borde * 2} strokeLinejoin="round" />
      <path d={d} fill={color} />
    </>
  );
};
const entre = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ——— La cara
const cara = (m: number) =>
  `M -70 -72 C -86 -34 -88 14 -78 44 C -66 78 -40 ${100 + m} -10 ${104 + m} C 18 ${106 + m} 46 ${88 + m * 0.6} 64 58 C 80 32 88 0 86 -40 C 84 -86 40 -108 -4 -106 C -40 -104 -62 -92 -70 -72 Z`;

const Ojo: React.FC<{ id: string; cx: number; cy: number; w: number; h: number; g: Gesto; afuera: -1 | 1 }> = ({ id, cx, cy, w, h, g, afuera }) => {
  const L = cx - w / 2, R = cx + w / 2, abre = Math.max(0, Math.min(1, g.ojos));
  const arriba = `M ${L} ${cy} C ${L + w * 0.22} ${cy - h} ${R - w * 0.22} ${cy - h} ${R} ${cy}`;
  const almendra = `${arriba} C ${R - w * 0.22} ${cy + h * 0.72} ${L + w * 0.22} ${cy + h * 0.72} ${L} ${cy} Z`;
  const ojera = <path d={`M ${L + 3} ${cy + h * 0.78} Q ${cx} ${cy + h * 1.5} ${R - 3} ${cy + h * 0.72}`} stroke="#8A5438" strokeWidth={2.4} fill="none" opacity={0.55} strokeLinecap="round" />;
  const esquina = afuera < 0 ? L : R;
  if (abre < 0.1) {
    const cy2 = cy + h * 0.55 * (1 - 2.2 * g.aprieta);
    return (
      <g>
        <path d={`M ${L - 2} ${cy + 2} Q ${cx} ${cy2} ${R + 2} ${cy + 2}`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M ${esquina} ${cy + 2} l ${afuera * 7} ${-3}`} stroke={TINTA} strokeWidth={3.5} strokeLinecap="round" />
        {g.aprieta > 0.3 && <path d={`M ${L + 2} ${cy + h * 1.1} Q ${cx} ${cy + h * 0.6} ${R - 2} ${cy + h * 1.0}`} stroke="#8A5438" strokeWidth={2.4} fill="none" opacity={0.7} />}
      </g>
    );
  }
  // el párpado de arriba baja: su borde va desde la curva de arriba hasta la de abajo
  const yc = cy - h + (1 - abre) * h * 1.72;
  const parpado = `${arriba} C ${R - w * 0.22} ${yc} ${L + w * 0.22} ${yc} ${L} ${cy} Z`;
  const ix = cx + g.mirX * w * 0.2, iy = cy + g.mirY * h * 0.22 + 1, r = h * 0.62;
  return (
    <g>
      <clipPath id={id}><path d={almendra} /></clipPath>
      <path d={almendra} fill="#F6EFE7" />
      <g clipPath={`url(#${id})`}>
        <circle cx={ix} cy={iy} r={r} fill="#5B3A27" />
        <circle cx={ix} cy={iy} r={r * 0.62} fill="#3A2418" />
        <circle cx={ix} cy={iy} r={r * 0.36} fill={TINTA} />
        <circle cx={ix + r * 0.34} cy={iy - r * 0.38} r={r * 0.2} fill="#FFFFFF" />
        <path d={parpado} fill={PARPADO} />
      </g>
      <path d={`M ${L} ${cy} C ${L + w * 0.22} ${yc} ${R - w * 0.22} ${yc} ${R} ${cy}`} stroke={TINTA} strokeWidth={4.6} fill="none" strokeLinecap="round" />
      <path d={`M ${esquina} ${cy} l ${afuera * 8} ${-4}`} stroke={TINTA} strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M ${L + w * 0.18} ${cy + h * 0.5} Q ${cx} ${cy + h * 0.78} ${R - w * 0.12} ${cy + h * 0.45}`} stroke={TINTA} strokeWidth={2} fill="none" opacity={0.45} />
      {ojera}
    </g>
  );
};

const Boca: React.FC<{ g: Gesto }> = ({ g }) => {
  const b = g.boca;
  if (b < 0.05)
    return (
      <g>
        <path d="M -38 66 Q -20 61 -2 67" stroke={TINTA} strokeWidth={4.2} fill="none" strokeLinecap="round" />
        <path d="M -28 76 Q -19 79 -10 76" stroke="#8A5438" strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.8} />
      </g>
    );
  const cx = -18, cy = 68 + 12 * b, rx = 13 + 9 * b, ry = 5 + 25 * b;
  const d = `M ${cx - rx} ${cy} C ${cx - rx} ${cy - ry * 1.1} ${cx + rx} ${cy - ry * 1.1} ${cx + rx} ${cy} C ${cx + rx} ${cy + ry * 1.2} ${cx - rx} ${cy + ry * 1.2} ${cx - rx} ${cy} Z`;
  return (
    <g>
      <clipPath id="boca"><path d={d} /></clipPath>
      <path d={d} fill="#5A2230" />
      <g clipPath="url(#boca)">
        <ellipse cx={cx} cy={cy + ry * 0.85} rx={rx * 0.75} ry={ry * 0.45} fill="#D06A6C" />
        <rect x={cx - rx} y={cy - ry * 1.1} width={rx * 2} height={4 + 3 * b} fill="#FBF6EE" />
      </g>
      <path d={d} fill="none" stroke={TINTA} strokeWidth={4.2} strokeLinejoin="round" />
    </g>
  );
};

// La cabeza, con el centro de la cara en el origen
const Cabeza: React.FC<{ g: Gesto }> = ({ g }) => {
  const m = g.boca * 12, s = g.mechon;
  return (
    <g>
      {/* el lápiz atravesado en el moño y el moño */}
      <g transform="translate(58 -128) rotate(52)">
        <rect x={-6} y={-92} width={12} height={150} rx={2} fill="#F2C94C" stroke={TINTA} strokeWidth={3.5} />
        <path d="M -6 -60 L 6 -60" stroke="#D9A92C" strokeWidth={3} />
        <rect x={-6} y={-104} width={12} height={13} rx={3} fill="#E88C9A" stroke={TINTA} strokeWidth={3} />
        <path d="M -6 58 L 0 76 L 6 58 Z" fill="#EAD1A8" stroke={TINTA} strokeWidth={3} strokeLinejoin="round" />
      </g>
      <path d="M -92 34 C -106 -40 -72 -132 4 -134 C 80 -136 120 -86 116 -20 C 114 30 102 74 80 98 C 62 112 40 106 30 92 L -40 62 C -72 62 -88 52 -92 34 Z" fill={PELO} stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
      <circle cx={58} cy={-128} r={44} fill={PELO} stroke={TINTA} strokeWidth={4.5} />
      <path d="M 26 -142 C 44 -166 82 -160 92 -134 M 30 -118 C 44 -96 80 -98 96 -116 M 44 -150 C 60 -140 66 -122 60 -104" stroke={PELO_LUZ} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M 42 -120 C 56 -126 66 -124 74 -116" stroke={PELO} strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* la oreja y el aro */}
      <path d="M 80 -16 C 98 -28 110 4 100 26 C 94 38 84 38 78 30 Z" fill={PIEL} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 88 -6 C 97 0 97 14 89 22" stroke={PIEL_SOMBRA} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <circle cx={92} cy={44} r={7} fill="none" stroke="#E2B448" strokeWidth={3.5} />
      {/* la cara, con su sombra del lado contrario a la lámpara */}
      <clipPath id="cara"><path d={cara(m)} /></clipPath>
      <path d={cara(m)} fill={PIEL} />
      <g clipPath="url(#cara)">
        <ellipse cx={-50} cy={6} rx={30} ry={44} fill={PIEL_LUZ} opacity={0.55} />
        <path d={`M 38 -120 C 70 -60 78 20 36 ${128 + m} L 150 ${128 + m} L 150 -120 Z`} fill={PIEL_SOMBRA} opacity={0.6} />
        <path d="M -90 -62 C -60 -44 -20 -52 10 -56 C 40 -60 70 -52 96 -30 L 96 -120 L -90 -120 Z" fill={PIEL_SOMBRA} opacity={0.5} />
        <ellipse cx={-10} cy={104 + m} rx={60} ry={16} fill={PIEL_SOMBRA} opacity={0.35} />
      </g>
      <path d={cara(m)} fill="none" stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
      <ellipse cx={-58} cy={36} rx={14} ry={9} fill="#E0787A" opacity={0.3} />
      <ellipse cx={40} cy={30} rx={18} ry={10} fill="#E0787A" opacity={0.28} />
      {/* ojos, cejas, nariz y boca */}
      <Ojo id="ojo-lejos" cx={-44} cy={4} w={30} h={17} g={g} afuera={-1} />
      <Ojo id="ojo-cerca" cx={22} cy={2} w={40} h={21} g={g} afuera={1} />
      <g stroke={PELO} strokeLinecap="round" fill="none">
        <path d={`M -64 ${-24 + g.cejasY} Q -50 ${-32 + g.cejasY} -30 ${-28 + g.cejasY + 7 * g.cejas}`} strokeWidth={7} />
        <path d={`M 2 ${-32 + g.cejasY + 7 * g.cejas} Q 24 ${-40 + g.cejasY} 48 ${-30 + g.cejasY}`} strokeWidth={8} />
      </g>
      <path d="M -6 -4 C -12 14 -20 30 -22 38 C -14 41 -6 41 -1 36 C 3 22 1 8 -6 -4 Z" fill={PIEL_SOMBRA} opacity={0.55} />
      <path d="M -10 -6 C -16 12 -26 28 -30 38 C -28 47 -17 50 -7 45" stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -20 44 C -16 41 -12 42 -10 45" stroke={TINTA} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Boca g={g} />
      {/* el pelo de adelante: el flequillo hacia un lado, las canas y los mechones sueltos */}
      <path d="M 36 -112 C -2 -112 -52 -102 -78 -72 C -96 -46 -100 -6 -94 32 C -86 12 -82 -14 -70 -36 C -58 -54 -40 -64 -18 -68 C 6 -72 30 -66 50 -80 C 66 -64 82 -52 92 -26 C 100 -62 84 -108 36 -112 Z" fill={PELO} stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M -58 -88 C -76 -70 -86 -44 -90 -12" stroke={CANA} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -20 -104 C -2 -108 20 -108 40 -104" stroke={PELO_LUZ} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M -86 -30 C ${-104 + s * 4} 0 ${-92 + s * 7} 40 ${-102 + s * 10} 74`} stroke={PELO} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M 88 -28 C ${100 + s * 3} 0 ${90 + s * 5} 30 ${98 + s * 7} 58`} stroke={PELO} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M -40 -124 C -10 -138 30 -138 64 -130" stroke="#7F8FBF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      {/* los lentes sobre la cabeza */}
      <g transform="translate(-6 -114) rotate(-5)" stroke="#8A5530" strokeWidth={6} fill="#CFE0FF" fillOpacity={0.22} strokeLinejoin="round">
        <rect x={-62} y={-14} width={48} height={26} rx={10} />
        <rect x={2} y={-16} width={50} height={27} rx={10} />
        <path d="M -14 -4 Q -6 -10 2 -4" fill="none" />
        <circle cx={-52} cy={-10} r={2.5} fill="#5A3520" stroke="none" /><circle cx={40} cy={-13} r={2.5} fill="#5A3520" stroke="none" />
      </g>
    </g>
  );
};

// ——— El cuerpo (detrás del escritorio)
const TORSO = 'M -42 -8 C -70 4 -118 14 -146 30 C -172 44 -184 74 -186 110 L -182 330 L 186 330 L 190 108 C 188 70 174 42 150 28 C 122 14 76 2 44 -10 Z';

// Un punto de la cabeza (la boca, por ejemplo) en el marco de Marta: el mismo giro que el dibujo
export const cabezaEn = (g: Gesto, p: P): P => {
  const a = rad(g.cab), x = p[0] + g.cabX - 6, y = p[1] + g.cabY - 104 - g.hombros * 0.6;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) - 40];
};

export const MartaCuerpo: React.FC<{ g: Gesto }> = ({ g }) => {
  const h = g.hombros;
  return (
    <g>
      <rect x={-236} y={96} width={472} height={60} rx={24} fill="#5A3A2A" stroke={TINTA} strokeWidth={4.5} />
      <g transform={`translate(0 ${-h})`}>
        <clipPath id="torso"><path d={TORSO} /></clipPath>
        <path d={TORSO} fill={CAMISA} />
        <g clipPath="url(#torso)">
          <path d="M 70 -30 C 140 40 160 150 140 340 L 260 340 L 260 -40 Z" fill={CAMISA_SOMBRA} opacity={0.75} />
          <path d="M -180 60 C -150 40 -120 36 -100 40" stroke={CAMISA_LUZ} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
          {/* el delantal y sus tirantes */}
          <path d="M -88 66 L 92 62 L 108 340 L -104 340 Z" fill={DELANTAL} stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 50 66 C 80 120 90 220 86 340 L 112 340 L 92 62 Z" fill={DELANTAL_SOMBRA} />
          <path d="M -86 80 L 90 76" stroke={DELANTAL_SOMBRA} strokeWidth={4} />
          <g fill="#FFFFFF" opacity={0.75}><ellipse cx={-40} cy={130} rx={14} ry={8} /><circle cx={-18} cy={142} r={5} /><circle cx={30} cy={118} r={4} /></g>
        </g>
        <path d={TORSO} fill="none" stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M -82 68 L -34 -4 M 86 64 L 38 -6" stroke={DELANTAL} strokeWidth={15} strokeLinecap="round" />
        <path d="M -82 68 L -34 -4 M 86 64 L 38 -6" stroke={TINTA} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.6} />
        {/* el cuello y el escote */}
        <path d="M -30 -60 L 30 -60 L 36 4 C 20 16 -16 16 -34 4 Z" fill={PIEL} stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M -34 -44 C -10 -18 20 -18 36 -36 L 36 -60 L -34 -60 Z" fill={PIEL_SOMBRA} opacity={0.7} />
        <path d="M -30 -8 L 2 62 L 32 -10 Z" fill={PIEL} />
        <path d="M -30 -8 L 2 62 L 32 -10" fill="none" stroke={PIEL_SOMBRA} strokeWidth={2} opacity={0.5} />
        <path d="M -42 -10 C -54 8 -58 30 -52 46 L -14 40 L 2 64 L -30 -8 Z" fill={CAMISA_LUZ} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 44 -12 C 58 8 60 28 56 44 L 18 40 L 2 64 L 32 -10 Z" fill={CAMISA} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <g transform={`translate(0 -40) rotate(${g.cab.toFixed(2)}) translate(${(g.cabX - 6).toFixed(1)} ${(g.cabY - 104 - h * 0.6).toFixed(1)})`}>
        <Cabeza g={g} />
      </g>
    </g>
  );
};

// ——— Los brazos y las manos (delante del escritorio)
const HOMBRO_D: P = [-150, 74], HOMBRO_I: P = [156, 70];
const L1 = 152, L2 = 128;
// La muñeca queda arriba a la derecha de la punta del lápiz
const MUNECA_LAPIZ: P = [70, -74];

const ManoLapiz: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* los dedos doblados, debajo */}
    <Miembro pts={[[50, -22], [42, -6]]} anchos={[20, 17]} color={PIEL_SOMBRA} borde={4} />
    <Miembro pts={[[62, -30], [56, -12]]} anchos={[19, 16]} color={PIEL_SOMBRA} borde={4} />
    {/* el lápiz */}
    <path d="M -3 -6 L 52 -88 L 62 -81 L 7 1 Z" fill="#F2C94C" stroke={TINTA} strokeWidth={3.2} />
    <path d="M 24 -30 L 58 -84" stroke="#D9A92C" strokeWidth={3} />
    <path d="M 0 0 L -3 -6 L 7 1 Z" fill="#3A3540" stroke={TINTA} strokeWidth={2} />
    <path d="M 52 -88 L 57 -96 L 67 -89 L 62 -81 Z" fill="#E88C9A" stroke={TINTA} strokeWidth={3} />
    {/* el dorso de la mano, el pulgar y el índice sobre el lápiz */}
    <path d="M 64 -84 C 44 -88 24 -72 20 -52 C 16 -36 20 -22 32 -16 C 44 -10 60 -14 72 -28 C 84 -42 86 -70 64 -84 Z" fill={PIEL} stroke={TINTA} strokeWidth={4.5} />
    <path d="M 66 -80 C 82 -70 84 -46 72 -30 C 66 -40 64 -60 66 -80 Z" fill={PIEL_SOMBRA} opacity={0.55} />
    <path d="M 30 -60 C 36 -72 48 -78 60 -78" stroke={PIEL_LUZ} strokeWidth={5} fill="none" opacity={0.6} />
    <Miembro pts={[[30, -50], [16, -34], [8, -22]]} anchos={[19, 16, 14]} color={PIEL} borde={4} />
    <Miembro pts={[[36, -34], [22, -20], [12, -9]]} anchos={[17, 15, 13]} color={PIEL} borde={4} />
    <path d="M 12 -12 C 14 -8 17 -8 19 -11" stroke="#F3D3BE" strokeWidth={3} fill="none" />
    <path d="M 44 -40 C 50 -36 56 -36 60 -40 M 40 -28 C 46 -24 52 -25 56 -29" stroke={PIEL_SOMBRA} strokeWidth={2.6} fill="none" />
  </g>
);

// La mano apoyada en el cuaderno: el dorso hacia arriba y los dedos hacia nosotros, un poco a la izquierda
const ManoApoyada: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {[[-40, 6], [-38, 20], [-32, 32], [-22, 40]].map(([x, y], i) => (
      <Miembro key={i} pts={[[x, y], [x - 20 + i * 2, y + 14 + i * 2]]} anchos={[19, 16]} color={PIEL} borde={4} />
    ))}
    <Miembro pts={[[-6, -10], [-24, -20], [-36, -22]]} anchos={[20, 17, 15]} color={PIEL} borde={4} />
    <path d="M 12 -14 C -10 -22 -38 -12 -46 6 C -52 22 -42 40 -20 42 C 2 44 18 30 20 12 C 22 0 20 -8 12 -14 Z" fill={PIEL} stroke={TINTA} strokeWidth={4.5} />
    <path d="M 20 10 C 18 30 4 42 -16 42 C -2 32 10 20 14 -2 Z" fill={PIEL_SOMBRA} opacity={0.55} />
    <path d="M -34 -6 C -24 -14 -8 -16 4 -12" stroke={PIEL_LUZ} strokeWidth={5} fill="none" opacity={0.6} />
    <path d="M -40 12 L -30 14 M -34 26 L -26 26 M -26 36 L -18 34" stroke={PIEL_SOMBRA} strokeWidth={2.6} />
  </g>
);

const Brazo: React.FC<{ S: P; W: P }> = ({ S, W }) => {
  const E = codo(S, W, L1, L2);
  const manga = entre(E, W, 0.28), doblez = entre(E, W, 0.4);
  return (
    <g>
      <Miembro pts={[E, W]} anchos={[50, 40]} color={PIEL} />
      <Miembro pts={[S, E, manga]} anchos={[62, 54, 50]} color={CAMISA} />
      <Miembro pts={[manga, doblez]} anchos={[58, 56]} color={CAMISA_LUZ} borde={4} />
      <path d={`M ${txt(entre(S, E, 0.25))} L ${txt(entre(S, E, 0.85))}`} stroke={CAMISA_SOMBRA} strokeWidth={10} strokeLinecap="round" opacity={0.5} transform={`translate(${S[0] < 0 ? 14 : -14} 4)`} />
    </g>
  );
};

export const MartaBrazos: React.FC<{ g: Gesto }> = ({ g }) => {
  const h = g.hombros;
  const SD: P = [HOMBRO_D[0], HOMBRO_D[1] - h], SI: P = [HOMBRO_I[0], HOMBRO_I[1] - h];
  const WD: P = [g.punta[0] + MUNECA_LAPIZ[0], g.punta[1] + MUNECA_LAPIZ[1]];
  return (
    <g>
      <Brazo S={SI} W={g.manoI} />
      <g transform={`translate(${txt(g.manoI)})`}><ManoApoyada /></g>
      <Brazo S={SD} W={WD} />
      <g transform={`translate(${txt(g.punta)})`}><ManoLapiz /></g>
    </g>
  );
};
