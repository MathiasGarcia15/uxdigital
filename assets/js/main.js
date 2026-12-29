/* Cabecera, menú, portada, formularios a WhatsApp y saludo (2026-12-23). */
(function () {
  'use strict';
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Cabecera al hacer scroll
  var header = document.getElementById('header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menú móvil
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function closeMenu() {
    if (!burger) return;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
    nav.classList.remove('is-open');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      nav.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  // Animación de entrada
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        // Basta un 12 % visible; los bloques más altos que la pantalla entran apenas asoman.
        var tall = entry.boundingClientRect.height > window.innerHeight * 0.6;
        if (entry.isIntersecting && (tall || entry.intersectionRatio >= 0.12)) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { threshold: [0, 0.12], rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Portada: las fotos se van cambiando solas (y con los puntos)
  var slides = document.querySelectorAll('[data-slides] img');
  var dots = document.querySelectorAll('[data-dots] button');
  if (slides.length > 1) {
    var cur = 0, timer = null;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (im, k) { im.classList.toggle('is-on', k === cur); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === cur); d.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    };
    var play = function () { clearTimeout(timer); if (!still && !document.hidden) timer = setTimeout(function () { show(cur + 1); play(); }, 5500); };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); play(); }); });
    document.addEventListener('visibilitychange', play);
    play();
  }

  // Desde una página de servicio (/?servicio=Nombre#contacto) queda elegido ese servicio
  try {
    var pre = new URLSearchParams(location.search).get('servicio');
    var selPre = document.querySelector('#form select[name="servicio"]');
    if (pre && selPre && Array.prototype.some.call(selPre.options, function (o) { return o.text === pre; })) selPre.value = pre;
  } catch (e) {}

  // Formularios (contacto y postulación): arman el mensaje y abren WhatsApp. La cotización también se guarda en el CRM.
  var labels = { nombre: 'Nombre', empresa: 'Empresa', telefono: 'Teléfono', correo: 'Correo', ciudad: 'Ciudad o distrito', puesto: 'Puesto', servicio: 'Servicio', mensaje: 'Detalle' };
  document.querySelectorAll('form[data-wa]').forEach(function (form) {
    var error = form.querySelector('.form__error');
    form.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      form.querySelectorAll('[required]').forEach(function (f) {
        var empty = f.type === 'checkbox' ? !f.checked : !f.value.trim();
        f.classList.toggle('is-invalid', empty);
        if (empty) bad.push(f);
      });
      var tel = form.elements.telefono;
      if (tel && tel.value.trim() && !/^[+\d\s()-]{6,20}$/.test(tel.value.trim())) { tel.classList.add('is-invalid'); bad.push(tel); }
      var mail = form.elements.correo;
      if (mail && mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { mail.classList.add('is-invalid'); bad.push(mail); }
      if (bad.length) {
        error.textContent = form.elements.acepto && !form.elements.acepto.checked && bad.length === 1
          ? 'Para continuar, acepta la Política de Privacidad.'
          : 'Revisa los campos marcados en rojo.';
        bad[0].focus();
        return;
      }
      error.textContent = '';
      var lines = [form.getAttribute('data-intro'), ''];
      Object.keys(labels).forEach(function (k) {
        var f = form.elements[k];
        if (f && f.value && f.value.trim()) lines.push(labels[k] + ': ' + f.value.trim());
      });
      // Campos agregados desde el panel de webs (data-label).
      form.querySelectorAll('[data-label]').forEach(function (f) {
        var v = f.type === 'checkbox' ? (f.checked ? 'Sí' : '') : (f.value || '').trim();
        if (v) lines.push(f.getAttribute('data-label') + ': ' + v);
      });
      if (form.hasAttribute('data-cv')) lines.push('', 'Adjunto mi CV en este chat.');
      // También queda en el CRM de Pluxore (2026-12-29): se envía sin esperar y WhatsApp se abre igual.
      try {
        var crmApi = String(window.PLUXORE_API || 'https://api.pluxore.pe/api').replace(/\/$/, '');
        var val = function (k) { var f = form.elements[k]; return f && f.value ? String(f.value).trim() : ''; };
        var crm = { name: val('nombre'), phone: val('telefono'), email: val('correo'), service: val('servicio') || 'Cotización', message: lines.slice(2).join('\n'), website: '' };
        ['name', 'phone', 'email'].forEach(function (k) { if (!crm[k]) delete crm[k]; });
        fetch(crmApi + '/landing/contactos', { method: 'POST', keepalive: true, body: JSON.stringify(crm), headers: { Accept: 'application/json', 'Content-Type': 'application/json' } }).catch(function () {});
      } catch (err) { /* sin CRM sigue WhatsApp */ }
      window.open('https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  });
})();

// Saludo de WhatsApp: aparece a los 4 segundos, una vez por visita, y se puede cerrar
(function () {
  var box = document.getElementById('fx-greet');
  if (!box) return;
  try { if (sessionStorage.getItem('fx-greet-off')) return; } catch (e) {}
  function close() { box.hidden = true; try { sessionStorage.setItem('fx-greet-off', '1'); } catch (e) {} }
  box.querySelector('.fx-greet__close').addEventListener('click', close);
  box.querySelector('.fx-greet__btn').addEventListener('click', close);
  setTimeout(function () { box.hidden = false; }, 4000);
})();
