// El elenco de 2027 en la oficina: los cabezones de siempre (el mismo trazo, color plano y contorno de la gente del
// barrio) con la cara, el pelo y la ropa del dibujo nuevo de cada ficha (assets/oficina/elenco/<id>.webp). Se distinguen
// del resto por la mirada, los pelos y los accesorios, no por otra técnica. Una sola paleta para todos.
// Los números van en su grupo «pj-num»: si el personaje mira al otro lado, oficina.css los vuelve a dar vuelta.
import { figura, cara, piernas, rr, elipse, T, BLANCO } from './kit.mjs';

const C = {
  crema: '#F0E2CC', cremaS: '#D3C1A5', arena: '#D7A566', arenaS: '#B07F45', marino: '#2F435C', marinoS: '#1F2E42',
  azul: '#5F87A8', azulS: '#46647F', azulL: '#8DB0CC', cobalto: '#285596', cobaltoS: '#1D3F73', petroleo: '#3F6B74', petroleoS: '#2B4E57',
  carbon: '#474C55', carbonS: '#33373F', negro: '#1C2028', negroL: '#3A404C', piel: '#F2B48C', pielS: '#D28F6B',
  moreno: '#7A4E35', morenoS: '#5A3624', oliva: '#7D7A66', olivaS: '#625F50', ladrillo: '#B4483A', naranjo: '#E8761F',
  cafe: '#4A3024', cafeS: '#33201A', cuero: '#8A5A36', cueroS: '#6B4328', oro: '#E0A94A', gris: '#9BA1A8', grisS: '#6F757D',
  plata: '#E6E3DC', plataS: '#B9B5AC', miel: '#DDA64F', mielS: '#B47E33', mielL: '#EFC377', suela: '#F4EEE2', labio: '#A5473A'
};

/* ── Piezas que se repiten ── */
const NUM = {
  0: 'M2 .5Q3.5 .6 3.5 3Q3.5 5.4 2 5.5Q.5 5.4 .5 3Q.5 .6 2 .5Z', 1: 'M1 1.5L2.3 .5V5.5M1.1 5.5H3.4', 2: 'M.6 1.7Q.8 .5 2 .5Q3.4 .5 3.4 1.8Q3.3 3 .6 5.5H3.5',
  3: 'M.6 .5H3.3L1.8 2.5Q3.5 2.5 3.5 4Q3.4 5.5 1.9 5.5Q.8 5.5 .5 4.7', 4: 'M2.7 5.5V.5L.4 3.9H3.6', 5: 'M3.3 .5H.9L.7 2.7Q3.5 2 3.5 4Q3.4 5.5 1.8 5.5Q.8 5.5 .5 4.8',
  6: 'M3.1 .5Q.5 1.3 .5 3.9Q.6 5.5 2 5.5Q3.5 5.4 3.5 4Q3.4 2.6 2 2.6Q.8 2.6 .5 3.8'
};
// Un número de alto h con su esquina en (x, y); borde: color del contorno (o nada)
const numero = (f, n, x, y, h, color, borde) => {
  const k = +(h / 6).toFixed(3), p = (c, w) => `<path d="${NUM[n]}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter"/>`;
  f.raw(`<g class="pj-num"><g transform="translate(${x} ${y}) scale(${k})">${borde ? p(borde, 1.9) : ''}${p(color, 1.05)}</g></g>`);
};
// Un ojo con blanco, pupila y párpado: cae (0 abierto, 1 casi cerrado); parpadea con el resto de la oficina
const ojo = (f, x, y, o = {}) => {
  const k = o.k ?? 1, w = 1.5 * k, h = 1.15 * k, cae = o.cae ?? 0.5, yp = y - h + 2 * h * cae * 0.8, px = x + (o.mira ?? 0.3) * k;
  f.raw(`<g class="pj-ojo"><path d="${elipse(x, y, w, h)}" fill="${o.blanco || '#FBF6EC'}" stroke="${T}" stroke-width=".3"/>` +
    `<path d="${elipse(px, Math.max(y + 0.1, yp + 0.35), 0.52 * k, 0.6 * k)}" fill="${o.iris || T}"/>` +
    `<path d="M${x - w - 0.05} ${y}Q${x - w} ${y - h - 0.1} ${x} ${y - h - 0.1}Q${x + w} ${y - h - 0.1} ${x + w + 0.05} ${y}L${x + w * 0.9} ${yp}H${x - w * 0.9}Z" fill="${o.parpado}"/>` +
    `<path d="M${x - w - 0.15} ${yp + 0.05}Q${x} ${yp - 0.25} ${x + w + 0.15} ${yp + 0.05}" fill="none" stroke="${T}" stroke-width=".5" stroke-linecap="round"/></g>`, { cab: true });
};
const cj = { cab: true };
const linea = (f, d, w = 0.45, c = T) => f.linea(d, w, c, cj);
// Zapatos: dos, con la punta a la derecha. alto = caña; con suela y punta de otro color si se piden
const zapatos = (f, y, o) => {
  for (const x of [0, 7.1]) {
    f.forma(`M${10.7 + x} ${y}H${15 + x}Q${15.4 + x} ${y + o.alto - 2.6} ${16.6 + x} ${y + o.alto - 2.3}Q${17.7 + x} ${y + o.alto - 1.9} ${17.6 + x} ${y + o.alto}H${10.1 + x}V${y + 0.8}Q${10.1 + x} ${y} ${10.7 + x} ${y}Z`, o.color);
    if (o.punta) f.forma(`M${15.6 + x} ${y + o.alto - 2.35}Q${17.6 + x} ${y + o.alto - 2.2} ${17.6 + x} ${y + o.alto - 0.8}H${15.2 + x}Q${15 + x} ${y + o.alto - 1.8} ${15.6 + x} ${y + o.alto - 2.35}Z`, o.punta, { w: 0.35, sil: false });
    if (o.cordon) f.linea(`M${13.6 + x} ${y + o.alto - 2.9}l1.1 -.4M${13.3 + x} ${y + o.alto - 4}l1.2 -.3`, 0.4, o.cordon);
    f.forma(rr(9.8 + x, y + o.alto - 1, 8, o.gorda ? 1.7 : 1.2, 0.4), o.suela, { w: 0.4 });
  }
};
// Un mechón en punta: de la base (ancho w) a la punta, curvo
const punta = (x, y, tx, ty, w, cx = 0, cy = 0) => {
  const l = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / l * w / 2, ny = (tx - x) / l * w / 2, mx = (x + tx) / 2 + cx, my = (y + ty) / 2 + cy, r = (n) => n.toFixed(2);
  return `M${r(x + nx)} ${r(y + ny)}Q${r(mx + nx)} ${r(my + ny)} ${r(tx)} ${r(ty)}Q${r(mx - nx)} ${r(my - ny)} ${r(x - nx)} ${r(y - ny)}Z`;
};
const aro = (f, x, y, r = 1) => { f.linea(elipse(x, y, r, r), 0.95, T, cj); f.linea(elipse(x, y, r, r), 0.5, C.oro, cj); };

/* ───────── Lupe · 1 ───────── */
export function lupe() {
  const f = figura();
  f.forma('M10 32H24L26.4 43.4Q17 45 7.6 43.4Z', C.arenaS);
  piernas(f, 36.5, 46.2, C.marino, C.marinoS, [11.4, 16.2], [17.5, 22.2]);
  f.forma(rr(11.1, 45.2, 5.2, 1.6, 0.3), C.azul, { w: 0.4 }); f.forma(rr(17.3, 45.2, 5.2, 1.6, 0.3), C.azul, { w: 0.4 });
  zapatos(f, 46.9, { alto: 4, color: C.negro, punta: C.suela, suela: C.negroL, gorda: true });
  // Polera con el 1 y el cronómetro
  f.forma('M12.2 23.4H22L22.4 38H11.8Z', C.marino);
  f.linea('M14.6 23.4L17 26L19.6 23.4', 0.7, C.crema);
  numero(f, 1, 15.1, 26.8, 6.2, C.crema);
  f.linea('M13.6 24Q13.8 32 16.8 35.2', 0.3, T);
  f.forma(elipse(17.1, 36, 1.5, 1.5), C.crema, { w: 0.45, sil: false }); f.linea('M17.1 36V35.1M17.1 36L17.7 36.3', 0.3);
  // Gabardina abierta
  f.forma('M9.4 23.8Q11.2 23 13.4 23.2L13 31L10.4 43.6Q8.6 43.6 6.6 42.6L8.6 32.6L8.7 25.2Q8.7 24.2 9.4 23.8Z', C.arena);
  f.forma('M24.4 23.8Q22.6 23 20.6 23.2L21 31L23.6 43.6Q25.6 43.6 27.4 42.6L25.4 32.6L25.2 25.2Q25.2 24.2 24.4 23.8Z', C.arena);
  f.mancha('M23.4 23.6Q25.1 23.9 25.2 25.3L25.4 32.6L27.2 42.5L25.4 43.2L23.6 32Z', C.arenaS);
  f.forma('M13.6 22.6L10.2 22.4L10.6 26.6L12.9 28.8L14.2 25Z', C.arena, { w: 0.45 });
  f.forma('M20.4 22.6L23.8 22.4L23.4 26.6L21.1 28.8L19.8 25Z', C.arena, { w: 0.45 });
  // Portapapeles
  f.tubo('M24.8 25.4Q26.8 29.6 25.6 33', C.arena, 2.5);
  f.forma('M22 28.6L28.2 27.4L29.4 34.6L23.2 35.8Z', C.cuero); f.forma('M22.7 29.4L27.8 28.4L28.7 34L23.6 35Z', C.crema, { w: 0.3, sil: false });
  f.linea('M23.9 30.8L27 30.2M24.1 32.2L27.2 31.6', 0.35, C.cremaS); f.forma('M24 27.7L26.6 27.2L26.8 28.6L24.2 29.1Z', C.gris, { w: 0.35 });
  f.forma(elipse(26, 34.9, 1.3, 1.1), C.piel, { w: 0.4 });
  // El lápiz en el puño
  f.tubo('M9.4 25.4Q7 29.6 8.6 32', C.arena, 2.6);
  f.tubo('M9.4 25.6V33.6', C.oro, 0.85, { cap: 'butt' }); f.mancha('M8.9 25.7H9.9L9.4 24.2Z', T); f.forma(elipse(9.5, 30.4, 1.5, 1.4), C.piel, { w: 0.45 });
  f.linea('M8.8 29.9H10.4M8.9 30.8H10.4', 0.25, C.pielS);
  // Moño enorme y mechones sueltos, por detrás
  f.forma([punta(3, 8, -3.4, 4, 2.6, 0, 1.2), punta(3, 11, -3.8, 10, 2.8, 0, 1.4), punta(3.4, 13, -2.2, 17, 2.6, -1, .6), punta(2, 3, -2.8, -1.6, 2, -.4, 1.4)].join(''), C.plata, cj);
  f.tubo('M9 .4L16.6 -6.4', C.oro, 1.1, { cab: true, cap: 'butt' }); f.forma('M15.4 -6.1L16.3 -5.1L17.9 -6.5Q18.4 -7.4 17.5 -7.9Q17 -8 16.8 -7.6Z', C.ladrillo, { cab: true, w: 0.4 });
  f.forma(elipse(6.4, -1.6, 5.2, 4.3), C.plata, cj);
  f.mancha('M9.8 -4.6Q12 -1.4 10 1.4Q8 2.8 5 2.6Q9.6 .6 9.8 -4.6Z', C.plataS, cj);
  linea(f, 'M2.6 -2.6Q5 -5 8.6 -4.4M2.6 .2Q4 -3 8 -3M4.6 1.8Q6 -1.4 9.6 -1.6', 0.4, C.plataS);
  cara(f, { piel: C.piel, sombra: C.pielS, ojos: null, boca: null, nariz: false, caraD: 'M3.1 9.6C3.1 6.4 16.9 6.4 16.9 9.6L17 14.4C16.9 17.8 14.6 22.2 11.8 22.4C7.8 22.4 3.1 18.8 3.1 15Z', sombraD: 'M15.6 10.2C16.4 10.4 16.9 11.4 17 12.6L17 14.4C16.8 17.8 14.8 21.8 12.4 22.3C14.6 20 15.7 17.6 15.7 14.4Z' });
  aro(f, 2.4, 18.4, 1.15);
  ojo(f, 8.2, 14.4, { cae: 0.45, parpado: C.pielS, iris: '#5B5140' });
  f.linea(elipse(8.2, 14.4, 2.35, 2.2), 0.5, T, cj);
  linea(f, 'M5.9 14L3.2 13.2M10.5 14L11.6 13.8', 0.5);
  f.forma(elipse(14.3, 14, 2.9, 2.9), C.negroL, { cab: true, w: 0.5 }); f.forma(elipse(14.3, 14, 2.05, 2.05), '#CFE0DC', { cab: true, w: 0.35, sil: false });
  f.mancha(elipse(14.5, 14.3, 0.95, 1.05), C.petroleo, cj); f.mancha(elipse(14.6, 14.3, 0.5, 0.6), T, cj); f.mancha('M12.4 13.7Q13 12 14.4 12Q16 12.1 16.2 13.7Q14.3 12.9 12.4 13.7Z', C.pielS, cj); linea(f, 'M12.4 13.7Q14.3 12.8 16.2 13.7', 0.45);
  f.mancha('M5.6 11.6Q7.8 9.6 10.6 11.2L10.5 11.9Q7.8 10.9 6 12.2ZM12.4 10.7Q14.6 8.9 16.8 10.2L16.6 10.8Q14.6 10.2 12.6 11.3Z', T, cj);
  linea(f, 'M11.6 16.3Q12.4 17.4 11.4 17.5', 0.4, C.pielS);
  f.mancha('M9.4 19Q11 18.3 11.8 18.7Q12.8 18.2 14.2 18.4Q12.9 20 11.6 20Q10.4 20 9.4 19Z', C.labio, cj); linea(f, 'M9.2 19Q11.6 19.4 14.4 18.3', 0.3, T);
  linea(f, 'M16.4 16.4Q18.2 19 17 21.6', 0.4, C.oro);
  // Pelo de adelante, tirante hacia el moño
  f.forma('M1.8 14.4C.6 9 1.8 4 5 2.2C8 .6 13.4 .8 15.8 2.8C17.8 4.8 18.2 8 17.6 10.6Q16.4 7.8 13.4 7Q9 7.4 6 9.6Q4.4 11.4 4.2 14.6Q3 16 1.8 14.4Z', C.plata, cj);
  f.mancha('M15.6 2.9C17.8 4.8 18 8 17.5 10.3Q16.7 8.6 15.4 7.8Q16.4 5.4 15.6 2.9Z', C.plataS, cj);
  linea(f, 'M3 11.8Q3.6 6 9 3.2M4.6 9.8Q6.6 5.8 12 4.2M9 7.6Q11.6 5.6 14.4 5.6', 0.4, C.plataS);
  f.linea('M15.4 3Q18.4 .4 20.2 2.4', 0.5, C.plata, { cab: true, sil: true });
  return f;
}

/* ───────── The Architect · 2 ───────── */
export function architect() {
  const f = figura();
  // Mochila con los planos, a la espalda
  f.tubo('M8.6 30L5 20.4', C.azul, 2.4, { cap: 'butt' }); f.tubo('M10 29L9 18.8', C.azul, 2.4, { cap: 'butt' }); f.tubo('M7 31L1.8 23.4', C.azul, 2.4, { cap: 'butt' });
  for (const [x, y] of [[4.9, 20.2], [9, 18.7], [1.7, 23.2]]) f.forma(elipse(x, y, 1.35, 0.85), C.azulL, { w: 0.4 });
  f.forma(rr(4.6, 27.8, 6, 8, 1.2), C.cuero);
  f.forma('M10 30H24L26.2 44Q17.2 45.4 7 44Z', C.cafeS);
  piernas(f, 36, 46.4, C.carbon, C.carbonS, [11.6, 16], [17.6, 22]);
  zapatos(f, 45.8, { alto: 5.2, color: C.marino, punta: C.suela, suela: C.suela, cordon: C.suela });
  f.forma('M12.4 23.4H21.8L22 37.4H12Z', C.carbon); f.mancha('M20 23.6H21.7L21.9 37.2H20.2Z', C.carbonS);
  f.forma(rr(12, 35.6, 10, 1.6, 0.3), C.negro, { w: 0.35 }); f.forma(rr(16, 35.4, 2.2, 2, 0.3), C.gris, { w: 0.35, sil: false });
  f.linea('M20 37.2Q21.6 40.4 22.6 37.2', 0.45, C.gris);
  f.forma('M9.4 23.8Q11.4 23 13.6 23.2L13.4 32L10 44.4Q7.8 44.4 5.6 43.2L8.4 33L8.7 25.2Q8.8 24.2 9.4 23.8Z', C.crema);
  f.forma('M24.4 23.8Q22.4 23 20.4 23.2L20.8 32L24 44.4Q26.4 44.4 28.4 43.2L25.4 33L25.1 25.2Q25 24.2 24.4 23.8Z', C.crema);
  f.mancha('M23.2 23.4Q25 23.8 25.1 25.3L25.4 33L28.2 43.1L26.2 43.9L23.6 32Z', C.cremaS);
  f.forma('M13.6 23.2L11.6 24.8L12.4 29L14.2 26.6Z', C.crema, { w: 0.4, sil: false }); f.forma('M20.4 23.2L22.4 24.8L21.6 29L19.8 26.6Z', C.crema, { w: 0.4, sil: false });
  f.linea('M10.6 23.6L10.2 31', 1.1, C.cuero);
  // El 2 en el bolsillo, y las manchas de tinta
  f.forma(rr(21.1, 28.4, 3.6, 4.6, 0.3), C.crema, { w: 0.4, sil: false }); numero(f, 2, 21.7, 28.9, 3.6, C.azul);
  for (const [x, y, r] of [[9.4, 39.6, 1], [10.5, 38.4, .45], [8.3, 41.2, .5], [25.4, 39.8, .7], [24.7, 41.4, .35]]) f.mancha(elipse(x, y, r, r * 0.85), C.azul);
  // Mano al bolsillo y control en alto
  f.tubo('M9.4 25.4Q6.6 30 9 33.8', C.crema, 2.7); f.mancha(elipse(7.7, 30.6, 0.7, 0.6), C.azul);
  f.tubo('M9 33.6L11 35.2', C.piel, 1.5); f.linea('M7.6 33.4L10.4 32.2', 0.5, C.cremaS);
  f.tubo('M24.6 25.4Q28 28 27.6 30.4', C.crema, 2.7); f.tubo('M27.8 29.6L28.4 25.6', C.piel, 1.6);
  f.forma('M27.2 24.6L29.6 18.6L31.4 19.3L29 25.3Z', C.negroL, { w: 0.45 }); f.mancha(elipse(30, 20.8, 0.5, 0.5), C.ladrillo); f.forma(elipse(28.4, 24.8, 1.4, 1.3), C.piel, { w: 0.45 });
  // Melena disparada
  f.forma([punta(4, 5, -4.4, 1, 4, 0, -.6), punta(4, 8, -5.4, 6.6, 4), punta(4, 11, -5, 12.6, 4, 0, .8), punta(4.4, 13, -3, 18.4, 4, -.6, .8), punta(5, 15, 0.6, 21.6, 3.4, -.8, 0), punta(5, 3, -1.4, -3.6, 4.4, -.4, 0), punta(8, 2, 3.4, -6.4, 4.4, -.4, 0), punta(10.4, 2, 9.4, -7.4, 4.4), punta(13, 2.4, 15, -5.6, 4, .4, 0), punta(15, 4, 19.8, -1.4, 3.4, .4, -.6)].join(''), C.negro, cj);
  f.forma('M3 15C.4 10 1.6 3 6 1.4Q12 -.6 15.6 2.6Q17.6 5 17 8.4L6 14.6Z', C.negro, cj);
  cara(f, { piel: C.piel, sombra: C.pielS, ojos: null, boca: null, nariz: false, caraD: 'M3.6 14.6C3.4 10 7.6 5 12 4.6Q16.4 4.8 16.9 9.6L17 13.4L18.9 16.2Q19 17 17.4 17L17.2 18.4Q17.4 21.8 14.4 22.6C9 22.8 4.4 20 3.6 14.6Z', sombraD: 'M4 16.4Q6 20 10 20.6Q14 21.2 17.3 19.4Q17 21.9 14.4 22.6C9.4 22.8 5 20.4 4 16.4Z' });
  linea(f, 'M17.4 16.9Q16.2 16.9 16 16.2', 0.4);
  // Visor azul
  f.forma('M4 10.6L16.6 9.2Q18.6 9 18.6 10.6L18.2 13.4Q18 14.6 16.8 14.7L9.4 15.4Q8 15.4 7.4 14L4 12.6Z', C.marino, { cab: true, w: 0.55 });
  f.mancha('M10.4 10.4L12.4 10.2L11.4 15L9.6 15.1ZM13.4 10.1L14 10L13 14.8L12.4 14.9ZM16.6 9.7L18 9.8L17.4 14.2L16 14.4Z', C.azulL, cj);
  linea(f, 'M11.4 18.6Q14.4 19.6 17 18', 0.55); linea(f, 'M11 17.8Q10.6 18.6 11.2 19.2', 0.35, C.pielS);
  // Chivera con canas
  f.mancha('M7.4 19.6l.5 .6M8.8 18.4l.4 .6M9.6 20.4l.5 .5', C.cafe, cj); linea(f, 'M6.8 18.8l.4 .7M8.2 20l.4 .7M9.6 19l.4 .7M10 21l.5 .5', 0.35, C.cafe);
  f.forma('M12.4 20.4Q15 21.2 17.6 19.4L18.4 21.4L17.2 21.4L17.4 23.6L15.8 22.8L15 24L13.8 22.8L12.2 23Z', C.plata, { cab: true, w: 0.45 });
  // Pelo que cae sobre la sien
  f.forma('M3 15.2C1.6 10 3 4.4 7.6 3Q12.4 1.6 15.2 4.4L12.6 4.8L13.2 6.6L10.4 6L9.8 8.6L7.8 7.8L7 10.6L5.4 10.2L4.8 13.4Z', C.negro, { cab: true, w: 0.4 });
  linea(f, 'M4 8Q5.6 4.6 9 3.4M1 8.6L-2 7.4M1.6 4.4L-.6 .6M8 .4L6 -2.6M12.6 .2L13.6 -2.4', 0.45, C.negroL);
  f.forma('M3.8 13.4C2 12.6 1.2 14 1.6 15.6C2 17 3.2 17.4 4.4 16.8Z', C.piel, { cab: true, w: 0.45 });
  return f;
}

/* ───────── The Engine · 4 ───────── */
export function engine() {
  const f = figura();
  piernas(f, 36, 46, C.carbon, C.carbonS, [10.4, 16.4], [17.5, 23.6]);
  f.linea('M11.4 41.6Q13.4 42.4 15.2 41.4M18.6 41.6Q20.6 42.4 22.4 41.4', 0.4, C.carbonS);
  zapatos(f, 44.6, { alto: 6.2, color: C.cafe, suela: C.negro, gorda: true, cordon: C.arena });
  // Torso ancho: polera y chaleco de mezclilla sin mangas
  f.forma('M7.6 24.4Q10 22.8 17 22.8Q24 22.8 26.4 24.4L25 37H9Z', C.crema);
  f.forma('M7.6 24.4Q9.6 23 13.8 22.9L15.6 28L15 37H9L7.8 30Z', C.azul); f.forma('M26.4 24.4Q24.4 23 20.2 22.9L18.6 28L19.2 37H25L26.2 30Z', C.azul);
  f.mancha('M24.2 23.5L26.2 24.5L26 30L24.9 36.8H23Z', C.azulS);
  f.forma('M13.8 22.9L11.2 23.4L12.4 27L15.4 27.6Z', C.azul, { w: 0.4, sil: false }); f.forma('M20.2 22.9L22.8 23.4L21.6 27L18.6 27.6Z', C.azul, { w: 0.4, sil: false });
  // Cinturón con herramientas y el 4 en la hebilla
  f.forma(rr(8.6, 36, 16.8, 2.2, 0.4), C.cuero, { w: 0.45 });
  f.forma(rr(7.4, 37, 3.8, 4.4, 0.7), C.arenaS); f.forma(rr(22.8, 37, 3.8, 4.4, 0.7), C.arenaS);
  f.linea('M8.4 36.8V34.6M9.8 36.8V35', 0.7, C.gris, { sil: true }); f.linea('M24 36.8V34.6', 0.7, C.ladrillo, { sil: true }); f.linea('M25.4 36.8V35', 0.7, C.gris, { sil: true });
  f.linea('M7.8 38.4H10.8M23.2 38.4H26.2', 0.35, C.cueroS);
  f.forma(rr(14.9, 35.2, 4.2, 3.8, 0.6), C.gris, { w: 0.45, sil: false }); numero(f, 4, 15.8, 35.6, 2.9, T);
  // Brazos cruzados
  f.forma('M7.8 24.3Q5.2 25 5.2 28.6L6 31.2L10 30.6L10.2 25.6Z', C.crema); f.forma('M26.2 24.3Q28.8 25 28.8 28.6L28 31.2L24 30.6L23.8 25.6Z', C.crema); f.mancha('M27.2 25Q28.6 26.2 28.6 28.6L27.9 31L26.2 30.8Z', C.cremaS);
  f.tubo('M7.4 30.6Q8 33.6 11 33.4L20.6 30.8', C.piel, 3); f.tubo('M26.6 30.6Q26 34 23 33.6L13.4 30.6', C.piel, 3);
  f.linea('M24.6 34.6Q26.6 34 27.2 31.6', 0.5, C.pielS); f.forma(rr(14.4, 29, 2, 3.8, 0.5), C.cafeS, { w: 0.4, sil: false });
  f.forma('M9.8 28.4Q11.4 27.4 13.6 28.8L14.2 31.6Q11.4 31.8 9.6 30.6Q9 29.4 9.8 28.4Z', C.piel, { w: 0.45 }); f.linea('M10.2 29.4L12.2 29.8M10.2 30.4L12.4 30.8', 0.3, C.pielS);
  // Cuello grueso y cabeza de mandíbula cuadrada
  f.forma('M12.6 20H21.6L22 24.2Q17 26.4 12.2 24.2Z', C.piel); f.mancha('M13 22.6Q17 25 21.6 22.6L21.8 24Q17 26 12.6 24Z', C.pielS);
  f.forma('M18.2 13.2C19.9 12.4 20.5 14 20.1 15.4C19.7 16.8 18.7 17.4 17.7 16.8Z', C.piel, cj);
  cara(f, { piel: C.piel, sombra: C.pielS, ojos: null, boca: null, nariz: false, caraD: 'M2.7 8.6C3 5.4 17.4 5.4 17.8 8.6L18 18.4Q17.6 22.6 13.6 23.4H7.2Q3 22.6 2.6 18.4Z', sombraD: 'M16.8 9L17.8 9.4L18 18.4Q17.6 22 15.6 22.8Q16.8 20.4 16.8 16Z' });
  // Barba tupida y corta
  f.forma('M2.7 13.6L4.2 15.2Q5.4 17.4 7.4 17.2Q10.3 16 13.2 17.2Q15.2 17.4 16.4 15.2L18 13.6L18.1 18.8Q17.8 23 14 24.2Q10.4 25 6.8 24.2Q2.9 23 2.6 18.8Z', C.cuero, { cab: true, w: 0.5 });
  f.mancha('M17.9 14L18 18.8Q17.7 22.8 14 24Q16.6 20.6 16.5 15.4Z', C.cueroS, cj);
  linea(f, 'M5 19.4l.4 1M7 21.4l.3 1M10.2 22.4v1M13.4 21.4l-.3 1M15.4 19.4l-.4 1', 0.4, C.cueroS);
  linea(f, 'M7.8 19.6Q10.4 18.8 12.8 19.7', 0.6);
  // Ojos con sueño detrás de los lentes naranjos
  ojo(f, 7.2, 12.8, { cae: 0.62, parpado: C.pielS, mira: 0.1, k: 0.95 }); ojo(f, 13.6, 12.8, { cae: 0.62, parpado: C.pielS, mira: -0.1, k: 0.95 });
  f.mancha('M2.4 10.4H18.2V13.6Q18 15.6 15.6 15.6H12.6Q11.2 15.6 10.4 14Q9.6 15.6 8.2 15.6H5Q2.6 15.6 2.4 13.6Z', C.naranjo, { cab: true, op: 0.62 });
  f.linea('M2.2 10.3H18.4V13.6Q18.2 15.7 15.6 15.7H12.6Q11.2 15.7 10.4 14.1Q9.6 15.7 8.2 15.7H5Q2.4 15.7 2.2 13.6Z', 0.55, T, cj); linea(f, 'M3.6 12L5 11M15 14.6L16.8 12.6', 0.45, '#FFD9A8');
  f.forma('M9.6 13.4Q9.2 15.6 8.9 16.4Q10.4 17.4 11.9 16.4Q11.6 15.6 11.2 13.4', C.piel, { cab: true, w: 0.4, sil: false });
  f.mancha('M4.6 9.4Q7 8.2 9.6 9.4L9.4 10.2Q7 9.4 4.8 10.2ZM11.2 9.4Q13.8 8.2 16.2 9.4L16 10.2Q13.8 9.4 11.4 10.2Z', T, cj);
  // Costados rapados y el jopo
  f.forma('M2.7 12.4C1.6 7.4 3 4.4 5 3.6L15.8 3.6C18 4.4 19 7.6 17.9 12.4L16.6 9.6Q15.8 7.2 14.6 6.6H6Q4.8 7.2 4 9.6Z', C.cafe, { cab: true, w: 0.45 });
  f.forma('M4.4 6.8C3 3.4 4.6 .8 7 .4Q7 -1.8 9.8 -2.8Q15.4 -4.2 18.4 -.4Q19.4 2.4 17 4.4Q17.4 6 15.8 7.2Q14 5.4 10.4 5.8Q6.8 6 4.4 6.8Z', C.cafe, cj);
  linea(f, 'M6 4.4Q7.4 .4 12 -.8M8.4 4.4Q10.2 1.2 15 .6M12 4.4Q14 2.6 16.6 2.8', 0.5, C.cueroS);
  return f;
}

/* ───────── Grillo · 5 ───────── */
export function grilla() {
  const f = figura();
  zapatos(f, 46.6, { alto: 4.6, color: C.negroL, punta: C.suela, suela: C.suela, cordon: C.suela });
  f.forma('M12 34H22.4L22 37H12.2Z', C.petroleo); piernas(f, 36, 46.6, C.petroleo, C.petroleoS, [11.6, 16.3], [17.7, 22.4]);
  f.mancha('M12.6 40.4L14.8 39.8L15 41.8L12.8 42.2Z', C.azul); f.forma(rr(11.1, 45.6, 5.5, 1.8, 0.3), C.azul, { w: 0.4 }); f.forma(rr(17.4, 45.6, 5.5, 1.8, 0.3), C.azul, { w: 0.4 });
  // Brazos flacos y polera oliva
  f.tubo('M10 27Q8.4 32 9 37', C.piel, 1.6); f.forma(elipse(9.1, 37.8, 1.25, 1.35), C.piel, { w: 0.4 });
  f.forma('M10.2 25Q12 24 17 24Q22 24 23.8 25L25.4 31.4L22.8 32V36H11.2V32L8.6 31.4Z', C.oliva); f.mancha('M22.4 24.5L23.7 25.1L25.2 31.3L22.8 31.9Z', C.olivaS);
  // Jardinera con un tirante caído y el 5
  f.forma('M12.4 29.4H18L22.4 34.6V37H11.6L12 32Z', C.petroleo, { sil: false }); f.mancha('M20.4 33L22.3 34.7V36.8H20.6Z', C.petroleoS);
  f.forma('M18 29.4L21.6 33.8L20.2 35L17 31.4Z', C.azul, { w: 0.4, sil: false });
  f.forma('M11.6 24.6H13.4L13.8 30.4H12.2Z', C.petroleo, { w: 0.4 }); f.forma(elipse(13, 30.4, 0.7, 0.7), C.oro, { w: 0.3, sil: false });
  numero(f, 5, 14.2, 31.6, 4.4, C.crema);
  // La croquera
  f.tubo('M24 27Q25.8 32 24.8 35.4', C.piel, 1.6); f.forma('M19.6 36L26.2 34.2L27.6 38.8L21 40.6Z', C.crema); f.linea('M20 36.6l-.6 .4M20.4 37.8l-.6 .4M20.8 39l-.6 .4', 0.5); f.linea('M22.4 37.2L25.4 36.4M22.8 38.6L25.4 37.9', 0.3, C.cremaS); f.forma(elipse(24.8, 36, 1.3, 1.2), C.piel, { w: 0.4 });
  // Cuello y la huincha de bufanda
  f.forma('M15 21H19.4V25H15Z', C.piel); f.mancha('M15.2 22H19.2V23.6H15.2Z', C.pielS);
  f.forma('M20.6 24.2L26 22.2L26.6 24.4L21.2 26.4Z', C.crema); f.forma('M20.6 25.4L26.4 26L26 28.2L20.4 27.4Z', C.crema); f.linea('M22.4 23.8L22.8 25M24 23.2L24.4 24.4M22.4 26L22.2 27.2M24 26.2L23.8 27.4', 0.3);
  f.forma('M18.2 26H20.6L20.4 33.6H18Z', C.crema, { w: 0.45, sil: false }); f.linea('M18.4 28H19.3M18.4 29.4H19.3M18.3 30.8H19.2M18.3 32.2H19.2', 0.3);
  f.forma('M11.4 24.4Q11 22.8 13.6 22.8Q17.4 24.6 21 22.8Q23.2 22.8 22.6 25Q21 27.6 17 27.6Q12.4 27.6 11.4 24.4Z', C.crema); f.linea('M13 24.4L12.8 26M15 25V26.8M17.2 25.2V27M19.4 25V26.8M21.2 24.2L21.6 25.6', 0.3); f.linea('M12.4 24.4Q17 26 21.8 24.2', 0.35, C.cremaS);
  // Orejas grandes y cara larga
  f.forma('M4 11.8C1.4 9.8 -.6 11.6 0 14C.6 16.4 2.8 17.4 4.4 16.4Z', C.piel, cj); f.forma('M16.6 11.8C19.2 9.8 21 11.6 20.4 14C19.8 16.4 17.6 17.4 16 16.4Z', C.piel, cj);
  linea(f, 'M2.8 13.2Q1.2 12.6 1.6 14.4M17.8 13.2Q19.4 12.6 19 14.4', 0.4, C.pielS);
  cara(f, { piel: C.piel, sombra: C.pielS, oreja: false, ojos: null, boca: null, nariz: false, caraD: 'M3.8 6C4 2.6 16.6 2.6 16.8 6L16.7 14.6C16.4 18 13.4 23 10.4 23.2C7.4 23 4.4 18 4 14.6Z', sombraD: 'M15.6 5.6L16.7 6L16.6 14.6C16.2 18 13.4 22.8 10.8 23.1C13.6 20 15.4 17 15.5 13.6Z' });
  f.forma('M3.8 11C2.8 6.4 3.4 2.8 5.4 2L6.4 5.4L5 10.4Z', C.plataS, { cab: true, w: 0.4 }); f.forma('M16.8 11C17.8 6.4 17.2 2.8 15.2 2L14.6 5.4L15.8 10.4Z', C.plataS, { cab: true, w: 0.4 });
  f.mancha(elipse(7.3, 12.4, 2.6, 2.6) + elipse(13.3, 12.4, 2.6, 2.6), '#FFFFFF', { cab: true, op: 0.3 });
  ojo(f, 7.3, 12.6, { cae: 0.6, parpado: C.pielS, mira: 0.1 }); ojo(f, 13.3, 12.6, { cae: 0.6, parpado: C.pielS, mira: -0.1 });
  f.linea(elipse(7.3, 12.4, 2.65, 2.65) + elipse(13.3, 12.4, 2.65, 2.65), 0.5, T, cj); linea(f, 'M9.9 12.2Q10.3 11.8 10.7 12.2', 0.5);
  f.mancha('M5 8.8Q6.8 7.4 9.2 7.6L9.2 8.5Q7 8.4 5.4 9.6ZM15.6 8.8Q13.8 7.4 11.4 7.6L11.4 8.5Q13.6 8.4 15.2 9.6Z', T, cj);
  f.forma('M9.8 14.4L9 17Q10.3 18.4 11.6 17L10.9 14.4', C.pielS, { cab: true, w: 0.35, sil: false });
  linea(f, 'M8 20.2Q10.2 18.9 12.4 20.2', 0.55);
  // Lápices como antenas y el pelo petróleo
  f.tubo('M7 1.2L-.4 -3', C.oro, 1.15, { cab: true, cap: 'butt' }); f.tubo('M-.2 -2.9L-1.6 -3.7', C.ladrillo, 1.15, cj);
  f.tubo('M13.4 .8L17.4 -6.4', C.oro, 1.15, { cab: true, cap: 'butt' }); f.tubo('M17.4 -6.4L18 -7.5', C.ladrillo, 1.15, cj);
  f.tubo('M14 1.4L20.4 -1.8', C.oro, 1.15, { cab: true, cap: 'butt' }); f.forma('M20 -2.4L22.4 -2.8L20.8 -1Z', C.arena, { cab: true, w: 0.35 });
  f.forma('M4.4 5.4Q2.4 3.4 3.4 1.2L4.8 1.6Q4.6 -.6 6.6 -1.4L7.2 -.2Q8.4 -2.8 11.4 -3.4L10.8 -1.8Q14 -2.8 16.4 -1L14.8 -.4Q17.6 .6 18 3.4L16.2 2.8Q16.8 4.4 16 5.6Q13.6 3.8 11.4 4.4L10.2 6.6L8.6 4.4Q6.4 4.2 4.4 5.4Z', C.petroleo, cj);
  linea(f, 'M6 3.4Q7.4 .6 11 -.6M9 3.2Q11 1 14.4 1.2', 0.45, C.petroleoS);
  return f;
}

/* ───────── Bucle · 3 ───────── */
export function bucle() {
  const f = figura();
  piernas(f, 36, 46, C.azulS, C.marino, [10.6, 16.4], [17.5, 23.2]); f.linea('M11.6 43Q13.4 44 15.4 43M18.6 43Q20.4 44 22.2 43', 0.4, C.marino);
  zapatos(f, 44.8, { alto: 5.8, color: C.arena, suela: C.cuero, cordon: C.cafe });
  // Camiseta de básquetbol con el 3
  f.forma('M11.4 23.2H22.6L23 37.6H11Z', C.cobalto); f.mancha('M20.6 23.4H22.5L22.8 37.4H21Z', C.cobaltoS);
  f.forma('M13.8 21H20.2L20 24.6Q17 27.2 14 24.6Z', C.moreno, { sil: false });
  f.linea('M13 23.2Q13.6 26.4 17 26.6Q20.4 26.4 21 23.2', 1.1, C.ladrillo); f.linea('M13 23.2Q13.6 26.4 17 26.6Q20.4 26.4 21 23.2', 0.5, C.crema);
  numero(f, 3, 15, 29, 4.8, C.crema, C.ladrillo);
  f.linea('M14 22.8Q14.2 27.4 17 27.8Q19.8 27.4 20 22.8', 0.9, T); f.linea('M14 22.8Q14.2 27.4 17 27.8Q19.8 27.4 20 22.8', 0.5, C.oro);
  // Chaqueta inflada, abierta
  f.forma('M11.8 22.4Q8.4 22.6 7 25.6Q4.8 29 5.4 33.4Q6 37.4 9.4 38.2L12.4 37.6L12 29Z', C.marino); f.forma('M22.2 22.4Q25.6 22.6 27 25.6Q29.2 29 28.6 33.4Q28 37.4 24.6 38.2L21.6 37.6L22 29Z', C.marino);
  f.mancha('M25.8 24Q28.8 28 28.4 33.4Q27.8 37 24.8 38Q27.4 32 25.8 24Z', C.marinoS);
  f.linea('M6.4 27.6Q9 28.8 11.8 27.8M5.6 31.6Q8.6 33 12 32M6 35.2Q9 36.4 12.2 35.6M27.6 27.6Q25 28.8 22.2 27.8M28.4 31.6Q25.4 33 22 32M28 35.2Q25 36.4 21.8 35.6', 0.45, C.marinoS);
  f.linea('M7.6 25.6Q9 23.8 11 23.6', 0.5, C.azulS);
  // La taza
  f.tubo('M27.4 33.4Q26.4 37.4 22 36.4', C.marino, 2.6); f.linea('M17.4 35.4Q16 35.6 16.2 36.8Q16.4 37.8 17.6 37.6', 0.9, T); f.forma(rr(17.2, 34.6, 3.8, 4, 0.6), C.crema); f.mancha(elipse(19.1, 35.2, 1.4, 0.4), C.cafe); f.forma(elipse(21.4, 36.6, 1.3, 1.4), C.moreno, { w: 0.45 });
  // Las rastas, en palmera
  const R = [[1, -3.4, 3], [4, -6.4, 3.4], [8.6, -7.6, 3.4], [13.4, -7.4, 3.2], [17.8, -5.6, 3], [21, -2.4, 2.4], [22.4, 2, 1.8], [22, 6.6, 1.2], [21, 11, .6]];
  for (const [x, y, a] of R) f.tubo(`M11.6 2.4Q${(11.6 + x) / 2} ${(2.4 + y) / 2 - a} ${x} ${y}`, C.marino, 1.8, cj);
  for (const [x, y, a] of R) { const mx = (11.6 + x) / 2, my = (2.4 + y) / 2 - a * 0.55; linea(f, `M${(mx - .5).toFixed(1)} ${(my - .3).toFixed(1)}l1 .5M${((mx + x) / 2 - .5).toFixed(1)} ${((my + y) / 2 - a * .25 - .2).toFixed(1)}l1 .5`, 0.4, C.azulS); }
  f.tubo('M17.4 5Q20 9 19.4 15', C.marino, 1.8, cj); f.tubo('M17 6Q18.4 10 17.8 13', C.marino, 1.8, cj); f.forma(elipse(19.4, 15.8, 0.8, 0.8), C.oro, { cab: true, w: 0.35 });
  cara(f, { piel: C.moreno, sombra: C.morenoS, ojos: null, boca: null, nariz: false, caraD: 'M3.1 8C3.4 4.4 16.6 4.4 16.9 8L17 15.4C16.8 19 13.8 23 10.4 23.2C7 23 3.3 19.4 3.1 15.4Z', sombraD: 'M15.6 7.4L16.8 8.4L17 15.4C16.8 19 14 22.6 11 23.1C14 20.6 15.6 18 15.7 14.6Z' });
  f.forma('M16.8 12.6C18.6 11.8 19.4 13.4 19 15C18.6 16.4 17.6 17 16.6 16.4Z', C.moreno, cj); aro(f, 2.2, 18, 0.95); aro(f, 18.2, 17.6, 0.95);
  ojo(f, 7.4, 13.4, { cae: 0.62, parpado: C.morenoS }); ojo(f, 13.2, 13.4, { cae: 0.62, parpado: C.morenoS });
  f.mancha('M4.8 10.6Q7 9.6 9.4 11L9.2 11.9Q7 10.9 5 11.6ZM15.8 10.4Q13.6 9.6 11.4 11L11.6 11.9Q13.6 10.9 15.6 11.4Z', C.negro, cj);
  f.forma('M9.9 13.4L8.8 16.4Q10.4 17.8 12 16.4L11 13.4', C.morenoS, { cab: true, w: 0.35, sil: false });
  f.mancha('M7.2 18.6Q8.8 17.4 10.4 18Q12 17.4 13.6 18.6L13.2 19Q10.4 18.4 7.6 19Z', C.negro, cj); linea(f, 'M8.2 19.6Q10.4 20.2 12.8 19.4', 0.55, '#3A1D16');
  f.forma('M8.4 21Q10.4 20.4 12.4 21L11.6 23.8Q10.4 24.8 9.2 23.8Z', C.negro, { cab: true, w: 0.35 });
  // Pelo tirante y la cinta
  f.forma('M3 11.6C1.6 6 4.6 1.8 9.6 1.4C14.6 1 18 4.4 17 11L15.8 7.6Q13.8 5.6 10.4 5.8Q6.6 5.8 4.6 7.8Z', C.marino, cj); linea(f, 'M4 7.6Q6.6 3.8 11 2.6M8.6 5.4Q10 3.6 12.2 2.8M14.8 6.2Q14 4 12.6 2.8', 0.45, C.azulS);
  f.tubo('M8.4 1.2Q12 -.4 15.2 1.8', C.cuero, 1.1, { cab: true, sil: false });
  return f;
}

/* ───────── Tamandúa · 6 ───────── */
export function tamandua() {
  const f = figura();
  // La red, a la espalda
  f.tubo('M22.4 34L28.8 17', C.cuero, 0.9); f.forma('M27.4 19Q24.8 11.4 28.6 7.2Q32.4 6 33.4 11Q33.4 16.4 29.6 19Q32.6 23 30.6 28.4Q28 24 27.4 19Z', '#E9EEF0'); f.linea('M27 14L33 10M27.6 18L33.4 13M27.4 9.6L32.8 15M29 7.2L33 12M26.8 12L30.6 18.4M29 21.6L31.6 23M29.6 24.6L31 26M31 20.8L29.2 24', 0.3, C.gris); f.linea('M27.4 19Q24.8 11.4 28.6 7.2Q32.4 6 33.4 11Q33.4 16.4 29.6 19Z', 0.9, C.cuero);
  // Piernas: medias con franjas y bototos
  f.forma(rr(11.6, 41, 4, 6.4, 0.3), C.crema); f.forma(rr(18.5, 41, 4, 6.4, 0.3), C.crema); f.mancha('M11.9 42.2H15.3V43H11.9ZM18.8 42.2H22.2V43H18.8Z', C.ladrillo); f.mancha('M11.9 43.8H15.3V44.6H11.9ZM18.8 43.8H22.2V44.6H18.8Z', C.azul);
  f.forma(rr(11.8, 39.4, 3.6, 2, 0.3), C.piel, { w: 0.4 }); f.forma(rr(18.7, 39.4, 3.6, 2, 0.3), C.piel, { w: 0.4 });
  zapatos(f, 46, { alto: 5, color: C.negro, punta: C.suela, suela: C.suela, cordon: C.suela });
  f.forma('M9.8 34.6H24.2L25 40.4H17.8L17 38.4L16.2 40.4H9Z', C.oliva); f.mancha('M22.6 34.8H24.1L24.8 40.2H22.8Z', C.olivaS);
  // Camiseta larga con el 6 y el chaleco
  f.tubo('M24 25.6Q26.8 28.6 26.6 31.4', C.crema, 3.2, { cap: 'butt' }); f.linea('M25.2 30L28 29.6M25.2 31.2L28.1 30.8', 0.6, C.azul); f.tubo('M26.8 32.2L26.6 34.8', C.piel, 1.5); f.forma(elipse(26.5, 36, 1.4, 1.4), C.negro, { w: 0.4 });
  f.forma('M9.6 24Q12 23 17 23Q22 23 24.4 24L25 36.6Q17 38 9 36.6Z', C.crema); f.forma('M14 22.9L17 26.4L20 22.9L21.4 23.2L17 28.2L12.6 23.2Z', C.azul, { w: 0.35, sil: false });
  numero(f, 6, 14.4, 28.6, 7.4, C.azul, C.ladrillo);
  f.forma('M9.6 24Q11.2 23.2 13.2 23L13.6 34.8H9.4L8.8 27Z', C.negro); f.forma('M24.4 24Q22.8 23.2 20.8 23L20.6 34.8H24.6L25.2 27Z', C.negro);
  f.forma(rr(10, 30, 2.9, 3, 0.3), C.negroL, { w: 0.35, sil: false }); f.forma(rr(21.3, 30, 2.9, 3, 0.3), C.negroL, { w: 0.35, sil: false }); f.linea('M10.2 31H12.6M21.6 31H24M10.4 27.4H12.4', 0.4, C.negro); f.linea('M10.6 26.8H12.4', 0.7, C.arena);
  // El frasco con el bicho
  f.tubo('M10 25.8Q6.6 28.6 6.4 31.2', C.crema, 3, { cap: 'butt' }); f.tubo('M6.2 31.4Q3.6 31.4 3.4 28.4', C.piel, 1.6);
  f.forma(rr(.8, 21, 5.4, 6.6, 1), '#DCE9E6'); f.forma(rr(1, 19.4, 5, 1.9, 0.4), C.cuero); f.forma(elipse(3.6, 24.8, 1.2, 1.7), '#7E2F27', { w: 0.35, sil: false }); f.linea('M3.6 23.4V26.4M2.4 24L1.6 23.4M2.4 25.2H1.5M4.8 24L5.5 23.4M4.8 25.2H5.6M3.2 23.1L2.7 22.2M4 23.1L4.5 22.2', 0.3); f.forma('M2 27Q3.6 26.4 5 27.2L4.6 29.4Q3 29.8 1.9 29Z', C.piel, { w: 0.45 });
  // Melena negra
  f.forma('M10 -.8L8.8 -3.2L11.6 -1.6L13.2 -4L13.8 -1.2L17 -2.4L16 .2C19.4 1.8 20.8 5.6 20.6 10L23 13L20.4 13.4L22.6 17.6L19.6 16.8L19.8 20.8L17 18.8L16 22L3.4 22L2.6 19L-.4 21.4L.2 17.2L-3 18.6L-.8 14L-3.4 13.8L-.6 10.4C-1 4.6 3 -1 10 -.8Z', C.negro, cj);
  cara(f, { piel: C.piel, sombra: C.pielS, oreja: false, ojos: null, boca: null, nariz: false, caraD: 'M3.6 9C3.8 6 16.8 6 17 9L17.1 14.6C16.9 18.2 13.6 22.4 11 22.6C8 22.4 3.8 18.4 3.6 14.6Z', sombraD: 'M15.8 8.6L17 9.4L17.1 14.6C16.9 18.2 14 22 11.6 22.5C14.4 19.8 15.8 17.4 15.8 14Z' });
  ojo(f, 14, 13.6, { cae: 0.3, parpado: C.pielS, k: 1.1 }); f.mancha('M11.8 11.8Q14 10.2 16.8 10.2L16.7 11.1Q14 11.2 12.2 12.7Z', T, cj);
  f.mancha(elipse(15.6, 16.6, 1, 0.6), '#E98F72', { cab: true, op: 0.55 }); linea(f, 'M11.8 15.6Q12.6 16.4 11.8 16.7', 0.4, C.pielS);
  f.forma('M8.6 17.8Q12 19 15.2 16.8Q15 20 11.6 20.4Q9.2 20.4 8.6 17.8Z', BLANCO, { cab: true, w: 0.45, sil: false });
  // Chasquilla: el mechón azul le tapa un ojo
  f.forma('M2.6 20C.8 13 2 7 5.6 5.6H17.6L18.4 13L16.6 9.6L14.6 8.4L12.4 10.6L11 8.6Q10.6 14.4 6 18.8L5.4 15.6Q4.6 18.6 2.6 20Z', C.negro, { cab: true, w: 0.4 });
  f.forma('M4 6.4H11.2Q11 14 5.8 19Q6 15.4 4.6 13.6Q3.6 10 4 6.4Z', C.cobalto, { cab: true, w: 0.45, sil: false }); linea(f, 'M6 7.6Q6.4 11.6 6.8 15.4M8.6 7.6Q8.8 10.4 8 13.4', 0.4, C.cobaltoS);
  // Linterna
  f.forma('M.4 5.4Q10 2.6 19.8 5.2L20 7.6Q10 5.2 .2 7.8Z', C.negroL, { cab: true, w: 0.45 }); f.forma(elipse(8.4, 4.4, 2.9, 2.9), C.gris, { cab: true, w: 0.5 }); f.forma(elipse(8.4, 4.4, 1.9, 1.9), '#FFF6DC', { cab: true, w: 0.35, sil: false }); linea(f, 'M7.3 4Q7.5 3.2 8.4 3.1', 0.45, BLANCO);
  linea(f, 'M3 2.6Q6 .4 9 .6M13 .6Q16 1.4 17.6 3.6', 0.45, C.negroL);
  return f;
}

/* ───────── Aby · PRENSA ───────── */
export function aby() {
  const f = figura();
  // Melena larga, por detrás
  f.forma('M10 -1C3.6 -1.2 .4 3.6 .6 9.4Q.8 14 -1 17Q-3.2 20 -2.4 23.4Q-3.6 25.6 -4.4 26.4Q-1.6 27.4 .6 25.6L20 25.6Q22 27.4 24.8 26.4Q24 25.4 23 23.4Q23.8 20 21.4 17Q19.6 14 19.8 9.4C20 3.6 16.4 -1 10 -1Z', C.mielS, cj);
  piernas(f, 36, 46.6, C.arena, C.arenaS, [10.4, 16.4], [17.5, 23.6]);
  f.forma(rr(8.8, 39, 3.2, 4.2, 0.4), C.arena, { w: 0.45 }); f.forma(rr(22, 39, 3.2, 4.2, 0.4), C.arenaS, { w: 0.45 }); f.linea('M9 40.4H11.8M22.2 40.4H25', 0.4, C.arenaS);
  zapatos(f, 46.8, { alto: 4.2, color: C.suela, suela: C.cremaS });
  f.forma(rr(10.2, 35, 13.6, 2, 0.4), C.cafe, { w: 0.4 }); f.forma(rr(15.8, 34.9, 2.4, 2.2, 0.3), C.oro, { w: 0.35, sil: false });
  // Bomber con parches
  f.forma('M9.4 24Q12 23 17 23Q22 23 24.6 24L25.6 33.8Q17 35.8 8.4 33.8Z', C.marino); f.mancha('M22.8 23.5L24.5 24.1L25.4 33.7L23.4 34.2Z', C.marinoS);
  f.forma('M14.2 23H19.8L19 35H15Z', C.negro, { w: 0.4, sil: false }); f.linea('M14.2 23.4L15 34.8M19.8 23.4L19 34.8', 0.5, C.gris);
  f.forma('M13.6 21.6Q11 22 10.8 24.6L14.6 26.4L15.4 23.6Z', C.marino, { w: 0.45 }); f.forma('M20.4 21.6Q23 22 23.2 24.6L19.4 26.4L18.6 23.6Z', C.marino, { w: 0.45 });
  f.linea('M8.6 33Q17 35 25.4 33', 0.45, C.marinoS); f.mancha(rr(10.8, 27.2, 2.8, 1.3, 0.2), C.ladrillo); f.forma(elipse(12.2, 30.2, 1.1, 1.1), C.oro, { w: 0.3, sil: false }); f.forma(elipse(21.8, 28.4, 1.2, 1.5), C.azul, { w: 0.3, sil: false });
  f.linea('M15.8 24.4L17 28.6L18.2 24.4', 0.35, C.gris); f.forma(rr(15.5, 28.6, 3, 4, 0.4), C.crema, { w: 0.4, sil: false }); f.mancha('M15.8 29H18.2V30H15.8Z', C.ladrillo);
  // Mano en la cadera y el celular en su soporte
  f.tubo('M9.8 25.6Q5 29.4 9.4 34.4', C.marino, 2.8); f.forma(elipse(10, 35, 1.2, 1.1), C.piel, { w: 0.4 }); f.forma('M6.2 27.4L8 26.4L9 28.4L8 30L6.2 29.4Z', C.azul, { w: 0.35, sil: false });
  f.tubo('M24.4 25.6Q28.6 29.6 30 25.6', C.marino, 2.8); f.tubo('M30.8 24.8L32.6 14.4', C.negroL, 0.9); f.forma(rr(30, 7.4, 6.4, 7.4, 0.7), C.negro); f.mancha(rr(30.7, 8.2, 5, 5.8, 0.3), C.azul); f.mancha(elipse(35, 9.2, 0.5, 0.5), BLANCO); f.forma(elipse(30.8, 23.6, 1.45, 1.4), C.piel, { w: 0.45 });
  cara(f, { piel: C.piel, sombra: C.pielS, oreja: false, ojos: null, boca: null, nariz: false, rubor: '#E98F72', caraD: 'M3.4 9C3.6 5.4 16.6 5.4 16.8 9L16.9 14.6C16.7 18.2 13.4 22.4 10.8 22.6C7.8 22.4 3.6 18.4 3.4 14.6Z', sombraD: 'M15.8 8.6L16.8 9.4L16.9 14.6C16.7 18.2 13.8 22 11.4 22.5C14.2 19.8 15.7 17.4 15.7 14Z' });
  for (const [x, l] of [[7.6, -1], [13.2, 1]]) { ojo(f, x, 13.6, { cae: 0.22, parpado: C.pielS, iris: '#4E7257', k: 1.05 }); linea(f, `M${x + l * 1.5} 13.1l${l * 0.8} -.6`, 0.45); }
  f.mancha('M5 11.2Q7 9.6 9.6 10.6L9.4 11.2Q7 10.6 5.3 11.8ZM15.8 11.2Q14 9.6 11.6 10.6L11.8 11.2Q14 10.6 15.5 11.8Z', C.cafe, cj); linea(f, 'M10.8 15.8Q11.4 16.6 10.6 16.8', 0.4, C.pielS);
  f.mancha('M8 18.4Q9.6 17.7 10.6 18.1Q11.6 17.7 13.4 18.2Q12.4 20.2 10.6 20.2Q9 20.2 8 18.4Z', C.labio, cj); linea(f, 'M7.8 18.3Q10.6 19.3 13.6 18.1', 0.32);
  // Ondas por delante, partidas al medio
  f.forma('M10.6 5.4Q5.6 7.4 4.6 11.4Q4 16.6 2.2 18.6Q.8 21.4 1.4 24.4Q-1.6 23.6 -1.4 20Q-.2 17 .6 14.6C-.4 6 2.6 -.4 10 -.8C17.4 -.8 20.6 6 19.8 14.6Q20.6 17 21.8 20Q22 23.6 19 24.4Q19.6 21.4 18.2 18.6Q16.6 16.6 16 11.4Q15 7.4 10.6 5.4Z', C.miel, cj);
  f.mancha('M16.6 2C19.6 5 20 10 19.6 14.6Q20.6 17 21.6 20Q21.7 22.8 19.6 23.8Q20.4 20.6 18.8 17.6Q17.2 9.6 16.6 2Z', C.mielS, cj); linea(f, 'M3 8Q4.4 3.6 9.6 2M2.2 14Q3 9.4 5.6 6.6M12.8 2.4Q16 4.2 17 8', 0.5, C.mielL);
  aro(f, 3.7, 18.2, 1.15); aro(f, 16.7, 18.2, 1.15);
  return f;
}

/* ───────── Atlas · 360° (flota) ───────── */
export function atlas() {
  const f = figura(), cx = 19, cy = 12.4, R = 9.6;
  const pto = (a, [rx, ry, g]) => { const x = rx * Math.cos(a), y = ry * Math.sin(a), c = Math.cos(g), s = Math.sin(g); return [cx + x * c - y * s, cy + 1.4 + x * s + y * c]; };
  const arco = (o, a0, a1) => { let d = ''; for (let i = 0; i <= 22; i++) { const [x, y] = pto(a0 + (a1 - a0) * i / 22, o); d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); } return d; };
  const A = [17.4, 4.6, -0.22], B = [14.6, 4.8, 0.36];
  f.tubo(arco(B, Math.PI, Math.PI * 2), C.cremaS, 0.75, { borde: 0.4 }); f.tubo(arco(A, Math.PI, Math.PI * 2), C.cremaS, 0.8, { borde: 0.4 });
  f.forma(elipse(cx, cy, R, R), C.petroleo); f.mancha(`M${cx + 6} ${cy - 7}A${R - .3} ${R - .3} 0 0 1 ${cx - 5} ${cy + 7.9}A11 11 0 0 0 ${cx + 6} ${cy - 7}Z`, C.petroleoS);
  // Los rayos de adentro
  const ray = 'M19 16L15.6 14.8L13.4 15.4L10.4 14.2M19 16L16.2 18.2L13.2 18.4M19 16L17.8 19.4L18.4 21.6M19 16L20.8 19L20.4 21.2M19 16L22.4 17.6L24.6 17M19 16L22 14.4L25 14.8L27.4 13.6M19 16L17.4 13M19 16L20.6 13';
  f.linea(ray, 0.55, C.crema); f.mancha(elipse(19, 16, 1.5, 1.5), C.crema); f.linea('M26.4 14.6Q26.2 17 24.8 18.8', 0.7, C.azulL);
  // Casco y visor con la cara de sueño
  f.forma(`M${cx - R - .5} 11.4C9 -1.4 29 -1.4 ${cx + R + .5} 11.4Q19 14 ${cx - R - .5} 11.4Z`, C.marino); f.mancha('M12.2 6.8Q14.8 3.6 18.4 3.3Q15.4 5 14.2 7.2Z', C.azulL); f.linea('M9.6 8.4Q19 4.8 28.4 8.4', 0.45);
  for (const x of [15.2, 22.4]) { f.forma(elipse(x, 9.4, 2.1, 2.1), C.crema, { w: 0.4, sil: false }); f.raw(`<g class="pj-ojo"><path d="${elipse(x, 9.4, 1.6, 1.6)}" fill="${C.azulL}"/><path d="${elipse(x, 9.9, 0.55, 0.6)}" fill="${T}"/><path d="M${x - 1.6} 9.4A1.6 1.6 0 0 1 ${x + 1.6} 9.4Z" fill="${C.marinoS}"/><path d="M${x - 1.7} 9.4H${x + 1.7}" stroke="${T}" stroke-width=".4"/></g>`); }
  f.mancha(elipse(10.9, 10.2, .5, .5) + elipse(27.1, 10.2, .5, .5), C.crema);
  // Los dos anillos, por delante
  f.tubo(arco(B, 0, Math.PI), C.crema, 0.85, { borde: 0.4 }); f.tubo(arco(A, 0, Math.PI), C.crema, 1, { borde: 0.4 });
  for (const a of [0, Math.PI]) { const [x, y] = pto(a, A); f.forma(elipse(x, y, 1.6, 1.6), C.azul, { w: 0.45 }); f.mancha(elipse(x - .5, y - .5, .4, .4), C.azulL); }
  // La etiqueta
  f.linea('M18.6 17.8V21', 0.8, C.ladrillo); f.forma('M14.4 21L23 19.8L23.7 24.2L15.1 25.4Z', C.crema, { w: 0.45 });
  f.raw(`<g class="pj-num"><g transform="rotate(-8 19 22.6)" fill="none" stroke="${C.marino}" stroke-linejoin="round"><g transform="translate(15.6 21.2) scale(.45)"><path d="${NUM[3]}" stroke-width="1.3"/></g><g transform="translate(17.8 21.2) scale(.45)"><path d="${NUM[6]}" stroke-width="1.3"/></g><g transform="translate(20 21.2) scale(.45)"><path d="${NUM[0]}" stroke-width="1.3"/></g><path d="${elipse(22.4, 21.5, .35, .35)}" stroke-width=".35"/></g></g>`);
  return f;
}

/* ───────── Plotty · 0 (flota) ───────── */
export function plotty() {
  const f = figura();
  // Antena con su bola azul
  f.linea('M18 4.6L16.4 1.6L20.6 -.6L21.4 -3.6', 1.5, T, { sil: true }); f.linea('M18 4.6L16.4 1.6L20.6 -.6L21.4 -3.6', 0.7, C.gris); f.forma(elipse(21.6, -4.6, 1.7, 1.7), C.cobalto); f.mancha(elipse(21, -5.2, .5, .45), C.azulL);
  // Brazos con hélice y manos sueltas
  for (const [x, l] of [[7.2, -1], [27.4, 1]]) {
    const y = l < 0 ? 26.4 : 23.8; f.tubo(`M17 24.6L${x} ${y}`, C.crema, 1.1);
    f.forma(`M${x} ${y}Q${x - 3} ${y - 5} ${x + .6} ${y - 5.6}Q${x + 2.4} ${y - 3} ${x} ${y}ZM${x} ${y}Q${x + 3} ${y + 5} ${x - .6} ${y + 5.6}Q${x - 2.4} ${y + 3} ${x} ${y}Z`, C.cobalto); f.forma(elipse(x, y, .9, .9), C.crema, { w: 0.4 });
  }
  f.forma('M2.2 20.6Q.2 20 .6 18.4L1.4 15.8L2.6 17.6L3 13.8Q4 13 4.4 14L4.6 17L5.8 14.4Q7 14 6.8 15.4L6.2 18.4Q7.4 17.6 7.8 18.6Q6.8 21 5 21.8Q3.2 21.8 2.2 20.6Z', C.suela);
  f.forma('M28.4 29.4Q30.4 28.2 31.8 29.8Q33.2 32 32.4 34.4Q31.4 35 31.2 33.6Q30.8 35.4 29.8 34.8Q29.2 34 29.4 32.8Q28.4 33.6 28 32.6Q27.6 30.6 28.4 29.4Z', C.suela);
  // Cuerpo con el 0
  f.forma('M13.2 22.4Q17.2 20.4 21.4 22.4Q23.6 27.4 21 31.6Q19.6 34 17.4 34.6Q15 34 13.6 31.6Q11 27.4 13.2 22.4Z', C.crema); f.mancha('M20.8 22.2Q23.4 27.4 20.8 31.6Q19.6 33.8 17.6 34.4Q21 29.4 20.8 22.2Z', C.cremaS); f.forma('M14.4 32.6Q17.4 34 20.2 32.6Q19 34.8 17.3 35.6Q15.6 34.8 14.4 32.6Z', C.marino, { w: 0.4 });
  numero(f, 0, 16, 24.4, 5, C.marino);
  // La cabeza de televisor, ladeada
  const g = (s) => `<g transform="rotate(-13 17 12)">${s}</g>`;
  f.forma('M4.9 9.6Q4.9 6.9 7.6 6L22 2.5Q25.2 1.9 26.4 4.6L29.1 13.2Q29.7 16.2 26.9 17.2L11.6 21.3Q8.6 21.9 7.4 19Z', C.crema); f.mancha('M26 4.4L28.9 13.2Q29.5 16 26.8 17L11.6 21.1Q9.6 21.5 8.4 20.4Q24 18.4 26 4.4Z', C.cremaS);
  f.forma('M10.6 8.6L22.4 5.6Q24.2 5.3 24.8 7L26.6 12.8Q27 14.6 25.2 15.1L13.2 18.2Q11.4 18.6 10.8 16.9L9.2 10.9Q8.8 9.2 10.6 8.6Z', C.marino, { w: 0.5, sil: false });
  f.raw(g(`<g class="pj-ojo"><path d="M11.8 12Q13.2 9.8 14.6 12M20 12Q21.4 9.8 22.8 12" fill="none" stroke="${C.azulL}" stroke-width="1" stroke-linecap="round"/></g><path d="M14.4 14.4Q17.3 16.6 20.2 14.4" fill="none" stroke="${C.azulL}" stroke-width=".9" stroke-linecap="round"/>`));
  return f;
}

export const ELENCO_2027 = { lupe, architect, engine, grilla, bucle, tamandua, aby, atlas, plotty };
