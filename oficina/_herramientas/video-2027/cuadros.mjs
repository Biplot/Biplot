#!/usr/bin/env node
// Para revisar sin renderizar el video: saca cuadros sueltos (en segundos) de una composición a out/cuadros/.
//   node cuadros.mjs Equipo 1.5 10.2 17.4     → out/cuadros/Equipo-1.5.png, …
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const [id, ...segundos] = process.argv.slice(2);
if (!id || !segundos.length) { console.error('Uso: node cuadros.mjs <composición> <segundo> [<segundo>…]'); process.exit(2); }
const dest = path.join(aqui, 'out', 'cuadros'); fs.mkdirSync(dest, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(aqui, 'src', 'index.ts'), publicDir: path.join(aqui, 'public'), rspack: true });
const composition = await selectComposition({ serveUrl, id });
for (const s of segundos) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
  const output = path.join(dest, `${id}-${s}.png`);
  await renderStill({ serveUrl, composition, frame, output, imageFormat: 'png', scale: 0.5 });
  console.log('✓', path.relative(aqui, output));
}
