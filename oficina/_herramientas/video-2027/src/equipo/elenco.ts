// Generado por preparar.mjs desde oficina/datos.js: no se edita a mano (los textos se cambian en datos.js)
export const ELENCO: Record<string, { nombre: string; rol: string; placa: string; lema: string; frase: string }> = {
  lupe: { "nombre": "Lupe", "rol": "Diagnóstico", "placa": "E1", "lema": "La que encuentra dónde se va el tiempo.", "frase": "Lo que no se mide, no se mejora." },
  architect: { "nombre": "The Architect", "rol": "Estrategia y proyectos", "placa": "E2", "lema": "El que traza el mapa.", "frase": "Primero el plano, después la máquina." },
  engine: { "nombre": "The Engine", "rol": "Ejecución y puesta en marcha", "placa": "E4", "lema": "El que deja todo andando.", "frase": "Deja que eso lo haga el sistema." },
  grilla: { "nombre": "Grillo", "rol": "Diseño", "placa": "E5", "lema": "El que lo hace fácil de usar.", "frase": "Si no se entiende, lo dibujo de nuevo." },
  bucle: { "nombre": "Bucle", "rol": "Datos y desarrollo", "placa": "E3", "lema": "El que construye paso a paso.", "frase": "Vamos de a poco, pero que funcione." },
  tamandua: { "nombre": "Tamandúa", "rol": "Validación", "placa": "E6", "lema": "La que encuentra el error antes que tú.", "frase": "Si se puede romper, lo rompo yo antes." },
  aby: { "nombre": "Aby", "rol": "La corresponsal", "placa": "PRENSA", "lema": "La que te cuenta lo que pasa adentro.", "frase": "Tres, dos, uno… estamos al aire." },
  atlas: { "nombre": "Atlas", "rol": "El bibliotecario", "placa": "360°", "lema": "El que mira el negocio completo.", "frase": "Sube al balcón: desde aquí se ve todo." },
  plotty: { "nombre": "Plotty", "rol": "Recepción", "placa": "E0", "lema": "El primero que te escucha.", "frase": "¿Qué te está quitando tiempo?" },
};

// Las fases del motor: placa, nombre y quién la lleva
export const FASES: [string, string, string][] = [
  ["E0", "Calificación", "plotty"],
  ["E1", "Diagnóstico", "lupe"],
  ["E2", "Camino", "architect"],
  ["E3", "Datos", "bucle"],
  ["E4", "Modelo y permisos", "engine"],
  ["E5", "Construcción", "grilla"],
  ["E6", "Validación", "tamandua"],
  ["E7", "Puesta en marcha", "engine"],
  ["E8", "Medición", "lupe"],
  ["E9", "Cosecha", "atlas"],
];
