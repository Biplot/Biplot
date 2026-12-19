// Fotografía el local libre del barrio («Tu proyecto aquí») abierto y sin interfaz, para el capítulo «Tu turno» de
// plotline.html (assets/oficina/local-libre.webp).
// Uso, desde la raíz del repo: node oficina/_herramientas/fotografiar-libre.mjs <salida.png> ["295 797 415 233.4"]
// (el encuadre del sitio es ese viewBox, a 1600 × 900; después se pasa a WebP con calidad 78). La curva de plotline
// termina en la entrada punteada del local, en (618, 772) de la foto: si cambia el encuadre, hay que moverla.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..'), salida = process.argv[2], vb = process.argv[3] || '295 797 415 233.4';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(raiz, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const pg = await nav.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
// Sin la bienvenida: se marca la visita como ya hecha y se vuelve a cargar
await pg.addInitScript(() => { try { localStorage.setItem('oficina-visto', '1'); } catch (e) {} });
await pg.goto(`http://127.0.0.1:${srv.address().port}/oficina/`, { waitUntil: 'networkidle' });
await pg.waitForTimeout(3000);
// Se abre el local desde el menú «Recorrer», como lo haría una persona: así se ve por dentro, sin techo
const abierto = await pg.evaluate(() => { const b = document.querySelector('#recorrer [data-id="libre"]'); if (b) b.click(); return !!b; });
if (!abierto) { console.error('No encontré el local libre en el menú Recorrer'); process.exitCode = 1; }
await pg.waitForTimeout(2500);
const info = await pg.evaluate((vb) => {
  const s = document.querySelector('#svg-escena');
  document.body.style.visibility = 'hidden'; s.style.visibility = 'visible';
  Object.assign(s.style, { position: 'fixed', inset: '0', width: '1600px', height: '900px', zIndex: '9999' });
  s.setAttribute('viewBox', vb); s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  // Sin el resalte de la zona elegida
  s.querySelectorAll('.resalte, .resalte-suelo, .resalte-actor').forEach((e) => { e.style.display = 'none'; });
  return { ahora: s.getAttribute('viewBox') };
}, vb);
await pg.waitForTimeout(900);
await pg.screenshot({ path: salida });
console.log(JSON.stringify(info));
await nav.close(); srv.close();
