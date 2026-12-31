/* Calculadora de horas de BiPlot (window.BiplotHoras). Archivo generado: no se edita aquí. */
(function () {
  "use strict";
  const CARGAS = 1.35;

  const HORAS_MES = 176;

  const CADAS = ["dia", "semana", "mes"];
  const FUENTES = ["medido", "registro", "dicho"];

  const VECES_AL_MES = { dia: 22, semana: 52 / 12, mes: 1 };
  const CADA_TEXTO = { dia: "al día", semana: "a la semana", mes: "al mes" };

  const FUENTE_TEXTO = {
    medido: { corto: "Medido", largo: "Cronómetro en terreno" },
    registro: { corto: "Registro", largo: "Registro histórico" },
    dicho: { corto: "Dicho", largo: "Lo dijo el cliente; falta medirlo" },
  };

                                               

  const numero = (v ) => {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const costoHora = (sueldoBruto ) => (numero(sueldoBruto) * CARGAS) / HORAS_MES;

  const horasAlMes = (t ) =>
    (numero(t.minutos) * numero(t.veces) * (VECES_AL_MES[t.cada] ?? 1)) / 60;

                                       

  function cuentaTarea(t , cargos ) {
    const cargo = cargos.find((c) => c.id === t.cargo);
    const ch = cargo ? costoHora(cargo.sueldo) : 0;
    const horas = horasAlMes(t);
    const parte = Math.min(numero(t.ahorro), 100) / 100;
    const alMes = horas * ch;
    return {
      tarea: t,
      horas,
      costoHora: ch,
      alMes,
      alAno: alMes * 12,
      horasLibres: horas * parte,
      libreAlMes: alMes * parte,
      libreAlAno: alMes * parte * 12,
      sinSueldo: ch === 0,
    };
  }

                                              

                                   

           

  function totales(tareas , cargos ) {
    const filas = tareas.map((t) => cuentaTarea(t, cargos)).sort((a, b) => b.alAno - a.alAno || b.horas - a.horas);
    const suma = (f ) => filas.reduce((s, c) => s + f(c), 0);
    const horas = suma((c) => c.horas);
    const horasLibres = suma((c) => c.horasLibres);
    const medidas = suma((c) => (c.tarea.fuente === "dicho" ? 0 : c.horas));
    return {
      filas,
      horas,
      alMes: suma((c) => c.alMes),
      alAno: suma((c) => c.alAno),
      horasLibres,
      libreAlMes: suma((c) => c.libreAlMes),
      libreAlAno: suma((c) => c.libreAlAno),
      personas: horasLibres / HORAS_MES,
      medido: horas > 0 ? medidas / horas : null,
      sinSueldo: filas.filter((c) => c.sinSueldo && c.horas > 0).length,
    };
  }

                                                                                                                  

                                                                                              

  function retorno(libreAlMes , inversion , planAlMes ) {
    const lib = numero(libreAlMes);
    const inv = numero(inversion);
    const plan = numero(planAlMes);
    const neto = lib - plan;
    return {
      inversion: inv,
      planAlMes: plan,
      netoAlMes: neto,
      meses: neto <= 0 ? null : inv === 0 ? 0 : Math.ceil(inv / neto),
      primerAno: (lib - plan) * 12 - inv,
      desdeSegundo: neto * 12,
    };
  }

  const decimal = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 1 });

  const frecuenciaTexto = (t ) =>
    `${decimal.format(numero(t.veces))} ${CADA_TEXTO[t.cada] ?? CADA_TEXTO.mes}, ${decimal.format(numero(t.minutos))} min cada vez`;

  const ID = /^[A-Za-z0-9_-]{1,40}$/;
  const textoLimpio = (v , max ) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
  const tope = (v , max ) => Math.min(numero(v), max);

  function limpiarCargos(v , max = 12) {
    if (!Array.isArray(v)) return [];
    const vistos = new Set ();
    const r = [];
    for (const x of v) {
      if (!x || typeof x !== "object") continue;
      const o = x ;
      const id = typeof o.id === "string" && ID.test(o.id) ? o.id : "";
      if (!id || vistos.has(id)) continue;
      vistos.add(id);
      const sueldo = numero(o.sueldo);
      r.push({ id, nombre: textoLimpio(o.nombre, 80), sueldo: sueldo > 100_000_000 ? 0 : Math.round(sueldo) });
      if (r.length >= max) break;
    }
    return r;
  }

  function limpiarTareas(v , cargos , max = 30) {
    if (!Array.isArray(v)) return [];
    const vistos = new Set ();
    const r = [];
    for (const x of v) {
      if (!x || typeof x !== "object") continue;
      const o = x ;
      const id = typeof o.id === "string" && ID.test(o.id) ? o.id : "";
      if (!id || vistos.has(id)) continue;
      const nombre = textoLimpio(o.nombre, 160);
      const minutos = tope(o.minutos, 1440);
      if (!nombre && !minutos) continue;
      vistos.add(id);
      const cada = CADAS.includes(o.cada ) ? (o.cada ) : "dia";
      const cargo = typeof o.cargo === "string" && cargos.some((c) => c.id === o.cargo) ? o.cargo : "";
      r.push({
        id,
        nombre,
        minutos,
        veces: tope(o.veces, 1000),
        cada,
        cargo,
        ahorro: Math.round(tope(o.ahorro, 100)),
        fuente: FUENTES.includes(o.fuente ) ? (o.fuente ) : "dicho",
      });
      if (r.length >= max) break;
    }
    return r;
  }
  window.BiplotHoras = { CARGAS, HORAS_MES, CADAS, FUENTES, VECES_AL_MES, CADA_TEXTO, FUENTE_TEXTO, numero, costoHora, horasAlMes, cuentaTarea, totales, retorno, frecuenciaTexto, limpiarCargos, limpiarTareas };
})();
