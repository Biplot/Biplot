/* La visita: recorrer BiPlot HQ resolviendo un problema de ejemplo de punta a punta. Cada sala es un paso del motor;
   al llegar, quien lo lleva te pone a hacerlo (un minijuego) y al terminar ves por qué se hace y qué mejora.
   Al final, la guía con los diez pasos. El dibujo de la oficina es el de biplot.cl/oficina, sin gente;
   el equipo (elenco.js) camina encima. Coordenadas del mundo como en escena.js: x abajo a la derecha, y abajo a la izquierda. */
{
  const E = window.Elenco, PER = window.VISITA_PERSONAS, D = window.VISITA_DATOS;
  const NS = 'http://www.w3.org/2000/svg';
  const VB = [-660, -150, 1450, 870];
  const ESC_ACTOR = 0.34;
  const P = (x, y, z = 0) => [(x - y) * 32, (x + y) * 16 - z * 39];
  const $ = s => document.querySelector(s);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const quieto = () => mq.matches;
  const espera = ms => new Promise(r => setTimeout(r, quieto() ? Math.min(ms, 120) : ms));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /* ── El piso: por dónde se camina (sale de las rutas del equipo en escena.js) ── */
  const NODOS = {
    E: [22.6, 19.3], R: [20.3, 17.6], F18: [18.2, 17.0], LR: [18.2, 15.1], V: [17.3, 15.0], F158: [15.8, 17.0], F11: [11.0, 17.2],
    F63: [6.3, 17.0], P4: [6.5, 18.2], D63: [6.3, 13.1], DP: [5.5, 13.1], DG: [4.9, 14.5], LD: [4.6, 12.6], X66: [6.6, 9.5], B96: [10.6, 9.5],
    DAT: [11.4, 7.1], BD: [10.4, 8.1], B12: [10.6, 12.7], BC: [10.45, 12.05], M112: [11.2, 13.4], M160: [16.0, 13.4],
    VAL: [16.5, 11.0], T116: [18.4, 11.6], TUB: [19.8, 10.6], T87: [18.4, 8.7], GRI: [16.5, 7.4], X66b: [6.6, 6.0],
    X32: [3.2, 5.9], EST: [3.3, 6.8], X765: [7.65, 5.6], X84: [8.4, 5.4], X84b: [8.4, 4.0], PL: [7.2, 4.0], MQ: [9.6, 4.0],
    X113: [11.3, 3.9], X1131: [11.3, 1.5], EH: [8.9, 1.5], AH: [7.1, 1.5], B110: [11.0, 6.3], B14: [14.0, 6.3], SET: [13.6, 3.8],
    B184: [18.4, 6.3], LAB: [18.6, 3.6], LL: [19.3, 2.9], B224: [22.4, 6.3], REU: [22.6, 3.6], AR: [21.2, 4.1], ET: [22.6, 9.6]
  };
  const ARISTAS = ('E-R R-F18 F18-LR F18-V F18-F158 F158-F11 F11-F63 F63-P4 F63-D63 D63-DP DP-DG DP-LD D63-X66 X66-B96 B96-DAT B96-BD ' +
    'B96-B12 B12-BC BC-B96 B12-M112 M112-M160 M160-F158 M160-VAL VAL-T116 M160-T116 T116-TUB T116-T87 T87-GRI T87-B184 X66-X66b X66b-X32 X32-EST ' +
    'X66b-X765 X765-X84 X84-X84b X84b-PL X84b-MQ X84b-X113 X113-X1131 X1131-EH EH-AH X84-B110 B110-B14 B14-SET B14-B184 B184-LAB ' +
    'LAB-LL B184-B224 B224-REU REU-AR B224-ET').split(' ').map(a => a.split('-'));
  const ADY = {};
  for (const k in NODOS) ADY[k] = [];
  ARISTAS.forEach(([a, b]) => { const d = dist(NODOS[a], NODOS[b]); ADY[a].push([b, d]); ADY[b].push([a, d]); });
  function ruta(desde, hasta) {
    const Dd = {}, prev = {}, Q = new Set(Object.keys(NODOS));
    for (const k of Q) Dd[k] = Infinity;
    Dd[desde] = 0;
    while (Q.size) {
      let u = null;
      for (const k of Q) if (u === null || Dd[k] < Dd[u]) u = k;
      Q.delete(u);
      if (u === hasta || Dd[u] === Infinity) break;
      for (const [v, w] of ADY[u]) if (Dd[u] + w < Dd[v]) { Dd[v] = Dd[u] + w; prev[v] = u; }
    }
    const out = [hasta];
    while (out[0] !== desde) { const p = prev[out[0]]; if (!p) return [desde, hasta]; out.unshift(p); }
    return out;
  }
  const masCerca = (x, y) => Object.keys(NODOS).reduce((m, k) => dist(NODOS[k], [x, y]) < dist(NODOS[m], [x, y]) ? k : m);

  /* ── Las salas: dónde se para quien visita, adónde mira la cámara y quién atiende ── */
  const SALAS = {
    recepcion: { n: 'Recepción', f: 'E0', quien: 'plotty', stop: 'R', foco: [20.4, 16.2] },
    diagnostico: { n: 'Sala de diagnóstico', f: 'E1', quien: 'lupe', stop: 'DG', foco: [3.9, 13.0] },
    planos: { n: 'Sala de planos', f: 'E2', quien: 'architect', stop: 'PL', foco: [7.4, 2.4] },
    datos: { n: 'Estación de datos', f: 'E3', quien: 'bucle', stop: 'DAT', foco: [10.4, 8.0] },
    maquinas: { n: 'Sala de máquinas', f: 'E4', quien: 'engine', stop: 'MQ', foco: [9.6, 2.2] },
    construccion: { n: 'Estación de diseño', f: 'E5', quien: 'grilla', stop: 'GRI', foco: [15.0, 8.0] },
    validacion: { n: 'Estación de validación', f: 'E6', quien: 'tamandua', stop: 'VAL', foco: [14.8, 12.0] },
    tubo: { n: 'Tubo a producción', f: 'E7', quien: 'engine', stop: 'TUB', foco: [21.2, 9.4] },
    laboratorio: { n: 'Laboratorio de métricas', f: 'E8', quien: 'lupe', stop: 'LAB', foco: [18.0, 2.6] },
    estanteria: { n: 'Estantería del núcleo', f: 'E9', quien: 'atlas', stop: 'EST', foco: [2.0, 7.4] },
    reuniones: { n: 'Sala de reuniones', f: 'Guía', g: 'Te llevas la guía', quien: 'architect', stop: 'REU', foco: [22.1, 2.6] },
    vitrina: { n: 'La vitrina', f: 'Casos', g: 'Otros problemas, el mismo método', quien: 'plotty', stop: 'V', foco: [18.1, 13.5], lado: true },
    muro: { n: 'Muro del equipo', f: 'Equipo', g: 'Quién hace qué', quien: null, stop: 'F11', foco: [11.0, 16.1], lado: true },
    set: { n: 'El set', f: 'Aby', g: 'Las preguntas de Aby', quien: 'aby', stop: 'SET', foco: [13.9, 2.6], lado: true },
    p404: { n: 'Puerta 404', f: '404', g: 'Nunca se abre', quien: null, stop: 'P4', foco: [4.4, 17.6], lado: true }
  };
  const MAIN = ['recepcion', 'diagnostico', 'planos', 'datos', 'maquinas', 'construccion', 'validacion', 'tubo', 'laboratorio', 'estanteria', 'reuniones'];
  for (const id in D.PASOS) SALAS[id].g = D.PASOS[id].t;
  const LADO = ['vitrina', 'muro', 'set', 'p404'];
  const CASA = {
    plotty: [20.4, 15.25], lupe: [18.2, 15.1], architect: [7.1, 1.5], engine: [8.9, 1.5], grilla: [15.4, 8.1],
    bucle: [10.45, 12.05], tamandua: [15.4, 12.05], aby: [13.8, 2.5], atlas: [1.75, 7.2]
  };
  const CASA_NODO = { lupe: 'LR', architect: 'AH', engine: 'EH', bucle: 'BC' };
  const MIRA = { lupe: false, architect: true, engine: false, grilla: true, bucle: true, tamandua: true, aby: true, atlas: true, plotty: false };
  const MINIS = {
    cronometro: { n: 'Cronómetro', g: 'E1 · Medir antes de cambiar', cara: 'lupe' },
    caminos: { n: 'Al aire: ¿qué camino?', g: 'E2 · Elegir el camino más simple', cara: 'architect' },
    planilla: { n: 'final_final_v3.xlsx', g: 'E3 · Limpiar los datos', cara: 'bucle' },
    linea: { n: 'La Línea', g: 'E4 · Armar el esqueleto', cara: 'engine' },
    lunes: { n: 'El Lunes', g: 'E5 · Construir por rebanadas', cara: 'grilla' },
    bichos: { n: 'Cázalo antes', g: 'E6 · Romperlo antes de entregarlo', cara: 'tamandua' },
    cosecha: { n: 'La estantería', g: 'E9 · Guardar lo que sirve', cara: 'atlas' },
    // Los juegos de las empresas (juegos/fundos.js y juegos/nuhome.js): no son un paso, se juegan sueltos desde su máquina
    fundos: { n: 'Día de visitas', g: 'Fundos 360', cara: 'engine' },
    nuhome: { n: 'Del plano a la casa', g: 'Nu Home 360', cara: 'bucle' }
  };

  /* ── Estado (lo que se guarda para volver donde quedaste) ── */
  let S = { modo: null, fig: Math.random() < 0.5 ? 'clienta' : 'cliente', hechas: [], R: {}, donde: 'E' };

  /* ── El escenario ── */
  const app = $('#app'), escena = $('#escena'), mundo = $('#mundo'), capa = $('#capa');
  const gAct = capa.querySelector('.actores'), gPins = capa.querySelector('.pins'), gFx = capa.querySelector('.efectos');
  capa.querySelector('defs').innerHTML = E.defs().replace(/^<defs>|<\/defs>$/g, '') + PER.defs;
  $('#marca').innerHTML = `<svg viewBox="0 -148 478.2 149.49" role="img" aria-label="BiPlot">${E.logotipo}</svg>`;

  // Avatares para el diálogo: cabeza y torso de cada integrante; las mascotas, enteras (como en oficina.js)
  {
    const sp = document.createElementNS(NS, 'svg');
    sp.setAttribute('class', 'sprites'); sp.setAttribute('aria-hidden', 'true');
    sp.innerHTML = E.defs() + E.ids.concat(E.mascotas).map(id => {
      const a = E.alto[id], w = E.ancho[id], masc = E.mascotas.includes(id);
      const vb = masc ? [-w / 2 - 8, -a - 8 - (w - a) / 2 * (w > a ? 1 : 0), w + 16, Math.max(w, a) + 16] : [-66, -a - 4, 132, 132];
      return `<symbol id="av-${id}" viewBox="${vb.map(Math.round).join(' ')}">${E.svg(id).replace('class="pj ', 'class="pj pj-retrato ')}</symbol>`;
    }).join('');
    document.body.appendChild(sp);
  }
  const avatar = id => `<svg class="av" viewBox="0 0 100 100" aria-hidden="true"><use href="#av-${id}" width="100" height="100"/></svg>`;

  /* ── Gente: el equipo y quien visita ── */
  const ENT = {};
  function crearActor(id) {
    const g = document.createElementNS(NS, 'g');
    const z = (E.flota && E.flota[id]) || 0, sube = z * 39 / ESC_ACTOR;
    g.setAttribute('class', 'actor');
    g.dataset.actor = id;
    g.innerHTML = (z ? '<ellipse cx="0" cy="0" rx="62" ry="24" fill="#14161B" opacity=".32"/>' : '') +
      `<g class="actor-dir"><g class="actor-anda">${z ? `<g transform="translate(0 ${-sube.toFixed(1)})">${E.svg(id)}</g>` : E.svg(id)}</g></g>` +
      `<rect class="actor-hit" x="-80" y="${-(E.alto[id] + sube + 10)}" width="160" height="${E.alto[id] + sube + 20}" rx="30"/>`;
    gAct.appendChild(g);
    const a = { id, g, x: CASA[id][0], y: CASA[id][1], der: true, nodo: CASA_NODO[id] || null, visita: false };
    ENT[id] = a;
    poner(a, a.x, a.y);
    mirar(a, MIRA[id] !== false);
  }
  function crearVisita() {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'actor visita');
    g.innerHTML = '<g class="actor-anda"><g class="vis-cuerpo"></g></g><g class="vis-tag"><rect x="-17" y="-104" width="34" height="19" rx="9.5"/><text x="0" y="-90.5" text-anchor="middle">Tú</text></g>';
    gAct.appendChild(g);
    const v = { id: 'tu', g, x: NODOS.E[0], y: NODOS.E[1], der: false, nodo: 'E', visita: true };
    ENT.tu = v;
    vestir(v);
    poner(v, v.x, v.y);
  }
  function vestir(v) { v.g.querySelector('.vis-cuerpo').innerHTML = PER[S.fig][v.der ? 'd' : 'i']; }
  function poner(a, x, y) {
    a.x = x; a.y = y;
    const p = P(x, y);
    a.g.setAttribute('transform', a.visita ? `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})` : `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${ESC_ACTOR})`);
  }
  function mirar(a, der) {
    if (a.der === der) return;
    a.der = der;
    if (a.visita) vestir(a);
    else a.g.querySelector('.actor-dir').setAttribute('transform', der ? '' : 'scale(-1 1)');
  }
  const mirarA = (a, b) => mirar(a, P(b.x, b.y)[0] > P(a.x, a.y)[0]);
  function ordenar() {
    const lista = Object.values(ENT).sort((a, b) => (a.x + a.y) - (b.x + b.y));
    let i = 0;
    for (const a of lista) { if (gAct.children[i] !== a.g) gAct.insertBefore(a.g, gAct.children[i] || null); i++; }
  }

  /* ── Caminar ── */
  const MOV = new Set();
  function caminar(a, destino, vel = 3.4) {
    const desde = a.nodo || masCerca(a.x, a.y);
    const pts = ruta(desde, destino).map(k => NODOS[k]);
    pts[0] = [a.x, a.y];
    if (a.nodo !== desde) pts.splice(1, 0, NODOS[desde]);
    a.nodo = null;
    return new Promise(res => {
      [...MOV].forEach(m => { if (m.a === a) { MOV.delete(m); m.res(); } });
      if (quieto()) { const [x, y] = NODOS[destino]; poner(a, x, y); a.nodo = destino; ordenar(); res(); return; }
      a.g.classList.add('camina');
      MOV.add({ a, pts, i: 1, vel, res, destino });
    });
  }
  function pasoMov(dt) {
    let algo = false;
    for (const m of [...MOV]) {
      algo = true;
      let paso = m.vel * dt;
      while (paso > 0 && m.i < m.pts.length) {
        const [tx, ty] = m.pts[m.i], dx = tx - m.a.x, dy = ty - m.a.y, d = Math.hypot(dx, dy);
        if (d > 0.01) mirar(m.a, (dx - dy) > 0);
        if (d <= paso) { poner(m.a, tx, ty); paso -= d; m.i++; } else { poner(m.a, m.a.x + dx / d * paso, m.a.y + dy / d * paso); paso = 0; }
      }
      if (m.i >= m.pts.length) { MOV.delete(m); m.a.nodo = m.destino; m.a.g.classList.remove('camina'); m.res(); }
    }
    if (algo) ordenar();
  }

  /* ── Cámara ── */
  const cam = { cur: { x: 0, y: 220, s: 0.8 }, obj: { x: 0, y: 220, s: 0.8 }, sigue: null, w: 0, h: 0 };
  function medidas() {
    const W = escena.clientWidth, H = escena.clientHeight, d = $('#dialogo'), po = $('#portada');
    let X0 = 0, Wv = W, Hv = H;
    if (!d.hidden) {
      const arriba = d.offsetTop - 10, der = W - (d.offsetLeft + d.offsetWidth) - 16;
      if (der >= 380 && der * H > W * arriba * 1.15) { X0 = W - der; Wv = der; } else Hv = arriba;
    }
    if (!po.hidden && innerWidth < 900) Hv = Math.min(Hv, po.offsetTop - 8);
    return { W, H, X0, Wv: Math.max(200, Wv), Hv: Math.max(160, Hv) };
  }
  const zoomSala = m => Math.max(0.9, Math.min(1.7, m.Wv / 330, m.Hv / 300));
  const zoomVista = m => { const s = Math.min(m.W / VB[2], m.Hv / VB[3]); return m.W < 700 ? Math.max(s, m.Hv / VB[3] * 0.95) : s * 1.04; };
  let kPin = '';
  function aplicar() {
    const m = medidas(), c = cam.cur;
    const ww = VB[2] * c.s, hh = VB[3] * c.s;
    let tx = m.X0 + m.Wv / 2 - (c.x - VB[0]) * c.s, ty = m.Hv / 2 - (c.y - VB[1]) * c.s;
    tx = ww <= m.Wv ? m.X0 + (m.Wv - ww) / 2 : Math.min(m.X0, Math.max(m.X0 + m.Wv - ww, tx));
    ty = hh <= m.Hv ? (m.Hv - hh) / 2 : Math.min(0, Math.max(m.Hv - hh, ty));
    mundo.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${c.s.toFixed(4)})`;
    // los puntos de las salas crecen menos que la oficina al acercarse
    const k = (1 / Math.sqrt(c.s)).toFixed(2);
    if (k !== kPin) { kPin = k; capa.style.setProperty('--k', k); }
  }
  function enfocar(x, y, s, sigue = null) {
    const p = P(x, y, 1);
    cam.obj = { x: p[0], y: p[1], s };
    cam.sigue = sigue;
  }
  function enfocarSala(id) {
    const s = SALAS[id], m = medidas();
    enfocar(s.foco[0] * 0.6 + NODOS[s.stop][0] * 0.4, s.foco[1] * 0.6 + NODOS[s.stop][1] * 0.4, zoomSala(m));
  }
  function verTodo() { const m = medidas(); cam.obj = { x: 64, y: 285, s: zoomVista(m) }; cam.sigue = null; }
  function pasoCam(dt) {
    if (cam.sigue) { const p = P(cam.sigue.x, cam.sigue.y, 1); cam.obj.x = p[0]; cam.obj.y = p[1]; }
    const k = quieto() || cam.arrastre ? 1 : 1 - Math.exp(-dt * 4.2);
    const c = cam.cur, o = cam.obj;
    c.x += (o.x - c.x) * k; c.y += (o.y - c.y) * k; c.s += (o.s - c.s) * k;
    aplicar();
  }
  let ult = performance.now();
  function bucle(now) {
    const dt = Math.min(0.05, (now - ult) / 1000);
    ult = now;
    pasoMov(dt);
    pasoCam(dt);
    requestAnimationFrame(bucle);
  }

  // Arrastrar para mirar la oficina
  {
    let ini = null;
    escena.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button, .pin, .actor, .dialogo, .portada, .zoom, .sig')) return;
      ini = { x: e.clientX, y: e.clientY, cx: cam.obj.x, cy: cam.obj.y, id: e.pointerId, mov: false };
    });
    addEventListener('pointermove', e => {
      if (!ini || e.pointerId !== ini.id) return;
      const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
      if (!ini.mov && Math.hypot(dx, dy) < 6) return;
      ini.mov = true; cam.sigue = null; cam.arrastre = true;
      cam.obj.x = ini.cx - dx / cam.cur.s; cam.obj.y = ini.cy - dy / cam.cur.s;
      escena.classList.add('arrastra');
    });
    const fin = () => {
      if (!ini) return;
      ini = null; cam.arrastre = false; escena.classList.remove('arrastra');
      // que lo que se ve quede dentro de la oficina
      const m = medidas(), s = cam.cur.s;
      const lim = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v));
      cam.obj.x = lim(cam.obj.x, VB[0] + m.Wv / 2 / s, VB[0] + VB[2] - m.Wv / 2 / s);
      cam.obj.y = lim(cam.obj.y, VB[1] + m.Hv / 2 / s, VB[1] + VB[3] - m.Hv / 2 / s);
    };
    addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  }
  $('#z-mas').addEventListener('click', () => { cam.sigue = null; cam.obj.s = Math.min(3, cam.obj.s * 1.3); });
  $('#z-menos').addEventListener('click', () => { cam.sigue = null; cam.obj.s = Math.max(zoomVista(medidas()) * 0.9, cam.obj.s / 1.3); });
  $('#z-todo').addEventListener('click', verTodo);
  $('#z-tu').addEventListener('click', () => { const v = ENT.tu; enfocar(v.x, v.y, zoomSala(medidas())); });

  /* ── Los puntos de cada sala ── */
  function pintarPins() {
    const sig = siguiente();
    gPins.innerHTML = MAIN.concat(LADO).map(id => {
      const s = SALAS[id], [px, py] = P(s.foco[0], s.foco[1], 3.1), [fx, fy] = P(s.foco[0], s.foco[1], 0.05);
      const est = hecha(id) ? 'hecha' : id === sig ? 'sig' : abierta(id) ? 'abierta' : 'bloq';
      const quien = s.quien ? D.EQUIPO[s.quien].n : '';
      const tag = id === sig ? `<g class="pin-tag"><rect x="16" y="-12" width="${(s.n.length * 6.1 + 22).toFixed(0)}" height="24" rx="12"/><text x="27" y="4.2">${esc(s.n)}</text></g>` : '';
      return `<g class="pin ${est}${s.lado ? ' lado' : ''}" data-sala="${id}" role="button" tabindex="0" aria-label="${esc(`${s.n}${quien ? ', con ' + quien : ''}: ${s.g}. ${est === 'hecha' ? 'Hecha.' : est === 'bloq' ? 'Todavía no.' : ''}`)}">
        <line x1="${px}" y1="${py + 12}" x2="${fx}" y2="${fy}"/><ellipse cx="${fx}" cy="${fy}" rx="9" ry="4.5"/>
        <g transform="translate(${px} ${py})"><g class="pin-esc">${id === sig ? '<circle class="onda" r="14"/>' : ''}${s.lado ? `<rect class="bola" x="${-(s.f.length * 3 + 8)}" y="-10" width="${s.f.length * 6 + 16}" height="20" rx="10"/>` : '<circle class="bola" r="13"/>'}<text y="${s.lado ? 3.3 : 3.6}" text-anchor="middle">${esc(s.f)}</text>${est === 'hecha' ? '<g class="ok" transform="translate(10 -10)"><circle r="6"/><path d="M-2.6 0l1.8 1.9 3.4-3.6"/></g>' : ''}${tag}</g></g>
        <title>${esc(s.n + (quien ? ' · ' + quien : '') + ' · ' + s.g)}</title></g>`;
    }).join('');
  }
  gPins.addEventListener('click', e => { const p = e.target.closest('.pin'); if (p) irA(p.dataset.sala); });
  gPins.addEventListener('keydown', e => { const p = e.target.closest('.pin'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); irA(p.dataset.sala); } });
  gAct.addEventListener('click', e => {
    const a = e.target.closest('.actor');
    if (!a || !a.dataset.actor) return;
    const id = a.dataset.actor;
    const sala = [siguiente()].concat(MAIN, LADO).find(k => k && SALAS[k].quien === id && (abierta(k) || hecha(k)));
    if (sala) irA(sala); else aviso(`${D.EQUIPO[id].n}: «${D.FRASES[id]}»`);
  });

  /* ── Reglas del recorrido ── */
  const hecha = id => S.hechas.includes(id);
  function siguiente() {
    if (!S.modo) return null;
    return MAIN.find(id => !hecha(id)) || null;
  }
  // Los pasos van en orden (cada uno se apoya en el anterior); los hechos se pueden repetir
  function abierta(id) {
    if (!S.modo) return false;
    if (hecha(id) || id === siguiente() || id === 'recepcion') return true;
    return !!SALAS[id].lado && hecha('recepcion');
  }

  /* ── Diálogo ── */
  const dl = $('#dialogo');
  let resDialogo = null;
  function hablar(o) {
    return new Promise(res => {
      resDialogo = res;
      const q = o.quien ? D.EQUIPO[o.quien] : null;
      dl.innerHTML = `
        <div class="dl-quien">${q ? avatar(o.quien) : ''}<div><b>${esc(q ? q.n : o.titulo || '')}</b><small>${esc(q ? q.rol : o.sub || '')}</small></div></div>
        <div class="dl-txt">${o.html || `<p>${esc(o.texto)}</p>`}</div>
        ${o.cuerpo || ''}
        ${o.multi ? `<div class="dl-multi" role="group" aria-label="${esc(o.multi.label || 'Elige')}">${o.multi.items.map(it => `<button type="button" class="dl-chk" aria-pressed="${it.on ? 'true' : 'false'}" data-k="${esc(it.k)}"><i></i><span>${esc(it.t)}${it.s ? `<small>${esc(it.s)}</small>` : ''}</span></button>`).join('')}</div>` : ''}
        ${o.pie || ''}
        <div class="dl-ops">${(o.ops || []).map((b, i) => `<button type="button" class="dl-op${b.b ? ' p' : ''}${b.sec ? ' s' : ''}" data-k="${esc(b.k)}"${((o.multi && o.multi.todas) || o.bloq) && b.b ? ' disabled' : ''}>${esc(b.t)}${b.s ? `<small>${esc(b.s)}</small>` : ''}</button>`).join('')}</div>`;
      dl.hidden = false;
      dl.classList.remove('entra'); void dl.offsetWidth; dl.classList.add('entra');
      $('#sig').hidden = true;
      const sel = new Set((o.multi ? o.multi.items.filter(i => i.on).map(i => i.k) : []));
      const revisar = () => { if (o.multi && o.multi.todas) dl.querySelectorAll('.dl-op.p').forEach(b => { b.disabled = sel.size < o.multi.items.length; }); };
      dl.querySelectorAll('.dl-chk').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k, on = !sel.has(k);
        on ? sel.add(k) : sel.delete(k);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (o.multi.alTocar) o.multi.alTocar(k, on, b);
        revisar();
      }));
      revisar();
      dl.querySelectorAll('.dl-op').forEach(b => b.addEventListener('click', () => {
        resDialogo = null;
        res(o.multi ? { k: b.dataset.k, sel: [...sel] } : b.dataset.k);
      }));
      if (o.alMontar) o.alMontar(dl);
      const f = dl.querySelector('.dl-op.p:not([disabled]), .dl-chk, .dl-op');
      if (f && !o.sinFoco) f.focus({ preventScroll: true });
      if (salaActual) enfocarSala(salaActual);
    });
  }
  function callar() { dl.hidden = true; dl.innerHTML = ''; pintarSig(); }
  let avisoT = 0;
  function aviso(t) {
    const el = $('#aviso');
    el.textContent = t; el.hidden = false;
    clearTimeout(avisoT);
    avisoT = setTimeout(() => { el.hidden = true; }, 3200);
  }

  /* ── El minijuego, encima de la oficina ── */
  const jv = $('#jv'), jmain = jv.querySelector('.jv-main');
  let J = null;
  function jugar(id, opciones = {}) {
    return new Promise(res => {
      const info = MINIS[id];
      const cara = c => c ? `<img class="jv-cara" src="../../assets/oficina/caras/${c}.webp" alt="">` : '';
      let inst = null;
      const cerrar = d => {
        if (!J) return;
        J = null;
        if (inst && inst.stop) inst.stop();
        jmain.innerHTML = '';
        jv.classList.remove('on');
        app.inert = false;
        document.documentElement.classList.remove('jugando');
        res(d);
      };
      const pantalla = (html, alMontar) => {
        const d = document.createElement('div');
        d.className = 'jv-pant';
        d.innerHTML = `<div class="jv-card">${html}</div>`;
        jmain.appendChild(d);
        if (alMontar) alMontar(d);
        const f = d.querySelector('button');
        if (f) f.focus({ preventScroll: true });
        return d;
      };
      const ctx = {
        esc, pantalla, opciones,
        intro(o, go) {
          const pa = opciones.paso;
          if (pa) o = Object.assign({}, o, { titulo: pa.titulo, texto: pa.texto, cara: pa.cara || o.cara });
          const demo = o.demo || (window.BP_DEMOS && window.BP_DEMOS[id]);
          pantalla(`${pa ? `<p class="jv-k">${esc(pa.k)}</p>` : ''}${cara(o.cara)}<h3>${esc(o.titulo)}</h3><p>${esc(o.texto)}</p>${demo ? '<div class="jv-demo" aria-hidden="true"></div>' : ''}<ol class="jv-pasos">${o.pasos.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="jv-fila${demo ? ' jv-pega' : ''}"><button type="button" class="jv-go">${esc(o.boton || 'Empezar')}</button><button type="button" class="jv-go b" data-y="saltar">${opciones.libre ? 'Volver a la sala de juegos' : 'Saltar este minijuego'}</button></div>`,
            d => {
              if (demo && window.BP_DEMO) { d.querySelector('.jv-card').classList.add('con-demo'); window.BP_DEMO(d.querySelector('.jv-demo'), demo); }
              d.querySelector('.jv-go').addEventListener('click', () => { d.remove(); go(); });
              d.querySelector('[data-y=saltar]').addEventListener('click', () => cerrar(null));
            });
        },
        fin(o) {
          const pa = opciones.paso;
          pantalla(`${cara(o.cara)}<h3>${esc(o.titulo)}</h3><p>${esc(o.texto)}</p><div class="jv-stats">${o.stats.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>${o.extra || ''}
            ${pa ? porque(pa.id, true) : ''}
            <div class="jv-fila jv-pega">${opciones.libre ? `<button type="button" class="jv-go" data-y="volver">Volver a la sala de juegos</button><button type="button" class="jv-go b" data-y="visita">Jugar La visita completa</button><button type="button" class="jv-go b" data-y="otra">Jugar de nuevo</button>`
              : `${pa && pa.sig ? `<button type="button" class="jv-go" data-y="sig">${esc(pa.sig)} →</button>` : ''}<button type="button" class="jv-go${pa && pa.sig ? ' b' : ''}" data-y="volver">Volver a la oficina</button><button type="button" class="jv-go b" data-y="otra">Jugar de nuevo</button>`}</div>`,
            d => {
              const sg = d.querySelector('[data-y=sig]'), vi = d.querySelector('[data-y=visita]');
              if (sg) sg.addEventListener('click', () => cerrar(Object.assign({}, o.datos, { _ir: true })));
              if (vi) vi.addEventListener('click', () => cerrar({ _visita: true }));
              d.querySelector('[data-y=volver]').addEventListener('click', () => cerrar(o.datos || {}));
              d.querySelector('[data-y=otra]').addEventListener('click', montar);
            });
        }
      };
      function montar() { if (inst && inst.stop) inst.stop(); jmain.innerHTML = ''; inst = window.BP_JUEGOS[id](jmain, ctx) || null; }
      J = { montar, saltar: () => cerrar(null) };
      jv.querySelector('.jv-tit b').textContent = info.n;
      jv.querySelector('.jv-tit small').textContent = info.g;
      jv.querySelector('[data-x=cerrar]').textContent = opciones.libre ? 'Salir' : 'Saltar';
      jv.querySelector('.jv-bar img').src = `../../assets/oficina/caras/${info.cara}.webp`;
      jv.classList.add('on');
      app.inert = true;
      document.documentElement.classList.add('jugando');
      montar();
    });
  }
  jv.querySelector('[data-x=reiniciar]').addEventListener('click', () => J && J.montar());
  jv.querySelector('[data-x=cerrar]').addEventListener('click', () => J && J.saltar());
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (J) J.saltar();
    else if (!$('#plano').hidden) cerrarGuia();
    else if (app.classList.contains('cp-abierta')) carpeta(false);
  });

  /* ── Moverse por la oficina ── */
  let ocupado = false, salaActual = null;
  async function irA(id) {
    if (J) return;
    if (ocupado) { if (!dl.hidden) aviso('Termina esta conversación primero.'); return; }
    if (!S.modo) { aviso('Primero toca «Empezar».'); return; }
    if (!abierta(id)) {
      const sig = siguiente();
      aviso(hecha('recepcion') ? `Los pasos van en orden. Ahora toca: ${SALAS[sig].f} · ${SALAS[sig].g}.` : 'Primero pasa por la recepción: Plotty te muestra el caso.');
      return;
    }
    ocupado = true;
    carpeta(false);
    callar();
    $('#sig').hidden = true;
    const v = ENT.tu, s = SALAS[id];
    if (v.nodo !== s.stop) {
      cam.obj.s = Math.min(cam.obj.s, zoomSala(medidas()) * 0.82);
      cam.sigue = v;
      await caminar(v, s.stop);
    }
    S.donde = s.stop;
    if (s.quien && ENT[s.quien]) { mirarA(v, ENT[s.quien]); mirarA(ENT[s.quien], v); }
    else mirar(v, P(s.foco[0], s.foco[1])[0] > P(v.x, v.y)[0]);
    salaActual = id;
    enfocarSala(id);
    let r;
    try { r = await GESTION[id](); } catch (err) { console.error(err); }
    ocupado = false;
    salaActual = null;
    guardar();
    pintarTodo();
    if (r === 'ir') { const k = siguiente(); if (k) irA(k); }
    else if (r && SALAS[r]) irA(r);
  }
  function terminar(id) { if (!hecha(id)) S.hechas.push(id); pintarTodo(); guardar(); }

  /* ── Las gestiones: llegar, hacerlo y ver por qué ── */
  const PA = D.PASOS;
  const etiquetaSig = k => k === 'reuniones' ? 'Ir por la guía' : `Siguiente: ${SALAS[k].g}`;
  const lugar = k => `${SALAS[k].f} · ${SALAS[k].n}${SALAS[k].quien ? ', con ' + D.EQUIPO[SALAS[k].quien].n : ''}`;
  const proximo = id => MAIN.find(k => k !== id && !hecha(k));
  const num = v => Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');

  // El porqué de un paso: la lección, y cómo queda sin el paso y con él
  function porque(id, juego) {
    const p = PA[id];
    if (!p || !p.sin) return '';
    const c = juego ? 'jv' : 'dl';
    return `<div class="${c}-porque"><p class="${c}-lec"><span>Por qué este paso</span>${esc(p.lec)}</p>${id === 'planos' ? evalEjemplo(c) : ''}
      <div class="${c}-compara"><div class="sin"><span>Sin este paso</span><p>${esc(p.sin)}</p></div><div class="con"><span>Con este paso</span><p>${esc(p.con)}</p></div></div></div>`;
  }
  // Cómo descarta The Architect en el ejemplo, en una línea
  function evalEjemplo(c) {
    const corto = { si: 'Sí', parcial: 'Después', no: 'No' };
    return `<ol class="${c}-eval" aria-label="El ejemplo, descartando en orden">${D.EVAL.map(([k, e]) => `<li class="${e}"><b>${k}</b><span>${esc(D.CAMINOS[k].n)}</span><small>${corto[e]}</small></li>`).join('')}</ol>
      <p class="${c}-nota">En el ejemplo: ${esc(D.nombreCamino(D.EJEMPLO.camino))}. El dueño pedía un sistema nuevo, que es el camino C: el último.</p>`;
  }

  let flash = null;
  function aprendido(id) {
    if (!PA[id]) return;
    aviso(`✓ ${SALAS[id].f} · ${PA[id].t}`);
    flash = id;
    pintarCarpeta();
    setTimeout(() => { if (flash === id) flash = null; }, 2500);
  }

  // Al cerrar un paso en la oficina: seguir al siguiente o quedarse
  async function cierre(quien, texto, cuerpo = '', extra = []) {
    const k = siguiente();
    const ops = [k ? { k: 'ir', t: etiquetaSig(k), s: lugar(k), b: true } : { k: 'mirar', t: 'Seguir mirando', b: true }, ...extra];
    if (k) ops.push({ k: 'mirar', t: 'Quedarme aquí', sec: true });
    const r = await hablar({ quien, texto, cuerpo, ops });
    callar();
    return r;
  }

  // Un paso con minijuego: se entra directo a hacerlo; al final, el porqué y el siguiente paso
  async function estacion(id, o) {
    const quien = SALAS[id].quien;
    if (o.antes) await o.antes();
    else if (ENT[quien]) { mirarA(ENT[quien], ENT.tu); mirarA(ENT.tu, ENT[quien]); }
    await espera(380);
    const prox = proximo(id);
    const d = await jugar(o.juego, Object.assign({}, o.opciones, {
      paso: { id, k: `${SALAS[id].f} · ${PA[id].t}`, titulo: o.titulo, texto: o.texto, cara: quien, sig: prox ? etiquetaSig(prox) : '' }
    }));
    let ir = false;
    if (d) { ir = !!d._ir; delete d._ir; S.R[o.juego] = d; }
    terminar(id);
    aprendido(id);
    if (o.despues) o.despues(d);
    if (ir) return 'ir';
    return cierre(quien, d && o.resultado ? o.resultado(d) : PA[id].que, porque(id));
  }

  const caso = () => `<div class="dl-caso"><small>El caso · ${esc(D.EJEMPLO.n)}</small><p>${esc(D.EJEMPLO.problema)}</p><p class="pide">${esc(D.EJEMPLO.pide)}</p></div>`;

  const GESTION = {};
  // Los pasos con minijuego: lo que se dice y con qué opciones se juega (los mismos, sueltos, desde BiPlot.Play)
  const EST = {};
  const est = (id, o) => { EST[id] = o; GESTION[id] = () => estacion(id, o); };

  GESTION.recepcion = async () => {
    caminar(ENT.lupe, 'LD', 2.6).then(() => mirar(ENT.lupe, true));
    terminar('recepcion');
    aprendido('recepcion');
    return cierre('plotty', 'Hola, soy Plotty. Hoy resolvemos un problema de punta a punta, en diez pasos, y en cada sala lo haces tú. Este es el caso:',
      `${caso()}${porque('recepcion')}`,
      [{ k: 'vitrina', t: 'Antes, ver otros casos', sec: true }]);
  };

  est('diagnostico', {
    antes: async () => { if (ENT.lupe.nodo !== 'LD') await caminar(ENT.lupe, 'LD', 3.4); mirarA(ENT.lupe, ENT.tu); mirarA(ENT.tu, ENT.lupe); },
    juego: 'cronometro', opciones: { sinPrioridad: true, semana: true },
    titulo: 'El dueño pide un sistema nuevo. Antes, mido.',
    texto: 'Soy Lupe. Te muestro un día de la inmobiliaria del ejemplo, de 9:00 a 21:00, persona por persona. Marca lo que sobra y yo lo mido en minutos: esa es la línea base.',
    resultado: d => `Encontraste ${d.hall.length} de ${d.de}. Yo anoto todo: 2 horas al día, 10 a la semana. Esa es la línea base.`
  });

  est('planos', {
    juego: 'caminos',
    titulo: 'Con 10 horas medidas, elijo el camino.',
    texto: 'Soy The Architect. Descarto en orden, del camino más barato al más caro. Ahora te toca a ti, en vivo y contra el reloj: seis negocios y una regla, el más barato que resuelva.',
    despues: () => caminar(ENT.bucle, 'BD', 2.6).then(() => mirar(ENT.bucle, true)),
    resultado: d => `${d.bien} de ${d.de} bien encaminados: ${d.semTu} semanas con tus elecciones, ${d.semOrden} con el orden.`
  });

  est('datos', {
    antes: async () => { if (ENT.bucle.nodo !== 'BD') await caminar(ENT.bucle, 'BD', 3.4); mirarA(ENT.bucle, ENT.tu); mirarA(ENT.tu, ENT.bucle); },
    juego: 'planilla',
    titulo: 'Antes de automatizar, la planilla.',
    texto: 'Soy Bucle. Esta es la planilla de clientes del ejemplo. Lo que quede sucio, la automatización lo va a repetir sola: encuentra los errores antes.',
    despues: () => caminar(ENT.bucle, 'BC', 2.6).then(() => mirar(ENT.bucle, true)),
    resultado: d => d.bien === d.de ? 'Los 8 errores, fuera. La automatización parte limpia.' : `Limpiaste ${d.bien} de ${d.de}. Los otros ${d.de - d.bien} le habrían llegado a un cliente.`
  });

  est('maquinas', {
    juego: 'linea',
    opciones: {
      niveles: [0, 1],
      voz: { id: 'engine', n: 'The Engine', siguiente: 'Una isla menos. Vamos con WhatsApp.', ultimo: 'Todo conectado: el formulario y WhatsApp llegan solos al CRM, y de ahí a la visita.' },
      finTexto: 'Antes, cada canal era una isla y alguien copiaba a mano. Ahora cada consulta llega sola a un solo lugar y tiene dueño. Y menos giros es mejor: lo más simple que funcione.'
    },
    titulo: 'Tres canales, un solo lugar.',
    texto: 'Soy The Engine. En el ejemplo, cada canal vive en su isla y un vendedor copia a mano. Conéctalos al CRM sin puntas sueltas. Ojo: hay estaciones que también llegan, como la planilla, pero dejan la consulta en una isla.',
    resultado: d => `${d.estrellas} de ${d.de} estrellas: cada consulta llega sola al CRM${d.trampas === undefined ? '' : d.trampas ? `, después de caer ${d.trampas === 1 ? 'una vez' : d.trampas + ' veces'} en una isla` : ', sin pasar por ninguna isla'}.`
  });

  est('construccion', {
    juego: 'lunes',
    opciones: {
      rondas: [{ seg: 25, cada: 0.95 }, { seg: 25, cada: 0.7 }],
      rebanada: ['asistente', 'crm'],
      rebanadaTexto: 'Bucle y yo te entregamos la primera rebanada: un asistente que lee cada consulta y la deja en su columna, y un CRM que responde solo. Es chica, pero funciona sola. Ahora llegan todavía más consultas: pruébala.',
      pasoRondas: 'Son dos rondas de 25 segundos: una a mano y otra con la primera rebanada.'
    },
    titulo: 'No todo de una vez: una rebanada.',
    texto: 'Soy Grillo. Primero atiendes la bandeja de un lunes a mano: lees cada consulta y la mueves a su columna. Después, con la primera rebanada y con más consultas llegando. Mira la diferencia.',
    resultado: d => `A mano: ${d.mano.at} bien, ${d.mano.mal || 0} mal clasificadas y ${d.mano.per} perdidas. Con la rebanada, y con más consultas: ${d.con.at}, ${d.con.mal || 0} y ${d.con.per}.`
  });

  est('validacion', {
    juego: 'bichos',
    titulo: 'Si se puede romper, lo rompo yo antes.',
    texto: 'Soy Tamandúa. La rebanada está lista, pero antes de que la vea el equipo la reviso en cada pantalla: el WhatsApp del asistente, la ficha, el panel del dueño y la agenda. Caza cada error: el que se escapa, lo ve un cliente.',
    despues: () => caminar(ENT.engine, 'ET', 2.8).then(() => mirar(ENT.engine, false)),
    resultado: d => `${d.cazados} errores cazados${d.escaparon ? `; ${d.escaparon} se escaparon y los habría visto un cliente` : ' y ninguno se escapó'}.`
  });

  GESTION.tubo = async () => {
    if (ENT.engine.nodo !== 'ET') await caminar(ENT.engine, 'ET', 3.2);
    mirarA(ENT.engine, ENT.tu); mirarA(ENT.tu, ENT.engine);
    const viernes = new Date().getDay() === 5;
    await hablar({ quien: 'engine', texto: viernes ? 'Probado y aprobado. Nunca apago nada un viernes, y hoy es viernes. Pero esto es una visita: bájalo tú.' : 'Probado y aprobado. Nunca apago nada un viernes; hoy se puede. Bájalo tú.', ops: [{ k: 'bajar', t: 'Bajar a producción', b: true }] });
    callar();
    await tuboFx();
    terminar('tubo');
    aprendido('tubo');
    caminar(ENT.lupe, 'LL', 3).then(() => mirar(ENT.lupe, true));
    const k = siguiente();
    const perfiles = [['Vendedores', 'Ven sus clientes y su agenda'], ['Recepción', 'Ve las visitas del día'], ['Gerencia', 'Ve todo y el reporte']];
    const r = await hablar({
      quien: 'engine', texto: 'En producción. Ahora lo que más importa: que cada uno sepa lo suyo, y nada más. Toca cada perfil para enseñarle.',
      multi: { label: 'Perfiles del ejemplo', todas: true, items: perfiles.map(([p, s]) => ({ k: p, t: p, s })), alTocar: (key, on, b) => { const s = b.querySelector('small'); if (s) s.textContent = on ? 'Aprendido' : perfiles.find(x => x[0] === key)[1]; } },
      pie: porque('tubo'),
      ops: [{ k: 'ir', t: etiquetaSig(k), s: lugar(k), b: true }, { k: 'mirar', t: 'Quedarme aquí', sec: true }]
    });
    callar();
    return r.k;
  };

  GESTION.laboratorio = async () => {
    if (ENT.lupe.nodo !== 'LL') await caminar(ENT.lupe, 'LL', 3.4);
    mirarA(ENT.lupe, ENT.tu); mirarA(ENT.tu, ENT.lupe);
    const ej = D.EJEMPLO, filas = [['Línea base', ej.base], ['Día 30', ej.baja[0]], ['Día 60', ej.baja[1]], ['Día 90', ej.baja[2]]];
    const fila = ([n, v], i) => `<div><span>${n}</span><span class="tr"><i class="${i ? '' : 'base'}" style="width:${(v / ej.base * 100).toFixed(1)}%"></i></span><b>${num(v)} h</b></div>`;
    terminar('laboratorio');
    const k = siguiente();
    const r = await hablar({
      quien: 'lupe', texto: `Ya está en marcha. Ahora mido lo mismo que en el diagnóstico, contra la línea base de ${ej.base} horas a la semana. Si no baja, se dice.`,
      cuerpo: `<div class="dl-barras" role="img" aria-label="Horas a la semana en lo que sobra">${fila(filas[0], 0)}</div><button type="button" class="dl-medir">Medir el día 30</button><div class="dl-oculto" hidden>${porque('laboratorio')}</div>`,
      bloq: true, sinFoco: true,
      ops: [{ k: 'ir', t: etiquetaSig(k), s: lugar(k), b: true }, { k: 'mirar', t: 'Quedarme aquí', sec: true }],
      alMontar: el => {
        let i = 1;
        const bt = el.querySelector('.dl-medir'), bar = el.querySelector('.dl-barras');
        bt.focus({ preventScroll: true });
        bt.addEventListener('click', () => {
          bar.insertAdjacentHTML('beforeend', fila(filas[i], i));
          i++;
          if (i < filas.length) { bt.textContent = `Medir el ${filas[i][0].toLowerCase()}`; return; }
          bt.remove();
          bar.setAttribute('aria-label', 'Horas a la semana en lo que sobra: ' + filas.map(([n, v]) => `${n}, ${num(v)}`).join('; '));
          el.querySelector('.dl-oculto').hidden = false;
          const go = el.querySelector('.dl-op.p'); go.disabled = false; go.focus({ preventScroll: true });
          aprendido('laboratorio');
          enfocarSala('laboratorio');
        });
      }
    });
    callar();
    return r;
  };

  est('estanteria', {
    juego: 'cosecha',
    titulo: 'Proyecto cerrado. ¿Qué le sirve al próximo?',
    texto: 'Soy Atlas. El proyecto cerró y sus piezas pasan por la cinta: sube al núcleo solo lo que ya sirvió en dos proyectos. Después llega el próximo proyecto y vemos cuánto ahorra lo que guardaste.',
    despues: () => caminar(ENT.architect, 'AR', 3).then(() => mirar(ENT.architect, true)),
    resultado: d => d.sem === undefined ? `${d.bien} de ${d.de} bien guardadas: el próximo proyecto parte con ${d.listas} piezas probadas.` : `${d.bien} de ${d.de} piezas bien decididas: el próximo proyecto toma ${num(d.sem)} semanas en vez de ${num(d.semSin)}.`
  });

  GESTION.reuniones = async () => {
    if (ENT.architect.nodo !== 'AR') await caminar(ENT.architect, 'AR', 3.6);
    mirarA(ENT.architect, ENT.tu); mirarA(ENT.tu, ENT.architect);
    terminar('reuniones');
    const ej = D.EJEMPLO;
    await hablar({
      quien: 'architect', texto: 'Ese es el recorrido completo: diez pasos para pasar de «necesito un sistema nuevo» a algo que funciona y se mide. Así quedó el ejemplo:',
      cuerpo: `<div class="dl-compara ad"><div class="sin"><span>Antes</span><p>${ej.base} horas a la semana en lo que sobra. Las consultas de la noche esperan. El dueño pedía un sistema nuevo.</p></div><div class="con"><span>A los 90 días</span><p>${num(ej.baja[2])} horas a la semana. Respuesta al tiro y visita agendada sola, sin cambiar de sistema.</p></div></div><p class="dl-nota">Te dejo la guía: cada paso, por qué se hace y cómo empezar en tu empresa.</p>`,
      ops: [{ k: 'ok', t: 'Ver la guía', b: true }]
    });
    callar();
    abrirGuia();
  };

  GESTION.vitrina = async () => {
    await hablar({
      quien: 'plotty', texto: 'Otros problemas, el mismo método. Lo que cambia es el camino:',
      cuerpo: `<ul class="dl-casos">${['D', 'B', 'A', 'C'].map(k => { const c = D.CAMINOS[k]; return `<li><b>${esc(c.caso)}</b><small>${esc(c.rubro)} · ${k} · ${esc(c.n)}</small><p>${esc(c.casoT)}</p></li>`; }).join('')}</ul><p class="dl-nota">Son casos de referencia: negocios ilustrativos, no clientes.</p>`,
      ops: [{ k: 'ok', t: 'Seguir', b: true }]
    });
    terminar('vitrina'); callar();
  };

  GESTION.muro = async () => {
    await hablar({
      titulo: 'Muro del equipo', sub: 'Siete integrantes y dos mascotas, cada uno con su placa', texto: 'Cada paso tiene quien lo lleva. Así se lee el motor de punta a punta:',
      cuerpo: `<ul class="dl-equipo">${D.FASES.map(([f, n, q]) => `<li>${avatar(q)}<span><b>${f} · ${esc(n)}</b><small>${esc(D.EQUIPO[q].n)}: «${esc(D.FRASES[q])}»</small></span></li>`).join('')}<li>${avatar('aby')}<span><b>Prensa</b><small>Aby: «${esc(D.FRASES.aby)}»</small></span></li></ul>`,
      ops: [{ k: 'ok', t: 'Seguir', b: true }]
    });
    terminar('muro'); callar();
  };

  GESTION.set = async () => {
    const PR = [
      ['costo', '¿Cuánto cuesta?', 'El diagnóstico parte desde $0: la primera sesión es sin costo, y la tomas con una persona del equipo. Lo demás depende del camino, y se cotiza con el plano en la mano.'],
      ['plazo', '¿Cuánto demora?', 'Depende del camino. En los casos de referencia, una automatización tomó tres semanas y un tablero, cuatro. Se construye por rebanadas: ves algo funcionando pronto.'],
      ['sistema', '¿Tengo que cambiar mi sistema?', 'Casi nunca. Si ya existe un registro digital, se trabaja sobre él. Cambiarlo es el último camino, no el primero.'],
      ['funciona', '¿Y si no funciona?', 'Lupe mide a los 30, 60 y 90 días contra la línea base. Si no bajó, se dice.'],
      ['responden', '¿Cuándo me responden?', 'En menos de 48 horas hábiles.']
    ];
    const vistas = new Set();
    let t = '¡Estamos al aire! Soy Aby. Te hago las preguntas que todos se hacen y casi nunca tienen una respuesta clara. Elige una.';
    for (;;) {
      const r = await hablar({ quien: 'aby', texto: t, ops: PR.filter(p => !vistas.has(p[0])).map(p => ({ k: p[0], t: p[1] })).concat([{ k: 'fin', t: 'Gracias, Aby', sec: true }]) });
      if (r === 'fin') break;
      vistas.add(r);
      const p = PR.find(x => x[0] === r);
      t = `${p[1]} ${p[2]}${vistas.size === PR.length ? ' Y eso es todo por hoy. ¡Corten!' : ' ¿Otra?'}`;
      if (vistas.size === PR.length) { await hablar({ quien: 'aby', texto: t, ops: [{ k: 'fin', t: 'Gracias, Aby', b: true }] }); break; }
    }
    terminar('set'); callar();
  };

  let golpes = 0;
  GESTION.p404 = async () => {
    golpes++;
    const t = golpes === 1 ? 'Toc, toc. Nadie. Es la Puerta 404: una caja cerrada, con una puerta que nunca se abre.'
      : golpes === 2 ? 'Toc, toc, toc. Sigue cerrada. Es la página que no existe.'
      : 'Insistes. Eso es bueno en un cliente, pero esta puerta no se abre nunca.';
    await hablar({ titulo: 'Puerta 404', sub: 'Nunca se abre', texto: t, ops: [{ k: 'ok', t: 'Volver', b: true }] });
    terminar('p404'); callar();
  };

  /* ── Efecto: la entrega baja por el tubo ── */
  async function tuboFx() {
    const [x0, y0] = P(21.4, 9.2, 3.4), [, y1] = P(21.4, 9.2, 0.2);
    gFx.innerHTML = `<g class="fx-tubo"><circle class="fx-onda" cx="${x0}" cy="${y1}" r="10"/><rect class="fx-caja" x="${x0 - 9}" y="${y0}" width="18" height="14" rx="3"/></g>`;
    const caja = gFx.querySelector('.fx-caja');
    if (!quieto()) caja.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translateY(${y1 - y0 - 14}px)`, opacity: 1, offset: 0.85 }, { transform: `translateY(${y1 - y0 - 14}px)`, opacity: 0 }], { duration: 1500, easing: 'ease-in' });
    await espera(1500);
    gFx.querySelector('.fx-onda').classList.add('on');
    await espera(700);
    gFx.innerHTML = '';
  }

  const MENSAJE = 'Hola BiPlot, jugué La visita en BiPlot.Play y quiero hacer el diagnóstico de mi empresa.';
  // El WhatsApp de BiPlot, el mismo de «Agenda tu diagnóstico» en la oficina (datos.js)
  const WSP = 'https://wa.me/56966275675?text=' + encodeURIComponent(MENSAJE);

  /* ── La guía de al lado: el caso y lo que vas aprendiendo ── */
  function pintarCarpeta() {
    const el = $('#cp-cuerpo'), sig = siguiente(), ej = D.EJEMPLO;
    const pasos = MAIN.filter(id => PA[id]).map(id => {
      const s = SALAS[id], est = hecha(id) ? 'hecha' : id === sig ? 'sig' : abierta(id) ? 'abierta' : 'bloq';
      return `<li class="${est}${id === flash ? ' nuevo' : ''}"><button type="button" data-ir="${id}"${est === 'bloq' ? ' aria-disabled="true"' : ''}><span class="cp-f">${esc(s.f)}</span><span class="cp-n"><b>${esc(PA[id].t)}</b><small>${hecha(id) ? esc(PA[id].lec) : `${esc(s.n)}${s.quien ? ' · ' + esc(D.EQUIPO[s.quien].n) : ''}`}</small></span><span class="cp-e">${est === 'hecha' ? '✓' : est === 'sig' ? 'Ahora' : ''}</span></button></li>`;
    }).join('');
    const lado = `<section><h3>Otras salas</h3><div class="cp-lado">${LADO.map(id => `<button type="button" data-ir="${id}"${abierta(id) ? '' : ' aria-disabled="true"'}>${esc(SALAS[id].n)}${hecha(id) ? ' ✓' : ''}</button>`).join('')}</div></section>`;
    el.innerHTML = `<section><h3>El caso</h3><div class="cp-caso"><p>${esc(ej.corto)}</p><small>${esc(ej.pide)}</small></div></section>
      <section><h3>Los diez pasos</h3><ol class="cp-gest">${pasos}</ol></section>
      <button type="button" class="cp-plan" data-ir="guia">${hecha('reuniones') ? 'Ver la guía' : 'Leer la guía completa'}</button>${S.modo ? lado : ''}`;
    const n = S.hechas.filter(id => PA[id]).length;
    $('#btn-carpeta .n').textContent = n ? `${n}/10` : '';
  }
  $('#cp-cuerpo').addEventListener('click', e => {
    const b = e.target.closest('[data-ir]');
    if (!b) return;
    if (b.dataset.ir === 'guia') { abrirGuia(); return; }
    irA(b.dataset.ir);
  });
  function carpeta(abrir) {
    const si = abrir === undefined ? !app.classList.contains('cp-abierta') : abrir;
    app.classList.toggle('cp-abierta', si);
    $('#btn-carpeta').setAttribute('aria-expanded', si ? 'true' : 'false');
    if (si && innerWidth < 980) $('#cp-cerrar').focus({ preventScroll: true });
  }
  $('#btn-carpeta').addEventListener('click', () => carpeta());
  $('#cp-cerrar').addEventListener('click', () => carpeta(false));

  function pintarMotor() {
    const hechasF = new Set(S.hechas.map(id => SALAS[id] && SALAS[id].f));
    const sig = siguiente(), fs = sig && SALAS[sig].f;
    $('#motor').innerHTML = D.FASES.map(([f, n]) => `<li class="${hechasF.has(f) ? 'h' : ''}${f === fs ? ' a' : ''}" title="${esc(f + ' · ' + n)}">${f}</li>`).join('');
  }
  function pintarSig() {
    const b = $('#sig'), k = siguiente();
    if (!S.modo || !k || ocupado || !dl.hidden) { b.hidden = true; return; }
    b.innerHTML = `<span>Siguiente</span><b>${esc(SALAS[k].f)} · ${esc(SALAS[k].g)}</b><small>${esc(SALAS[k].n)}${SALAS[k].quien ? ', con ' + esc(D.EQUIPO[SALAS[k].quien].n) : ''}</small>`;
    b.hidden = false;
  }
  $('#sig').addEventListener('click', () => { const k = siguiente(); if (k) irA(k); });
  function pintarTodo() { pintarPins(); pintarCarpeta(); pintarMotor(); pintarSig(); }

  /* ── La guía: los diez pasos, el ejemplo y cómo empezar ── */
  function abrirGuia() {
    const ej = D.EJEMPLO;
    const jug = Object.entries(S.R).map(([k, d]) => {
      const t = k === 'cronometro' ? `${d.hall.length} de ${d.de} cosas que sobraban` : k === 'caminos' ? `${d.bien} de ${d.de} bien encaminados` : k === 'planilla' ? `${d.bien} de ${d.de} errores evitados` : k === 'linea' ? `${d.estrellas} de ${d.de} estrellas` : k === 'lunes' ? `${d.mano.at} → ${d.con.at} consultas bien atendidas` : k === 'bichos' ? `${d.cazados} errores cazados, ${d.escaparon} los vio un cliente` : k === 'cosecha' ? `${d.bien} de ${d.de} piezas bien decididas` : '';
      return MINIS[k] ? `<li><b>${esc(MINIS[k].n)}</b><span>${esc(t)}</span></li>` : '';
    }).join('');
    const estado = Object.fromEntries(D.EVAL.map(([k, e, t]) => [k, [e, t]]));
    $('#plano-doc').innerHTML = `
      <header class="pl-cab"><p class="pl-k">La guía · BiPlot</p><h1>Cómo se resuelve un problema, paso a paso</h1>
        <p class="pl-lead">Diez pasos para pasar de <b>«necesito un sistema nuevo»</b> a algo que funciona y se mide, con un ejemplo de punta a punta.</p></header>
      <section class="pl-sec"><h2>El ejemplo</h2>
        <div class="pl-dos"><div><p>${esc(ej.problema)}</p><p><b>${esc(ej.pide)}</b></p></div>
          <div class="pl-ad"><div class="sin"><span>Antes</span><b>${ej.base} h</b><small>a la semana en lo que sobra</small></div><div class="con"><span>A los 90 días</span><b>${num(ej.baja[2])} h</b><small>sin cambiar de sistema · ${esc(D.nombreCamino(ej.camino))}</small></div></div></div></section>
      <section class="pl-sec"><h2>Los diez pasos</h2>
        <ol class="pl-pasos">${MAIN.filter(id => PA[id]).map(id => { const p = PA[id], q = SALAS[id].quien; return `<li class="${hecha(id) ? 'h' : ''}">${avatar(q)}<div><p class="pl-f">${esc(SALAS[id].f)} · ${esc(D.EQUIPO[q].n)}${hecha(id) ? ' · <i>lo hiciste</i>' : ''}</p><h3>${esc(p.t)}</h3>
          <dl><div><dt>Qué se hace</dt><dd>${esc(p.que)}</dd></div><div><dt>Por qué</dt><dd>${esc(p.por)}</dd></div><div class="mal"><dt>Si te lo saltas</dt><dd>${esc(p.salta)}</dd></div><div class="ej"><dt>En el ejemplo</dt><dd>${esc(p.ej)}</dd></div></dl></div></li>`; }).join('')}</ol></section>
      <section class="pl-sec"><h2>Cómo se elige el camino: se descarta en orden</h2>
        <ol class="pl-ev">${['D', 'B', 'A', 'C'].map(k => { const [e, t] = estado[k]; return `<li class="${e}"><span class="pl-l">${k}</span><div><b>${esc(D.CAMINOS[k].n)}</b> <small>${esc(D.CAMINOS[k].pregunta)}</small><p>En el ejemplo: ${esc(t)}</p></div><span class="pl-est">${e === 'si' ? 'Elegido' : e === 'parcial' ? 'Después' : 'Descartado'}</span></li>`; }).join('')}</ol>
        <p class="pl-nota">La regla: primero lo más barato que resuelve. C solo se justifica cuando no existe un registro digital del proceso.</p></section>
      <div class="pl-dos">
        <section class="pl-sec"><h2>Otros problemas, el mismo método</h2><ul class="pl-casos">${['D', 'B', 'A', 'C'].map(k => { const c = D.CAMINOS[k]; return `<li><b>${esc(c.caso)}</b><small>${esc(c.rubro)} · ${k} · ${esc(c.n)}</small><p>${esc(c.casoT)}</p></li>`; }).join('')}</ul><p class="pl-nota">Casos de referencia: negocios ilustrativos, no clientes.</p></section>
        <section class="pl-sec"><h2>Para empezar en tu empresa</h2><ol class="pl-empezar">${D.EMPEZAR.map(([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span></li>`).join('')}</ol>
          ${jug ? `<h2 class="pl-h2b">Tu recorrido</h2><ul class="pl-jug">${jug}</ul>` : ''}</section>
      </div>
      <section class="pl-cta"><h2>¿Lo hacemos con tu empresa?</h2><p>El primer paso es el diagnóstico. La primera sesión es sin costo y la tomas con una persona del equipo. Respuesta en menos de 48 horas hábiles.</p>
        <p class="pl-msg">Así llegaría tu mensaje por WhatsApp:</p><div class="jv-wsp" id="pl-wsp">${esc(MENSAJE)}</div>
        <div class="pl-bts"><a class="pl-b p" href="${WSP}" target="_blank" rel="noopener">Agenda tu diagnóstico<span class="sr"> (se abre WhatsApp en otra pestaña)</span></a><button type="button" class="pl-b" id="pl-copiar">Copiar el mensaje</button><button type="button" class="pl-b" id="pl-seguir">${S.modo ? 'Seguir recorriendo' : 'Hacer el recorrido'}</button>${S.modo ? '<button type="button" class="pl-b" id="pl-otra">Empezar de nuevo</button>' : ''}</div>
        <p class="pl-nota" id="pl-estado" aria-live="polite">«Agenda tu diagnóstico» abre WhatsApp con este mensaje: lo revisas antes de enviarlo. Las cifras y los plazos son de ejemplo.</p></section>`;
    $('#plano').hidden = false;
    app.inert = true;
    $('#plano').scrollTop = 0;
    $('#plano-volver').focus({ preventScroll: true });
    $('#pl-copiar').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(MENSAJE); $('#pl-estado').textContent = 'Mensaje copiado.'; }
      catch { $('#pl-estado').textContent = 'No se pudo copiar desde aquí: selecciona el texto del mensaje y cópialo.'; }
    });
    $('#pl-seguir').addEventListener('click', () => { const nuevo = !S.modo; cerrarGuia(); if (nuevo) empezar(); });
    const otra = $('#pl-otra');
    if (otra) otra.addEventListener('click', () => { cerrarGuia(); reiniciar(); });
    S.guia = true; guardar();
  }
  function cerrarGuia() { $('#plano').hidden = true; app.inert = false; S.guia = false; guardar(); pintarTodo(); }
  $('#plano-volver').addEventListener('click', cerrarGuia);

  /* ── Portada ── */
  function portada(si) {
    $('#portada').hidden = !si;
    escena.classList.toggle('en-portada', si);
    if (si) { verTodo(); $('#portada [data-modo]').focus({ preventScroll: true }); }
  }
  async function empezar() {
    S.modo = 'si';
    portada(false);
    guardar();
    pintarTodo();
    await espera(200);
    irA('recepcion');
  }
  $('#portada').addEventListener('click', e => {
    if (e.target.closest('[data-modo]')) empezar();
    else if (e.target.closest('[data-guia]')) abrirGuia();
  });

  function reiniciar() {
    S = { modo: null, fig: S.fig, hechas: [], R: {}, donde: 'E' };
    MOV.clear();
    callar();
    for (const id in CASA) { const a = ENT[id]; a.nodo = CASA_NODO[id] || null; poner(a, CASA[id][0], CASA[id][1]); a.g.classList.remove('camina'); mirar(a, MIRA[id] !== false); }
    const v = ENT.tu; v.nodo = 'E'; poner(v, NODOS.E[0], NODOS.E[1]); v.g.classList.remove('camina');
    ordenar(); guardar(); pintarTodo(); portada(true);
  }

  /* ── Guardar y volver ── */
  // Lo que llevas se guarda sólo en este navegador, para seguir donde quedaste
  const LLAVE = 'biplot-play-visita';
  function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: se juega igual */ } }
  function guardado() { try { return JSON.parse(localStorage.getItem(LLAVE) || 'null'); } catch (e) { return null; } }
  function restaurar(d) {
    if (!d || d.modo !== 'si') { portada(true); return; }
    S = Object.assign(S, d);
    vestir(ENT.tu);
    const v = ENT.tu, st = NODOS[S.donde] ? S.donde : 'E';
    v.nodo = st; poner(v, NODOS[st][0], NODOS[st][1]);
    const lupe = hecha('tubo') ? 'LL' : hecha('recepcion') ? 'LD' : null;
    if (lupe) { ENT.lupe.nodo = lupe; poner(ENT.lupe, ...NODOS[lupe]); mirar(ENT.lupe, true); }
    if (hecha('planos') && !hecha('datos')) { ENT.bucle.nodo = 'BD'; poner(ENT.bucle, ...NODOS.BD); }
    if (hecha('validacion')) { ENT.engine.nodo = 'ET'; poner(ENT.engine, ...NODOS.ET); mirar(ENT.engine, false); }
    if (hecha('estanteria')) { ENT.architect.nodo = 'AR'; poner(ENT.architect, ...NODOS.AR); }
    ordenar();
    portada(false);
    pintarTodo();
    enfocar(v.x, v.y, zoomSala(medidas()));
    if (S.guia) abrirGuia();
  }

  /* ── Arranque ── */
  for (const id in CASA) crearActor(id);
  crearVisita();
  ordenar();
  pintarTodo();
  verTodo();
  cam.cur = { ...cam.obj };
  aplicar();
  requestAnimationFrame(bucle);
  new ResizeObserver(() => aplicar()).observe(escena);
  window.VISITA = { S: () => S, irA, ENT, NODOS, ARISTAS, P, cam, jugar, restaurar };
  restaurar(guardado());
  juegoSuelto();

  /* ── Un minijuego suelto: play/#juego=<id>, desde su máquina en BiPlot.Play ──
     Se juega con lo mismo que en su paso (lo que dice quien lo lleva y sus opciones), sin el siguiente paso; al terminar
     se vuelve a la sala de juegos o se pasa a La visita completa. No toca lo que llevas en La visita. Los juegos de las
     empresas (Fundos y Nu Home) no tienen paso: se juegan con su propia portada. */
  async function juegoSuelto() {
    const m = /^#juego=([a-z]+)$/.exec(location.hash), juego = m && MINIS[m[1]] && window.BP_JUEGOS[m[1]] ? m[1] : null;
    if (!juego) return;
    const st = Object.keys(EST).find(k => EST[k].juego === juego);
    const o = st && EST[st];
    const d = await jugar(juego, o ? Object.assign({}, o.opciones, {
      libre: true, paso: { id: st, k: `${SALAS[st].f} · ${PA[st].t}`, titulo: o.titulo, texto: o.texto, cara: SALAS[st].quien, sig: '' }
    }) : { libre: true });
    if (d && d._visita) { history.replaceState(null, '', location.pathname + location.search); pintarTodo(); return; }
    location.href = '../#play';
  }
}
