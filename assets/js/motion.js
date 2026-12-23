/* Movimiento de la página (2026-12-21), igual en Studio Lima 4K y Perú Técnicos:
   - cada módulo entra de izquierda a derecha, con una animación distinta según lo que es;
   - después sigue vivo: brillo que cruza las tarjetas, fondos que se desplazan e íconos que se mueven;
   - las separaciones entre secciones son curvas con una línea luminosa que se dibuja y la recorre una luz;
   - el carrusel de formatos (solo Studio Lima 4K). */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('mo');

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // 1. Qué animación de entrada lleva cada cosa (todas van de izquierda a derecha).
  var variants = [
    ['.head, .contact__copy, .quote__copy, .sv-hero__copy > *, .hero__copy > *', 'mo-wipe'],
    ['.card, .svc, .value, .sv-more__card', 'mo-tilt'],
    ['.step, .split__card, .plan', 'mo-skew'],
    ['.faq details, .sv-why__list li, .sv-ideal', 'mo-slide'],
    ['.sv-inc__item, .fx-benefits__item, .form', 'mo-blur'],
    ['.map, .sv-hero__media, .sv-why__media, .viewfinder, .hero__art', 'mo-wipe'],
    ['.fx-foot__grid > *, .fx-foot__copy, .legal__card, .fmtc', 'mo-slide']
  ];
  variants.forEach(function (pair) {
    all(pair[0]).forEach(function (el) {
      if (el.closest('.fx-greet')) return;
      if (el.parentElement && el.parentElement.closest('[data-ix]')) return; // lo maneja interact.js
      el.classList.add('reveal');
      if (!/\bmo-(wipe|tilt|skew|slide|blur)\b/.test(el.className)) el.classList.add(pair[1]);
    });
  });

  // Escalonado: dentro de cada grupo, de izquierda a derecha.
  var groups = new Map();
  all('.reveal').forEach(function (el) {
    var p = el.parentElement;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(el);
  });
  groups.forEach(function (list) {
    list.forEach(function (el, i) { el.style.transitionDelay = Math.min(i, 6) * 90 + 'ms'; el.style.setProperty('--i', i); });
  });

  // 2. Brillo que cruza las tarjetas y recuadros de texto, cada uno a su tiempo.
  var n = 0;
  all('.card, .svc, .value, .step, .faq details, .sv-inc__item, .sv-more__card, .split__card, .fx-benefits__item, .map, .sv-ideal, .legal__card').forEach(function (el) {
    if (el.parentElement && el.parentElement.closest('[data-ix]')) return;
    var s = document.createElement('i');
    s.className = 'mo-sheen';
    s.setAttribute('aria-hidden', 'true');
    s.style.animationDelay = (n++ % 7) * 1.1 + 's';
    el.appendChild(s);
  });

  // 3. Secciones: fondo con luz que se desplaza y separación en curva con la de abajo.
  var parts = all('main > section, main > .section, body > .fx-benefits, body > footer');
  function nextInFlow(el) {
    var next = el.nextElementSibling;
    if (!next && el.parentElement && el.parentElement.tagName === 'MAIN') next = el.parentElement.nextElementSibling;
    return next;
  }
  parts.forEach(function (el, i) {
    el.classList.add('mo-part');
    el.style.zIndex = String(2 + parts.length - i);
    if (!el.querySelector(':scope > .mo-glow')) {
      var g = document.createElement('div');
      g.className = 'mo-glow';
      g.setAttribute('aria-hidden', 'true');
      g.style.animationDelay = -(i * 7) + 's';
      el.insertBefore(g, el.firstChild);
    }
  });

  var WAVES = [
    'M0 72 C 220 74 330 12 600 18 S 980 96 1190 74 S 1390 30 1440 34',
    'M0 26 C 190 18 360 96 560 90 S 870 4 1060 14 S 1320 84 1440 80',
    'M0 60 C 260 96 420 20 720 30 S 1100 90 1260 60 S 1410 40 1440 44'
  ];
  var pairs = [];
  parts.forEach(function (a, i) {
    var b = parts[i + 1];
    if (!b || nextInFlow(a) !== b) return;
    var d = WAVES[pairs.length % WAVES.length];
    var fill = d + ' V0 H0 Z';
    var mask = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 100" preserveAspectRatio="none"><path d="' + fill + '"/></svg>') + '")';
    a.classList.add('wv');
    a.style.setProperty('--wv-mask', mask);
    b.classList.add('wv-under');
    var line = document.createElement('div');
    line.className = 'wv-line';
    line.setAttribute('aria-hidden', 'true');
    line.innerHTML = '<svg viewBox="0 0 1440 100" preserveAspectRatio="none" focusable="false">' +
      '<path class="wv-line__glow" d="' + d + '" pathLength="1"/>' +
      '<path class="wv-line__core" d="' + d + '" pathLength="1"/>' +
      '<path class="wv-line__spark" d="' + d + '" pathLength="1" style="animation-delay:' + (-(pairs.length * 1.7)) + 's"/></svg>';
    b.parentElement.insertBefore(line, b);
    pairs.push({ a: a, b: b });
  });

  // Espacio para la curva: la sección de abajo sube y gana ese espacio arriba; la de arriba deja aire abajo.
  function waveHeight() { return parseFloat(getComputedStyle(root).getPropertyValue('--wv-h')) || 70; }
  // La línea se dibuja con trazos medidos en «largo de la curva» (pathLength=1), pero el grosor no se estira
  // (non-scaling-stroke) y el navegador mide esos trazos en la pantalla: en pantallas de más de 1440 px la línea
  // quedaba cortada. --wv-k es cuánto más larga es la curva en pantalla; los trazos se multiplican por eso.
  function fitDash() {
    all('.wv-line svg').forEach(function (svg) {
      var path = svg.querySelector('path'), r = svg.getBoundingClientRect();
      if (!path || !r.width || !path.getTotalLength) return;
      var sx = r.width / 1440, sy = r.height / 100, len = path.getTotalLength(), screen = 0, prev = null;
      for (var i = 0; i <= 80; i++) {
        var pt = path.getPointAtLength(len * i / 80), q = [pt.x * sx, pt.y * sy];
        if (prev) screen += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
        prev = q;
      }
      svg.style.setProperty('--wv-k', Math.max(1, screen / len * 1.04).toFixed(3));
    });
  }
  function fitWaves() {
    fitDash();
    var h = waveHeight();
    pairs.forEach(function (p) {
      if (p.b.dataset.padTop === undefined) p.b.dataset.padTop = parseFloat(getComputedStyle(p.b).paddingTop) || 0;
      if (p.a.dataset.padBottom === undefined) p.a.dataset.padBottom = parseFloat(getComputedStyle(p.a).paddingBottom) || 0;
      p.b.style.paddingTop = (+p.b.dataset.padTop + h) + 'px';
      p.a.style.paddingBottom = Math.max(+p.a.dataset.padBottom, h + 24) + 'px';
    });
  }
  fitWaves();
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      pairs.forEach(function (p) { p.b.style.paddingTop = ''; p.a.style.paddingBottom = ''; delete p.b.dataset.padTop; delete p.a.dataset.padBottom; });
      fitWaves();
    }, 150);
  });

  // 4. Entrada al verse en pantalla.
  var watched = all('.reveal, .wv-line svg, .head');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-in');
        if (el.tagName.toLowerCase() === 'svg') el.parentElement.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    // Los que entran con barrido empiezan casi recortados: con ellos basta que asomen.
    var ioWipe = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        ioWipe.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    // Los bloques más altos que la pantalla (p. ej. la política de privacidad) nunca llegan a verse en un 12 %:
    // también entran apenas asoman.
    watched.forEach(function (el) {
      var tall = el.getBoundingClientRect().height > window.innerHeight * 0.6;
      (el.classList.contains('mo-wipe') || tall ? ioWipe : io).observe(el);
    });
  } else {
    watched.forEach(function (el) { el.classList.add('is-in'); });
    all('.wv-line').forEach(function (el) { el.classList.add('is-in'); });
  }

  // 5. Carrusel de formatos: el mismo video en 16:9, 9:16, 1:1 y 4:5. Avanza solo; el siguiente asoma por la
  //    derecha y el que ya se vio queda a la izquierda marcado como visto.
  all('[data-fmtc]').forEach(function (box) {
    var viewport = box.querySelector('.fmtc__viewport');
    var track = box.querySelector('.fmtc__track');
    var originals = all('.fmtc__slide', track);
    var count = originals.length;
    originals.forEach(function (slide, i) { slide.dataset.k = i; });
    // Dos vueltas para que siempre haya formatos a los dos lados.
    originals.forEach(function (slide) { var c = slide.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
    var idx = 2; // dos ya vistos a la izquierda
    // Empieza en el 16:9: rota hasta que el activo sea el primero de la lista.
    for (var r = 0; r < 2; r++) track.insertBefore(track.lastElementChild, track.firstElementChild);

    var dots = box.querySelector('.fmtc__dots');
    var bar = box.querySelector('.fmtc__progress i');
    originals.forEach(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Formato ' + slide.dataset.ratio);
      b.textContent = slide.dataset.ratio;
      b.addEventListener('click', function () { goTo(i); });
      dots.appendChild(b);
    });

    var DURATION = 4200;
    var timer = null;
    var paused = false;
    var busy = false;

    function slides() { return all('.fmtc__slide', track); }
    function place(animate) {
      var list = slides();
      var active = list[idx];
      var x = viewport.clientWidth / 2 - (active.offsetLeft + active.offsetWidth / 2);
      track.style.transition = animate ? 'transform .95s cubic-bezier(.7,0,.25,1)' : 'none';
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
      list.forEach(function (s, i) {
        s.classList.toggle('is-active', i === idx);
        s.classList.toggle('is-seen', i < idx);
        s.classList.toggle('is-next', i === idx + 1);
        var v = s.querySelector('video');
        var near = i >= idx - 1 && i <= idx + 1;
        if (!v) return;
        if (near && !reduce) {
          if (v.preload !== 'auto') v.preload = 'auto';
          if (v.paused) {
            var t = (performance.now() / 1000) % (v.duration || 12);
            try { if (v.readyState > 0) v.currentTime = t; } catch (e) {}
            var pr = v.play();
            if (pr && pr.catch) pr.catch(function () {});
          }
        } else if (!v.paused) v.pause();
      });
      var k = +list[idx].dataset.k;
      all('button', dots).forEach(function (b, i) { b.setAttribute('aria-selected', String(i === k)); b.classList.toggle('is-on', i === k); });
      if (bar && !reduce) { bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = 'width ' + DURATION + 'ms linear'; bar.style.width = paused ? '0' : '100%'; }
    }
    function settle() {
      // Rota la lista para que no se acaben los formatos de ningún lado.
      while (idx > 2) { track.appendChild(track.firstElementChild); idx--; }
      while (idx < 2) { track.insertBefore(track.lastElementChild, track.firstElementChild); idx++; }
      place(false);
      busy = false;
    }
    function step(dir) {
      if (busy) return;
      busy = true;
      idx += dir;
      place(true);
      setTimeout(settle, 980);
      schedule();
    }
    function goTo(k) {
      var list = slides();
      var current = +list[idx].dataset.k;
      var diff = (k - current + count) % count;
      if (diff === 0) return;
      if (diff > count / 2) diff -= count;
      step(diff > 0 ? 1 : -1);
      if (Math.abs(diff) > 1) setTimeout(function () { goTo(k); }, 1000);
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused && !reduce) timer = setTimeout(function () { step(1); }, DURATION);
    }
    all('.fmtc__btn', box).forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.dir); }); });
    box.addEventListener('mouseenter', function () { paused = true; clearTimeout(timer); if (bar) { bar.style.transition = 'none'; bar.style.width = '0'; } });
    box.addEventListener('mouseleave', function () { paused = false; place(false); schedule(); });
    box.addEventListener('focusin', function () { paused = true; clearTimeout(timer); });
    box.addEventListener('focusout', function () { paused = false; schedule(); });
    // Solo corre cuando el carrusel está en pantalla.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { paused = false; place(false); schedule(); }
          else { paused = true; clearTimeout(timer); all('video', track).forEach(function (v) { v.pause(); }); }
        });
      }, { threshold: 0.2 }).observe(box);
    }
    window.addEventListener('resize', function () { place(false); });
    place(false);
    schedule();
  });
})();
