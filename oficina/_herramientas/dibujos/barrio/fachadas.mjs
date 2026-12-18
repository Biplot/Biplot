// Las fachadas de las empresas de la calle principal, cada una con lo suyo: los materiales, la vitrina, la puerta y lo
// que cuelga del frente dicen qué negocio es antes de leer el letrero. Sólo se ven por fuera (el local cerrado de la
// calle); al abrirlo se ve el interior de siempre (locales.js) y sus salas no cambian.
//
// Cada fachada es un alzado de 460 × 250 (centésimas de baldosa; y = 0 es lo alto del muro y y = 250 el suelo) que va
// pintado en la cara del local que mira a la vereda, más lo que sale del muro (aleros, faroles, maceteros) en 3D.
// La puerta queda al centro (x de 180 a 280), sobre el felpudo de cada local.
import { P } from './maqueta.mjs';
import { W, D } from './locales.mjs';
import { ETAPAS } from './salas-propias/elefantes.mjs';

const r1 = (n) => Math.round(n * 10) / 10;
const FUENTE = `font-family="'Space Grotesk','DejaVu Sans',sans-serif"`;
const SERIF = `font-family="'DM Serif Display',Georgia,'DejaVu Serif',serif"`;
const AN = W * 100;

// La luz de adentro: cálida de arriba hacia abajo (o fría, en el gimnasio)
const luz = (id, a = '#FFE9BC', b = '#F2B866') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// Tablas verticales (madera, planchas de metal): una línea cada paso
const tablas = (x0, x1, y0, y1, paso, color, ancho) => { let d = ''; for (let x = x0 + paso; x < x1; x += paso) d += `M${x} ${y0}V${y1}`; return `<path d="${d}" stroke="${color}" stroke-width="${ancho}"/>`; };
// Hiladas de piedra o ladrillo, trabadas
const hiladas = (x0, x1, y0, y1, alto, largo, color, ancho = 1.2) => {
  let d = '';
  for (let y = y0, i = 0; y < y1; y += alto, i++) { d += `M${x0} ${y}H${x1}`; for (let x = x0 + (i % 2 ? largo / 2 : largo); x < x1; x += largo) d += `M${x} ${y}V${Math.min(y + alto, y1)}`; }
  return `<path d="${d}" stroke="${color}" stroke-width="${ancho}" fill="none"/>`;
};
const brillo = (x, y, w, h) => `<path d="M${x + w * 0.12} ${y + h}L${x + w * 0.42} ${y}H${x + w * 0.56}L${x + w * 0.26} ${y + h}Z" fill="#FFFFFF" opacity=".12"/>`;

// En el plano del frente (y = y + D) y por encima del muro
function frente(E, x, y, h, svg, k) { E.planoY(x, y + D + 0.002, h, svg, k, AN, h * 100); }
// Un punto del mundo, en pantalla
const en = (x, y, z) => P(x, y, z).map(r1);

/* ───────── Haru: cocina japonesa ───────── */
// Madera quemada (yakisugi), un alero de tejas, el noren rojo en la puerta, celosías de madera clara y dos faroles de
// papel que alumbran la vereda.
function haru(E, x, y, h, c, k) {
  const id = 'fa-haru';
  let s = `<defs>${luz(id + '-luz', '#FFE2A8', '#EFA65A')}</defs>`;
  s += `<rect width="${AN}" height="250" fill="#2B2421"/>` + tablas(0, AN, 8, 236, 15, '#201A17', 2.2);
  s += `<rect width="${AN}" height="8" fill="#1A1614"/><rect y="236" width="${AN}" height="14" fill="#1C1A19"/>`;
  // El letrero: una tabla de madera clara con el logo y el nombre
  s += `<rect x="56" y="14" width="348" height="46" rx="3" fill="#C49A6C" stroke="#7A5A3A" stroke-width="3"/>` +
    `<image href="§M§logo-haru.webp" x="68" y="18" width="38" height="38"/>` +
    `<text x="250" y="48" text-anchor="middle" ${FUENTE} font-weight="700" font-size="30" letter-spacing="10" fill="#2A1F18">HARU</text>`;
  // Las vitrinas con celosía y la puerta corrediza de listones
  for (const [a, b] of [[22, 172], [288, 438]]) {
    s += `<rect x="${a}" y="126" width="${b - a}" height="98" fill="url(#${id}-luz)"/>` + tablas(a, b, 126, 224, 11, '#D9B88A', 3.2) +
      `<path d="M${a} 160H${b}M${a} 196H${b}" stroke="#D9B88A" stroke-width="2.4"/><rect x="${a - 4}" y="122" width="${b - a + 8}" height="106" fill="none" stroke="#3A2A1F" stroke-width="6"/>`;
  }
  s += `<rect x="188" y="114" width="84" height="122" fill="url(#${id}-luz)"/>` + tablas(188, 272, 114, 236, 9, '#D9B88A', 2.6) +
    `<path d="M188 150H272M188 196H272" stroke="#D9B88A" stroke-width="2.4"/><rect x="186" y="112" width="88" height="126" fill="none" stroke="#3A2A1F" stroke-width="5"/>`;
  // El noren: tres paños rojos con el círculo blanco, colgados de su vara
  s += `<path d="M182 116H278" stroke="#3A2A1F" stroke-width="5" stroke-linecap="round"/>` +
    [186, 217, 248].map((px) => `<rect x="${px}" y="118" width="27" height="52" fill="${c}"/><rect x="${px}" y="164" width="27" height="6" fill="#B23A33"/>`).join('') +
    `<circle cx="230.5" cy="142" r="11" fill="#F4ECD8"/><circle cx="230.5" cy="142" r="5" fill="${c}"/>`;
  frente(E, x, y, h, s, k + 0.01);

  // El alero de tejas, sobre la puerta y las vitrinas
  const yf = y + D, z0 = 1.6, z1 = 1.36, sale = 0.5, a = x + 0.08, b = x + W - 0.08;
  let t = E.poly([[a, yf, z0], [b, yf, z0], [b, yf + sale, z1], [a, yf + sale, z1]], 'fill="#3A3D42"');
  let d = '';
  for (let xx = a + 0.16; xx < b; xx += 0.16) { const [p, q] = [en(xx, yf, z0), en(xx, yf + sale, z1)]; d += `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; }
  t += `<path d="${d}" stroke="#2A2D31" stroke-width="1.6"/>`;
  t += E.poly([[a, yf + sale, z1], [b, yf + sale, z1], [b, yf + sale, z1 - 0.07], [a, yf + sale, z1 - 0.07]], 'fill="#1F2124"');
  t += E.poly([[b, yf, z0], [b, yf + sale, z1], [b, yf + sale, z1 - 0.07], [b, yf, z1 - 0.07]], 'fill="#2A2D31"');
  E.add(k + 0.02, t);
  // Los faroles de papel (chōchin), colgando del alero
  for (const fx of [x + 0.42, x + W - 0.42]) {
    const fy = yf + 0.42, [cx, cy] = en(fx, fy, 1.1), [, ty] = en(fx, fy, z1 - 0.03);
    E.add(k + 0.03, `<circle cx="${cx}" cy="${r1(cy + 2)}" r="26" fill="url(#luz-farol)"/>` +
      `<path d="M${cx} ${ty}V${r1(cy - 10)}" stroke="#1F1A17" stroke-width="1.2"/><rect x="${r1(cx - 4.5)}" y="${r1(cy - 12)}" width="9" height="3" rx="1" fill="#1F1A17"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="9.5" fill="${c}"/><ellipse cx="${r1(cx - 1.5)}" cy="${cy}" rx="3.4" ry="8" fill="#FF9A7E" opacity=".55"/>` +
      `<path d="M${r1(cx - 6.6)} ${r1(cy - 4)}H${r1(cx + 6.6)}M${r1(cx - 7)} ${cy}H${r1(cx + 7)}M${r1(cx - 6.6)} ${r1(cy + 4)}H${r1(cx + 6.6)}" stroke="#B33A33" stroke-width=".8"/>` +
      `<rect x="${r1(cx - 4.5)}" y="${r1(cy + 9)}" width="9" height="3" rx="1" fill="#1F1A17"/>`);
  }
}

/* ───────── Eleven: el gimnasio ───────── */
// Planchas de metal negro, el nombre en neón y una vitrina grande con luz blanca: bicicletas de spinning, una trotadora
// y el saco de box (el BXO).
function eleven(E, x, y, h, c, k) {
  const id = 'fa-eleven';
  let s = `<defs>${luz(id + '-luz', '#DCEBEC', '#A9C4C6')}</defs>`;
  s += `<rect width="${AN}" height="250" fill="#1E2124"/>` + tablas(0, AN, 0, 250, 7, '#2A2D31', 2.6) + tablas(2, AN, 0, 250, 7, '#33373C', 0.8);
  // El letrero de neón
  s += `<rect x="18" y="12" width="424" height="56" rx="6" fill="#111315" stroke="${c}" stroke-width="9" opacity=".22"/>` +
    `<rect x="18" y="12" width="424" height="56" rx="6" fill="#111315" stroke="${c}" stroke-width="2.6"/>` +
    `<rect x="32" y="20" width="40" height="40" rx="9" fill="${c}"/><text x="52" y="49" text-anchor="middle" ${FUENTE} font-weight="700" font-size="24" fill="#0B1726">11</text>` +
    `<text x="258" y="53" text-anchor="middle" ${FUENTE} font-weight="700" font-size="34" letter-spacing="9" fill="${c}" stroke="${c}" stroke-width="5" stroke-opacity=".18">ELEVEN</text>`;
  // La vitrina: luz blanca, las lámparas del cielo y lo que hay adentro, a contraluz
  s += `<rect x="14" y="84" width="432" height="152" fill="url(#${id}-luz)" opacity=".85"/>`;
  for (let lx = 34; lx < 440; lx += 70) s += `<rect x="${lx}" y="92" width="40" height="4" rx="2" fill="#F4FAFA"/>`;
  const bici = (bx) => `<g fill="none" stroke="#2A2D31" stroke-width="4" stroke-linecap="round"><circle cx="${bx}" cy="214" r="11"/><path d="M${bx} 214L${bx + 18} 176M${bx + 12} 186L${bx + 30} 214M${bx + 26} 168L${bx + 30} 214M${bx + 14} 174H${bx + 24}M${bx + 22} 166H${bx + 34}"/></g><rect x="${bx - 6}" y="222" width="44" height="5" fill="#2A2D31"/>`;
  s += bici(32) + bici(100);
  s += `<g fill="#2A2D31"><path d="M290 220L370 206L374 214L294 228Z"/><rect x="362" y="150" width="6" height="62"/><rect x="350" y="146" width="28" height="9" rx="3"/></g>`;
  s += `<path d="M418 96V128" stroke="#2A2D31" stroke-width="2"/><rect x="408" y="128" width="20" height="62" rx="9" fill="${c}"/><rect x="408" y="140" width="20" height="5" fill="#0B6E66"/>`;
  s += [100, 180, 280, 360].map((mx) => `<rect x="${mx - 3}" y="84" width="6" height="152" fill="#111315"/>`).join('') +
    `<path d="M14 84H446" stroke="${c}" stroke-width="7" opacity=".25"/><path d="M14 84H446" stroke="${c}" stroke-width="2.4"/>` + brillo(14, 84, 160, 152) + brillo(286, 84, 160, 152);
  // La puerta de vidrio con su barra
  s += `<rect x="198" y="112" width="64" height="124" fill="url(#${id}-luz)"/><rect x="198" y="112" width="64" height="124" fill="none" stroke="#111315" stroke-width="5"/>` +
    `<path d="M206 176H254" stroke="#C9C3BA" stroke-width="3.4" stroke-linecap="round"/>`;
  s += `<rect y="236" width="${AN}" height="14" fill="#111315"/>`;
  frente(E, x, y, h, s, k + 0.01);
}

/* ───────── Nu Home: casas modulares ───────── */
// Revestimiento de madera, un pórtico de acero negro con forma de casa en la entrada, una vitrina-módulo con la maqueta
// de una casa y maceteros de madera.
function nuhome(E, x, y, h, c, k) {
  const id = 'fa-nuhome';
  let s = `<defs>${luz(id + '-luz')}</defs>`;
  s += `<rect width="${AN}" height="250" fill="#A87C52"/>` + tablas(0, AN, 8, 238, 9, '#8A6240', 2) + tablas(4, AN, 8, 238, 18, '#B78A5E', 1);
  s += `<rect width="${AN}" height="8" fill="#1F2124"/><rect y="238" width="${AN}" height="12" fill="#6A645D"/>`;
  // La vitrina-módulo, con la maqueta de una casa sobre su pedestal
  s += `<rect x="18" y="70" width="134" height="150" fill="#1F2124"/><rect x="27" y="79" width="116" height="132" fill="url(#${id}-luz)"/>` +
    `<rect x="58" y="182" width="54" height="29" fill="#E4E0DA"/><rect x="64" y="152" width="42" height="30" fill="#F4F1EC"/>` +
    `<path d="M58 154L85 130L112 154Z" fill="${c}"/><rect x="72" y="160" width="10" height="9" fill="#5A8FB8"/><rect x="88" y="164" width="10" height="18" fill="#8A6240"/>` + brillo(27, 79, 116, 132);
  // El pórtico con forma de casa: el vidrio, el frontón y la puerta de madera
  s += `<path d="M172 238V112L230 56L288 112V238Z" fill="url(#${id}-luz)"/>` +
    `<rect x="204" y="146" width="52" height="92" fill="#6E4E33"/><rect x="246" y="186" width="4" height="16" rx="2" fill="#D9D4CC"/>` +
    `<path d="M172 112H288M204 146H256" stroke="#1F2124" stroke-width="4"/>` +
    `<path d="M172 238V112L230 56L288 112V238" fill="none" stroke="#1F2124" stroke-width="10" stroke-linejoin="miter"/>`;
  // El letrero (placa negra con la franja del color de la marca) y la segunda vitrina
  s += `<rect x="308" y="20" width="134" height="40" fill="#1F2124"/><rect x="308" y="60" width="134" height="6" fill="${c}"/>` +
    `<text x="375" y="48" text-anchor="middle" ${FUENTE} font-weight="700" font-size="22" letter-spacing="3" fill="#F2F4F7">NU HOME</text>` +
    `<rect x="308" y="84" width="134" height="136" fill="#1F2124"/><rect x="317" y="93" width="116" height="118" fill="url(#${id}-luz)"/><rect x="372" y="93" width="6" height="118" fill="#1F2124"/>` + brillo(317, 93, 116, 118);
  frente(E, x, y, h, s, k + 0.01);
  maceteros(E, x, y, k, [x + 0.12, x + W - 0.82], { t: '#A87C52', l: '#8A6240', r: '#6E4E33' });
}

/* ───────── Fundos: la inmobiliaria ───────── */
// Piedra, una franja verde con el logo y la vitrina con las parcelas en venta: cada ficha con su plano y su precio.
function fundos(E, x, y, h, c, k) {
  const id = 'fa-fundos';
  let s = `<defs>${luz(id + '-luz')}</defs>`;
  s += `<rect width="${AN}" height="250" fill="#A8987C"/>` + hiladas(0, AN, 70, 228, 26, 64, '#8F8068', 1.6);
  s += `<rect width="${AN}" height="70" fill="#24442A"/><rect y="64" width="${AN}" height="6" fill="${c}"/>` +
    `<rect x="24" y="14" width="44" height="44" rx="7" fill="#10241A"/><image href="§M§logo-fundos.webp" x="27" y="22" width="38" height="28"/>` +
    `<text x="250" y="48" text-anchor="middle" ${FUENTE} font-weight="700" font-size="30" letter-spacing="9" fill="#F4ECD8">FUNDOS</text>`;
  // Las vitrinas con las fichas de parcelas
  const ficha = (fx, fy, i) => `<rect x="${fx}" y="${fy}" width="34" height="44" rx="2" fill="#F4ECD8"/><rect x="${fx + 4}" y="${fy + 4}" width="26" height="24" fill="${i % 2 ? '#6FAF6B' : '#8DBF6A'}"/>` +
    `<path d="M${fx + 4} ${fy + 16}H${fx + 30}M${fx + 13 + (i % 3) * 3} ${fy + 4}V${fy + 28}M${fx + 22} ${fy + 16}V${fy + 28}" stroke="#3F7D45" stroke-width="1.2"/><rect x="${fx + 4}" y="${fy + 32}" width="${16 + (i % 3) * 4}" height="6" fill="#24442A"/>`;
  for (const [a, b] of [[16, 186], [274, 444]]) {
    s += `<rect x="${a}" y="86" width="${b - a}" height="138" fill="url(#${id}-luz)"/>`;
    let i = a > 100 ? 4 : 0;
    for (const fy of [100, 156]) for (let fx = a + 10; fx + 34 <= b - 6; fx += 40) s += ficha(fx, fy, i++);
    s += `<rect x="${a}" y="86" width="${b - a}" height="138" fill="none" stroke="#3A332C" stroke-width="5"/>`;
  }
  s += `<rect x="196" y="100" width="68" height="128" fill="url(#${id}-luz)"/><rect x="196" y="100" width="68" height="128" fill="none" stroke="#3A332C" stroke-width="5"/>` +
    `<path d="M230 100V228" stroke="#3A332C" stroke-width="3"/><path d="M222 160V184M238 160V184" stroke="#C9A24A" stroke-width="3" stroke-linecap="round"/>`;
  s += `<rect y="228" width="${AN}" height="22" fill="#4E4A44"/>`;
  frente(E, x, y, h, s, k + 0.01);
  // Un olivo en su macetero, junto a la puerta (al otro lado va la pizarra de la maqueta)
  arbolito(E, x + 0.55, y + D + 0.32, k + 0.04, '#6E8B5A');
}

/* ───────── Rumbo: la app de BiPlot para ordenar lo personal ───────── */
// Con la marca de la app (repo Biplot/rumbo): su logo, el bocado ámbar con la flecha sobre tinta índigo, y su tema
// Norte (tinta índigo, la aguja ámbar de «lo que sigue» y el lavanda de la noche). Paneles en tinta, el nombre con su
// lema, la aguja ámbar de punta a punta, el elefante de la app en la vitrina y un teléfono con su pantalla de Norte noche.
const NORTE = { tinta: '#161A2E', noche: '#0C0F1E', panel: '#1C2242', junta: '#252C52', superficie: '#141932', indigo: '#3949C9', lavanda: '#8D9BFF', ambar: '#F4AE3D', ambarNoche: '#FFBE55', niebla: '#F5F6F4' };
const BRICOLAGE = `font-family="'Bricolage Grotesque','DM Sans','DejaVu Sans',sans-serif"`;
// El logo de Rumbo (assets/logo.svg de la app), en un cuadrado de s × s; id: el de su máscara (el bocado), único por uso
export const LOGO_RUMBO = (s, id) => `<g transform="scale(${(s / 100).toFixed(3)})"><defs><mask id="${id}"><rect width="100" height="100" fill="#fff"/>` +
  `<circle cx="72" cy="31" r="13" fill="#000"/><circle cx="59" cy="21" r="8.5" fill="#000"/><circle cx="82" cy="45" r="8.5" fill="#000"/></mask></defs>` +
  `<rect width="100" height="100" rx="23" fill="${NORTE.tinta}"/><circle cx="48" cy="54" r="32" fill="${NORTE.ambar}" mask="url(#${id})"/>` +
  `<path d="M32 72L54 50" stroke="${NORTE.tinta}" stroke-width="7.5" stroke-linecap="round"/><path d="M41 48H55V62" fill="none" stroke="${NORTE.tinta}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<circle cx="73" cy="30" r="5.5" fill="${NORTE.lavanda}"/></g>`;
function rumbo(E, x, y, h, c, k) {
  const id = 'fa-rumbo', N = NORTE;
  let s = `<defs>${luz(id + '-luz', '#FFE9C4', '#F2C077')}</defs>`;
  s += `<rect width="${AN}" height="250" fill="${N.panel}"/>` + tablas(0, AN, 8, 238, 46, N.junta, 2.4);
  s += `<rect width="${AN}" height="8" fill="${N.tinta}"/><rect y="238" width="${AN}" height="12" fill="${N.noche}"/>`;
  // El nombre: el logo, «Rumbo» y su lema; debajo, la aguja ámbar
  s += `<g transform="translate(20 14)">${LOGO_RUMBO(50, id + '-logo')}</g>` +
    `<text x="80" y="45" ${BRICOLAGE} font-weight="800" font-size="34" letter-spacing="-1" fill="${N.niebla}">Rumbo</text>` +
    `<text x="81" y="64" ${BRICOLAGE} font-weight="600" font-size="13" letter-spacing=".5" fill="${N.lavanda}">un bocado a la vez</text>` +
    `<path d="M18 79H436" stroke="${N.ambar}" stroke-width="3"/><path d="M428 73L440 79L428 85Z" fill="${N.ambar}"/>`;
  // La vitrina del elefante: el de la app, sobre su pedestal índigo
  s += `<rect x="18" y="90" width="160" height="136" fill="url(#${id}-luz)"/>` +
    `<rect x="58" y="200" width="80" height="26" fill="${N.indigo}"/><rect x="58" y="200" width="80" height="5" fill="${N.lavanda}"/>` +
    `<g transform="translate(${r1(98 - 128 * 0.44)} ${r1(201 - 222 * 0.44)}) scale(.44)">${ETAPAS[2]}</g>` +
    `<rect x="18" y="90" width="160" height="136" fill="none" stroke="${N.noche}" stroke-width="6"/>` + brillo(18, 90, 160, 136);
  // La puerta de vidrio, con su tirador ámbar
  s += `<rect x="198" y="100" width="64" height="138" fill="url(#${id}-luz)" opacity=".8"/><rect x="198" y="100" width="64" height="138" fill="none" stroke="${N.noche}" stroke-width="6"/>` +
    `<rect x="248" y="150" width="5" height="40" rx="2.5" fill="${N.ambar}"/>`;
  // La vitrina del teléfono: Rumbo en Norte noche, con «Hoy», el anillo del día, los hábitos y el botón ámbar
  s += `<rect x="282" y="90" width="160" height="136" fill="#2A3157"/>` +
    `<rect x="318" y="94" width="88" height="128" rx="16" fill="${N.noche}" stroke="#39416A" stroke-width="2"/><rect x="325" y="104" width="74" height="110" rx="8" fill="${N.superficie}"/>` +
    `<text x="331" y="119" ${BRICOLAGE} font-weight="800" font-size="11" fill="${N.niebla}">Hoy</text>` +
    `<circle cx="385" cy="128" r="10" fill="none" stroke="${N.junta}" stroke-width="4"/><circle cx="385" cy="128" r="10" fill="none" stroke="${N.lavanda}" stroke-width="4" stroke-dasharray="44 63" transform="rotate(-90 385 128)"/>` +
    [0, 1, 2].map((i) => `<rect x="331" y="${146 + i * 14}" width="7" height="7" rx="2" fill="${i < 2 ? N.lavanda : 'none'}" stroke="${N.lavanda}" stroke-width="1.2"/><rect x="342" y="${147 + i * 14}" width="${[44, 34, 40][i]}" height="5" rx="2.5" fill="#C3C8DE" opacity="${i < 2 ? 0.8 : 0.45}"/>`).join('') +
    `<rect x="331" y="192" width="62" height="14" rx="7" fill="${N.ambarNoche}"/><rect x="345" y="197" width="34" height="4" rx="2" fill="${N.noche}"/>` +
    `<rect x="282" y="90" width="160" height="136" fill="none" stroke="${N.noche}" stroke-width="6"/>` + brillo(282, 90, 160, 136);
  frente(E, x, y, h, s, k + 0.01);
  macetas(E, [[x + 0.45, y + D + 0.3], [x + 3.0, y + D + 0.3]], k + 0.04, { t: N.junta, l: N.tinta });
}

/* ───────── Rococoro.studio: ropa de autor ───────── */
// Una boutique: muro burdeos con molduras crema, el nombre en letras de bronce, dos vitrinas en arco con maniquíes y
// dos apliques de bronce junto a la puerta.
function rococoro(E, x, y, h, c, k) {
  const id = 'fa-rococoro';
  let s = `<defs>${luz(id + '-luz', '#FFEBC8', '#E9B77A')}</defs>`;
  s += `<rect width="${AN}" height="250" fill="#4E2530"/><rect width="${AN}" height="10" fill="#E8DCC8"/><rect y="70" width="${AN}" height="4" fill="#E8DCC8"/>` +
    `<rect y="236" width="${AN}" height="14" fill="#2A161B"/>`;
  s += `<text x="230" y="54" text-anchor="middle" ${SERIF} font-style="italic" font-size="40" fill="#E8C989">Rococoro<tspan font-size="20" fill="#E8DCC8">.studio</tspan></text>`;
  // Las vitrinas en arco, con sus maniquíes
  const vestido = (mx, col) => `<circle cx="${mx}" cy="132" r="6" fill="#E8DCC8"/><path d="M${mx - 9} 146Q${mx} 138 ${mx + 9} 146L${mx + 6} 166L${mx + 16} 202H${mx - 16}L${mx - 6} 166Z" fill="${col}"/>` +
    `<path d="M${mx} 202V222M${mx - 9} 224H${mx + 9}" stroke="#C9A24A" stroke-width="2.4"/>`;
  for (const [a, b, ropa] of [[22, 166, [[60, c], [126, '#C9A24A']]], [294, 438, [[334, '#3E7C78'], [400, '#F4ECD8']]]]) {
    const m = (a + b) / 2, rx = (b - a) / 2;
    s += `<path d="M${a} 226V122A${rx} 38 0 0 1 ${b} 122V226Z" fill="url(#${id}-luz)"/>` + ropa.map(([mx, col]) => vestido(mx, col)).join('') +
      `<path d="M${a} 226V122A${rx} 38 0 0 1 ${b} 122V226Z" fill="none" stroke="#E8DCC8" stroke-width="5"/><path d="M${m} 84V226" stroke="#E8DCC8" stroke-width="2" opacity=".5"/>`;
  }
  s += `<path d="M198 236V134A32 30 0 0 1 262 134V236Z" fill="#1F1A1C"/><path d="M206 236V138A24 24 0 0 1 254 138V236Z" fill="url(#${id}-luz)" opacity=".75"/>` +
    `<path d="M230 112V236" stroke="#1F1A1C" stroke-width="3"/><path d="M222 172V190M238 172V190" stroke="#C9A24A" stroke-width="3" stroke-linecap="round"/>`;
  frente(E, x, y, h, s, k + 0.01);
  // Los apliques de bronce a los lados de la puerta
  for (const ax of [x + 1.72, x + 2.88]) {
    const [cx, cy] = en(ax, y + D + 0.08, 1.32);
    E.add(k + 0.03, `<circle cx="${cx}" cy="${cy}" r="16" fill="url(#luz-farol)"/><path d="M${r1(cx - 3)} ${r1(cy - 6)}H${r1(cx + 3)}L${r1(cx + 4)} ${r1(cy + 5)}H${r1(cx - 4)}Z" fill="#FFE2B0"/>` +
      `<path d="M${r1(cx - 4)} ${r1(cy - 7)}H${r1(cx + 4)}M${r1(cx - 4)} ${r1(cy + 6)}H${r1(cx + 4)}" stroke="#C9A24A" stroke-width="2"/>`);
  }
}

/* ───────── Lo que sale del muro ───────── */
// Maceteros largos (de madera) con arbustos, al pie de las vitrinas
function maceteros(E, x, y, k, xs, madera) {
  const yf = y + D;
  for (const mx of xs) {
    E.caja(mx, yf + 0.05, 0, 0.7, 0.3, 0.3, madera, k + 0.04);
    let g = '';
    for (const [dx, dz, r, col] of [[0.12, 0.42, 9, '#3F7D45'], [0.35, 0.48, 10, '#4E8E52'], [0.58, 0.42, 9, '#3F7D45'], [0.24, 0.56, 7, '#6FA463'], [0.48, 0.58, 6, '#6FA463']]) {
      const [cx, cy] = en(mx + dx, yf + 0.2, dz); g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`;
    }
    E.add(k + 0.041, g);
  }
}
// Macetas redondas con plantas altas
function macetas(E, puntos, k, maceta = { t: '#8E887F', l: '#6A645D' }) {
  for (const [px, py] of puntos) {
    E.cilindro(px, py, 0, 0.2, 0.34, maceta.t, maceta.l, k);
    let g = '';
    for (const [dx, dz, r, col] of [[-0.08, 0.62, 8, '#3F7D45'], [0.08, 0.7, 8, '#4E8E52'], [0, 0.86, 7, '#6FA463'], [-0.05, 0.98, 5, '#4E8E52']]) {
      const [cx, cy] = en(px + dx, py, dz); g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`;
    }
    E.add(k + 0.001, g);
  }
}
// Un árbol chico en su macetero
function arbolito(E, px, py, k, copa) {
  E.caja(px - 0.18, py - 0.18, 0, 0.36, 0.36, 0.36, { t: '#3A3D42', l: '#2A2D31', r: '#1F2124' }, k);
  const [bx, by] = en(px, py, 0.36), [tx, ty] = en(px, py, 1.05);
  let g = `<path d="M${bx} ${by}V${ty}" stroke="#5A4330" stroke-width="2.4"/>`;
  for (const [dx, dy, r, col] of [[-6, 4, 10, copa], [6, 3, 10, '#5C7A4A'], [0, -6, 11, '#7F9C68'], [-3, -12, 6, '#93AE79']]) g += `<circle cx="${r1(tx + dx)}" cy="${r1(ty + dy)}" r="${r}" fill="${col}"/>`;
  E.add(k + 0.001, g);
}

// Por empresa: los colores del edificio (t: techo, l: frente, r: costado) y lo que se dibuja en su frente
export const FACHADAS = {
  haru: { muros: { t: '#2B2D30', l: '#2B2421', r: '#211B18' }, dibujar: haru },
  eleven: { muros: { t: '#1E2124', l: '#1E2124', r: '#16181A' }, dibujar: eleven },
  nuhome: { muros: { t: '#3A3D42', l: '#A87C52', r: '#7A5838' }, dibujar: nuhome },
  fundos: { muros: { t: '#4E4A44', l: '#A8987C', r: '#857760' }, dibujar: fundos },
  // Rumbo va con su ámbar (el de su logo) en el borde del techo y en el felpudo, en vez del acento de su ficha
  rumbo: { muros: { t: '#2A3157', l: '#1C2242', r: '#141932' }, dibujar: rumbo, acento: '#F4AE3D' },
  rococoro: { muros: { t: '#3A2228', l: '#4E2530', r: '#3A1B24' }, dibujar: rococoro }
};
