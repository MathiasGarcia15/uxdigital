/*
 * «Trabaja con nosotros» (2026-12-23): el mismo formulario que «Forma parte de nuestro equipo» de pluxore.pe.
 * La postulación y el CV se guardan en el CRM de Pluxore (api.pluxore.pe › /landing/postulaciones); el CRM sabe de qué
 * web llegó por el dominio. Igual en MORE BTL, Tompi, UXDigital, Perú Técnicos y Studio Lima 4K.
 * Para probar con otra API: <script>window.PLUXORE_API = 'http://localhost:8010/api'</script> antes de este archivo.
 */
(function () {
  'use strict';
  var API = String(window.PLUXORE_API || 'https://api.pluxore.pe/api').replace(/\/$/, '');
  var MAX_CV = 5 * 1024 * 1024;
  var OK = '¡Gracias! Recibimos tu postulación. Si tu perfil encaja, te contactaremos por celular o correo.';
  var FAILED = 'No se pudo enviar. Revisa tu conexión e inténtalo otra vez.';

  document.querySelectorAll('form[data-job]').forEach(function (form) {
    var error = form.querySelector('.form__error');
    var done = form.querySelector('.form__ok');
    var button = form.querySelector('button[type="submit"]');
    var label = button ? button.innerHTML : '';

    function mark(field, text) {
      if (!field) return;
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
      if (text) error.textContent = text;
    }

    form.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); });
    form.addEventListener('change', function (e) { e.target.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      error.textContent = '';
      if (done) done.hidden = true;
      var bad = [];
      form.querySelectorAll('[required]').forEach(function (f) {
        var empty = f.type === 'checkbox' ? !f.checked : !f.value.trim();
        if (empty) { mark(f); bad.push(f); }
      });
      var el = form.elements;
      if (el.email && el.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim())) { mark(el.email); bad.push(el.email); }
      if (el.phone && el.phone.value.trim() && !/^[+\d\s()-]{6,20}$/.test(el.phone.value.trim())) { mark(el.phone); bad.push(el.phone); }
      var file = el.cv && el.cv.files && el.cv.files[0];
      if (file && file.size > MAX_CV) { mark(el.cv); bad.push(el.cv); error.textContent = 'El CV pesa más de 5 MB.'; }
      else if (file && !/\.(pdf|docx?)$/i.test(file.name)) { mark(el.cv); bad.push(el.cv); error.textContent = 'El CV debe ser PDF o Word.'; }
      if (bad.length) {
        if (!error.textContent) {
          error.textContent = el.acepto && !el.acepto.checked && bad.length === 1 ? 'Para continuar, acepta la Política de Privacidad.' : 'Revisa los campos marcados en rojo.';
        }
        bad[0].focus();
        return;
      }

      var body = new FormData();
      ['name', 'document', 'city', 'email', 'phone', 'position', 'modality'].forEach(function (k) {
        if (el[k] && el[k].value.trim()) body.append(k, el[k].value.trim());
      });
      var extra = [];
      // Campos agregados desde el panel de webs (data-label): van juntos en «message».
      form.querySelectorAll('[data-label]').forEach(function (f) {
        var v = f.type === 'checkbox' ? (f.checked ? 'Sí' : '') : (f.value || '').trim();
        if (v) extra.push(f.getAttribute('data-label') + ': ' + v);
      });
      if (extra.length) body.append('message', extra.join('\n').slice(0, 3000));
      if (file) body.append('cv', file);
      body.append('website', el.website ? el.website.value : '');

      form.classList.add('is-sending');
      if (button) { button.disabled = true; button.textContent = 'Enviando...'; }
      fetch(API + '/landing/postulaciones', { method: 'POST', body: body, headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            if (done) { done.textContent = OK; done.hidden = false; done.focus && done.focus(); }
            return;
          }
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (res.status === 422 && data.errors) {
              var first = null;
              Object.keys(data.errors).forEach(function (k) { if (el[k]) { mark(el[k]); first = first || el[k]; } });
              error.textContent = (data.errors[Object.keys(data.errors)[0]] || [])[0] || data.message || FAILED;
              if (first) first.focus();
            } else {
              error.textContent = res.status === 429 ? 'Enviaste varias postulaciones seguidas. Espera un minuto e inténtalo otra vez.' : FAILED;
            }
          });
        })
        .catch(function () { error.textContent = FAILED; })
        .then(function () {
          form.classList.remove('is-sending');
          if (button) { button.disabled = false; button.innerHTML = label; }
        });
    });
  });
})();
