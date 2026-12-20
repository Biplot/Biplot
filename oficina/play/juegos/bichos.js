/* Cázalo antes: la última revisión de Tamandúa antes de entregar la rebanada. Cuatro pantallas reales del ejemplo
   (el WhatsApp del asistente, la ficha en el CRM, el panel del dueño y la agenda en modo oscuro) muestran datos que
   cambian. Algunos traen errores de verdad: una fecha que no existe, una plantilla sin completar, un número imposible.
   Lo que no se toca a tiempo lo ve un cliente. */
(() => {
  // [texto, etiqueta del error] ; los que no tienen etiqueta están bien
  const PANT = [
    { k: 'cel', n: 'Asistente · WhatsApp', ok: [
      ['Javiera, te confirmo la visita del sábado a las 11:00.'], ['El depto 2D en Ñuñoa está en UF 4.200.'],
      ['Sí, tiene estacionamiento y bodega.'], ['Gracias por escribir, Diego. ¿Qué día te acomoda?'],
      ['Te mando las fotos del living y la cocina.'], ['El pie es de UF 840 y los gastos comunes, $95.000.']],
      mal: [['Hola {nombre}, gracias por escribir.', 'Plantilla sin completar'], ['Te confirmo la visita del 31 de febrero.', 'Fecha que no existe'],
        ['El depto 2D en Ñuñoa está en UF NaN.', 'Precio que no se calculó'], ['Te espero en el depto a las 25:00.', 'Hora que no existe'],
        ['Aquí puedes ver la ficha: undefined', 'Link roto'], ['¿Te acomoda el sábado? ¿Te acomoda el sábado?', 'Mensaje enviado dos veces'],
        ['Rocío, tu visita es el {fecha} a las {hora}.', 'Datos sin reemplazar']] },
    { k: 'tab', n: 'CRM · Ficha del cliente', ok: [
      ['Teléfono', '+56 9 8123 4567'], ['Correo', 'paula.reyes@correo.cl'], ['Canal', 'WhatsApp'], ['Visita', 'Sáb 14 · 11:00'],
      ['Propiedad', 'Depto 2D · Ñuñoa'], ['Presupuesto', 'UF 4.000'], ['Vendedor', 'Camila']].map(([a, b]) => [`${a}|${b}`]),
      mal: [['Teléfono|+56 9 812', 'Teléfono incompleto'], ['Nombre|undefined', 'Campo vacío mal mostrado'], ['Correo|paula.reyes@@correo.cl', 'Correo mal escrito'],
        ['Visita|00/00/0000', 'Fecha vacía'], ['Cliente|Paula Reyes · Paula Reyes', 'Cliente duplicado'], ['Propiedad|{direccion}', 'Dato sin reemplazar'],
        ['Vendedor|null', 'Nadie a cargo']] },
    { k: 'esc', n: 'Panel del dueño', ok: [
      ['Consultas esta semana', '42'], ['Respondidas en menos de 1 h', '91%'], ['Visitas agendadas', '17'], ['Tiempo de respuesta', '6 min'],
      ['Consultas sin vendedor', '0'], ['Cierres del mes', '3']].map(([a, b]) => [`${a}|${b}`]),
      mal: [['Visitas agendadas|-3', 'Número negativo'], ['Respondidas en menos de 1 h|330%', 'Porcentaje imposible'], ['Consultas esta semana|#¡REF!', 'Fórmula rota'],
        ['Tiempo de respuesta|NaN min', 'Cálculo que falló'], ['Lorem ipsum|dolor', 'Texto de prueba olvidado'], ['Error 500|Intenta más tarde', 'El panel se cayó']] },
    { k: 'osc', n: 'Agenda · modo oscuro', ok: [
      ['10:00|Visita · Javiera Soto'], ['11:30|Visita · Diego Muñoz'], ['15:00|Llamar · Andrés Silva'], ['17:00|Visita · Paula Reyes|conboton'],
      ['12:00|Visita · Camila Rojas'], ['18:30|Firma · Ignacio Vera']],
      mal: [['13:00|Visita · Matías Contreras|invisible', 'Texto que no se ve en modo oscuro'], ['16:00|Visita · Rosa Vera · Visita · Lucas Bravo', 'Dos visitas a la misma hora'],
        ['25:00|Visita · Ignacio Vera', 'Hora que no existe'], ['14:00|Visita · {cliente}', 'Dato sin reemplazar'], ['09:00|Visita · Emilia Sáez|boton', 'Botón invisible en modo oscuro']] }
  ];
  const FILAS = 4, SEG = 30, CASTIGO = 1.5;

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).bichos = (root, ctx) => {
    const G = { t: 0, prox: 1, vivo: false, muerto: false, raf: 0, last: 0, cazados: [], escaparon: [], falsos: 0, slots: [], timers: [] };
    root.innerHTML = `<div class="bi2">
      <div class="bi2-hud"><span>Cazados <b class="bi2-c">0</b></span><span>Lo vio un cliente <b class="bi2-e">0</b></span><span class="bi2-t">0:30</span></div>
      <div class="bi2-grid">${PANT.map(p => `<section class="bi2-p bi2-${p.k}" aria-label="${p.n}"><h4><i></i>${p.n}</h4><div class="bi2-filas"></div></section>`).join('')}</div>
      <div class="cr-nota"><img src="../../assets/oficina/caras/tamandua.webp" alt=""><p aria-live="polite"><b>Tamandúa:</b> Toca lo que esté mal antes de que lo vea un cliente.</p></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const nota = $('.cr-nota p');
    const decir = h => { nota.innerHTML = '<b>Tamandúa:</b> ' + h; };

    function pintar(sl, it) {
      const p = PANT[sl.p];
      const [txt, et] = it;
      const [a, b, extra] = txt.split('|');
      sl.it = it; sl.err = !!et; sl.vida = 0; sl.fin = false;
      const el = sl.el;
      el.className = 'bi2-f' + (extra ? ' ' + extra : '');
      el.dataset.e = sl.err ? '1' : '0';
      if (p.k === 'cel') el.innerHTML = `<span>${ctx.esc(a)}</span>`;
      else if (p.k === 'osc') el.innerHTML = `<time>${a}</time><span>${ctx.esc(b)}</span>${/boton/.test(extra || '') ? '<em>Confirmar</em>' : ''}`;
      else el.innerHTML = `<small>${ctx.esc(a)}</small><b>${ctx.esc(b)}</b>`;
      el.setAttribute('aria-label', `${p.n}: ${txt.replace(/\|/g, ' ').replace(/ (invisible|boton|conboton)$/, '')}`);
      void el.offsetWidth; el.classList.add('nuevo');
    }
    function libre(p, err) {
      const usados = new Set(G.slots.filter(s => s.p === p).map(s => s.it && s.it[0]));
      const pool = (err ? PANT[p].mal : PANT[p].ok).filter(x => !usados.has(x[0]));
      return pool[Math.floor(Math.random() * pool.length)] || PANT[p].ok[0];
    }
    // Arma las filas, todas bien al principio
    root.querySelectorAll('.bi2-filas').forEach((cont, p) => {
      for (let i = 0; i < FILAS; i++) {
        const el = document.createElement('button');
        el.type = 'button';
        const sl = { p, el, it: null };
        el.addEventListener('click', () => tocar(sl));
        cont.appendChild(el);
        G.slots.push(sl);
        pintar(sl, libre(p, false));
        el.classList.remove('nuevo');
      }
    });
    const contar = () => { $('.bi2-c').textContent = G.cazados.length; $('.bi2-e').textContent = G.escaparon.length; };
    const despues = (sl, seg) => G.timers.push(setTimeout(() => { if (!G.muerto) pintar(sl, libre(sl.p, false)); }, seg * 1000));

    function tocar(sl) {
      if (!G.vivo || sl.fin) return;
      const el = sl.el;
      if (sl.err) {
        sl.fin = true;
        G.cazados.push(sl.it[1]);
        el.classList.add('cazado');
        el.insertAdjacentHTML('beforeend', `<mark>${ctx.esc(sl.it[1])}</mark>`);
        decir(`Cazado: ${ctx.esc(sl.it[1].toLowerCase())}. Aquí se arregla en minutos.`);
        contar();
        despues(sl, 1.1);
      } else {
        G.falsos++;
        G.t += CASTIGO;
        el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope');
        decir(`Eso estaba bien. Pierdes ${String(CASTIGO).replace('.', ',')} segundos.`);
        const pop = document.createElement('span');
        pop.className = 'bi2-menos'; pop.textContent = '−1,5 s';
        $('.bi2-hud').appendChild(pop);
        G.timers.push(setTimeout(() => pop.remove(), 900));
      }
    }

    function aparecer() {
      const activos = G.slots.filter(s => s.err && !s.fin).length;
      const libres = G.slots.filter(s => !s.fin && !s.err);
      if (!libres.length) return;
      const sl = libres[Math.floor(Math.random() * libres.length)];
      const err = activos < 5 && Math.random() < 0.5;
      pintar(sl, libre(sl.p, err));
    }

    function paso(now) {
      if (!G.vivo || G.muerto) return;
      const dt = Math.min(0.1, (now - G.last) / 1000);
      G.last = now;
      G.t += dt;
      G.prox -= dt;
      if (G.prox <= 0) { aparecer(); G.prox = Math.max(0.5, 0.95 - G.t * 0.014) * (0.7 + Math.random() * 0.6); }
      const vidaMax = Math.max(2.6, 4.2 - G.t * 0.05);
      for (const sl of G.slots) {
        if (!sl.err || sl.fin) continue;
        sl.vida += dt;
        if (sl.vida >= vidaMax) {
          sl.fin = true;
          G.escaparon.push(sl.it[1]);
          sl.el.classList.add('escapo');
          sl.el.insertAdjacentHTML('beforeend', '<mark>Lo vio un cliente</mark>');
          decir(`Se escapó: ${ctx.esc(sl.it[1].toLowerCase())}. Ya lo vio un cliente.`);
          contar();
          despues(sl, 1.3);
        }
      }
      const resta = Math.max(0, SEG - G.t);
      const tt = $('.bi2-t');
      tt.textContent = '0:' + String(Math.ceil(resta)).padStart(2, '0');
      tt.classList.toggle('poco', resta < 6);
      if (resta <= 0) { terminar(); return; }
      G.raf = requestAnimationFrame(paso);
    }

    function terminar() {
      G.vivo = false; cancelAnimationFrame(G.raf);
      // Los que quedaron a la vista también los ve un cliente
      G.slots.filter(s => s.err && !s.fin).forEach(s => { s.fin = true; G.escaparon.push(s.it[1]); s.el.classList.add('escapo'); });
      contar();
      G.timers.push(setTimeout(() => {
        if (G.muerto) return;
        const c = G.cazados.length, e = G.escaparon.length;
        const unico = a => [...new Set(a)];
        const esc3 = unico(G.escaparon).slice(0, 3);
        const lista = esc3.map(x => `<li class="no"><b>${ctx.esc(x)}</b><span>lo vio un cliente</span></li>`).join('') +
          unico(G.cazados).filter(x => !esc3.includes(x)).slice(0, 6 - esc3.length).map(x => `<li><b>${ctx.esc(x)}</b><span>cazado a tiempo</span></li>`).join('');
        ctx.fin({
          cara: 'tamandua',
          titulo: `${c} de ${c + e} errores cazados.`,
          texto: e ? `Cada error cazado aquí se arregla en minutos, sin que nadie se entere. Los ${e} que se escaparon los habría visto un cliente: una fecha que no existe en su WhatsApp o un panel que no cuadra. Por eso se revisa en cada pantalla antes de entregar.` : 'No se escapó ninguno: todo se arregló aquí, en minutos, y ningún cliente lo vio.',
          stats: [[c, 'cazados: se arreglan en minutos'], [e, 'los vio un cliente'], [G.falsos, `${G.falsos === 1 ? 'vez' : 'veces'} que tocaste algo que estaba bien`]],
          extra: lista ? `<p class="jv-msg">Lo que apareció en las pantallas</p><ul class="jv-lista">${lista}</ul>` : '',
          datos: { cazados: c, escaparon: e }
        });
      }, 900));
    }

    ctx.intro({
      cara: 'tamandua',
      titulo: 'Si se puede romper, lo rompo yo antes.',
      texto: 'Antes de entregar la rebanada la reviso en cada pantalla donde se va a usar: el WhatsApp del asistente, la ficha en el CRM, el panel del dueño y la agenda en modo oscuro.',
      pasos: ['Lee las pantallas y toca lo que esté mal: una fecha que no existe, una plantilla sin completar, un número imposible.',
        'Si tocas algo que estaba bien, pierdes 1,5 segundos.', 'Lo que no alcanzas a tocar, lo ve un cliente. Tienes 30 segundos.'],
      boton: 'Empezar la revisión'
    }, () => { G.vivo = true; G.last = performance.now(); G.prox = 0.6; G.raf = requestAnimationFrame(paso); });

    return { stop() { G.muerto = true; G.vivo = false; cancelAnimationFrame(G.raf); G.timers.forEach(clearTimeout); } };
  };
})();
