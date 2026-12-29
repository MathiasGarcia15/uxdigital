/* Interacción de los bloques (2026-12-22), la de Studio Lima 4K y Perú Técnicos adaptada a MORE BTL, Tompi y UXDigital
   (2026-12-23: el carrusel también toma testimonios y fotos; la cinta, logos y sectores). Va antes de motion.js.
   Ningún grupo de recuadros queda quieto; cada uno se mueve solo y responde al mouse, al toque y al teclado:
   - servicios y «Otros servicios»: carrusel 3D con las tarjetas de los lados inclinadas (idea de orangebtl.com);
   - «Qué incluye»: paneles que se expanden uno a uno (acordeón horizontal);
   - «Por qué»: mazo de tarjetas que se van pasando;
   - valores (Perú Técnicos): tarjetas que giran y muestran el detalle atrás;
   - pasos: línea de tiempo que avanza sola y resalta el paso activo;
   - beneficios: cinta que corre de izquierda a derecha;
   - tarjetas y recuadros: luz que sigue al mouse y, en las principales, inclinación 3D.
   Todo lo automático se detiene con el mouse encima, fuera de pantalla o con «reducir movimiento». */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function make(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // El bloque entra como uno solo; sus piezas dejan de tener entrada propia (la maneja la interacción).
  function claim(box, kind) {
    box.setAttribute('data-ix', kind);
    box.classList.add('reveal', 'mo-blur');
    all('.reveal', box).forEach(function (e) { e.classList.remove('reveal'); });
  }

  // Avanza solo mientras se ve, la pestaña está activa y nadie lo está usando.
  function autoplay(box, ms, tick) {
    var timer = null, busy = false, seen = false;
    function run() {
      clearTimeout(timer);
      if (!reduce && seen && !busy && !document.hidden) timer = setTimeout(function () { tick(); run(); }, ms);
    }
    function hold() { busy = true; run(); }
    function free() { busy = false; run(); }
    box.addEventListener('mouseenter', hold);
    box.addEventListener('mouseleave', free);
    box.addEventListener('focusin', hold);
    box.addEventListener('focusout', free);
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { seen = en[0].isIntersecting; run(); }, { threshold: 0.25 }).observe(box);
    } else { seen = true; run(); }
    return { restart: run };
  }

  // Deslizar con el dedo o arrastrar con el mouse.
  function swipe(target, onNext, onPrev) {
    var x0 = null, y0 = 0, moved = false;
    target.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      x0 = e.clientX; y0 = e.clientY; moved = false;
    });
    target.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 10) moved = true; });
    target.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? onNext : onPrev)();
    });
    target.addEventListener('pointercancel', function () { x0 = null; });
    target.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    target.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  // Luz que sigue al mouse y, si se pide, inclinación 3D.
  function pointerFx(host, tilt) {
    if (!fine) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var glow = make('span', 'ixg');
    glow.setAttribute('aria-hidden', 'true');
    host.appendChild(glow);
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      host.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      host.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      host.classList.add('is-lit');
      if (tilt && !reduce) {
        host.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
        host.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
      }
    });
    host.addEventListener('pointerleave', function () {
      host.classList.remove('is-lit');
      host.style.setProperty('--rx', '0deg');
      host.style.setProperty('--ry', '0deg');
    });
  }

  function arrow(dir, label) {
    var b = make('button', 'ix-btn', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    return b;
  }

  // 1. Carrusel 3D de servicios: la del centro se lee completa con su foto; las de los lados asoman inclinadas.
  function coverflow(box) {
    var items = all(':scope > a, :scope > article', box);
    if (items.length < 3) return;
    claim(box, 'flow');
    box.classList.add('ixf');
    var stage = make('div', 'ixf__stage');
    items.forEach(function (a) {
      a.classList.add('ixf__item');
      var img = a.querySelector(':scope > img');
      var media = make('span', 'ixf__media');
      if (img) { media.appendChild(img); }
      else {
        var m = null;
        if (m) {
          var pic = new Image();
          pic.src = '/assets/img/servicios/' + m[1] + '-sm.webp';
          pic.alt = ''; pic.width = 640; pic.height = 480; pic.loading = 'lazy'; pic.decoding = 'async';
          media.appendChild(pic);
        }
      }
      var body = a.querySelector(':scope > .sv-more__body');
      if (!body) {
        body = make('span', 'ixf__body');
        Array.prototype.slice.call(a.children).forEach(function (c) { body.appendChild(c); });
      } else body.classList.add('ixf__body');
      a.appendChild(body);
      if (media.firstChild) a.appendChild(media);
      stage.appendChild(a);
      pointerFx(a, true);
    });
    box.appendChild(stage);

    var bar = make('div', 'ixf__bar');
    var prev = arrow(-1, 'Anterior');
    var next = arrow(1, 'Siguiente');
    var dots = make('div', 'ixf__dots');
    items.forEach(function (a, i) {
      var b = make('button');
      b.type = 'button';
      var t = a.querySelector('h3, b');
      b.setAttribute('aria-label', 'Ver ' + (t ? t.textContent.trim() : (i + 1)));
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    bar.appendChild(prev); bar.appendChild(dots); bar.appendChild(next);
    box.appendChild(bar);

    var n = items.length, idx = 0;
    function render() {
      items.forEach(function (a, i) {
        var d = i - idx;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        var ad = Math.abs(d);
        a.style.setProperty('--d', d);
        a.style.setProperty('--ad', Math.min(ad, 2));
        a.style.zIndex = String(20 - ad);
        a.classList.toggle('is-on', d === 0);
        a.classList.toggle('is-side', ad === 1);
        a.classList.toggle('is-far', ad > 1);
        a.tabIndex = d === 0 ? 0 : -1;
        a.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      });
      all('button', dots).forEach(function (b, i) { b.classList.toggle('is-on', i === idx); b.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
    }
    function go(i) { idx = (i + n) % n; render(); ap.restart(); }
    prev.addEventListener('click', function () { go(idx - 1); });
    next.addEventListener('click', function () { go(idx + 1); });
    // Tocar una tarjeta de costado la trae al centro (no abre el enlace).
    items.forEach(function (a, i) { a.addEventListener('click', function (e) { if (i !== idx) { e.preventDefault(); go(i); } }); });
    // Arrastrar con el mouse o el dedo (2026-12-29): las tarjetas siguen al puntero y, al soltar, queda al centro la
    // más cercana (un arrastre corto también pasa a la siguiente).
    var drag = null, dragged = false;
    function place(shift) {
      items.forEach(function (a, i) {
        var d = i - idx - shift;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        var ad = Math.abs(d);
        a.style.setProperty('--d', d.toFixed(3));
        a.style.setProperty('--ad', Math.min(ad, 2).toFixed(3));
        a.style.zIndex = String(20 - Math.round(ad));
        a.classList.toggle('is-far', ad > 1.5);
      });
    }
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, w: Math.max(items[idx].offsetWidth * 0.86, 200), on: false, id: e.pointerId };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        drag.on = true;
        box.classList.add('is-drag');
        try { stage.setPointerCapture(drag.id); } catch (err) { /* sin captura */ }
      }
      e.preventDefault();
      place(-dx / drag.w);
    });
    function release(e) {
      if (!drag) return;
      var on = drag.on, dx = e ? e.clientX - drag.x : 0, w = drag.w;
      drag = null;
      box.classList.remove('is-drag');
      if (!on) return;
      dragged = true;
      var steps = Math.round(-dx / w);
      if (steps === 0 && Math.abs(dx) > 45) steps = dx < 0 ? 1 : -1;
      go(idx + steps);
    }
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', function () { release(null); });
    stage.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
    });
    var ap = autoplay(box, 4600, function () { idx = (idx + 1) % n; render(); });
    render();
  }

  // 2. «Qué incluye»: paneles que se expanden; el activo muestra el detalle y una barra de tiempo.
  function panels(box) {
    var items = all(':scope > .sv-inc__item', box);
    if (items.length < 3) return;
    claim(box, 'panels');
    box.classList.add('ixp');
    var idx = 0;
    items.forEach(function (it, i) {
      it.classList.add('ixp__item');
      it.tabIndex = 0;
      it.setAttribute('role', 'button');
      var h = it.querySelector('h3'), p = it.querySelector('p');
      var txt = make('div', 'ixp__txt');
      if (h) txt.appendChild(h);
      if (p) txt.appendChild(p);
      it.appendChild(txt);
      var num = make('span', 'ixp__n', pad(i + 1));
      num.setAttribute('aria-hidden', 'true');
      it.appendChild(num);
      var lab = make('span', 'ixp__label');
      lab.textContent = h ? h.textContent : '';
      lab.setAttribute('aria-hidden', 'true');
      it.appendChild(lab);
      var b = make('span', 'ixp__bar');
      b.setAttribute('aria-hidden', 'true');
      it.appendChild(b);
      if (fine) it.addEventListener('mouseenter', function () { set(i); });
      it.addEventListener('click', function () { set(i); });
      it.addEventListener('focus', function () { set(i); });
      it.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      });
      pointerFx(it, false);
    });
    function set(i) {
      idx = i;
      items.forEach(function (it, k) { it.classList.toggle('is-on', k === i); it.setAttribute('aria-expanded', String(k === i)); });
    }
    autoplay(box, 3600, function () { set((idx + 1) % items.length); });
    set(0);
  }

  // 3. «Por qué»: mazo de tarjetas. La de arriba sale hacia la derecha y vuelve al fondo del mazo.
  function deck(list) {
    var cards = all(':scope > li', list);
    if (cards.length < 2) return;
    var shell = make('div', 'ixd');
    list.parentNode.insertBefore(shell, list);
    shell.appendChild(list);
    claim(shell, 'deck');
    list.classList.add('ixd__list');
    var bar = make('div', 'ixd__bar');
    var prev = arrow(-1, 'Anterior');
    var next = arrow(1, 'Siguiente');
    var count = make('span', 'ixd__count');
    count.setAttribute('aria-live', 'polite');
    bar.appendChild(prev); bar.appendChild(count); bar.appendChild(next);
    shell.appendChild(bar);
    var n = cards.length, top = 0, busy = false;
    function render() {
      cards.forEach(function (c, i) {
        var k = (i - top + n) % n;
        c.style.setProperty('--k', Math.min(k, 3));
        c.style.zIndex = String(n - k);
        c.classList.toggle('is-top', k === 0);
        c.setAttribute('aria-hidden', k === 0 ? 'false' : 'true');
      });
      count.textContent = pad(top + 1) + ' / ' + pad(n);
    }
    function forward() {
      if (busy) return;
      busy = true;
      var c = cards[top];
      c.classList.add('is-out');
      setTimeout(function () { top = (top + 1) % n; c.classList.remove('is-out'); render(); busy = false; }, 460);
    }
    function back() { if (!busy) { top = (top - 1 + n) % n; render(); } }
    next.addEventListener('click', function () { forward(); ap.restart(); });
    prev.addEventListener('click', function () { back(); ap.restart(); });
    cards.forEach(function (c) {
      c.addEventListener('click', function () { if (c.classList.contains('is-top')) { forward(); ap.restart(); } });
      pointerFx(c, true);
    });
    swipe(list, forward, back);
    var ap = autoplay(shell, 3800, forward);
    render();
  }

  // 4. Valores: giran y muestran el detalle atrás (al pasar el mouse, al tocar o uno por uno solos).
  function flips(box) {
    var cards = all(':scope > .value', box);
    if (cards.length < 2) return;
    claim(box, 'flip');
    box.classList.add('ixc');
    cards.forEach(function (c) {
      var icon = c.querySelector('.value__icon'), h = c.querySelector('h3'), p = c.querySelector('p');
      var inner = make('div', 'ixc__inner');
      var front = make('div', 'ixc__face ixc__front');
      var backFace = make('div', 'ixc__face ixc__back');
      if (icon) front.appendChild(icon);
      if (h) {
        front.appendChild(h);
        var h2 = h.cloneNode(true);
        h2.setAttribute('aria-hidden', 'true');
        backFace.appendChild(h2);
      }
      front.appendChild(make('span', 'ixc__hint', 'Ver más <span aria-hidden="true">↻</span>'));
      if (p) backFace.appendChild(p);
      inner.appendChild(front); inner.appendChild(backFace);
      c.appendChild(inner);
      c.tabIndex = 0;
      if (fine) {
        c.addEventListener('mouseenter', function () { only(c); });
        c.addEventListener('mouseleave', function () { c.classList.remove('is-flip'); });
      }
      c.addEventListener('click', function () { if (!fine) c.classList.toggle('is-flip'); });
      c.addEventListener('focus', function () { only(c); });
      c.addEventListener('blur', function () { c.classList.remove('is-flip'); });
      pointerFx(c, true);
    });
    function only(c) { cards.forEach(function (o) { o.classList.toggle('is-flip', o === c); }); }
    var k = 0;
    autoplay(box, 2600, function () { only(cards[k % cards.length]); k++; });
  }

  // 5. Pasos: el activo se levanta y la luz de la línea viaja hasta él.
  function timeline(list) {
    var items = all(':scope > .step', list);
    if (items.length < 2) return;
    list.classList.add('ixs');
    var idx = 0;
    function set(i) {
      idx = i;
      items.forEach(function (s, k) { s.classList.toggle('is-on', k === i); s.classList.toggle('is-done', k < i); });
      var s = items[i];
      list.style.setProperty('--ixs-x', (s.offsetLeft + s.offsetWidth / 2) + 'px');
    }
    items.forEach(function (s, i) {
      s.tabIndex = 0;
      if (fine) s.addEventListener('mouseenter', function () { set(i); });
      s.addEventListener('click', function () { set(i); });
      s.addEventListener('focus', function () { set(i); });
    });
    autoplay(list, 2600, function () { set((idx + 1) % items.length); });
    window.addEventListener('resize', function () { set(idx); });
    set(0);
  }

  // 6. Beneficios: cinta continua de izquierda a derecha.
  function ribbon(list) {
    var items = all(':scope > li', list);
    if (items.length < 2 || reduce) return;
    var shell = make('div', 'ixm');
    list.parentNode.insertBefore(shell, list);
    shell.appendChild(list);
    list.classList.add('ixm__track');
    for (var r = 0; r < 3; r++) {
      items.forEach(function (li) {
        var c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.classList.add('ixm__clone');
        list.appendChild(c);
      });
    }
  }

  all('.services, .sv-more__grid, .testis, .gallery').forEach(coverflow);
  all('.sv-inc__grid').forEach(panels);
  all('.sv-why__list').forEach(deck);
  all('.values').forEach(flips);
  all('.steps').forEach(timeline);
  all('.fx-benefits__list, .logos__list, .chips-run').forEach(ribbon);
  // Luz que sigue al mouse en el resto de recuadros.
  all('.faq details, .sv-ideal, .form, .contact__list li, .map, .legal__card, .split__card, .fx-benefits__item, .step').forEach(function (e) { pointerFx(e, false); });
})();
