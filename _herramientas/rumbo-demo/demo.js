/* ============================================================
   Rumbo dentro de la página de BiPlot: la app de verdad, en modo local,
   con una cuenta de ejemplo («Camila») armada con la fecha de hoy.
   Nada sale del navegador: los datos viven en localStorage y se rehacen
   cada vez que la página la abre con ?nuevo=1.
   Se carga después de app.js y antes de que arranque (DOMContentLoaded).
   ============================================================ */
(function () {
  var PAD = window.parent !== window ? window.parent : null;
  var UID = "u_ejemplo";

  /* 1. La cuenta: nueva cada vez que la página lo pide */
  try {
    var nuevo = /(^|[?&])nuevo=1(&|$)/.test(location.search.slice(1));
    if (nuevo || !localStorage.getItem("rumbo_demo")) {
      Object.keys(localStorage).forEach(function (k) { if (/^rumbo/.test(k)) localStorage.removeItem(k); });
      var u = {}; u[UID] = { id: UID, email: "camila@ejemplo.cl", name: "Camila", pass: _hash("ejemplo123"), creada: Date.now() };
      localStorage.setItem("rumbo_users", JSON.stringify(u));
      localStorage.setItem("rumbo_session", UID);
      localStorage.setItem("rumbo-sin-cadena", "1");   // el día ya viene abierto: sin la fila de rituales de la semana
      localStorage.setItem("rumbo_demo", "sembrar");
    }
    if (location.search) history.replaceState(null, "", location.pathname + location.hash);
  } catch (e) {}

  /* 2. Sin servidor: lo que iría a internet responde al tiro que no hay red */
  var fetchReal = window.fetch;
  window.fetch = function (url, op) {
    var s = String((url && url.url) || url || "");
    var propio = !/^[a-z]+:/i.test(s) || s.indexOf(location.origin) === 0;
    if (!propio || /(^|\/)(api|functions\/v1)\//.test(s)) return Promise.reject(new TypeError("Sin red en la demo"));
    return fetchReal.apply(this, arguments);
  };

  /* 2b. No hay otro dispositivo: traer «lo último de la nube» al enfocar la app solo redibujaría la pantalla
     justo bajo el dedo (y el primer toque después de usar la página se perdería) */
  syncFromCloud = async function () { return false; };

  /* 3. Cerrar sesión deja la cuenta de ejemplo como nueva */
  BACKEND.logout = async function () { try { localStorage.setItem("rumbo_demo", ""); } catch (e) {} location.reload(); };

  /* 4. Sembrar la cuenta de ejemplo después de cargar el estado */
  var cargar = loadUserState;
  loadUserState = async function (user) {
    await cargar(user);
    var toca = false;
    try { toca = localStorage.getItem("rumbo_demo") === "sembrar"; } catch (e) {}
    if (!toca) return;
    sembrar(STATE, todayISO());
    try { localStorage.setItem("rumbo_demo", "ok"); } catch (e) {}
    saveState();
  };

  function sembrar(S, HOY) {
    var dia = function (n) { return agSumar(HOY, n); };
    var tema = "norte-noche";
    S.profile.name = "Camila";
    S.settings.onboarded = true; delete S.settings.alta; delete S.settings.bienvenida;
    S.settings.introVersion = INTRO_VERSION;
    S.settings.tutorial = { vistos: {}, mision: "oculta", auto: false, ts: 0 };
    S.settings.theme = tema; S.settings.temaElegido = tema;
    S.agua.fab = false;
    S.gamif.equipped.ele = { tipo: "clasico", ropa: {}, ts: 1 };
    ONB_ACTIVE = false;

    // Los días anteriores, cerrados, con su ánimo en el diario
    var animos = [4, 3, 4, 5, 3, 4, 4, 2, 3, 4, 5, 4, 3, 4, 5, 4];
    var mejores = ["Terminé el informe", "Almuerzo con la Jose", "Corrí 5 km", "Cerré la semana", "Leí en el parque", "Llamé a mamá", "Cociné algo nuevo"];
    S.vida.diario = [];
    for (var k = animos.length; k >= 1; k--) {
      var f = dia(-k), a = animos[animos.length - k], m = mejores[k % mejores.length];
      S.ritual.dias[f] = { hecho: true, cerrado: true, mision: k % 2 ? "Avanzar lo importante" : "Un bocado a la vez", pilar: "Productividad",
        cierre: { sapo: k % 4 !== 0, energia: a, mejor: m }, ts: 1 };
      S.vida.diario.push({ id: "dia-" + f, fecha: f, fromRitual: true, mood: a, texto: "", gratitud: m, ts: 1 });
    }
    // Hoy: el día abierto
    S.ritual.dias[HOY] = { hecho: true, mision: "Avanzar con calma y foco", sapo: "Cerrar la propuesta del mes", sapoAmbito: "pro",
      pilar: "Productividad", energia: 4, servir: "", proyectos: [], abiertoTs: Math.min(Date.now(), new Date(HOY + "T08:15:00").getTime()), ts: 1 };

    // Las tareas de hoy y de los próximos días
    var t = function (d, txt, ambito, op) { return nuevaTarea(S, d, Object.assign({ txt: txt, ambito: ambito }, op || {})); };
    marcarTarea(t(HOY, "Llamar al contador", "pro", { migraciones: 2, creada: dia(-3) }), "hecha");
    t(HOY, "Cerrar la propuesta del mes", "pro", { esSapo: true });
    t(HOY, "Revisar las métricas de la campaña", "pro");
    t(HOY, "Comprar el regalo para la Jose", "per");
    t(HOY, "Agendar hora al dentista", "per");
    t(dia(1), "Publicar la landing nueva", "pro");
    t(dia(1), "Reunión con el equipo de diseño", "pro");
    t(dia(1), "Pagar la cuenta de la luz", "per");
    t(dia(2), "Enviar el informe del mes", "pro");
    t(dia(2), "Cumpleaños de la Jose: llevar la torta", "per");

    // La semana: foco, prioridades y premio
    S.ritual.semanas[agLunes(HOY)] = {
      plan: { premio: "Cine el sábado", ts: 1 },
      apertura: { foco: "Lanzar la landing", habitosFoco: [], ts: 1, prioridades: [
        { id: "p1", texto: "Publicar la landing nueva", ambito: "pro", dia: dia(1) },
        { id: "p2", texto: "Cerrar la propuesta del mes", ambito: "pro", dia: HOY },
        { id: "p3", texto: "Ir 3 veces al gimnasio", ambito: "per", dia: null },
      ] },
    };

    // Hábitos con su racha (hoy faltan Inglés, Leer, Gimnasio y Llamar a mamá)
    var h = function (id, nombre, icon, frecuencia) { return { id: id, nombre: nombre, icon: icon, frecuencia: frecuencia, creado: dia(-100) }; };
    S.habitos.defs = [h("agua", "Agua", "💧", { tipo: "diario" }), h("meditar", "Meditar", "🧘", { tipo: "diario" }),
      h("gim", "Gimnasio", "🏋️", { tipo: "semanal", veces: 3 }), h("ingles", "Inglés", "📘", { tipo: "diario" }),
      h("leer", "Leer 20 minutos", "📖", { tipo: "diario" }), h("mama", "Llamar a mamá", "📞", { tipo: "semanal", veces: 1 })];
    S.habitos.log = {};
    var marcar = function (hid, atras) {
      atras.forEach(function (n) {
        var p = dia(-n).split("-").map(Number), key = monthKey(p[0], p[1] - 1);
        S.habitos.log[key] = S.habitos.log[key] || {};
        S.habitos.log[key][hid] = S.habitos.log[key][hid] || {};
        S.habitos.log[key][hid][p[2]] = true;
      });
    };
    var rango = function (desde, hasta) { var l = []; for (var n = desde; n <= hasta; n++) l.push(n); return l; };
    marcar("agua", rango(0, 17).concat(rango(18, 75).filter(function (n) { return n % 6; })));
    marcar("meditar", rango(0, 13).concat(rango(15, 75).filter(function (n) { return n % 4; })));
    marcar("ingles", rango(1, 16).filter(function (n) { return n % 3; }));
    marcar("leer", rango(1, 11).concat(rango(13, 75).filter(function (n) { return n % 3; })));
    marcar("gim", [1, 3, 5, 8, 10, 12, 15, 16]);
    marcar("mama", [3, 10, 17]);
    S.jardin = Object.assign(S.jardin || {}, { macetas: ["meditar", "ingles", "leer"], inicio: true, ts: 1 });

    // Notas
    var n = function (id, titulo, texto, etiquetas, fijada) { return { id: id, titulo: titulo, texto: texto, etiquetas: etiquetas, fijada: !!fijada, color: "", archivada: false, ts: 1 }; };
    S.postits = [n("n1", "Ideas para el taller", "Partir con una pregunta. Ejemplos reales. Cerrar con tarea.", ["trabajo"], true),
      n("n2", "Lista del viaje", "Pasaporte, cargador, adaptador y el libro de la Jose.", ["casa"], true),
      n("n3", "", "Llamar al contador por el IVA del mes", ["trabajo"]),
      n("n4", "", "Regalo para el cumpleaños de la Jose", ["casa"]),
      n("n5", "Frase", "«Un bocado a la vez.»", ["libros"]),
      n("n6", "", "Probar la receta de lentejas con curry", ["casa"])];

    // Calendario
    S.eventos = {};
    S.eventos[dia(2)] = ["Cumpleaños de la Jose"];
    S.eventos[dia(6)] = ["Dentista 10:00"];
    S.eventos[dia(9)] = ["Cena con el equipo"];

    // Objetivos del mes
    var mes = +HOY.slice(5, 7);
    S.metas.mensuales[mes - 1] = [{ id: "m1", texto: "Lanzar la landing nueva", done: false, ts: 1 }, { id: "m2", texto: "Ahorrar $150.000", done: true, ts: 1 }, { id: "m3", texto: "Leer dos libros", done: false, ts: 1 }];

    // Estrellas y experiencia
    ledgerRegistrar(S, "demo-ejemplo", 1410, 2320, "Cuenta de ejemplo");
    // Las medallas que ya tendría, sin el aviso de «medallas nuevas» al entrar
    S.gamif.badges = S.gamif.badges || [];
    BADGES.forEach(function (b) {
      if (S.gamif.badges.indexOf(b.id) >= 0) return;
      var ok = false; try { ok = b.check(S); } catch (e) {}
      if (ok) { S.gamif.badges.push(b.id); ledgerRegistrar(S, "insignia:" + b.id, b.reward || 0, b.reward || 0, "Insignia " + b.nombre); }
    });
    // La historia del año (diciembre y enero) queda para otra vez: la demo parte en el día de hoy
    try { var y = tuAnioDeTemporada(); if (y != null) S.settings.tuAnioVisto = [y]; } catch (e) {}
    recalcGamif(S);
  }

  /* 5. Avisarle a la página lo que pasa (para sus pasos «Prueba esto») */
  function resumen() {
    var hoy = todayISO(), hab = 0, tar = 0, total = 0;
    try {
      hab = (STATE.habitos.defs || []).filter(function (x) { return hmDone(x, hoy, STATE); }).length;
      var ts = tareasDelDia(hoy); total = ts.length;
      tar = ts.filter(function (x) { return estadoTarea(x) === "hecha"; }).length;
    } catch (e) {}
    return { rumboDemo: "estado", hab: hab, tar: tar, total: total, cerrado: !!(STATE.ritual.dias[hoy] && STATE.ritual.dias[hoy].cerrado),
      estrellas: (STATE.gamif && STATE.gamif.puntos) || 0, ruta: CURRENT, tema: STATE.settings.theme };
  }
  var timer = 0;
  function avisar() {
    if (!PAD || !STATE || !CURRENT_USER) return;
    clearTimeout(timer);
    timer = setTimeout(function () { try { PAD.postMessage(resumen(), "*"); } catch (e) {} }, 120);
  }
  var guardar = saveState;
  saveState = function () { var r = guardar.apply(this, arguments); avisar(); return r; };
  window.addEventListener("hashchange", function () { setTimeout(avisar, 60); });
  var entrar = enterApp;
  enterApp = async function (user) {
    await entrar(user);
    avisar();
    if (PAD) try { PAD.postMessage({ rumboDemo: "listo" }, "*"); } catch (e) {}
  };

  /* 6. Lo que la página le pide: ir a una pantalla, cambiar el tema, cerrar el día */
  window.addEventListener("message", function (e) {
    if (!PAD || e.source !== PAD || !e.data || typeof e.data !== "object") return;
    var d = e.data;
    if (d.rumboDemo === "ir" && typeof d.ruta === "string") { try { closeModal(); } catch (x) {} go(d.ruta); }
    if (d.rumboDemo === "tema" && (d.tema === "norte" || d.tema === "norte-noche")) {
      STATE.settings.theme = d.tema; STATE.settings.temaElegido = d.tema;
      applyTheme(d.tema); saveState(); rerender();
    }
    if (d.rumboDemo === "cerrar") {
      try { closeModal(); } catch (x) {}
      if (STATE.ritual.dias[todayISO()] && STATE.ritual.dias[todayISO()].cerrado) { go("diario"); return; }
      go("inicio"); setTimeout(function () { openCierreModal(todayISO()); }, 150);
    }
  });
})();
