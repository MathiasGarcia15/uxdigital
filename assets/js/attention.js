/*
 * Favicon que parpadea como un aviso mientras la persona está en otra pestaña (pedido del 2026-12-30), para que
 * vuelva. Alterna el ícono de la web con el mismo ícono y un punto rojo con «!». Al volver, queda el ícono normal.
 * Va en todas las páginas de las webs de las marcas (mismo archivo en cada repo).
 */
(function () {
  'use strict';
  var links = Array.prototype.slice.call(document.querySelectorAll('link[rel~="icon"]'));
  if (!links.length || !document.createElement('canvas').getContext) return;

  var saved = links.map(function (link) { return { href: link.href, type: link.getAttribute('type') }; });
  // El PNG se dibuja igual en todos los navegadores; si no hay, el primer ícono.
  var source = links.filter(function (link) { return /png/i.test(link.type) || /\.png(\?|$)/i.test(link.href); })[0] || links[0];
  var alert = null;
  var timer = null;
  var lit = false;

  var image = new Image();
  image.onload = function () {
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, 64, 64);
    ctx.beginPath();
    ctx.arc(45, 19, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#e5322d';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 45, 21);
    try { alert = canvas.toDataURL('image/png'); } catch (error) { alert = null; }
  };
  image.src = source.href;

  function show(on) {
    lit = on;
    links.forEach(function (link, index) {
      if (on) {
        link.setAttribute('type', 'image/png');
        link.href = alert;
      } else {
        if (saved[index].type) link.setAttribute('type', saved[index].type); else link.removeAttribute('type');
        link.href = saved[index].href;
      }
    });
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    if (lit) show(false);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return stop();
    if (!alert || timer) return;
    show(true);
    timer = setInterval(function () { show(!lit); }, 1000);
  });
  window.addEventListener('pagehide', stop);
})();
