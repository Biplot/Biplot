# Videos 2027: la nueva temporada de BiPlot.TV

Los videos del canal, hechos de nuevo con el elenco 2027, la oficina de noche y la marca v2 «El Medidor». Están
escritos en código con [Remotion](https://www.remotion.dev/) (React): cada cuadro se dibuja con las ilustraciones del
elenco (`assets/oficina/elenco/`), fotos de la oficina tal como la dibuja `escena.js` y las fuentes de la marca. La
música y las voces las compone `../teaser/musica.mjs` (sintetizadas, sin muestras) desde el mismo guion que la imagen.
No gasta créditos de nada ni necesita red para renderizar. Esta carpeta no se publica (`.vercelignore` deja fuera
`_herramientas`).

| Composición | Video | Cuadro |
|---|---|---|
| `Equipo` | «Pasa, la oficina está abierta»: el problema, la oficina de noche, los nueve integrantes con su placa, su lema y su frase, el motor de diez fases, todos juntos y el cierre con Plotty (75 s) | 1920×1080 |
| `EquipoVertical` | El mismo, para historias y reels | 1080×1920 |

## Cómo se usa

Desde esta carpeta, con Node 20 o más nuevo:

```bash
npm install
node preparar.mjs          # public/: el elenco, las fotos de la oficina (con Edge o Chrome) y la música
npx remotion studio        # el Studio, para verlo y ajustarlo en el navegador
node cuadros.mjs Equipo 12.8 17.4   # cuadros sueltos (en segundos) a out/cuadros/, para revisar sin renderizar
npx remotion render Equipo out/equipo-h.mp4
npx remotion render EquipoVertical out/equipo-v.mp4
```

`preparar.mjs` se vuelve a correr cuando cambian los textos del elenco en `oficina/datos.js`, las ilustraciones, la
oficina o el guion (con `--solo textos`, `--solo elenco`, `--solo placas` o `--solo audio` hace sólo una parte). `public/` no se sube, salvo `public/fuentes/` (DM Sans y DM Mono,
licencia OFL).

## Cómo está hecho

- `src/equipo/elenco.ts`: el nombre, rol, placa, lema y frase de cada integrante, y las fases del motor, copiados de
  `oficina/datos.js` por `preparar.mjs` (no se edita a mano: los textos se cambian en `datos.js`). Cada uno dice en el
  video su frase, y Plotty cierra repitiendo la suya como invitación.
- `src/equipo/guion.ts`: el guion, en segundos a 100 pulsos por minuto (un compás = 2,4 s). Los momentos (la oficina,
  el título, cada integrante, el motor, el cierre), el orden del elenco y la voz de cada uno. Lo leen la imagen y la música, así
  los cortes caen con los golpes y cada línea se escribe mientras su personaje habla.
- `src/equipo/escenas.tsx`: las escenas (la intro, la oficina, la presentación de cada uno, el medidor E0–E9, el motor,
  todos juntos y el cierre). Cada una se acomoda sola al cuadro horizontal o vertical.
- `src/equipo/Equipo.tsx`: el orden de las escenas y la música.
- `src/marca.tsx`: los colores, las fuentes, el logotipo y los fondos (la noche con su cuadrícula de puntos y el papel
  milimetrado del cierre).

Licencia de Remotion: gratis para personas y empresas de hasta tres personas; una empresa más grande necesita la
licencia de empresa (remotion.pro).
