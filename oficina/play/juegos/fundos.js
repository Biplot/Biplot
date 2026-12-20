/* Fundos 360 · Día de visitas (The Engine). Un juego de una empresa, no de un paso: se juega suelto desde su máquina en
   BiPlot.Play (play/#juego=fundos) y en biplot.cl/play/fundos. Es sábado en un parque de parcelas: llegan visitas, cada una
   busca algo (vista al lago, estero, bosque nativo o cerca del acceso) y tiene su tope, y se les reserva un lote. Javiera y
   Matías venden el mismo parque. Dos vueltas: con la planilla y el grupo de WhatsApp (lo que venden llega tarde y se
   vende dos veces) y con Fundos 360 (un solo plano, al instante, que marca los lotes que le calzan a cada visita).
   Va con la paleta de Fundos: verde bosque, crema y dorado, Cormorant Garamond y Mulish. Su demostración (antes de cada
   vuelta) está en demo.js; sus estilos, en empresas.css. Lotes, precios, visitas y vendedores son de ejemplo. */
(() => {
  const SEG = 60;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const f1 = v => v.toFixed(1);
  const mm = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function semilla(n) { let h = n >>> 0 || 1; return () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; }; }
  function fuentes() {
    if (document.getElementById('bp-fuentes-empresas')) return;
    const l = document.createElement('link');
    l.id = 'bp-fuentes-empresas'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Jost:wght@400;500;600&family=Mulish:wght@400;600;700;800&display=swap';
    document.head.appendChild(l);
  }

  // Lo que busca cada visita, con su ícono (también los usa la demostración)
  const ICO = {
    vista: c => `<path d="M1 14 7.5 3.5 14 14Z" fill="${c}"/><path d="M5.6 6.6 7.5 3.5 9.4 6.6 8.3 7.4 7.5 6.5 6.7 7.4Z" fill="#F4F1EA"/>`,
    estero: c => `<path d="M1 6.5c2.2-2 4.2 2 6.5 0s4.3 2 6.5 0M1 11.5c2.2-2 4.2 2 6.5 0s4.3 2 6.5 0" fill="none" stroke="${c}" stroke-width="1.9" stroke-linecap="round"/>`,
    bosque: c => `<path d="M7.5 1 12.5 8.2H10l3.5 4.8h-12L5 8.2H2.5Z" fill="${c}"/><rect x="6.6" y="12.5" width="1.8" height="2.5" fill="${c}"/>`,
    acceso: c => `<path d="M4 15 6.4 1h2.2L11 15Z" fill="${c}"/><path d="M7.5 3v2.2M7.5 7.5v2.2M7.5 12v2" stroke="#F4F1EA" stroke-width="1"/>`
  };
  const icoSvg = (k, c) => `<svg viewBox="0 0 15 15" width="15" height="15" aria-hidden="true">${ICO[k](c)}</svg>`;
  const RASGO = { vista: 'vista al lago', estero: 'estero', bosque: 'bosque nativo', acceso: 'cerca del acceso' };

  // Las visitas, dibujadas: cara, pelo y ropa, una o dos personas
  const PIEL = ['#F1D3B8', '#E3B78F', '#C99168', '#97633F'], PELO = ['#2B2118', '#4A3222', '#7A5334', '#B98A4E'], CANA = '#C9C6BF';
  const ROPA = ['#1B3526', '#C8A165', '#8C6A35', '#5E7F8C', '#A8543E', '#3E4A40', '#6FAF6B'];
  const de = (a, r) => a[Math.floor(r() * a.length)];
  function persona(x, y, k, fem, mayor, r) {
    const piel = de(PIEL, r), pelo = mayor ? CANA : de(PELO, r), ropa = de(ROPA, r), largo = fem && !mayor && r() < 0.7, lentes = mayor || r() < 0.25;
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    if (largo) s += `<path d="M-8.6 -1 Q-10 13 -4 14 H4 Q10 13 8.6 -1Z" fill="${pelo}"/>`;
    s += `<path d="M-14 24 Q-14 10.5 0 10.5 Q14 10.5 14 24Z" fill="${ropa}"/><path d="M-4 10.8 0 15 4 10.8" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.2"/>`;
    s += `<rect x="-2.6" y="5" width="5.2" height="6.5" rx="2" fill="${piel}"/><circle r="7.8" fill="${piel}"/>`;
    if (mayor && !fem) s += `<path d="M-7.9 1 Q-8.6 -4 -6 -5.5 L-5.6 -.5Z M7.9 1 Q8.6 -4 6 -5.5 L5.6 -.5Z" fill="${pelo}"/>`;
    else s += `<path d="M-8 0 Q-8.6 -9.5 0 -9.6 Q8.6 -9.5 8 0 Q6 -5 1 -5.2 Q-4 -5.2 -8 0Z" fill="${pelo}"/>`;
    if (fem && (mayor || !largo)) s += `<circle cy="-10.5" r="3.4" fill="${pelo}"/>`;
    s += `<circle cx="-2.7" cy=".6" r="1" fill="#2B2118"/><circle cx="2.7" cy=".6" r="1" fill="#2B2118"/><path d="M-2.4 3.6 Q0 5.4 2.4 3.6" fill="none" stroke="#7A4A30" stroke-width="1" stroke-linecap="round"/>`;
    if (lentes) s += `<g fill="none" stroke="#1E2A22" stroke-width=".9"><circle cx="-2.8" cy=".6" r="2.4"/><circle cx="2.8" cy=".6" r="2.4"/><path d="M-.4 .4h.8"/></g>`;
    return s + '</g>';
  }
  function avatar(v) {
    let h = 7;
    for (const ch of v.n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const r = semilla(h);
    const cuerpo = v.g.length > 1
      ? persona(13, 21, 0.74, v.g[0] === 'f', v.mayor, r) + persona(28, 20, 0.74, v.g[1] === 'f', v.mayor, r)
      : persona(20, 18, 1, v.g === 'f', v.mayor, r);
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#E6DECC"/><circle cx="31" cy="8" r="12" fill="#EFE8D9"/>${cuerpo}</svg>`;
  }

  const LOTES = [
    { n: 1, c: 0, r: 0, p: 42.9, f: ['vista', 'bosque'] }, { n: 2, c: 1, r: 0, p: 43.9, f: ['vista', 'estero'] }, { n: 3, c: 2, r: 0, p: 44.9, f: ['vista', 'estero'] }, { n: 4, c: 3, r: 0, p: 41.9, f: ['vista'] },
    { n: 5, c: 0, r: 1, p: 35.9, f: ['bosque'] }, { n: 6, c: 1, r: 1, p: 38.9, f: ['estero'] }, { n: 7, c: 2, r: 1, p: 37.9, f: ['estero', 'bosque'] }, { n: 8, c: 3, r: 1, p: 34.9, f: ['bosque'] },
    { n: 9, c: 0, r: 2, p: 31.9, f: ['acceso'] }, { n: 10, c: 1, r: 2, p: 36.9, f: ['estero', 'acceso'] }, { n: 11, c: 2, r: 2, p: 32.9, f: ['estero', 'acceso'] }, { n: 12, c: 3, r: 2, p: 29.9, f: ['acceso'] }
  ];
  const LX = c => [18, 146, 294, 422][c], LY = [98, 210, 322], LW = 120, LH = 94;
  const PASTO = ['#5B7D4C', '#618352', '#577848', '#5E8050', '#5A7B4A', '#638553'];
  const VEND = ['Javiera', 'Matías'];
  const VISITAS = [
    { n: 'Fernanda', g: 'f' }, { n: 'Don Hernán', g: 'm', mayor: true }, { n: 'Carolina y Pablo', g: 'fm' }, { n: 'Los Muñoz', g: 'mf' },
    { n: 'Ignacio', g: 'm' }, { n: 'Paula', g: 'f' }, { n: 'Rodrigo y Vale', g: 'mf' }, { n: 'Doña Marta', g: 'f', mayor: true },
    { n: 'Tomás', g: 'm' }, { n: 'Camila', g: 'f' }, { n: 'Los Pizarro', g: 'fm' }, { n: 'Andrea', g: 'f' }
  ];
  const precio = p => '$' + p.toFixed(1).replace('.', ',') + ' M';
  const corto = n => n.length <= 9 ? n : n.includes(' y ') ? n.split(' ')[0] : n.split(' ').slice(-1)[0];
  const ESTERO = 'M280 90 C286 120 274 150 280 180 S286 240 280 270 S274 330 280 360 S286 420 280 440';

  // El paisaje: cielo, volcán, lago, prado, caminos y el estero. No cambia: se arma una vez
  let BASE = '';
  function base() {
    if (BASE) return BASE;
    const r = semilla(11);
    let s = '<defs>' +
      '<linearGradient id="fu-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB0BF"/><stop offset=".75" stop-color="#D5DED6"/><stop offset="1" stop-color="#E8E4D4"/></linearGradient>' +
      '<linearGradient id="fu-lago" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F9BAE"/><stop offset="1" stop-color="#3E6C82"/></linearGradient>' +
      '<linearGradient id="fu-prado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#486A3E"/><stop offset="1" stop-color="#2F4C2B"/></linearGradient>' +
      '<linearGradient id="fu-volI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A9CA2"/><stop offset="1" stop-color="#6E8086"/></linearGradient>' +
      '<linearGradient id="fu-volD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66777E"/><stop offset="1" stop-color="#4F6067"/></linearGradient>' +
      '<radialGradient id="fu-copa" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#7FA56C"/><stop offset="1" stop-color="#3B6136"/></radialGradient>' +
      '<pattern id="fu-franjas" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="8" height="16" fill="#fff" opacity=".05"/></pattern>' +
      '<filter id="fu-ruido" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .14  0 0 0 0 .06  0 0 0 .7 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '</defs>';
    s += '<rect width="560" height="74" fill="url(#fu-cielo)"/>';
    s += '<g fill="#fff" opacity=".55"><ellipse cx="96" cy="22" rx="34" ry="6"/><ellipse cx="124" cy="17" rx="20" ry="6"/><ellipse cx="236" cy="34" rx="26" ry="4.5"/><ellipse cx="510" cy="20" rx="30" ry="5"/></g>';
    s += '<path d="M0 64 L36 50 L70 56 L118 42 L160 54 L206 47 L250 58 V74 H0Z" fill="#9DB0B4"/><path d="M440 60 L486 36 L506 30 L524 38 L560 50 V74 H440Z" fill="#94A8AD"/><path d="M494 34 L506 30 L516 35 L510 38 L504 35 L498 38Z" fill="#F4F6F5"/>';
    s += '<path d="M300 66 L389 12 Q395 8 401 12 L395 66Z" fill="url(#fu-volI)"/><path d="M395 66 L401 12 L496 66Z" fill="url(#fu-volD)"/>';
    s += '<path d="M370 25 L389 12 Q395 8 401 12 L421 25 L413 30 L405 24 L398 32 L391 25 L381 31Z" fill="#FBFBF8"/><path d="M395 9.5 L401 12 L421 25 L413 30 L405 24 L398 32 L396 30Z" fill="#D9E2E5"/>';
    s += '<path d="M352 48 L366 40 M372 52 L384 36 M414 40 L428 50" stroke="#5F7077" stroke-width="1.2" opacity=".6"/>';
    s += '<path d="M0 74 Q60 56 132 66 T268 62 T410 66 T560 58 V80 H0Z" fill="#587650"/><path d="M0 78 Q90 66 190 74 T380 72 T560 70 V84 H0Z" fill="#46663F"/>';
    s += '<rect y="76" width="560" height="16" fill="url(#fu-lago)"/><path d="M330 77 L395 90 L460 77Z" fill="#fff" opacity=".1"/>';
    s += '<path d="M30 82h46M120 86h70M240 80h40M330 85h60M440 81h80" stroke="#D3E4EA" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>';
    s += '<rect y="91" width="560" height="6" fill="#CDBB92"/><rect y="96.5" width="560" height="1.5" fill="#A8946C"/>';
    s += '<rect y="98" width="560" height="342" fill="url(#fu-prado)"/><rect y="98" width="560" height="342" fill="#000" filter="url(#fu-ruido)" opacity=".55"/>';
    for (const [y, hh] of [[194, 14], [306, 14]]) {
      s += `<rect y="${y}" width="560" height="${hh}" fill="#CDB991"/><path d="M0 ${y + 0.7}H560M0 ${y + hh - 0.7}H560" stroke="#A8936A" stroke-width="1.4"/>` +
        `<path d="M0 ${y + 4.5}H560M0 ${y + hh - 4.5}H560" stroke="#B9A47A" stroke-width="2.2"/>`;
    }
    s += '<rect y="418" width="560" height="22" fill="#BFA97F"/><path d="M0 418.7H560" stroke="#9C875F" stroke-width="1.4"/><path d="M0 429H560" stroke="#EDE3CB" stroke-width="1.6" stroke-dasharray="12 9"/>';
    s += '<text x="20" y="437" class="fu-cam">Camino público</text>';
    let pied = '';
    for (let i = 0; i < 26; i++) { const yy = 100 + r() * 330, xx = 280 + (r() < 0.5 ? -1 : 1) * (9 + r() * 4); if (yy % 112 > 92) continue; pied += `<ellipse cx="${f1(xx)}" cy="${f1(yy)}" rx="${f1(1.6 + r() * 1.6)}" ry="${f1(1.2 + r())}" fill="#9AA09A"/>`; }
    s += `<path d="${ESTERO}" fill="none" stroke="#2D4A2C" stroke-width="17" stroke-linecap="round"/>${pied}` +
      `<path d="${ESTERO}" fill="none" stroke="#4F8499" stroke-width="10" stroke-linecap="round"/><path d="${ESTERO}" fill="none" stroke="#7FB0C2" stroke-width="5" stroke-linecap="round"/>` +
      `<path class="fu-flujo" d="${ESTERO}" fill="none" stroke="#D6EAF0" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
    for (const [y, hh] of [[194, 14], [306, 14], [418, 22]]) {
      let tablas = '';
      for (let x = 264; x < 296; x += 4) tablas += `<path d="M${x} ${y - 1}V${y + hh + 1}" stroke="#6E5238" stroke-width="1"/>`;
      s += `<rect x="263" y="${y - 2}" width="34" height="${hh + 4}" fill="#9A7650"/>${tablas}<path d="M262 ${y - 2}h36M262 ${y + hh + 2}h36" stroke="#4E3A28" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return (BASE = s);
  }
  function arboles(x, y) {
    return [[LW - 46, LH - 20, 10], [LW - 25, LH - 31, 13], [LW - 12, LH - 14, 9], [LW - 30, LH - 9, 7]].map(([dx, dy, rr]) =>
      `<ellipse cx="${x + dx + 4}" cy="${f1(y + dy + rr * 0.7)}" rx="${rr}" ry="${f1(rr * 0.45)}" fill="#000" opacity=".22"/>` +
      `<circle cx="${x + dx}" cy="${y + dy}" r="${rr}" fill="url(#fu-copa)"/><circle cx="${f1(x + dx - rr * 0.35)}" cy="${f1(y + dy - rr * 0.38)}" r="${f1(rr * 0.32)}" fill="#9CC283" opacity=".55"/>`).join('');
  }

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).fundos = (root, ctx) => {
    fuentes();
    const esc = ctx.esc;
    const G = { muerto: false, vivo: false, raf: 0, last: 0, timers: [], res: [] };
    const tras = (ms, f) => { const t = setTimeout(() => { if (!G.muerto) f(); }, ms); G.timers.push(t); return t; };
    root.innerHTML = `<div class="fu">
      <div class="fu-hud"><span class="fu-v">Vuelta 1 · Planilla y WhatsApp</span><span class="fu-t">1:00</span><span class="fu-p">Vendido $0,0 M · Dobles 0</span><span class="fu-sello">Planilla · actualizada hace 0 s</span></div>
      <div class="fu-grid">
        <div class="fu-izq">
          <div class="fu-cli" aria-label="Visitas esperando"></div>
          <div class="fu-chat"><div class="fu-chat-h"><b class="fu-ct">Grupo de ventas</b><small class="fu-cs">Javiera, Matías y tú</small></div><div class="fu-chat-l" aria-live="polite"></div></div>
        </div>
        <div class="fu-mapa">
          <svg viewBox="0 0 560 440" role="group" aria-label="Plano del parque con sus doce lotes"><g class="fu-base">${base()}</g><g class="fu-lotes"></g><g class="fu-txt" pointer-events="none"></g></svg>
          <div class="fu-globo" hidden></div>
        </div>
      </div>
    </div>`;
    const $ = s => root.querySelector(s);
    const fu = $('.fu'), capaL = $('.fu-lotes'), txt = $('.fu-txt'), lista = $('.fu-cli'), chat = $('.fu-chat-l'), globo = $('.fu-globo'), mapa = $('.fu-mapa');
    let S = null;

    function nuevo(r) { S = { r, t: SEG, real: {}, vista: {}, cli: [], sel: null, ventas: 0, monto: 0, dobles: 0, fueron: 0, nCli: 4, nBot: rnd(7, 9), nSync: 20, comp: [], desde: 0, cola: [], uid: 0, usados: [] }; }

    function pintarLotes() {
      let a = '', b = '';
      const sel = S.r === 2 && G.vivo ? S.cli.find(c => c.id === S.sel) : null;
      for (const l of LOTES) {
        const x = LX(l.c), y = LY[l.r], v = S.vista[l.n];
        const marca = sel ? (!v && l.f.includes(sel.f) && l.p <= sel.tope ? ' calza' : ' no') : '';
        const lab = `Lote ${l.n}, ${precio(l.p)}, ${l.f.map(k => RASGO[k]).join(' y ')}${v ? (v.tuyo ? ', vendido a ' : ', reservado por ') + v.q : ''}`;
        a += `<g class="fu-lote${marca}" data-n="${l.n}" tabindex="0" role="button" aria-label="${esc(lab)}">` +
          `<rect class="lb" x="${x}" y="${y}" width="${LW}" height="${LH}" rx="5" fill="${PASTO[l.n % PASTO.length]}"/>` +
          `<rect x="${x}" y="${y}" width="${LW}" height="${LH}" rx="5" fill="url(#fu-franjas)" pointer-events="none"/>` +
          `<rect x="${x + 3.5}" y="${y + 3.5}" width="${LW - 7}" height="${LH - 7}" rx="3" fill="none" stroke="#E6D9B6" stroke-width="1.6" stroke-dasharray="1.6 5" opacity=".9" pointer-events="none"/>` +
          (l.f.includes('bosque') ? arboles(x, y) : '') + '</g>';
        if (!v) {
          b += `<g class="fu-lt${marca}"><rect x="${x + 9}" y="${y + 10}" width="96" height="50" rx="6" fill="#000" opacity=".2"/>` +
            `<rect x="${x + 7}" y="${y + 7}" width="96" height="50" rx="6" fill="#F4F1EA"/>` +
            `<text x="${x + 15}" y="${y + 24}" class="fu-ln">Lote ${l.n}</text><text x="${x + 14}" y="${y + 48}" class="fu-lp">${precio(l.p)}</text>` +
            l.f.map((k, i) => `<circle cx="${x + 19 + i * 24}" cy="${y + LH - 16}" r="10.5" fill="#F4F1EA"/><g transform="translate(${x + 11.5 + i * 24} ${y + LH - 23.5})">${ICO[k]('#1E2A22')}</g>`).join('') + '</g>';
        } else {
          const tuyo = v.tuyo;
          b += `<rect x="${x}" y="${y}" width="${LW}" height="${LH}" rx="5" fill="#0A140E" opacity="${tuyo ? 0.28 : 0.46}"/>` +
            `<path d="M${x + LW - 20} ${y + LH - 8}V${y + LH - 44}" stroke="#3A2C1E" stroke-width="2.4" stroke-linecap="round"/><path d="M${x + LW - 19} ${y + LH - 44}l16 6-16 6Z" fill="${tuyo ? '#F4F1EA' : '#C8A165'}"/>` +
            `<ellipse cx="${x + LW - 20}" cy="${y + LH - 7}" rx="6" ry="2" fill="#000" opacity=".3"/>` +
            `<rect x="${x + 9}" y="${y + 10}" width="${LW - 34}" height="60" rx="6" fill="#000" opacity=".22"/>` +
            `<rect x="${x + 7}" y="${y + 7}" width="${LW - 34}" height="60" rx="6" fill="${tuyo ? '#1B3526' : '#F3E3C3'}" stroke="${tuyo ? '#C8A165' : '#D8B982'}" stroke-width="1.2"/>` +
            `<text x="${x + 14}" y="${y + 23}" class="fu-le" fill="${tuyo ? '#D8B982' : '#8C6A35'}">${tuyo ? 'Vendido' : 'Reserva'}</text>` +
            `<text x="${x + 14}" y="${y + 44}" class="fu-lr" fill="${tuyo ? '#F4F1EA' : '#2A2418'}">${esc(corto(v.q))}</text>` +
            `<text x="${x + 14}" y="${y + 60}" class="fu-lq" fill="${tuyo ? '#B9C4B5' : '#8C7B5E'}">Lote ${l.n}</text>`;
        }
      }
      capaL.innerHTML = a;
      txt.innerHTML = b;
    }

    function pintarClientes() {
      lista.innerHTML = S.cli.length ? S.cli.map(c => `<button type="button" class="fu-c${c.id === S.sel ? ' sel' : ''}" data-id="${c.id}" aria-pressed="${c.id === S.sel}"><span class="fu-av">${c.av}</span><span class="fu-cn">${esc(c.nombre)}</span><span class="fu-cq">${icoSvg(c.f, '#1B3526')} ${RASGO[c.f]}</span><span class="fu-ct2">hasta $${c.tope} M</span><span class="fu-pac"><i></i></span></button>`).join('')
        : '<p class="fu-vacio">Nadie esperando. Ya vienen más visitas.</p>';
      barras();
      if (S.r === 2 && G.vivo) pintarLotes();
    }
    function barras() {
      for (const c of S.cli) {
        const i = lista.querySelector(`[data-id="${c.id}"] .fu-pac i`);
        if (i) { i.style.width = Math.max(0, c.pac / c.max * 100) + '%'; i.classList.toggle('apuro', c.pac < 7); }
      }
    }
    function llegaCliente() {
      const libres = LOTES.filter(l => !S.real[l.n]);
      if (!libres.length) return;
      const f = pick([...new Set(libres.flatMap(l => l.f))]);
      const pmin = Math.min(...libres.filter(l => l.f.includes(f)).map(l => l.p));
      const v = pick(VISITAS.filter(x => !S.usados.includes(x.n)));
      S.usados.push(v.n); if (S.usados.length > 7) S.usados.shift();
      const c = { id: ++S.uid, nombre: v.n, av: avatar(v), f, tope: Math.ceil(pmin + rnd(0.3, 4)), pac: 22, max: 22 };
      S.cli.push(c);
      // Si a la visita le calzan dos o más lotes, el equipo puede venderle uno de esos a otro cliente justo ahora
      const calzan = libres.filter(l => l.f.includes(c.f) && l.p <= c.tope);
      if (calzan.length > 1 && Math.random() < 0.55) S.comp.push({ en: rnd(1.4, 3.2), f: c.f, tope: c.tope });
      if (!S.sel) S.sel = c.id;
      pintarClientes();
    }
    function sacar(ids) {
      S.cli = S.cli.filter(c => !ids.includes(c.id));
      if (!S.cli.some(c => c.id === S.sel)) S.sel = S.cli.length ? S.cli[0].id : null;
      pintarClientes();
    }
    function avisar(t, sis, q, estado) {
      const p = document.createElement('p');
      if (estado) { p.className = 'fu-m fila'; p.innerHTML = `<span class="fu-chip ${estado === 'Reserva' ? 'res' : 'ven'}">${estado}</span><span>${esc(t)}</span>`; }
      else { p.className = 'fu-m' + (sis ? ' sis' : ''); p.innerHTML = (q ? `<b>${esc(q)}</b>` : '') + esc(t); }
      chat.prepend(p);
      while (chat.children.length > 7) chat.lastChild.remove();
    }
    let globoT = 0;
    function globoEn(n, t, tipo) {
      const g = capaL.querySelector(`[data-n="${n}"] .lb`);
      if (!g) return;
      const r = g.getBoundingClientRect(), m = mapa.getBoundingClientRect();
      globo.textContent = t;
      globo.className = 'fu-globo ' + (tipo || '');
      globo.style.left = (r.left + r.width / 2 - m.left) + 'px';
      globo.style.top = (r.top - m.top + 8) + 'px';
      globo.hidden = false;
      clearTimeout(globoT);
      globoT = tras(2300, () => { globo.hidden = true; });
    }
    function marcar(n, cls) {
      const g = capaL.querySelector(`[data-n="${n}"]`);
      if (!g) return;
      g.classList.add(cls);
      tras(900, () => { const g2 = capaL.querySelector(`[data-n="${n}"]`); if (g2) g2.classList.remove(cls); });
    }

    function probar(n) {
      if (!G.vivo) return;
      const l = LOTES.find(x => x.n === n), c = S.cli.find(x => x.id === S.sel);
      if (!c) return globoEn(n, 'No hay nadie esperando todavía.');
      if (S.vista[n]) return globoEn(n, S.vista[n].tuyo ? 'Ese ya lo vendiste tú.' : 'Ese ya aparece reservado.');
      if (l.p > c.tope) { c.pac -= 3; barras(); return globoEn(n, `${c.nombre}: «Se me escapa, tengo hasta $${c.tope} M».`); }
      if (!l.f.includes(c.f)) { c.pac -= 3; barras(); return globoEn(n, `${c.nombre}: «Yo buscaba ${RASGO[c.f]}».`); }
      if (S.real[n]) {
        S.dobles++;
        S.vista[n] = S.real[n];
        pintarLotes(); marcar(n, 'mal');
        globoEn(n, `¡Vendido dos veces! El lote ${n} ya era de ${S.real[n].q}.`, 'mal');
        avisar(`${c.nombre} se fue: el lote ${n} ya estaba vendido y hubo que devolverle la reserva.`, true);
        sacar([c.id]);
        hud();
        return;
      }
      S.real[n] = S.vista[n] = { q: c.nombre, tuyo: true };
      S.ventas++; S.monto += l.p;
      pintarLotes();
      globoEn(n, `¡Reservado! ${c.nombre} se queda con el lote ${n}.`, 'bien');
      if (S.r === 2) avisar(`Lote ${n} · ${c.nombre}. Promesa y comisión, en marcha.`, false, '', 'Vendido');
      sacar([c.id]);
      hud();
    }

    function botVende(quiere) {
      const libres = LOTES.filter(l => !S.real[l.n]);
      if (!libres.length) return;
      const calzan = quiere ? libres.filter(l => l.f.includes(quiere.f) && l.p <= quiere.tope) : [];
      if (quiere && calzan.length < 2) return;
      const l = calzan.length ? pick(calzan) : pick(libres), q = pick(VEND);
      S.real[l.n] = { q };
      if (S.r === 1) S.cola.push({ en: rnd(3, 8), q, t: pick([`Reservé el lote ${l.n}. Lo paso a la planilla en la tarde.`, `Ojo, el ${l.n} ya tiene abono.`, `El lote ${l.n} es de un cliente mío, no lo ofrezcan.`]) });
      else { S.vista[l.n] = S.real[l.n]; pintarLotes(); marcar(l.n, 'pulso'); avisar(`Lote ${l.n} · ${q}`, false, '', 'Reserva'); }
    }

    let ultHud = '';
    function hud() {
      const t = [mm(S.t), `Vendido ${precio(S.monto)} · Dobles ${S.dobles}`, S.r === 1 ? `Planilla · actualizada hace ${Math.floor(S.desde)} s` : 'Plano en vivo · Fundos 360'];
      const k = t.join('|');
      if (k === ultHud) return;
      ultHud = k;
      $('.fu-t').textContent = t[0]; $('.fu-p').textContent = t[1]; $('.fu-sello').textContent = t[2];
      $('.fu-t').classList.toggle('poco', S.t < 10);
    }

    function paso(now) {
      if (!G.vivo || G.muerto) return;
      const dt = Math.min(0.1, (now - G.last) / 1000);
      G.last = now;
      S.t -= dt;
      for (const c of S.cli) c.pac -= dt;
      const idos = S.cli.filter(c => c.pac <= 0);
      if (idos.length) { idos.forEach(c => { S.fueron++; avisar(`${c.nombre} se cansó de esperar y se fue.`, true); }); sacar(idos.map(c => c.id)); }
      S.nCli -= dt;
      if (S.nCli <= 0) { if (S.cli.length < 4) llegaCliente(); S.nCli = rnd(4.2, 6); }
      S.nBot -= dt;
      if (S.nBot <= 0) { botVende(); S.nBot = rnd(9, 12); }
      for (const k of S.comp) k.en -= dt;
      const ya = S.comp.filter(k => k.en <= 0);
      if (ya.length) { ya.forEach(k => botVende(k)); S.comp = S.comp.filter(k => k.en > 0); }
      if (S.r === 1) {
        S.nSync -= dt; S.desde += dt;
        if (S.nSync <= 0) {
          S.nSync = 20; S.desde = 0;
          let cambio = false;
          for (const n in S.real) if (!S.vista[n]) { S.vista[n] = S.real[n]; cambio = true; }
          if (cambio) pintarLotes();
          avisar('Alguien puso al día la planilla.', true);
        }
        for (const m of S.cola) m.en -= dt;
        const listos = S.cola.filter(m => m.en <= 0);
        if (listos.length) { listos.forEach(m => avisar(m.t, false, m.q)); S.cola = S.cola.filter(m => m.en > 0); }
      }
      hud(); barras();
      if (S.t <= 0 || !LOTES.some(l => !S.real[l.n])) { terminar(); return; }
      G.raf = requestAnimationFrame(paso);
    }

    function empezar(r) {
      nuevo(r); ultHud = '';
      fu.classList.toggle('vivo', r === 2);
      $('.fu-v').textContent = r === 1 ? 'Vuelta 1 · Planilla y WhatsApp' : 'Vuelta 2 · Con Fundos 360';
      $('.fu-ct').textContent = r === 1 ? 'Grupo de ventas' : 'Fundos 360 · Movimientos';
      $('.fu-cs').textContent = r === 1 ? 'Javiera, Matías y tú' : 'Todo el equipo, en vivo';
      chat.innerHTML = '';
      if (r === 1) avisar('Buenos días, hoy hay visitas desde las 10. Lo que vendan, avisen por aquí.', false, 'Javiera');
      else avisar('Plano compartido: cada reserva se ve al instante.', true);
      globo.hidden = true;
      G.vivo = true;
      pintarLotes();
      llegaCliente(); llegaCliente(); llegaCliente();
      hud();
      G.last = performance.now();
      G.raf = requestAnimationFrame(paso);
    }

    function terminar() {
      G.vivo = false;
      cancelAnimationFrame(G.raf);
      pintarLotes();
      G.res[S.r - 1] = { monto: S.monto, dobles: S.dobles, fueron: S.fueron, ventas: S.ventas };
      const r = G.res[S.r - 1], todo = S.t > 0;
      if (S.r === 1) tras(900, () => entreVueltas(r, todo));
      else tras(900, final);
    }

    // Entre vueltas: cómo fue con la planilla y, con su demostración, qué cambia con Fundos 360
    function entreVueltas(r, todo) {
      const tit = r.dobles ? `Vendiste ${r.dobles === 1 ? 'un lote' : r.dobles + ' lotes'} dos veces.` : r.ventas ? 'Te salvaste, esta vez.' : 'Las visitas se fueron.';
      const demo = window.BP_DEMOS && window.BP_DEMOS.fundos2;
      ctx.pantalla(`<p class="jv-k">Vuelta 1 de 2 · lista</p><h3>${tit}</h3>${todo ? '<p>¡Se vendió todo el parque antes del minuto!</p>' : ''}
        <div class="jv-stats"><div><b>${precio(r.monto)}</b><span>vendido</span></div><div><b>${r.dobles}</b><span>ventas dobles</span></div><div><b>${r.fueron}</b><span>visitas que se fueron</span></div></div>
        <div class="jv-guia"><img src="../../assets/oficina/caras/engine.webp" alt=""><p><b>The Engine:</b> ${r.dobles ? 'La planilla no estaba al día: lo que vendían Javiera y Matías llegaba por el grupo, a veces tarde.' : 'Tuviste que vender mirando el grupo, porque la planilla no estaba al día.'} Ahora juegas con Fundos 360: un solo plano para todo el equipo.</p></div>
        ${demo ? '<div class="jv-demo" aria-hidden="true"></div>' : ''}
        <ol class="jv-pasos"><li>Cuando alguien reserva, el lote cambia al instante para todos.</li><li>Toca una visita y el plano marca en dorado los lotes que le calzan.</li></ol>
        <div class="jv-fila jv-pega"><button type="button" class="jv-go">Jugar la vuelta 2</button></div>`,
        d => {
          if (demo && window.BP_DEMO) { d.querySelector('.jv-card').classList.add('con-demo'); window.BP_DEMO(d.querySelector('.jv-demo'), demo); }
          d.querySelector('.jv-go').addEventListener('click', () => { d.remove(); empezar(2); });
        });
    }

    function final() {
      const [a, b] = G.res, mx = Math.max(a.monto, b.monto, 1);
      const barra = (l, v, p) => `<div><span>${l}</span><span class="tr"><i${p ? ' class="p"' : ''} style="width:${Math.max(2, v / mx * 100).toFixed(1)}%"></i></span><span>${precio(v)}</span></div>`;
      ctx.fin({
        cara: 'engine',
        titulo: b.dobles <= a.dobles ? 'Con un solo plano, nada se vende dos veces.' : 'Un solo plano, para todo el equipo.',
        texto: `Con la planilla vendiste ${precio(a.monto)}, con ${a.dobles === 1 ? 'una venta doble' : a.dobles + ' ventas dobles'}. Con Fundos 360, ${precio(b.monto)} y ${b.dobles === 1 ? 'una' : b.dobles}. Así trabaja Fundos 360: contactos, reservas, escrituras y comisiones en un mismo lugar, en vez de planillas, WhatsApp y papel.`,
        stats: [[`${a.dobles} → ${b.dobles}`, 'ventas dobles: con la planilla y con Fundos 360'], [`${a.fueron} → ${b.fueron}`, 'visitas que se fueron'], [`${a.ventas} → ${b.ventas}`, 'lotes reservados']],
        extra: `<p class="jv-msg">Vendido en el minuto</p><div class="jv-barras">${barra('Planilla y WhatsApp', a.monto, true)}${barra('Fundos 360', b.monto)}</div><p class="jv-nota">Lotes, precios, visitas y vendedores son de ejemplo.</p>`,
        datos: { planilla: a, fundos: b }
      });
    }

    // Lo que se toca: una visita para atenderla y un lote para reservárselo
    root.addEventListener('click', e => {
      const cl = e.target.closest('.fu-c');
      if (cl && G.vivo) { S.sel = +cl.dataset.id; pintarClientes(); return; }
      const g = e.target.closest('.fu-lote');
      if (g) probar(+g.dataset.n);
    });
    capaL.addEventListener('keydown', e => {
      const g = e.target.closest('.fu-lote');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); probar(+g.dataset.n); }
    });

    // Detrás de la portada, el parque ya con dos reservas y la gente llegando
    nuevo(1);
    S.real[2] = S.vista[2] = { q: 'Javiera' };
    S.real[9] = S.vista[9] = { q: 'Matías' };
    pintarLotes();
    ctx.intro({
      cara: 'engine',
      titulo: 'Día de visitas en el parque.',
      texto: 'Es sábado y llegan visitas a la sala de ventas. Cada una busca algo y tiene su tope. Javiera y Matías venden el mismo parque que tú.',
      pasos: [
        'Toca una visita y después un lote que tenga lo que busca y que le alcance: se reserva al tiro.',
        'Si el lote no le calza, se impacienta. Si se le acaba la barra, se va.',
        'Son dos vueltas de un minuto: primero con la planilla y el grupo de WhatsApp, después con Fundos 360.'
      ],
      boton: 'Abrir la sala de ventas'
    }, () => empezar(1));

    return { stop() { G.muerto = true; G.vivo = false; cancelAnimationFrame(G.raf); G.timers.forEach(clearTimeout); } };
  };

  /* Las demostraciones, con la mano de demo.js: antes de la vuelta 1 (fundos) y antes de la 2 (fundos2). Una visita, un
     parque de cuatro lotes y lo que pasa al reservar. Cada vuelta del guion parte de cero. */
  const ESC_DEMO = (vivo) => {
    const tarjeta = (cls, v, f, tope) => `<b class="dfu-c ${cls}"><span class="dfu-av">${avatar(v)}</span><span class="dfu-ct"><strong>${v.n}</strong><em>${icoSvg(f, '#1B3526')} ${RASGO[f]}</em><i>hasta $${tope} M</i></span></b>`;
    const lote = (cls, n, p, fs, quien, extra = '') => `<b class="dfu-l ${cls}"><span class="dfu-tag"><small>Lote ${n}</small><strong>${precio(p)}</strong><em>${fs.map(k => `<span>${icoSvg(k, '#1E2A22')}</span>`).join('')}</em></span>` +
      `<span class="dfu-est v">Vendido<strong>${quien}</strong></span>${extra}</b>`;
    return `<div class="dfu${vivo ? ' vivo' : ''}">
      <div class="dfu-izq">${vivo ? '' : tarjeta('c1', { n: 'Paula', g: 'f' }, 'vista', 44)}${tarjeta('c2', { n: 'Tomás', g: 'm' }, 'vista', 45)}
        ${vivo ? '<span class="dfu-feed"><span class="fu-chip res">Reserva</span>Lote 2 · Javiera</span>' : '<span class="dfu-wa"><strong>Javiera</strong>Ojo, el 2 ya tiene abono.</span>'}</div>
      <div class="dfu-mapa"><i class="dfu-lago"></i>
        ${lote('l1', 1, 42.9, ['vista', 'bosque'], vivo ? 'Tomás' : 'Paula')}
        ${lote('l2', 2, 43.9, ['vista', 'estero'], '', '<span class="dfu-est m">¡Dos veces!<strong>Era de Javiera</strong></span><span class="dfu-est r">Reserva<strong>Javiera</strong></span>')}
        ${lote('l3', 5, 35.9, ['bosque'], '')}${lote('l4', 6, 38.9, ['estero'], '')}</div>
    </div>`;
  };
  const D = window.BP_DEMOS = window.BP_DEMOS || {};
  D.fundos = {
    dur: 9600,
    get html() { return ESC_DEMO(false); },
    pasos: [[100, 'txt', 'Toca una visita: mira qué busca y cuánto tiene.'], [900, 'ir', '.c1'], [1400, 'toca'], [1450, 'clase', '.c1', 'sel'],
      [1500, 'txt', 'Paula busca vista al lago y tiene hasta $44 M.'], [2600, 'ir', '.l1'], [3100, 'toca'], [3150, 'clase', '.l1', 'ven'], [3150, 'clase', '.c1', 'fue'],
      [3200, 'txt', 'El lote 1 tiene vista y le alcanza: ¡reservado!'], [4300, 'ir', '.c2'], [4800, 'toca'], [4850, 'clase', '.c2', 'sel'],
      [4900, 'txt', 'Tomás también busca vista al lago.'], [5900, 'ir', '.l2'], [6400, 'toca'], [6450, 'clase', '.l2', 'mal'],
      [6500, 'txt', '¡Vendido dos veces! Javiera ya lo había vendido.'], [7500, 'fuera'], [7600, 'clase', '.dfu-wa', 've'],
      [7650, 'txt', 'En la vuelta 1, la planilla y el grupo avisan tarde.']]
  };
  D.fundos2 = {
    dur: 7800,
    get html() { return ESC_DEMO(true); },
    pasos: [[100, 'txt', 'Con Fundos 360, todo el equipo ve el mismo plano.'], [1000, 'ir', '.c2'], [1500, 'toca'], [1550, 'clase', '.c2', 'sel'],
      [1600, 'clase', '.l1', 'calza'], [1600, 'clase', '.l2', 'calza'], [1600, 'clase', '.l3', 'no'], [1600, 'clase', '.l4', 'no'],
      [1650, 'txt', 'Toca una visita: se marcan en dorado los lotes que le calzan.'], [3300, 'quita', '.l2', 'calza'], [3300, 'clase', '.l2', 'res'], [3350, 'clase', '.dfu-feed', 've'],
      [3400, 'txt', 'Javiera reserva el lote 2 y lo ves al instante.'], [4800, 'ir', '.l1'], [5300, 'toca'], [5350, 'quita', '.l1', 'calza'], [5350, 'clase', '.l1', 'ven'],
      [5400, 'txt', '¡Reservado! Nada se vende dos veces.'], [6500, 'fuera']]
  };
})();
