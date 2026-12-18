# BiPlot

Sitio de BiPlot — automatización de procesos hecha a la medida.

Sitio estático (HTML, CSS y JavaScript, sin build). Se sirve tal cual:

- `index.html` — portada nueva con la marca «El Medidor» (diciembre de 2026, primera versión simple; se itera
  desde aquí). DM Sans y DM Mono, combinación Plano: azul lápiz con cuadrícula, papel, tinta y amarillo resaltador;
  el rojo queda sólo para datos (el punto del logo). Todo vive en un solo archivo (estilos y script adentro, sin
  `assets/site.js`); los archivos de la marca están en `assets/marca/` (íconos, `manifest.webmanifest`,
  `og-portada.png` y las fotos de la portada), para no tocar los íconos que usan la oficina, el diario y plotline.
  Orden: portada con **el medidor** (una frase que se completa con los números del equipo: personas, minutos, tarea y
  veces por semana; da las horas al mes, el año, las jornadas y una lectura, y arma el WhatsApp con la medición; todo
  se calcula en el navegador y nada sale si la persona no lo manda), la cinta con las palabras de los clientes, lo que
  hacemos (con «Atención por mensajería», que pide la verificación de Meta), cómo trabajamos, casos (cada uno enlaza a
  su sala), precios sin montos, preguntas, «Más de BiPlot» (Rumbo con su elefante, la oficina, La Línea y Seis
  décadas) y contacto. Mantiene los anclajes que usan otras páginas (`#contacto`, `#metodologia`, `#faq`,
  `#precios`, `#oficina`, `#rumbo`, `#casos`, `#diario`, `#servicios`) y el pie legal. Respeta «reducir movimiento».
  La portada anterior (Cormorant y Mulish, video de fondo, el elefante que pasea) quedó en el historial de git
  (`git show 35f8fce:index.html`); su `assets/site.js` y sus videos siguen en el repositorio.
- `plotline.html` — recorrido "Cómo pensamos la automatización": el papel, la terminal, el enredo y el genérico, y al
  final «Hoy · BiPlot HQ» (la línea con alguien a cargo de cada tramo) y «Tu turno» (el local libre del barrio).
- **Consultas**: el formulario de contacto de `index.html` abre WhatsApp como siempre y, en el mismo clic, manda la consulta a la bandeja de consultas de BiPlot (`assets/consulta.js`: nombre,
  correo si lo dejó, mensaje y las etiquetas `utm_*` de la dirección por la que entró la persona, guardadas en
  `sessionStorage` al llegar). Plotty, en la oficina, usa el mismo script. Si la bandeja no responde, WhatsApp abre
  igual. El formulario lleva un campo trampa (`sitio`, clase `.hp`) que una persona no ve.
- `oficina/` — BiPlot HQ, la oficina virtual (el equipo, la calle con la sala de cada empresa y kit para Instagram). Ver `oficina/README.md`.
- `assets/` — video, imágenes y scripts. En `assets/oficina/`, lo de la oficina que usa el sitio: las caras del equipo
  (`caras/`, se generan con `node oficina/_herramientas/exportar-kit.mjs --caras`), la visita guiada en versión web
  (`visita-plotty-h.mp4` y `visita-plotty-v.mp4`, con sus pósters; ver la sección de la visita en `oficina/README.md`) y
  dos recortes de los dibujos de la oficina: `oficina-adentro.webp` (el equipo en sus estaciones; se vuelve a sacar con
  `node oficina/_herramientas/fotografiar-adentro.mjs <salida.png>` y se pasa a WebP con calidad 78) y `local-libre.webp`
  (el local «Tu proyecto aquí»).
- `diario/` — **La Línea**, el diario de BiPlot: un newsletter que es un diario de verdad, armado como tomo de manga (una
  tapa a color donde el equipo actúa la noticia de la semana y, adentro, capítulos en blanco y negro con paneles, tramas y
  globos, y las caras del equipo dibujadas en anime), con secciones firmadas por el equipo de la oficina (IA, gestión, casos
  de éxito, economía, deporte…) y su fuente en cada nota. Cada edición en biplot.cl/diario/AAAA-MM-DD/ y la hemeroteca en
  biplot.cl/diario/; el correo se arma desde el mismo contenido con `node diario/_herramientas/armar.mjs`. La N.º 0 es la
  edición de prueba (no indexada). Ver `diario/README.md`.
- `propuestas/fundos-inmobiliaria/` — propuesta de sitio para Fundos Inmobiliaria (no indexada; ver su README).

## Desarrollo local

Cualquier servidor estático sirve. Por ejemplo:

```bash
npx http-server . -p 8080
```

Luego abre http://localhost:8080

## Despliegue

Sitio estático: Vercel (u otro host estático) lo sirve directo desde la raíz, sin paso de build.
