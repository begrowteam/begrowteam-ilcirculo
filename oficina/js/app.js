/* Oficina BeGrow · la app: menú, vistas, calendario, reportes, flujos y formularios.
   Todo en español y sin frameworks. Los datos se guardan en este navegador (localStorage). */
(function () {
  'use strict';
  if (!window.OF_SESION) return;
  const OF = window.OFICINA, U = OF.util, BG = window.BG, MU = window.MUESTRA;
  const P = new URLSearchParams(location.search);
  let areaId = P.get('area');
  if (!OF.areas[areaId]) areaId = 'trafico';
  const A = OF.areas[areaId];
  const KEY = 'bg_oficina_' + areaId + '_v2';
  const NEEDS_V = ['cpa_sube', 'frecuencia', 'revision_dias', 'gasto_mayor'];
  const NEEDS_V_PLACE = { cpa_sube: '20', frecuencia: '3.2', revision_dias: '2', gasto_mayor: '100000' };

  let S = cargar();
  let vista = P.get('vista');
  if (!A.vistas.some(v => v[0] === vista)) vista = A.vistas[0][0];
  const UI = {
    cli: 'todos', est: 'todos', calIso: U.hoy(), calModo: 'mes',
    repDesde: U.add(U.hoy(), -14), repHasta: U.hoy(), repCli: 'todos', repHTML: '', repTexto: '',
    flujo: null, msgRep: ''
  };

  function cargar() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const o = JSON.parse(raw); if (o && o.v === 1) return o; }
    } catch (e) { /* sigue con la muestra */ }
    return MU.generar(areaId);
  }
  function guardar() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar en este navegador.'); }
  }
  const $ = (s, r = document) => r.querySelector(s);
  const esc = U.esc;
  const nid = (pre) => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function toast(txt) {
    const t = $('#toast');
    t.textContent = txt; t.classList.add('ver');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('ver'), 2200);
  }
  function copiar(txt) {
    const fallback = () => {
      const t = document.createElement('textarea');
      t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      t.remove(); return ok;
    };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(txt).then(() => true, () => fallback());
    }
    return Promise.resolve(fallback());
  }
  const cli = id => U.cli(S.clientes, id);
  const clienteOpts = (sel, todos) => (todos ? '<option value="todos">Todos los clientes</option>' : '') +
    S.clientes.map(c => '<option value="' + esc(c.id) + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.nombre) + '</option>').join('');
  const tipoCli = c => (BG.clientes[c.tipo] ? BG.clientes[c.tipo].n : c.tipo);
  const imgOf = p => p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '<span class="tile">' + esc((cli(p.cliente).nombre || '?').charAt(0)) + '</span>';
  const ESTADO_CLI = { activo: 'Activo', prueba: 'En prueba', renovacion: 'Renovación', pausa: 'En pausa' };

  // ---------- Menú ----------
  function pintarMenu() {
    const oficios = OF.orden.map(k => {
      const o = OF.areas[k];
      return '<a class="m-otro ' + (k === areaId ? 'on' : '') + '" href="?area=' + k + '"><img src="../img/sellos/' + o.sello + '-s.png" alt=""><span>' + esc(o.corto || o.nombre) + '</span></a>';
    }).join('');
    $('#menu').innerHTML =
      '<div class="m-marca"><img src="../img/be-tinta.svg" alt="BeGrow Team" class="m-be"></div>' +
      '<div class="m-otros m-arriba"><div class="m-cap">Oficios</div>' + oficios + '</div>' +
      '<div class="m-of"><div><div class="m-rol">Oficina · ' + esc(A.rol) + '</div><div class="m-nom">' + esc(A.corto || A.nombre) + '</div><div class="m-yo">' + esc(window.OF_SESION.nombre) + ' · <button type="button" class="link" data-act="salir">Salir</button></div></div></div>' +
      '<nav class="m-nav">' + A.vistas.map(v => '<button type="button" data-vista="' + v[0] + '" class="' + (v[0] === vista ? 'on' : '') + '">' + esc(v[1]) + '</button>').join('') + '</nav>' +
      '<div class="m-pie"><button type="button" class="m-btn" data-act="restaurar">Restaurar muestra</button>' +
      '<p>Los datos se guardan solo en este navegador.</p></div>';
  }

  // ---------- Cabecera ----------
  function tituloVista() {
    const lab = (A.vistas.find(v => v[0] === vista) || [])[1] || '';
    if (vista === 'creativos' || vista === 'piezas' || vista === 'tickets') return { t: A.piezas.titulo, s: A.piezas.sub, nuevo: A.piezas.nuevo };
    if (vista === 'recompensas') return { t: 'Recompensas', s: 'Cada entrega suma fichas. Sube de nivel, gira la ruleta del bono y mira cómo vas frente a tu equipo.' };
    if (vista === 'calendario') return { t: A.calTitulo, s: A.calSub, nuevo: 'Nuevo evento' };
    if (vista === 'clientes') return { t: 'Clientes', s: 'Las cuentas que maneja la oficina, con su paquete y su estado.', nuevo: 'Nuevo cliente' };
    if (vista === 'flujos') return { t: 'Flujos de trabajo', s: 'Los flujos que se usan todo el tiempo: reporte diario, quincenal y mensual. Enciéndelos o envíalos a tu Claude para que los haga por ti.', nuevo: 'Nuevo flujo' };
    if (vista === 'reportes') return { t: 'Reportes', s: 'Elige cliente y fechas, genera el reporte y mándalo en PDF o por WhatsApp.' };
    if (vista === 'conexiones') return { t: 'Conexiones', s: 'Las cuentas que la oficina necesita para trabajar solo.' };
    if (vista === 'brandkits') return { t: 'Brand kits', s: 'Colores, letras y usos de la marca de cada cliente.' };
    if (vista === 'hoy') return { t: 'Hoy', s: 'Lo que pide tu atención primero, en un solo vistazo.' };
    if (A.listas && A.listas[vista]) return { t: A.listas[vista].titulo, s: A.listas[vista].sub };
    return { t: lab, s: '' };
  }
  function pintarMain() {
    const tv = tituloVista();
    const boton = tv.nuevo ? '<button type="button" class="btn" data-act="' + (vista === 'calendario' ? 'nuevo-evento' : vista === 'clientes' ? 'nuevo-cliente' : vista === 'flujos' ? 'flujo-nuevo' : 'nueva-pieza') + '">' + esc(tv.nuevo) + '</button>' : '';
    $('#main').innerHTML =
      '<div class="banda">Datos de muestra para ver cómo funciona. Ningún dato sale de este navegador.</div>' +
      (window.WALLET ? window.WALLET.html(S, areaId, vista !== 'hoy') : '') +
      '<header class="top"><div><div class="migaja">' + esc(A.nombre) + '</div><h1 class="bodo">' + esc(tv.t) + '</h1>' +
      (tv.s ? '<p class="sub">' + esc(tv.s) + '</p>' : '') + '</div><div class="acc">' + boton + '</div></header>' +
      '<div class="cuerpo">' + contenidoVista() + '</div>';
  }
  function render() { pintarMenu(); pintarMain(); if (vista === 'recompensas' && window.RECOMP) window.RECOMP.init(); if (window.WALLET) window.WALLET.init(); }

  function contenidoVista() {
    switch (vista) {
      case 'hoy': return hoyView();
      case 'creativos': case 'piezas': case 'tickets': return A.piezas.tipo === 'galeria' ? galeriaView() : kanbanView();
      case 'recompensas': return window.RECOMP ? window.RECOMP.html() : '<p class="vacio">No se pudo cargar Recompensas.</p>';
      case 'calendario': return calView();
      case 'reportes': return repView();
      case 'flujos': return flujosView();
      case 'clientes': return clientesView();
      case 'conexiones': return conexView();
      case 'brandkits': return brandView();
      case 'tareas': return tareasView();
      default:
        if (A.listas && A.listas[vista]) return listaView(A.listas[vista]);
        return hoyView();
    }
  }

  // ---------- Hoy ----------
  function hoyView() {
    const h = A.hoy(S);
    let html = (A.id === 'trafico' ? sistemaVivo(h) : '') + '<div class="kpis">' + h.kpis.map(k => '<div class="kpi"><div class="kpi-t">' + esc(k.t) + '</div><div class="kpi-v">' + esc(k.v) + '</div><div class="kpi-s">' + esc(k.s) + '</div></div>').join('') + '</div>';
    html += '<h2 class="sec bodo">Avisos</h2>';
    html += h.avisos.length
      ? '<div class="avisos">' + h.avisos.map(av => {
          const pieza = av.pieza ? ' data-id="' + esc(av.pieza) + '"' : '';
          return '<article class="aviso t-' + esc(av.tono) + '">' +
            (av.img ? '<img src="' + esc(av.img) + '" alt="" loading="lazy">' : '<span class="aviso-ico"></span>') +
            '<div class="aviso-b"><div class="aviso-cli">' + esc(av.cliente || '') + '</div><h3>' + esc(av.t) + '</h3><p>' + esc(av.txt || '') + '</p>' +
            (av.pieza ? '<button type="button" class="link" data-act="ver-pieza"' + pieza + '>Ver creativo</button>' : '') +
            '</div></article>';
        }).join('') + '</div>'
      : '<p class="vacio">Sin avisos por ahora. Todo va en orden.</p>';
    if (h.tabla) html += tablaClientesHoy(h.tabla);
    html += '<h2 class="sec bodo">Tareas de hoy</h2>' + tareasLista();
    return html;
  }
  // ---------- Panel animado: varias cuentas · flujos · reportes ----------
  function sistemaVivo(h) {
    const filas = (h.tabla && h.tabla.length ? h.tabla : []).slice(0, 6);
    const cuentas = filas.length ? filas : S.clientes.slice(0, 6).map(c => ({ nombre: c.nombre, gasto: 0, res: 0, ok: null }));
    const lista = cuentas.map((f, i) => '<li class="sv-c" style="--i:' + i + '"><span class="sv-pt ' + (f.ok === false ? 'mal' : f.ok ? 'ok' : '') + '"></span><b>' + esc(f.nombre) + '</b><small>' + (f.gasto ? U.money(f.gasto) : 'Conectada') + '</small></li>').join('');
    const nodos = ['Cada 15 días', 'Lee las cuentas', 'Revisa costos', 'Apaga lo flojo', 'Envía reporte'];
    const flujo = nodos.map((n, i) => '<div class="sv-n" style="--i:' + i + '"><span class="sv-num">' + (i + 1) + '</span>' + n + '</div>' + (i < nodos.length - 1 ? '<i class="sv-l" style="--i:' + i + '"></i>' : '')).join('');
    const reps = cuentas.slice(0, 4).map((f, i) => '<div class="sv-r" style="--i:' + i + '"><b>' + esc(f.nombre) + '</b><span>Reporte enviado</span><em>Listo</em></div>').join('');
    return '<section class="sv"><div class="sv-cab"><span class="sv-tag">Sistema en vivo</span><h2>Todas tus cuentas, <i>una sola pantalla.</i></h2><p>Conectas las cuentas, el sistema corre los flujos y cada cliente recibe su reporte sin que tengas que abrir cada plataforma.</p></div>' +
      '<div class="sv-g"><div class="sv-p"><div class="sv-h"><i></i><i></i><i></i><span>Cuentas conectadas</span></div><ul class="sv-cs">' + lista + '</ul></div>' +
      '<div class="sv-p sv-w"><div class="sv-h"><i></i><i></i><i></i><span>Flujo de trabajo · corriendo</span></div><div class="sv-fl">' + flujo + '</div><div class="sv-bar"><b></b></div></div>' +
      '<div class="sv-p"><div class="sv-h"><i></i><i></i><i></i><span>Reportes a clientes</span></div><div class="sv-rs">' + reps + '</div></div></div></section>';
  }
  function tablaClientesHoy(filas) {
    const tot = filas.reduce((a, f) => ({ g: a.g + f.gasto, r: a.r + f.res }), { g: 0, r: 0 });
    return '<h2 class="sec bodo">Cifras de los últimos 7 días por cliente</h2>' +
      '<div class="tabla-w"><table class="tabla"><thead><tr><th>Cliente</th><th class="n">Gasto</th><th class="n">Resultados</th><th class="n">Costo por resultado</th><th class="n">Objetivo</th><th>Estado</th></tr></thead><tbody>' +
      filas.map(f => '<tr><td>' + esc(f.nombre) + '</td><td class="n">' + U.money(f.gasto) + '</td><td class="n">' + U.num(f.res) + '</td><td class="n">' + (f.res ? U.money(f.cpa) : '—') + '</td><td class="n">' + (f.obj ? U.money(f.obj) : '—') + '</td><td>' +
        (f.ok === null ? '<span class="chip nd">Sin datos</span>' : f.ok ? '<span class="chip ok">Bien</span>' : '<span class="chip mal">Revisar</span>') + '</td></tr>').join('') +
      '<tr class="total"><td>TOTAL</td><td class="n">' + U.money(tot.g) + '</td><td class="n">' + U.num(tot.r) + '</td><td class="n">' + (tot.r ? U.money(tot.g / tot.r) : '—') + '</td><td></td><td></td></tr>' +
      '</tbody></table></div>';
  }
  function tareasLista() {
    return '<ul class="tareas">' + S.tareas.map(t => '<li class="' + (t.hecha ? 'hecha' : '') + '"><label><input type="checkbox" data-act="tarea" data-id="' + esc(t.id) + '"' + (t.hecha ? ' checked' : '') + '> <span>' + esc(t.t) + '</span></label><button type="button" class="x" data-act="tarea-borrar" data-id="' + esc(t.id) + '" aria-label="Quitar">×</button></li>').join('') +
      '</ul><form class="linea-form" data-form="tarea"><input name="t" placeholder="Nueva tarea" required><button class="btn sm" type="submit">Agregar</button></form>';
  }
  function tareasView() {
    return '<div class="panel">' + tareasLista() + '</div>';
  }

  // ---------- Creativos (galería de trafico) ----------
  function galeriaView() {
    const filt = S.piezas.filter(p => (UI.cli === 'todos' || p.cliente === UI.cli) && (UI.est === 'todos' || U.semaforo(p, cli(p.cliente)) === UI.est));
    const conteo = k => S.piezas.filter(p => (UI.cli === 'todos' || p.cliente === UI.cli) && U.semaforo(p, cli(p.cliente)) === k).length;
    const chips = [['todos', 'Todos', S.piezas.filter(p => UI.cli === 'todos' || p.cliente === UI.cli).length], ['ganando', 'Ganando', conteo('ganando')], ['estable', 'Estable', conteo('estable')], ['cambiar', 'Cambiar', conteo('cambiar')]];
    let html = '<div class="barra"><select class="sel" data-filtro="cli" aria-label="Cliente">' + clienteOpts(UI.cli, true) + '</select>' +
      '<div class="chips">' + chips.map(c => '<button type="button" class="chip-f ' + (UI.est === c[0] ? 'on' : '') + '" data-act="filtro-est" data-est="' + c[0] + '">' + c[1] + ' <b>' + c[2] + '</b></button>').join('') + '</div></div>';
    if (!filt.length) return html + '<p class="vacio">No hay creativos con ese filtro.</p>';
    html += '<div class="galeria">' + filt.map(p => {
      const cl = cli(p.cliente);
      const sm = U.semaforo(p, cl);
      const m = U.metricas(U.enRango(p.dias, U.add(U.hoy(), -13), U.hoy()));
      return '<article class="pieza" data-act="ver-pieza" data-id="' + esc(p.id) + '" tabindex="0">' +
        '<div class="pieza-img">' + imgOf(p) + '<span class="sem sem-' + U.SEM[sm].c + '">' + U.SEM[sm].t + '</span></div>' +
        '<div class="pieza-b"><div class="pieza-cli">' + esc(cl.nombre) + ' · ' + esc(p.plataforma || '') + '</div><h3>' + esc(p.titulo) + '</h3>' +
        '<dl class="mets"><div><dt>CTR</dt><dd>' + (m.i ? U.pct(m.ctr) : '—') + '</dd></div><div><dt>Costo por resultado</dt><dd>' + (m.r ? U.money(m.cpa) : '—') + '</dd></div>' +
        '<div><dt>Gasto 14 días</dt><dd>' + U.money(m.g) + '</dd></div><div><dt>Resultados</dt><dd>' + U.num(m.r) + '</dd></div>' +
        '<div><dt>Días activo</dt><dd>' + (p.dias ? p.dias.length : 0) + '</dd></div><div><dt>Frecuencia</dt><dd>' + (m.al ? U.dec(m.freq) : '—') + '</dd></div></dl></div></article>';
    }).join('') + '</div>';
    return html;
  }
  function recomendacion(sm, m) {
    if (sm === 'ganando') return 'Duplica el conjunto y sube el presupuesto un 20 % si el costo se mantiene 3 días.';
    if (sm === 'cambiar' && m.freq >= 3.2) return 'La misma gente lo ve muchas veces. Prueba un gancho nuevo con la misma oferta y pausa este.';
    if (sm === 'cambiar') return 'El costo por resultado está por encima del objetivo. Cambia el gancho (los primeros 3 segundos) y la oferta.';
    if (sm === 'estable') return 'Déjalo correr. Si la frecuencia sube sobre 2,8, ten listo el reemplazo.';
    return 'Sin datos suficientes. Espera 3 días de gasto antes de decidir.';
  }
  function grafica(dias, obj) {
    const W = 640, H = 220, pad = 30, n = dias.length;
    if (!n) return '<p class="vacio">Sin datos todavía.</p>';
    const maxR = Math.max(1, ...dias.map(d => d.r));
    const cpas = dias.map(d => d.r ? d.g / d.r : null);
    const maxC = Math.max(obj || 0, ...cpas.filter(Boolean), 1) * 1.1;
    const x = i => pad + i * (W - 2 * pad) / n;
    const bw = (W - 2 * pad) / n * 0.55;
    const y = v => H - pad - (v / maxC) * (H - 2 * pad);
    let bars = dias.map((d, i) => '<rect x="' + (x(i) + 2).toFixed(1) + '" y="' + (H - pad - d.r / maxR * (H - 2 * pad)).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (d.r / maxR * (H - 2 * pad)).toFixed(1) + '" rx="2" fill="#EA5228" opacity=".85"><title>' + U.corta(d.f) + ': ' + d.r + ' resultados</title></rect>').join('');
    const pts = cpas.map((c, i) => c === null ? null : (x(i) + bw / 2 + 2).toFixed(1) + ',' + y(c).toFixed(1)).filter(Boolean).join(' ');
    const line = pts ? '<polyline points="' + pts + '" fill="none" stroke="#1B1512" stroke-width="2"/>' : '';
    const objL = obj ? '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + y(obj).toFixed(1) + '" y2="' + y(obj).toFixed(1) + '" stroke="#6d625a" stroke-dasharray="5 5"/>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="graf" role="img" aria-label="Resultados y costo de 14 días">' +
      '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + (H - pad) + '" y2="' + (H - pad) + '" stroke="#d9d0bd"/>' + bars + line + objL +
      '<text x="' + pad + '" y="' + (H - 8) + '" class="ax">' + U.corta(dias[0].f) + '</text><text x="' + (W - pad) + '" y="' + (H - 8) + '" text-anchor="end" class="ax">' + U.corta(dias[n - 1].f) + '</text></svg>' +
      '<div class="leyenda"><span><i class="lg-bar"></i> Resultados por día</span><span><i class="lg-line"></i> Costo por resultado</span><span><i class="lg-dash"></i> Objetivo</span></div>';
  }
  function ordenHTML(p, cl) {
    return '<div class="orden"><label class="lbl">Orden para Claude Code</label><div class="orden-r"><select class="sel" id="orden-sel">' +
      A.boosters.map((b, i) => '<option value="' + i + '">' + esc(b.t) + ' · ' + esc(b.d) + '</option>').join('') +
      '</select><button type="button" class="btn sm" data-act="copiar-orden" data-id="' + esc(p.id) + '">Copiar orden</button></div></div>';
  }
  function ordenTexto(idx, p, cl) {
    const b = A.boosters[idx] || A.boosters[0];
    const tipo = tipoCli(cl), ciudad = (BG.clientes[cl.tipo] || {}).ciudad || '';
    const txt = b.p.replace(/\[CLIENTE\]/g, cl.nombre).replace(/\[TIPO\]/g, tipo).replace(/\[CIUDAD\]/g, ciudad || 'su ciudad')
      .replace(/\[PRESUPUESTO\]/g, U.money(cl.presupuesto)).replace(/\[OBJETIVO\]/g, 'más resultados').replace(/\[TEMA\]/g, p.titulo).replace(/\[PRODUCTO\]/g, p.titulo);
    let extra = '\n\nPieza: "' + p.titulo + '" (cliente ' + cl.nombre + ')';
    if (p.dias && p.dias.length) {
      const m = U.metricas(U.enRango(p.dias, U.add(U.hoy(), -13), U.hoy()));
      extra += '. Últimos 14 días: CTR ' + U.pct(m.ctr) + ', costo por resultado ' + U.money(m.cpa) + ', frecuencia ' + U.dec(m.freq) + '.';
    }
    return txt + extra;
  }
  function abrirPieza(id) {
    const p = S.piezas.find(x => x.id === id);
    if (!p) return;
    const cl = cli(p.cliente);
    if (A.piezas.tipo === 'galeria') {
      const sm = U.semaforo(p, cl);
      const m = U.metricas(U.enRango(p.dias, U.add(U.hoy(), -13), U.hoy()));
      const dias14 = U.enRango(p.dias, U.add(U.hoy(), -13), U.hoy());
      abrirModal('<div class="det"><div class="det-img">' + imgOf(p) + '</div><div class="det-b">' +
        '<div class="pieza-cli">' + esc(cl.nombre) + ' · ' + esc(p.plataforma || '') + '</div><h2 class="bodo">' + esc(p.titulo) + '</h2>' +
        '<span class="sem sem-' + U.SEM[sm].c + ' grande">' + U.SEM[sm].t + '</span>' +
        '<p class="reco"><b>Qué hacer:</b> ' + esc(recomendacion(sm, m)) + '</p>' +
        '<dl class="mets grande"><div><dt>Gasto 14 días</dt><dd>' + U.money(m.g) + '</dd></div><div><dt>Resultados</dt><dd>' + U.num(m.r) + '</dd></div><div><dt>Costo por resultado</dt><dd>' + (m.r ? U.money(m.cpa) : '—') + '</dd></div><div><dt>Objetivo</dt><dd>' + (cl.cpaObj ? U.money(cl.cpaObj) : '—') + '</dd></div><div><dt>CTR</dt><dd>' + (m.i ? U.pct(m.ctr) : '—') + '</dd></div><div><dt>Frecuencia</dt><dd>' + (m.al ? U.dec(m.freq) : '—') + '</dd></div></dl>' +
        '<h3 class="lbl">Últimos 14 días</h3>' + grafica(dias14, cl.cpaObj) + ordenHTML(p, cl) +
        '<div class="acc-m"><button type="button" class="btn ghost" data-act="cerrar">Cerrar</button></div></div></div>');
    } else {
      abrirModal('<div class="det"><div class="det-img">' + imgOf(p) + '</div><div class="det-b">' +
        '<div class="pieza-cli">' + esc(cl.nombre) + '</div><h2 class="bodo">' + esc(p.titulo) + '</h2>' +
        '<form data-form="pieza-editar" data-id="' + esc(p.id) + '" class="form">' +
        '<label>Etapa<select name="estado" class="sel">' + A.columnas.map(c => '<option value="' + c[0] + '"' + (c[0] === p.estado ? ' selected' : '') + '>' + esc(c[1]) + '</option>').join('') + '</select></label>' +
        '<label>Fecha<input type="date" name="fecha" value="' + esc(p.fecha || '') + '"></label>' +
        '<label>Título<input name="titulo" value="' + esc(p.titulo) + '"></label>' +
        '<div class="acc-m"><button type="button" class="btn ghost" data-act="pieza-borrar" data-id="' + esc(p.id) + '">Eliminar</button><button class="btn" type="submit">Guardar</button></div></form>' +
        ordenHTML(p, cl) + '</div></div>');
    }
  }

  // ---------- Kanban (piezas de otros oficios) ----------
  function kanbanView() {
    const filtro = S.clientes.length ? '<select class="sel" data-filtro="cli" aria-label="Cliente">' + clienteOpts(UI.cli, true) + '</select>' : '';
    const cols = A.columnas.map(([k, t]) => {
      const items = S.piezas.filter(p => p.estado === k && (UI.cli === 'todos' || p.cliente === UI.cli));
      return '<section class="col" data-dia-tipo="col" data-col="' + k + '"><header class="col-h">' + esc(t) + ' <span>' + items.length + '</span></header>' +
        items.map(p => '<article class="tarjeta" draggable="true" data-dnd="pz" data-id="' + esc(p.id) + '" data-act="ver-pieza">' +
          '<div class="tarj-img">' + imgOf(p) + '</div><div class="tarj-b"><h4>' + esc(p.titulo) + '</h4><p>' + esc(cli(p.cliente).nombre) + '</p>' +
          '<p class="meta">' + (p.fecha ? 'Fecha ' + U.corta(p.fecha) : '') + (p.valor ? ' · ' + U.money(p.valor) : '') + '</p></div></article>').join('') +
        (items.length ? '' : '<p class="vacio sm">Arrastra aquí</p>') + '</section>';
    }).join('');
    return '<div class="barra">' + filtro + '<span class="ayuda">Arrastra una tarjeta a otra columna o ábrela para cambiar su etapa.</span></div><div class="kanban">' + cols + '</div>';
  }

  // ---------- Calendario ----------
  function calView() {
    const hoy = U.hoy();
    const tipos = A.calTipos || {};
    const celda = (iso, extra) => {
      const d = Number(iso.slice(8, 10));
      const ev = S.calendario.filter(e => e.fecha === iso);
      return '<div class="dia' + (iso === hoy ? ' hoy' : '') + (extra || '') + '" data-dia="' + iso + '"><span class="num">' + (UI.calModo === 'semana' ? U.corta(iso) : d) + '</span>' +
        ev.map(e => {
          const pz = e.pieza ? S.piezas.find(p => p.id === e.pieza) : null;
          return '<button type="button" class="ev ev-' + esc(e.tipo) + '" draggable="true" data-dnd="ev" data-id="' + esc(e.id) + '" data-act="editar-evento">' +
            (pz && pz.img ? '<img src="' + esc(pz.img) + '" alt="">' : '') +
            '<span>' + esc(e.texto || (tipos[e.tipo] || '')) + '</span></button>';
        }).join('') + '</div>';
    };
    const cabecera = '<div class="cal-h">Lun</div><div class="cal-h">Mar</div><div class="cal-h">Mié</div><div class="cal-h">Jue</div><div class="cal-h">Vie</div><div class="cal-h">Sáb</div><div class="cal-h">Dom</div>';
    let titulo, cuerpo;
    if (UI.calModo === 'semana') {
      const dow = (new Date(UI.calIso + 'T12:00').getDay() + 6) % 7;
      const lunes = U.add(UI.calIso, -dow);
      const dias = [0, 1, 2, 3, 4, 5, 6].map(k => U.add(lunes, k));
      titulo = 'Semana del ' + U.corta(dias[0]) + ' al ' + U.corta(dias[6]) + ' de ' + dias[6].slice(0, 4);
      cuerpo = '<div class="cal semana">' + cabecera + dias.map(d => celda(d, ' en-semana')).join('') + '</div>';
    } else {
      const [y, m] = UI.calIso.split('-').map(Number);
      const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
      const n = new Date(y, m, 0).getDate();
      let celdas = '';
      for (let i = 0; i < offset; i++) celdas += '<div class="dia vacio-d"></div>';
      for (let d = 1; d <= n; d++) celdas += celda(y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'));
      titulo = U.mesTxt(UI.calIso);
      cuerpo = '<div class="cal">' + cabecera + celdas + '</div>';
    }
    const leyenda = Object.keys(tipos).map(k => '<span class="ley ev-' + k + '">' + esc(tipos[k]) + '</span>').join('');
    const modo = '<div class="seg"><button type="button" class="' + (UI.calModo === 'mes' ? 'on' : '') + '" data-act="cal-modo" data-modo="mes">Mes</button><button type="button" class="' + (UI.calModo === 'semana' ? 'on' : '') + '" data-act="cal-modo" data-modo="semana">Semana</button></div>';
    return '<div class="cal-top"><div class="cal-nav"><button type="button" class="btn ghost sm" data-act="mes-prev" aria-label="Anterior">‹</button><h2 class="bodo">' + esc(titulo) + '</h2><button type="button" class="btn ghost sm" data-act="mes-next" aria-label="Siguiente">›</button><button type="button" class="btn ghost sm" data-act="mes-hoy">Hoy</button></div>' +
      '<div class="cal-tools">' + modo + '</div></div><div class="leyendas">' + leyenda + '</div>' +
      '<div class="cal-w">' + cuerpo + '</div>' +
      '<p class="ayuda">En el celular toca un evento para cambiar su día. Arrástralo en el computador.</p>';
  }
  function abrirEvento(id) {
    const e = id ? S.calendario.find(x => x.id === id) : { fecha: UI.calIso.length === 10 ? U.hoy() : U.hoy(), cliente: S.clientes[0] ? S.clientes[0].id : '', pieza: '', tipo: Object.keys(A.calTipos || {})[0] || '', texto: '' };
    if (!e) return;
    const tipos = A.calTipos || {};
    abrirModal('<h2 class="bodo">' + (id ? 'Editar evento' : 'Nuevo evento') + '</h2>' +
      '<form class="form" data-form="evento" data-id="' + esc(id || '') + '">' +
      '<label>Fecha<input type="date" name="fecha" value="' + esc(e.fecha) + '" required></label>' +
      '<label>Cliente<select name="cliente" class="sel">' + clienteOpts(e.cliente, false) + '</select></label>' +
      '<label>Pieza<select name="pieza" class="sel"><option value="">Sin pieza</option>' + S.piezas.map(p => '<option value="' + esc(p.id) + '"' + (p.id === e.pieza ? ' selected' : '') + '>' + esc(p.titulo) + '</option>').join('') + '</select></label>' +
      (Object.keys(tipos).length ? '<label>Tipo<select name="tipo" class="sel">' + Object.keys(tipos).map(k => '<option value="' + k + '"' + (k === e.tipo ? ' selected' : '') + '>' + esc(tipos[k]) + '</option>').join('') + '</select></label>' : '') +
      '<label>Texto<input name="texto" value="' + esc(e.texto || '') + '" placeholder="Ej.: Montar el reel del menú"></label>' +
      '<div class="acc-m">' + (id ? '<button type="button" class="btn ghost" data-act="evento-borrar" data-id="' + esc(id) + '">Quitar</button>' : '<span></span>') +
      '<button class="btn" type="submit">Guardar</button></div></form>');
  }

  // ---------- Reportes (trafico) ----------
  function construirReporte(clientes, desde, hasta) {
    let html = '', texto = '';
    clientes.forEach(c => {
      const pz = S.piezas.filter(p => p.cliente === c.id).map(p => {
        const m = U.metricas(U.enRango(p.dias, desde, hasta));
        return { p, m, sm: U.semaforo(p, c) };
      }).filter(x => x.m.g > 0);
      const tot = U.metricas([].concat(...pz.map(x => U.enRango(x.p.dias, desde, hasta))));
      const mejores = pz.filter(x => x.m.r).sort((a, b) => a.m.cpa - b.m.cpa).slice(0, 3);
      const peores = pz.filter(x => x.sm === 'cambiar').sort((a, b) => b.m.cpa - a.m.cpa).slice(0, 3);
      const reco = [];
      if (mejores[0]) reco.push('Escalar "' + mejores[0].p.titulo + '": es el que más barato trae resultados.');
      if (peores[0]) reco.push('Cambiar "' + peores[0].p.titulo + '": hay que sustituirlo por una pieza nueva.');
      if (tot.freq >= 3) reco.push('La frecuencia está alta (' + U.dec(tot.freq) + '): conviene rotar los creativos.');
      if (!reco.length) reco.push('Seguir igual y revisar de nuevo en la próxima quincena.');
      const creat = (lista) => lista.length ? '<div class="rep-cr">' + lista.map(x => '<div class="rep-c">' + (x.p.img ? '<img src="' + esc(x.p.img) + '" alt="">' : '') + '<div><b>' + esc(x.p.titulo) + '</b><br>' + U.money(x.m.g) + ' · ' + U.num(x.m.r) + ' resultados · ' + (x.m.r ? U.money(x.m.cpa) : 'sin resultados') + ' por resultado</div></div>').join('') + '</div>' : '<p>Sin datos en este periodo.</p>';
      html += '<section class="rep"><header class="rep-h"><img src="../img/be-tinta.svg" alt="BeGrow Team" class="rep-be"><div class="rep-m"><div>Reporte de anuncios</div><div>' + U.larga(desde) + ' al ' + U.larga(hasta) + '</div></div></header>' +
        '<h1 class="bodo rep-t">' + esc(c.nombre) + '</h1>' +
        '<div class="rep-k"><div><span>Inversión</span><b>' + U.money(tot.g) + '</b></div><div><span>Resultados</span><b>' + U.num(tot.r) + '</b></div><div><span>Costo por resultado</span><b>' + (tot.r ? U.money(tot.cpa) : '—') + '</b></div><div><span>Alcance</span><b>' + U.num(tot.al) + '</b></div></div>' +
        '<h2 class="bodo">Lo que mejor funciona</h2>' + creat(mejores) +
        '<h2 class="bodo">Lo que hay que cambiar</h2>' + creat(peores) +
        '<h2 class="bodo">Recomendaciones</h2><ul class="rep-l">' + reco.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' +
        '<footer class="rep-f">BeGrow Team · Generado el ' + U.larga(U.hoy()) + '</footer></section>';
      texto += (texto ? '\n\n' : '') + 'Reporte de anuncios · ' + c.nombre + '\nPeriodo: ' + U.corta(desde) + ' al ' + U.corta(hasta) +
        '\nInversión: ' + U.money(tot.g) + '\nResultados: ' + U.num(tot.r) + '\nCosto por resultado: ' + (tot.r ? U.money(tot.cpa) : '—') +
        (mejores[0] ? '\nQué funciona: ' + mejores[0].p.titulo : '') + (peores[0] ? '\nPara cambiar: ' + peores[0].p.titulo : '') +
        '\nPróximo paso: ' + reco[0];
    });
    return { html, texto };
  }
  function repView() {
    const form = '<form class="panel rep-form" data-form="reporte"><div class="campos">' +
      '<label>Cliente<select name="cli" class="sel" data-rep="cli">' + clienteOpts(UI.repCli, true) + '</select></label>' +
      '<label>Desde<input type="date" name="desde" value="' + UI.repDesde + '" data-rep="desde"></label>' +
      '<label>Hasta<input type="date" name="hasta" value="' + UI.repHasta + '" data-rep="hasta"></label>' +
      '<button class="btn" type="submit">Generar reporte</button></div>' +
      '<div class="rapidos"><button type="button" class="btn ghost sm" data-act="rep-rapido" data-d="14">Últimos 14 días</button><button type="button" class="btn ghost sm" data-act="rep-rapido" data-d="7">Últimos 7 días</button><button type="button" class="btn ghost sm" data-act="rep-quincena">Quincena actual</button></div></form>';
    let prev = '';
    if (UI.repHTML) {
      prev = '<div class="rep-acc"><button type="button" class="btn" data-act="rep-pdf">Descargar PDF</button><button type="button" class="btn claro" data-act="rep-wa">Enviar por WhatsApp</button><span class="ayuda">En el PDF elige "Guardar como PDF" en el diálogo de impresión.</span></div>' +
        '<div class="rep-prev">' + UI.repHTML + '</div>';
    } else {
      prev = '<p class="vacio">Elige cliente y fechas, luego toca Generar reporte.</p>';
    }
    if (UI.msgRep) prev = '<p class="ok-m">' + esc(UI.msgRep) + '</p>' + prev;
    return form + prev + '<p class="ayuda">¿Quieres que se mande solo el 15 y el 30? Ve a <button type="button" class="link" data-vista="flujos">Flujos</button>.</p>';
  }

  // ---------- Flujos ----------
  function flujosView() {
    if (!S.flujos.length) return '<p class="vacio">Aún no hay flujos. Crea uno desde una plantilla.</p>';
    if (!UI.flujo || !S.flujos.find(f => f.id === UI.flujo)) UI.flujo = S.flujos[0].id;
    const f = S.flujos.find(x => x.id === UI.flujo);
    const lista = '<div class="flujos-l">' + S.flujos.map(x => '<button type="button" class="flujo-c ' + (x.id === f.id ? 'on' : '') + '" data-act="flujo-sel" data-id="' + esc(x.id) + '"><span class="sw ' + (x.activo ? 'on' : '') + '"></span><span><b>' + esc(x.nombre) + '</b><br><small>' + (x.activo ? 'Encendido' : 'Apagado') + '</small></span></button>').join('') + '</div>';
    const optsD = Object.keys(OF.flujo.disp).map(k => '<option value="' + k + '"' + (k === f.disparador.k ? ' selected' : '') + '>' + esc(OF.flujo.disp[k]) + '</option>').join('');
    const optsC = Object.keys(OF.flujo.cond).map(k => '<option value="' + k + '"' + (k === f.condicion.k ? ' selected' : '') + '>' + esc(OF.flujo.cond[k]) + '</option>').join('');
    const optsA = sel => Object.keys(OF.flujo.acc).map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(OF.flujo.acc[k]) + '</option>').join('');
    const edit = '<div class="flujo-e panel">' +
      '<div class="fe-top"><input class="inp-t" value="' + esc(f.nombre) + '" data-flow-txt="nombre" aria-label="Nombre del flujo"><button type="button" class="sw-grande ' + (f.activo ? 'on' : '') + '" data-act="flujo-activo" data-id="' + esc(f.id) + '" aria-label="Encender o apagar">' + (f.activo ? 'Encendido' : 'Apagado') + '</button></div>' +
      '<div class="chain">' +
      '<div class="blk"><div class="blk-t">1 · Cuando</div><select class="sel" data-flow-set="disparador.k">' + optsD + '</select>' + (NEEDS_V.includes(f.disparador.k) ? '<input class="v" data-flow-val="disparador" value="' + esc(f.disparador.v || NEEDS_V_PLACE[f.disparador.k]) + '" aria-label="Valor">' : '') + '</div>' +
      '<div class="flecha">↓</div>' +
      '<div class="blk"><div class="blk-t">2 · Si</div><select class="sel" data-flow-set="condicion.k">' + optsC + '</select>' + (f.condicion.k === 'gasto_mayor' ? '<input class="v" data-flow-val="condicion" value="' + esc(f.condicion.v || '100000') + '" aria-label="Valor">' : '') + '</div>' +
      '<div class="flecha">↓</div>' +
      '<div class="blk acc"><div class="blk-t">3 · Entonces</div>' + f.acciones.map((a, i) => '<div class="acc-r"><select class="sel" data-flow-set="acciones.' + i + '.k">' + optsA(a.k) + '</select><button type="button" class="x" data-act="flujo-quitar-acc" data-idx="' + i + '" aria-label="Quitar acción">×</button></div>').join('') +
      '<button type="button" class="link" data-act="flujo-add-acc">+ Añadir acción</button></div>' +
      '</div>' +
      '<div class="fe-acc"><button type="button" class="btn" data-act="flujo-claude" data-id="' + esc(f.id) + '">Enviar a Claude</button><button type="button" class="btn ghost" data-act="flujo-probar" data-id="' + esc(f.id) + '">Probar ahora</button><button type="button" class="btn ghost" data-act="flujo-borrar" data-id="' + esc(f.id) + '">Eliminar</button><span class="ayuda">«Enviar a Claude» copia la orden: pégala en Claude Code y él hace el flujo.</span></div>' +
      '<h3 class="lbl">Historial</h3>' + (f.historial.length ? '<ul class="hist">' + f.historial.slice().reverse().slice(0, 8).map(h => '<li><span>' + esc(U.corta(h.f.slice(0, 10))) + '</span> ' + esc(h.t) + '</li>').join('') + '</ul>' : '<p class="vacio sm">Todavía no se ha ejecutado.</p>') +
      '</div>';
    return '<div class="flujos">' + lista + edit + '</div>';
  }
  function plantillasModal() {
    abrirModal('<h2 class="bodo">Plantillas de flujo</h2><p class="sub">Cada plantilla ya viene armada. Úsala y luego ajústala.</p><div class="plantillas">' +
      A.plantillas.map((pl, i) => '<article class="plant"><h3>' + esc(pl.nombre) + '</h3><p>' + esc(pl.desc) + '</p><button type="button" class="btn sm" data-act="flujo-usar" data-idx="' + i + '">Usar esta plantilla</button></article>').join('') +
      '<article class="plant"><h3>En blanco</h3><p>Empieza desde cero con tus propios pasos.</p><button type="button" class="btn ghost sm" data-act="flujo-usar" data-idx="-1">Empezar en blanco</button></article></div>');
  }

  // ---------- Clientes ----------
  function clientesView() {
    if (!S.clientes.length) return '<p class="vacio">Aún no hay clientes.</p>';
    return '<div class="grid-c">' + S.clientes.map(c => {
      const pq = A.paquetes.find(p => p.n === c.paquete);
      return '<article class="card-c"><div class="cc-top"><span class="cc-est est-' + esc(c.estado) + '">' + esc(ESTADO_CLI[c.estado] || c.estado) + '</span><span class="cc-tipo">' + esc(tipoCli(c)) + '</span></div>' +
        '<h3 class="bodo">' + esc(c.nombre) + '</h3><dl class="cc-d">' +
        '<div><dt>Paquete</dt><dd>' + esc(c.paquete || '—') + (pq ? ' · ' + U.money(pq.p) : '') + '</dd></div>' +
        (A.id === 'trafico' ? '<div><dt>Pauta mensual del cliente</dt><dd>' + U.money(c.presupuesto) + '</dd></div><div><dt>Costo por resultado objetivo</dt><dd>' + U.money(c.cpaObj) + '</dd></div>' : '<div><dt>Presupuesto del cliente</dt><dd>' + U.money(c.presupuesto) + '</dd></div>') +
        '</dl><div class="cc-acc"><button type="button" class="btn ghost sm" data-act="editar-cliente" data-id="' + esc(c.id) + '">Editar</button><button type="button" class="btn ghost sm" data-act="borrar-cliente" data-id="' + esc(c.id) + '">Quitar</button></div></article>';
    }).join('') + '</div>';
  }
  function formCliente(c) {
    const pqs = A.paquetes.map(p => '<option value="' + esc(p.n) + '"' + (c && c.paquete === p.n ? ' selected' : '') + '>' + esc(p.n) + '</option>').join('');
    const tipos = Object.keys(BG.clientes).map(k => '<option value="' + k + '"' + (c && c.tipo === k ? ' selected' : '') + '>' + esc(BG.clientes[k].n) + '</option>').join('');
    const estados = Object.keys(ESTADO_CLI).map(k => '<option value="' + k + '"' + (c && c.estado === k ? ' selected' : '') + '>' + ESTADO_CLI[k] + '</option>').join('');
    abrirModal('<h2 class="bodo">' + (c ? 'Editar cliente' : 'Nuevo cliente') + '</h2><form class="form" data-form="cliente" data-id="' + esc(c ? c.id : '') + '">' +
      '<label>Nombre<input name="nombre" required value="' + esc(c ? c.nombre : '') + '"></label>' +
      '<label>Tipo de negocio<select name="tipo" class="sel">' + tipos + '</select></label>' +
      '<label>Paquete<select name="paquete" class="sel">' + pqs + '</select></label>' +
      '<label>Estado<select name="estado" class="sel">' + estados + '</select></label>' +
      '<label>' + (A.id === 'trafico' ? 'Pauta mensual del cliente (COP)' : 'Presupuesto del cliente (COP)') + '<input name="presupuesto" type="number" min="0" value="' + (c ? c.presupuesto : 0) + '"></label>' +
      (A.id === 'trafico' ? '<label>Costo por resultado objetivo (COP)<input name="cpaObj" type="number" min="0" value="' + (c ? c.cpaObj : 0) + '"></label>' : '') +
      '<div class="acc-m"><button type="button" class="btn ghost" data-act="cerrar">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>');
  }

  // ---------- Conexiones ----------
  function conexView() {
    return '<div class="aviso-conn">Muestra con datos de ejemplo. Para datos reales se conecta la API con el token de la cuenta.</div><div class="grid-c">' +
      A.conexiones.map((c, i) => '<article class="card-c conn"><div class="cc-top"><span class="chip nd">Muestra</span></div><h3 class="bodo">' + esc(c.n) + '</h3><p>' + esc(c.d) + '</p><div class="cc-acc"><button type="button" class="btn ghost sm" data-act="conexion-ayuda" data-idx="' + i + '">Cómo se conecta</button></div></article>').join('') + '</div>';
  }
  function abrirAyudaConexion(i) {
    const c = A.conexiones[i];
    abrirModal('<h2 class="bodo">' + esc(c.n) + '</h2><p>' + esc(c.d) + '</p><ol class="pasos"><li>Entrar a la cuenta de ' + esc(c.n) + ' con el acceso del cliente.</li><li>Dar permiso a la oficina de BeGrow desde esa cuenta.</li><li>Pegar el token en el panel de conexiones. No se muestra en pantalla.</li><li>Probar con una fecha corta antes de activar los flujos.</li></ol><p class="ayuda">Mientras tanto esta pantalla usa datos de ejemplo.</p><div class="acc-m"><button type="button" class="btn" data-act="cerrar">Entendido</button></div>');
  }

  // ---------- Brand kits ----------
  function brandView() {
    return '<div class="grid-c">' + S.clientes.map(c => '<article class="card-c brand"><h3 class="bodo">' + esc(c.nombre) + '</h3><div class="sw-c">' +
      (c.colores || ['#1B1512', '#EA5228', '#F2EBDD']).map(col => '<span class="sw-col" style="background:' + esc(col) + '"><small>' + esc(col) + '</small></span>').join('') +
      '</div><dl class="cc-d"><div><dt>Letras</dt><dd>' + esc(c.fuente || 'Por definir') + '</dd></div><div><dt>Usos</dt><dd>Logo con espacio libre, colores de la paleta, sin distorsionar.</dd></div></dl></article>').join('') + '</div>' +
      '<p class="ayuda">Los colores vienen del brand book de cada cliente. Son de demostración.</p>';
  }

  // ---------- Listas (tablas con TOTAL) ----------
  function listaView(l) {
    const rows = S.piezas.filter(l.filtro);
    if (!rows.length) return '<p class="vacio">Todavía no hay filas aquí.</p>';
    const tot = {};
    (l.total || []).forEach(k => tot[k] = rows.reduce((s, p) => s + (k === 'comision' ? (p.valor || 0) * (OF.comision[cli(p.cliente).paquete] || 0) : (p[k] || 0)), 0));
    const head = l.cols.map(c => '<th class="' + (/Alcance|Guardados|Compartidos|Visitas|Cotiz|Valor|Comisi/.test(c[0]) ? 'n' : '') + '">' + esc(c[0]) + '</th>').join('');
    const body = rows.map(p => '<tr>' + l.cols.map(c => '<td class="' + (/Alcance|Guardados|Compartidos|Visitas|Cotiz|Valor|Comisi/.test(c[0]) ? 'n' : '') + '">' + esc(c[1](p, S.clientes)) + '</td>').join('') + '</tr>').join('');
    const totalFila = '<tr class="total"><td>TOTAL</td>' + l.cols.slice(1).map((c, i) => {
      const key = (l.total || [])[0];
      const name = c[0];
      let v = '';
      if (/Alcance/.test(name)) v = U.num(tot.alcance);
      else if (/Guardados/.test(name)) v = U.num(tot.guardados);
      else if (/Compartidos/.test(name)) v = U.num(tot.compartidos);
      else if (/Visitas/.test(name)) v = U.num(tot.visitas);
      else if (/Cotiz/.test(name)) v = U.num(tot.cotizaciones);
      else if (/Valor/.test(name)) v = U.money(tot.valor);
      else if (/Comisi/.test(name)) v = U.money(rows.reduce((s, p) => s + (p.valor || 0) * (OF.comision[cli(p.cliente).paquete] || 0), 0));
      return '<td class="n">' + v + '</td>';
    }).join('') + '</tr>';
    return '<div class="tabla-w"><table class="tabla"><thead><tr>' + head + '</tr></thead><tbody>' + body + totalFila + '</tbody></table></div>';
  }

  // ---------- Modal y formularios ----------
  function abrirModal(html) {
    $('#modal-caja').innerHTML = html;
    $('#modal').hidden = false;
    document.body.classList.add('con-modal');
    const f = $('#modal-caja input, #modal-caja select, #modal-caja button.btn'); if (f) setTimeout(() => f.focus(), 30);
  }
  function cerrarModal() { $('#modal').hidden = true; $('#modal-caja').innerHTML = ''; document.body.classList.remove('con-modal'); }

  function generarReporteUI() {
    const lista = UI.repCli === 'todos' ? S.clientes : S.clientes.filter(c => c.id === UI.repCli);
    if (UI.repDesde > UI.repHasta) { toast('La fecha "desde" va antes de "hasta".'); return; }
    const r = construirReporte(lista, UI.repDesde, UI.repHasta);
    UI.repHTML = r.html; UI.repTexto = r.texto; UI.msgRep = '';
  }
  function imprimirPDF() {
    if (!UI.repHTML) return;
    const box = $('#reporte-print');
    box.innerHTML = UI.repHTML;
    window.print();
    setTimeout(() => { box.innerHTML = ''; }, 800);
  }
  function enviarWA() {
    if (!UI.repTexto) return;
    const url = 'https://wa.me/?text=' + encodeURIComponent(UI.repTexto);
    window.open(url, '_blank', 'noopener');
  }

  // ---------- Flujos: operaciones ----------
  function flujoSet(path, val) {
    const f = S.flujos.find(x => x.id === UI.flujo);
    if (!f) return;
    if (path === 'disparador.k') { f.disparador = { k: val, v: NEEDS_V.includes(val) ? NEEDS_V_PLACE[val] : undefined }; }
    else if (path === 'condicion.k') { f.condicion = { k: val, v: val === 'gasto_mayor' ? '100000' : undefined }; }
    else if (path.startsWith('acciones.')) { const idx = Number(path.split('.')[1]); f.acciones[idx] = { k: val }; }
    guardar();
  }
  function descripcionFlujo(f) {
    const d = OF.flujo.disp[f.disparador.k].replace('X', f.disparador.v || '');
    const c = f.condicion.k === 'ninguna' ? '' : ' ' + OF.flujo.cond[f.condicion.k].replace('X', f.condicion.v || '');
    return 'Cuando ' + d.toLowerCase() + c + ': ' + f.acciones.map(a => OF.flujo.acc[a.k]).join(', ') + '.';
  }

  function ordenFlujo(f) {
    const esRep = f.acciones.some(a => a.k === 'reporte_wa');
    const per = { diario: 'de ayer', quincena: 'de los últimos 15 días', mensual: 'del mes anterior', semanal: 'de la semana pasada' }[f.disparador.k] || 'del periodo que te indique';
    const cuando = OF.flujo.disp[f.disparador.k].replace('X', f.disparador.v || '').toLowerCase();
    const L = ['Flujo de trabajo: ' + f.nombre + ' (' + A.nombre + ').', 'Cuándo se repite: ' + cuando + (f.condicion.k === 'ninguna' ? '' : ', ' + OF.flujo.cond[f.condicion.k].replace('X', f.condicion.v || '').toLowerCase()) + '.', ''];
    if (esRep) {
      L.push('Para cada cliente activo:',
        '1. Entra a Meta Ads con la extensión de Chrome y abre la cuenta publicitaria del cliente.',
        '2. Saca las cifras ' + per + ': inversión, resultados, costo por resultado, CTR, frecuencia y los 3 mejores y 3 peores anuncios (con su imagen).',
        '3. Arma el reporte en PDF con el logo de BeGrow Team y el nombre del cliente: resumen, cifras con TOTAL, qué se apagó, qué se escaló y el plan siguiente.',
        '4. Escribe el mensaje corto de WhatsApp para el cliente con el PDF adjunto y déjalo listo para que yo lo revise.',
        '5. Guarda el PDF en la carpeta del cliente con la fecha.');
    } else {
      L.push('Pasos:');
      f.acciones.forEach((a, i) => L.push((i + 1) + '. ' + OF.flujo.acc[a.k] + '.'));
    }
    L.push('', 'Si te pido que lo programes, usa /schedule para que se repita ' + cuando + '. No envíes nada al cliente sin mi OK.');
    return L.join('\n');
  }

  // ---------- Eventos ----------
  let dragInfo = null;

  document.addEventListener('click', e => {
    const vb = e.target.closest('[data-vista]');
    if (vb) { vista = vb.dataset.vista; history.replaceState(null, '', '?area=' + areaId + '&vista=' + vista); render(); window.scrollTo(0, 0); return; }
    const b = e.target.closest('[data-act]');
    if (!b) { if (e.target.id === 'modal') cerrarModal(); return; }
    const act = b.dataset.act, id = b.dataset.id;
    if (act === 'cerrar') { cerrarModal(); return; }
    if (act === 'restaurar') {
      if (!confirm('¿Volver a la muestra? Se borran los cambios que hiciste aquí.')) return;
      localStorage.removeItem(KEY); S = MU.generar(areaId); guardar(); render(); toast('Muestra restaurada.'); return;
    }
    if (act === 'ver-pieza') { abrirPieza(id); return; }
    if (act === 'filtro-est') { UI.est = b.dataset.est; render(); return; }
    if (act === 'tarea') { const t = S.tareas.find(x => x.id === id); if (t) { t.hecha = !t.hecha; guardar(); render(); } return; }
    if (act === 'tarea-borrar') { S.tareas = S.tareas.filter(x => x.id !== id); guardar(); render(); return; }
    if (act === 'nueva-pieza') { abrirNuevaPieza(); return; }
    if (act === 'nuevo-evento') { abrirEvento(null); return; }
    if (act === 'editar-evento') { abrirEvento(id); return; }
    if (act === 'evento-borrar') { if (confirm('¿Quitar este evento del calendario?')) { S.calendario = S.calendario.filter(x => x.id !== id); guardar(); cerrarModal(); render(); } return; }
    if (act === 'mes-prev' || act === 'mes-next') {
      const dir = act === 'mes-next' ? 1 : -1;
      if (UI.calModo === 'semana') UI.calIso = U.add(UI.calIso, 7 * dir);
      else { const [y, m] = UI.calIso.split('-').map(Number); UI.calIso = U.fl(new Date(y, m - 1 + dir, 1)); }
      render(); return;
    }
    if (act === 'cal-modo') { UI.calModo = b.dataset.modo; render(); return; }
    if (act === 'mes-hoy') { UI.calIso = U.hoy(); render(); return; }
    if (act === 'nuevo-cliente') { formCliente(null); return; }
    if (act === 'editar-cliente') { formCliente(S.clientes.find(c => c.id === id)); return; }
    if (act === 'borrar-cliente') { if (confirm('¿Quitar este cliente de la oficina? Sus piezas se quedan sin cliente.')) { S.clientes = S.clientes.filter(c => c.id !== id); guardar(); render(); } return; }
    if (act === 'pieza-borrar') { if (confirm('¿Eliminar esta pieza?')) { S.piezas = S.piezas.filter(p => p.id !== id); S.calendario = S.calendario.filter(x => x.pieza !== id); guardar(); cerrarModal(); render(); } return; }
    if (act === 'copiar-orden') {
      const p = S.piezas.find(x => x.id === id); if (!p) return;
      const idx = Number((document.getElementById('orden-sel') || { value: 0 }).value) || 0;
      copiar(ordenTexto(idx, p, cli(p.cliente))).then(ok => toast(ok ? 'Orden copiada. Pégala en Claude Code.' : 'No se pudo copiar; selecciónala a mano.'));
      return;
    }
    if (act === 'conexion-ayuda') { abrirAyudaConexion(Number(b.dataset.idx)); return; }
    if (act === 'rep-rapido') { const d = Number(b.dataset.d); UI.repDesde = U.add(U.hoy(), -(d - 1)); UI.repHasta = U.hoy(); generarReporteUI(); render(); return; }
    if (act === 'rep-quincena') { const h = U.hoy(); const dd = Number(h.slice(8, 10)); UI.repDesde = h.slice(0, 8) + (dd < 15 ? '01' : '15'); UI.repHasta = h; generarReporteUI(); render(); return; }
    if (act === 'rep-pdf') { imprimirPDF(); return; }
    if (act === 'rep-wa') { enviarWA(); return; }
    if (act === 'salir') { localStorage.removeItem('bg_sesion_' + areaId); location.reload(); return; }
    if (act === 'flujo-sel') { UI.flujo = id; render(); return; }
    if (act === 'flujo-nuevo') { plantillasModal(); return; }
    if (act === 'flujo-usar') {
      const idx = Number(b.dataset.idx);
      const pl = idx >= 0 ? A.plantillas[idx] : { nombre: 'Flujo nuevo', desc: 'Sin descripción.', activo: false, disparador: { k: 'diario' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }] };
      const nf = { id: nid('f'), nombre: pl.nombre, desc: pl.desc, activo: false, disparador: Object.assign({}, pl.disparador), condicion: Object.assign({}, pl.condicion), acciones: pl.acciones.map(a => Object.assign({}, a)), historial: [] };
      S.flujos.push(nf); UI.flujo = nf.id; guardar(); cerrarModal(); render(); toast('Flujo creado. Revísalo y enciéndelo.'); return;
    }
    if (act === 'flujo-activo') { const f = S.flujos.find(x => x.id === id); if (f) { f.activo = !f.activo; guardar(); render(); } return; }
    if (act === 'flujo-borrar') { if (confirm('¿Eliminar este flujo?')) { S.flujos = S.flujos.filter(x => x.id !== id); UI.flujo = null; guardar(); render(); } return; }
    if (act === 'flujo-claude') {
      const f = S.flujos.find(x => x.id === id); if (!f) return;
      copiar(ordenFlujo(f)).then(ok => toast(ok ? 'Flujo copiado. Pégalo en Claude Code.' : 'No se pudo copiar; selecciónalo a mano.'));
      return;
    }
    if (act === 'flujo-probar') {
      const f = S.flujos.find(x => x.id === id); if (!f) return;
      f.historial.push({ f: new Date().toISOString(), t: 'Simulado: ' + descripcionFlujo(f) });
      guardar(); render(); toast('Prueba registrada en el historial.'); return;
    }
    if (act === 'flujo-add-acc') { const f = S.flujos.find(x => x.id === UI.flujo); if (f) { f.acciones.push({ k: 'avisar' }); guardar(); render(); } return; }
    if (act === 'flujo-quitar-acc') { const f = S.flujos.find(x => x.id === UI.flujo); if (f && f.acciones.length > 1) { f.acciones.splice(Number(b.dataset.idx), 1); guardar(); render(); } else toast('Un flujo necesita al menos una acción.'); return; }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-filtro="cli"]')) { UI.cli = t.value; render(); return; }
    if (t.matches('[data-flow-set]')) { flujoSet(t.dataset.flowSet, t.value); render(); return; }
    if (t.matches('[data-rep="cli"]')) { UI.repCli = t.value; UI.repHTML = ''; render(); return; }
    if (t.matches('[data-rep="desde"]')) { UI.repDesde = t.value; UI.repHTML = ''; render(); return; }
    if (t.matches('[data-rep="hasta"]')) { UI.repHasta = t.value; UI.repHTML = ''; render(); return; }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('[data-flow-txt="nombre"]')) { const f = S.flujos.find(x => x.id === UI.flujo); if (f) { f.nombre = t.value; guardar(); } return; }
    if (t.matches('[data-flow-val]')) {
      const f = S.flujos.find(x => x.id === UI.flujo); if (!f) return;
      const which = t.dataset.flowVal;
      f[which].v = t.value; guardar(); return;
    }
  });

  // Arrastrar: piezas de kanban y eventos del calendario
  document.addEventListener('dragstart', e => {
    const el = e.target.closest('[data-dnd]');
    if (!el) return;
    dragInfo = { tipo: el.dataset.dnd, id: el.dataset.id };
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', el.dataset.id); } catch (err) { /* navegadores viejos */ }
    el.classList.add('arr');
  });
  document.addEventListener('dragend', e => { const el = e.target.closest && e.target.closest('[data-dnd]'); if (el) el.classList.remove('arr'); dragInfo = null; });
  document.addEventListener('dragover', e => {
    if (!dragInfo) return;
    if (e.target.closest('[data-dia],[data-col]')) { e.preventDefault(); }
  });
  document.addEventListener('drop', e => {
    if (!dragInfo) return;
    const dia = e.target.closest('[data-dia]');
    const col = e.target.closest('[data-col]');
    if (dia && dragInfo.tipo === 'ev') {
      e.preventDefault();
      const ev = S.calendario.find(x => x.id === dragInfo.id);
      if (ev && ev.fecha !== dia.dataset.dia) { ev.fecha = dia.dataset.dia; guardar(); render(); toast('Evento movido a ' + U.corta(ev.fecha) + '.'); }
    } else if (col && dragInfo.tipo === 'pz') {
      e.preventDefault();
      const p = S.piezas.find(x => x.id === dragInfo.id);
      if (p && p.estado !== col.dataset.col) { p.estado = col.dataset.col; p.mov = U.hoy(); guardar(); render(); toast('Pieza movida.'); }
    }
    dragInfo = null;
  });

  // Formularios
  document.addEventListener('submit', e => {
    const f = e.target;
    const tipo = f.dataset.form;
    if (!tipo) return;
    e.preventDefault();
    const fd = new FormData(f);
    if (tipo === 'tarea') {
      const txt = String(fd.get('t') || '').trim(); if (!txt) return;
      S.tareas.push({ id: nid('t'), t: txt, hecha: false }); guardar(); render(); return;
    }
    if (tipo === 'reporte') { generarReporteUI(); render(); return; }
    if (tipo === 'cliente') {
      const datos = { nombre: String(fd.get('nombre') || '').trim(), tipo: fd.get('tipo'), paquete: fd.get('paquete'), estado: fd.get('estado'), presupuesto: Number(fd.get('presupuesto')) || 0, cpaObj: Number(fd.get('cpaObj')) || 0 };
      if (!datos.nombre) return;
      const id = f.dataset.id;
      if (id) Object.assign(S.clientes.find(c => c.id === id) || {}, datos);
      else S.clientes.push(Object.assign({ id: nid('c'), colores: ['#1B1512', '#EA5228', '#F2EBDD'], fuente: 'Por definir' }, datos));
      guardar(); cerrarModal(); render(); toast('Cliente guardado.'); return;
    }
    if (tipo === 'evento') {
      const datos = { fecha: fd.get('fecha'), cliente: fd.get('cliente'), pieza: fd.get('pieza') || null, tipo: fd.get('tipo') || Object.keys(A.calTipos || {})[0] || '', texto: String(fd.get('texto') || '').trim() };
      const pz = datos.pieza ? S.piezas.find(p => p.id === datos.pieza) : null;
      if (!datos.texto && pz) datos.texto = pz.titulo;
      const id = f.dataset.id;
      if (id) Object.assign(S.calendario.find(x => x.id === id) || {}, datos);
      else S.calendario.push(Object.assign({ id: nid('e') }, datos));
      guardar(); cerrarModal(); render(); toast('Evento guardado.'); return;
    }
    if (tipo === 'pieza-nueva') {
      const titulo = String(fd.get('titulo') || '').trim(); if (!titulo) return;
      const img = fd.get('img') || null;
      const p = { id: nid('pz'), titulo, cliente: fd.get('cliente'), img, mov: U.hoy(), fecha: fd.get('fecha') || U.hoy(), plataforma: fd.get('plataforma') || '' };
      if (A.piezas.tipo === 'galeria') { p.perfil = 'nuevo'; p.dias = []; }
      else p.estado = fd.get('estado') || A.columnas[0][0];
      S.piezas.push(p); guardar(); cerrarModal(); render(); toast('Creado.'); return;
    }
    if (tipo === 'pieza-editar') {
      const p = S.piezas.find(x => x.id === f.dataset.id);
      if (p) { p.estado = fd.get('estado') || p.estado; p.fecha = fd.get('fecha') || p.fecha; p.titulo = String(fd.get('titulo') || p.titulo); p.mov = U.hoy(); }
      guardar(); cerrarModal(); render(); return;
    }
  });

  function abrirNuevaPieza() {
    const imgs = Object.keys(MU.IMG).reduce((a, k) => a.concat(MU.IMG[k]), []);
    const cols = A.columnas || [];
    const opcImg = '<option value="">Sin imagen</option>' + imgs.map(s => '<option value="' + esc(s) + '">' + esc(s.split('/').pop()) + '</option>').join('');
    const plat = A.id === 'trafico' ? '<label>Plataforma<select name="plataforma" class="sel"><option>Meta</option><option>Google</option><option>Instagram</option><option>TikTok</option></select></label>' : '';
    const est = cols.length ? '<label>Etapa<select name="estado" class="sel">' + cols.map(c => '<option value="' + c[0] + '">' + esc(c[1]) + '</option>').join('') + '</select></label>' : '';
    abrirModal('<h2 class="bodo">' + esc(A.piezas.nuevo) + '</h2><form class="form" data-form="pieza-nueva">' +
      '<label>Título<input name="titulo" required placeholder="Ej.: Reel del menú de la semana"></label>' +
      '<label>Cliente<select name="cliente" class="sel">' + clienteOpts(S.clientes[0] ? S.clientes[0].id : '', false) + '</select></label>' +
      est + plat +
      '<label>Fecha<input type="date" name="fecha" value="' + U.hoy() + '"></label>' +
      '<label>Imagen de muestra<select name="img" class="sel">' + opcImg + '</select></label>' +
      '<div class="acc-m"><button type="button" class="btn ghost" data-act="cerrar">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>');
  }

  // Imagen de la nueva pieza: el select se llama "img"; se convierte al guardar
  document.addEventListener('submit', e => {
    if (e.target.dataset.form === 'pieza-nueva') {
      const sel = e.target.querySelector('select[name="img"]');
      if (sel) { const h = document.createElement('input'); h.type = 'hidden'; h.name = 'img'; h.value = sel.value; e.target.appendChild(h); sel.removeAttribute('name'); }
    }
  }, true);

  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarModal(); });

  // Arranque
  if (!S.piezas.length && A.piezas) { S = MU.generar(areaId); guardar(); }
  render();
  window.addEventListener('beforeprint', () => {
    const box = $('#reporte-print');
    if (UI.repHTML && !box.innerHTML) box.innerHTML = UI.repHTML;
  });
})();
