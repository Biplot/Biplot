# Videos 2027: la nueva temporada de BiPlot.TV

Los videos del canal, hechos de nuevo con el elenco 2027, la oficina de noche y la marca v2 «El Medidor». Están
escritos en código con [Remotion](https://www.remotion.dev/) (React): cada cuadro se dibuja con las ilustraciones del
elenco (`assets/oficina/elenco/`), fotos de la oficina tal como la dibuja `escena.js` y las fuentes de la marca. La
música y los efectos (sin voces) los compone `sonido.mjs`, con los instrumentos sintetizados de `../teaser/musica.mjs`,
desde el mismo guion que la imagen.
Renderizar no gasta créditos de nada ni necesita red (los dibujos, la voz y la música de `Marta` se hicieron una vez
en Higgsfield y quedaron en `public/dibujos/`). Esta carpeta no se publica (`.vercelignore` deja fuera
`_herramientas`).

| Composición | Video | Cuadro |
|---|---|---|
| `Marta` | «Son las once», en dibujos animados (32 s, para TikTok y Reels): Marta copia a mano los pedidos de su pastelería, se le pierde uno, cruza a BiPlot y The Architect y The Engine le arman un formulario; cierra a las seis. Con voz, música y subtítulos | 1080×1920 |
| `Toma1` | «Son las once» animado solo con código, de prueba: la primera toma (6,5 s, sin cortes). La cámara parte en el reloj que da las once, baja como grúa y descubre a Marta escribiendo pedidos a mano; bosteza, vibra el teléfono y llegan los mensajes. Con la misma voz y música de `Marta` y efectos de sonido hechos con código | 1080×1920 |
| `Personajes` | La hoja de personajes dibujados con código (Marta, The Architect, The Engine y una clienta), de pie y caminando | 1920×1080 |
| `Equipo` | «Pasa, la oficina está abierta», el reel del equipo (30 s, para TikTok y Reels), calmo: la planilla que no cuadra y alguien que la ordena, la oficina de noche, el equipo todo junto y el cierre con la pregunta de Plotty | 1080×1920 |
| `EquipoHorizontal` | El mismo en horizontal, para la tele de la oficina y la web | 1920×1080 |

## Cómo se usa

Desde esta carpeta, con Node 20 o más nuevo:

```bash
npm install
node preparar.mjs          # public/: el elenco, las fotos de la oficina (con Edge o Chrome) y la música
npx remotion studio        # el Studio, para verlo y ajustarlo en el navegador
node cuadros.mjs Equipo 4.3 18   # cuadros sueltos (en segundos) a out/cuadros/, para revisar sin renderizar
npx remotion render Marta out/son-las-once.mp4 --crf 18
python3 efectos-toma1.py   # los efectos de sonido de Toma1, a public/animado/ (con numpy)
npx remotion render Toma1 out/toma1.mp4 --crf 18
npx remotion render Equipo out/equipo-reel.mp4
npx remotion render EquipoHorizontal out/equipo-horizontal.mp4
```

`preparar.mjs` se vuelve a correr cuando cambian los textos del elenco en `oficina/datos.js`, las ilustraciones, la
oficina o el guion (con `--solo textos`, `--solo elenco`, `--solo placas` o `--solo audio` hace sólo una parte). `public/` no se sube, salvo `public/fuentes/` (DM Sans y DM Mono,
licencia OFL) y `public/dibujos/` (no se pueden volver a armar gratis). `Marta` no necesita `preparar.mjs`.

## «Son las once», en dibujos animados (`Marta`)

- `public/dibujos/escena-1.webp` … `escena-10.webp`: los diez dibujos, hechos en Higgsfield a partir de la hoja de
  personaje de Marta y de las ilustraciones de The Architect y The Engine, para que se vean iguales en todas las
  escenas (1224×2176, un poco más grandes que el cuadro, para el movimiento de cámara). Aby no sale: es la voz de BiPlot
  y va a ser una persona real.
- `public/dibujos/voz.mp3`: la voz que cuenta la historia (generada, acelerada un 6 % y nivelada a -16 LUFS). Si Aby la
  graba, se reemplaza este archivo y se vuelven a medir las pausas para mover los cortes en `guion.ts`.
- `public/dibujos/musica.mp3`: la música, instrumental. Trae su propio final; `Marta.tsx` repite un compás a los 12 s
  para que el acorde final caiga con «biplot.cl».
- `src/dibujos/guion.ts`: los cortes (en las pausas de la voz), los subtítulos, el movimiento de cámara y qué se mueve
  en cada dibujo.
- `src/dibujos/Marta.tsx`: las escenas, que se funden en medio segundo; lo que se mueve (la luz de las lámparas, los
  mensajes que llegan, el polvo en la luz, el círculo rojo, las chispas, el formulario que se envía, el sol de la tarde),
  el subtítulo amarillo, el cierre con el logo y biplot.cl, y la mezcla (la música baja mientras habla la voz; queda a
  -14 LUFS).

## «Son las once», animado con código (`Toma1`)

Lo mismo que `Marta`, pero sin dibujos de IA: todo está dibujado en SVG y se mueve cuadro a cuadro, así que no gasta
créditos y se puede cambiar cualquier cosa. Por ahora es sólo la primera toma, para ver si la calidad convence.

- `src/animado/camara.tsx`: la cámara multiplano. Cada capa (la ciudad, la pared, Marta, el escritorio y lo que está
  delante) vive a una distancia distinta; al moverse, lo cercano se desplaza más que lo lejano. Cada capa se dibuja en
  pixeles tal como se ve con la cámara de referencia, y `grua()` mueve la cámara sin que nada salga disparado.
- `src/animado/martaCerca.tsx`: Marta de frente, sentada: párpados que pesan, pupilas, bostezo, pelo suelto que sigue
  a la cabeza, sombras del lado contrario a la lámpara y brazos que llegan solos a donde tienen que llegar (la punta del
  lápiz sigue la letra en el cuaderno).
- `src/animado/Toma1.tsx`: la toma. La luz (la noche que tiñe todo de azul menos donde llega la lámpara, la luna que
  entra por la ventana y cae en la pared, el polvo, el vapor del té, el grano), el desenfoque de lo que está lejos y
  cerca, la letra que se va escribiendo, los mensajes que llegan y la mezcla (queda a -14 LUFS).
- `efectos-toma1.py`: el tic tac del reloj, el minutero que cae a las once, el soplo de la grúa, el lápiz, la vibración
  del teléfono y el sonido de cada mensaje, sintetizados con numpy. Se vuelve a correr si cambian los tiempos.
- `src/animado/figura.tsx`, `anim.ts` y `mundo.tsx`: los personajes de cuerpo entero (con caminata) y la cuadra en
  corte, para las tomas que vienen.

## Cómo está hecho el reel del equipo

- `src/equipo/elenco.ts`: el nombre, rol, placa, lema y frase de cada integrante, y las fases del motor, copiados de
  `oficina/datos.js` por `preparar.mjs` (no se edita a mano: los textos se cambian en `datos.js`). Del reel sale la
  frase de Plotty, que cierra en su globo.
- `src/equipo/guion.ts`: el guion, en segundos a 80 pulsos por minuto (un compás = 3 s): cuatro escenas largas (el
  problema, la oficina, el equipo y el cierre), los textos y quiénes salen. Es calmo a propósito, con poco texto y sin
  presentar a cada integrante. Aby no sale en los videos: la corresponsal va a ser una persona real. Lo leen la imagen
  y el sonido, así lo que aparece cae con la música.
- `sonido.mjs`: la música, tranquila (piano eléctrico, colchón, bajo y una batería lo-fi baja; la menor, fa, do, sol) y
  unos pocos efectos suaves, sin voces; los mezcla a -14 LUFS sin saturar, con el bajo cuidado para que se oiga bien
  en el parlante de un teléfono. Para que hablen, la idea es darle a cada personaje una voz propia más adelante.
- `src/equipo/escenas.tsx`: las escenas. Todo entra despacio; están pensadas para el vertical, con los textos lejos de
  los bordes que tapa la app, y se acomodan solas al horizontal.
- `src/equipo/Equipo.tsx`: el orden de las escenas, que se funden una en la otra, y el sonido.
- `src/marca.tsx`: los colores, las fuentes, el logotipo y los fondos (la noche con su cuadrícula de puntos y el papel
  milimetrado del cierre).

Licencia de Remotion: gratis para personas y empresas de hasta tres personas; una empresa más grande necesita la
licencia de empresa (remotion.pro).
