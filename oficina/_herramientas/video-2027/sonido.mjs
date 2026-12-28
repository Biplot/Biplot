// El sonido del reel del equipo: música tranquila y pocos efectos, sin voces, sintetizados aquí desde el mismo guion que
// la imagen (src/equipo/guion.ts). Toma el filtro, la sala y la medición de ../teaser/musica.mjs, con instrumentos
// propios más suaves (un piano eléctrico, un bajo redondo y una batería lo-fi) y una mezcla sin saturar.
//   0–6    sólo piano y colchón (la menor, fa); campanitas cuando la planilla se ordena
//   6–21   entra la batería, baja; el bajo y una melodía sencilla (do, sol, la menor, fa, sol)
//   21–30  se va la batería: el acorde de do, la melodía que cierra y Plotty
// componerReel(G) → { sr, L, R } (Float32Array): -14 LUFS (lo que piden las redes) y picos reales bajo -1,5 dBTP.
import { SR, TAU, hz, nota, azar, muestras, Filtro, colchon, soplido, campana, brillos, hihat, tin, tic, blup, sala, sonoridad, limitar } from '../teaser/musica.mjs';

const SONORIDAD = -14, TECHO = Math.pow(10, -1.5 / 20);

/* ───────── Los instrumentos ───────── */

// Piano eléctrico: FM suave (el brillo del golpe se apaga rápido) con la campanita del diapasón
function piano(m, d, fuerza = 1) {
  const n = muestras(d + 0.4), b = new Float32Array(n), f = hz(m);
  for (let i = 0; i < n; i++) {
    const t = i / SR, indice = 1.3 * fuerza * Math.exp(-t * 5) + 0.2;
    const s = Math.sin(TAU * f * t + indice * Math.sin(TAU * f * t)) * 0.8 + Math.sin(TAU * f * 7.1 * t) * 0.07 * fuerza * Math.exp(-t * 35);
    b[i] = s * Math.exp(-t * 1.3) * Math.min(1, t / 0.004) * (t < d ? 1 : Math.max(0, 1 - (t - d) / 0.4)) * fuerza;
  }
  return b;
}
// Bajo redondo: un seno con armónicos, para que se oiga también en el parlante de un teléfono
function grave(m, d) {
  const n = muestras(d), b = new Float32Array(n), f = hz(m);
  for (let i = 0; i < n; i++) { const t = i / SR, p = TAU * f * t; b[i] = Math.tanh((Math.sin(p) + 0.32 * Math.sin(2 * p) + 0.1 * Math.sin(3 * p)) * 1.1) * (0.7 + 0.3 * Math.exp(-t * 3)) * Math.min(1, t / 0.012, (d - t) / 0.08); }
  return b;
}
// Bombo suave, sin el clic del ataque
function bomboSuave() {
  const n = muestras(0.45), b = new Float32Array(n); let fase = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; fase += TAU * (48 + 70 * Math.exp(-t * 32)) / SR; b[i] = Math.sin(fase) * Math.exp(-t * 7) * Math.min(1, t / 0.002); }
  return b;
}
// El aro de la caja, apagado (lo-fi)
function aro() {
  const n = muestras(0.25), b = new Float32Array(n), r = azar(61), bp = new Filtro('bp').poner(1800, 1.1), lp = new Filtro('lp').poner(4500, 0.7);
  for (let i = 0; i < n; i++) { const t = i / SR; b[i] = lp.paso(bp.paso(r() * 2 - 1) * Math.exp(-t * 28) * 1.6 + Math.sin(TAU * 240 * t) * Math.exp(-t * 30) * 0.5); }
  return b;
}

/* ───────── La música ───────── */

// Un acorde por compás: el voicing del piano (y del colchón) y la raíz del bajo
const ACORDES = {
  Am9: { notas: ['A3', 'C4', 'E4', 'G4', 'B4'], raiz: 'A1' },
  Fmaj7: { notas: ['F3', 'C4', 'E4', 'G4', 'A4'], raiz: 'F1' },
  Cmaj9: { notas: ['C4', 'E4', 'G4', 'B4', 'D5'], raiz: 'C2' },
  G6: { notas: ['G3', 'B3', 'D4', 'E4', 'A4'], raiz: 'G1' },
};
const COMPASES = ['Am9', 'Fmaj7', 'Cmaj9', 'G6', 'Am9', 'Fmaj7', 'G6', 'Cmaj9', 'Fmaj7', 'Cmaj9'];
// La melodía, por compás: [pulso, nota, pulsos que dura]
const MELODIA = {
  2: [[0, 'E5', 1.5], [1.5, 'D5', 1], [2.5, 'C5', 1.5]],
  3: [[0, 'D5', 1], [1, 'B4', 1], [2, 'G4', 2]],
  4: [[0, 'C5', 1.5], [1.5, 'E5', 1], [2.5, 'A5', 1.5]],
  5: [[0, 'G5', 1], [1, 'E5', 1], [2, 'C5', 2]],
  6: [[0, 'D5', 1.5], [1.5, 'B4', 1], [2.5, 'D5', 1.5]],
  7: [[0, 'E5', 3], [3, 'G5', 1]],
  8: [[0, 'A5', 1.5], [1.5, 'G5', 1], [2.5, 'E5', 1.5]],
  9: [[0, 'G5', 1], [1, 'E5', 1], [2, 'C5', 4]],
};

export function componerReel(G) {
  const total = G.total, n = muestras(total + 1), P = G.PULSO, CO = G.COMPAS;
  const M = { L: new Float32Array(n), R: new Float32Array(n) }, S = { L: new Float32Array(n), R: new Float32Array(n) };
  // Suma un sonido (mono o estéreo) en t, con volumen, paneo y envío a la sala
  function poner(buf, t, g = 1, pan = 0, envio = 0) {
    const i0 = Math.round(t * SR); if (i0 >= n) return;
    const est = buf.L !== undefined, len = est ? buf.L.length : buf.length;
    const gl = g * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4), gr = g * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = Math.max(0, -i0); i < len && i0 + i < n; i++) {
      const l = (est ? buf.L[i] : buf[i]) * gl, r = (est ? buf.R[i] : buf[i]) * gr;
      M.L[i0 + i] += l; M.R[i0 + i] += r;
      if (envio) { S.L[i0 + i] += l * envio; S.R[i0 + i] += r * envio; }
    }
  }
  const r = azar(71), BOMBO = bomboSuave(), ARO = aro(), HAT = hihat(false);
  const conBateria = (k) => k >= 2 && k <= 6;                     // de la oficina hasta el final del equipo

  COMPASES.forEach((nombre, k) => {
    const t0 = k * CO, a = ACORDES[nombre], notas = a.notas.map(nota);
    // Colchón de fondo, largo y oscuro
    poner(colchon(notas.slice(0, 4), { dur: CO + 0.8, ataque: 0.9, suelta: 1, corte: 750, semilla: 200 + k }), t0, 0.09, 0, 0.35);
    // El piano: el acorde arpegiado al empezar el compás y dos toques más suaves
    notas.forEach((m, j) => poner(piano(m, 2.2, 0.8), t0 + j * 0.025, 0.085, (j - 2) * 0.15, 0.3));
    notas.slice(1).forEach((m, j) => poner(piano(m, 0.5, 0.5), t0 + 1.5 * P + j * 0.015, 0.05, (j - 1.5) * 0.15, 0.3));
    notas.slice(2).forEach((m, j) => poner(piano(m, 0.9, 0.55), t0 + 2.5 * P + j * 0.015, 0.05, (j - 1) * 0.15, 0.3));
    // El bajo: en el problema, una nota larga; desde la oficina, la raíz en el uno y una de paso antes del compás siguiente
    const raiz = nota(a.raiz);
    if (k < 2) poner(grave(raiz, CO * 0.97), t0, 0.14);
    else {
      poner(grave(raiz, 2.4 * P), t0, 0.16);
      if (k < 9) poner(grave(raiz + 7, 1.4 * P), t0 + 2.5 * P, 0.1);
    }
    // La melodía, con su eco
    for (const [pulso, nt, dura] of MELODIA[k] || []) {
      const b = piano(nota(nt), dura * P * 0.95, 0.9), t = t0 + pulso * P;
      poner(b, t, 0.1, 0.1, 0.4); poner(b, t + 0.75 * P, 0.03, -0.4, 0.5);
    }
    // La batería: bombo en el uno y en el «y» del tres, aro en el dos y el cuatro, platillos en corcheas con swing
    if (conBateria(k)) {
      const suave = k === 2 ? 0.6 : 1;
      poner(BOMBO, t0, 0.34 * suave); poner(BOMBO, t0 + 2.5 * P, 0.24 * suave);
      if (k > 2) { poner(ARO, t0 + P, 0.13, 0.05, 0.2); poner(ARO, t0 + 3 * P, 0.13, 0.05, 0.2); }
      for (let e = 0; e < 8; e++) poner(HAT, t0 + e * P / 2 + (e % 2 ? 0.055 : 0), (e % 2 ? 0.028 : 0.042) * suave * (0.9 + r() * 0.2), 0.35);
    }
  });

  /* ───── Los efectos, pocos y suaves ───── */
  G.marcas.forEach((t, k) => { poner(tic(), t, 0.1, (k - 1.5) * 0.2, 0.1); poner(tin(440), t, 0.035, 0, 0.2); });
  [nota('F5'), nota('A5'), nota('C6'), nota('E6')].forEach((m, k) => poner(campana(hz(m), { dur: 1.6 }), G.arreglos[k], 0.055, (k - 1.5) * 0.25, 0.5));
  poner(soplido(0.4, { semilla: 72 }), G.resaltar - 0.05, 0.09, 0.2, 0.2);
  [[G.oficina, false], [G.equipo, true], [G.cierre, false]].forEach(([t, izq], k) => poner(soplido(1.1, { semilla: 73 + k, izq }), t - 0.7, 0.13, 0, 0.3));
  poner(brillos([nota('C6'), nota('E6'), nota('G6'), nota('B6'), nota('D7')], 0.09), G.techo, 0.09, 0, 0.5);
  // El equipo llega de a uno: una nota cada uno, subiendo
  ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'].forEach((nt, k) => poner(piano(nota(nt), 0.5, 0.5), G.llegan + k * G.paso, 0.045, (k / 3.5 - 1) * 0.5, 0.4));
  poner(campana(hz(nota('C6')), { dur: 2.4 }), G.logo, 0.06, 0, 0.5);
  poner(tin(1500), G.boton, 0.04, 0, 0.3);
  poner(blup(), G.plotty + 0.15, 0.1, 0, 0.3);
  poner(campana(hz(nota('G6')), { dur: 1.8 }), G.pregunta, 0.045, 0.2, 0.5);

  return mezclar(M, S, n, total);
}

// La mezcla: la música y su sala, un filtro bajo los 30 Hz y sobre los 15 kHz, -14 LUFS con un limitador de picos
// reales, y un fundido al final
function mezclar(M, S, n, total) {
  const rev = sala(S.L, S.R, { tam: 0.85, amort: 0.4 });
  const hp = [new Filtro('hp').poner(30, 0.7), new Filtro('hp').poner(30, 0.7)], lp = [new Filtro('lp').poner(15000, 0.7), new Filtro('lp').poner(15000, 0.7)];
  const fin = muestras(total), L0 = new Float32Array(n), R0 = new Float32Array(n), L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L0[i] = lp[0].paso(hp[0].paso(M.L[i] + rev.L[i] * 1.6)); R0[i] = lp[1].paso(hp[1].paso(M.R[i] + rev.R[i] * 1.6)); }
  let ganancia = 1;
  for (let vuelta = 0; vuelta < 5; vuelta++) {
    for (let i = 0; i < n; i++) { L[i] = L0[i] * ganancia; R[i] = R0[i] * ganancia; }
    limitar(L, R, TECHO);
    const falta = SONORIDAD - sonoridad(L.subarray(0, fin), R.subarray(0, fin));
    if (Math.abs(falta) < 0.05) break;
    ganancia *= Math.pow(10, falta / 20);
  }
  const fu = muestras(0.8);
  for (let i = fin - fu; i < fin; i++) { const k = (fin - i) / fu; L[i] *= k; R[i] *= k; }
  return { sr: SR, L: L.subarray(0, fin), R: R.subarray(0, fin) };
}
