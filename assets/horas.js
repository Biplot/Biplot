/* ============ ¿CUÁNTAS HORAS SE TE VAN? (portada, #horas) ============
   Hasta tres tareas que se repiten y, si quiere, el sueldo de quien las hace: horas al mes, lo que cuestan al año y qué
   parte de una persona son. La cuenta es la de assets/calculadora-horas.js (window.BiplotHoras, archivo generado) y se
   hace aquí, en el navegador: no se manda nada. Con «Quiero medirlo de verdad» pasa al formulario de contacto, que la
   manda junto con la consulta (window.biplotHoras). */
(function () {
  'use strict';
  var H = window.BiplotHoras;
  var raiz = document.getElementById('horasForm');
  if (!H || !raiz) return;
  var $ = function (id) { return document.getElementById(id); };
  var pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
  var cifra = function (n, dec) { return new Intl.NumberFormat('es-CL', { maximumFractionDigits: dec }).format(n); };

  // Como lo escribe una persona en Chile: «750.000» son setecientos cincuenta mil; «7,5», siete y medio.
  function leer(v) {
    var s = String(v || '').replace(/[$\s]/g, '');
    if (!s) return 0;
    var n = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? Number(s.replace(/\./g, '').replace(',', '.'))
      : /^\d+(,\d+)?$/.test(s) ? Number(s.replace(',', '.'))
      : /^\d+\.\d{1,2}$/.test(s) ? Number(s) : NaN;
    return isFinite(n) && n > 0 ? n : 0;
  }

  function datos() {
    var campo = function (n) { var el = raiz.elements.namedItem(n); return el ? el.value : ''; };
    var tareas = [];
    for (var i = 1; i <= 3; i++) {
      var t = { nombre: campo('n' + i).trim().slice(0, 160), minutos: Math.min(leer(campo('m' + i)), 1440), veces: Math.min(leer(campo('v' + i)), 1000), cada: campo('c' + i) };
      if (t.minutos > 0 && t.veces > 0) tareas.push(t);
    }
    var sueldo = leer(campo('sueldo'));
    return { sueldo: sueldo > 100000000 ? 0 : Math.round(sueldo), tareas: tareas };
  }

  function cuenta(d) {
    var cargos = [{ id: 'w', nombre: '', sueldo: d.sueldo }];
    var ts = d.tareas.map(function (t, i) { return { id: 't' + i, nombre: t.nombre, minutos: t.minutos, veces: t.veces, cada: t.cada, cargo: 'w', ahorro: 0, fuente: 'dicho' }; });
    return H.totales(ts, cargos);
  }

  function pintar() {
    var d = datos();
    var t = cuenta(d);
    if (d.tareas.length) $('h-falta').hidden = true;
    $('h-horas').textContent = cifra(t.horas, t.horas < 10 ? 1 : 0) + ' h';
    $('h-pers').textContent = cifra((t.horas / H.HORAS_MES) * 100, 0) + ' %';
    $('h-ano').textContent = d.sueldo && t.horas ? pesos.format(t.alAno) : '—';
    $('h-ano-s').textContent = d.sueldo ? 'en horas de tu equipo, a ' + pesos.format(H.costoHora(d.sueldo)) + ' la hora' : 'Escribe el sueldo para verlo en pesos.';
  }

  raiz.addEventListener('input', pintar);
  raiz.addEventListener('change', pintar);
  raiz.addEventListener('submit', function (e) { e.preventDefault(); });

  $('h-cta').addEventListener('click', function () {
    var d = datos();
    if (!d.tareas.length) {
      $('h-falta').hidden = false;
      raiz.elements.namedItem(leer(raiz.elements.namedItem('m1').value) ? 'v1' : 'm1').focus();
      return;
    }
    $('h-falta').hidden = true;
    window.biplotHoras = d;
    var t = cuenta(d);
    var msg = document.querySelector('#contactForm textarea[name="message"]');
    var texto = 'Calculé mis horas en la web: unas ' + cifra(t.horas, 0) + ' h al mes en ' + (d.tareas.length === 1 ? 'una tarea' : d.tareas.length + ' tareas') + ' (' +
      d.tareas.map(function (x) { return (x.nombre || 'sin nombre') + ': ' + H.frecuenciaTexto(x); }).join('; ') + ').';
    if (msg && (!msg.value.trim() || msg.dataset.horas === '1')) { msg.value = texto; msg.dataset.horas = '1'; }
    var contacto = document.getElementById('contacto');
    if (contacto) contacto.scrollIntoView({ block: 'start' });
    var nombre = document.querySelector('#contactForm input[name="name"]');
    if (nombre) nombre.focus({ preventScroll: true });
  });

  pintar();
})();
