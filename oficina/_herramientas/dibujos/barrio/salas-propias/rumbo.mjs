// La sala de Rumbo en la oficina: un día completo con la app de BiPlot para ordenar lo personal, sin números. Hecha con lo
// que trae la app (repo Biplot/rumbo): el ritual que abre y cierra el día, los hábitos y su racha, los objetivos, las
// lecturas, las finanzas, la salud, la rueda de la vida, el diario, los rangos, las insignias, la tienda de estrellas y su
// elefante, con su propio dibujo; y con su marca: el logo y el tema Norte. Rumbo es un producto propio de BiPlot y ya está
// publicado: lo cuenta Tamandúa.
import { montar, base, registrar, planoXen, silla, plantaAlta, kioscoBiPlot, texto, PELO, Z, PIEL, EA, r1 } from './comun.mjs';
import { ESTATUA, MANIQUI } from './elefantes.mjs';
import { NORTE as N, LETRA_NORTE, LOGO_RUMBO } from './marca-rumbo.mjs';

// La paleta de Rumbo es su tema Norte (ver marca-rumbo.mjs): tinta índigo, el índigo de lo hecho, la aguja ámbar de lo que
// sigue y el lavanda; de fondo, la luz de la mañana. Los títulos en Bricolage Grotesque y el texto en Figtree, como la app
const TINTA = N.tinta, INDIGO = N.indigo, INDIGO2 = N.indigo2, LAVANDA = N.lavanda, AMBAR = N.ambar, SUAVE = N.suave;
const tit = texto(LETRA_NORTE.titulo, 800), txt = texto(LETRA_NORTE.texto, 600), txt5 = texto(LETRA_NORTE.texto, 500);
const BLANCO = { t: '#FFFFFF', l: N.sup2, r: '#DCE0EA' };
const CELESTE = { t: '#FFFFFF', l: N.indigoSuave, r: '#C9CEEE' };
const LILA = { t: LAVANDA, l: N.lavanda2, r: '#5F6CCB' };
const ROBLE = { t: '#C9AE86', l: '#B0936A', r: '#957955' };
const MESON = { t: N.fondo, l: N.linea, r: N.lineaFuerte };
const ESTRELLA = (x, y, r, c) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return (i ? 'L' : 'M') + r1(x + Math.cos(a) * q) + ' ' + r1(y + Math.sin(a) * q); }).join('')}Z" fill="${c}"/>`;
// El logo de la app en (x, y), de s × s (id: el de su máscara, único en la página)
const LOGO = (x, y, s, id) => `<g transform="translate(${x} ${y})">${LOGO_RUMBO(s, 'rm-sala-' + id)}</g>`;

// ───────── Quienes viven su día con Rumbo (ilustraciones sin nombre) ─────────
const JEAN = ['#3A4470', '#2A3157'], CLARO = [N.indigoSuave, '#C9CEEE'];
registrar({
  rmEstira: { piel: PIEL.clara, pelo: PELO.castano, peinado: 'cola', lazo: AMBAR, cuerpo: 'fino', arriba: 'deportiva', arribaCol: [INDIGO, INDIGO2, null], abajo: 'pantalon', abajoCol: ['#2A3038', '#1F242B'], zapatos: Z.blancas, brazoD: 'alto', brazoI: 'alto', ojos: 'felices' },
  rmHabito: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'corto', arriba: 'polera', arribaCol: ['#F2F4F7', '#D6DCE3'], manga: 'corta', abajo: 'pantalon', abajoCol: JEAN, zapatos: Z.blancas, brazoD: 'alto', ojos: 'felices', boca: 'dientes' },
  rmSube: { piel: PIEL.trigo, pelo: PELO.negro, peinado: 'largo', cuerpo: 'fino', arriba: 'deportiva', arribaCol: [AMBAR, N.ambar2, null], abajo: 'pantalon', abajoCol: ['#2A3038', '#1F242B'], zapatos: Z.blancas, piernas: 'camina', brazoD: 'frente', brazoI: 'atras', ojos: 'felices' },
  rmCocina: { piel: PIEL.media, pelo: PELO.cafe, peinado: 'corto', arriba: 'delantal', arribaCol: ['#F2F4F7', '#D6DCE3', [INDIGO, INDIGO2]], abajo: 'pantalon', abajoCol: JEAN, zapatos: Z.blancas, brazoD: 'sostiene', objeto: 'plato', barba: '#4A3222', ojos: 'felices' },
  rmAhorro: { piel: PIEL.clara, pelo: PELO.rojizo, peinado: 'melena', cuerpo: 'fino', arriba: 'cardigan', arribaCol: [N.ambarClaro, AMBAR, ['#F2F4F7']], abajo: 'pantalon', abajoCol: JEAN, zapatos: Z.blancas, brazoD: 'senala', ojos: 'grandes', rubor: '#E9967A' },
  rmDiario: { piel: PIEL.oscura, pelo: PELO.negro, peinado: 'rizado', cuerpo: 'fino', arriba: 'poleron', arribaCol: ['#8E6BB8', '#6E4E96', '#6E4E96'], abajo: 'pantalon', abajoCol: CLARO, zapatos: Z.blancas, piernas: 'sentado', brazoD: 'sostiene', objeto: 'libreta', brazoI: 'frente', ojos: 'felices' },
  rmNoche: { piel: PIEL.clara, pelo: PELO.rubio, peinado: 'largo', cuerpo: 'fino', arriba: 'poleron', arribaCol: [LAVANDA, N.lavanda2, N.lavanda2], abajo: 'pantalon', abajoCol: CLARO, zapatos: Z.blancas, piernas: 'sentado', brazoD: 'sostiene', objeto: 'taza', brazoI: 'frente', ojos: 'felices', rubor: '#E9967A' },
  rmGuia: { piel: PIEL.media, pelo: PELO.negro, peinado: 'cola', lazo: AMBAR, cuerpo: 'fino', arriba: 'chaqueta', arribaCol: [INDIGO, INDIGO2, [N.indigoSuave, null]], abajo: 'pantalon', abajoCol: ['#2A3038', '#1F242B'], zapatos: Z.blancas, brazoD: 'sostiene', objeto: 'celular', piernas: 'camina', ojos: 'felices' },
  rmTienda: { piel: PIEL.trigo, pelo: PELO.castano, peinado: 'corto', arriba: 'chaqueta', arribaCol: [N.junta, N.panel, [N.indigoSuave, null]], abajo: 'pantalon', abajoCol: JEAN, zapatos: Z.blancas, brazoD: 'senala', brazoI: 'abajo', objetoI: 'bolsa', ojos: 'grandes' }
});

const W = 20, D = 14, HM = 2.6;
// El elefante de Rumbo parado en (x, y, z), de alto h: su dibujo va de pie, como la gente
const elefante = (L, svg, x, y, z, h, k) => {
  const [px, py] = L.P(x, y, z), s = h * 39 / 222;
  L.E.marca(x, y, z); L.E.marca(x, y, z + h);
  L.add(k, `<g transform="translate(${r1(px - 128 * s)} ${r1(py - 222 * s)}) scale(${s.toFixed(4)})">${svg}</g>`);
};
// Lo que muestra la pantalla del kiosco: el «Hoy» de Rumbo, con su barra, el anillo del día, los hábitos y la aguja ámbar
const HOY = `<rect width="69" height="38" fill="${N.fondo}"/><rect width="16" height="38" fill="#FFFFFF"/>` + LOGO(3, 3, 10, 'kiosco') +
  [16, 21, 26, 31].map((y) => `<rect x="3" y="${y}" width="10" height="2" rx="1" fill="${N.linea}"/>`).join('') +
  tit(20, 9, 'Hoy', 6, TINTA) + `<circle cx="28" cy="20" r="6.5" fill="none" stroke="${N.sup3}" stroke-width="2.6"/><path d="M28 13.5A6.5 6.5 0 1 1 21.9 22.2" fill="none" stroke="${INDIGO}" stroke-width="2.6" stroke-linecap="round"/>` +
  [0, 1, 2, 3].map((i) => `<rect x="39" y="${9 + i * 6}" width="3.4" height="3.4" rx="1" fill="${i < 3 ? INDIGO : 'none'}" stroke="${INDIGO}" stroke-width=".6"/><rect x="44.5" y="${9.8 + i * 6}" width="${18 - i * 2}" height="1.8" rx=".9" fill="${N.lineaFuerte}"/>`).join('') +
  `<rect x="20" y="31" width="44" height="4.5" rx="2.25" fill="${AMBAR}"/><rect x="34" y="32.6" width="16" height="1.3" rx=".65" fill="${TINTA}"/>`;

export function salaRumbo() {
  return montar(({ E, L, pj, camina, lugar, zona }) => {
    // Piso de roble claro en tablas, muros en la luz de la mañana de Norte, con el zócalo en tinta y el filete índigo
    let tablas = '';
    for (let i = 0; i < 40; i++) tablas += `<path d="M0 ${i * 35 + 17}H2000" stroke="#DCCDB3" stroke-width="2"/>`;
    for (let i = 0; i < 160; i++) { const v = (i % 40) * 35 + 17, u = (i * 377 + (i % 7) * 91) % 2000; tablas += `<path d="M${u} ${v}V${v + 35}" stroke="#DCCDB3" stroke-width="2"/>`; }
    base(E, L, { W, D, HM, piso: '#E8DCC8', dibujo: tablas, muroY: N.fondo, muroX: N.sup3, zocalo: TINTA, tope: N.linea, canto: N.lineaFuerte, filete: INDIGO });
    // El camino de los días, de la puerta a la cumbre: cada día es un paso, y la aguja ámbar marca dónde vas
    const camino = 'M1630 1240C1520 1140 1440 1070 1300 990C1120 900 780 900 700 720C640 560 780 380 900 250';
    L.piso(0, 0, `<path d="${camino}" fill="none" stroke="${INDIGO}" stroke-opacity=".45" stroke-width="12" stroke-dasharray="2 24" stroke-linecap="round"/>` +
      [[1630, 1240, 'Día 1', 26, 8], [1300, 990, 'Día 7', 26, 8], [700, 720, 'Día 30', 26, 8], [900, 250, 'Día 100', 26, 8]].map(([x, y, t, dx, dy]) =>
        `<circle cx="${x}" cy="${y}" r="20" fill="#FFFFFF" stroke="${INDIGO}" stroke-width="6"/><circle cx="${x}" cy="${y}" r="7" fill="${AMBAR}"/>` + tit(x + dx, y + dy, t, 24, TINTA)).join(''), -54);

    // ── Ritual de mañana: el ventanal del amanecer, la colchoneta y el café ──
    L.planoY(13.2, 0.02, 2.35, 640, 185, `<defs><linearGradient id="rm-amanecer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6B98E"/><stop offset=".55" stop-color="#F9D9A8"/><stop offset="1" stop-color="#FCEBCB"/></linearGradient></defs>` +
      `<rect width="640" height="185" fill="url(#rm-amanecer)"/><circle cx="330" cy="150" r="72" fill="#FFF3D6" opacity=".45"/><circle cx="330" cy="150" r="44" fill="#FFF3D6"/>` +
      `<path d="M0 150Q120 112 240 140T480 128T640 138V185H0Z" fill="#B4BBEA"/><path d="M0 168Q160 142 320 164T640 160V185H0Z" fill="#959EDB"/>` +
      [0, 1, 2, 3, 4].map((i) => `<rect x="${i * 158}" width="8" height="185" fill="${TINTA}"/>`).join('') + `<rect width="640" height="185" fill="none" stroke="${TINTA}" stroke-width="10"/>`, -39);
    L.planoY(13.4, 0.03, 2.56, 300, 20, tit(0, 13, 'Abre tu día', 18, TINTA, ' letter-spacing="-.4"'), -38);
    L.piso(15.2, 1.25, `<rect width="250" height="105" rx="16" fill="${INDIGO}"/><rect x="10" y="10" width="230" height="85" rx="11" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="3"/>`, -28, 0.02);
    pj('meditadora', 16.2, 1.85, 0.02, 'd');
    pj('rmEstira', 18.7, 2.3, 0, 'i');
    L.cil(14.5, 2.1, 0, 0.24, 0.46, '#FFFFFF', '#DCE0EA'); L.cil(14.45, 2.05, 0.46, 0.05, 0.1, AMBAR, N.ambar2, 16.7);
    plantaAlta(L, 19.55, 0.55, 1.0, ['#FFFFFF', '#DCE0EA']);
    zona('manana', { formas: [{ piso: [[13.2, 0.2], [19.8, 0.2], [19.8, 3.2], [13.2, 3.2]], alto: 2.3 }, { plano: [[13.2, 0.03, 0.5], [19.6, 0.03, 0.5], [19.6, 0.03, 2.35], [13.2, 0.03, 2.35]] }], lugar: [16.4, 1.6, 2.6], guia: [15.4, 3.9] });

    // ── Objetivos: el mural de la montaña con la bandera ámbar arriba y la escalera, un peldaño por paso ──
    L.planoY(6.0, 0.02, 2.35, 640, 175, `<rect width="640" height="175" rx="6" fill="${N.indigoSuave}"/><path d="M0 175L130 82L210 128L360 26L520 118L640 72V175Z" fill="${LAVANDA}"/><path d="M0 175L110 130L220 160L360 92L500 160L640 130V175Z" fill="${INDIGO}"/>` +
      `<path d="M332 45L360 26L392 48L378 52L360 40L344 54Z" fill="#FFFFFF"/><path d="M360 26V0" stroke="${TINTA}" stroke-width="3"/><path d="M360 0L388 8L360 16Z" fill="${AMBAR}"/>` +
      tit(20, 38, 'Objetivos', 26, TINTA, ' letter-spacing="-.6"') + txt5(20, 60, 'Metas del trimestre y del mes', 14, SUAVE), -39);
    for (let j = 0; j < 5; j++) L.caja(8.2 + j * 0.55, 0.7, 0, 0.55, 1.2, 0.2 * (j + 1), CELESTE, 8.2 + j * 0.55 + 0.27 + 1.3 + j * 0.01);
    L.linea([[10.95, 1.3, 1.0], [10.95, 1.3, 1.85]], TINTA, 2.4, 12.4);
    L.add(12.41, L.poly([[10.95, 1.3, 1.85], [11.35, 1.3, 1.74], [10.95, 1.3, 1.63]], `fill="${AMBAR}"`));
    pj('rmSube', 9.55, 1.3, 0.6, 'd', EA, 11.2);
    zona('objetivos', { formas: [{ piso: [[8.0, 0.4], [11.5, 0.4], [11.5, 2.1], [8.0, 2.1]], alto: 2.4 }, { plano: [[6.0, 0.03, 0.6], [12.4, 0.03, 0.6], [12.4, 0.03, 2.35], [6.0, 0.03, 2.35]] }], lugar: [9.3, 1.0, 2.75], guia: [8.4, 3.0] });

    // ── Lecturas: la biblioteca de roble, el sillón lavanda y la lámpara ──
    L.caja(0.4, 0.05, 0, 5.0, 0.45, 2.3, ROBLE, -20);
    L.planoY(0.45, 0.504, 2.24, 490, 222, [0, 1, 2, 3].map((f) => `<rect x="0" y="${f * 55 + 50}" width="490" height="6" fill="#8C6D4A"/>` +
      Array.from({ length: 38 }, (_, i) => { const h = 38 - (i % 4) * 4; return `<rect x="${6 + i * 12.6}" y="${f * 55 + 50 - h}" width="10" height="${h}" rx="1" fill="${[TINTA, INDIGO, AMBAR, N.ambarClaro, '#F2F4F7', LAVANDA, '#8E6BB8'][(i * 3 + f) % 7]}"/>`; }).join('')).join(''), -19);
    L.planoY(0.6, 0.51, 2.54, 300, 20, tit(0, 17, 'Lecturas', 20, TINTA, ' letter-spacing="-.4"'), -18);
    L.caja(1.9, 1.55, 0, 0.9, 0.85, 0.42, LILA, 4.2);
    L.caja(1.8, 1.55, 0.42, 0.2, 0.85, 0.5, LILA, 3.9);
    pj('lectora', 2.45, 2.0, 0.42, 'd', EA, 4.9);
    L.cil(3.35, 1.1, 0, 0.03, 1.55, TINTA, N.noche); L.cil(3.35, 1.1, 1.52, 0.22, 0.24, '#FFF3D6', '#F2DFB3', 5.0);
    zona('lecturas', { formas: [{ plano: [[0.4, 0.5, 0.05], [5.4, 0.5, 0.05], [5.4, 0.5, 2.3], [0.4, 0.5, 2.3]] }, { piso: [[1.7, 1.5], [3.6, 1.5], [3.6, 2.5], [1.7, 2.5]], alto: 1.6 }], lugar: [2.9, 0.6, 2.62], guia: [4.2, 3.2] });

    // ── El muro de la izquierda: la rueda de la vida, los hábitos con su racha y las recompensas ──
    const AREAS = ['Salud y deporte', 'Familia y amor', 'Trabajo y finanzas', 'Ocio y amistad', 'Tiempo para mí', 'Emocional', 'Educativa y cultural', 'Espiritual y ética'];
    const notas = [8, 7, 6, 5, 7, 6, 8, 7];
    const rueda = (cx, cy, R) => { const pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 4; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
      return [2, 4, 6, 8, 10].map((v) => `<circle cx="${cx}" cy="${cy}" r="${R * v / 10}" fill="none" stroke="${N.lineaFuerte}" stroke-width="1.4"/>`).join('') +
        AREAS.map((_, i) => { const [x, y] = pt(i, 10); return `<path d="M${cx} ${cy}L${r1(x)} ${r1(y)}" stroke="${N.lineaFuerte}" stroke-width="1.2"/>`; }).join('') +
        `<polygon points="${notas.map((v, i) => pt(i, v).map(r1).join(',')).join(' ')}" fill="${INDIGO}" fill-opacity=".28" stroke="${INDIGO}" stroke-width="3" stroke-linejoin="round"/>` +
        notas.map((v, i) => { const [x, y] = pt(i, v); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="4" fill="${TINTA}"/>`; }).join(''); };
    const RUEDA = `<rect width="320" height="210" rx="14" fill="#FFFFFF" stroke="${N.linea}" stroke-width="2"/>` + tit(16, 32, 'Rueda de la vida', 19, TINTA, ' letter-spacing="-.4"') +
      txt5(16, 50, 'Cada área, del 0 al 10', 11.5, N.apagado) + rueda(96, 132, 66) +
      AREAS.map((a, i) => txt5(186, 76 + i * 16, a, 10.5, TINTA) + `<rect x="300" y="${68 + i * 16}" width="6" height="9" rx="2" fill="${INDIGO}" opacity="${0.3 + notas[i] / 14}"/>`).join('');
    L.planoX(3.7, 2.3, 320, 210, RUEDA, -38);
    const HABITOS = ['Ritual de mañana', 'Leer 20 min', 'Caminar', 'Ahorrar', 'Diario'];
    const HABITOS_MURO = `<rect width="400" height="190" rx="14" fill="#FFFFFF" stroke="${N.linea}" stroke-width="2"/>` + tit(16, 32, 'Hábitos', 19, TINTA, ' letter-spacing="-.4"') +
      `<path d="M300 14C308 24 300 28 306 36C298 36 292 30 294 22C288 28 288 34 290 38C282 34 282 22 300 14Z" fill="${AMBAR}"/>` + tit(314, 34, '12 días', 17, N.ambarTexto) +
      ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => txt(166 + i * 30, 58, d, 11.5, N.apagado)).join('') +
      HABITOS.map((h, f) => txt5(16, 82 + f * 24, h, 12.5, TINTA) + Array.from({ length: 7 }, (_, i) => { const hecho = !(f === 3 && i === 5) && i < 6; return `<rect x="${160 + i * 30}" y="${70 + f * 24}" width="18" height="18" rx="5" fill="${hecho ? INDIGO : '#FFFFFF'}" stroke="${hecho ? INDIGO : N.lineaFuerte}" stroke-width="1.6"/>` + (hecho ? `<path d="M${164 + i * 30} ${79 + f * 24}l4 4 7-8" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/>` : ''); }).join('')).join('');
    L.planoX(8.2, 2.3, 400, 190, HABITOS_MURO, -38);
    pj('rmHabito', 0.85, 6.3, 0, 'i');
    // (los rangos van con los colores que les da la app; las insignias, con los de Norte)
    const RANGOS = [['Aprendiz', '#7A8CA0'], ['Constante', '#FF6B4A'], ['Enfocado', '#17C3B2'], ['Imparable', '#3EE0CF'], ['Maestro', '#17C3B2'], ['Élite', '#8FF3E8'], ['Alto Valor', '#FFC24A']];
    const INSIGNIAS = [['Primer Paso', AMBAR], ['Semana de Fuego', '#FF8A3D'], ['Madrugador', N.ambarClaro], ['Bocado a Bocado', LAVANDA], ['Página Uno', '#8E6BB8'], ['Mes Redondo', INDIGO]];
    const RECOMPENSAS = `<rect width="250" height="190" rx="14" fill="${TINTA}"/>` + tit(14, 30, 'Recompensas', 18, N.textoNoche, ' letter-spacing="-.4"') +
      RANGOS.map(([n, c], i) => `<rect x="14" y="${42 + i * 20}" width="${40 + i * 12}" height="14" rx="4" fill="${c}" opacity="${i === 3 ? 1 : 0.55}"/>` + (i === 3 ? tit : txt5)(20 + 40 + i * 12, 53 + i * 20, n, 9.5, i === 3 ? '#FFFFFF' : N.apagadoNoche)).join('') +
      INSIGNIAS.map(([n, c], i) => { const x = 184 + (i % 2) * 34, y = 58 + Math.floor(i / 2) * 38; return `<circle cx="${x}" cy="${y}" r="13" fill="${c}" stroke="#FFFFFF" stroke-width="2"/>` + ESTRELLA(x, y, 6, '#FFFFFF'); }).join('');
    L.planoX(11.1, 2.3, 250, 190, RECOMPENSAS, -38);
    zona('rueda', { formas: [{ plano: [[0.03, 3.7, 0.2], [0.03, 0.5, 0.2], [0.03, 0.5, 2.3], [0.03, 3.7, 2.3]] }], lugar: [0.05, 2.1, 2.45], guia: [1.5, 3.8],
      frente: { svg: RUEDA, ancho: 320, alto: 210 } });
    zona('habitos', { formas: [{ plano: [[0.03, 8.2, 0.4], [0.03, 4.2, 0.4], [0.03, 4.2, 2.3], [0.03, 8.2, 2.3]] }, { piso: [[0.4, 5.9], [1.3, 5.9], [1.3, 6.7], [0.4, 6.7]], alto: 1.8 }], lugar: [0.05, 6.2, 2.45], guia: [2.2, 6.9],
      frente: { svg: HABITOS_MURO, ancho: 400, alto: 190 } });
    zona('recompensas', { formas: [{ plano: [[0.03, 11.1, 0.4], [0.03, 8.6, 0.4], [0.03, 8.6, 2.3], [0.03, 11.1, 2.3]] }], lugar: [0.05, 9.85, 2.45], guia: [1.9, 9.6],
      frente: { svg: RECOMPENSAS, ancho: 250, alto: 190 } });

    // ── Cierre del día: la ventana al cielo de Norte noche, el sofá índigo y el diario ──
    const NOCHE = `<defs><linearGradient id="rm-noche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N.noche}"/><stop offset="1" stop-color="${N.junta}"/></linearGradient></defs><rect width="250" height="185" fill="url(#rm-noche)"/>` +
      `<circle cx="178" cy="52" r="22" fill="#FFE9C4"/><circle cx="188" cy="46" r="20" fill="url(#rm-noche)"/>` + [[40, 30], [90, 60], [60, 110], [130, 26], [210, 120], [150, 90], [30, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${i % 3 ? '#FFFFFF' : LAVANDA}"/>`).join('') +
      `<path d="M0 160Q70 138 130 156T250 150V185H0Z" fill="${N.noche}"/>` + [0, 1, 2].map((i) => `<rect x="${i * 121}" width="8" height="185" fill="${N.lineaFuerte}"/>`).join('') + `<rect width="250" height="185" fill="none" stroke="${N.lineaFuerte}" stroke-width="10"/>`;
    L.planoX(13.7, 2.35, 250, 185, NOCHE, -38);
    L.planoX(13.7, 2.57, 250, 20, tit(0, 13, 'Cierra tu día', 18, TINTA, ' letter-spacing="-.4"'), -37);
    const SOFA = { t: '#5262D6', l: INDIGO, r: INDIGO2 };
    L.caja(1.0, 11.2, 0, 0.85, 2.2, 0.4, SOFA, 12.6);
    L.caja(1.75, 11.2, 0.4, 0.22, 2.2, 0.48, SOFA, 13.9);
    pj('rmNoche', 1.4, 12.2, 0.4, 'i', EA, 13.5);
    L.caja(2.6, 9.95, 0, 0.7, 0.7, 0.62, BLANCO, 13.2);
    L.caja(2.75, 10.1, 0.62, 0.34, 0.26, 0.04, { t: '#F4ECD8', l: '#E8DFC8', r: '#CFC2A3' }, 13.25);
    L.cil(3.15, 10.15, 0.62, 0.05, 0.3, TINTA, N.noche, 13.3); L.cil(3.15, 10.15, 0.9, 0.13, 0.14, '#FFF3D6', '#F2DFB3', 13.31);
    silla(L, 3.0, 11.0, { t: N.indigoSuave, l: '#C9CEEE', r: '#AEB5E2' }, 0.42);
    pj('rmDiario', 3.0, 11.0, 0.46, 'i', EA, 14.3);
    zona('noche', { formas: [{ plano: [[0.03, 13.7, 0.5], [0.03, 11.2, 0.5], [0.03, 11.2, 2.35], [0.03, 13.7, 2.35]] }, { piso: [[0.9, 11.1], [2.0, 11.1], [2.0, 13.5], [0.9, 13.5]], alto: 1.5 }], lugar: [0.05, 12.45, 2.55], guia: [3.3, 12.9],
      frente: { svg: NOCHE, ancho: 250, alto: 185 } });
    zona('diario', { formas: [{ piso: [[2.5, 9.8], [3.5, 9.8], [3.5, 11.4], [2.5, 11.4]], alto: 1.6 }], lugar: [2.95, 10.4, 1.85] });

    // ── Tu elefante: la estatua al centro, sobre su alfombra y su pedestal índigo ──
    L.piso(8.55, 4.95, `<circle cx="195" cy="195" r="195" fill="${N.indigoSuave}"/><circle cx="195" cy="195" r="172" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/>`, -40);
    L.caja(9.4, 5.8, 0, 2.2, 2.2, 0.5, BLANCO, 9.4 + 5.8 + 2.2);
    L.caja(9.36, 5.76, 0.5, 2.28, 2.28, 0.05, { t: INDIGO, l: INDIGO2, r: N.indigo3 }, 9.4 + 5.8 + 2.25);
    L.planoY(9.5, 8.004, 0.46, 200, 42, tit(100, 18, '¿Cómo te comes un elefante?', 13, TINTA, ' text-anchor="middle" letter-spacing="-.2"') + txt(100, 34, 'Un bocado a la vez.', 11.5, INDIGO, ' text-anchor="middle"'), 9.4 + 5.8 + 2.3);
    elefante(L, ESTATUA, 10.5, 6.9, 0.55, 2.35, 9.4 + 5.8 + 2.4);
    pj('nino', 12.6, 6.6, 0, 'i');
    pj('turista', 8.6, 9.8, 0, 'd');
    zona('elefante', { formas: [{ piso: [[9.3, 5.7], [11.7, 5.7], [11.7, 8.1], [9.3, 8.1]], alto: 2.9 }], lugar: [10.5, 6.9, 3.2], guia: [9.0, 8.9] });

    // ── Salud y bienestar: la isla de cocina con fruta y verduras ──
    L.caja(15.2, 5.8, 0, 3.0, 0.8, 0.92, BLANCO, 16.7 + 6.2 + 0.3);
    L.caja(15.16, 5.76, 0.92, 3.08, 0.88, 0.05, MESON, 16.7 + 6.2 + 0.32);
    L.cil(15.8, 6.2, 0.97, 0.26, 0.12, '#FFFFFF', '#DCE0EA', 23.3);
    [['#E8563A', 15.7, 6.12], ['#E0B341', 15.9, 6.26], ['#7FA35B', 15.78, 6.3]].forEach(([c, x, y], i) => L.cil(x, y, 1.07, 0.08, 0.1, c, c, 23.35 + i * 0.01));
    L.caja(16.5, 6.0, 0.97, 0.7, 0.4, 0.03, ROBLE, 23.4); [16.62, 16.8, 16.98].forEach((x, i) => L.cil(x, 6.2, 1.0, 0.07, 0.05, '#7FA35B', '#5E8A3E', 23.42 + i * 0.01));
    L.cil(17.7, 6.15, 0.97, 0.12, 0.34, 'rgba(227,230,248,.7)', 'rgba(201,206,238,.8)', 23.5);
    pj('rmCocina', 16.9, 5.25, 0, 'd');
    L.planoY(15.3, 6.604, 0.8, 280, 32, tit(12, 23, 'Salud y bienestar', 16, TINTA, ' letter-spacing="-.3"'), 23.25);
    zona('salud', { formas: [{ piso: [[15.1, 5.1], [18.3, 5.1], [18.3, 6.7], [15.1, 6.7]], alto: 1.9 }], lugar: [16.7, 6.2, 2.15], guia: [16.0, 7.6] });

    // ── Finanzas: el frasco del ahorro y el ahorro del mes ──
    L.caja(4.6, 7.9, 0, 1.6, 0.6, 0.9, BLANCO, 5.4 + 8.2 + 0.3);
    L.planoY(4.7, 8.504, 0.84, 140, 70, tit(8, 20, 'Ahorro del mes', 12, TINTA) + [30, 44, 38, 56, 50, 66].map((h, i) => `<rect x="${12 + i * 20}" y="${64 - h * 0.6}" width="12" height="${h * 0.6}" rx="2" fill="${i === 5 ? AMBAR : INDIGO}"/>`).join(''), 14.0);
    L.cil(5.0, 8.2, 0.9, 0.2, 0.42, 'rgba(227,230,248,.55)', 'rgba(201,206,238,.6)', 14.2);
    [0, 1, 2, 3, 4].forEach((i) => L.cil(5.0 + (i % 2) * 0.06 - 0.03, 8.2, 0.92 + i * 0.05, 0.15, 0.04, '#E0B341', '#C49A2E', 14.1 + i * 0.001));
    L.cil(5.7, 8.15, 0.9, 0.12, 0.22, '#FFFFFF', '#DCE0EA', 14.25);
    pj('rmAhorro', 4.3, 9.1, 0, 'd');
    zona('finanzas', { formas: [{ piso: [[4.1, 7.8], [6.3, 7.8], [6.3, 9.4], [4.1, 9.4]], alto: 1.6 }], lugar: [5.2, 8.2, 1.9], guia: [6.9, 9.7] });

    // ── La tienda de estrellas: ropa para el elefante, con el maniquí en el mesón de tinta ──
    L.caja(12.6, 12.2, 0, 2.4, 0.62, 0.92, { t: '#FFFFFF', l: TINTA, r: N.noche }, 13.8 + 12.5 + 0.3);
    L.caja(12.56, 12.16, 0.92, 2.48, 0.7, 0.05, MESON, 13.8 + 12.5 + 0.32);
    L.planoY(12.8, 12.824, 0.8, 200, 54, ESTRELLA(22, 26, 16, N.ambarNoche) + tit(46, 25, 'Tienda', 19, '#FFFFFF', ' letter-spacing="-.3"') + txt5(46, 42, 'Ropa y funciones con tus estrellas', 9.5, N.apagadoNoche), 13.8 + 12.5 + 0.33);
    elefante(L, MANIQUI, 13.3, 12.5, 0.97, 0.95, 13.8 + 12.5 + 0.5);
    // (el gorro y el jockey doblados, con los colores que tienen en la app)
    [['#E8563A', 14.2], ['#17C3B2', 14.55]].forEach(([c, x], i) => L.cil(x, 12.45, 0.97, 0.13, 0.08, c, c, 26.9 + i * 0.01));
    pj('rmTienda', 15.5, 12.5, 0, 'i');
    zona('tienda', { formas: [{ piso: [[12.5, 12.1], [15.1, 12.1], [15.1, 12.9], [12.5, 12.9]], alto: 1.9 }], lugar: [13.8, 12.5, 2.1], guia: [14.8, 11.4] });

    // ── La entrada: el felpudo con el logo y el celular gigante con el «Hoy» de Rumbo en Norte ──
    L.piso(16.8, 12.75, `<rect width="170" height="80" rx="14" fill="${TINTA}"/>` + LOGO(12, 14, 52, 'felpudo') + tit(74, 50, 'Rumbo', 28, '#FFFFFF', ' letter-spacing="-.8"'), -52);
    L.caja(18.7, 10.6, 0, 0.9, 0.18, 2.1, { t: N.panel, l: N.noche, r: N.noche }, 18.9 + 10.7 + 0.5);
    L.planoY(18.74, 10.784, 2.04, 82, 196, `<rect width="82" height="196" rx="12" fill="${N.fondo}"/>` + LOGO(8, 10, 16, 'celular') + tit(28, 22.5, 'Rumbo', 11.5, TINTA) + tit(8, 46, 'Hoy', 15, TINTA) +
      `<circle cx="41" cy="82" r="22" fill="none" stroke="${N.sup3}" stroke-width="7"/><path d="M41 60A22 22 0 1 1 20 89" fill="none" stroke="${INDIGO}" stroke-width="7" stroke-linecap="round"/>` + tit(32, 88, '12', 16, TINTA) +
      HABITOS.slice(0, 4).map((h, i) => `<rect x="9" y="${116 + i * 14}" width="8" height="8" rx="2" fill="${i < 3 ? INDIGO : 'none'}" stroke="${i < 3 ? INDIGO : N.lineaFuerte}" stroke-width="1.2"/>` + txt5(21, 123 + i * 14, h, 7.5, SUAVE)).join('') +
      `<rect x="9" y="174" width="64" height="13" rx="6.5" fill="${AMBAR}"/>` + tit(41, 183.5, 'Cerrar el día', 7, TINTA, ' text-anchor="middle"'), 18.9 + 10.7 + 0.51);
    plantaAlta(L, 19.55, 12.9, 1.0, ['#FFFFFF', '#DCE0EA']);
    zona('celular', { formas: [{ piso: [[18.6, 10.5], [19.7, 10.5], [19.7, 10.9], [18.6, 10.9]], alto: 2.15 }], lugar: [19.15, 10.7, 2.35], guia: [17.9, 11.5] });
    lugar('entrada', 17.6, 13.1, 0.9);
    camina('caminante', [[16.4, 10.4, 2.5], [13.0, 9.9, 2], [7.3, 8.1, 2], [8.3, 3.6, 2], [7.3, 8.1], [13.0, 9.9]], { vel: 0.5 });
    camina('rmGuia', [[15.6, 11.4, 3], [13.4, 10.6, 2], [15.6, 11.4]], { vel: 0.45 });

    // ── El rincón de BiPlot: Tamandúa, que prueba cada versión de Rumbo antes de publicarla ──
    kioscoBiPlot({ L, pj, zona }, 8.6, 12.45, 'tamandua', null, HOY);

    return { id: 'rumbo', ancho: W, fondo: D };
  });
}

export const rumbo = salaRumbo;
