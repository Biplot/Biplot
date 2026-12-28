// BiPlot.TV entre temporadas. Desde diciembre de 2026 el canal está grabando su nueva temporada (los videos se rehacen con
// el elenco 2027 y la marca v2): la sala del canal (salas-propias/tv.mjs) y su edificio en la plaza (barrio.mjs) muestran en
// cada pantalla el letrero de «Nueva temporada · Próximamente», y sus textos (datos.js, salas.tv) lo dicen. Cuando salga
// la temporada nueva, TEMPORADA_EN_PAUSA vuelve a false (y salas.tv.salaPropia.enPausa en datos.js): ver «BiPlot.TV entre
// temporadas» en oficina/README.md.
export const TEMPORADA_EN_PAUSA = true;

const NOCHE = '#0B1533', AZUL2 = '#1B2D6E', CIELO = '#9DC3FF', PAPEL = '#F6F8FB', ROJO = '#E23A2E';
const SANS = `font-family="'DM Sans','DejaVu Sans',sans-serif"`, MONO = `font-family="'DM Mono','DejaVu Sans Mono',monospace"`;
const r1 = (n) => Math.round(n * 10) / 10;

// El letrero de una pantalla de w × h (en sus unidades): la noche, el televisor del canal (icono(s) dibuja uno de s × s),
// «NUEVA TEMPORADA» en el cielo y «Próximamente» en papel; arriba a la izquierda, el punto rojo de que se está grabando
export function proximamente(w, h, icono) {
  const s = h * 0.36, fs1 = Math.min(h * 0.075, w * 0.042), fs2 = Math.min(h * 0.17, w * 0.1), d = h * 0.035;
  return `<rect width="${r1(w)}" height="${r1(h)}" fill="${NOCHE}"/>` +
    `<ellipse cx="${r1(w / 2)}" cy="${r1(h * 0.46)}" rx="${r1(w * 0.46)}" ry="${r1(h * 0.5)}" fill="${AZUL2}" opacity=".6"/>` +
    `<g transform="translate(${r1(w / 2 - s / 2)} ${r1(h * 0.08)})">${icono(s)}</g>` +
    `<text x="${r1(w / 2)}" y="${r1(h * 0.6)}" text-anchor="middle" ${MONO} font-weight="500" font-size="${r1(fs1)}" fill="${CIELO}" letter-spacing="${r1(fs1 * 0.28)}">NUEVA TEMPORADA</text>` +
    `<text x="${r1(w / 2)}" y="${r1(h * 0.83)}" text-anchor="middle" ${SANS} font-weight="700" font-size="${r1(fs2)}" fill="${PAPEL}" letter-spacing="${r1(-fs2 * 0.02)}">Próximamente</text>` +
    `<circle cx="${r1(h * 0.08)}" cy="${r1(h * 0.08)}" r="${r1(d)}" fill="${ROJO}"/>`;
}
