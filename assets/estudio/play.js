/* BiPlot.Play en la portada: los minijuegos de «Más de BiPlot» se juegan aquí mismo, en una ventana.
   Cada juego es una página suelta (oficina/play/juego/?j=…) que se carga en un iframe; sin JS, el enlace la abre directo.
   La página avisa con postMessage cuando la persona cierra («cerrar»). */
(() => {
  const dlg = document.getElementById('e-play-dlg');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const marco = dlg.querySelector('iframe');
  let desde = null;

  function abrir(href, boton) {
    desde = boton;
    marco.src = href;
    document.documentElement.classList.add('e-jugando');
    dlg.showModal();
    marco.focus();
  }
  function cerrar() {
    if (!dlg.open) return;
    dlg.close();
  }
  dlg.addEventListener('close', () => {
    marco.src = 'about:blank';
    document.documentElement.classList.remove('e-jugando');
    if (desde) desde.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });
  addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== marco.contentWindow) return;
    if (e.data && e.data.bpPlay === 'cerrar') cerrar();
  });
  document.querySelectorAll('.e-juego[data-juego]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    abrir(a.href, a);
  }));
})();
