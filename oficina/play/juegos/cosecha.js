/* La estantería: Atlas cierra un proyecto. Sus piezas pasan por una cinta y solo sube al núcleo lo que ya sirvió en
   dos proyectos. Después llega el próximo proyecto y se ve cuánto ahorra lo que guardaste (y cuánto estorba lo que
   sobra). Los proyectos son los casos de referencia (negocios ilustrativos); semanas y días, de ejemplo. */
(() => {
  const PROY = { inm: 'Inmobiliaria', tal: 'Taller Aguilar', aur: 'Centro Aurora', elq: 'Servicios Elqui', sur: 'Punto Sur' };
  const PIEZAS = [
    { id: 'wsp', n: 'Conector de WhatsApp', en: ['inm', 'tal', 'aur'] },
    { id: 'reglas', n: 'Motor de reglas', en: ['inm', 'aur', 'elq'] },
    { id: 'recor', n: 'Recordatorio de citas', en: ['aur', 'inm'] },
    { id: 'panel', n: 'Panel de línea base', en: ['inm', 'sur'] },
    { id: 'coti', n: 'Plantilla de cotización', en: ['tal', 'elq'] },
    { id: 'perfil', n: 'Perfilador de calidad de datos', en: ['sur', 'tal'] },
    { id: 'logo', n: 'El logo de Punto Sur', en: ['sur'] },
    { id: 'legal', n: 'Texto legal del contrato del taller', en: ['tal'] },
    { id: 'color', n: 'El color del botón de Centro Aurora', en: ['aur'] },
    { id: 'reporte', n: 'Un reporte que el dueño pidió una vez', en: ['inm'] },
    { id: 'script', n: 'Script para pasar la planilla vieja', en: ['inm'] },
    { id: 'prueba', n: 'Pantalla de prueba que nadie usó', en: [] }
  ];
  // El próximo proyecto y lo que pide. sem: semanas si se construye de cero
  const PROXIMO = 'Clínica Norte';
  const NECESITA = [
    { n: 'WhatsApp que responde solo', p: 'wsp', sem: 2 },
    { n: 'Reglas para la agenda', p: 'reglas', sem: 2 },
    { n: 'Recordatorio de citas', p: 'recor', sem: 1 },
    { n: 'Panel con línea base', p: 'panel', sem: 1 },
    { n: 'Pantalla con la marca de la clínica', p: null, sem: 1 }
  ];
  const DIA = 0.2;  // un día hábil, en semanas
  const CADA = 2.2, VIAJE = 6.4;
  const sirve = p => p.en.length >= 2;
  const num = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).cosecha = (root, ctx) => {
    const lista = mezclar(PIEZAS);
    const G = { i: 0, prox: 0.3, vivo: false, muerto: false, raf: 0, last: 0, cinta: [], nucleo: [], archivo: [], timers: [] };
    const tras = (ms, f) => G.timers.push(setTimeout(() => { if (!G.muerto) f(); }, ms));
    root.innerHTML = `<div class="es">
      <div class="es-hud"><b>Pieza <span class="es-i">0</span> de ${lista.length}</b><span>Núcleo <b class="es-nn">0</b></span><span>Archivo <b class="es-na">0</b></span></div>
      <section class="es-nucleo" aria-label="Estantería del núcleo"><h4>Estantería del núcleo</h4><div class="es-libros"><p class="es-vacio">Aquí sube lo que le sirve al próximo proyecto.</p></div></section>
      <div class="es-zona">
        <div class="es-carril">
          <p class="es-guia" aria-hidden="true"><span>↑ Tócala y sube al núcleo</span><span>← Si no la tocas, va al archivo</span></p>
          <div class="es-cinta" aria-label="Piezas del proyecto"><div class="es-banda" aria-hidden="true"></div></div>
          <div class="es-arch" aria-hidden="true"><b>Archivo del proyecto</b><span class="es-na2">0</span></div>
        </div>
      </div>
      <div class="cr-nota"><img src="../../assets/oficina/caras/atlas.webp" alt=""><p aria-live="polite"><b>Atlas:</b> Mira en cuántos proyectos sirvió cada pieza.</p></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const cinta = $('.es-cinta'), libros = $('.es-libros');
    const decir = h => { $('.cr-nota p').innerHTML = '<b>Atlas:</b> ' + h; };
    const contar = () => { $('.es-nn').textContent = G.nucleo.length; $('.es-na').textContent = G.archivo.length; $('.es-na2').textContent = G.archivo.length; };

    function nueva() {
      const p = lista[G.i++];
      $('.es-i').textContent = G.i;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'es-pieza';
      el.dataset.s = sirve(p) ? '1' : '0';
      el.innerHTML = `<b>${ctx.esc(p.n)}</b><span class="es-chips">${p.en.length ? p.en.map(k => `<i>${PROY[k]}</i>`).join('') : '<i class="nada">Sin usar</i>'}</span><small>${p.en.length === 1 ? 'Sirvió en 1 proyecto' : `Sirvió en ${p.en.length} proyectos`}</small>`;
      el.setAttribute('aria-label', `${p.n}. Sirvió en ${p.en.length} proyectos. Subir al núcleo`);
      const o = { p, el, x: 0, fin: false };
      el.addEventListener('click', () => subir(o));
      cinta.appendChild(el);
      o.w = el.offsetWidth;
      o.x = cinta.clientWidth + 8;
      el.style.transform = `translateX(${o.x}px)`;
      G.cinta.push(o);
    }

    function subir(o) {
      if (!G.vivo || o.fin) return;
      o.fin = true;
      G.cinta = G.cinta.filter(x => x !== o);
      G.nucleo.push(o.p);
      const ok = sirve(o.p);
      o.el.classList.add('sube', ok ? 'bien' : 'sobra');
      tras(450, () => o.el.remove());
      const v = libros.querySelector('.es-vacio'); if (v) v.remove();
      const li = document.createElement('span');
      li.className = 'es-libro' + (ok ? '' : ' sobra');
      li.dataset.id = o.p.id;
      li.textContent = o.p.n;
      libros.appendChild(li);
      contar();
      decir(ok ? `Sirvió en ${o.p.en.length} proyectos: arriba. El próximo no la construye de cero.` : `Ojo: ${o.p.en.length ? 'sirvió en un solo proyecto' : 'no la usó nadie'}. Arriba solo ocupa lugar.`);
    }
    function archivar(o) {
      o.fin = true;
      G.cinta = G.cinta.filter(x => x !== o);
      G.archivo.push(o.p);
      o.el.classList.add('cae');
      tras(450, () => o.el.remove());
      const a = $('.es-arch'); a.classList.remove('pum'); void a.offsetWidth; a.classList.add('pum');
      contar();
      if (sirve(o.p)) decir(`Se fue al archivo, y sirvió en ${o.p.en.length} proyectos: el próximo la va a construir de nuevo.`);
      else decir(`${ctx.esc(o.p.n)}: de un solo cliente. Bien, se queda en el archivo de su proyecto.`);
    }

    function paso(now) {
      if (!G.vivo || G.muerto) return;
      const dt = Math.min(0.1, (now - G.last) / 1000);
      G.last = now;
      G.prox -= dt;
      if (G.prox <= 0 && G.i < lista.length) { nueva(); G.prox += CADA; }
      const W = cinta.clientWidth, v = (W + 220) / VIAJE;
      for (const o of [...G.cinta]) {
        o.x -= v * dt;
        o.el.style.transform = `translateX(${o.x}px)`;
        if (o.x + o.w * 0.35 < 0) archivar(o);
      }
      if (G.i >= lista.length && !G.cinta.length) { G.vivo = false; tras(700, proximo); return; }
      G.raf = requestAnimationFrame(paso);
    }

    // Llega el próximo proyecto: lo que está en el núcleo se usa; lo que no, se construye; lo que sobra, estorba
    function proximo() {
      const enNucleo = id => G.nucleo.some(p => p.id === id);
      const sobran = G.nucleo.filter(p => !sirve(p)).length;
      const semSin = NECESITA.reduce((a, x) => a + x.sem, 0);
      const semIdeal = NECESITA.reduce((a, x) => a + (x.p ? DIA : x.sem), 0);
      const sem = NECESITA.reduce((a, x) => a + (x.p && enNucleo(x.p) ? DIA : x.sem), 0) + sobran * DIA;
      root.querySelector('.es').classList.add('fase2');
      $('.es-zona').innerHTML = `<div class="es-prox">
        <h4><small>Llega el próximo proyecto</small>${PROXIMO} <em>(ejemplo)</em></h4>
        <ul class="es-nec">${NECESITA.map(x => `<li><b>${x.n}</b><span></span></li>`).join('')}${sobran ? `<li class="es-sobra"><b>Revisar lo que sobra en el núcleo (${sobran})</b><span></span></li>` : ''}</ul>
        <div class="es-tot">
          <div><span>Partiendo de cero</span><span class="tr"><i class="p" style="--w:${100}%"></i></span><b>${num(semSin)} sem</b></div>
          <div><span>Con tu núcleo</span><span class="tr"><i style="--w:${sem / semSin * 100}%"></i></span><b>${num(sem)} sem</b></div>
        </div>
        <div class="jv-fila"><button type="button" class="jv-go" hidden>Ver el resultado</button></div>
      </div>`;
      decir(`Llega ${PROXIMO}. Veamos qué parte ya está hecha.`);
      const filas = [...root.querySelectorAll('.es-nec li')];
      filas.forEach((li, k) => tras(500 + k * 750, () => {
        const x = NECESITA[k];
        li.classList.add('ve');
        if (!x) { li.classList.add('mal'); li.querySelector('span').textContent = `+${sobran} ${sobran === 1 ? 'día' : 'días'}`; root.querySelectorAll('.es-libro.sobra').forEach(b => b.classList.add('estorba')); decir('Lo que subió sin haber servido dos veces hay que revisarlo y descartarlo: también cuesta.'); return; }
        const hay = x.p && enNucleo(x.p);
        li.classList.add(hay ? 'bien' : 'mal');
        li.querySelector('span').textContent = hay ? 'Del núcleo · 1 día' : `De cero · ${x.sem} ${x.sem === 1 ? 'semana' : 'semanas'}`;
        if (hay) { const b = root.querySelector(`.es-libro[data-id="${x.p}"]`); if (b) b.classList.add('usa'); }
        decir(hay ? `«${x.n}»: ya estaba en el núcleo. Se usa en un día.` : x.p ? `«${x.n}»: no está en el núcleo. Se construye de nuevo.` : `«${x.n}»: es de este cliente. Eso sí se construye.`);
      }));
      tras(500 + filas.length * 750 + 200, () => {
        root.querySelector('.es-tot').classList.add('ve');
        decir(`Con tu núcleo, ${num(sem)} semanas. Partiendo de cero, ${num(semSin)}.`);
        const b = root.querySelector('.es-prox .jv-go');
        b.hidden = false; b.focus({ preventScroll: true });
        b.addEventListener('click', () => final(sem, semSin, semIdeal));
      });
    }

    function final(sem, semSin, semIdeal) {
      const bien = lista.filter(p => G.nucleo.includes(p) === sirve(p)).length;
      const listas = G.nucleo.filter(sirve).length;
      const mal = lista.filter(p => G.nucleo.includes(p) !== sirve(p));
      ctx.fin({
        cara: 'atlas',
        titulo: sem <= semIdeal + 0.01 ? 'El próximo proyecto parte con ventaja.' : `El próximo proyecto toma ${num(sem)} semanas.`,
        texto: `Partiendo de cero tomaría ${num(semSin)}; con el núcleo ideal, ${num(semIdeal)}. Solo sube lo que ya sirvió en dos proyectos: lo que se deja pasar se vuelve a construir, y lo que sube sin haber servido dos veces solo llena el núcleo.`,
        stats: [[`${bien} de ${lista.length}`, 'piezas bien decididas'], [`${num(sem)} sem`, 'el próximo proyecto, con tu núcleo'], [`${num(semSin - sem)} sem`, 'menos que partiendo de cero']],
        extra: mal.length ? `<ul class="jv-lista">${mal.map(p => `<li class="no"><b>${ctx.esc(p.n)}</b><span>${sirve(p) ? `Debía subir: sirvió en ${p.en.length}` : 'Sobra en el núcleo'}</span></li>`).join('')}</ul>` : '',
        datos: { bien, de: lista.length, listas, sem: Math.round(sem * 10) / 10, semSin }
      });
    }

    ctx.intro({
      cara: 'atlas',
      titulo: 'Desde aquí arriba se ve todo.',
      texto: 'Un proyecto acaba de cerrar y sus piezas pasan por la cinta. Después llega el próximo proyecto, y se ve cuánto ahorra lo que guardaste.',
      pasos: [
        'Toca una pieza para subirla al núcleo. Solo sube lo que ya sirvió en dos proyectos.',
        'Lo que es de un solo cliente, déjalo pasar: se queda en el archivo de su proyecto.',
        'Lo que sube sin servir estorba, y lo que dejas pasar se vuelve a construir.'
      ],
      boton: 'Abrir la cinta'
    }, () => { G.vivo = true; G.last = performance.now(); G.raf = requestAnimationFrame(paso); });

    return { stop() { G.muerto = true; G.vivo = false; cancelAnimationFrame(G.raf); G.timers.forEach(clearTimeout); } };
  };
})();
