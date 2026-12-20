/* Demostraciones: en la portada de cada minijuego, una escena chica que se repite sola y muestra, con una mano,
   qué hay que hacer. Cada demo es una escena (html) y un guion de pasos en milisegundos:
   ['txt', texto] cambia la leyenda · ['ir', selector] mueve la mano · ['toca'] toca · ['clase', selector, clase]
   y ['quita', selector, clase] cambian el estado de la escena · ['fuera'] esconde la mano. */
(() => {
  const MANO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 3.5c1.4 0 2.5 1.1 2.5 2.5v8.2l1-.1c.3-1.2 1.4-2 2.6-1.8 1 .1 1.8.8 2.1 1.7.5-.5 1.2-.8 2-.7 1.2.1 2.1 1 2.3 2.1.4-.2.9-.3 1.4-.2 1.3.2 2.2 1.3 2.2 2.6v4.4c0 4.4-3.6 8-8 8h-2.3c-2.4 0-4.7-1.1-6.2-3l-5.6-7c-.8-1-.7-2.5.3-3.3.9-.7 2.2-.7 3.1.1l1.6 1.5V6c0-1.4 1.1-2.5 2.5-2.5z"/></svg>';

  // Monta la demo en `box` y la repite mientras siga en la página
  window.BP_DEMO = (box, d) => {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ciclo() {
      if (!box.isConnected) return;
      box.innerHTML = `<div class="dmo-esc">${d.html}</div><span class="dmo-mano">${MANO}</span><p class="dmo-txt" aria-live="off"></p>`;
      box.style.setProperty('--dur', d.dur + 'ms');
      const esc = box.querySelector('.dmo-esc'), mano = box.querySelector('.dmo-mano'), txt = box.querySelector('.dmo-txt');
      const hacer = ([, acc, a, b]) => {
        if (!box.isConnected) return;
        if (acc === 'txt') { txt.textContent = a; txt.classList.remove('nuevo'); void txt.offsetWidth; txt.classList.add('nuevo'); }
        else if (acc === 'ir') {
          const el = esc.querySelector(a); if (!el) return;
          const r = el.getBoundingClientRect(), rb = box.getBoundingClientRect();
          mano.style.transform = `translate(${r.left - rb.left + r.width * (b || 0.5)}px, ${r.top - rb.top + r.height * 0.55}px)`;
          mano.classList.add('ve');
        }
        else if (acc === 'toca') {
          mano.classList.remove('tap'); void mano.offsetWidth; mano.classList.add('tap');
          const o = document.createElement('i'); o.className = 'dmo-onda';
          o.style.transform = mano.style.transform; box.appendChild(o);
          setTimeout(() => o.remove(), 700);
        }
        else if (acc === 'clase') esc.querySelectorAll(a).forEach(e => e.classList.add(b));
        else if (acc === 'quita') esc.querySelectorAll(a).forEach(e => e.classList.remove(b));
        else if (acc === 'fuera') mano.classList.remove('ve');
      };
      if (quieto) {
        // Sin animación: se muestra el estado final y la última leyenda
        box.classList.add('quieto');
        d.pasos.filter(p => p[1] === 'clase' || p[1] === 'quita' || p[1] === 'txt').forEach(hacer);
        return;
      }
      mano.style.transform = `translate(${box.clientWidth * 0.9}px, ${box.clientHeight * 0.95}px)`;
      d.pasos.forEach(p => setTimeout(() => hacer(p), p[0]));
      setTimeout(ciclo, d.dur);
    }
    ciclo();
  };

  window.BP_DEMOS = {
    cronometro: {
      dur: 6200,
      html: `<div class="dmo-cr">
        <div class="dmo-regla"><span>9:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span><i></i></div>
        <div class="dmo-carril"><small>Camila · ventas</small><b class="dmo-card a" style="left:8%"><em>10:00</em>Visita · depto 2D</b><b class="dmo-card b" style="left:42%"><em>14:00</em>Copiar consultas a la planilla<s>Sobra 30 min al día</s></b></div>
        <div class="dmo-carril"><small>Rosa · recepción</small><b class="dmo-card c" style="left:2%"><em>9:15</em>Recibir a una clienta</b><b class="dmo-card d" style="left:67%"><em>17:00</em>Anotar visitas en la pizarra<s>Sobra 12 min al día</s></b></div>
      </div>`,
      pasos: [[100, 'txt', 'El día corre de 9:00 a 21:00. Lee cada tarjeta.'], [1100, 'ir', '.b'], [1700, 'toca'], [1750, 'clase', '.b', 'on'],
        [1800, 'txt', 'Esta sobra: la consulta se escribe dos veces. Lupe la mide.'], [3300, 'ir', '.a'],
        [3700, 'txt', 'Una visita es trabajo que vale: esa no se toca.'], [4700, 'ir', '.d'], [5100, 'toca'], [5150, 'clase', '.d', 'on'], [5200, 'txt', 'Las visitas en la pizarra se borran: también sobra.'], [5900, 'fuera']]
    },
    caminos: {
      dur: 6400,
      html: `<div class="dmo-qs">
        <div class="dmo-preg"><i class="dmo-reloj"></i>La agenda funciona bien, pero en recepción llaman a cada paciente para confirmar.</div>
        <div class="dmo-ops"><b class="o1">Eliminar pasos<small>~1 semana</small></b><b class="o2">Automatizar lo que existe<small>~3 semanas</small></b><b class="o3">Cruzar y ver los datos<small>~4 semanas</small></b><b class="o4">Construir un sistema nuevo<small>~4 meses</small></b></div>
      </div>`,
      pasos: [[100, 'txt', 'Lee el negocio. Las respuestas van de la más barata a la más cara.'], [1300, 'ir', '.o2'], [1900, 'toca'], [1950, 'clase', '.o2', 'fij'],
        [2000, 'txt', 'Respuesta fijada…'], [3000, 'clase', '.o2', 'ok'], [3050, 'txt', '¡Correcto! El sistema está bien: se automatiza alrededor.'], [3500, 'fuera'],
        [4600, 'txt', 'Si no alcanza, vuelves a empezar. Si es más caro, pagas de más.']]
    },
    planilla: {
      dur: 6000,
      html: `<div class="dmo-hx"><table><thead><tr><th>Cliente</th><th>Teléfono</th><th>Monto</th><th>Fecha</th></tr></thead><tbody>
        <tr><td>Carolina Muñoz</td><td>9 8123 4411</td><td>$45.000</td><td>03/12</td></tr>
        <tr><td>Ana Fuentes</td><td>9 7012 3345</td><td class="e1">#REF!</td><td>07/12</td></tr>
        <tr><td>Luis Ortega</td><td>9 6655 2210</td><td>$18.500</td><td class="e2">31/02</td></tr></tbody></table></div>`,
      pasos: [[100, 'txt', 'Busca los errores de la planilla.'], [1000, 'ir', '.e1'], [1600, 'toca'], [1650, 'clase', '.e1', 'on'], [1700, 'txt', 'Fórmula rota: marcada.'],
        [2800, 'ir', '.e2'], [3400, 'toca'], [3450, 'clase', '.e2', 'on'], [3500, 'txt', 'El 31 de febrero no existe: marcada.'], [4300, 'fuera'],
        [4600, 'txt', 'Tocar una celda que está bien te quita 2 segundos.']]
    },
    linea: {
      dur: 6400,
      html: `<div class="dmo-li"><svg viewBox="0 0 320 130" aria-hidden="true">
        <path class="tubo t0" d="M0 65H60"/>
        <path class="tubo arr" d="M80 43V25H300V65"/><path class="tubo aba" d="M80 87V105H300V65"/><path class="tubo t1" d="M300 65H320"/>
        <g class="codo"><circle cx="80" cy="65" r="22"/><path d="M58 65H80V43"/></g>
        <rect class="est arr" x="150" y="12" width="96" height="26" rx="6"/><text class="arr" x="198" y="30">Planilla</text>
        <rect class="est aba" x="150" y="92" width="96" height="26" rx="6"/><text class="aba" x="198" y="110">CRM</text>
      </svg><span class="dmo-li-a">Formulario</span><span class="dmo-li-b">Ventas</span></div>`,
      pasos: [[100, 'clase', '.dmo-li', 'arriba'], [150, 'txt', 'Por la planilla también llega…'], [1300, 'clase', '.dmo-li', 'isla'],
        [1350, 'txt', '…pero queda en una isla: alguien la copia a mano.'], [2500, 'ir', '.codo'], [3100, 'toca'],
        [3150, 'quita', '.dmo-li', 'arriba'], [3150, 'quita', '.dmo-li', 'isla'], [3200, 'clase', '.dmo-li', 'abajo'],
        [3250, 'txt', 'Toca una pieza para girarla: por el CRM llega sola.'], [4200, 'fuera']]
    },
    lunes: {
      dur: 7000,
      html: `<div class="dmo-lu">
        <div class="dmo-act"><b class="m1">Javiera Soto <small>WhatsApp</small></b><b class="m2">Diego Muñoz <small>Formulario</small></b><p class="m1">«¿Cuánto es el pie?»</p><p class="m2">«Ya vi el precio. ¿Cuándo lo vemos?»</p></div>
        <div class="dmo-cols"><b class="k1">Agendar visita<i>Diego</i></b><b class="k2">Enviar precio<i>Javiera</i></b><b class="k3">Responder duda</b><b class="k4">Descartar</b></div>
      </div>`,
      pasos: [[100, 'txt', 'Lee qué pide de verdad cada consulta.'], [1100, 'ir', '.k2'], [1700, 'toca'], [1750, 'clase', '.k2', 'on'], [1750, 'clase', '.dmo-act', 'va'],
        [1800, 'txt', '«¿Cuánto es el pie?» → Enviar precio.'], [2500, 'clase', '.dmo-act', 'otra'], [2550, 'quita', '.dmo-act', 'va'],
        [3300, 'txt', 'Ojo: dice «precio», pero quiere ir a verlo.'], [4000, 'ir', '.k1'], [4600, 'toca'], [4650, 'clase', '.k1', 'on'], [4650, 'clase', '.dmo-act', 'va'],
        [4700, 'txt', '→ Agendar visita. Si esperan mucho, se van.'], [5600, 'fuera']]
    },
    bichos: {
      dur: 6000,
      html: `<div class="dmo-bi">
        <div class="dmo-tel"><small>Asistente · WhatsApp</small><b class="ok1">Sí, tiene estacionamiento.</b><b class="e1">Te confirmo la visita del 31 de febrero.<s>Fecha que no existe</s></b></div>
        <div class="dmo-pan"><small>Panel del dueño</small><b class="ok2"><span>Visitas agendadas</span>17</b><b class="e2"><span>Respondidas</span>330%<s>Porcentaje imposible</s></b></div>
      </div>`,
      pasos: [[100, 'txt', 'Revisa las pantallas: algo está mal.'], [1100, 'ir', '.e1'], [1700, 'toca'], [1750, 'clase', '.e1', 'on'], [1800, 'txt', 'Cazado: una fecha que no existe.'],
        [2900, 'ir', '.e2'], [3500, 'toca'], [3550, 'clase', '.e2', 'on'], [3600, 'txt', 'Cazado: un porcentaje imposible.'], [4400, 'fuera'],
        [4700, 'txt', 'Lo que no tocas a tiempo, lo ve un cliente.']]
    },
    cosecha: {
      dur: 6600,
      html: `<div class="dmo-es">
        <div class="dmo-nuc"><small>Núcleo</small><i class="l1">Motor de reglas</i><i class="l2">Conector de WhatsApp</i></div>
        <div class="dmo-cinta"><b class="pa">Conector de WhatsApp<span><i>Inmobiliaria</i><i>Taller Aguilar</i><i>Centro Aurora</i></span></b><b class="pb">El logo de Punto Sur<span><i>Punto Sur</i></span></b><em>Archivo</em></div>
      </div>`,
      pasos: [[100, 'txt', 'Sirvió en tres proyectos: le sirve al próximo.'], [1100, 'ir', '.pa'], [1700, 'toca'], [1750, 'clase', '.pa', 'sube'], [1900, 'clase', '.l2', 'on'],
        [2000, 'txt', 'Tócala y sube al núcleo.'], [2600, 'fuera'], [3100, 'txt', 'Esta es de un solo cliente: déjala pasar.'], [3600, 'clase', '.pb', 'pasa'],
        [4600, 'txt', 'Después llega el próximo proyecto, y lo guardado lo ahorra.']]
    }
  };
})();
