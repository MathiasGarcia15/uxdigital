/*
 * Libro de Reclamaciones (2026-12-28): la hoja se guarda en el CRM de Pluxore (api.pluxore.pe › /landing/contactos con
 * kind=reclamo, la misma ruta pública de los contactos). El CRM le pone el número correlativo y manda la copia al correo.
 * Igual en las webs de MORE BTL, Tompi, UXDigital, Perú Técnicos, Studio Lima 4K y Pluxore.
 * Para probar con otra API: <script>window.PLUXORE_API = 'http://localhost:8010/api'</script> antes de este archivo.
 */
(function () {
  'use strict';
  var API = String(window.PLUXORE_API || 'https://api.pluxore.pe/api').replace(/\/$/, '');
  var FAILED = 'No se pudo enviar. Revisa tu conexión e inténtalo otra vez.';
  var form = document.querySelector('form[data-claim]');
  if (!form) return;

  var el = form.elements;
  var error = form.querySelector('.form__error');
  var button = form.querySelector('button[type="submit"]');
  var label = button ? button.innerHTML : '';
  var done = document.querySelector('.lr-done');
  var guardian = form.querySelector('.lr-guardian');
  var today = new Date();
  document.querySelectorAll('[data-lr-today]').forEach(function (n) {
    n.textContent = today.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  });

  function clear(f) { f.classList.remove('is-invalid'); f.removeAttribute('aria-invalid'); var g = f.closest('.lr-seg'); if (g) g.classList.remove('is-invalid'); }
  function mark(f) { if (!f) return; var g = f.closest && f.closest('.lr-seg'); (g || f).classList.add('is-invalid'); f.setAttribute('aria-invalid', 'true'); }
  function syncGuardian() {
    var on = el.minor.checked;
    guardian.hidden = !on;
    el.guardian.required = on;
    if (!on) { el.guardian.value = ''; clear(el.guardian); }
  }
  el.minor.addEventListener('change', syncGuardian);
  syncGuardian();
  form.querySelectorAll('textarea[maxlength]').forEach(function (t) {
    var c = document.createElement('small');
    c.className = 'lr-count';
    t.parentNode.insertBefore(c, t.nextSibling);
    var show = function () { c.textContent = t.value.length + ' / ' + t.maxLength; };
    t.addEventListener('input', show);
    show();
  });
  form.addEventListener('input', function (e) { clear(e.target); });
  form.addEventListener('change', function (e) { clear(e.target); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.textContent = '';
    var bad = [];
    form.querySelectorAll('[required]').forEach(function (f) {
      if (f.type === 'radio') {
        if (!form.querySelector('input[name="' + f.name + '"]:checked') && bad.indexOf(f) < 0) { mark(f); bad.push(f); }
        return;
      }
      var empty = f.type === 'checkbox' ? !f.checked : !f.value.trim();
      if (empty) { mark(f); bad.push(f); }
    });
    var email = el.email.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { mark(el.email); bad.push(el.email); }
    if (el.phone.value.trim() && !/^[+\d\s()-]{6,20}$/.test(el.phone.value.trim())) { mark(el.phone); bad.push(el.phone); }
    var amount = el.amount.value.trim().replace(',', '.');
    if (amount && !/^\d{1,8}(\.\d{1,2})?$/.test(amount)) { mark(el.amount); bad.push(el.amount); }
    if (bad.length) {
      error.textContent = el.acepto && !el.acepto.checked && bad.length === 1 ? 'Para continuar, acepta la Política de Privacidad.' : 'Revisa los campos marcados en rojo.';
      bad[0].focus();
      return;
    }

    var body = { kind: 'reclamo', website: el.website ? el.website.value : '' };
    ['name', 'document_type', 'document', 'address', 'phone', 'email', 'guardian', 'good', 'detail', 'petition'].forEach(function (k) {
      if (el[k] && el[k].value.trim()) body[k] = el[k].value.trim();
    });
    body.minor = el.minor.checked;
    body.good_type = form.querySelector('input[name="good_type"]:checked').value;
    body.claim_type = form.querySelector('input[name="claim_type"]:checked').value;
    if (amount) body.amount = amount;

    form.classList.add('is-sending');
    if (button) { button.disabled = true; button.textContent = 'Enviando...'; }
    fetch(API + '/landing/contactos', { method: 'POST', body: JSON.stringify(body), headers: { Accept: 'application/json', 'Content-Type': 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (res.ok && data.code) { show(data, body); return; }
          if (res.status === 422 && data.errors) {
            var first = null;
            Object.keys(data.errors).forEach(function (k) { var f = el[k] && (el[k].length && !el[k].tagName ? el[k][0] : el[k]); if (f) { mark(f); first = first || f; } });
            error.textContent = (data.errors[Object.keys(data.errors)[0]] || [])[0] || data.message || FAILED;
            if (first) first.focus();
            return;
          }
          error.textContent = res.status === 429 ? 'Enviaste varios formularios seguidos. Espera un minuto e inténtalo otra vez.' : FAILED;
        });
      })
      .catch(function () { error.textContent = FAILED; })
      .then(function () {
        form.classList.remove('is-sending');
        if (button) { button.disabled = false; button.innerHTML = label; }
      });
  });

  function show(data, body) {
    form.hidden = true;
    var kind = body.claim_type === 'queja' ? 'queja' : 'reclamo';
    done.innerHTML = '';
    var h = document.createElement('h2');
    h.textContent = 'Recibimos tu ' + kind;
    var dl = document.createElement('dl');
    [['N.° de hoja', data.code], ['Fecha', data.date], ['Nombre', body.name], ['Correo', body.email]].forEach(function (row) {
      var dt = document.createElement('dt'); dt.textContent = row[0];
      var dd = document.createElement('dd'); dd.textContent = row[1] || '';
      dl.appendChild(dt); dl.appendChild(dd);
    });
    var p = document.createElement('p');
    p.textContent = (data.sent ? 'Te enviamos una copia de la hoja a ' + body.email + '. ' : 'Guarda el número de tu hoja. ') +
      'Te responderemos en un plazo máximo de 15 días hábiles.';
    var actions = document.createElement('div');
    actions.className = 'lr-actions';
    var print = document.createElement('button');
    print.type = 'button'; print.className = 'btn btn--sm'; print.textContent = 'Imprimir o guardar en PDF';
    print.addEventListener('click', function () { window.print(); });
    actions.appendChild(print);
    done.appendChild(h); done.appendChild(dl); done.appendChild(p); done.appendChild(actions);
    done.hidden = false;
    done.focus();
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
})();
