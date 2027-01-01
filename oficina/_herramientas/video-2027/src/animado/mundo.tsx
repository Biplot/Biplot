// El mundo del video animado, dibujado con código: una cuadra vista en corte, como una casa de muñecas. A la izquierda
// la pastelería de Marta, al medio un pasaje con un farol y a la derecha la oficina de BiPlot. La cámara lo recorre sin
// cortes. Todo en unidades del mundo (el suelo en y = 1540); la luz cambia con la hora (noche, mañana, tarde).
import React from 'react';
import { interpolate, interpolateColors, random } from 'remotion';
import { Logo } from '../marca';
import { fijo, kf } from './anim';
import { OL, SUELO, TINTA } from './figura';

export const TECHO = 400;
export type Luz = { noche: number; tarde: number; lampara: number };

// La hora: 1 = noche; «tarde» es la luz dorada de las seis
export const luz = (t: number): Luz => ({
  noche: kf(t, [[0, 1], [6.9, 1], [7.5, 0], [9.3, 0], [9.9, 1], [24.14, 1], [24.15, 0], [26.8, 0], [28.4, 0.6]]),
  tarde: kf(t, [[24.14, 0], [24.15, 1], [26.8, 1], [28.4, 0.5]]),
  lampara: kf(t, [[0, 1], [7.0, 1], [7.25, 0], [9.6, 0], [9.9, 1], [24.14, 1], [24.15, 0]]),
});
const mezcla = (a: string, b: string, k: number) => interpolateColors(Math.max(0, Math.min(1, k)), [0, 1], [a, b]);
const segunHora = (L: Luz, dia: string, noche: string, tarde: string) => mezcla(mezcla(dia, tarde, L.tarde), noche, L.noche);

// ——— Piezas de la pastelería (posiciones fijas)
export const ESCRITORIO = { x0: 90, x1: 780, cubierta: 1215 };
export const SILLA_X = 606;
export const TABLET = { x: 652, y: 975, w: 124 }; // la pantalla de la tablet de Marta (alto = w · 356/200)
export const KIOSKO = { x: 3150, y: 840, w: 200 }; // la pantalla de la máquina de The Engine
export const PLANO = { x: 1920, y: 640, w: 360, h: 520 };
const NOTEBOOK = { bisagra: [250, 1214] as [number, number], ancho: [80, -18] as [number, number], largo: 140, base: 140 };

// La tapa del computador: ángulo en grados (102 abierta, 2 cerrada)
export const tapa = (t: number) => kf(t, [[0, 102], [25.0, 102], [25.45, 3]]);
const vectorTapa = (ang: number): [number, number] => [NOTEBOOK.largo * Math.cos((ang * Math.PI) / 180), -NOTEBOOK.largo * Math.sin((ang * Math.PI) / 180)];
export const bordeTapa = (ang: number, k = 1): [number, number] => {
  const v = vectorTapa(ang), [x, y] = NOTEBOOK.bisagra;
  return [x + NOTEBOOK.ancho[0] * 0.75 + v[0] * k, y + NOTEBOOK.ancho[1] * 0.75 + v[1] * k];
};

// ——— Defs: degradados y tramas
export const Defs: React.FC<{ L: Luz }> = ({ L }) => (
  <defs>
    <linearGradient id="cielo" x1="0" y1="-1400" x2="0" y2={SUELO} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={segunHora(L, '#5FA8E6', '#070F28', '#3E3F86')} />
      <stop offset="0.55" stopColor={segunHora(L, '#9FD0F4', '#14225A', '#C8607A')} />
      <stop offset="1" stopColor={segunHora(L, '#DDF0FC', '#253A7A', '#F6B45E')} />
    </linearGradient>
    <pattern id="puntos" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="2.4" fill="#30479A" /></pattern>
    <pattern id="ladrillos" width="60" height="32" patternUnits="userSpaceOnUse">
      <rect width="60" height="32" fill="#7A4A3C" /><path d="M0 16 H60 M30 0 V16 M0 16 V32 M60 16 V32" stroke="#5E372D" strokeWidth="3" />
    </pattern>
    <pattern id="tablero" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="3" fill="#A88560" /></pattern>
    <pattern id="cuadricula" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 H0 V40" fill="none" stroke="#5B8EDB" strokeWidth="1.5" /></pattern>
    <radialGradient id="brillo"><stop offset="0" stopColor="#FFFFFF" stopOpacity="1" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
    <filter id="difuso" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
  </defs>
);

// ——— El cielo, con estrellas y luna de noche, y la ciudad lejos
export const Cielo: React.FC<{ L: Luz }> = ({ L }) => (
  <>
    <rect x={-3000} y={-4000} width={10000} height={4000 + SUELO} fill="url(#cielo)" />
    <g opacity={L.noche}>
      {Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={-600 + random(`ex${i}`) * 5400} cy={-1300 + random(`ey${i}`) * 1500} r={1.5 + random(`er${i}`) * 2.5} fill="#F6F8FB" opacity={0.5 + random(`eo${i}`) * 0.5} />
      ))}
      <circle cx={2250} cy={-760} r={70} fill="#F3EFD8" />
      <circle cx={2276} cy={-780} r={64} fill={segunHora(L, '#9FD0F4', '#0D1838', '#7A4F88')} />
    </g>
    <g opacity={1 - L.noche} fill="#FFFFFF">
      {[[300, -400, 1], [1500, -700, 1.3], [2900, -300, 0.9]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${e})`} opacity={0.8}>
          <ellipse cx={0} cy={0} rx={120} ry={40} /><ellipse cx={-60} cy={-20} rx={70} ry={45} /><ellipse cx={50} cy={-30} rx={80} ry={55} />
        </g>
      ))}
    </g>
  </>
);

const EDIFICIOS_LEJOS: [number, number, number][] = [[-700, 180, 260], [-420, 60, 220], [-180, 140, 300], [140, 20, 240], [400, 120, 280], [700, -40, 230], [960, 90, 300], [1280, -10, 260], [1560, 110, 240], [1820, 30, 280], [2120, 150, 250], [2400, -20, 300], [2720, 80, 240], [2980, 10, 280], [3280, 130, 260], [3560, 40, 300], [3880, 100, 250], [4160, 0, 280], [4460, 140, 300]];
export const CiudadLejos: React.FC<{ L: Luz }> = ({ L }) => (
  <g>
    {EDIFICIOS_LEJOS.map(([x, y, w], i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height={SUELO - y} fill={segunHora(L, '#A9C6E4', '#121D45', '#7B5C8C')} />
        <g opacity={L.noche} fill="#FFD98A">
          {Array.from({ length: 14 }, (_, j) => (random(`v${i}-${j}`) > 0.5 ? <rect key={j} x={x + 24 + (j % 4) * ((w - 48) / 4)} y={y + 40 + Math.floor(j / 4) * 70} width={22} height={30} /> : null))}
        </g>
      </g>
    ))}
  </g>
);

// ——— El pasaje entre la pastelería y la oficina: edificios del fondo, la vereda y un farol
export const Pasaje: React.FC<{ L: Luz }> = ({ L }) => (
  <g>
    <rect x={1300} y={520} width={360} height={SUELO - 520} fill={segunHora(L, '#C9B8A6', '#2A2A48', '#A77A72')} stroke={TINTA} strokeWidth={OL} />
    {[0, 1, 2, 3].map((f) => [0, 1].map((c) => <rect key={`${f}${c}`} x={1340 + c * 160} y={580 + f * 210} width={120} height={150} rx={6} fill={segunHora(L, '#8FB3D4', '#1B2550', '#E6A07A')} stroke={TINTA} strokeWidth={4} />))}
    <rect x={1300} y={SUELO - 24} width={360} height={24} fill="#8E93A3" />
    <g>
      <rect x={1474} y={700} width={14} height={SUELO - 700} fill="#2B2F45" stroke={TINTA} strokeWidth={4} />
      <path d="M 1481 720 C 1481 680 1520 670 1546 690" stroke="#2B2F45" strokeWidth={10} fill="none" />
      <path d="M 1526 690 L 1566 690 L 1576 716 L 1516 716 Z" fill="#2B2F45" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <rect x={1460} y={SUELO - 40} width={42} height={40} rx={6} fill="#2B2F45" stroke={TINTA} strokeWidth={4} />
    </g>
  </g>
);

// ——— El reloj de la pastelería: 11 de la noche, 9 de la mañana, 9 de la noche y 6 de la tarde
const Reloj: React.FC<{ t: number }> = ({ t }) => {
  const hora = kf(t, [[0, 330], [6.9, 330], [7.5, 630], [9.3, 630], [9.9, 990], [24.14, 990], [24.15, 1260]]);
  const minuto = (hora * 12) % 360, segundo = Math.floor(t) * 6;
  const aguja = (ang: number, L: number, w: number, c: string) => <path d={`M 0 0 L ${Math.sin((ang * Math.PI) / 180) * L} ${-Math.cos((ang * Math.PI) / 180) * L}`} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g transform="translate(960 540)">
      <circle r={58} fill="#FBF6EC" stroke={TINTA} strokeWidth={OL + 1} />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.sin((i * Math.PI) / 6) * 46} cy={-Math.cos((i * Math.PI) / 6) * 46} r={i % 3 === 0 ? 4 : 2.2} fill={TINTA} />)}
      {aguja(hora, 28, 7, TINTA)}{aguja(minuto, 42, 5, TINTA)}{aguja(segundo, 44, 2, '#E23A2E')}
      <circle r={5} fill={TINTA} />
    </g>
  );
};

// ——— La pastelería por dentro (lo que queda detrás de Marta)
export const Pasteleria: React.FC<{ t: number; L: Luz }> = ({ t, L }) => (
  <g>
    <rect x={0} y={TECHO} width={1260} height={SUELO - TECHO} fill="#EADBC4" />
    <rect x={0} y={1330} width={1260} height={SUELO - 1330} fill="#D8C2A2" />
    <path d={`M 0 1330 H 1260`} stroke="#B89C78" strokeWidth={6} />
    {/* la ventana: afuera, el cielo y los edificios del frente */}
    <g>
      <rect x={70} y={540} width={320} height={360} fill="url(#cielo)" />
      <rect x={90} y={700} width={110} height={200} fill={segunHora(L, '#B7A7C9', '#1A2452', '#8A5F86')} />
      <rect x={230} y={640} width={140} height={260} fill={segunHora(L, '#C7B49E', '#222C5C', '#9A6A78')} />
      <g opacity={L.noche} fill="#FFD98A">{[[110, 730], [150, 790], [250, 680], [300, 760], [340, 820], [260, 840]].map(([x, y], i) => <rect key={i} x={x} y={y} width={20} height={26} />)}</g>
      <rect x={70} y={540} width={320} height={360} fill="none" stroke="#8A5A3A" strokeWidth={16} />
      <path d="M 230 540 V 900 M 70 720 H 390" stroke="#8A5A3A" strokeWidth={10} />
      <rect x={58} y={896} width={344} height={18} rx={4} fill="#9C6A46" stroke={TINTA} strokeWidth={4} />
    </g>
    {/* repisas con moldes y cajas */}
    <g stroke={TINTA} strokeWidth={4}>
      {[700, 850].map((y) => <rect key={y} x={800} y={y} width={320} height={16} rx={3} fill="#A8714A" />)}
      <rect x={816} y={650} width={70} height={50} rx={6} fill="#B8BEC9" /><rect x={896} y={662} width={60} height={38} rx={6} fill="#C9CED8" />
      <rect x={976} y={636} width={60} height={64} rx={4} fill="#F2C3C9" /><rect x={1046} y={650} width={56} height={50} rx={4} fill="#F3EAD8" />
      <rect x={820} y={790} width={44} height={60} rx={10} fill="#E9E2D0" /><rect x={872} y={800} width={44} height={50} rx={10} fill="#D9B98E" />
      <rect x={940} y={806} width={90} height={44} rx={6} fill="#B8BEC9" /><rect x={1044} y={780} width={60} height={70} rx={4} fill="#F2C3C9" />
    </g>
    <Reloj t={t} />
    {/* el corcho con pedidos */}
    <g>
      <rect x={800} y={930} width={320} height={180} rx={8} fill="#C9A27A" stroke="#7A5234" strokeWidth={10} />
      {[[830, 950, -6], [900, 960, 4], [968, 946, -3], [1036, 958, 7], [850, 1030, 5], [930, 1024, -5], [1010, 1034, 3]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + 26} ${y + 30})`}>
          <rect x={x} y={y} width={52} height={60} fill="#FFFDF6" stroke={TINTA} strokeWidth={3} />
          <path d={`M ${x + 8} ${y + 18} H ${x + 44} M ${x + 8} ${y + 30} H ${x + 38} M ${x + 8} ${y + 42} H ${x + 30}`} stroke="#9AA3B5" strokeWidth={3} />
          <circle cx={x + 26} cy={y + 6} r={5} fill="#E23A2E" stroke={TINTA} strokeWidth={2} />
        </g>
      ))}
    </g>
    {/* el horno */}
    <g stroke={TINTA} strokeWidth={OL}>
      <rect x={1110} y={1170} width={140} height={370} rx={8} fill="#C9CED8" />
      <rect x={1126} y={1240} width={108} height={90} rx={8} fill="#3A3F52" />
      <rect x={1126} y={1360} width={108} height={150} rx={6} fill="#B8BEC9" strokeWidth={3} />
      <circle cx={1146} cy={1200} r={9} fill="#3A3F52" strokeWidth={3} /><circle cx={1180} cy={1200} r={9} fill="#3A3F52" strokeWidth={3} /><circle cx={1214} cy={1200} r={9} fill="#3A3F52" strokeWidth={3} />
    </g>
    {/* la silla de Marta */}
    <g stroke={TINTA} strokeWidth={OL}>
      <rect x={SILLA_X - 16} y={1130} width={32} height={230} rx={10} fill="#7A3B3B" />
    </g>
  </g>
);

// ——— El escritorio de Marta y lo que hay encima (se dibuja delante de ella)
const Burbuja: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-62} y={-24} width={124} height={48} rx={18} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
    <path d="M -40 20 L -50 40 L -24 22" fill="#FFFFFF" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -46 20 L -24 20" stroke="#FFFFFF" strokeWidth={6} />
    <circle cx={-38} cy={0} r={11} fill="#4CC38A" stroke={TINTA} strokeWidth={3} />
    <rect x={-18} y={-10} width={60} height={8} rx={4} fill="#C9CFDC" /><rect x={-18} y={4} width={40} height={8} rx={4} fill="#C9CFDC" />
  </g>
);
// Los mensajes: saltan del teléfono, esperan un momento y Marta los copia al computador
const MENSAJES = [4.0, 4.6, 5.2];
const POS_MENSAJE: [number, number][] = [[150, 1010], [250, 950], [130, 880]];
export const filasPlanilla = (t: number) => 4 + MENSAJES.filter((m) => t > m + 0.85).length;
export const Mensajes: React.FC<{ t: number }> = ({ t }) => (
  <>
    {MENSAJES.map((m, i) => {
      const u = t - m;
      if (u < 0 || u > 1.0) return null;
      const sube = interpolate(u, [0, 0.3], [0, 1], fijo), va = interpolate(u, [0.6, 0.95], [0, 1], fijo);
      const [px, py] = POS_MENSAJE[i];
      const x = interpolate(sube, [0, 1], [188, px]) + (300 - px) * va, y = interpolate(sube, [0, 1], [1200, py]) + (1120 - py) * va;
      const s = interpolate(u, [0, 0.18, 0.3], [0.3, 1.08, 1], fijo) * (1 - va * 0.75);
      return <Burbuja key={i} x={x} y={y} s={s} o={1 - interpolate(u, [0.85, 1], [0, 1], fijo)} />;
    })}
  </>
);
export const vibra = (t: number) => MENSAJES.some((m) => t > m - 0.15 && t < m + 0.2);

const Lampara: React.FC = () => (
  <g stroke={TINTA} strokeWidth={OL} strokeLinejoin="round">
    <ellipse cx={130} cy={1212} rx={44} ry={10} fill="#C08A3E" />
    <path d="M 130 1208 L 168 1040 L 290 992" stroke={TINTA} strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M 130 1208 L 168 1040 L 290 992" stroke="#C08A3E" strokeWidth={8} fill="none" strokeLinecap="round" />
    <circle cx={168} cy={1040} r={10} fill="#C08A3E" />
    <path d="M 262 968 L 312 980 L 336 1046 L 252 1024 Z" fill="#C08A3E" />
  </g>
);

const Notebook: React.FC<{ t: number }> = ({ t }) => {
  const [bx, by] = NOTEBOOK.bisagra, [ax, ay] = NOTEBOOK.ancho, v = vectorTapa(tapa(t));
  const p2: [number, number] = [bx + ax, by + ay], base = NOTEBOOK.base;
  return (
    <g stroke={TINTA} strokeWidth={OL} strokeLinejoin="round">
      <path d={`M ${bx} ${by} L ${p2[0]} ${p2[1]} L ${p2[0] + base} ${p2[1]} L ${bx + base} ${by} Z`} fill="#B8BEC9" />
      <path d={`M ${bx + 20} ${by - 4} L ${p2[0] + 14} ${p2[1] + 4} L ${p2[0] + base - 50} ${p2[1] + 4} L ${bx + base - 56} ${by - 4} Z`} fill="#8C93A6" strokeWidth={3} />
      <path d={`M ${bx} ${by} L ${p2[0]} ${p2[1]} L ${p2[0] + v[0]} ${p2[1] + v[1]} L ${bx + v[0]} ${by + v[1]} Z`} fill="#9AA3B5" />
    </g>
  );
};
// La pantalla del computador: la planilla, con una fila más por cada mensaje copiado (se dibuja encendida)
export const PantallaNotebook: React.FC<{ t: number }> = ({ t }) => {
  const ang = tapa(t);
  if (ang < 20) return null;
  const [bx, by] = NOTEBOOK.bisagra, [ax, ay] = NOTEBOOK.ancho, v = vectorTapa(ang);
  const p4: [number, number] = [bx + v[0], by + v[1]];
  const filas = filasPlanilla(t);
  return (
    <g transform={`matrix(${ax / 100} ${ay / 100} ${-v[0] / 140} ${-v[1] / 140} ${p4[0]} ${p4[1]})`} opacity={interpolate(ang, [20, 60], [0, 1], fijo)}>
      <rect x={8} y={8} width={84} height={124} fill="#F6F8FB" />
      <rect x={8} y={8} width={84} height={14} fill="#3FA56B" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <path d={`M 8 ${30 + i * 11} H 92`} stroke="#D3DEEC" strokeWidth={1.2} />
          {i < filas && <><rect x={12} y={32 + i * 11} width={22} height={6} fill="#9AA3B5" /><rect x={40} y={32 + i * 11} width={30} height={6} fill="#C6D0E8" /><rect x={76} y={32 + i * 11} width={12} height={6} fill="#9AA3B5" /></>}
        </g>
      ))}
      <path d="M 38 22 V 132 M 72 22 V 132" stroke="#D3DEEC" strokeWidth={1.2} />
    </g>
  );
};

// El papelito que se pierde: se desliza del montón, cae por el lado del escritorio y se mete debajo
export const papelito = (t: number) => {
  const x = kf(t, [[6.45, 690], [6.8, 792], [7.1, 850], [7.35, 800], [7.6, 830], [7.9, 690]]);
  const y = kf(t, [[6.45, 1196], [6.8, 1206], [7.1, 1330], [7.35, 1430], [7.6, 1528], [7.9, 1530]]);
  const r = kf(t, [[6.45, 0], [6.8, 8], [7.1, -30], [7.35, 25], [7.6, -5], [7.9, 0]]);
  return { x, y, r };
};
const Papelito: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M -30 -8 L 30 -8 L 30 8 L -30 8 Z" fill="#FFFDF6" stroke={TINTA} strokeWidth={3.5} />
    <path d="M -22 -1 H 14" stroke="#9AA3B5" strokeWidth={3} />
  </g>
);

export const Escritorio: React.FC<{ t: number }> = ({ t }) => {
  const { x0, x1, cubierta } = ESCRITORIO;
  const p = papelito(t), tiembla = vibra(t) ? Math.sin(t * 90) * 3 : 0;
  return (
    <g>
      <Lampara />
      <g transform={`translate(${tiembla} 0)`} stroke={TINTA} strokeWidth={4}>
        <rect x={160} y={1205} width={56} height={10} rx={3} fill="#2B2F45" />
      </g>
      <Notebook t={t} />
      {t < 24.15 && (
        <g>
          {[0, 1, 2, 3].map((i) => <Papelito key={i} x={680 + (i % 2) * 6} y={1208 - i * 5} r={(i % 3) - 1} />)}
          {t < 6.45 && <Papelito x={690} y={1190} r={0} />}
        </g>
      )}
      {t >= 24.15 && (
        <g stroke={TINTA} strokeWidth={OL}>
          <rect x={TABLET.x - 8} y={TABLET.y - 8} width={TABLET.w + 16} height={TABLET.w * 1.78 + 16} rx={14} fill={TINTA} />
          <path d={`M ${TABLET.x + 40} ${cubierta} L ${TABLET.x + 52} ${TABLET.y + TABLET.w * 1.78 + 8} L ${TABLET.x + 72} ${TABLET.y + TABLET.w * 1.78 + 8} L ${TABLET.x + 84} ${cubierta} Z`} fill="#5A6075" />
        </g>
      )}
      {t > 6.45 && t < 7.9 && <Papelito {...p} />}
      {/* la cubierta y el frente del escritorio */}
      <g stroke={TINTA} strokeWidth={OL} strokeLinejoin="round">
        <rect x={x0 - 20} y={cubierta} width={x1 - x0 + 40} height={22} rx={4} fill="#B47A48" />
        <rect x={x0} y={cubierta + 22} width={x1 - x0} height={SUELO - cubierta - 22} fill="#9C6638" />
        <rect x={x0 + 30} y={cubierta + 60} width={280} height={110} rx={6} fill="#A8703F" strokeWidth={4} />
        <rect x={x0 + 30} y={cubierta + 190} width={280} height={110} rx={6} fill="#A8703F" strokeWidth={4} />
        <rect x={x0 + 340} y={cubierta + 60} width={x1 - x0 - 370} height={240} rx={6} fill="#A8703F" strokeWidth={4} />
        <circle cx={x0 + 170} cy={cubierta + 115} r={7} fill="#E8CFA9" strokeWidth={3} /><circle cx={x0 + 170} cy={cubierta + 245} r={7} fill="#E8CFA9" strokeWidth={3} />
        <circle cx={x0 + 380} cy={cubierta + 180} r={7} fill="#E8CFA9" strokeWidth={3} />
      </g>
    </g>
  );
};

// ——— La pantalla de pedidos: la misma en la máquina de The Engine y en la tablet de Marta (se dibuja encendida)
const CICLOS = [21.95, 22.6, 23.25];
const PEDIDOS = ['Torta mil hojas', 'Kuchen de nuez', 'Alfajores ×24'];
export const Pantalla: React.FC<{ t: number; x: number; y: number; escala: number; encendida: number }> = ({ t, x, y, escala, encendida }) => {
  const actual = CICLOS.filter((c) => t >= c).length - 1, c = actual >= 0 ? CICLOS[actual] : -99;
  const llena = actual >= 0 && t < c + 0.62 ? interpolate(t - c, [0, 0.35], [0, 1], fijo) : 0;
  const toque = t - c > 0.33 && t - c < 0.65 ? interpolate(t - c, [0.33, 0.65], [0, 1]) : -1;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} opacity={encendida}>
      <rect width={200} height={356} fill="#F6F8FB" />
      <rect width={200} height={44} fill="#182A66" />
      <text x={16} y={29} fontFamily="DM Sans" fontWeight={700} fontSize={17} fill="#F6F8FB">Pedidos</text>
      <circle cx={178} cy={22} r={7} fill="#E23A2E" />
      <rect x={12} y={56} width={176} height={122} rx={10} fill="#FFFFFF" stroke="#D3DEEC" strokeWidth={2} />
      <text x={24} y={76} fontFamily="DM Sans" fontWeight={700} fontSize={11} fill="#56618A">Nuevo pedido</text>
      {[84, 106, 128].map((fy, i) => (
        <g key={fy}>
          <rect x={24} y={fy} width={152} height={16} rx={5} fill="#F6F8FB" stroke="#C6D0E8" strokeWidth={1.5} />
          <rect x={30} y={fy + 5} width={Math.max(0, interpolate(llena, [i / 3, (i + 1) / 3], [0, [96, 70, 110][i]], fijo))} height={6} rx={3} fill="#56618A" />
        </g>
      ))}
      <rect x={100} y={150} width={76} height={20} rx={8} fill="#2F6FD6" />
      <text x={138} y={164} textAnchor="middle" fontFamily="DM Sans" fontWeight={700} fontSize={11} fill="#FFFFFF">Enviar</text>
      {toque >= 0 && <circle cx={138} cy={160} r={6 + toque * 34} fill="none" stroke="#2F6FD6" strokeWidth={3} opacity={1 - toque} />}
      <text x={16} y={200} fontFamily="DM Sans" fontWeight={700} fontSize={11} fill="#56618A">Recibidos</text>
      {PEDIDOS.map((nombre, i) => {
        const u = t - (CICLOS[i] + 0.45);
        if (u < 0) return null;
        const k = interpolate(u, [0, 0.22], [0, 1], { ...fijo, easing: (z) => 1 - (1 - z) ** 3 });
        const fy = 210 + i * 46;
        return (
          <g key={i} transform={`translate(0 ${(1 - k) * (160 - fy)})`} opacity={k}>
            <rect x={12} y={fy} width={176} height={38} rx={9} fill="#FFFFFF" stroke="#D3DEEC" strokeWidth={2} />
            <circle cx={32} cy={fy + 19} r={11} fill="#F2B36B" />
            <text x={50} y={fy + 16} fontFamily="DM Sans" fontWeight={700} fontSize={11} fill="#182A66">{nombre}</text>
            <text x={50} y={fy + 30} fontFamily="DM Sans" fontSize={9.5} fill="#56618A">Café · listo para el horno</text>
            <circle cx={172} cy={fy + 19} r={9} fill="#3FA56B" />
            <path d={`M 167 ${fy + 19} l 4 4 l 7 -8`} stroke="#FFFFFF" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

// ——— La oficina de BiPlot
export const alturaPlano = (t: number) => kf(t, [[13.0, 0], [13.6, PLANO.h]]);
const Icono: React.FC<{ d: string }> = ({ d }) => <path d={d} stroke="#EAF2FF" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
export const CIRCULO = { x: 2100, y: 900, r: 52 };
const Plano: React.FC<{ t: number }> = ({ t }) => {
  const { x, y, w, h } = PLANO, alto = alturaPlano(t);
  if (alto <= 0) return null;
  const circulo = interpolate(t, [16.2, 16.9], [0, 1], fijo), flecha = interpolate(t, [16.9, 17.5], [0, 1], fijo);
  const largoCirculo = 2 * Math.PI * CIRCULO.r;
  return (
    <g>
      <clipPath id="plano"><rect x={x} y={y} width={w} height={alto} /></clipPath>
      <g clipPath="url(#plano)">
        <rect x={x} y={y} width={w} height={h} fill="#2F66BE" />
        <rect x={x} y={y} width={w} height={h} fill="url(#cuadricula)" />
        <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} fill="none" stroke="#EAF2FF" strokeWidth={2} />
        {/* la taza (el café), el mensaje, la planilla y el horno */}
        <Icono d="M 2070 690 H 2130 V 730 C 2130 748 2116 758 2100 758 C 2084 758 2070 748 2070 730 Z M 2130 700 C 2148 700 2148 724 2130 724 M 2088 676 C 2082 668 2094 662 2088 654 M 2108 676 C 2102 668 2114 662 2108 654" />
        <Icono d="M 2100 770 V 800 M 2090 790 L 2100 802 L 2110 790" />
        <Icono d="M 2056 812 H 2144 Q 2154 812 2154 822 V 852 Q 2154 862 2144 862 H 2084 L 2068 876 V 862 H 2056 Q 2046 862 2046 852 V 822 Q 2046 812 2056 812 Z M 2064 830 H 2130 M 2064 845 H 2112" />
        <Icono d="M 2100 876 V 924 M 2090 914 L 2100 926 L 2110 914" />
        <Icono d="M 2050 940 H 2150 V 1010 H 2050 Z M 2050 963 H 2150 M 2050 986 H 2150 M 2083 940 V 1010 M 2116 940 V 1010" />
        <Icono d="M 2100 1020 V 1046 M 2090 1036 L 2100 1048 L 2110 1036" />
        <Icono d="M 2055 1058 H 2145 V 1120 H 2055 Z M 2068 1078 H 2132 V 1110 H 2068 Z M 2068 1066 H 2076 M 2086 1066 H 2094" />
        <text x={2168} y={736} fontFamily="DM Mono" fontSize={17} fill="#EAF2FF">café</text>
        <text x={2168} y={846} fontFamily="DM Mono" fontSize={17} fill="#EAF2FF">mensaje</text>
        <text x={2168} y={984} fontFamily="DM Mono" fontSize={17} fill="#EAF2FF">a mano</text>
        <text x={2168} y={1098} fontFamily="DM Mono" fontSize={17} fill="#EAF2FF">horno</text>
        {/* dónde se pierden los pedidos: el círculo rojo y la flecha al papelito */}
        {circulo > 0 && <circle cx={CIRCULO.x} cy={CIRCULO.y} r={CIRCULO.r} fill="none" stroke="#E23A2E" strokeWidth={8} strokeLinecap="round" strokeDasharray={largoCirculo} strokeDashoffset={largoCirculo * (1 - circulo)} transform={`rotate(-120 ${CIRCULO.x} ${CIRCULO.y})`} />}
        {flecha > 0 && (
          <g>
            <mask id="flecha"><path d="M 2050 915 C 2000 940 1990 990 1990 1030" stroke="#FFFFFF" strokeWidth={20} fill="none" pathLength={1} strokeDasharray={`${flecha} 1`} /></mask>
            <path d="M 2050 915 C 2000 940 1990 990 1990 1030" stroke="#E23A2E" strokeWidth={6} fill="none" strokeDasharray="14 12" strokeLinecap="round" mask="url(#flecha)" />
            <g opacity={interpolate(flecha, [0.7, 1], [0, 1], fijo)} transform={`translate(1990 1060) rotate(${Math.sin(t * 6) * 8})`}>
              <rect x={-26} y={-12} width={52} height={24} fill="#FFFDF6" stroke="#E23A2E" strokeWidth={4} />
              <text x={0} y={7} textAnchor="middle" fontFamily="DM Sans" fontWeight={700} fontSize={20} fill="#E23A2E">?</text>
            </g>
          </g>
        )}
      </g>
      {alto < h && (
        <g>
          <rect x={x - 6} y={y + alto - 16} width={w + 12} height={32} rx={14} fill="#3C74C8" stroke={TINTA} strokeWidth={OL} />
          <ellipse cx={x - 6} cy={y + alto} rx={6} ry={14} fill="#E8F0FF" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// La mano de The Architect con el plumón rojo, que dibuja el círculo y la flecha
export const ManoPlumon: React.FC<{ t: number }> = ({ t }) => {
  if (t < 15.95 || t > 18.0) return null;
  const circulo = interpolate(t, [16.2, 16.9], [0, 1], fijo), flecha = interpolate(t, [16.9, 17.5], [0, 1], fijo);
  let px: number, py: number;
  if (t < 16.9) {
    const ang = ((-120 + circulo * 360) * Math.PI) / 180;
    px = CIRCULO.x + Math.cos(ang) * CIRCULO.r; py = CIRCULO.y + Math.sin(ang) * CIRCULO.r;
  } else {
    const k = flecha, u = 1 - k;
    px = u * u * u * 2050 + 3 * u * u * k * 2000 + 3 * u * k * k * 1990 + k * k * k * 1990;
    py = u * u * u * 915 + 3 * u * u * k * 940 + 3 * u * k * k * 990 + k * k * k * 1030;
  }
  const entra = interpolate(t, [15.95, 16.2], [1, 0], fijo) + interpolate(t, [17.55, 18.0], [0, 1], fijo);
  px += entra * 320; py += entra * 120;
  return (
    <g>
      <path d={`M ${px + 30} ${py + 26} L ${px + 420} ${py + 200}`} stroke={TINTA} strokeWidth={62} strokeLinecap="round" />
      <path d={`M ${px + 30} ${py + 26} L ${px + 420} ${py + 200}`} stroke="#EEE5D1" strokeWidth={52} strokeLinecap="round" />
      <circle cx={px + 150} cy={py + 90} r={7} fill="#2F6FD6" /><circle cx={px + 190} cy={py + 100} r={4} fill="#2F6FD6" />
      <g transform={`translate(${px} ${py}) rotate(-35)`}>
        <rect x={-7} y={-4} width={14} height={70} rx={5} fill="#E23A2E" stroke={TINTA} strokeWidth={4} />
        <path d="M -5 -4 L 0 -14 L 5 -4 Z" fill={TINTA} />
      </g>
      <circle cx={px + 22} cy={py + 24} r={22} fill="#EBC1A1" stroke={TINTA} strokeWidth={OL} />
    </g>
  );
};

const Colgante: React.FC<{ x: number }> = ({ x }) => (
  <g stroke={TINTA} strokeWidth={4}>
    <path d={`M ${x} ${TECHO} V ${TECHO + 100}`} />
    <path d={`M ${x - 40} ${TECHO + 150} L ${x - 14} ${TECHO + 100} L ${x + 14} ${TECHO + 100} L ${x + 40} ${TECHO + 150} Z`} fill="#E23A2E" strokeWidth={OL} strokeLinejoin="round" />
  </g>
);

export const Oficina: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={1700} y={TECHO} width={2360} height={SUELO - TECHO} fill="#1F3272" />
    <rect x={1700} y={TECHO} width={2360} height={SUELO - TECHO} fill="url(#puntos)" />
    <rect x={1700} y={1470} width={2360} height={70} fill="#18285E" />
    {/* el tablero con el plano */}
    <rect x={1890} y={620} width={420} height={560} rx={8} fill="#C9A27A" stroke="#6E4B33" strokeWidth={12} />
    <Plano t={t} />
    <Colgante x={2100} />
    {/* una planta entre el plano y el taller */}
    <g stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
      {[-40, -20, 0, 18, 36].map((a, i) => <path key={i} d={`M 2600 1430 Q ${2600 + a * 3} ${1300 - i * 10} ${2600 + a * 5} ${1170 + (i % 2) * 40}`} stroke="#2F7A52" strokeWidth={18} fill="none" strokeLinecap="round" />)}
      <path d="M 2550 1420 L 2650 1420 L 2636 1540 L 2564 1540 Z" fill="#E8CFA9" strokeWidth={OL} />
    </g>
    {/* el taller: tablero de herramientas */}
    <rect x={2980} y={600} width={760} height={390} rx={8} fill="#C9A77C" stroke="#7A5836" strokeWidth={10} />
    <rect x={2990} y={610} width={740} height={370} fill="url(#tablero)" />
    <g stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
      <path d="M 3040 650 L 3060 650 L 3060 860 L 3040 860 Z M 3030 640 C 3030 620 3070 620 3070 640 L 3062 660 L 3038 660 Z" fill="#B8BEC9" />
      <path d="M 3120 660 L 3190 660 L 3190 700 L 3160 700 L 3160 880 L 3150 880 L 3150 700 L 3120 700 Z" fill="#7A4A2A" />
      <path d="M 3260 650 L 3420 650 L 3420 700 L 3280 740 Z" fill="#C9CED8" /><rect x={3420} y={640} width={50} height={70} rx={10} fill="#E23A2E" />
      <path d="M 3540 660 L 3560 860 M 3600 660 L 3580 860" stroke="#3A3F52" strokeWidth={10} /><circle cx={3570} cy={870} r={16} fill="#E23A2E" />
      <rect x={3640} y={650} width={24} height={170} rx={6} fill="#F2C94C" /><rect x={3646} y={820} width={12} height={60} fill="#B8BEC9" />
    </g>
    <Colgante x={3360} />
    {/* repisas con cajas */}
    <g stroke={TINTA} strokeWidth={4}>
      {[760, 960, 1160].map((y) => <rect key={y} x={3820} y={y} width={220} height={16} rx={3} fill="#A8714A" />)}
      <rect x={3836} y={690} width={80} height={70} rx={4} fill="#D9B98E" /><rect x={3930} y={704} width={90} height={56} rx={4} fill="#9DC3FF" />
      <rect x={3840} y={896} width={70} height={64} rx={4} fill="#E23A2E" /><rect x={3924} y={880} width={96} height={80} rx={4} fill="#D9B98E" />
      <rect x={3836} y={1090} width={180} height={70} rx={6} fill="#3A3F52" />
    </g>
  </g>
);

// El mesón de The Engine y la máquina (se dibujan delante de él); el taladro en el mesón cuando lo deja
export const Meson: React.FC<{ t: number }> = ({ t }) => (
  <g stroke={TINTA} strokeWidth={OL} strokeLinejoin="round">
    <rect x={KIOSKO.x - 10} y={KIOSKO.y - 10} width={KIOSKO.w + 20} height={KIOSKO.w * 1.78 + 20} rx={16} fill={TINTA} />
    <rect x={KIOSKO.x + 86} y={KIOSKO.y + KIOSKO.w * 1.78 + 10} width={28} height={12} fill="#5A6075" />
    <rect x={KIOSKO.x + 40} y={1205} width={120} height={12} rx={4} fill="#5A6075" />
    {t > 20.35 && <Taladro x={3420} y={1190} dir={-1} tumbado />}
    <rect x={2930} y={1215} width={840} height={26} rx={4} fill="#9A6A3E" />
    <rect x={2950} y={1241} width={800} height={SUELO - 1241} fill="#7E5530" />
    {[0, 1, 2].map((i) => <rect key={i} x={2980 + i * 256} y={1280} width={230} height={220} rx={6} fill="#8A5F36" strokeWidth={4} />)}
    {[0, 1, 2].map((i) => <rect key={i} x={3070 + i * 256} y={1300} width={50} height={12} rx={5} fill="#E8CFA9" strokeWidth={3} />)}
  </g>
);

export const Taladro: React.FC<{ x: number; y: number; dir: number; tumbado?: boolean }> = ({ x, y, dir, tumbado }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1) rotate(${tumbado ? -90 : 0})`} stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <rect x={-14} y={-8} width={28} height={56} rx={8} fill="#26222A" />
    <rect x={-24} y={-52} width={96} height={46} rx={14} fill="#1E8C8C" />
    <rect x={72} y={-38} width={18} height={18} rx={3} fill="#3A3F52" />
    <rect x={90} y={-32} width={40} height={6} fill="#C9CED8" strokeWidth={3} />
    <rect x={-18} y={46} width={36} height={16} rx={4} fill="#1E8C8C" />
  </g>
);

// ——— Los cortes: paredes, losas y el suelo (el corte de la casa de muñecas)
export const Cortes: React.FC<{ L: Luz }> = ({ L }) => {
  const pared = '#3A2E3A';
  return (
    <g stroke={TINTA} strokeWidth={OL}>
      <rect x={-600} y={TECHO - 40} width={540} height={SUELO - TECHO + 40} fill="url(#ladrillos)" />
      <rect x={4100} y={TECHO - 40} width={600} height={SUELO - TECHO + 40} fill="url(#ladrillos)" />
      <rect x={-60} y={TECHO - 40} width={1360} height={40} fill={pared} />
      <rect x={1660} y={TECHO - 40} width={2440} height={40} fill={pared} />
      <rect x={-60} y={TECHO} width={60} height={SUELO - TECHO} fill={pared} />
      <rect x={1260} y={TECHO} width={40} height={360} fill={pared} />
      <rect x={1660} y={TECHO} width={40} height={360} fill={pared} />
      <rect x={4060} y={TECHO} width={40} height={SUELO - TECHO} fill={pared} />
      <rect x={-700} y={SUELO} width={5500} height={40} fill="#4A4050" />
      <rect x={-700} y={SUELO + 40} width={5500} height={3000} fill={segunHora(L, '#3B4470', '#1A2246', '#4A3E62')} />
      <rect x={-700} y={SUELO + 40} width={5500} height={3000} fill="url(#puntos)" opacity={0.6} stroke="none" />
      {/* el letrero de la pastelería */}
      <rect x={420} y={250} width={440} height={96} rx={14} fill="#F3EAD8" />
      <text x={640} y={314} textAnchor="middle" fontFamily="DM Sans" fontWeight={700} fontSize={50} fill="#7A3B3B" stroke="none">Pastelería</text>
      <path d="M 470 346 V 360 M 810 346 V 360" strokeWidth={8} />
      {/* la caja del letrero de BiPlot (el logo, encendido, va en las luces) */}
      <rect x={2050} y={236} width={500} height={118} rx={14} fill="#0B1533" />
      <path d="M 2120 354 V 360 M 2480 354 V 360" strokeWidth={8} />
    </g>
  );
};

// ——— La luz: el tinte de la noche (o de la tarde) y lo que brilla encima
export const Tinte: React.FC<{ L: Luz }> = ({ L }) => {
  const afuera = `M -3000 300 H 7000 V 5000 H -3000 Z M 0 ${TECHO} V ${SUELO} H 1260 V ${TECHO} Z M 1700 ${TECHO} V ${SUELO} H 4060 V ${TECHO} Z`;
  return (
    <g style={{ mixBlendMode: 'multiply' }}>
      <path d={afuera} fillRule="evenodd" fill="#2C3A78" opacity={L.noche * 0.72} />
      <rect x={0} y={TECHO} width={1260} height={SUELO - TECHO} fill="#2C3A78" opacity={L.noche * 0.55} />
      <rect x={1700} y={TECHO} width={2360} height={SUELO - TECHO} fill="#2C3A78" opacity={L.noche * 0.3} />
      <rect x={-3000} y={300} width={10000} height={5000} fill="#F4A060" opacity={L.tarde * 0.22} />
    </g>
  );
};

const Resplandor: React.FC<{ x: number; y: number; rx: number; ry: number; color: string; o: number }> = ({ x, y, rx, ry, color, o }) =>
  o > 0.01 ? (
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={color} opacity={o} style={{ mixBlendMode: 'screen' }} filter="url(#difuso)" />
  ) : null;

export const Luces: React.FC<{ t: number; L: Luz }> = ({ t, L }) => {
  const kiosko = interpolate(t, [19.95, 20.25], [0, 1], fijo);
  const letrero = 0.55 + 0.45 * L.noche;
  return (
    <g>
      {/* la lámpara de Marta */}
      <Resplandor x={330} y={1130} rx={260} ry={170} color="#FFCF8A" o={L.lampara * 0.5} />
      <path d="M 256 1022 L 336 1046 L 470 1215 L 150 1215 Z" fill="#FFE2A8" opacity={L.lampara * 0.18} style={{ mixBlendMode: 'screen' }} />
      {/* la luz de la tarde por la ventana */}
      <path d="M 70 540 L 390 540 L 900 1540 L 300 1540 Z" fill="#FFC27A" opacity={L.tarde * (1 - L.noche) * 0.22} style={{ mixBlendMode: 'screen' }} />
      {/* el farol del pasaje y las lámparas de BiPlot */}
      <Resplandor x={1546} y={760} rx={150} ry={120} color="#FFD98A" o={L.noche * 0.75} />
      <path d="M 1520 716 L 1572 716 L 1660 1540 L 1430 1540 Z" fill="#FFE2A8" opacity={L.noche * 0.12} style={{ mixBlendMode: 'screen' }} />
      <Resplandor x={2100} y={700} rx={260} ry={220} color="#FFD6A0" o={L.noche * 0.35} />
      <Resplandor x={3360} y={700} rx={260} ry={220} color="#FFD6A0" o={L.noche * 0.35} />
      {/* el teléfono, el computador, la máquina y la tablet */}
      {vibra(t) && <Resplandor x={188} y={1195} rx={60} ry={30} color="#9DE3B8" o={0.8} />}
      <PantallaNotebook t={t} />
      <Resplandor x={300} y={1120} rx={90} ry={90} color="#CFE3FF" o={tapa(t) > 30 ? 0.35 : 0} />
      <rect x={KIOSKO.x} y={KIOSKO.y} width={KIOSKO.w} height={KIOSKO.w * 1.78} fill="#121A33" />
      <Pantalla t={t} x={KIOSKO.x} y={KIOSKO.y} escala={1} encendida={kiosko} />
      {t >= 24.15 && <Pantalla t={t} x={TABLET.x} y={TABLET.y} escala={TABLET.w / 200} encendida={1} />}
      <Mensajes t={t} />
      {/* el letrero de BiPlot */}
      <g opacity={letrero}>
        <Resplandor x={2300} y={295} rx={300} ry={90} color="#9DC3FF" o={0.6 * L.noche} />
        <g transform="translate(2153 249)"><Logo alto={92} color="#F6F8FB" /></g>
      </g>
    </g>
  );
};
