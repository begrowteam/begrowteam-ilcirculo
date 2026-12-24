/* Oficina BeGrow · vista "Recompensas" del oficio de Programación.
   Datos de muestra: montos, niveles y ranking son ejemplos, no garantías.
   El giro de la ruleta se guarda en este navegador (una vez por día). */
window.RECOMP = (function () {
  'use strict';
  const U = window.OFICINA.util;
  const KEY = 'bg_recompensas_programacion_v1';
  const FICHAS_BASE = 2180;     // fichas de muestra antes de girar
  const META = { n: 5, t: 'entregas esta semana' };
  const ENTREGAS_SEMANA = 5;    // muestra: meta cumplida, la ruleta está lista
  const MONTO_MES = 4820000;    // muestra
  const RACHA = { actual: 6, record: 14 };

  // Niveles tipo casino: fichas acumuladas para entrar
  const NIVELES = [
    { k: 'Bronce',   min: 0,    com: 10, color: '#9A6B45', desb: ['Comisión del 10 % en cada entrega'] },
    { k: 'Plata',    min: 1000, com: 12, color: '#8D949C', desb: ['Comisión del 12 %', 'Prioridad en la cola de tickets'] },
    { k: 'Oro',      min: 2500, com: 15, color: '#B8912F', desb: ['Comisión del 15 %', 'Clientes premium'] },
    { k: 'Diamante', min: 5000, com: 18, color: '#4E8FA8', desb: ['Comisión del 18 %', 'Bono mensual', 'Clientes premium'] },
    { k: 'Black',    min: 9000, com: 20, color: '#111111', desb: ['Comisión del 20 %', 'Bono mensual', 'Cliente VIP', 'Revisión de precios'] }
  ];

  // Qué paga cada entrega: pesos y fichas (valores de ejemplo)
  const PAGA = [
    { k: 'Página publicada',        d: 'Landing o página de ventas en vivo', p: 300000, f: 300 },
    { k: 'Sistema interno',         d: 'Panel con base de datos y uso en celular', p: 800000, f: 800 },
    { k: 'Bot de WhatsApp',         d: 'Flujo con preguntas y paso a humano', p: 500000, f: 500 },
    { k: 'Integración con API',     d: 'Conexión con el sistema del cliente', p: 400000, f: 400 },
    { k: 'Bug resuelto',            d: 'Corregido con prueba en menos de 24 h', p: 80000, f: 80 },
    { k: 'Entrega antes de tiempo', d: 'Bono por entregar un día o más antes', p: 100000, f: 100 },
    { k: 'Cliente que renueva',     d: 'Renovación del plan mensual', p: 150000, f: 150 }
  ];

  // Premios de la ruleta: peso = probabilidad de ejemplo (suma 100)
  const PREMIOS = [
    { big: '+50',      small: 'fichas',       tipo: 'f', v: 50,     w: 30, txt: '+50 fichas' },
    { big: '$50.000',  small: 'de bono',      tipo: 'p', v: 50000,  w: 25, txt: 'Bono de $50.000' },
    { big: '+100',     small: 'fichas',       tipo: 'f', v: 100,    w: 20, txt: '+100 fichas' },
    { big: '$100.000', small: 'de bono',      tipo: 'p', v: 100000, w: 12, txt: 'Bono de $100.000' },
    { big: '+200',     small: 'fichas',       tipo: 'f', v: 200,    w: 9,  txt: '+200 fichas' },
    { big: '+500',     small: 'mayor',        tipo: 'f', v: 500,    w: 4,  txt: '+500 fichas' }
  ];

  const LOGROS = [
    { k: 'Primera entrega', d: 'Publicaste tu primer trabajo', ok: true },
    { k: 'Diez entregas',   d: 'Diez entregas publicadas', ok: true },
    { k: 'Bot en vivo',     d: 'Un bot de WhatsApp publicado', ok: true },
    { k: 'Semana sin bugs', d: 'Siete días sin errores reportados', ok: false, prog: [4, 7] },
    { k: 'Tres a tiempo',   d: 'Tres entregas antes de la fecha', ok: false, prog: [1, 3] },
    { k: 'Cliente fiel',    d: 'Un cliente que renueva', ok: false, prog: [0, 1] }
  ];

  const RANKING = [
    { n: 'Camila T.', e: 14, f: 3120 },
    { n: 'Julián G.', e: 11, f: 2640 },
    { n: 'Esteban M.', e: 7, f: 1710 },
    { n: 'Sofía V.', e: 5, f: 1240 }
  ];

  let rot = 0;          // rotación acumulada de la ruleta (grados)
  let girando = false;

  const esc = U.esc;
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const guardar = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* sin espacio: sigue en pantalla */ } };
  const fichasAhora = rec => FICHAS_BASE + (rec.extra || 0);
  const nivelDe = f => { let n = NIVELES[0]; NIVELES.forEach(x => { if (f >= x.min) n = x; }); return n; };
  const siguiente = n => NIVELES[NIVELES.indexOf(n) + 1] || null;

  // Ruleta en SVG: 6 sectores de 60 grados, el 0 arriba y en sentido de las agujas
  function ruedaSVG() {
    const cx = 150, cy = 150, r = 146, n = PREMIOS.length, paso = 360 / n;
    const pt = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    let out = '';
    PREMIOS.forEach((p, i) => {
      const a0 = (i * paso - 90) * Math.PI / 180, a1 = ((i + 1) * paso - 90) * Math.PI / 180;
      const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
      const fill = i === n - 1 ? '#EA5228' : (i % 2 ? '#111111' : '#FFFFFF');
      const ink = fill === '#FFFFFF' ? '#111111' : '#FFFFFF';
      const mid = (i * paso + paso / 2 - 90) * Math.PI / 180;
      const tx = cx + r * 0.64 * Math.cos(mid), ty = cy + r * 0.64 * Math.sin(mid);
      const deg = i * paso + paso / 2;
      // Texto en sentido radial; en la mitad de abajo se gira para que se lea de pie
      const rotT = deg < 180 ? deg - 90 : deg + 90;
      out += '<path d="M' + cx + ',' + cy + ' L' + x0.toFixed(2) + ',' + y0.toFixed(2) + ' A' + r + ',' + r + ' 0 0 1 ' + x1.toFixed(2) + ',' + y1.toFixed(2) + ' Z" fill="' + fill + '" stroke="#E5E5E5" stroke-width="1"/>' +
        '<text transform="translate(' + tx.toFixed(2) + ',' + ty.toFixed(2) + ') rotate(' + rotT + ')" text-anchor="middle" fill="' + ink + '" font-family="-apple-system, Helvetica Neue, Arial, sans-serif" font-weight="800">' +
        '<tspan x="0" dy="-4" font-size="19">' + esc(p.big) + '</tspan><tspan x="0" dy="17" font-size="10.5" font-weight="500" letter-spacing="1">' + esc(p.small.toUpperCase()) + '</tspan></text>';
    });
    return '<svg id="rc-rueda" class="rc-rueda" viewBox="0 0 300 300" role="img" aria-label="Ruleta de bono semanal" style="transform:rotate(' + rot + 'deg)">' +
      '<circle cx="150" cy="150" r="149" fill="#111111"/>' + out +
      '<circle cx="150" cy="150" r="20" fill="#111111" stroke="#FFFFFF" stroke-width="3"/>' +
      '<circle cx="150" cy="150" r="6" fill="#EA5228"/></svg>';
  }

  function html() {
    const rec = leer();
    const hoy = U.hoy();
    const fichas = fichasAhora(rec);
    const nivel = nivelDe(fichas), sig = siguiente(nivel);
    const pct = sig ? Math.min(100, (fichas - nivel.min) / (sig.min - nivel.min) * 100) : 100;
    const faltan = sig ? sig.min - fichas : 0;
    const ganoHoy = rec.dia === hoy;
    const metaOk = ENTREGAS_SEMANA >= META.n;
    const puedeGirar = metaOk && !ganoHoy;
    const btnTxt = ganoHoy ? 'Ya giraste hoy' : !metaOk ? 'Faltan ' + (META.n - ENTREGAS_SEMANA) + ' entregas' : 'Girar';
    const mes = U.mesTxt(hoy).split(' ')[0];

    // Racha: últimos 7 días, los 6 primeros marcados
    const dias = [];
    const letras = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
    for (let k = 6; k >= 0; k--) {
      const iso = U.add(hoy, -k), dow = new Date(iso + 'T12:00').getDay();
      dias.push({ l: letras[dow], on: k <= 5 });
    }

    const niveles = NIVELES.map(n => {
      const estado = fichas >= n.min && n === nivel ? 'actual' : fichas >= n.min ? 'pasado' : 'bloq';
      return '<div class="rc-nivel ' + estado + '" style="--nc:' + n.color + '">' +
        '<div class="rc-nv-top"><span class="rc-nv-dot"></span><b>' + esc(n.k) + '</b>' + (estado === 'actual' ? '<span class="rc-nv-tag">Tu nivel</span>' : estado === 'pasado' ? '<span class="rc-nv-ok">Logrado</span>' : '') + '</div>' +
        '<div class="rc-nv-min">Desde ' + U.num(n.min) + ' fichas</div>' +
        '<ul>' + n.desb.map(d => '<li>' + esc(d) + '</li>').join('') + '</ul></div>';
    }).join('');

    const tabla = PAGA.map(p => '<tr><td><b>' + esc(p.k) + '</b><span class="rc-td-d">' + esc(p.d) + '</span></td>' +
      '<td class="n">' + U.money(p.p) + '</td><td class="n"><span class="rc-ficha">' + U.num(p.f) + '</span></td></tr>').join('');

    const logros = LOGROS.map(l => {
      const pr = l.prog ? '<div class="rc-barra sm"><i style="width:' + (l.prog[0] / l.prog[1] * 100) + '%"></i></div><small>' + l.prog[0] + ' de ' + l.prog[1] + '</small>' : '';
      return '<div class="rc-logro ' + (l.ok ? 'ok' : '') + '"><span class="rc-medalla">' + (l.ok ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="11" width="12" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>') + '</span>' +
        '<div><b>' + esc(l.k) + '</b><p>' + esc(l.d) + '</p>' + pr + '</div></div>';
    }).join('');

    const yo = (window.OF_SESION && window.OF_SESION.nombre) || 'Tú';
    const filas = RANKING.map(x => ({ n: x.n, e: x.e, f: x.f, yo: false }))
      .concat([{ n: yo + ' (tú)', e: ENTREGAS_SEMANA + 4, f: fichas, yo: true }])
      .sort((a, b) => b.f - a.f);
    const rank = filas.map((x, i) => '<tr class="' + (x.yo ? 'yo' : '') + '"><td class="n">' + (i + 1) + '</td><td><b>' + esc(x.n) + '</b></td><td class="n">' + U.num(x.e) + '</td><td class="n"><span class="rc-ficha">' + U.num(x.f) + '</span></td><td><span class="rc-nv-mini" style="--nc:' + nivelDe(x.f).color + '">' + esc(nivelDe(x.f).k) + '</span></td></tr>').join('');

    return '<div class="rc">' +
      // 1. Ganancias y fichas: lo primero que se ve
      '<section class="rc-hero">' +
        '<div class="rc-hero-l"><div class="rc-eti">Ganado en ' + esc(mes) + '</div>' +
          '<div class="rc-big rc-money"><span data-count="' + MONTO_MES + '" data-fmt="money" data-from="0">$0</span></div>' +
          '<p class="rc-sub">Cada entrega publicada suma. Sube de nivel y el pago crece.</p></div>' +
        '<div class="rc-hero-r"><div class="rc-eti">Tus fichas</div>' +
          '<div class="rc-big rc-fichas-n"><span id="rc-fichas" data-count="' + fichas + '" data-fmt="num" data-from="0">0</span></div>' +
          '<p class="rc-sub">Las fichas te dan nivel y premios.</p></div>' +
        '<span class="rc-muestra">Valores de ejemplo</span>' +
      '</section>' +

      // 2. Nivel con barra de progreso
      '<section class="rc-bloque">' +
        '<div class="rc-cab"><div><div class="rc-eti">Tu nivel</div><h2 class="rc-h2" style="color:' + nivel.color + '">' + esc(nivel.k) + '</h2></div>' +
        '<p class="rc-cab-t">' + (sig ? 'Te faltan <b>' + U.num(faltan) + ' fichas</b> para ' + esc(sig.k) + '.' : 'Llegaste al nivel más alto.') + '</p></div>' +
        '<div class="rc-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
        '<div class="rc-niveles">' + niveles + '</div>' +
      '</section>' +

      // 3. Qué paga cada entrega
      '<section class="rc-bloque">' +
        '<div class="rc-cab"><div><div class="rc-eti">Qué paga cada entrega</div><h2 class="rc-h2">Entrega, paga, suma.</h2></div>' +
        '<p class="rc-cab-t">Pesos y fichas por cada trabajo.</p></div>' +
        '<div class="tabla-w"><table class="tabla rc-tabla"><thead><tr><th>Entrega</th><th class="n">Pesos</th><th class="n">Fichas</th></tr></thead><tbody>' + tabla + '</tbody></table></div>' +
      '</section>' +

      // 4. Ruleta + racha
      '<section class="rc-dos">' +
        '<div class="rc-bloque rc-ruleta-b">' +
          '<div class="rc-cab"><div><div class="rc-eti">Bono semanal</div><h2 class="rc-h2">Gira la ruleta.</h2></div>' +
          '<p class="rc-cab-t">Cumple la meta de la semana y gira una vez al día.</p></div>' +
          '<div class="rc-meta"><span>Meta: ' + META.n + ' ' + META.t + '</span><b>' + ENTREGAS_SEMANA + ' de ' + META.n + '</b></div>' +
          '<div class="rc-barra"><i style="width:' + Math.min(100, ENTREGAS_SEMANA / META.n * 100) + '%"></i></div>' +
          '<div class="rc-ruleta-w" id="rc-ruleta-w"><div class="rc-luces" aria-hidden="true">' + Array.from({ length: 24 }, (x, k) => '<i style="--k:' + k + '"></i>').join('') + '</div><div class="rc-puntero" aria-hidden="true"></div>' + ruedaSVG() + '<div class="rc-brillo" aria-hidden="true"></div></div>' +
          '<button type="button" class="rc-girar" id="rc-girar"' + (puedeGirar ? '' : ' disabled') + '>' + esc(btnTxt) + '</button>' +
          '<p class="rc-res" id="rc-res">' + (ganoHoy ? 'Hoy ganaste: <b>' + esc(rec.premio || '') + '</b>' : puedeGirar ? 'Listo para girar.' : 'La ruleta se activa al cumplir la meta.') + '</p>' +
        '</div>' +
        '<div class="rc-bloque rc-racha-b">' +
          '<div class="rc-eti">Racha</div>' +
          '<h2 class="rc-h2">' + RACHA.actual + ' días <span>seguidos</span></h2>' +
          '<p class="rc-cab-t">Entrega cada día. El día 7 suma <b>+50 fichas</b>.</p>' +
          '<div class="rc-dias">' + dias.map(d => '<div class="rc-dia ' + (d.on ? 'on' : '') + '"><span>' + d.l + '</span><i></i></div>').join('') + '</div>' +
          '<div class="rc-record">Récord: <b>' + RACHA.record + ' días</b></div>' +
        '</div>' +
      '</section>' +

      // 5. Logros
      '<section class="rc-bloque">' +
        '<div class="rc-cab"><div><div class="rc-eti">Logros</div><h2 class="rc-h2">Medallas</h2></div>' +
        '<p class="rc-cab-t">Cada medalla da fichas al desbloquearse.</p></div>' +
        '<div class="rc-logros">' + logros + '</div>' +
      '</section>' +

      // 6. Ranking
      '<section class="rc-bloque">' +
        '<div class="rc-cab"><div><div class="rc-eti">Ranking del mes</div><h2 class="rc-h2">Programadores</h2></div>' +
        '<p class="rc-cab-t">Por fichas. Datos de muestra.</p></div>' +
        '<div class="tabla-w"><table class="tabla rc-tabla"><thead><tr><th class="n">#</th><th>Programador</th><th class="n">Entregas</th><th class="n">Fichas</th><th>Nivel</th></tr></thead><tbody>' + rank + '</tbody></table></div>' +
      '</section>' +

      '<p class="rc-pie">Valores de ejemplo. Ningún monto de esta vista está garantizado: lo que se paga depende de cada contrato.</p>' +
    '</div>';
  }

  // Cuenta hacia arriba: números grandes que suben en 1,4 s
  function contar(el) {
    const to = Number(el.dataset.count) || 0, from = Number(el.dataset.from) || 0;
    const fmt = el.dataset.fmt === 'money' ? U.money : U.num;
    const t0 = performance.now(), dur = 1400;
    (function paso(now) {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }

  function girar(btn) {
    const rec = leer();
    if (girando || rec.dia === U.hoy()) return;
    const total = PREMIOS.reduce((s, p) => s + p.w, 0);
    let r = Math.random() * total, idx = 0;
    for (let i = 0; i < PREMIOS.length; i++) { r -= PREMIOS[i].w; if (r < 0) { idx = i; break; } }
    const p = PREMIOS[idx];
    const antes = fichasAhora(rec);
    rec.dia = U.hoy(); rec.premio = p.txt;
    if (p.tipo === 'f') rec.extra = (rec.extra || 0) + p.v;
    guardar(rec);

    // Centro del sector ganador al tope (0 grados). Gira 5 vueltas y frena.
    const n = PREMIOS.length, paso = 360 / n;
    const centro = idx * paso + paso / 2;
    const cur = ((rot % 360) + 360) % 360;
    const need = (((-centro - cur) % 360) + 360) % 360;
    rot = rot + 360 * 5 + need;
    girando = true;
    btn.disabled = true; btn.textContent = 'Girando…';
    const rueda = document.getElementById('rc-rueda');
    if (rueda) rueda.style.transform = 'rotate(' + rot + 'deg)';
    const caja = document.getElementById('rc-ruleta-w');
    if (caja) { caja.classList.remove('gano'); caja.classList.add('girando'); }

    setTimeout(() => {
      girando = false;
      const b = document.getElementById('rc-girar');
      if (b) { b.textContent = 'Ya giraste hoy'; b.disabled = true; }
      const res = document.getElementById('rc-res');
      if (res) { res.innerHTML = '¡Ganaste <b>' + esc(p.txt) + '</b>!'; res.classList.add('gano'); }
      const cj = document.getElementById('rc-ruleta-w');
      if (cj) { cj.classList.remove('girando'); cj.classList.add('gano'); if (window.FABLE) window.FABLE.confeti(cj); }
      const f = document.getElementById('rc-fichas');
      if (f && p.tipo === 'f') { f.dataset.from = antes; f.dataset.count = fichasAhora(rec); contar(f); }
    }, 4300);
  }

  function init() {
    document.querySelectorAll('#main [data-count]').forEach(contar);
    const b = document.getElementById('rc-girar');
    if (b) b.addEventListener('click', () => girar(b));
  }

  return { html, init };
})();
