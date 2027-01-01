// Toma 1 de «Son las once», animada solo con código: una sola toma, sin cortes. La cámara parte muy cerca del reloj de la
// pastelería justo cuando da las once, baja como una grúa y descubre a Marta en su escritorio, escribiendo pedidos a
// mano bajo la lámpara. Bosteza, sigue escribiendo; el teléfono vibra y los mensajes empiezan a llegar.
// Capas a distintas distancias (la ciudad, la pared, Marta, el escritorio y lo que está delante, desenfocado), luz de
// noche con la lámpara cálida, la luz de la luna en la pared, polvo en el aire, vapor del té y grano de película.
import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { Logo, SANS } from '../marca';
import { Subtitulo } from '../dibujos/Marta';
import { VOZ_ENTRA } from '../dibujos/guion';
import { fijo, kf } from './anim';
import { Capa, type Cam, aPantalla, deCapaACapa, grua, H, W } from './camara';
import { type Gesto, MartaBrazos, MartaCuerpo, type P, TINTA } from './martaCerca';

export const FPS = 30, DURA = 6.5, CUADROS = Math.round(DURA * FPS);

// Las distancias de las capas
const CIUDAD = 5000, PARED = 1600, MARTA = 1150, ESCRITORIO = 1000, DELANTE = 650;
const CUELLO: P = [612, 1012]; // dónde está la base del cuello de Marta en su capa

// ——— La cámara: el reloj de cerca, la grúa que baja y un acercamiento lento hasta el final
const RELOJ: P = [850, 150];
const enfoca = (f: number, Z: number, p: P, en: P): Cam => {
  const s0 = 1000 / Z, s = f / Z;
  return { f, z: 0, x: (p[0] - 540) / s0 - (en[0] - 540) / s, y: (p[1] - 960) / s0 - (en[1] - 960) / s };
};
const A = enfoca(3700, PARED, RELOJ, [540, 860]), A2 = enfoca(3950, PARED, RELOJ, [540, 860]);
const B: Cam = { x: 0, y: 0, z: 0, f: 1000 };
const lento = Easing.bezier(0.45, 0, 0.55, 1);
const camara = (t: number): Cam => {
  const u = interpolate(t, [0, 1.15], [0, 1], fijo);
  let c = t < 1.15 ? grua(A, A2, 1 - (1 - u) ** 2) : grua(A2, B, interpolate(t, [1.15, 3.0], [0, 1], { ...fijo, easing: Easing.bezier(0.6, 0, 0.3, 1) }));
  const e = interpolate(t, [2.55, DURA], [0, 1], { ...fijo, easing: lento });
  c = { x: c.x - 24 * e, y: c.y + 60 * e, z: c.z + 90 * e, f: c.f * (1 + 0.1 * e) };
  return c;
};

// ——— El cuaderno de pedidos (en la capa del escritorio) y lo que Marta va escribiendo
const CUADERNO = { BL: [352, 1206] as P, BM: [612, 1203] as P, BR: [872, 1200] as P, FL: [318, 1404] as P, FM: [616, 1400] as P, FR: [918, 1396] as P };
const bilineal = (a: P, b: P, c: P, d: P, u: number, v: number): P => {
  const top: P = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], bot: P = [c[0] + (d[0] - c[0]) * u, c[1] + (d[1] - c[1]) * u];
  return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
};
const izq = (u: number, v: number) => bilineal(CUADERNO.BL, CUADERNO.BM, CUADERNO.FL, CUADERNO.FM, u, v);
const der = (u: number, v: number) => bilineal(CUADERNO.BM, CUADERNO.BR, CUADERNO.FM, CUADERNO.FR, u, v);
const poligono = (pts: P[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + ' Z';

const RENGLON = (i: number) => 0.13 + i * 0.087;
const U0 = 0.1, U1 = 0.9, LARGO = U1 - U0, VUELTA = 0.22, CICLO = LARGO + VUELTA;
// Las palabras de cada renglón: tramos con el lápiz abajo, separados por espacios
const palabras = (i: number): [number, number][] => {
  const r: [number, number][] = [];
  let u = U0 + random(`sangria${i}`) * 0.04;
  let k = 0;
  while (u < U1 - 0.04) {
    const largo = 0.06 + random(`p${i}-${k}`) * 0.13;
    r.push([u, Math.min(U1, u + largo)]);
    u += largo + 0.028;
    k++;
  }
  return r;
};
const PALABRAS = Array.from({ length: 10 }, (_, i) => palabras(i));
const escrito = (i: number, u: number) => PALABRAS[i].some(([a, b]) => u >= a && u <= b);
// La letra: jorobas que suben y bajan, con alguna letra alta de vez en cuando
const letra = (i: number, u: number): P => {
  const f = 27, fase = random(`f${i}`) * 6;
  const alta = Math.sin(u * 9.3 + fase) > 0.9 ? 1.7 : 1;
  const sube = Math.abs(Math.sin(Math.PI * f * u + fase)) ** 0.8 * 0.042 * alta;
  return izq(u + 0.004 * Math.cos(2 * Math.PI * f * u + fase), RENGLON(i) - sube);
};
const PRIMER = 4; // los renglones 0 a 3 ya estaban escritos
const velocidad = (t: number) => kf(t, [[0, 0.2], [2.15, 0.2], [2.3, 0], [3.5, 0], [3.7, 0.2], [4.2, 0.2], [4.6, 0.42]]);
const avance = (cuadro: number) => {
  let L = 0.3;
  for (let f = 0; f < cuadro; f++) L += velocidad(f / FPS) / FPS;
  return L;
};
const lapiz = (L: number) => {
  const renglon = PRIMER + Math.floor(L / CICLO), w = L % CICLO;
  if (w < LARGO) {
    const u = U0 + w, abajo = escrito(renglon, u);
    const p = letra(renglon, u);
    return { renglon, u, abajo, punta: [p[0], p[1] - (abajo ? 0 : 7)] as P };
  }
  const k = (w - LARGO) / VUELTA, a = letra(renglon, U1), b = letra(renglon + 1, U0);
  return { renglon, u: U1, abajo: false, punta: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 9 * Math.sin(Math.PI * k) - 7] as P };
};
const trazo = (i: number, hasta: number) => {
  const partes: string[] = [];
  for (const [a, b] of PALABRAS[i]) {
    if (a > hasta) break;
    const fin = Math.min(b, hasta), pts: P[] = [];
    for (let u = a; u <= fin; u += 0.0022) pts.push(letra(i, u));
    if (pts.length > 1) partes.push('M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'));
  }
  return partes.join(' ');
};

// ——— Los mensajes que llegan al teléfono
const MENSAJES = [
  { t: 4.0, quien: 'C', texto: '¿Me guardas una mil hojas?', color: '#E0787A' },
  { t: 4.55, quien: 'J', texto: '24 alfajores para el viernes', color: '#5C8FD6' },
  { t: 5.05, quien: 'R', texto: '¿Tienes kuchen de nuez?', color: '#E2A33B' },
  { t: 5.45, quien: 'C', texto: 'Perdón, eran 2 tortas', color: '#E0787A' },
  { t: 5.8, quien: 'M', texto: '¿A qué hora retiro?', color: '#6BAF7B' },
  { t: 6.1, quien: 'L', texto: 'Torta para 20, el sábado', color: '#9B7BD0' },
];
const TELEFONO = { a: [52, 1318] as P, b: [190, 1310] as P, c: [62, 1438] as P, d: [212, 1428] as P };
const enTelefono = (u: number, v: number) => bilineal(TELEFONO.a, TELEFONO.b, TELEFONO.c, TELEFONO.d, u, v);
const vibra = (t: number) => (t > 3.88 && t < 4.3) || MENSAJES.some((m) => t > m.t - 0.02 && t < m.t + 0.12);
const encendido = (t: number) => interpolate(t, [3.9, 3.98], [0, 1], fijo);

// ——— Marta: su gesto en cada momento
const mirar = (t: number) => {
  // al cuaderno, y de reojo al teléfono cuando llega algo
  const tel = kf(t, [[4.02, 0], [4.12, 1], [4.42, 1], [4.55, 0], [5.02, 0], [5.1, 1], [5.22, 1], [5.32, 0], [5.6, 0], [5.66, 1], [5.76, 1], [5.84, 0], [6.08, 0], [6.14, 1]]);
  return tel;
};
const parpadeos = (t: number) => {
  const p = [1.55, 3.58, 4.86, 5.96].map((c) => Math.abs(t - c) < 0.08 ? Math.abs(t - c) / 0.08 : 1);
  return Math.min(...p);
};
const gesto = (t: number, c: Cam, cuadro: number): Gesto => {
  const b = (claves: [number, number][]) => kf(t, claves);
  const tel = mirar(t);
  const respira = Math.sin((t / 3.6) * 2 * Math.PI) * 2.5;
  // el bostezo (2,35 a 3,35 s) y después sacude la cabeza para despertarse
  const sacude = t > 3.32 && t < 3.62 ? Math.sin(((t - 3.32) / 0.3) * Math.PI * 3) * 5 * (1 - (t - 3.32) / 0.3) : 0;
  const cabY = (x: number) => kf(x, [[2.3, 6], [2.6, -12], [3.1, -12], [3.35, 6]]);
  const g: Gesto = {
    cab: b([[2.3, -3], [2.6, 5], [3.1, 5], [3.35, -3]]) - 3 * tel + sacude,
    cabX: -7 * tel, cabY: cabY(t) + 3 * tel,
    hombros: respira + b([[2.3, 0], [2.6, 12], [3.1, 12], [3.35, 0]]),
    ojos: b([[2.3, 0.6], [2.48, 0], [3.15, 0], [3.4, 0.6], [4.0, 0.6], [4.08, 0.78], [4.5, 0.66]]) * parpadeos(t),
    aprieta: b([[2.35, 0], [2.52, 1], [3.08, 1], [3.28, 0]]),
    mirX: -0.25 - 0.75 * tel, mirY: 0.9,
    cejas: b([[2.3, -0.35], [2.55, -0.9], [3.1, -0.9], [3.35, -0.35], [4.0, -0.35], [4.12, -0.75], [4.6, -0.5]]),
    cejasY: b([[2.3, 0], [2.55, -8], [3.1, -8], [3.35, 0], [4.0, 0], [4.12, -5], [4.6, -1]]),
    boca: b([[2.35, 0], [2.62, 1], [3.08, 1], [3.3, 0]]),
    punta: [0, 0], manoI: [0, 0], mechon: 0,
  };
  // el pelo suelto sigue a la cabeza con un poco de atraso
  g.mechon = (cabY(t - 0.12) - cabY(t)) * 0.35 - sacude * 0.5 + Math.sin(t * 2.1) * 0.6;
  // la mano que escribe: la punta del lápiz, del cuaderno a la capa de Marta
  const L = lapiz(avance(cuadro));
  const temblor = L.abajo ? [Math.sin(t * 41) * 1.2, Math.cos(t * 37) * 1.0] : [0, 0];
  const punta = deCapaACapa(c, ESCRITORIO, MARTA, [L.punta[0] + temblor[0], L.punta[1] + temblor[1]]);
  g.punta = [punta[0] - CUELLO[0], punta[1] - CUELLO[1]];
  // la otra mano, apoyada en el cuaderno (se afirma un poco cuando bosteza)
  const apoyo = deCapaACapa(c, ESCRITORIO, MARTA, [712, 1296 + b([[2.3, 0], [2.6, -6], [3.1, -6], [3.35, 0]])]);
  g.manoI = [apoyo[0] - CUELLO[0], apoyo[1] - CUELLO[1]];
  return g;
};

// ——— La ciudad por la ventana: la oficina de BiPlot al frente, con su letrero encendido
const Ciudad: React.FC<{ luces?: boolean }> = ({ luces }) => {
  if (luces)
    return (
      <g style={{ mixBlendMode: 'screen' }}>
        <ellipse cx={285} cy={578} rx={190} ry={70} fill="#9DC3FF" opacity={0.35} filter="url(#difuso-grande)" />
        <g transform="translate(176 548)"><Logo alto={62} color="#F6F8FB" /></g>
        <rect x={150} y={700} width={270} height={250} fill="#FFC982" opacity={0.55} />
        <circle cx={150} cy={360} r={60} fill="#F3EEDB" opacity={0.18} filter="url(#difuso-grande)" />
        {VENTANAS.map(([x, y], i) => <rect key={i} x={x} y={y} width={22} height={30} fill="#FFD98A" opacity={0.75} />)}
      </g>
    );
  return (
    <g>
      <rect x={-900} y={-1600} width={2600} height={3200} fill="url(#cielo-noche)" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-300 + random(`ex${i}`) * 1500} cy={-300 + random(`ey${i}`) * 700} r={1.2 + random(`er${i}`) * 1.8} fill="#F6F8FB" opacity={0.4 + random(`eo${i}`) * 0.5} />)}
      <circle cx={150} cy={360} r={28} fill="#F3EEDB" />
      <circle cx={162} cy={352} r={25} fill="#1A2656" />
      <rect x={-320} y={440} width={450} height={1200} fill="#2A2442" />
      <rect x={450} y={470} width={500} height={1200} fill="#2C2A4E" />
      {VENTANAS.map(([x, y], i) => <rect key={i} x={x} y={y} width={22} height={30} fill="#3A3558" />)}
      <rect x={130} y={500} width={310} height={1200} fill="#1B2D6E" />
      <rect x={138} y={536} width={294} height={84} rx={6} fill="#0B1533" />
      <rect x={150} y={700} width={270} height={250} fill="#F2C98F" />
      <path d="M 150 700 H 420 M 240 700 V 950 M 330 700 V 950" stroke="#1B2D6E" strokeWidth={6} />
      <g fill="#5A4A6A" opacity={0.7}><rect x={170} y={880} width={60} height={70} /><rect x={270} y={870} width={50} height={80} /><circle cx={380} cy={860} r={22} /></g>
    </g>
  );
};
const VENTANAS: P[] = [[-260, 500], [-200, 560], [-120, 500], [-60, 620], [20, 540], [60, 680], [-180, 700], [480, 520], [540, 600], [620, 520], [700, 660], [560, 760], [640, 820]];

// ——— La pared del fondo: la ventana, el reloj, las repisas y el corcho con pedidos
const Reloj: React.FC<{ t: number }> = ({ t }) => {
  const fr = (t + 0.05) % 1, segundos = Math.floor(t + 0.05) + 59;
  const rebote = (x: number, grados: number) => (x < 0.14 ? grados * Math.sin((x / 0.14) * Math.PI) * (1 - x / 0.14) : 0);
  const seg = segundos * 6 + rebote(fr, 4);
  const min = t < 0.95 ? 354 : 360 + rebote(t - 0.95, 5), hora = t < 0.95 ? 329.5 : 330;
  const aguja = (ang: number, largo: number, atras: number, ancho: number, color: string) => (
    <g transform={`rotate(${ang.toFixed(2)})`}>
      <path d={`M 0 ${atras} L 0 ${-largo}`} stroke={color} strokeWidth={ancho} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${RELOJ[0]} ${RELOJ[1]})`}>
      <circle r={76} fill="#7A4E30" stroke={TINTA} strokeWidth={2.5} />
      <circle r={66} fill="#F6EEDC" stroke="#5E3A22" strokeWidth={2} />
      {Array.from({ length: 60 }, (_, i) => (
        <path key={i} d={`M 0 ${-60} L 0 ${i % 5 === 0 ? -51 : -56}`} stroke={TINTA} strokeWidth={i % 5 === 0 ? 2.6 : 1} transform={`rotate(${i * 6})`} />
      ))}
      {[12, 3, 6, 9].map((n, i) => (
        <text key={n} x={Math.sin((i * Math.PI) / 2) * 40} y={-Math.cos((i * Math.PI) / 2) * 40 + 6} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={16} fill={TINTA}>{n}</text>
      ))}
      <text y={22} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={6.5} letterSpacing={1.2} fill="#7A4E30">DESDE 1998</text>
      {aguja(hora, 30, 6, 5, TINTA)}
      {aguja(min, 46, 8, 3.6, TINTA)}
      {aguja(seg, 52, 12, 1.4, '#C8322A')}
      <circle r={3.6} fill="#C8322A" />
      <path d="M -50 -34 A 62 62 0 0 1 -8 -62" stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

const Repisa: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={610} y={y} width={900} height={16} fill="#A8714A" stroke={TINTA} strokeWidth={2.5} />
    <path d={`M 650 ${y + 16} L 650 ${y + 50} L 684 ${y + 16} M 1040 ${y + 16} L 1040 ${y + 50} L 1006 ${y + 16}`} stroke="#5E3A22" strokeWidth={6} fill="none" />
  </g>
);

const Pared: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path fillRule="evenodd" d="M -900 -1600 H 2000 V 1800 H -900 Z M 40 250 H 470 V 930 H 40 Z" fill="#E6D6BE" />
    <path fillRule="evenodd" d="M -900 -330 H 2000 V 1800 H -900 Z M 40 250 H 470 V 930 H 40 Z" fill="url(#papel-mural)" opacity={0.55} />
    <rect x={-900} y={-1600} width={2900} height={1270} fill="#D2C1A6" />
    <rect x={-900} y={-340} width={2900} height={34} fill="#CDBB9F" stroke={TINTA} strokeWidth={2} />
    {/* la ventana */}
    <path d="M 60 270 L 236 270 L 236 555 L 60 555 Z M 274 270 L 450 270 L 450 555 L 274 555 Z" fill="#FFFFFF" opacity={0.05} />
    <path d="M 70 540 L 200 280 L 228 280 L 98 540 Z M 290 540 L 400 320 L 414 320 L 304 540 Z" fill="#FFFFFF" opacity={0.06} />
    <rect x={40} y={250} width={430} height={680} fill="none" stroke="#8A5A3A" strokeWidth={22} />
    <path d="M 255 250 V 930 M 40 575 H 470" stroke="#8A5A3A" strokeWidth={13} />
    <rect x={29} y={239} width={452} height={702} fill="none" stroke={TINTA} strokeWidth={2} />
    <rect x={51} y={261} width={408} height={658} fill="none" stroke={TINTA} strokeWidth={1.5} opacity={0.6} />
    <rect x={16} y={928} width={478} height={26} rx={4} fill="#9C6A46" stroke={TINTA} strokeWidth={2.5} />
    <g stroke={TINTA} strokeWidth={2.2} strokeLinejoin="round">
      <path d="M 392 880 L 440 880 L 434 930 L 398 930 Z" fill="#C4673F" />
      {[[-26, -40], [-10, -58], [8, -54], [22, -36], [0, -30]].map(([dx, dy], i) => (
        <path key={i} d={`M 416 882 Q ${416 + dx * 0.4} ${882 + dy * 0.6} ${416 + dx} ${882 + dy}`} stroke="#4F8A5B" strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
    </g>
    <Reloj t={t} />
    {/* repisas: moldes, una caja de torta, chispas, harina; frascos, uslero y una foto */}
    <Repisa y={360} />
    <g stroke={TINTA} strokeWidth={2.2} strokeLinejoin="round">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={632 - i * 3} y={332 - i * 26} width={110 + i * 6} height={28} rx={4} fill={['#A9B0BC', '#B8BEC9', '#9EA6B3'][i]} />
          <path d={`M ${640 - i * 3} ${338 - i * 26} H ${732 + i * 3}`} stroke="#E4E8EE" strokeWidth={3} opacity={0.8} />
        </g>
      ))}
      <rect x={766} y={292} width={112} height={68} rx={3} fill="#F2B8C0" />
      <path d="M 822 292 V 360 M 766 322 H 878" stroke="#E0787A" strokeWidth={5} />
      <rect x={902} y={296} width={58} height={64} rx={10} fill="#DDE8F2" fillOpacity={0.7} />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={910 + random(`ch${i}`) * 42} cy={314 + random(`cy${i}`) * 40} r={3} fill={['#E23A2E', '#F2C94C', '#5C8FD6', '#6BAF7B', '#F2B8C0'][i % 5]} stroke="none" />)}
      <rect x={898} y={288} width={66} height={12} rx={4} fill="#E2A33B" />
      <path d="M 986 360 L 990 280 C 1010 270 1050 270 1070 282 L 1076 360 Z" fill="#EFE6D2" />
      <text x={1031} y={330} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={14} fill="#A8714A" stroke="none">HARINA</text>
    </g>
    <Repisa y={575} />
    <g stroke={TINTA} strokeWidth={2.2} strokeLinejoin="round">
      {[[632, '#F6F2EA', 80], [712, '#6B4430', 64], [786, '#D9B98E', 72]].map(([x, c, h], i) => (
        <g key={i}>
          <rect x={x as number} y={575 - (h as number)} width={62} height={h as number} rx={8} fill="#DDE8F2" fillOpacity={0.55} />
          <rect x={(x as number) + 4} y={575 - (h as number) * 0.7} width={54} height={(h as number) * 0.7 - 4} rx={5} fill={c as string} stroke="none" />
          <rect x={(x as number) + 6} y={575 - (h as number) - 10} width={50} height={12} rx={3} fill="#C9CED8" />
        </g>
      ))}
      <rect x={870} y={551} width={130} height={22} rx={11} fill="#D9A86C" />
      <rect x={852} y={556} width={20} height={12} rx={5} fill="#B98A50" /><rect x={998} y={556} width={20} height={12} rx={5} fill="#B98A50" />
      <rect x={1030} y={478} width={74} height={97} rx={3} fill="#7A4E30" />
      <rect x={1040} y={488} width={54} height={70} fill="#F3D7C2" />
      <path d="M 1046 548 Q 1067 520 1088 548 Z" fill="#E0787A" stroke="none" /><circle cx={1067} cy={512} r={10} fill="#C98B65" stroke="none" />
    </g>
    {/* el corcho con pedidos clavados */}
    <g>
      <rect x={630} y={652} width={430} height={256} rx={6} fill="#C99A6B" stroke="#7A5234" strokeWidth={14} />
      <rect x={630} y={652} width={430} height={256} rx={6} fill="url(#corcho)" />
      {[[650, 676, -5, '#FFFDF6'], [726, 688, 4, '#FFF3B0'], [802, 672, -3, '#FFFDF6'], [880, 690, 6, '#FFFDF6'], [956, 676, -4, '#FFF3B0'], [668, 786, 5, '#FFFDF6'], [748, 796, -6, '#FFFDF6'], [830, 782, 3, '#FFF3B0'], [910, 800, -2, '#FFFDF6'], [986, 786, 5, '#FFFDF6']].map(([x, y, r, c], i) => (
        <g key={i} transform={`rotate(${r} ${(x as number) + 30} ${(y as number) + 36})`}>
          <rect x={x as number} y={y as number} width={60} height={72} fill={c as string} stroke={TINTA} strokeWidth={1.8} />
          <path d={`M ${(x as number) + 9} ${(y as number) + 22} h 40 M ${(x as number) + 9} ${(y as number) + 34} h 34 M ${(x as number) + 9} ${(y as number) + 46} h 38 M ${(x as number) + 9} ${(y as number) + 58} h 22`} stroke="#8A93A8" strokeWidth={2.4} />
          <circle cx={(x as number) + 30} cy={(y as number) + 8} r={5} fill="#E23A2E" stroke={TINTA} strokeWidth={1.5} />
        </g>
      ))}
    </g>
  </g>
);

// ——— El escritorio de Marta y lo que tiene encima
const Lampara = { base: [122, 1230] as P, codo: [150, 1020] as P, cabeza: [322, 912] as P, apunta: [470, 1290] as P };
const ejeLampara = () => {
  const [cx, cy] = Lampara.cabeza, dx = Lampara.apunta[0] - cx, dy = Lampara.apunta[1] - cy, L = Math.hypot(dx, dy);
  const a: P = [dx / L, dy / L], n: P = [-a[1], a[0]];
  const en = (k: number, m: number): P => [cx + a[0] * k + n[0] * m, cy + a[1] * k + n[1] * m];
  return { a, n, en };
};

const Telefono: React.FC<{ t: number }> = ({ t }) => {
  const sacude = vibra(t) ? Math.sin(t * 150) * 2.6 : 0;
  const { a, b, c, d } = TELEFONO;
  const luz = encendido(t);
  return (
    <g transform={`translate(${sacude.toFixed(2)} 0)`}>
      <path d={poligono([[a[0] + 6, a[1] + 14], [b[0] + 6, b[1] + 14], [d[0] + 8, d[1] + 12], [c[0] + 8, c[1] + 12]])} fill="#3A2412" opacity={0.35} />
      <path d={poligono([a, b, d, c])} fill="#17131E" stroke="#17131E" strokeWidth={14} strokeLinejoin="round" />
      <path d={poligono([enTelefono(0.07, 0.05), enTelefono(0.93, 0.05), enTelefono(0.93, 0.95), enTelefono(0.07, 0.95)])} fill="#232B40" />
      {luz > 0 && (
        <g opacity={luz}>
          <path d={poligono([enTelefono(0.07, 0.05), enTelefono(0.93, 0.05), enTelefono(0.93, 0.95), enTelefono(0.07, 0.95)])} fill="#EAF4EE" />
          <path d={poligono([enTelefono(0.07, 0.05), enTelefono(0.93, 0.05), enTelefono(0.93, 0.16), enTelefono(0.07, 0.16)])} fill="#2F8F5B" />
          {MENSAJES.filter((m) => t >= m.t).slice(-5).map((m, i, arr) => {
            const v = 0.86 - (arr.length - 1 - i) * 0.14, ancho = 0.45 + (m.texto.length % 5) * 0.06;
            return <path key={m.t} d={poligono([enTelefono(0.13, v - 0.09), enTelefono(0.13 + ancho, v - 0.09), enTelefono(0.13 + ancho, v), enTelefono(0.13, v)])} fill="#FFFFFF" stroke="#C9D6CE" strokeWidth={1} />;
          })}
        </g>
      )}
    </g>
  );
};

const Taza: React.FC = () => (
  <g stroke={TINTA} strokeWidth={3} strokeLinejoin="round">
    <ellipse cx={956} cy={1252} rx={54} ry={12} fill="#3A2412" opacity={0.3} stroke="none" />
    <path d="M 992 1176 C 1026 1172 1030 1224 994 1226" fill="none" strokeWidth={13} stroke={TINTA} />
    <path d="M 992 1176 C 1026 1172 1030 1224 994 1226" fill="none" strokeWidth={7} stroke="#EFE7D6" />
    <path d="M 914 1162 L 914 1234 C 914 1258 994 1258 994 1234 L 994 1162 Z" fill="#EFE7D6" />
    <path d="M 914 1196 C 914 1206 994 1206 994 1196 L 994 1210 C 994 1220 914 1220 914 1210 Z" fill="#4A6FB3" stroke="none" />
    <path d="M 970 1166 L 970 1240" stroke="#FFFFFF" strokeWidth={6} opacity={0.5} />
    <path d="M 958 1166 C 990 1166 992 1250 958 1252" fill="none" stroke="#B8AE98" strokeWidth={0} />
    <ellipse cx={954} cy={1162} rx={40} ry={10} fill="#E2D8C4" />
    <ellipse cx={954} cy={1164} rx={33} ry={7} fill="#6B3F24" strokeWidth={1.5} />
  </g>
);

const Torta: React.FC = () => (
  <g stroke={TINTA} strokeWidth={3} strokeLinejoin="round">
    <ellipse cx={1010} cy={1372} rx={104} ry={30} fill="#F6F2EA" />
    <ellipse cx={1010} cy={1370} rx={78} ry={20} fill="none" stroke="#D9D2C2" strokeWidth={2} />
    <path d="M 956 1372 L 1050 1350 L 1052 1312 L 958 1334 Z" fill="#E8CFA9" />
    <path d="M 958 1334 L 1052 1312 L 1020 1296 L 938 1318 Z" fill="#FFF6E8" />
    <path d="M 938 1318 L 958 1334 L 956 1372 L 936 1356 Z" fill="#D9B98E" />
    <path d="M 957 1346 L 1051 1325 M 957 1358 L 1051 1337" stroke="#C98B65" strokeWidth={3} />
    <path d="M 990 1306 C 986 1292 1004 1286 1010 1298 C 1014 1308 1000 1314 990 1306 Z" fill="#E23A2E" strokeWidth={2.5} />
    <path d="M 1060 1384 L 1120 1360" stroke="#B8BEC9" strokeWidth={6} strokeLinecap="round" />
  </g>
);

const Cuaderno: React.FC<{ cuadro: number }> = ({ cuadro }) => {
  const { BL, BM, BR, FL, FM, FR } = CUADERNO;
  const L = lapiz(avance(cuadro));
  return (
    <g strokeLinejoin="round">
      <path d={poligono([[BL[0] + 8, BL[1] + 16], [BR[0] + 10, BR[1] + 14], [FR[0] + 14, FR[1] + 18], [FL[0] + 10, FL[1] + 20]])} fill="#3A2412" opacity={0.32} />
      <path d={poligono([[BL[0] - 12, BL[1] - 7], [BR[0] + 12, BR[1] - 8], [FR[0] + 14, FR[1] + 8], [FL[0] - 14, FL[1] + 9]])} fill="#8E3B3B" stroke={TINTA} strokeWidth={3} />
      <path d={poligono([BL, BM, FM, FL])} fill="#FBF6EA" stroke={TINTA} strokeWidth={2.2} />
      <path d={poligono([BM, BR, FR, FM])} fill="#FBF6EA" stroke={TINTA} strokeWidth={2.2} />
      <path d={poligono([izq(0.9, 0), BM, FM, izq(0.9, 1)])} fill="#E3D8C2" opacity={0.7} />
      <path d={poligono([BM, der(0.08, 0), der(0.08, 1), FM])} fill="#E3D8C2" opacity={0.5} />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} stroke="#B9C8E2" strokeWidth={1.4}>
          <path d={`M ${izq(0.03, RENGLON(i) + 0.012).join(' ')} L ${izq(0.97, RENGLON(i) + 0.012).join(' ')}`} />
          <path d={`M ${der(0.03, RENGLON(i) + 0.012).join(' ')} L ${der(0.97, RENGLON(i) + 0.012).join(' ')}`} />
        </g>
      ))}
      <path d={`M ${izq(0.075, 0.02).join(' ')} L ${izq(0.075, 0.98).join(' ')}`} stroke="#E0787A" strokeWidth={1.6} />
      {Array.from({ length: 12 }, (_, i) => {
        const p = bilineal(BM, BM, FM, FM, 0, 0.04 + i * 0.083);
        return <ellipse key={i} cx={p[0]} cy={p[1]} rx={9} ry={4} fill="none" stroke="#8D939E" strokeWidth={2.6} />;
      })}
      <g fill="none" stroke="#3E3A4C" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round">
        {Array.from({ length: PRIMER }, (_, i) => <path key={i} d={trazo(i, U1)} />)}
        {Array.from({ length: L.renglon - PRIMER }, (_, i) => <path key={i + PRIMER} d={trazo(i + PRIMER, U1)} />)}
        <path d={trazo(L.renglon, L.u)} />
      </g>
    </g>
  );
};

const Escritorio: React.FC<{ t: number; cuadro: number }> = ({ t, cuadro }) => {
  const { en } = ejeLampara();
  return (
    <g>
      <path d="M -900 1180 L 2000 1180 L 2500 1446 L -1400 1446 Z" fill="url(#madera)" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = -600 + i * 130 + random(`veta${i}`) * 50;
        return <path key={i} d={`M ${x} 1182 Q ${x + 30} 1300 ${540 + (x - 540) * 1.36} 1446`} stroke="#A36B3E" strokeWidth={2} fill="none" opacity={0.45} />;
      })}
      <path d="M -900 1180 H 2000" stroke={TINTA} strokeWidth={3} />
      <path d="M -1400 1446 H 2500 V 1480 H -1400 Z" fill="#87522C" stroke={TINTA} strokeWidth={3} />
      <path d="M -1400 1449 H 2500" stroke="#E0AA74" strokeWidth={3} opacity={0.8} />
      <rect x={-1400} y={1480} width={3900} height={1600} fill="url(#frente)" />
      <g stroke={TINTA} strokeWidth={3}>
        <rect x={40} y={1518} width={440} height={250} rx={10} fill="#A06A3A" />
        <rect x={600} y={1518} width={440} height={250} rx={10} fill="#A06A3A" />
        <rect x={215} y={1594} width={90} height={16} rx={8} fill="#D7B46A" />
        <rect x={775} y={1594} width={90} height={16} rx={8} fill="#D7B46A" />
      </g>
      {/* los papelitos de pedidos apilados, con su pinza */}
      <g stroke={TINTA} strokeWidth={2} strokeLinejoin="round">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={poligono([[196 + i * 2, 1198 - i * 4], [318 + i * 3, 1194 - i * 4], [330 + i * 2, 1222 - i * 4], [194 + i * 3, 1228 - i * 4]])} fill={i % 2 ? '#FFF3B0' : '#FFFDF6'} />)}
        <path d="M 246 1170 L 276 1168 L 280 1186 L 244 1188 Z" fill="#26222A" />
        <path d="M 252 1170 L 258 1154 M 270 1169 L 266 1153" stroke="#B8BEC9" strokeWidth={3} fill="none" />
      </g>
      {/* la lámpara */}
      <g stroke={TINTA} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M ${Lampara.base[0] - 180} ${Lampara.base[1] + 6} C -40 1250 40 1236 ${Lampara.base[0]} ${Lampara.base[1]}`} stroke="#26222A" strokeWidth={5} fill="none" />
        <ellipse cx={Lampara.base[0]} cy={Lampara.base[1] + 12} rx={70} ry={16} fill="#3A2412" opacity={0.3} stroke="none" />
        <ellipse cx={Lampara.base[0]} cy={Lampara.base[1]} rx={64} ry={17} fill="#B27E36" strokeWidth={3} />
        <path d={`M ${Lampara.base.join(' ')} L ${Lampara.codo.join(' ')} L ${Lampara.cabeza.join(' ')}`} stroke={TINTA} strokeWidth={15} fill="none" />
        <path d={`M ${Lampara.base.join(' ')} L ${Lampara.codo.join(' ')} L ${Lampara.cabeza.join(' ')}`} stroke="#C8943E" strokeWidth={9} fill="none" />
        <circle cx={Lampara.codo[0]} cy={Lampara.codo[1]} r={11} fill="#B27E36" strokeWidth={3} />
        <path d={poligono([en(-14, 24), en(-14, -24), en(80, -56), en(80, 56)])} fill="#B27E36" strokeWidth={3} />
        <path d={poligono([en(-4, 16), en(-4, -10), en(70, -36), en(70, 30)])} fill="#D9A84E" stroke="none" opacity={0.6} />
        <circle cx={Lampara.cabeza[0]} cy={Lampara.cabeza[1]} r={12} fill="#B27E36" strokeWidth={3} />
      </g>
      <Cuaderno cuadro={cuadro} />
      <Telefono t={t} />
      <Taza />
      <Torta />
      {/* el tarro de lápices */}
      <g stroke={TINTA} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M 1052 1090 L 1060 1020 M 1072 1094 L 1094 1030 M 1062 1092 L 1040 1016" stroke="#F2C94C" strokeWidth={8} />
        <path d="M 1034 1100 L 1102 1100 L 1098 1190 L 1038 1190 Z" fill="#5C8FD6" />
      </g>
    </g>
  );
};

// ——— Lo que está más cerca de la cámara (desenfocado): un tarro con cucharas y una torta bajo su campana
const Delante: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -30 1620 L 40 1380 M 40 1620 L 110 1400 M 110 1620 L 160 1430" stroke="#B98A50" strokeWidth={22} strokeLinecap="round" />
    <ellipse cx={40} cy={1372} rx={34} ry={48} fill="#C9974F" />
    <path d="M 168 1430 C 150 1390 190 1360 200 1400 C 206 1430 186 1450 168 1430 Z" fill="none" stroke="#C9CED8" strokeWidth={10} />
    <path d="M -80 1580 L 220 1580 L 206 2200 L -66 2200 Z" fill="#CFE0F0" opacity={0.55} />
    <path d="M -80 1580 L 220 1580" stroke="#F6F8FB" strokeWidth={10} opacity={0.6} />
    <path d="M 880 2200 L 880 1700 C 880 1560 1240 1560 1240 1700 L 1240 2200 Z" fill="#E6C3C8" />
    <path d="M 880 1700 C 880 1560 1240 1560 1240 1700 C 1200 1740 920 1740 880 1700 Z" fill="#F6E2E4" />
    <circle cx={1000} cy={1640} r={20} fill="#E23A2E" /><circle cx={1090} cy={1630} r={20} fill="#E23A2E" />
    <path d="M 840 2200 L 840 1660 C 840 1420 1290 1420 1290 1660 L 1290 2200" fill="none" stroke="#DDE8F2" strokeWidth={10} opacity={0.6} />
  </g>
);

// ——— La luz: el azul de la noche, la lámpara, la luna en la pared, el polvo y el vapor
const Vapor: React.FC<{ t: number }> = ({ t }) => (
  <g filter="url(#difuso)" opacity={0.5}>
    {[0, 1, 2].map((i) => {
      const f = (t * 0.45 + i / 3) % 1, y0 = 1150 - f * 160, x0 = 954 + (i - 1) * 14;
      const d = `M ${x0} ${y0 + 60} C ${x0 - 20} ${y0 + 20} ${x0 + 24} ${y0 - 10} ${x0 + Math.sin(t * 2 + i) * 14} ${y0 - 60}`;
      return <path key={i} d={d} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin(f * Math.PI) * 0.6} />;
    })}
  </g>
);

const Polvo: React.FC<{ t: number }> = ({ t }) => {
  const { en } = ejeLampara();
  return (
    <g>
      {Array.from({ length: 26 }, (_, i) => {
        const k = 90 + random(`pk${i}`) * 330, m = (random(`pm${i}`) - 0.5) * (40 + k * 0.9);
        const [x, y] = en(k, m);
        const dx = Math.sin(t * (0.3 + random(`pv${i}`) * 0.5) + i) * 14, dy = Math.cos(t * (0.25 + random(`pw${i}`) * 0.4) + i * 2) * 10 - t * 6;
        const brillo = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + random(`pb${i}`)) + i));
        return <circle key={i} cx={x + dx} cy={y + dy} r={1.3 + random(`pr${i}`) * 2} fill="#FFE6B8" opacity={brillo * 0.75} />;
      })}
    </g>
  );
};

const Luz: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const { en } = ejeLampara();
  const v0 = aPantalla(c, PARED, [51, 261]), v1 = aPantalla(c, PARED, [459, 919]);
  const tel = encendido(t), destello = Math.max(0, ...MENSAJES.map((m) => (t >= m.t && t < m.t + 0.4 ? 1 - (t - m.t) / 0.4 : 0)));
  return (
    <>
      <clipPath id="ventana"><rect x={v0[0]} y={v0[1]} width={v1[0] - v0[0]} height={v1[1] - v0[1]} /></clipPath>
      {/* la noche: todo se tiñe de azul, menos donde llega la lámpara */}
      <Capa c={c} z={ESCRITORIO}>
        <rect x={-3000} y={-4000} width={7000} height={9000} fill="url(#noche)" style={{ mixBlendMode: 'multiply' }} />
      </Capa>
      {/* la luz de la luna que entra por la ventana y cae en la pared, y lo que brilla afuera */}
      <Capa c={c} z={PARED}>
        <g style={{ mixBlendMode: 'screen' }} filter="url(#difuso-luna)" opacity={0.62}>
          <path fillRule="evenodd" d="M 690 -50 L 1010 -70 L 1096 336 L 752 356 Z M 846 -60 L 864 -61 L 938 340 L 920 341 Z M 716 112 L 1044 92 L 1047 106 L 719 126 Z" fill="#7F97DB" />
        </g>
      </Capa>
      <g clipPath="url(#ventana)"><Capa c={c} z={CIUDAD} desenfoque={2.5} id="ciudad-luces"><Ciudad luces /></Capa></g>
      {/* la lámpara: el foco, el cono de luz, el círculo en el escritorio y el polvo */}
      <Capa c={c} z={ESCRITORIO}>
        <g style={{ mixBlendMode: 'screen' }}>
          <path d={poligono([en(76, -50), en(76, 50), en(430, 250), en(430, -250)])} fill="url(#cono)" opacity={0.9} />
          <ellipse cx={Lampara.apunta[0]} cy={Lampara.apunta[1]} rx={330} ry={120} fill="url(#charco)" />
          <circle cx={en(70, 0)[0]} cy={en(70, 0)[1]} r={34} fill="#FFF4D6" filter="url(#difuso)" />
          <circle cx={en(70, 0)[0]} cy={en(70, 0)[1]} r={90} fill="#FFC470" opacity={0.35} filter="url(#difuso-grande)" />
          <Polvo t={t} />
          <Vapor t={t} />
          {tel > 0 && <ellipse cx={132} cy={1372} rx={150 + destello * 40} ry={70 + destello * 20} fill="#9DE3B8" opacity={(0.22 + destello * 0.3) * tel} filter="url(#difuso-grande)" />}
        </g>
      </Capa>
    </>
  );
};

// ——— Los globos de los mensajes: salen del teléfono y se apilan hacia arriba
const Globos: React.FC<{ c: Cam; t: number }> = ({ c, t }) => (
  <Capa c={c} z={ESCRITORIO - 30}>
    {MENSAJES.map((m, i) => {
      const u = t - m.t;
      if (u < 0) return null;
      const sale = interpolate(u, [0, 0.32], [0, 1], { ...fijo, easing: Easing.out(Easing.back(1.7)) });
      const posicion = interpolate(u, [0, 0.3], [0, 1], { ...fijo, easing: Easing.out(Easing.cubic) });
      const sube = MENSAJES.slice(i + 1).reduce((s, n) => s + interpolate(t - n.t, [0, 0.3], [0, 1], { ...fijo, easing: Easing.out(Easing.cubic) }), 0);
      const x = interpolate(posicion, [0, 1], [132, 36]), y = interpolate(posicion, [0, 1], [1360, 1112]) - sube * 86;
      const opacidad = interpolate(sube, [3.4, 4.4], [1, 0], fijo);
      if (opacidad <= 0) return null;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${Math.max(0.05, sale) * 0.88})`} opacity={opacidad}>
          <rect x={4} y={10} width={452} height={80} rx={28} fill="#0B1533" opacity={0.28} />
          <rect x={0} y={0} width={452} height={80} rx={28} fill="#FFFFFF" />
          <path d="M 18 66 L 6 94 L 44 72 Z" fill="#FFFFFF" />
          <circle cx={42} cy={40} r={22} fill={m.color} />
          <text x={42} y={48} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22} fill="#FFFFFF">{m.quien}</text>
          <text x={78} y={50} fontFamily={SANS} fontWeight={600} fontSize={27} fill="#1E2433">{m.texto}</text>
          <text x={438} y={72} textAnchor="end" fontFamily={SANS} fontWeight={500} fontSize={15} fill="#8A93A8">23:0{Math.min(9, i + 1)}</text>
        </g>
      );
    })}
  </Capa>
);

const Defs: React.FC<{ cuadro: number }> = ({ cuadro }) => (
  <defs>
    <linearGradient id="cielo-noche" x1="0" y1="-300" x2="0" y2="1000" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#0A1338" /><stop offset="0.7" stopColor="#24366F" /><stop offset="1" stopColor="#4A4A7E" />
    </linearGradient>
    <pattern id="papel-mural" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 32 0 V 64" stroke="#D8C6AA" strokeWidth={10} /><circle cx={0} cy={32} r={3} fill="#D8C6AA" /><circle cx={64} cy={32} r={3} fill="#D8C6AA" />
    </pattern>
    <pattern id="corcho" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx={4} cy={5} r={1.6} fill="#A9794C" /><circle cx={11} cy={11} r={1.2} fill="#B88A5C" /></pattern>
    <linearGradient id="madera" x1="0" y1="1180" x2="0" y2="1446" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#B98353" /><stop offset="1" stopColor="#C99260" /></linearGradient>
    <linearGradient id="frente" x1="0" y1="1480" x2="0" y2="2000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#95602F" /><stop offset="1" stopColor="#5E3A1C" /></linearGradient>
    <radialGradient id="noche" cx="470" cy="1170" r="1150" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#FFF4E2" /><stop offset="0.22" stopColor="#F6D9B8" /><stop offset="0.5" stopColor="#9893B2" /><stop offset="1" stopColor="#46518A" />
    </radialGradient>
    <linearGradient id="cono" x1={Lampara.cabeza[0]} y1={Lampara.cabeza[1]} x2={Lampara.apunta[0]} y2={Lampara.apunta[1] + 60} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#FFD9A0" stopOpacity={0.55} /><stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
    </linearGradient>
    <radialGradient id="charco"><stop offset="0" stopColor="#FFD7A0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFD7A0" stopOpacity={0} /></radialGradient>
    <radialGradient id="vineta" cx="50%" cy="46%" r="75%"><stop offset="0.55" stopColor="#0B1533" stopOpacity={0} /><stop offset="1" stopColor="#0B1533" stopOpacity={0.7} /></radialGradient>
    <filter id="difuso" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="difuso-luna" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5" /></filter>
    <filter id="difuso-grande" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="22" /></filter>
    <filter id="borde-frio" x="-10%" y="-10%" width="120%" height="120%">
      <feFlood floodColor="#CFE0FF" /><feComposite in2="SourceAlpha" operator="in" /><feGaussianBlur stdDeviation="2.5" />
    </filter>
    <filter id="grano" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={cuadro % 24} /><feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>
);

export const Toma1: React.FC = () => {
  const cuadro = useCurrentFrame(), t = cuadro / FPS;
  const c = camara(t);
  const g = gesto(t, c, cuadro);
  const desenfoquePared = interpolate(t, [1.25, 2.7], [0, 2.2], fijo);
  const negro = interpolate(t, [DURA - 0.32, DURA - 0.02], [0, 1], fijo);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1533' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <Defs cuadro={cuadro} />
        <Capa c={c} z={CIUDAD} desenfoque={3} id="ciudad"><Ciudad /></Capa>
        <Capa c={c} z={PARED} desenfoque={desenfoquePared} id="pared"><Pared t={t} /></Capa>
        <Capa c={c} z={MARTA} id="marta">
          <g transform={`translate(${CUELLO[0]} ${CUELLO[1]})`}>
            <use href="#cuerpo-marta" transform="translate(-5 -3)" filter="url(#borde-frio)" opacity={0.5} />
            <g id="cuerpo-marta"><MartaCuerpo g={g} /></g>
          </g>
        </Capa>
        <Capa c={c} z={ESCRITORIO} id="escritorio"><Escritorio t={t} cuadro={cuadro} /></Capa>
        <Capa c={c} z={MARTA} id="brazos"><g transform={`translate(${CUELLO[0]} ${CUELLO[1]})`}><MartaBrazos g={g} /></g></Capa>
        <Capa c={c} z={DELANTE} desenfoque={13} id="delante"><Delante /></Capa>
        <Luz c={c} t={t} />
        <Globos c={c} t={t} />
        <rect width={W} height={H} fill="url(#vineta)" />
        <rect width={W} height={H} filter="url(#grano)" opacity={0.09} style={{ mixBlendMode: 'overlay' }} />
      </svg>
      <Subtitulo texto="Son las once" t={t} dura={3.8} arriba="76%" />
      {t >= 3.8 && <Subtitulo texto="A mano" t={t - 3.8} dura={2.55} arriba="76%" />}
      <AbsoluteFill style={{ backgroundColor: '#000000', opacity: negro }} />
      <Sequence from={Math.round(VOZ_ENTRA * FPS)} name="Voz">
        <Audio src={staticFile('dibujos/voz.mp3')} volume={(f) => interpolate(f / FPS + VOZ_ENTRA, [DURA - 0.3, DURA - 0.05], [1, 0], fijo)} />
      </Sequence>
      <Audio src={staticFile('dibujos/musica.mp3')} volume={(f) => interpolate(f / FPS, [0, 0.8], [0, 0.24], fijo) * interpolate(f / FPS, [DURA - 0.6, DURA], [1, 0], fijo)} />
      <Audio src={staticFile('animado/toma1-efectos.wav')} />
    </AbsoluteFill>
  );
};
