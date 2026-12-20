/* Minijuego de la visita: final_final_v3.xlsx (Bucle). Usan la misma ventana que los demás (ctx.intro, ctx.pantalla, ctx.fin).
   Cada uno termina mostrando qué mejora con el paso y qué pasa sin él. Cifras y plazos, de ejemplo. */
(() => {
  const J = window.BP_JUEGOS = window.BP_JUEGOS || {};

  /* ── final_final_v3.xlsx: tocar las celdas con errores antes de que se acabe el tiempo ── */
  const HOJA = [
    ['Carolina Muñoz', '9 8123 4411', '$45.000', '03/12/2026'],
    ['Pedro Salinas', '', '$12.000', '05/12/2026'],
    ['Carolina Muñoz', '9 8123 4411', '$45.000', '03/12/2026'],
    ['Ana Fuentes', '9 7012 3345', '#REF!', '07/12/2026'],
    ['Luis Ortega', '9 6655 2210', '$18.500', '31/02/2026'],
    ['Marta Rojas', '9 5541 8890', '$9.9OO', '09/12/2026'],
    ['', '9 4433 1122', '$22.000', '10/12/2026'],
    ['Jorge Vidal', '9 3321', '$31.000', '11/12/2026'],
    ['Sofía Lagos', '9 2299 7766', '$27.000', '12/12/2026'],
    ['Ana Fuentes', '9 7012 3345', '$14.000', '13/12/2026'],
    ['Diego Paz', '9 1188 4455', '$16.000', '2026/12/14']
  ];
  // fila,columna → qué tiene
  const ERR = { '1,1': 'Teléfono vacío', '2,0': 'Fila duplicada', '3,2': 'Fórmula rota', '4,3': 'El 31 de febrero no existe', '5,2': 'Letra O en vez de cero', '6,0': 'Sin nombre', '7,1': 'Teléfono incompleto', '10,3': 'Fecha en otro formato' };
  // qué le pasaría a un cliente si el error queda
  const CONS = {
    '1,1': 'Pedro Salinas nunca recibiría la confirmación de su visita.', '2,0': 'Carolina Muñoz recibiría cada mensaje dos veces.',
    '3,2': 'El total del mes saldría mal.', '4,3': 'La visita de Luis Ortega quedaría en un día que no existe.',
    '5,2': 'El monto de Marta Rojas no sumaría.', '6,0': 'Un cliente recibiría «Hola ,» sin su nombre.',
    '7,1': 'El mensaje a Jorge Vidal rebotaría.', '10,3': 'El recordatorio de Diego Paz saldría en otra fecha.'
  };
  const PISTA = { '9,0': 'Ana Fuentes, otra compra: mismo cliente, no es un duplicado.', '0,0': 'Esta es la original. El duplicado está más abajo.' };
  J.planilla = (root, ctx) => {
    const SEG = 45, total = Object.keys(ERR).length;
    const G = { t: SEG, bien: 0, toques: 0, vivo: false, raf: 0, last: 0, muerto: false, hechos: new Set() };
    root.innerHTML = `<div class="hx">
      <div class="hx-hud"><b>final_final_v3.xlsx</b><span>Limpios <span class="hx-n">0</span> de ${total}</span><span class="hx-t">0:45</span></div>
      <div class="hx-zona"><table class="hx-tabla"><thead><tr><th></th><th>Cliente</th><th>Teléfono</th><th>Monto</th><th>Fecha</th></tr></thead>
      <tbody>${HOJA.map((f, r) => `<tr><th>${r + 2}</th>${f.map((v, c) => `<td><button type="button" data-rc="${r},${c}" aria-label="Fila ${r + 2}, ${['cliente', 'teléfono', 'monto', 'fecha'][c]}: ${v || 'vacío'}">${ctx.esc(v)}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="cr-nota"><img src="../../assets/oficina/caras/bucle.webp" alt=""><p aria-live="polite"><b>Bucle:</b> Toca cada celda con un error: vacíos, duplicados, fórmulas rotas, fechas imposibles.</p></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const decir = t => { $('.cr-nota p').innerHTML = '<b>Bucle:</b> ' + ctx.esc(t); };
    root.querySelector('.hx-tabla').addEventListener('click', e => {
      const b = e.target.closest('[data-rc]');
      if (!b || !G.vivo) return;
      const rc = b.dataset.rc;
      G.toques++;
      if (ERR[rc]) {
        if (G.hechos.has(rc)) return;
        G.hechos.add(rc); G.bien++;
        b.classList.add('ok');
        b.setAttribute('aria-label', ERR[rc] + ': marcado');
        if (rc === '2,0') b.closest('tr').classList.add('dup');
        $('.hx-n').textContent = G.bien;
        decir(`${ERR[rc]}. Evitado: ${CONS[rc].charAt(0).toLowerCase() + CONS[rc].slice(1)}`);
        if (G.bien === total) terminar();
      } else {
        G.t = Math.max(0, G.t - 2);
        b.classList.remove('mal'); void b.offsetWidth; b.classList.add('mal');
        decir(PISTA[rc] || 'Esa está bien. Te cuesta 2 segundos.');
      }
    });
    function paso(now) {
      if (!G.vivo || G.muerto) return;
      G.t -= Math.min(0.1, (now - G.last) / 1000); G.last = now;
      const s = Math.max(0, Math.ceil(G.t));
      $('.hx-t').textContent = '0:' + String(s).padStart(2, '0');
      $('.hx-t').classList.toggle('poco', G.t < 10);
      if (G.t <= 0) { terminar(); return; }
      G.raf = requestAnimationFrame(paso);
    }
    function terminar() {
      G.vivo = false; cancelAnimationFrame(G.raf);
      Object.keys(ERR).filter(k => !G.hechos.has(k)).forEach(k => root.querySelector(`[data-rc="${k}"]`).classList.add('falta'));
      setTimeout(() => {
        if (G.muerto) return;
        ctx.fin({
          cara: 'bucle',
          titulo: G.bien === total ? 'Datos listos para usarse.' : `Quedaron ${total - G.bien} errores.`,
          texto: G.bien === total ? 'Con esta planilla parte la automatización, y parte limpia: ninguno de estos errores le llega a un cliente.' : 'Con esta planilla parte la automatización. Lo que quedó sucio, lo va a repetir sola con cada cliente:',
          stats: [[`${G.bien} de ${total}`, 'errores evitados'], [total - G.bien, 'le llegarían a un cliente'], [Math.max(0, Math.round(G.t)) + ' s', 'te sobraron']],
          extra: `<ul class="jv-lista hx-cons">${Object.entries(ERR).sort(([a], [b]) => G.hechos.has(a) - G.hechos.has(b)).map(([k, t]) => `<li class="${G.hechos.has(k) ? '' : 'no'}"><b>${ctx.esc(t)}<small>${ctx.esc(CONS[k])}</small></b><span>${G.hechos.has(k) ? 'Evitado' : 'Pasaría'}</span></li>`).join('')}</ul>`,
          datos: { bien: G.bien, de: total }
        });
      }, 1100);
    }
    ctx.intro({
      cara: 'bucle',
      titulo: 'Le tengo alergia a final_final_v3.xlsx.',
      texto: 'Es la planilla de clientes de un negocio de ejemplo. Antes de construir nada, hay que dejarla limpia.',
      pasos: ['Toca cada celda con un error: vacíos, duplicados, fórmulas rotas, fechas imposibles.', 'Cada error que encuentras es un mensaje equivocado que no le llega a un cliente.', 'Tocar una celda que está bien te quita 2 segundos.', `Hay ${total} errores y tienes 45 segundos.`],
      boton: 'Abrir la planilla'
    }, () => { G.vivo = true; G.last = performance.now(); G.raf = requestAnimationFrame(paso); });
    return { stop() { G.muerto = true; G.vivo = false; cancelAnimationFrame(G.raf); } };
  };

})();
