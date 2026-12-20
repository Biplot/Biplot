/* El Lunes: la bandeja de entrada de la inmobiliaria de ejemplo. Cada consulta trae un comentario que hay que leer
   para saber qué hacer con ella. A mano, llegan más rápido de lo que se alcanzan a leer. Con la rebanada, el asistente
   las lee y las clasifica solo, y a ti te pasa solo las que no entiende. */
(() => {
  const NOMBRES = ['Tomás Fuentes', 'Javiera Soto', 'Diego Muñoz', 'Paula Reyes', 'Andrés Silva', 'Rocío Pérez',
    'Ignacio Vera', 'Camila Rojas', 'Martín Araya', 'Florencia Vera', 'Matías Contreras', 'Valentina Díaz',
    'Sebastián Morales', 'Catalina Herrera', 'Felipe Castro', 'Antonia Navarro', 'Joaquín Espinoza',
    'Isidora Lagos', 'Vicente Rojas', 'Fernanda Pino', 'Benjamín Toro', 'Josefa Cárdenas', 'Lucas Bravo', 'Emilia Sáez'];
  const CANALES = ['WhatsApp', 'Formulario', 'Meta'];
  const PROPS = ['Depto 2D · Ñuñoa', 'Casa 3D · La Florida', 'Depto 1D · Providencia', 'Depto 3D · Las Condes', 'Casa 4D · Peñalolén'];
  const COLS = [
    { k: 'visita', n: 'Agendar visita', quiere: 'agendar una visita', hizo: 'le agendaste una visita' },
    { k: 'precio', n: 'Enviar precio', quiere: 'saber el precio', hizo: 'le mandaste el precio' },
    { k: 'duda', n: 'Responder duda', quiere: 'resolver una duda', hizo: 'le respondiste una duda' },
    { k: 'fuera', n: 'Descartar', quiere: 'nada: había que descartarla', hizo: 'la descartaste' }
  ];
  // Comentarios: algunos tienen palabras que despistan («precio» en una visita, «ir a verlo» en un precio)
  const MSJ = {
    visita: ['¿Puedo ir a verlo el sábado en la mañana?', 'Me gustaría conocerlo esta semana.', '¿A qué hora se puede visitar?',
      'Estoy cerca, ¿lo puedo ver hoy?', 'Ya vi el precio y me sirve. ¿Cuándo lo vemos?', 'Quiero agendar para el jueves.',
      'No tengo dudas, solo quiero verlo en persona.'],
    precio: ['¿Cuánto es el pie?', '¿En cuántas UF está?', '¿Aceptan crédito hipotecario?', 'Antes de ir a verlo, ¿cuánto cuesta?',
      '¿Cuánto son los gastos comunes?', '¿Hay descuento si pago al contado?', 'Me encantó la foto. ¿Valor?'],
    duda: ['¿Tiene estacionamiento?', '¿Se aceptan mascotas?', '¿Está cerca del metro?', '¿Cuántos metros tiene la terraza?',
      '¿La cocina es americana?', '¿El edificio tiene piscina?', 'Antes de agendar: ¿tiene bodega?'],
    fuera: ['Ya compré otro, gracias.', 'Perdón, número equivocado.', 'Vendo seguros, ¿le interesa?', 'Busco arriendo en Concepción.',
      'No me interesa, sáquenme de la lista.', 'Hola, ¿es la pizzería?', 'Gracias, pero ya no busco.']
  };
  // Las que el asistente no entiende y te pasa a ti
  const RAROS = [['visita', 'holaaa lo kiero ver el sabado!! 🙌'], ['precio', 'cuanto sale?? 🙏'], ['duda', 'tiene estaciona?'],
    ['fuera', 'nada q ver, me equivoke'], ['visita', 'puedo pasar mñn?'], ['precio', 'en cuanto lo dejan?']];
  const AUTOS = {
    asistente: { n: 'Asistente que lee y clasifica', c: 'Asistente', t: 'Lee cada consulta apenas llega, a cualquier hora, y la deja en su columna.' },
    crm: { n: 'CRM que responde solo', c: 'CRM', t: 'Agenda la visita, manda el precio y contesta las dudas frecuentes sin que nadie copie nada.' }
  };
  const RONDAS = [{ seg: 25, cada: 0.95 }, { seg: 25, cada: 0.7 }];
  const PAC = 7.5;  // segundos que espera un cliente antes de irse

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).lunes = (root, ctx) => {
    const OP = ctx.opciones || {};
    const RS = OP.rondas || RONDAS;
    const REB = OP.rebanada || ['asistente', 'crm'];
    const S = { ronda: 0, t: 0, prox: 0, cola: [], activa: null, autos: [], stats: [], vivo: false, raf: 0, last: 0, n: 0, muerto: false, timers: [], usados: {} };
    const tiene = k => S.autos.includes(k);
    root.innerHTML = `<div class="lu2">
      <div class="lu2-hud"><span class="lu2-reloj">Lunes 09:00</span><span class="lu2-modo"></span><span class="lu2-cont"></span><span class="lu2-t">0:25</span></div>
      <div class="lu2-cuerpo">
        <section class="lu2-bandeja" aria-label="Bandeja de entrada"><h4>Bandeja de entrada <span class="lu2-nc">0</span></h4><div class="lu2-cola"></div></section>
        <section class="lu2-mesa">
          <div class="lu2-activa" aria-live="polite"></div>
          <div class="lu2-bins" aria-label="Tablero de ventas">${COLS.map((c, i) => `<button type="button" class="lu2-bin" data-k="${c.k}" aria-label="Mover a ${c.n}"><span class="lu2-cab"><kbd>${i + 1}</kbd><b>${c.n}</b><span class="lu2-bn">0</span></span><span class="lu2-pila" aria-hidden="true"></span></button>`).join('')}</div>
        </section>
      </div>
      <div class="lu-aviso" aria-live="polite"></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const cola = $('.lu2-cola'), act = $('.lu2-activa'), aviso = $('.lu-aviso');
    let avisoT = 0;
    const avisar = (txt, mal) => { aviso.textContent = txt; aviso.className = 'lu-aviso on' + (mal ? ' mal' : ''); avisoT = 2.2; };
    const st = () => S.stats[S.ronda];
    const contar = () => {
      const s = st();
      $('.lu2-cont').innerHTML = `<b>${s.at}</b> bien · <b class="m">${s.mal}</b> mal · <b class="m">${s.per}</b> se fueron`;
      $('.lu2-nc').textContent = S.cola.length;
    };
    const bins = Object.fromEntries([...root.querySelectorAll('.lu2-bin')].map(b => [b.dataset.k, b]));

    function elegir(ms) {
      const pool = MSJ[ms];
      S.usados[ms] = (S.usados[ms] || 0) + 1;
      return pool[(S.n * 3 + S.usados[ms]) % pool.length];
    }
    function nueva() {
      const raro = tiene('asistente') && Math.random() < 0.2;
      let k, txt;
      if (raro) [k, txt] = RAROS[Math.floor(Math.random() * RAROS.length)];
      else { k = COLS[Math.floor(Math.random() * COLS.length)].k; txt = elegir(k); }
      const min = 9 * 60 + S.ronda * 60 + Math.floor(S.t / RS[S.ronda].seg * 60);
      const c = { id: S.n, name: NOMBRES[S.n++ % NOMBRES.length], canal: CANALES[Math.floor(Math.random() * 3)], prop: PROPS[Math.floor(Math.random() * PROPS.length)],
        hora: String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'), k, txt, raro, pac: PAC, fin: false, edad: 0 };
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'lu2-item entra';
      el.innerHTML = `<b></b><small></small><span class="lu-pac"><i></i></span>`;
      el.querySelector('b').textContent = c.name;
      el.querySelector('small').textContent = `${c.canal} · ${c.prop}`;
      el.setAttribute('aria-label', `${c.name}, por ${c.canal}. Abrir`);
      el.addEventListener('click', () => { if (S.vivo && !c.fin) activar(c); });
      c.el = el; c.bar = el.querySelector('.lu-pac i');
      cola.appendChild(el);
      S.cola.push(c);
      if (tiene('asistente') && !raro) { el.classList.add('leyendo'); el.querySelector('small').textContent = 'El asistente la está leyendo…'; }
      else if (raro) { el.classList.add('raro'); el.querySelector('small').textContent = 'El asistente no la entiende: te la pasa'; }
      if (!S.activa && !(tiene('asistente') && !raro)) activar(c);
      contar();
    }
    function activar(c) {
      if (S.activa) S.activa.el.classList.remove('sel');
      S.activa = c;
      if (!c) { act.innerHTML = `<p class="lu2-vacia">${S.vivo ? 'Bandeja al día.' : ''}</p>`; delete act.dataset.k; return; }
      c.el.classList.add('sel');
      act.dataset.k = c.k;
      act.innerHTML = `<div class="lu2-meta"><b>${ctx.esc(c.name)}</b><span>${c.canal} · ${c.hora}</span></div><p class="lu2-prop">${c.prop}</p><p class="lu2-msj">«${ctx.esc(c.txt)}»</p>${c.raro ? '<p class="lu2-tag">El asistente no la entendió: decide tú</p>' : ''}<span class="lu-pac"><i></i></span>`;
      act.classList.remove('entra'); void act.offsetWidth; act.classList.add('entra');
    }
    function sacar(c) {
      c.fin = true;
      S.cola = S.cola.filter(x => x !== c);
      const el = c.el;
      S.timers.push(setTimeout(() => el.remove(), 380));
      if (S.activa === c) activar(S.cola.find(x => !x.fin && !(tiene('asistente') && !x.raro)) || null);
      contar();
    }
    function clasificar(c, k, auto) {
      const s = st(), col = COLS.find(x => x.k === k), bien = COLS.find(x => x.k === c.k);
      if (auto) s.sis++; else s.toques++;
      const b = bins[k];
      b.classList.remove('pum', 'error'); void b.offsetWidth;
      if (k === c.k) { s.at++; b.classList.add('pum'); c.el.classList.add(auto ? 'auto' : 'ok'); }
      else { s.mal++; b.classList.add('error'); c.el.classList.add('malo'); avisar(`${c.name.split(' ')[0]} quería ${bien.quiere}, y ${col.hizo}.`, true); }
      b.querySelector('.lu2-bn').textContent = +b.querySelector('.lu2-bn').textContent + 1;
      const mini = document.createElement('i');
      mini.className = k === c.k ? (auto ? 'auto' : 'ok') : 'mal';
      mini.textContent = (k === c.k ? '' : '✗ ') + c.name;
      const pila = b.querySelector('.lu2-pila');
      pila.prepend(mini);
      while (pila.children.length > 12) pila.lastChild.remove();
      sacar(c);
    }
    Object.values(bins).forEach(b => b.addEventListener('click', () => { if (S.vivo && S.activa) clasificar(S.activa, b.dataset.k, false); }));
    const teclas = e => { if (!S.vivo || !S.activa) return; const i = '1234'.indexOf(e.key); if (i >= 0) { e.preventDefault(); clasificar(S.activa, COLS[i].k, false); } };
    root.addEventListener('keydown', teclas);

    function empezarRonda() {
      S.t = 0; S.prox = 0.2; S.usados = {};
      S.cola.forEach(c => c.el.remove()); S.cola = []; activar(null);
      S.stats[S.ronda] = { at: 0, per: 0, mal: 0, toques: 0, sis: 0 };
      Object.values(bins).forEach(b => { b.querySelector('.lu2-bn').textContent = '0'; b.querySelector('.lu2-pila').innerHTML = ''; });
      $('.lu2-modo').textContent = S.ronda === 0 ? `Ronda 1 de ${RS.length} · a mano` : `Ronda ${S.ronda + 1} de ${RS.length} · con la rebanada`;
      root.querySelector('.lu2').classList.toggle('con', S.ronda > 0);
      contar();
      S.vivo = true; S.last = performance.now();
      root.querySelector('.lu2').focus({ preventScroll: true });
      S.raf = requestAnimationFrame(paso);
    }

    function paso(now) {
      if (!S.vivo || S.muerto) return;
      const dt = Math.min(0.1, (now - S.last) / 1000);
      S.last = now;
      const R = RS[S.ronda];
      S.t += dt;
      S.prox -= dt;
      if (S.prox <= 0) { nueva(); S.prox += R.cada * (0.6 + Math.random() * 0.8); }
      for (const c of [...S.cola]) {
        c.edad += dt;
        if (tiene('asistente') && !c.raro && c.edad > 0.55) { clasificar(c, c.k, true); continue; }
        c.pac -= dt;
        const f = Math.max(0, c.pac / PAC);
        c.bar.style.width = f * 100 + '%';
        c.el.classList.toggle('frio', f < 0.35);
        if (S.activa === c) { const ab = act.querySelector('.lu-pac i'); if (ab) ab.style.width = f * 100 + '%'; act.classList.toggle('frio', f < 0.35); }
        if (c.pac <= 0) {
          st().per++;
          c.el.classList.add('perdido');
          avisar(`${c.name.split(' ')[0]} se cansó de esperar y se fue.`, true);
          sacar(c);
        }
      }
      if (avisoT > 0) { avisoT -= dt; if (avisoT <= 0) aviso.classList.remove('on'); }
      const resta = Math.max(0, R.seg - S.t);
      $('.lu2-t').textContent = '0:' + String(Math.ceil(resta)).padStart(2, '0');
      const min = 9 * 60 + S.ronda * 60 + Math.floor(S.t / R.seg * 60);
      $('.lu2-reloj').textContent = 'Lunes ' + String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
      if (S.t >= R.seg) { finRonda(); return; }
      S.raf = requestAnimationFrame(paso);
    }

    function finRonda() {
      S.vivo = false;
      cancelAnimationFrame(S.raf);
      // Las que quedaron esperando también se pierden
      S.cola.forEach(c => { st().per++; c.el.classList.add('perdido'); });
      contar();
      const s = st();
      if (S.ronda < RS.length - 1) rebanada(s); else final();
    }

    function rebanada(s) {
      ctx.pantalla(`
        <h3>Así fue el lunes, a mano.</h3>
        <div class="jv-stats">
          <div><b>${s.at}</b><span>bien atendidas</span></div>
          <div><b>${s.mal}</b><span>mal clasificadas: respuesta equivocada</span></div>
          <div><b>${s.per}</b><span>se fueron sin respuesta</span></div>
        </div>
        <div class="jv-guia"><img src="../../assets/oficina/caras/grilla.webp" alt=""><p><b>Grillo:</b> ${ctx.esc(OP.rebanadaTexto || 'Bucle y yo te entregamos la primera rebanada: un asistente que lee y clasifica cada consulta, y un CRM que responde solo. Ahora llegan todavía más. Pruébala.')}</p></div>
        <ul class="jv-lista">${REB.map(k => `<li><b>${AUTOS[k].n}</b><span>${AUTOS[k].t}</span></li>`).join('')}</ul>
        <div class="jv-fila"><button type="button" class="jv-go">Probar con la rebanada</button></div>`,
        p => p.querySelector('.jv-go').addEventListener('click', () => {
          S.autos = REB.slice();
          p.remove();
          S.ronda++;
          empezarRonda();
        }));
    }

    function final() {
      const a = S.stats[0], c = S.stats[S.stats.length - 1];
      const max = Math.max(1, ...S.stats.map(s => s.at + s.per + s.mal));
      const barras = S.stats.map((s, i) => `<div><span>${i ? 'Con la rebanada' : 'A mano'}</span><span class="tr"><i style="width:${s.at / max * 100}%"></i><i class="p" style="width:${(s.per + s.mal) / max * 100}%"></i></span><span>${s.at} y ${s.per + s.mal}</span></div>`).join('');
      ctx.fin({
        cara: 'grilla',
        titulo: 'Tu lunes, medido.',
        texto: `A mano atendiste bien ${a.at}, clasificaste mal ${a.mal} y se te fueron ${a.per}. Con la rebanada llegaron más consultas: ${c.at} bien, ${c.mal} mal y ${c.per} se fueron. El asistente clasificó ${c.sis} sin que nadie las leyera.`,
        stats: [[`${a.at} → ${c.at}`, 'bien atendidas: a mano y con la rebanada'], [`${a.per + a.mal} → ${c.per + c.mal}`, 'perdidas o mal respondidas'], [c.sis, 'clasificadas solas por el asistente']],
        extra: `<p class="jv-msg">Bien atendidas (azul) y perdidas o mal respondidas (rojo)</p><div class="jv-barras">${barras}</div>`,
        datos: { mano: a, con: c, autos: S.autos.slice() }
      });
    }

    ctx.intro({
      cara: 'grilla',
      titulo: 'Son las 9 de un lunes.',
      texto: 'Las consultas llegan por WhatsApp, el formulario y Meta. Cada una pide algo distinto.',
      pasos: [
        'Lee el comentario de la consulta abierta y muévela a su columna del tablero: agendar visita, enviar precio, responder duda o descartar. También con las teclas 1 a 4.',
        'Ojo con las palabras que despistan: lee qué pide de verdad.',
        'Si una consulta espera mucho, ese cliente se va. Si eliges mal, recibe una respuesta equivocada.',
        OP.pasoRondas || 'Son dos rondas de 25 segundos: una a mano y otra con la primera rebanada.'
      ],
      boton: 'Abrir la bandeja'
    }, empezarRonda);

    return { stop() { S.muerto = true; S.vivo = false; cancelAnimationFrame(S.raf); S.timers.forEach(clearTimeout); } };
  };
})();
