# La oficina de BiPlot

BiPlot HQ: una oficina dibujada que se puede recorrer, al modo de una banda virtual, en medio de su barrio. Desde la
calle, la oficina y cada local se ven cerrados, con el nombre y el logo de su empresa pintados en el techo. Al tocar la
oficina, el techo se desvanece y adentro trabaja el equipo. Al tocar un local, se le va el techo y se ve por dentro, con
su gente y alguien que camina entre los muebles; al lado se abre su vista previa (su video o su sala dibujada, lo que
hicimos y quién lo hizo) y desde ahí se entra a la sala de esa empresa, con su gente caminando, sus pantallas reales,
sus enlaces y el equipo que la hizo. Las mismas piezas sirven para Instagram y para compartir cada sala.

- Página: `oficina/index.html` → **biplot.cl/oficina/** (GitHub Pages publica `main`).
- Enlaces directos: `/oficina/#oficina` (adentro), `/oficina/#lupe`, `/oficina/#haru` (la sala de Haru), `/oficina/#archivo`,
  `/oficina/#calle-salud`, `/oficina/#conversar`… (cualquier integrante, lugar, sala o calle). Lo de adentro abre la
  oficina solo.
- Para compartir una sala: **biplot.cl/oficina/haru/** (y `fundos/`, `eleven/`, `nuhome/`, `rumbo/`, `rococoro/` y
  `archivo/`, el museo): en un chat se ve su imagen y al abrirlo se entra a la oficina, directo en esa sala.
- BiPlot.Play, el juego de la oficina: **biplot.cl/oficina/play/** (La visita) y `/oficina/#play` (su sala en la plaza).
  La dirección corta **biplot.cl/play** lleva a La visita, y **biplot.cl/play/planilla** (o cualquier otro minijuego)
  a ese minijuego suelto.
- Kit para Instagram: `oficina/kit/` (galería) y `oficina/kit/png/` (los PNG).

## El equipo

Siete integrantes, cada uno con placa, y dos mascotas. **Su diseño es el elenco de 2027** (diciembre de 2026), con una
sola paleta para todos y en dos versiones:

- **La ficha**, para la oficina, el kit y las caras: dibujo de cuerpo entero, a tinta, en `assets/oficina/elenco/<id>.webp`.
  Su tamaño y el recorte de la cara están en `_herramientas/dibujos/fichas-2027.json`; su alto frente al resto, en
  `ALTO_FICHA` de `generar.mjs` (The Architect, apenas más alto que The Engine).
- **El cabezón**, el que camina por la oficina y las salas: en vector, con el mismo trazo, color plano y contorno que el
  resto de la gente, y la cara, el pelo y la ropa del dibujo nuevo (`cabezones/elenco2027.mjs`, con sus medidas en
  `cabezones/medidas.json`). El equipo se distingue por la mirada y los accesorios, no por otra técnica. Su número va en
  el grupo `.pj-num`: si el personaje mira al otro lado, `oficina.css` lo vuelve a dar vuelta para que se lea.

Los dibujos de antes quedan en `_herramientas/dibujos/` (`banda/`, `ilustracion/` y `ANTERIORES` en
`cabezones/todos.mjs`), fuera de la oficina. Su vestuario de gala (`aby-elegante`) queda guardado ahí, en su dibujo anterior, también fuera de la oficina.
Los números: Lupe 1, The Architect 2, Bucle 3, The Engine 4, Grillo 5, Tamandúa 6 y Plotty 0. Coral no aparece en ningún
dibujo.

**El reboot de diciembre de 2026** dejó el elenco en nueve, para no saturar la oficina: salieron Celda, Faro, Pepa y
Felipe. Su trabajo lo tomaron otros: los datos (E3) los carga Bucle; la puesta en marcha (E7), The Engine, que baja al
tubo de producción; la cosecha (E9) y la estantería, Atlas, que ordena los libros volando y guía El Archivo; y BiPlot.TV,
Aby, que guía su recorrido y anuncia lo que sigue en la tele. La medición (E8) queda con Lupe. `relevos` en `datos.js`
dice quién tomó el trabajo de cada uno: el equipo de un proyecto que llega de la vitrina (`fichas.js`) o del CRM
(`crm.js`) y las notas de La Línea ya publicadas pueden traer todavía sus ids, y se cambian por los de quien lo tomó.
Sus dibujos quedan en `_herramientas/dibujos/` (cabezones, banda e ilustración), fuera del elenco (`IDS` en
`generar.mjs`).

El teaser del equipo, la visita con Plotty en video y los capítulos de BiPlot.TV mostraban los diseños anteriores: en
diciembre de 2026 salieron todos de la oficina y BiPlot.TV quedó entre temporadas (ver «BiPlot.TV entre temporadas», más
abajo). Se rehacen de nuevo, con el elenco 2027 y la marca v2. Las herramientas que armaban esos videos
(`_herramientas/teaser/` y `visita/`) usaban los dibujos en vector.

| Integrante | Nombre | Rol | Placa | Dónde está | Frase |
|---|---|---|---|---|---|
| **Lupe** | Guadalupe Cifuentes | Diagnóstico | E1 | Sala de diagnóstico | «Lo que no se mide, no se mejora.» |
| **The Architect** | | Estrategia y proyectos | E2 | Sala de planos | «Primero el plano, después la máquina.» |
| **The Engine** | | Ejecución y puesta en marcha | E4 (y E7) | Sala de máquinas y el tubo a producción | «Deja que eso lo haga el sistema.» |
| **Grillo** (Pixel) | Gregorio Llanos | Diseño | E5 | Su estación | «Si no se entiende, lo dibujo de nuevo.» |
| **Bucle** (Kilo) | Benjamín Ochoa | Datos y desarrollo | E3 (y E5) | Sus estaciones: datos y código | «Vamos de a poco, pero que funcione.» |
| **Tamandúa** | Amanda Urrutia | Validación | E6 | Su estación | «Si se puede romper, lo rompo yo antes.» |
| **Aby** | | La corresponsal | PRENSA | El set | «Tres, dos, uno… estamos al aire.» |
| **Atlas** | | El bibliotecario (mascota de The Architect) | 360° (lleva E9) | La estantería del núcleo; pasa a proyectar el mapa en la mesa de dos | «Sube al balcón: desde aquí se ve todo.» |
| **Plotty** | | Recepción | E0 | Recepción | «¿Qué te está quitando tiempo?» |

Pronombres para los textos: Lupe, Tamandúa y Aby en femenino; el resto en masculino. En los textos públicos
se habla de integrantes, todos con placa y con el mismo trato.

## Qué hay en la oficina

**La oficina.** Desde la calle se ve cerrada: el edificio en tinta, con el logotipo de la marca y «HQ» en el techo, ventanas encendidas y
la puerta al fondo del pasaje. Se entra tocándola (o el pasaje), con «Entrar a la oficina» en la bienvenida y el menú, o
con `#oficina`; se sale con «Salir a la calle», `Escape` o el botón atrás del navegador. Mientras está cerrada, su
interior no se dibuja ni se anima. Adentro: la recepción con Plotty, la vitrina y, sobre el mesón, la libreta del primer capítulo de «Seis décadas» (la hoja
con renglones, la corrección en rojo, la línea a mano, el timbre y el clip: ahí empieza la línea); el muro del equipo; las estaciones de Grillo, Bucle (la de datos y la de código) y
Tamandúa; el tubo "A producción", donde baja The Engine; la sala de diagnóstico con el motor en la pizarra; la estantería del núcleo
(Atlas, los cuatro casos de referencia, el Recetario y "Seis décadas"); el café con el reloj en hora de Chile; y al fondo
la **Sala de planos y máquinas** (The Architect y The Engine frente a frente en la mesa de dos, Atlas proyectando el
mapa cuando pasa por ahí, y el tubo del plano que baja a los racks), **el set** donde graba Aby, el **laboratorio de métricas** y la **sala de
reuniones**. La **Puerta 404** es una caja cerrada: nunca se abre.

**La marca, ploteada.** Desde el reboot (diciembre de 2026), la oficina lleva la marca v2 de BiPlot (el kit «El
Medidor»: tinta, papel y el cuarto rojo de la dona) sólo como ploteo y letreros, sin tocar a los personajes: el
logotipo sobre el eje en el muro de la entrada y el eje pintado en papel por los dos muros; el vinilo esmerilado con el
patrón de donas en todos los vidrios, a la altura de los ojos; las placas de las salas en tinta y papel; el logotipo en
el set; el símbolo en su baldosa tinta en el tótem de Plotty; y un pendón con «Agenda tu diagnóstico» junto a la
recepción. Los materiales son los de una oficina real, de noche: piso de madera cálida, muros tinta, escritorios de
roble con costados blancos, metal negro, la estantería de madera oscura con libros de colores y plantas verdes en
macetas de cerámica. Los trazados del logotipo y del símbolo van dentro de `escena.js` (`LOGO`, `LOGO_EJE`, `SIMB` y
`marca()`) y, para el techo del edificio y el arco del pasaje, en `_herramientas/dibujos/barrio/marca.mjs`, copiados de
los SVG del kit. El símbolo nunca va al lado del logotipo: su dona es la o de «BiPlot».

Afuera, lo de BiPlot va con los mismos materiales de noche: la calle, las veredas, la plaza, el pasaje con su
directorio, los edificios de BiPlot (la oficina, El Archivo y BiPlot.TV, en tinta con el rojo de la marca), el local que
se arrienda y el sitio libre. Asfalto, veredas de hormigón, pasto y árboles verdes, faroles de metal negro con luz cálida,
bancas de madera y una pileta de piedra (`NOCHE` y `deNoche()` en `_herramientas/dibujos/barrio/entorno.mjs`, y `CB` en
`escena.js` para las calles que arma la página). **Las empresas no cambian por dentro**: sus interiores y sus salas
siguen con la paleta de siempre (`COL`), porque `deNoche()` la cambia sólo mientras se dibuja lo de BiPlot; por fuera,
cada una tiene su fachada (más abajo, en «La calle principal»). Detrás de la
escena, el cielo es de noche (`--bp-fondo-noche`), con la cuadrícula en papel muy tenue; las salas siguen con
`--bp-fondo-marca`.

**La interfaz, en la línea de la portada.** Todo lo que no es dibujo (la barra, el panel «Recorrer», las tarjetas, el
chat, la tele y sus controles) va con la marca v2 como la portada de biplot.cl. La barra es la de la portada: papel, el
logotipo en tinta con su cuarto rojo, «La oficina», «Volver al sitio» y «Agenda tu diagnóstico» en la píldora tinta. Los
paneles van en la tinta oscura de las fichas de la portada (`#0D1C4A` sobre `#0B1533`), con DM Sans y DM Mono, textos
en papel, enlaces y acentos en cielo (`#9DC3FF`), el foco en el amarillo del resaltador (`#FFE14D`) y los botones en
píldora: el principal en papel con letra tinta, los demás con contorno. «Agenda tu diagnóstico» va en una píldora blanca
dentro de los paneles y en tinta sobre la barra; el rojo se guarda para la señal de cliente calificado del chat. La
credencial de cada integrante (`placaTarjeta()` en `_herramientas/dibujos/generar.mjs`) lleva el logotipo y el isotipo v2
(los de `assets/marca/`). Los tokens están en `:root` de `oficina.css` (`--bp-*`, más `--tinta`, `--papel`, `--cuad`,
`--rojo`, `--res`, `--lapiz` y `--cielo`); las salas propias siguen con sus colores (`--p-*`, desde `datos.js`).

**La calle principal.** Por delante de la oficina: un local por proyecto con sala dibujada a mano (Nu Home 360,
Fundos 360, Haru 360 y Eleven 360, el pasaje a BiPlot HQ, Rumbo y Rococoro.studio), el local libre "Tu proyecto aquí" y
**El Archivo**. La calle creció un local con Rococoro (el 1 de noviembre de 2026): el local libre y El Archivo se corrieron
un lugar y la plaza ganó un tramo, con dos jacarandas, un árbol, una banca y un farol.
Los locales se ven cerrados: el nombre corto de la empresa y su logo pintados en el techo, el borde del techo del color
de su marca y, por fuera, **una fachada propia de cada negocio** (`barrio/fachadas.mjs`): Haru, de madera quemada con
alero de tejas, noren rojo y dos faroles de papel; Eleven, de planchas de metal negro con el nombre en neón y una
vitrina con bicicletas de spinning, trotadora y saco de box; Nu Home, revestida en madera, con un pórtico de acero con
forma de casa y la maqueta de una casa en la vitrina; Fundos, de piedra con la franja verde y las fichas de parcelas en
venta en la vitrina; Rumbo, con la marca de su app (su logo y su tema Norte, en `salas-propias/marca-rumbo.mjs`):
paneles de tinta índigo, el nombre con su lema, la aguja ámbar de punta a punta, el elefante de la app en la vitrina y un
teléfono con la app en Norte noche; y Rococoro.studio, una boutique burdeos con el nombre en bronce y vitrinas en
arco con maniquíes. Los locales de las calles por rubro llevan la fachada de siempre (vitrina, toldo y letrero del
color del caso). **Al tocar uno se abre**: el techo se desvanece y se ve por dentro, un adelanto de
su sala con su gente y alguien que camina entre los muebles (el vecino de la derecha, que lo taparía, se vuelve
transparente mientras tanto); vuelve a cerrarse al cerrar su panel, al salir de su sala o al entrar a la oficina. La
calle es tranquila: dos personas caminando por la vereda, el repartidor, una clienta en el directorio y, en la plaza
(con su mural, la pileta y el quiosco), un abuelo y una paseadora con su perro; la gente de cada local está adentro y
se ve al abrirlo. En el **pasaje** está el directorio con las calles del barrio. Al fondo de la plaza, junto a la
oficina, está el edificio de **BiPlot.TV**, el canal de BiPlot (más abajo).

| Local | En el techo | Al tocarlo se abre y se ve | Y su panel |
|---|---|---|---|
| Nu Home 360 | Su logo y NU HOME | La casa armándose con la grúa; el maestro camina entre los módulos | Su vista previa, con su video |
| Fundos 360 | Su logo (el escudo dorado) y FUNDOS | La maqueta del loteo; un cliente le da la vuelta | Su vista previa, con su video |
| Haru 360 | Su logo (el cuadrado rojo) y HARU | La barra de sushi y las mesas; la mesera va y viene | Su vista previa, con su video |
| Eleven 360 | El 11 de su sala y ELEVEN | La trotadora, las pesas y el torniquete; el instructor recorre | Su vista previa, con su sala dibujada |
| Rumbo | Su logo (el bocado ámbar con la flecha) y RUMBO | En Norte noche: el camino del día 1 al 30 hasta la escalera, la rosa de los vientos con la aguja ámbar y su lema; la corredora lo recorre | Su vista previa, con su sala dibujada |
| Rococoro.studio | El abanico de su logo y ROCOCORO | Su portada, la colección colgada y el probador con el maniquí que lleva la cabeza de la Directora; ella recorre su tienda | Su vista previa, con su sala dibujada |
| Tu proyecto aquí | «Se arrienda · Tu proyecto aquí», punteado | El local disponible, el de BiPlot, en la marca v2 (el punteado cielo y «Agenda tu diagnóstico» en píldora papel); una visita lo recorre | La sala de ventas dibujada, «Entrar a la sala de ventas» y la conversación con Plotty |
| El Archivo | Su carpeta de colores y EL ARCHIVO | Los estantes de carpetas; alguien busca un caso | El museo dibujado, «Entrar al museo» y el fichero con todos los casos |

Eleven 360 lleva la marca de su sala mientras no tengamos su logo oficial (va en `media/salas/` y en `LOGO`,
en `barrio/barrio.mjs`). Rumbo lleva el de su app (`assets/logo.svg` del repo Biplot/rumbo), dibujado en
`salas-propias/marca-rumbo.mjs` junto con su tema Norte; lo usan su techo, su fachada, su local y su sala.

**La sala de cada empresa.** La vista previa de un local trae su video (o su sala dibujada), lo que hicimos, los enlaces,
quién trabajó y el botón **Entrar a la sala**: la cámara entra y se abre su sala en grande (`salas.js`, se carga recién
la primera vez). Las seis salas de la calle principal son **salas propias**: al entrar se está en el lugar de la
empresa (su sala de ventas, su restaurante, su club, su día), en sus colores y con su letra, sin números ni panel. Lo que
se toca se ilumina con su nombre y abre su tarjeta; su gente habla sola en burbujas; abajo va su barra, con su marca, su
frase, su botón y un recorrido con alguien de la empresa (si sus botones no caben en una línea, como en una pantalla
mediana con el menú abierto, bajan a una segunda); y en un rincón chico está BiPlot, cuya tarjeta trae todo lo que
traía el panel: lo que construimos (con las pantallas reales, de los videos de cada caso, con datos de ejemplo), lo que
resolvimos, el video, los enlaces, el equipo que lo hizo, los resultados (día 30, 60 y 90: pendientes hasta que se midan
y el cliente lo autorice) y el enlace para compartirla. En cada sala dos personas caminan entre los muebles, y una es
quien guía el recorrido. Cada sala tiene su dirección (`#haru`): el botón atrás del navegador vuelve a la calle. Una sala
sin `salaPropia` (una sala nueva, mientras se arma) se ve como antes: un **punto por módulo** y el panel al lado.

**La sala propia de Nu Home.** La sala de Nu Home 360 ya no es una sala con puntos: al entrar se está en la sala de ventas
de Nu Home (20 × 14 baldosas, la propuesta aprobada), sin números ni panel. Tiene el taller detrás del vidrio («Así se
arma tu casa», con la carta Gantt real en su pantalla), el muro de la marca y el ventanal hacia la cordillera, el salón y
la entrega (una familia recibe sus llaves), las terminaciones, la asesoría (los escritorios, la mesa de maqueta con el
terreno a escala y la pantalla grande con el diseñador 3D real), la casa piloto (un módulo de 6 m con terraza y pérgola),
los tres modelos en maqueta, la recepción con su felpudo y, chico, el rincón de BiPlot («Hecho con BiPlot») con Bucle
(E5, porque Nu Home 360 está en desarrollo). Así se recorre:

- La sala llena el espacio libre y se mueve y se acerca como la oficina (arrastrar, rueda, pellizco, flechas, `+` y `−`,
  `0` para verla entera); se entra viendo la sala entera y, en celular, la entrada de cerca.
- Lo que se toca se ilumina con un contorno dorado punteado y su nombre; al tocarlo (o con Enter) se abre su tarjeta, en
  el estilo de Nu Home (crema, títulos en Cormorant Garamond, botones negros con su punto dorado), junto a la zona o, en
  celular, como hoja desde abajo. Se cierra con la × o con `Escape`. Las zonas: recepción, cada modelo, casa piloto,
  asesoría, mesa de maqueta, pantalla del diseñador, terminaciones, taller, salón y ventanal, entrega y el rincón de BiPlot.
  La pantalla del diseñador y las terminaciones, que son imágenes, se abren de frente (más abajo, «La vista de frente»).
- La gente habla sola: cada tanto aparece una frase sobre alguien, de a una o de a dos (nunca con la animación pausada ni
  con «reducir movimiento»). Al tocar o elegir con teclado a quien habla, se ve su frase.
- Abajo va la barra de Nu Home: su marca, «Casas modulares. Pasa, recorre la casa piloto y conversa con nuestras
  asesoras.», **Diseñar la mía** (el cotizador, en otra pestaña) y **Recorrer con una asesora**. «Hablar con una asesora»
  aparece sólo cuando esté el WhatsApp de Nu Home en `datos.js` (hoy `null`, pendiente). Los contactos de Nu Home nunca
  van al WhatsApp de BiPlot; «Agenda tu diagnóstico» queda sólo para BiPlot.
- **Recorrer con una asesora**: la cámara va zona por zona (la entrada, la casa piloto, la asesoría, las terminaciones,
  el taller, el salón y el rincón de BiPlot), la asesora se para junto a cada una y dice lo suyo, y la barra lleva
  «Anterior», «Ver más» (abre la tarjeta de esa zona), «Siguiente» y la ×. Sin animación con «reducir movimiento».
- El rincón de BiPlot abre la tarjeta de BiPlot (en sus colores): «Hecho con BiPlot», Nu Home 360 «En desarrollo», el
  resumen, las pantallas reales en una tira con el nombre de cada módulo, el video, lo que resolvimos, el enlace, el
  equipo, los resultados, «Comparte esta sala», «Pasar a BiPlot HQ» y «Agenda tu diagnóstico»: todo lo que traía el panel.
  Un proyecto con su minijuego en BiPlot.Play (`juego: { id, texto }` en datos.js: Nu Home 360 y Fundos 360) suma, junto a
  «Pasar a BiPlot HQ», el botón que lo juega (`play/#juego=<id>`).
- Siguen «Volver a la calle», las salas vecinas, el botón atrás del navegador y `#nuhome`. `Escape` cierra primero la
  tarjeta (o el recorrido) y después sale a la calle.

**Los diálogos son de ejemplo.** Las frases de las burbujas, lo que dice la asesora en el recorrido y los textos de las
tarjetas son borradores («los diálogos los vemos después»), marcados en `datos.js`, hasta que Nu Home los revise. Las
medidas de las tarjetas son las del diseñador de Nu Home 360 y las asesoras y asesores son ilustraciones sin nombre.

**Las salas propias de Fundos, Haru, Eleven, Rumbo y Rococoro.** Siguen el modelo de la de Nu Home, cada una con lo real de la
empresa (su sitio, su carta, su app) y sus propios textos de ejemplo:

- **Fundos 360**: la sala de ventas de Fundos Inmobiliaria, en su verde y dorado. La recepción con sus valores, el
  mirador 360° con los tres paisajes en el ventanal (Malalcahuello, Marchigüe y Puerto Varas), el salón, la maqueta del
  predio con el lote 25 (5.000 m², $35.990.000, disponible, «Verlo en el plano»), el equipo, la firma y «mi compra» (con
  sus pantallas reales) y The Engine en el rincón de BiPlot. Barra: «Ver los proyectos» (su propuesta en biplot.cl) y
  «Recorrer con una ejecutiva».
- **Haru 360**: Haru Isidora, sushi de autor en Arica, en su negro y rojo con Montserrat. La barra de sushi (el
  Chinchorrero, $8.000), la pizarra de los rolls, la cocina a la vista (las comandas en pantalla), el salón con el QR de
  la carta, el bar, la terraza, retiro y delivery, la caja y Lupe en el rincón de BiPlot. Barra: «Ver la carta» (su carta
  digital) y «Recorrer con la anfitriona».
- **Eleven 360**: Eleven Club, en su negro y naranja con Anton y Chakra Petch. La recepción con sus planes y la huella,
  el trofeo, el peso libre, la asesoría, la zona fuerza, el cardio frente a su frase, la sala de clases (Power Jump),
  calistenia, el horario real de la semana, el team, la cafetería, la tienda y Lupe en el rincón de BiPlot, con la
  propuesta («Propuesta de BiPlot»). Barra: «Ver planes» (su sitio) y «Recorrer con un coach».
- **Rumbo**: un día con la app, en su tema Norte (tinta índigo, el índigo de lo hecho, la aguja ámbar en el botón de
  lo que sigue y el lavanda), con Bricolage Grotesque en los títulos y Figtree en el texto, y su logo en el felpudo, en el
  celular y en la pantalla del kiosco. El celular como centro del día, el ritual de
  mañana y de noche, los objetivos, las lecturas, la rueda de la vida, los hábitos y la racha, las recompensas, el
  diario, las finanzas, la salud, la tienda y el elefante que crece (de Cría a Sabio), con Tamandúa en el rincón de
  BiPlot («Hecho en BiPlot», porque Rumbo es nuestro). Barra: «Abrir Rumbo» y «Recorrer un día».
- **Rococoro.studio**: la tienda-taller de una marca de ropa de diseño de autor, que es también la redacción de «El
  Rococoro», su diario, en su paleta (papel blanco, tinta, Burgundy Rose y Dark Rose), con Instrument Serif en las
  tarjetas, Jost en los rótulos y la gótica de su cabecera (UnifrakturMaguntia) en su marca, la de la barra (`fuente.logo`
  en su `salaPropia`). La vitrina con el look de la portada, «Lectura obligada» en el sofá, la portada en el muro, la
  colección en dos percheros, el set del lookbook entre diarios, el probador con el maniquí que lleva la cabeza de la
  Directora, el taller con sus figurines y «Del boceto a tu clóset», la sala de redacción con la votación de la próxima
  colección, la caja con la tarjeta abanico, el rincón de la Directora (su retrato, la tinta de su tatuaje tal cual, y sus
  cartas) y Grillo en el rincón de BiPlot (prototipo en desarrollo). **La Directora es un personaje de la sala** y guía el
  recorrido: la mujer con cabeza de pez del tatuaje de la marca, con la cabeza de su sitio (`cabezaPez()` en
  `visitantes.mjs`, pasada desde la de Biplot/rococoro-studio). Es cabezona como el resto, pero es la única con su propio
  cuerpo (`directora()`): cintura y caderas marcadas, top corto, mangas de malla, pretina alta, pantalón pitillo, las
  piernas largas y cruzadas en los tobillos, taco aguja, pestañas, rubor y un contorno más fino. Barra en Dark Rose: «Ver la colección» (su
  sitio) y «Recorrer con la Directora». Sus prendas, tallas y textos son de ejemplo, como en su sitio, y la sala no muestra
  precios mientras la marca no los confirme. Todavía no tiene pieza en El Archivo: llega cuando su caso se publique en
  biplot.cl.

Como en Nu Home, las frases, lo que dice quien guía el recorrido y los textos de las tarjetas son de ejemplo (marcados en
`datos.js`) hasta que cada empresa los revise; la gente de las salas son ilustraciones sin nombre, y ninguna sala tiene
todavía WhatsApp propio (sin él, no hay botón para escribirles; nunca va el de BiPlot en su lugar).

**El Archivo, el museo de BiPlot.** El Archivo también tiene su sala propia (su dibujo en
`barrio/salas-propias/archivo.mjs`; sus textos en `datos.js`, en `salas.archivo.salaPropia`). Se entra desde su panel en
la calle («Entrar al museo»), con `#archivo`, desde las salas vecinas (va entre la sala de ventas y BiPlot.TV) o con
**biplot.cl/oficina/archivo/**. Es una sala de galería en orden: dos filas de vitrinas iguales, en las mismas columnas, y
una sola línea en el piso («Seis décadas, la misma línea»), del mismo grosor todo el camino. Adelante, las épocas, de
derecha a izquierda como se entra (1985 la libreta, 1990 la terminal, 1998 el software de caja, 2015 el portátil con sus
tres palabras y hoy las diez fases de BiPlot HQ, sin vidrio); cada una lleva a su capítulo del sitio (`plotline.html#ch0`
a `#ch4`). La línea parte color papel en el atril de la entrada y va tomando el color de cada época hasta volverse
cielo en hoy (el azul de BiPlot); da una sola vuelta, frente al primer plano de la oficina, y vuelve por la fila de atrás, con una pieza de cada
desarrollo en el orden en que llegaron a biplot.cl (la escritura de Fundos 360, el QR de Haru 360, el módulo de Nu Home
360, la huella de Eleven 360 y el elefante de Rumbo), cada una con su pantalla real y «Entrar a su sala». Termina en el
punto rojo del pedestal libre: tu turno, el único lugar con «Agenda tu diagnóstico». En los muros, la línea de tiempo de
2026 (con las fechas del historial del sitio), el fichero con todos los casos por rubro y su buscador (también en la
barra: «Todos los casos»), entre el fichero y el primer plano, un cuadro con BiPlot HQ el día que abrió (el 25 de
septiembre, con una sala por proyecto adentro; en la imagen, el letrero de una mesa va en blanco) y, donde termina el
muro de la izquierda, **los diseños anteriores** de The Architect y The Engine (`media/salas/archivo-disenos-anteriores.webp`):
el primer dibujo, del 25 de septiembre; el elenco redibujado, del 6 de octubre, y sus cabezones de la oficina, hasta que
el 7 de octubre llegaron el científico de planos y el carpintero. En el muro del fondo, junto al fichero y donde parte la
línea de tiempo, **la primera oficina** (`media/salas/archivo-primera-oficina.webp`): BiPlot HQ en dos pisos, la planta
baja con el equipo y el piso 1 con una sala por proyecto, fotografiados sin interfaz desde su versión del 25 de septiembre
(en el historial de git); la planta que estaba frente a ese tramo del muro pasó a la esquina. La línea de tiempo llega al 7 de
octubre (BiPlot.TV y el dúo renovado). El piso no lleva textos: los años van en las cédulas. Lo cuida Atlas, que guía volando el recorrido de
catorce paradas (los diseños anteriores y la primera oficina van después de hoy), con cuatro visitas. Es de BiPlot, así que va en la marca v2, como la sala de ventas:
el piso en azul noche, los muros en papel, el nombre del museo con el lápiz y la raya roja, las cédulas en tinta con el
cielo, el atril y los bordes en cielo, el logotipo sobre las diez fases (vistas de frente) y el punto rojo donde sigue la
línea; las piezas guardan los colores de su época y de su empresa, y Atlas, los suyos. Su barra va en la noche, con la
píldora papel, y sus tarjetas, como las cédulas de un museo, en papel con el lápiz y «Agenda tu diagnóstico» en tinta.

**La sala de ventas de BiPlot.** El local libre de la calle principal («Se arrienda · Tu proyecto aquí») también tiene su
sala propia (su dibujo en `barrio/salas-propias/ventas.mjs`; sus textos en `datos.js`, en `proyectos` → `libre` →
`salaPropia`). Se entra desde su panel en la calle («Entrar a la sala de ventas»), con `#libre` o con
**biplot.cl/oficina/libre/**, y va entre Rococoro y El Archivo en las salas vecinas. Es una sala de ventas como la de una
inmobiliaria: Plotty recibe en la entrada, en su tótem de las tres preguntas, y guía el recorrido de nueve paradas; la
sala de espera, con otras pymes y sus planillas; la maqueta de la calle principal, con el sitio libre marcado «Tu local» y
Atlas flotando encima, que proyecta el mapa y ve todo el panorama; un local piloto armado adentro, con «Tu marca» y el
enlace biplot.cl/oficina/tu-empresa; en los muros, «Así avanza tu proyecto» (cuatro etapas, diez fases, el entregable de
cada una, el local de la calle en cada estado y Atlas, que ve las diez a la vez), la lista de precios y la promesa (siete
compromisos) y la ventana a la calle, con un botón a la sala de cada vecino; al fondo, la mesa de Lupe, donde termina el
recorrido y está «Agenda tu diagnóstico» (el único botón para agendar de la sala). Todo lo que dice sale del sitio: el diagnóstico desde
$0, la respuesta en menos de 48 horas hábiles, las diez fases y la medición a los 30, 60 y 90 días; quienes la visitan son
ilustraciones sin nombre. Bajo las diez fases de su tarjeta va también Atlas (`atlas: true` en la zona).
Como es de BiPlot, va en la marca v2: tinta, noche, cielo y lápiz, el isotipo y el logotipo v2 (de
`barrio/marca.mjs`) en el pendón, la promesa y la maqueta, DM Sans y DM Mono en sus letreros, «Agenda tu diagnóstico» en
píldora papel sobre la mesa de Lupe y en tinta en sus tarjetas claras. La barra va en la noche con la píldora papel. Atlas
conserva su orbe y su haz menta; los vecinos, su color (Rumbo, el ámbar de su marca Norte, como su fachada).

**BiPlot.TV, el canal de BiPlot.** No es un local de la calle: es un edificio propio al fondo de la plaza, junto a
BiPlot HQ (`CANAL` y `canal()` en `barrio/barrio.mjs`). Va con la marca v2 (tinta, papel y rojo), por fuera y por
dentro. Tiene el televisor del canal (`TV_ICONO`, con el «play» rojo) y «BiPlot.TV» pintados en el techo,
como el logotipo en el techo de la oficina; en el costado que mira al final de la calle, la pantalla gigante con el
estreno; sobre la puerta, la marquesina con ampolletas; la antena (su luz pestañea), la parabólica, dos focos de estreno
que barren el cielo y una alfombra roja con cordones dorados desde el camino hasta la puerta. Al tocarlo, su vista previa trae el
canal por dentro, «Entrar al canal», «Prender la tele» y la programación (cada video se ve ahí mismo, en la tele del
canal). En el menú tiene su propio
botón, «Ver BiPlot.TV, el canal», y también está en la lista de la calle principal y en el recorrido guiado. Se entra
con `#tv` o con **biplot.cl/oficina/tv/**, y en las salas vecinas va después de El Archivo.

**BiPlot.TV entre temporadas** (desde diciembre de 2026). Los diez videos del canal eran del elenco y la marca anteriores
y se rehacen todos, con el elenco 2027 y la marca v2. Mientras tanto el canal sigue abierto, pero sin videos:

- Cada pantalla (el cine, el muro de pantallas, la columna de los capítulos y la repetición de la pantalla del centro, y la
  pantalla gigante del edificio) muestra el letrero de «Nueva temporada · Próximamente» (`proximamente()` en
  `barrio/tv-temporada.mjs`), y los letreros del canal (la marquesina, la cartelera, la franja del set, los anillos y el
  marcador, en cero) dicen lo mismo. Lo manda `TEMPORADA_EN_PAUSA`, en ese mismo archivo.
- En `datos.js`, `salas.tv.salaPropia.enPausa: true`: la cartelera no tiene `programas`, no hay zonas de videos, el
  recorrido con Aby es de seis paradas y sus textos cuentan que se está grabando. En `oficina.js` (`TV_PAUSA`) no hay
  «Prender la tele» ni programación en la vista previa del canal, la mini tele no aparece y la recepción va sin el video
  de BiPlot en 30 segundos. El menú dice «Próximamente».
- La tele sigue para el «Ver con sonido» de los casos (en sus salas y fichas): sus canales son los videos de Fundos, Haru
  y Nu Home 360 y, al final, «Tu proyecto». Las salas de las empresas siguen con sus videos.
- Se borraron los videos de la tele (`media/tv/` entero, `assets/casos/teaser-biplot-*` y `assets/oficina/visita-plotty-*`);
  quedan en el historial del repo.

Los videos nuevos se hacen en `_herramientas/video-2027/` (Remotion, ver su README): ya está «Pasa, la oficina está
abierta», el reel del equipo (30 s, vertical para TikTok y Reels, y también en horizontal).

Para volver al aire: los videos nuevos en `media/tv/` con sus miniaturas, sus zonas y los `programas` de la cartelera en
`datos.js` (ver «Un video nuevo en BiPlot.TV», en «Cómo se edita»), `enPausa: false` (o sacarlo) y sus textos de
temporada (el texto del canal, el de la cartelera, la pantalla grande, el marcador, las burbujas y el recorrido),
`TEMPORADA_EN_PAUSA = false` con los nombres del estreno en los dibujos, y regenerar. Las pruebas de la tele y su
programación (`probar-oficina.mjs`) vuelven a correr solas, y hay que ponerlas al día con los videos nuevos.

Adentro (su dibujo en `barrio/salas-propias/tv.mjs`; sus textos en `datos.js`, en `salas.tv.salaPropia`) es un estudio
de televisión con su sala de estreno:

- **El cine**, con la pantalla grande del estreno, su telón y dos filas de butacas con público.
- **El set** de Aby: la pared con la marca del canal, el escritorio, dos focos y dos cámaras.
- **El camarín**, que espera al próximo invitado: la silla de director dice «Tu proyecto» y aquí está el único botón para
  agendar de la sala, «Agenda tu diagnóstico».
- En el muro, **«Así se hace un capítulo»** (guion y look, animación y música, al aire; se abre de frente); a su lado,
  **la columna de los capítulos** de Nu Home y de Fundos, tres pantallas una sobre otra; y el **muro de pantallas**, un
  monitor por video de BiPlot y de los casos, en el orden de los canales de la tele, con su consola.
- En la entrada, **la cartelera** (abre toda la programación, con «Prender la tele») y el carro de las cabritas.
- Al medio, colgando sobre la cancha como en la NBA, **la pantalla del centro**. En una cara pasan las repeticiones (el
  estreno, la visita de Plotty, BiPlot en 30 segundos y los tres casos 360, 3,5 segundos cada una: `.loc-repe`, en
  `oficina.css`, turna seis) y en la otra va el marcador: BiPlot.TV de local con los videos del canal, el reloj con lo que
  dura el estreno y, de visita, «Tu proyecto», que todavía no entra a la cancha. Los anillos de luces llevan una cinta que
  corre (`.loc-led`), la panza lleva la marca y el reloj de posesión, y en el piso está el círculo central. Al tocarla se
  abre de frente: el marcador en grande y las seis repeticiones, con «Prender la tele». Con «reducir movimiento» queda
  quieta en el estreno.

Cada pantalla abre su tarjeta con su video, sin sonido; «Ver con sonido» prende la tele del canal (más abajo). La barra
del canal parte con «Prender la tele» y después «Recorrer con Aby»: Aby guía el recorrido de quince paradas, con la
cámara encendida. Sus frases son de ejemplo hasta
que ella las apruebe; el público, el operador y las visitas son ilustraciones sin nombre.

Por dentro también va en la marca v2, como el edificio: el estudio en la noche (el piso, los muros, el telón, las
butacas y la consola), el cielo donde la v1 tenía cian y menta (la cinta del set, los anillos de luces, el marcador, el
filete y el círculo de la cancha), el lápiz sobre lo claro («Así se hace un capítulo» y la cartelera, en papel) y DM Sans y
DM Mono en sus letreros. El televisor del canal es el mismo del techo (`ISO_TV`, con el «play» rojo) y «.TV» va en rojo.
El rojo es sólo para la marca y para tu proyecto: la estrella del camarín, su luz en el piso y, en el marcador, «¿Entras a
la cancha?». Sus tarjetas van en la noche con el cielo, y los botones, en la píldora papel con el punto rojo.

**La programación** son diez videos, en este orden: BiPlot en 30 segundos, «Pasa, la oficina está abierta» (el teaser
del equipo), la visita de Plotty, Fundos, Haru y Nu Home 360, los capítulos de Nu Home («Del plano a la máquina» y
«Teléfono roto») y de Fundos («Vendido dos veces») y, al final, «Un bocado a la vez» (el capítulo de Rumbo, el estreno).
Primero BiPlot (quiénes somos, el equipo y cómo trabajamos), después los casos y al final los capítulos, el más nuevo
justo antes de «Tu proyecto»: así la tele cuenta una historia de corrido, y el «A continuación» de Aby calza (después
de Nu Home 360 anuncia el primer capítulo, y después del estreno viene «El próximo capítulo puede ser el tuyo»). Los
capítulos de Nu Home y de Fundos se publican con el permiso de cada cliente (01-10-2026). Los capítulos, el estreno y el
teaser del equipo están en `media/tv/` en versión web (16:9 y 9:16, con sus pósters), junto a la miniatura de cada
pantalla (`pantalla-<id>.webp`); los demás, donde ya estaban. Los capítulos de otros clientes se suman cuando cada
cliente apruebe mostrarlos.

**La tele de BiPlot.TV.** Todo «Ver con sonido» de la oficina (en las tarjetas y la vista previa del canal, en la
recepción de BiPlot HQ y en el rincón de BiPlot de cada sala) se ve en la tele del canal, con toda la programación a mano.
En el computador es un televisor con sus antenas y su control remoto; en el celular (y en una tablet parada), la pantalla
entera, con los botones del video y una barra abajo, y el video en vertical si el celular está parado. Se prende en el
video que se tocó y se cambia de canal con CH ▲▼, con los números (del 1 al 11: como en la tele, el 1 espera un momento
por la segunda cifra, y 1 y 0 es el 10) o con la guía de programación; en el celular, también deslizando hacia arriba o
hacia abajo. Entre canal y canal hay un tercio de segundo de estática con el número del que entra, y arriba aparece el
canal con su nombre, como en la tele (se esconde solo). Al terminar un video, Aby anuncia el siguiente con su frase
del recorrido («A continuación») y a los cinco segundos pasa solo; «Quedarme aquí» lo detiene. El último canal, el 11,
es «Tu proyecto», que todavía no sale al aire: una carta de ajuste en los
colores de la marca con «Agenda tu diagnóstico», el único botón para agendar de la tele. Cada video lleva los botones de su tarjeta
(su sala, «Descargar Rumbo», BiPlot HQ o Plotty), en el borde de la tele o sobre la barra. La tele marca lo visto (en el
control y en la guía) y, si se cerró a la mitad, la próxima vez sigue desde ahí («Seguimos donde quedaste», con «Desde el
principio»); lo visto y dónde quedó se guardan sólo en ese navegador. «Prender la tele» (el primer botón de la barra del
canal, en la pantalla del centro, en la cartelera y en la vista previa del canal) la prende en el último canal que se vio,
o en el 01. Con «reducir movimiento» (o la oficina en pausa) el cambio es directo, sin estática. Sus textos salen de
`datos.js`: los canales son los `programas` de la cartelera, en ese orden; el
último, su `cierre`; y las frases, las del `recorrido`. El código está en `oficina.js` («La tele de BiPlot.TV») y sus
estilos en `oficina.css` (`.tele`). Se eligió entre tres (el control remoto, una sala de control y unas historias como
las de Instagram); la maqueta de las tres quedó en el historial (`_herramientas/propuestas/README.md`).

**La mini tele.** Para que la tele no se pierda, una tele chiquita con sus antenas está siempre a la vista, en toda la
oficina (en la calle, en BiPlot HQ y en cada sala): en el computador va sobre los controles de la cámara, con «Prender
la tele» abajo (en una pantalla baja, más chica), y en el celular, más chica, en la fila de los controles. Pasa el canal
en vivo y sin sonido, con las miniaturas de la programación: cada 4,5 segundos cambia de canal, con un golpe de estática
y el número arriba, como la tele grande; con «reducir movimiento» o la oficina en pausa queda quieta. Al tocarla, la
tele se prende en el canal que muestra, y al apagarla la mini queda en el canal que se estaba viendo. Se esconde
mientras la tele está prendida y cuando una tarjeta sube desde abajo en el celular; en el computador, las tarjetas de
una sala no llegan bajo ella. Sus canales son los mismos de la tele (sin «Tu proyecto»). El código está en `oficina.js`
(«La mini tele») y sus estilos en `oficina.css` (`.mini-tele`). Se eligió entre dos (un botón «Prender la tele» arriba y
la mini tele); la maqueta de las dos quedó en el historial (`_herramientas/propuestas/README.md`).

**BiPlot.Play, la sala de juegos.** El hermano chico de BiPlot.TV: un edificio propio en la esquina de la plaza que mira a
la calle, entre el canal y El Archivo (`PLAY` y `play()` en `barrio/barrio.mjs`). Va en la marca v2, como el canal
(tinta, papel y el rojo), con el lápiz (`#FFE14D`, el amarillo de La visita) para lo que se juega. En el techo, el control
de la sala (`PLAY_ICONO`: la cruz, un botón rojo y uno lápiz) y «BiPlot.Play» pintados; en la esquina, una palanca
gigante con su bola roja; por la vitrina se ven las máquinas encendidas, con la marquesina «La visita · 7 minijuegos» y
el letrero de la sala encima; en el costado que mira al final de la calle, la pantalla con La visita esperando jugador
(«Jugar» pestañea; quieto con «reducir movimiento»). Un camino nuevo baja de la puerta al de la plaza, con una pizarra y
quienes esperan su turno. Para que quepa se corrieron una jacaranda, la banca de ese tramo y un farol.

Al tocarlo, su vista previa (`htmlPlay()` en `oficina.js`; sus textos en `datos.js`, en `salas.play`) trae la sala por
dentro, «Jugar La visita», «Entrar a la sala de juegos» y los siete minijuegos, cada uno con su fase y quien lo lleva.
También está en el menú («Jugar en BiPlot.Play», bajo «Ver BiPlot.TV, el canal»), en la lista de la calle principal y en
el recorrido guiado, después del canal. `#play` entra directo a la sala, que va después de BiPlot.TV en las vecinas.

**La sala de juegos por dentro** (`salas-propias/play.mjs`; lo que dice en `salas.play.salaPropia`) es un arcade en
tinta con el lápiz: al fondo, la pantalla gigante con La visita (`media/play/pantalla-visita.webp`, una captura del
juego) y su consola de dos jugadores, con el lugar del 1P libre; el muro de la marca con los diez pasos (en lápiz los
que se juegan); y el canje de premios, cuyo premio mayor es «tu diagnóstico» (lleva al WhatsApp). En la pared de la
izquierda, la fila de máquinas: una por minijuego (`MAQUINAS`, en el orden de los pasos, con su pantalla, su marquesina
y su color), y cada una se juega suelta, fuera de La visita, con `play/#juego=<id>` (su intro, su demostración y su
«por qué este paso»; al terminar, «Volver a la sala de juegos» o «Jugar La visita completa»; no toca lo que llevas en
La visita). Es otra cosa que `play/juego/?j=<id>` (más abajo), la de la portada y de biplot.cl/play/<id>: ésa muestra el
minijuego solo, sin su paso, y no vuelve a la sala. Al final de la fila, las dos máquinas de las empresas, con el mueble
en los colores de su marca y su sigla en vez del paso: «Día de visitas» (Fundos 360) y «Del plano a la casa» (Nu Home
360); se juegan igual, sueltas, con su propia portada. En el medio, el hockey de aire
(The Architect contra The Engine, 2–2), la garra con los peluches de Plotty y los pufs; a la entrada, la máquina de
fichas («gratis, sin registro») con «Cómo se juega». Plotty la recorre volando.

Un minijuego nuevo: su máquina es una línea en `MAQUINAS` (id, paso, marquesina, color y, si es de una empresa, el
mueble de su marca) más el dibujo de su pantalla en `PICTO`, y su tarjeta en `salas.play.salaPropia.zonas`, con
«Jugar …» (`{ juego: '<id>' }`). Sólo los pasos (E0 a E9) se encienden en el muro. La fila tiene nueve puestos
(`PUESTOS`) y hoy está llena: la zona `proximos` ya no se dibuja, y para más hace falta otra fila (con menos de nueve,
los puestos libres vuelven a ser «próximamente», con su tarjeta `proximos`). Para que se juegue suelto con su paso, ese
paso en `visita.js` va con `est('<paso>', { … juego: '<id>' })`; uno sin paso (los de las empresas) se juega con su
propia portada. Después se regenera.

**Los minijuegos de las empresas** (`juegos/fundos.js`, `juegos/nuhome.js` y sus estilos en `juegos/empresas.css`, con
la tipografía y la paleta de cada marca) cuentan el problema que resolvió su plataforma, en dos vueltas de un minuto: la
primera como se trabajaba antes y la segunda con la plataforma. «Día de visitas» (Fundos 360, con The Engine): una
sala de ventas de parcelas en sábado; con la planilla y el grupo de WhatsApp un lote se vende dos veces, con Fundos 360
todos ven el mismo plano al instante. «Del plano a la casa» (Nu Home 360, con Bucle): se arman casas modulares con el
plano que llega; por WhatsApp la foto viene girada y la familia cambia de idea con la casa armada, con el cotizador cada
módulo trae su número y los cambios entran antes de fabricar. Antes de cada vuelta, una demostración con la mano
(`BP_DEMOS.fundos`, `fundos2`, `nuhome` y `nuhome2`, registradas en el mismo archivo) muestra qué hay que hacer.

**La visita** (`oficina/play/`, **biplot.cl/oficina/play/**) es el juego: se recorre la oficina dibujada (`fondo.webp`,
la oficina por dentro sin gente; el equipo de `../elenco.js` camina encima y sus caras salen de
`../../assets/oficina/caras/`) resolviendo un problema de ejemplo de punta a punta: una inmobiliaria pierde consultas entre
WhatsApp, el formulario y una planilla, y el dueño pide un sistema nuevo. Son los diez pasos del motor (E0 a E9) y en
siete de ellos, quien lo lleva te pone a hacerlo en un minijuego con su demostración al partir: el cronómetro del día
(Lupe, E1), «Al aire: ¿qué camino?» (The Architect, E2), la planilla `final_final_v3.xlsx` (Bucle, E3), La Línea
(The Engine, E4), El Lunes (Grillo, E5), «Cázalo antes» (Tamandúa, E6) y La estantería (Atlas, E9). Cada paso muestra
por qué se hace, cómo queda sin él y con él, y al final queda la guía para empezar en tu empresa, con «Agenda tu
diagnóstico» por WhatsApp. Lo que llevas se guarda sólo en ese navegador (`localStorage`) para seguir donde quedaste. El
código: `visita.js` (el recorrido), `visita-datos.js` (los textos), `minis.js` y `juegos/` (los minijuegos, con
`juegos/demo.js`, las demostraciones). La imagen para compartir es `og.jpg`. Las cifras y los plazos son de ejemplo.

**Las imágenes de BiPlot.Play** salen de la oficina tal como está, con `node oficina/_herramientas/fotografiar-play.mjs`
(o `fondo`, `og` o `pantalla`, para una sola): `play/fondo.webp` (la oficina abierta sin interfaz y sin el equipo, con
el muro del equipo, en el viewBox `VB` de `visita.js` a 2,4×: 3480 × 2088), `play/og.jpg` (el título y ese fondo, a
1200 × 630) y `media/play/pantalla-visita.webp` (La visita recién empezada, con toda la oficina a la vista y el rincón
del motor, la estantería, el plano y las máquinas recortado a 920 × 324). Se vuelven a sacar cuando cambia el elenco o
la oficina; la sala de juegos carga la pantalla por su dirección, así que no hace falta regenerar los dibujos.

**Cada minijuego, suelto** (`oficina/play/juego/?j=planilla`): la misma ventana de La visita con un solo juego, para
jugarlo sin el recorrido. Los ids son `cronometro`, `caminos`, `planilla`, `linea`, `lunes`, `bichos` y `cosecha`, y
los de las empresas, `fundos` y `nuhome` (biplot.cl/play/fundos y /play/nuhome); la
página lleva `<base href="../">` para que las rutas de los juegos sigan sirviendo. Al terminar ofrece «Jugar La visita»,
«Otro minijuego» y «Jugar de nuevo». La portada de biplot.cl (el bloque BiPlot.Play de «Más de BiPlot», `#play`, y el
botón «Play» de la barra) la abre en una ventana con un iframe (`assets/estudio/play.js`); dentro del iframe, «Cerrar» y
Escape avisan con `postMessage` para cerrarla. Un minijuego nuevo: su archivo en `juegos/` registrado en
`window.BP_JUEGOS`, su línea en `MINIS` de `visita.js` y de `juego/index.html`, su tarjeta en el bloque de la portada y
su máquina en la sala de juegos (arriba, «La sala de juegos por dentro»).

**El quiosco y el cintillo de La Línea.** *La Línea está en pausa desde diciembre de 2026* (`salas.quiosco.enPausa` en
`datos.js` y `QUIOSCO_CERRADO` en `barrio/barrio.mjs`): la oficina no pide `ultima.json`, así que nada de lo que sigue
aparece, y el quiosco tiene la cortina abajo con un «PRÓXIMAMENTE». Cómo reabrirla, en «En pausa» de `diario/README.md`.
El quiosco de diarios de la plaza, al lado de BiPlot.TV, se toca (y está en
la lista de la calle principal y en el recorrido guiado): su panel muestra la última edición de La Línea, el diario de
BiPlot, con su tapa, su titular y los de la portada, «Leer la edición» y «Ediciones anteriores». La tele lleva abajo un
cintillo con esos titulares, que pasan como en un noticiero (quietos con «reducir movimiento» o la oficina en pausa).
Los dos leen `../diario/ultima.json` (lo arma `diario/_herramientas/armar.mjs` sólo con ediciones que no son de prueba;
lo que trae se revisa y se pone como texto): sin edición, el quiosco dice cuándo sale la próxima y la tele va sin
cintillo. La zona del quiosco está en `barrio/barrio.mjs` (junto a la de BiPlot.TV), lo que dice en `datos.js`
(`salas.quiosco`) y el código en `oficina.js` («La Línea, el diario de BiPlot», `htmlQuiosco` y `pintarCintillo`).
Con una edición publicada, además: la ficha de cada integrante que firma una sección lleva su nota de la semana en un
globo (con su cifra y «Leer su nota», que abre su sección; `globoLinea`); Plotty avisa en la bienvenida, en la recepción
y en su ficha que salió el número (`avisarBienvenida`); y la pantalla del centro de BiPlot.TV, vista de frente, suma
«El marcador de La Línea», la sección que firma Aby (`marcadorLinea`, la busca por sección, con `marcadorLinea: true` en su zona de `datos.js`). Si la
ficha ya estaba abierta (un enlace directo como #aby) cuando llega el archivo, el globo se agrega sin cerrarla.
Si la edición trae su video de la semana (`video` en `ultima.json`, de `diario/_herramientas/video.mjs`), la tele
suma el canal «La Línea de la semana» justo antes de «Tu proyecto» (`canalesTele`), con «Leer La Línea»: el horizontal
en la pantalla grande y el vertical en el celular parado, como los demás canales.
En El Archivo, debajo de «La primera oficina», está el estante de La Línea (la zona `hemeroteca` en
`salas-propias/archivo.mjs`, con su parada en el recorrido con Atlas): su tarjeta lista un tomo por número publicado (`tomos`
de `ultima.json`, el más nuevo primero, con su tapa; `tomosLinea`) y, mientras no hay ninguno, cuándo llega el primero.

**Las vitrinas, en 3D.** Al tocar una vitrina del museo (cada época, cada desarrollo y el pedestal libre) se abre en
grande y en 3D, sobre la sala oscurecida: su pedestal con su cédula, su vidrio y la pieza del centro van girando, una
vuelta cada 20 segundos, con su texto al lado (su capítulo, su pantalla real, «Entrar a su sala»). Al abrirse se ve igual
que en la sala y desde ahí gira. Se pausa con «Pausar el giro», se gira a mano con sus flechas o arrastrándola, y con
«reducir movimiento» (o la oficina en pausa) queda quieta. Las diez fases de hoy siguen abriéndose de frente.

**La vista de frente.** En todas las salas propias, lo que es una imagen (un mural, una pizarra, un letrero, un paisaje,
un cuadro, una pantalla) no abre una tarjeta al costado: se abre de frente, derecho, en grande y completo, con la sala
oscurecida detrás (se sigue viendo), y debajo (o al lado, si la imagen es angosta) va lo que cuenta su tarjeta, con sus
botones. En el museo: el mural de las diez fases (el proceso completo, con quién lleva cada fase), la línea de tiempo de
2026, el cuadro de BiPlot HQ el día que abrió, el primer plano, la primera oficina y los diseños anteriores; en Nu Home, las terminaciones y la pantalla real del
diseñador; en Fundos, los tres paisajes del ventanal y el letrero del equipo; en Haru, la pizarra de los rolls; en
Eleven, el horario y el team; en Rumbo, la rueda de la vida, los hábitos, las recompensas y la noche; en Rococoro, la
portada, los figurines, «Del boceto a tu clóset», la votación, la tarjeta abanico y el retrato de la Directora; en BiPlot.TV,
«Así se hace un capítulo» y la pantalla del centro. Lo que tiene su
propia explicación (un mueble, un rincón con su gente) sigue abriendo su tarjeta (las vitrinas del museo, en 3D), y la foto que traiga (una
pantalla real) se toca y se abre igual, en grande y completa, con su pie «datos de ejemplo»; también las pantallas del
rincón de BiPlot. Se cierra con la ×, con `Escape` o tocando lo oscuro, y el foco vuelve a lo que se tocó; abierta desde
el recorrido («Ver más»), al cerrarla el recorrido sigue en la misma parada. La imagen se ve siempre entera: un letrero
chico no se agranda más de 3,2 veces y, en celular, la línea de tiempo trae además sus fechas en texto, debajo.

**Cómo se arma una sala propia.** Todo lo de la empresa sale de su dibujo y de `datos.js`: una sala pasa a ser propia con
`salaPropia` en su proyecto (sus colores, su letra, su marca, sus textos, quién habla, qué dice cada zona y el recorrido)
y con sus zonas en el dibujo (`zona()` y `lugar()`): la de Nu Home en `barrio/salas-grandes.mjs` y las demás en
`barrio/salas-propias/`, una por archivo, con sus piezas comunes (muros, pantallas, sillas, el kiosco de BiPlot) en
`salas-propias/comun.mjs`. La del museo no es de un proyecto: su `salaPropia` está en `salas.archivo`; la sala de ventas
es la del local libre (`proyectos` → `libre`), y la del canal, en `salas.tv`. Quien camina puede volar (`camina(id, ruta, { z })`, como Plotty).

**Cómo crece el barrio: una calle por rubro.** La calle principal queda con los proyectos que tienen sala dibujada a
mano. Los demás casos van a la **calle de su rubro** (los mismos rubros de la primera pregunta de Plotty), que aparece
cuando llega el primer caso de ese rubro, por delante de la principal y unida por una avenida. Cada calle tiene siete
lotes y termina con un local que se arrienda. Nada de esto se dibuja a mano: escena.js lo arma desde `datos.js`.

- **El techo**: el nombre del caso y su logo (`logo`, un archivo en `media/salas/`) o, si no tiene, el dibujo de su rubro
  en su color. Al tocarlo se abre como los de la calle principal: la plantilla de su rubro, con su gente y alguien que
  camina (`locales.js`, se carga al abrir el primer local), y su vista previa lo muestra por dentro.
- **Plantilla por rubro**: `clinica`, `taller` o `basica` (cualquier rubro), con el nombre y el color de cada caso.
- **La fase manda cómo se ve el local**: E0 se arrienda (techo punteado), E1 diagnóstico («Próximamente» en el techo y
  papel en la vitrina), E2 a E6 en obra (grúa, andamio y «En obra»), E7 inauguración (globos y cinta en la puerta),
  E8 y E9 abierto. Por dentro: E1 con Lupe midiendo y el cliente, la obra con Grillo, Bucle y Tamandúa, la
  inauguración con The Engine y las tijeras, y en E9 la placa del día 90 junto a la puerta.
- **Permiso**: con su nombre, sólo con su rubro (el techo dice, por ejemplo, «Clínica dental», con el dibujo de su
  rubro) o sólo en El Archivo.
- **El Archivo** guarda todos los casos, por rubro y con buscador (en su panel y en el fichero del museo); el edificio
  sube un piso cada diez casos.
- **Encontrar un caso**: el menú "Recorre la oficina" agrupa los locales por calle, con buscador y filtros (abiertos o
  en obra); el directorio del pasaje; y Plotty, que con la primera respuesta lleva la cámara a los casos del rubro.

**Plotty (E0).** Hace tres preguntas (rubro, dónde vive la operación y horas a la semana en tareas repetidas); con el
rubro sale a la calle, con la conversación abierta, y marca los casos como el tuyo; al final arma el mensaje de WhatsApp para agendar y deja en la vitrina
de la recepción los tres casos más cercanos. El rubro queda guardado en el navegador de quien visita (`localStorage`),
sólo para su vitrina.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página: barra de marca, escena, «Salir a la calle», la sala de cada empresa, menú "Recorre la oficina", la mini tele, controles, bienvenida, recorrido guiado, panel y la tele de BiPlot.TV |
| `datos.js` | **Lo único que hay que tocar para cambiar textos y sumar casos**: equipo, mascotas, fases, lugares, proyectos (con los puntos de cada sala, o su `salaPropia`), calles del barrio, casos de referencia, vitrina y Plotty |
| `fichas.js` | Las fichas públicas: pone lo de `../vitrina/proyectos.js` (lo arma el proceso de la vitrina desde el `vitrina.json` de cada proyecto) encima de su proyecto de `datos.js` (ver «Las fichas públicas») |
| `crm.js` | La conexión con el CRM: antes de dibujar, trae lo que liberaron los socios para cada sala (a lo más 3 segundos, sólo desde biplot.cl), lo revisa y lo deja en su proyecto (ver «Conexión con el CRM») |
| `escena.js` | La oficina isométrica y su barrio: arma la calle principal, las calles por rubro (con el techo de cada caso) y El Archivo desde `datos.js`; la oficina cerrada que se abre, los locales que se abren al tocarlos, zonas, vitrina, los recorridos del equipo y la gente que camina (por la vereda, dentro de un local abierto y en las salas) |
| `oficina.js` | Interfaz: cámara (arrastrar, rueda, pellizco, teclado), entrar y salir de la oficina, menú con el barrio y su buscador, el local abierto con su vista previa, la sala de cada empresa, El Archivo, recorrido guiado, paneles, chat, videos (la tele de BiPlot.TV) y enlaces directos |
| `oficina.css` | Estilos con los tokens de la marca v2 (la barra en papel, los paneles en tinta oscura) y todas las animaciones |
| `elenco.js` | *Generado.* Los cabezones de la oficina y la credencial (lo usan la oficina y el kit) |
| `barrio.js` | *Generado.* La oficina cerrada y la calle principal (locales con su techo, la plaza con el edificio de BiPlot.TV, pasaje, El Archivo), y las piezas de las calles por rubro: el local cerrado en cada estado, el dibujo de cada rubro y la gente de paso |
| `locales.js` | *Generado.* Cada local por dentro, como se ve al abrirlo: los de la calle principal y el de un caso según su plantilla o su estado, con su gente y quien camina; se carga al abrir el primer local (o con el mouse encima de uno) |
| `salas.js` | *Generado.* La sala grande de cada empresa, con su gente, quienes caminan y sus puntos (una sala propia, en vez de puntos, trae sus lugares, sus zonas y dónde está su gente); se carga (después de `locales.js`) al entrar a la primera sala o con la primera vista previa sin video |
| `ilustraciones.js` | *Generado.* Las ilustraciones de ficha; se cargan recién al abrir la primera ficha |
| `<sala>/index.html` | *Generado.* La página para compartir cada sala (`fundos/`, `haru/`, `eleven/`, `nuhome/`, `rumbo/`, `rococoro/`, `archivo/` el museo, `libre/` la sala de ventas y `tv/` el canal): su vista previa y el paso a la oficina, en la marca v2 (la noche, el papel, el cielo y el favicon de `assets/marca/`) |
| `kit/` | Galería y plantilla de las piezas de Instagram y de cada sala (`?pieza=sala-haru&formato=og`) |
| `kit/png/` | Los PNG exportados (32 archivos) |
| `casos/` | Copias publicables de las demos y documentos de los casos de referencia del núcleo |
| `media/` | El teaser de Nu Home 360 (horizontal, vertical y póster); en `media/salas/`, las pantallas reales de cada sala (de los videos de cada caso, con datos de ejemplo), sus recortes y los logos; y en `media/tv/`, los videos de BiPlot.TV en versión web con sus pósters y la miniatura de cada video de su programación (vacía entre temporadas) |
| `_herramientas/` | Scripts internos y las fuentes de los dibujos. **No se publican en biplot.cl** (Jekyll ignora carpetas con `_`) |

Sin librerías ni build para la página: SVG, CSS y JavaScript planos. Lo único externo son las fuentes de Google Fonts
(DM Sans y DM Mono, las de la marca v2, para la interfaz y el ploteo de la oficina; Inter, Space Grotesk y Space Mono, que quedan para el kit y las piezas anteriores; y, para los letreros y las barras y tarjetas de las salas propias, Cormorant Garamond
(Nu Home y Fundos), Montserrat (Haru), Anton y Chakra Petch (Eleven) e Instrument Serif, Jost y UnifrakturMaguntia
(Rococoro)). Al abrir la página sólo se dibujan el barrio y la oficina cerrada: el interior se
dibuja y se anima al entrar, los videos se cargan al abrir la vista previa de su local, y las salas grandes y los
locales por dentro, recién cuando se necesitan. Un local se dibuja por dentro sólo mientras está abierto, y su gente
camina sólo mientras se ve.

## Cómo se edita

- **Lo público de un proyecto con ficha** (hoy Haru 360 y Rumbo, `ficha: true` en `datos.js`): en su `vitrina.json`,
  en su repo, nunca aquí (ver «Las fichas públicas»).
- **Textos, enlaces, quién trabajó en qué**: `datos.js`. Cada proyecto tiene `calle` (su rubro), `equipo`, `enlaces`,
  `puntos`, `esencia`, `media`, `pines` (los puntos de su sala: módulo, título, detalle y la pantalla en `media/salas/`) y
  `medicion` (en qué va la medición; sin cifras hasta que se midan y el cliente lo autorice).
- **Un caso nuevo con plantilla** (lo normal): sólo `datos.js`. Se suma a `proyectos` con su `calle`, `plantilla`,
  `fase`, `permiso`, `acento`, su `logo` si lo tiene (un archivo en `media/salas/`) y sus textos (el formato está en el
  comentario de `proyectos`). La oficina lo ubica en la
  calle de su rubro (y la abre si es el primero), elige la plantilla y muestra la fase. Para cambiar de fase, se cambia
  `fase` (si el proyecto ya usa avances en el CRM, su fase la manda el CRM). Es la forma de cargar casos: el CRM sólo
  trae los avances de cada sala.
- **Un proyecto destacado, con sala hecha a mano**: se suben su logo y sus pantallas a `media/salas/`; en
  `_herramientas/dibujos/barrio/barrio.mjs` se agregan su logo a `LOGO`, su nombre a `LETRERO`, su lugar a `PRINCIPAL` y
  lo que se ve al abrir su local a `ADENTRO` (su interior chico, su gente y quien camina); se dibuja su sala grande en
  `barrio/salas-propias/<id>.mjs` (con sus zonas; se suma a `salas-propias/index.mjs`) o, para partir con puntos, en
  `barrio/salas-grandes.mjs` con un `pin()` por módulo, y se regenera todo; después, `exportar-kit.mjs --solo sala-<id>`
  para su vista previa. Lo que se mueve en una sala lleva una clase `loc-…` con su animación en `oficina.css`.
- **Una sala propia** (como las seis de la calle principal), en vez de puntos: en su dibujo (`barrio/salas-propias/<id>.mjs`) cada cosa que se
  toca va con `zona(id, { formas, lugar, guia })`: sus formas son pedazos de piso levantados hasta un alto
  (`{ piso: [[x, y], …], alto }`, un mueble o un rincón con su gente) o planos (`{ plano: [[x, y, z], …] }`, una pantalla
  o un cuadro en el muro); `lugar` es donde va su nombre y `guia`, el punto del piso donde se para la asesora cuando el
  recorrido pasa por ahí. Si la zona es una imagen, lleva además `frente: { svg, ancho, alto }` (el dibujo derecho en su
  tamaño, casi siempre el mismo que se pinta en el muro; o `img`, una imagen de `media/salas/`, con su `alt` y su `pie`;
  y `fondo`, un color detrás si el dibujo no trae el suyo): al tocarla se abre de frente en vez de su tarjeta, con los
  textos de su zona. Una vitrina del museo lleva en `frente` su modelo 3D (`{ modelo, ancho, alto }`): `vitrina3d.mjs`
  graba lo que dibuja la vitrina (con las mismas llamadas de la sala: `caja`, `cil`, `planoY`, `piso`, `linea`, los
  vidrios y, en `archivo.mjs`, `plano` con el color de su revés y la figura del elefante) con el centro del pedestal en el
  origen, y `oficina/vitrina3d.js` la hace girar: la rota, la proyecta con la misma isométrica, ordena sus caras de atrás
  hacia adelante (lo dibujado sobre una cara va justo después de ella) y sombrea cada cara según hacia dónde mira. `lugar('entrada', …)` marca dónde parte la cámara en celular. La gente que habla se nombra por
  su id en el dibujo (`nhRecepcion`, `bucle`…). En `datos.js`, su proyecto lleva `salaPropia`: sus colores y su letra
  (`colores`, `fuente`), su marca y la frase de su barra, el botón de su barra con su enlace (`disenar`: «Diseñar la
  mía», «Ver la carta»…), su WhatsApp (o `null`), quién habla y qué dice, qué cuenta cada zona (con sus medidas, una
  pantalla real, un enlace o sus botones), el recorrido y, si no es «Hecho con BiPlot», lo que dice su tarjeta de BiPlot
  (`cejaBiplot`). Los botones de una tarjeta pueden ser, además de `'disenar'`, `'recorrer'` y `'hablar'`, objetos que
  llevan a otra parte: `{ sala }` a la sala de ese caso, `{ zona, texto }` a otra tarjeta, `{ hq: true }` a BiPlot HQ,
  `{ url, texto }` a otra página, `{ chat: true }` a Plotty y, sólo en la sala de BiPlot (el museo), `{ cta: true }` a
  «Agenda tu diagnóstico». Una tarjeta también puede traer las diez fases (`fases: true`), una línea de tiempo
  (`hitos`), el fichero (`fichero: true`) o la pantalla de otro caso (`caso` e `imagen`); la barra puede llevar sus
  propios botones (`barra`) y sus colores (`coloresBarra`). «Agenda tu diagnóstico» es la píldora blanca de la interfaz;
  una sala de fondo claro puede traer la suya en `colores` (`cta`, `ctaTinta`, `ctaHover`, `ctaActivo`), como la sala de
  ventas, que la lleva en tinta. Sus dibujos se generan sin redondear los planos (lo
  pintado en muros y pisos no se tuerce) ni la escala de su gente; las demás salas, los locales y el barrio siguen con un
  decimal, como siempre (ahí lo pintado en un muro o en el piso se corre un poco: se ve al acercarse a sus bordes).
- **Quien camina** (en un local o en una sala) va con `camina(id, ruta)` en vez de `pj(…)`: la ruta son paradas
  `[x, y, espera en segundos]` por los pasillos libres, que se recorren en círculo (para ir y volver se anotan las de
  vuelta); la primera es donde aparece en las imágenes fijas. Los dibujos salen en capas por profundidad y escena.js lo
  va metiendo en la capa que le toca, así queda detrás o delante de los muebles. Quien tiene un punto encima no camina.
- **Los dibujos** viven en `_herramientas/dibujos/`: `cabezones/` (el equipo), `ilustracion/` (las fichas) y `barrio/`
  (el motor de maquetas, los locales, las plantillas, el entorno, la gente del barrio y las salas grandes). Después de
  cambiarlos (o los nombres y colores de los proyectos) se regenera:

  ```bash
  node oficina/_herramientas/dibujos/generar.mjs
  ```

  Escribe `elenco.js`, `ilustraciones.js`, `barrio.js`, `salas.js`, `locales.js` y las páginas para compartir de cada
  sala. Esas páginas llevan las visitas de Vercel Web Analytics (sin cookies), como cada página publicada; la del canal
  (`tv/`) no, igual que antes.
- **Videos de las salas**: Fundos y Haru usan los teasers del sitio (`assets/casos/`); el de Nu Home vive en `oficina/media/`,
  comprimido con `ffmpeg -crf 28 -preset slow -movflags +faststart` y con el póster en el segundo 10.
- **El estreno de BiPlot.TV**: el capítulo nuevo va en `datos.js` (la zona `estreno` de `salas.tv.salaPropia`, con su
  video en `media/tv/`, y al final de los `programas` de la cartelera, justo antes de «Tu proyecto») y su pantalla en
  `media/tv/pantalla-estreno.webp`.
  Su nombre y lo que dura también van en los dibujos: la marquesina del edificio (`barrio.mjs`) y la cartelera, la franja
  del set, los anillos, la primera repetición y el reloj del marcador (`salas-propias/tv.mjs`). Después se regenera.
- **Un video nuevo en BiPlot.TV** (entre temporadas, ver también «BiPlot.TV entre temporadas»): su zona en `salas.tv.salaPropia` (nombre, ceja, `duracion`, `pantalla`, su `video`
  con sus dos formatos y su póster, y sus botones), su miniatura en `media/tv/pantalla-<id>.webp`, su frase de Aby en
  el `recorrido`, su monitor en el muro de pantallas (`MURO_TV` en `salas-propias/tv.mjs`, en el mismo orden; si es un
  capítulo, en la columna de los capítulos, `CAPITULOS_TV`; y se regenera) y su id
  en los `programas` de la cartelera, donde le toque: primero BiPlot, después los casos y al final los capítulos, el más
  nuevo justo antes de «Tu proyecto». La tele lo suma sola como un canal más: lo numera, lo pone en el control, en la
  guía y en la mini tele, y «Tu proyecto» sigue al final.
- **Casos de referencia**: si cambian en su fuente, correr `node oficina/_herramientas/sincronizar-casos.mjs`. Son
  negocios ilustrativos, no clientes: viven en la estantería, no en la calle.

## Probar

```bash
npx http-server . -p 5480 -c-1
```

Abrir http://localhost:5480/oficina/. La prueba funcional (el barrio cerrado con los techos y sus logos, la oficina que
se abre al entrar y se cierra con Escape y con el botón atrás, menú y buscador del barrio, recorrido guiado, el local que
se abre al tocarlo con su gente caminando y su vista previa, su sala con gente caminando y su pantalla real,
la sala propia de Nu Home (sin números ni panel, su barra, sus zonas y sus tarjetas, la gente que habla, la cámara, el
recorrido con una asesora, la tarjeta de BiPlot, las salas vecinas y el botón atrás), las de Fundos, Haru, Eleven,
Rumbo y Rococoro (su barra con su letra, todas sus zonas y su gente, una tarjeta con lo real, su recorrido y el rincón de BiPlot),
el museo de El Archivo (sus épocas con su capítulo, las diez fases, sus casos con su sala, el fichero, el pedestal libre
y el recorrido con Atlas), la vista de frente (las diez fases, la línea de tiempo y el cuadro de BiPlot HQ del museo, una
pieza de cada sala, la pantalla del diseñador de Nu Home con un clic de verdad, las fotos de las tarjetas y las pantallas
del rincón de BiPlot, siempre completas, con la sala oscurecida detrás, y el recorrido que sigue detrás), las vitrinas en
3D (giran solas, se pausan y se giran a mano; con movimiento reducido, quietas), la sala de ventas del local libre (se
entra desde la calle; la lista de precios de frente con «Agenda tu diagnóstico», las diez fases con Atlas, la ventana a
los vecinos, la mesa de Lupe, Atlas que habla y el recorrido con Plotty), BiPlot.TV (un clic sobre su edificio en la
plaza, su botón en el menú, la cartelera, el estreno con su video, la pantalla del centro de frente, el camarín y el
recorrido con Aby; con movimiento reducido, quieta), BiPlot.Play (su vista previa con «Entrar a la sala de juegos»,
la sala con sus máquinas, cada una con su minijuego suelto, el canje de premios, el recorrido con Plotty y
`play/#juego=…` de ida y vuelta), la tele de BiPlot.TV (todo «Ver con sonido»: su control remoto o
su barra, los canales con ↑, con los números (de una y de dos cifras), con la guía y deslizando, «A continuación» con
Aby, lo visto, el canal 11
con «Agenda tu diagnóstico», «Prender la tele» en la barra del canal y con «Seguimos donde quedaste», Escape y
movimiento reducido), la mini tele (a la vista sin tapar nada, en la calle y en el canal; cambia de canal sola, se prende
en el canal que muestra y queda en el que se vio; con movimiento reducido, quieta),
chat de Plotty con la cámara en
el rubro, vitrina,
El Archivo, teclado, enlaces directos y las páginas para compartir, pausa, movimiento reducido, errores de consola y
desbordes a 1440, 1366 y 375 px, y las calles por rubro con casos de prueba que sólo existen en su navegador) corre sola
con Edge o Chrome sin interfaz y no necesita servidor:

```bash
node oficina/_herramientas/probar-oficina.mjs
```

Con otro Chromium: `NAVEGADOR=/ruta/al/chrome node oficina/_herramientas/probar-oficina.mjs`.

Desde un archivo o un servidor local la oficina no le pregunta al CRM (sólo lo hace desde biplot.cl), así que estas
pruebas ven siempre lo de `datos.js`. Para ver una sala con avances antes de publicarlos, la página tiene que pedirse como
`https://biplot.cl/oficina/` y el CRM tiene que responder con avances: en un navegador sin interfaz se logra con el
protocolo de DevTools (`Fetch.requestPaused`), sirviendo los archivos y un JSON de prueba con su permiso de CORS.

## Accesibilidad

Todo lo que se abre en la escena está también en el menú "Recorre la oficina" (botones de verdad, con teclado), con
el barrio agrupado por calle, buscador y filtros. Al recorrer el menú con Tab la cámara va mostrando dónde está cada
cosa (lo de adentro, con la oficina abierta; lo de la calle, con la oficina cerrada). «Entrar a la oficina» está al
comienzo del menú y dice «Salir a la calle» cuando la oficina está abierta. Sobre la escena: flechas para moverse, `+`
y `−` para acercar, `0` para ver todo, `Escape` cierra el panel y, sin panel abierto, sale de la oficina. En la sala de
una empresa con puntos, cada punto es un botón (Enter o espacio) y también está en la tira de módulos del panel; `Escape`
vuelve a la calle. En las salas propias, la sala es una región que se recorre con las flechas, `+`, `−` y `0`; cada zona
y cada persona que habla es un botón con su nombre (con Tab, la zona se ilumina y la cámara la busca si quedó fuera; la
persona muestra su frase), las frases se anuncian a lectores de pantalla (sin repetir las que ya dijeron), la tarjeta
recibe el foco al abrirse y lo devuelve al cerrarse, y los botones miden al menos 44 px. La vista de frente es un
diálogo: recibe el foco, lo mantiene adentro mientras está abierta y lo devuelve al cerrarse; su dibujo lleva su nombre y,
la línea de tiempo, sus fechas para lectores de pantalla. La tele de BiPlot.TV también es un diálogo: recibe el foco, lo
mantiene adentro y lo devuelve al apagarse, anuncia cada canal a lectores de pantalla y se maneja entera con teclado (↑ ↓
cambian de canal, los números van directo (los de dos cifras, como en la tele), ← → retroceden y adelantan 10 segundos,
Espacio pausa, M silencia, F pone la
pantalla completa, las flechas recorren la guía y Escape la cierra o apaga la tele). La mini tele es un botón («Prender
la tele de BiPlot.TV»): lo que muestra es decorativo, su cambio de canal se detiene con «reducir movimiento» o la pausa,
y al apagar la tele el foco vuelve a ella. Una vitrina en 3D es una imagen con su nombre; su giro se
pausa con un botón (y con «reducir movimiento» parte quieta) y se gira con dos botones, sin necesidad de arrastrar. El chat de Plotty son botones, con los mensajes anunciados a lectores de pantalla. Con "reducir movimiento"
todo queda quieto y la cámara salta sin animación (los locales se abren igual, con su gente quieta en su lugar);
además hay un botón para pausar, que también detiene a la gente de los locales y de las salas.

## Kit para Instagram

Once piezas en publicación (1080 × 1350) e historia (1080 × 1920), más la imagen para compartir el enlace
(1200 × 630, `oficina-og.png`, ya enlazada en las etiquetas `og:image` de la página) y la de cada sala
(`sala-<id>-og.png`, la de las páginas `oficina/<id>/`). En las historias lo importante queda fuera de las franjas de
250 px de arriba y abajo.

Van con la marca v2 «El Medidor», como la interfaz de la oficina: fondo de tinta oscura con la cuadrícula en cielo muy
tenue, títulos en DM Sans muy juntos, la ceja en DM Mono, acentos en cielo (`#9DC3FF`), las burbujas en papel con letra
tinta, el rojo de la dona sólo en las viñetas de los rasgos y, al pie, el logotipo v2 en blanco con su cuarto rojo
(`Elenco.logotipo`, que sale de `_herramientas/dibujos/generar.mjs`). Las fichas son las de los siete integrantes del
equipo; las de quienes salieron en el reboot ya no están. La franja de color de cada vista previa de sala es el acento
de su ficha pública (`vitrina/`), así que cambia cuando la vitrina trae uno nuevo y se vuelve a exportar.

| Pieza | Archivos | Texto sugerido para la publicación |
|---|---|---|
| La oficina | `oficina-4x5.png`, `oficina-9x16.png` | Pasa a la oficina: el equipo trabajando y una sala por empresa. biplot.cl/oficina |
| La sala de Haru 360 | `sala-haru-4x5.png`, `sala-haru-9x16.png` | Pasa a la sala de Haru 360: lo que construimos, con sus pantallas reales. biplot.cl/oficina/haru |
| Vista previa de cada sala | `sala-<id>-og.png` | (La usan las páginas `oficina/<id>/` al compartir el enlace) |
| El equipo | `elenco-4x5.png`, `elenco-9x16.png` | Siete integrantes, uno por parte del trabajo. Los reconoces por su placa. |
| ¿Quién hace qué? | `motor-4x5.png`, `motor-9x16.png` | Diez fases, un solo motor. |
| Fichas | `ficha-<id>-4x5.png`, `ficha-<id>-9x16.png` | Una por integrante: su frase, sus tres rasgos (en `datos.js`) y biplot.cl/oficina |

Se regeneran con `node oficina/_herramientas/exportar-kit.mjs` (todas) o `--solo ficha-lupe,oficina,sala-haru`. Con
`--capturas <carpeta>` saca además la oficina a 1920, 1440, 1366 y 375 px (el barrio con la oficina cerrada, la vista
previa de Haru, su sala, la calle al volver, la oficina por dentro y una ficha).

**Las caras del sitio.** `node oficina/_herramientas/exportar-kit.mjs --caras` deja en `assets/oficina/caras/` la cara
de todo el elenco (Plotty, Atlas, el equipo y Aby), en WebP de 160 × 160 con el círculo y el
fondo transparente (la pieza `cara-<id>` del kit). Las usan `plotline.html`, en «Hoy · BiPlot HQ», y BiPlot.Play (la de
Aby, cuando conduce «Al aire»; así se ve también en el juego suelto, que no carga el elenco). Su círculo (`.k-cara`
en `kit/kit.css`) es el de la v2: fondo `#1B2D6E` y anillo cielo. Las de Celda, Faro y Pepa ya no están (salieron del equipo
en el reboot); sus dibujos siguen en `cabezones/`.

**Carruseles de marca.** Las piezas de varias láminas viven en `_herramientas/instagram/`: una página por pieza, donde
cada `.lamina` es una imagen de 1080 × 1350. Se exportan a PNG con
`node oficina/_herramientas/exportar-instagram.mjs --pieza motor`, que las deja en `oficina/kit/instagram/<pieza>/` (o en
`--salida <carpeta>`). `motor` es «Así trabajamos: diez fases, un solo motor», en siete láminas: es de marca, así que va
sin personajes y con biplot.cl, y un hilo con un nodo por fase cruza de lámina en lámina al deslizar.

## Teaser del equipo

Un video de 85 segundos que presenta la oficina y a once de sus personajes, uno por uno, cada uno con su frase: Plotty,
Lupe, The Architect, Atlas, Celda, The Engine, Grillo, Bucle, Tamandúa, Faro y Pepa. Es de antes del reboot: todavía
muestra a Celda, Faro y Pepa, y su guion (`guion.js`) y `teaser.js` los nombran; se rehace con el elenco de nueve. Abre con el problema (planillas,
chats, tareas repetidas), muestra la oficina de noche que se abre, pasa por el motor de diez fases y el equipo completo,
y cierra con la marca, biplot.cl/oficina y «Agenda tu diagnóstico». Sale en vertical (1080 × 1920, para reels e
historias) y en horizontal (1920 × 1080), a 30 cuadros por segundo, con H.264 y AAC.

Texto sugerido para la publicación: *Conoce al equipo de la oficina, del diagnóstico a la cosecha. Pasa:
biplot.cl/oficina*

En la oficina se veía en BiPlot.TV, en una versión web más liviana (`media/tv/teaser-equipo-h.mp4` y `-v.mp4`); salió en
diciembre de 2026, con el canal entre temporadas.

Se genera con `node oficina/_herramientas/exportar-teaser.mjs` (necesita ffmpeg en el PATH, o `FFMPEG=<ruta>`), que
deja `teaser-equipo-9x16.mp4` y `teaser-equipo-16x9.mp4` en `oficina/kit/video/` (entre 50 y 70 MB cada uno; no se
suben al repo). Con `--formato 9x16` hace uno solo, `--cuadros 15.5,30` saca esos segundos en PNG para revisar, `--solo-audio`
deja sólo el sonido, `--salida <carpeta>` los deja en otra carpeta y `--placas <carpeta>` guarda los fondos para reusarlos
en la próxima pasada. Cada cuadro se fotografía hasta que dos tomas seguidas salen iguales (Chrome a veces entrega la
foto antes de terminar de pintar los dibujos con su tinta a mano), así que cada formato tarda entre 30 y 45 minutos.
Todo está en `_herramientas/teaser/`:

- `guion.js`: los tiempos (a 100 pulsos por minuto), las frases de la intro y, por personaje, su placa, rol, frase,
  color, su rincón de la oficina y su voz. La imagen y el sonido salen de este mismo guion, así que caen juntos.
- `teaser.html` y `teaser.js`: el video, cuadro a cuadro (`?formato=16x9&t=30` muestra ese segundo en el navegador).
- `placas.html`: los fondos, la oficina y su barrio dibujados por `escena.js` y fotografiados en grande.
- `musica.mjs`: la música, los golpes y las voces (sílabas sin palabras, una por personaje), compuestos por código,
  sin muestras ni librerías, y dejados a -14 LUFS con los picos reales bajo -1 dBTP (lo que piden las redes). Sus
  instrumentos y su mezcla también los usa la visita guiada.

## Visita guiada con Plotty

Un video de 79 segundos en que Plotty recorre la oficina y sale a la calle. Adentro hace una parada por parte del
trabajo: la recepción (E0), la sala de diagnóstico (E1), las estaciones de datos, diseño, desarrollo y pruebas (E3, E5 y
E6), la puesta en marcha (E7), la mesa de dos (E2 y E4, sin decir quién está detrás) y el núcleo (E9). Afuera cuenta qué
gana quien trabaja con BiPlot: su proyecto se muda al barrio con un local (su marca en el techo, sus productos a la
vista), una sala por dentro (se ven las de Haru 360, Fundos 360 y Nu Home 360) y un enlace para mostrarla a sus propios
clientes; y después de la entrega seguimos con ellos (soporte continuo, sistemas sanos y al día, medición a los 30, 60 y
90 días). Cierra en el local libre («Tu proyecto aquí»), con BiPlot HQ, biplot.cl/oficina y «Agenda tu diagnóstico».
Sale en los mismos dos formatos que el teaser.

Texto sugerido para la publicación: *Plotty te muestra BiPlot HQ: cómo trabajamos por dentro y el barrio donde cada
proyecto tiene su local. Y no nos vamos después de la entrega. Pasa: biplot.cl/oficina*

Se genera con `node oficina/_herramientas/exportar-teaser.mjs --video visita` (con las mismas opciones del teaser), que
deja `visita-plotty-9x16.mp4` y `visita-plotty-16x9.mp4` en `oficina/kit/video/`. Todo está en `_herramientas/visita/`:

- `guion.js`: los tiempos (a 100 pulsos por minuto), cada parada con su punto de la oficina y lo que dice Plotty, los
  momentos de la calle con sus títulos y las salas que se muestran.
- `visita.html` y `visita.js`: el video, cuadro a cuadro, con una cámara que viaja por las fotos del barrio. Cada foto
  lleva debajo el barrio entero, así en sus bordes sigue el dibujo.
- `placas.html`: los fondos (el barrio cerrado y abierto, la oficina por dentro, la calle, los locales de Haru y el
  libre abiertos, y tres salas), cada uno con su resolución y ninguno de más de unos 18 megapíxeles (en fotos más
  grandes Chrome deja partes sin pintar).
- `musica.mjs`: la música (en fa mayor, más cálida que la del teaser) y la voz de Plotty, con los instrumentos y la
  mezcla de `teaser/musica.mjs`.

Su versión web más liviana (unos 11 MB cada una) estaba en BiPlot.TV: `assets/oficina/visita-plotty-h.mp4` (1280 × 720) y
`-v.mp4` (720 × 1280, para celulares), con sus pósters (el segundo 4,3); salió en diciembre de 2026, con el canal entre
temporadas. Se sacaban de los videos grabados, con un poco de filtro de ruido (el grano no se comprime bien):

```bash
ffmpeg -i visita-plotty-16x9.mp4 -vf "scale=1280:720:flags=lanczos,hqdn3d=3:2:5:4" -c:v libx264 -preset slow \
  -b:v 1000k -maxrate 1800k -bufsize 3600k -pass 1 -an -f null /dev/null
ffmpeg -i visita-plotty-16x9.mp4 -vf "scale=1280:720:flags=lanczos,hqdn3d=3:2:5:4" -c:v libx264 -preset slow \
  -b:v 1000k -maxrate 1800k -bufsize 3600k -pass 2 -c:a aac -b:a 128k -movflags +faststart assets/oficina/visita-plotty-h.mp4
ffmpeg -ss 4.3 -i visita-plotty-16x9.mp4 -frames:v 1 -vf scale=1280:720 -q:v 4 assets/oficina/visita-plotty-h.jpg
```

(y lo mismo con `visita-plotty-9x16.mp4` y `scale=720:1280` para `-v`).

## Conexión con el CRM

La oficina ya está conectada al CRM de BiPlot: la sala de cada cliente muestra lo que los socios liberaron en el CRM
(«Avances para el cliente») y nada más. Lo demás sigue saliendo de `datos.js`. El código está en `crm.js` (la pregunta y
la revisión de lo que llega) y en `oficina.js` («Los avances del CRM»); sus estilos, en `oficina.css` (`.avance-…` y
`.equipo-avance`).

- **Qué lee.** Antes de dibujar, `crm.js` pide `https://biplot-crm.vercel.app/api/publico/oficina` (la constante
  `CRM_OFICINA`, la única que hay que cambiar cuando el CRM pase a `https://crm.biplot.cl`). El CRM devuelve una sala por
  proyecto que el cliente autorizó publicar: `sala` (el `id` del proyecto en `datos.js`), `etapa`, `integrante`,
  `placa`, `fase`, `porcentaje`, `equipo` (el `id` de cada integrante del motor y su `linea`) y `modulos` (los liberados
  de Grillo y Bucle: `titulo`, `texto` e `imagen`). Con `porcentaje: null` el proyecto todavía no usa avances y su sala
  sigue como siempre, con lo de `datos.js`.
- **Qué cambia en una sala con avances.** Su proyecto recibe `avances` (lo que llegó, revisado), `fase` (la del CRM:
  manda cómo se ve su local; sin fase pendiente, todo está entregado y queda en E9) y `equipo` (el del CRM). En la sala:
  - La tarjeta del rincón de BiPlot trae sólo lo del CRM: la etapa en su etiqueta («En construcción»), «Tu avance» (una
    barra discreta con el porcentaje y la placa de quien lo lleva: «E5 · Grillo y Bucle»), «Lo que construimos» (los
    módulos liberados, cada uno con su imagen del CRM, que se abre en grande con su forma, o sólo su texto) y «Tu
    equipo» (cada integrante con su línea: «Ahora: Lupe terminó tu diagnóstico»), y como siempre «Pasar a BiPlot HQ»,
    «Comparte esta sala» y «Agenda tu diagnóstico». No van los pines, el video, lo que resolvimos, los enlaces ni los
    resultados de `datos.js`.
  - Quien está en el rincón de BiPlot dice su línea del CRM («Ahora: The Engine va a poner en marcha tu sistema»); si no es
    del equipo de la sala, no habla.
  - Las pantallas fijas del proyecto (las de sus pines y la portada de su video) no aparecen: las tarjetas de la sala se
    abren sin ellas y en el dibujo quedan apagadas.
  - Lo de la empresa no cambia: su dibujo, su gente, sus zonas y sus textos, su barra y su recorrido.
  - Una sala sin `salaPropia` muestra lo mismo en su panel, sin sus puntos.
- **Fuera de la sala.** Sólo cambian la fase de su local y su equipo (en «Quién trabajó aquí» y en el «Trabajó en» de
  cada ficha). Lo demás de la calle (la vista previa de cada local, el menú y el directorio), El Archivo y BiPlot.TV
  siguen con lo de `datos.js`.
- **Si el CRM no responde.** Se le espera a lo más 3 segundos (`PLAZO`); mientras tanto la escena, la bienvenida, el
  menú y los controles no se ven, como antes de dibujar. Si falla, no responde a tiempo o algo viene raro (un porcentaje
  que no es un número, una fase que no existe, un integrante desconocido, una imagen que no es del CRM, un texto
  demasiado largo), la oficina sigue con lo de `datos.js`: esa sala, o ese dato, queda como siempre y sin errores. Lo que
  llega después del plazo no se usa. Si el CRM retira un módulo, su imagen deja de cargar y queda sólo su texto.
- **Sólo desde biplot.cl.** El CRM sólo le responde a `https://biplot.cl` y a `https://www.biplot.cl` (`ORIGENES`, los
  mismos de su `LEADS_ORIGINS`). Desde un archivo, una vista previa de Vercel o las pruebas, la oficina no le pregunta y
  arranca al tiro con lo de `datos.js` (por eso `probar-oficina.mjs` sigue igual).
- **Seguridad.** Lo que viene del CRM nunca se escribe como HTML: va como texto (`textContent`) o como atributo. Las
  imágenes se piden siempre al mismo CRM de `CRM_OFICINA`: de la URL que manda el CRM sólo se usa el id del módulo.
- **Sin datos de personas ni cifras de clientes.** El CRM sólo publica lo liberado de los proyectos autorizados (nunca
  montos, contactos, notas, fechas ni lo que no se ha liberado) y la oficina no muestra nada más. Ojo: lo liberado
  (también las imágenes de los módulos) queda a la vista de cualquiera en biplot.cl, así que conviene que no traiga datos
  reales del cliente.
- **Plotty como entrada a la bandeja de consultas** (PR del 12-10-2026). Las tres respuestas de Plotty son las de la
  calificación (E0). Siguen viajando en el mensaje de WhatsApp («Agenda tu diagnóstico») y, debajo, «¿Prefieres que te
  escribamos?» pide nombre y correo y manda la consulta (las tres respuestas) a la bandeja de consultas de BiPlot con
  `origen: 'oficina'`, por `assets/consulta.js` (el mismo del formulario de la portada; ahí está la única dirección que
  cambia cuando la bandeja tenga su dominio). Los textos están en `D.plotty.datos` (`datos.js`). Lleva un campo trampa
  (`sitio`, clase `.hp`) y, si no responde, lo dice y deja WhatsApp.

## Las fichas públicas

Lo público de un proyecto con ficha (nombre, cliente, rubro, estado, textos, módulos, enlaces, media y equipo) no se
escribe en este repo: sale del `vitrina.json` de su repo y lo trae el proceso de la vitrina
(`biplot-nucleo/09-integracion/vitrina/`), que le pasa tres filtros (el contrato, secretos y datos personales, y
términos vetados). Un socio aprueba primero la propuesta en privado, en `biplot-nucleo`; recién entonces llega aquí
un PR con esos mismos bytes y la misma huella SHA-256, que cambia sólo la carpeta `vitrina/` de la raíz y aprueba un
socio con un clic (`.github/CODEOWNERS`). El contrato de la ficha, qué cruza según el permiso del cliente y por qué:
`biplot-nucleo/09-integracion/ficha-publica.md`.

- **Qué hay en `vitrina/`.** `proyectos.json` (un objeto por proyecto) y `proyectos.js` (lo mismo, como
  `window.BIPLOT_VITRINA`), y en `media/<id>/` sus pantallas, videos, póster y logo, sin metadatos. Nadie lo edita a
  mano: cada corrida del proceso lo arma de nuevo y un cambio a mano se pierde en el PR siguiente.
- **Cómo lo lee la oficina.** `index.html` (y `kit/`) cargan `../vitrina/proyectos.js` antes de `datos.js` y
  `fichas.js` después. `fichas.js` reemplaza, en el proyecto de `datos.js` con el mismo `id`, `nombre`, `cliente`,
  `rubro`, `estado`, `corto`, `calle`, `acento`, `esencia`, `resumen`, `medicion`, `puntos`, `pines`, `enlaces`,
  `equipo`, `media` y `nota`. Lo de la oficina queda: su sala propia, su logo en el techo, su gente y su recorrido.
  Después corre `crm.js`, como siempre. `_herramientas/dibujos/generar.mjs` hace lo mismo al leer `datos.js`.
- **Lo que queda en `datos.js`** de esos campos es sólo el respaldo por si `proyectos.js` no carga. No se edita.
- **Si el permiso se revoca**, el proyecto deja de venir en lo generado y `fichas.js` lo saca de la lista de proyectos
  y de la vitrina de la recepción, pero **eso no basta**: su local sigue dibujado en la calle (`barrio.js`, `locales.js`
  y `salas.js` los genera `generar.mjs`), lo nombran El Archivo, BiPlot.TV y la sala de ventas, la portada lo muestra y
  quedan su página `oficina/<id>/` y su imagen para redes. Revocar es, además, un PR de un socio que lo saca de
  `datos.js` y de `index.html` y regenera los dibujos y las páginas (`node oficina/_herramientas/dibujos/generar.mjs`).
  Un enlace a una sala que ya no existe no rompe la oficina: no abre nada.
- **Un proyecto que ya tiene su sala** en `datos.js` conserva sus pantallas y su video (los nombran el dibujo de la sala,
  los pies de foto y las piezas del museo, por archivo); de la ficha llegan los textos. Un proyecto nuevo que llega con
  ficha entra como un local más de su calle, con las pantallas de la vitrina.
- **Lo que llega se valida** como el contrato (`id`, `acento` en `#RRGGBB`, enlaces `https://`, equipo) antes de usarse.
- **Sólo permiso «nombre», por ahora.** La oficina todavía no dibuja desde las fichas un caso sin nombre (permiso
  «rubro») ni uno que va sólo al fichero de El Archivo (permiso «archivo»): esos no se muestran.
- **Rutas.** Las de lo generado son desde la raíz del repo (`vitrina/media/haru/dashboard.webp`). Los pines de la sala
  piden su pantalla como `media/salas/<id>.webp`, así que `fichas.js` les pone `../../../vitrina/media/<id>/<pantalla>` (de `oficina/media/salas/` a la raíz) (sólo
  pantallas `webp`).
