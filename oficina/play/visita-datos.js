/* La visita: lo que se dice en cada sala. Un solo problema de ejemplo recorre los diez pasos del motor; en cada
   sala, quien lleva el paso explica qué se hace, por qué y qué pasa si te lo saltas. Los cuatro caminos y sus casos
   salen de los casos de referencia (oficina/casos/). Cifras y plazos son de ejemplo. */
window.VISITA_DATOS = (() => {
  const EQUIPO = {
    plotty: { n: 'Plotty', rol: 'Recepción · E0' },
    lupe: { n: 'Lupe', rol: 'Diagnóstico y medición · E1 y E8' },
    architect: { n: 'The Architect', rol: 'Estrategia y proyectos · E2' },
    engine: { n: 'The Engine', rol: 'Ejecución y puesta en marcha · E4 y E7' },
    grilla: { n: 'Grillo', rol: 'Diseño · E5' },
    bucle: { n: 'Bucle', rol: 'Datos y desarrollo · E3 y E5' },
    tamandua: { n: 'Tamandúa', rol: 'Validación · E6' },
    aby: { n: 'Aby', rol: 'La corresponsal · Prensa' },
    atlas: { n: 'Atlas', rol: 'El bibliotecario · E9' }
  };

  const FRASES = {
    lupe: 'Lo que pides no siempre es lo que necesitas.', architect: 'Si no se puede dibujar, no se puede construir.',
    engine: 'Lo que se repite, se automatiza.', grilla: 'Si hay que explicarlo, está mal diseñado.',
    bucle: 'Rebanada chica, entrega segura.', tamandua: 'Si se puede romper, lo rompo yo antes.',
    aby: 'Tres, dos, uno… estamos al aire.', atlas: 'Desde aquí arriba se ve todo.',
    plotty: 'Tres preguntas. Prometo que no es un formulario.'
  };

  // Las fases del motor, con quién las lleva (oficina/datos.js → fases)
  const FASES = [
    ['E0', 'Calificación', 'plotty'], ['E1', 'Diagnóstico', 'lupe'], ['E2', 'Camino', 'architect'], ['E3', 'Datos', 'bucle'],
    ['E4', 'Modelo y permisos', 'engine'], ['E5', 'Construcción', 'grilla'], ['E6', 'Validación', 'tamandua'],
    ['E7', 'Puesta en marcha', 'engine'], ['E8', 'Medición', 'lupe'], ['E9', 'Cosecha', 'atlas']
  ];

  // El problema que recorre la visita. Es el mismo para todos: un ejemplo, no tu negocio.
  const EJEMPLO = {
    n: 'Una inmobiliaria de ejemplo',
    corto: 'Una inmobiliaria pierde consultas entre WhatsApp, el formulario y una planilla.',
    problema: 'Llegan unas 40 consultas a la semana por WhatsApp, el formulario del sitio y Meta. Cada vendedor responde desde su celular y anota en una planilla compartida. Las consultas de la noche esperan hasta el otro día y nadie sabe cuántas terminan en visita.',
    pide: 'El dueño pide un sistema nuevo.',
    base: 10,               // horas a la semana en lo que sobra: la línea base que mide Lupe
    baja: [6.5, 4.5, 3.5],  // a los 30, 60 y 90 días
    camino: ['D', 'B'],
    rebanada: 'un asistente que lee y clasifica cada consulta, a cualquier hora, y un CRM que responde y agenda la visita solo'
  };

  // Cada paso: qué se hace, por qué, qué pasa si te lo saltas, qué pasó en el ejemplo, y sin y con el paso
  const PASOS = {
    recepcion: {
      t: 'Confirmar que vale la pena',
      que: 'Se escucha el problema y se responden tres preguntas: qué duele, cuánto cuesta hoy y quién decide.',
      por: 'Si el problema es chico o no se resuelve con tecnología, conviene saberlo el primer día.',
      salta: 'Se parte a construir sin saber si vale la pena ni quién va a decidir.',
      ej: 'Unas 40 consultas a la semana, una parte se pierde y el dueño decide. Vale la pena mirar.',
      sin: 'Se parte a construir sin saber si vale la pena ni quién decide.',
      con: 'Se sabe qué duele, cuánto cuesta y quién decide: vale la pena mirar.',
      lec: 'Antes de prometer nada, confirmar que vale la pena.'
    },
    diagnostico: {
      t: 'Medir antes de cambiar',
      que: 'Se mira el trabajo real, se cronometra lo que sobra y se anota la línea base.',
      por: 'Lo que se pide no siempre es lo que se necesita. Sin números, se adivina.',
      salta: 'Se construye lo que se pidió y, si el dolor estaba en otro lado, sigue ahí.',
      ej: 'El dueño pide un sistema nuevo. Antes de hacerle caso, Lupe mide dónde se va el tiempo y cuánto.',
      sin: 'Se hace lo que se pidió: un sistema nuevo, meses de trabajo, sin saber si ataca el problema.',
      con: 'Se sabe qué duele y cuánto: 10 horas a la semana, anotadas como línea base.',
      lec: 'Lo que se pide no siempre es lo que se necesita: primero se mide.'
    },
    planos: {
      t: 'Elegir el camino más simple',
      que: 'Se descarta en orden: ¿se puede eliminar? ¿Automatizar lo que existe? ¿Basta con ver los datos? Y al final: ¿hay que construir?',
      por: 'Cada camino cuesta más que el anterior. Se elige el más barato que resuelve el problema.',
      salta: 'Se construye lo más caro por defecto: un sistema nuevo cuando bastaba con automatizar.',
      ej: 'Higiene y automatización: se elimina la ficha que se escribe dos veces y se automatiza la respuesta.',
      sin: 'Un sistema nuevo: unos cuatro meses antes de ver algo funcionando.',
      con: 'Higiene y automatización: la primera parte funcionando en unas tres semanas.',
      lec: 'Eliminar, automatizar, ver y, recién al final, construir.'
    },
    datos: {
      t: 'Limpiar los datos',
      que: 'Se cargan los datos reales y se limpian: duplicados, vacíos, fórmulas rotas y fechas imposibles.',
      por: 'Lo que se construye encima hereda los errores, y una automatización los repite sola.',
      salta: 'El primer día salen mensajes duplicados o a números que no existen, y el equipo deja de confiar.',
      ej: 'La planilla de clientes, final_final_v3.xlsx, tiene duplicados, teléfonos incompletos y una fórmula rota.',
      sin: 'La automatización le escribe dos veces al mismo cliente y nunca al que tiene el teléfono malo.',
      con: 'Cada cliente una vez, con su teléfono bueno: la automatización parte bien desde el primer día.',
      lec: 'Lo que se construye encima hereda los errores: primero, datos limpios.'
    },
    maquinas: {
      t: 'Armar el esqueleto',
      que: 'Se define qué se guarda de cada cliente, quién ve qué y cómo llega cada canal a un solo lugar.',
      por: 'Si cada canal vive en su isla, alguien copia a mano y algo se pierde en el camino.',
      salta: 'Quedan puntas sueltas: consultas que no le llegan a nadie, o datos que ve quien no debería.',
      ej: 'WhatsApp, el formulario y Meta llegan a un solo CRM. Cada vendedor ve sus clientes; la gerencia, todos.',
      sin: 'Tres canales, tres lugares y un vendedor copiando a la planilla.',
      con: 'Un solo lugar: cada consulta llega sola y tiene dueño.',
      lec: 'Un solo lugar, sin puntas sueltas, y cada uno ve lo suyo.'
    },
    construccion: {
      t: 'Construir por rebanadas',
      que: 'Se construye una parte chica que funciona sola y se puede mostrar. Después, la siguiente.',
      por: 'Se ve valor en semanas y no en meses, y lo que no sirve se corrige temprano.',
      salta: 'Todo de una vez: meses sin ver nada, y lo que no sirve se descubre al final.',
      ej: 'Primera rebanada: un asistente lee cada consulta y la clasifica, y el CRM responde y agenda la visita.',
      sin: 'A mano, los clientes de la noche esperan hasta el otro día y algunos se van.',
      con: 'Con la rebanada, cada cliente recibe respuesta al tiro y la visita se agenda sola.',
      lec: 'Una parte chica que funciona sola, y después la siguiente.'
    },
    validacion: {
      t: 'Romperlo antes de entregarlo',
      que: 'Se prueba con uso real: en celular, tablet y escritorio, con cada perfil y en tema claro y oscuro.',
      por: 'Un error que se encuentra aquí se arregla en minutos. En producción, lo encuentra un cliente.',
      salta: 'Los errores aparecen con clientes reales y el equipo deja de confiar en la herramienta.',
      ej: 'Tamandúa revisa cada pantalla: el WhatsApp del asistente, la ficha del CRM, el panel del dueño y la agenda en modo oscuro.',
      sin: 'Cada error lo encuentra un cliente: una urgencia y una disculpa.',
      con: 'Los errores se arreglan antes, en minutos, sin que nadie se entere.',
      lec: 'Si se puede romper, mejor romperlo antes.'
    },
    tubo: {
      t: 'Ponerlo en marcha',
      que: 'Se pone en marcha con cuidado, nunca un viernes, y se le enseña a cada perfil solo lo que usa.',
      por: 'Una herramienta que nadie sabe usar no existe. Se termina cuando nadie tiene que llamar para preguntar.',
      salta: 'Queda instalada, nadie la usa y el equipo vuelve a la planilla de siempre.',
      ej: 'Vendedores, recepción y gerencia aprenden cada uno lo suyo, en sesiones cortas.',
      sin: 'Instalado y sin usar: el equipo vuelve a la planilla.',
      con: 'Cada perfil sabe lo suyo y lo usa desde el primer día.',
      lec: 'Termina cuando el equipo lo usa solo, no cuando se instala.'
    },
    laboratorio: {
      t: 'Medir otra vez',
      que: 'A los 30, 60 y 90 días se vuelve a medir lo mismo que en el diagnóstico, contra la línea base.',
      por: 'Así se sabe si sirvió, con números y no con opiniones. Si no bajó, se dice y se corrige.',
      salta: 'Nadie sabe si sirvió. Queda una sensación y nada que corregir.',
      ej: 'Las 10 horas a la semana de la línea base bajan a 3,5 a los 90 días.',
      sin: 'Se cree que mejoró, pero no hay cómo saberlo.',
      con: 'De 10 a 3,5 horas a la semana, medido contra la misma línea base.',
      lec: 'Se mide contra la línea base. Si no bajó, se dice.'
    },
    estanteria: {
      t: 'Guardar lo que sirve',
      que: 'Al cerrar, se revisa qué piezas le sirven a otros proyectos y se suben a la estantería del núcleo.',
      por: 'El próximo proyecto no parte de cero: arranca con piezas ya probadas.',
      salta: 'Cada proyecto se hace desde cero, cuesta lo mismo y repite los mismos errores.',
      ej: 'El conector de WhatsApp y el motor de reglas suben: ya sirvieron en más de un proyecto.',
      sin: 'Cada proyecto parte de cero.',
      con: 'El próximo arranca con piezas probadas y semanas de ventaja.',
      lec: 'Solo sube lo que ya sirvió dos veces: así nadie parte de cero.'
    }
  };

  // Los cuatro caminos (arquetipos), en el orden en que se descartan
  const CAMINOS = {
    D: { n: 'Higiene', pregunta: '¿Hay pasos que se puedan simplemente eliminar?', caso: 'Servicios Elqui', rubro: 'Mantención en terreno',
      casoT: '7 de 14 pasos existían solo para pasar un dato de un papel a un Word.' },
    B: { n: 'Automatización', pregunta: '¿Se puede automatizar sobre lo que ya existe?', caso: 'Centro Aurora', rubro: 'Clínica dental',
      casoT: 'Pedían cambiar el software. El dolor estaba alrededor del software, no dentro.' },
    A: { n: 'Visibilidad', pregunta: '¿Alcanza con consolidar y ver los datos?', caso: 'Punto Sur', rubro: 'Distribuidora',
      casoT: 'Cuatro productos vendidos bajo costo durante ocho meses, en dos planillas que nadie restó.' },
    C: { n: 'Sistema', pregunta: '¿Hay que construir el registro del proceso?', caso: 'Taller Aguilar', rubro: 'Taller mecánico',
      casoT: 'Pedía facturación. Perdía 8 órdenes al mes en aprobaciones por WhatsApp.' }
  };

  // Cómo descarta The Architect en el ejemplo
  const EVAL = [
    ['D', 'si', 'Sí, primero: la ficha que se escribe dos veces y se imprime para firmar se elimina. Sin tecnología.'],
    ['B', 'si', 'Sí: las consultas ya llegan por canales digitales. Se automatiza la respuesta y la agenda sobre eso.'],
    ['A', 'parcial', 'Después: con todo en un solo lugar, se puede ver cuántas consultas terminan en visita.'],
    ['C', 'no', 'No: el registro ya existe. Un sistema nuevo serían meses sin tocar el dolor real.']
  ];

  // Para empezar en tu empresa: el mismo método, en preguntas
  const EMPEZAR = [
    ['Elige una tarea que se repite', 'Escríbela tal como se hace hoy, paso por paso, con quién la hace.'],
    ['Mídela durante una semana', 'Cuánto tiempo se lleva y cuántas veces se hace. Esa es tu línea base.'],
    ['Busca los pasos que sobran', 'Los que existen solo para pasar un dato de un lado a otro se eliminan primero.'],
    ['Mira dónde vive el registro', 'En papel, en planillas o en un sistema: eso define el camino.'],
    ['Elige una rebanada chica', 'Algo que funcione solo y se pueda probar en semanas, no en meses.']
  ];

  const nombreCamino = c => c.join(' + ') + ' · ' + c.map(k => CAMINOS[k].n).join(' y ');

  return { EQUIPO, FRASES, FASES, EJEMPLO, PASOS, CAMINOS, EVAL, EMPEZAR, nombreCamino };
})();
