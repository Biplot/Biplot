// «Son las once»: el guion del video en dibujos animados, en segundos del video.
// Los cortes caen en las pausas de la voz (public/dibujos/voz.mp3, que entra en VOZ_ENTRA): si se cambia la voz,
// se vuelven a medir las pausas (ffmpeg -af silencedetect) y se mueven aquí.

export const FPS = 30;
export const TOTAL = 32; // segundos
export const VOZ_ENTRA = 0.4; // la voz empieza un poco después del primer cuadro
export const VOZ_TERMINA = 30.4;
export const FUNDE = 0.5; // el fundido entre escenas
export const CIERRE = 28.6; // el logo y biplot.cl, mientras la voz dice «biplot punto ce ele»

// Cada escena: su imagen (public/dibujos/escena-N.webp), el subtítulo, el movimiento de cámara y lo que se mueve
// dentro del dibujo. La cámara va de «desde» a «hasta»: [x, y] del punto hacia donde se acerca (0 a 1) y el zoom.
export type Camara = { foco: [number, number]; desde: number; hasta: number };
export type Detalle = 'lampara' | 'mensajes' | 'polvo' | 'letrero' | 'lampara-plano' | 'circulo' | 'chispas' | 'formulario' | 'sol' | 'puerta';

export const ESCENAS: { n: number; desde: number; hasta: number; subtitulo: string; camara: Camara; detalle: Detalle }[] = [
  { n: 1, desde: 0, hasta: 3.8, subtitulo: 'Son las once', camara: { foco: [0.6, 0.42], desde: 1.0, hasta: 1.08 }, detalle: 'lampara' },
  { n: 2, desde: 3.8, hasta: 6.35, subtitulo: 'A mano', camara: { foco: [0.3, 0.5], desde: 1.02, hasta: 1.1 }, detalle: 'mensajes' },
  { n: 3, desde: 6.35, hasta: 9.57, subtitulo: 'Un café sin torta', camara: { foco: [0.42, 0.5], desde: 1.0, hasta: 1.08 }, detalle: 'polvo' },
  { n: 4, desde: 9.57, hasta: 12.26, subtitulo: 'Marta cruza', camara: { foco: [0.66, 0.42], desde: 1.0, hasta: 1.12 }, detalle: 'letrero' },
  { n: 5, desde: 12.26, hasta: 15.9, subtitulo: 'Primero el plano', camara: { foco: [0.66, 0.35], desde: 1.0, hasta: 1.08 }, detalle: 'lampara-plano' },
  { n: 6, desde: 15.9, hasta: 18.46, subtitulo: 'Ahí se pierden', camara: { foco: [0.48, 0.46], desde: 1.0, hasta: 1.12 }, detalle: 'circulo' },
  { n: 7, desde: 18.46, hasta: 21.53, subtitulo: 'Lo hace el sistema', camara: { foco: [0.55, 0.4], desde: 1.08, hasta: 1.0 }, detalle: 'chispas' },
  { n: 8, desde: 21.53, hasta: 24.35, subtitulo: 'Llegan solos', camara: { foco: [0.45, 0.52], desde: 1.0, hasta: 1.08 }, detalle: 'formulario' },
  { n: 9, desde: 24.35, hasta: 26.79, subtitulo: 'Cierra a las seis', camara: { foco: [0.6, 0.45], desde: 1.1, hasta: 1.0 }, detalle: 'sol' },
  { n: 10, desde: 26.79, hasta: CIERRE, subtitulo: '¿Qué te quita tiempo?', camara: { foco: [0.5, 0.5], desde: 1.0, hasta: 1.06 }, detalle: 'puerta' },
];
