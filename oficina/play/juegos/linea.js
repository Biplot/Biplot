/* La Línea: girar piezas para que cada canal llegue al final sin puntas sueltas, y por el camino bueno: algunas
   estaciones son trampas (una planilla, el celular de un vendedor) que llegan igual, pero dejan la consulta en una isla. */
(() => {
  const N = 1, E = 2, S = 4, W = 8;
  const DIRS = [[N, -1, 0, S], [E, 0, 1, W], [S, 1, 0, N], [W, 0, -1, E]];
  const rot = (m, k) => { k = ((k % 4) + 4) % 4; for (; k > 0; k--) m = ((m << 1) | (m >> 3)) & 15; return m; };
  const PATHS = { [N]: 'M50 50V-1', [E]: 'M50 50H101', [S]: 'M50 50V101', [W]: 'M50 50H-1' };

  // Cada nivel tiene etapas: en cada una, dos carriles con una estación. Una es la buena; la otra es una trampa que
  // también llega a la salida, pero deja la consulta en una isla.
  const NIVELES = [
    { t: 'El formulario del sitio', src: 'Formulario', sink: 'Ventas',
      etapas: [{ ok: 'CRM', trampa: 'Planilla compartida', por: 'Llegó, pero pasó por la planilla: alguien la tiene que copiar a mano, y ahí se pierden consultas. Busca otro camino.' }],
      tip: 'Que la consulta del formulario llegue sola a ventas. Ojo: hay más de un camino.' },
    { t: 'WhatsApp, de noche', src: 'WhatsApp', sink: 'Visita',
      etapas: [
        { ok: 'Asistente', trampa: 'Celular del vendedor', por: 'Llegó, pero al celular de un vendedor: si está en una visita o es de noche, nadie responde. Busca otro camino.' },
        { ok: 'CRM', trampa: 'Planilla compartida', por: 'Llegó, pero pasó por la planilla: alguien la tiene que copiar a mano. Busca otro camino.' }],
      tip: 'Una consulta a las 23:00. Que termine en una visita agendada sin depender de nadie.' }
  ];
  // Arma las rutas de un nivel en una grilla de 3 filas: entrada, y por cada etapa una bifurcación, dos carriles y un cruce
  function construir(d) {
    const c = 1 + d.etapas.length * 4, ok = [[1, 0]], trampas = [], est = {}, tramp = {};
    d.etapas.forEach((e, i) => {
      const x = 1 + i * 4, arriba = Math.random() < 0.5, enMedio = Math.random() < 0.5 ? 1 : 2;
      const carril = f => [[1, x], [f, x], [f, x + 1], [f, x + 2], [f, x + 3], [1, x + 3]];
      const fo = arriba ? 0 : 2, ft = arriba ? 2 : 0;
      ok.push(...carril(fo));
      trampas.push(carril(ft));
      est[`${fo},${x + enMedio}`] = e.ok;
      tramp[`${ft},${x + enMedio}`] = e.trampa;
    });
    const unico = ok.filter((p, i) => !ok.slice(0, i).some(q => q[0] === p[0] && q[1] === p[1]));
    return { f: 3, c, sinkR: 1, srcR: 1, ok: unico, trampas, est, tramp };
  }

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).linea = (root, ctx) => {
    const OP = ctx.opciones || {};
    const LISTA = OP.niveles ? OP.niveles.map(i => NIVELES[i]) : NIVELES;
    const VOZ = OP.voz || null;
    const G = { nivel: 0, giros: 0, par: 0, tiles: [], estrellas: [], won: false, muerto: false, trampas: 0, caidas: new Set() };
    let L, zona, grid, ro;

    root.innerHTML = `<div class="li">
      <div class="li-hud"><b class="li-tit"></b><span class="li-giros"></span></div>
      <div class="li-zona"><div class="li-grid"></div></div>
      <div class="li-pie"><img alt=""><p aria-live="polite"></p></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const box = $('.li');
    zona = $('.li-zona'); grid = $('.li-grid');

    function armarNivel(i) {
      G.nivel = i; G.giros = 0; G.won = false; G.caidas = new Set();
      box.classList.remove('won');
      // En pantallas verticales el tablero se juega de arriba hacia abajo: se traspone el nivel.
      const d = LISTA[i], V = zona.clientHeight > zona.clientWidth * 1.15, B = construir(d);
      const T = ([r, c]) => V ? [c, r] : [r, c];
      const tk = k => T(k.split(',').map(Number)).join(',');
      const est = {}, tramp = {};
      for (const k in B.est) est[tk(k)] = B.est[k];
      for (const k in B.tramp) tramp[tk(k)] = B.tramp[k];
      L = { t: d.t, tip: d.tip, etapas: d.etapas, V, f: V ? B.c : B.f, c: V ? B.f : B.c, est, tramp,
        src: [{ i: B.srcR, n: d.src }], sink: { i: B.sinkR, n: d.sink }, IN: V ? N : W, OUT: V ? S : E };
      const mascara = (cams, entra, sale) => {
        const m = Array.from({ length: L.f }, () => Array(L.c).fill(0));
        if (entra) L.src.forEach(s => { const [r, c] = entrada(s.i); m[r][c] |= L.IN; });
        if (sale) { const [r, c] = salida(); m[r][c] |= L.OUT; }
        cams.forEach(cam => { cam = cam.map(T); for (let k = 1; k < cam.length; k++) {
          const [r1, c1] = cam[k - 1], [r2, c2] = cam[k];
          const dd = DIRS.find(([, dr, dc]) => dr === r2 - r1 && dc === c2 - c1);
          m[r1][c1] |= dd[0]; m[r2][c2] |= dd[3];
        } });
        return m;
      };
      const sol = mascara([B.ok], true, true), mt = mascara(B.trampas, false, false);
      G.tiles = [];
      for (let r = 0; r < L.f; r++) for (let c = 0; c < L.c; c++) {
        const key = r + ',' + c, s = sol[r][c], st = mt[r][c];
        const fija = key in L.est || key in L.tramp;
        let base = s || st;
        if (!base) { const x = Math.random(); base = x < 0.45 ? 0 : x < 0.75 ? (N | S) : (N | E); }
        G.tiles.push({ r, c, sol: s, base, giro: fija ? 0 : Math.floor(Math.random() * 4), fija, est: L.est[key] || L.tramp[key] || '', trampa: key in L.tramp });
      }
      const camino = G.tiles.filter(t => t.sol && !t.fija);
      if (camino.every(t => rot(t.base, t.giro) === t.sol)) camino[0].giro = (camino[0].giro + 1) % 4;
      G.par = camino.reduce((a, t) => {
        let k = 0; while (k < 4 && rot(t.base, t.giro + k) !== t.sol) k++;
        return a + k;
      }, 0);

      box._dbg = { G, B, L, T };  // para las pruebas automáticas
      $('.li-tit').textContent = `Nivel ${i + 1} de ${LISTA.length} · ${L.t}`;
      $('.li-pie img').src = `../../assets/oficina/caras/${VOZ ? VOZ.id : 'engine'}.webp`;
      decir(L.tip);
      dibujar();
      medir();
      evaluar();
    }
    const decir = t => { $('.li-pie p').innerHTML = `<b>${VOZ ? VOZ.n : 'The Engine'}:</b> ${t}`; };

    const entrada = i => L.V ? [0, i] : [i, 0];
    const salida = () => L.V ? [L.f - 1, L.sink.i] : [L.sink.i, L.c - 1];
    const tile = (r, c) => (r >= 0 && c >= 0 && r < L.f && c < L.c) ? G.tiles[r * L.c + c] : null;
    const efec = t => rot(t.base, t.giro);

    function svgDe(t) {
      const bits = [N, E, S, W].filter(b => t.base & b);
      const d = bits.map(b => PATHS[b]).join('');
      return `<svg viewBox="0 0 100 100" style="transform:rotate(${t.giro * 90}deg)" aria-hidden="true">${d ? `<path d="${d}"/>${bits.length > 1 ? '<circle cx="50" cy="50" r="8"/>' : ''}<path class="flu" d="${d}"/>` : ''}</svg>`;
    }

    function dibujar() {
      const pieza = (r, c) => {
        const t = tile(r, c);
        return `<button type="button" class="li-t${t.fija ? ' fija' : ''}" data-i="${r * L.c + c}" aria-label="${t.fija ? 'Estación ' + t.est : `Pieza fila ${r + 1}, columna ${c + 1}. Girar`}">${svgDe(t)}${t.est ? `<span class="li-est${t.est.length > 12 ? ' larga' : ''}">${t.est}</span>` : ''}</button>`;
      };
      let h = '';
      if (L.V) {
        grid.style.gridTemplateColumns = `repeat(${L.c}, var(--t))`;
        grid.style.gridTemplateRows = `var(--lab) repeat(${L.f}, var(--t)) var(--lab)`;
        for (let c = 0; c < L.c; c++) { const s = L.src.find(x => x.i === c); h += `<div class="li-lab arr">${s ? `<span>${s.n}</span>` : ''}</div>`; }
        for (let r = 0; r < L.f; r++) for (let c = 0; c < L.c; c++) h += pieza(r, c);
        for (let c = 0; c < L.c; c++) h += `<div class="li-lab aba">${L.sink.i === c ? `<span>${L.sink.n}</span>` : ''}</div>`;
      } else {
        grid.style.gridTemplateColumns = `var(--lab) repeat(${L.c}, var(--t)) var(--lab)`;
        grid.style.gridTemplateRows = `repeat(${L.f}, var(--t))`;
        for (let r = 0; r < L.f; r++) {
          const s = L.src.find(x => x.i === r);
          h += `<div class="li-lab izq">${s ? `<span>${s.n}</span>` : ''}</div>`;
          for (let c = 0; c < L.c; c++) h += pieza(r, c);
          h += `<div class="li-lab der">${L.sink.i === r ? `<span>${L.sink.n}</span>` : ''}</div>`;
        }
      }
      grid.innerHTML = h;
    }

    function medir() {
      const w = zona.clientWidth - 12, hgt = zona.clientHeight - 12;
      const lab = L.V ? 40 : Math.min(100, Math.max(80, w * 0.17));
      const t = Math.floor(Math.max(34, L.V ? Math.min(92, w / L.c, (hgt - 2 * lab) / L.f) : Math.min(92, (w - 2 * lab) / L.c, hgt / L.f)));
      grid.style.setProperty('--t', t + 'px');
      grid.style.setProperty('--lab', lab + 'px');
    }

    function evaluar() {
      const alcanza = (i) => {
        const vis = new Set();
        const t0 = tile(...entrada(i));
        if (!(efec(t0) & L.IN)) return vis;
        const q = [t0]; vis.add(t0);
        while (q.length) {
          const t = q.shift(), m = efec(t);
          for (const [b, dr, dc, op] of DIRS) {
            if (!(m & b)) continue;
            const v = tile(t.r + dr, t.c + dc);
            if (v && !vis.has(v) && (efec(v) & op)) { vis.add(v); q.push(v); }
          }
        }
        return vis;
      };
      const lit = new Set();
      const sinkT = tile(...salida());
      let todos = true;
      L.src.forEach(s => {
        const v = alcanza(s.i);
        v.forEach(t => lit.add(t));
        if (!v.has(sinkT) || !(efec(sinkT) & L.OUT)) todos = false;
      });
      let fugas = 0;
      const els = grid.querySelectorAll('.li-t');
      els.forEach(el => el.querySelectorAll('.li-fuga').forEach(f => f.remove()));
      G.tiles.forEach((t, i) => {
        const el = els[i];
        el.classList.toggle('lit', lit.has(t));
        if (!lit.has(t)) return;
        const m = efec(t);
        for (const [b, dr, dc, op] of DIRS) {
          if (!(m & b)) continue;
          const v = tile(t.r + dr, t.c + dc);
          let ok;
          if (!v) ok = (b === L.IN && L.src.some(s => { const [r, c] = entrada(s.i); return r === t.r && c === t.c; })) || (b === L.OUT && t === sinkT);
          else ok = !!(efec(v) & op);
          if (!ok) {
            fugas++;
            const f = document.createElement('i');
            f.className = 'li-fuga';
            f.style.left = (50 + dc * 50) + '%';
            f.style.top = (50 + dr * 50) + '%';
            el.appendChild(f);
          }
        }
      });
      $('.li-giros').textContent = `Giros ${G.giros} · ideal ${G.par}${fugas ? ` · ${fugas} punta${fugas > 1 ? 's' : ''} suelta${fugas > 1 ? 's' : ''}` : ''}`;
      G.tiles.forEach((t, i) => els[i].classList.remove('cayo'));
      if (todos && !fugas && !G.won) {
        const caida = G.tiles.filter(t => t.trampa && lit.has(t));
        if (caida.length) {
          caida.forEach(t => { els[G.tiles.indexOf(t)].classList.add('cayo'); if (!G.caidas.has(t.est)) { G.caidas.add(t.est); G.trampas++; } });
          const e = L.etapas.find(x => x.trampa === caida[0].est);
          decir(e.por);
          box.classList.remove('isla'); void box.offsetWidth; box.classList.add('isla');
          return;
        }
        if (G.tiles.filter(t => t.fija && !t.trampa).every(t => lit.has(t))) ganar();
      }
    }

    grid.addEventListener('click', e => {
      const el = e.target.closest('.li-t');
      if (!el || G.won) return;
      const t = G.tiles[+el.dataset.i];
      if (t.fija) { decir(`${t.est} es una estación: no se gira. Gira las piezas que la rodean.`); return; }
      if (!t.base) return;
      t.giro++;
      G.giros++;
      el.querySelector('svg').style.transform = `rotate(${t.giro * 90}deg)`;
      evaluar();
    });

    function ganar() {
      G.won = true;
      box.classList.add('won');
      const est = G.giros <= G.par ? 3 : G.giros <= G.par + 4 ? 2 : 1;
      G.estrellas[G.nivel] = est;
      decir('¡Conectado! Mira cómo corren los clientes.');
      setTimeout(() => {
        if (G.muerto) return;
        const ultimo = G.nivel === LISTA.length - 1;
        ctx.pantalla(`
          <p class="li-estr" aria-label="${est} de 3 estrellas">${'★'.repeat(est)}${'☆'.repeat(3 - est)}</p>
          <h3>${L.t}: conectado.</h3>
          <p>Lo hiciste en ${G.giros} giros. Lo ideal eran ${G.par}: ${est === 3 ? 'lo más simple que funciona.' : 'cada giro de más es una pieza que sobra.'}${G.caidas.size ? ` Y pasaste por ${[...G.caidas].map(x => '«' + x + '»').join(' y ')}: ahí se habría perdido la consulta.` : ' Y no caíste en ninguna trampa.'}</p>
          <div class="jv-guia"><img src="../../assets/oficina/caras/${VOZ ? VOZ.id : 'bucle'}.webp" alt=""><p><b>${VOZ ? VOZ.n : 'Bucle'}:</b> ${VOZ ? (ultimo ? VOZ.ultimo : VOZ.siguiente) : `Vamos de a poco, pero que funcione. ${ultimo ? 'Con esto, la reserva completa corre sola: de la consulta al pago.' : 'Siguiente rebanada.'}`}</p></div>
          <div class="jv-fila"><button type="button" class="jv-go">${ultimo ? 'Ver el resultado' : 'Siguiente nivel'}</button></div>`,
          p => p.querySelector('.jv-go').addEventListener('click', () => {
            p.remove();
            if (ultimo) final(); else armarNivel(G.nivel + 1);
          }));
      }, 1500);
    }

    function final() {
      const tot = G.estrellas.reduce((a, b) => a + b, 0);
      ctx.fin({
        cara: VOZ ? VOZ.id : 'bucle',
        titulo: 'Tu línea, conectada.',
        texto: OP.finTexto || 'WhatsApp, el formulario y Meta llegan a un solo CRM, y de ahí a la reserva, la factura y el pago. Sin puntas sueltas, ningún cliente se pierde en el camino.',
        stats: [[`${tot} de ${LISTA.length * 3}`, 'estrellas'], [G.trampas, G.trampas === 1 ? 'vez que pasaste por una isla' : 'veces que pasaste por una isla'], [`${LISTA.length} de ${LISTA.length}`, 'conexiones a un solo lugar']],
        datos: { estrellas: tot, de: LISTA.length * 3, trampas: G.trampas },
        mensaje: 'Hola BiPlot, jugué La Línea y conecté WhatsApp, formulario y Meta a un CRM. Quiero ver cómo se conectaría mi operación.',
        nota: 'En la versión real, al final hay un tablero libre, «Tu operación», para armar la tuya y mandarla como consulta.'
      });
    }

    ro = new ResizeObserver(() => { if (L) medir(); });
    ro.observe(zona);

    ctx.intro({
      cara: VOZ ? VOZ.id : 'bucle',
      titulo: OP.introTitulo || 'Que ningún cliente se pierda en el camino.',
      texto: 'Cada nivel es una parte de un proyecto: un canal por donde llegan los clientes, las herramientas del negocio y el final del recorrido.',
      pasos: [
        'Toca una pieza para girarla un cuarto de vuelta. La línea se ilumina desde la entrada.',
        'Hay más de un camino a la salida, y cada uno pasa por una estación. No todas sirven: algunas dejan la consulta en una isla.',
        'Un punto rojo es una punta suelta: por ahí se pierde un cliente.',
        'Menos giros, más estrellas: lo más simple que funcione.'
      ],
      boton: 'Empezar el nivel 1',
      ...(OP.introTexto ? { texto: OP.introTexto } : {})
    }, () => {});
    armarNivel(0);

    return { stop() { G.muerto = true; ro.disconnect(); } };
  };
})();
