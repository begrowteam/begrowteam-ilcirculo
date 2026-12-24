/* Oficina BeGrow · movimiento (va con css/fable.css). Solo presentación: no toca datos ni reglas.
   - Entrada escalonada al cambiar de vista (no se repite si se repinta la misma vista).
   - Brillo que sigue el cursor en la BE Wallet.
   - Cifras que cuentan y confeti de la ruleta. */
window.FABLE = (function () {
  'use strict';
  var main = document.getElementById('main');
  var quieto = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var SEL = '.banda, .bw-card, .bw-hist, .bw-t, .bw-cli, .bw-nota, .bw-c, .top, ' +
    '.cuerpo > *:not(.rc):not(.kpis):not(.avisos):not(.galeria), .kpi, .aviso, .pieza, ' +
    '.rc > *:not(.rc-dos), .rc-dos > *, .rc-nivel, .rc-logro, .card-c, .plant, .flujo-c, .tarjeta';
  var ultima = null, io = null;

  function clave() {
    var b = document.querySelector('#menu .m-nav button.on');
    return (b && b.dataset.vista) || '';
  }

  function miles(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  // Cifras simples ($1.132.391, 120, 70 %) que suben desde cero
  function contar() {
    main.querySelectorAll('.kpi-v, .bw-t b').forEach(function (el) {
      var txt = el.textContent.trim();
      var m = /^(\$\s?)?(\d{1,3}(?:\.\d{3})+|\d+)(\s?%)?$/.exec(txt);
      if (!m) return;
      var fin = Number(m[2].replace(/\./g, ''));
      if (!fin) return;
      var t0 = performance.now(), dur = 1200;
      (function paso(t) {
        var k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 4);
        el.textContent = k < 1 ? (m[1] || '') + miles(fin * e) + (m[3] || '') : txt;
        if (k < 1) requestAnimationFrame(paso);
      })(t0);
    });
  }

  function entrar() {
    if (!main) return;
    var k = clave(), nueva = k !== ultima;
    ultima = k;
    main.classList.toggle('fb-quieto', !nueva);
    if (!nueva || quieto || !('IntersectionObserver' in window)) return;
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      var i = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.style.setProperty('--i', Math.min(i++, 14));
        el.classList.remove('fb-espera');
        el.classList.add('fb-in');
        io.unobserve(el);
        el.addEventListener('animationend', function fin(ev) {
          if (ev.target !== el) return;
          el.classList.remove('fb-in');
          el.removeEventListener('animationend', fin);
        });
      });
    }, { rootMargin: '0px' });
    main.querySelectorAll(SEL).forEach(function (el) { el.classList.add('fb-espera'); io.observe(el); });
    contar();
  }

  // Brillo que sigue el cursor (y leve inclinación en la tarjeta grande)
  if (!quieto && window.matchMedia('(hover:hover)').matches) {
    var raf = 0, ev = null, act = null;
    var soltar = function (c) {
      c.classList.remove('fb-tilt');
      ['--rx', '--ry', '--luz'].forEach(function (p) { c.style.removeProperty(p); });
    };
    var aplica = function () {
      raf = 0;
      var c = ev.target && ev.target.closest ? ev.target.closest('.bw-card, .bw-c, .rc-racha-b') : null;
      if (act && act !== c) soltar(act);
      act = c;
      if (!c) return;
      var r = c.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      c.style.setProperty('--luz', '1');
      if (c.classList.contains('bw-card')) {
        c.classList.add('fb-tilt');
        c.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
        c.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
      }
    };
    document.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(aplica); }, { passive: true });
    document.addEventListener('pointerleave', function () { if (act) { soltar(act); act = null; } });
  }

  // Confeti de papel (negro, naranja, gris) que sale del centro de un elemento
  function confeti(desde) {
    if (quieto || !desde) return;
    var r = desde.getBoundingClientRect();
    var cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var g = cv.getContext('2d'); g.scale(dpr, dpr);
    var col = ['#EA5228', '#EA5228', '#111111', '#FF9A6B', '#C9C9C9', '#111111'];
    var ox = r.left + r.width / 2, oy = r.top + r.height / 2, P = [];
    for (var i = 0; i < 130; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5, v = 6 + Math.random() * 12;
      P.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, w: 5 + Math.random() * 7, h: 3 + Math.random() * 5, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.5, c: col[i % col.length] });
    }
    var t0 = performance.now(), dur = 2600;
    (function paso(t) {
      var k = Math.max(0, (t - t0) / dur);
      g.clearRect(0, 0, W, H);
      if (k >= 1) { cv.remove(); return; }
      P.forEach(function (p) {
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.32; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r);
        g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2 * Math.cos(p.r * 2), p.w, p.h * Math.cos(p.r * 2));
        g.restore();
      });
      requestAnimationFrame(paso);
    })(t0);
  }

  if (main) {
    new MutationObserver(entrar).observe(main, { childList: true });
    entrar();
  }
  return { confeti: confeti };
})();
