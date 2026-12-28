#!/usr/bin/env node
// Prepara los videos de Remotion (se corre antes de abrir el Studio o de renderizar):
//   0. src/equipo/elenco.ts: los textos del elenco y las fases, sacados de oficina/datos.js (nombre, rol, placa, lema y
//      frase de cada integrante): así el video dice siempre lo mismo que la oficina. Se sube, para que el Studio abra
//      sin correr esto; se vuelve a generar cuando cambian los textos en datos.js.
//   1. public/elenco/: las ilustraciones del elenco 2027 (assets/oficina/elenco/) y sus caras (assets/oficina/caras/).
//   2. public/placas/: la oficina de noche dibujada por escena.js, fotografiada en grande con Edge o Chrome sin interfaz
//      (../teaser/placas.html): el barrio con la oficina cerrada y abierta, la oficina por dentro y el rincón de cada
//      integrante (un encuadre alrededor de su figura en la oficina).
//   3. public/audio/: el sonido del reel del equipo (equipo.wav: música y efectos; equipo-efectos.wav: sólo los
//      efectos), compuesto por sonido.mjs desde el guion (src/equipo/guion.ts, el mismo que usa la imagen).
//
// Uso (desde esta carpeta; NAVEGADOR=<ruta> para otro Chromium):
//   node preparar.mjs              → todo
//   node preparar.mjs --solo audio → sólo una parte (textos, elenco, placas o audio; el audio lee los textos)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..', '..', '..');
const publico = path.join(aqui, 'public');
const solo = (() => { const i = process.argv.indexOf('--solo'); return i > -1 ? process.argv[i + 1].split(',') : null; })();
const toca = (parte) => !solo || solo.includes(parte);

// 0. Los textos, desde datos.js
if (toca('textos') || toca('audio')) {
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(raiz, 'oficina', 'datos.js'), 'utf8'), ctx);
  const D = ctx.window.OFICINA_DATOS, elenco = {};
  for (const p of [...D.personal, ...D.mascotas]) elenco[p.id] = { nombre: p.nombre, rol: p.rol, placa: p.placa, lema: p.lema, frase: p.frase };
  const fases = D.fases.map((f) => [f.id, f.nombre, f.quien[0]]);
  // Una línea por integrante y por fase, para que los cambios se lean bien en git
  const linea = (x) => JSON.stringify(x).replace(/":"/g, '": "').replace(/","/g, '", "').replace(/^\{"/, '{ "').replace(/"\}$/, '" }');
  const texto = `// Generado por preparar.mjs desde oficina/datos.js: no se edita a mano (los textos se cambian en datos.js)\n` +
    `export const ELENCO: Record<string, { nombre: string; rol: string; placa: string; lema: string; frase: string }> = {\n` +
    Object.entries(elenco).map(([id, e]) => `  ${id}: ${linea(e)},`).join('\n') + `\n};\n\n` +
    `// Las fases del motor: placa, nombre y quién la lleva\nexport const FASES: [string, string, string][] = [\n` +
    fases.map((f) => `  ${linea(f)},`).join('\n') + `\n];\n`;
  const ruta = path.join(aqui, 'src', 'equipo', 'elenco.ts');
  const antes = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
  if (antes !== texto) fs.writeFileSync(ruta, texto);
  console.log('✓ textos' + (antes && antes !== texto ? ' (cambiaron: revisa el video)' : ''));
}

// 1. El elenco
if (toca('elenco')) {
  const dest = path.join(publico, 'elenco'); fs.mkdirSync(path.join(dest, 'caras'), { recursive: true });
  for (const f of fs.readdirSync(path.join(raiz, 'assets', 'oficina', 'elenco'))) fs.copyFileSync(path.join(raiz, 'assets', 'oficina', 'elenco', f), path.join(dest, f));
  for (const f of fs.readdirSync(path.join(raiz, 'assets', 'oficina', 'caras'))) fs.copyFileSync(path.join(raiz, 'assets', 'oficina', 'caras', f), path.join(dest, 'caras', f));
  console.log('✓ elenco');
}

// 2. Las placas de la oficina
if (toca('placas')) {
  const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
  const servidor = http.createServer((req, res) => {
    let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (ruta.endsWith('/')) ruta += 'index.html';
    const archivo = path.join(raiz, ruta);
    if (!archivo.startsWith(raiz) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
    fs.createReadStream(archivo).pipe(res);
  });
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + servidor.address().port + '/oficina/_herramientas/teaser/placas.html';
  const ruta = [process.env.NAVEGADOR, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium'].find((p) => p && fs.existsSync(p));
  if (!ruta) { console.error('No encontré Edge ni Chrome (usa NAVEGADOR=<ruta>)'); process.exit(2); }
  const nav = await chromium.launch({ executablePath: ruta, args: ['--force-color-profile=srgb', '--font-render-hinting=none'] });
  const dest = path.join(publico, 'placas'); fs.mkdirSync(dest, { recursive: true });
  // Cada foto: el encuadre (viewBox, en unidades del dibujo), su tamaño en píxeles y cómo está la oficina
  const foto = async (nombre, vb, abierta, ancho, alto, penumbra) => {
    const pg = await nav.newPage({ viewport: { width: ancho / 2, height: alto / 2 }, deviceScaleFactor: 2 });
    await pg.goto(url, { waitUntil: 'networkidle' });
    await pg.waitForFunction(() => window.PLACAS_LISTAS);
    await pg.evaluate(([vb, abierta, penumbra]) => {
      window.placa(abierta ? 'oficina' : 'barrio');
      const barrio = document.querySelector('#svg-escena .barrio'); if (barrio) barrio.style.opacity = penumbra ? String(penumbra) : '';
      document.getElementById('svg-escena').setAttribute('viewBox', vb.join(' '));
      document.getElementById('svg-escena').setAttribute('preserveAspectRatio', 'xMidYMid slice');
    }, [vb, abierta, penumbra]);
    await pg.waitForTimeout(900);
    await pg.screenshot({ path: path.join(dest, nombre + '.jpg'), type: 'jpeg', quality: 90 });
    await pg.close();
    console.log('✓ placa', nombre);
  };
  // Dónde está cada integrante en la oficina abierta (en unidades del dibujo)
  const pg = await nav.newPage({ viewport: { width: 1600, height: 900 } });
  await pg.goto(url, { waitUntil: 'networkidle' });
  await pg.waitForFunction(() => window.PLACAS_LISTAS);
  const datos = await pg.evaluate(() => {
    window.placa('oficina');
    const svg = document.getElementById('svg-escena'), inv = svg.getScreenCTM().inverse(), pt = svg.createSVGPoint();
    const enDibujo = (x, y) => { pt.x = x; pt.y = y; const p = pt.matrixTransform(inv); return [p.x, p.y]; };
    const actores = {};
    document.querySelectorAll('#svg-escena .actor[data-actor]').forEach((a) => {
      const r = a.getBoundingClientRect(); if (!r.width) return;
      const [x0, y0] = enDibujo(r.left, r.top), [x1, y1] = enDibujo(r.right, r.bottom);
      actores[a.dataset.actor] = [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
    });
    return { actores, L: window.PLACAS.barrio.vb };
  });
  await pg.close();
  const L = datos.L;
  // El barrio entero (16:9 alrededor del centro) cerrado y abierto, y la oficina por dentro
  const cx = L[0] + L[2] / 2, cy = L[1] + L[3] / 2, bw = Math.max(L[2], L[3] * 16 / 9) * 0.92, bh = bw * 9 / 16;
  await foto('barrio', [cx - bw / 2, cy - bh / 2, bw, bh], false, 3840, 2160);
  await foto('barrio-abierto', [cx - bw / 2, cy - bh / 2, bw, bh], true, 3840, 2160, 0.3);
  await foto('oficina', [-700, -200, 1530, 860], true, 3840, 2160, 0.3);
  // El rincón de cada uno: 16:9, con su figura al centro y lo que la rodea
  for (const [id, [x, y]] of Object.entries(datos.actores)) await foto('rincon-' + id, [x - 230, y - 140, 460, 258.75], true, 2400, 1350, 0.3);
  fs.writeFileSync(path.join(dest, 'actores.json'), JSON.stringify(datos.actores, null, 1));
  await nav.close(); servidor.close();
}

// 3. El sonido: la música y los efectos del reel (sonido.mjs), y una copia sólo con los efectos
if (toca('audio')) {
  const { G } = await import('./src/equipo/guion.ts');
  const { componerReel } = await import('./sonido.mjs');
  const { escribirWav } = await import(path.join(raiz, 'oficina', '_herramientas', 'teaser', 'musica.mjs'));
  fs.mkdirSync(path.join(publico, 'audio'), { recursive: true });
  for (const f of fs.readdirSync(path.join(publico, 'audio'))) fs.rmSync(path.join(publico, 'audio', f));
  const t0 = Date.now(), { completo, efectos } = componerReel(G);
  escribirWav(path.join(publico, 'audio', 'equipo.wav'), completo);
  escribirWav(path.join(publico, 'audio', 'equipo-efectos.wav'), efectos);
  console.log('✓ audio equipo.wav y equipo-efectos.wav', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
}
