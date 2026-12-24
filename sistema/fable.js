/* Il Circolo · Sistema — movimiento (va con fable.css). Solo presentación.
   La entrada escalonada se ve al cambiar de pestaña; si se repinta la misma, no se repite. Las cifras del tablero cuentan. */
(function () {
  'use strict';
  var vista = document.getElementById('vista');
  if (!vista) return;
  var quieto = window.matchMedia('(prefers-reduced-motion:reduce)').matches, ultima = null;
  function miles(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function entrar() {
    var b = document.querySelector('.menu nav button[aria-current="page"]');
    var k = (b && b.dataset.vista) || '', nueva = k !== ultima;
    ultima = k;
    vista.classList.toggle('fb-quieto', !nueva);
    if (!nueva || quieto) return;
    vista.querySelectorAll('.cifra .n, .emb b').forEach(function (el) {
      var txt = el.textContent.trim(), m = /^(\$\s?)?(\d{1,3}(?:\.\d{3})+|\d+)$/.exec(txt);
      if (!m) return;
      var fin = Number(m[2].replace(/\./g, '')); if (!fin) return;
      var t0 = performance.now(), dur = 1300;
      (function paso(t) {
        var p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 4);
        el.textContent = p < 1 ? (m[1] || '') + miles(fin * e) : txt;
        if (p < 1) requestAnimationFrame(paso);
      })(t0);
    });
  }
  new MutationObserver(entrar).observe(vista, { childList: true });
  entrar();
})();
