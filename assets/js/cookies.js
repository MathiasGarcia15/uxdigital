/*
 * Aviso de cookies (2026-12-28), el mismo archivo en todas las webs de marca. Se configura con atributos del <script>:
 *   data-policy   enlace a la sección de cookies de la política de privacidad
 *   data-color    color de los botones   data-on   color del texto sobre ese botón   data-ink   color de los títulos
 * Guarda la elección en localStorage («px-cookies») por 12 meses. Con Google (gtag) usa el modo de consentimiento:
 * la página declara todo «denied» antes de cargar gtag y aquí se actualiza al aceptar. Otros scripts de terceros se
 * pueden dejar como <script type="text/plain" data-cookie-category="analytics|marketing" data-src="..."> y se
 * activan solos cuando la persona acepta esa categoría. «Configurar cookies» (cualquier [data-cookie-settings] o el
 * enlace que se agrega al pie) vuelve a abrir las preferencias.
 */
(function () {
  'use strict'
  var KEY = 'px-cookies'
  var VERSION = 1
  var YEAR = 365 * 24 * 60 * 60 * 1000
  var script = document.currentScript || document.querySelector('script[src*="cookies.js"]')
  var data = (script && script.dataset) || {}
  var policy = data.policy || '#'
  var color = data.color || '#022a71'
  var on = data.on || '#ffffff'
  var ink = data.ink || '#0b1a3a'

  function read() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (!saved || saved.v !== VERSION || !saved.at || Date.now() - new Date(saved.at).getTime() > YEAR) return null
      return saved
    } catch (e) {
      return null
    }
  }

  function apply(choice) {
    if (typeof window.gtag === 'function') {
      var ads = choice.marketing ? 'granted' : 'denied'
      window.gtag('consent', 'update', {
        analytics_storage: choice.analytics ? 'granted' : 'denied',
        ad_storage: ads,
        ad_user_data: ads,
        ad_personalization: ads,
      })
    }
    var blocked = document.querySelectorAll('script[type="text/plain"][data-cookie-category]')
    for (var i = 0; i < blocked.length; i++) {
      var node = blocked[i]
      if (!choice[node.getAttribute('data-cookie-category')]) continue
      var real = document.createElement('script')
      for (var j = 0; j < node.attributes.length; j++) {
        var attr = node.attributes[j]
        if (attr.name === 'type' || attr.name === 'data-src') continue
        real.setAttribute(attr.name, attr.value)
      }
      if (node.getAttribute('data-src')) real.src = node.getAttribute('data-src')
      else real.text = node.text
      node.parentNode.replaceChild(real, node)
    }
    try {
      window.dispatchEvent(new CustomEvent('px-cookies', { detail: choice }))
    } catch (e) {}
  }

  function save(analytics, marketing) {
    var choice = { v: VERSION, necessary: true, analytics: !!analytics, marketing: !!marketing, at: new Date().toISOString() }
    try {
      localStorage.setItem(KEY, JSON.stringify(choice))
    } catch (e) {}
    apply(choice)
    close()
  }

  var css = [
    '.pxc,.pxc *{box-sizing:border-box;text-transform:none;letter-spacing:normal;text-shadow:none}',
    '.pxc h2,.pxc p,.pxc ul,.pxc li{background:none;border-radius:0;box-shadow:none}',
    '.pxc{position:fixed;z-index:2147483000;left:20px;bottom:20px;width:min(420px,calc(100vw - 40px));padding:20px;border-radius:18px;background:#fff;color:#4a5568;font-family:inherit;font-size:14px;line-height:1.5;box-shadow:0 18px 50px rgba(0,0,0,.22),0 0 0 1px rgba(0,0,0,.05);animation:pxc-in .35s ease both}',
    '.pxc h2{display:flex;align-items:center;gap:10px;margin:0 0 6px;color:var(--pxc-ink);font-family:inherit;font-size:16px;font-weight:700;line-height:1.3}',
    '.pxc h2 svg{flex:none;width:26px;height:26px}',
    '.pxc p{margin:0 0 14px;font-size:13px}',
    '.pxc a{color:var(--pxc-color);font-weight:600;text-decoration:underline}',
    '.pxc__actions{display:flex;flex-wrap:wrap;gap:8px}',
    '.pxc button{flex:1 1 auto;width:auto;margin:0;box-shadow:none;min-height:40px;padding:0 14px;border:2px solid var(--pxc-color);border-radius:999px;background:#fff;color:var(--pxc-color);font-family:inherit;font-size:13px;font-weight:700;line-height:1;cursor:pointer;transition:filter .15s,transform .15s}',
    '.pxc button:hover{filter:brightness(.95)}',
    '.pxc button:active{transform:scale(.98)}',
    '.pxc button.pxc--main{background:var(--pxc-color);color:var(--pxc-on)}',
    '.pxc button.pxc--link{flex:0 0 auto;border-color:transparent;background:none;color:var(--pxc-ink);text-decoration:underline}',
    '.pxc button:focus-visible,.pxc input:focus-visible{outline:3px solid var(--pxc-color);outline-offset:2px}',
    '.pxc__list{margin:4px 0 14px;padding:0;list-style:none}',
    '.pxc__list li{display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-top:1px solid #edf0f4}',
    '.pxc__list li:first-child{border-top:0}',
    '.pxc__list strong{display:block;color:var(--pxc-ink);font-size:13.5px}',
    '.pxc__list small{display:block;font-size:12px;line-height:1.4}',
    '.pxc__list label{display:flex;flex:1;gap:12px;align-items:flex-start;cursor:pointer}',
    '.pxc__list label>span:first-child{flex:1;min-width:0}',
    '.pxc__switch{position:relative;flex:none;width:42px;height:24px;margin-top:2px}',
    '.pxc__switch input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}',
    '.pxc__switch i{display:block;margin:0;position:absolute;inset:0;border-radius:999px;background:#cbd2dc;transition:background .2s;pointer-events:none}',
    '.pxc__switch i:after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}',
    '.pxc__switch input:checked+i{background:var(--pxc-color)}',
    '.pxc__switch input:checked+i:after{transform:translateX(18px)}',
    '.pxc__switch input:disabled+i{opacity:.55}',
    '.pxc__switch input:focus-visible+i{outline:3px solid var(--pxc-color);outline-offset:2px}',
    '.pxc__always{flex:none;margin-top:3px;padding:2px 8px;border-radius:999px;background:#eef1f5;color:#5b6778;font-size:11px;font-weight:700}',
    '@keyframes pxc-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    '@media (max-width:560px){.pxc{left:10px;right:10px;bottom:10px;width:auto;padding:16px}.pxc button{flex:1 1 calc(50% - 4px)}.pxc button.pxc--link{flex:1 1 100%}}',
    '@media (prefers-reduced-motion:reduce){.pxc{animation:none}}',
  ].join('')

  var box = null

  function ensureStyle() {
    if (document.getElementById('pxc-style')) return
    var style = document.createElement('style')
    style.id = 'pxc-style'
    style.textContent = css
    document.head.appendChild(style)
  }

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="' + color + '" d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Z" opacity=".9"/><circle cx="8.5" cy="10.5" r="1.4" fill="#fff"/><circle cx="14.5" cy="15" r="1.4" fill="#fff"/><circle cx="9" cy="16" r="1" fill="#fff"/></svg>'

  function close() {
    if (box && box.parentNode) box.parentNode.removeChild(box)
    box = null
  }

  function show(settings) {
    ensureStyle()
    close()
    var current = read() || { analytics: false, marketing: false }
    box = document.createElement('div')
    box.className = 'pxc'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-live', 'polite')
    box.setAttribute('aria-label', 'Preferencias de cookies')
    box.style.setProperty('--pxc-color', color)
    box.style.setProperty('--pxc-on', on)
    box.style.setProperty('--pxc-ink', ink)
    if (!settings) {
      box.innerHTML =
        '<h2>' + ICON + 'Usamos cookies</h2>' +
        '<p>Usamos cookies propias para que la web funcione y, si aceptas, cookies de medición y de terceros para conocer cómo se usa y mejorar nuestros servicios. <a href="' + policy + '">Política de cookies</a></p>' +
        '<div class="pxc__actions">' +
        '<button type="button" class="pxc--main" data-pxc="all">Aceptar todas</button>' +
        '<button type="button" data-pxc="none">Solo necesarias</button>' +
        '<button type="button" class="pxc--link" data-pxc="settings">Configurar</button>' +
        '</div>'
    } else {
      box.innerHTML =
        '<h2>' + ICON + 'Configurar cookies</h2>' +
        '<p>Elige qué cookies aceptas. Puedes cambiarlo cuando quieras con «Configurar cookies» al pie de la página. <a href="' + policy + '">Más información</a></p>' +
        '<ul class="pxc__list">' +
        '<li><span style="flex:1"><strong>Necesarias</strong><small>Hacen que la web funcione y recuerdan esta elección.</small></span><span class="pxc__always">Siempre activas</span></li>' +
        '<li><label><span><strong>Medición</strong><small>Estadísticas anónimas de visitas para mejorar la web (por ejemplo, Google Analytics).</small></span><span class="pxc__switch"><input type="checkbox" data-pxc-cat="analytics"' + (current.analytics ? ' checked' : '') + ' aria-label="Cookies de medición"><i></i></span></label></li>' +
        '<li><label><span><strong>Publicidad</strong><small>Permiten mostrar y medir anuncios relevantes en otras plataformas.</small></span><span class="pxc__switch"><input type="checkbox" data-pxc-cat="marketing"' + (current.marketing ? ' checked' : '') + ' aria-label="Cookies de publicidad"><i></i></span></label></li>' +
        '</ul>' +
        '<div class="pxc__actions">' +
        '<button type="button" class="pxc--main" data-pxc="save">Guardar preferencias</button>' +
        '<button type="button" data-pxc="all">Aceptar todas</button>' +
        '</div>'
    }
    box.addEventListener('click', function (event) {
      var action = event.target.closest && event.target.closest('[data-pxc]')
      if (!action) return
      var what = action.getAttribute('data-pxc')
      if (what === 'all') save(true, true)
      else if (what === 'none') save(false, false)
      else if (what === 'settings') show(true)
      else if (what === 'save') {
        save(box.querySelector('[data-pxc-cat="analytics"]').checked, box.querySelector('[data-pxc-cat="marketing"]').checked)
      }
    })
    box.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && read()) close()
    })
    document.body.appendChild(box)
    var first = box.querySelector(settings ? 'input' : 'button')
    if (first && settings) first.focus()
  }

  // «Configurar cookies» al pie, junto al enlace a la política de privacidad.
  function addFooterLink() {
    if (document.querySelector('[data-cookie-settings]')) return
    var links = document.querySelectorAll('footer a[href*="privacidad"]')
    var anchor = links[links.length - 1]
    if (!anchor) return
    var link = document.createElement('a')
    link.href = '#'
    link.className = anchor.className
    link.setAttribute('data-cookie-settings', '')
    link.textContent = 'Configurar cookies'
    var item = anchor.parentNode && anchor.parentNode.tagName === 'LI' ? anchor.parentNode : null
    if (item) {
      var li = document.createElement('li')
      li.className = item.className
      li.appendChild(link)
      item.parentNode.insertBefore(li, item.nextSibling)
    } else {
      anchor.parentNode.insertBefore(link, anchor.nextSibling)
      anchor.parentNode.insertBefore(document.createTextNode(' · '), link)
    }
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest && event.target.closest('[data-cookie-settings]')
    if (!trigger) return
    event.preventDefault()
    show(true)
  })

  window.pxCookies = { open: function () { show(true) }, get: read }

  function start() {
    addFooterLink()
    var saved = read()
    if (saved) apply(saved)
    else show(false)
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
