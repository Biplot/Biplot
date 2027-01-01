// Los personajes dibujados con código: un esqueleto simple (piernas, torso, brazos y cabeza con articulaciones) con la
// ropa y la cara de cada uno encima. Miran a la derecha; para mirar a la izquierda se dan vuelta (dir = -1).
// Los ángulos van en grados desde la vertical hacia abajo: positivos hacia adelante (hacia donde mira).
import React from 'react';

export const TINTA = '#1E1A2B';
export const OL = 5; // el contorno de tinta
export const SUELO = 1540;
export const CABEZA = 1.2; // las cabezas, un poco más grandes que lo real: se ven más simpáticos

const sin = (d: number) => Math.sin((d * Math.PI) / 180);
const cos = (d: number) => Math.cos((d * Math.PI) / 180);
export type Punto = [number, number];
const mas = ([x, y]: Punto, a: number, L: number): Punto => [x + sin(a) * L, y + cos(a) * L];
const txt = (p: Punto) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

export type Pose = {
  hD: number; cD: number; hI: number; cI: number; // hombro y codo, del brazo de adelante (D) y del de atrás (I)
  pD: number; rD: number; pI: number; rI: number; // cadera y rodilla
  inc: number; cab: number; // inclinación del torso y de la cabeza (+ adelante)
  boca: number; abre: number; // -1 triste … 1 sonrisa; 0 … 1 abierta
  ojos: number; cejas: number; mira: number; // 1 abiertos … 0 cerrados; -1 preocupada … 1 enojada; pupilas -1 … 1
};
export const POSE: Pose = { hD: 6, cD: 12, hI: -4, cI: 12, pD: 0, rD: 0, pI: 0, rI: 0, inc: 0, cab: 0, boca: 0.3, abre: 0, ojos: 1, cejas: 0, mira: 0 };

export type Mano = 'puño' | 'indice' | 'pulgar' | 'abierta';
type Capa = React.FC<{ p: Pose; dir: number }>;
export type Figura = {
  muslo: number; pierna: number; anchoPierna: number; pantalon: string; pie: number; Zapato: React.FC;
  torso: number; hombros: number; caderas: number; ropa: string;
  brazo: number; antebrazo: number; anchoBrazo: number; manga: string; largoManga: number; piel: string; munieca?: string;
  cuello: number; altoCabeza: number;
  AtrasPiernas?: Capa; Atras?: Capa; Sobre?: Capa; Cabeza: Capa;
};

export const articulaciones = (F: Figura) => ({
  caderaD: [-F.caderas * 0.2, -4] as Punto,
  caderaI: [F.caderas * 0.3, -4] as Punto,
  hombroD: [-F.hombros * 0.22, -F.torso + F.anchoBrazo * 0.6] as Punto,
  hombroI: [F.hombros * 0.48, -F.torso + F.anchoBrazo * 0.6] as Punto,
  cuello: [F.hombros * 0.14, -F.torso] as Punto,
});

// Un trazo grueso con contorno: así se dibujan piernas y brazos
export const Trazo: React.FC<{ pts: Punto[]; ancho: number; color: string; contorno?: number }> = ({ pts, ancho, color, contorno = OL }) => {
  const d = 'M' + pts.map(txt).join(' L');
  return (
    <>
      {contorno > 0 && <path d={d} stroke={TINTA} strokeWidth={ancho + contorno * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d} stroke={color} strokeWidth={ancho} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

const Pierna: React.FC<{ F: Figura; cadera: Punto; a: number; r: number }> = ({ F, cadera, a, r }) => {
  const rodilla = mas(cadera, a, F.muslo), tobillo = mas(rodilla, a - r, F.pierna);
  return (
    <>
      <Trazo pts={[cadera, rodilla, tobillo]} ancho={F.anchoPierna} color={F.pantalon} />
      <g transform={`translate(${txt(tobillo)}) rotate(${(-(a - r) * 0.35).toFixed(2)})`}><F.Zapato /></g>
    </>
  );
};

// La mano: un círculo, con el índice o el pulgar cuando hace falta (el pulgar siempre hacia arriba)
const ManoDibujo: React.FC<{ F: Figura; tipo: Mano; giro: number }> = ({ F, tipo, giro }) => {
  const r = F.anchoBrazo * 0.62;
  return (
    <>
      {tipo === 'indice' && <Trazo pts={[[0, r * 0.4], [0, r * 1.9]]} ancho={r * 0.55} color={F.piel} contorno={4} />}
      {tipo === 'pulgar' && <g transform={`rotate(${giro})`}><Trazo pts={[[0, -r * 0.2], [0, -r * 1.75]]} ancho={r * 0.6} color={F.piel} contorno={4} /></g>}
      {tipo === 'abierta' && [-38, -12, 12, 38].map((g) => <g key={g} transform={`rotate(${g})`}><Trazo pts={[[0, r * 0.5], [0, r * 1.55]]} ancho={r * 0.42} color={F.piel} contorno={3.5} /></g>)}
      <circle r={r} fill={F.piel} stroke={TINTA} strokeWidth={OL} />
    </>
  );
};

const Brazo: React.FC<{ F: Figura; hombro: Punto; a: number; c: number; mano: Mano; inc: number; children?: React.ReactNode }> = ({ F, hombro, a, c, mano, inc, children }) => {
  const codo = mas(hombro, a, F.brazo), muneca = mas(codo, a + c, F.antebrazo);
  const L = F.largoManga * (F.brazo + F.antebrazo);
  const manga: Punto[] = L <= F.brazo ? [hombro, mas(hombro, a, L)] : [hombro, codo, mas(codo, a + c, Math.min(L - F.brazo, F.antebrazo))];
  return (
    <>
      <Trazo pts={[hombro, codo, muneca]} ancho={F.anchoBrazo} color={F.piel} />
      {L > 0 && <Trazo pts={manga} ancho={F.anchoBrazo + 6} color={F.manga} />}
      {F.munieca && <Trazo pts={[mas(codo, a + c, F.antebrazo * 0.7), mas(codo, a + c, F.antebrazo * 0.88)]} ancho={F.anchoBrazo + 3} color={F.munieca} contorno={3} />}
      <g transform={`translate(${txt(muneca)}) rotate(${(-(a + c)).toFixed(2)})`}>
        {children && <g transform={`rotate(${(a + c - inc).toFixed(2)})`}>{children}</g>}
        <ManoDibujo F={F} tipo={mano} giro={a + c - inc} />
      </g>
    </>
  );
};

const torsoPath = (F: Figura) => {
  const h = F.torso, s = F.hombros, c = F.caderas, r = Math.min(34, s * 0.45);
  return `M ${-c} 4 C ${-c - 4} ${-h * 0.35} ${-s} ${-h * 0.55} ${-s} ${-h + r} Q ${-s} ${-h} ${-s + r} ${-h} L ${s - r} ${-h} Q ${s} ${-h} ${s} ${-h + r} C ${s} ${-h * 0.55} ${c + 4} ${-h * 0.35} ${c} 4 Z`;
};

export type Estado = { x: number; y: number; dir: number; p: Pose; escala?: number; opacidad?: number; manoD?: Mano; manoI?: Mano; enManoD?: React.ReactNode; enManoI?: React.ReactNode };

export const Persona: React.FC<{ F: Figura } & Estado> = ({ F, x, y, dir, p, escala = 1, opacidad = 1, manoD = 'puño', manoI = 'puño', enManoD, enManoI }) => {
  const J = articulaciones(F);
  if (opacidad <= 0.001) return null;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(dir * escala).toFixed(4)} ${escala})`} opacity={opacidad}>
      {F.AtrasPiernas && <F.AtrasPiernas p={p} dir={dir} />}
      <Pierna F={F} cadera={J.caderaI} a={p.pI} r={p.rI} />
      <Pierna F={F} cadera={J.caderaD} a={p.pD} r={p.rD} />
      <g transform={`rotate(${p.inc.toFixed(2)})`}>
        {F.Atras && <F.Atras p={p} dir={dir} />}
        <Brazo F={F} hombro={J.hombroI} a={p.hI} c={p.cI} mano={manoI} inc={p.inc}>{enManoI}</Brazo>
        <path d={torsoPath(F)} fill={F.ropa} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
        {F.Sobre && <F.Sobre p={p} dir={dir} />}
        <rect x={J.cuello[0] - 16} y={-F.torso - F.cuello - 4} width={32} height={F.cuello + 14} fill={F.piel} stroke={TINTA} strokeWidth={OL} />
        <g transform={`translate(${J.cuello[0]} ${-F.torso - F.cuello + 8}) rotate(${p.cab.toFixed(2)}) scale(${CABEZA}) translate(0 ${-F.altoCabeza * 0.5})`}><F.Cabeza p={p} dir={dir} /></g>
        <Brazo F={F} hombro={J.hombroD} a={p.hD} c={p.cD} mano={manoD} inc={p.inc}>{enManoD}</Brazo>
      </g>
    </g>
  );
};

// La cara: ojos, cejas, nariz y boca, en el marco de la cabeza (mirando a la derecha)
export const Ojos: React.FC<{ p: Pose; x1: number; x2: number; y: number }> = ({ p, x1, x2, y }) => {
  const a = Math.max(0, Math.min(1, p.ojos));
  const ojo = (x: number, k: number) => {
    const cx = x + p.mira * 2.5;
    if (a < 0.14) return <path d={`M ${cx - 8 * k} ${y} Q ${cx} ${y + 6} ${cx + 8 * k} ${y}`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    return (
      <g>
        <ellipse cx={cx} cy={y + (1 - a) * 3} rx={6.2 * k} ry={9.5 * a} fill={TINTA} />
        {a > 0.5 && <circle cx={cx + 2} cy={y - 3} r={2.4} fill="#FFFFFF" />}
        {a < 0.75 && <path d={`M ${cx - 9 * k} ${y - 9.5 * a + 2} L ${cx + 9 * k} ${y - 9.5 * a + 2}`} stroke={TINTA} strokeWidth={4} strokeLinecap="round" />}
      </g>
    );
  };
  return <>{ojo(x1, 1)}{ojo(x2, 0.82)}</>;
};

export const Cejas: React.FC<{ p: Pose; x1: number; x2: number; y: number; grosor?: number; color?: string }> = ({ p, x1, x2, y, grosor = 5, color = TINTA }) => {
  const c = p.cejas;
  return (
    <g stroke={color} strokeWidth={grosor} strokeLinecap="round" fill="none">
      <path d={`M ${x1 - 10} ${y - 2 * c} L ${x1 + 9} ${y + 4 * c}`} />
      <path d={`M ${x2 - 8} ${y + 4 * c} L ${x2 + 8} ${y - 2 * c}`} />
    </g>
  );
};

export const Nariz: React.FC<{ x: number; y: number; tam?: number }> = ({ x, y, tam = 1 }) => (
  <path d={`M ${x} ${y - 11 * tam} Q ${x + 11 * tam} ${y + 3 * tam} ${x - 1} ${y + 7 * tam}`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

export const Boca: React.FC<{ p: Pose; x: number; y: number; w?: number }> = ({ p, x, y, w = 11 }) => {
  if (p.abre > 0.06) {
    const h = 5 + p.abre * 20;
    return <path d={`M ${x - w} ${y} Q ${x} ${y - p.boca * 4} ${x + w} ${y} Q ${x + w * 0.6} ${y + h} ${x} ${y + h} Q ${x - w * 0.6} ${y + h} ${x - w} ${y} Z`} fill="#5A2230" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />;
  }
  const k = p.boca;
  return <path d={`M ${x - w} ${y - k * 3} Q ${x} ${y + k * 9} ${x + w} ${y - k * 3}`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
};

// Un texto que no se da vuelta cuando el personaje mira a la izquierda (el 2 de The Architect, el 4 de The Engine)
const Numero: React.FC<{ n: string; x: number; y: number; dir: number; tam: number; color: string }> = ({ n, x, y, dir, tam, color }) => (
  <g transform={`translate(${x} ${y}) scale(${dir < 0 ? -1 : 1} 1)`}>
    <text textAnchor="middle" dominantBaseline="central" fontFamily="DM Sans" fontWeight={700} fontSize={tam} fill={color}>{n}</text>
  </g>
);

// ——— Marta: 44 años, pastelera. Moño con un lápiz, canas en las sienes, lentes sobre la cabeza, camisa rosa, delantal
const PIEL_M = '#C98B65', PELO_M = '#3B2A22';
export const MARTA: Figura = {
  muslo: 150, pierna: 146, anchoPierna: 46, pantalon: '#3E5085', pie: 14,
  Zapato: () => (
    <>
      <path d="M -16 -8 L 16 -8 C 32 -8 42 0 42 8 L 42 14 L -18 14 Z" fill="#F5F5F3" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -16 8 L 40 8" stroke="#BFC3CC" strokeWidth={3} />
    </>
  ),
  torso: 240, hombros: 76, caderas: 80, ropa: '#D8878E',
  brazo: 108, antebrazo: 104, anchoBrazo: 34, manga: '#D8878E', largoManga: 0.5, piel: PIEL_M,
  cuello: 18, altoCabeza: 128,
  Sobre: () => (
    <>
      <path d="M -4 -240 L 14 -212 L 32 -240 Z" fill="#F4DADB" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -40 -200 L -46 -238 M 42 -200 L 46 -238" stroke="#E6DAC2" strokeWidth={7} strokeLinecap="round" />
      <path d="M -40 -202 L 44 -202 L 48 -112 L 74 -106 C 80 -40 84 40 82 126 L -74 126 C -78 40 -74 -40 -68 -106 L -44 -112 Z" fill="#F3EAD8" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -68 -106 L 74 -106" stroke="#E2D5BB" strokeWidth={5} />
      <path d="M -14 -22 L 42 -22 L 40 24 L -12 24 Z" fill="none" stroke="#CDBFA4" strokeWidth={4} strokeLinejoin="round" />
      <path d="M 50 -74 C 60 -82 72 -72 66 -62 C 60 -52 44 -60 50 -74 Z" fill="#FFFFFF" opacity={0.85} />
      <circle cx={30} cy={-60} r={6} fill="#FFFFFF" opacity={0.7} />
    </>
  ),
  Cabeza: ({ p }) => (
    <>
      <g transform="translate(-50 -50) rotate(-38)">
        <rect x={-5} y={-52} width={10} height={92} rx={2} fill="#F2C94C" stroke={TINTA} strokeWidth={3.5} />
        <path d="M -5 40 L 0 54 L 5 40 Z" fill="#EAD1A8" stroke={TINTA} strokeWidth={3} strokeLinejoin="round" />
        <rect x={-5} y={-62} width={10} height={11} rx={2} fill="#E88C9A" stroke={TINTA} strokeWidth={3} />
      </g>
      <circle cx={-46} cy={-46} r={27} fill={PELO_M} stroke={TINTA} strokeWidth={OL} />
      <path d="M -60 24 C -68 -30 -40 -70 2 -70 C 38 -70 60 -48 60 -22 L 40 12 L -30 44 Z" fill={PELO_M} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <ellipse cx={6} cy={4} rx={52} ry={60} fill={PIEL_M} stroke={TINTA} strokeWidth={OL} />
      <ellipse cx={-22} cy={12} rx={9} ry={13} fill={PIEL_M} stroke={TINTA} strokeWidth={4} />
      <path d="M -52 18 C -56 -30 -26 -64 18 -62 C 46 -60 62 -42 58 -20 C 46 -34 26 -40 6 -34 C -14 -28 -30 -10 -36 18 Z" fill={PELO_M} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -44 6 C -44 -18 -32 -38 -12 -48" stroke="#A89D95" strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform="translate(16 -62) rotate(-8)" fill="none" stroke="#8A5530" strokeWidth={5}>
        <rect x={-25} y={-8} width={21} height={14} rx={6} />
        <rect x={4} y={-8} width={21} height={14} rx={6} />
        <path d="M -4 -2 L 4 -2" />
      </g>
      <ellipse cx={32} cy={24} rx={10} ry={6} fill="#E0787A" opacity={0.35} />
      <Cejas p={p} x1={10} x2={38} y={-16} />
      <Ojos p={p} x1={10} x2={38} y={2} />
      <Nariz x={50} y={16} />
      <Boca p={p} x={32} y={38} w={10} />
    </>
  ),
};

// ——— The Architect: largo y flaco. Pelo negro en punta con canas, lentes visor azules, perilla gris, abrigo largo crema
// con manchas azules y un parche con el 2, mochila con rollos de planos, zapatillas altas azul marino
const PIEL_A = '#EBC1A1', PELO_A = '#1F1F25';
export const ARCHITECT: Figura = {
  muslo: 186, pierna: 180, anchoPierna: 36, pantalon: '#2E3142', pie: 16,
  Zapato: () => (
    <>
      <path d="M -16 -32 L 12 -32 L 14 -8 C 34 -8 46 0 46 8 L 46 16 L -18 16 Z" fill="#1B2D6E" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -17 10 L 45 10" stroke="#F2F2F2" strokeWidth={6} />
      <path d="M 30 -4 C 38 -2 44 2 45 8" stroke="#F2F2F2" strokeWidth={4} fill="none" />
    </>
  ),
  torso: 282, hombros: 62, caderas: 52, ropa: '#EEE5D1',
  brazo: 138, antebrazo: 132, anchoBrazo: 32, manga: '#EEE5D1', largoManga: 1, piel: PIEL_A,
  cuello: 22, altoCabeza: 140,
  AtrasPiernas: () => <path d="M -52 -20 L 54 -20 L 74 214 L -68 214 Z" fill="#DDD3BD" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />,
  Atras: () => (
    <>
      <g transform="translate(-64 -252) rotate(-14)">
        {([[-16, '#3C74C8'], [4, '#2F63B0'], [22, '#4A86D6']] as [number, string][]).map(([dx, c], i) => (
          <g key={i}>
            <rect x={dx - 9} y={-104 + i * 14} width={18} height={120} rx={4} fill={c} stroke={TINTA} strokeWidth={4} />
            <ellipse cx={dx} cy={-104 + i * 14} rx={9} ry={4} fill="#E8F0FF" stroke={TINTA} strokeWidth={3} />
          </g>
        ))}
      </g>
      <rect x={-100} y={-262} width={56} height={188} rx={16} fill="#5E6B4A" stroke={TINTA} strokeWidth={OL} />
      <rect x={-94} y={-190} width={44} height={50} rx={8} fill="#6E7C58" stroke={TINTA} strokeWidth={3.5} />
    </>
  ),
  Sobre: ({ dir }) => (
    <>
      <path d="M 4 -282 L 30 -282 L 22 -34 L 8 -34 Z" fill="#25252D" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -52 -6 L 54 -6 L 68 210 L 20 210 L 14 70 L 6 210 L -64 210 Z" fill="#EEE5D1" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M 4 -282 L -12 -206 L 6 -150 M 30 -282 L 44 -210 L 28 -160" stroke={TINTA} strokeWidth={4} fill="none" strokeLinejoin="round" />
      <path d="M -36 -278 C -28 -220 -32 -160 -48 -120" stroke="#46523A" strokeWidth={10} fill="none" strokeLinecap="round" />
      <g fill="#2F6FD6">
        <circle cx={-30} cy={-100} r={9} /><circle cx={-18} cy={-86} r={4} /><circle cx={44} cy={-60} r={7} />
        <path d="M 30 40 C 40 30 54 36 50 50 C 48 58 44 70 42 80 C 40 70 36 60 30 56 C 24 52 24 44 30 40 Z" />
        <circle cx={-40} cy={120} r={8} /><circle cx={-26} cy={140} r={4} /><circle cx={50} cy={150} r={5} />
      </g>
      <circle cx={40} cy={-196} r={16} fill="#1B2D6E" stroke={TINTA} strokeWidth={3.5} />
      <Numero n="2" x={40} y={-195} dir={dir} tam={21} color="#F6F8FB" />
    </>
  ),
  Cabeza: ({ p }) => (
    <>
      <path d="M -50 20 L -66 2 L -56 -14 L -74 -34 L -52 -44 L -62 -68 L -36 -66 L -36 -94 L -12 -76 L 0 -102 L 14 -76 L 34 -96 L 38 -68 L 62 -76 L 54 -50 L 64 -40 L 40 -30 Z" fill={PELO_A} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <ellipse cx={6} cy={6} rx={48} ry={66} fill={PIEL_A} stroke={TINTA} strokeWidth={OL} />
      <ellipse cx={-22} cy={12} rx={8} ry={13} fill={PIEL_A} stroke={TINTA} strokeWidth={4} />
      <path d="M -46 -6 L -32 -50 L -16 -40 L -6 -68 L 10 -46 L 26 -64 L 30 -42 L 52 -52 L 48 -26 C 22 -40 -12 -34 -46 -6 Z" fill={PELO_A} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -30 -44 L -20 -60 M 12 -48 L 22 -60 M -54 -22 L -62 -32 M 34 -42 L 44 -50" stroke="#9A9AA6" strokeWidth={4} strokeLinecap="round" />
      <Cejas p={p} x1={8} x2={36} y={-26} grosor={6} />
      <path d="M -30 -2 L -8 -12 C 20 -17 46 -15 60 -9 L 58 9 C 44 13 20 13 -8 9 Z" fill="#3A8BDD" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M 0 -5 C 20 -8 40 -7 52 -4" stroke="#A3D2F8" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Nariz x={54} y={22} tam={1.3} />
      <path d="M 14 46 C 26 38 44 38 54 44 C 54 66 44 82 34 84 C 24 82 16 64 14 46 Z" fill="#A4A4AE" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <Boca p={p} x={34} y={48} w={10} />
    </>
  ),
};

// ——— The Engine: grande. Jopo, barba, lentes de seguridad naranjos, chaleco de mezclilla sin mangas sobre polera crema,
// muñequera, cinturón de herramientas con el 4, pantalón gris, botas cafés
const PIEL_E = '#D39A72', PELO_E = '#2B1D17';
export const ENGINE: Figura = {
  muslo: 166, pierna: 160, anchoPierna: 58, pantalon: '#5A5F6B', pie: 20,
  Zapato: () => (
    <>
      <path d="M -22 -28 L 16 -28 L 18 -8 C 40 -8 52 0 52 10 L 52 20 L -24 20 Z" fill="#5A3520" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -23 13 L 51 13" stroke="#2A1A10" strokeWidth={6} />
    </>
  ),
  torso: 282, hombros: 112, caderas: 94, ropa: '#7EA6D8',
  brazo: 128, antebrazo: 122, anchoBrazo: 56, manga: '#EFE7D6', largoManga: 0.2, piel: PIEL_E, munieca: '#26222A',
  cuello: 16, altoCabeza: 132,
  Sobre: ({ dir }) => (
    <>
      <path d="M -6 -282 L 44 -282 L 38 -22 L 0 -22 Z" fill="#EFE7D6" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -6 -282 L 0 -22 M 44 -282 L 38 -22" stroke="#4F76A8" strokeWidth={5} />
      <rect x={-84} y={-224} width={48} height={36} rx={5} fill="#6E96C8" stroke={TINTA} strokeWidth={4} />
      <rect x={60} y={-224} width={42} height={36} rx={5} fill="#6E96C8" stroke={TINTA} strokeWidth={4} />
      <path d="M -100 -40 C -60 -30 -30 -30 -8 -34" stroke="#5E85B8" strokeWidth={4} fill="none" strokeDasharray="8 7" />
      <path d="M -96 6 L -46 6 L -50 84 L -92 84 Z" fill="#8A5634" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-86} y={-6} width={10} height={60} rx={3} fill="#C9A06A" stroke={TINTA} strokeWidth={3} transform="rotate(-12 -81 24)" />
      <rect x={-104} y={-26} width={208} height={36} rx={7} fill="#7A4A2A" stroke={TINTA} strokeWidth={OL} />
      <rect x={-4} y={-23} width={44} height={30} rx={5} fill="#C9CED8" stroke={TINTA} strokeWidth={4} />
      <Numero n="4" x={18} y={-8} dir={dir} tam={22} color="#1E1A2B" />
    </>
  ),
  Cabeza: ({ p }) => (
    <>
      <path d="M -52 -30 C -52 -58 -30 -66 2 -66 C 38 -66 62 -56 62 -28 L 62 30 C 62 58 40 68 10 68 C -26 68 -52 56 -52 28 Z" fill={PIEL_E} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <ellipse cx={-30} cy={10} rx={10} ry={14} fill={PIEL_E} stroke={TINTA} strokeWidth={4} />
      <path d="M -50 2 C -50 54 -20 80 12 80 C 46 80 66 56 64 12 C 56 22 50 32 40 36 C 24 30 10 30 -2 38 C -18 30 -30 18 -36 -2 Z" fill={PELO_E} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <ellipse cx={30} cy={48} rx={15} ry={8} fill="#B97B58" />
      <path d="M -58 -4 C -66 -50 -42 -90 6 -94 C 48 -98 78 -80 72 -52 C 58 -62 38 -64 18 -60 C -4 -56 -22 -46 -30 -20 C -40 -24 -50 -16 -52 -4 Z" fill={PELO_E} stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -30 -60 C -10 -80 30 -84 56 -72" stroke="#4E3628" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Cejas p={p} x1={8} x2={38} y={-22} grosor={7} color={PELO_E} />
      <Ojos p={p} x1={8} x2={38} y={0} />
      <g fill="#F28C28" fillOpacity={0.5} stroke={TINTA} strokeWidth={4}>
        <rect x={-8} y={-13} width={32} height={24} rx={7} />
        <rect x={26} y={-13} width={30} height={24} rx={7} />
      </g>
      <path d="M -8 -4 L -36 -2" stroke={TINTA} strokeWidth={4} />
      <Nariz x={56} y={18} tam={1.2} />
      <Boca p={p} x={30} y={48} w={11} />
    </>
  ),
};

// ——— La dueña del café: pelo crespo, camisa blanca, delantal verde
const PIEL_C = '#B8764F', PELO_C = '#1C1717';
export const CLIENTA: Figura = {
  muslo: 148, pierna: 144, anchoPierna: 42, pantalon: '#2F2F38', pie: 12,
  Zapato: () => <path d="M -14 -6 L 14 -6 C 30 -6 38 0 38 6 L 38 12 L -16 12 Z" fill="#4A3428" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />,
  torso: 234, hombros: 72, caderas: 74, ropa: '#F4F3EE',
  brazo: 106, antebrazo: 100, anchoBrazo: 32, manga: '#F4F3EE', largoManga: 0.32, piel: PIEL_C,
  cuello: 18, altoCabeza: 124,
  Sobre: () => (
    <>
      <path d="M -4 -234 L 14 -206 L 32 -234" fill="none" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -36 -190 L 40 -190 L 44 -108 L 70 -104 C 76 -40 78 40 76 118 L -68 118 C -72 40 -70 -40 -64 -104 L -40 -108 Z" fill="#3E7D5A" stroke={TINTA} strokeWidth={OL} strokeLinejoin="round" />
      <path d="M -64 -104 L 70 -104" stroke="#2F6548" strokeWidth={5} />
    </>
  ),
  Cabeza: ({ p }) => (
    <>
      <g fill={PELO_C} stroke={TINTA} strokeWidth={4}>
        {([[-52, -8, 22], [-46, -40, 24], [-22, -60, 24], [10, -64, 22], [40, -52, 20], [-58, 20, 18], [-44, 38, 16]] as [number, number, number][]).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
      </g>
      <ellipse cx={6} cy={6} rx={50} ry={58} fill={PIEL_C} stroke={TINTA} strokeWidth={OL} />
      <ellipse cx={-22} cy={12} rx={9} ry={12} fill={PIEL_C} stroke={TINTA} strokeWidth={4} />
      <g fill={PELO_C} stroke={TINTA} strokeWidth={4}>
        {([[-34, -36, 17], [-10, -48, 17], [16, -50, 16], [40, -38, 13], [-42, -8, 14]] as [number, number, number][]).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
      </g>
      <Cejas p={p} x1={10} x2={38} y={-14} />
      <Ojos p={p} x1={10} x2={38} y={4} />
      <Nariz x={50} y={18} />
      <Boca p={p} x={32} y={38} w={10} />
    </>
  ),
};
