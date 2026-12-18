// La marca de Rumbo, tal como la trae la app (repo Biplot/rumbo): su tema Norte (css/styles.css) y su logo (assets/logo.svg).
// Norte es tinta índigo con una aguja ámbar, la de «lo que sigue»; de día, la luz de la mañana, y de noche, el lavanda de su
// cielo. Títulos en Bricolage Grotesque y texto en Figtree. La usan su fachada, su local abierto y su sala.
export const NORTE = {
  // La tinta y la noche
  tinta: '#161A2E', noche: '#0C0F1E', superficie: '#141932', panel: '#1C2242', junta: '#252C52', juntaFuerte: '#39416A',
  // El índigo de lo hecho, el lavanda de la noche y la aguja ámbar (con su versión de noche y la de texto)
  indigo: '#3949C9', indigo2: '#2E3BA8', indigo3: '#25308C', indigoSuave: '#E3E6F8', lavanda: '#8D9BFF', lavanda2: '#7482E6',
  ambar: '#F4AE3D', ambar2: '#D9912A', ambarNoche: '#FFBE55', ambarTexto: '#9A5800', ambarClaro: '#FFC970',
  // La luz de la mañana: fondos, superficies, líneas y textos de día
  niebla: '#F5F6F4', fondo: '#F5F6FA', blanco: '#FFFFFF', sup2: '#EEF0F6', sup3: '#E6E9F2', linea: '#E1E4EE', lineaFuerte: '#CBD0DF',
  suave: '#3E4461', apagado: '#5A6183',
  // Los textos de noche
  textoNoche: '#EEF0F8', suaveNoche: '#C3C8DE', apagadoNoche: '#9AA1C0'
};
export const LETRA_NORTE = {
  titulo: `'Bricolage Grotesque','DM Sans','DejaVu Sans',sans-serif`,
  texto: `'Figtree','DM Sans','DejaVu Sans',sans-serif`
};
// El logo, en un cuadrado de s × s: el bocado ámbar con la flecha sobre tinta índigo y el punto lavanda.
// id: el de su máscara (el bocado), que no se repite entre usos
export const LOGO_RUMBO = (s, id) => `<g transform="scale(${(s / 100).toFixed(3)})"><defs><mask id="${id}"><rect width="100" height="100" fill="#fff"/>` +
  `<circle cx="72" cy="31" r="13" fill="#000"/><circle cx="59" cy="21" r="8.5" fill="#000"/><circle cx="82" cy="45" r="8.5" fill="#000"/></mask></defs>` +
  `<rect width="100" height="100" rx="23" fill="${NORTE.tinta}"/><circle cx="48" cy="54" r="32" fill="${NORTE.ambar}" mask="url(#${id})"/>` +
  `<path d="M32 72L54 50" stroke="${NORTE.tinta}" stroke-width="7.5" stroke-linecap="round"/><path d="M41 48H55V62" fill="none" stroke="${NORTE.tinta}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<circle cx="73" cy="30" r="5.5" fill="${NORTE.lavanda}"/></g>`;
