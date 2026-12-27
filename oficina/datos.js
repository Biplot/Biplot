/*
 * Oficina BiPlot · datos
 * El equipo, las fases del motor, las salas de la oficina, los proyectos y el barrio, la vitrina y las preguntas de Plotty.
 * Es lo único que hay que tocar para cambiar textos, enlaces o quién trabajó en qué.
 * El CRM de BiPlot no lo reemplaza: antes de dibujar, crm.js le suma lo que liberaron los socios para cada sala (su fase,
 * su equipo y sus avances; ver README.md, "Conexión con el CRM").
 * Reglas: sólo datos públicos y sin cifras de clientes. Los textos hablan de integrantes, todos con placa y con el mismo trato.
 */
(function () {
  'use strict';

  var TELEFONO = '56966275675';
  var WHATSAPP = 'https://wa.me/' + TELEFONO + '?text=' +
    encodeURIComponent('Hola BiPlot, vengo de la oficina virtual y quiero agendar un diagnóstico.');
  // El cotizador de Nu Home 360: el enlace de su local y el «Diseñar la mía» de su sala
  var COTIZADOR_NUHOME = 'https://nuhome-crm-nu.vercel.app/cotizador';

  window.OFICINA_DATOS = {
    version: '2026-09-26',
    cta: { texto: 'Agenda tu diagnóstico', url: WHATSAPP },
    whatsapp: TELEFONO,
    sitio: { texto: 'biplot.cl', url: '../' },

    /* El equipo, en el orden del motor. `placa` va en la credencial; `fases`, todas las que cubre.
       `completo` es su nombre y apellido; el apodo es como les dicen. */
    personal: [
      {
        id: 'lupe', nombre: 'Lupe', completo: 'Guadalupe Cifuentes', genero: 'f', rol: 'Diagnóstico', placa: 'E1', fases: ['E1', 'E8'],
        vive: 'diagnostico', lema: 'La que encuentra dónde se va el tiempo.',
        resumen: 'Recibe a cada negocio después de Plotty. Se sienta con quien hace el trabajo, mira las planillas y los chats, y cronometra cuánto se va en cada paso. Con eso arma la radiografía y la línea base. A los 30, 60 y 90 días vuelve con el cronómetro.',
        rasgos: ['Pregunta «¿por qué?» hasta llegar al fondo.', 'Sabe que lo que pides no siempre es lo que necesitas.', 'No sale de una reunión sin una cifra.'],
        frase: 'Lo que no se mide, no se mejora.',
        look: 'Moño plateado atravesado por un lápiz, lentes con una lupa de joyero que le agranda un ojo, aros dorados, gabardina arena abierta, polera azul marino con el 1, el cronómetro y el portapapeles.',
        ahora: ['Recibiendo a quien acaba de pasar por la recepción.', 'Cronometrando cuánto se va en una planilla.', 'Armando la radiografía de un negocio.']
      },
      {
        id: 'architect', nombre: 'The Architect', genero: 'm', rol: 'Estrategia y proyectos', placa: 'E2', fases: ['E2'],
        vive: 'planos', lema: 'El que traza el mapa.',
        resumen: 'Toma la radiografía de Lupe y traza el mapa: qué ordenar, qué automatizar y qué construir, en ese orden. Lleva la Sala de planos, donde ves tu proceso dibujado en vivo y te llevas «tu plano».',
        rasgos: ['Ve la oficina entera antes de mover una pieza.', 'Dibuja en cualquier superficie; si no hay, saca un plano de la mochila.', 'No acepta reuniones sin pizarra.'],
        frase: 'Primero el plano, después la máquina.',
        look: 'El científico de planos, el más alto por un pelo: melena disparada, visor azul, chivera con canas, bata blanca con manchas de tinta y el 2 en el bolsillo, zapatillas de caña y una mochila llena de planos enrollados.',
        ahora: ['Dibujando el plano de un proceso de venta.', 'Proyectando un mapa con Atlas.', 'Pasándole un plano a The Engine.']
      },
      {
        id: 'engine', nombre: 'The Engine', genero: 'm', rol: 'Ejecución y puesta en marcha', placa: 'E4', fases: ['E4', 'E7'],
        vive: 'planos', lema: 'El que deja todo andando.',
        resumen: 'Arma el esqueleto: el modelo de datos, quién ve qué y cómo se conectan los sistemas. Después deja corriendo las automatizaciones que trabajan solas, de noche y en feriado. Cuando el sistema está listo, lo baja por el tubo a producción, lo instala en el día a día del cliente y enseña a cada perfil a usarlo. Da el trabajo por terminado cuando nadie tiene que llamarlo.',
        rasgos: ['Nunca apaga nada un viernes.', 'Tiene una llave para cada integración.', 'Enseña igual la décima vez que la primera.'],
        frase: 'Deja que eso lo haga el sistema.',
        look: 'El carpintero, de espalda ancha y brazos cruzados: jopo, lentes de seguridad naranjos, barba, chaleco de mezclilla sin mangas, el cinturón de herramientas con el 4 en la hebilla y botas de trabajo.',
        ahora: ['Conectando dos sistemas que no se hablaban.', 'Dejando corriendo una automatización de noche.', 'Subiendo una entrega a producción.', 'Enseñando a usar el sistema en terreno.']
      },
      {
        id: 'grilla', nombre: 'Grillo', completo: 'Gregorio Llanos', alias: 'Pixel', genero: 'm', rol: 'Diseño', placa: 'E5', fases: ['E5'],
        vive: 'estaciones', lema: 'El que lo hace fácil de usar.',
        resumen: 'Convierte el mapa de The Architect en una maqueta que se puede tocar antes de programar. Diseña cada pantalla para quien la va a usar, en el celular en terreno o en el escritorio de la gerencia.',
        rasgos: ['Todo cae en su grilla.', 'Prueba cada botón con el pulgar.', 'Le dicen Pixel porque ve un píxel chueco a dos metros.'],
        frase: 'Si no se entiende, lo dibujo de nuevo.',
        look: 'Flaco y largo: pelo verde petróleo con lápices clavados como antenas, lentes redondos, jardinera con el 5, una huincha de medir de bufanda y su croquera.',
        ahora: ['Dibujando la maqueta de un cotizador.', 'Probando un botón con el pulgar.', 'Alineando todo a la grilla.']
      },
      {
        id: 'bucle', nombre: 'Bucle', completo: 'Benjamín Ochoa', alias: 'Kilo', genero: 'm', rol: 'Datos y desarrollo', placa: 'E3', fases: ['E3', 'E5'],
        vive: 'estaciones', lema: 'El que construye paso a paso.',
        resumen: 'Primero carga los datos reales: abre los Excel que nadie quiere abrir, encuentra duplicados, vacíos y fórmulas rotas, y los deja listos para usarse. Después construye el sistema por rebanadas finas: cada una funciona sola y se puede mostrar. Parte de lo que el equipo ya tiene guardado, así cada proyecto arranca más adelante que el anterior.',
        rasgos: ['Tiene ocho pestañas abiertas y cierra una rebanada a la vez.', 'Le tiene alergia a «final_final_v3.xlsx».', 'Le dicen Kilo por el café: un kilo a la semana.'],
        frase: 'Vamos de a poco, pero que funcione.',
        look: 'Rastas azules tomadas en un moño, aros, cadena dorada, camiseta de básquetbol azul con el 3, chaqueta inflada, jeans anchos, botas color trigo y su taza de café.',
        ahora: ['Limpiando una planilla con tres hojas repetidas.', 'Construyendo la rebanada 3.', 'Conectando el módulo de cobranza.', 'Rellenando el café.']
      },
      {
        id: 'tamandua', nombre: 'Tamandúa', completo: 'Amanda Urrutia', genero: 'f', rol: 'Validación', placa: 'E6', fases: ['E6'],
        vive: 'estaciones', lema: 'La que encuentra el error antes que tú.',
        resumen: 'Antes de que algo llegue al cliente, lo prueba en celular, tablet y escritorio, con cada perfil de usuario y en tema claro y oscuro. Se come los bichos antes de que alguien más los vea, y los guarda en un frasco.',
        rasgos: ['Revisa en cuatro pantallas a la vez.', 'Trabaja con linterna porque los bichos se esconden.', 'Desconfía de todo lo que funciona a la primera.'],
        frase: 'Si se puede romper, lo rompo yo antes.',
        look: 'Melena negra con un mechón azul que le tapa un ojo, linterna en la frente, camiseta crema con el 6, chaleco negro lleno de bolsillos, el frasco con un bicho y la red para cazarlos.',
        ahora: ['Probando una pantalla a 375 píxeles.', 'Revisando qué ve cada perfil.', 'Guardando un bicho en el frasco.']
      },
      {
        id: 'aby', nombre: 'Aby', genero: 'f', rol: 'La corresponsal', placa: 'PRENSA', fases: [],
        vive: 'set', lema: 'La que te cuenta lo que pasa adentro.',
        resumen: 'Entra a todas las salas con su pase de prensa. Pregunta lo que la gente se pregunta y casi nunca recibe una respuesta clara. Graba en el set de la oficina, guía el recorrido de BiPlot.TV y anuncia lo que viene en la tele.',
        rasgos: ['Siempre anda grabando.', 'Pregunta lo que nadie se atreve a preguntar.', 'Graba primero y pregunta después.'],
        frase: 'Tres, dos, uno… estamos al aire.',
        look: 'Ondas largas color miel, aros dorados, bomber azul con parches, la credencial de prensa al cuello, pantalón cargo y el celular en su soporte.',
        ahora: ['Grabando en el set.', 'Preguntándole a Kilo qué rompió hoy.', 'Buscando a The Engine con la cámara encendida.']
      }
    ],

    /* Las mascotas: una de The Architect y una de The Engine. */
    mascotas: [
      {
        id: 'atlas', nombre: 'Atlas', de: 'architect', genero: 'm', rol: 'El bibliotecario', placa: '360°', fases: ['E9'],
        vive: 'estanteria', lema: 'El que mira el negocio completo.',
        resumen: 'Un orbe de vidrio con rayos por dentro y dos anillos que lo cruzan: la mascota de The Architect. Ve la oficina entera desde arriba y, cuando un proyecto cierra, la recorre y sube a la estantería lo que le sirve al próximo: componentes, reglas, textos y plantillas. Sólo guarda lo que ya se usó en dos proyectos; por eso cada sistema nuevo parte con ventaja. Su placa dice 360° porque ve las diez fases a la vez.',
        rasgos: ['Ordena los libros de la estantería sin escalera.', 'Guía el recorrido de la oficina y el del Archivo, desde arriba.', 'Proyecta sobre la mesa de dos el mapa que traza The Architect.'],
        frase: 'Sube al balcón: desde aquí se ve todo.',
        look: 'Un orbe de vidrio con rayos por dentro, casco azul con cara de sueño, dos anillos grandes que lo cruzan y la etiqueta 360°.',
        ahora: ['Ordenando la estantería del núcleo.', 'Revisando qué se usó dos veces.', 'Proyectando un mapa sobre la mesa de dos.']
      },
      {
        id: 'plotty', nombre: 'Plotty', de: 'engine', genero: 'm', rol: 'Recepción', placa: 'E0', fases: ['E0'],
        vive: 'recepcion', lema: 'El primero que te escucha.',
        resumen: 'El isotipo de BiPlot convertido en robot, con hélices y cabeza de televisor. Es la primera automatización que armó The Engine y atiende la recepción: conversa, apura y no soporta los formularios largos.',
        rasgos: ['Hace tres preguntas y te dice por dónde partir.', 'Si calificas, su antena se pone coral y te invita a agendar.', 'Si una automatización falla, pone cara de bicho y llama a Tamandúa.'],
        frase: '¿Qué te está quitando tiempo?',
        look: 'Un robot con cabeza de televisor, siempre un poco ladeada: antena con una bola azul, hélices azules, manos sueltas y el 0.',
        ahora: ['Atendiendo la recepción.', 'Esperando a alguien para hacerle tres preguntas.', 'Vigilando las máquinas.']
      }
    ],

    /* Quien ya no está en la oficina le pasó su trabajo a otro integrante. El equipo de un proyecto que llega de la vitrina
       (fichas.js) y el que asigna el CRM pueden traer todavía sus ids: se cambian por los de quien lo tomó. */
    relevos: { celda: 'bucle', faro: 'engine', pepa: 'atlas', felipe: 'aby' },

    /* El motor de entrega, fase por fase, con quién la lleva. */
    fases: [
      { id: 'E0', nombre: 'Calificación', texto: 'Tres preguntas con Plotty y, si tiene sentido, la primera sesión sin costo.', quien: ['plotty'] },
      { id: 'E1', nombre: 'Diagnóstico', texto: 'El proceso real, los dolores en horas y pesos, y la línea base.', quien: ['lupe'] },
      { id: 'E2', nombre: 'Camino', texto: 'El mapa: qué ordenar, qué automatizar y qué construir, en ese orden.', quien: ['architect'] },
      { id: 'E3', nombre: 'Datos', texto: 'Los datos reales, cargados y revisados.', quien: ['bucle'] },
      { id: 'E4', nombre: 'Modelo y permisos', texto: 'Quién ve qué y cómo se conectan los sistemas, validado contigo.', quien: ['engine'] },
      { id: 'E5', nombre: 'Construcción', texto: 'Rebanadas cortas que funcionan solas.', quien: ['grilla', 'bucle'] },
      { id: 'E6', nombre: 'Validación', texto: 'Se prueba con uso real antes de aceptar.', quien: ['tamandua'] },
      { id: 'E7', nombre: 'Puesta en marcha', texto: 'Publicar, enseñar y acompañar.', quien: ['engine'] },
      { id: 'E8', nombre: 'Medición', texto: 'Día 30, 60 y 90, contra la línea base.', quien: ['lupe'] },
      { id: 'E9', nombre: 'Cosecha', texto: 'Lo que sirve para el próximo, al núcleo.', quien: ['atlas'] }
    ],

    /* Las salas de la oficina y los lugares del barrio: lo que cuenta el panel de cada uno. */
    salas: {
      /* El quiosco de diarios de la plaza vende La Línea, el diario de BiPlot. Su panel muestra la última edición (oficina.js
         lee ../diario/ultima.json, que arma diario/_herramientas/armar.mjs sólo con las que no son de prueba) o, si
         todavía no hay ninguna, cuándo sale la próxima. La tele de BiPlot.TV lleva sus titulares en el cintillo.
         La Línea está EN PAUSA desde diciembre de 2026 (enPausa): biplot.cl/diario redirige a la portada (vercel.json),
         la oficina no pide ultima.json (sin edición no hay cintillo, ni canal, ni marcador, ni la nota en las fichas), el
         quiosco tiene la cortina abajo con un «PRÓXIMAMENTE» (su dibujo en barrio.mjs) y su panel dice `pausa`. Para reabrirla, ver
         «En pausa» en diario/README.md. */
      quiosco: { nombre: 'El quiosco', sub: 'La Línea, el diario de BiPlot', etiqueta: 'La plaza · El quiosco',
        titulo: 'La Línea, el diario de BiPlot',
        texto: 'Cada lunes, lo que movió a los negocios de Chile en cinco minutos: cada cifra con su fuente y su «por qué importa», firmado por el equipo de la oficina.',
        enPausa: true,
        subPausa: 'Próximamente',
        pausa: 'La Línea, el diario de BiPlot, se tomó una pausa: el quiosco vuelve a abrir próximamente.' },
      /* BiPlot.Play, la sala de juegos de la plaza (barrio.mjs, junto al canal). Su vista previa lleva a La visita, en
         oficina/play/: un problema de ejemplo de punta a punta en diez pasos, con un minijuego en siete de ellos. Cada
         juego dice su fase, su nombre (el mismo de MINIS en play/visita.js) y quién lo lleva. */
      play: { nombre: 'BiPlot.Play', sub: 'La visita: diez pasos, siete minijuegos', etiqueta: 'La plaza · BiPlot.Play',
        esencia: 'La visita y sus minijuegos: cada juego enseña un paso.',
        titulo: 'La visita: un problema de punta a punta',
        texto: 'Una inmobiliaria pierde consultas entre WhatsApp, el formulario y una planilla, y el dueño pide un sistema nuevo. Recorre la oficina en diez pasos: en cada sala, quien lleva el paso te pone a hacerlo en un minijuego, y ves por qué se hace así y qué mejora. Al final te llevas la guía para empezar en tu empresa.',
        url: 'play/',
        nota: 'Unos 12 minutos, en el computador o en el celular. Las cifras y los plazos son de ejemplo.',
        juegos: [
          { fase: 'E1', nombre: 'Cronómetro', quien: 'lupe', texto: 'Un día en la inmobiliaria: marca lo que sobra antes de cambiar nada.' },
          { fase: 'E2', nombre: 'Al aire: ¿qué camino?', quien: 'architect', texto: 'Un concurso contra el reloj: el camino más simple que resuelve.' },
          { fase: 'E3', nombre: 'final_final_v3.xlsx', quien: 'bucle', texto: 'Limpia la planilla: vacíos, duplicados y fechas imposibles.' },
          { fase: 'E4', nombre: 'La Línea', quien: 'engine', texto: 'Conecta cada canal con el CRM, sin caer en las trampas.' },
          { fase: 'E5', nombre: 'El Lunes', quien: 'grilla', texto: 'Atiende la bandeja a mano y después con la primera rebanada.' },
          { fase: 'E6', nombre: 'Cázalo antes', quien: 'tamandua', texto: 'Encuentra los errores antes de que los vea un cliente.' },
          { fase: 'E9', nombre: 'La estantería', quien: 'atlas', texto: 'Guarda lo que sirve dos veces para que el próximo proyecto parta con ventaja.' }
        ],
        /* Por dentro, un salón de juegos (su dibujo: dibujos/barrio/salas-propias/play.mjs). Al fondo, La visita en la
           pantalla grande con su consola para dos; al medio del muro, los diez pasos; a la derecha, el canje de premios (el
           mayor es tu diagnóstico). En el muro de la izquierda, una máquina por minijuego, que se juega suelta (play/#juego=<id>),
           y al final las de las empresas: Día de visitas (Fundos 360) y Del plano a la casa (Nu Home 360); al medio, el hockey de aire y la garra; en la entrada, las fichas: cómo se juega. Plotty guía el
           recorrido. { juego: true } lleva a La visita y { juego: '<id>' } a ese minijuego, en la misma pestaña. Un
           minijuego nuevo es una máquina más en play.mjs (MAQUINAS) y su tarjeta aquí, con el mismo id. */
        salaPropia: {
          marca: { nombre: 'BiPlot.Play', sub: 'LA SALA DE JUEGOS DE BIPLOT', texto: 'La visita y sus minijuegos: cada juego enseña un paso de cómo trabajamos. Al final de la fila, los de Fundos 360 y Nu Home 360.' },
          // Oscura, como un salón de juegos, y de BiPlot: en la marca v2, con el lápiz (el amarillo de lo que se juega)
          colores: { fondo: '#0D1C4A', fondo2: '#1B2D6E', tinta: '#F6F8FB', tinta2: '#C6D0E8', oro: '#FFE14D', ceja: '#FFE14D', cejaBurbuja: '#2F5FD0',
            borde: 'rgba(255, 225, 77, .35)', brillo: '255, 225, 77', sub: '#FFE14D', pie: '#8E9AC0', velo: 'rgba(255, 255, 255, .08)', hover: '#FFF3B0',
            boton: '#F6F8FB', botonTinta: '#182A66', botonPunto: '#E23A2E' },
          fuente: { familia: "'DM Sans', 'DejaVu Sans', sans-serif", peso: 700, espacio: '-.02em', titulo: '25px', sub: "500 10.5px/1.4 'DM Mono', monospace" },
          textos: { recorrer: 'Recorrer con Plotty', recorrido: 'Recorrido con Plotty', guia: 'Plotty · Recepción' },
          barra: [{ juego: true, texto: 'Jugar La visita' }, 'recorrer'],
          guia: 'plotty',
          whatsapp: null,
          burbujas: [
            { quien: 'plotty', nombre: 'Plotty, de BiPlot', rol: 'Plotty · Recepción', texto: '¡Bienvenido a BiPlot.Play! Aquí todo se juega, y cada juego tiene su porqué.' },
            { quien: 'nino', nombre: 'Un niño junto a la garra', rol: '', texto: '¡Casi lo saco! ¡Casi!' },
            { quien: 'architect', nombre: 'The Architect', rol: 'The Architect · E2', texto: 'Ese gol no vale: no estaba en el plano.' },
            { quien: 'engine', nombre: 'The Engine', rol: 'The Engine · E4', texto: 'Vale igual. Ya está construido.' },
            { quien: 'plPremios', nombre: 'Quien atiende los premios', rol: 'Canje de premios', texto: 'El premio mayor no se juega: se agenda.' },
            { quien: 'plFichas', nombre: 'Un visitante en la entrada', rol: 'Visita', texto: '¿Gratis? ¿Y sin registrarme? Voy.' },
            { quien: 'plCelular', nombre: 'Una visitante en los pufs', rol: 'Visita', texto: 'Yo juego La visita en el celular. Voy en El Lunes.' },
            { quien: 'estudiante', nombre: 'Una estudiante', rol: 'Visita', texto: 'Me falta La estantería y termino.' }
          ],
          zonas: {
            fichas: { nombre: 'Cómo se juega', ceja: 'BiPlot.Play · La entrada', titulo: 'Las fichas son gratis',
              texto: 'Aquí todo se juega gratis y sin registrarte. La visita dura unos 12 minutos, en el computador o en el celular, y lo que llevas se guarda en tu navegador para seguir donde quedaste. Cada máquina de la fila también se juega sola, con su demostración antes de partir.',
              chips: ['Gratis', 'Sin registro', 'Unos 12 minutos'],
              botones: [{ juego: true, texto: 'Jugar La visita' }, 'recorrer'] },
            visita: { nombre: 'La visita', ceja: 'BiPlot.Play · El juego principal', titulo: 'Un problema de punta a punta',
              texto: 'Una inmobiliaria pierde consultas entre WhatsApp, el formulario y una planilla, y el dueño pide un sistema nuevo. Recorres la oficina en diez pasos: en cada sala, quien lleva el paso te pone a hacerlo, y ves por qué se hace así y qué mejora. Al final te llevas la guía para empezar en tu empresa.',
              chips: ['Diez pasos', 'Siete minijuegos', 'Unos 12 minutos'],
              botones: [{ juego: true, texto: 'Jugar La visita' }, { zona: 'pasos', texto: 'Ver los diez pasos' }] },
            pasos: { nombre: 'Los diez pasos', ceja: 'BiPlot.Play · El método', titulo: 'Diez pasos, siete se juegan',
              texto: 'Son las diez fases con que trabaja BiPlot, de E0 a E9, cada una con alguien a cargo. Siete traen un minijuego; las otras tres (confirmar que vale la pena, ponerlo en marcha y medir otra vez) se recorren en La visita.',
              fases: true,
              botones: [{ juego: true, texto: 'Jugar La visita' }] },
            cronometro: { nombre: 'Cronómetro', ceja: 'E1 · Lupe', titulo: 'Mide antes de cambiar',
              texto: 'Un día de la inmobiliaria del ejemplo, de 9:00 a 21:00, persona por persona. Marca lo que sobra y Lupe lo mide en minutos: esa es la línea base. Sin ella, después nadie sabe si el cambio sirvió.',
              chips: ['E1 · Medir antes de cambiar', 'Con demostración'],
              botones: [{ juego: 'cronometro', texto: 'Jugar el Cronómetro' }, { juego: true, texto: 'Jugar La visita completa' }] },
            caminos: { nombre: 'Al aire: ¿qué camino?', ceja: 'E2 · The Architect', titulo: 'El camino más simple que resuelve',
              texto: 'Un concurso al aire y contra el reloj: seis negocios y una regla, elegir el camino más barato que resuelva. Se descarta en orden, del más barato al más caro, y a veces la respuesta no es más software.',
              chips: ['E2 · Elegir el camino', 'Con demostración'],
              botones: [{ juego: 'caminos', texto: 'Jugar ¿Qué camino?' }, { juego: true, texto: 'Jugar La visita completa' }] },
            planilla: { nombre: 'final_final_v3.xlsx', ceja: 'E3 · Bucle', titulo: 'Antes de automatizar, la planilla',
              texto: 'La planilla de clientes del ejemplo, con vacíos, duplicados, fórmulas rotas y fechas que no existen. Encuentra los errores antes de que se acabe el tiempo: lo que quede sucio, la automatización lo repite sola.',
              chips: ['E3 · Limpiar los datos', 'Con demostración'],
              botones: [{ juego: 'planilla', texto: 'Jugar final_final_v3.xlsx' }, { juego: true, texto: 'Jugar La visita completa' }] },
            linea: { nombre: 'La Línea', ceja: 'E4 · The Engine', titulo: 'Tres canales, un solo lugar',
              texto: 'Conecta cada canal con el CRM, sin puntas sueltas. Ojo con las estaciones trampa, como «ingresar en la planilla»: llegan, pero dejan la consulta en una isla.',
              chips: ['E4 · Armar el esqueleto', 'Con demostración'],
              botones: [{ juego: 'linea', texto: 'Jugar La Línea' }, { juego: true, texto: 'Jugar La visita completa' }] },
            lunes: { nombre: 'El Lunes', ceja: 'E5 · Grillo', titulo: 'No todo de una vez: una rebanada',
              texto: 'La bandeja de un lunes: primero a mano, leyendo cada consulta y moviéndola a su columna. Después, con la primera rebanada (un asistente que las ordena y un CRM que responde solo) y con más consultas llegando. Mira la diferencia.',
              chips: ['E5 · Construir por rebanadas', 'Con demostración'],
              botones: [{ juego: 'lunes', texto: 'Jugar El Lunes' }, { juego: true, texto: 'Jugar La visita completa' }] },
            bichos: { nombre: 'Cázalo antes', ceja: 'E6 · Tamandúa', titulo: 'Si se puede romper, se rompe antes',
              texto: 'Revisa la rebanada en cada pantalla (el WhatsApp del asistente, la ficha, el panel del dueño y la agenda) y caza cada error. El que se escapa, lo ve un cliente.',
              chips: ['E6 · Romperlo antes de entregarlo', 'Con demostración'],
              botones: [{ juego: 'bichos', texto: 'Jugar Cázalo antes' }, { juego: true, texto: 'Jugar La visita completa' }] },
            cosecha: { nombre: 'La estantería', ceja: 'E9 · Atlas', titulo: 'Guarda lo que sirve',
              texto: 'El proyecto cerró y sus piezas pasan por la cinta: sube a la estantería sólo lo que ya sirvió en dos proyectos. Después llega el próximo y ves cuánto ahorra lo que guardaste.',
              chips: ['E9 · Guardar lo que sirve', 'Con demostración'],
              botones: [{ juego: 'cosecha', texto: 'Jugar La estantería' }, { juego: true, texto: 'Jugar La visita completa' }] },
            // Los minijuegos de las empresas: no son un paso de La visita, son el problema que resolvió su plataforma
            fundos: { nombre: 'Día de visitas', ceja: 'Fundos 360 · The Engine', titulo: 'Nada se vende dos veces',
              texto: 'El minijuego de Fundos 360, la plataforma que hicimos para vender parcelas. Es sábado en la sala de ventas: toca una visita y después el lote que le calza. En la primera vuelta trabajas con la planilla y el grupo de WhatsApp, y un lote se puede vender dos veces. En la segunda, con Fundos 360, todos ven el mismo plano al instante.',
              chips: ['Fundos 360', 'Dos vueltas de un minuto', 'Con demostración'],
              botones: [{ juego: 'fundos', texto: 'Jugar Día de visitas' }, { juego: true, texto: 'Jugar La visita' }] },
            nuhome: { nombre: 'Del plano a la casa', ceja: 'Nu Home 360 · Bucle', titulo: 'Cada módulo, en su lugar',
              texto: 'El minijuego de Nu Home 360, la plataforma que hicimos para Nu Home, que fabrica casas modulares. Llegan los planos de las familias y la fábrica manda los módulos por la cinta: tú armas las casas. Primero con la foto del plano por WhatsApp, que a veces llega girada y cambia a última hora. Después con el cotizador de Nu Home 360, que numera cada módulo y recibe los cambios antes de fabricar.',
              chips: ['Nu Home 360', 'Dos vueltas de un minuto', 'Con demostración'],
              botones: [{ juego: 'nuhome', texto: 'Jugar Del plano a la casa' }, { juego: true, texto: 'Jugar La visita' }] },
            hockey: { nombre: 'El hockey de aire', ceja: 'BiPlot.Play · Al medio', titulo: 'The Architect contra The Engine',
              texto: 'Uno dibuja y el otro construye, y aquí se resuelven las discusiones, al mejor de tres. Van dos a dos. En los proyectos no compiten: The Architect elige el camino y The Engine arma el esqueleto, y los dos tienen su máquina en la fila.',
              botones: [{ zona: 'caminos', texto: '¿Qué camino?' }, { zona: 'linea', texto: 'La Línea' }] },
            garra: { nombre: 'La garra', ceja: 'BiPlot.Play · Los peluches', titulo: 'Los peluches de Plotty',
              texto: 'La garra siempre parece fácil. Plotty jura que una vez sacó uno, y que se parecía a él. Los peluches también están en el canje de premios.',
              botones: [{ zona: 'premios', texto: 'Ver los premios' }] },
            premios: { nombre: 'Canje de premios', ceja: 'Tu turno', titulo: 'El premio mayor: tu diagnóstico',
              texto: 'Al terminar La visita te llevas la guía: cada paso, por qué se hace y cómo empezar en tu empresa. Y el premio mayor no se juega: es el diagnóstico de tu empresa, y la primera sesión es sin costo.',
              botones: [{ cta: true }, { juego: true, texto: 'Jugar por la guía' }] }
          },
          recorrido: [
            { zona: 'fichas', titulo: 'Cómo se juega', texto: '¡Bienvenido a BiPlot.Play! Las fichas son gratis y no tienes que registrarte. Pasa.' },
            { zona: 'visita', titulo: 'La visita', texto: 'El juego principal: un problema de punta a punta, en diez pasos. Yo te recibo en la primera sala.' },
            { zona: 'pasos', titulo: 'Los diez pasos', texto: 'Diez pasos, los mismos con que trabajamos. Siete se juegan: los que brillan en amarillo.' },
            { zona: 'cronometro', titulo: 'Cronómetro', texto: 'El Cronómetro de Lupe: antes de cambiar nada, se mide. Sin línea base, nadie sabe si sirvió.' },
            { zona: 'caminos', titulo: '¿Qué camino?', texto: 'The Architect pregunta al aire y corre el reloj. Gana el camino más barato que resuelva.' },
            { zona: 'planilla', titulo: 'final_final_v3.xlsx', texto: 'Bucle te pasa la planilla. Lo que quede sucio, la automatización lo repite.' },
            { zona: 'linea', titulo: 'La Línea', texto: 'Conecta cada canal con el CRM. Cuidado con la planilla: llega, pero deja todo en una isla.' },
            { zona: 'lunes', titulo: 'El Lunes', texto: 'El Lunes de Grillo: primero a mano, después con la primera rebanada. A mano no se da abasto.' },
            { zona: 'bichos', titulo: 'Cázalo antes', texto: 'Tamandúa rompe todo antes de que lo vea un cliente. Le encanta.' },
            { zona: 'cosecha', titulo: 'La estantería', texto: 'Atlas guarda lo que sirvió dos veces, para que el próximo proyecto parta con ventaja.' },
            { zona: 'fundos', titulo: 'Día de visitas', texto: 'Las dos últimas son de clientes. Día de visitas, de Fundos 360: vende parcelas sin vender ninguna dos veces.' },
            { zona: 'nuhome', titulo: 'Del plano a la casa', texto: 'Y Del plano a la casa, de Nu Home 360: arma las casas con el plano que llega, módulo por módulo.' },
            { zona: 'hockey', titulo: 'El hockey de aire', texto: 'The Architect y The Engine van dos a dos. Llevan así desde el lunes.' },
            { zona: 'garra', titulo: 'La garra', texto: 'La garra. Yo una vez saqué uno. No me preguntes cómo.' },
            { zona: 'premios', titulo: 'El premio mayor', texto: 'Y el premio mayor no se juega: tu diagnóstico, con la primera sesión sin costo. ¿Lo agendamos?' }
          ]
        } },
      recepcion: { nombre: 'Recepción', sub: 'Plotty y la vitrina', etiqueta: 'Recepción',
        titulo: 'Pasa, esta es la oficina',
        texto: 'Aquí te recibe Plotty. Llega con tu libreta, la de las planillas a mano y el clip: tres preguntas y te dice por dónde partir. En la vitrina de al lado están los casos más cercanos a tu rubro.' },
      diagnostico: { nombre: 'Sala de diagnóstico', sub: 'Lupe · E1', etiqueta: 'Sala de diagnóstico · E1',
        titulo: 'Diez fases, un solo motor',
        texto: 'Todo proyecto pasa por el mismo motor. Primero entendemos tu negocio. Después elegimos lo justo. A veces la respuesta no es más software.' },
      planos: { nombre: 'Planos y máquinas', sub: 'The Architect y The Engine', etiqueta: 'Sala de planos y Sala de máquinas',
        titulo: 'Uno dibuja, el otro construye',
        texto: 'La Sala de planos y la Sala de máquinas son una sola, con el vidrio abierto al medio. La mesa de dos cruza de un lado al otro: el plano en una punta, la tablet en la otra. Atlas proyecta el mapa sobre la mesa y, cuando el plano está listo, baja por el tubo a las máquinas.',
        puntos: [['El plano', 'tu proceso dibujado en vivo, y te lo llevas'], ['Las máquinas', 'las automatizaciones que corren solas, de noche y en feriado'], ['«Del plano a la máquina»', 'una vez al mes, un caso contado a dos voces']] },
      set: { nombre: 'El set', sub: 'Aby graba aquí', etiqueta: 'El set',
        titulo: 'Donde graba Aby',
        texto: 'Aro de luz, cámara y la pared de la marca. Aby entra a la oficina con su pase de prensa y le pregunta al equipo lo que todos se preguntan.' },
      laboratorio: { nombre: 'Laboratorio de métricas', sub: 'Lupe · E8', etiqueta: 'Laboratorio de métricas · E8',
        titulo: 'Antes y después, sin adornos',
        texto: 'Aquí se mide si funcionó. A los 30, 60 y 90 días, Lupe vuelve con el cronómetro y compara contra la línea base del diagnóstico: horas al mes, errores y tiempos de respuesta.',
        puntos: [['Línea base', 'cómo se trabajaba antes, medido en horas'], ['Día 30, 60 y 90', 'la misma medición, después'], ['Sin adornos', 'si no bajó, se dice']] },
      reuniones: { nombre: 'Sala de reuniones', sub: 'Donde te atienden', etiqueta: 'Sala de reuniones',
        titulo: 'Aquí te atienden',
        texto: 'Las reuniones contigo son aquí, con una persona del equipo, con su nombre y su rol. En la pantalla, cómo avanza cada proyecto esta semana.' },
      pasaje: { nombre: 'El pasaje', sub: 'La entrada y el directorio', etiqueta: 'El pasaje · Directorio',
        titulo: 'La calle de los proyectos',
        texto: 'Por el pasaje se entra a la oficina. Afuera está la calle: un local por proyecto, cada uno con la sala de su empresa. Los proyectos que se muestran con su propio dibujo están en la calle principal; los demás, en la calle de su rubro.' },
      /* El Archivo es también el museo de BiPlot, con su sala propia (su dibujo: dibujos/barrio/salas-propias/archivo.mjs).
         La línea de «Seis décadas, la misma línea» cruza el piso: una pieza por época y una por desarrollo, en el orden en
         que llegaron a biplot.cl, y al final un pedestal libre. Adentro está el fichero con todos los casos. */
      archivo: { nombre: 'El Archivo', sub: 'El museo de BiPlot', etiqueta: 'El Archivo · Museo de BiPlot',
        titulo: 'El museo de BiPlot',
        texto: 'Del papel a lo que construimos hoy: una pieza de cada época y de cada desarrollo, unidas por la misma línea. Adentro está el fichero con cada caso, también los que no muestran su nombre o ya terminaron. Atlas los ordena por rubro, y el edificio sube un piso cada diez casos.',
        esencia: 'Seis décadas, la misma línea: del papel a lo que construimos hoy.',
        salaPropia: {
          marca: { nombre: 'El Archivo', sub: 'MUSEO DE BIPLOT', texto: 'Seis décadas, la misma línea: una pieza de cada época y de cada desarrollo. Al final, tu turno.' },
          colores: { fondo: '#F6F8FB', fondo2: '#EEF2F8', tinta: '#182A66', tinta2: '#2F3A5C', oro: '#2F5FD0', ceja: '#2F5FD0', cejaBurbuja: '#2F5FD0',
            borde: '#D3DEEC', brillo: '47, 95, 208', sub: '#2F5FD0', pie: '#5B6787', velo: 'rgba(24, 42, 102, .06)', hover: '#13245A',
            boton: '#182A66', botonTinta: '#FFFFFF', botonPunto: '#E23A2E', cta: '#182A66', ctaTinta: '#FFFFFF', ctaHover: '#21357C', ctaActivo: '#12204F' },
          // Es de BiPlot: va en la marca v2, como la sala de ventas. La barra, en la noche con la píldora papel; las tarjetas,
          // como las cédulas de un museo, en papel con el lápiz
          coloresBarra: { fondo: '#0D1C4A', tinta: '#F6F8FB', tinta2: '#C6D0E8', sub: '#9DC3FF', borde: 'rgba(157, 195, 255, .35)', ceja: '#9DC3FF',
            velo: 'rgba(255, 255, 255, .08)', hover: '#DCE8FF', boton: '#F6F8FB', botonTinta: '#182A66', botonPunto: '#E23A2E' },
          fuente: { familia: "'DM Sans', 'DejaVu Sans', sans-serif", peso: 700, espacio: '-.02em', titulo: '25px', sub: "500 10.5px/1.4 'DM Mono', monospace" },
          textos: { recorrer: 'Recorrer con Atlas', recorrido: 'Recorrido con Atlas', guia: 'Atlas · Cosecha' },
          barra: ['recorrer', { zona: 'fichero', texto: 'Todos los casos' }],
          guia: 'atlas',
          whatsapp: null,
          burbujas: [
            { quien: 'atlas', nombre: 'Atlas, de BiPlot', rol: 'Atlas · Cosecha', texto: '¡Bienvenido al Archivo! Aquí guardamos lo que sirve dos veces. ¿Te acompaño?', biplot: true },
            { quien: 'abuelo', nombre: 'Un visitante junto a la libreta', rol: 'Visita', texto: 'Así llevaba yo las cuentas.' },
            { quien: 'arMira', nombre: 'Una visitante junto a la escritura', rol: 'Visita', texto: '¡La banderita del lote 25!' },
            { quien: 'nino', nombre: 'Un niño junto al elefante', rol: '', texto: '¡El elefante tiene corona!' },
            { quien: 'arFoto', nombre: 'Una visitante junto a las diez fases', rol: 'Visita', texto: 'Una foto de las diez fases, para el equipo.' }
          ],
          zonas: {
            recepcion: { nombre: 'La entrada', ceja: 'El Archivo · Museo de BiPlot', titulo: 'Seis décadas, la misma línea',
              texto: 'La línea del piso parte color papel, como en 1985, y va tomando el color de cada época hasta volverse azul cielo en BiPlot HQ. Después vuelve por una pieza de cada desarrollo, en el orden en que llegaron, y termina en tu turno.',
              botones: ['recorrer', { zona: 'fichero', texto: 'Todos los casos' }] },
            papel: { nombre: 'La libreta', ceja: '1985 · El papel', titulo: 'Antes de todo esto, había una libreta',
              texto: 'Planillas a mano, un clip para no perder la hoja y una corrección en rojo sobre el número que no cuadraba. Así seguía operando, hasta hace muy poco, casi cualquier negocio de servicios: un cuaderno, WhatsApp, un Excel y la memoria de una sola persona sosteniendo el proceso completo.',
              botones: [{ url: '../plotline.html#ch0', texto: 'Ver el capítulo' }] },
            terminal: { nombre: 'La terminal', ceja: '1990 · El diagnóstico', titulo: 'Todo cambio serio empieza por leer el proceso real',
              texto: 'Antes de tocar nada, se entiende paso a paso cómo trabaja el equipo, sin apurarse a la solución. Así parte hoy cada proyecto en BiPlot: con el diagnóstico y la línea base contra la que se mide todo.',
              botones: [{ url: '../plotline.html#ch1', texto: 'Ver el capítulo' }] },
            software: { nombre: 'El software', ceja: '1998 · El enredo', titulo: 'Compraste una herramienta. Ahora tienes dos problemas',
              texto: 'El software de caja prometía resolverlo todo. Una herramienta potente que el equipo nunca aprende a usar es dinero tirado: una pestaña más que alguien tiene que aprender, mantener y explicarle al resto.',
              botones: [{ url: '../plotline.html#ch2', texto: 'Ver el capítulo' }] },
            generico: { nombre: 'Tres palabras', ceja: '2015 · El genérico', titulo: 'Todas prometen lo mismo, con las mismas tres palabras',
              texto: 'Así se ve la mayoría de las plantillas de automatización: la misma solución para cualquier negocio, vestida de innovación.',
              chips: ['Escalable', 'Innovador', 'Centrado en el cliente'],
              botones: [{ url: '../plotline.html#ch3', texto: 'Ver el capítulo' }] },
            hoy: { nombre: 'Diez fases', ceja: 'Hoy · BiPlot HQ', titulo: 'La misma línea, ahora con alguien a cargo de cada tramo',
              texto: 'Al software genérico le faltaban personas. En BiPlot HQ, tu proceso pasa por diez fases y cada una la lleva alguien del equipo: del diagnóstico a la medición del día 90.',
              fases: true,
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }, { url: '../plotline.html#ch4', texto: 'Ver el capítulo' }] },
            fundos: { nombre: 'La escritura', ceja: 'Fundos 360 · 10 sep 2026', titulo: 'La escritura inscrita', caso: 'fundos', imagen: 'fundos-5-postventa',
              texto: 'El ciclo de una parcela es largo: contacto, reserva, escritura, facturación al inversionista, posventa y comisiones. Fundos 360 lo sigue completo, hasta que la escritura queda inscrita a nombre de quien compró. A su lado, la banderita del lote 25 de su plano.',
              botones: [{ sala: 'fundos', texto: 'Entrar a su sala' }] },
            haru: { nombre: 'El QR de la mesa', ceja: 'Haru 360 · 15 sep 2026', titulo: 'El QR de la mesa', caso: 'haru', imagen: 'haru-3-comandas',
              texto: 'En Haru se pide desde la mesa, con el QR de la carta digital, y la comanda llega a la cocina sin papel. Detrás, un solo sistema junta ventas, cocina, delivery, bodega y caja.',
              botones: [{ sala: 'haru', texto: 'Entrar a su sala' }] },
            nuhome: { nombre: 'El módulo', ceja: 'Nu Home 360 · 25 sep 2026', titulo: 'Una casa que se arma por módulos', caso: 'nuhome', imagen: 'nuhome-1-disenador',
              texto: 'Nu Home fabrica casas modulares, y así también se diseñan: módulo por módulo. Nu Home 360 junta todo lo que pasa entre el primer contacto y la entrega de la casa.',
              botones: [{ sala: 'nuhome', texto: 'Entrar a su sala' }] },
            eleven: { nombre: 'La huella', ceja: 'Eleven 360 · 25 sep 2026', titulo: 'Antes y después de la huella', caso: 'eleven',
              texto: 'En Eleven se entra con la huella. La propuesta no la reemplaza: se conecta a su lector de siempre y trabaja antes y después de ella, para que quienes entrenan se queden y vuelvan por más.',
              chips: ['Propuesta'],
              botones: [{ sala: 'eleven', texto: 'Entrar a su sala' }] },
            rumbo: { nombre: 'El elefante', ceja: 'Rumbo · 25 sep 2026', titulo: '¿Cómo te comes un elefante?', caso: 'rumbo',
              texto: 'Un bocado a la vez. En Rumbo, la app de BiPlot para ordenar lo personal, el elefante es la tarea más importante del día, y crece con tu constancia. Aquí está en su última etapa: el Sabio, con su corona.',
              chips: ['Cría · Joven · Adulto · Sabio'],
              botones: [{ sala: 'rumbo', texto: 'Entrar a su sala' }] },
            tuproyecto: { nombre: 'Tu proyecto', ceja: 'Tu turno', titulo: 'Tu proceso es el próximo punto de esta línea',
              texto: 'Del papel al pixel, la línea nunca dejó de trazarse. Este pedestal está libre: todo empieza con un diagnóstico, y la primera sesión es sin costo.',
              botones: [{ cta: true }, { chat: true }] },
            fichero: { nombre: 'El fichero', ceja: 'El fichero', titulo: 'Todos los casos tienen su carpeta',
              texto: 'Aquí está cada caso, también los que no muestran su nombre o ya terminaron. Atlas los ordena por rubro, y cuando llega un rubro nuevo se abre su calle.',
              fichero: true },
            apertura: { nombre: 'BiPlot HQ, el día que abrió', ceja: 'BiPlot HQ · 25 sep 2026', titulo: 'Así abrió BiPlot HQ',
              texto: 'El personal en su muro, la estantería del núcleo, el motor en la pared y una sala por proyecto adentro. Al día siguiente, cada proyecto se fue a su local en la calle.',
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            plano: { nombre: 'El primer plano', ceja: 'BiPlot HQ · 25 sep 2026', titulo: 'El primer plano de la oficina',
              texto: 'Así se dibujó BiPlot HQ antes de abrir: una oficina donde cada fase del motor tiene su lugar y su gente.',
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            primera: { nombre: 'La primera oficina', ceja: 'BiPlot HQ · 25 sep 2026', titulo: 'BiPlot HQ, en dos pisos',
              texto: 'La primera oficina tenía dos pisos. Abajo, el equipo: la recepción con Plotty, el muro del equipo, la mesa de dos, el set y el tubo a producción. Arriba, una sala para cada proyecto (Nu Home 360, Fundos 360, Haru 360, Eleven 360 y Rumbo) y una libre. Al día siguiente, los proyectos bajaron a la calle, cada uno a su local.',
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            // Con La Línea en pausa (salas.quiosco.enPausa) no lleva la lista de los tomos ni el enlace a la hemeroteca;
            // al reabrirla vuelven su título «Cada lunes, un tomo más», su texto de siempre y el botón «Ir a la hemeroteca»
            hemeroteca: { nombre: 'Los tomos de La Línea', ceja: 'La Línea · El diario de BiPlot', titulo: 'Vuelve próximamente',
              texto: 'Aquí se guardan los tomos de La Línea, el diario de BiPlot: las noticias de la semana para tu empresa, contadas por el equipo de la oficina. Se tomó una pausa: sus primeros números quedan guardados aquí y los próximos llegan más adelante.',
              tomosLinea: true,
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            disenos: { nombre: 'Los diseños anteriores', ceja: 'El equipo · 25 sep – 7 oct 2026', titulo: 'The Architect y The Engine, antes',
              texto: 'Así se vieron hasta el 7 de octubre. Primero, el dibujo con que llegaron a la oficina: el polerón con la «A» y la polera con el motor. Después, el elenco redibujado: el polerón abierto con el 2 y el constructor con la llave al hombro. Hoy, The Architect es el científico de planos, con su mochila de planos enrollados, y The Engine, el carpintero que arma los muebles.',
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            linea: { nombre: 'Así creció BiPlot', ceja: '2026', titulo: 'Así creció BiPlot',
              texto: 'Las fechas del sitio, del día en que nació biplot.cl al dúo renovado.',
              hitos: [['8 sep', 'Nace biplot.cl', 'Seis décadas, la misma línea'], ['10 sep', 'Fundos 360', 'el primer caso, en video'], ['15 sep', 'Haru 360', 'llega al portafolio'],
                ['25 sep', 'Abre BiPlot HQ', 'la oficina y su equipo'], ['25 sep', 'Nu Home, Eleven y Rumbo', 'llegan a la oficina'], ['26 sep', 'La calle', 'un local por proyecto'],
                ['28 sep', 'La visita de Plotty', 'en video'], ['29 sep', 'Una sala por empresa', 'cada una en su estilo'], ['1 oct', 'BiPlot.TV', 'el canal de BiPlot'],
                ['7 oct', 'El dúo, renovado', 'el científico y el carpintero']] }
          },
          recorrido: [
            { zona: 'recepcion', titulo: 'La entrada', texto: '¡Bienvenido al Archivo! Sigue la línea del piso: parte color papel, como en 1985. Te acompaño.' },
            { zona: 'papel', titulo: '1985 · La libreta', texto: 'Antes de todo esto, había una libreta: planillas a mano y la memoria de una sola persona.' },
            { zona: 'terminal', titulo: '1990 · La terminal', texto: 'Después, el diagnóstico: leer el proceso real, paso a paso, antes de tocar nada.' },
            { zona: 'software', titulo: '1998 · El software', texto: 'Luego llegó el software de caja: una herramienta más que nadie aprendía a usar.' },
            { zona: 'generico', titulo: '2015 · Tres palabras', texto: 'Y las plantillas genéricas: escalable, innovador y centrado en el cliente.' },
            { zona: 'hoy', titulo: 'Hoy · Diez fases', texto: 'Hoy la misma línea pasa por BiPlot HQ: diez fases, con alguien a cargo de cada una.' },
            { zona: 'disenos', titulo: 'Los diseños anteriores', texto: 'Aquí guardamos cómo eran The Architect y The Engine antes de ser el científico de planos y el carpintero.' },
            { zona: 'primera', titulo: 'La primera oficina', texto: 'Y la primera oficina, en dos pisos: abajo el equipo; arriba, una sala por proyecto.' },
            { zona: 'hemeroteca', titulo: 'Los tomos de La Línea', texto: 'Debajo, los tomos de La Línea, nuestro diario. Se tomó una pausa y vuelve próximamente.' },
            { zona: 'fundos', titulo: 'Fundos 360', texto: 'El primer caso que llegó al sitio: la escritura, inscrita a nombre de quien compró.' },
            { zona: 'haru', titulo: 'Haru 360', texto: 'En Haru se pide con el QR de la mesa, y la comanda llega a la cocina sin papel.' },
            { zona: 'nuhome', titulo: 'Nu Home 360', texto: 'Un módulo de Nu Home, a escala: así se diseña su casa.' },
            { zona: 'eleven', titulo: 'Eleven 360', texto: 'La huella de Eleven: nuestra propuesta trabaja antes y después de ella.' },
            { zona: 'rumbo', titulo: 'Rumbo', texto: 'Y Rumbo, nuestra app: el elefante crece con tu constancia, hasta ser el Sabio.' },
            { zona: 'tuproyecto', titulo: 'Tu turno', texto: 'Este pedestal está libre. ¿Será tu proyecto la próxima pieza?' }
          ]
        } },
      /* BiPlot.TV, el canal de BiPlot, en un edificio propio en la plaza, junto a BiPlot HQ (su dibujo:
         dibujos/barrio/salas-propias/tv.mjs). Un estudio con su sala de estreno y, al medio, la pantalla del centro, como
         en la NBA: los capítulos animados, la oficina y su equipo, y cada caso en 45 segundos. Cada video sale en horizontal (16:9) y en vertical (9:16): al verlo con sonido
         se elige el que calza con la pantalla. Los dos nuevos están en media/tv/, con los pósters de las pantallas de la
         sala; los demás, donde ya estaban (video: '<id>' usa el del caso). Aby graba en el set y guía el recorrido, con
         la cámara encendida. Sus frases son de ejemplo hasta que las apruebe. Todo «Ver con sonido» de la oficina abre la
         tele del canal: sus canales son los programas de la cartelera y, al final, su cierre; al terminar cada video, Aby
         anuncia el siguiente con su frase del recorrido. */
      tv: { nombre: 'BiPlot.TV', sub: 'El canal de BiPlot', etiqueta: 'BiPlot.TV · El canal de BiPlot',
        titulo: 'El canal de BiPlot',
        texto: 'Todos los videos de BiPlot en un solo lugar: los capítulos animados, la oficina y su equipo, y cada caso en 45 segundos. Hoy se estrena «Un bocado a la vez», el capítulo de Rumbo.',
        esencia: 'Los capítulos, la oficina y los casos, en video.',
        salaPropia: {
          marca: { nombre: 'BiPlot.TV', sub: 'EL CANAL DE BIPLOT', texto: 'Los capítulos, la oficina y los casos, en video. Hoy se estrena «Un bocado a la vez».' },
          // Oscura, como una sala de cine, y de BiPlot: en la marca v2. Las tarjetas en la noche, con el cielo; los botones, en
          // la píldora papel con el punto rojo
          colores: { fondo: '#0D1C4A', fondo2: '#1B2D6E', tinta: '#F6F8FB', tinta2: '#C6D0E8', oro: '#9DC3FF', ceja: '#9DC3FF', cejaBurbuja: '#2F5FD0',
            borde: 'rgba(157, 195, 255, .35)', brillo: '157, 195, 255', sub: '#9DC3FF', pie: '#8E9AC0', velo: 'rgba(255, 255, 255, .08)', hover: '#DCE8FF',
            boton: '#F6F8FB', botonTinta: '#182A66', botonPunto: '#E23A2E' },
          fuente: { familia: "'DM Sans', 'DejaVu Sans', sans-serif", peso: 700, espacio: '-.02em', titulo: '25px', sub: "500 10.5px/1.4 'DM Mono', monospace" },
          textos: { recorrer: 'Recorrer con Aby', recorrido: 'Recorrido con Aby', guia: 'Aby · La corresponsal' },
          barra: [{ tele: true, texto: 'Prender la tele' }, 'recorrer'],
          guia: 'aby',
          whatsapp: null,
          burbujas: [
            { quien: 'aby', nombre: 'Aby, de BiPlot', rol: 'Aby · La corresponsal', texto: '¡Bienvenido a BiPlot.TV! Hoy hay estreno. Tres, dos, uno… estamos al aire.', biplot: true },
            { quien: 'tvConsola', nombre: 'El de la consola', rol: 'Programación', texto: 'Tres, dos, uno… ¡al aire!' },
            { quien: 'nino', nombre: 'Un niño junto a la cámara', rol: '', texto: '¡Mamá, salgo en la tele!' },
            { quien: 'tvCabritas', nombre: 'Una visitante con cabritas', rol: 'Visita', texto: 'Yo me quedo para el estreno.' },
            { quien: 'tvReel', nombre: 'Una visitante en el aro de luz', rol: 'Visita', texto: '¡Hola! Te saludo desde BiPlot.TV.' },
            { quien: 'tvFoto', nombre: 'Una visitante con su cámara', rol: 'Visita', texto: 'Una foto del set, para el recuerdo.' }
          ],
          zonas: {
            cartelera: { nombre: 'La cartelera', ceja: 'BiPlot.TV · Programación', titulo: 'Toda la programación',
              texto: 'Diez videos, y cada uno sale en horizontal y en vertical. Toca uno para verlo con sonido, o prende la tele y cambia de canal. Vienen más capítulos.',
              // Los canales de la tele, en este orden (del 01 en adelante): primero BiPlot (quiénes somos, la oficina y la
              // visita de Plotty), después los casos y al final los capítulos, el más nuevo justo antes de «Tu proyecto».
              // Un video nuevo es una línea más aquí
              programas: ['teaser', 'equipo', 'visita', 'fundos', 'haru', 'nuhome', 'plano', 'telefono', 'vendido', 'estreno'],
              // El último canal de la tele, después de la programación: tu proyecto, que todavía no sale al aire
              cierre: { nombre: 'Tu proyecto', ceja: 'Próximamente', titulo: 'Este canal todavía no sale al aire',
                texto: 'Los capítulos cuentan cómo trabaja BiPlot, caso por caso. El próximo puede ser el tuyo: todo empieza con un diagnóstico, y la primera sesión es sin costo.',
                relato: 'El próximo capítulo puede ser el tuyo. ¿Te entrevisto?' },
              botones: [{ tele: true, texto: 'Prender la tele' }, 'recorrer'] },
            estreno: { nombre: 'Un bocado a la vez', ceja: 'Estreno · Rumbo', titulo: '¿Cómo te comes un elefante?', duracion: '0:50', pantalla: 'estreno',
              texto: 'Una muchacha sueña con llegar a la cumbre del cerro, pero no se puede ni levantar del sofá. Abre Rumbo y del celular sale una cría de elefante que le marca el camino, un punto por día. El elefante crece con su constancia, de Cría a Sabio, hasta que llegan juntos arriba. En clave de rock de estadio.',
              chips: ['Capítulo', '0:50', '16:9 y 9:16'],
              video: { h: 'media/tv/un-bocado-a-la-vez-h.mp4', v: 'media/tv/un-bocado-a-la-vez-v.mp4', poster: 'media/tv/un-bocado-a-la-vez-h.jpg' },
              botones: [{ url: 'https://rumbo.biplot.cl', texto: 'Descargar Rumbo' }, { sala: 'rumbo', texto: 'Entrar a la sala de Rumbo' }] },
            equipo: { nombre: 'Pasa, la oficina está abierta', ceja: 'BiPlot HQ · El equipo', titulo: 'Conoce al equipo de la oficina', duracion: '1:25', pantalla: 'equipo',
              texto: 'Abre con el problema de siempre (planillas, chats y tareas repetidas). Después se abre la oficina, de noche, y aparece el equipo, uno por uno, cada uno con su frase. Pasa por el motor de diez fases y termina con el equipo completo.',
              chips: ['BiPlot', '1:25', '16:9 y 9:16'],
              video: { h: 'media/tv/teaser-equipo-h.mp4', v: 'media/tv/teaser-equipo-v.mp4', poster: 'media/tv/teaser-equipo-h.jpg' },
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            visita: { nombre: 'La visita de Plotty', ceja: 'BiPlot HQ · La visita', titulo: 'Plotty te muestra la oficina', duracion: '1:19', pantalla: 'visita',
              texto: 'Plotty recorre BiPlot HQ, una parada por parte del trabajo, y sale a la calle: cada proyecto se muda al barrio con su local y su sala. Y después de la entrega seguimos: soporte, sistemas al día y la medición a los 30, 60 y 90 días.',
              chips: ['BiPlot', '1:19', '16:9 y 9:16'],
              video: { h: '../assets/oficina/visita-plotty-h.mp4', v: '../assets/oficina/visita-plotty-v.mp4', poster: '../assets/oficina/visita-plotty-h.jpg' },
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            teaser: { nombre: 'BiPlot en 30 segundos', ceja: 'BiPlot · El teaser', titulo: 'Planillas. Chats. Copiar y pegar.', duracion: '0:30', pantalla: 'teaser',
              texto: 'Así opera la mayoría de los negocios. En 30 segundos: primero entendemos tu negocio, después elegimos lo justo (a veces la respuesta no es más software) y todo tu proceso queda conectado, de punta a punta.',
              chips: ['BiPlot', '0:30', '16:9 y 9:16'],
              video: { h: '../assets/casos/teaser-biplot-h.mp4', v: '../assets/casos/teaser-biplot-v.mp4', poster: '../assets/casos/teaser-biplot-h.jpg' },
              botones: [{ chat: true }] },
            fundos: { nombre: 'Fundos 360', ceja: 'Caso · Fundos 360', titulo: 'Del primer llamado a la escritura', duracion: '0:45', pantalla: 'fundos',
              texto: 'El sistema de Fundos en 45 segundos: cada contacto con su seguimiento, el inventario fundo por fundo, la reserva sin calculadora, cada plazo de la escritura a tiempo y la posventa hasta el Conservador. Todo el negocio, en una pantalla.',
              chips: ['Caso', '0:45', '16:9 y 9:16'], video: 'fundos',
              botones: [{ sala: 'fundos', texto: 'Entrar a su sala' }] },
            haru: { nombre: 'Haru 360', ceja: 'Caso · Haru 360', titulo: 'El restaurante en una pantalla', duracion: '0:45', pantalla: 'haru',
              texto: 'El sistema de Haru en 45 segundos: cada mesa en tiempo real, las comandas sin papel, el costo real de cada plato, la rentabilidad por canal y por plato, y el delivery en vivo.',
              chips: ['Caso', '0:45', '16:9 y 9:16'], video: 'haru',
              botones: [{ sala: 'haru', texto: 'Entrar a su sala' }] },
            nuhome: { nombre: 'Nu Home 360', ceja: 'Caso · Nu Home 360', titulo: 'De la maqueta a la llave', duracion: '0:46', pantalla: 'nuhome',
              texto: 'El sistema de Nu Home en 45 segundos: la casa se diseña pieza por pieza, la cotización llega directo al CRM, la visita técnica revisa el terreno y un solo sistema acompaña a ventas, a la fábrica y a cada cliente.',
              chips: ['Caso', '0:46', '16:9 y 9:16'], video: 'nuhome',
              botones: [{ sala: 'nuhome', texto: 'Entrar a su sala' }] },
            // Los capítulos de Nu Home y de Fundos, animados: se publican con el permiso de cada cliente (01-10-2026), en su
            // versión web (media/tv/)
            plano: { nombre: 'Del plano a la máquina', ceja: 'Capítulo · Nu Home 360', titulo: 'Uno dibuja. El otro construye.', duracion: '0:22', pantalla: 'plano',
              texto: 'Nu Home 360 empezó en un papel. The Architect dibuja el plano y lo manda por un tubo a la sala de máquinas, donde The Engine lo construye: el diseñador 3D, los contactos y la carta Gantt. Al final, las pantallas se pliegan en módulos que encajan, de la maqueta a la llave. Con trazo de cómic y una base de hip hop.',
              chips: ['Capítulo', '0:22', '16:9 y 9:16'],
              video: { h: 'media/tv/del-plano-a-la-maquina-h.mp4', v: 'media/tv/del-plano-a-la-maquina-v.mp4', poster: 'media/tv/del-plano-a-la-maquina-h.jpg' },
              botones: [{ sala: 'nuhome', texto: 'Entrar a la sala de Nu Home' }] },
            telefono: { nombre: 'Teléfono roto', ceja: 'Capítulo · Nu Home 360', titulo: '¿Por qué la casa salió con patos?', duracion: '0:47', pantalla: 'telefono',
              texto: 'Una clienta dibuja su casa en una servilleta y el pedido pasa de mano en mano: el vendedor, la ingeniera y el maestro de la fábrica. Llega tan cambiado que la casa sale en zancos y con una piscina de patos. The Engine rebobina y la historia se repite con Nu Home 360, donde todos ven la misma casa. Un corto mudo, sin palabras.',
              chips: ['Capítulo', '0:47', '16:9 y 9:16'],
              video: { h: 'media/tv/telefono-roto-h.mp4', v: 'media/tv/telefono-roto-v.mp4', poster: 'media/tv/telefono-roto-h.jpg' },
              botones: [{ sala: 'nuhome', texto: 'Entrar a la sala de Nu Home' }] },
            vendido: { nombre: 'Vendido dos veces', ceja: 'Capítulo · Fundos 360', titulo: 'La misma parcela, dos compradores', duracion: '0:47', pantalla: 'vendido',
              texto: 'Sin un inventario compartido, dos vendedores venden la misma parcela, la de la araucaria, el mismo día. En la entrega llegan los dos compradores, cada uno con lo suyo, y una vaca se come los papeles. The Engine rebobina y, con Fundos 360, la parcela se reserva en un toque, cambia de color en todas las pantallas y la segunda compradora se queda con la del lado. Terminan de vecinos.',
              chips: ['Capítulo', '0:47', '16:9 y 9:16'],
              video: { h: 'media/tv/vendido-dos-veces-h.mp4', v: 'media/tv/vendido-dos-veces-v.mp4', poster: 'media/tv/vendido-dos-veces-h.jpg' },
              botones: [{ sala: 'fundos', texto: 'Entrar a la sala de Fundos' }] },
            set: { nombre: 'El set', ceja: 'BiPlot.TV · El set', titulo: 'Aquí graba Aby',
              texto: 'La pared con la marca del canal, el escritorio, dos focos y dos cámaras. Aby pregunta lo que todos se preguntan y el equipo responde como puede, al aire.',
              chips: ['Aby · La corresponsal'],
              botones: [{ hq: true, texto: 'Pasar a BiPlot HQ' }] },
            marcador: { nombre: 'La pantalla del centro', ceja: 'BiPlot.TV · Como en la NBA', titulo: 'Las mejores jugadas, al centro de la cancha',
              texto: 'Cuelga sobre el medio del estudio, como en la NBA: cuatro pantallas, los anillos de luces y el marcador. Pasa las repeticiones del canal, una tras otra. En el marcador, BiPlot.TV juega de local; la visita es tu proyecto, que todavía no entra a la cancha.',
              // Con una edición de La Línea publicada, la tarjeta suma su marcador: el de Aby (oficina.js, marcadorLinea)
              marcadorLinea: true,
              botones: [{ tele: true, texto: 'Prender la tele' }, { zona: 'cartelera', texto: 'Toda la programación' }] },
            guion: { nombre: 'Así se hace un capítulo', ceja: 'BiPlot.TV · El guion', titulo: 'Tres pasos, y cada uno se aprueba',
              texto: 'Primero, el guion y el look: la historia compás por compás, el elenco y seis cuadros clave. Después, la animación con su música, cuadro a cuadro, dibujada y compuesta por código. Al final, los dos formatos: horizontal para la web y LinkedIn, vertical para Reels, TikTok y estados.' },
            camarin: { nombre: 'El camarín', ceja: 'Tu turno', titulo: 'El próximo capítulo puede ser el tuyo',
              texto: 'El camarín espera al próximo invitado. Los capítulos cuentan cómo trabaja BiPlot, caso por caso, y el próximo puede ser el tuyo. Todo empieza con un diagnóstico, y la primera sesión es sin costo.',
              botones: [{ cta: true }, { chat: true }] }
          },
          recorrido: [
            { zona: 'cartelera', titulo: 'La cartelera', texto: '¡Bienvenido a BiPlot.TV! Hoy hay estreno. Tres, dos, uno… estamos al aire.' },
            { zona: 'estreno', titulo: 'El estreno', texto: 'En pantalla grande, Un bocado a la vez: del sofá a la cumbre, punto por punto. Yo ya lloré dos veces.' },
            { zona: 'set', titulo: 'El set', texto: 'Aquí grabo yo. Pregunto lo que todos se preguntan y el equipo responde como puede.' },
            { zona: 'marcador', titulo: 'La pantalla del centro', texto: '¡Miren arriba! Las mejores jugadas del canal, una tras otra. De local, BiPlot.TV; de visita, tu proyecto.' },
            { zona: 'guion', titulo: 'Así se hace un capítulo', texto: 'Un capítulo se hace en tres pasos: guion y look, animación con su música, y al aire.' },
            { zona: 'plano', titulo: 'Del plano a la máquina', texto: 'Del plano a la máquina: The Architect dibuja y The Engine construye. Les pregunté quién manda; todavía discuten.' },
            { zona: 'telefono', titulo: 'Teléfono roto', texto: 'Teléfono roto: el pedido pasa de mano en mano y llega cambiado. Spoiler: hay patos en la piscina.' },
            { zona: 'vendido', titulo: 'Vendido dos veces', texto: 'Vendido dos veces: la misma parcela, dos compradores y una vaca. Rebobinamos y terminan de vecinos.' },
            { zona: 'teaser', titulo: 'BiPlot en 30 segundos', texto: 'De las planillas al sistema en treinta segundos. Lo grabamos de una.' },
            { zona: 'equipo', titulo: 'El equipo', texto: 'El equipo de la oficina, uno por uno, cada cual con su frase.' },
            { zona: 'visita', titulo: 'La visita de Plotty', texto: 'Plotty recorre la oficina y sale a la calle. Yo le sostuve la cámara.' },
            { zona: 'fundos', titulo: 'Fundos 360', texto: 'Fundos: del primer llamado a la escritura, sin perder un papel.' },
            { zona: 'haru', titulo: 'Haru 360', texto: 'Haru: cada mesa en tiempo real y la comanda en la cocina, sin papel.' },
            { zona: 'nuhome', titulo: 'Nu Home 360', texto: 'Nu Home: de la maqueta a la llave, en un solo sistema.' },
            { zona: 'camarin', titulo: 'Tu turno', texto: 'Y el camarín espera al próximo invitado. ¿Te entrevisto?' }
          ]
        } },
      estanteria: { nombre: 'Estantería del núcleo', sub: 'Atlas · E9', etiqueta: 'Estantería del núcleo · E9',
        titulo: 'Lo que ya sabemos hacer',
        texto: 'Aquí Atlas guarda lo que sirvió en un proyecto y le sirve al siguiente: lo sube volando, libro por libro. Por eso cada sistema nuevo parte con ventaja.' },
      muro: { nombre: 'Muro del equipo', sub: 'Los siete, con su placa', etiqueta: 'Muro del equipo',
        titulo: 'El equipo',
        texto: 'Siete integrantes, uno por parte del trabajo. Los reconoces por su placa: la fase del motor que llevan, o PRENSA, la de Aby. Plotty atiende la recepción y Atlas ordena la estantería.' },
      'puerta-404': { nombre: 'Puerta 404', sub: 'No se abre', etiqueta: 'Puerta 404',
        titulo: 'Esta puerta no se abre',
        texto: 'Nadie dice qué hay detrás. Si alguien lo sabe, tampoco lo va a decir.',
        golpes: ['Nadie contesta.', 'Se oye un teclado. Después, silencio.', 'Una voz pregunta: «¿Quién es?».', 'Alguien apaga la luz de adentro.'] }
    },

    /* Los proyectos: un local en el barrio y, adentro, la sala de la empresa. `calle` es su rubro (los mismos de la primera
       pregunta de Plotty). Los que tienen sala dibujada a mano (barrio.js) van en la calle principal; los demás, en la
       calle de su rubro, con una plantilla. `media` usa los teasers del sitio. `pines`: un punto por módulo en la sala,
       [módulo, título, detalle, pantalla en media/salas/ o null]. `medicion` dice en qué va la medición (sin cifras
       hasta que se midan y el cliente lo autorice). El local `libre` es el que espera al próximo proyecto.
       `salaPropia` cambia su sala: sin números ni panel, como su propia casa (ver el bloque de Nu Home, el primero).
       Un caso nuevo con plantilla, mientras el CRM no esté conectado, se suma aquí con este formato:
         { id, nombre, cliente, rubro: 'Clínica dental · Arica', calle: 'salud', plantilla: 'clinica' | 'taller' | 'basica',
           fase: 'E0'…'E9' (cómo se ve el local), permiso: 'nombre' | 'rubro' (sólo el rubro) | 'archivo' (sólo en El Archivo),
           acento: '#3E9C95', letrero, lema y lineas (plantilla basica), esencia, resumen, puntos, enlaces, equipo } */
    proyectos: [
      {
        id: 'fundos', nombre: 'Fundos 360', cliente: 'Fundos Inmobiliaria', rubro: 'Inmobiliaria · venta de parcelas', estado: 'Plataforma a la medida',
        calle: 'inmobiliaria', corto: 'A la medida',
        pines: [
          ['01 · Leads', 'Cada contacto, con seguimiento.', 'Del primer llamado a la visita y la reserva, en un tablero.', 'fundos-1-leads'],
          ['03 · Parcelas', 'El inventario, fundo por fundo.', 'Precio y estado de cada lote, con su vendedor asignado.', 'fundos-2-parcelas'],
          ['05 · Reservas', 'Reservar, sin calculadora.', 'Valor, promoción y reserva en una sola ficha.', 'fundos-3-reservas'],
          ['06 · Escrituras y calendario', 'Cada plazo, a tiempo.', 'Cuotas, firmas y entregas de cada escritura, en un calendario.', 'fundos-4-escrituras'],
          ['10 · Postventa', 'Hasta el Conservador.', 'Aranceles e inscripción de cada parcela después de escriturar.', 'fundos-5-postventa'],
          ['02 · Dashboard', 'El negocio, en una pantalla.', 'Comercial, inventario, financiero y postventa, en claro u oscuro.', 'fundos-6-dashboard'],
          ['La plataforma', 'Doce módulos. Un solo recorrido.', 'Del primer contacto comercial a la inscripción en el Conservador.', 'fundos-7-modulos']
        ],
        medicion: 'Sin cifras publicadas todavía. Aparecen cuando se midan contra la línea base del diagnóstico y Fundos lo autorice.',
        acento: '#6FAF6B',
        esencia: 'Una sala de ventas de parcelas, con el terreno sobre la mesa.',
        resumen: 'Un ciclo de venta largo —contacto, reserva, escritura, facturación al inversionista, posventa y comisiones— vivía repartido entre planillas, WhatsApp y papel. Fundos 360 lo digitaliza completo, con permisos por rol.',
        puntos: [
          ['Ciclo completo', 'contactos, escrituras y comisiones conectados'],
          ['Por rol', 'lo financiero lo ve sólo quien corresponde'],
          ['Multiproyecto', 'un fundo o varios, en la misma plataforma']
        ],
        enlaces: [],
        equipo: ['lupe', 'architect', 'engine', 'grilla', 'bucle', 'tamandua', 'atlas'],
        media: { h: '../assets/casos/fundos-360-h.mp4', v: '../assets/casos/fundos-360-v.mp4', poster: '../assets/casos/fundos-360-h.jpg' },
        // Su minijuego en BiPlot.Play (play/juegos/fundos.js): la tarjeta de BiPlot de su sala lo juega
        juego: { id: 'fundos', texto: 'Jugar Día de visitas' },
        nota: 'Pantallas ilustrativas con datos de ejemplo.',
        /* Sala propia: su sala de ventas de parcelas, sin números (ver la de Nu Home). TEXTOS DE EJEMPLO hasta que Fundos
           los apruebe; lotes y precios, los referenciales de la propuesta de su sitio. Su gente va sin nombre. */
        salaPropia: {
          textosDeEjemplo: true,
          marca: { nombre: 'Fundos', sub: 'INMOBILIARIA', texto: 'Parcelas de 5.000 m² en la cordillera, el valle y el lago. Recorre la sala y elige tu lote.' },
          colores: { fondo: '#0F1F16', fondo2: '#1B3526', tinta: '#F7F5F0', tinta2: 'rgba(247,245,240,.82)', oro: '#C8A165', ceja: '#D8B982', cejaBurbuja: '#7A5D33',
            borde: 'rgba(200,161,101,.45)', brillo: '216, 185, 130', sub: '#D8B982', pie: 'rgba(247,245,240,.6)', velo: 'rgba(255,255,255,.08)', hover: '#D8B982',
            boton: '#C8A165', botonTinta: '#0F1F16', botonPunto: '#0F1F16' },
          fuente: { espacio: '.02em', titulo: '31px', sub: "600 10px/1.4 'Space Grotesk', sans-serif" },
          textos: { recorrer: 'Recorrer con una ejecutiva', hablar: 'Hablar con una ejecutiva', recorrido: 'Recorrido con una ejecutiva', guia: 'Ejecutiva · Fundos' },
          disenar: { texto: 'Ver los proyectos', url: 'https://biplot.cl/propuestas/fundos-inmobiliaria/' },
          guia: 'fdGuia2',
          // Pendiente: el WhatsApp de su equipo (en la propuesta de su sitio todavía es uno de ejemplo)
          whatsapp: null,
          mensaje: 'Hola Fundos, vi su sala en la oficina de BiPlot y quiero conocer sus parcelas.',
          burbujas: [
            { quien: 'fdRecepcion', nombre: 'La ejecutiva de la recepción', rol: 'Ejecutiva · Fundos', texto: '¡Hola! ¿Cordillera, valle o lago?' },
            { quien: 'fdMaqueta', nombre: 'La ejecutiva de la maqueta', rol: 'Ejecutiva · Fundos', texto: 'Este es Puerto Varas: bosque nativo y un estero que cruza el predio.' },
            { quien: 'fdGuia', nombre: 'El ejecutivo del mirador', rol: 'Ejecutivo · Fundos', texto: 'Mira alrededor: así se ve el río Lolén.' },
            { quien: 'fdFirma', nombre: 'La ejecutiva de la firma', rol: 'Ejecutiva · Fundos', texto: 'Firmamos la escritura y después la inscribimos a tu nombre.' },
            { quien: 'fdCompradora', nombre: 'Una compradora con su celular', rol: 'Compradora', texto: 'Sigo mi compra desde el celular.' },
            { quien: 'nino', nombre: 'Un niño junto a la maqueta', rol: '', texto: '¡Aquí hay un río!' },
            { quien: 'engine', nombre: 'The Engine, de BiPlot', rol: 'The Engine · BiPlot', texto: 'Fundos 360 es la plataforma que hicimos con Fundos para seguir cada venta. ¿Te cuento cómo?', biplot: true }
          ],
          zonas: {
            recepcion: { nombre: 'Recepción', ceja: 'Recepción', titulo: 'Bienvenido a Fundos', texto: 'Una ejecutiva te recibe y te acompaña a recorrer la sala: los paisajes, la maqueta y el camino de la compra, de la reserva a la inscripción.', botones: ['recorrer', 'disenar', 'hablar'] },
            valores: { nombre: 'Sus valores', ceja: 'Sus valores', titulo: 'Transparencia, cercanía, innovación y confianza', texto: 'Los valores de su sitio, como un letrero de sendero en la entrada.' },
            mirador: { nombre: 'Mirador 360°', ceja: 'Mirador 360°', titulo: 'Camina el terreno antes de viajar', texto: 'La pantalla envuelve el rincón con el río Lolén, en Malalcahuello: su recorrido virtual, hecho lugar.', botones: ['disenar'] },
            malalcahuello: { nombre: 'Malalcahuello', ceja: 'La Araucanía · Cordillera', titulo: 'Malalcahuello', texto: 'Bosque nativo, volcanes y el río Lolén. Nieve en invierno; pesca, senderos y termas el resto del año.', chips: ['Parcelas de 5.000 m²', 'Frente al río Lolén'], botones: ['disenar'] },
            marchigue: { nombre: 'Marchigüe', ceja: "O'Higgins · Valle de Colchagua", titulo: 'Marchigüe', texto: 'Lomajes suaves, viñedos y cielos despejados. Clima templado todo el año, a unos 40 minutos de Pichilemu.', chips: ['Parcelas de 5.000 m²', 'Zona vitivinícola'], botones: ['disenar'] },
            'puerto-varas': { nombre: 'Puerto Varas', ceja: 'Los Lagos · Entre mar y lago', titulo: 'Puerto Varas', texto: 'Bosque nativo atravesado por un estero, con camino principal y caminos interiores. Puerto Montt y el aeropuerto, a unos 20 km.', chips: ['Parcelas de 5.000 m²', 'Estero en el predio'], botones: ['disenar'] },
            salon: { nombre: 'Salón', ceja: 'Salón', titulo: 'El sur, con calma', texto: 'La estufa a leña, un mate y el perro echado: así se conversa con tu ejecutiva, sin apuro.' },
            maqueta: { nombre: 'Maqueta de Puerto Varas', ceja: 'Maqueta', titulo: 'El predio sobre la mesa', texto: 'Bosque nativo, el estero y cada lote con el color de su precio, como en su plano. La banderita marca el lote 25.', imagen: 'fundos-2-parcelas', botones: ['disenar'] },
            lote25: { nombre: 'Lote 25', ceja: 'Puerto Varas · Los Lagos', titulo: 'Lote 25', texto: 'Reserva con $1.000.000 y recibe el comprobante y los antecedentes del lote. Te acompañamos hasta la inscripción en el Conservador. Valores referenciales, sujetos a disponibilidad.', chips: ['5.000 m²', '$35.990.000', 'Disponible'], enlace: { texto: 'Verlo en el plano', url: 'https://biplot.cl/propuestas/fundos-inmobiliaria/#lote-puerto-varas-25' } },
            equipo: { nombre: 'El equipo', ceja: 'El equipo', titulo: 'Detrás de cada venta hay personas', texto: 'En los escritorios se reserva y se validan los antecedentes, con Fundos 360 en las pantallas.', imagen: 'fundos-3-reservas' },
            firma: { nombre: 'Firma e inscripción', ceja: 'Firma e inscripción', titulo: 'El día que la tierra es tuya', texto: 'Se firma la escritura y se inscribe en el Conservador: «Inscrita a tu nombre». Ahí termina la huella de bronce.', imagen: 'fundos-4-escrituras' },
            micompra: { nombre: 'Tu compra en el celular', ceja: 'Tu compra', titulo: 'Paso a paso, hasta el Conservador', texto: 'Aranceles e inscripción de cada parcela después de escriturar, a la vista.', imagen: 'fundos-5-postventa' },
            biplot: { nombre: 'Rincón de BiPlot', ceja: 'Hecho con BiPlot', titulo: 'Fundos 360', biplot: true }
          },
          recorrido: [
            { zona: 'recepcion', titulo: 'La entrada', ver: ['valores'], texto: '¡Hola! Te acompaño. Comprar una parcela tiene su orden, y aquí es un recorrido.' },
            { zona: 'mirador', titulo: 'El mirador 360°', texto: 'Aquí caminas el terreno antes de viajar: el río Lolén, en Malalcahuello.' },
            { zona: 'marchigue', titulo: 'Tres paisajes', ver: ['malalcahuello', 'puerto-varas'], texto: 'Cordillera, valle o lago: Malalcahuello, Marchigüe y Puerto Varas.' },
            { zona: 'maqueta', titulo: 'La maqueta', ver: ['lote25'], texto: 'Este es el predio de Puerto Varas. El lote 25 está disponible: toca su banderita.' },
            { zona: 'equipo', titulo: 'El equipo', texto: 'Aquí reservas y validamos tus antecedentes, con Fundos 360.' },
            { zona: 'firma', titulo: 'La firma', texto: 'Firmamos la escritura y la inscribimos a tu nombre en el Conservador.' },
            { zona: 'biplot', titulo: 'El rincón de BiPlot', texto: 'Este rincón es de BiPlot, que hizo con nosotros Fundos 360 para seguir cada venta.' }
          ]
        }
      },
      {
      /* FICHA PÚBLICA: lo público de este proyecto (de nombre a nota) sale de su vitrina.json y llega en
         ../vitrina/proyectos.js; fichas.js lo pone encima. Lo de aquí es sólo el respaldo por si ese archivo no carga:
         no se edita a mano, se cambia la ficha en su repo. Lo de la oficina (sala propia, logo, gente) sí es de aquí. */
        id: 'haru', ficha: true, nombre: 'Haru 360', cliente: 'Haru Isidora', rubro: 'Restaurante · cocina japonesa, Arica', estado: 'Sistema a la medida · en diagnóstico',
        calle: 'comida', corto: 'En diagnóstico',
        pines: [
          ['01 · Dashboard', 'Tu restaurante, en una pantalla.', 'Ventas, costo, margen y alertas del día, en vivo.', 'haru-1-dashboard'],
          ['02 · Mesas y comandas', 'Cada mesa, en tiempo real.', 'El garzón toma el pedido en su celular y la cocina lo recibe al instante.', 'haru-2-mesas'],
          ['03 · Cocina y barra', 'Comandas sin papel.', 'Cada plato con su cronómetro y alerta de atraso.', 'haru-3-comandas'],
          ['04 · Inventario y recetas', 'El costo real de cada plato.', 'Escandallos con merma, stock mínimo y compras.', 'haru-4-costo'],
          ['05 · Finanzas', 'Rentabilidad por canal y por plato.', 'Comisiones de apps, propinas y arqueo de caja.', 'haru-5-rentabilidad'],
          ['06 · Carta y delivery', 'Pedidos directos, delivery en vivo.', 'Carta online sin comisiones y el repartidor en el mapa.', 'haru-6-delivery'],
          ['07 · Perfiles', 'Cada rol ve lo suyo.', 'Del dueño al repartidor, con tema claro y oscuro.', 'haru-7-perfiles']
        ],
        medicion: 'El diagnóstico deja la línea base contra la que se va a medir.',
        acento: '#E0524A',
        esencia: 'Una barra de sushi a la hora de almuerzo.',
        resumen: 'Caja, máquinas de pago, apps de delivery y una planilla a mano: los totales no cuadraban y nadie sabía el costo real de cada plato. Haru 360 junta ventas, cocina, delivery, bodega y caja. Y la carta digital deja pedir desde la mesa con un QR.',
        puntos: [
          ['Todo en uno', 'ventas, cocina, delivery, bodega y caja'],
          ['Costo por plato', 'el margen real por producto y por canal'],
          ['Carta con QR', 'se pide desde la mesa o para retiro']
        ],
        enlaces: [{ texto: 'Ver la carta digital', url: 'https://haru-carta.vercel.app' }],
        equipo: ['lupe', 'architect', 'engine', 'grilla', 'bucle', 'tamandua'],
        media: { h: '../assets/casos/haru-360-h.mp4', v: '../assets/casos/haru-360-v.mp4', poster: '../assets/casos/haru-360-h.jpg' },
        nota: 'Las cifras del video y de las pantallas son ilustrativas: salen del generador de datos de prueba.',
        /* Sala propia: su restaurante, sin números (ver la de Nu Home). TEXTOS DE EJEMPLO hasta que Haru los apruebe; los
           rolls y precios, los de su carta digital. Su equipo va sin nombre. */
        salaPropia: {
          textosDeEjemplo: true,
          marca: { nombre: 'Haru Isidora', sub: 'SUSHI DE AUTOR · ARICA', texto: 'Rolls de autor, barra, salón y terraza. Pide desde la mesa, para retiro o delivery.' },
          colores: { fondo: '#15120F', fondo2: '#1F1B16', tinta: '#F3EDE1', tinta2: '#CFC5B3', oro: '#E0482F', ceja: '#C9A24E', cejaBurbuja: '#B93620',
            borde: 'rgba(201,162,78,.4)', brillo: '224, 72, 47', sub: '#C9A24E', pie: '#958B7B', velo: 'rgba(255,255,255,.08)', hover: '#C93A22',
            boton: '#E0482F', botonTinta: '#FFFFFF', botonPunto: '#FFFFFF' },
          fuente: { familia: "Montserrat, 'DejaVu Sans', sans-serif", peso: 800, espacio: '.01em', titulo: '26px', sub: "700 10px/1.4 Montserrat, sans-serif" },
          textos: { recorrer: 'Recorrer con la anfitriona', hablar: 'Escribir a Haru', recorrido: 'Recorrido con la anfitriona', guia: 'Anfitriona · Haru' },
          disenar: { texto: 'Ver la carta', url: 'https://haru-carta.vercel.app' },
          guia: 'hrGuia',
          // Pendiente: el WhatsApp oficial de Haru (en la carta digital todavía es uno de ejemplo)
          whatsapp: null,
          mensaje: 'Hola Haru, vi su local en la oficina de BiPlot y quiero hacer un pedido.',
          burbujas: [
            { quien: 'hrAnfitriona', nombre: 'La anfitriona de la entrada', rol: 'Anfitriona · Haru', texto: '¡Bienvenidos a Haru! ¿Barra, salón o terraza?' },
            { quien: 'hrItamae2', nombre: 'La itamae de la barra', rol: 'Itamae · Haru', texto: 'Hoy el Chinchorrero sale con mariscos salteados al estilo nikkei.' },
            { quien: 'garzon', nombre: 'El garzón del salón', rol: 'Garzón · Haru', texto: 'La carta está en el QR de la mesa. Pidan cuando quieran.' },
            { quien: 'cajera', nombre: 'La cajera del retiro', rol: 'Cajera · Haru', texto: '¡Pedido para retiro listo!' },
            { quien: 'barman', nombre: 'El barman', rol: 'Barman · Haru', texto: '¿Algo de la barra mientras esperan?' },
            { quien: 'jefacocina', nombre: 'La jefa de cocina', rol: 'Cocina · Haru', texto: 'La comanda de la mesa cuatro ya está en pantalla.' },
            { quien: 'lupe', nombre: 'Lupe, de BiPlot', rol: 'Lupe · BiPlot', texto: 'Haru 360 junta la caja, la cocina, el delivery y la bodega. ¿Te muestro cómo llega una comanda?', biplot: true }
          ],
          zonas: {
            recepcion: { nombre: 'La entrada', ceja: 'La entrada', titulo: 'Bienvenidos a Haru', texto: 'La anfitriona te recibe bajo el noren y te lleva a la barra, al salón o a la terraza.', botones: ['recorrer', 'disenar', 'hablar'] },
            barra: { nombre: 'Barra de sushi', ceja: 'La barra de sushi', titulo: 'Chinchorrero', texto: 'Camarón furay, queso crema y palta, apanado en chicharrón, bañado en salsa olivo y mariscos salteados al estilo nikkei.', chips: ['$8.000', 'Rolls de autor'], botones: ['disenar'] },
            carta: { nombre: 'Rolls de la casa', ceja: 'La pizarra', titulo: 'Rolls de la casa', texto: 'Teo Roll, Acevichado, Chinchorrero, Azapa, Payachata y Mangojito, con sus precios, en la carta digital.', chips: ['Desde $7.000'], botones: ['disenar'] },
            cocina: { nombre: 'Cocina', ceja: 'La cocina', titulo: 'Comandas sin papel', texto: 'Cada plato llega a la pantalla de la cocina con su cronómetro y su alerta de atraso.', imagen: 'haru-3-comandas' },
            salon: { nombre: 'Salón', ceja: 'El salón', titulo: 'Se pide desde la mesa', texto: 'En cada mesa, el QR de la carta digital: se elige, se pide y llega a la cocina.', imagen: 'haru-2-mesas', botones: ['disenar'] },
            bar: { nombre: 'Bar', ceja: 'El bar', titulo: 'Bar y coctelería', texto: 'Tragos, vinos y bebidas para acompañar los rolls. Venta de alcohol solo a mayores de 18 años.' },
            terraza: { nombre: 'Terraza', ceja: 'La terraza', titulo: 'Afuera, bajo los quitasoles', texto: 'Madera, quitasoles, palmeras y caña: la atención en terraza de su local.' },
            delivery: { nombre: 'Retiro y delivery', ceja: 'Retiro y delivery', titulo: 'Pedidos directos, delivery en vivo', texto: 'La carta online sin comisiones y el repartidor en el mapa. También para retiro en el local.', imagen: 'haru-6-delivery', botones: ['disenar'] },
            caja: { nombre: 'Caja', ceja: 'La caja', titulo: 'El día, en una pantalla', texto: 'Ventas, costo, margen y alertas del día, en vivo, desde la caja.', imagen: 'haru-1-dashboard' },
            biplot: { nombre: 'Rincón de BiPlot', ceja: 'Hecho con BiPlot', titulo: 'Haru 360', biplot: true }
          },
          recorrido: [
            { zona: 'recepcion', titulo: 'La entrada', ver: ['caja'], texto: '¡Bienvenidos! Los acompaño. Partimos por la barra de sushi.' },
            { zona: 'barra', titulo: 'La barra de sushi', ver: ['carta'], texto: 'Aquí trabajan los itamaes. En la pizarra, los rolls de la casa.' },
            { zona: 'cocina', titulo: 'La cocina', texto: 'La cocina está a la vista: las comandas llegan a la pantalla, sin papel.' },
            { zona: 'salon', titulo: 'El salón', ver: ['bar'], texto: 'En cada mesa está el QR de la carta. Al fondo, el bar.' },
            { zona: 'terraza', titulo: 'La terraza', texto: 'Y afuera, la terraza, bajo los quitasoles.' },
            { zona: 'delivery', titulo: 'Retiro y delivery', texto: 'Por aquí salen los pedidos para retiro y delivery, directo desde la carta.' },
            { zona: 'biplot', titulo: 'El rincón de BiPlot', texto: 'Este rincón es de BiPlot, que puso en marcha con nosotros Haru 360.' }
          ]
        }
      },
      {
        id: 'eleven', nombre: 'Eleven 360', cliente: 'Eleven Club Fitness and BXO', rubro: 'Gimnasio, Arica', estado: 'Propuesta',
        calle: 'servicios', corto: 'Propuesta',
        pines: [
          ['Sitio al día', 'Planes, horarios y clases.', 'Desde un solo archivo, siempre al día.', null],
          ['Rescate de socios', 'Aviso a tiempo.', 'Quién dejó de venir, antes de que se vaya.', null],
          ['Tienda y ficha', 'Lo que compra afuera, adentro.', 'La tienda y la ficha de cada socio, juntas.', null],
          ['Antes y después de la huella', 'No reemplaza su acceso.', 'Se conecta a su lector de huella de siempre.', null]
        ],
        medicion: 'Es una propuesta: todavía no hay nada que medir.',
        acento: '#17C3B2',
        esencia: 'Un gimnasio con las clases llenas y el acceso con huella.',
        resumen: 'Sitio y experiencia digital para un gimnasio. La idea: más socios, que se queden y que vuelvan por más. No reemplaza su sistema de acceso con huella: se conecta a él y trabaja antes y después de la huella.',
        puntos: [
          ['Sitio al día', 'planes, horarios y clases desde un solo archivo'],
          ['Rescate de socios', 'aviso a tiempo de quien deja de venir'],
          ['Tienda y ficha', 'lo que el socio compra afuera, adentro']
        ],
        enlaces: [{ texto: 'Ver el sitio', url: 'https://eleven-360.vercel.app' }],
        equipo: ['lupe', 'architect', 'grilla', 'bucle', 'tamandua'],
        media: null,
        nota: 'Horario y cupos de ejemplo.',
        /* Sala propia: su club, sin números (ver la de Nu Home). TEXTOS DE EJEMPLO hasta que Eleven los apruebe; clases,
           horarios, planes y cifras, los de su sitio (septiembre de 2026). Su team va sin nombre. */
        salaPropia: {
          textosDeEjemplo: true,
          cejaBiplot: 'Propuesta de BiPlot',
          marca: { nombre: 'Eleven Club', sub: 'FITNESS AND BXO', texto: 'Peso libre, fuerza, cardio y 240 m² de clases, abierto los 7 días en Arica.' },
          colores: { fondo: '#0B0B0B', fondo2: '#1A1A1A', tinta: '#F2EDE5', tinta2: '#CFC8BE', oro: '#FF6600', ceja: '#FF8A1F', cejaBurbuja: '#CC5200',
            borde: 'rgba(255,102,0,.4)', brillo: '255, 102, 0', sub: '#B8B2AA', pie: '#8F877D', velo: 'rgba(255,255,255,.08)', hover: '#FF8A1F',
            boton: '#FF6600', botonTinta: '#0B0B0B', botonPunto: '#0B0B0B' },
          fuente: { familia: "Anton, Impact, 'Arial Narrow', sans-serif", peso: 400, espacio: '.04em', caja: 'uppercase', titulo: '34px', sub: "700 10px/1.4 'Chakra Petch', sans-serif" },
          textos: { recorrer: 'Recorrer con un coach', hablar: 'Escribir al club', recorrido: 'Recorrido con un coach', guia: 'Coach · Eleven' },
          disenar: { texto: 'Ver planes', url: 'https://eleven-360.vercel.app/#planes' },
          guia: 'elGuia',
          // Sin WhatsApp: la sala se muestra con la propuesta, antes de conectar a nadie con el club
          whatsapp: null,
          mensaje: 'Hola Eleven, vi su club en la oficina de BiPlot y quiero conocer los planes.',
          burbujas: [
            { quien: 'elRecepcion', nombre: 'La recepcionista', rol: 'Recepción · Eleven', texto: '¡Hola! ¿Vienes a conocer el club? El pase diario es de $4.000.' },
            { quien: 'elCoach', nombre: 'El coach de la asesoría', rol: 'Coach · Eleven', texto: 'Armamos tu plan según tu objetivo y vemos tu progreso cada semana.' },
            { quien: 'instructor', nombre: 'El instructor de la clase', rol: 'Instructor · Eleven', texto: '¡Vamos que se puede! Power Jump, martes y jueves a las 19:30.' },
            { quien: 'elCoach2', nombre: 'La coach de calistenia', rol: 'Coach · Eleven', texto: 'Calistenia Kids: lunes, miércoles y viernes a las 17:00.' },
            { quien: 'elSocio', nombre: 'Un socio en el torniquete', rol: 'Socio', texto: 'Entro con mi huella, como siempre.' },
            { quien: 'elBatido', nombre: 'Una socia en la cafetería', rol: 'Socia', texto: 'Recargo aquí antes de la clase.' },
            { quien: 'lupe', nombre: 'Lupe, de BiPlot', rol: 'Lupe · BiPlot', texto: 'Hice el diagnóstico de Eleven: más socios, que se queden y que vuelvan por más. ¿Te cuento la propuesta?', biplot: true }
          ],
          zonas: {
            recepcion: { nombre: 'Recepción', ceja: 'Recepción', titulo: '¿Y tú, ya eres Eleven?', texto: 'Aquí te inscribes con tus datos y tu huella. Pase diario de $4.000; los viernes y domingos, $2.000.', chips: ['Eleven Full $35.000', 'Estudiantes $24.990', 'Jubilados $24.990'], botones: ['recorrer', 'disenar'] },
            huella: { nombre: 'Acceso con huella', ceja: 'El acceso', titulo: 'Se entra con la huella', texto: 'La registras en recepción el día que te inscribes y desde ahí entras siempre así, sin tarjetas ni llaveros.' },
            trofeo: { nombre: 'El trofeo', ceja: 'Campeonato de Calistenia', titulo: '¡El título se quedó en casa!', texto: '4ª edición del Campeonato de Calistenia y Lucha Libre, con las promesas de Calistenia Kids en el podio.' },
            peso: { nombre: 'Peso libre', ceja: 'Peso libre', titulo: 'Diez toneladas de hierro', texto: 'Racks, barras y bancos para entrenar pesado: 4.400 kg en mancuernas y 5.600 kg en discos preolímpicos.' },
            asesoria: { nombre: 'Asesoría personalizada', ceja: 'Asesoría personalizada', titulo: 'Un plan según tu objetivo', texto: 'Planificación según tus objetivos, corrección técnica y seguimiento de tu progreso, con el team de profesionales.', botones: ['disenar'] },
            fuerza: { nombre: 'Zona fuerza', ceja: 'Zona fuerza', titulo: 'Máquinas Life Fitness 2024', texto: 'Máquinas de fuerza de última generación para trabajar cada grupo muscular con seguridad y precisión.' },
            cardio: { nombre: 'Zona cardio', ceja: 'Zona cardio', titulo: 'Esto no es un gimnasio, esto es Eleven', texto: 'Trotadoras y bicicletas Life Fitness para calentar, quemar y recuperar. Abierto desde las 6:00 de lunes a viernes.' },
            clases: { nombre: 'Sala de clases', ceja: 'Sala de clases · Cardio', titulo: 'Power Jump', texto: 'Trabajo cardiovascular sobre mini trampolín que fortalece piernas, mejora el equilibrio y ayuda a quemar calorías.', chips: ['Martes y jueves · 19:30', '60 min', 'Incluida en tu plan'], botones: ['disenar'] },
            calistenia: { nombre: 'Calistenia', ceja: 'Calistenia', titulo: 'También para niñas y niños', texto: 'Calistenia Kids los lunes, miércoles y viernes a las 17:00, y Calistenia Adulto a las 18:00.' },
            horario: { nombre: 'Horario vivo', ceja: 'Horario vivo', titulo: 'Las clases de la semana', texto: 'Zumba, Body Combat, Power Jump, Core, GRIT, Body Pump, GAP, Calistenia y Salsa y Bachata: todas incluidas en tu membresía.' },
            team: { nombre: 'Team Eleven', ceja: 'Team Eleven', titulo: 'Un team de profesionales', texto: 'Personal trainers para rendimiento, fuerza, hipertrofia, movilidad y nutrición.' },
            cafe: { nombre: 'Cafetería', ceja: 'Cafetería', titulo: 'Recarga antes y después', texto: 'Un punto de encuentro dentro del club para recuperar energía y compartir con la comunidad Eleven.' },
            tienda: { nombre: 'Tienda', ceja: 'Identity Eleven', titulo: 'La ropa del club', texto: 'Los polos Gym Time y Why Not en seis colores, la colección hombre y la tienda de nutrición y suplementos, en el mismo edificio.' },
            biplot: { nombre: 'Rincón de BiPlot', ceja: 'Propuesta de BiPlot', titulo: 'Eleven 360', biplot: true }
          },
          recorrido: [
            { zona: 'recepcion', titulo: 'La recepción', ver: ['huella', 'trofeo'], texto: '¡Hola! Te muestro el club. Aquí se entra con la huella de siempre.' },
            { zona: 'peso', titulo: 'El peso libre', ver: ['asesoria'], texto: 'Diez toneladas de hierro. Y si quieres, armamos tu plan con un coach.' },
            { zona: 'fuerza', titulo: 'La zona fuerza', texto: 'Máquinas Life Fitness para trabajar cada grupo muscular.' },
            { zona: 'cardio', titulo: 'El cardio', texto: 'Trotadoras y bicicletas, frente a nuestra frase.' },
            { zona: 'clases', titulo: 'La sala de clases', texto: '240 m² y diez clases distintas, todas incluidas. Ahora mismo, Power Jump.' },
            { zona: 'calistenia', titulo: 'Calistenia', texto: 'Barras y paralelas. Los lunes, miércoles y viernes, Calistenia Kids.' },
            { zona: 'cafe', titulo: 'Cafetería y tienda', ver: ['tienda'], texto: 'Para recargar, la cafetería. Al lado, la ropa Identity Eleven.' },
            { zona: 'biplot', titulo: 'El rincón de BiPlot', texto: 'Este rincón es de BiPlot, que nos preparó la propuesta Eleven 360.' }
          ]
        }
      },
      {
        id: 'nuhome', nombre: 'Nu Home 360', cliente: 'Nu Home', rubro: 'Casas modulares', estado: 'Plataforma a la medida · en desarrollo',
        calle: 'construccion', corto: 'En desarrollo',
        pines: [
          ['01 · Diseñador 3D', 'Diseña tu casa, pieza por pieza.', 'Terreno a escala, segundo piso y precio referencial al instante.', 'nuhome-1-disenador'],
          ['02 · Leads', 'Del cotizador, directo al CRM.', 'Llega con su maqueta y queda asignado a un ejecutivo.', 'nuhome-2-leads'],
          ['03 · Cotización', 'Aceptada, en línea.', 'Ingeniería la visa y el cliente la acepta con su nombre.', 'nuhome-3-cotizacion'],
          ['04 · Visita técnica', 'El terreno, sin sorpresas.', 'Informe con acceso, topografía y servicios, visible para todos.', 'nuhome-4-visita'],
          ['05 · Fabricación', 'Cada partida, a tiempo.', 'Carta Gantt en días hábiles, con alerta antes del atraso.', 'nuhome-5-fabricacion'],
          ['06 · Portal del cliente', 'Tu casa, paso a paso.', 'Avance, fotos y pagos en un link privado, sin costos a la vista.', 'nuhome-6-portal'],
          ['07 · Entrega', 'Entrega firmada, sin papel.', 'Acta de recepción conforme, firmada en el celular en terreno.', 'nuhome-7-entrega']
        ],
        medicion: 'En construcción. La medición parte cuando la plataforma esté en uso.',
        acento: '#E0B341',
        esencia: 'La casa se arma por módulos, frente a quien visita.',
        resumen: 'Nu Home fabrica casas modulares. Nu Home 360 junta en una sola plataforma todo lo que pasa entre el primer contacto y la entrega de la casa: ventas, cotizaciones, fábrica, bodega, pagos y un portal para cada cliente.',
        puntos: [
          ['Cotizador en línea', 'el cliente arma su casa sobre su terreno'],
          ['Fábrica a la vista', 'producción con carta Gantt y alertas tempranas'],
          ['Portal del cliente', 'cada cliente sigue su casa sin llamar']
        ],
        enlaces: [{ texto: 'Probar el cotizador', url: COTIZADOR_NUHOME }],
        equipo: ['lupe', 'architect', 'engine', 'grilla', 'bucle', 'tamandua', 'atlas'],
        media: { h: 'media/nuhome-360-h.mp4', v: 'media/nuhome-360-v.mp4', poster: 'media/nuhome-360-h.jpg' },
        // Su minijuego en BiPlot.Play (play/juegos/nuhome.js): la tarjeta de BiPlot de su sala lo juega
        juego: { id: 'nuhome', texto: 'Jugar Del plano a la casa' },
        nota: 'Pantallas recreadas con datos de ejemplo.',
        /* Sala propia: al entrar se está en la sala de Nu Home, como en su propia sala de ventas. Sin números ni panel: se
           toca lo que se ve (las zonas de su dibujo, en salas.js), la gente habla sola y abajo va la barra de Nu Home. BiPlot
           aparece en su rincón, con todo lo del proyecto. Es el modelo para las demás salas.
           TEXTOS DE EJEMPLO: las frases de las burbujas, las del recorrido y las tarjetas son borradores («los diálogos los
           vemos después»), hasta que Nu Home los revise y los apruebe. Las medidas son las del diseñador de Nu Home 360.
           Las asesoras y asesores son ilustraciones sin nombre. */
        salaPropia: {
          textosDeEjemplo: true,
          marca: { nombre: 'NÜHOME', sub: 'Vida & Hogar', texto: 'Casas modulares. Pasa, recorre la casa piloto y conversa con nuestras asesoras.' },
          // Los colores de su barra y sus tarjetas: crema, tinta y dorado
          colores: { fondo: '#F6EFDF', tinta: '#1C1917', oro: '#E0B341' },
          textos: { recorrer: 'Recorrer con una asesora', hablar: 'Hablar con una asesora', recorrido: 'Recorrido con una asesora', guia: 'Asesora · Nu Home' },
          disenar: { texto: 'Diseñar la mía', url: COTIZADOR_NUHOME },
          // Quien acompaña el recorrido (la asesora que camina por la sala, por su id en el dibujo)
          guia: 'nhGuia',
          // Pendiente: el número de WhatsApp de Nu Home. Mientras sea null no aparece «Hablar con una asesora».
          // Nunca el de BiPlot: los contactos de Nu Home van a Nu Home.
          whatsapp: null,
          mensaje: 'Hola Nu Home, vi su sala en la oficina de BiPlot y quiero conversar con una asesora.',
          // La gente que habla (por su id en el dibujo): quién es (para lectores de pantalla), su rótulo y su frase de ejemplo
          burbujas: [
            { quien: 'nhRecepcion', nombre: 'La asesora de la recepción', rol: 'Asesora · Nu Home', texto: '¡Hola! Pasa, la casa piloto está abierta.' },
            { quien: 'nhMaqueta', nombre: 'La asesora de la mesa de maqueta', rol: 'Asesora · Nu Home', texto: 'Dibujamos tu terreno a escala y vemos qué casa te cabe.' },
            { quien: 'nino', nombre: 'Un niño en la terraza', rol: '', texto: '¡Tiene terraza!' },
            { quien: 'maestro', nombre: 'El maestro del taller', rol: 'Taller', texto: 'Este módulo sale el jueves.' },
            { quien: 'ejecutivo', nombre: 'El asesor de la terraza', rol: 'Asesor · Nu Home', texto: '¿Tienes terreno? Te muestro cómo quedaría en el tuyo.' },
            { quien: 'clienta2', nombre: 'Una clienta con su celular', rol: 'Clienta', texto: 'Veo el avance de mi casa desde el celular.' },
            { quien: 'bucle', nombre: 'Bucle, de BiPlot', rol: 'Bucle · BiPlot', texto: 'Con Nu Home estamos construyendo Nu Home 360, la plataforma detrás de esta sala. ¿Te cuento cómo?', biplot: true }
          ],
          // Lo que cuenta cada zona al tocarla (la del rincón de BiPlot abre la tarjeta de BiPlot). botones: disenar
          // (el cotizador), recorrer (el recorrido con una asesora) y hablar (sólo con el WhatsApp de Nu Home).
          // imagen: una pantalla real de Nu Home 360 (media/salas/).
          zonas: {
            recepcion: { nombre: 'Recepción', ceja: 'Recepción', titulo: 'Pasa, estás en Nu Home', texto: 'Aquí te recibe una asesora. Si quieres, te acompaña a recorrer la sala: la casa piloto, la asesoría y el taller.', botones: ['recorrer', 'disenar', 'hablar'] },
            'modelo-1': { nombre: 'Un módulo', ceja: 'Modelo', titulo: 'Un módulo', texto: 'Toda la casa en un solo módulo de 12 m.', chips: ['12 m', '27,2 m²'], botones: ['disenar'] },
            'modelo-2': { nombre: 'Dos pisos', ceja: 'Modelo', titulo: 'Dos pisos', texto: 'Un módulo de 12 m abajo y uno de 6 m arriba.', chips: ['40,8 m²', '12 m abajo y 6 m arriba'], botones: ['disenar'] },
            'modelo-3': { nombre: 'Con terraza', ceja: 'Modelo', titulo: 'Con terraza', texto: 'Un módulo con su terraza. La casa piloto tiene una: pasa a verla.', botones: ['disenar'] },
            piloto: { nombre: 'Casa piloto', ceja: 'Casa piloto', titulo: 'Un módulo de 6 m, con terraza y pérgola', texto: 'Así se ve un módulo terminado: forro negro, madera y ventanales que se abren a la terraza. Se combina con otros módulos para armar tu casa.', chips: ['6 × 2,5 m · 13,6 m²', 'Terraza 4 × 3 m', 'Pérgola 4 × 4 m'], botones: ['disenar', 'hablar'] },
            asesoria: { nombre: 'Asesoría', ceja: 'Asesoría', titulo: 'Diseña tu casa con una asesora', texto: 'En los escritorios te sientas con una asesora y arman juntos tu casa en el diseñador 3D, sobre tu terreno.', botones: ['disenar', 'hablar'] },
            maqueta: { nombre: 'Mesa de maqueta', ceja: 'Mesa de maqueta', titulo: 'Tu terreno, a escala', texto: 'Sobre la mesa se dibuja tu terreno a escala y se prueba qué casa te cabe, igual que en el diseñador.', botones: ['disenar'] },
            disenador: { nombre: 'Pantalla del diseñador 3D', ceja: 'El diseñador 3D', titulo: 'Diseña tu casa, pieza por pieza', texto: 'Terreno a escala, segundo piso y precio referencial al instante.', imagen: 'nuhome-1-disenador', botones: ['disenar'] },
            terminaciones: { nombre: 'Terminaciones', ceja: 'Terminaciones', titulo: 'Las muestras, en la mano', texto: 'Colores y materiales de muestra, para elegir cómo se ve tu casa.', botones: ['disenar'] },
            taller: { nombre: 'Taller', ceja: 'Taller', titulo: 'Así se arma tu casa', texto: 'Detrás del vidrio se arma cada módulo. En la pantalla, la carta Gantt del taller: cada partida a tiempo, con alerta antes del atraso.', imagen: 'nuhome-5-fabricacion' },
            salon: { nombre: 'Salón y ventanal', ceja: 'Salón', titulo: 'Tu casa, paso a paso', texto: 'Mientras esperas, sigues tu casa desde el celular: avance y fotos en el portal del cliente, en un link privado.', imagen: 'nuhome-6-portal' },
            entrega: { nombre: 'La entrega', ceja: 'Entrega', titulo: 'El día de las llaves', texto: 'La familia recibe su casa y el acta de entrega se firma en el celular, sin papel.', imagen: 'nuhome-7-entrega' },
            biplot: { nombre: 'Rincón de BiPlot', ceja: 'Hecho con BiPlot', titulo: 'Nu Home 360', biplot: true }
          },
          // «Recorrer con una asesora»: una parada por zona (ver: otras zonas que entran en el cuadro), con lo que dice la asesora
          recorrido: [
            { zona: 'recepcion', titulo: 'La entrada', ver: ['modelo-1', 'modelo-3'], texto: '¡Hola! Te acompaño a recorrer la sala. Partimos por la casa piloto.' },
            { zona: 'piloto', titulo: 'La casa piloto', texto: 'Es un módulo de 6 m, con su terraza y su pérgola. Pasa, está abierta.' },
            { zona: 'asesoria', titulo: 'La asesoría', ver: ['maqueta', 'disenador'], texto: 'Aquí diseñamos contigo tu casa en el diseñador 3D, sobre tu terreno y a escala.' },
            { zona: 'terminaciones', titulo: 'Las terminaciones', texto: 'Aquí eliges las terminaciones, con las muestras en la mano.' },
            { zona: 'taller', titulo: 'El taller', texto: 'Detrás del vidrio se arma cada módulo. En la pantalla, la carta Gantt dice qué sale y cuándo.' },
            { zona: 'salon', titulo: 'El salón', ver: ['entrega'], texto: 'Aquí se conversa, se espera y se entregan las llaves. El avance de tu casa lo sigues desde el celular.' },
            { zona: 'biplot', titulo: 'El rincón de BiPlot', texto: 'Este rincón es de BiPlot, que construye con nosotros Nu Home 360: la plataforma detrás de esta sala.' }
          ]
        }
      },
      {
      /* FICHA PÚBLICA: lo público de este proyecto (de nombre a nota) sale de su vitrina.json y llega en
         ../vitrina/proyectos.js; fichas.js lo pone encima. Lo de aquí es sólo el respaldo por si ese archivo no carga:
         no se edita a mano, se cambia la ficha en su repo. Lo de la oficina (sala propia, logo, gente) sí es de aquí. */
        id: 'rumbo', ficha: true, nombre: 'Rumbo', cliente: 'Producto propio de BiPlot', rubro: 'App de desarrollo personal', estado: 'Producto propio · publicado',
        calle: 'otro', corto: 'Publicado',
        pines: [
          ['Ritual diario', 'Apertura y cierre del día.', 'Con recordatorio, para no soltarlo.', null],
          ['Todo junto', 'Hábitos, finanzas y metas.', 'En una sola pantalla.', null],
          ['Recompensas', 'Rangos e insignias.', 'Para seguir un día más.', null]
        ],
        medicion: 'Producto de BiPlot. Sin cifras de uso publicadas todavía.',
        acento: '#3E9C95',
        esencia: 'Un rincón tranquilo donde cada día es un paso.',
        resumen: 'Tu vida en un solo lugar. Una app de BiPlot para ordenar lo personal: ritual de mañana y de noche, hábitos, finanzas, metas, lecturas, salud y diario, con rangos e insignias para no soltarlo.',
        puntos: [
          ['Ritual diario', 'apertura y cierre del día, con recordatorio'],
          ['Todo junto', 'hábitos, finanzas y metas en una pantalla'],
          ['Recompensas', 'rangos e insignias para seguir']
        ],
        enlaces: [{ texto: 'Abrir Rumbo', url: 'https://rumbo.biplot.cl' }],
        equipo: ['architect', 'engine', 'grilla', 'bucle', 'tamandua', 'atlas'],
        media: null,
        nota: 'Racha y hábitos de ejemplo.',
        /* Sala propia: un día con Rumbo, sin números (ver la de Nu Home). La racha, las metas y los hábitos son de ejemplo;
           los módulos, rangos, insignias y el elefante, los de la app. */
        salaPropia: {
          textosDeEjemplo: true,
          cejaBiplot: 'Hecho en BiPlot',
          marca: { nombre: 'Rumbo', sub: 'by BiPlot', texto: 'Tu vida en un solo lugar: rituales, hábitos, metas, finanzas y amigos, con un elefante que crece contigo.' },
          /* Su tema Norte (repo Biplot/rumbo, css/styles.css): tinta índigo, el índigo de lo hecho y la aguja ámbar en el botón de
             lo que sigue; títulos en Bricolage Grotesque y texto en Figtree */
          colores: { fondo: '#FFFFFF', fondo2: '#EEF0F6', tinta: '#161A2E', tinta2: '#3E4461', oro: '#3949C9', ceja: '#3949C9', cejaBurbuja: '#3949C9',
            borde: '#E1E4EE', brillo: '57, 73, 201', sub: '#5A6183', pie: '#5A6183', velo: 'rgba(22,26,46,.06)', hover: '#E9A02F',
            boton: '#F4AE3D', botonTinta: '#161A2E', botonPunto: '#161A2E' },
          fuente: { familia: "'Bricolage Grotesque', 'DejaVu Sans', sans-serif", peso: 800, espacio: '-.03em', titulo: '26px', sub: "500 11.5px/1.4 Figtree, sans-serif" },
          textos: { recorrer: 'Recorrer un día', recorrido: 'Un día con Rumbo', guia: 'Rumbo' },
          disenar: { texto: 'Abrir Rumbo', url: 'https://rumbo.biplot.cl' },
          guia: 'rmGuia',
          whatsapp: null,
          burbujas: [
            { quien: 'meditadora', nombre: 'Quien abre su día en la colchoneta', rol: 'Apertura del día', texto: 'Mi elefante de hoy: primero lo difícil.' },
            { quien: 'rmHabito', nombre: 'Quien marca sus hábitos', rol: 'Hábitos', texto: '¡12 días de racha de a dos! Hoy también cumplimos.' },
            { quien: 'rmSube', nombre: 'Quien sube la escalera de las metas', rol: 'Objetivos', texto: 'Meta del trimestre: correr mis primeros 10K.' },
            { quien: 'rmNoche', nombre: 'Quien cierra su día en el sofá', rol: 'Cierre del día', texto: '¿Qué salió bien hoy? Anotado en el diario.' },
            { quien: 'lectora', nombre: 'Quien lee en el sillón', rol: 'Lecturas', texto: 'Página 120 de 300. Veinte minutos al día.' },
            { quien: 'rmAhorro', nombre: 'Quien mira su ahorro del mes', rol: 'Finanzas', texto: 'Este mes el frasco va mejor que el anterior.' },
            { quien: 'nino', nombre: 'Un niño junto al elefante', rol: '', texto: '¡Está feliz porque cerraste el día!' },
            { quien: 'rmTienda', nombre: 'Quien compra en la tienda', rol: 'Tienda', texto: 'Con mis estrellas le compré el jockey.' },
            { quien: 'tamandua', nombre: 'Tamandúa, de BiPlot', rol: 'Tamandúa · BiPlot', texto: 'Rumbo es nuestro. Cada cambio pasa por sus pruebas antes de llegar a tu celular.', biplot: true }
          ],
          zonas: {
            celular: { nombre: 'Tu día en Rumbo', ceja: 'Hoy', titulo: 'Tu centro de control diario', texto: 'Abres la app y ves tu día: el ritual, tus hábitos, tus metas y tu racha.', botones: ['disenar', 'recorrer'] },
            manana: { nombre: 'Ritual de mañana', ceja: 'Ritual', titulo: 'Abre tu día', texto: 'Cada mañana se abre el día y se elige el elefante: la tarea más importante, un bocado a la vez. Con recordatorio, para no soltarlo.' },
            objetivos: { nombre: 'Objetivos', ceja: 'Objetivos', titulo: 'Tus metas del trimestre y del mes', texto: 'Cada meta con sus pasos, y cada semana con su foco y sus tres prioridades. Se sube un peldaño a la vez.' },
            lecturas: { nombre: 'Lecturas', ceja: 'Lecturas', titulo: 'Tu biblioteca personal', texto: 'Cada libro que terminas queda de pie en tu repisa, y debajo, los que quieres leer. Lo buscas por título y Rumbo trae la portada.' },
            rueda: { nombre: 'Rueda de la vida', ceja: 'Rueda de la vida', titulo: 'Cada área, del 0 al 10', texto: 'Salud y deporte, familia y amor, trabajo y finanzas, ocio y amistad, tiempo para mí, emocional, educativa y cultural, y espiritual y ética.' },
            habitos: { nombre: 'Hábitos', ceja: 'Hábitos', titulo: 'Marca cada día y cuida tu racha', texto: 'Los hábitos de la semana en una grilla, con la racha a la vista. También los que quieres dejar, con días de descanso que no cortan la racha y un jardín donde cada hábito echa raíces.' },
            recompensas: { nombre: 'Recompensas', ceja: 'Recompensas', titulo: 'Tu rango y tus insignias', texto: 'De Aprendiz a Alto Valor. Insignias como Primer Paso, Semana de Fuego, Madrugador y Bocado a Bocado, y tus medallas en una vitrina 3D.' },
            noche: { nombre: 'Cierre del día', ceja: 'Ritual', titulo: 'Cierra tu día', texto: 'Lo mejor del día, tu gratitud y cómo te sentiste. Y tu elefante te deja una nota sobre tu día.' },
            diario: { nombre: 'Diario', ceja: 'Diario', titulo: 'Tu día a día', texto: 'Ánimo, reflexión e historial del ritual, en un solo lugar. Y cada mes, su álbum con tus fotos.' },
            finanzas: { nombre: 'Finanzas', ceja: 'Finanzas', titulo: 'Ahorro, gastos y seguimiento mensual', texto: 'Los gastos del mes y cómo vas, el ahorro repartido en alcancías y una lista de deseos que espera antes de comprar.' },
            salud: { nombre: 'Salud y bienestar', ceja: 'Salud y bienestar', titulo: 'Entrenamiento, cocina y peso', texto: 'Tu entrenamiento con series y peso, tu recetario, tu peso y el agua de hoy, junto al resto de tu día.' },
            elefante: { nombre: 'Tu elefante', ceja: 'Tu elefante', titulo: '¿Cómo te comes un elefante?', texto: 'Un bocado a la vez: así se llama tu tarea más importante del día. Tu elefante crece con tu constancia, de Cría a Sabio, y se pone feliz cuando cierras el día.', chips: ['Cría · Joven · Adulto · Sabio', 'Seis tipos'], botones: ['disenar'] },
            tienda: { nombre: 'Tienda', ceja: 'Tienda', titulo: 'Tus estrellas valen', texto: 'Útiles, funciones y cosméticos: ropa para tu elefante, como un jockey o una bufanda.' },
            biplot: { nombre: 'Rincón de BiPlot', ceja: 'Hecho en BiPlot', titulo: 'Rumbo', biplot: true }
          },
          recorrido: [
            { zona: 'celular', titulo: 'Tu día', texto: 'Así es un día con Rumbo. Partimos temprano.' },
            { zona: 'manana', titulo: 'El ritual de mañana', texto: 'Se abre el día y se elige el elefante: la tarea más importante.' },
            { zona: 'objetivos', titulo: 'Los objetivos', ver: ['lecturas'], texto: 'Las metas del trimestre y del mes, un peldaño a la vez.' },
            { zona: 'habitos', titulo: 'Hábitos y recompensas', ver: ['rueda', 'recompensas'], texto: 'Cada hábito cuenta para la racha, y la racha para tu rango.' },
            { zona: 'elefante', titulo: 'Tu elefante', texto: 'Tu elefante crece contigo: de Cría a Sabio.' },
            { zona: 'noche', titulo: 'El cierre del día', ver: ['diario', 'finanzas'], texto: 'En la noche se cierra el día y se anota qué salió bien.' },
            { zona: 'biplot', titulo: 'El rincón de BiPlot', texto: 'Rumbo lo hacemos en BiPlot HQ. Aquí te cuentan cómo.' }
          ]
        }
      },
      {
        id: 'rococoro', nombre: 'Rococoro.studio', cliente: 'Rococoro.studio', rubro: 'Ropa de autor, Santiago', estado: 'Tienda en línea · prototipo',
        calle: 'comercio', corto: 'Prototipo',
        pines: [
          ['Portada tipo diario', 'El Rococoro, con la fecha del día.', 'La marca usa diarios en sus fotos: su tienda abre como un diario.', 'rococoro-1-portada'],
          ['Colección', 'Cada prenda, con su ficha.', 'Tops, vestidos, faldas y pantalones, con filtros y la foto que cambia al pasar.', 'rococoro-2-coleccion'],
          ['Probador con maniquí', 'Pruébatelo con tus medidas.', 'El maniquí toma tu forma y te dice la talla y cómo te calza cada prenda.', 'rococoro-3-probador'],
          ['Bolsa sin cobro en línea', 'El pedido sale por mensaje.', 'Por WhatsApp o Instagram, con tus medidas del probador si quieres.', 'rococoro-4-bolsa']
        ],
        medicion: 'Es un prototipo: la medición parte cuando la tienda esté en uso.',
        acento: '#8F4151',
        esencia: 'Ropa de autor que te pruebas con tus medidas antes de pedirla.',
        resumen: 'Tienda en línea para una marca de ropa de diseño de autor hecha en Chile. La portada es un diario, como sus fotos; cada prenda se prueba en un maniquí con tus medidas, y el pedido sale por WhatsApp o Instagram, sin cobro en línea.',
        puntos: [
          ['Portada tipo diario', 'la tienda abre como El Rococoro'],
          ['Probador con maniquí', 'la talla y el calce de cada prenda, con tus medidas'],
          ['Bolsa por mensaje', 'el pedido sale por WhatsApp o Instagram']
        ],
        enlaces: [{ texto: 'Ver el sitio', url: 'https://rococoro-studio.vercel.app' }],
        equipo: ['lupe', 'architect', 'grilla', 'bucle', 'tamandua'],
        media: null,
        nota: 'Prendas, tallas y textos de ejemplo.',
        /* Sala propia: su tienda-taller, que es también la redacción de El Rococoro (ver la de Nu Home). TEXTOS DE EJEMPLO
           hasta que Rococoro los apruebe; las secciones, la votación, la tarjeta abanico y las cartas, las de su sitio
           (Biplot/rococoro-studio, octubre de 2026), sin precios (siguen por confirmar con la marca). La recorre la
           Directora, el personaje de la marca (la mujer con cabeza de pez de su tatuaje); la demás gente va sin nombre. */
        salaPropia: {
          textosDeEjemplo: true,
          marca: { nombre: 'Rococoro', sub: 'DISEÑO DE AUTOR', texto: 'Ropa de autor cortada y cosida en Chile, en tiradas cortas. Pruébatela con tus medidas antes de pedirla.' },
          colores: { fondo: '#FCFCFA', fondo2: '#F1F0EC', tinta: '#121214', tinta2: '#3B3B40', oro: '#8F4151', ceja: '#8F4151', cejaBurbuja: '#481925',
            borde: '#E3E1DC', brillo: '143, 65, 81', sub: '#8F4151', pie: '#7B7B80', velo: 'rgba(18, 18, 20, .06)', hover: '#6E2F3D',
            boton: '#481925', botonTinta: '#FCFCFA', botonPunto: '#D58A9C' },
          // La barra va en Dark Rose, como la cinta y el pie de su sitio
          coloresBarra: { fondo: '#481925', tinta: '#FCFCFA', tinta2: '#EBCBD3', sub: '#D58A9C', borde: 'rgba(213, 138, 156, .35)', ceja: '#D58A9C',
            velo: 'rgba(255, 255, 255, .08)', hover: '#F1F0EC', boton: '#FCFCFA', botonTinta: '#481925', botonPunto: '#8F4151' },
          // Los títulos en Instrument Serif y la marca de la barra en la gótica de su cabecera (fuente.logo)
          fuente: { familia: "'Instrument Serif', 'Times New Roman', serif", logo: "UnifrakturMaguntia, 'Old English Text MT', serif", peso: 400, espacio: '0', titulo: '31px', sub: "500 10.5px/1.4 Jost, sans-serif" },
          textos: { recorrer: 'Recorrer con la Directora', hablar: 'Escribir a Rococoro', recorrido: 'Recorrido con la Directora', guia: 'La directora · Rococoro' },
          disenar: { texto: 'Ver la colección', url: 'https://rococoro-studio.vercel.app/#coleccion' },
          // Quien guía el recorrido: la Directora, el personaje de la marca
          guia: 'directora',
          // Sin WhatsApp todavía: su sitio manda los pedidos al chat de Instagram mientras no tenga número
          whatsapp: null,
          mensaje: 'Hola Rococoro, vi su tienda en la oficina de BiPlot y quiero conocer la colección.',
          burbujas: [
            { quien: 'directora', nombre: 'La directora', rol: 'Directora · Rococoro', texto: 'No grito, pero me transformo. ¿Te muestro la tienda?' },
            { quien: 'roClienta', nombre: 'Una clienta en el probador', rol: 'Clienta', texto: 'Puse mis medidas: el Top Lazo me queda en S.' },
            { quien: 'roModelo', nombre: 'La modelo del lookbook', rol: 'Lookbook', texto: 'Una más, con el abanico.' },
            { quien: 'roFotografa', nombre: 'La fotógrafa', rol: 'Edición impresa', texto: 'Los diarios al piso, que salen en la foto.' },
            { quien: 'roCostura', nombre: 'La costurera', rol: 'Taller · Rococoro', texto: 'Los encajes y las cintas van a mano.' },
            { quien: 'roEditora', nombre: 'La editora', rol: 'Sala de redacción', texto: 'Esta semana se vota la tela: ¿listado, mezclilla o escocés?' },
            { quien: 'roVendedora', nombre: 'La vendedora', rol: 'Caja · Rococoro', texto: 'Tu pedido va envuelto en el diario, con tu tarjeta abanico.' },
            { quien: 'roLectora2', nombre: 'Una lectora en el sofá', rol: 'Lectura obligada', texto: 'Lectura obligada: la edición de hoy.' },
            { quien: 'grilla', nombre: 'Grillo, de BiPlot', rol: 'Grillo · BiPlot', texto: 'Diseñé el sitio de Rococoro: la portada es un diario y el probador, un maniquí con tus medidas. ¿Lo vemos?', biplot: true }
          ],
          zonas: {
            vitrina: { nombre: 'La vitrina', ceja: 'En portada', titulo: 'Top Lazo y Pantalón Pliegue', texto: 'Tela listada con ojal, encaje y cinta de raso, y un pantalón de tiro alto y pierna ancha: el look de la portada.', botones: ['disenar'] },
            lectura: { nombre: 'Lectura obligada', ceja: 'Lectura obligada', titulo: 'El diario, en el sofá', texto: 'Como en su lookbook: la edición del día, para leer mientras alguien se prueba algo. Y tu pedido también llega envuelto en él.' },
            portada: { nombre: 'La portada', ceja: 'El Rococoro · Edición Nº 39', titulo: 'Una historia que no grita, pero se transforma', texto: 'La marca usa diarios en sus fotos, así que su tienda abre como un diario: la cabecera gótica, la fecha del día y la última hora. En portada, el Top Lazo y el Pantalón Pliegue.', botones: [{ url: 'https://rococoro-studio.vercel.app', texto: 'Ver la portada' }] },
            coleccion: { nombre: 'La colección', ceja: 'Sección A · Tienda', titulo: 'Texturas, siluetas y detalle', texto: 'Tops con encaje y cinta, pantalones de pierna ancha, faldas que se recogen y vestidos con volante: nueve prendas, en tiradas cortas.', chips: ['Tops', 'Vestidos', 'Faldas y pantalones'], imagen: 'rococoro-2-coleccion', botones: ['disenar'] },
            probador: { nombre: 'El probador', ceja: 'Sección B · El probador', titulo: 'Tu maniquí, tus medidas', texto: 'Ingresas estatura, busto, cintura y cadera, y el maniquí toma tu forma. Le cuelgas prendas del perchero y te dice qué talla te calza y dónde te quedaría justa u holgada.', chips: ['Talla recomendada', 'Calce por zona', 'Hasta dónde te llega'], imagen: 'rococoro-3-probador', botones: [{ url: 'https://rococoro-studio.vercel.app/#probador', texto: 'Abrir el probador' }] },
            lookbook: { nombre: 'El lookbook', ceja: 'Sección E · Edición impresa', titulo: 'Entre diarios y con abanico', texto: 'Las fotos de la colección, sobre papel blanco y con diarios en el piso, como las de su Instagram.', imagen: 'rococoro-lookbook', botones: [{ url: 'https://www.instagram.com/rococoro.studio/', texto: 'Ver en Instagram' }] },
            taller: { nombre: 'El taller', ceja: 'Sección C · El taller', titulo: 'Del boceto a tu clóset', texto: 'Cada prenda parte en papel, se patrona y se prueba hasta que cae como quieren, y se corta y se cose en Chile, con terminaciones a mano: encajes, cintas, broches y alamares.', chips: ['Hecho en Chile', 'Tiradas cortas', 'También a medida'] },
            pasos: { nombre: 'Del boceto a tu clóset', ceja: 'El taller', titulo: 'Boceto, molde, confección y tu clóset', texto: 'Por eso las tiradas son cortas. Y si ninguna talla te calza, trabajan a pedido con tus medidas.' },
            figurines: { nombre: 'Los figurines', ceja: 'El taller', titulo: 'Figurines de la colección', texto: 'La colección dibujada antes de cortarla: la silueta, el detalle y la tela de cada prenda.' },
            redaccion: { nombre: 'Sala de redacción', ceja: 'Sección D · Sala de redacción', titulo: 'La próxima colección la eliges tú', texto: 'Antes de cortar una colección, la votan en sus historias de Instagram. Las que votan forman el consejo editorial, y sus nombres salen impresos en el diario de esa edición.', botones: [{ url: 'https://www.instagram.com/rococoro.studio/', texto: 'Votar en Instagram' }] },
            votacion: { nombre: 'En votación', ceja: 'En votación', titulo: 'La tela de la próxima colección', texto: 'Listado negro, mezclilla o escocés rojo: la que gane en Instagram se corta para la próxima colección.', botones: [{ url: 'https://www.instagram.com/rococoro.studio/', texto: 'Votar en Instagram' }] },
            caja: { nombre: 'La caja', ceja: 'La bolsa', titulo: 'Sin cobro en línea', texto: 'Armas tu bolsa y el pedido sale por WhatsApp o por Instagram, con tus medidas del probador si quieres. Te responden con el total con envío y los datos para pagar. Despachan a todo Chile.', imagen: 'rococoro-4-bolsa', botones: ['disenar'] },
            abanico: { nombre: 'La tarjeta abanico', ceja: 'Sección F · Clientas frecuentes', titulo: 'Cada compra abre una varilla', texto: 'La tarjeta llega con tu primer pedido, dentro del diario. Con 3 varillas, un arreglo gratis en el taller; con 6, preventa 24 horas antes de cada colección; con 9, una pieza a medida con 15 % de descuento.' },
            directora: { nombre: 'La directora', ceja: 'Sección G · Cartas', titulo: 'Cartas a la directora', texto: 'Ella responde lo que más preguntan: qué talla pedir (para eso está el probador), envíos a todo Chile, cómo pagar, prendas a medida y cambios. No grita, pero se transforma.', botones: [{ url: 'https://rococoro-studio.vercel.app/#cartas', texto: 'Leer las cartas' }] },
            biplot: { nombre: 'Rincón de BiPlot', ceja: 'Hecho con BiPlot', titulo: 'Rococoro.studio', biplot: true }
          },
          recorrido: [
            { zona: 'vitrina', titulo: 'La vitrina', ver: ['lectura'], texto: 'Bienvenida a Rococoro. Soy la directora. En la vitrina, el look de la portada; en el sofá, la lectura obligada.' },
            { zona: 'portada', titulo: 'La portada', texto: 'Somos un diario: cada colección sale en portada. Hoy, una historia que no grita, pero se transforma.' },
            { zona: 'coleccion', titulo: 'La colección', texto: 'Tops, vestidos, faldas y pantalones, en tiradas cortas. Cada prenda se prueba antes de pedirla.' },
            { zona: 'probador', titulo: 'El probador', texto: 'Pones tus medidas y el maniquí toma tu forma. Ah, y lleva mi cabeza.' },
            { zona: 'lookbook', titulo: 'El lookbook', texto: 'Aquí sale la edición impresa: el lookbook, entre diarios y con abanico.' },
            { zona: 'taller', titulo: 'El taller', ver: ['pasos', 'figurines'], texto: 'Del boceto a tu clóset: aquí se patrona, se corta y se cose, en Chile.' },
            { zona: 'redaccion', titulo: 'La sala de redacción', ver: ['votacion'], texto: 'La próxima colección la eliges tú: la votamos en Instagram.' },
            { zona: 'caja', titulo: 'La caja', ver: ['abanico'], texto: 'Arma tu bolsa y te respondemos con el envío. Cada compra abre una varilla de tu abanico.' },
            { zona: 'directora', titulo: 'Mi escritorio', texto: 'Aquí respondo las cartas: qué talla pedir, envíos, pagos y cambios.' },
            { zona: 'biplot', titulo: 'El rincón de BiPlot', texto: 'Este rincón es de BiPlot, que hizo nuestro sitio. Grillo te cuenta cómo.' }
          ]
        }
      },
      {
        id: 'libre', nombre: 'Tu proyecto aquí', cliente: '', rubro: 'Local disponible', estado: 'Disponible', libre: true, corto: 'Disponible',
        acento: '#9DC3FF',
        esencia: 'El local que espera al próximo proyecto.',
        resumen: 'Este local está esperando un proyecto. Cuéntale a Plotty cómo trabajas hoy: son tres preguntas y te dice por dónde partir.',
        puntos: [], enlaces: [], equipo: [], media: null,
        /* Sala propia: la sala de ventas de BiPlot, como la de una inmobiliaria (maqueta, piloto, lista de precios y la
           promesa). Todo lo que dice sale del sitio: el diagnóstico desde $0, la respuesta en 48 horas hábiles, las diez
           fases, la medición a los 30, 60 y 90 días y el local y la sala de cada proyecto. Quienes la visitan son
           ilustraciones sin nombre; Plotty guía el recorrido y termina en la mesa de Lupe. Atlas, sobre la maqueta, ve todo
           el panorama: además de la E9 (ordena la estantería), ve las diez a la vez (atlas: true suma su fila bajo las diez fases). */
        salaPropia: {
          marca: { nombre: 'Tu proyecto aquí', sub: 'SALA DE VENTAS DE BIPLOT', texto: 'Mira cómo se vería tu local, cómo avanza tu proyecto y cuánto cuesta. La primera sesión es sin costo.' },
          colores: { fondo: '#F6F8FB', fondo2: '#EEF2F8', tinta: '#182A66', tinta2: '#2F3A5C', oro: '#2F5FD0', ceja: '#2F5FD0', cejaBurbuja: '#2F5FD0',
            borde: '#D3DEEC', brillo: '47, 95, 208', sub: '#2F5FD0', pie: '#5B6787', velo: 'rgba(24, 42, 102, .06)', hover: '#13245A',
            boton: '#182A66', botonTinta: '#FFFFFF', botonPunto: '#E23A2E', cta: '#182A66', ctaTinta: '#FFFFFF', ctaHover: '#21357C', ctaActivo: '#12204F' },
          // Es de BiPlot: va en la marca v2. La barra, en la noche con la píldora papel; las tarjetas, en papel con el lápiz
          coloresBarra: { fondo: '#0D1C4A', tinta: '#F6F8FB', tinta2: '#C6D0E8', sub: '#9DC3FF', borde: 'rgba(157, 195, 255, .35)', ceja: '#9DC3FF',
            velo: 'rgba(255, 255, 255, .08)', hover: '#DCE8FF', boton: '#F6F8FB', botonTinta: '#182A66', botonPunto: '#E23A2E' },
          fuente: { familia: "'DM Sans', 'DejaVu Sans', sans-serif", peso: 700, espacio: '-.02em', titulo: '25px', sub: "500 10.5px/1.4 'DM Mono', monospace" },
          textos: { recorrer: 'Recorrer con Plotty', recorrido: 'Recorrido con Plotty', guia: 'Plotty · Recepción' },
          barra: ['recorrer', { zona: 'precios', texto: 'Lista de precios' }],
          guia: 'plotty',
          whatsapp: null,
          burbujas: [
            { quien: 'plotty', nombre: 'Plotty, de BiPlot', rol: 'Plotty · Recepción', texto: '¡Hola! Este local espera un proyecto. ¿Te muestro cómo sería el tuyo?', biplot: true },
            { quien: 'lupe', nombre: 'Lupe, de BiPlot', rol: 'Lupe · Diagnóstico', texto: 'La primera sesión es sin costo. ¿Me cuentas cómo trabajan hoy?', biplot: true },
            { quien: 'atlas', nombre: 'Atlas, de BiPlot', rol: 'Atlas · 360°', texto: 'Desde aquí arriba se ve todo: la calle entera y las diez fases a la vez.', biplot: true },
            { quien: 'vtElla', nombre: 'Una visitante frente a la maqueta', rol: 'Visita', texto: '¿Y el nuestro iría aquí, al lado de Rumbo?' },
            { quien: 'vtEl', nombre: 'Un visitante frente a la maqueta', rol: 'Visita', texto: 'Con nuestro logo en el techo.' },
            { quien: 'vtPiloto', nombre: 'Una visitante en el local piloto', rol: 'Visita', texto: '¡Así se vería el nuestro!' },
            { quien: 'vtPrecios', nombre: 'Un visitante frente a la lista de precios', rol: 'Visita', texto: 'El diagnóstico parte en $0.' },
            { quien: 'vtEspera1', nombre: 'Una visitante en la sala de espera', rol: 'Visita', texto: 'Nosotros llevamos todo en tres Excel.' },
            { quien: 'vtEspera2', nombre: 'Un visitante en la sala de espera', rol: 'Visita', texto: 'Nosotros, en un cuaderno y WhatsApp.' },
            { quien: 'vtCliente', nombre: 'Una clienta en la mesa de Lupe', rol: 'Visita', texto: 'Traje las planillas de verdad.' }
          ],
          zonas: {
            plotty: { nombre: 'Tres preguntas', ceja: 'Plotty · Recepción', titulo: 'Tres preguntas y te digo por dónde partir',
              texto: '¿A qué se dedica tu negocio? ¿Dónde vive hoy tu operación? ¿Cuántas horas a la semana se van en tareas que se repiten? Con eso, Plotty te dice por dónde partir. Prometido: no es un formulario.',
              botones: [{ chat: true }] },
            espera: { nombre: 'La sala de espera', ceja: 'Negocios como el tuyo', titulo: 'Tu operación creció más rápido que tus procesos',
              texto: 'Trabajamos con negocios de servicios profesionales que sienten que su operación creció más rápido que sus procesos. Si hoy todo vive en planillas, en un cuaderno o en WhatsApp, llegaste al lugar correcto.',
              chips: ['En planillas', 'En WhatsApp y papel', 'En un sistema que no conversa con nada'], botones: [{ chat: true }] },
            maqueta: { nombre: 'La maqueta del barrio', ceja: 'La maqueta', titulo: 'Un local para cada proyecto',
              texto: 'Así es la calle principal: un local por proyecto, cada uno con su marca en el techo y su sala adentro. El sitio libre, entre Rococoro.studio y El Archivo, espera el próximo. Encima flota Atlas, que proyecta el mapa y ve todo el panorama. Los proyectos que no se muestran con su propio dibujo van en la calle de su rubro.' },
            piloto: { nombre: 'El local piloto', ceja: 'El local piloto', titulo: 'Así se vería el tuyo',
              texto: 'Tu nombre y tu logo en el techo, tus productos a la vista de quien pasa por el barrio y, adentro, tu sala con tus pantallas y un enlace para mostrarla a tus clientes. Sólo si quieres: si prefieres no aparecer, se muestra sólo tu rubro.',
              chips: ['Tu marca en el techo', 'Tu sala, con un enlace', 'biplot.cl/oficina/tu-empresa'] },
            avance: { nombre: 'Así avanza tu proyecto', ceja: 'Cómo trabajamos', titulo: 'Diez fases, un solo motor',
              texto: 'Sin plantillas: el proceso real, primero. Cuatro etapas y diez fases, cada una con alguien del equipo a cargo, y Atlas, que las ve todas a la vez y marca dónde se pierden las horas. Tú hablas con una persona; el motor hace el resto, y tu local en la calle cambia con él.',
              fases: true, atlas: true, botones: [{ url: '../#metodologia', texto: 'Ver cómo trabajamos' }] },
            promesa: { nombre: 'La promesa', ceja: 'La promesa', titulo: 'Lo que te prometemos, por escrito',
              texto: 'Te respondemos en menos de 48 horas hábiles, hablas siempre con una persona y, si no hay algo real que automatizar, te lo decimos de frente. A los 30, 60 y 90 días medimos contra tu línea base: si no bajó, se dice.',
              botones: [{ url: '../#faq', texto: 'Ver las preguntas frecuentes' }] },
            precios: { nombre: 'La lista de precios', ceja: 'Lista de precios', titulo: 'Precios claros, sin letra chica',
              texto: 'El diagnóstico define el alcance real antes de cualquier número. Parte con una primera sesión sin costo; el proyecto se cotiza según su alcance, y el soporte continuo es mensual, desde el mes 2.',
              botones: [{ cta: true }, { url: '../#precios', texto: 'Ver los precios en el sitio' }] },
            vecinos: { nombre: 'La ventana a la calle', ceja: 'Los vecinos', titulo: 'Cada proyecto, con su local y su sala',
              texto: 'Por la ventana se ve la calle principal: Nu Home 360, Fundos 360, Haru 360, Eleven 360, Rumbo y Rococoro.studio, cada uno con su marca en el techo y su sala adentro. Pasa a verlas.',
              botones: [{ sala: 'nuhome', texto: 'Nu Home 360' }, { sala: 'fundos', texto: 'Fundos 360' }, { sala: 'haru', texto: 'Haru 360' }, { sala: 'eleven', texto: 'Eleven 360' }, { sala: 'rumbo', texto: 'Rumbo' }, { sala: 'rococoro', texto: 'Rococoro.studio' }] },
            diagnostico: { nombre: 'La mesa de Lupe', ceja: 'Lupe · Diagnóstico', titulo: 'La primera sesión es sin costo',
              texto: 'Lupe se sienta con quien hace el trabajo, mira las planillas y los chats, y cronometra cuánto se va en cada paso. Te llevas la revisión de tu proceso, el mapa de dónde se pierde tiempo, con la línea base, y una propuesta de alcance, sin compromiso. Si no hay algo real que automatizar, te lo decimos de frente.',
              botones: [{ cta: true }, { chat: true }] }
          },
          recorrido: [
            { zona: 'plotty', titulo: 'La entrada', texto: '¡Hola! Soy Plotty. Este local espera un proyecto: el tuyo. Te muestro cómo se trabaja con BiPlot.' },
            { zona: 'espera', titulo: 'La sala de espera', texto: 'Aquí esperan otros negocios: tres Excel, un cuaderno, WhatsApp. ¿Te suena?' },
            { zona: 'maqueta', titulo: 'La maqueta', texto: 'Esta es la calle. Atlas la mira desde arriba, con todo el panorama, y este sitio libre puede ser el tuyo.' },
            { zona: 'piloto', titulo: 'El local piloto', texto: 'Así se vería el tuyo: tu marca en el techo y tu sala con un enlace para tus clientes.' },
            { zona: 'avance', titulo: 'Cómo avanza', texto: 'Cuatro etapas y diez fases, con alguien a cargo de cada una. Atlas las ve todas a la vez.' },
            { zona: 'promesa', titulo: 'La promesa', texto: 'Lo que te prometemos, por escrito. Si no bajó, se dice.' },
            { zona: 'precios', titulo: 'Los precios', texto: 'Precios claros: el diagnóstico parte en $0 y el proyecto se cotiza según su alcance.' },
            { zona: 'vecinos', titulo: 'Los vecinos', texto: 'Por la ventana, la calle: pasa a la sala de cada proyecto cuando quieras.' },
            { zona: 'diagnostico', titulo: 'La mesa de Lupe', texto: 'Aquí te espera Lupe. La primera sesión es sin costo.' }
          ]
        }
      }
    ],

    /* El barrio: una calle por rubro para los casos con plantilla, con los mismos rubros de la primera pregunta de Plotty.
       Cada calle aparece cuando llega su primer caso. */
    barrio: {
      calles: {
        inmobiliaria: 'Calle Inmobiliaria', comida: 'Calle Comida', servicios: 'Calle Servicios', construccion: 'Calle Construcción',
        comercio: 'Calle Comercio', salud: 'Calle Salud', otro: 'Calle Otros rubros'
      }
    },

    /* Casos de referencia del núcleo: negocios ilustrativos, no clientes. Copias servidas desde casos/. */
    casos: [
      { id: 'caso-01', num: '01', nombre: 'Taller Aguilar', rubro: 'Taller mecánico', camino: 'Sistema',
        hallazgo: 'Pedía facturación. Perdía 8 órdenes al mes en aprobaciones por WhatsApp.',
        demo: 'casos/01-taller-aguilar/demo.html', caso: 'casos/01-taller-aguilar/caso.html' },
      { id: 'caso-02', num: '02', nombre: 'Punto Sur', rubro: 'Distribuidora', camino: 'Visibilidad',
        hallazgo: 'Cuatro productos vendidos bajo costo durante ocho meses, en dos planillas que nadie restó.',
        demo: 'casos/02-distribuidora-punto-sur/demo.html', caso: 'casos/02-distribuidora-punto-sur/caso.html' },
      { id: 'caso-03', num: '03', nombre: 'Centro Aurora', rubro: 'Clínica dental', camino: 'Automatización',
        hallazgo: 'Pedía cambiar el software. El dolor estaba alrededor del software, no dentro.',
        demo: 'casos/03-clinica-dental/demo.html', caso: 'casos/03-clinica-dental/caso.html' },
      { id: 'caso-04', num: '04', nombre: 'Servicios Elqui', rubro: 'Mantención en terreno', camino: 'Higiene',
        hallazgo: '7 de 14 pasos existían sólo para pasar un dato de un papel a un Word.',
        demo: 'casos/04-mantencion-terreno/demo.html', caso: 'casos/04-mantencion-terreno/caso.html' }
    ],

    /* Otras piezas que viven en la estantería. */
    estanteria: [
      { texto: 'Recetario BiPlot', detalle: 'Elige tu rubro y tus dolores, y mira qué se arma.', url: 'https://recetario-biplot.vercel.app' },
      { texto: 'Seis décadas, la misma línea', detalle: 'Cómo pensamos la automatización.', url: '../plotline.html' }
    ],

    /* La vitrina de la recepción: tres casos, los más cercanos al rubro de quien visita (lo elige Plotty). */
    vitrina: {
      porDefecto: ['fundos', 'haru', 'nuhome'],
      rubros: {
        inmobiliaria: ['fundos', 'nuhome', 'caso-04'],
        comida: ['haru', 'caso-02', 'caso-03'],
        servicios: ['eleven', 'caso-03', 'haru'],
        construccion: ['nuhome', 'caso-01', 'caso-04'],
        comercio: ['caso-02', 'haru', 'fundos'],
        salud: ['caso-03', 'eleven', 'caso-04'],
        otro: ['fundos', 'haru', 'nuhome']
      }
    },

    /* Las tres preguntas de Plotty (E0). Califica con 5 horas o más a la semana, o si no lo sabe. */
    plotty: {
      saludo: 'Hola, soy Plotty. Te hago tres preguntas y te digo por dónde partir. Prometo que no es un formulario.',
      preguntas: [
        { id: 'rubro', texto: '¿A qué se dedica tu negocio?', opciones: [
          ['inmobiliaria', 'Inmobiliaria o parcelas'], ['comida', 'Restaurante o comida'], ['servicios', 'Gimnasio o servicios'],
          ['construccion', 'Construcción o fábrica'], ['comercio', 'Comercio o distribución'], ['salud', 'Salud'], ['otro', 'Otro rubro']] },
        { id: 'donde', texto: '¿Dónde vive hoy tu operación?', opciones: [
          ['planillas', 'En planillas'], ['whatsapp', 'En WhatsApp y papel'], ['sistema', 'En un sistema que no conversa con nada'], ['todo', 'Un poco en todo']] },
        { id: 'horas', texto: '¿Cuántas horas a la semana se van en tareas que se repiten?', opciones: [
          ['menos5', 'Menos de 5'], ['5a15', 'Entre 5 y 15'], ['mas15', 'Más de 15'], ['nose', 'No sé, y eso me preocupa']] }
      ],
      noCalifican: ['menos5'],
      califica: 'Con eso ya hay por dónde partir. Agenda tu diagnóstico: la primera sesión es sin costo, y la tomas con una persona del equipo.',
      noCalifica: 'Con menos de 5 horas a la semana, quizás todavía no te hace falta automatizar. Recorre la oficina, y si algo te hace sentido, escríbenos igual.',
      vitrina: 'Te dejé en la vitrina de la recepción los tres casos más cercanos a tu rubro.',
      rubroCasos: 'Mira la calle: te marqué los casos de tu rubro: {casos}. Toca uno para verlo por dentro.',
      rubroSinCasos: 'Todavía no hay un caso de tu rubro en la calle. Te marqué el local libre: puede ser el tuyo.',
      mensaje: 'Hola BiPlot, vengo de la oficina. Mi negocio: {rubro}. Mi operación vive {donde}. Horas a la semana en tareas que se repiten: {horas}. Quiero agendar un diagnóstico.',
      // Al final, para quien prefiere que le escriban: la consulta va a la bandeja de BiPlot (assets/consulta.js).
      datos: {
        titulo: '¿Prefieres que te escribamos?',
        ayuda: 'Déjanos tu nombre y tu correo. Guardamos tu consulta solo para responderte.',
        boton: 'Que me escriban',
        enviando: 'Enviando…',
        listo: 'Listo, {nombre}. Te escribimos a {correo} dentro de 48 horas hábiles.',
        error: 'No pudimos enviarlo. Escríbenos por WhatsApp con el botón de arriba.'
      }
    }
  };
})();
