/* Oficina BeGrow · BE Wallet: lo que gana cada partner, arriba de su oficina.
   Datos de muestra: paquetes de ../datos.js y clientes de la oficina.
   Reparto aprobado por Deibys (24-dic): conseguir el cliente 20 % · manejar la cuenta 50 % · sistema, marca y herramientas 30 % (siempre BeGrow).
   Cada cliente tiene un origen y de ahí sale la parte del partner: 70 %, 50 % o 20 % (este último durante 12 meses). */
window.WALLET = (function () {
  'use strict';
  const U = window.OFICINA.util, BG = window.BG;
  const ORIGEN = {
    propio:      { parte: 0.70, txt: 'Lo conseguiste tú' },
    begrow:      { parte: 0.50, txt: 'Te lo trajo BeGrow' },
    recomendado: { parte: 0.20, txt: 'Lo recomendaste' }
  };
  const MUESTRA_ORIGEN = ['propio', 'begrow', 'propio', 'begrow', 'propio']; // muestra: se alterna si el cliente no trae c.origen
  const HIST = [0.46, 0.58, 0.64, 0.81, 0.9, 1]; // últimos 6 meses, relativo al mes actual
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function datos(S, areaId) {
    const pk = ((BG.areas[areaId] || {}).paquetes) || [];
    const base = pk.length ? pk : [{ n: 'Gestión', p: 900000 }];
    const filas = (S.clientes || []).map((c, i) => {
      const p = base[i % base.length];
      const origen = ORIGEN[c.origen] ? c.origen : MUESTRA_ORIGEN[i % MUESTRA_ORIGEN.length], O = ORIGEN[origen];
      const cobro = p.p, tuya = Math.round(cobro * O.parte);
      return { id: c.id, nombre: c.nombre, estado: c.estado, paquete: p.n, cobro, tuya, origen, parte: O.parte, pauta: c.presupuesto || 0 };
    });
    const activos = filas.filter(f => f.estado !== 'pausado');
    const mes = activos.reduce((a, f) => a + f.tuya, 0);
    const hoy = new Date(), d = hoy.getDate();
    const prox = new Date(hoy.getFullYear(), hoy.getMonth() + (d >= 30 ? 1 : 0), d < 15 ? 15 : (d < 30 ? 30 : 15));
    const proxIso = U.fl(prox);
    const pagado = Math.round(mes * (d >= 15 ? 0.5 : 0));
    const pcs = [...new Set((activos.length ? activos : filas).map(f => Math.round(f.parte * 100)))].sort((a, b) => a - b);
    const parteTxt = !pcs.length ? '20–70 %' : (pcs.length === 1 ? pcs[0] + ' %' : pcs[0] + '–' + pcs[pcs.length - 1] + ' %');
    return { filas, activos: activos.length, mes, parteTxt, pagado, porCobrar: mes - pagado, proxIso, pauta: activos.reduce((a, f) => a + f.pauta, 0), meta: Math.max(mes * 1.6, 3000000) };
  }

  function barras(mes) {
    const h = new Date().getMonth();
    return HIST.map((v, i) => {
      const m = MESES[(h - (HIST.length - 1 - i) + 12) % 12];
      return '<div class="bw-b' + (i === HIST.length - 1 ? ' on' : '') + '"><i style="--h:' + Math.round(v * 66) + 'px;--n:' + i + '"></i><span>' + m + '</span></div>';
    }).join('');
  }

  function html(S, areaId, compacto) {
    const A = window.OFICINA.areas[areaId], D = datos(S, areaId);
    const rol = (A && A.rol) || 'Partner';
    if (compacto) {
      return '<section class="bw bw-c" aria-label="BE Wallet"><img class="bw-logo" src="../img/be-blanco.svg" alt="">' +
        '<div><span class="bw-k">BE Wallet · ' + esc(rol) + '</span><b data-cuenta="' + D.mes + '">' + U.money(D.mes) + '</b></div>' +
        '<div><span class="bw-k">Por cobrar</span><b>' + U.money(D.porCobrar) + '</b></div>' +
        '<div><span class="bw-k">Próximo pago</span><b>' + U.corta(D.proxIso) + '</b></div>' +
        '<div><span class="bw-k">Clientes</span><b>' + D.activos + '</b></div></section>';
    }
    const pct = Math.min(100, Math.round(D.mes / D.meta * 100));
    return '<section class="bw" aria-label="BE Wallet">' +
      '<div class="bw-izq"><div class="bw-card"><div class="bw-brillo"></div><div class="bw-barrido"></div>' +
        '<header><img class="bw-logo" src="../img/be-blanco.svg" alt=""><span class="bw-k">BE Wallet · ' + esc(rol) + '</span><span class="bw-chip">' + esc(U.mesTxt(U.hoy())) + '</span></header>' +
        '<p class="bw-k">Ganado este mes</p>' +
        '<div class="bw-num"><span class="bw-cop">$</span><b data-cuenta="' + D.mes + '">' + U.num(D.mes) + '</b><small>COP</small></div>' +
        '<div class="bw-meta"><div class="bw-barra"><i style="width:' + pct + '%"></i></div><p><span>' + pct + ' % de tu meta del mes</span><span>Meta ' + U.money(D.meta) + '</span></p></div>' +
        '<div class="bw-fila"><div><span class="bw-k">Pagado</span><b data-cuenta="' + D.pagado + '" data-fmt="money">' + U.money(D.pagado) + '</b></div><div><span class="bw-k">Por cobrar</span><b data-cuenta="' + D.porCobrar + '" data-fmt="money">' + U.money(D.porCobrar) + '</b></div><div><span class="bw-k">Próximo pago</span><b>' + U.corta(D.proxIso) + '</b></div></div>' +
      '</div>' +
        '<div class="bw-hist"><p class="bw-k">Últimos 6 meses</p><div class="bw-bars">' + barras(D.mes) + '</div></div>' +
      '</div>' +
      '<div class="bw-lado">' +
        '<div class="bw-tiles"><div class="bw-t"><span class="bw-k">Clientes activos</span><b>' + D.activos + '</b></div>' + (areaId === 'trafico' ? '<div class="bw-t"><span class="bw-k">Pauta que manejas</span><b>' + U.money(D.pauta) + '</b></div>' : '<div class="bw-t"><span class="bw-k">Por renovar</span><b>' + D.filas.filter(f => f.estado === 'renovacion').length + '</b></div>') + '<div class="bw-t"><span class="bw-k">Tu parte</span><b>' + D.parteTxt + '</b></div></div>' +
        '<div class="bw-cli"><p class="bw-k">Lo que deja cada cliente al mes</p>' +
          (D.filas.length ? D.filas.map(f => '<div class="bw-r"><div><b>' + esc(f.nombre) + '</b><span>' + esc(f.paquete) + (f.estado === 'renovacion' ? ' · por renovar' : '') + '</span><em class="bw-or bw-or-' + f.origen + '">' + ORIGEN[f.origen].txt + ' · ' + Math.round(f.parte * 100) + ' %</em></div><strong>' + U.money(f.tuya) + '<small>de ' + U.money(f.cobro) + '</small></strong></div>').join('') +
            '<div class="bw-r tot"><div><b>TOTAL</b></div><strong>' + U.money(D.mes) + '</strong></div>' : '<p class="bw-vacio">Agrega un cliente y aquí verás lo que te deja.</p>') +
        '</div>' +
      '</div>' +
      '<p class="bw-nota">Datos de muestra. Tu parte depende de cada cliente: 70\u00a0% si lo consigues y lo manejas tú, 50\u00a0% si te lo trae BeGrow, 20\u00a0% durante 12 meses si solo lo recomiendas.</p></section>';
  }

  let vistaAnt = null; // si se repinta la misma vista no se vuelve a contar
  function init() {
    const on = document.querySelector('#menu .m-nav button.on'), vistaAct = on ? on.dataset.vista : '';
    const misma = vistaAct === vistaAnt; vistaAnt = vistaAct;
    document.querySelectorAll('.bw [data-cuenta]').forEach(el => {
      const fin = +el.dataset.cuenta, mon = el.closest('.bw-c') || el.dataset.fmt === 'money', t0 = performance.now(), dur = 1500;
      const fmt = v => (mon ? U.money(v) : U.num(v));
      if (misma || matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = fmt(fin); return; }
      (function paso(t) { const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(fin * e); if (k < 1) requestAnimationFrame(paso); })(t0);
    });
  }
  return { html, init };
})();
