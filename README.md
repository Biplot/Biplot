# BiPlot

Sitio de BiPlot — automatización de procesos hecha a la medida.

Sitio estático (HTML, CSS y JavaScript, sin build). Se sirve tal cual:

- `index.html` — portada «Estudio» con la marca «El Medidor» (elegida por Chris el 2026-12-18; se itera directo en
  producción). DM Sans; estilos y script principal en el mismo archivo. Orden: titular con el video de Fundos 360, lo
  que resolvemos, servicios (cinco, con íconos de Phosphor, MIT), «Más allá de la operación» (`#soluciones`), cómo
  trabajamos con precios sin montos, casos (Fundos 360, Nu Home 360 y «Tu proyecto»; los dos primeros enlazan a su
  sala), quiénes somos, más de BiPlot (la oficina, La Línea y Rumbo), preguntas y contacto.
  - «Más allá de la operación» es un visor de proyectos (`assets/estudio/visor.js`, sin librerías): el tour 360 de
    Fundos en WebGL (fotos en `assets/estudio/360/`, lotes y distancias reales en el JSON del HTML), la casa Rapel de
    Nu Home y el perchero de Happy Thoughts en video, un CRM de ejemplo donde quien visita le escribe al asistente, y
    Rumbo de verdad dentro de un celular. Los videos corren solo si se ven y nunca con «reducir movimiento».
  - Rumbo corre desde `assets/estudio/rumbo-demo/`, una copia congelada de la app (sin servidor ni claves, `noindex`)
    con la cuenta de ejemplo de Camila, que se rehace cada vez que se abre y queda solo en el navegador. Se carga
    recién al llegar a su pestaña. Para actualizarla: `python3 _herramientas/rumbo-demo/armar.py ../rumbo`.
  - Los archivos de la marca están en `assets/marca/` (íconos, `manifest.webmanifest`, `og-biplot.png`), para no
    tocar los íconos que usan la oficina, el diario y plotline. Mantiene los anclajes que usan otras páginas
    (`#contacto`, `#metodologia`, `#faq`, `#precios`, `#oficina`, `#rumbo`, `#casos`, `#diario`, `#servicios`) y el
    pie legal. La portada anterior (Cormorant y Mulish, video de fondo, el elefante que pasea) quedó en el historial
    de git (`git show 35f8fce:index.html`); su `assets/site.js` y sus videos siguen en el repositorio.
- `plotline.html` — recorrido "Cómo pensamos la automatización": el papel, la terminal, el enredo y el genérico, y al
  final «Hoy · BiPlot HQ» (la línea con alguien a cargo de cada tramo) y «Tu turno» (el local libre del barrio). Lo que es
  de BiPlot va en la marca v2: la interfaz fija (botones, el dial, «Agenda un diagnóstico», el foco), esos dos capítulos y
  las transiciones hacia ellos (DM Sans y DM Mono, la noche `#0D1C4A`/`#0B1533`, la línea cielo y el punto rojo). Las
  cuatro épocas conservan los colores y las letras de su tiempo. Los clips de esas dos transiciones (`assets/flatten.mp4`,
  3↔4, y `assets/handoff.mp4`, 4↔5) son los de Higgsfield con la línea pasada de turquesa a cielo con
  `python3 _herramientas/plotline/recolorear-clips.py` (se corre sobre el clip original; ver el script).
- **Consultas**: el formulario de contacto de `index.html` abre WhatsApp como siempre y, en el mismo clic, manda la consulta a la bandeja de consultas de BiPlot (`assets/consulta.js`: nombre,
  correo (obligatorio desde el 22-12-2026, en el contacto, en «Tu cotización» y en Plotty), mensaje y las etiquetas `utm_*` de la dirección por la que entró la persona, guardadas en
  `sessionStorage` al llegar). Plotty, en la oficina, usa el mismo script. Si la bandeja no responde, WhatsApp abre
  igual. El formulario lleva un campo trampa (`sitio`, clase `.hp`) que una persona no ve.
- **¿Cuántas horas se te van?** (`#horas`, desde el 31-12-2026): hasta tres tareas que se repiten (minutos, veces y cada
  cuánto) y, si la persona quiere, el sueldo bruto de quien las hace; muestra horas al mes, lo que cuestan al año y qué
  parte de una persona son. La cuenta se hace en el navegador (`assets/horas.js`) con `assets/calculadora-horas.js`, que
  **es generado** (no se edita aquí: viene del núcleo de BiPlot y se rearma con su script). Nada se manda hasta que la
  persona toca «Quiero medirlo de verdad» y después envía el contacto: entonces la consulta lleva también sus tareas
  (`horas` en `assets/consulta.js`).
- `oficina/` — BiPlot HQ, la oficina virtual (el equipo, la calle con la sala de cada empresa y kit para Instagram). Ver `oficina/README.md`.
  BiPlot.TV, su canal, está **entre temporadas** desde diciembre de 2026: sin videos hasta que se rehagan con el elenco 2027
  (ver «BiPlot.TV entre temporadas» en `oficina/README.md`).
- `assets/` — video, imágenes y scripts. En `assets/oficina/`, lo de la oficina que usa el sitio: las caras del equipo
  (`caras/`, se generan con `node oficina/_herramientas/exportar-kit.mjs --caras`; BiPlot.Play saca las suyas, el fondo
  de La visita, su imagen para compartir y la pantalla de la sala, con `node oficina/_herramientas/fotografiar-play.mjs`) y
  dos recortes de los dibujos de la oficina: `oficina-adentro.webp` (el equipo en sus estaciones; se vuelve a sacar con
  `node oficina/_herramientas/fotografiar-adentro.mjs <salida.png>` y se pasa a WebP con calidad 78) y `local-libre.webp`
  (el local «Tu proyecto aquí» abierto; se vuelve a sacar con `node oficina/_herramientas/fotografiar-libre.mjs <salida.png>`,
  a 1600 × 900 y también a WebP con calidad 78; la curva de «Tu turno» termina en su entrada, en el punto 618, 772).
- `diario/` — **La Línea**, el diario de BiPlot (**en pausa** desde diciembre de 2026: `biplot.cl/diario` redirige a la
  portada y la oficina no la muestra; ver «En pausa» en `diario/README.md`): un newsletter que es un diario de verdad, armado como tomo de manga (una
  tapa a color donde el equipo actúa la noticia de la semana y, adentro, capítulos en blanco y negro con paneles, tramas y
  globos, y las caras del equipo dibujadas en anime), con secciones firmadas por el equipo de la oficina (IA, gestión, casos
  de éxito, economía, deporte…) y su fuente en cada nota. Cada edición en biplot.cl/diario/AAAA-MM-DD/ y la hemeroteca en
  biplot.cl/diario/; el correo se arma desde el mismo contenido con `node diario/_herramientas/armar.mjs`. La N.º 0 es la
  edición de prueba (no indexada). Ver `diario/README.md`.
- `propuestas/fundos-inmobiliaria/` — propuesta de sitio para Fundos Inmobiliaria (no indexada; ver su README).
- `tour-modular/` — biplot.cl/tour-modular: un plano 2D que se levanta en 3D, se recorre por dentro y se comenta por
  recinto. Es una copia de lo que publica el repositorio `Biplot/tour-modular` (`index.html`, `css`, `js`, `d` y `ar`):
  los cambios se hacen y se prueban allá, y después se copian acá. Los tipos de los modelos de realidad aumentada están
  en `vercel.json`.

## Desarrollo local

Cualquier servidor estático sirve. Por ejemplo:

```bash
npx http-server . -p 8080
```

Luego abre http://localhost:8080

## Despliegue

Sitio estático: Vercel (u otro host estático) lo sirve directo desde la raíz, sin paso de build.
