#!/usr/bin/env node
// Genera los dibujos de la oficina a partir de sus fuentes (sin dependencias: Node 22+):
//   oficina/elenco.js         el elenco cabezón que vive en la escena (window.Elenco)
//   oficina/ilustraciones.js  las ilustraciones de las fichas y del kit (window.Ilustraciones)
//   oficina/barrio.js         la oficina cerrada y su calle: locales con su techo, plaza, pasaje, El Archivo y las piezas
//                             de las calles por rubro, que escena.js arma a partir de datos.js (window.Barrio)
//   oficina/locales.js        cada local por dentro, como se ve al abrirlo en la calle: los de la calle principal y el
//                             de un caso según su plantilla o su estado, con su gente y quien camina (window.Locales);
//                             se carga al abrir el primer local
//   oficina/salas.js          la sala grande de cada empresa, con su gente, quienes caminan y un punto por módulo
//                             (window.Salas); se carga al entrar a una sala, después de locales.js. Una sala propia
//                             (la de Nu Home) no lleva puntos: trae sus lugares, sus zonas y dónde está su gente
//   oficina/<sala>/index.html la página para compartir cada sala (biplot.cl/oficina/haru): trae su vista previa
//                             (kit/png/sala-<sala>-og.png) y lleva a la oficina, directo a esa sala (#haru)
//
// Uso, desde la raíz del repo:  node oficina/_herramientas/dibujos/generar.mjs
//
// Fuentes: cabezones/ (personajes de oficina), cabezones/elenco2027.mjs y fichas-2027.json (el elenco de 2027), banda/ (los de antes;
// ilustracion/ guarda el vestuario de gala de Aby) y barrio/ (la calle, sus
// locales, las plantillas por rubro, la gente del barrio y las salas grandes).
// Las medidas de cada cabezón (caja, centro y pies) están en cabezones/medidas.json.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { VECTOR } from './cabezones/todos.mjs';
import { callePrincipal, piezas, adentro, G, HQ, PRINCIPAL, CAMINANTES, DE_PASO } from './barrio/barrio.mjs';
import { PASO } from './barrio/maqueta.mjs';
import { SALAS_GRANDES } from './barrio/salas-grandes.mjs';
import { SALAS_PROPIAS } from './barrio/salas-propias/index.mjs';
// Las salas de cada empresa y la de El Archivo (el museo de BiPlot): todas son salas propias (sin números); la de Nu Home
// está en salas-grandes.mjs
const SALAS = { ...SALAS_PROPIAS, ...SALAS_GRANDES };
import { VISITANTES } from './barrio/visitantes.mjs';
import { DEFS_ENTORNO } from './barrio/entorno.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const oficina = path.resolve(aqui, '..', '..');
const MED = JSON.parse(readFileSync(path.join(aqui, 'cabezones', 'medidas.json'), 'utf8'));
const CABECERA = (que) => `/*\n * Oficina BiPlot · ${que}\n * Generado por _herramientas/dibujos/generar.mjs desde sus fuentes. No se edita a mano.\n */\n`;

// Números con un decimal: los dibujos pesan la mitad y no se nota a ninguna escala de la oficina.
const redondear = (svg) => svg.replace(/-?\d+\.\d{2,}/g, (m) => String(Math.round(parseFloat(m) * 10) / 10));
const prefijar = (svg, p) => svg.replace(/id="([^"]+)"/g, `id="${p}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}-$1)`).replace(/href="#([^"]+)"/g, `href="#${p}-$1"`);
const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';

/* ───────── Elenco cabezón ───────── */
// En la escena, 1 unidad de personaje = 4 unidades de dibujo: pies en (0, 0) y entre 200 y 260 de alto,
// igual que el elenco anterior (la escena lo usa a 0,34 y la credencial a ~0,45).
const ESCALA = 4;
// El elenco de la oficina: siete integrantes y dos mascotas (desde el reboot; los dibujos de quienes salieron quedan en
// cabezones/ y banda/, fuera de esta lista)
const IDS = ['lupe', 'architect', 'engine', 'grilla', 'bucle', 'tamandua', 'aby', 'atlas', 'plotty'];
const MASCOTAS = ['atlas', 'plotty'];
const sprite = {}, alto = {}, ancho = {};
for (const id of IDS) {
  const m = MED[id];
  const partes = VECTOR[id]().svg({ partes: true });
  sprite[id] = { t: `${-m.cx} ${-m.pie}`, s: redondear(partes.sil), c: redondear(partes.color) };
  alto[id] = Math.round(m.alto * ESCALA);
  ancho[id] = Math.round(m.ancho * ESCALA);
}
const elenco = CABECERA('elenco') + `/*
 * Cada integrante en vector, cabezón y con el mismo trazo de la oficina. Coordenadas locales: pies en (0, 0).
 * Elenco.svg(id)           → <g> del personaje (con clases para animar en oficina.css)
 * Elenco.defs()            → <defs> compartidos (una vez por documento)
 * Elenco.placaTarjeta(p)   → credencial grande para fichas y paneles
 * Elenco.flota[id]         → altura a la que flotan las mascotas, en baldosas
 */
(function () {
  'use strict';

  var C = {
    niebla: '#F2F4F7', blanco: '#FFFFFF', grafito: '#1C1C1E',
    a900: '#091D33', a800: '#0E2A47', a700: '#17446F', a600: '#35679A', a500: '#5B6B7F',
    a400: '#6B7A8C', a300: '#B9C8D8', a200: '#C4D2E0', a150: '#D5E2EE', a50: '#EDF1F5',
    cian: '#17C3B2', c700: '#0A8A7E', c600: '#168A86', c300: '#7FD8CF', vidrio: '#DDF4F1', naranjo: '#F5883A'
  };
  var ESCALA = ${ESCALA};
  var SPRITE = ${JSON.stringify(sprite)};
  var ALTO = ${JSON.stringify(alto)};
  var ANCHO = ${JSON.stringify(ancho)};
  var MASCOTAS = ${JSON.stringify(MASCOTAS)};

  function defs() {
    return '<defs><radialGradient id="pj-halo"><stop offset="0" stop-color="' + C.cian + '" stop-opacity=".55"/><stop offset="1" stop-color="' + C.cian + '" stop-opacity="0"/></radialGradient></defs>';
  }

  // El cuerpo respira desde los pies; las mascotas flotan.
  function svg(id) {
    if (!SPRITE[id]) return '';
    var clase = MASCOTAS.indexOf(id) > -1 ? 'pj-flota' : 'pj-cuerpo';
    var S = SPRITE[id];
    return '<g class="pj pj-' + id + '"><g class="' + clase + '"><g transform="scale(' + ESCALA + ') translate(' + S.t + ')">' +
      S.s + '<g transform="translate(.28 .36)">' + S.s + '</g>' + S.c + '</g></g></g>';
  }

  // Credencial grande (placa) para paneles y fichas: 300 × 190.
  function placaTarjeta(p, retrato, op) {
    var masc = MASCOTAS.indexOf(p.id) > -1, alto = ALTO[p.id] || 220, ancho = ANCHO[p.id] || 110;
    var k = Math.min(masc ? 0.9 : 0.46, (masc ? 96 : 104) / alto, 84 / ancho);
    var arriba = { aby: 'PRENSA', atlas: 'MASCOTA', plotty: 'MASCOTA' }[p.id] || 'EQUIPO';
    var nombre = p.nombre, largo = nombre.length > 9;
    return '<g class="placa-grande">' +
      '<rect x="0" y="0" width="300" height="190" rx="16" fill="#F6F8FB"/>' +
      '<path d="M0 44 V16 a16 16 0 0 1 16 -16 H284 a16 16 0 0 1 16 16 V44 Z" fill="#182A66"/>' +
      // La marca v2 «El Medidor»: el logotipo en blanco con su cuarto de dona rojo (assets/marca, como la portada)
      '<g transform="translate(16 31) scale(.134)">' + LOGO + '</g>' +
      '<text x="284" y="29" text-anchor="end" font-family="DM Mono, monospace" font-weight="500" font-size="11" letter-spacing="3" fill="#9DC3FF">' + arriba + '</text>' +
      '<rect x="16" y="58" width="92" height="116" rx="10" fill="#182A66"/>' +
      (retrato ? '<g transform="translate(62 ' + (masc ? 160 : 170) + ') scale(' + k + ')">' + svg(p.id) + '</g>' : '') +
      '<text x="124" y="92" font-family="DM Sans, sans-serif" font-weight="700" font-size="' + (largo ? 20 : 30) + '" fill="#182A66" letter-spacing="-.6">' + nombre + '</text>' +
      '<text x="124" y="118" font-family="DM Sans, sans-serif" font-weight="500" font-size="' + (p.rol.length > 26 ? 11 : p.rol.length > 18 ? 12.5 : 15) + '" fill="#56618A">' + p.rol + '</text>' +
      '<rect x="124" y="136" width="' + (p.placa.length > 3 ? 84 : 58) + '" height="30" rx="15" fill="#182A66"/>' +
      '<text x="' + (p.placa.length > 3 ? 166 : 153) + '" y="156.5" text-anchor="middle" font-family="DM Mono, monospace" font-weight="500" font-size="' + (p.placa.length > 3 ? 14 : 16) + '" fill="#FFFFFF">' + p.placa + '</text>' +
      (p.placa.length > 3 ? '' : '<path d="M196 160 L214 146 L232 150 L252 134 L270 138" stroke="#2F5FD0" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="270" cy="138" r="3.6" fill="#E23A2E"/>') +
      '</g>';
  }

  // Isotipo oficial de la marca v2 (assets/marca/favicon.svg), en una caja de 100 × 100 como el anterior.
  var ISO = '<g transform="translate(0 100) scale(.5)">' +
    '<path d="M44 0L156 0C180.3 0 200 -19.7 200 -44L200 -156C200 -180.3 180.3 -200 156 -200L44 -200C19.7 -200 0 -180.3 0 -156L0 -44C0 -19.7 19.7 0 44 0Z" fill="#182A66"/>' +
    '<path d="M45.97 -21.55L72.38 -21.55L72.38 -180L45.97 -180L45.97 -21.55ZM91.39 -128.02C64.05 -123.44 44.52 -99.04 46.05 -71.36C47.58 -43.68 69.69 -21.58 97.37 -20.04C125.05 -18.51 149.45 -38.04 154.03 -65.38L126.05 -65.38C121.86 -53.4 109.94 -45.91 97.33 -47.33C84.72 -48.75 74.76 -58.71 73.34 -71.32C71.92 -83.93 79.41 -95.85 91.39 -100.04Z" fill="#F6F8FB"/>' +
    '<path d="M154.03 -83.34C150.2 -106.24 132.25 -124.19 109.35 -128.02L109.35 -100.04C117.17 -97.31 123.32 -91.16 126.05 -83.34Z" fill="#E23A2E"/></g>';
  // Logotipo v2 (la «b» y la dona de la portada) en blanco, para fondos de tinta: 478 × 149, con la base en y = 0.
  var LOGO = '<path d="M15.86 0L36.6 0L36.6 -148L15.86 -148L15.86 0ZM0 0L62.86 0L62.86 -21.36L0 -21.36L0 0ZM15.86 -65.64L62.86 -65.64L62.86 -87L15.86 -87L15.86 -65.64ZM0 -126.64L58.86 -126.64L58.86 -148L0 -148L0 -126.64ZM62.86 0C86.88 0 106.36 -19.48 106.36 -43.5C106.36 -67.52 86.88 -87 62.86 -87L62.86 -65.64C75.09 -65.64 85 -55.73 85 -43.5C85 -31.27 75.09 -21.36 62.86 -21.36ZM58.86 -65.64C81.6 -65.64 100.04 -84.08 100.04 -106.82C100.04 -129.56 81.6 -148 58.86 -148L58.86 -126.64C69.81 -126.64 78.68 -117.76 78.68 -106.82C78.68 -95.87 69.81 -87 58.86 -87ZM135.72 0L156.46 0L156.46 -100L135.72 -100L135.72 0ZM119.86 -80.77L156.46 -80.77L156.46 -100L119.86 -100L119.86 -80.77ZM119.86 0L172.32 0L172.32 -19.23L119.86 -19.23L119.86 0ZM146.09 -114C152.73 -114 158.12 -119.39 158.12 -126.03C158.12 -132.67 152.73 -138.06 146.09 -138.06C139.45 -138.06 134.06 -132.67 134.06 -126.03C134.06 -119.39 139.45 -114 146.09 -114ZM183.32 0L200.32 0L200.32 -148L183.32 -148L183.32 0ZM183.32 -64L229.32 -64L229.32 -81.51L183.32 -81.51L183.32 -64ZM183.32 -130.49L229.32 -130.49L229.32 -148L183.32 -148L183.32 -130.49ZM229.32 -64C252.52 -64 271.32 -82.8 271.32 -106C271.32 -129.2 252.52 -148 229.32 -148L229.32 -130.49C242.85 -130.49 253.81 -119.53 253.81 -106C253.81 -92.47 242.85 -81.51 229.32 -81.51ZM284.82 0L301.82 0L301.82 -148L284.82 -148L284.82 0ZM366.41 -101.39C338.91 -99.57 317.71 -76.42 318.32 -48.87C318.93 -21.31 341.12 0.88 368.67 1.49C396.23 2.09 419.38 -19.1 421.2 -46.6L403.63 -46.6C401.84 -28.8 386.55 -15.43 368.67 -16.03C350.79 -16.63 336.43 -30.98 335.84 -48.86C335.24 -66.75 348.61 -82.03 366.41 -83.82ZM444.2 0L461.2 0L461.2 -126L444.2 -126L444.2 0ZM431.2 -84.7L478.2 -84.7L478.2 -100L431.2 -100L431.2 -84.7Z" fill="#FFFFFF"/><path d="M421.2 -53.4C419.49 -79.16 398.97 -99.68 373.21 -101.39L373.21 -83.82C389.29 -82.2 402.01 -69.48 403.63 -53.4Z" fill="#E23A2E"/>';
  var ISO_DEFS = '<linearGradient id="bp-sq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c426d"/><stop offset="1" stop-color="#0d2642"/></linearGradient>';

  window.Elenco = {
    C: C, svg: svg, defs: function () { return defs().replace('</defs>', ISO_DEFS + '</defs>'); },
    placaTarjeta: placaTarjeta, alto: ALTO, ancho: ANCHO, isotipo: ISO,
    // El logotipo v2 en blanco con su cuarto rojo, para fondos de tinta (viewBox "0 -148 478.2 149.49"; lo usa el kit)
    logotipo: LOGO,
    // El equipo, en el orden del motor; después las dos mascotas
    ids: ${JSON.stringify(IDS.filter((i) => !MASCOTAS.includes(i)))},
    mascotas: MASCOTAS,
    flota: { atlas: 1.3, plotty: 1.05 }
  };
})();
`;
writeFileSync(path.join(oficina, 'elenco.js'), elenco);
console.log('elenco.js', kb(elenco));

/* ───────── Ilustraciones de ficha ───────── */
// El elenco de 2027 (assets/oficina/elenco/<id>.webp): tinta a mano y una sola paleta para todos. Cada uno ocupa un
// lienzo de 600 × 1260 con el suelo en y = 1240 (Plotty y Atlas, 600 × 600) y su alto real frente al resto: The Architect,
// apenas más alto que The Engine. Los dibujos de antes quedan en banda/ e ilustracion/. El vestuario de gala de Aby sigue
// con su dibujo aprobado.
const ILUS = {};
const ALTO_FICHA = { lupe: 976, architect: 1220, engine: 1183, grilla: 1110, bucle: 1098, tamandua: 878, aby: 1000 };
const FICHA = JSON.parse(readFileSync(path.join(aqui, 'fichas-2027.json'), 'utf8')); // tamaño y recorte de la cara de cada imagen
const CARPETA_ELENCO = '/assets/oficina/elenco/';
for (const id of IDS) {
  const { ancho: w, alto: h, cara } = FICHA[id], masc = MASCOTAS.includes(id);
  const k = masc ? 580 / Math.max(w, h) : ALTO_FICHA[id] / h, r = (n) => Math.round(n * 10) / 10;
  const x = r((600 - w * k) / 2), y = r(masc ? (600 - h * k) / 2 : 1240 - h * k);
  ILUS[id] = { vb: masc ? '0 0 600 600' : '0 0 600 1260',
    svg: `<image href="${CARPETA_ELENCO}${id}.webp" x="${x}" y="${y}" width="${r(w * k)}" height="${r(h * k)}"/>`,
    cabeza: [x + cara[0] * k, y + cara[1] * k, cara[2] * k, cara[2] * k].map(r).join(' ') };
}
const ab = await import('./ilustracion/aby.mjs');
ILUS['aby-elegante'] = { vb: '0 0 300 520', svg: prefijar(redondear(ab.abyElegante()), 'il-abye'), cabeza: '84 46 132 132' };
const ilus = CABECERA('ilustraciones') + `/*
 * La ilustración de cada integrante (el elenco de 2027: imágenes de assets/oficina/elenco/), para las fichas
 * de la oficina, el kit y los videos. Se carga recién cuando se abre la primera ficha.
 * window.Ilustraciones[id] = { vb, svg, cabeza }: 600 × 1260 con el suelo en y = 1240 (Plotty y Atlas, 600 × 600).
 */
window.Ilustraciones = ${JSON.stringify(ILUS)};
`;
writeFileSync(path.join(oficina, 'ilustraciones.js'), ilus);
console.log('ilustraciones.js', kb(ilus));

/* ───────── Barrio y salas grandes ───────── */
// Los datos reales (nombres y colores de cada proyecto) salen de datos.js, igual que en la oficina.
// Lo público de los proyectos con ficha llega en ../vitrina/proyectos.js y fichas.js lo pone encima, como en la oficina.
const ventana = {};
const vitrinaJs = path.join(oficina, '..', 'vitrina', 'proyectos.js');
if (existsSync(vitrinaJs)) new Function('window', readFileSync(vitrinaJs, 'utf8'))(ventana);
new Function('window', readFileSync(path.join(oficina, 'datos.js'), 'utf8'))(ventana);
new Function('window', readFileSync(path.join(oficina, 'fichas.js'), 'utf8'))(ventana);
const DATOS = ventana.OFICINA_DATOS;
// Cada personaje se define una vez por documento (#v-id) y el barrio lo usa con <use>. La silueta (el contorno grueso)
// se dibuja una vez y se repite corrida con <use>, como en el elenco.
const defsDe = (ids) => [...ids].sort().map((id) => {
  const f = VECTOR[id] || VISITANTES[id];
  if (!f) throw new Error('Personaje sin dibujo: ' + id);
  const p = f().svg({ partes: true });
  return `<g id="v-${id}"><g id="v-${id}-s">${redondear(p.sil)}</g><use href="#v-${id}-s" transform="translate(.28 .36)"/>${redondear(p.color)}</g>`;
}).join('');
const calle = callePrincipal(DATOS), pz = piezas();
const enBarrio = new Set([...calle.usados, ...pz.usados]);
const barrio = CABECERA('barrio') + `/*
 * La oficina cerrada (hq) y su calle: la principal con los locales de los proyectos (cerrados, con su nombre y su logo en
 * el techo), el pasaje con el directorio, la plaza y El Archivo, más las piezas con que escena.js arma las calles por
 * rubro desde datos.js (el local en cada estado, con marcas §…§ para el color, el nombre y el logo de cada caso).
 * Coordenadas del mundo de escena.js; la oficina ocupa x 0..24, y 0..20. §M§ = carpeta de medios.
 */
window.Barrio = ${JSON.stringify({
  geo: G, hq: HQ,
  principal: { locales: PRINCIPAL.map(([id, x]) => ({ id, x })), zonas: calle.zonas, caja: calle.caja,
    suelo: redondear(calle.suelo), atras: redondear(calle.atras), frente: redondear(calle.frente), hq: redondear(calle.hq) },
  local: Object.fromEntries(Object.entries(pz.local).map(([k, v]) => [k, typeof v === 'string' ? redondear(v) : Object.fromEntries(Object.entries(v).map(([a, b]) => [a, redondear(b)]))])),
  fila: Object.fromEntries(Object.entries(pz.fila).map(([k, v]) => [k, redondear(v)])),
  personas: Object.fromEntries(Object.entries(pz.personas).map(([id, v]) => [id, { d: redondear(v.d), i: redondear(v.i) }])),
  caminantes: CAMINANTES, dePaso: DE_PASO,
  defs: DEFS_ENTORNO + defsDe(enBarrio)
})};
`;
writeFileSync(path.join(oficina, 'barrio.js'), barrio);
console.log('barrio.js', kb(barrio), '·', enBarrio.size, 'personajes');

// Un dibujo en capas (una sala, un local por dentro): cada capa redondeada y quienes caminan con su dibujo redondeado
const enCapas = (r, red = redondear) => ({ capas: r.capas.map(red), arriba: red(r.arriba),
  caminan: r.caminan.map((c) => ({ id: c.id, svg: red(c.svg), ruta: c.ruta, vel: c.vel })) });
// Las salas propias redondean igual, pero conservan los coeficientes de sus planos (matrix(a,b,c,d,…)) y la escala de su
// gente: con un decimal, lo que va pintado en un muro o en el piso se tuerce y se sale de su lugar (0,32 pasa a 0,3 y
// 0,16 a 0,2), y la gente crece un poco. Las demás salas, los locales y el barrio quedan como estaban.
const redondearPreciso = (svg) => {
  const guardados = [];
  const s = svg.replace(/matrix\([^,]+,[^,]+,[^,]+,[^,]+,|scale\([^)]*\)/g, (m) => { guardados.push(m); return `§G${guardados.length - 1}§`; });
  return redondear(s).replace(/§G(\d+)§/g, (_, i) => guardados[+i]);
};

// Los locales por dentro (locales.js va primero: define los personajes que no están en el barrio)
const dentro = adentro(DATOS);
const enLocales = new Set([...dentro.usados, ...pz.vistas.usados].filter((u) => !enBarrio.has(u)));
const localesJs = CABECERA('locales por dentro') + `/*
 * Cada local por dentro, como se ve al abrirlo en la calle (sin techo): el de cada proyecto de la calle principal y el
 * de un caso según su plantilla (interior) o su estado, con su frente abierto y sus extras, con marcas §…§ para el color
 * y el nombre de cada caso (como barrio.js). Todo se dibuja en su origen (0, 0), en capas por profundidad: la capa i
 * lleva lo que está entre x + y = i·paso y (i + 1)·paso; quienes caminan van aparte, con su ruta [[x, y, espera], …], y
 * escena.js los mete en la capa que les toca. defs: los personajes que no están en el barrio.
 */
window.Locales = ${JSON.stringify({
  defs: defsDe(enLocales), paso: PASO,
  principal: Object.fromEntries(Object.entries(dentro.locales).map(([k, v]) => [k, enCapas(v)])),
  interior: Object.fromEntries(Object.entries(pz.vistas.interior).map(([k, v]) => [k, enCapas(v)])),
  extra: Object.fromEntries(Object.entries(pz.vistas.extra).map(([k, v]) => [k, enCapas(v)])),
  frente: enCapas(pz.vistas.frente)
})};
`;
writeFileSync(path.join(oficina, 'locales.js'), localesJs);
console.log('locales.js', kb(localesJs), '·', enLocales.size, 'personajes');

// Las salas grandes: el alto del cuadro se recorta arriba (ahí iban los carteles de la maqueta)
const DEFS_SALA = `<linearGradient id="luz-cocina" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0B341" stop-opacity="0"/><stop offset="1" stop-color="#E0B341" stop-opacity=".35"/></linearGradient>` +
  `<linearGradient id="brillo-pantalla" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".16"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`;
const salas = {}, enSalas = new Set();
for (const [id, fn] of Object.entries(SALAS)) {
  const r = fn(), vb = r.vb.split(' ').map(Number);
  vb[1] += 36; vb[3] -= 30;
  r.usados.forEach((u) => { if (!enBarrio.has(u) && !enLocales.has(u)) enSalas.add(u); });
  // Una sala propia (sin números) lleva además sus lugares, sus zonas y dónde está su gente
  const propia = r.zonas ? { lugares: r.lugares, zonas: r.zonas, gente: r.gente } : {};
  salas[id] = { vb: vb.map((n) => Math.round(n * 10) / 10).join(' '), ...enCapas(r, r.zonas ? redondearPreciso : redondear), pines: r.pines, ...propia };
}
const salasJs = CABECERA('salas grandes') + `/*
 * La sala de cada empresa por dentro: su gente, sus pantallas reales (§M§ = carpeta de medios) y un punto por módulo.
 * En capas por profundidad, como locales.js (capas, arriba: los puntos), con quienes caminan aparte (caminan).
 * pines: [{ n, x, y }] en coordenadas del dibujo; los textos e imágenes de cada punto están en datos.js.
 * Una sala propia (salaPropia en datos.js, hoy la de Nu Home) no tiene puntos (pines: []) y trae, en coordenadas del
 * dibujo: lugares { id: [x, y] } (dónde va la etiqueta de cada zona, y la entrada), zonas [{ id, silueta, suelo, caja,
 * prof, guia }] (lo que se toca: su contorno, lo que se ilumina, su rectángulo, su profundidad y, si el recorrido pasa por
 * ahí, el punto del piso —en baldosas— donde se para la asesora) y gente { id: [x, y, alto] } (dónde pisa o se sienta
 * cada persona y cuánto mide: ahí va su burbuja). Sus textos están en datos.js.
 * defs: los personajes que no están ni en el barrio ni en los locales (barrio.js y locales.js definen los demás).
 */
window.Salas = ${JSON.stringify({ defs: DEFS_SALA + defsDe(enSalas), paso: PASO, salas })};
`;
writeFileSync(path.join(oficina, 'salas.js'), salasJs);
console.log('salas.js', kb(salasJs), '·', Object.keys(salas).join(', '), '·', enSalas.size, 'personajes');

/* ───────── Páginas para compartir cada sala ───────── */
// Quien pega biplot.cl/oficina/haru en un chat ve la imagen de la sala; quien lo abre llega a la oficina, en esa sala.
// Van en la marca v2, como la oficina: la noche, el papel y el cielo, con el favicon del sitio (assets/marca/).
const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Las visitas con Vercel Web Analytics, sin cookies (las direcciones van sin parámetros ni #fragmento), como en cada página
// publicada; fuera queda la del canal (oficina/tv), igual que en el sitio
const VISITAS = `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};va("beforeSend",function(e){var u=new URL(e.url);u.search="";u.hash="";e.url=u.toString();return e});</script>
<script defer src="/_vercel/insights/script.js"></script>
`;
const conPagina = [];
for (const id of Object.keys(SALAS)) {
  // BiPlot.Play no lleva una: oficina/play/ es su juego, La visita, con su propia página para compartir
  if (id === 'play') continue;
  // El Archivo no es un proyecto: es el museo de BiPlot (datos.js, salas.archivo). BiPlot.TV tampoco: es su canal (salas.tv)
  const museo = id === 'archivo' && DATOS.salas.archivo && DATOS.salas.archivo.salaPropia;
  const canal = id === 'tv' && DATOS.salas.tv && DATOS.salas.tv.salaPropia;
  const propiaBp = museo ? DATOS.salas.archivo : canal ? DATOS.salas.tv : null;
  const pr = propiaBp ? { nombre: propiaBp.nombre, esencia: propiaBp.esencia } : DATOS.proyectos.find((p) => p.id === id);
  if (!pr) continue;
  const url = `https://biplot.cl/oficina/${id}/`, img = `https://biplot.cl/oficina/kit/png/sala-${id}-og.png`;
  // El local libre tampoco: es la sala de ventas de BiPlot (datos.js, proyectos.libre.salaPropia)
  const ventas = id === 'libre';
  const titulo = museo ? `${pr.nombre}, el museo de BiPlot` : ventas ? `${pr.nombre}: la sala de ventas de BiPlot` : canal ? `${pr.nombre}, el canal de BiPlot` : `${pr.nombre} · La oficina de BiPlot`;
  const desc = museo ? `${pr.esencia} Una pieza de cada época y de cada desarrollo, en la oficina de BiPlot.` :
    ventas ? 'Mira cómo se vería tu local en el barrio de BiPlot, cómo avanza tu proyecto y cuánto cuesta. La primera sesión es sin costo.' :
    canal ? `${pr.esencia} Todos los videos de BiPlot en un solo lugar: pasa al canal en la oficina de BiPlot.` :
    `${pr.esencia} Pasa a la sala de ${pr.nombre} en la oficina de BiPlot y mira lo que construimos.`;
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
${canal ? '' : VISITAS}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(titulo)}</title>
<!-- Generado por _herramientas/dibujos/generar.mjs desde datos.js. No se edita a mano. -->
<meta name="description" content="${escHtml(desc)}">
<meta name="theme-color" content="#0D1C4A">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BiPlot">
<meta property="og:locale" content="es_CL">
<meta property="og:title" content="${escHtml(titulo)}">
<meta property="og:description" content="${escHtml(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escHtml(`${museo ? `${pr.nombre}, el museo de BiPlot, dibujado` : ventas ? 'La sala de ventas de BiPlot dibujada' : canal ? `${pr.nombre}, el canal de BiPlot, dibujado` : `La sala de ${pr.nombre} dibujada`}, con su gente. ${pr.esencia}`)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">
<link rel="icon" href="../../assets/marca/favicon.svg" type="image/svg+xml">
<link rel="icon" href="../../assets/marca/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="../../assets/marca/apple-touch-icon.png">
<script>location.replace('../' + location.search + '#${id}');</script>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box; background: #0D1C4A; color: #F6F8FB;
  font: 16px/1.5 "DM Sans", "Segoe UI", system-ui, sans-serif; text-align: center; }
main { max-width: 600px; }
img { display: block; width: 100%; height: auto; border-radius: 12px; }
h1 { margin: 20px 0 6px; font: 700 32px/1.1 "DM Sans", "Segoe UI", system-ui, sans-serif; letter-spacing: -.02em; }
p { margin: 0 0 16px; color: #C6D0E8; }
a { color: #9DC3FF; font-weight: 700; }
</style>
</head>
<body>
<main>
  <img src="../kit/png/sala-${id}-og.png" alt="${escHtml(museo ? `${pr.nombre}, el museo de BiPlot` : ventas ? 'La sala de ventas de BiPlot' : canal ? `${pr.nombre}, el canal de BiPlot` : `La sala de ${pr.nombre}`)}" width="1200" height="630">
  <h1>${escHtml(pr.nombre)}</h1>
  <p>${escHtml(pr.esencia)}</p>
  <p><a href="../#${id}">${museo ? 'Entrar al museo en la oficina de BiPlot' : ventas ? 'Entrar a la sala de ventas en la oficina de BiPlot' : canal ? 'Entrar al canal en la oficina de BiPlot' : 'Entrar a la sala en la oficina de BiPlot'}</a></p>
</main>
</body>
</html>
`;
  mkdirSync(path.join(oficina, id), { recursive: true });
  writeFileSync(path.join(oficina, id, 'index.html'), html);
  conPagina.push(id);
}
console.log('páginas para compartir:', conPagina.map((id) => `oficina/${id}/`).join(', '));
