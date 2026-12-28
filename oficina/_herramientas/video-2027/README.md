# Videos 2027: la nueva temporada de BiPlot.TV

Los videos del canal, hechos de nuevo con el elenco 2027, la oficina de noche y la marca v2 «El Medidor». Están
escritos en código con [Remotion](https://www.remotion.dev/) (React): cada cuadro se dibuja con las ilustraciones del
elenco (`assets/oficina/elenco/`), fotos de la oficina tal como la dibuja `escena.js` y las fuentes de la marca. La
música y los efectos (sin voces) los compone `sonido.mjs`, con los instrumentos sintetizados de `../teaser/musica.mjs`,
desde el mismo guion que la imagen.
No gasta créditos de nada ni necesita red para renderizar. Esta carpeta no se publica (`.vercelignore` deja fuera
`_herramientas`).

| Composición | Video | Cuadro |
|---|---|---|
| `Equipo` | «Pasa, la oficina está abierta», el reel del equipo (30 s, para TikTok y Reels): el gancho (un problema por segundo), la oficina de noche, los nueve integrantes con su placa y su lema (uno por compás), todos juntos y el cierre con la pregunta de Plotty | 1080×1920 |
| `EquipoEfectos` | El mismo, sólo con los efectos (sin música, a -18 LUFS), para ponerle encima un audio de la app | 1080×1920 |
| `EquipoHorizontal` | El mismo en horizontal, para la tele de la oficina y la web | 1920×1080 |

## Cómo se usa

Desde esta carpeta, con Node 20 o más nuevo:

```bash
npm install
node preparar.mjs          # public/: el elenco, las fotos de la oficina (con Edge o Chrome) y la música
npx remotion studio        # el Studio, para verlo y ajustarlo en el navegador
node cuadros.mjs Equipo 12.8 17.4   # cuadros sueltos (en segundos) a out/cuadros/, para revisar sin renderizar
npx remotion render Equipo out/equipo-reel.mp4
npx remotion render EquipoEfectos out/equipo-reel-efectos.mp4
npx remotion render EquipoHorizontal out/equipo-horizontal.mp4
```

`preparar.mjs` se vuelve a correr cuando cambian los textos del elenco en `oficina/datos.js`, las ilustraciones, la
oficina o el guion (con `--solo textos`, `--solo elenco`, `--solo placas` o `--solo audio` hace sólo una parte). `public/` no se sube, salvo `public/fuentes/` (DM Sans y DM Mono,
licencia OFL).

## Cómo está hecho

- `src/equipo/elenco.ts`: el nombre, rol, placa, lema y frase de cada integrante, y las fases del motor, copiados de
  `oficina/datos.js` por `preparar.mjs` (no se edita a mano: los textos se cambian en `datos.js`). Cada uno dice en el
  video su lema, y Plotty cierra con su frase escrita en un globo.
- `src/equipo/guion.ts`: el guion, en segundos a 120 pulsos por minuto (un compás = 2 s): el gancho, la oficina, un
  integrante por compás, todos juntos y el cierre. Lo leen la imagen y el sonido, así cada corte cae en un golpe.
- `sonido.mjs`: la música (pop electrónico en la menor, la–fa–do–sol, un acorde por integrante) y los efectos de cada
  corte y de lo que aparece en pantalla, sin voces; los mezcla a -14 LUFS. Para que hablen, la idea es darle a cada
  personaje una voz propia más adelante.
- `src/equipo/escenas.tsx`: las escenas (el gancho, la oficina, la presentación de cada uno, el medidor E0–E9, todos
  juntos y el cierre). Están pensadas para el vertical, con los textos lejos de los bordes que tapa la app, y se
  acomodan solas al horizontal.
- `src/equipo/Equipo.tsx`: el orden de las escenas y el sonido (completo o sólo efectos).
- `src/marca.tsx`: los colores, las fuentes, el logotipo y los fondos (la noche con su cuadrícula de puntos y el papel
  milimetrado del cierre).

Licencia de Remotion: gratis para personas y empresas de hasta tres personas; una empresa más grande necesita la
licencia de empresa (remotion.pro).
