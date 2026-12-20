/* Cronómetro: un día de la inmobiliaria de ejemplo, medido. Lupe corre la regla de 9:00 a 21:00 y tú marcas lo que
   sobra con el resaltador. Cada hallazgo se anota en minutos al día: esa es la línea base. Cifras de ejemplo. */
(() => {
  const HORA = 6000;           // pesos por hora, de ejemplo
  const SEG = 60;              // lo que dura el día en el juego
  const H0 = 9, H1 = 21;       // de 9:00 a 21:00
  const CARRILES = ['Camila · ventas', 'Tomás · ventas', 'Rosa · recepción', 'WhatsApp del local'];

  // Lo que sobra (se repite en el día) y lo que vale (no se toca). min: minutos al día, la línea base.
  const HALLAZGOS = [
    { id: 'planilla', c: 'Copiar consultas a la planilla', min: 30, t: 'Cada consulta se escribe dos veces: en el chat y en la planilla.', sol: 'Que cada consulta llegue sola a un solo lugar, el CRM.' },
    { id: 'whatsapp', c: 'Consultas de la noche sin respuesta', min: 25, t: 'Lo que llega después de las 19:00 espera hasta mañana. Algunos no esperan.', sol: 'Un asistente que conteste y agende a cualquier hora.' },
    { id: 'espera', c: 'Clientes esperando su carpeta', min: 20, t: 'El cliente espera mientras alguien busca su carpeta en papel.', sol: 'La ficha del cliente a un toque, en el CRM.' },
    { id: 'ficha', c: 'La misma ficha dos veces', min: 18, t: 'Se tipea la ficha y además se imprime para firmarla.', sol: 'Eliminar la ficha impresa: se firma en pantalla.' },
    { id: 'archivo', c: 'Buscar contratos en papel', min: 15, t: 'Encontrar un contrato en el archivador toma diez minutos.', sol: 'Contratos digitales, buscables por cliente.' },
    { id: 'pizarra', c: 'Visitas en la pizarra', min: 12, t: 'Las visitas se anotan en la pizarra y se borran: nadie sabe cuántas hubo.', sol: 'Una agenda de visitas conectada al CRM.' }
  ];
  // [carril, hora, texto, id del hallazgo o texto de Lupe si vale]
  const DIA = [
    [0, 9.2, 'Responder las consultas de la mañana', 'Responder rápido vale. Eso no sobra.'],
    [0, 11.3, 'Copiar las consultas del chat a la planilla', 'planilla'],
    [0, 13.5, 'Visita · depto 2D en Ñuñoa', 'Una visita es la venta en marcha. No sobra.'],
    [0, 15.7, 'Pasar las consultas a la planilla, otra vez', 'planilla'],
    [0, 17.9, 'Llamar a un cliente interesado', 'Llamar a un interesado es vender. No sobra.'],
    [1, 9.7, 'Llamada con un cliente nuevo', 'Hablar con un cliente nuevo vale. No sobra.'],
    [1, 11.9, 'Copiar a la planilla las consultas de Meta', 'planilla'],
    [1, 14.1, 'Buscar un contrato en el archivador', 'archivo'],
    [1, 16.3, 'Visita · casa 3D en La Florida', 'Una visita es la venta en marcha. No sobra.'],
    [1, 18.5, 'Firma de una promesa de compra', 'La firma es justo lo que se busca. No sobra.'],
    [2, 9.4, 'Tipear la ficha y además imprimirla para firmar', 'ficha'],
    [2, 11.6, 'Cliente esperando mientras buscan su carpeta', 'espera'],
    [2, 13.8, 'Recibir a una clienta para su visita', 'Recibir bien a un cliente vale. No sobra.'],
    [2, 16.0, 'Tipear otra ficha e imprimirla', 'ficha'],
    [2, 18.2, 'Anotar las visitas en la pizarra y borrarlas', 'pizarra'],
    [3, 10.1, 'Consulta respondida en 5 minutos', 'Eso está bien: se respondió al tiro.'],
    [3, 12.9, 'Consulta respondida y visita agendada', 'Eso es lo que queremos. No sobra.'],
    [3, 15.6, 'Consulta por Meta respondida', 'Eso está bien: se respondió.'],
    [3, 19.1, '8 consultas sin respuesta hasta mañana', 'whatsapp']
  ];

  const hh = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
  const hm = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim() : m + ' min';
  const fmt = n => '$' + n.toLocaleString('es-CL');

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).cronometro = (root, ctx) => {
    const OP = ctx.opciones || {};
    const S = { t: 0, hall: [], vivo: false, raf: 0, last: 0, muerto: false, toques: 0, mano: 0, ro: null };
    root.innerHTML = `<div class="dm">
      <div class="dm-hud"><b><span class="dm-pal">Hallazgos </span><span class="dm-n">0</span> de ${HALLAZGOS.length}</b><span class="dm-sobra">Sobra <b>0 min</b> al día</span><span class="dm-t">${hh(H0)}</span></div>
      <div class="dm-zona" tabindex="-1"><div class="dm-dia">
        ${CARRILES.map((n, i) => `<div class="dm-carril" data-c="${i}"><span class="dm-quien">${n}</span></div>`).join('')}
        <div class="dm-regla" aria-hidden="true"></div>
        <div class="dm-cursor" aria-hidden="true"><i></i></div>
      </div></div>
      <div class="cr-nota"><img src="../../assets/oficina/caras/lupe.webp" alt=""><p aria-live="polite"><b>Lupe:</b> El día corre. Toca lo que sobra y yo lo mido.</p></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const zona = $('.dm-zona'), dia = $('.dm-dia'), regla = $('.dm-regla'), cursor = $('.dm-cursor');
    const nota = $('.cr-nota p'), elT = $('.dm-t'), elN = $('.dm-n'), elSobra = $('.dm-sobra b');
    const decir = html => { nota.innerHTML = '<b>Lupe:</b> ' + html; };

    // Las tarjetas del día: todas parecen trabajo; hay que leerlas
    const cards = DIA.map(([c, h, txt, que], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dm-card fut';
      b.dataset.i = i;
      const hal = HALLAZGOS.find(x => x.id === que);
      b.innerHTML = `<small>${hh(h)}</small><b>${ctx.esc(txt)}</b><span class="dm-et"></span>`;
      b.setAttribute('aria-label', `${hh(h)}, ${CARRILES[c]}: ${txt}`);
      root.querySelector(`.dm-carril[data-c="${c}"]`).appendChild(b);
      return { el: b, c, h, txt, hal, t: hal ? '' : que };
    });
    regla.innerHTML = Array.from({ length: (H1 - H0) * 4 + 1 }, (_, i) => {
      const h = H0 + i / 4, x = i / ((H1 - H0) * 4) * 100;
      return `<i class="${i % 4 ? '' : 'h'}" style="left:${x}%"></i>${i % 4 ? '' : `<span style="left:${x}%">${h}:00</span>`}`;
    }).join('');

    // El ancho del día: entero en escritorio; en el teléfono se recorre de lado siguiendo la regla
    function medir() {
      const w = Math.max(zona.clientWidth - 2, 800);
      dia.style.width = w + 'px';
      const ph = w / (H1 - H0);
      cards.forEach(k => { k.el.style.left = ((k.h - H0) * ph + 4) + 'px'; k.el.style.width = Math.min(150, ph * 2 - 10) + 'px'; });
    }
    S.ro = new ResizeObserver(medir); S.ro.observe(zona);
    medir();
    zona.addEventListener('pointerdown', () => { S.mano = 2.2; });
    zona.addEventListener('wheel', () => { S.mano = 2.2; }, { passive: true });

    function tocar(k) {
      if (!S.vivo) return;
      S.toques++;
      if (k.hal) {
        if (S.hall.includes(k.hal)) { decir(`Ese ya lo anoté: ${k.hal.min} minutos al día.`); return; }
        S.hall.push(k.hal);
        cards.filter(x => x.hal === k.hal).forEach(x => {
          x.el.classList.add('hall');
          x.el.querySelector('.dm-et').textContent = `Sobra ${x.hal.min} min al día`;
          x.el.setAttribute('aria-label', `${x.txt}: sobra, ${x.hal.min} minutos al día`);
        });
        elN.textContent = S.hall.length;
        const min = S.hall.reduce((a, x) => a + x.min, 0);
        elSobra.textContent = hm(min);
        elSobra.parentElement.classList.remove('sube'); void elSobra.offsetWidth; elSobra.parentElement.classList.add('sube');
        decir(`${ctx.esc(k.hal.t)} Anoto <b>${k.hal.min} minutos al día</b>.`);
        if (S.hall.length === HALLAZGOS.length) terminar();
      } else {
        S.t = Math.min(SEG, S.t + 2.5);
        k.el.classList.remove('nope'); void k.el.offsetWidth; k.el.classList.add('nope');
        decir(`${ctx.esc(k.t)} <span class="dm-menos">Te cuesta media hora del día.</span>`);
      }
    }
    cards.forEach(k => k.el.addEventListener('click', () => tocar(k)));

    function pintar() {
      const h = H0 + (H1 - H0) * Math.min(1, S.t / SEG), x = (h - H0) / (H1 - H0) * dia.clientWidth;
      cursor.style.transform = `translateX(${x}px)`;
      elT.textContent = hh(h);
      cards.forEach(k => { if (k.el.classList.contains('fut') && h >= k.h - 0.15) k.el.classList.remove('fut'); });
      if (S.mano <= 0 && dia.clientWidth > zona.clientWidth + 4) zona.scrollLeft = Math.max(0, x - zona.clientWidth * 0.62);
    }

    function paso(now) {
      if (!S.vivo || S.muerto) return;
      const dt = Math.min(0.1, (now - S.last) / 1000);
      S.last = now;
      S.t += dt;
      if (S.mano > 0) S.mano -= dt;
      elT.classList.toggle('poco', S.t > SEG - 10);
      pintar();
      if (S.t >= SEG) { terminar(); return; }
      S.raf = requestAnimationFrame(paso);
    }

    function terminar() {
      S.vivo = false;
      cancelAnimationFrame(S.raf);
      cards.forEach(k => { k.el.classList.remove('fut'); if (k.hal && !S.hall.includes(k.hal)) k.el.classList.add('falta'); });
      setTimeout(() => { if (!S.muerto) diagnostico(); }, 1100);
    }

    function diagnostico() {
      const min = S.hall.reduce((a, h) => a + h.min, 0);
      const mejor = S.hall.length ? S.hall.reduce((a, x) => x.min > a.min ? x : a) : null;
      const horasMes = Math.round(min * 22 / 60), pesos = Math.round(min * 22 / 60 * HORA);
      const filas = HALLAZGOS.map(h => S.hall.includes(h)
        ? `<li><b>${h.c}</b><span>${h.min} min al día · ${fmt(Math.round(h.min * 22 / 60 * HORA))} al mes</span></li>`
        : `<li class="no">No lo viste: ${h.c}<span>${h.min} min al día</span></li>`).join('');
      ctx.fin({
        cara: 'lupe',
        titulo: 'Diagnóstico de ejemplo, firmado por Lupe.',
        texto: mejor ? `Lo que más pesa: «${mejor.c}». ${mejor.sol}` : 'Esta vez no alcanzaste a marcar nada. Lupe vuelve mañana con su regla.',
        stats: OP.semana
          ? [[`${S.hall.length} de ${HALLAZGOS.length}`, 'cosas que sobran, encontradas'], [hm(min), 'al día en lo que sobra'], [String(Math.round(min * 5 / 6) / 10).replace('.', ',') + ' h', 'a la semana, con lo que encontraste']]
          : [[`${S.hall.length} de ${HALLAZGOS.length}`, 'cosas que sobran, encontradas'], [hm(min), 'al día'], [horasMes + ' h', 'al mes'], [fmt(pesos), 'al mes, con una hora de $6.000 de ejemplo']],
        extra: `<ul class="jv-lista">${filas}</ul>`,
        datos: { hall: S.hall.map(h => h.id), de: HALLAZGOS.length, min, mejor: mejor ? mejor.c : '' }
      });
    }

    ctx.intro({
      cara: 'lupe',
      titulo: 'Un día de la inmobiliaria, medido.',
      texto: 'Lupe corre la regla de 9:00 a 21:00. En cada fila, lo que hace cada persona.',
      pasos: [
        'Lee las tarjetas a medida que el día avanza. Casi todas parecen trabajo.',
        'Toca las que sobran: lo que se hace dos veces, lo que espera, lo que se busca a mano. Lupe lo mide en minutos al día.',
        'Tocar trabajo que vale te cuesta media hora del día.',
        `Hay ${HALLAZGOS.length} cosas que sobran, y algunas se repiten. El día dura un minuto.`
      ],
      boton: 'Empezar el día'
    }, () => { S.vivo = true; S.last = performance.now(); pintar(); S.raf = requestAnimationFrame(paso); });
    pintar();

    return { stop() { S.muerto = true; S.vivo = false; cancelAnimationFrame(S.raf); if (S.ro) S.ro.disconnect(); } };
  };
})();
