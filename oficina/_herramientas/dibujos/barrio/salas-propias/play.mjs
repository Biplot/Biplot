// BiPlot.Play, la sala de juegos de BiPlot: un edificio propio en la plaza, junto a BiPlot.TV (barrio.mjs). Por dentro, un
// salón de juegos. Al fondo a la izquierda, La visita: la pantalla grande con la oficina del juego y, adelante, su consola
// para dos (el puesto 1P está libre: es el tuyo). Al medio del muro, la marca y los diez pasos, encendidos los que traen
// minijuego. A la derecha, el mostrador de premios: el premio mayor es tu diagnóstico. En el muro de la izquierda, una
// máquina por minijuego (MAQUINAS: su id en play/, su fase, su nombre y su color) y, al final de la fila, las que vienen:
// una tapada y otra en construcción. Al medio, el hockey de aire, donde The Architect y The Engine siguen empatados; a la
// derecha, la garra con los peluches de Plotty; y en la entrada, la máquina de fichas, que dice cómo se juega. Plotty
// recibe y guía el recorrido. Sus textos (tarjetas, burbujas y recorrido) están en datos.js (salas.play.salaPropia).
// Va en la línea v2 de BiPlot, como el edificio de la plaza: la tinta, la noche, el cielo, el papel, el rojo (la marca y
// el premio mayor) y el lápiz (el amarillo del destacador de La visita), para lo que se juega.
// Un minijuego nuevo es una línea más en MAQUINAS (y su tarjeta en datos.js): la fila se corre y queda una máquina
// «Próximamente» menos. Las dos últimas son de las empresas (Fundos 360 y Nu Home 360): no son un paso, llevan su sigla
// en vez de la fase y el mueble en los colores de su marca. Con ellas la fila se llenó: no quedan «Próximamente».
import { montar, base, registrar, planoXen, plantaAlta, texto, PELO, Z, PIEL, EA, r1 } from './comun.mjs';

// La paleta v2
const AZUL = '#182A66', AZUL2 = '#1B2D6E', NOCHE = '#0B1533', CIELO = '#9DC3FF', PAPEL = '#F6F8FB', GRIS = '#C6D0E8', SUAVE = '#8E9AC0';
const ROJO = '#E23A2E', LAPIZ = '#FFE14D', LUZ = '#FFF1CF', NEGRO_P = '#05090E';
const MURO = '#132150', MURO2 = '#0F1B45';
const txt = texto(`'DM Sans','DejaVu Sans',sans-serif`);
const mono = texto(`'DM Mono','DejaVu Sans Mono',monospace`, 500);
const CUERPO = { t: '#2A3A6E', l: '#1F2C58', r: '#17234A' };
const OSCURO = { t: '#24315A', l: '#1A2546', r: '#131C38' };
const BLANCO = { t: '#FFFFFF', l: '#EEF1F3', r: '#DCE2E7' };
const MADERA = { t: '#D2B48C', l: '#B8986E', r: '#9C7F57' };
const TELA = { t: '#C6D0E8', l: '#AEB9D6', r: '#98A5C6' };
const W = 18, D = 13, HM = 2.6;
const PANTALLA = (id) => `§M§../play/pantalla-${id}.webp`;

// Las máquinas, en el orden de los pasos: [id del minijuego en play/, fase, nombre en la marquesina, color, mueble]. Las
// de las empresas, al final, con su sigla en vez de la fase y el mueble de su marca
export const MAQUINAS = [
  ['cronometro', 'E1', 'CRONÓMETRO', LAPIZ],
  ['caminos', 'E2', '¿QUÉ CAMINO?', CIELO],
  ['planilla', 'E3', 'FINAL_FINAL_V3', '#6FCF97'],
  ['linea', 'E4', 'LA LÍNEA', '#FF9F43'],
  ['lunes', 'E5', 'EL LUNES', '#C59BFF'],
  ['bichos', 'E6', 'CÁZALO ANTES', '#7FD8CF'],
  ['cosecha', 'E9', 'LA ESTANTERÍA', '#F5A3B4'],
  ['fundos', 'F360', 'DÍA DE VISITAS', '#C8A165', { t: '#24452F', l: '#1B3526', r: '#132A1C' }],
  ['nuhome', 'NH360', 'PLANO A CASA', '#F2F2F2', { t: '#2B2B2B', l: '#1C1C1C', r: '#121212' }]
];
// Los puestos de la fila (las máquinas y, después, las que vienen): el centro de cada uno en y, sobre el muro x = 0
const PUESTOS = 9, Y_FILA = 2.5, PASO_FILA = 1.12, ANCHO_MAQ = 0.92;
const yPuesto = (i) => r1((Y_FILA + i * PASO_FILA) * 100) / 100;
// Las fases con minijuego (para los diez pasos del muro): sólo las de los pasos, E0 a E9
const CON_JUEGO = MAQUINAS.filter((m) => /^E\d$/.test(m[1])).map((m) => Number(m[1].slice(1)));

// ───────── Quienes están en la sala (ilustraciones sin nombre) ─────────
registrar({
  plPremios: { piel: PIEL.trigo, pelo: PELO.negro, peinado: 'cola', lazo: LAPIZ, cuerpo: 'fino', arriba: 'poleron', arribaCol: [AZUL, '#13245A', '#0E1B47'], abajo: 'pantalon', abajoCol: ['#2A3038', '#1F242B'],
    zapatos: Z.blancas, brazoD: 'saluda' },
  plFichas: { piel: PIEL.media, pelo: PELO.castano, peinado: 'corto', arriba: 'chaqueta', arribaCol: ['#C59BFF', '#A57FDC', '#182A66'], abajo: 'pantalon', abajoCol: ['#35557A', '#27425F'],
    zapatos: Z.negras, brazoD: 'telefono', objeto: 'celular' },
  plCelular: { piel: PIEL.clara, pelo: PELO.rubio, peinado: 'largo', cuerpo: 'fino', arriba: 'poleron', arribaCol: ['#2F7C78', '#24625F', '#1B4A48'], abajo: 'pantalon', abajoCol: ['#2A3038', '#1F242B'],
    zapatos: Z.blancas, piernas: 'sentado', brazoD: 'sostiene', objeto: 'celular' }
});

// ───────── Lo que se ve de frente ─────────
// El control de BiPlot.Play (el mismo del edificio en la plaza), en un cuadrado de s × s
export const ICONO_PLAY = (s) => `<g transform="scale(${(s / 100).toFixed(3)})">` +
  `<path d="M50 30C50 18 60 16 64 6" stroke="${PAPEL}" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="64" cy="6" r="5" fill="${ROJO}"/>` +
  `<path d="M28 30H72C88 30 97 42 97 58C97 74 88 86 78 86C70 86 66 78 60 74H40C34 78 30 86 22 86C12 86 3 74 3 58C3 42 12 30 28 30Z" fill="${AZUL}" stroke="${PAPEL}" stroke-width="4.5" stroke-linejoin="round"/>` +
  `<path d="M19 50H27V42H35V50H43V58H35V66H27V58H19Z" fill="${PAPEL}"/>` +
  `<circle cx="70" cy="50" r="6.5" fill="${ROJO}"/><circle cx="82" cy="62" r="6.5" fill="${LAPIZ}"/></g>`;
const MARCA = (x, y, fs, extra = '') => txt(x, y, `BiPlot<tspan fill="${ROJO}">.Play</tspan>`, fs, PAPEL, extra);
// Una píldora «JUGAR» que pestañea (w de ancho)
const JUGAR = (x, y, w) => `<g class="loc-lampara"><rect x="${x}" y="${y}" width="${w}" height="${r1(w * 0.28)}" rx="${r1(w * 0.14)}" fill="${PAPEL}"/>` +
  `<path d="M${r1(x + w * 0.2)} ${r1(y + w * 0.08)}l${r1(w * 0.1)} ${r1(w * 0.06)}l${r1(-w * 0.1)} ${r1(w * 0.06)}z" fill="${ROJO}"/>` +
  txt(r1(x + w * 0.6), r1(y + w * 0.195), 'JUGAR', r1(w * 0.15), AZUL, ' text-anchor="middle"') + '</g>';

// La pantalla grande de La visita (460 × 162): la oficina del juego, su título y «Jugar»
const PANTALLA_VISITA = `<rect width="460" height="162" rx="6" fill="${NEGRO_P}"/>` +
  `<image href="${PANTALLA('visita')}" x="5" y="5" width="450" height="152" preserveAspectRatio="xMidYMid slice"/>` +
  `<rect x="5" y="5" width="450" height="152" fill="url(#brillo-pantalla)"/>` +
  `<rect x="12" y="12" width="150" height="40" rx="6" fill="${NOCHE}" opacity=".9"/>` + mono(22, 27, 'BIPLOT.PLAY · AHORA', 8.2, CIELO, ' letter-spacing="1.2"') +
  txt(22, 45, `La <tspan fill="${LAPIZ}">visita</tspan>`, 17, PAPEL) +
  `<rect x="12" y="132" width="180" height="18" rx="4" fill="${NOCHE}" opacity=".9"/>` + mono(20, 144.5, 'DIEZ PASOS · SIETE MINIJUEGOS', 7.6, CIELO, ' letter-spacing=".6"') + JUGAR(370, 124, 76);

// La marca y los diez pasos, en el muro (520 × 200): encendidos (en lápiz, con su control) los que traen minijuego
const PASOS_MURO = `<defs><linearGradient id="pl-muro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${AZUL2}"/><stop offset="1" stop-color="${NOCHE}"/></linearGradient></defs>` +
  `<rect width="520" height="200" rx="10" fill="url(#pl-muro)" stroke="${CIELO}" stroke-opacity=".55" stroke-width="2.4"/>` +
  `<g transform="translate(28 18)">${ICONO_PLAY(78)}</g>` + MARCA(118, 70, 46) + mono(121, 92, 'LA SALA DE JUEGOS DE BIPLOT', 12, CIELO, ' letter-spacing="2.4"') +
  mono(28, 128, 'LOS DIEZ PASOS', 9.5, SUAVE, ' letter-spacing="1.6"') +
  Array.from({ length: 10 }, (_, i) => {
    const x = 28 + i * 47, on = CON_JUEGO.includes(i);
    return `<rect x="${x}" y="136" width="40" height="40" rx="7" fill="${on ? LAPIZ : 'rgba(157,195,255,.14)'}" stroke="${on ? LAPIZ : 'rgba(157,195,255,.4)'}" stroke-width="1.4"/>` +
      mono(x + 20, on ? 154 : 161, 'E' + i, on ? 12 : 13, on ? AZUL : CIELO, ' text-anchor="middle"') +
      (on ? `<g transform="translate(${x + 11} 157)">${ICONO_PLAY(18)}</g>` : '');
  }).join('') +
  mono(28, 191, 'EN AMARILLO: LOS QUE SE JUEGAN', 7.6, SUAVE, ' letter-spacing="1"');

// El estante de los premios (540 × 170): tres repisas; al medio, arriba, el premio mayor
const ESTRELLA = (cx, cy, r, col = ROJO) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return (i ? 'L' : 'M') + r1(cx + Math.cos(a) * q) + ' ' + r1(cy + Math.sin(a) * q); }).join('')}Z" fill="${col}"/>`;
// Un peluche de Plotty: la cabeza de pantalla, los ojos y la antena
const PELUCHE = (x, y, s = 1, col = CIELO) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -15V-21" stroke="${GRIS}" stroke-width="2"/><circle cx="0" cy="-22" r="2.6" fill="${ROJO}"/>` +
  `<rect x="-13" y="-15" width="26" height="20" rx="7" fill="${col}"/><rect x="-9" y="-11" width="18" height="11" rx="4" fill="${NOCHE}"/><circle cx="-4" cy="-5.5" r="2.2" fill="${CIELO}"/><circle cx="4" cy="-5.5" r="2.2" fill="${CIELO}"/>` +
  `<rect x="-9" y="5" width="18" height="9" rx="4" fill="${col}"/></g>`;
const GUIA = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-12" y="-30" width="24" height="30" rx="2" fill="${PAPEL}"/><rect x="-12" y="-30" width="24" height="8" rx="2" fill="${AZUL}"/>` +
  `<rect x="-8" y="-17" width="16" height="2.4" fill="${GRIS}"/><rect x="-8" y="-12" width="12" height="2.4" fill="${GRIS}"/><rect x="-8" y="-7" width="14" height="2.4" fill="${LAPIZ}"/></g>`;
const TAZA = (x, y, col) => `<g transform="translate(${x} ${y})"><path d="M7 -14a5 5 0 0 1 0 9" stroke="${col}" stroke-width="2.4" fill="none"/><rect x="-8" y="-18" width="16" height="18" rx="3" fill="${col}"/><circle cx="0" cy="-9" r="3.4" fill="${AZUL}"/></g>`;
const GORRA = (x, y, col) => `<g transform="translate(${x} ${y})"><path d="M-12 0Q-12 -15 0 -15Q12 -15 12 0Z" fill="${col}"/><path d="M8 0H20Q20 3 16 3H8Z" fill="${col}" opacity=".8"/><circle cx="0" cy="-15" r="1.8" fill="${PAPEL}"/></g>`;
const ETIQUETA = (x, y, t) => { const w = r1(t.length * 3.5 + 8); return `<rect x="${r1(x - w / 2)}" y="${y}" width="${w}" height="11" rx="2" fill="${PAPEL}"/>` + mono(x, y + 8, t, 5.6, AZUL, ' text-anchor="middle"'); };
const PREMIOS_MURO = `<rect width="540" height="170" rx="6" fill="#101C46"/>` +
  [58, 112, 166].map((y) => `<rect x="6" y="${y - 6}" width="528" height="7" rx="2" fill="#2A3A6E"/><rect x="6" y="${y + 1}" width="528" height="3" fill="#0B1533"/>`).join('') +
  // arriba: peluches a los lados y, al medio, el premio mayor
  [40, 76, 112].map((x, i) => PELUCHE(x, 46, 1, [CIELO, LAPIZ, '#F5A3B4'][i])).join('') + [428, 464, 500].map((x, i) => PELUCHE(x, 46, 1, ['#7FD8CF', CIELO, LAPIZ][i])).join('') +
  `<rect x="160" y="6" width="220" height="44" rx="6" fill="${NOCHE}" stroke="${LAPIZ}" stroke-width="2"/>` + ESTRELLA(186, 28, 13) +
  mono(206, 22, 'PREMIO MAYOR', 8.6, LAPIZ, ' letter-spacing="1.6"') + txt(206, 41, 'Tu diagnóstico', 15.5, PAPEL) +
  Array.from({ length: 9 }, (_, i) => `<circle cx="${172 + i * 25}" cy="6" r="2.2" fill="${LUZ}"/>`).join('') +
  // al medio: la guía de los diez pasos y las tazas
  [36, 62, 88, 114].map((x, i) => GUIA(x, 104, [-6, 0, 5, -3][i])).join('') + ETIQUETA(75, 116 - 4, 'LA GUÍA · 10 PASOS') +
  [190, 222, 254].map((x, i) => TAZA(x, 104, [CIELO, PAPEL, LAPIZ][i])).join('') + ETIQUETA(222, 112, 'TAZA · 3 JUEGOS') +
  [330, 380, 430, 480].map((x, i) => GORRA(x, 104, [AZUL2, ROJO, CIELO, '#7FD8CF'][i])).join('') + ETIQUETA(405, 112, 'GORRO · 5 JUEGOS') +
  // abajo: los llaveros y las fichas
  Array.from({ length: 12 }, (_, i) => `<g transform="translate(${32 + i * 20} 148)"><path d="M0 -14V-9" stroke="${GRIS}" stroke-width="1.4"/><circle cx="0" cy="-15" r="2.4" fill="none" stroke="${GRIS}" stroke-width="1.2"/>` +
    `<rect x="-6" y="-9" width="12" height="12" rx="3" fill="${[CIELO, LAPIZ, '#F5A3B4', '#7FD8CF'][i % 4]}"/></g>`).join('') + ETIQUETA(140, 152, 'LLAVERO · 1 JUEGO') +
  `<g transform="translate(300 128)">${Array.from({ length: 5 }, (_, i) => `<circle cx="${i * 24}" cy="${(i % 2) * 6}" r="9" fill="${LAPIZ}" stroke="#C9A227" stroke-width="2"/><path d="M${i * 24 - 3} ${(i % 2) * 6 - 4}l7 4l-7 4z" fill="${AZUL}"/>`).join('')}</g>` +
  ETIQUETA(348, 152, 'FICHAS');

// La pantalla de cada máquina (80 × 60): el dibujo de su juego y «JUGAR», que pestañea
const PICTO = {
  cronometro: (c) => `<circle cx="40" cy="27" r="14" fill="none" stroke="${c}" stroke-width="3"/><rect x="37" y="8" width="6" height="5" rx="1" fill="${c}"/><path d="M40 27L40 18M40 27L47 31" stroke="${PAPEL}" stroke-width="2.2" stroke-linecap="round"/>` +
    [8, 14].map((y, i) => `<rect x="${i ? 60 : 62}" y="${y + 12}" width="${i ? 12 : 10}" height="3" rx="1.5" fill="${i ? ROJO : GRIS}"/>`).join('') + `<rect x="6" y="20" width="12" height="3" rx="1.5" fill="${GRIS}"/><rect x="6" y="26" width="9" height="3" rx="1.5" fill="${ROJO}"/>`,
  caminos: (c) => `<circle cx="10" cy="27" r="4.5" fill="${PAPEL}"/><circle cx="70" cy="27" r="4.5" fill="${PAPEL}"/>` +
    `<path d="M14 27C30 6 50 6 66 27" stroke="${GRIS}" stroke-width="2" stroke-dasharray="4 3" fill="none"/><path d="M14 27C30 48 50 48 66 27" stroke="${GRIS}" stroke-width="2" stroke-dasharray="4 3" fill="none"/>` +
    `<path d="M14 27H66" stroke="${c}" stroke-width="3.2"/>`,
  planilla: (c) => Array.from({ length: 16 }, (_, i) => { const x = 12 + (i % 4) * 14.5, y = 8 + Math.floor(i / 4) * 9; return `<rect x="${x}" y="${y}" width="13" height="8" fill="${[5, 10].includes(i) ? ROJO : i < 4 ? c : '#22336A'}"/>`; }).join(''),
  linea: (c) => [[10, 12], [10, 27], [10, 42]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="2" fill="${GRIS}"/><path d="M${x + 6} ${y}H40V27H54" stroke="${c}" stroke-width="2.6" fill="none"/>`).join('') +
    `<rect x="54" y="19" width="20" height="16" rx="3" fill="${c}"/>` + mono(64, 30, 'CRM', 6, NOCHE, ' text-anchor="middle"'),
  lunes: (c) => [0, 1, 2].map((k) => `<rect x="${8 + k * 23}" y="6" width="19" height="42" rx="2" fill="#22336A"/>` +
    Array.from({ length: 3 - k }, (_, j) => `<rect x="${10 + k * 23}" y="${10 + j * 10}" width="15" height="7" rx="1.5" fill="${j === 0 && k === 1 ? c : GRIS}"/>`).join('')).join(''),
  bichos: (c) => `<rect x="8" y="7" width="64" height="40" rx="3" fill="#22336A"/>` + [[22, 18], [52, 22], [36, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="3.2" fill="${ROJO}"/>` +
    `<path d="M${x - 5} ${y - 3}l-3 -2M${x + 5} ${y - 3}l3 -2M${x - 5} ${y + 3}l-3 2M${x + 5} ${y + 3}l3 2" stroke="${ROJO}" stroke-width="1.2"/>`).join('') +
    `<circle cx="52" cy="22" r="8.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M52 11V15M52 29V33M41 22H45M59 22H63" stroke="${c}" stroke-width="2"/>`,
  cosecha: (c) => `<rect x="8" y="40" width="64" height="4" fill="${GRIS}"/>` + Array.from({ length: 9 }, (_, i) => { const h = [24, 30, 20, 28, 26, 22, 30, 24, 27][i]; return `<rect x="${11 + i * 6.6}" y="${40 - h}" width="5.4" height="${h}" fill="${[c, CIELO, LAPIZ, GRIS][i % 4]}"/>`; }).join('') +
    `<rect x="60" y="4" width="6" height="16" fill="${c}" transform="rotate(14 63 12)"/><path d="M63 22V30" stroke="${PAPEL}" stroke-width="1.4" stroke-dasharray="2 2"/>`,
  // Fundos 360: el lago arriba y los lotes; uno reservado (dorado) con su banderita y otro vendido dos veces (rojo)
  fundos: (c) => `<rect x="5" y="5" width="70" height="8" rx="2" fill="#6F9BAE"/><rect x="5" y="12" width="70" height="2" fill="#CDBB92"/>` +
    Array.from({ length: 6 }, (_, i) => { const x = 7 + (i % 3) * 22.5, y = 17 + Math.floor(i / 3) * 13.5; return `<rect x="${x}" y="${y}" width="20" height="11.5" rx="1.5" fill="${i === 1 ? c : i === 3 ? '#A8543E' : '#486A3E'}" stroke="#0F1F16" stroke-width=".8"/>`; }).join('') +
    `<path d="M39 25V15.5" stroke="${PAPEL}" stroke-width="1.2"/><path d="M39 15.5L45 17.5L39 19.5Z" fill="${PAPEL}"/>`,
  // Nu Home 360: el radier y un módulo puesto; la grúa baja el segundo
  nuhome: (c) => {
    const P = (x, y, z = 0) => `${r1(36 + (x - y) * 10)},${r1(24 + (x + y) * 5 - z * 9)}`;
    const caja = (x0, x1, y0, y1, z0, z1, t, l, r) => `<polygon points="${[P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)].join(' ')}" fill="${t}"/>` +
      `<polygon points="${[P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)].join(' ')}" fill="${l}"/>` +
      `<polygon points="${[P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)].join(' ')}" fill="${r}"/>`;
    return `<polygon points="${[P(-0.2, -0.2), P(2.2, -0.2), P(2.2, 2.2), P(-0.2, 2.2)].join(' ')}" fill="#8FA46E"/>` +
      `<polygon points="${[P(0.3, 1.05), P(1.7, 1.05), P(1.7, 1.8), P(0.3, 1.8)].join(' ')}" fill="none" stroke="${PAPEL}" stroke-width=".9" stroke-dasharray="2 1.5"/>` +
      caja(0.3, 1.7, 0.2, 0.95, 0, 0.9, c, '#B9B6AF', '#7E7B75') + `<path d="M${P(0.6, 0.95, 0.25).replace(',', ' ')}L${P(1.4, 0.95, 0.25).replace(',', ' ')}" stroke="#0B0B0B" stroke-width="2"/>` +
      `<path d="M${P(1, 1.4, 2.3).replace(',', ' ')}V3" stroke="${GRIS}" stroke-width="1"/>` + caja(0.3, 1.7, 1.05, 1.8, 1.5, 2.3, c, '#B9B6AF', '#7E7B75');
  }
};
const PANTALLA_MAQ = (id, fase, c) => `<rect width="80" height="60" rx="3" fill="${NEGRO_P}"/><rect x="2" y="2" width="76" height="56" rx="2" fill="${NOCHE}"/>` +
  `<g transform="translate(0 0)">${PICTO[id](c)}</g>` + mono(6, 55, fase, 6.4, c) + JUGAR(46, 47.4, 30) + `<rect x="2" y="2" width="76" height="56" rx="2" fill="url(#brillo-pantalla)"/>`;
// La marquesina de cada máquina (90 × 24)
const MARQUESINA = (nombre, c) => `<rect width="90" height="24" rx="3" fill="${NOCHE}" stroke="${c}" stroke-width="1.6"/>` +
  txt(45, 16, nombre, nombre.length > 12 ? 7.4 : 9, c, ` text-anchor="middle" letter-spacing=".4"`);

// ───────── Piezas ─────────
// Una máquina de juegos contra el muro x = 0, centrada en yc: el mueble, el tablero con la palanca y dos botones, la
// pantalla con su juego, la marquesina y el costado pintado con su color
function maquina(L, yc, [id, fase, nombre, c, cuerpo = CUERPO]) {
  const y0 = yc - ANCHO_MAQ / 2, w = ANCHO_MAQ, k = 0.5 + yc;
  L.caja(0.06, y0, 0, 0.64, w, 0.92, cuerpo, k);
  L.caja(0.66, y0 + 0.05, 0.84, 0.32, w - 0.1, 0.14, OSCURO, k + 0.02);
  L.piso(0.66, y0 + 0.05, `<rect width="32" height="${r1((w - 0.1) * 100)}" fill="#24315A"/><circle cx="16" cy="58" r="4.4" fill="${ROJO}"/><circle cx="16" cy="44" r="4.4" fill="${c}"/>`, k + 0.03, 0.982);
  L.linea([[0.82, y0 + 0.24, 0.98], [0.82, y0 + 0.24, 1.14]], '#C9CED8', 2.4, k + 0.04);
  { const [bx, by] = L.P(0.82, y0 + 0.24, 1.17); L.add(k + 0.05, `<circle cx="${r1(bx)}" cy="${r1(by)}" r="4.6" fill="${ROJO}"/><circle cx="${r1(bx - 1.5)}" cy="${r1(by - 1.5)}" r="1.5" fill="#FFFFFF" opacity=".6"/>`); }
  L.caja(0.06, y0, 0.92, 0.5, w, 0.86, cuerpo, k + 0.01);
  planoXen(L, 0.561, y0 + w - 0.06, 1.72, 80, 60, PANTALLA_MAQ(id, fase, c), k + 0.035);
  L.caja(0.06, y0, 1.78, 0.62, w, 0.28, cuerpo, k + 0.012);
  planoXen(L, 0.681, y0 + w - 0.01, 2.04, 90, 24, MARQUESINA(nombre, c), k + 0.036);
  // El costado: la franja con su color y la fase en grande
  L.planoY(0.06, y0 + w + 0.002, 1.76, 50, 176, `<path d="M0 176V120L50 60V100L0 160Z" fill="${c}" opacity=".9"/><path d="M0 104L50 44V54L0 114Z" fill="${c}" opacity=".45"/>` +
    mono(25, 30, fase, 14, c, ' text-anchor="middle"'), k + 0.037);
}
// Una máquina que viene: tapada con una tela y su cartel «Próximamente», o abierta, en construcción, con la caja de
// herramientas al lado
function maquinaQueViene(L, yc, tapada) {
  const y0 = yc - ANCHO_MAQ / 2, w = ANCHO_MAQ, k = 0.5 + yc;
  if (tapada) {
    L.caja(0.04, y0 - 0.02, 0, 0.7, w + 0.04, 2.0, TELA, k);
    // los pliegues de la tela
    for (const f of [0.2, 0.45, 0.7]) L.linea([[0.741, y0 + w * f, 0.05], [0.741, y0 + w * f + 0.04, 1.9]], '#8F9CC0', 1.2, k + 0.01);
    for (const f of [0.15, 0.5]) L.linea([[0.04 + 0.7 * f, y0 + w + 0.021, 0.05], [0.04 + 0.7 * f + 0.05, y0 + w + 0.021, 1.9]], '#9AA7C8', 1.2, k + 0.011);
    planoXen(L, 0.745, y0 + w - 0.1, 1.5, 72, 40, `<rect width="72" height="40" rx="4" fill="${LAPIZ}" transform="rotate(-4 36 20)"/>` +
      `<g transform="rotate(-4 36 20)">${mono(36, 17, 'PRÓXIMAMENTE', 7.4, AZUL, ' text-anchor="middle" letter-spacing=".4"')}${txt(36, 33, '¿?', 13, AZUL, ' text-anchor="middle"')}</g>`, k + 0.02);
    return;
  }
  // abierta: el mueble sin costados, la pantalla con la barra de avance y los cables
  L.caja(0.06, y0, 0, 0.64, w, 0.92, { t: '#3A4A7E', l: '#2A3A6E', r: '#22305E' }, k);
  L.caja(0.06, y0, 0.92, 0.5, w, 0.86, { t: '#3A4A7E', l: '#2A3A6E', r: '#22305E' }, k + 0.01);
  planoXen(L, 0.561, y0 + w - 0.06, 1.72, 80, 60, `<rect width="80" height="60" rx="3" fill="${NEGRO_P}"/><rect x="2" y="2" width="76" height="56" rx="2" fill="${NOCHE}"/>` +
    mono(40, 18, 'NUEVO JUEGO', 7, CIELO, ' text-anchor="middle" letter-spacing=".5"') + `<rect x="10" y="26" width="60" height="7" rx="3.5" fill="#22336A"/>` +
    `<rect x="10" y="26" width="26" height="7" rx="3.5" fill="${LAPIZ}"/>` + mono(40, 46, 'EN CONSTRUCCIÓN', 6, GRIS, ' text-anchor="middle"'), k + 0.035);
  planoXen(L, 0.701, y0 + w - 0.06, 0.86, 80, 56, `<rect width="80" height="56" fill="#22305E"/>` +
    [[10, '#E23A2E'], [24, LAPIZ], [38, CIELO]].map(([x, col]) => `<path d="M${x} 0C${x} 20 ${x + 20} 24 ${x + 8} 56" stroke="${col}" stroke-width="2" fill="none"/>`).join('') +
    `<path d="M0 0H80" stroke="${LAPIZ}" stroke-width="6" stroke-dasharray="8 8"/>`, k + 0.034);
  L.caja(0.85, yc + 0.18, 0, 0.42, 0.26, 0.2, { t: '#E23A2E', l: '#B82E24', r: '#9A261E' }, k + 0.6);
  L.caja(0.92, yc + 0.22, 0.2, 0.28, 0.18, 0.04, { t: '#6B7A8C', l: '#525F6E', r: '#3F4A57' }, k + 0.61);
}
// Quien juega, de espaldas y de pie, frente a la máquina (t: escala; los niños, más chicos)
function jugador(L, x, y, o) {
  const t = o.t || 1, [cx, cy] = L.P(x, y, 0), k = x + y + 0.2;
  L.E.marca(x, y, 0); L.E.marca(x, y, 1.7 * t);
  L.add(k, `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(13 * t)}" ry="${r1(4.5 * t)}" fill="rgba(0,0,0,.28)"/>` +
    `<rect x="${r1(cx - 8 * t)}" y="${r1(cy - 25 * t)}" width="${r1(7 * t)}" height="${r1(24 * t)}" rx="${r1(2.6 * t)}" fill="${o.abajo}"/>` +
    `<rect x="${r1(cx + 1 * t)}" y="${r1(cy - 25 * t)}" width="${r1(7 * t)}" height="${r1(24 * t)}" rx="${r1(2.6 * t)}" fill="${o.abajo}"/>` +
    `<ellipse cx="${r1(cx - 4.5 * t)}" cy="${r1(cy - 1 * t)}" rx="${r1(4.6 * t)}" ry="${r1(2.4 * t)}" fill="${o.zapatos || '#F2F4F7'}"/><ellipse cx="${r1(cx + 4.5 * t)}" cy="${r1(cy - 1 * t)}" rx="${r1(4.6 * t)}" ry="${r1(2.4 * t)}" fill="${o.zapatos || '#F2F4F7'}"/>` +
    // los brazos, hacia los controles
    `<path d="M${r1(cx - 12 * t)} ${r1(cy - 44 * t)}Q${r1(cx - 15 * t)} ${r1(cy - 34 * t)} ${r1(cx - 9 * t)} ${r1(cy - 30 * t)}" stroke="${o.ropa}" stroke-width="${r1(5.5 * t)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${r1(cx + 12 * t)} ${r1(cy - 44 * t)}Q${r1(cx + 15 * t)} ${r1(cy - 34 * t)} ${r1(cx + 9 * t)} ${r1(cy - 30 * t)}" stroke="${o.ropa}" stroke-width="${r1(5.5 * t)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${r1(cx - 12 * t)} ${r1(cy - 23 * t)}L${r1(cx - 13.5 * t)} ${r1(cy - 43 * t)}Q${r1(cx)} ${r1(cy - 49 * t)} ${r1(cx + 13.5 * t)} ${r1(cy - 43 * t)}L${r1(cx + 12 * t)} ${r1(cy - 23 * t)}Z" fill="${o.ropa}"/>` +
    (o.franja ? `<rect x="${r1(cx - 12.6 * t)}" y="${r1(cy - 36 * t)}" width="${r1(25.2 * t)}" height="${r1(3.4 * t)}" fill="${o.franja}"/>` : '') +
    `<rect x="${r1(cx - 3 * t)}" y="${r1(cy - 51 * t)}" width="${r1(6 * t)}" height="${r1(5 * t)}" fill="${o.piel}"/>` +
    `<ellipse cx="${r1(cx - 10 * t)}" cy="${r1(cy - 58 * t)}" rx="${r1(2.2 * t)}" ry="${r1(3.2 * t)}" fill="${o.piel}"/><ellipse cx="${r1(cx + 10 * t)}" cy="${r1(cy - 58 * t)}" rx="${r1(2.2 * t)}" ry="${r1(3.2 * t)}" fill="${o.piel}"/>` +
    `<ellipse cx="${r1(cx)}" cy="${r1(cy - 59 * t)}" rx="${r1(10.5 * t)}" ry="${r1(11.5 * t)}" fill="${o.pelo}"/>` +
    (o.cola ? `<path d="M${r1(cx)} ${r1(cy - 54 * t)}Q${r1(cx + 3 * t)} ${r1(cy - 44 * t)} ${r1(cx - 1 * t)} ${r1(cy - 40 * t)}" stroke="${o.pelo}" stroke-width="${r1(5 * t)}" fill="none" stroke-linecap="round"/><circle cx="${r1(cx)}" cy="${r1(cy - 54 * t)}" r="${r1(2.4 * t)}" fill="${o.cola}"/>` : '') +
    (o.gorro ? `<path d="M${r1(cx - 11 * t)} ${r1(cy - 61 * t)}Q${r1(cx)} ${r1(cy - 76 * t)} ${r1(cx + 11 * t)} ${r1(cy - 61 * t)}Z" fill="${o.gorro}"/>` : ''));
}
// La mancha de luz en el piso
const mancha = (x, y, r, id, ry = r) => `<ellipse cx="${r1(x * 100)}" cy="${r1(y * 100)}" rx="${r1(r * 100)}" ry="${r1(ry * 100)}" fill="url(#${id})"/>`;

// ───────── La sala ─────────
export function salaPlay(o = {}) {
  return montar(({ E, L, pj, camina, lugar, zona }) => {
    // La alfombra de salón de juegos: noche con figuritas (triángulos, círculos, zigzags y cruces) y la luz de cada máquina
    const figuras = `<pattern id="pl-alfombra" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#121D48"/>` +
      `<path d="M14 22l10 -14l10 14z" fill="${CIELO}" opacity=".22"/><circle cx="82" cy="24" r="7" fill="none" stroke="${LAPIZ}" stroke-opacity=".28" stroke-width="3"/>` +
      `<path d="M30 78l8 -8l8 8l8 -8l8 8" stroke="#F5A3B4" stroke-opacity=".26" stroke-width="3" fill="none"/><path d="M94 76v14M87 83h14" stroke="${CIELO}" stroke-opacity=".24" stroke-width="3"/>` +
      `<circle cx="60" cy="52" r="3" fill="${LAPIZ}" opacity=".3"/><circle cx="16" cy="104" r="3" fill="${CIELO}" opacity=".3"/><path d="M70 104l6 -10l6 10z" fill="#7FD8CF" opacity=".22"/></pattern>`;
    const defs = `<defs>${figuras}<radialGradient id="pl-luz"><stop offset="0" stop-color="${LUZ}" stop-opacity=".24"/><stop offset="1" stop-color="${LUZ}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="pl-cielo"><stop offset="0" stop-color="${CIELO}" stop-opacity=".22"/><stop offset="1" stop-color="${CIELO}" stop-opacity="0"/></radialGradient>` +
      MAQUINAS.map(([id, , , c]) => `<radialGradient id="pl-${id}"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('') + '</defs>';
    const luces = mancha(3.0, 1.6, 2.4, 'pl-cielo', 1.6) + mancha(14.8, 1.9, 2.2, 'pl-luz', 1.4) + mancha(8.5, 5.5, 2.0, 'pl-luz') + mancha(13.9, 6.9, 1.2, 'pl-cielo') +
      MAQUINAS.map(([id], i) => mancha(1.25, yPuesto(i), 0.75, 'pl-' + id, 0.55)).join('');
    base(E, L, { W, D, HM, piso: '#121D48', dibujo: defs + `<rect width="${W * 100}" height="${D * 100}" fill="url(#pl-alfombra)"/>` + luces, muroY: MURO, muroX: MURO2, zocalo: NOCHE, tope: '#22336A', canto: '#1B2B5E', filete: LAPIZ });

    // ── La visita: la pantalla grande, con la oficina del juego, y su consola para dos ──
    const SX = 0.7, SW = 4.6, SZ = 2.44, SH = 1.62;
    L.planoY(SX, 0.03, SZ, SW * 100, SH * 100, PANTALLA_VISITA, -39);
    const CX = 1.3, CY = 0.75, CW = 3.6, CD = 0.7, kc = CX + CW / 2 + CY + CD / 2;
    L.caja(CX, CY, 0, CW, CD, 0.86, CUERPO, kc);
    L.caja(CX - 0.05, CY - 0.05, 0.86, CW + 0.1, CD + 0.1, 0.06, { t: '#33447A', l: '#24315A', r: '#1C2850' }, kc + 0.01);
    // El tablero: dos puestos, cada uno con su palanca y tres botones
    L.piso(CX, CY, `<rect width="${CW * 100}" height="${CD * 100}" rx="6" fill="#24315A"/><path d="M${CW * 50} 8V${CD * 100 - 8}" stroke="${CIELO}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 5"/>` +
      [0, 1].map((p) => { const x0 = p * CW * 50; return `<circle cx="${x0 + 60}" cy="35" r="13" fill="#11193A"/>` +
        [[110, 26, ROJO], [130, 40, LAPIZ], [150, 26, CIELO]].map(([x, y, col]) => `<circle cx="${x0 + x}" cy="${y}" r="7.5" fill="${col}"/>`).join(''); }).join(''), kc + 0.02, 0.922);
    for (const p of [0, 1]) {
      const jx = CX + p * CW / 2 + 0.6, jy = CY + 0.35;
      L.linea([[jx, jy, 0.92], [jx, jy, 1.14]], '#C9CED8', 3, kc + 0.03);
      const [bx, by] = L.P(jx, jy, 1.18);
      L.add(kc + 0.04, `<circle cx="${r1(bx)}" cy="${r1(by)}" r="7" fill="${ROJO}"/><circle cx="${r1(bx - 2.2)}" cy="${r1(by - 2.2)}" r="2.2" fill="#FFFFFF" opacity=".6"/>`);
    }
    L.planoY(CX + 0.1, CY + CD + 0.051, 0.8, (CW - 0.2) * 100, 62, `<rect width="${(CW - 0.2) * 100}" height="62" rx="6" fill="${NOCHE}"/><rect y="54" width="${(CW - 0.2) * 100}" height="4" fill="${LAPIZ}"/>` +
      `<g transform="translate(18 8)">${ICONO_PLAY(40)}</g>` + txt(70, 32, `La <tspan fill="${LAPIZ}">visita</tspan>`, 22, PAPEL) +
      mono(71, 46, 'UN PROBLEMA DE PUNTA A PUNTA', 7.6, CIELO, ' letter-spacing=".8"'), kc + 0.05);
    // El puesto 1P está libre (es el tuyo); en el 2P juega una niña
    L.piso(CX + 0.35, CY + CD + 0.25, `<rect width="80" height="56" rx="10" fill="none" stroke="${LAPIZ}" stroke-width="4" stroke-dasharray="10 7"/>` + mono(40, 36, '1P', 20, LAPIZ, ' text-anchor="middle"'), -54);
    jugador(L, CX + CW * 0.75, CY + CD + 0.45, { t: 0.78, ropa: '#F5A3B4', abajo: '#35557A', pelo: '#4A3222', piel: '#C9926A', cola: LAPIZ });
    zona('visita', { formas: [{ plano: [[SX, 0.03, SZ], [SX + SW, 0.03, SZ], [SX + SW, 0.03, SZ - SH], [SX, 0.03, SZ - SH]] }, { piso: [[CX, CY], [CX + CW, CY], [CX + CW, CY + CD], [CX, CY + CD]], alto: 1.0 }],
      lugar: [SX + SW / 2, 0.05, 2.62], guia: [3.4, 3.1] });

    // ── La marca y los diez pasos, al medio del muro ──
    const MX = 6.2;
    L.planoY(MX, 0.03, 2.4, 520, 200, PASOS_MURO, -39);
    L.anim('loc-lampara', () => L.planoY(MX + 4.04, 0.04, 2.33, 100, 22, `<rect width="100" height="22" rx="5" fill="${NOCHE}" stroke="${LAPIZ}" stroke-width="1.6"/><circle cx="14" cy="11" r="5" fill="${LAPIZ}"/>` + mono(26, 15.5, 'A JUGAR', 11, PAPEL, ' letter-spacing="1.5"'), -38.8));
    zona('pasos', { formas: [{ plano: [[MX, 0.03, 2.4], [MX + 5.2, 0.03, 2.4], [MX + 5.2, 0.03, 0.4], [MX, 0.03, 0.4]] }], lugar: [MX + 2.6, 0.05, 2.62], guia: [8.8, 2.9] });

    // ── El mostrador de premios: el estante en el muro, la vitrina y quien atiende ──
    const PX = 12.3;
    L.planoY(PX, 0.03, 2.4, 540, 170, PREMIOS_MURO, -39);
    const VX = 12.6, VY = 1.2, VW = 4.6, VD = 0.6, kv = VX + VW / 2 + VY + VD / 2;
    pj('plPremios', 14.9, 0.68, 0, 'd');
    L.caja(VX, VY, 0, VW, VD, 0.4, CUERPO, kv);
    // la vitrina: los premios adentro y el vidrio
    { const [cx, cy] = L.P(VX + 0.9, VY + 0.3, 0.42); L.add(kv + 0.01, PELUCHE(r1(cx), r1(cy), 0.8, CIELO) + PELUCHE(r1(cx + 26), r1(cy + 13), 0.8, LAPIZ)); }
    { const [cx, cy] = L.P(VX + 2.6, VY + 0.3, 0.42); L.add(kv + 0.01, GUIA(r1(cx), r1(cy + 2)) + GUIA(r1(cx + 20), r1(cy + 10), 6) + TAZA(r1(cx + 46), r1(cy + 16), PAPEL)); }
    for (let x = VX; x < VX + VW - 0.001; x += 0.5) {
      const b = Math.min(VX + VW, x + 0.5);
      L.add(kv + 0.02 + (x - VX) * 0.001, L.poly([[x, VY + VD, 0.4], [b, VY + VD, 0.4], [b, VY + VD, 0.96], [x, VY + VD, 0.96]], `fill="rgba(214,236,240,.14)" stroke="rgba(255,255,255,.28)" stroke-width=".6"`));
    }
    L.add(kv + 0.03, L.poly([[VX + VW, VY, 0.4], [VX + VW, VY + VD, 0.4], [VX + VW, VY + VD, 0.96], [VX + VW, VY, 0.96]], `fill="rgba(214,236,240,.12)" stroke="rgba(255,255,255,.28)" stroke-width=".6"`));
    L.caja(VX - 0.03, VY - 0.03, 0.96, VW + 0.06, VD + 0.06, 0.05, { t: LAPIZ, l: '#D9BC2E', r: '#BFA324' }, kv + 0.04);
    L.planoY(VX + 0.2, VY + VD + 0.004, 0.36, 420, 30, `<rect width="420" height="30" rx="4" fill="${NOCHE}"/>` + ESTRELLA(18, 15, 8, LAPIZ) +
      mono(34, 19.5, 'CANJE DE PREMIOS', 10, LAPIZ, ' letter-spacing="2"') + mono(408, 19.5, 'EL MAYOR: TU DIAGNÓSTICO', 9, PAPEL, ' text-anchor="end" letter-spacing="1"'), kv + 0.05);
    // la campanilla del mostrador
    L.cil(VX + 4.1, VY + 0.3, 1.01, 0.07, 0.05, '#E0B341', '#B8862A', kv + 0.06);
    zona('premios', { formas: [{ plano: [[PX, 0.03, 2.4], [PX + 5.4, 0.03, 2.4], [PX + 5.4, 0.03, 0.7], [PX, 0.03, 0.7]] }, { piso: [[VX, VY], [VX + VW, VY], [VX + VW, VY + VD], [VX, VY + VD]], alto: 1.0 }],
      lugar: [PX + 2.7, 0.05, 2.62], guia: [15.0, 2.9] });

    // ── La fila de máquinas, en el muro de la izquierda: una por minijuego y, al final, las que vienen ──
    L.planoX(r1(yPuesto(PUESTOS - 1) + 0.46), 2.52, r1((yPuesto(PUESTOS - 1) - yPuesto(0) + ANCHO_MAQ) * 100), 14, `<rect width="${r1((yPuesto(PUESTOS - 1) - yPuesto(0) + ANCHO_MAQ) * 100)}" height="14" fill="${NOCHE}"/>` +
      [0, 340, 680].map((x) => mono(x + 8, 10.5, 'LOS MINIJUEGOS · LOS PASOS Y LOS CLIENTES', 8.4, LAPIZ, ' letter-spacing="2"')).join(''), -38.7);
    MAQUINAS.forEach((m, i) => {
      const yc = yPuesto(i);
      maquina(L, yc, m);
      zona(m[0], { formas: [{ piso: [[0.06, yc - ANCHO_MAQ / 2], [0.98, yc - ANCHO_MAQ / 2], [0.98, yc + ANCHO_MAQ / 2], [0.06, yc + ANCHO_MAQ / 2]], alto: 2.06 }],
        lugar: [0.4, yc, 2.3], guia: [2.0, r1(yc + 0.3)] });
    });
    for (let i = MAQUINAS.length; i < PUESTOS; i++) maquinaQueViene(L, yPuesto(i), i === MAQUINAS.length);
    if (MAQUINAS.length < PUESTOS) { const y0 = yPuesto(MAQUINAS.length) - ANCHO_MAQ / 2 - 0.04, y1 = yPuesto(PUESTOS - 1) + ANCHO_MAQ / 2 + 0.1;
      zona('proximos', { formas: [{ piso: [[0.04, y0], [1.3, y0], [1.3, y1], [0.04, y1]], alto: 2.06 }], lugar: [0.4, (y0 + y1) / 2, 2.3], guia: [2.2, r1(y1 - 0.2)] }); }
    // Quienes juegan en la fila, de espaldas
    jugador(L, 1.38, yPuesto(2) - 0.05, { ropa: '#2F7C78', abajo: '#2A3038', pelo: '#1A1613', piel: '#8D5A3B', franja: LAPIZ });
    jugador(L, 1.38, yPuesto(4) + 0.05, { ropa: '#E0B341', abajo: '#35557A', pelo: '#B5532E', piel: '#F0C8A8', cola: CIELO });
    jugador(L, 1.4, yPuesto(5) + 0.1, { t: 0.95, ropa: '#3F6F9E', abajo: '#1F242B', pelo: '#4A3222', piel: '#C9926A', gorro: ROJO });
    plantaAlta(L, 0.5, 12.4, 1.0, ['#1A222C', '#11171E']);

    // ── El hockey de aire, al medio: The Architect y The Engine, empatados ──
    const HX = 7.0, HY = 4.9, HW = 2.8, HD = 1.3, kh = HX + HW / 2 + HY + HD / 2;
    for (const [dx, dy] of [[0.25, 0.25], [HW - 0.25, 0.25], [0.25, HD - 0.25], [HW - 0.25, HD - 0.25]]) L.caja(HX + dx - 0.08, HY + dy - 0.08, 0, 0.16, 0.16, 0.6, OSCURO, kh - 0.3);
    L.caja(HX, HY, 0.6, HW, HD, 0.18, { t: '#2A3A6E', l: AZUL2, r: '#13245A' }, kh);
    L.piso(HX + 0.06, HY + 0.06, `<rect width="${(HW - 0.12) * 100}" height="${(HD - 0.12) * 100}" rx="10" fill="${PAPEL}"/>` +
      `<g stroke="${CIELO}" stroke-width="3" fill="none"><path d="M${(HW - 0.12) * 50} 4V${(HD - 0.12) * 100 - 4}"/><circle cx="${(HW - 0.12) * 50}" cy="${(HD - 0.12) * 50}" r="20"/></g>` +
      `<path d="M2 ${(HD - 0.12) * 50 - 26}H10V${(HD - 0.12) * 50 + 26}H2Z" fill="${ROJO}"/><path d="M${(HW - 0.12) * 100 - 2} ${(HD - 0.12) * 50 - 26}H${(HW - 0.12) * 100 - 10}V${(HD - 0.12) * 50 + 26}H${(HW - 0.12) * 100 - 2}Z" fill="${ROJO}"/>` +
      Array.from({ length: 40 }, (_, i) => `<circle cx="${18 + (i % 10) * 25}" cy="${16 + Math.floor(i / 10) * 26}" r="1.3" fill="${GRIS}"/>`).join('') +
      `<circle cx="${(HW - 0.12) * 60}" cy="${(HD - 0.12) * 40}" r="8" fill="${ROJO}"/><circle cx="40" cy="${(HD - 0.12) * 55}" r="11" fill="${LAPIZ}" stroke="#C9A227" stroke-width="3"/>` +
      `<circle cx="${(HW - 0.12) * 100 - 40}" cy="${(HD - 0.12) * 45}" r="11" fill="${CIELO}" stroke="#7FA3DD" stroke-width="3"/>`, kh + 0.01, 0.781);
    pj('architect', HX - 0.45, HY + HD / 2 + 0.1, 0, 'd');
    pj('engine', HX + HW + 0.45, HY + HD / 2 - 0.1, 0, 'i');
    // El marcador que cuelga sobre la mesa
    { const mx = HX + HW / 2 - 0.7, my = HY + HD / 2, km = kh + 0.5;
      for (const dx of [0.12, 1.28]) L.linea([[mx + dx, my, 2.32], [mx + dx, my, 2.6]], SUAVE, 1.4, km - 0.01);
      L.caja(mx, my - 0.06, 1.98, 1.4, 0.12, 0.34, OSCURO, km);
      L.planoY(mx + 0.04, my + 0.062, 2.3, 132, 30, `<rect width="132" height="30" rx="3" fill="${NEGRO_P}"/>` + mono(8, 12, 'ARCHITECT', 6.4, LAPIZ) + mono(124, 12, 'ENGINE', 6.4, CIELO, ' text-anchor="end"') +
        txt(66, 25, `<tspan fill="${LAPIZ}">2</tspan> – <tspan fill="${CIELO}">2</tspan>`, 15, PAPEL, ' text-anchor="middle"'), km + 0.01);
    }
    zona('hockey', { formas: [{ piso: [[HX, HY], [HX + HW, HY], [HX + HW, HY + HD], [HX, HY + HD]], alto: 0.8 }], lugar: [HX + HW / 2, HY + HD / 2, 2.0], guia: [8.4, 7.4] });

    // ── La garra, con los peluches de Plotty ──
    const GX = 12.9, GY = 5.4, GW = 1.0, kg = GX + GW / 2 + GY + GW / 2;
    L.caja(GX, GY, 0, GW, GW, 0.86, { t: '#2A3A6E', l: '#E23A2E', r: '#B82E24' }, kg);
    L.planoY(GX + 0.1, GY + GW + 0.003, 0.74, 80, 50, `<rect width="80" height="50" rx="4" fill="${NOCHE}"/>` + mono(40, 14, 'LA GARRA', 8, LAPIZ, ' text-anchor="middle" letter-spacing="1.4"') +
      `<rect x="24" y="22" width="32" height="20" rx="3" fill="#11193A"/><path d="M34 30h12" stroke="${GRIS}" stroke-width="2"/>`, kg + 0.01);
    { const [cx, cy] = L.P(GX + GW / 2, GY + GW / 2, 0.88);
      L.add(kg + 0.02, [[-18, 0, CIELO], [0, 6, LAPIZ], [18, 2, '#F5A3B4'], [-8, -8, '#7FD8CF'], [10, -10, CIELO], [-24, -10, LAPIZ], [24, -8, '#7FD8CF']].map(([dx, dy, c]) => PELUCHE(r1(cx + dx), r1(cy + dy), 0.62, c)).join('')); }
    L.anim('loc-grua', () => { const [cx, cy] = L.P(GX + GW / 2 + 0.1, GY + GW / 2 - 0.1, 1.82);
      L.add(kg + 0.03, `<path d="M${r1(cx)} ${r1(cy)}V${r1(cy + 16)}" stroke="${GRIS}" stroke-width="1.6"/><rect x="${r1(cx - 4)}" y="${r1(cy + 16)}" width="8" height="5" rx="1.5" fill="${GRIS}"/>` +
        `<path d="M${r1(cx - 3)} ${r1(cy + 21)}l-5 8l3 3M${r1(cx + 3)} ${r1(cy + 21)}l5 8l-3 3M${r1(cx)} ${r1(cy + 21)}v9" stroke="${GRIS}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`); });
    for (const [a, b] of [[[GX, GY + GW], [GX + GW, GY + GW]], [[GX + GW, GY], [GX + GW, GY + GW]]]) {
      L.add(kg + 0.04, L.poly([[a[0], a[1], 0.86], [b[0], b[1], 0.86], [b[0], b[1], 1.84], [a[0], a[1], 1.84]], `fill="rgba(214,236,240,.13)" stroke="rgba(255,255,255,.35)" stroke-width=".8"`));
    }
    L.caja(GX - 0.02, GY - 0.02, 1.84, GW + 0.04, GW + 0.04, 0.3, { t: '#2A3A6E', l: '#E23A2E', r: '#B82E24' }, kg + 0.05);
    L.planoY(GX + 0.08, GY + GW + 0.023, 2.1, 84, 22, `<rect width="84" height="22" rx="4" fill="${NOCHE}"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${8 + i * 9.7}" cy="4" r="1.8" fill="${LUZ}"/>`).join('') +
      txt(42, 17, 'PLOTTY', 10.5, LAPIZ, ' text-anchor="middle" letter-spacing="1.5"'), kg + 0.06);
    pj('nino', GX + GW + 0.55, GY + 0.55, 0, 'i', EA * 0.72);
    zona('garra', { formas: [{ piso: [[GX, GY], [GX + GW, GY], [GX + GW, GY + GW], [GX, GY + GW]], alto: 2.14 }], lugar: [GX + GW / 2, GY + GW / 2, 2.5], guia: [13.4, 8.4] });

    // ── Los pufs: aquí se juega La visita en el celular ──
    for (const [x, y, c] of [[5.2, 10.6, LAPIZ], [6.4, 11.3, CIELO], [7.3, 10.4, '#F5A3B4']]) {
      L.cil(x, y, 0, 0.36, 0.34, c, c === LAPIZ ? '#D9BC2E' : c === CIELO ? '#7FA3DD' : '#D98A9A', x + y);
      const [px, py] = L.P(x, y, 0.34); L.add(x + y + 0.01, `<ellipse cx="${r1(px - 4)}" cy="${r1(py - 2)}" rx="9" ry="3.5" fill="#FFFFFF" opacity=".25"/>`);
    }
    pj('plCelular', 5.2, 10.6, 0.3, 'd', EA, 5.2 + 10.6 + 0.3);

    // ── La entrada: la máquina de fichas (cómo se juega), el felpudo y quien llega ──
    const FX = 16.5, FY = 9.4, kf = FX + 0.35 + FY + 0.3;
    L.caja(FX, FY, 0, 0.7, 0.6, 1.6, { t: '#2A3A6E', l: LAPIZ, r: '#D9BC2E' }, kf);
    L.planoY(FX + 0.07, FY + 0.603, 1.5, 56, 120, `<rect width="56" height="120" rx="4" fill="${NOCHE}"/><rect x="5" y="5" width="46" height="30" rx="3" fill="${AZUL}"/>` +
      mono(28, 17, 'FICHAS', 7, LAPIZ, ' text-anchor="middle" letter-spacing="1"') + txt(28, 29, 'gratis', 9.5, PAPEL, ' text-anchor="middle"') +
      mono(28, 48, 'SIN REGISTRO', 5.2, CIELO, ' text-anchor="middle"') + mono(28, 57, '12 MINUTOS', 5.2, CIELO, ' text-anchor="middle"') + mono(28, 66, 'PC O CELULAR', 5.2, CIELO, ' text-anchor="middle"') +
      `<rect x="16" y="76" width="24" height="5" rx="2.5" fill="#05090E"/><rect x="12" y="94" width="32" height="18" rx="3" fill="#11193A"/>` +
      `<circle cx="22" cy="104" r="5" fill="${LAPIZ}"/><circle cx="34" cy="104" r="5" fill="${LAPIZ}"/>`, kf + 0.01);
    L.planoY(FX - 0.2, FY + 0.62, 2.12, 110, 28, `<rect width="110" height="28" rx="5" fill="${LAPIZ}"/>` + mono(55, 18.5, 'CÓMO SE JUEGA', 9, AZUL, ' text-anchor="middle" letter-spacing="1"'), kf + 0.02);
    for (const dx of [-0.1, 0.8]) L.linea([[FX + dx, FY + 0.62, 1.84], [FX + dx, FY + 0.62, 1.64]], SUAVE, 1.4, kf + 0.015);
    pj('plFichas', FX - 1.5, FY + 0.6, 0, 'i');
    zona('fichas', { formas: [{ piso: [[FX, FY], [FX + 0.7, FY], [FX + 0.7, FY + 0.6], [FX, FY + 0.6]], alto: 2.2 }], lugar: [FX + 0.35, FY + 0.3, 2.45], guia: [15.2, 11.0] });
    L.piso(14.4, 11.4, `<rect width="240" height="120" rx="12" fill="${AZUL}"/><rect x="8" y="8" width="224" height="104" rx="8" fill="none" stroke="${LAPIZ}" stroke-width="3" stroke-dasharray="10 7"/>` +
      mono(120, 56, 'PASA', 26, LAPIZ, ' text-anchor="middle" letter-spacing="6"') + txt(120, 90, 'y juega', 17, PAPEL, ' text-anchor="middle"'), -52);
    plantaAlta(L, 17.4, 7.4, 1.05, ['#1A222C', '#11171E']);
    lugar('entrada', 9.0, 6.0, 1.0);

    // Plotty recibe en la entrada y guía el recorrido; alguien más pasea entre las máquinas
    camina('plotty', o.plotty ? [[...o.plotty, 4], [14.6, 10.9, 2], [...o.plotty]] : [[14.6, 10.9, 4], [11.4, 8.8, 2.5], [5.4, 8.6, 2.5], [3.4, 3.4, 3], [5.4, 8.6], [11.4, 8.8]], { vel: 0.4, e: 2.2, z: 0.8 });
    camina('estudiante', [[10.8, 3.0, 2], [4.2, 4.0, 2.5], [3.4, 10.6, 2], [4.2, 4.0]], { vel: 0.45 });

    return { id: 'play', ancho: W, fondo: D };
  });
}
export const play = () => salaPlay();
