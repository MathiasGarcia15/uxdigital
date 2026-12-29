/* Apartados del menú bien encuadrados (2026-12-29).
   Al tocar un enlace a una sección de la misma página (o al llegar desde otra con /#seccion), el contenido de la sección
   queda debajo del menú fijo: centrado en la pantalla si cabe entero; si no, con su título arriba y un poco de aire.
   Antes el ancla caía en el borde de la sección (curva y relleno incluidos) y el título quedaba a media pantalla. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('header') || document.querySelector('.header');

  // Lo que tapa el menú una vez que se baja: el encabezado sin la barra superior (se pliega al bajar).
  function covered() {
    if (!header) return 0;
    var style = getComputedStyle(header);
    if (style.position !== 'fixed' && style.position !== 'sticky') return 0;
    var bar = header.querySelector('.topbar');
    var folded = header.classList.contains('is-scrolled');
    return header.offsetHeight - (bar && !folded ? bar.offsetHeight : 0);
  }

  // Caja del contenido: los hijos visibles de la sección, sin curvas, luces ni adornos con posición absoluta.
  function contentBox(section) {
    var top = Infinity, bottom = -Infinity;
    Array.prototype.forEach.call(section.children, function (child) {
      var style = getComputedStyle(child);
      if (style.position === 'absolute' || style.position === 'fixed' || style.display === 'none') return;
      if (/(^|\s)(wv-line|mo-glow|mo-bg)(\s|$)/.test(child.className)) return;
      var r = child.getBoundingClientRect();
      if (r.height < 2) return;
      top = Math.min(top, r.top);
      bottom = Math.max(bottom, r.bottom);
    });
    if (top === Infinity) { var s = section.getBoundingClientRect(); top = s.top; bottom = s.bottom; }
    return { top: top + window.scrollY, height: bottom - top };
  }

  function destination(section) {
    var box = contentBox(section);
    var head = covered();
    var room = window.innerHeight - head;
    var gap = Math.round(Math.min(40, Math.max(16, window.innerHeight * 0.04)));
    var y = box.height + gap * 2 <= room
      ? box.top - head - (room - box.height) / 2
      : box.top - head - gap;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(max, Math.round(y)));
  }

  function target(hash) {
    if (!hash || hash.length < 2) return null;
    var el;
    try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
    if (!el) return null;
    return el.tagName === 'SECTION' ? el : el.closest('section') || el;
  }

  function go(section, smooth) {
    window.scrollTo({ top: destination(section), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    // Si algo cambió de alto durante el viaje (imágenes que cargan, el menú que se pliega), se corrige al llegar.
    clearTimeout(go.timer);
    go.timer = setTimeout(function () {
      var again = destination(section);
      if (Math.abs(again - window.scrollY) > 6) window.scrollTo({ top: again, behavior: 'auto' });
    }, smooth && !reduce ? 900 : 120);
  }

  var here = location.pathname.replace(/index\.html$/, '');
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest && event.target.closest('a[href*="#"]');
    if (!link || link.target === '_blank') return;
    var url;
    try { url = new URL(link.getAttribute('href'), location.href); } catch (e) { return; }
    if (url.origin !== location.origin || url.pathname.replace(/index\.html$/, '') !== here) return;
    var section = target(url.hash);
    if (!section) return;
    event.preventDefault();
    if (history.pushState && location.hash !== url.hash) history.pushState(null, '', url.hash);
    // Un cuadro después: el menú del celular ya se cerró y la página vuelve a deslizarse.
    requestAnimationFrame(function () { go(section, true); });
  });

  // Llegada con /#seccion (desde otra página o al volver atrás): encuadre al cargar todo.
  function fromHash(smooth) {
    var section = target(location.hash);
    if (section) go(section, smooth);
  }
  window.addEventListener('popstate', function () { fromHash(true); });
  if (location.hash) {
    if (document.readyState === 'complete') fromHash(false);
    else window.addEventListener('load', function () { fromHash(false); });
  }
})();
