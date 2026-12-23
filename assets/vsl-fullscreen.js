/* Pantalla completa para el VSL (<video> propio) de las landings.
 *
 * Uso, desde el script de cada landing, ya montado el video:
 *   if (window.SV_vslFullscreen) SV_vslFullscreen(box, video, track);
 * box   = el contenedor .vsl   video = su <video>   track = la función de eventos de la página
 *
 * - Botón ⛶ (44 × 44 px) en la esquina inferior derecha del video.
 * - Chrome / Android / Safari de escritorio: requestFullscreen() sobre el <video>, con los controles
 *   nativos mientras dura (pausa, adelantar, salir). iPhone: video.webkitEnterFullscreen().
 * - Sigue en el mismo segundo. Si estaba en autoplay sin sonido, al tocar el botón activa el sonido.
 * - Al salir regresa a la misma posición de la página.
 * - Evento personalizado "VideoFullscreen" una vez por visita. No dispara ni repite otros eventos.
 */
(function () {
  var CSS = '.vsl .fs{position:absolute;right:10px;bottom:12px;z-index:4;width:44px;height:44px;padding:0;display:flex;align-items:center;justify-content:center;' +
    'border:1px solid rgba(255,255,255,.45);border-radius:8px;background:rgba(14,18,13,.72);color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;' +
    'backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);transition:background .15s}' +
    '.vsl .fs:hover,.vsl .fs:focus-visible{background:rgba(14,18,13,.92)}' +
    '.vsl .fs:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.vsl .fs svg{display:block;width:22px;height:22px}' +
    '.vsl.novideo .fs{display:none}' +
    '.vsl .bar~.fs{bottom:40px}' +
    '.vsl video:fullscreen{object-fit:contain}.vsl video:-webkit-full-screen{object-fit:contain}';
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  var estilo = false;

  window.SV_vslFullscreen = function (box, v, track) {
    if (!box || !v || box.querySelector('.fs')) return;
    var puedeEstandar = !!(v.requestFullscreen || v.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
    var puedeIOS = typeof v.webkitEnterFullscreen === 'function';
    if (!puedeEstandar && !puedeIOS) return;            // sin soporte: no se muestra un botón que no funciona
    if (!estilo) { estilo = true; var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }

    var es = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fs';
    b.setAttribute('aria-label', es ? 'Ver el video en pantalla completa' : 'Watch the video full screen');
    b.title = es ? 'Pantalla completa' : 'Full screen';
    b.innerHTML = ICON;
    box.appendChild(b);

    var scrollY = 0, dentro = false, medido = false, conControles = false;
    var activo = function () { return document.fullscreenElement || document.webkitFullscreenElement };
    var alEntrar = function () {
      dentro = true;
      if (!medido) { medido = true; if (typeof track === 'function') track('VideoFullscreen', { segundo: Math.floor(v.currentTime || 0) }) }
    };
    var alSalir = function () {
      if (!dentro) return;
      dentro = false;
      if (conControles) { v.controls = false; conControles = false }
      // regresar a donde estaba; el navegador a veces mueve la página al salir
      window.scrollTo(0, scrollY);
      requestAnimationFrame(function () { window.scrollTo(0, scrollY) });
      setTimeout(function () { window.scrollTo(0, scrollY) }, 120);
    };

    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (activo()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return }
      scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      // Autoplay sin sonido → con sonido, en el mismo segundo (todo dentro del toque del usuario)
      if (v.muted) {
        v.muted = false;
        box.classList.remove('muted');
        var snd = box.querySelector('.sound'); if (snd) snd.style.display = 'none';
      }
      if (v.paused) v.play().catch(function () {});
      box.classList.add('playing');
      if (puedeEstandar) {
        if (!v.controls) { v.controls = true; conControles = true }
        var req = v.requestFullscreen || v.webkitRequestFullscreen;
        var p = null;
        try { p = req.call(v) } catch (err) { p = Promise.reject(err) }
        if (p && p.then) p.then(alEntrar, function () {
          if (conControles) { v.controls = false; conControles = false }
          if (puedeIOS) { try { v.webkitEnterFullscreen() } catch (e2) {} }
        });
        else alEntrar();
      } else {
        try { v.webkitEnterFullscreen() } catch (err) {}
      }
    });

    var cambio = function () { if (activo() === v) { if (!dentro) alEntrar() } else alSalir() };
    document.addEventListener('fullscreenchange', cambio);
    document.addEventListener('webkitfullscreenchange', cambio);
    // iPhone (reproductor nativo)
    v.addEventListener('webkitbeginfullscreen', alEntrar);
    v.addEventListener('webkitendfullscreen', alSalir);
  };
})();
