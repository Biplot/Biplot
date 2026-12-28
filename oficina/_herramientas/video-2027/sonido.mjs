// El sonido del reel del equipo: música y efectos, sin voces, sintetizados aquí desde el mismo guion que la imagen
// (src/equipo/guion.ts). Usa los instrumentos de ../teaser/musica.mjs, pero con otra música y una mezcla más limpia
// (sin saturar): pop electrónico en la menor a 120 pulsos por minuto, la–fa–do–sol, un acorde por integrante.
//   gancho   un golpe por problema, sus efectos (las celdas, los avisos, los vistos) y una subida hasta «ordenarlo»
//   oficina  el golpe de BiPlot HQ y los destellos del techo que se abre
//   equipo   bombo a negras, palmas, bajo y arpegio que crecen integrante a integrante; un barrido y un golpe por corte
//   elenco   el acorde mayor con coro, y el redoble hasta el blanco
//   cierre   el golpe final, un acorde largo, campanas, Plotty que sube y su globo que se escribe
// componerReel(G) → { completo, efectos }: cada uno { sr, L, R } (Float32Array), con picos reales bajo -1,5 dBTP; el
// completo a -14 LUFS (lo que piden las redes) y los efectos solos a -18.
import {
  SR, hz, nota, azar, muestras, Filtro, golpe, braam, colchon, subida, soplido, platillo, campana, bombo, caja, palmas, hihat,
  tambor, bajo, punteo, brillos, tin, tic, blup, sala, sonoridad, limitar,
} from '../teaser/musica.mjs';

const SONORIDAD = -14, TECHO = Math.pow(10, -1.5 / 20);

export function componerReel(G) {
  const total = G.total, n = muestras(total + 1);
  const bus = () => ({ L: new Float32Array(n), R: new Float32Array(n) });
  const M = bus(), F = bus(), SM = bus(), SF = bus();            // música, efectos y sus envíos a la sala
  const P = G.PULSO, C = G.COMPAS;
  // Suma un sonido (mono o estéreo) en t, con volumen, paneo y envío a la sala, en la música o en los efectos
  function poner(buf, t, g = 1, pan = 0, envio = 0, dest = M) {
    const i0 = Math.round(t * SR); if (i0 >= n) return;
    const S = dest === M ? SM : SF, est = buf.L !== undefined;
    const gl = g * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4), gr = g * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4);
    const len = est ? buf.L.length : buf.length;
    for (let i = Math.max(0, -i0); i < len && i0 + i < n; i++) {
      const l = (est ? buf.L[i] : buf[i]) * gl, r = (est ? buf.R[i] : buf[i]) * gr;
      dest.L[i0 + i] += l; dest.R[i0 + i] += r;
      if (envio) { S.L[i0 + i] += l * envio; S.R[i0 + i] += r * envio; }
    }
  }
  const efecto = (buf, t, g, pan = 0, envio = 0.15) => poner(buf, t, g, pan, envio, F);
  const K = bombo(), CLP = palmas(), SN = caja(), HC = hihat(false), HO = hihat(true), CR = platillo(2.4), CRc = platillo(0.9, { decae: 5, semilla: 14 });
  const golpeCorto = (s) => golpe({ dur: 0.7, semilla: s, caida: 45, decae: 6, fondo: 48 });
  const barrido = (s, izq) => soplido(0.32, { semilla: s, izq });

  // La armonía: la menor, fa, do y sol (vi–IV–I–V de do), un acorde por compás
  const PROG = [['A', 'C', 'E'], ['F', 'A', 'C'], ['C', 'E', 'G'], ['G', 'B', 'D']];
  const RAIZ = { A: 'A1', F: 'F1', C: 'C2', G: 'G1' };
  const tonos = (a, oct) => a.map((x, j) => nota(x + (oct + (j && nota(x + '4') < nota(a[0] + '4') ? 1 : 0))));
  const ARP = [0, 1, 2, 3, 2, 1, 0, 2, 3, 4, 3, 2, 1, 2, 3, 5];

  /* ───── El gancho (0–4 s) ───── */
  poner(colchon(tonos(PROG[0], 3), { dur: G.oficina + 0.1, ataque: 0.05, suelta: 0.2, corte: 650, semilla: 101 }), 0, 0.16, 0, 0.2);
  for (let k = 0; k < 8 * 4; k++) { const tk = k * P / 2; if (tk >= G.oficina - 0.05) break; poner(bajo(nota('A1'), P / 2 * 0.9), tk, 0.16 + 0.05 * (tk / G.oficina), 0, 0); }
  G.intro.forEach((c, i) => {
    poner(K, c.t, 0.85); poner(golpeCorto(30 + i), c.t, i === 0 ? 0.5 : 0.35, 0, 0.1);
    if (i) efecto(barrido(40 + i, i % 2 === 0), c.t - 0.22, 0.45, 0, 0.1);
    poner(K, c.t + P, 0.55);
  });
  for (let k = 0; k < 16; k++) { const tk = 2 + k * P / 4; poner(k % 4 === 2 ? HO : HC, tk, 0.07 + k * 0.006, 0.25); }
  // Lo de cada tarjeta: las celdas malas y el error, los avisos de chat, los vistos y el resaltador
  [0.25, 0.35, 0.45, 0.55].forEach((t, k) => efecto(tic(), t, 0.3, (k - 1.5) * 0.2));
  efecto(tin(420), 0.66, 0.22); efecto(tin(330), 0.76, 0.22);
  for (let i = 0; i < 8; i++) efecto(tin(1450 + (i % 4) * 210), 1.04 + i * 0.07, 0.13, i % 3 === 1 ? 0.45 : -0.35, 0.2);
  for (let j = 0; j < 6; j++) efecto(tic(), 2.12 + j * 0.09, 0.28, 0);
  efecto(soplido(0.25, { semilla: 47 }), G.intro[3].resaltar - 0.03, 0.3, 0.2);
  poner(subida(1, { desde: 400, hasta: 9000, semilla: 48 }), 3, 0.4, 0, 0.2);

  /* ───── La oficina (4–6 s) ───── */
  poner(golpe({ dur: 2.4, semilla: 51, caida: 85, decae: 1.6 }), G.oficina, 0.75, 0, 0.3);
  poner(CR, G.oficina, 0.3, 0, 0.3); poner(K, G.oficina, 0.9);
  poner(braam(tonos(PROG[0], 2), { dur: 2, semilla: 52, abre: 2200, suelta: 0.8 }), G.oficina, 0.28, 0, 0.3);
  poner(colchon(tonos(PROG[1], 3).concat([nota('F4')]), { dur: 2.1, ataque: 0.6, suelta: 0.4, corte: 1400, semilla: 53 }), G.oficina, 0.18, 0, 0.4);
  efecto(brillos([nota('E6'), nota('G6'), nota('A6'), nota('C7'), nota('E7')], 0.06), G.techo, 0.28, 0, 0.5);
  efecto(barrido(54, false), G.techo - 0.2, 0.35);
  poner(K, G.techo, 0.7); poner(CRc, G.techo, 0.18, 0.2, 0.2);
  for (let k = 0; k < 4; k++) poner(tambor(110 + k * 14), G.equipo - P / 4 * (4 - k), 0.25 + k * 0.06, (k - 1.5) * 0.3, 0.2);
  efecto(barrido(55, true), G.equipo - 0.3, 0.4);

  /* ───── El equipo (6–24 s): un acorde por integrante ───── */
  G.EQUIPO.forEach((p, s) => {
    const t0 = p.t, nivel = s < 2 ? 1 : s < 6 ? 2 : 3, ult = s === G.EQUIPO.length - 1, acorde = PROG[s % 4];
    // El corte: el barrido que lo anuncia, el golpe con el nombre y un platillo corto cada dos
    if (s) efecto(barrido(60 + s, s % 2 === 1), t0 - 0.28, 0.42);
    efecto(golpeCorto(70 + s), t0 + 0.03, 0.3, 0, 0.1);
    efecto(tin(1760), t0 + 0.24, 0.07, 0.3, 0.3);                  // el lema que aparece
    if (s % 2 === 0) poner(CRc, t0, 0.16, -0.2, 0.2);
    // Colchón y bajo
    poner(colchon(tonos(acorde, 3), { dur: G.DURA + 0.15, ataque: 0.25, suelta: 0.3, corte: 900 + nivel * 350, semilla: 80 + s }), t0, 0.12 + nivel * 0.02, 0, 0.3);
    const raiz = nota(RAIZ[acorde[0]]);
    for (let k = 0; k < 8; k++) {
      const tk = t0 + k * P / 2; if (ult && tk >= t0 + C / 2) break;
      if (nivel === 1 && k % 2) continue;
      poner(bajo(raiz + (k === 7 ? 12 : 0), P / 2 * 0.9), tk, 0.28 * (k % 2 ? 0.8 : 1));
    }
    // Arpegio en semicorcheas, con eco
    const arp = tonos(acorde, 4).concat(tonos(acorde, 5));
    for (let k = 0; k < 16; k++) {
      const tk = t0 + k * P / 4; if (ult && tk >= t0 + C / 2) break;
      if (nivel === 1 && k % 2) continue;
      const b = punteo(arp[ARP[k]], P / 4 * 0.95, 0.5 + nivel * 0.2), g = (0.07 + nivel * 0.02) * (k % 4 === 0 ? 1.15 : 1);
      poner(b, tk, g, -0.2, 0.25); poner(b, tk + P * 0.75, g * 0.3, 0.4, 0.3);
    }
    // Batería
    for (let k = 0; k < 4; k++) {
      const tk = t0 + k * P; if (ult && k >= 2) break;
      if (nivel >= 2 || k % 2 === 0) poner(K, tk, 0.8);
      if (k % 2 === 1) poner(nivel >= 3 ? SN : CLP, tk, nivel === 1 ? 0.25 : 0.36, 0, 0.15);
      if (k % 2 === 1 && nivel >= 2) poner(CLP, tk, 0.2, 0.1, 0.15);
      const sub = nivel >= 3 ? 4 : 2;
      for (let h = 0; h < sub; h++) poner(h === sub / 2 && nivel >= 2 ? HO : HC, tk + h * P / sub, (h % 2 ? 0.08 : 0.12) * (nivel === 1 ? 0.7 : 1), 0.3);
    }
    // El último sube hasta todos juntos: redoble y subida
    if (ult) {
      const t1 = t0 + C / 2;
      for (let k = 0; k < 12; k++) { const tk = t1 + (k < 4 ? k * P / 2 : P * 2 + (k - 4) * P / 8); if (tk >= t0 + C) break; poner(SN, tk, 0.18 + k * 0.025, 0, 0.15); }
      poner(subida(C / 2, { semilla: 90, hasta: 9000 }), t1, 0.55, 0, 0.25);
      poner(colchon(tonos(PROG[3], 3), { dur: C / 2, ataque: 0.6, suelta: 0.05, corte: 1300 }), t1, 0.18, 0, 0.3);
    }
  });

  /* ───── Todos juntos (24–26 s) ───── */
  const te = G.elenco;
  poner(golpe({ dur: 2, semilla: 120, caida: 90 }), te, 0.7, 0, 0.3); poner(CR, te, 0.3, 0, 0.3);
  poner(colchon(tonos(PROG[2], 3).concat([nota('C5')]), { dur: C + 0.1, ataque: 0.15, suelta: 0.1, coro: true, semilla: 121 }), te, 0.3, 0, 0.45);
  for (let k = 0; k < 3; k++) { poner(K, te + k * P, 0.8); for (let h = 0; h < 4; h++) poner(HC, te + k * P + h * P / 4, h % 2 ? 0.07 : 0.11, 0.3); }
  for (let k = 0; k < 3; k++) poner(bajo(nota('C2') + (k === 2 ? 12 : 0), P * 0.9), te + k * P, 0.28);
  G.EQUIPO.forEach((_, k) => efecto(tin(1300 + (k % 5) * 160), te + k * 0.05 + 0.04, 0.06, (k / 4 - 1) * 0.6, 0.25));
  for (let k = 0; k < 12; k++) poner(SN, te + 1.5 + k * 0.5 / 12, 0.1 + k * 0.02, 0, 0.15);
  poner(subida(0.9, { semilla: 122, hasta: 11000 }), te + 1.1, 0.45, 0, 0.3);

  /* ───── El cierre (26–30 s) ───── */
  const tc = G.cierre;
  poner(golpe({ dur: 3.5, semilla: 130, caida: 95, decae: 1 }), tc, 0.85, 0, 0.35); poner(CR, tc, 0.38, 0, 0.4); poner(K, tc, 0.9);
  poner(braam([nota('C1'), nota('C2'), nota('G2'), nota('C3'), nota('E3')], { dur: 4, semilla: 131, abre: 2600, cierra: 1.2, suelta: 2.5 }), tc, 0.45, 0, 0.45);
  poner(colchon([nota('C3'), nota('G3'), nota('E4'), nota('D5'), nota('G4')], { dur: total - tc + 0.6, ataque: 0.8, suelta: 1.6, corte: 1700, semilla: 132 }), tc + 0.2, 0.26, 0, 0.5);
  efecto(campana(hz(nota('G5'))), tc + 0.35, 0.12, -0.2, 0.5);
  efecto(campana(hz(nota('C6'))), tc + 0.75, 0.13, 0.2, 0.5);
  efecto(tin(1600), tc + 1.0, 0.12, 0, 0.3);                       // el botón
  // Un pulso suave hasta el final, para que el cierre no se apague
  for (let k = 0; k < 7; k++) {
    const tk = tc + C / 2 + k * P; if (tk > total - 0.4) break;
    poner(K, tk, 0.45); for (let h = 0; h < 2; h++) poner(h ? HO : HC, tk + h * P / 2, h ? 0.05 : 0.07, 0.3);
    poner(bajo(nota('C2'), P * 0.9), tk, 0.14);
  }
  efecto(barrido(133, false), G.plotty - 0.15, 0.3);
  efecto(blup(), G.plotty + 0.1, 0.3, 0, 0.3);                     // Plotty sube
  efecto(tin(2100), G.pregunta, 0.12, 0.1, 0.3);                   // su globo
  const letras = G.preguntaLinea.length, dura = letras / G.preguntaLetras, t0 = G.pregunta + 0.1, r = azar(134);
  for (let k = 0; k < letras; k += 2) efecto(tic(), t0 + k / G.preguntaLetras + r() * 0.01, 0.07 + r() * 0.03, (r() - 0.5) * 0.3, 0.05);
  efecto(campana(hz(nota('C7')), { dur: 1.4 }), t0 + dura + 0.15, 0.08, 0.2, 0.5);

  // Sólo los efectos va más bajo, para que la música que se le ponga encima en la app quede adelante
  return { completo: mezclar([M, F], [SM, SF], n, total, SONORIDAD), efectos: mezclar([F], [SF], n, total, -18) };
}

// La mezcla: los buses y su sala, un filtro bajo los 30 Hz, -14 LUFS (lo que piden las redes) con un limitador de picos
// reales, y un fundido corto al final
function mezclar(buses, envios, n, total, objetivo) {
  const suma = (lista) => { const L = new Float32Array(n), R = new Float32Array(n); for (const b of lista) for (let i = 0; i < n; i++) { L[i] += b.L[i]; R[i] += b.R[i]; } return { L, R }; };
  const A = suma(buses), S = suma(envios), rev = sala(S.L, S.R, { tam: 0.82, amort: 0.35 });
  const hp = [new Filtro('hp').poner(30, 0.7), new Filtro('hp').poner(30, 0.7)], lp = [new Filtro('lp').poner(16500, 0.7), new Filtro('lp').poner(16500, 0.7)];
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = lp[0].paso(hp[0].paso(A.L[i] + rev.L[i] * 1.8)); R[i] = lp[1].paso(hp[1].paso(A.R[i] + rev.R[i] * 1.8)); }
  const fin = muestras(total), L0 = Float32Array.from(L), R0 = Float32Array.from(R);
  let ganancia = 1;
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const falta = objetivo - sonoridad(L.subarray(0, fin), R.subarray(0, fin));
    if (vuelta > 0 && Math.abs(falta) < 0.05) break;
    ganancia *= Math.pow(10, falta / 20);
    for (let i = 0; i < n; i++) { L[i] = L0[i] * ganancia; R[i] = R0[i] * ganancia; }
    limitar(L, R, TECHO);
  }
  const fu = muestras(0.35);
  for (let i = fin - fu; i < fin; i++) { const k = (fin - i) / fu; L[i] *= k; R[i] *= k; }
  return { sr: SR, L: L.subarray(0, fin), R: R.subarray(0, fin) };
}
