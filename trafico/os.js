/* BE Tráfico · muestra navegable. Bahía 79 lleva cifras reales (8–25 dic 2026); lo demás está marcado como muestra.
   No se conecta a Meta ni a Google: los botones copian textos u órdenes, no cambian ninguna cuenta. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var yo = sessionStorage.getItem('be_trafico_usuario') || '';
  var hechas = JSON.parse(localStorage.getItem('be_trafico_hechas') || '[]');
  var reglasOn = JSON.parse(localStorage.getItem('be_trafico_reglas') || '{"r1":true,"r2":true,"r3":false,"r4":true}');
  function m(n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function et(c, t) { return '<span class="et ' + c + '"><i></i>' + esc(t) + '</span>'; }
  function aviso(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  function copiar(t, ok) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { aviso(ok || 'Copiado'); }, function () { aviso('No se pudo copiar. Selecciona el texto a mano.'); }); }

  var ADS = [
    { n: 'Hospédate en Cartagena desde $150.000', tipo: 'WhatsApp · 2 versiones', g: 346812, v: 7751600, r: 12, d: 60, ver: ['verde', 'Escalar'], por: 'Retorno de 22 veces. Es el que más vende.' },
    { n: 'Novia Juan', tipo: 'WhatsApp · 2 videos', g: 208299, v: 3643000, r: 2, d: 30, ver: ['verde', 'Mantener'], por: 'Retorno de 17 veces con solo 2 reservas: falta volumen para escalar.' },
    { n: 'desde 150.000', tipo: 'WhatsApp', g: 78851, v: 0, r: 0, d: 24, ver: ['rojo', 'Cambiar pieza'], por: 'Dos reportes seguidos sin reservas y 27 chats.' },
    { n: 'Tráfico al perfil de Instagram', tipo: 'Visitas · 4 videos', g: 142664, v: 0, r: 0, d: 24, ver: ['ambar', 'Revisar'], por: '429 visitas. No marca venta directa; alimenta las reservas sin anuncio.' }
  ];
  var GOOGLE = [
    { n: 'Campaña de búsqueda 2025', g: 410986, c: 233, cpc: 1764, ver: ['ambar', 'Medir primero'] },
    { n: 'Marca - Bahía 79', g: 309673, c: 153, cpc: 2024, ver: ['ambar', 'Revisar'] },
    { n: 'Máximo rendimiento', g: 105433, c: 690, cpc: 153, ver: ['ambar', 'Medir primero'] }
  ];
  var TAREAS = [
    { id: 't1', c: 'rojo', e: 'Urgente', t: 'Meta está frenada por pago', d: 'Bahía 79 · no se muestra ningún anuncio. Hay que pagar el saldo en Facturación de Meta.', b: 'Copiar aviso al cliente', txt: 'Hola. La cuenta de anuncios de Meta está frenada porque no pasó el último pago. Mientras no se pague el saldo no sale ningún anuncio. ¿Lo puedes pagar hoy desde Facturación y pagos?' },
    { id: 't2', c: 'ambar', e: 'Hoy', t: 'Google pide otra forma de pago', d: 'Bahía 79 · si la tarjeta falla, la cuenta se frena igual que Meta.', b: 'Copiar aviso al cliente', txt: 'Hola. Google Ads está pidiendo agregar una forma de pago alternativa. Conviene agregarla hoy para que la cuenta no se frene.' },
    { id: 't3', c: 'rojo', e: 'Creativo', t: 'Cambiar la pieza «desde 150.000»', d: 'Bahía 79 · gastó $78.851 y lleva dos reportes sin reservas.', b: 'Copiar pedido de pieza', txt: 'Pedido de pieza nueva · Bahía 79\nReemplaza: «desde 150.000» (27 chats, 0 reservas, $78.851 gastados).\nReferencia que sí vende: «Hospédate en Cartagena desde $150.000» (12 reservas).\nFormato: reel vertical para WhatsApp.' },
    { id: 't4', c: 'verde', e: 'Al reactivar', t: 'Subir presupuesto al anuncio ganador', d: 'Bahía 79 · «Hospédate desde $150.000» devolvió 22 veces lo gastado.', b: 'Marcar como hecho' },
    { id: 't5', c: 'gris', e: 'Reporte', t: 'Enviar el reporte del 8 al 24 de diciembre', d: 'Bahía 79 · ya está escrito. Solo falta enviarlo.', b: 'Ir a Reportes', ir: 'reportes' }
  ];
  var REPORTE = '📊 *Reporte de anuncios · Bahía 79*\n📅 *Del 8 al 24 de diciembre de 2026*\n\n💰 *Vendido en total:* $18.957.600 (26 reservas)\n📣 *Gastado en Meta:* $776.626\n📣 *Gastado en Google:* $826.092\n📈 *Retorno de Meta:* 14,7 veces\n\n🏆 *El que más vende:* Hospédate en Cartagena desde $150.000 · 12 reservas · $7.751.600\n\n🚨 *Ojo:* la cuenta de Meta está frenada por pago y Google pide otra forma de pago.\n\n✅ *Qué sigue:* pagar Meta, subir presupuesto al ganador y cambiar la pieza «desde 150.000».';

  /* Fuente única: si está cargado datos/bahia79.js (window.SALA.trafico), manda sobre las cifras de arriba. */
  var S = {"per":"8 al 25 de diciembre","perCorto":"8–25 dic","total":{"g":1811978,"v":18957600,"r":26},"estMeta":["verde","Meta activa"],"estGoogle":["ambar","Google: pago"],"ads":[{"g":413605,"v":7751600,"r":12,"ver":["verde","Escalar"],"por":"Retorno de 19 veces. Es el que más vende."},{"g":248984,"v":3643000,"r":2,"ver":["verde","Mantener"],"por":"Retorno de 15 veces con solo 2 reservas: falta volumen para escalar."},{"g":95684,"v":0,"r":0,"ver":["rojo","Cambiar pieza"],"por":"33 chats y ninguna reserva."},{"g":170597,"v":0,"r":0,"ver":["rojo","Apagar"],"por":"523 visitas. En 3 años gastó $7.690.000 sin una venta medible."}],"google":[{"g":454202,"c":255,"cpc":1781},{"g":317146,"c":157,"cpc":2020},{"g":111760,"c":759,"cpc":147}],"tareas":[{"id":"t2","c":"ambar","e":"Hoy","t":"Google pide otra forma de pago","d":"Bahía 79 · si la tarjeta falla, la cuenta se frena como le pasó a Meta.","b":"Copiar aviso al cliente","txt":"Hola. Google Ads está pidiendo agregar una forma de pago alternativa. Conviene agregarla hoy para que la cuenta no se frene."},{"id":"t6","c":"rojo","e":"Presupuesto","t":"Apagar las visitas al perfil de Instagram","d":"Bahía 79 · gastó $170.597 en el periodo y $7.690.000 en 3 años sin una venta medible.","b":"Marcar como hecho"},{"id":"t3","c":"rojo","e":"Creativo","t":"Cambiar la pieza «desde 150.000»","d":"Bahía 79 · gastó $95.684, 33 chats y 0 reservas.","b":"Copiar pedido de pieza","txt":"Pedido de pieza nueva · Bahía 79\nReemplaza: «desde 150.000» (33 chats, 0 reservas, $95.684 gastados).\nReferencia que sí vende: «Hospédate en Cartagena desde $150.000» (12 reservas).\nFormato: reel vertical para WhatsApp."},{"id":"t4","c":"verde","e":"Escalar","t":"Subir presupuesto al anuncio ganador","d":"Bahía 79 · «Hospédate desde $150.000» devolvió 19 veces lo gastado.","b":"Marcar como hecho"},{"id":"t5","c":"gris","e":"Reporte","t":"Enviar el reporte del 8 al 25 de diciembre","d":"Bahía 79 · ya está escrito. Solo falta enviarlo.","b":"Ir a Reportes","ir":"reportes"}],"reporte":"📊 *Reporte de anuncios · Bahía 79*\n📅 *Del 8 al 25 de diciembre de 2026*\n\n💰 *Vendido en total:* $18.957.600 (26 reservas)\n📣 *Gastado en Meta:* $928.870\n📣 *Gastado en Google:* $883.108\n📈 *Retorno de Meta:* 12,3 veces\n\n🏆 *El que más vende:* Hospédate en Cartagena desde $150.000 · 12 reservas · $7.751.600\n\n✅ *Novedad:* Meta ya volvió a entregar anuncios. Google sigue pidiendo otra forma de pago.\n\n✅ *Qué sigue:* subir presupuesto al ganador, cambiar la pieza «desde 150.000» y apagar las visitas al perfil de Instagram."};
  var PER = S ? S.per : '8 al 24 de diciembre', PERC = S ? S.perCorto : '8–24 dic';
  var TOT = S ? S.total : { g: 1602718, v: 18957600, r: 26 };
  var EST = S ? { meta: S.estMeta, google: S.estGoogle } : { meta: ['rojo', 'Meta frenada'], google: ['ambar', 'Google: pago'] };
  if (S) {
    S.ads.forEach(function (a, i) { if (ADS[i]) for (var k in a) ADS[i][k] = a[k]; });
    S.google.forEach(function (a, i) { if (GOOGLE[i]) for (var k in a) GOOGLE[i][k] = a[k]; });
    TAREAS = S.tareas; REPORTE = S.reporte;
  }
  var REGLAS = [
    { id: 'r1', t: 'No tocar una campaña antes de 15 días', d: 'Regla de Cristian Pandales: cambiar seguido rompe el aprendizaje. Mínimo 7 días y solo cambios puntuales.' },
    { id: 'r2', t: 'Avisar si un anuncio gasta y no vende en dos reportes', d: 'Marca «Cambiar pieza». No apaga nada solo.' },
    { id: 'r3', t: 'Proponer subir presupuesto si el retorno pasa de 10 veces', d: 'Umbral propuesto por Claude; falta que lo confirmes para cada cliente.' },
    { id: 'r4', t: 'Avisar el mismo día si falla un pago', d: 'Revisa el aviso de cuenta restringida en Meta y el de forma de pago en Google.' }
  ];
  var AGENTES = [
    { t: 'Juez diario de anuncios', d: 'Cruza gasto con reservas y dice qué apagar, mantener o escalar.', o: 'Usa la skill juez-anuncios para Bahía 79 con el rango de ayer y dime qué anuncios apagar, mantener o escalar.', est: ['ambar', 'Falta conectar Meta'] },
    { t: 'Reporte del 15 y del 30', d: 'Arma el reporte de WhatsApp de cada cliente con el formato de BeGrow.', o: 'Haz el reporte de anuncios de Bahía 79 de la última quincena con la skill reporte-anuncios-b79.', est: ['ambar', 'Falta conectar Meta'] },
    { t: 'Vigilante de pagos', d: 'Mira cada mañana si alguna cuenta quedó frenada por cobro.', o: 'Revisa si las cuentas de Meta Ads y Google Ads de Bahía 79 tienen avisos de pago o de cuenta restringida y dime qué hay que hacer.', est: ['verde', 'Se puede usar hoy'] },
    { t: 'Pedido de piezas', d: 'Convierte un anuncio que no vende en un pedido claro para diseño y video.', o: 'Con los anuncios de Bahía 79 que gastaron y no vendieron, escribe el pedido de pieza nueva para el equipo de video.', est: ['verde', 'Se puede usar hoy'] }
  ];
  var CONEX = [
    { t: 'Meta Ads', d: 'Gasto, anuncios y estado de la cuenta.', est: ['rojo', 'Desconectado'], p: 'En Claude Code escribe /mcp y elige «claude.ai Facebook ads mcp».' },
    { t: 'Google Ads', d: 'Campañas, clics y costo.', est: ['ambar', 'Solo por navegador'], p: 'Hoy se lee abriendo Google Ads en Chrome. No hay conexión directa instalada.' },
    { t: 'Hoja de reservas', d: 'Reservas confirmadas con el anuncio que las trajo.', est: ['verde', 'Conectada'], p: 'Se llena sola desde el bot de WhatsApp.' },
    { t: 'WhatsApp', d: 'Envío de reportes al cliente.', est: ['ambar', 'Manual'], p: 'El reporte se copia y se pega. El envío automático del 15 y 30 depende de Meta.' }
  ];
  var ACAD = [
    { t: 'Tu primera mañana', p: ['Abre «Hoy» y resuelve de arriba hacia abajo.', 'Entra a «Campañas» solo si una tarea lo pide.', 'Cierra enviando el reporte que esté pendiente.'] },
    { t: 'Cómo se prueba un anuncio', p: ['Una campaña tiene tres niveles: campaña, conjunto de anuncios y anuncio.', 'Se deja correr 15 días sin tocar.', 'Al día 15 se decide con datos: escalar, mantener o cambiar la pieza.'] },
    { t: 'Cómo entra un cliente nuevo', p: ['Conecta su cuenta de Meta y de Google en «Conexiones».', 'Define sus reglas en «Reglas».', 'Lanza el juez diario desde «Agentes».'] }
  ];

  var pend = function () { return TAREAS.filter(function (t) { return hechas.indexOf(t.id) < 0; }).length; };
  var AREAS = [
    ['hoy', 'Hoy', 'Lo urgente de tus cuentas, en orden. Resuelve de arriba hacia abajo.'], ['cuentas', 'Cuentas', 'Cada cliente con su semáforo.'],
    ['campanas', 'Campañas', 'Cada anuncio con su veredicto y el porqué.'], ['reglas', 'Reglas', 'Cuándo avisar, apagar o escalar.'],
    ['agentes', 'Agentes', 'Trabajo que Claude hace por ti.'], ['reportes', 'Reportes', 'Listos para enviar al cliente.'],
    ['conexiones', 'Conexiones', 'De dónde salen los datos.'], ['academia', 'Academia', 'Paso a paso de cada flujo.']
  ];
  var V = {
    hoy: function () {
      return '<div class="g g4">' + [['Cuentas activas', '1'], ['Pendientes hoy', String(pend())], ['Gastado ' + PERC, m(TOT.g)], ['Vendido ' + PERC, m(TOT.v)]].map(function (k) { return '<div class="c k"><small>' + k[0] + '</small><b>' + k[1] + '</b></div>'; }).join('') + '</div>' +
        '<div class="h2">Tu lista de hoy</div><div class="c lista">' + TAREAS.map(function (t, i) {
          var h = hechas.indexOf(t.id) >= 0;
          return '<div class="tarea' + (h ? ' hecha' : '') + '"><span class="num">' + (i + 1) + '</span><div>' + et(t.c, t.e) + '<b style="margin-top:7px">' + esc(t.t) + '</b><small>' + esc(t.d) + '</small></div>' +
            '<button class="b ' + (i === 0 && !h ? 'v' : '') + '" data-t="' + t.id + '">' + (h ? 'Deshacer' : esc(t.b)) + '</button></div>';
        }).join('') + '</div>';
    },
    cuentas: function () {
      return '<div class="muestra">Hoy solo Bahía 79 tiene datos reales. Al conectar un cliente nuevo aparece aquí con su semáforo.</div><div class="g g2">' +
        '<div class="c"><div class="fl" style="margin-top:0"><h3>Bahía 79</h3>' + et('ambar', 'Atención') + '</div><p>Aparta-hotel · Cartagena · Meta Ads y Google Ads</p>' +
        '<div class="g g3" style="margin-top:14px">' + [['Gastado', m(TOT.g)], ['Vendido', m(TOT.v)], ['Reservas', String(TOT.r)]].map(function (k) { return '<div class="k"><small>' + k[0] + '</small><b style="font-size:19px">' + k[1] + '</b></div>'; }).join('') + '</div>' +
        '<div class="fl"><span>' + et(EST.meta[0], EST.meta[1]) + ' ' + et(EST.google[0], EST.google[1]) + '</span><span><button class="b" data-ir="campanas">Ver campañas</button></span></div></div>' +
        '<div class="c" style="display:grid;place-items:center;text-align:center;border-style:dashed"><div><h3>Conectar otro cliente</h3><p style="margin:6px 0 14px">Necesitas su cuenta de Meta, la de Google y la hoja de ventas.</p><button class="b v" data-ir="conexiones">Ir a Conexiones</button></div></div></div>';
    },
    campanas: function () {
      var tg = ADS.reduce(function (s, a) { return s + a.g; }, 0), tv = ADS.reduce(function (s, a) { return s + a.v; }, 0), tr = ADS.reduce(function (s, a) { return s + a.r; }, 0), gg = GOOGLE.reduce(function (s, a) { return s + a.g; }, 0), gc = GOOGLE.reduce(function (s, a) { return s + a.c; }, 0);
      return '<div class="h2" style="margin-top:0">Meta Ads · Bahía 79 · ' + PER + '</div><div class="c lista sc"><table><thead><tr><th>Anuncio</th><th class="num-r">Gastó</th><th class="num-r">Vendió</th><th class="num-r">Reservas</th><th class="num-r">Costo por reserva</th><th>Veredicto</th></tr></thead><tbody>' +
        ADS.map(function (a) { return '<tr><td><b>' + esc(a.n) + '</b><small>' + esc(a.tipo) + ' · ' + esc(a.por) + '</small></td><td class="num-r">' + m(a.g) + '</td><td class="num-r">' + m(a.v) + '</td><td class="num-r">' + a.r + '</td><td class="num-r">' + (a.r ? m(a.g / a.r) : '—') + '</td><td>' + et(a.ver[0], a.ver[1]) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>Total con anuncio</td><td class="num-r">' + m(tg) + '</td><td class="num-r">' + m(tv) + '</td><td class="num-r">' + tr + '</td><td class="num-r">' + m(tg / tr) + '</td><td></td></tr></tbody></table></div>' +
        '<p style="font-size:12.5px;color:#6B6B6B;margin:10px 2px 0">Otras 12 reservas ($7.563.000) no tienen anuncio registrado.</p>' +
        '<div class="h2">Google Ads · Bahía 79 · ' + PER + '</div><div class="c lista sc"><table><thead><tr><th>Campaña</th><th class="num-r">Gastó</th><th class="num-r">Clics</th><th class="num-r">Costo por clic</th><th>Veredicto</th></tr></thead><tbody>' +
        GOOGLE.map(function (a) { return '<tr><td><b>' + esc(a.n) + '</b></td><td class="num-r">' + m(a.g) + '</td><td class="num-r">' + a.c + '</td><td class="num-r">' + m(a.cpc) + '</td><td>' + et(a.ver[0], a.ver[1]) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>Total</td><td class="num-r">' + m(gg) + '</td><td class="num-r">' + String(gc).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '</td><td class="num-r">' + m(gg / gc) + '</td><td></td></tr></tbody></table></div>' +
        '<p style="font-size:12.5px;color:#6B6B6B;margin:10px 2px 0">En Google no hay veredicto de venta: la medición de reservas no es confiable todavía.</p>';
    },
    reglas: function () {
      return '<div class="muestra">Las reglas avisan y proponen. Ninguna apaga ni cambia una campaña sola.</div><div class="c lista">' + REGLAS.map(function (r) {
        return '<div class="regla"><div><b>' + esc(r.t) + '</b><small>' + esc(r.d) + '</small></div><button class="sw" role="switch" aria-checked="' + !!reglasOn[r.id] + '" aria-label="' + esc(r.t) + '" data-r="' + r.id + '"></button></div>';
      }).join('') + '</div>';
    },
    agentes: function () {
      return '<div class="muestra">Cada agente es una orden lista para Claude Code. El botón la copia; tú la pegas en tu chat de Claude.</div><div class="g g2">' + AGENTES.map(function (a, i) {
        return '<div class="c"><div class="fl" style="margin-top:0"><h3>' + esc(a.t) + '</h3>' + et(a.est[0], a.est[1]) + '</div><p>' + esc(a.d) + '</p><div class="fl"><span></span><button class="b n" data-a="' + i + '">Copiar orden</button></div></div>';
      }).join('') + '</div>';
    },
    reportes: function () {
      return '<div class="g g2"><div class="c"><div class="fl" style="margin-top:0"><h3>Bahía 79 · ' + PER + '</h3>' + et('verde', 'Listo') + '</div><pre style="white-space:pre-wrap;font:inherit;font-size:13.5px;line-height:1.55;background:#F6F6F6;border-radius:12px;padding:14px;margin:12px 0 0">' + esc(REPORTE) + '</pre><div class="fl"><span></span><button class="b v" data-rep="1">Copiar para WhatsApp</button></div></div>' +
        '<div class="c"><h3>Próximo reporte</h3><p>30 de diciembre. Para que salga solo hace falta reconectar Meta Ads.</p><div class="fl"><span>' + et('ambar', 'Depende de Meta') + '</span><button class="b" data-ir="conexiones">Ver conexiones</button></div></div></div>';
    },
    conexiones: function () {
      return '<div class="g g2">' + CONEX.map(function (c) { return '<div class="c"><div class="fl" style="margin-top:0"><h3>' + esc(c.t) + '</h3>' + et(c.est[0], c.est[1]) + '</div><p>' + esc(c.d) + '</p><p style="margin-top:10px;color:#111"><b>Siguiente paso:</b> ' + esc(c.p) + '</p></div>'; }).join('') + '</div>';
    },
    academia: function () {
      return '<div class="g g3">' + ACAD.map(function (a) { return '<div class="c"><h3>' + esc(a.t) + '</h3>' + a.p.map(function (p, i) { return '<div class="paso"><i>' + (i + 1) + '</i><span>' + esc(p) + '</span></div>'; }).join('') + '</div>'; }).join('') + '</div>';
    }
  };

  var actual = 'hoy';
  function menu() {
    var h = AREAS.map(function (a) { return '<button type="button" data-v="' + a[0] + '"' + (a[0] === actual ? ' aria-current="page"' : '') + '><span>' + a[1] + '</span>' + (a[0] === 'hoy' && pend() ? '<span class="cta">' + pend() + '</span>' : '') + '</button>'; }).join('');
    $('#nav').innerHTML = '<div class="sep">Tu trabajo</div>' + h + '<div class="sep">Tu plata</div><button type="button" data-ext="../oficina/index.html?area=trafico"><span>BE Wallet</span></button>';
    $('#tabs').innerHTML = h;
  }
  function ir(v) {
    actual = V[v] ? v : 'hoy'; var a = AREAS.filter(function (x) { return x[0] === actual; })[0];
    $('#mig').textContent = 'BeGrow Team · Tráfico Pago'; $('#tit').textContent = a[1]; $('#pas').textContent = a[2];
    $('#v').innerHTML = V[actual](); menu(); history.replaceState(null, '', '#' + actual); window.scrollTo(0, 0);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button,a'); if (!b) return;
    if (b.id === 'salir') { e.preventDefault(); sessionStorage.removeItem('be_trafico_usuario'); location.href = 'entrar.html'; return; }
    var d = b.dataset;
    if (d.v) return ir(d.v); if (d.ir) return ir(d.ir); if (d.ext) { location.href = d.ext; return; }
    if (d.t) { var t = TAREAS.filter(function (x) { return x.id === d.t; })[0], i = hechas.indexOf(t.id);
      if (i >= 0) hechas.splice(i, 1); else { if (t.ir) return ir(t.ir); if (t.txt) copiar(t.txt, 'Copiado. Pégalo en WhatsApp.'); hechas.push(t.id); }
      localStorage.setItem('be_trafico_hechas', JSON.stringify(hechas)); return ir('hoy'); }
    if (d.r) { reglasOn[d.r] = !reglasOn[d.r]; localStorage.setItem('be_trafico_reglas', JSON.stringify(reglasOn)); b.setAttribute('aria-checked', !!reglasOn[d.r]); return aviso(reglasOn[d.r] ? 'Regla activada' : 'Regla apagada'); }
    if (d.a) return copiar(AGENTES[+d.a].o, 'Orden copiada. Pégala en Claude Code.');
    if (d.rep) return copiar(REPORTE, 'Reporte copiado. Pégalo en WhatsApp.');
  });
  $('#yo').textContent = yo; ir((location.hash || '#hoy').slice(1));
})();
