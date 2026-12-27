// Saca las tres imágenes de BiPlot.Play desde la oficina tal como está, para volver a hacerlas cuando cambie el elenco
// o la oficina:
//   oficina/play/fondo.webp            la oficina por dentro sin gente, el dibujo sobre el que se juega La visita
//                                      (el viewBox de VB en visita.js, a 2,4×: 3480 × 2088)
//   oficina/play/og.jpg                la imagen para compartir de La visita (1200 × 630), con ese fondo
//   oficina/media/play/pantalla-visita.webp  la captura del juego que va en la pantalla gigante de la sala de juegos
// Uso, desde la raíz del repo: node oficina/_herramientas/fotografiar-play.mjs [fondo|og|pantalla …] (sin nada, las tres).
// Después de la pantalla hay que regenerar los dibujos (node oficina/_herramientas/dibujos/generar.mjs), que la llevan.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const piden = process.argv.slice(2), hacer = (n) => !piden.length || piden.includes(n);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(raiz, p); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${srv.address().port}`;
const nav = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});

// El PNG de una captura, pasado a WebP o JPEG por el mismo navegador (sin dependencias); con ancho y alto, achicado
async function codificar(png, tipo, calidad, ancho, alto) {
  const p = await nav.newPage();
  const url = await p.evaluate(async ([b64, tipo, calidad, ancho, alto]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = ancho || img.naturalWidth; c.height = alto || img.naturalHeight;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL(tipo, calidad);
  }, [png.toString('base64'), tipo, calidad, ancho || 0, alto || 0]);
  await p.close();
  return Buffer.from(url.split(',')[1], 'base64');
}
const guardar = (rel, buf) => { fs.writeFileSync(path.join(raiz, rel), buf); console.log(`${rel}  ${Math.round(buf.length / 1024)} KB`); };

// 1. El fondo: la oficina abierta, sin interfaz y sin el equipo (que en La visita camina encima)
if (hacer('fondo')) {
  const VB = [-660, -150, 1450, 870];
  const pg = await nav.newPage({ viewport: { width: VB[2], height: VB[3] }, deviceScaleFactor: 2.4, reducedMotion: 'reduce' });
  await pg.goto(`${base}/oficina/#oficina`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(3000);
  await pg.evaluate((VB) => {
    const s = document.querySelector('#svg-escena');
    document.body.style.visibility = 'hidden'; s.style.visibility = 'visible';
    Object.assign(s.style, { position: 'fixed', inset: '0', width: VB[2] + 'px', height: VB[3] + 'px', zIndex: '9999' });
    s.setAttribute('viewBox', VB.join(' ')); s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    s.querySelectorAll('.actor').forEach((a) => { a.style.display = 'none'; });
  }, VB);
  await pg.waitForTimeout(800);
  guardar('oficina/play/fondo.webp', await codificar(await pg.screenshot(), 'image/webp', 0.8));
  await pg.close();
}

// 2. La imagen para compartir: el título a la izquierda y el fondo de recién a la derecha, fundido con la noche
if (hacer('og')) {
  const pg = await nav.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await pg.goto(`${base}/oficina/play/juego/`, { waitUntil: 'domcontentloaded' }); // sólo para tener el mismo origen
  await pg.setContent(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@500&family=DM+Sans:opsz,wght@9..40,400..700&display=swap" rel="stylesheet">
<script src="${base}/oficina/elenco.js"></script>
<style>
  html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#0E1C4B;color:#F6F8FB;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased}
  .of{position:absolute;left:334px;top:-32px;width:1124px;height:674px}
  .velo{position:absolute;inset:0;background:linear-gradient(90deg,#0E1C4B 0,#0E1C4B 38%,rgba(14,28,75,.75) 46%,rgba(14,28,75,.35) 54%,rgba(14,28,75,.1) 62%,rgba(14,28,75,0) 68%)}
  .txt{position:absolute;left:64px;top:68px;width:520px}
  .marca svg{display:block;height:34px;width:auto;fill:#F6F8FB}
  .sec{margin-top:50px;font:500 16px/1 'DM Mono',monospace;letter-spacing:.16em;color:#9DC3FF}
  .sec b{color:#E23A2E;font-weight:500}
  h1{margin:12px 0 0;font-size:112px;line-height:1;font-weight:700;letter-spacing:-.035em}
  h1 span{background:linear-gradient(transparent 58%,#FFE14D 58%,#FFE14D 96%,transparent 96%);padding:0 4px;color:#F6F8FB}
  p{margin:30px 0 0;width:470px;font-size:24px;line-height:1.38;color:#D7E1F5;font-weight:400}
  .pie{position:absolute;left:64px;bottom:56px;display:flex;align-items:center;gap:16px}
  .jugar{display:flex;align-items:center;gap:10px;background:#FFE14D;color:#182A66;font-weight:700;font-size:20px;padding:12px 24px;border-radius:999px}
  .jugar svg{width:16px;height:16px;fill:#182A66}
  .url{font:500 18px/1 'DM Mono',monospace;color:#9DC3FF}
</style></head><body>
<img class="of" src="${base}/oficina/play/fondo.webp" alt="">
<div class="velo"></div>
<div class="txt">
  <div class="marca" id="marca"></div>
  <div class="sec">BIPLOT<b>.</b>PLAY</div>
  <h1>La <span>visita</span></h1>
  <p>Un problema real de punta a punta, en diez pasos y siete minijuegos.</p>
</div>
<div class="pie"><span class="jugar"><svg viewBox="0 0 16 16"><path d="M3 1.5v13l11-6.5z"/></svg>Jugar</span><span class="url">biplot.cl/oficina/play</span></div>
<script>document.getElementById('marca').innerHTML = '<svg viewBox="0 -148 478.2 149.49" role="img" aria-label="BiPlot">' + window.Elenco.logotipo + '</svg>';</script>
</body></html>`, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(500);
  guardar('oficina/play/og.jpg', await codificar(await pg.screenshot(), 'image/jpeg', 0.86));
  await pg.close();
}

// 3. La pantalla de la sala de juegos: La visita recién empezada, con toda la oficina a la vista, el equipo en sus
// salas y el paso E1 por delante. Se recorta el rincón del motor, la estantería, el plano y las máquinas (CAJA, en
// coordenadas de la escena) y se deja en 920 × 324, el formato de la pantalla gigante.
if (hacer('pantalla')) {
  const CAJA = [-507, -56, 882, 310.6], W = 920, H = 324;
  const pg = await nav.newPage({ viewport: { width: 2000, height: 1250 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await pg.goto(`${base}/oficina/play/`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(800);
  await pg.click('button:has-text("Empezar")');
  await pg.waitForTimeout(1500);
  await pg.click('button:has-text("Quedarme aquí")');
  await pg.waitForTimeout(800);
  await pg.click('#z-todo');
  await pg.waitForTimeout(1500);
  const clip = await pg.evaluate((CAJA) => {
    // Sin la interfaz encima: sólo la oficina, el equipo y los pasos
    for (const s of ['.zoom', '#dialogo', '#sig', '#aviso', '.barra']) document.querySelectorAll(s).forEach((e) => { e.style.visibility = 'hidden'; });
    const r = document.querySelector('#capa').getBoundingClientRect(), vb = document.querySelector('#capa').viewBox.baseVal, s = r.width / vb.width;
    return { x: r.x + (CAJA[0] - vb.x) * s, y: r.y + (CAJA[1] - vb.y) * s, width: CAJA[2] * s, height: CAJA[3] * s };
  }, CAJA);
  guardar('oficina/media/play/pantalla-visita.webp', await codificar(await pg.screenshot({ clip }), 'image/webp', 0.82, W, H));
  await pg.close();
}

await nav.close(); srv.close();
