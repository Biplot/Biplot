/* Nu Home 360 · Del plano a la casa (Bucle). Un juego de una empresa, no de un paso: se juega suelto desde su máquina en
   BiPlot.Play (play/#juego=nuhome) y en biplot.cl/play/nuhome. Llegan los planos de las familias y la fábrica manda los
   módulos por una cinta: se toma un módulo y se le toca su lugar en el radier, y la grúa lo baja. Dos vueltas: con el
   plano por WhatsApp (una foto girada, módulos sin orden y la familia que cambia de idea con la casa armada) y con Nu Home
   360 (el plano del cotizador en la misma vista del terreno, la fábrica en orden y el cambio antes de fabricar).
   Va con la paleta de Nu Home: negro y blanco, con la madera de sus terrazas, Cormorant Garamond y Jost. Sus
   demostraciones (antes de cada vuelta) van al final de este archivo; sus estilos, en empresas.css. Planos y familias son
   de ejemplo; los módulos, de 6 m por 3 m, como los del cotizador. */
(() => {
  const SEG = 60;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const f1 = v => v.toFixed(1);
  const mm = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function semilla(n) { let h = n >>> 0 || 1; return () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; }; }
  function fuentes() {
    if (document.getElementById('bp-fuentes-empresas')) return;
    const l = document.createElement('link');
    l.id = 'bp-fuentes-empresas'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Jost:wght@400;500;600&family=Mulish:wght@400;600;700;800&display=swap';
    document.head.appendChild(l);
  }
  // Isométrico: P(x, y, z) en pantalla, y cajas con sus tres caras (t arriba, l la de y + d, r la de x + w)
  function iso(T, ox, oy) {
    const P = (x, y, z = 0) => [ox + (x - y) * T, oy + (x + y) * T / 2 - z * T * 1.15];
    const pts = a => a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');
    const pol = (a, f, ex = '') => `<polygon points="${pts(a)}" fill="${f}"${ex}/>`;
    const caja = (x, y, z, w, d, h, c) =>
      pol([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], c.l) +
      pol([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], c.r) +
      pol([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c.t);
    return { P, pts, pol, caja, T };
  }

  const TIPOS = { living: 'Living · cocina', dorm: 'Dormitorio', bano: 'Baño', terraza: 'Terraza' };
  const BLANCO = { t: '#FAFAF8', l: '#E6E4DF', r: '#D2CFC8' }, GRIS = { t: '#A3A3A3', l: '#8A8A8A', r: '#737373' }, NEGRO = { t: '#2E2E2E', l: '#1C1C1C', r: '#121212' };
  const MAD = { t: '#C9A27A', l: '#A98260', r: '#8B6A4A' }, MESON = { t: '#1E1E1E', l: '#F3F2EE', r: '#DEDCD6' };

  /* Un módulo de Nu Home sin techo, para ver qué tiene adentro: por fuera negro, por dentro blanco y madera.
     m.d: 'x' si su largo va en x, 'y' si va en y */
  function modulo(I, m, X, Y, z) {
    const ox = m.d === 'x';
    const W2 = (u, v) => ox ? [X + u, Y + v] : [X + v, Y + u];
    const box = (u, v, zz, lu, lv, hh, col) => { const [bx, by] = W2(u, v), [bw, bd] = ox ? [lu, lv] : [lv, lu]; return I.caja(bx, by, z + zz, bw, bd, hh, col); };
    const pt = (u, v, zz) => I.P(...W2(u, v), z + zz);
    const cara = (a, f, ex) => I.pol(a.map(p => pt(...p)), f, ex);
    const lin = (a, b, c, w) => `<polyline points="${I.pts([pt(...a), pt(...b)])}" stroke="${c}" stroke-width="${f1(w)}" fill="none"/>`;
    const fV = ox ? 'l' : 'r', fU = ox ? 'r' : 'l';
    const luz = (f, a, b) => f === 'l' ? a : b;
    const muroV = (v, hh, dentro) => { const c = { t: '#3A3A3A' }; c[fV] = dentro ? luz(fV, '#F4F3EF', '#E2E0DA') : luz(fV, '#262626', '#171717'); c[fU] = '#151515'; return box(0, v, 0.1, 2, 0.07, hh, c); };
    const muroU = (u, hh, dentro) => { const c = { t: '#3A3A3A' }; c[fU] = dentro ? luz(fU, '#F4F3EF', '#E2E0DA') : luz(fU, '#262626', '#171717'); c[fV] = '#151515'; return box(u, 0, 0.1, 0.07, 1, hh, c); };
    const k = I.T / 34;
    if (m.t === 'terraza') {
      let s = box(0, 0, 0, 2, 1, 0.1, { t: '#C9A27A', l: '#9F7A57', r: '#836446' });
      for (let i = 1; i < 8; i++) s += lin([0, i / 8, 0.1], [2, i / 8, 0.1], '#A8815A', 0.7 * k);
      s += box(0.18, 0.14, 0.1, 0.34, 0.52, 0.06, NEGRO) + box(0.2, 0.16, 0.16, 0.3, 0.48, 0.06, BLANCO) + box(0.2, 0.16, 0.16, 0.08, 0.48, 0.26, BLANCO);
      s += box(0.7, 0.14, 0.1, 0.34, 0.52, 0.06, NEGRO) + box(0.72, 0.16, 0.16, 0.3, 0.48, 0.06, BLANCO) + box(0.72, 0.16, 0.16, 0.08, 0.48, 0.26, BLANCO);
      s += box(1.25, 0.3, 0.1, 0.28, 0.28, 0.2, { t: '#B48A5E', l: '#946E4A', r: '#7A5A3C' });
      s += box(1.66, 0.1, 0.1, 0.2, 0.2, 0.24, NEGRO);
      const [px, py] = pt(1.76, 0.2, 0.62);
      s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(11 * k)}" ry="${f1(9 * k)}" fill="#5E7F4E"/><ellipse cx="${f1(px - 3 * k)}" cy="${f1(py - 3 * k)}" rx="${f1(5.5 * k)}" ry="${f1(4.5 * k)}" fill="#86A86E"/>`;
      for (const u of [0, 0.5, 1, 1.5]) s += box(u, 0.95, 0.1, 0.05, 0.05, 0.38, NEGRO);
      for (const v of [0, 0.5]) s += box(1.95, v, 0.1, 0.05, 0.05, 0.38, NEGRO);
      return s + box(0, 0.95, 0.46, 2, 0.05, 0.04, NEGRO) + box(1.95, 0, 0.46, 0.05, 1, 0.04, NEGRO) + box(1.95, 0.95, 0.1, 0.05, 0.05, 0.4, NEGRO);
    }
    let s = box(0, 0, 0, 2, 1, 0.1, { t: m.t === 'bano' ? '#DCDDDB' : '#D9C3A1', l: '#202020', r: '#141414' });
    if (m.t === 'bano') { for (let i = 1; i < 4; i++) s += lin([0, i / 4, 0.1], [2, i / 4, 0.1], '#C3C5C3', 0.8 * k); for (let i = 1; i < 8; i++) s += lin([i / 4, 0, 0.1], [i / 4, 1, 0.1], '#C3C5C3', 0.8 * k); }
    else for (let i = 1; i < 5; i++) s += lin([0, i / 5, 0.1], [2, i / 5, 0.1], '#C5AD88', 0.8 * k);
    s += muroV(0, 1.05, true) + muroU(0, 1.05, true);
    const [u0, u1, z0, z1] = m.t === 'living' ? [0.3, 1.75, 0.32, 0.98] : m.t === 'bano' ? [0.2, 0.8, 0.66, 0.98] : [0.6, 1.5, 0.42, 0.98];
    s += cara([[u0, 0.071, z0], [u1, 0.071, z0], [u1, 0.071, z1], [u0, 0.071, z1]], '#BFD0D8', ` stroke="#111" stroke-width="${f1(1.8 * k)}"`);
    s += cara([[u0 + 0.08, 0.072, z1 - 0.04], [u0 + 0.3, 0.072, z1 - 0.04], [u0 + 0.12, 0.072, z0 + 0.05], [u0 + 0.02, 0.072, z0 + 0.05]], '#fff', ' opacity=".45"');
    const div = m.t === 'living' ? 3 : 2;
    for (let i = 1; i < div; i++) { const u = u0 + (u1 - u0) * i / div; s += lin([u, 0.071, z0], [u, 0.071, z1], '#111', 1.4 * k); }
    if (m.t === 'dorm') {
      s += cara([[1.15, 0.4, 0.101], [1.85, 0.4, 0.101], [1.85, 0.9, 0.101], [1.15, 0.9, 0.101]], '#CFC8BB');
      s += box(0.08, 0.14, 0.1, 0.07, 0.72, 0.44, NEGRO) + box(0.15, 0.14, 0.1, 1.02, 0.72, 0.17, BLANCO);
      s += box(0.2, 0.2, 0.27, 0.18, 0.27, 0.07, BLANCO) + box(0.2, 0.55, 0.27, 0.18, 0.27, 0.07, BLANCO) + box(0.52, 0.13, 0.27, 0.66, 0.74, 0.05, GRIS);
      s += box(1.44, 0.1, 0.1, 0.22, 0.22, 0.28, MAD) + box(1.51, 0.17, 0.38, 0.08, 0.08, 0.14, BLANCO);
    } else if (m.t === 'living') {
      s += cara([[0.95, 0.38, 0.101], [1.9, 0.38, 0.101], [1.9, 0.9, 0.101], [0.95, 0.9, 0.101]], '#CFC8BB');
      s += box(0.1, 0.08, 0.1, 0.92, 0.3, 0.42, MESON) + box(0.3, 0.52, 0.1, 0.4, 0.3, 0.22, MAD);
      s += box(1.05, 0.52, 0.1, 0.82, 0.32, 0.17, GRIS) + box(1.05, 0.78, 0.27, 0.82, 0.1, 0.2, GRIS);
      s += box(1.74, 0.1, 0.1, 0.16, 0.16, 0.2, NEGRO);
      const [px, py] = pt(1.82, 0.18, 0.52);
      s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(8 * k)}" ry="${f1(6.5 * k)}" fill="#5E7F4E"/><ellipse cx="${f1(px - 2 * k)}" cy="${f1(py - 2.4 * k)}" rx="${f1(4 * k)}" ry="${f1(3.2 * k)}" fill="#86A86E"/>`;
    } else {
      s += cara([[1.64, 0.071, 0.5], [1.9, 0.071, 0.5], [1.9, 0.071, 0.86], [1.64, 0.071, 0.86]], '#2B3236');
      s += box(0.1, 0.1, 0.1, 0.76, 0.46, 0.27, BLANCO) + cara([[0.16, 0.16, 0.371], [0.8, 0.16, 0.371], [0.8, 0.5, 0.371], [0.16, 0.5, 0.371]], '#C9DDE4');
      s += box(1.3, 0.1, 0.1, 0.22, 0.07, 0.38, BLANCO) + box(1.3, 0.14, 0.1, 0.22, 0.26, 0.2, BLANCO);
      s += box(1.62, 0.1, 0.1, 0.3, 0.34, 0.32, MESON);
    }
    return s + muroV(0.93, 0.3, false) + muroU(1.93, 0.3, false);
  }
  // El mismo módulo, cerrado y con techo: así se ve en el cotizador
  function moduloCerrado(I, m, X, Y) {
    const ox = m.d === 'x', w = ox ? 2 : 1, d = ox ? 1 : 2, P = I.P;
    if (m.t === 'terraza') {
      const s = I.caja(X, Y, 0, w, d, 0.1, { t: '#C9A27A', l: '#9F7A57', r: '#836446' });
      return s + `<polyline points="${I.pts([P(X, Y + d, 0.5), P(X + w, Y + d, 0.5), P(X + w, Y, 0.5)])}" stroke="#0B0B0B" stroke-width="1.6" fill="none"/>` +
        [[X, Y + d], [X + w / 2, Y + d], [X + w, Y + d], [X + w, Y + d / 2], [X + w, Y]].map(([a, b]) => `<polyline points="${I.pts([P(a, b, 0.1), P(a, b, 0.5)])}" stroke="#0B0B0B" stroke-width="1.4"/>`).join('');
    }
    let s = I.caja(X, Y, 0, w, d, 0.62, { t: '#2A2A2A', l: '#191919', r: '#101010' });
    s += I.caja(X - 0.03, Y - 0.03, 0.62, w + 0.06, d + 0.06, 0.05, { t: '#FFFFFF', l: '#E4E4E4', r: '#CFCFCF' }) + I.caja(X - 0.05, Y - 0.05, 0.67, w + 0.1, d + 0.1, 0.07, { t: '#2C2C2C', l: '#1C1C1C', r: '#111' });
    for (let i = 0; i < w; i++) s += I.pol([P(X + i + 0.22, Y + d, 0.16), P(X + i + 0.78, Y + d, 0.16), P(X + i + 0.78, Y + d, 0.5), P(X + i + 0.22, Y + d, 0.5)], '#F4F4F4', ' stroke="#0B0B0B" stroke-width="1"');
    for (let i = 0; i < d; i++) s += I.pol([P(X + w, Y + i + 0.22, 0.16), P(X + w, Y + i + 0.78, 0.16), P(X + w, Y + i + 0.78, 0.5), P(X + w, Y + i + 0.22, 0.5)], '#E6E6E6', ' stroke="#0B0B0B" stroke-width="1"');
    return s;
  }
  const dims = m => m.d === 'x' ? [2, 1] : [1, 2];

  // Símbolos de arquitectura, en el sentido del módulo: u a lo largo, v a lo ancho (K: el ancho del módulo)
  function simbolos(t, K) {
    const q = v => f1(v * K), st = ' fill="#fff" stroke="#0B0B0B" stroke-width="1.1"';
    if (t === 'dorm') return `<rect x="${q(0.12)}" y="${q(0.14)}" width="${q(0.84)}" height="${q(0.72)}"${st}/><rect x="${q(0.17)}" y="${q(0.2)}" width="${q(0.15)}" height="${q(0.25)}"${st}/><rect x="${q(0.17)}" y="${q(0.55)}" width="${q(0.15)}" height="${q(0.25)}"${st}/><path d="M${q(0.46)} ${q(0.14)}V${q(0.86)}" stroke="#0B0B0B" stroke-width="1"/><rect x="${q(1.02)}" y="${q(0.12)}" width="${q(0.16)}" height="${q(0.16)}"${st}/>`;
    if (t === 'living') return `<rect x="${q(0.06)}" y="${q(0.06)}" width="${q(0.9)}" height="${q(0.22)}"${st}/><circle cx="${q(0.3)}" cy="${q(0.17)}" r="${q(0.06)}"${st}/><circle cx="${q(0.5)}" cy="${q(0.62)}" r="${q(0.15)}"${st}/><rect x="${q(1.08)}" y="${q(0.56)}" width="${q(0.8)}" height="${q(0.32)}" rx="2"${st}/><path d="M${q(1.08)} ${q(0.8)}H${q(1.88)}" stroke="#0B0B0B" stroke-width="1"/>`;
    if (t === 'bano') return `<rect x="${q(0.08)}" y="${q(0.08)}" width="${q(0.72)}" height="${q(0.42)}" rx="3"${st}/><rect x="${q(0.14)}" y="${q(0.14)}" width="${q(0.6)}" height="${q(0.3)}" rx="${q(0.12)}"${st}/><rect x="${q(1.28)}" y="${q(0.08)}" width="${q(0.22)}" height="${q(0.08)}"${st}/><ellipse cx="${q(1.39)}" cy="${q(0.3)}" rx="${q(0.1)}" ry="${q(0.13)}"${st}/><rect x="${q(1.62)}" y="${q(0.08)}" width="${q(0.3)}" height="${q(0.32)}"${st}/><ellipse cx="${q(1.77)}" cy="${q(0.24)}" rx="${q(0.09)}" ry="${q(0.07)}"${st}/>`;
    let s = '';
    for (let i = 1; i < 16; i++) s += `<path d="M${q(i / 8)} 0V${q(1)}" stroke="#BDB6A8" stroke-width=".8"/>`;
    return s + `<rect x="${q(0.2)}" y="${q(0.2)}" width="${q(0.3)}" height="${q(0.45)}"${st}/><rect x="${q(0.7)}" y="${q(0.2)}" width="${q(0.3)}" height="${q(0.45)}"${st}/><circle cx="${q(1.4)}" cy="${q(0.45)}" r="${q(0.14)}"${st}/>`;
  }
  // El plano de arquitectura, en blanco y negro, como llega en la foto (con su N, su cota y su escala)
  function planoFoto(nombre, slots, K = 46) {
    const fw = Math.max(...slots.map(m => m.x + dims(m)[0])), fd = Math.max(...slots.map(m => m.y + dims(m)[1]));
    const pad = 18, top = 36, W = fw * K + pad * 2, H = fd * K + pad + top + 18;
    let s = `<rect width="${W}" height="${H}" fill="#FBFBF8"/>`;
    for (let x = pad; x <= W - pad + 0.1; x += K / 4) s += `<path d="M${x} ${top}V${top + fd * K}" stroke="#EFEFEA" stroke-width="1"/>`;
    for (let y = top; y <= top + fd * K + 0.1; y += K / 4) s += `<path d="M${pad} ${y}H${W - pad}" stroke="#EFEFEA" stroke-width="1"/>`;
    for (const m of slots) {
      const [w, d] = dims(m), x = pad + m.x * K, y = top + m.y * K;
      const tr = m.d === 'x' ? `translate(${x} ${y})` : `translate(${x + K} ${y}) rotate(90)`;
      s += `<g transform="${tr}">${simbolos(m.t, K)}<text x="${K}" y="${f1(K * 0.55)}" text-anchor="middle" class="nu-ptx">${TIPOS[m.t]}</text></g>`;
      s += m.t === 'terraza' ? `<rect x="${x}" y="${y}" width="${w * K}" height="${d * K}" fill="none" stroke="#0B0B0B" stroke-width="1.4" stroke-dasharray="4 3"/>`
        : `<rect x="${x}" y="${y}" width="${w * K}" height="${d * K}" fill="none" stroke="#0B0B0B" stroke-width="3.2"/>`;
    }
    const yd = top + fd * K + 12;
    s += `<path d="M${pad} ${yd}H${W - pad}M${pad} ${yd - 4}v8M${W - pad} ${yd - 4}v8" stroke="#0B0B0B" stroke-width="1"/><text x="${W / 2}" y="${yd + 12}" text-anchor="middle" class="nu-ps">${(fw * 6).toFixed(2).replace('.', ',')} m</text>`;
    s += `<g transform="translate(${W - 18} 7)"><path d="M0 0 6 14 0 10 -6 14Z" fill="#0B0B0B"/><text y="27" text-anchor="middle" class="nu-pn">N</text></g>`;
    s += `<text x="${pad}" y="20" class="nu-pn">${nombre}</text><text x="${pad}" y="31" class="nu-ps">Esc. 1:100</text>`;
    return { s, W, H };
  }
  // El plano del cotizador: la casa cerrada en la misma vista del terreno, con el orden de la fábrica
  function planoCotizador(slots, T = 22, numeros = true) {
    const fw = Math.max(...slots.map(m => m.x + dims(m)[0])), fd = Math.max(...slots.map(m => m.y + dims(m)[1]));
    const I2 = iso(T, (fd + 0.5) * T + 12, 30), W = (fw + fd + 1) * T + 24, H = (fw + fd + 1) * T / 2 + 52;
    let s = I2.pol([I2.P(-0.5, -0.5), I2.P(fw + 0.5, -0.5), I2.P(fw + 0.5, fd + 0.5), I2.P(-0.5, fd + 0.5)], '#F3F3F1');
    for (let x = 0; x <= fw; x++) s += `<polyline points="${I2.pts([I2.P(x, -0.5), I2.P(x, fd + 0.5)])}" stroke="#E2E2DE" stroke-width="1" fill="none"/>`;
    for (let y = 0; y <= fd; y++) s += `<polyline points="${I2.pts([I2.P(-0.5, y), I2.P(fw + 0.5, y)])}" stroke="#E2E2DE" stroke-width="1" fill="none"/>`;
    [...slots].sort((a, b) => (a.x + a.y + (dims(a)[0] + dims(a)[1]) / 2) - (b.x + b.y + (dims(b)[0] + dims(b)[1]) / 2)).forEach(m => {
      const [w, d] = dims(m), [nx, ny] = I2.P(m.x + w / 2, m.y + d / 2, m.t === 'terraza' ? 0.1 : 0.74);
      s += `<polygon points="${I2.pts([I2.P(m.x + 0.25, m.y + 0.2), I2.P(m.x + w + 0.25, m.y + 0.2), I2.P(m.x + w + 0.25, m.y + d + 0.2), I2.P(m.x + 0.25, m.y + d + 0.2)])}" fill="#000" opacity=".1"/>`;
      s += moduloCerrado(I2, m, m.x, m.y);
      if (numeros) s += `<circle cx="${f1(nx)}" cy="${f1(ny)}" r="8.5" fill="#0B0B0B" stroke="#fff" stroke-width="1.5"/><text x="${f1(nx)}" y="${f1(ny + 4)}" text-anchor="middle" class="nu-num">${m.i + 1}</text>`;
    });
    return { s, W, H };
  }

  const PLANOS = [
    { n: 'Refugio', m: [{ x: 0, y: 0, d: 'x', t: 'living' }, { x: 0, y: 1, d: 'x', t: 'dorm' }] },
    { n: 'Casa Estero', m: [{ x: 0, y: 0, d: 'y', t: 'living' }, { x: 1, y: 0, d: 'y', t: 'dorm' }, { x: 2, y: 0, d: 'y', t: 'terraza' }] },
    { n: 'Casa Lago', m: [{ x: 0, y: 0, d: 'x', t: 'dorm' }, { x: 0, y: 1, d: 'x', t: 'living' }, { x: 2, y: 0, d: 'y', t: 'bano' }] },
    { n: 'Casa L', m: [{ x: 0, y: 0, d: 'x', t: 'living' }, { x: 2, y: 0, d: 'x', t: 'terraza' }, { x: 0, y: 1, d: 'y', t: 'dorm' }, { x: 1, y: 1, d: 'y', t: 'bano' }] },
    { n: 'Casa Familia', m: [{ x: 0, y: 0, d: 'y', t: 'dorm' }, { x: 1, y: 0, d: 'y', t: 'dorm' }, { x: 2, y: 0, d: 'y', t: 'bano' }, { x: 0, y: 2, d: 'x', t: 'living' }, { x: 2, y: 2, d: 'x', t: 'terraza' }] }
  ];
  const FAM = ['Soto', 'Rojas', 'Muñoz', 'Díaz', 'Fuentes', 'Silva', 'Morales', 'Contreras'];
  const I = iso(34, 206, 100), I3 = iso(15, 36, 22), OX = 1, OY = 1;

  // El terreno de la familia (pasto, cerco, sendero y el norte) y sus árboles: no cambian, se arman una vez
  let SUELO = '', ARB = null;
  function terreno() {
    if (SUELO) return;
    const r = semilla(5);
    let s = '<defs><linearGradient id="nu-pasto" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C6D0A6"/><stop offset="1" stop-color="#A5B585"/></linearGradient>' +
      '<linearGradient id="nu-tl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E7A5E"/><stop offset="1" stop-color="#6B5A44"/></linearGradient>' +
      '<linearGradient id="nu-tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#76654D"/><stop offset="1" stop-color="#574837"/></linearGradient>' +
      '<radialGradient id="nu-copa" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#8DAE73"/><stop offset="1" stop-color="#4A6B3D"/></radialGradient></defs>';
    s += `<ellipse cx="${f1(I.P(3, 2.5)[0])}" cy="${f1(I.P(6, 5)[1] + 8)}" rx="210" ry="22" fill="#000" opacity=".08"/>`;
    s += I.caja(0, 0, -0.3, 6, 5, 0.3, { t: 'url(#nu-pasto)', l: 'url(#nu-tl)', r: 'url(#nu-tr)' });
    s += `<polyline points="${I.pts([I.P(0, 5), I.P(6, 5), I.P(6, 0)])}" stroke="#95A774" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    for (let x = 0; x < 6; x++) s += I.pol([I.P(x, 0), I.P(x + 0.5, 0), I.P(x + 0.5, 5), I.P(x, 5)], '#fff', ' opacity=".07"');
    for (let i = 0; i < 46; i++) { const [tx, ty] = I.P(0.2 + r() * 5.6, 0.2 + r() * 4.6); s += `<path d="M${f1(tx - 2)} ${f1(ty)}l1.6-4.2M${f1(tx)} ${f1(ty)}l.4-5M${f1(tx + 2)} ${f1(ty)}l-1.2-3.8" stroke="#8C9E6A" stroke-width="1" stroke-linecap="round"/>`; }
    s += I.pol([I.P(2.62, 5), I.P(3.38, 5), I.P(3.38, 4.08), I.P(2.62, 4.08)], '#E4DED2');
    for (let i = 0; i < 18; i++) { const [tx, ty] = I.P(2.66 + r() * 0.68, 4.12 + r() * 0.84); s += `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(0.7 + r() * 0.7)}" fill="#C9C1B2"/>`; }
    for (let x = 0; x <= 6; x += 0.5) { const [a, b] = [I.P(x, 0.02, 0), I.P(x, 0.02, 0.38)]; s += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#1B1B1B" stroke-width="1.5"/>`; }
    for (let y = 0.5; y <= 5; y += 0.5) { const [a, b] = [I.P(0.02, y, 0), I.P(0.02, y, 0.38)]; s += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#1B1B1B" stroke-width="1.5"/>`; }
    s += `<polyline points="${I.pts([I.P(0.02, 5, 0.32), I.P(0.02, 0.02, 0.32), I.P(6, 0.02, 0.32)])}" stroke="#1B1B1B" stroke-width="1.6" fill="none"/>`;
    s += `<polyline points="${I.pts([I.P(0.02, 5, 0.18), I.P(0.02, 0.02, 0.18), I.P(6, 0.02, 0.18)])}" stroke="#1B1B1B" stroke-width="1.2" fill="none"/>`;
    const [a1, a2] = [I.P(5.6, 1.5), I.P(5.6, 0.55)], [nx, ny] = I.P(5.6, 0.12);
    s += `<line x1="${f1(a1[0])}" y1="${f1(a1[1])}" x2="${f1(a2[0])}" y2="${f1(a2[1])}" stroke="#0B0B0B" stroke-width="2.2"/><circle cx="${f1(a2[0])}" cy="${f1(a2[1])}" r="3.5" fill="#0B0B0B"/><text x="${f1(nx + 2)}" y="${f1(ny + 4)}" class="nu-pn">N</text>`;
    SUELO = s;
    ARB = [[0.45, 0.5, 1], [5.45, 0.45, 0.9], [0.5, 4.55, 0.85], [5.5, 4.5, 1.05]].map(([x, y, rr]) => {
      const [bx, by] = I.P(x, y, 0), hh = 36 * rr;
      return { k: x + y, s: `<ellipse cx="${f1(bx + 6 * rr)}" cy="${f1(by + 1)}" rx="${f1(15 * rr)}" ry="${f1(5.5 * rr)}" fill="#000" opacity=".16"/><rect x="${f1(bx - 2.5)}" y="${f1(by - hh * 0.55)}" width="5" height="${f1(hh * 0.55)}" fill="#6B5038"/>` +
        `<circle cx="${f1(bx - 5 * rr)}" cy="${f1(by - hh * 0.66)}" r="${f1(10 * rr)}" fill="url(#nu-copa)"/><circle cx="${f1(bx + 6 * rr)}" cy="${f1(by - hh * 0.7)}" r="${f1(10.5 * rr)}" fill="url(#nu-copa)"/><circle cx="${f1(bx)}" cy="${f1(by - hh * 0.9)}" r="${f1(12 * rr)}" fill="url(#nu-copa)"/>` +
        `<circle cx="${f1(bx - 4 * rr)}" cy="${f1(by - hh * 1.02)}" r="${f1(4.5 * rr)}" fill="#A8C98C" opacity=".6"/>` };
    });
  }

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).nuhome = (root, ctx) => {
    fuentes();
    terreno();
    const esc = ctx.esc;
    const G = { muerto: false, vivo: false, raf: 0, last: 0, timers: [], res: [] };
    const tras = (ms, f) => { const t = setTimeout(() => { if (!G.muerto) f(); }, ms); G.timers.push(t); return t; };
    root.innerHTML = `<div class="nu">
      <div class="nu-hud"><span class="nu-v">Vuelta 1 · Plano por WhatsApp</span><span class="nu-t">1:00</span><span class="nu-p">Casas 0 · Retrabajos 0</span></div>
      <div class="nu-grid">
        <div class="nu-plano"><p class="nu-pt">El plano</p><div class="nu-foto"></div><p class="nu-pc"></p></div>
        <div class="nu-lote">
          <svg viewBox="0 0 440 312" role="group" aria-label="Terreno de la familia, con su radier"></svg>
          <span class="nu-fam"></span>
          <div class="nu-aviso" hidden aria-live="polite"></div>
        </div>
      </div>
      <div class="nu-cinta" aria-label="Cinta de la fábrica: toca un módulo para tomarlo"></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const lote = $('.nu-lote svg'), planoEl = $('.nu-foto'), cinta = $('.nu-cinta'), aviso = $('.nu-aviso');
    const nombre = t => TIPOS[t].toLowerCase();
    let S = null;

    function nuevo(r) { S = { r, t: SEG, el: 0, idx: 0, cid: 0, casa: null, casas: 0, retr: 0, err: 0, bodega: 0, pz: [], nPz: 0.2, uid: 0, sel: null, entregando: 0, cambioHecho: false, sucio: true }; cinta.innerHTML = ''; }

    function nuevaCasa() {
      const p = PLANOS[S.idx % PLANOS.length], antes = S.casa;
      S.idx++; S.cid++;
      S.casa = { n: p.n, fam: pick(FAM.filter(f => !antes || f !== antes.fam)), slots: p.m.map((m, i) => ({ ...m, i, puesto: false, cae: 1, mal: false })), rot: pick([90, 180, 270]), tilt: rnd(-4, 4), v2: false, hora: '10:' + String(10 + Math.floor(Math.random() * 40)) };
      $('.nu-fam').textContent = 'Terreno de la familia ' + S.casa.fam;
      pintarPlano();
      S.sucio = true;
    }

    function pintarPlano() {
      const c = S.casa;
      $('.nu-pt').innerHTML = `${esc(c.n)} <i>· familia ${esc(c.fam)}</i>`;
      if (S.r === 1) {
        const { s, W, H } = planoFoto(esc(c.n), c.slots);
        const k = Math.min(1.4, 176 / Math.max(W, H)), D = Math.ceil(Math.max(W, H) * k + 14);
        planoEl.innerHTML = `<div class="nu-wa"><span class="nu-wa-h">Familia ${esc(c.fam)}</span><div class="nu-fc" style="width:${D}px;height:${D}px"><div class="nu-hoja" style="transform:rotate(${(c.rot + c.tilt).toFixed(1)}deg)"><svg viewBox="0 0 ${W} ${H}" width="${(W * k).toFixed(0)}" height="${(H * k).toFixed(0)}" role="img" aria-label="Foto del plano, girada: ${esc(c.slots.map(m => TIPOS[m.t]).join(', '))}">${s}</svg></div></div><span class="nu-wa-p">${c.hora} ✓✓</span></div>`;
        $('.nu-pc').innerHTML = (c.v2 ? '<span class="nu-v2">Plano v2</span>' : '') + 'La foto del plano, tal como llegó por WhatsApp. La N marca el norte; en el terreno, también.';
      } else {
        const { s, W, H } = planoCotizador(c.slots);
        const k = Math.min(1.5, 214 / W);
        planoEl.innerHTML = `<div class="nu-hoja cot"><svg viewBox="0 0 ${W} ${H}" width="${(W * k).toFixed(0)}" height="${(H * k).toFixed(0)}" role="img" aria-label="Plano del cotizador, en la misma vista del terreno">${s}</svg></div>`;
        $('.nu-pc').innerHTML = (c.v2 ? '<span class="nu-v2">Plano v2</span>' : '') + 'Del cotizador de Nu Home 360: la casa sobre su terreno, en la misma vista. Los números son el orden de la fábrica.';
      }
    }

    function pintarLote() {
      const c = S.casa, L = ARB.slice();
      let s = SUELO;
      for (const m of c.slots) {
        const [w, d] = dims(m), X = m.x + OX, Y = m.y + OY;
        s += I.caja(X, Y, 0, w, d, 0.08, { t: '#E7E5E0', l: '#C9C6BF', r: '#B3B0A8' });
      }
      for (const m of c.slots) {
        const [w, d] = dims(m), X = m.x + OX, Y = m.y + OY, k = X + Y + (w + d) / 2;
        if (m.puesto) {
          const e = m.cae >= 1 ? 1 : 1 - (1 - m.cae) ** 3, dz = (1 - e) * 1.5 + 0.08;
          let t = `<polygon points="${I.pts([I.P(X + 0.2, Y + 0.1, 0.08), I.P(X + w + 0.2, Y + 0.1, 0.08), I.P(X + w + 0.2, Y + d + 0.1, 0.08), I.P(X + 0.2, Y + d + 0.1, 0.08)])}" fill="#000" opacity="${f1(0.2 * e)}"/>`;
          t += modulo(I, m, X, Y, dz);
          if (m.cae < 1) {
            // la grúa: el cable, la barra y las eslingas
            const [cx, cy] = I.P(X + w / 2, Y + d / 2, dz + 2);
            t += `<line x1="${f1(cx)}" y1="-4" x2="${f1(cx)}" y2="${f1(cy)}" stroke="#0B0B0B" stroke-width="1.8"/><path d="M${f1(cx - 16)} ${f1(cy)}h32" stroke="#0B0B0B" stroke-width="3.4" stroke-linecap="round"/>`;
            for (const [a, b, zz] of [[X, Y, 1.15], [X + w, Y, 1.15], [X + w, Y + d, 0.4], [X, Y + d, 0.4]]) { const [qx, qy] = I.P(a, b, dz + zz); t += `<line x1="${f1(cx + (a === X ? -15 : 15))}" y1="${f1(cy)}" x2="${f1(qx)}" y2="${f1(qy)}" stroke="#0B0B0B" stroke-width="1"/>`; }
          }
          L.push({ k, s: t });
        } else {
          const tope = [I.P(X, Y, 0.08), I.P(X + w, Y, 0.08), I.P(X + w, Y + d, 0.08), I.P(X, Y + d, 0.08)];
          let t = `<polygon points="${I.pts(tope)}" fill="${m.mal ? '#2E2E2E' : 'none'}" opacity="${m.mal ? 0.6 : 1}" stroke="#0B0B0B" stroke-width="1.4" stroke-dasharray="5 4"/>`;
          if (S.r === 2) {
            const [cx, cy] = I.P(X + w / 2, Y + d / 2, 0.08);
            t += `<circle cx="${f1(cx)}" cy="${f1(cy - 5)}" r="10" fill="#0B0B0B"/><text x="${f1(cx)}" y="${f1(cy - 1)}" text-anchor="middle" class="nu-num">${m.i + 1}</text><text x="${f1(cx)}" y="${f1(cy + 17)}" text-anchor="middle" class="nu-tip">${TIPOS[m.t]}</text>`;
          }
          L.push({ k: k - 0.01, s: t });
        }
      }
      L.sort((a, b) => a.k - b.k).forEach(o => { s += o.s; });
      c.slots.forEach((m, i) => {
        if (m.puesto) return;
        const [w, d] = dims(m), X = m.x + OX, Y = m.y + OY;
        s += `<polygon class="nu-slot" data-i="${i}" tabindex="0" role="button" aria-label="Lugar ${i + 1} del radier" points="${I.pts([I.P(X, Y, 0.08), I.P(X + w, Y, 0.08), I.P(X + w, Y + d, 0.08), I.P(X, Y + d, 0.08)])}"/>`;
      });
      lote.innerHTML = s;
    }

    let decirT = 0;
    function decir(t, tipo, ms, quien) {
      aviso.innerHTML = (quien ? `<b>${esc(quien)}</b>` : '') + esc(t);
      aviso.className = 'nu-aviso ' + (tipo || '');
      aviso.hidden = false;
      clearTimeout(decirT);
      decirT = tras(ms || 2000, () => { aviso.hidden = true; });
    }

    function nuevaPieza(t, slot, tag, x) {
      const p = { id: ++S.uid, t, slot, casa: S.cid, x, tag };
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'nu-pz'; b.dataset.id = p.id;
      b.setAttribute('aria-label', TIPOS[t] + (tag ? ', ' + tag : ''));
      b.innerHTML = `<svg viewBox="0 0 88 52" aria-hidden="true">${modulo(I3, { d: 'x', t }, 0, 0, 0)}</svg><span class="nu-pz-n">${TIPOS[t]}</span>${tag ? `<span class="nu-pz-t">${esc(tag)}</span>` : ''}${slot != null && S.r === 2 ? `<span class="nu-pz-k">${slot + 1}</span>` : ''}`;
      b.style.transform = `translateX(${x}px)`;
      cinta.appendChild(b);
      p.el = b;
      S.pz.push(p);
    }
    function quitarPieza(p) { p.el.remove(); S.pz = S.pz.filter(x => x !== p); if (S.sel === p.id) S.sel = null; }

    // Lo que manda la fábrica: en la vuelta 1, sin orden (a veces lo que falta); en la 2, lo que sigue del plano
    function nacer(w) {
      if (S.r === 1) {
        const enCinta = S.pz.map(p => p.t);
        const faltan = S.casa.slots.filter(m => !m.puesto).map(m => m.t).filter(t => { const i = enCinta.indexOf(t); if (i >= 0) { enCinta.splice(i, 1); return false; } return true; });
        nuevaPieza(faltan.length && Math.random() < 0.55 ? pick(faltan) : pick(Object.keys(TIPOS)), null, '', w);
      } else if (S.entregando <= 0) {
        const m = S.casa.slots.find(x => !x.puesto && !S.pz.some(p => p.casa === S.cid && p.slot === x.i));
        if (m) nuevaPieza(m.t, m.i, `${m.i + 1} de ${S.casa.slots.length} · ${S.casa.fam}`, w);
      }
    }

    function colocar(i) {
      if (!G.vivo || S.entregando > 0) return;
      const m = S.casa.slots[i];
      if (!m || m.puesto) return;
      const p = S.pz.find(x => x.id === S.sel);
      if (!p) return decir('Primero toma un módulo de la cinta.');
      if (p.t !== m.t) {
        S.err++;
        m.mal = true; S.sucio = true;
        tras(450, () => { m.mal = false; S.sucio = true; });
        S.t -= 2;
        return decir('No calza con el plano: −2 s. Míralo otra vez.');
      }
      m.puesto = true; m.cae = RM() ? 1 : 0;
      quitarPieza(p);
      cinta.querySelectorAll('.nu-pz').forEach(x => x.classList.remove('sel'));
      S.sucio = true;
      if (S.casa.slots.every(x => x.puesto)) { S.casas++; S.entregando = 1.4; decir(`¡Casa entregada a la familia ${S.casa.fam}!`, 'bien', 1600); }
    }

    // La familia cambia de idea: en la vuelta 1, por WhatsApp y a veces con el módulo puesto; en la 2, antes de fabricar
    function cambio() {
      const cand = S.casa.slots.filter(m => m.t !== 'terraza' && (S.r === 1 || (!m.puesto && !S.pz.some(p => p.casa === S.cid && p.slot === m.i))));
      if (!cand.length) return;
      S.cambioHecho = true;
      const pu = cand.filter(m => m.puesto), m = S.r === 1 && pu.length && Math.random() < 0.8 ? pick(pu) : pick(cand);
      const antes = m.t;
      m.t = pick(['dorm', 'bano', 'living'].filter(t => t !== antes));
      S.casa.v2 = true;
      if (S.r === 1) {
        S.casa.rot = pick([90, 180, 270].filter(r => r !== S.casa.rot));
        const des = m.puesto;
        if (des) { m.puesto = false; S.retr++; }
        decir(`«¿Y si cambiamos el ${nombre(antes)} por un ${nombre(m.t)}?»${des ? ' Ese módulo ya estaba puesto: hay que desarmarlo.' : ' Llegó otra foto del plano.'}`, 'wa', 4600, 'WhatsApp · familia ' + S.casa.fam);
      } else {
        decir(`La familia ${S.casa.fam} cambió el ${nombre(antes)} por un ${nombre(m.t)} antes de fabricarlo. El plano y la fábrica ya lo tienen.`, 'info', 4600, 'Cotizador · Nu Home 360');
      }
      pintarPlano();
      S.sucio = true;
    }

    let ultHud = '';
    function hud() {
      const k = mm(S.t) + '|' + S.casas + '|' + S.retr;
      if (k === ultHud) return;
      ultHud = k;
      $('.nu-t').textContent = mm(S.t);
      $('.nu-t').classList.toggle('poco', S.t < 10);
      $('.nu-p').textContent = `Casas ${S.casas} · Retrabajos ${S.retr}`;
    }

    function paso(now) {
      if (!G.vivo || G.muerto) return;
      const dt = Math.min(0.1, (now - G.last) / 1000);
      G.last = now;
      S.t -= dt; S.el += dt;
      const w = cinta.clientWidth || 600, v = w / (S.r === 1 ? 7 : 5.5);
      for (const p of S.pz) { p.x -= v * dt; p.el.style.transform = `translateX(${p.x.toFixed(1)}px)`; }
      for (const p of S.pz.filter(p => p.x < -116)) {
        S.bodega++;
        if (S.r === 2 && p.casa === S.cid && p.slot != null && !S.casa.slots[p.slot].puesto) decir(`La fábrica vuelve a programar el módulo ${p.slot + 1}.`, 'info', 2000, 'Alerta temprana');
        quitarPieza(p);
      }
      S.nPz -= dt;
      const ult = S.pz.length ? Math.max(...S.pz.map(p => p.x)) : -999;
      if (S.nPz <= 0 && ult < w - 120) { nacer(w + 4); S.nPz = S.r === 1 ? rnd(1.2, 1.6) : 0.8; }
      let cae = false;
      for (const m of S.casa.slots) if (m.puesto && m.cae < 1) { m.cae = Math.min(1, m.cae + dt / 0.5); cae = true; }
      if (!S.cambioHecho && S.el >= 16 && S.entregando <= 0) cambio();
      if (S.entregando > 0) { S.entregando -= dt; if (S.entregando <= 0) nuevaCasa(); }
      if (cae || S.sucio) { pintarLote(); S.sucio = false; }
      hud();
      if (S.t <= 0) { terminar(); return; }
      G.raf = requestAnimationFrame(paso);
    }

    function empezar(r) {
      nuevo(r); ultHud = '';
      $('.nu-v').textContent = r === 1 ? 'Vuelta 1 · Plano por WhatsApp' : 'Vuelta 2 · Con Nu Home 360';
      aviso.hidden = true;
      nuevaCasa();
      pintarLote();
      hud();
      G.vivo = true;
      G.last = performance.now();
      G.raf = requestAnimationFrame(paso);
    }

    function terminar() {
      G.vivo = false;
      cancelAnimationFrame(G.raf);
      G.res[S.r - 1] = { casas: S.casas, retr: S.retr, bodega: S.bodega, err: S.err };
      const r = G.res[S.r - 1];
      if (S.r === 1) tras(700, () => entreVueltas(r));
      else tras(700, final);
    }

    function entreVueltas(r) {
      const demo = window.BP_DEMOS && window.BP_DEMOS.nuhome2;
      ctx.pantalla(`<p class="jv-k">Vuelta 1 de 2 · lista</p><h3>${r.casas === 1 ? 'Una casa entregada.' : r.casas ? r.casas + ' casas entregadas.' : 'Ninguna casa entregada.'}</h3>
        <div class="jv-stats"><div><b>${r.casas}</b><span>casas entregadas</span></div><div><b>${r.retr}</b><span>retrabajos: módulos que hubo que desarmar</span></div><div><b>${r.bodega}</b><span>módulos que se fueron a bodega</span></div></div>
        <div class="jv-guia"><img src="../../assets/oficina/caras/bucle.webp" alt=""><p><b>Bucle:</b> El plano llegó en una foto girada, la fábrica mandó módulos sin orden y la familia cambió de idea con la casa a medio armar. Ahora juegas con Nu Home 360.</p></div>
        ${demo ? '<div class="jv-demo" aria-hidden="true"></div>' : ''}
        <ol class="jv-pasos"><li>El plano sale del cotizador, en la misma vista del terreno, y cada lugar dice qué va.</li><li>La fábrica manda los módulos en orden, con su número: el 1 va en el 1.</li><li>Si la familia cambia algo, entra antes de fabricar.</li></ol>
        <div class="jv-fila jv-pega"><button type="button" class="jv-go">Jugar la vuelta 2</button></div>`,
        d => {
          if (demo && window.BP_DEMO) { d.querySelector('.jv-card').classList.add('con-demo'); window.BP_DEMO(d.querySelector('.jv-demo'), demo); }
          d.querySelector('.jv-go').addEventListener('click', () => { d.remove(); empezar(2); });
        });
    }

    function final() {
      const [a, b] = G.res, mx = Math.max(a.casas, b.casas, 1);
      const barra = (l, v, p) => `<div><span>${l}</span><span class="tr"><i${p ? ' class="p"' : ''} style="width:${Math.max(2, v / mx * 100).toFixed(1)}%"></i></span><span>${v}</span></div>`;
      ctx.fin({
        cara: 'bucle',
        titulo: 'Plano, fábrica y familia, sobre lo mismo.',
        texto: `Con el plano por WhatsApp entregaste ${a.casas === 1 ? 'una casa' : a.casas + ' casas'}; con Nu Home 360, ${b.casas === 1 ? 'una' : b.casas}. Así trabaja Nu Home 360: el cotizador arma la casa sobre el terreno, la fábrica sigue su carta Gantt con alertas tempranas y cada familia sigue su casa en su portal.`,
        stats: [[`${a.casas} → ${b.casas}`, 'casas entregadas: por WhatsApp y con Nu Home 360'], [`${a.retr} → ${b.retr}`, 'retrabajos'], [`${a.bodega} → ${b.bodega}`, 'módulos a bodega']],
        extra: `<p class="jv-msg">Casas entregadas en el minuto</p><div class="jv-barras">${barra('Plano por WhatsApp', a.casas, true)}${barra('Nu Home 360', b.casas)}</div><p class="jv-nota">Planos y familias son de ejemplo.</p>`,
        datos: { whatsapp: a, nuhome: b }
      });
    }

    cinta.addEventListener('click', e => {
      const b = e.target.closest('.nu-pz');
      if (!b || !G.vivo) return;
      const id = +b.dataset.id;
      S.sel = S.sel === id ? null : id;
      cinta.querySelectorAll('.nu-pz').forEach(x => x.classList.toggle('sel', +x.dataset.id === S.sel));
    });
    lote.addEventListener('click', e => { const g = e.target.closest('.nu-slot'); if (g) colocar(+g.dataset.i); });
    lote.addEventListener('keydown', e => { const g = e.target.closest('.nu-slot'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); colocar(+g.dataset.i); } });

    // Detrás de la portada, una casa a medio armar
    nuevo(1);
    S.idx = 3;
    nuevaCasa();
    S.casa.slots[0].puesto = true; S.casa.slots[2].puesto = true;
    pintarLote();
    ctx.intro({
      cara: 'bucle',
      titulo: 'Del plano a la casa.',
      texto: 'Llegan los planos de las familias y la fábrica manda los módulos por la cinta. Tú armas las casas.',
      pasos: [
        'Toca un módulo de la cinta y después su lugar en el radier, según el plano. La foto puede venir girada: guíate por la N.',
        'Si lo pones donde no va, pierdes 2 segundos. Y la familia puede cambiar de idea.',
        'Son dos vueltas de un minuto: primero con el plano por WhatsApp, después con Nu Home 360.'
      ],
      boton: 'Abrir la fábrica'
    }, () => empezar(1));

    return { stop() { G.muerto = true; G.vivo = false; cancelAnimationFrame(G.raf); G.timers.forEach(clearTimeout); } };
  };

  /* Las demostraciones, con la mano de demo.js: antes de la vuelta 1 (nuhome) y antes de la 2 (nuhome2). El Refugio: un
     living y un dormitorio, el plano, el radier y la cinta con los dos módulos. Cada vuelta del guion parte de cero. */
  const REFUGIO = [{ x: 0, y: 0, d: 'x', t: 'living', i: 0 }, { x: 0, y: 1, d: 'x', t: 'dorm', i: 1 }];
  const ESC_DEMO = (cot) => {
    const J = iso(21, 82, 40), X0 = 1, Y0 = 0.5;
    let lote = J.caja(0, 0, -0.25, 4, 3.4, 0.25, { t: '#BFCB9E', l: '#8E7A5E', r: '#76654D' });
    lote += `<polyline points="${J.pts([J.P(0.02, 3.4, 0.3), J.P(0.02, 0.02, 0.3), J.P(4, 0.02, 0.3)])}" stroke="#1B1B1B" stroke-width="1.3" fill="none"/>`;
    for (let x = 0; x <= 4; x += 0.5) lote += `<polyline points="${J.pts([J.P(x, 0.02, 0), J.P(x, 0.02, 0.3)])}" stroke="#1B1B1B" stroke-width="1.1"/>`;
    for (let y = 0.5; y <= 3.4; y += 0.5) lote += `<polyline points="${J.pts([J.P(0.02, y, 0), J.P(0.02, y, 0.3)])}" stroke="#1B1B1B" stroke-width="1.1"/>`;
    lote += J.caja(X0, Y0, 0, 2, 2, 0.06, { t: '#E7E5E0', l: '#C9C6BF', r: '#B3B0A8' });
    const slot = m => [J.P(X0 + m.x, Y0 + m.y, 0.06), J.P(X0 + m.x + 2, Y0 + m.y, 0.06), J.P(X0 + m.x + 2, Y0 + m.y + 1, 0.06), J.P(X0 + m.x, Y0 + m.y + 1, 0.06)];
    REFUGIO.forEach((m, i) => {
      lote += `<polygon class="dnu-s s${i + 1}" points="${J.pts(slot(m))}" fill="none" stroke="#0B0B0B" stroke-width="1.3" stroke-dasharray="4 3"/>`;
      if (cot) { const [cx, cy] = J.P(X0 + m.x + 1, Y0 + m.y + 0.5, 0.06); lote += `<g class="dnu-n s${i + 1}n"><circle cx="${f1(cx)}" cy="${f1(cy - 2)}" r="7" fill="#0B0B0B"/><text x="${f1(cx)}" y="${f1(cy + 1.5)}" text-anchor="middle" class="nu-num" style="font-size:9px">${i + 1}</text></g>`; }
    });
    REFUGIO.forEach((m, i) => { lote += `<g class="dnu-m m${i + 1}">${modulo(J, m, X0 + m.x, Y0 + m.y, 0.06)}</g>`; });
    const [nx, ny] = J.P(3.7, 0.2);
    lote += `<text x="${f1(nx)}" y="${f1(ny + 3)}" class="nu-pn" style="font-size:10px">N</text>`;
    let plano;
    if (cot) { const p = planoCotizador(REFUGIO, 16); plano = `<div class="dnu-hoja cot"><svg viewBox="0 0 ${p.W} ${p.H}" aria-hidden="true">${p.s}</svg></div>`; }
    else { const p = planoFoto('Refugio', REFUGIO, 40); plano = `<div class="dnu-hoja" style="transform:rotate(-86deg)"><svg viewBox="0 0 ${p.W} ${p.H}" aria-hidden="true">${p.s}</svg></div>`; }
    const pieza = (cls, t, k) => `<b class="dnu-pz ${cls}">${k ? `<span class="nu-pz-k">${k}</span>` : ''}<svg viewBox="0 0 88 52" aria-hidden="true">${modulo(I3, { d: 'x', t }, 0, 0, 0)}</svg><span>${TIPOS[t]}</span></b>`;
    const piezas = cot ? pieza('pz-l', 'living', 1) + pieza('pz-d', 'dorm', 2) : pieza('pz-d', 'dorm') + pieza('pz-l', 'living');
    return `<div class="dnu${cot ? ' cot' : ''}">
      <div class="dnu-plano">${plano}<small>${cot ? 'Del cotizador' : 'Foto por WhatsApp'}</small></div>
      <div class="dnu-der"><svg class="dnu-lote" viewBox="0 0 176 128" aria-hidden="true">${lote}</svg><div class="dnu-cinta">${piezas}</div></div>
      ${cot ? '<span class="dnu-info"><strong>Cotizador · Nu Home 360</strong>Cambio recibido antes de fabricar.</span>' : '<span class="dnu-wa"><strong>WhatsApp · familia Soto</strong>«¿Y si el dormitorio es un baño?»</span>'}
    </div>`;
  };
  const D = window.BP_DEMOS = window.BP_DEMOS || {};
  D.nuhome = {
    dur: 11200,
    get html() { return ESC_DEMO(false); },
    pasos: [[100, 'txt', 'Mira el plano: qué módulo va en cada lugar. Guíate por la N.'], [1300, 'ir', '.pz-d'], [1800, 'toca'], [1850, 'clase', '.pz-d', 'sel'],
      [1900, 'txt', 'Toma un módulo de la cinta: el dormitorio.'], [2800, 'ir', '.s1'], [3300, 'toca'], [3350, 'clase', '.s1', 'mal'],
      [3400, 'txt', 'Ahí va el living: no calza y pierdes 2 segundos.'], [4000, 'quita', '.s1', 'mal'],
      [4600, 'ir', '.s2'], [5100, 'toca'], [5150, 'clase', '.pz-d', 'fue'], [5150, 'clase', '.m2', 'cae'], [5150, 'clase', '.s2', 'ok'],
      [5200, 'txt', 'En su lugar: la grúa lo baja.'], [6100, 'ir', '.pz-l'], [6600, 'toca'], [6650, 'clase', '.pz-l', 'sel'],
      [7300, 'ir', '.s1'], [7800, 'toca'], [7850, 'clase', '.pz-l', 'fue'], [7850, 'clase', '.m1', 'cae'], [7850, 'clase', '.s1', 'ok'],
      [7900, 'txt', '¡Casa entregada!'], [8700, 'fuera'], [8800, 'clase', '.dnu-wa', 've'],
      [8850, 'txt', 'Ojo: la familia puede cambiar de idea por WhatsApp, con la casa armada.']]
  };
  D.nuhome2 = {
    dur: 9400,
    get html() { return ESC_DEMO(true); },
    pasos: [[100, 'txt', 'El plano sale del cotizador: cada lugar dice qué va y en qué orden.'], [1200, 'ir', '.pz-l'], [1700, 'toca'], [1750, 'clase', '.pz-l', 'sel'],
      [1800, 'txt', 'La fábrica manda los módulos en orden: primero el 1.'], [2700, 'ir', '.s1'], [3200, 'toca'],
      [3250, 'clase', '.pz-l', 'fue'], [3250, 'clase', '.m1', 'cae'], [3250, 'clase', '.s1', 'ok'], [3250, 'clase', '.s1n', 'ok'],
      [3300, 'txt', 'El 1 va en el 1.'], [4200, 'ir', '.pz-d'], [4700, 'toca'], [4750, 'clase', '.pz-d', 'sel'],
      [5400, 'ir', '.s2'], [5900, 'toca'], [5950, 'clase', '.pz-d', 'fue'], [5950, 'clase', '.m2', 'cae'], [5950, 'clase', '.s2', 'ok'], [5950, 'clase', '.s2n', 'ok'],
      [6000, 'txt', '¡Casa entregada, sin desarmar nada!'], [6800, 'fuera'], [6900, 'clase', '.dnu-info', 've'],
      [6950, 'txt', 'Si la familia cambia algo, entra antes de fabricar.']]
  };
})();
