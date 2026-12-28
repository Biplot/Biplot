#!/usr/bin/env node
// Prueba funcional de la oficina con Edge o Chrome sin interfaz (sin dependencias, Node 22+). Levanta su propio
// servidor estático sobre la raíz del repo y recorre la página en escritorio y celular: el barrio cerrado con los techos
// de cada empresa, la oficina que se abre al entrar (y se cierra con Escape y con el botón atrás), menú y buscador del
// barrio, recorrido guiado, el local que se abre al tocarlo (sin techo, con su gente caminando) con su vista previa y su
// sala (gente caminando, puntos, pantallas reales, volver), el chat de Plotty con la cámara en el rubro y la vitrina,
// El Archivo, teclado, enlaces directos (#oficina, #lupe, #nuhome, #archivo, #conversar y biplot.cl/oficina/haru y /nuhome),
// Escape, pausa, movimiento reducido, errores de consola y desborde horizontal. La sala propia de Nu Home: sin números ni
// panel, su barra, sus zonas (se iluminan y abren su tarjeta, que se cierra con la × y con Escape), su gente que habla,
// la cámara (rueda y teclado), el recorrido con una asesora, la tarjeta de BiPlot, las salas vecinas y el botón atrás.
// El Archivo, el museo de BiPlot: sus épocas (del papel a hoy) con su capítulo, las diez fases, sus casos con su sala, el
// fichero con su buscador, el pedestal libre y el recorrido con Atlas. La vista de frente: lo que es una imagen (un mural,
// una pizarra, un cuadro, una pantalla) se abre derecho, en grande y completo, con la sala oscurecida detrás (las diez
// fases, la línea de tiempo, el cuadro de BiPlot HQ, la primera oficina y los diseños anteriores del dúo en el museo, una
// pieza de cada sala, el diseñador de Nu Home con un clic de verdad, la foto de una tarjeta y las pantallas del rincón de
// BiPlot) y el recorrido sigue detrás. Las vitrinas del museo se abren en 3D, girando sobre su pedestal (se pausan y se
// giran a mano; con movimiento reducido, quietas).
// La sala de ventas de BiPlot, en el local libre: se entra desde la calle, la lista de precios de frente con «Agenda tu
// diagnóstico», las diez fases con Atlas, la ventana a los vecinos, la mesa de Lupe, Atlas que habla y el recorrido con Plotty.
// BiPlot.TV, el canal de BiPlot, en su edificio de la plaza: un clic sobre el edificio abre su vista previa con la
// programación; adentro, la cartelera, el estreno con su video, la pantalla del centro de frente (como en la NBA, con sus
// seis repeticiones), el camarín con «Agenda tu diagnóstico» y el recorrido con Aby (con movimiento reducido, quieta).
// La tele de BiPlot.TV, donde se ve todo «Ver con sonido»: su control remoto (en el celular, la barra y deslizar), los canales
// con ↑ y los números (de dos cifras), la guía, «A continuación» con Aby, lo visto, el canal 11 «Tu proyecto», «Prender la tele» (en la
// barra del canal y en la cartelera) y Escape. La mini tele, siempre a la vista: cambia de canal sola (con movimiento
// reducido, quieta), no tapa nada y se prende en el canal que muestra.
// Entre temporadas (salas.tv.salaPropia.enPausa en datos.js), en vez de todo eso: el canal sin videos ni tele, cada pantalla
// con «Nueva temporada · Próximamente», la tele sólo con los casos (desde «Ver con sonido» de Nu Home) y la recepción sin video.
// Al final carga casos de prueba (sólo en el navegador de la prueba, no en datos.js) para revisar las calles por rubro,
// sus techos, las plantillas y las fases. NAVEGADOR=<ruta> usa otro Chromium.
//
// Uso (desde la raíz del repo biplot):  node oficina/_herramientas/probar-oficina.mjs [--url http://…/oficina/]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..', '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };
const servidor = http.createServer((req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = path.join(raiz, ruta);
  if (!archivo.startsWith(raiz) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
  fs.createReadStream(archivo).pipe(res);
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const url = arg('url', 'http://127.0.0.1:' + servidor.address().port + '/oficina/');

const EDGE = [process.env.NAVEGADOR, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium'].find((p) => p && fs.existsSync(p));
if (!EDGE) { console.error('No encontré Edge ni Chrome (usa NAVEGADOR=<ruta>)'); process.exit(2); }
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'probar_'));
const edge = spawn(EDGE, ['--headless=new', '--remote-debugging-port=0', ...(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []), `--user-data-dir=${perfil}`, '--no-first-run', '--disable-extensions', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
let puerto = 0, objetivos = null;
for (let i = 0; i < 120 && !objetivos; i++) {
  try { if (!puerto) puerto = Number(fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (puerto) objetivos = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json(); } catch { /* aún no */ }
  if (!objetivos) await sleep(250);
}
const ws = new WebSocket(objetivos.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let seq = 0; const pend = {}; let cargada = null; let consola = []; const recursos = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; return; }
  const p = m.params || {};
  if (m.method === 'Page.loadEventFired' && cargada) cargada();
  if (m.method === 'Runtime.exceptionThrown') consola.push('Excepción: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]);
  if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') consola.push(p.args.map((a) => a.value ?? a.description).join(' '));
  if (m.method === 'Network.responseReceived' && p.response.status >= 400) recursos.push(p.response.status + ' ' + p.response.url);
});
const cdp = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pend[id] = (m) => (m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id, method, params })); });
const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');

let fallas = 0;
const ok = (cond, texto) => { console.log((cond ? '  ✓ ' : '  ✗ ') + texto); if (!cond) fallas++; };
async function abrir(w, h, movil, reducir, hash) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: movil });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: movil });
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reducir ? 'reduce' : 'no-preference' }] });
  const listo = new Promise((r) => { cargada = r; setTimeout(r, 15000); });
  await cdp('Page.navigate', { url: url + (hash || '') });
  await listo; cargada = null;
  for (let i = 0; i < 60; i++) { try { if (await js("document.documentElement.classList.contains('lista') && document.querySelectorAll('.actor').length === 9 && document.documentElement.classList.contains('navegado')")) break; } catch { /* navegando */ } await sleep(250); }
  await sleep(700);
}
const W = (ms) => `new Promise(r => setTimeout(r, ${ms}))`;

const clicEn = async (x, y) => {
  // Un punto del piso llevado a coordenadas de pantalla, y un clic de verdad ahí
  const c = await js(`(() => { const s = document.querySelector('#svg-escena'), r = s.getBoundingClientRect(), vb = s.viewBox.baseVal;
    const sx = (${x} - ${y}) * 32, sy = (${x} + ${y}) * 16; return [r.left + (sx - vb.x) * r.width / vb.width, r.top + (sy - vb.y) * r.height / vb.height]; })()`);
  for (const t of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type: t, x: c[0], y: c[1], button: 'left', clickCount: 1, pointerType: 'mouse' });
  await sleep(300);
  return js("document.querySelector('#panel').hidden ? 'panel cerrado' : document.querySelector('#panel-titulo')?.textContent");
};
const enSala = () => js("!document.querySelector('#sala').hidden && document.body.classList.contains('en-sala')");
// El local abierto en la calle: su techo (el local cerrado) desvanecido, lo de adentro montado y quienes caminan
const localAbierto = (id) => js(`(async () => {
  for (let i = 0; i < 40 && !document.querySelector('.local-abierto[data-abierto="${id}"] .andante'); i++) await ${W(100)};
  await ${W(700)};
  const g = document.querySelector('.local-abierto[data-abierto="${id}"]'), c = [...document.querySelectorAll('.barrio .local[data-local]')].find(l => l.dataset.local === '${id}');
  return { abierto: !!g, techo: c ? getComputedStyle(c).opacity + ' ' + getComputedStyle(c).visibility : '', andan: g ? g.querySelectorAll('.andante').length : 0, marcas: g ? g.innerHTML.includes('§') : true }; })()`);
// Quienes caminan en un contenedor: cuántos son y si se movieron en un segundo y medio
const caminan = (sel) => js(`(async () => { const pos = () => [...document.querySelectorAll('${sel} .andante')].map(a => a.getAttribute('transform')).join();
  const a = pos(); await ${W(1500)}; return { n: document.querySelectorAll('${sel} .andante').length, movio: a !== pos() }; })()`);
const techosCerrados = () => js("!document.querySelector('.local-abierto') && [...document.querySelectorAll('.barrio .local[data-local]')].every(l => getComputedStyle(l).opacity === '1' && getComputedStyle(l).visibility === 'visible')");

// Lo que se espera de cada sala propia además de la de Nu Home (que se prueba en detalle más abajo)
const SALAS_PROPIAS = [
  { id: 'fundos', nombre: 'Fundos 360', barra: ['Fundos', 'INMOBILIARIA', 'Parcelas de 5.000 m²', 'Ver los proyectos', 'Recorrer con una ejecutiva'], letra: 'Cormorant Garamond',
    disenar: 'https://biplot.cl/propuestas/fundos-inmobiliaria/', zona: 'lote25', titulo: 'Lote 25', chips: '5.000 m² | $35.990.000 | Disponible',
    enlace: 'Verlo en el plano https://biplot.cl/propuestas/fundos-inmobiliaria/#lote-puerto-varas-25', paradas: 7, recorrido: ['La entrada', 'El mirador 360°'],
    ceja: 'Hecho con BiPlot', chip: 'A la medida', pantallas: 7, frente: 'malalcahuello', frenteT: 'Malalcahuello', fotos: true },
  { id: 'haru', nombre: 'Haru 360', barra: ['Haru Isidora', 'SUSHI DE AUTOR · ARICA', 'Ver la carta', 'Recorrer con la anfitriona'], letra: 'Montserrat',
    disenar: 'https://haru-carta.vercel.app', zona: 'barra', titulo: 'Chinchorrero', chips: '$8.000 | Rolls de autor', enlace: 'Ver la carta https://haru-carta.vercel.app', paradas: 7, recorrido: ['La entrada', 'La barra de sushi'],
    ceja: 'Hecho con BiPlot', chip: 'En diagnóstico', pantallas: 7, frente: 'carta', frenteT: 'Rolls de la casa', fotos: true },
  { id: 'eleven', nombre: 'Eleven 360', barra: ['Eleven Club', 'FITNESS AND BXO', 'Ver planes', 'Recorrer con un coach'], letra: 'Anton',
    disenar: 'https://eleven-360.vercel.app/#planes', zona: 'clases', titulo: 'Power Jump', chips: 'Martes y jueves · 19:30 | 60 min | Incluida en tu plan',
    enlace: 'Ver planes https://eleven-360.vercel.app/#planes', paradas: 8,
    recorrido: ['La recepción', 'El peso libre'], ceja: 'Propuesta de BiPlot', chip: 'Propuesta', pantallas: 4, frente: 'horario', frenteT: 'Las clases de la semana' },
  { id: 'rumbo', nombre: 'Rumbo', barra: ['Rumbo', 'by BiPlot', 'Abrir Rumbo', 'Recorrer un día'], letra: 'Bricolage Grotesque',
    disenar: 'https://rumbo.biplot.cl', zona: 'elefante', titulo: '¿Cómo te comes un elefante?', chips: 'Cría · Joven · Adulto · Sabio | Seis tipos', enlace: 'Abrir Rumbo https://rumbo.biplot.cl', paradas: 7,
    recorrido: ['Tu día', 'El ritual de mañana'], ceja: 'Hecho en BiPlot', chip: 'Publicado', pantallas: 3, frente: 'habitos', frenteT: 'Marca cada día y cuida tu racha' },
  // Rococoro: la marca de la barra va en la gótica de su cabecera (fuente.logo) y la recorre la Directora
  { id: 'rococoro', nombre: 'Rococoro.studio', barra: ['Rococoro', 'DISEÑO DE AUTOR', 'Ver la colección', 'Recorrer con la Directora'], letra: 'UnifrakturMaguntia',
    disenar: 'https://rococoro-studio.vercel.app/#coleccion', zona: 'probador', titulo: 'Tu maniquí, tus medidas', chips: 'Talla recomendada | Calce por zona | Hasta dónde te llega',
    enlace: 'Abrir el probador https://rococoro-studio.vercel.app/#probador', paradas: 10, recorrido: ['La vitrina', 'La portada'],
    ceja: 'Hecho con BiPlot', chip: 'Prototipo', pantallas: 4, frente: 'portada', frenteT: 'Una historia que no grita, pero se transforma', fotos: true },
];

for (const [w, h, movil] of [[1440, 900, false], [1366, 768, false], [375, 812, true]]) {
  console.log(`\n${w}×${h}${movil ? ' (celular)' : ''}`);
  consola = [];
  await abrir(w, h, movil, false);
  await js("try{localStorage.clear()}catch(e){}; true"); await abrir(w, h, movil, false);
  // BiPlot.TV entre temporadas (salas.tv.salaPropia.enPausa): sin videos ni tele en el canal; las pruebas de la tele con su
  // programación vuelven a correr cuando el canal vuelve al aire
  const tvPausa = await js("!!(window.OFICINA_DATOS.salas.tv.salaPropia || {}).enPausa");
  ok(await js("!document.querySelector('#intro').hidden"), 'la bienvenida aparece en la primera visita');
  ok(await js('document.documentElement.scrollWidth <= innerWidth'), 'sin desborde horizontal');
  ok(await js("document.querySelectorAll('#recorrer [data-id]').length === 33 && !!document.querySelector('#recorrer .menu-tv[data-id=\"tv\"]') && !!document.querySelector('#recorrer .menu-play[data-id=\"play\"]') && !!document.querySelector('#recorrer [data-id=\"quiosco\"]')"), 'el menú lista 7 integrantes, 2 mascotas, 10 lugares de la oficina, 12 del barrio (con BiPlot.Play y el quiosco de La Línea) y los botones de BiPlot.TV y BiPlot.Play (' + await js("document.querySelectorAll('#recorrer [data-id]').length") + ')');
  ok(await js("document.querySelectorAll('.actor').length === 9 && ['celda', 'faro', 'pepa', 'felipe'].every(id => !document.querySelector('.actor[data-actor=\"' + id + '\"]'))"), 'los 7 integrantes y las 2 mascotas están en la escena (sin Celda, Faro, Pepa ni Felipe)');
  ok(await js("document.querySelectorAll('.barrio-atras .local[data-local]').length === 8 && document.querySelectorAll('.caminante').length === 2"), 'la calle principal tiene sus 8 locales cerrados y 2 personas caminando por la vereda');
  // (Haru y Fundos lo repiten en el letrero de su fachada: se cuentan los logos distintos)
  ok(await js("[...new Set([...document.querySelectorAll('.barrio-atras image')].map(i => i.getAttribute('href')).filter(h => /logo-/.test(h)))].sort().join() === 'media/salas/logo-fundos.webp,media/salas/logo-haru.webp,media/salas/logo-nuhome.webp'"), 'los techos de Fundos, Haru y Nu Home llevan su logo real');
  if (tvPausa) ok(await js("document.querySelector('.barrio').innerHTML.includes('NUEVA TEMPORADA · PRÓXIMAMENTE') && ![...document.querySelectorAll('.barrio image')].some(i => /tv\\/pantalla-/.test(i.getAttribute('href')))"),
    'en la plaza, el edificio de BiPlot.TV dice «Nueva temporada · Próximamente» en su marquesina y en su pantalla gigante');
  else ok(await js("[...document.querySelectorAll('.barrio image')].some(i => /tv\\/pantalla-estreno\\.webp$/.test(i.getAttribute('href')))"), 'en la plaza, el edificio de BiPlot.TV muestra el estreno en su pantalla gigante');
  ok(await js("!document.querySelector('.barrio').innerHTML.includes('§') && !document.querySelector('.hq-cerrada').innerHTML.includes('§')"), 'no queda ninguna marca §…§ sin reemplazar en el barrio');
  ok(await js("!document.querySelector('#svg-escena').classList.contains('oficina-abierta') && getComputedStyle(document.querySelector('.piso-0')).display === 'none' && getComputedStyle(document.querySelector('.hq-cerrada')).opacity === '1'"), 'la oficina parte cerrada: se ve su techo y el interior no se dibuja');
  ok(await js("document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.piso-0')).length === 0"), 'con la oficina cerrada, el equipo no se anima');
  ok(await js("[...document.querySelectorAll('button, a[href]')].every(b => { const r = b.getBoundingClientRect(); return r.width === 0 || (r.width >= 24 && r.height >= 24); })"), 'todo botón o enlace visible mide al menos 24 px');
  // Recorrido guiado completo
  const pasos = await js(`(async () => { document.querySelector('#intro-guia').click(); await ${W(300)}; const t = [], dentro = [];
    for (let i = 0; i < 22; i++) { t.push(document.querySelector('#guia-t').textContent); dentro.push(document.querySelector('#svg-escena').classList.contains('oficina-abierta')); document.querySelector('#guia-sig').click(); await ${W(120)}; }
    return { t, dentro, oculto: document.querySelector('#guia').hidden, intro: document.querySelector('#intro').hidden, chat: !!document.querySelector('#panel:not([hidden]) .chat') }; })()`);
  ok(pasos.t.length === 22 && pasos.oculto && pasos.intro && pasos.t[0] === 'BiPlot HQ' && pasos.t.includes('El pasaje') && pasos.t.includes('Rococoro.studio') && pasos.t[18] === 'BiPlot.TV' && pasos.t[19] === 'BiPlot.Play' && pasos.t[20] === 'El quiosco' && pasos.t[21] === 'Tu proyecto aquí', 'el recorrido guiado pasa por 22 paradas, de la oficina cerrada a la calle, a BiPlot.TV, BiPlot.Play y al quiosco, en la plaza (' + pasos.t[0] + ' → ' + pasos.t[21] + ')');
  ok(!pasos.dentro[0] && pasos.dentro.slice(1, 10).every(Boolean) && pasos.dentro.slice(10).every((d) => !d), 'el recorrido entra a la oficina en la recepción y sale a la calle en el pasaje');
  ok(pasos.chat, 'al terminar el recorrido se abre la conversación con Plotty');
  // Cada entrada del menú abre su panel con título (las salas de las empresas, con su vista de sala)
  const paneles = await js(`(async () => { const r = []; for (const b of document.querySelectorAll('#recorrer [data-id]')) {
      b.click(); await ${W(160)}; const t = document.querySelector('#panel-titulo'); r.push([b.dataset.id, t ? t.textContent : null, !document.querySelector('#panel').hidden]); }
    return r; })()`);
  ok(paneles.every((p) => p[1] && p[2]), 'las ' + paneles.length + ' entradas del menú abren su panel con título' + (paneles.every((p) => p[1] && p[2]) ? '' : ': ' + paneles.filter((p) => !p[1]).map((p) => p[0]).join(', ')));
  const desb = await js("document.querySelector('#panel-cuerpo').scrollWidth <= document.querySelector('#panel-cuerpo').clientWidth + 1");
  ok(desb, 'el panel no desborda a lo ancho');
  ok(await js(`(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(100)}; return document.querySelector('#panel').hidden; })()`), 'Escape cierra el panel');
  await sleep(700);
  ok(await techosCerrados(), 'al cerrar el panel de un local, el local vuelve a cerrarse (con su techo)');
  // Buscador y filtros del barrio
  const busca = await js(`(async () => { const i = document.querySelector('#busca-barrio'); i.value = 'restaurante'; i.dispatchEvent(new Event('input', { bubbles: true })); await ${W(50)};
    const r = [...document.querySelectorAll('#recorrer .menu-calle:not([hidden]) li:not([hidden]) b')].map(b => b.textContent); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); return r; })()`);
  ok(busca.length === 1 && busca[0] === 'Haru 360', 'el buscador del barrio encuentra por rubro (' + busca.join(', ') + ')');
  // Teclado sobre la escena
  ok(await js(`(async () => { const s = document.querySelector('#svg-escena'), e = document.querySelector('#escena'); e.focus(); const a = s.getAttribute('viewBox');
      e.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); e.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true })); await ${W(60)};
      return a !== s.getAttribute('viewBox'); })()`), 'las flechas y + mueven la cámara');
  // Pausa
  ok(await js(`(async () => { const b = document.querySelector('#controles [data-accion="pausa"]'); b.click(); await ${W(60)};
      const r = document.documentElement.classList.contains('oficina-quieta') && b.getAttribute('aria-pressed') === 'true'; b.click(); return r; })()`), 'el botón de pausa detiene la animación');
  // Clic real sobre la oficina cerrada (entra), sobre una sala de adentro y sobre un local de la calle (su vista previa)
  await js(`(async () => { document.querySelector('#panel-cerrar').click(); if (document.querySelector('#svg-escena').classList.contains('oficina-abierta')) document.querySelector('#salir-oficina').click(); document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; return true; })()`);
  const tOficina = await clicEn(8.0, 6.0);
  await sleep(1100);
  ok(tOficina === 'panel cerrado' && await js("document.querySelector('#svg-escena').classList.contains('oficina-abierta') && location.hash === '#oficina' && !document.querySelector('#salir-oficina').hidden"), 'un clic sobre la oficina cerrada entra (se abre, #oficina y «Salir a la calle»)');
  // (en celular la cámara entra de cerca a la recepción: se encuadra todo para alcanzar Planos, al fondo)
  if (movil) await js(`(async () => { document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; for (let i = 0; i < 3; i++) { document.querySelector('#svg-escena').dispatchEvent(new WheelEvent('wheel', { deltaY: -240, clientX: innerWidth / 2, clientY: innerHeight / 2, bubbles: true, cancelable: true })); await ${W(40)}; } return true; })()`);
  // (un punto del piso de Planos lejos de las rutas del equipo, para que no lo tape nadie caminando)
  const tPlanos = await clicEn(5.0, 4.0);
  ok(tPlanos === 'Uno dibuja, el otro construye', 'adentro, un clic sobre el piso de Planos y máquinas abre su sala (' + tPlanos + ')');
  ok(await js(`(async () => { document.querySelector('#panel-cerrar').click(); await ${W(80)}; history.back(); await ${W(900)};
      return !document.querySelector('#svg-escena').classList.contains('oficina-abierta') && !location.hash && document.querySelector('#salir-oficina').hidden; })()`), 'el botón atrás del navegador sale de la oficina a la calle');
  await js(`(async () => { document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; return true; })()`);
  // El pasaje lleva a la puerta de la oficina; su tótem, al directorio del barrio
  await clicEn(19.8, 21.8); await sleep(900);
  ok(await js("document.querySelector('#svg-escena').classList.contains('oficina-abierta')"), 'un clic sobre el pasaje también entra a la oficina');
  await js(`(async () => { document.querySelector('#salir-oficina').click(); await ${W(700)}; document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; return true; })()`);
  const tTotem = await clicEn(23.15, 23.78);
  ok(tTotem === 'La calle de los proyectos', 'un clic sobre el tótem del pasaje abre el directorio (' + tTotem + ')');
  await js(`(async () => { document.querySelector('#panel-cerrar').click(); document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; return true; })()`);
  const tCanal = await clicEn(36.3, 6.4);
  ok(tCanal === 'El canal de BiPlot' && await js("!!document.querySelector('#panel [data-entrar=\"tv\"]')"), 'un clic sobre el edificio de BiPlot.TV, en la plaza, abre su vista previa con «Entrar al canal» (' + tCanal + ')');
  // BiPlot.Play, la sala de juegos de la plaza: un clic sobre su edificio abre su vista previa, que lleva a La visita (play/)
  await js(`(async () => { document.querySelector('#panel-cerrar').click(); document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; return true; })()`);
  const tPlay = await clicEn(42.6, 12.5);
  ok(tPlay === 'La visita: un problema de punta a punta' && await js("document.querySelectorAll('#panel .motor li').length === 7 && document.querySelector('#panel a.bp-btn.primario').getAttribute('href') === 'play/' && !!document.querySelector('#panel [data-entrar=\"play\"]')"),
    'un clic sobre el edificio de BiPlot.Play, en la plaza, abre su vista previa con «Jugar La visita» (play/), «Entrar a la sala de juegos» y sus siete minijuegos (' + tPlay + ')');
  await js(`(async () => { document.querySelector('#panel-cerrar').click(); document.querySelector('#controles [data-accion="todo"]').click(); await ${W(900)}; return true; })()`);
  const tHaru = await clicEn(11.8, 22.3);
  await sleep(900);
  ok(tHaru === 'Haru 360' && !(await enSala()) && !(await js('location.hash')) && await js("!!document.querySelector('#panel [data-entrar=\"haru\"]')"), 'un clic sobre el local de Haru abre su vista previa, con «Entrar a la sala» (' + tHaru + ')');
  const la = await localAbierto('haru');
  ok(la.abierto && la.techo === '0 hidden' && !la.marcas, 'y el local se abre: se va el techo y se ve por dentro (' + la.techo + ')');
  ok(await js("(() => { const e = [...document.querySelectorAll('.barrio .local[data-local]')].find(l => l.dataset.local === 'eleven'); return getComputedStyle(e).opacity < 0.5; })()"), 'el local vecino de la derecha se vuelve transparente para no tapar lo de adentro');
  const ch = await caminan('.local-abierto');
  ok(ch.n >= 1 && ch.movio, 'adentro del local alguien camina entre los muebles (' + ch.n + ')');
  // La pausa también detiene a quien camina adentro
  const pausa = await js(`(async () => { const b = document.querySelector('#controles [data-accion="pausa"]'); b.click(); await ${W(120)};
    const pos = () => [...document.querySelectorAll('.local-abierto .andante')].map(a => a.getAttribute('transform')).join(), a = pos(); await ${W(800)};
    const r = a === pos() && !document.querySelector('.local-abierto .andante.camina'); b.click(); return r; })()`);
  ok(pausa, 'con la animación pausada, quien camina en el local se detiene');
  await js(`(async () => { document.querySelector('#panel [data-entrar="haru"]').click(); await ${W(1300)}; return true; })()`);
  ok(await enSala() && (await js('location.hash')) === '#haru', '«Entrar a la sala» abre la sala de Haru (' + await js('location.hash') + ')');
  const cs = await caminan('#sala-dibujo');
  ok(cs.n === 2 && cs.movio, 'en la sala de Haru la gente camina (' + cs.n + ')');
  // Haru tiene su propia sala: sin números ni panel; la cocina muestra la pantalla real de las comandas
  const hr = await js(`(async () => { const b = document.querySelector('#sala-barra'), d = b.querySelector('a.sp-btn');
    const r = { propia: document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden && !document.querySelector('#sala-dibujo-caja .pin'),
      barra: !b.hidden ? b.textContent : '', disenar: d ? d.getAttribute('href') + ' ' + d.target : '' };
    const z = document.querySelector('.zona-sala[data-zona="cocina"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
    const img = document.querySelector('#sala-tarjeta .tarjeta-img img');
    if (img && !(img.complete && img.naturalWidth)) await new Promise((listo) => { img.onload = img.onerror = listo; setTimeout(listo, 4000); });
    r.t = document.querySelector('#sala-tarjeta-t')?.textContent; r.img = img ? img.getAttribute('src') : ''; r.carga = !!img && img.complete && img.naturalWidth > 0;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(120)};
    const bz = document.querySelector('.zona-sala[data-zona="biplot"]'); bz.focus(); bz.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
    r.comparte = document.querySelector('#sala-tarjeta .enlace-copia code')?.textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(120)}; return r; })()`);
  ok(hr.propia && /Haru Isidora/.test(hr.barra) && /Recorrer con la anfitriona/.test(hr.barra) && hr.disenar === 'https://haru-carta.vercel.app _blank', 'la sala de Haru es su propia sala: sin números ni panel, con su barra y «Ver la carta»');
  ok(hr.t === 'Comandas sin papel' && /media\/salas\/haru-3-comandas\.webp$/.test(hr.img) && hr.carga, 'la cocina abre su tarjeta con la pantalla real de las comandas, y la pantalla carga');
  ok(hr.comparte === 'biplot.cl/oficina/haru', 'su rincón de BiPlot trae el enlace para compartir la sala');
  const vecina = await js(`(async () => { document.querySelector('#sala-sig').click(); await ${W(500)};
    return [document.querySelector('#sala-nombre').textContent, location.hash, document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden]; })()`);
  ok(vecina[0] === 'Eleven 360' && vecina[1] === '#eleven' && vecina[2], 'el botón de la sala vecina pasa a la sala de Eleven 360');
  ok(await js(`(async () => { document.querySelector('#sala-volver').click(); await ${W(300)}; return document.querySelector('#sala').hidden && !location.hash && document.querySelector('#panel').hidden; })()`), '«Volver a la calle» cierra la sala y limpia la dirección');
  await sleep(700);
  ok(await techosCerrados() && await js("!document.querySelector('#sala-dibujo .andante')"), 'y el local vuelve a cerrarse');
  // El chat de Plotty: el rubro lleva la cámara a la calle, tres respuestas, WhatsApp y la vitrina para el rubro
  const chat = await js(`(async () => { document.querySelector('#recorrer [data-chat]').click(); await ${W(200)};
    document.querySelector('.chat-opciones [data-v="inmobiliaria"]').click(); await ${W(80)};
    const marcado = [...document.querySelectorAll('.capa-resalte .resalte')].length, msj = document.querySelector('.chat-mensajes').children[3]?.textContent || '';
    for (const v of ['planillas', '5a15']) { document.querySelector('.chat-opciones [data-v="' + v + '"]').click(); await ${W(80)}; }
    const a = document.querySelector('.chat-fin .bp-cta'); return { wa: a ? a.href : '', vitrina: document.querySelector('.vitrina-dinamica').textContent, califica: !!document.querySelector('.chat.califica'), marcado, msj }; })()`);
  ok(chat.marcado >= 1 && /Fundos 360/.test(chat.msj), 'con el rubro, Plotty marca en la calle los casos como el tuyo (' + chat.msj + ')');
  ok(/^https:\/\/wa\.me\/\d+\?text=.*inmobiliaria/.test(chat.wa) && chat.califica, 'Plotty hace las tres preguntas y arma el mensaje de WhatsApp');
  ok(/Fundos 360/.test(chat.vitrina) && /Nu Home 360/.test(chat.vitrina), 'la vitrina de la recepción muestra los casos del rubro (' + chat.vitrina.replace(/\s+/g, ' ').trim() + ')');
  // El Archivo y su buscador
  const archivo = await js(`(async () => { document.querySelector('#panel-cerrar').click(); document.querySelector('#recorrer [data-id="archivo"]').click(); await ${W(200)};
    const n = document.querySelectorAll('.archivo-grupo li').length, i = document.querySelector('.archivo-busca input'); i.value = 'gimnasio'; i.dispatchEvent(new Event('input', { bubbles: true })); await ${W(50)};
    for (let k = 0; k < 40 && !document.querySelector('#panel .vista-sala svg'); k++) await ${W(100)};
    return { n, vis: [...document.querySelectorAll('.archivo-grupo:not([hidden]) li:not([hidden]) b')].map(b => b.textContent), titulo: document.querySelector('#panel-titulo')?.textContent,
      museo: !!document.querySelector('#panel .vista-sala svg use'), entrar: !!document.querySelector('#panel [data-entrar="archivo"]') }; })()`);
  ok(archivo.n === 6 && archivo.vis.join() === 'Eleven 360', 'El Archivo lista los 6 casos por rubro y los busca (' + archivo.vis.join(', ') + ')');
  ok(archivo.titulo === 'El museo de BiPlot' && archivo.museo && archivo.entrar, 'desde la calle, El Archivo muestra el museo dibujado y «Entrar al museo»');
  // Entrar desde el menú y salir con Escape; la vista previa de un local sin video muestra su sala dibujada
  const entra = await js(`(async () => { document.querySelector('#panel-cerrar').click(); await ${W(60)};
    const b = document.querySelector('#recorrer [data-oficina]'); if (document.querySelector('#recorrer').classList.contains('cerrado')) document.querySelector('#recorrer-toggle').click(); b.click(); await ${W(900)};
    const s = document.querySelector('#svg-escena'), dentro = s.classList.contains('oficina-abierta') && getComputedStyle(document.querySelector('.piso-0')).display !== 'none', texto = b.querySelector('.txt').textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(900)};
    return { dentro, texto, fuera: !s.classList.contains('oficina-abierta') && getComputedStyle(document.querySelector('.piso-0')).display === 'none' }; })()`);
  ok(entra.dentro && entra.texto === 'Salir a la calle' && entra.fuera, '«Entrar a la oficina» en el menú la abre y Escape la vuelve a cerrar');
  const cierra = await js(`(async () => { document.querySelector('#recorrer [data-id="fundos"]').click();
    for (let i = 0; i < 40 && !document.querySelector('.local-abierto[data-abierto="fundos"]'); i++) await ${W(100)};
    const abierto = !!document.querySelector('.local-abierto[data-abierto="fundos"]');
    document.querySelector('#recorrer [data-oficina]').click(); await ${W(900)};
    const r = abierto && !document.querySelector('.local-abierto') && document.querySelector('#svg-escena').classList.contains('oficina-abierta');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(900)}; return r; })()`);
  ok(cierra, 'al entrar a la oficina, el local que estaba abierto se cierra');
  const vista = await js(`(async () => { document.querySelector('#recorrer [data-id="eleven"]').click(); for (let i = 0; i < 40 && !document.querySelector('.vista-sala svg'); i++) await ${W(100)};
    return { titulo: document.querySelector('#panel-titulo')?.textContent, sala: !!document.querySelector('.vista-sala svg use'), entrar: !!document.querySelector('#panel [data-entrar="eleven"]') }; })()`);
  ok(vista.titulo === 'Eleven 360' && vista.sala && vista.entrar, 'la vista previa de Eleven 360 (sin video) muestra su sala dibujada y el botón para entrar');
  // Enlaces directos
  await abrir(w, h, movil, false, '#oficina');
  ok(await js("document.querySelector('#svg-escena').classList.contains('oficina-abierta') && document.querySelector('#panel').hidden"), 'oficina/#oficina entra a la oficina');
  await abrir(w, h, movil, false, '#lupe');
  ok((await js("document.querySelector('#panel-titulo')?.textContent")) === 'Lupe' && await js("document.querySelector('#svg-escena').classList.contains('oficina-abierta')"), 'oficina/#lupe entra a la oficina y abre la ficha de Lupe');
  // Aby, la corresponsal: graba sola en el set
  await abrir(w, h, movil, false, '#aby');
  const fe = await js(`(async () => { for (let i = 0; i < 30 && !document.querySelector('#panel .ficha-ilus'); i++) await ${W(100)};
    const r = { titulo: document.querySelector('#panel-titulo')?.textContent, apodo: document.querySelector('#panel .completo')?.textContent,
      etiqueta: document.querySelector('#panel .bp-etiqueta')?.textContent, ilus: !!document.querySelector('#panel .ficha-ilus'),
      set: [...document.querySelectorAll('#panel a[data-abrir="zona:set"]')].length };
    document.querySelector('#panel a[data-abrir="zona:set"]')?.click(); await ${W(600)};
    r.dupla = [...document.querySelectorAll('#panel .equipo a')].map(a => a.dataset.abrir).join();
    return r; })()`);
  ok(fe.titulo === 'Aby' && !fe.apodo && fe.etiqueta === 'La corresponsal · PRENSA' && fe.ilus && fe.set === 1 && fe.dupla === 'actor:aby',
    'oficina/#aby abre su ficha (La corresponsal · PRENSA, su ilustración) y el set muestra sólo a Aby' + (fe.dupla === 'actor:aby' ? '' : ' ' + JSON.stringify(fe)));
  // La sala propia de Nu Home: sin números ni panel, con su barra, sus zonas, su gente que habla, su recorrido y BiPlot en su rincón
  await abrir(w, h, movil, false, '#nuhome');
  await sleep(900);
  const nh = await js(`(() => { const b = document.querySelector('#sala-barra'), d = document.querySelector('#sala-barra a.sp-btn');
    return { sala: !document.querySelector('#sala').hidden && document.body.classList.contains('en-sala-propia'), nombre: document.querySelector('#sala-nombre').textContent,
      panel: document.querySelector('#panel').hidden, pines: document.querySelectorAll('#sala-dibujo-caja .pin').length, ayuda: getComputedStyle(document.querySelector('.sala-ayuda')).display,
      barra: !b.hidden ? b.textContent : '', disenar: d ? d.getAttribute('href') + ' ' + d.target : '', wa: [...document.querySelectorAll('#sala a')].some(a => /wa\\.me/.test(a.href)),
      zonas: [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona),
      botones: [...document.querySelectorAll('.zona-sala, .quien-sala')].every(z => z.getAttribute('role') === 'button' && z.tabIndex === 0 && /\\w/.test(z.getAttribute('aria-label') || '')),
      quienes: document.querySelectorAll('.quien-sala').length, foco: document.activeElement.id, desborde: document.documentElement.scrollWidth > innerWidth }; })()`);
  ok(nh.sala && nh.nombre === 'Nu Home 360' && nh.panel && nh.pines === 0 && nh.ayuda === 'none', 'oficina/#nuhome abre la sala propia de Nu Home: sin números, sin panel y sin «Toca un número»');
  ok(/NÜHOME/.test(nh.barra) && /Vida & Hogar/.test(nh.barra) && /Casas modulares\. Pasa, recorre la casa piloto y conversa con nuestras asesoras\./.test(nh.barra) && /Recorrer con una asesora/.test(nh.barra) &&
    nh.disenar === 'https://nuhome-crm-nu.vercel.app/cotizador _blank' && !/Hablar con una asesora/.test(nh.barra) && !nh.wa, 'abajo va la barra de Nu Home: «Diseñar la mía» abre el cotizador en otra pestaña y, sin su WhatsApp, no hay «Hablar con una asesora» (ni el de BiPlot)');
  ok(nh.zonas.length === 13 && nh.zonas.includes('piloto') && nh.zonas.includes('biplot') && nh.quienes === 7 && nh.botones && nh.foco === 'sala-dibujo-caja', 'sus 13 zonas y sus 7 personas que hablan son botones con teclado y su nombre en español (' + nh.zonas.join(', ') + ')');
  ok(!nh.desborde, 'en la sala no hay desborde horizontal');
  // La gente habla sola: de a una o de a dos, con frases distintas
  const habla = await js(`(async () => { let max = 0, frases = new Set();
    for (let i = 0; i < 36; i++) { const v = [...document.querySelectorAll('#sala-capa .burbuja.visible')]; max = Math.max(max, v.length); v.forEach(b => frases.add(b.textContent)); await ${W(250)}; }
    return { max, frases: [...frases] }; })()`);
  ok(habla.frases.length >= 2 && habla.max >= 1 && habla.max <= 2, 'la gente habla sola en burbujas, de a una o de a dos (' + habla.frases.length + ' frases, ' + habla.max + ' a la vez)');
  // Tocar a alguien que habla muestra su frase (y se anuncia)
  const pos = (expr) => js(`(() => { const s = document.querySelector('.sala-svg'), vb = s.viewBox.baseVal, r = s.getBoundingClientRect(), p = ${expr};
    return [r.left + (p[0] - vb.x) * r.width / vb.width, r.top + (p[1] - vb.y) * r.height / vb.height]; })()`);
  const tocar = async (c) => { for (const t of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type: t, x: c[0], y: c[1], button: 'left', clickCount: 1, pointerType: 'mouse' }); await sleep(350); };
  await tocar(await pos("(g => [g[0], g[1] - g[2] / 2])(window.Salas.salas.nuhome.gente.ejecutivo)"));
  ok(await js("[...document.querySelectorAll('#sala-capa .burbuja')].some(b => /¿Tienes terreno\\?/.test(b.textContent)) && /asesor de la terraza/.test(document.querySelector('#sala-aviso').textContent)"), 'al tocar al asesor de la terraza aparece su frase y se anuncia');
  // Una zona se ilumina con su nombre y abre su tarjeta junto a ella (en celular, desde abajo); se cierra con la × y con Escape
  await tocar(await pos("window.Salas.salas.nuhome.lugares.piloto"));
  await sleep(900);
  const tj = await js(`(() => { const t = document.querySelector('#sala-tarjeta'), z = document.querySelector('.zona-sala[data-zona="piloto"]');
    return { abierta: !t.hidden && t.classList.contains('empresa'), titulo: document.querySelector('#sala-tarjeta-t')?.textContent, chips: [...t.querySelectorAll('.tarjeta-chips li')].map(l => l.textContent).join(' | '),
      disenar: t.querySelector('a.sp-btn.negro')?.getAttribute('href'), hoja: t.classList.contains('hoja'), expandida: z.getAttribute('aria-expanded'), etiqueta: document.querySelector('.sala-etiqueta').textContent,
      brillo: document.querySelectorAll('.sala-resalte .resalte-linea').length, desborde: document.documentElement.scrollWidth > innerWidth,
      chicos: [...document.querySelectorAll('#sala-tarjeta button, #sala-tarjeta a, #sala-barra button, #sala-barra a')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44); }).length }; })()`);
  ok(tj.abierta && tj.titulo === 'Un módulo de 6 m, con terraza y pérgola' && tj.chips === '6 × 2,5 m · 13,6 m² | Terraza 4 × 3 m | Pérgola 4 × 4 m' && tj.disenar === 'https://nuhome-crm-nu.vercel.app/cotizador' && tj.expandida === 'true',
    'al tocar la casa piloto se abre su tarjeta de Nu Home, con sus medidas y «Diseñar la mía»');
  ok(tj.etiqueta === 'Casa piloto' && tj.brillo >= 1 && tj.hoja === !!movil && !tj.desborde, 'la casa piloto se ilumina con su nombre, y la tarjeta va ' + (movil ? 'como hoja desde abajo' : 'a su lado'));
  ok(tj.chicos === 0, 'los botones de la barra y de la tarjeta miden al menos 44 px');
  ok(await js(`(async () => { document.querySelector('#sala-tarjeta .tarjeta-cerrar').click(); await ${W(120)}; return document.querySelector('#sala-tarjeta').hidden && document.querySelector('.zona-sala[data-zona="piloto"]').getAttribute('aria-expanded') === 'false'; })()`), 'la × cierra la tarjeta');
  const esc2 = await js(`(async () => { const z = document.querySelector('.zona-sala[data-zona="taller"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(250)};
    const img = document.querySelector('#sala-tarjeta .tarjeta-img img'), t = document.querySelector('#sala-tarjeta-t')?.textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(120)};
    return { t, img: img ? img.getAttribute('src') : '', cerrada: document.querySelector('#sala-tarjeta').hidden, sigue: document.body.classList.contains('en-sala-propia') && location.hash === '#nuhome' }; })()`);
  ok(esc2.t === 'Así se arma tu casa' && /media\/salas\/nuhome-5-fabricacion\.webp$/.test(esc2.img) && esc2.cerrada && esc2.sigue, 'con teclado, el taller abre su tarjeta con la carta Gantt real, y Escape la cierra sin salir de la sala');
  // La pantalla del diseñador se abre de frente con un clic, con la sala oscurecida detrás; un clic en lo oscuro la cierra
  // (la cámara quedó donde la dejó el taller: con las flechas, la pantalla va hacia el centro hasta que un punto suyo se
  // vea y se pueda tocar, no bajo el menú ni fuera de la pantalla)
  const pd = await js(`(async () => { const p = document.querySelector('.zona-sala[data-zona="disenador"] polygon'), caja = document.querySelector('#sala-dibujo-caja');
    const libre = () => { const m = p.getScreenCTM(), v = Array.from({ length: p.points.numberOfItems }, (_, i) => { const q = new DOMPoint(p.points.getItem(i).x, p.points.getItem(i).y).matrixTransform(m); return [q.x, q.y]; });
      const c = [v.reduce((t, q) => t + q[0], 0) / v.length, v.reduce((t, q) => t + q[1], 0) / v.length];
      for (const q of [c, ...v.map((w) => [c[0] + (w[0] - c[0]) * 0.4, c[1] + (w[1] - c[1]) * 0.4])]) { const el = document.elementFromPoint(q[0], q[1]); if (el && caja.contains(el)) return { q, c }; }
      return { q: null, c }; };
    caja.focus();
    for (let k = 0; k < 24; k++) {
      const l = libre(); if (l.q) return l.q;
      const dx = l.c[0] - innerWidth / 2, dy = l.c[1] - innerHeight / 2;
      caja.dispatchEvent(new KeyboardEvent('keydown', { key: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'), bubbles: true })); await ${W(40)};
    }
    return null; })()`);
  if (pd) await tocar(pd);
  await sleep(400);
  const fd = await js(`(async () => { const f = document.querySelector('#sala-frente'), img = f.querySelector('.frente-marco img');
    if (img && !(img.complete && img.naturalWidth)) await new Promise((listo) => { img.onload = img.onerror = listo; setTimeout(listo, 4000); });
    return { abierta: !f.hidden, img: img ? img.getAttribute('src') : '', carga: !!img && img.naturalWidth > 0, t: document.querySelector('#sala-frente-t')?.textContent, foco: document.activeElement?.id,
      disenar: f.querySelector('a.sp-btn.negro')?.getAttribute('href'), desborde: document.documentElement.scrollWidth > innerWidth }; })()`);
  if (fd.abierta) {
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: 6, y: h - 6, button: 'left', clickCount: 1, pointerType: 'mouse' });
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 6, y: h - 6, button: 'left', clickCount: 1, pointerType: 'mouse' });
    await sleep(250);
  }
  fd.cierra = await js("document.querySelector('#sala-frente').hidden && document.body.classList.contains('en-sala-propia') && location.hash === '#nuhome'");
  ok(fd.abierta && /media\/salas\/nuhome-1-disenador\.webp$/.test(fd.img) && fd.carga && fd.t === 'Diseña tu casa, pieza por pieza' && fd.foco === 'sala-frente-t' &&
    fd.disenar === 'https://nuhome-crm-nu.vercel.app/cotizador' && !fd.desborde && fd.cierra, 'un clic en el diseñador abre su pantalla real de frente, y un clic en lo oscuro la cierra');
  // La cámara de la sala: rueda, teclado y «ver toda la sala»
  const cam = await js(`(async () => { const s = document.querySelector('.sala-svg'), c = document.querySelector('#sala-dibujo-caja'), a = s.getAttribute('viewBox');
    c.dispatchEvent(new WheelEvent('wheel', { deltaY: -240, clientX: innerWidth / 2, clientY: innerHeight / 2, bubbles: true, cancelable: true })); await ${W(60)}; const b = s.getAttribute('viewBox');
    c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true })); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await ${W(60)}; const d = s.getAttribute('viewBox');
    const w = (v) => +v.split(' ')[2]; return { rueda: w(b) < w(a), teclado: d !== b && w(d) < w(b) }; })()`);
  ok(cam.rueda && cam.teclado, 'la sala se acerca con la rueda y se mueve y se acerca con el teclado');
  // «Recorrer con una asesora»: la cámara va zona por zona y la asesora habla en cada parada
  const rec = await js(`(async () => { document.querySelector('#controles [data-accion="todo"]').click(); await ${W(700)};
    document.querySelector('#sala-barra [data-recorrer]').click(); await ${W(1500)};
    const s = document.querySelector('.sala-svg'), p1 = { n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, vb: s.getAttribute('viewBox'), b: document.querySelector('.burbuja.de-guia')?.textContent || '' };
    document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(1600)};
    const p2 = { n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, vb: s.getAttribute('viewBox'), b: document.querySelector('.burbuja.de-guia')?.textContent || '', ilumina: document.querySelectorAll('.sala-resalte .resalte-linea').length };
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)};
    return { p1, p2, fin: !document.querySelector('#sala-barra').classList.contains('recorriendo') && !!document.querySelector('#sala-barra [data-recorrer]') && document.body.classList.contains('en-sala-propia') }; })()`);
  ok(rec.p1.n === '1 de 7' && rec.p1.t === 'La entrada' && /Te acompaño/.test(rec.p1.b) && rec.p2.n === '2 de 7' && rec.p2.t === 'La casa piloto' && /Asesora · Nu Home/.test(rec.p2.b) && rec.p2.vb !== rec.p1.vb && rec.p2.ilumina >= 1,
    'el recorrido con una asesora pasa de la entrada a la casa piloto: la cámara se mueve y la asesora habla (' + rec.p1.t + ' → ' + rec.p2.t + ')');
  ok(rec.fin, 'Escape termina el recorrido sin salir de la sala');
  // El rincón de BiPlot: su tarjeta, con todo lo del proyecto
  const bp = await js(`(async () => { const z = document.querySelector('.zona-sala[data-zona="biplot"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
    const t = document.querySelector('#sala-tarjeta'), tira = [...t.querySelectorAll('.tira-bp button')];
    tira[4].click(); await ${W(80)};
    return { bp: t.classList.contains('bp') && !t.hidden, texto: t.textContent, titulo: document.querySelector('#sala-tarjeta-t')?.textContent, chip: t.querySelector('h3 .chip')?.textContent,
      tira: tira.map(b => b.textContent), visor: t.querySelector('.visor img')?.getAttribute('src'), video: !!t.querySelector('video.panel-video'), equipo: t.querySelectorAll('.equipo a').length,
      comparte: t.querySelector('.enlace-copia code')?.textContent, hq: !!t.querySelector('[data-hq]'), desborde: document.documentElement.scrollWidth > innerWidth }; })()`);
  ok(bp.bp && /^Hecho con BiPlot/.test(bp.texto) && /^Nu Home 360/.test(bp.titulo) && bp.chip === 'En desarrollo' && bp.texto.includes('Nu Home 360 junta en una sola plataforma'), 'el rincón de BiPlot abre su tarjeta: «Hecho con BiPlot», Nu Home 360 «En desarrollo» y su resumen');
  ok(bp.tira.length === 7 && bp.tira.every((n) => n && !/^\s*\d|·/.test(n)) && bp.tira[0] === 'Diseñador 3D' && /nuhome-5-fabricacion\.webp$/.test(bp.visor || ''), 'sus pantallas reales van en una tira con el nombre de cada módulo, sin números (' + bp.tira.join(', ') + ')');
  ok(bp.video && bp.equipo === 7 && bp.comparte === 'biplot.cl/oficina/nuhome' && bp.hq && !bp.desborde, 'y trae el video, el equipo, «Comparte esta sala» y «Pasar a BiPlot HQ»');
  ok(await js(`(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(120)}; const t = document.querySelector('#sala-tarjeta').hidden;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(300)}; return t && document.querySelector('#sala').hidden && !location.hash; })()`), 'Escape cierra primero la tarjeta y después sale a la calle');
  // Las salas vecinas: de Nu Home a Fundos (otra sala propia, con su barra) y de vuelta
  await abrir(w, h, movil, false, '#nuhome');
  await sleep(700);
  const vec = await js(`(async () => { const estado = () => ({ hash: location.hash, propia: document.body.classList.contains('en-sala-propia'), panel: document.querySelector('#panel').hidden,
      pines: document.querySelectorAll('#sala-dibujo-caja .pin').length, barra: document.querySelector('#sala-barra').hidden ? '' : document.querySelector('#sala-barra').textContent, nombre: document.querySelector('#sala-nombre').textContent });
    document.querySelector('#sala-sig').click(); await ${W(500)}; const f = estado();
    document.querySelector('#sala-ant').click(); await ${W(500)}; return { f, n: estado() }; })()`);
  ok(vec.f.hash === '#fundos' && vec.f.propia && vec.f.panel && vec.f.pines === 0 && /Ver los proyectos/.test(vec.f.barra) && vec.f.nombre === 'Fundos 360' &&
    vec.n.hash === '#nuhome' && vec.n.propia && vec.n.panel && /Diseñar la mía/.test(vec.n.barra) && vec.n.nombre === 'Nu Home 360', 'el botón de la sala vecina pasa a la sala de Fundos 360, con su barra, y vuelve a la de Nu Home');
  // Las otras cuatro salas propias: su barra con su letra, todas sus zonas y su gente, una tarjeta con lo real, su recorrido y BiPlot en su rincón
  for (const s of SALAS_PROPIAS) {
    await abrir(w, h, movil, false, '#' + s.id);
    await sleep(900);
    const r = await js(`(async () => { const PP = window.OFICINA_DATOS.proyectos.find(p => p.id === '${s.id}').salaPropia, b = document.querySelector('#sala-barra'), d = b.querySelector('a.sp-btn');
      const zonas = [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona), quienes = [...document.querySelectorAll('.quien-sala')].map(q => q.dataset.quien);
      const r = { sala: document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden && !document.querySelector('#sala-dibujo-caja .pin'), nombre: document.querySelector('#sala-nombre').textContent,
        barra: !b.hidden ? b.textContent : '', disenar: d ? d.getAttribute('href') + ' ' + d.target : '', wa: [...document.querySelectorAll('#sala a')].some(a => /wa\\.me/.test(a.href)),
        letra: getComputedStyle(b.querySelector('.sp-logo')).fontFamily, desborde: document.documentElement.scrollWidth > innerWidth,
        faltan: Object.keys(PP.zonas).filter(z => !zonas.includes(z)).concat([...new Set(PP.burbujas.map(x => x.quien))].filter(q => !quienes.includes(q))) };
      const t = document.querySelector('#sala-tarjeta'), z = document.querySelector('.zona-sala[data-zona="${s.zona}"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
      const img = t.querySelector('.tarjeta-img img');
      if (img && !(img.complete && img.naturalWidth)) await new Promise((listo) => { img.onload = img.onerror = listo; setTimeout(listo, 4000); });
      r.tj = { abierta: !t.hidden && t.classList.contains('empresa'), t: document.querySelector('#sala-tarjeta-t')?.textContent, chips: [...t.querySelectorAll('.tarjeta-chips li')].map(l => l.textContent).join(' | '),
        enlace: [...t.querySelectorAll('a.sp-btn')].map(a => a.textContent.replace(/ \\(se abre.*/, '') + ' ' + a.getAttribute('href')).join(' | '), carga: !img || (img.complete && img.naturalWidth > 0),
        hoja: t.classList.contains('hoja'), etiqueta: document.querySelector('.sala-etiqueta')?.textContent, desborde: document.documentElement.scrollWidth > innerWidth };
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)};
      // Lo que es una imagen se abre de frente, en grande, y la × la cierra
      const fz = document.querySelector('.zona-sala[data-zona="${s.frente}"]'), f = document.querySelector('#sala-frente'); fz.focus(); fz.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
      const fl = f.querySelector('.frente-lamina')?.getBoundingClientRect();
      r.fr = { abierta: !f.hidden && t.hidden, t: document.querySelector('#sala-frente-t')?.textContent, dib: !!f.querySelector('.frente-marco svg'), grande: !!fl && fl.width >= Math.min(innerWidth * 0.8, 600),
        desborde: document.documentElement.scrollWidth > innerWidth };
      f.querySelector('.frente-cerrar').click(); await ${W(150)};
      r.fr.cierra = f.hidden && document.activeElement === fz && document.body.classList.contains('en-sala-propia');
      const s = document.querySelector('.sala-svg'), rec = () => ({ n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, vb: s.getAttribute('viewBox'),
        guia: document.querySelector('#sala-capa .burbuja.de-guia')?.textContent || '' });
      document.querySelector('#sala-barra [data-recorrer]').click(); await ${W(1500)}; const p1 = rec();
      document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(1600)}; const p2 = rec();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)};
      r.rec = { p1, p2, esperado: PP.recorrido.slice(0, 2).map(p => PP.textos.guia + p.texto), fin: !document.querySelector('#sala-barra').classList.contains('recorriendo') && document.body.classList.contains('en-sala-propia') };
      const bz = document.querySelector('.zona-sala[data-zona="biplot"]'); bz.focus(); bz.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
      r.bp = { bp: t.classList.contains('bp') && !t.hidden, ceja: t.querySelector('.ceja')?.textContent, chip: t.querySelector('h3 .chip')?.textContent, tira: t.querySelectorAll('.tira-bp button').length,
        comparte: t.querySelector('.enlace-copia code')?.textContent, hq: !!t.querySelector('[data-hq]'), desborde: document.documentElement.scrollWidth > innerWidth };
      // (una pantalla real del rincón se abre en grande y completa, con su pie)
      const vp = t.querySelector('[data-ver-pantalla]');
      if (vp) {
        vp.click(); await ${W(300)};
        const f2 = document.querySelector('#sala-frente'), im = f2.querySelector('.frente-marco img');
        if (im && !(im.complete && im.naturalWidth)) await new Promise((listo) => { im.onload = im.onerror = listo; setTimeout(listo, 4000); });
        const rr = im ? im.getBoundingClientRect() : null;
        r.bp.grande = { abierta: !f2.hidden && t.hidden, bp: !!f2.querySelector('.frente-texto.bp'), carga: !!im && im.naturalWidth > 0,
          entera: !!rr && Math.abs(rr.width / rr.height - im.naturalWidth / im.naturalHeight) < 0.02 && rr.left >= 0 && rr.right <= innerWidth + 1 && rr.width >= Math.min(innerWidth * 0.8, 600),
          pie: /datos de ejemplo/.test(f2.querySelector('.frente-pie')?.textContent || '') };
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)};
        r.bp.grande.cierra = f2.hidden && document.body.classList.contains('en-sala-propia');
      } else if (!t.hidden) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(120)}; }
      return r; })()`);
    ok(r.sala && r.nombre === s.nombre && s.barra.every((x) => r.barra.includes(x)) && r.disenar === s.disenar + ' _blank' && !/Hablar|Escribir/.test(r.barra) && !r.wa && r.letra.includes(s.letra),
      `oficina/#${s.id} abre la sala propia de ${s.nombre}, con su barra en su letra (${s.letra}) y «${s.barra.at(-1)}»`);
    ok(!r.faltan.length && !r.desborde, `en la sala de ${s.nombre} están todas sus zonas y toda su gente` + (r.faltan.length ? ' (faltan: ' + r.faltan.join(', ') + ')' : ''));
    ok(r.tj.abierta && r.tj.t === s.titulo && r.tj.chips === s.chips && r.tj.enlace === s.enlace && r.tj.carga && r.tj.hoja === !!movil && !r.tj.desborde,
      `${s.zona} abre su tarjeta de ${s.nombre}: «${r.tj.t}» (${r.tj.chips})`);
    ok(r.fr.abierta && r.fr.t === s.frenteT && r.fr.dib && r.fr.grande && !r.fr.desborde && r.fr.cierra, `${s.frente} se abre de frente y en grande («${r.fr.t}»), y la × la cierra`);
    ok(r.rec.p1.n === '1 de ' + s.paradas && r.rec.p1.t === s.recorrido[0] && r.rec.p2.n === '2 de ' + s.paradas && r.rec.p2.t === s.recorrido[1] && r.rec.p2.vb !== r.rec.p1.vb &&
      r.rec.p1.guia === r.rec.esperado[0] && r.rec.p2.guia === r.rec.esperado[1] && r.rec.fin, `«${s.barra.at(-1)}» pasa de ${s.recorrido.join(' a ')}, y quien guía habla en cada parada`);
    ok(r.bp.bp && r.bp.ceja === s.ceja && r.bp.chip === s.chip && r.bp.tira === s.pantallas && r.bp.comparte === 'biplot.cl/oficina/' + s.id && r.bp.hq && !r.bp.desborde,
      `el rincón de BiPlot abre su tarjeta: «${r.bp.ceja}», ${s.nombre} «${r.bp.chip}» y ${r.bp.tira} pantallas`);
    if (s.fotos) ok(r.bp.grande && r.bp.grande.abierta && r.bp.grande.bp && r.bp.grande.carga && r.bp.grande.entera && r.bp.grande.pie && r.bp.grande.cierra,
      `su pantalla real se abre en grande y completa, con «datos de ejemplo», y Escape la cierra`);
  }
  // Desde la calle: el local de Nu Home, «Entrar a la sala» y el botón atrás del navegador
  await abrir(w, h, movil, false);
  const atras = await js(`(async () => { document.querySelector('#recorrer [data-id="nuhome"]').click(); await ${W(400)}; document.querySelector('#panel [data-entrar="nuhome"]').click(); await ${W(1500)};
    const dentro = location.hash === '#nuhome' && document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden;
    history.back(); await ${W(900)};
    return dentro && document.querySelector('#sala').hidden && !location.hash && !document.body.classList.contains('en-sala-propia'); })()`);
  ok(atras, 'desde su local, «Entrar a la sala» abre la sala propia de Nu Home y el botón atrás vuelve a la calle');
  // «Pasar a BiPlot HQ» entra a la oficina
  await abrir(w, h, movil, false, '#nuhome');
  await sleep(700);
  ok(await js(`(async () => { const z = document.querySelector('.zona-sala[data-zona="biplot"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
      document.querySelector('#sala-tarjeta [data-hq]').click(); await ${W(1000)};
      return document.querySelector('#sala').hidden && document.querySelector('#svg-escena').classList.contains('oficina-abierta') && location.hash === '#oficina'; })()`), '«Pasar a BiPlot HQ» sale de la sala y entra a la oficina');
  // El Archivo, el museo de BiPlot: del papel a hoy, una pieza de cada desarrollo, el fichero y el pedestal libre
  await abrir(w, h, movil, false, '#archivo');
  await sleep(900);
  const ar = await js(`(async () => { const PP = window.OFICINA_DATOS.salas.archivo.salaPropia, b = document.querySelector('#sala-barra');
    const zonas = [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona), quienes = [...document.querySelectorAll('.quien-sala')].map(q => q.dataset.quien);
    const r = { sala: document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden, nombre: document.querySelector('#sala-nombre').textContent, barra: b.hidden ? '' : b.textContent,
      ant: document.querySelector('#sala-ant').hidden ? '' : document.querySelector('#sala-ant span').textContent, sig: document.querySelector('#sala-sig').hidden ? '' : document.querySelector('#sala-sig span').textContent,
      faltan: Object.keys(PP.zonas).filter(z => !zonas.includes(z)).concat(PP.burbujas.map(x => x.quien).filter(q => !quienes.includes(q))), desborde: document.documentElement.scrollWidth > innerWidth };
    const t = document.querySelector('#sala-tarjeta'), abre = async (id) => { const z = document.querySelector('.zona-sala[data-zona="' + id + '"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)}; };
    const cierra = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)}; };
    await abre('papel');
    const fr = document.querySelector('#sala-frente');
    r.papel = { t: document.querySelector('#sala-frente-t')?.textContent, ceja: fr.querySelector('.frente-texto .ceja')?.textContent, cap: [...fr.querySelectorAll('a.sp-btn')].map(a => a.getAttribute('href') + ' ' + a.target).join(),
      tres: !!fr.querySelector('.v3d') && t.hidden };
    await cierra(); await abre('hoy');
    // (lo que es una imagen se abre de frente, con la sala oscurecida detrás: se sigue viendo)
    const f = document.querySelector('#sala-frente'), fl = f.querySelector('.frente-lamina')?.getBoundingClientRect(), velo = f.querySelector('.frente-velo');
    const va = velo ? getComputedStyle(velo).backgroundColor.match(/[\\d.]+/g) : null, alfa = va && va.length === 4 ? +va[3] : 1;
    r.hoy = { frente: !f.hidden && f.getAttribute('role') === 'dialog' && f.getAttribute('aria-modal') === 'true' && t.hidden, vb: f.querySelector('.frente-marco svg')?.getAttribute('viewBox'),
      detras: !document.querySelector('#sala').hidden && alfa > 0.4 && alfa < 0.85, cabe: !!fl && fl.left >= 0 && fl.right <= innerWidth + 1 && fl.top >= 0,
      foco: document.activeElement?.id, exp: document.querySelector('.zona-sala[data-zona="hoy"]').getAttribute('aria-expanded'),
      fases: f.querySelectorAll('.tarjeta-fases li').length, caras: f.querySelectorAll('.tarjeta-fases .avatar').length, hq: !!f.querySelector('[data-hq]'), desborde: document.documentElement.scrollWidth > innerWidth };
    await cierra();
    r.hoy.cierra = f.hidden && document.body.classList.contains('en-sala-propia') && location.hash === '#archivo' && document.activeElement?.getAttribute('data-zona') === 'hoy';
    await abre('linea');
    const mc = f.querySelector('.frente-marco'), lz = f.querySelector('.frente-lista'), sv = f.querySelector('.frente-marco svg')?.getBoundingClientRect();
    r.linea = { t: document.querySelector('#sala-frente-t')?.textContent, vb: f.querySelector('.frente-marco svg')?.getAttribute('viewBox'), hitos: f.querySelectorAll('.frente-lista .tarjeta-hitos li').length,
      lista: !!lz && getComputedStyle(lz).position === 'static' && lz.offsetHeight > 100, entera: !!sv && sv.left >= 0 && sv.right <= innerWidth + 1 && mc.scrollWidth <= mc.clientWidth + 1,
      desborde: document.documentElement.scrollWidth > innerWidth };
    await cierra();
    // Lo que es una foto se ve completo: el cuadro de BiPlot HQ el día que abrió
    const completa = async () => { const im = f.querySelector('.frente-marco img'); if (im && !(im.complete && im.naturalWidth)) await new Promise((listo) => { im.onload = im.onerror = listo; setTimeout(listo, 4000); });
      const rr = im ? im.getBoundingClientRect() : null;
      return { abierta: !f.hidden && t.hidden, img: im ? im.getAttribute('src') : '', carga: !!im && im.naturalWidth > 0, t: document.querySelector('#sala-frente-t')?.textContent, pie: f.querySelector('.frente-pie')?.textContent || '',
        entera: !!rr && Math.abs(rr.width / rr.height - im.naturalWidth / im.naturalHeight) < 0.02 && rr.left >= 0 && rr.right <= innerWidth + 1 && rr.top >= 0 && rr.width >= Math.min(innerWidth * 0.8, 600),
        hq: !!f.querySelector('[data-hq]'), sala: !!f.querySelector('[data-sala-ir]'), desborde: document.documentElement.scrollWidth > innerWidth }; };
    await abre('apertura'); r.apertura = await completa(); await cierra();
    // y los dos cuadros de la historia del equipo: la primera oficina, en dos pisos, y los diseños anteriores del dúo
    await abre('primera'); r.primera = await completa(); await cierra();
    await abre('disenos'); r.disenos = await completa(); await cierra();
    await abre('fundos');
    const img = f.querySelector('.frente-texto .tarjeta-img img');
    if (img && !(img.complete && img.naturalWidth)) await new Promise((listo) => { img.onload = img.onerror = listo; setTimeout(listo, 4000); });
    r.fundos = { t: document.querySelector('#sala-frente-t')?.textContent, img: img ? img.getAttribute('src') : '', carga: !!img && img.naturalWidth > 0, pie: f.querySelector('.frente-texto figcaption')?.textContent || '', sala: !!f.querySelector('[data-sala-ir="fundos"]'),
      tres: !!f.querySelector('.v3d') };
    // (su foto se toca y se abre en grande, completa, con los textos de la tarjeta)
    f.querySelector('.frente-texto [data-ver-foto]').click(); await ${W(300)};
    r.fundosFoto = await completa();
    await cierra();
    r.fundosFoto.cierra = f.hidden && t.hidden && document.body.classList.contains('en-sala-propia') && location.hash === '#archivo';
    // El fichero, desde la barra: todos los casos por rubro, con su buscador
    b.querySelector('[data-zona-ir="fichero"]').click(); await ${W(300)};
    const n = t.querySelectorAll('.archivo-grupo li').length, i = t.querySelector('.archivo-busca input'); i.value = 'restaurante'; i.dispatchEvent(new Event('input', { bubbles: true })); await ${W(50)};
    r.fichero = { t: document.querySelector('#sala-tarjeta-t')?.textContent, n, vis: [...t.querySelectorAll('.archivo-grupo:not([hidden]) li:not([hidden]) b')].map(x => x.textContent).join() };
    await cierra(); await abre('tuproyecto');
    r.turno = { cta: f.querySelector('a.bp-cta')?.getAttribute('href') || '', chat: !!f.querySelector('[data-abrir="chat:plotty"]'), tres: !!f.querySelector('.v3d') };
    await cierra();
    // La terminal, en 3D: gira sola sobre su pedestal; la pausa la detiene y los botones la giran, sin cerrar la vista
    await abre('terminal');
    const cara = () => { const p = [...f.querySelectorAll('.v3d-capa polygon')].find((e) => e.style.display !== 'none'); return p ? p.getAttribute('points') : ''; };
    const tv = f.querySelector('.v3d'), pausa = f.querySelector('[data-v3d="pausa"]');
    const g0 = cara(); await ${W(500)}; const g1 = cara();
    pausa.click(); await ${W(60)}; const q0 = cara(); await ${W(500)}; const q1 = cara();
    f.querySelector('[data-v3d="der"]').click(); await ${W(60)}; const q2 = cara();
    r.v3d = { svg: !!tv && tv.getAttribute('role') === 'img', caras: tv ? [...tv.querySelectorAll('.v3d-capa > *')].filter((e) => e.style.display !== 'none').length : 0, texto: document.querySelector('#sala-frente-t')?.textContent,
      gira: g0 !== g1, pausa: q0 === q1 && pausa.getAttribute('aria-pressed') === 'true' && pausa.textContent === 'Seguir girando', aMano: q2 !== q1, abierta: !f.hidden,
      cabe: (() => { const b = tv.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1 && b.top >= 0 && b.width >= Math.min(innerWidth * 0.8, 300); })(), desborde: document.documentElement.scrollWidth > innerWidth };
    await cierra();
    r.v3d.cierra = f.hidden && document.body.classList.contains('en-sala-propia');
    // Recorrer con Atlas
    const rec = () => ({ n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, guia: document.querySelector('#sala-capa .burbuja.de-guia')?.textContent || '' });
    b.querySelector('[data-recorrer]').click(); await ${W(1500)}; const p1 = rec();
    document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(1600)}; const p2 = rec();
    // «Ver más» en la parada de las diez fases las abre de frente; al cerrarla, el recorrido sigue en la misma parada
    const iHoy = PP.recorrido.findIndex(p => p.zona === 'hoy');
    for (let k = 1; k < iHoy; k++) { document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(600)}; }
    document.querySelector('#sala-barra [data-rec="mas"]').click(); await ${W(300)};
    const enHoy = { frente: !f.hidden, n: document.querySelector('[data-rec="n"]').textContent };
    await cierra();
    enHoy.sigue = f.hidden && b.classList.contains('recorriendo') && document.querySelector('[data-rec="n"]').textContent === enHoy.n && document.activeElement === document.querySelector('#sala-barra [data-rec="mas"]');
    await cierra();
    r.rec = { p1, p2, enHoy, iHoy, esperado: PP.recorrido.slice(0, 2).map(p => PP.textos.guia + p.texto), fin: !b.classList.contains('recorriendo') };
    return r; })()`);
  ok(ar.sala && ar.nombre === 'El Archivo' && /MUSEO DE BIPLOT/.test(ar.barra) && /Recorrer con Atlas/.test(ar.barra) && /Todos los casos/.test(ar.barra) && ar.ant === 'Tu proyecto aquí' && ar.sig === 'BiPlot.TV',
    'oficina/#archivo abre El Archivo, el museo de BiPlot: su barra con «Recorrer con Atlas» y «Todos los casos», entre la sala de ventas y BiPlot.TV');
  ok(!ar.faltan.length && !ar.desborde, 'en el museo están todas sus piezas y toda su gente' + (ar.faltan.length ? ' (faltan: ' + ar.faltan.join(', ') + ')' : ''));
  ok(ar.papel.t === 'Antes de todo esto, había una libreta' && ar.papel.ceja === '1985 · El papel' && ar.papel.cap === '../plotline.html#ch0 _blank' && ar.papel.tres,
    'la vitrina de la libreta se abre en 3D, con su texto de 1985 y su capítulo de «Seis décadas, la misma línea»');
  ok(ar.v3d.svg && ar.v3d.caras >= 15 && ar.v3d.texto === 'Todo cambio serio empieza por leer el proceso real' && ar.v3d.gira && ar.v3d.pausa && ar.v3d.aMano && ar.v3d.abierta && ar.v3d.cabe && !ar.v3d.desborde && ar.v3d.cierra,
    'la terminal gira en 3D sobre su pedestal: la pausa la detiene, los botones la giran y Escape la cierra');
  const hoyOk = ar.hoy.frente && ar.hoy.vb === '0 0 1000 440' && ar.hoy.detras && ar.hoy.cabe && ar.hoy.foco === 'sala-frente-t' && ar.hoy.exp === 'true' && !ar.hoy.desborde;
  ok(hoyOk, 'el mural de las diez fases se abre de frente y en grande, con la sala oscurecida detrás' + (hoyOk ? '' : ' ' + JSON.stringify(ar.hoy)));
  ok(ar.hoy.fases === 10 && ar.hoy.caras >= 10 && ar.hoy.hq && ar.hoy.cierra, 'debajo, quién lleva cada fase y «Pasar a BiPlot HQ»; Escape lo cierra sin salir del museo');
  ok(ar.linea.t === 'Así creció BiPlot' && ar.linea.vb === '0 0 1280 290' && ar.linea.hitos === 10 && ar.linea.lista === !!movil && ar.linea.entera && !ar.linea.desborde,
    'la línea de tiempo se abre de frente y entera, con sus 10 fechas' + (movil ? ' también en texto, debajo' : ''));
  ok(ar.apertura.abierta && /media\/salas\/archivo-hq-apertura\.webp$/.test(ar.apertura.img) && ar.apertura.carga && ar.apertura.entera && ar.apertura.t === 'Así abrió BiPlot HQ' &&
    ar.apertura.pie === 'BiPlot HQ · 25 sep 2026' && ar.apertura.hq && !ar.apertura.desborde, 'el cuadro de BiPlot HQ el día que abrió se abre de frente y completo, con «Pasar a BiPlot HQ»');
  ok(ar.primera.abierta && /media\/salas\/archivo-primera-oficina\.webp$/.test(ar.primera.img) && ar.primera.carga && ar.primera.entera && ar.primera.t === 'BiPlot HQ, en dos pisos' &&
    ar.primera.pie === 'BiPlot HQ · 25 sep 2026' && ar.primera.hq && !ar.primera.desborde, 'la primera oficina, en dos pisos, se abre de frente y completa, con «Pasar a BiPlot HQ»');
  ok(ar.disenos.abierta && /media\/salas\/archivo-disenos-anteriores\.webp$/.test(ar.disenos.img) && ar.disenos.carga && ar.disenos.entera && ar.disenos.t === 'The Architect y The Engine, antes' &&
    ar.disenos.pie === 'The Architect y The Engine · 25 sep – 7 oct 2026' && ar.disenos.hq && !ar.disenos.desborde, 'los diseños anteriores de The Architect y The Engine se abren de frente y completos');
  ok(ar.fundos.t === 'La escritura inscrita' && /media\/salas\/fundos-5-postventa\.webp$/.test(ar.fundos.img) && ar.fundos.carga && /^Fundos 360 · Postventa/.test(ar.fundos.pie) && ar.fundos.sala && ar.fundos.tres,
    'la escritura de Fundos 360 gira en 3D, con su pantalla real y «Entrar a su sala»');
  ok(ar.fundosFoto.abierta && /media\/salas\/fundos-5-postventa\.webp$/.test(ar.fundosFoto.img) && ar.fundosFoto.carga && ar.fundosFoto.entera && ar.fundosFoto.t === 'La escritura inscrita' &&
    /datos de ejemplo/.test(ar.fundosFoto.pie) && ar.fundosFoto.sala && !ar.fundosFoto.desborde && ar.fundosFoto.cierra, 'al tocar su pantalla real, se abre en grande y completa, con su tarjeta al lado, y Escape vuelve al museo');
  ok(ar.fichero.t === 'Todos los casos tienen su carpeta' && ar.fichero.n === 6 && ar.fichero.vis === 'Haru 360', 'el fichero, desde la barra, lista los 6 casos por rubro y los busca (' + ar.fichero.vis + ')');
  ok(/^https:\/\/wa\.me\/\d+\?text=/.test(ar.turno.cta) && ar.turno.chat && ar.turno.tres, 'el pedestal libre gira en 3D y lleva «Agenda tu diagnóstico» (el WhatsApp de BiPlot) y «Conversar con Plotty»');
  ok(ar.rec.p1.n === '1 de 15' && ar.rec.p1.t === 'La entrada' && ar.rec.p2.t === '1985 · La libreta' && ar.rec.p1.guia === ar.rec.esperado[0] && ar.rec.p2.guia === ar.rec.esperado[1] && ar.rec.fin,
    '«Recorrer con Atlas» va de la entrada a la libreta, Atlas habla en cada parada y Escape lo termina');
  ok(ar.rec.enHoy.frente && ar.rec.enHoy.n === (ar.rec.iHoy + 1) + ' de 15' && ar.rec.enHoy.sigue, '«Ver más» en la parada de las diez fases las abre de frente, y al cerrarla el recorrido sigue en la misma parada');
  ok(await js(`(async () => { const z = document.querySelector('.zona-sala[data-zona="fundos"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(300)};
      document.querySelector('#sala-frente [data-sala-ir="fundos"]').click(); await ${W(700)};
      return location.hash === '#fundos' && document.querySelector('#sala-nombre').textContent === 'Fundos 360' && document.body.classList.contains('en-sala-propia'); })()`), '«Entrar a su sala» pasa del museo a la sala de Fundos 360');
  // La sala de ventas de BiPlot, en el local libre de la calle principal: se entra desde su vista previa en la calle, se
  // recorre con Plotty (termina en la mesa de Lupe), Atlas ve el panorama sobre la maqueta y lo que es imagen se abre de frente
  await abrir(w, h, movil, false, '');
  await sleep(700);
  const vt = await js(`(async () => { const PP = window.OFICINA_DATOS.proyectos.find(p => p.id === 'libre').salaPropia;
    document.querySelector('#recorrer [data-id="libre"]').click(); await ${W(900)};
    const r = { vista: document.querySelector('#panel-titulo')?.textContent, boton: document.querySelector('#panel [data-entrar="libre"]')?.textContent || '', chat: !!document.querySelector('#panel .chat') };
    document.querySelector('#panel [data-entrar="libre"]').click(); await ${W(1500)};
    const b = document.querySelector('#sala-barra');
    const zonas = [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona), quienes = [...document.querySelectorAll('.quien-sala')].map(q => q.dataset.quien);
    Object.assign(r, { hash: location.hash, sala: document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden, nombre: document.querySelector('#sala-nombre').textContent,
      barra: b.hidden ? '' : b.textContent, ant: document.querySelector('#sala-ant span')?.textContent, sig: document.querySelector('#sala-sig span')?.textContent,
      faltan: Object.keys(PP.zonas).filter(z => !zonas.includes(z)).concat(PP.burbujas.map(x => x.quien).filter(q => !quienes.includes(q))), desborde: document.documentElement.scrollWidth > innerWidth });
    const t = document.querySelector('#sala-tarjeta'), f = document.querySelector('#sala-frente');
    const abre = async (id) => { const z = document.querySelector('.zona-sala[data-zona="' + id + '"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(350)}; };
    const cierra = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)}; };
    // La lista de precios, de frente, con «Agenda tu diagnóstico» (el WhatsApp de BiPlot, desde la sala de ventas)
    await abre('precios');
    r.precios = { frente: !f.hidden && t.hidden, t: document.querySelector('#sala-frente-t')?.textContent, vb: f.querySelector('.frente-marco svg')?.getAttribute('viewBox'),
      cta: decodeURIComponent(f.querySelector('a.bp-cta')?.getAttribute('href') || ''), sitio: f.querySelector('a.sp-btn[href="../#precios"]')?.target || '' };
    await cierra();
    // Cómo avanza tu proyecto: las diez fases y Atlas, que las ve todas a la vez
    await abre('avance');
    r.avance = { frente: !f.hidden, fases: f.querySelectorAll('.tarjeta-fases li').length, atlas: f.querySelector('.tarjeta-fases .fase-360')?.textContent || '' };
    await cierra();
    // La ventana a la calle: un botón por vecino, a su sala
    await abre('vecinos');
    r.vecinos = [...f.querySelectorAll('[data-sala-ir]')].map(x => x.getAttribute('data-sala-ir')).join();
    await cierra();
    // La mesa de Lupe: su tarjeta, con «Agenda tu diagnóstico» y «Conversar con Plotty»
    await abre('diagnostico');
    r.lupe = { tarjeta: !t.hidden && f.hidden, t: document.querySelector('#sala-tarjeta-t')?.textContent, cta: !!t.querySelector('a.bp-cta'), chat: !!t.querySelector('[data-abrir="chat:plotty"]') };
    await cierra();
    r.lupe.cierra = t.hidden && document.body.classList.contains('en-sala-propia');
    // Atlas, sobre la maqueta, habla al tocarlo
    const q = document.querySelector('.quien-sala[data-quien="atlas"]'); q.focus(); q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(500)};
    r.atlas = [...document.querySelectorAll('#sala-capa .burbuja')].map(x => x.textContent).join(' | ');
    // Recorrer con Plotty: de la entrada a la sala de espera, y la última parada es la mesa de Lupe
    const rec = () => ({ n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, guia: document.querySelector('#sala-capa .burbuja.de-guia')?.textContent || '' });
    b.querySelector('[data-recorrer]').click(); await ${W(1500)}; const p1 = rec();
    document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(1600)}; const p2 = rec();
    for (let k = 2; k < PP.recorrido.length; k++) { document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(500)}; }
    const pn = rec();
    await cierra();
    r.rec = { p1, p2, pn, esperado: PP.recorrido.slice(0, 2).map(p => PP.textos.guia + p.texto), total: PP.recorrido.length, fin: !b.classList.contains('recorriendo') };
    return r; })()`);
  ok(vt.vista === 'Tu proyecto aquí' && vt.boton === 'Entrar a la sala de ventas' && vt.chat, 'en la calle, el local «Tu proyecto aquí» ofrece «Entrar a la sala de ventas» y sigue con la conversación con Plotty');
  ok(vt.hash === '#libre' && vt.sala && vt.nombre === 'Tu proyecto aquí' && /SALA DE VENTAS DE BIPLOT/.test(vt.barra) && /Recorrer con Plotty/.test(vt.barra) && /Lista de precios/.test(vt.barra) && vt.ant === 'Rococoro.studio' && vt.sig === 'El Archivo',
    'oficina/#libre es la sala de ventas de BiPlot: su barra con «Recorrer con Plotty» y «Lista de precios», entre Rococoro.studio y El Archivo');
  ok(!vt.faltan.length && !vt.desborde, 'en la sala de ventas están todas sus zonas y toda su gente, Atlas incluido' + (vt.faltan.length ? ' (faltan: ' + vt.faltan.join(', ') + ')' : ''));
  ok(vt.precios.frente && vt.precios.t === 'Precios claros, sin letra chica' && vt.precios.vb === '0 0 1000 470' && /^https:\/\/wa\.me\/\d+\?text=Hola BiPlot, vengo de la sala de ventas/.test(vt.precios.cta) && vt.precios.sitio === '_blank',
    'la lista de precios se abre de frente, con «Agenda tu diagnóstico» (el WhatsApp de BiPlot) y los precios del sitio');
  ok(vt.avance.frente && vt.avance.fases === 11 && /Atlas ve las diez a la vez/.test(vt.avance.atlas), 'cómo avanza tu proyecto: las diez fases con quién las lleva, y Atlas, que las ve todas a la vez');
  ok(vt.vecinos === 'nuhome,fundos,haru,eleven,rumbo,rococoro', 'la ventana a la calle lleva a la sala de cada vecino (' + vt.vecinos + ')');
  ok(vt.lupe.tarjeta && vt.lupe.t === 'La primera sesión es sin costo' && vt.lupe.cta && vt.lupe.chat && vt.lupe.cierra, 'la mesa de Lupe abre su tarjeta con «Agenda tu diagnóstico» y «Conversar con Plotty», y Escape la cierra');
  ok(/Atlas · 360°/.test(vt.atlas) && /Desde aquí arriba se ve todo/.test(vt.atlas), 'Atlas, sobre la maqueta, dice que desde arriba se ve todo');
  ok(vt.rec.p1.n === '1 de ' + vt.rec.total && vt.rec.p1.t === 'La entrada' && vt.rec.p2.t === 'La sala de espera' && vt.rec.p1.guia === vt.rec.esperado[0] && vt.rec.p2.guia === vt.rec.esperado[1] &&
    vt.rec.pn.t === 'La mesa de Lupe' && vt.rec.fin, '«Recorrer con Plotty» va de la entrada a la sala de espera, Plotty habla en cada parada y termina en la mesa de Lupe');
  if (!tvPausa) {
    // BiPlot.TV, el canal de BiPlot, en su edificio de la plaza: se entra desde el botón del menú (su vista previa trae la
    // programación); adentro, la cartelera, el estreno con su video, la pantalla del centro de frente, el camarín y Aby
    await abrir(w, h, movil, false, '');
    await sleep(700);
    const tvr = await js(`(async () => { const PP = window.OFICINA_DATOS.salas.tv.salaPropia, boton = document.querySelector('#recorrer .menu-tv');
      const r = { menu: boton ? boton.textContent : '' };
      boton.click(); await ${W(900)};
      Object.assign(r, { vista: document.querySelector('#panel-titulo')?.textContent, entrar: document.querySelector('#panel [data-entrar="tv"]')?.textContent || '',
        programas: document.querySelectorAll('#panel .programa[data-grande]').length });
      document.querySelector('#panel [data-entrar="tv"]').click(); await ${W(1500)};
      const b = document.querySelector('#sala-barra'), dib = document.querySelector('#sala-dibujo');
      const zonas = [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona), quienes = [...document.querySelectorAll('.quien-sala')].map(q => q.dataset.quien);
      Object.assign(r, { hash: location.hash, sala: document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden, nombre: document.querySelector('#sala-nombre').textContent,
        barra: b.hidden ? '' : b.textContent, primero: b.querySelector('.sp-acciones button')?.textContent || '', ant: document.querySelector('#sala-ant span')?.textContent, sig: document.querySelector('#sala-sig span')?.textContent,
        faltan: Object.keys(PP.zonas).filter(z => !zonas.includes(z)).concat(PP.burbujas.map(x => x.quien).filter(q => !quienes.includes(q))), desborde: document.documentElement.scrollWidth > innerWidth,
        repes: dib.querySelectorAll('.loc-repe').length, cinta: dib.querySelectorAll('.loc-led').length, marcas: dib.innerHTML.includes('§') });
      const t = document.querySelector('#sala-tarjeta'), f = document.querySelector('#sala-frente');
      const abre = async (id) => { const z = document.querySelector('.zona-sala[data-zona="' + id + '"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(350)}; };
      const cierra = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)}; };
      // La cartelera: toda la programación, y cada video lleva a su tarjeta (el estreno, con su video en los dos formatos)
      await abre('cartelera');
      r.cartelera = { t: document.querySelector('#sala-tarjeta-t')?.textContent, n: t.querySelectorAll('.programa[data-zona-ir]').length };
      t.querySelector('.programa[data-zona-ir="estreno"]').click(); await ${W(400)};
      const g = t.querySelector('[data-grande]');
      r.estreno = { t: document.querySelector('#sala-tarjeta-t')?.textContent, video: t.querySelector('video')?.getAttribute('data-src') || '', h: g?.getAttribute('data-grande') || '', v: g?.getAttribute('data-grande-v') || '' };
      await cierra();
      // Un capítulo de cliente, en la columna de los capítulos: su tarjeta, su video en los dos formatos y su sala
      await abre('vendido');
      const gv = t.querySelector('[data-grande]');
      r.capitulo = { t: document.querySelector('#sala-tarjeta-t')?.textContent, ceja: t.querySelector('.ceja')?.textContent, h: gv?.getAttribute('data-grande') || '', v: gv?.getAttribute('data-grande-v') || '',
        sala: t.querySelector('[data-sala-ir]')?.getAttribute('data-sala-ir') || '' };
      await cierra();
      // La pantalla del centro, como en la NBA: se abre de frente, con el marcador, sus seis repeticiones y su tarjeta
      await abre('marcador');
      r.marcador = { frente: !f.hidden && t.hidden, t: document.querySelector('#sala-frente-t')?.textContent, vb: f.querySelector('.frente-marco svg')?.getAttribute('viewBox'),
        repes: f.querySelectorAll('.frente-marco image').length, botones: [...f.querySelectorAll('.tarjeta-botones button')].map(x => x.textContent).join(' | '), marcas: f.innerHTML.includes('§'),
        desborde: document.documentElement.scrollWidth > innerWidth };
      await cierra();
      r.marcador.cierra = f.hidden && document.body.classList.contains('en-sala-propia') && location.hash === '#tv';
      // El camarín: el único coral de la sala, «Agenda tu diagnóstico», y «Conversar con Plotty»
      await abre('camarin');
      r.camarin = { cta: t.querySelector('a.bp-cta')?.getAttribute('href') || '', chat: !!t.querySelector('[data-abrir="chat:plotty"]') };
      await cierra();
      // Recorrer con Aby: quince paradas, y la cuarta es la pantalla del centro
      const rec = () => ({ n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, guia: document.querySelector('#sala-capa .burbuja.de-guia')?.textContent || '' });
      b.querySelector('[data-recorrer]').click(); await ${W(1500)}; const p1 = rec();
      for (let k = 1; k < 4; k++) { document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(700)}; }
      await ${W(900)};
      const p4 = rec();
      await cierra();
      r.rec = { p1, p4, esperado: [PP.recorrido[0], PP.recorrido[3]].map(p => PP.textos.guia + p.texto), fin: !b.classList.contains('recorriendo') };
      // «Prender la tele», el primer botón de la barra: la prende en el 01 y, al apagarla, el foco vuelve al botón
      const tele = document.querySelector('#tele'), pb = b.querySelector('[data-tele-prender]');
      pb.click(); await ${W(500)};
      r.barraTele = { on: !tele.hidden, n: tele.querySelector('.tele-osd [data-t="n"]').textContent, nombre: tele.querySelector('.tele-osd [data-t="nombre"]').textContent };
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await ${W(300)};
      Object.assign(r.barraTele, { off: tele.hidden, foco: document.activeElement === pb });
      return r; })()`);
    ok(tvr.menu === 'Ver BiPlot.TV, el canal' && tvr.vista === 'El canal de BiPlot' && tvr.entrar === 'Entrar al canal' && tvr.programas === 10,
      'el botón «Ver BiPlot.TV, el canal» abre su vista previa, con «Entrar al canal» y los 10 videos de su programación (' + tvr.programas + ')');
    ok(tvr.hash === '#tv' && tvr.sala && tvr.nombre === 'BiPlot.TV' && /EL CANAL DE BIPLOT/.test(tvr.barra) && tvr.primero === 'Prender la tele' && /Recorrer con Aby/.test(tvr.barra) &&
      !/Toda la programación/.test(tvr.barra) && tvr.ant === 'El Archivo' && tvr.sig === 'BiPlot.Play',
      'oficina/#tv es BiPlot.TV: su barra parte con «Prender la tele», después «Recorrer con Aby», y sus salas vecinas son El Archivo y BiPlot.Play');
    ok(tvr.barraTele.on && tvr.barraTele.n === '01' && tvr.barraTele.nombre === 'BiPlot en 30 segundos' && tvr.barraTele.off && tvr.barraTele.foco,
      '«Prender la tele», en la barra del canal, la prende en el 01 (BiPlot en 30 segundos) y, al apagarla, el foco vuelve al botón');
    ok(!tvr.faltan.length && !tvr.desborde && !tvr.marcas, 'en el canal están todas sus zonas y toda su gente, sin marcas §…§' + (tvr.faltan.length ? ' (faltan: ' + tvr.faltan.join(', ') + ')' : ''));
    ok(tvr.repes === 6 && tvr.cinta === 2, 'la pantalla del centro pasa sus 6 repeticiones y sus dos anillos llevan la cinta que corre');
    ok(tvr.cartelera.t === 'Toda la programación' && tvr.cartelera.n === 10 && tvr.estreno.t === '¿Cómo te comes un elefante?' && /media\/tv\/un-bocado-a-la-vez-h\.mp4$/.test(tvr.estreno.video) &&
      /media\/tv\/un-bocado-a-la-vez-h\.mp4$/.test(tvr.estreno.h) && /media\/tv\/un-bocado-a-la-vez-v\.mp4$/.test(tvr.estreno.v), 'la cartelera lista los 10 videos y el estreno abre su tarjeta con su video, en horizontal y en vertical');
    ok(tvr.capitulo.t === 'La misma parcela, dos compradores' && tvr.capitulo.ceja === 'Capítulo · Fundos 360' && /media\/tv\/vendido-dos-veces-h\.mp4$/.test(tvr.capitulo.h) &&
      /media\/tv\/vendido-dos-veces-v\.mp4$/.test(tvr.capitulo.v) && tvr.capitulo.sala === 'fundos', 'el capítulo «Vendido dos veces», en la columna de los capítulos, abre su tarjeta con su video en los dos formatos y la sala de Fundos');
    ok(tvr.marcador.frente && tvr.marcador.t === 'Las mejores jugadas, al centro de la cancha' && tvr.marcador.vb === '0 0 1280 720' && tvr.marcador.repes === 6 &&
      tvr.marcador.botones === 'Prender la tele | Toda la programación' && !tvr.marcador.marcas && !tvr.marcador.desborde && tvr.marcador.cierra,
      'la pantalla del centro se abre de frente: el marcador, sus 6 repeticiones, «Prender la tele» y «Toda la programación»; Escape la cierra');
    ok(/^https:\/\/wa\.me\/\d+\?text=/.test(tvr.camarin.cta) && tvr.camarin.chat, 'el camarín lleva «Agenda tu diagnóstico» (el WhatsApp de BiPlot) y «Conversar con Plotty»');
    ok(tvr.rec.p1.n === '1 de 15' && tvr.rec.p1.t === 'La cartelera' && tvr.rec.p4.n === '4 de 15' && tvr.rec.p4.t === 'La pantalla del centro' &&
      tvr.rec.p1.guia === tvr.rec.esperado[0] && tvr.rec.p4.guia === tvr.rec.esperado[1] && tvr.rec.fin, '«Recorrer con Aby» va de la cartelera a la pantalla del centro (4 de 15), Aby habla en cada parada y Escape lo termina');
  } else {
    // Entre temporadas: el menú y la vista previa del canal, sin tele ni programación; adentro, ningún video: cada pantalla
    // dice «Nueva temporada · Próximamente», la cartelera no tiene programas, el estreno va sin video, el marcador en cero,
    // la mini tele escondida y el recorrido con Aby
    await abrir(w, h, movil, false, '');
    await sleep(700);
    const tp = await js(`(async () => { const PP = window.OFICINA_DATOS.salas.tv.salaPropia, boton = document.querySelector('#recorrer .menu-tv'), m = document.querySelector('#mini-tele');
      const r = { menu: boton ? boton.textContent : '', lugar: [...document.querySelectorAll('#recorrer [data-id="tv"]:not(.menu-tv)')].map((e) => e.textContent).join(' '), mini: !!m && m.offsetParent !== null };
      boton.click(); await ${W(900)};
      const p = document.querySelector('#panel');
      Object.assign(r, { vista: document.querySelector('#panel-titulo')?.textContent, entrar: p.querySelector('[data-entrar="tv"]')?.textContent || '', prender: !!p.querySelector('[data-tele-prender]'),
        programas: p.querySelectorAll('.programa').length, texto: p.textContent });
      p.querySelector('[data-entrar="tv"]').click(); await ${W(1500)};
      const b = document.querySelector('#sala-barra'), dib = document.querySelector('#sala-dibujo'), quienes = [...document.querySelectorAll('.quien-sala')].map(q => q.dataset.quien);
      Object.assign(r, { hash: location.hash, nombre: document.querySelector('#sala-nombre').textContent, barra: b.hidden ? '' : b.textContent, prenderBarra: !!b.querySelector('[data-tele-prender]'),
        zonas: [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona).join(' '), faltan: PP.burbujas.map(x => x.quien).filter(q => !quienes.includes(q)),
        imagenes: dib.querySelectorAll('image[href*="tv/pantalla"]').length, letreros: (dib.innerHTML.match(/Próximamente/g) || []).length, repes: dib.querySelectorAll('.loc-repe').length,
        marcas: dib.innerHTML.includes('§'), desborde: document.documentElement.scrollWidth > innerWidth, miniSala: !!m && m.offsetParent !== null });
      const t = document.querySelector('#sala-tarjeta'), f = document.querySelector('#sala-frente');
      const abre = async (id) => { const z = document.querySelector('.zona-sala[data-zona="' + id + '"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(350)}; };
      const cierra = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)}; };
      await abre('cartelera');
      r.cartelera = { t: document.querySelector('#sala-tarjeta-t')?.textContent, programas: t.querySelectorAll('.programa').length, prender: !!t.querySelector('[data-tele-prender]') };
      await cierra();
      await abre('estreno');
      r.estreno = { t: document.querySelector('#sala-tarjeta-t')?.textContent, videos: t.querySelectorAll('video, [data-grande]').length };
      await cierra();
      await abre('marcador');
      r.marcador = { frente: !f.hidden && t.hidden, imagenes: f.querySelectorAll('.frente-marco image').length, texto: f.querySelector('.frente-marco')?.textContent || '',
        botones: [...f.querySelectorAll('.tarjeta-botones button')].map(x => x.textContent).join(' | '), marcas: f.innerHTML.includes('§') };
      await cierra();
      const rec = () => ({ n: document.querySelector('[data-rec="n"]').textContent, t: document.querySelector('[data-rec="t"]').textContent, guia: document.querySelector('#sala-capa .burbuja.de-guia')?.textContent || '' });
      b.querySelector('[data-recorrer]').click(); await ${W(1500)}; const p1 = rec();
      await cierra();
      r.rec = { p1, total: PP.recorrido.length, esperado: PP.textos.guia + PP.recorrido[0].texto, fin: !b.classList.contains('recorriendo') };
      return r; })()`);
    ok(tp.menu === 'Ver BiPlot.TV, el canal' && /Próximamente/.test(tp.lugar) && !tp.mini && tp.vista === 'El canal de BiPlot' && tp.entrar === 'Entrar al canal' && !tp.prender && !tp.programas && /nueva temporada/.test(tp.texto),
      'entre temporadas, el canal está en el menú como «Próximamente», sin mini tele, y su vista previa sólo lleva a «Entrar al canal», sin tele ni programación (' + tp.lugar + ')');
    ok(tp.hash === '#tv' && tp.nombre === 'BiPlot.TV' && /Recorrer con Aby/.test(tp.barra) && !tp.prenderBarra && tp.zonas === 'cartelera estreno set marcador guion camarin' && !tp.faltan.length && !tp.miniSala,
      'adentro, la barra lleva «Recorrer con Aby» sin «Prender la tele», y están el set, el guion, el camarín, la cartelera, la pantalla grande y el marcador, sin zonas de videos (' + tp.zonas + ')');
    ok(!tp.imagenes && tp.letreros >= 10 && !tp.repes && !tp.marcas && !tp.desborde, 'ninguna pantalla del canal muestra un video viejo: todas dicen «Nueva temporada · Próximamente» (' + tp.letreros + ')');
    ok(tp.cartelera.t === 'La nueva temporada, próximamente' && !tp.cartelera.programas && !tp.cartelera.prender && tp.estreno.t === 'Aquí se estrena la nueva temporada' && !tp.estreno.videos,
      'la cartelera anuncia la nueva temporada, sin programas ni «Prender la tele», y la pantalla grande va sin video');
    ok(tp.marcador.frente && !tp.marcador.imagenes && /NUEVA TEMPORADA · PRÓXIMAMENTE/.test(tp.marcador.texto) && /Vuelven con la nueva temporada/.test(tp.marcador.texto) && tp.marcador.botones === 'La cartelera' && !tp.marcador.marcas,
      'la pantalla del centro se abre de frente con el marcador en cero, sin repeticiones, y lleva a la cartelera');
    ok(tp.rec.p1.n === '1 de ' + tp.rec.total && tp.rec.total === 6 && tp.rec.p1.t === 'La cartelera' && tp.rec.p1.guia === tp.rec.esperado && tp.rec.fin, '«Recorrer con Aby» parte en la cartelera (1 de 6), Aby habla y Escape lo termina');
  }
  // BiPlot.Play, la sala de juegos, en su edificio de la plaza: se entra desde su vista previa (el botón del menú); adentro,
  // la pantalla de La visita, el muro de los pasos, una máquina por minijuego (cada una lo juega suelto: play/#juego=<id>),
  // al final las de Fundos 360 y Nu Home 360, y el canje de premios
  await abrir(w, h, movil, false, '');
  await sleep(700);
  const pl = await js(`(async () => { const PP = window.OFICINA_DATOS.salas.play.salaPropia;
    document.querySelector('#recorrer .menu-play').click(); await ${W(900)};
    for (let i = 0; i < 40 && !document.querySelector('#panel [data-vista-sala="play"] svg'); i++) await ${W(100)};
    const r = { vista: document.querySelector('#panel-titulo')?.textContent, jugar: document.querySelector('#panel a.bp-btn.primario')?.getAttribute('href'),
      entrar: document.querySelector('#panel [data-entrar="play"]')?.textContent || '', previa: !!document.querySelector('#panel [data-vista-sala="play"] svg') };
    document.querySelector('#panel [data-entrar="play"]').click(); await ${W(1500)};
    const b = document.querySelector('#sala-barra'), dib = document.querySelector('#sala-dibujo');
    const zonas = [...document.querySelectorAll('.zona-sala')].map(z => z.dataset.zona), quienes = [...document.querySelectorAll('.quien-sala')].map(q => q.dataset.quien);
    Object.assign(r, { hash: location.hash, sala: document.body.classList.contains('en-sala-propia') && document.querySelector('#panel').hidden, nombre: document.querySelector('#sala-nombre').textContent,
      barra: b.hidden ? '' : b.textContent, primero: b.querySelector('.sp-acciones a')?.getAttribute('href') || '', ant: document.querySelector('#sala-ant span')?.textContent, sig: document.querySelector('#sala-sig').hidden,
      faltan: Object.keys(PP.zonas).filter(z => !zonas.includes(z)).concat(PP.burbujas.map(x => x.quien).filter(q => !quienes.includes(q))), desborde: document.documentElement.scrollWidth > innerWidth,
      marcas: dib.innerHTML.includes('§'), pantalla: [...dib.querySelectorAll('image')].some(i => /\\/play\\/pantalla-visita\\.webp$/.test(i.getAttribute('href'))) });
    const t = document.querySelector('#sala-tarjeta');
    const abre = async (id) => { const z = document.querySelector('.zona-sala[data-zona="' + id + '"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(350)}; };
    const cierra = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(150)}; };
    // Cada máquina juega su minijuego suelto, y también lleva a La visita completa
    r.maquinas = {};
    for (const id of ['cronometro', 'caminos', 'planilla', 'linea', 'lunes', 'bichos', 'cosecha', 'fundos', 'nuhome']) {
      await abre(id);
      r.maquinas[id] = [...t.querySelectorAll('.tarjeta-botones a')].map(a => a.getAttribute('href')).join(' ');
      await cierra();
    }
    await abre('premios');
    r.premios = { t: document.querySelector('#sala-tarjeta-t')?.textContent, cta: t.querySelector('a.bp-cta')?.getAttribute('href') || '' };
    await cierra();
    // Recorrer con Plotty: la primera parada, con lo que dice Plotty
    const rec = () => ({ n: document.querySelector('[data-rec="n"]').textContent, guia: document.querySelector('#sala-capa .burbuja.de-guia')?.textContent || '' });
    b.querySelector('[data-recorrer]').click(); await ${W(1500)}; r.rec = rec();
    await cierra();
    r.rec.esperado = PP.textos.guia + PP.recorrido[0].texto; r.rec.total = PP.recorrido.length; r.rec.fin = !b.classList.contains('recorriendo');
    return r; })()`);
  ok(pl.vista === 'La visita: un problema de punta a punta' && pl.jugar === 'play/' && pl.entrar === 'Entrar a la sala de juegos' && pl.previa,
    'el botón «Jugar en BiPlot.Play» abre su vista previa: la sala por dentro, «Jugar La visita» (play/) y «Entrar a la sala de juegos»');
  ok(pl.hash === '#play' && pl.sala && pl.nombre === 'BiPlot.Play' && /LA SALA DE JUEGOS DE BIPLOT/.test(pl.barra) && pl.primero === 'play/' && /Recorrer con Plotty/.test(pl.barra) &&
    pl.ant === 'BiPlot.TV' && pl.sig, 'oficina/#play es BiPlot.Play: su barra parte con «Jugar La visita», después «Recorrer con Plotty», y la sala vecina es BiPlot.TV');
  ok(!pl.faltan.length && !pl.desborde && !pl.marcas && pl.pantalla, 'en la sala de juegos están todas sus zonas y toda su gente, la pantalla de La visita y ninguna marca §…§' + (pl.faltan.length ? ' (faltan: ' + pl.faltan.join(', ') + ')' : ''));
  ok(Object.entries(pl.maquinas).every(([id, h]) => h === 'play/#juego=' + id + ' play/'), 'cada una de las nueve máquinas (las siete de los pasos y las de Fundos 360 y Nu Home 360) juega su minijuego suelto (play/#juego=…) y lleva a La visita' +
    (Object.entries(pl.maquinas).some(([id, h]) => h !== 'play/#juego=' + id + ' play/') ? ' (' + JSON.stringify(pl.maquinas) + ')' : ''));
  ok(pl.premios.t === 'El premio mayor: tu diagnóstico' && /^https:\/\/wa\.me\/\d+\?text=/.test(pl.premios.cta), 'el canje de premios lleva al premio mayor: «Agenda tu diagnóstico» (el WhatsApp de BiPlot)');
  ok(pl.rec.n === '1 de ' + pl.rec.total && pl.rec.guia === pl.rec.esperado && pl.rec.fin, '«Recorrer con Plotty» parte en la primera de sus ' + pl.rec.total + ' paradas, Plotty habla y Escape lo termina');
  // Un minijuego suelto (play/#juego=lunes): se juega fuera de La visita y «Volver a la sala de juegos» lleva de vuelta a oficina/#play
  {
    const listo = new Promise((r) => { cargada = r; setTimeout(r, 15000); });
    await cdp('Page.navigate', { url: url + 'play/#juego=lunes' });
    await listo; cargada = null;
    const s = await js(`(async () => { for (let i = 0; i < 60 && !document.querySelector('.jv-pant [data-y=saltar]'); i++) await ${W(200)};
      return { k: document.querySelector('.jv-pant .jv-k')?.textContent, volver: document.querySelector('.jv-pant [data-y=saltar]')?.textContent, barra: document.querySelector('[data-x=cerrar]')?.textContent }; })()`);
    const vuelta = new Promise((r) => { cargada = r; setTimeout(r, 15000); });
    await js("document.querySelector('.jv-pant [data-y=saltar]').click(), true");
    await vuelta; cargada = null;
    for (let i = 0; i < 60; i++) { try { if (await js("document.querySelectorAll('.zona-sala').length > 5")) break; } catch { /* navegando */ } await sleep(250); }
    const de = await js("({ hash: location.hash, ruta: location.pathname, sala: document.querySelector('#sala-nombre')?.textContent })");
    ok(s.k === 'E5 · Construir por rebanadas' && s.volver === 'Volver a la sala de juegos' && s.barra === 'Salir' && de.hash === '#play' && /\/oficina\/$/.test(de.ruta) && de.sala === 'BiPlot.Play',
      'play/#juego=lunes juega El Lunes suelto, con su paso (E5), y «Volver a la sala de juegos» lleva de vuelta a BiPlot.Play (' + de.ruta + de.hash + ')');
  }
  if (!tvPausa) {
    // La tele de BiPlot.TV: todo «Ver con sonido» se ve en ella, con su control remoto (en el celular, la barra de abajo), toda
    // la programación y el último canal, «Tu proyecto». Se prueba la tele, no el video: donde el navegador no trae H.264 (la
    // nube) los videos no cargan, así que el final de un video se simula
    // (se carga la página de nuevo y se entra al canal por su enlace: ir a #tv estando en #tv no recarga la página)
    const alCanal = `(async () => { location.hash = '#tv'; for (let i = 0; i < 60 && !document.querySelector('.zona-sala[data-zona="estreno"]'); i++) await ${W(200)}; await ${W(700)}; return true; })()`;
    await abrir(w, h, movil, false, '');
    await js(alCanal);
    const te = await js(`(async () => {
      const PP = window.OFICINA_DATOS.salas.tv.salaPropia, Z = PP.zonas, P = {};
      window.OFICINA_DATOS.proyectos.forEach((p) => { P[p.id] = p; });
      const canales = Z.cartelera.programas.map((id) => typeof Z[id].video === 'string' ? P[Z[id].video].media : Z[id].video);
      const tele = document.querySelector('#tele'), src = () => tele.querySelector('.tele-video')?.getAttribute('src') || '';
      const visible = (s) => [...tele.querySelectorAll(s)].filter((x) => x.offsetParent !== null);
      const tecla = async (k) => { (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); await ${W(650)}; };
      const vert = ${movil}, r = { lightbox: !!document.querySelector('#lightbox'), esperado: canales.map((c) => vert ? c.v : c.h), orden: Z.cartelera.programas.join(' ') };
      // Todo «Ver con sonido» de la oficina (los casos y el teaser de la recepción) está en la programación
      r.fuera = window.OFICINA_DATOS.proyectos.filter((p) => p.media).map((p) => p.media.h).concat(['../assets/casos/teaser-biplot-h.mp4']).filter((h) => !canales.some((c) => c.h === h));
      // El estreno: su tarjeta y «Ver con sonido»
      const z = document.querySelector('.zona-sala[data-zona="estreno"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(500)};
      const g = document.querySelector('#sala-tarjeta [data-grande]'); g.click(); await ${W(400)};
      r.abre = { visible: !tele.hidden, modal: tele.getAttribute('aria-modal'), src: src(), foco: tele.contains(document.activeElement), n: tele.querySelector('.tele-osd [data-t="n"]').textContent,
        nombre: tele.querySelector('.tele-osd [data-t="nombre"]').textContent, teclas: tele.querySelectorAll('.tele-tecla[data-canal]').length, filas: tele.querySelectorAll('.tele-fila').length,
        control: visible('.tele-control').length, mando: visible('.tele-mando').length, botones: visible('[data-t="botones"] .bp-btn').map((b) => b.textContent).join(' | '),
        desborde: document.documentElement.scrollWidth > innerWidth };
      // En el celular, deslizar hacia arriba sube de canal (del estreno, el 07, al 08, «Tu proyecto») y hacia abajo lo baja
      if (vert) {
        const p = tele.querySelector('.tele-pantalla'), t = (y) => new Touch({ identifier: 1, target: p, clientX: 180, clientY: y });
        const desliza = async (a, b) => { p.dispatchEvent(new TouchEvent('touchstart', { touches: [t(a)], changedTouches: [t(a)], bubbles: true })); p.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(b)], bubbles: true })); await ${W(650)}; return src(); };
        await desliza(600, 300); const sube = tele.querySelector('.tele-osd [data-t="n"]').textContent + (tele.querySelector('.tele-carta').hidden ? '' : ' carta');
        // (en el celular parado no hay teclado, pero los números funcionan igual)
        r.desliza = [sube, await desliza(300, 600)];
      }
      // Un número (el 1, que con once canales espera un momento por la segunda cifra), el canal siguiente (↑), otro número
      // (5) y la guía (con las flechas)
      await tecla('1'); r.uno = { espera: tele.querySelector('.tele-osd [data-t="n"]').textContent };
      await ${W(900)}; Object.assign(r.uno, { src: src(), n: tele.querySelector('.tele-osd [data-t="n"]').textContent });
      await tecla('ArrowUp'); r.sube = { src: src(), anuncio: tele.querySelector('[data-t="anuncio"]').textContent };
      await tecla('5'); r.cinco = src();
      visible('[aria-expanded]')[0].click(); await ${W(300)};
      const guia = tele.querySelector('.tele-guia');
      r.guia = { abierta: !guia.hidden, foco: document.activeElement.getAttribute('data-canal') };
      await tecla('ArrowDown'); r.guia.baja = document.activeElement.getAttribute('data-canal');
      document.activeElement.click(); await ${W(650)};
      Object.assign(r.guia, { src: src(), cerrada: guia.hidden, vuelve: tele.contains(document.activeElement) && document.activeElement.hasAttribute('aria-expanded') });
      // Al terminar: queda visto y aparece «A continuación», con Aby; pasa solo (o con «Ver ahora»)
      tele.querySelector('.tele-video').dispatchEvent(new Event('ended')); await ${W(200)};
      const s = tele.querySelector('.tele-sigue');
      r.sigue = { visible: !s.hidden, nombre: s.querySelector('[data-s="nombre"]').textContent, relato: s.querySelector('[data-s="relato"]').textContent,
        esperado: (PP.recorrido.find((p) => p.zona === 'plano') || {}).texto, visto: JSON.parse(localStorage.getItem('oficina-tv-vistos') || '[]').includes('nuhome'),
        marca: tele.querySelector('.tele-fila[data-canal="5"]').classList.contains('visto') };
      if (${w === 1440}) await ${W(5600)}; else { s.querySelector('[data-tele="ya"]').click(); await ${W(650)}; }
      r.sigue.solo = src();
      // El último canal, con dos cifras (1 y 1): «Tu proyecto», con un solo «Agenda tu diagnóstico»
      await tecla('1'); await tecla('1');
      const carta = tele.querySelector('.tele-carta');
      r.tu = { carta: !carta.hidden, cta: visible('a.bp-cta').map((a) => a.href), botones: visible('[data-t="botones"] .bp-btn').length, titulo: carta.querySelector('h3').textContent };
      // Escape apaga la tele: la sala y la tarjeta siguen ahí, y el foco vuelve a «Ver con sonido»
      await tecla('Escape');
      r.cierra = { apagada: tele.hidden, sala: document.body.classList.contains('en-sala-propia') && !document.querySelector('#sala-tarjeta').hidden, foco: document.activeElement === g, hash: location.hash };
      // «Prender la tele», en la cartelera: el canal donde quedaste, con «Seguimos donde quedaste»
      localStorage.setItem('oficina-tv-punto', JSON.stringify({ id: 'visita', t: 30 }));
      const zc = document.querySelector('.zona-sala[data-zona="cartelera"]'); zc.focus(); zc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(500)};
      const pr = document.querySelector('#sala-tarjeta [data-tele-prender]');
      r.prender = { boton: pr ? pr.textContent : '' };
      if (pr) { pr.click(); await ${W(400)}; }
      const rt = tele.querySelector('.tele-retoma');
      Object.assign(r.prender, { src: src(), retoma: rt.hidden ? '' : rt.textContent });
      await tecla('Escape');
      localStorage.removeItem('oficina-tv-punto'); localStorage.removeItem('oficina-tv-vistos');
      return r; })()`);
    ok(!te.lightbox && !te.fuera.length, 'el video solo ya no está: todo «Ver con sonido» de la oficina (los casos y el teaser de la recepción) está en la programación de la tele' +
      (te.fuera.length ? ' (fuera: ' + te.fuera.join(', ') + ')' : ''));
    ok(te.orden === 'teaser equipo visita fundos haru nuhome plano telefono vendido estreno',
      'los canales van en orden: BiPlot (en 30 segundos, la oficina y la visita de Plotty), los tres casos y al final los capítulos, con el estreno justo antes de «Tu proyecto» (' + te.orden + ')');
    ok(te.abre.visible && te.abre.modal === 'true' && te.abre.src === te.esperado[9] && te.abre.foco && te.abre.n === '10' && te.abre.nombre === 'Un bocado a la vez' && te.abre.teclas === 11 &&
      te.abre.filas === 11 && (movil ? te.abre.mando === 1 && te.abre.control === 0 : te.abre.control === 1 && te.abre.mando === 0) &&
      /^Descargar Rumbo.* \| Entrar a la sala de Rumbo$/.test(te.abre.botones) && !te.abre.desborde,
      '«Ver con sonido» del estreno prende la tele en su canal, el 10, ' + (movil ? 'en vertical y con la barra abajo' : 'con su control remoto') + ', sus 11 canales y los botones del video (' + te.abre.botones + ')');
    if (movil) ok(te.desliza && te.desliza[0] === '11 carta' && te.desliza[1] === te.esperado[9], 'en el celular, deslizar hacia arriba sube de canal (al 11, «Tu proyecto») y hacia abajo lo baja (al estreno)');
    ok(te.uno.espera === '10' && te.uno.src === te.esperado[0] && te.uno.n === '01' && te.sube.src === te.esperado[1] && te.sube.anuncio === 'Canal 02: Pasa, la oficina está abierta' && te.cinco === te.esperado[4],
      'la tecla 1 espera un momento por la segunda cifra y pone BiPlot en 30 segundos, ↑ sube al canal 02 (y lo anuncia) y la tecla 5 pone Haru 360');
    ok(te.guia.abierta && te.guia.foco === '4' && te.guia.baja === '5' && te.guia.src === te.esperado[5] && te.guia.cerrada && te.guia.vuelve,
      'la guía se abre en el canal que está al aire, se recorre con las flechas y, al elegir Nu Home 360, se cierra y el foco vuelve a su botón');
    ok(te.sigue.visible && te.sigue.nombre === 'Del plano a la máquina' && te.sigue.relato === te.sigue.esperado && te.sigue.visto && te.sigue.marca && te.sigue.solo === te.esperado[6],
      'al terminar Nu Home 360 queda visto y aparece «A continuación: Del plano a la máquina», con la frase de Aby; ' + (w === 1440 ? 'a los cinco segundos pasa solo' : '«Ver ahora» lo pone'));
    ok(te.tu.carta && te.tu.cta.length === 1 && /^https:\/\/wa\.me\/\d+\?text=Hola%20BiPlot%2C%20vi%20BiPlot\.TV%20en%20la%20oficina/.test(te.tu.cta[0]) && te.tu.botones === 0 &&
      te.tu.titulo === 'Este canal todavía no sale al aire', 'con 1 y 1 se llega al canal 11, «Tu proyecto»: la carta de ajuste, con un solo «Agenda tu diagnóstico» (el WhatsApp de BiPlot)');
    ok(te.cierra.apagada && te.cierra.sala && te.cierra.foco && te.cierra.hash === '#tv', 'Escape apaga la tele: la sala y la tarjeta del estreno siguen ahí y el foco vuelve a «Ver con sonido»');
    ok(te.prender.boton === 'Prender la tele' && te.prender.src === te.esperado[2] && /Seguimos donde quedaste, en el 0:30/.test(te.prender.retoma),
      '«Prender la tele», en la cartelera, vuelve al canal donde quedaste (03), con «Seguimos donde quedaste»');
    // La mini tele: siempre a la vista, sin tapar nada (en la calle y en el canal); cambia de canal sola, se prende en el
    // canal que muestra y, al apagar la tele, queda en el canal que se estaba viendo, con el foco de vuelta
    await abrir(w, h, movil, false, '');
    const mt = await js(`(async () => {
      const m = document.querySelector('#mini-tele'), tele = document.querySelector('#tele');
      const caja = (e) => e && e.offsetParent !== null ? e.getBoundingClientRect() : null;
      const cruza = (a, b) => !!(a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1);
      const arriba = document.querySelector('.barra').getBoundingClientRect().bottom;
      const dentro = (a) => !!a && a.left >= 0 && a.top >= arriba && a.right <= innerWidth && a.bottom <= innerHeight;
      const choques = (a, sels) => sels.filter((s) => [...document.querySelectorAll(s)].some((e) => cruza(a, caja(e))));
      const n = () => m.querySelector('.mini-tele-n').textContent, osd = () => tele.querySelector('.tele-osd [data-t="n"]').textContent;
      const tecla = async (k) => { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); await ${W(650)}; };
      const rm = caja(m);
      const r = { calle: { visible: !!rm, dentro: dentro(rm), choques: choques(rm, ['#controles button', '#recorrer-toggle', '#intro', '.guia']), imagenes: m.querySelectorAll('.mini-tele-pantalla img').length,
        n: n(), etiqueta: m.getAttribute('aria-label') } };
      // Cambia de canal sola: cada 4,5 segundos (se espera una vez, en 1440)
      if (${w === 1440}) { await ${W(4900)}; r.cambia = n(); }
      // Al tocarla, la tele se prende en el canal que muestra, y la mini se esconde mientras tanto
      const antes = n(); m.click(); await ${W(500)};
      r.prende = { on: !tele.hidden, antes, n: osd(), oculta: m.offsetParent === null };
      await tecla('ArrowUp'); const ahora = osd();
      await tecla('Escape');
      r.apaga = { off: tele.hidden, ahora, n: n(), foco: document.activeElement === m, visible: m.offsetParent !== null };
      // En el canal: a la vista, sin tapar la barra, los controles ni los botones de arriba; las tarjetas no llegan a taparla
      location.hash = '#tv'; for (let i = 0; i < 60 && !document.querySelector('.zona-sala[data-zona="camarin"]'); i++) await ${W(200)}; await ${W(900)};
      const rs = caja(m);
      r.sala = { visible: !!rs, dentro: dentro(rs), choques: choques(rs, ['#controles button', '#sala-barra', '.sala-vecinos', '.sala-volver']) };
      const z = document.querySelector('.zona-sala[data-zona="camarin"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(500)};
      const t = document.querySelector('#sala-tarjeta');
      r.sala.tarjeta = !t.hidden; r.sala.tapa = cruza(caja(m), caja(t));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await ${W(200)};
      return r; })()`);
    ok(mt.calle.visible && mt.calle.dentro && !mt.calle.choques.length && mt.calle.imagenes === 10 && mt.calle.n === '01' && mt.calle.etiqueta === 'Prender la tele de BiPlot.TV',
      'la mini tele está a la vista en la calle, en el canal 01, con los 10 videos y sin tapar los controles, el menú ni la bienvenida' + (mt.calle.choques.length ? ' (tapa: ' + mt.calle.choques.join(', ') + ')' : ''));
    if (w === 1440) ok(mt.cambia === '02', 'la mini tele cambia de canal sola: a los 4,5 segundos pasa al 02 (' + mt.cambia + ')');
    ok(mt.prende.on && mt.prende.n === mt.prende.antes && mt.prende.oculta, 'al tocar la mini tele, la tele se prende en el canal que mostraba (' + mt.prende.antes + ') y la mini se esconde');
    ok(mt.apaga.off && mt.apaga.n === mt.apaga.ahora && mt.apaga.foco && mt.apaga.visible, 'al apagar la tele, la mini queda en el canal que se estaba viendo (' + mt.apaga.ahora + ') y el foco vuelve a ella');
    ok(mt.sala.visible && mt.sala.dentro && !mt.sala.choques.length && mt.sala.tarjeta && !mt.sala.tapa,
      'en el canal la mini tele sigue a la vista, sin tapar la barra, los controles ni los botones, y la tarjeta del camarín no la tapa' + (mt.sala.choques.length ? ' (tapa: ' + mt.sala.choques.join(', ') + ')' : ''));
    // Con movimiento reducido, sin estática ni la cuenta animada
    if (w === 1440) {
      await abrir(w, h, movil, true, '');
      await js(alCanal);
      const rm = await js(`(async () => {
        const z = document.querySelector('.zona-sala[data-zona="estreno"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(500)};
        document.querySelector('#sala-tarjeta [data-grande]').click(); await ${W(300)};
        const tele = document.querySelector('#tele'), v = tele.querySelector('.tele-video');
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        const r = { estatica: tele.classList.contains('cambiando'), src: v.getAttribute('src') };
        v.dispatchEvent(new Event('ended')); await ${W(100)};
        r.anillo = tele.querySelector('.tele-sigue').classList.contains('corre');
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        localStorage.removeItem('oficina-tv-punto'); localStorage.removeItem('oficina-tv-vistos');
        // La mini tele se queda quieta en su canal
        const m = document.querySelector('#mini-tele'), n0 = m.querySelector('.mini-tele-n').textContent;
        await ${W(4900)};
        r.mini = { visible: m.offsetParent !== null, igual: m.querySelector('.mini-tele-n').textContent === n0, estatica: m.classList.contains('zapea') };
        return r; })()`);
      ok(!rm.estatica && /media\/tv\/teaser-equipo-h\.mp4$/.test(rm.src) && !rm.anillo, 'con movimiento reducido, la tele cambia de canal sin estática y la cuenta de «A continuación» no se anima');
      ok(rm.mini.visible && rm.mini.igual && !rm.mini.estatica, 'con movimiento reducido, la mini tele se queda quieta en su canal');
    }
  } else {
    // Entre temporadas, la tele sólo trae los videos de los casos y «Tu proyecto»: «Ver con sonido» en la sala de Nu Home la
    // prende en su canal, ↑ pasa a «Tu proyecto» y Escape la apaga. La recepción va sin video
    await abrir(w, h, movil, false, '#nuhome');
    await sleep(700);
    const tc = await js(`(async () => {
      const casos = window.OFICINA_DATOS.proyectos.filter((p) => p.media && p.media.h), vert = ${movil}, i = casos.findIndex((p) => p.id === 'nuhome');
      const tele = document.querySelector('#tele'), n = () => tele.querySelector('.tele-osd [data-t="n"]').textContent;
      const tecla = async (k) => { (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); await ${W(650)}; };
      const z = document.querySelector('.zona-sala[data-zona="biplot"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(400)};
      const g = document.querySelector('#sala-tarjeta [data-grande]'); g.click(); await ${W(500)};
      const r = { visible: !tele.hidden, src: tele.querySelector('.tele-video')?.getAttribute('src') || '', esperado: vert ? casos[i].media.v : casos[i].media.h, n: n(), esperadoN: String(i + 1).padStart(2, '0'),
        nombre: tele.querySelector('.tele-osd [data-t="nombre"]').textContent, teclas: tele.querySelectorAll('.tele-tecla[data-canal]').length, casos: casos.length };
      // (Nu Home es el último caso: ↑ pasa a «Tu proyecto»)
      await tecla('ArrowUp');
      r.tu = { n: n(), carta: !tele.querySelector('.tele-carta').hidden };
      await tecla('Escape');
      r.cierra = { apagada: tele.hidden, foco: document.activeElement === g };
      localStorage.removeItem('oficina-tv-punto'); localStorage.removeItem('oficina-tv-vistos');
      return r; })()`);
    ok(tc.visible && tc.src === tc.esperado && tc.n === tc.esperadoN && tc.nombre === 'Nu Home 360' && tc.teclas === tc.casos + 1,
      '«Ver con sonido» en la sala de Nu Home prende la tele en su canal (' + tc.n + '), con los ' + tc.casos + ' casos y «Tu proyecto» como canales');
    ok(tc.tu.n === String(tc.casos + 1).padStart(2, '0') && tc.tu.carta && tc.cierra.apagada && tc.cierra.foco, 'después del último caso viene «Tu proyecto», y Escape apaga la tele con el foco de vuelta en «Ver con sonido»');
    await abrir(w, h, movil, false, '#recepcion');
    await sleep(700);
    ok(await js("!document.querySelector('#panel').hidden && !document.querySelector('#panel video') && !document.querySelector('#panel [data-grande]')"), 'la recepción va sin el video de BiPlot en 30 segundos');
  }
  await abrir(w, h, movil, false, '#conversar');
  ok((await js("!!document.querySelector('#panel:not([hidden]) .chat') && document.querySelector('#svg-escena').classList.contains('oficina-abierta')")), 'oficina/#conversar entra y abre la conversación con Plotty');
  // La página para compartir de una sala lleva a la oficina, dentro de la sala
  {
    const listo = new Promise((r) => { cargada = r; setTimeout(r, 15000); });
    await cdp('Page.navigate', { url: url + 'haru/' });
    await listo; cargada = null;
    for (let i = 0; i < 60; i++) { try { if (await js("location.hash === '#haru' && document.documentElement.classList.contains('lista')")) break; } catch { /* navegando */ } await sleep(250); }
    await sleep(900);
    ok(await enSala() && await js("document.body.classList.contains('en-sala-propia') && document.querySelector('#sala-nombre').textContent === 'Haru 360' && !document.querySelector('#sala-barra').hidden"), 'biplot.cl/oficina/haru/ lleva a la oficina, dentro de la sala de Haru');
    const og = fs.readFileSync(path.join(raiz, 'oficina', 'haru', 'index.html'), 'utf8');
    ok(/og:image" content="https:\/\/biplot\.cl\/oficina\/kit\/png\/sala-haru-og\.png"/.test(og) && fs.existsSync(path.join(raiz, 'oficina', 'kit', 'png', 'sala-haru-og.png')), 'la página de Haru trae su vista previa para compartir');
  }
  // Y la de Nu Home, a su sala propia
  {
    const listo = new Promise((r) => { cargada = r; setTimeout(r, 15000); });
    await cdp('Page.navigate', { url: url + 'nuhome/' });
    await listo; cargada = null;
    for (let i = 0; i < 60; i++) { try { if (await js("location.hash === '#nuhome' && document.documentElement.classList.contains('lista')")) break; } catch { /* navegando */ } await sleep(250); }
    await sleep(900);
    ok(await js("document.body.classList.contains('en-sala-propia') && document.querySelector('#sala-nombre').textContent === 'Nu Home 360' && !document.querySelector('#sala-barra').hidden"), 'biplot.cl/oficina/nuhome/ lleva a la oficina, dentro de la sala propia de Nu Home');
    const og = fs.readFileSync(path.join(raiz, 'oficina', 'nuhome', 'index.html'), 'utf8');
    ok(/og:image" content="https:\/\/biplot\.cl\/oficina\/kit\/png\/sala-nuhome-og\.png"/.test(og) && fs.existsSync(path.join(raiz, 'oficina', 'kit', 'png', 'sala-nuhome-og.png')), 'la página de Nu Home trae su vista previa para compartir');
  }
  // Y la del museo
  {
    const og = fs.readFileSync(path.join(raiz, 'oficina', 'archivo', 'index.html'), 'utf8');
    ok(/og:image" content="https:\/\/biplot\.cl\/oficina\/kit\/png\/sala-archivo-og\.png"/.test(og) && og.includes("location.replace('../' + location.search + '#archivo')") && fs.existsSync(path.join(raiz, 'oficina', 'kit', 'png', 'sala-archivo-og.png')),
      'la página del museo (biplot.cl/oficina/archivo) trae su vista previa y lleva a El Archivo');
  }
  // Y la del canal
  {
    const og = fs.readFileSync(path.join(raiz, 'oficina', 'tv', 'index.html'), 'utf8');
    ok(/og:image" content="https:\/\/biplot\.cl\/oficina\/kit\/png\/sala-tv-og\.png"/.test(og) && og.includes("location.replace('../' + location.search + '#tv')") && fs.existsSync(path.join(raiz, 'oficina', 'kit', 'png', 'sala-tv-og.png')),
      'la página del canal (biplot.cl/oficina/tv) trae su vista previa y lleva a BiPlot.TV');
  }
  ok(consola.length === 0, 'sin errores de consola' + (consola.length ? ': ' + [...new Set(consola)].join(' | ') : ''));
}

// Las calles por rubro, con casos de prueba que sólo existen en el navegador de la prueba
console.log('\nCalles por rubro (casos de prueba)');
{
  const prueba = `(function () { var g; Object.defineProperty(window, 'OFICINA_DATOS', { configurable: true, get: function () { return g; }, set: function (D) {
    function c(o) { var x = { puntos: [], enlaces: [], equipo: ['lupe'], esencia: 'Caso de prueba.', resumen: 'Caso de prueba.' }; for (var k in o) x[k] = o[k]; return x; }
    D.proyectos.push(c({ id: 'prueba-a', nombre: 'Clínica de Prueba', rubro: 'Clínica dental · Arica', calle: 'salud', plantilla: 'clinica', fase: 'E9', acento: '#3E9C95' }),
      c({ id: 'prueba-b', nombre: 'Óptica de Prueba', rubro: 'Óptica', calle: 'salud', plantilla: 'basica', fase: 'E5', acento: '#8E6BB8' }),
      c({ id: 'prueba-c', nombre: 'Taller de Prueba', rubro: 'Taller mecánico · Arica', calle: 'servicios', plantilla: 'taller', fase: 'E7', acento: '#E0524A' }),
      c({ id: 'prueba-d', nombre: 'Nombre reservado', rubro: 'Distribuidora de alimentos · Iquique', calle: 'comercio', fase: 'E1', permiso: 'rubro', acento: '#35679A' }),
      c({ id: 'prueba-e', nombre: 'Sólo archivo', rubro: 'Minería', calle: 'otro', permiso: 'archivo', acento: '#6B7A8C' }));
    g = D; } }); })();`;
  const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: prueba });
  consola = [];
  await abrir(1440, 900, false, false);
  const r = await js(`(async () => {
    const filas = [...document.querySelectorAll('.barrio .fila')].map(f => f.dataset.calle), locales = [...document.querySelectorAll('.fila .local')].map(l => l.dataset.local);
    const texto = document.querySelector('.barrio-filas').textContent, marcas = document.querySelector('.barrio-filas').innerHTML.includes('§');
    document.querySelector('#recorrer [data-id="prueba-c"]').click(); for (let i = 0; i < 40 && !document.querySelector('.vista-local svg'); i++) await ${W(100)};
    const titulo = document.querySelector('#panel-titulo').textContent, fase = document.querySelector('#panel .fases-mini')?.textContent, adentro = !!document.querySelector('.vista-local svg use');
    await ${W(700)};
    const g = document.querySelector('.local-abierto[data-abierto="prueba-c"]'), abierto = !!g && !g.innerHTML.includes('§') && g.querySelectorAll('.andante').length === 1;
    document.querySelector('#recorrer [data-id="archivo"]').click(); await ${W(200)};
    const archivo = [...document.querySelectorAll('.archivo-grupo li b')].map(b => b.textContent);
    const menu = [...document.querySelectorAll('#recorrer [data-id]')].map(b => b.dataset.id);
    return { filas, locales, titulo, fase, adentro, abierto, marcas, archivo, menu, anonimo: texto.includes('Nombre reservado'), letrero: texto.includes('DISTRIBUIDORA DE ALIMENTOS'), reservado: menu.includes('prueba-e') }; })()`);
  ok(r.filas.join() === 'salud,servicios,comercio', 'cada rubro abre su calle, en el orden en que llegó su primer caso (' + r.filas.join(', ') + ')');
  ok(r.locales.join() === 'prueba-a,prueba-b,libre-salud,prueba-c,libre-servicios,prueba-d,libre-comercio', 'cada calle termina con un local que se arrienda');
  ok(!r.marcas, 'los techos de las calles por rubro no dejan marcas §…§ sin reemplazar');
  ok(r.titulo === 'Taller de Prueba' && /E7/.test(r.fase || ''), 'el local de un caso con plantilla abre su panel con su fase (' + r.titulo + ', ' + r.fase + ')');
  ok(r.adentro, 'la vista previa de un caso muestra su local por dentro (locales.js)');
  ok(r.abierto, 'y en la calle su local se abre con su plantilla, su color y alguien que camina, sin marcas §…§');
  ok(!r.anonimo && r.letrero, 'un caso sin permiso para su nombre muestra sólo su rubro');
  ok(r.archivo.includes('Sólo archivo') && !r.reservado, 'un caso «sólo en El Archivo» no tiene local, pero está en El Archivo');
  ok(consola.length === 0, 'sin errores de consola' + (consola.length ? ': ' + [...new Set(consola)].join(' | ') : ''));
  await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}

console.log('\nMovimiento reducido');
await abrir(1440, 900, false, true);
ok(await js("getComputedStyle(document.querySelector('.pj-cuerpo')).animationName === 'none'"), 'el personal queda quieto');
ok(await js("document.querySelector('#controles [data-accion=\"pausa\"]').getAttribute('aria-pressed') === 'true'"), 'la animación parte pausada');
await js("document.querySelector('#recorrer [data-id=\"rumbo\"]').click(), true");
{
  const lr = await localAbierto('rumbo'), cr = await caminan('.local-abierto');
  ok(lr.abierto && cr.n >= 1 && !cr.movio, 'el local se abre igual, con su gente quieta en su lugar');
}
// La sala propia de Nu Home, quieta: nadie habla solo, pero al elegir a alguien se ve su frase; el recorrido salta sin animación
consola = [];
await abrir(1440, 900, false, true, '#nuhome');
await sleep(600);
{
  const rq = await js(`(async () => { await ${W(4200)}; const solas = document.querySelectorAll('#sala-capa .burbuja').length;
    const q = document.querySelector('.quien-sala[data-quien="nhRecepcion"]'); q.focus(); q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(60)};
    const elegida = [...document.querySelectorAll('#sala-capa .burbuja.visible')].some(b => /Pasa, la casa piloto está abierta/.test(b.textContent));
    const s = document.querySelector('.sala-svg'); document.querySelector('#sala-barra [data-recorrer]').click(); await ${W(40)}; const a = s.getAttribute('viewBox');
    document.querySelector('#sala-barra [data-rec="sig"]').click(); await ${W(40)};
    return { solas, elegida, salta: s.getAttribute('viewBox') !== a && !!document.querySelector('#sala-capa .burbuja.de-guia.visible'), paso: document.querySelector('[data-rec="n"]').textContent }; })()`);
  ok(rq.solas === 0 && rq.elegida, 'en la sala de Nu Home nadie habla solo, pero al elegir a alguien se ve su frase');
  ok(rq.salta && rq.paso === '2 de 7', 'y el recorrido con una asesora pasa de parada en parada sin animación');
  ok(consola.length === 0, 'sin errores de consola' + (consola.length ? ': ' + [...new Set(consola)].join(' | ') : ''));
}
// El Archivo, quieto: la vitrina en 3D no gira sola (su botón ofrece «Seguir girando»), pero se gira a mano
await abrir(1440, 900, false, true, '#archivo');
await sleep(600);
{
  const vq = await js(`(async () => { const z = document.querySelector('.zona-sala[data-zona="eleven"]'); z.focus(); z.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await ${W(200)};
    const f = document.querySelector('#sala-frente'), cara = () => { const p = [...f.querySelectorAll('.v3d-capa polygon')].find((e) => e.style.display !== 'none'); return p ? p.getAttribute('points') : ''; };
    const a = cara(); await ${W(600)}; const b = cara(); f.querySelector('[data-v3d="izq"]').click(); await ${W(60)};
    return { quieta: !!a && a === b, boton: f.querySelector('[data-v3d="pausa"]')?.textContent, aMano: cara() !== b }; })()`);
  ok(vq.quieta && vq.boton === 'Seguir girando' && vq.aMano, 'en El Archivo, la vitrina en 3D no gira sola, pero se gira a mano');
}

// BiPlot.TV, quieto: la pantalla del centro se queda en el estreno y la cinta de sus anillos no corre
await abrir(1440, 900, false, true, '#tv');
await sleep(600);
{
  const tq = await js(`(() => { const d = document.querySelector('#sala-dibujo');
    return { repes: [...d.querySelectorAll('.loc-repe')].map(g => getComputedStyle(g).opacity).join(), cinta: [...d.querySelectorAll('.loc-led')].every(g => getComputedStyle(g).animationName === 'none') }; })()`);
  ok(tq.repes === '1,0,0,0,0,0' && tq.cinta, 'en BiPlot.TV, la pantalla del centro se queda en el estreno y la cinta de sus anillos no corre (' + tq.repes + ')');
}

console.log('\nRecursos con error: ' + (recursos.length ? [...new Set(recursos)].join(', ') : 'ninguno'));
if (recursos.length) fallas++;
console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodo OK');
try { ws.close(); } catch { /* */ }
edge.kill(); servidor.close(); await sleep(400);
for (let i = 0; i < 5; i++) { try { fs.rmSync(perfil, { recursive: true, force: true }); break; } catch { await sleep(300); } }
process.exit(fallas ? 1 : 0);
