/* El camino correcto: un concurso al aire. Seis negocios, cuatro respuestas en orden de costo, un reloj y dos
   comodines. Si no alcanza, se vuelve a empezar; si es más caro, se paga de más. Las situaciones salen de los casos
   de referencia (negocios ilustrativos). Semanas, de ejemplo. */
(() => {
  // En orden de costo: así se descarta
  const OPS = [
    { k: 'D', n: 'Eliminar pasos', sem: 1, ic: '<path d="M7 7l10 10M7 17L17 7"/><circle cx="6" cy="6" r="2.4"/><circle cx="6" cy="18" r="2.4"/>' },
    { k: 'B', n: 'Automatizar lo que existe', sem: 3, ic: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>' },
    { k: 'A', n: 'Cruzar y ver los datos', sem: 4, ic: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' },
    { k: 'C', n: 'Construir un sistema nuevo', sem: 16, ic: '<path d="M3 20h18M4 20v-5h8v5M12 20v-5h8v5M8 15v-5h8v5"/>' }
  ];
  const OP = k => OPS.find(o => o.k === k);
  const sem = n => n >= 12 ? `~${Math.round(n / 4)} meses` : n === 1 ? '~1 semana' : `~${n} semanas`;
  const SITUACIONES = [
    { t: '7 de 14 pasos existen solo para pasar un dato de un papel a un Word.', r: 'D',
      pista: 'Medí cada paso: la mitad solo mueve un dato de un papel a otro. Nadie los necesita.',
      por: 'Eso no se automatiza: se elimina. Pasó en Servicios Elqui, y no hizo falta tecnología.',
      largo: 'Funciona, pero se pagó por hacer más rápido algo que no debía existir.' },
    { t: 'La agenda funciona bien, pero en recepción llaman a cada paciente para confirmar su hora.', r: 'B',
      pista: 'El sistema existe y está bien. Lo que se repite está alrededor: llamar uno por uno.',
      por: 'El sistema existe y es correcto: falta la capa que lo vigile y actúe. Como en Centro Aurora.',
      corto: 'Borrar pasos no alcanza: las confirmaciones hay que hacerlas, y a mano siguen costando horas.',
      largo: 'Funciona, pero el sistema ya estaba bien: bastaba con automatizar alrededor.' },
    { t: 'La venta está en el sistema y las compras en otra planilla. Nadie resta para ver el margen.', r: 'A',
      pista: 'Los datos están completos, pero en dos lugares que no se hablan. Nadie los cruza.',
      por: 'Los datos existen en dos lados que no se hablan. Falta cruzarlos, no un sistema nuevo. Como en Punto Sur.',
      corto: 'Ni borrar pasos ni automatizar muestran el margen: los datos siguen en dos lados que no se hablan.',
      largo: 'Un sistema nuevo para algo que se resolvía cruzando dos planillas.' },
    { t: 'Las órdenes de trabajo viven en un talonario y en WhatsApp.', r: 'C',
      pista: 'Busqué el registro digital de las órdenes. No existe: es papel y chat.',
      por: 'No hay registro digital: hay que crearlo antes de medir o automatizar. Es el caso legítimo de construir, como el Taller Aguilar.',
      corto: 'Sin registro digital no hay nada que automatizar ni que mirar: se vuelve a empezar.' },
    { t: 'El dueño pide cambiar el software, que funciona hace siete años.', r: 'B',
      pista: 'Medí dónde se va el tiempo: no es dentro del software, es lo que se hace a mano alrededor.',
      por: 'Cuando se pide reemplazar un sistema que funciona, el dolor casi siempre está alrededor del sistema, no dentro.',
      corto: 'Borrar pasos ayuda, pero las tareas que se repiten alrededor del software siguen ahí.',
      largo: 'Meses cambiando un software que funcionaba, y el dolor seguía alrededor.' },
    { t: 'El stock está en tres planillas y nadie sabe cuál es la buena.', r: 'A',
      pista: 'Los datos existen, pero en tres versiones. Primero hay que tener una sola.',
      por: 'Los datos existen: primero se consolidan en uno solo. Recién ahí se puede mirar o automatizar.',
      corto: 'Automatizar sobre tres planillas distintas multiplica la confusión: primero hay que saber cuál es la buena.',
      largo: 'Un sistema nuevo cuando los datos ya existían: bastaba con consolidarlos.' }
  ];
  const RELOJ = 20;
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  (window.BP_JUEGOS = window.BP_JUEGOS || {}).caminos = (root, ctx) => {
    const lista = mezclar(SITUACIONES);
    const G = { i: 0, bien: 0, mal: [], semTu: 0, semOrden: 0, muerto: false, fijo: false, t: RELOJ, raf: 0, last: 0, timers: [], comodin: { dos: true, lupe: true }, res: [] };
    const tras = (ms, f) => G.timers.push(setTimeout(() => { if (!G.muerto) f(); }, ms));
    root.innerHTML = `<div class="qs">
      <div class="qs-top"><span class="qs-aire"><i></i>Al aire</span><span class="qs-n"></span>
        <span class="qs-reloj" role="timer" aria-label="Tiempo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="qs-arco" cx="20" cy="20" r="17"/></svg><b>${RELOJ}</b></span></div>
      <div class="qs-cuerpo">
        <div class="qs-centro">
          <div class="qs-host"><span class="qs-av" aria-hidden="true"></span><p aria-live="polite"></p></div>
          <div class="qs-preg" aria-live="polite"><small>Un negocio</small><p></p></div>
          <div class="qs-ops" role="group" aria-label="Respuestas, en orden de costo">${OPS.map(o => `<button type="button" class="qs-op" data-k="${o.k}"><svg viewBox="0 0 24 24" aria-hidden="true">${o.ic}</svg><b>${o.n}</b><small>${sem(o.sem)}</small></button>`).join('')}</div>
          <div class="qs-com"><button type="button" data-c="dos"><b>Descartar dos</b><small>The Architect tacha dos</small></button><button type="button" data-c="lupe"><b>Pista de Lupe</b><small>Lo que midió</small></button></div>
        </div>
        <ol class="qs-esc" aria-label="Los seis negocios">${lista.map((_, i) => `<li><span>${i + 1}</span><em></em></li>`).join('')}<li class="qs-tot"><span>Semanas</span><em>0</em></li></ol>
      </div>
      <div class="qs-res" hidden></div>
    </div>`;
    const $ = s => root.querySelector(s);
    const ops = [...root.querySelectorAll('.qs-op')], esc = [...root.querySelectorAll('.qs-esc li:not(.qs-tot)')];
    const ABY = '<svg viewBox="0 0 100 100"><use href="#av-aby" width="100" height="100"/></svg>';
    let quienHabla = '';
    // Habla Aby, la conductora; cuando un comodín responde, cambia la cara
    const host = (t, quien = 'aby') => {
      if (quien !== quienHabla) { $('.qs-av').innerHTML = quien === 'aby' ? ABY : `<img src="../../assets/oficina/caras/${quien}.webp" alt="">`; quienHabla = quien; }
      $('.qs-host p').innerHTML = t;
      const h = $('.qs-host'); h.classList.remove('habla'); void h.offsetWidth; h.classList.add('habla');
    };
    const arco = $('.qs-arco'), elR = $('.qs-reloj b'), res = $('.qs-res');

    function mostrar() {
      const s = lista[G.i];
      G.fijo = false; G.t = RELOJ;
      $('.qs-n').textContent = `Negocio ${G.i + 1} de ${lista.length}`;
      $('.qs-preg p').textContent = s.t;
      $('.qs-preg').classList.remove('entra'); void $('.qs-preg').offsetWidth; $('.qs-preg').classList.add('entra');
      ops.forEach(b => { b.className = 'qs-op'; b.disabled = false; });
      esc.forEach((li, i) => li.classList.toggle('aqui', i === G.i));
      res.hidden = true; res.innerHTML = '';
      root.querySelector('.qs').classList.remove('revela');
      host(G.i === 0 ? '<b>Aby:</b> ¡Tres, dos, uno… estamos al aire! ¿Qué camino toma este negocio? El más barato que lo resuelva.' : `<b>Aby:</b> ${['Vamos con el siguiente.', 'Otro negocio, otro dolor.', 'Ojo con esta.', 'Ya casi.', 'La última.'][Math.min(4, G.i - 1)]} ¿Qué camino?`);
      pintarCom();
      G.last = performance.now();
      G.raf = requestAnimationFrame(reloj);
    }
    function pintarCom() {
      root.querySelectorAll('.qs-com button').forEach(b => { b.disabled = !G.comodin[b.dataset.c] || G.fijo; b.classList.toggle('usado', !G.comodin[b.dataset.c]); });
    }
    function reloj(now) {
      if (G.muerto || G.fijo) return;
      G.t -= Math.min(0.1, (now - G.last) / 1000); G.last = now;
      const f = Math.max(0, G.t / RELOJ);
      arco.style.strokeDashoffset = (106.8 * (1 - f)).toFixed(1);
      elR.textContent = Math.max(0, Math.ceil(G.t));
      $('.qs-reloj').classList.toggle('poco', G.t < 6);
      if (G.t <= 0) { fijar('C', true); return; }
      G.raf = requestAnimationFrame(reloj);
    }

    root.querySelector('.qs-com').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || G.fijo || !G.comodin[b.dataset.c]) return;
      const s = lista[G.i];
      G.comodin[b.dataset.c] = false;
      if (b.dataset.c === 'dos') {
        mezclar(OPS.filter(o => o.k !== s.r)).slice(0, 2).forEach(o => { const el = ops.find(x => x.dataset.k === o.k); el.classList.add('tachada'); el.disabled = true; });
        host('<b>The Architect:</b> Tacho dos. Quedan dos: elige el más barato que lo resuelva.', 'architect');
      } else {
        host(`<b>Lupe:</b> ${ctx.esc(s.pista)}`, 'lupe');
      }
      pintarCom();
    });
    ops.forEach(b => b.addEventListener('click', () => fijar(b.dataset.k, false)));

    // Se fija la respuesta, suspenso, y se revela
    function fijar(k, tarde) {
      if (G.fijo || G.muerto) return;
      G.fijo = true;
      cancelAnimationFrame(G.raf);
      pintarCom();
      const s = lista[G.i], el = ops.find(x => x.dataset.k === k);
      ops.forEach(b => { b.disabled = true; });
      el.classList.add('fijada');
      host(tarde ? '<b>Aby:</b> ¡Se acabó el tiempo! Cuando nadie decide, decide el dueño: «hagamos un sistema nuevo».' : '<b>Aby:</b> Respuesta fijada… veamos.');
      tras(tarde ? 1500 : 1100, () => revelar(k, tarde));
    }

    function revelar(k, tarde) {
      const s = lista[G.i], r = s.r, ok = k === r, corto = OP(k).sem < OP(r).sem;
      const cuesta = ok ? OP(r).sem : corto ? OP(k).sem + OP(r).sem : OP(k).sem;
      G.semTu += cuesta; G.semOrden += OP(r).sem;
      if (ok) G.bien++; else G.mal.push([s, k, cuesta - OP(r).sem]);
      root.querySelector('.qs').classList.add('revela');
      ops.forEach(b => { b.classList.toggle('bien', b.dataset.k === r); if (b.dataset.k === k && !ok) b.classList.add('mal'); });
      const li = esc[G.i];
      li.classList.add(ok ? 'si' : 'no');
      li.querySelector('em').textContent = `${cuesta} sem`;
      root.querySelector('.qs-tot em').textContent = G.semTu;
      const ver = ok ? ['si', tarde ? 'Se acabó el tiempo, pero era lo correcto' : 'Resuelto'] : corto ? ['no', 'No alcanza'] : ['caro', tarde ? 'Se acabó el tiempo' : 'Resuelve, pero caro'];
      const h = ok ? `${OP(r).n}: resuelto en ${sem(OP(r).sem)}.`
        : corto ? `«${OP(k).n}» no resuelve. Hay que volver a empezar.`
        : `Resuelve, pero bastaba con «${OP(r).n}».`;
      host(ok ? '<b>Aby:</b> ¡Correcto!' : corto ? '<b>Aby:</b> Uy. No alcanzaba.' : '<b>Aby:</b> Resuelve… pero sale caro.');
      res.innerHTML = `<p class="qs-ver ${ver[0]}">${ver[1]}</p><h3>${ctx.esc(h)}</h3>
        ${ok ? '' : `<div class="qs-costo"><div><span>${tarde ? 'Con lo que decidió el dueño' : 'Con tu respuesta'}</span><b>${sem(cuesta)}</b>${corto ? `<small>${sem(OP(k).sem)} perdidas + ${sem(OP(r).sem)}</small>` : ''}</div><div class="bien"><span>Con el camino correcto</span><b>${sem(OP(r).sem)}</b></div></div>`}
        <div class="jv-guia"><img src="../../assets/oficina/caras/architect.webp" alt=""><p><b>The Architect:</b> ${ctx.esc((ok ? '' : (corto ? s.corto : s.largo) + ' ') + s.por)}</p></div>
        <div class="jv-fila"><button type="button" class="jv-go">${G.i === lista.length - 1 ? 'Ver el resultado' : 'Siguiente negocio →'}</button></div>`;
      res.querySelector('.jv-go').addEventListener('click', () => {
        G.i++;
        if (G.i < lista.length) mostrar(); else final();
      });
      // Primero se ve la respuesta correcta; después, la explicación
      tras(1000, () => { res.hidden = false; res.querySelector('.jv-go').focus({ preventScroll: true }); });
    }

    function final() {
      const extra = G.semTu - G.semOrden;
      ctx.fin({
        cara: 'architect',
        titulo: G.bien === lista.length ? '¡Seis de seis! Dibujas como The Architect.' : extra ? `Tus elecciones costaron ${extra} semanas de más.` : 'Buen ojo para los caminos.',
        texto: 'Si eliges un camino que no alcanza, no resuelves y vuelves a empezar. Si eliges uno más caro, resuelves, pero pagas de más. Por eso se descarta en orden: eliminar, automatizar, ver y, recién al final, construir.',
        stats: [[`${G.bien} de ${lista.length}`, 'negocios bien encaminados'], [`${G.semTu} sem`, 'con tus elecciones'], [`${G.semOrden} sem`, 'descartando en orden']],
        extra: G.mal.length ? `<ul class="jv-lista ca-mal">${G.mal.map(([s, k, mas]) => `<li><b>${ctx.esc(s.t)}</b><span>${ctx.esc(OP(k).n)}<small>+${mas} ${mas === 1 ? 'semana' : 'semanas'}</small></span></li>`).join('')}</ul>` : '',
        datos: { bien: G.bien, de: lista.length, semTu: G.semTu, semOrden: G.semOrden }
      });
    }

    ctx.intro({
      cara: 'architect',
      titulo: 'Al aire: ¿qué camino?',
      texto: 'Seis negocios, cuatro caminos y una regla: el más barato que resuelva.',
      pasos: [
        'Las respuestas van en orden de costo: de una semana a cuatro meses.',
        'Tienes 20 segundos por negocio. Si no decides, decide el dueño: un sistema nuevo.',
        'Dos comodines para todo el juego: Descartar dos y la Pista de Lupe.',
        'Si no alcanza, vuelves a empezar. Si es más caro, pagas de más.'
      ],
      boton: 'Salir al aire'
    }, mostrar);
    return { stop() { G.muerto = true; cancelAnimationFrame(G.raf); G.timers.forEach(clearTimeout); } };
  };
})();
