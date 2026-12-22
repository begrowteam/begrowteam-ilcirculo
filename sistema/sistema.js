/* Il Circolo · Sistema — BeGrow Partners
   Vanilla JS, sin dependencias. Lee ../datos.js (window.BG) y guarda en localStorage (clave bg_sistema_v1). */
(function () {
  'use strict';

  const KEY = 'bg_sistema_v1';
  const B = window.BG;
  const ETAPAS = B.etapas;
  const IDX = {};
  ETAPAS.forEach((e, i) => { IDX[e.k] = i; });
  const AREAS = Object.keys(B.areas);
  const TIPOS = Object.keys(B.clientes);
  const TITULOS = { tablero: 'Tablero', etapas: 'Etapas', clientes: 'Clientes', alertas: 'Alertas', partners: 'Partners', datos: 'Datos' };
  const PARTNERS = ['Martín R.', 'Laura M.', 'Andrés P.', 'Sofía G.', 'Camilo T.', 'Valentina D.', 'Juan Pablo L.', 'Mariana S.'];
  const COP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  let S = null;            // { version, partners, clientes }
  let VISTA = 'tablero';
  let FICHA_ID = null;
  let TT = null;
  const FILT = { q: '', etapa: '', area: '', partner: '', tipo: '', soloAlertas: false };
  const ELEGIDO = {};      // id de cliente -> orden elegida { a, i }

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cop = (n) => COP.format(Math.round(n || 0));

  function hoy() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function fmtIso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sumar(n) { const d = hoy(); d.setDate(d.getDate() + n); return fmtIso(d); }
  function ahora(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); }
  function aFecha(s) { if (!s) return null; const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function diasHasta(s) { const d = aFecha(s); return d ? Math.round((d - hoy()) / 864e5) : null; }
  function diasDesde(s) { const d = aFecha(s); return d ? Math.round((hoy() - d) / 864e5) : 0; }
  function sumarA(s, n) { const d = aFecha(s) || hoy(); d.setDate(d.getDate() + n); return fmtIso(d); }
  function fechaTxt(s) { const d = aFecha(s); return d ? d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin fecha'; }
  function horaTxt(iso) { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }

  /* ---------- muestra de 32 clientes ---------- */
  // [nombre, tipo, [[area, paquete]], partnerIdx, etapaIdx, díasEnEtapa, tareasHechas, díasParaPago, díasParaRenovación, díasSinReporte]
  const TUPLAS = [
    ['Hotel Alba del Mar', 'hotel', [['trafico', 'Arranque']], 0, 0, 2, 1, null, null, null],
    ['Restaurante Sal y Brasa', 'restaurante', [['trafico', 'Arranque'], ['video', 'Ritmo']], 1, 0, 9, 0, null, null, null],
    ['Clínica Piel Viva', 'clinica', [['diseno', 'Esencial']], 2, 0, 1, 0, null, null, null],
    ['Inmobiliaria Torre Norte', 'inmobiliaria', [['ventas', 'Respuesta']], 3, 0, 4, 2, null, null, null],
    ['Tienda Ámbar Home', 'ecommerce', [['trafico', 'Crecimiento'], ['diseno', 'Esencial']], 4, 0, 12, 0, null, null, null],
    ['Gimnasio Hierro Caribe', 'gimnasio', [['contenido', 'Comunidad']], 5, 1, 3, 1, null, null, null],
    ['Laura Gómez Nutrición', 'marca', [['contenido', 'Presencia'], ['video', 'Cadena']], 6, 1, 7, 1, null, null, null],
    ['Tours Bahía de Tierra', 'turismo', [['ventas', 'Cierre']], 7, 1, 1, 0, null, null, null],
    ['Bienes Cerro Alto', 'inmobiliaria', [['video', 'Ritmo']], 0, 1, 6, 2, null, null, null],
    ['Calzado Brisa Urbana', 'ecommerce', [['automatizacion', 'Landing']], 1, 1, 2, 0, null, null, null],
    ['Hotel Casa Coral', 'hotel', [['automatizacion', 'Sistema'], ['ventas', 'Respuesta']], 2, 2, 4, 1, 20, null, null],
    ['Trattoria Nonna Lucía', 'restaurante', [['diseno', 'Marca']], 3, 2, 2, 2, 8, null, null],
    ['Centro Dermo Lumen', 'clinica', [['trafico', 'Arranque'], ['contenido', 'Presencia']], 4, 2, 9, 1, 4, null, null],
    ['Box Fuerza Costera', 'gimnasio', [['video', 'Ritmo']], 5, 2, 5, 0, null, null, null],
    ['Cosmética Ojo de Agua', 'ecommerce', [['trafico', 'Escala']], 6, 2, 1, 0, null, null, null],
    ['Finca Raíz Los Almendros', 'inmobiliaria', [['trafico', 'Crecimiento'], ['video', 'Cadena']], 7, 3, 3, 1, 5, null, null],
    ['Asador Mar de Leña', 'restaurante', [['contenido', 'Comunidad']], 0, 3, 14, 1, 12, null, null],
    ['Sebastián Vélez Finanzas', 'marca', [['diseno', 'Marca'], ['contenido', 'Autoridad']], 1, 3, 6, 0, 20, null, null],
    ['Hotel Piedra Vieja', 'hotel', [['trafico', 'Escala'], ['diseno', 'Identidad']], 2, 3, 8, 2, 15, null, null],
    ['Mochilas Tierra Fina', 'ecommerce', [['video', 'Fábrica'], ['contenido', 'Presencia']], 3, 3, 11, 1, 9, null, null],
    ['Gym Ciudadela 9', 'gimnasio', [['ventas', 'Cierre']], 4, 3, 2, 0, 14, null, null],
    ['Clínica Estética Aurora', 'clinica', [['trafico', 'Escala'], ['video', 'Cadena'], ['ventas', 'Equipo']], 5, 4, 10, 2, 12, 90, 4],
    ['Cartagena Sunset Tours', 'turismo', [['trafico', 'Crecimiento']], 6, 4, 22, 1, 7, 60, 2],
    ['Daniela Pardo Moda', 'marca', [['contenido', 'Comunidad'], ['video', 'Ritmo']], 7, 4, 5, 3, 2, 120, 3],
    ['Crossfit Muelle Norte', 'gimnasio', [['automatizacion', 'Agentes'], ['contenido', 'Presencia']], 0, 4, 13, 2, 25, 75, 9],
    ['Estética Nácar Bogotá', 'clinica', [['diseno', 'Marca']], 1, 4, 7, 3, -1, 100, 2],
    ['Hotel Casa del Puerto', 'hotel', [['trafico', 'Crecimiento'], ['contenido', 'Comunidad']], 2, 4, 30, 1, 15, 40, 24],
    ['Experiencias Isla Sol', 'turismo', [['ventas', 'Cierre'], ['video', 'Ritmo']], 3, 4, 9, 1, 18, 60, 6],
    ['Bistró La Ceiba', 'restaurante', [['trafico', 'Crecimiento'], ['diseno', 'Marca']], 4, 5, 3, 1, 3, 5, null],
    ['Ruta del Cacao Expediciones', 'turismo', [['video', 'Ritmo']], 5, 5, 5, 0, 8, 20, null],
    ['Inmobiliaria Puerta Verde', 'inmobiliaria', [['automatizacion', 'Sistema']], 6, 5, 9, 1, 4, 3, null],
    ['Hotel Aljibe', 'hotel', [['trafico', 'Escala'], ['ventas', 'Equipo']], 7, 5, 2, 2, 10, 6, null]
  ];

  function muestra() {
    const clientes = TUPLAS.map((t, i) => {
      const [nombre, tipo, serv, pIdx, etIdx, diasEt, hechos, pagoDias, renovDias, repDias] = t;
      const et = ETAPAS[etIdx];
      const c = {
        id: 'c' + String(i + 1).padStart(2, '0'),
        nombre: nombre,
        tipo: tipo,
        ciudad: B.clientes[tipo].ciudad,
        partner: PARTNERS[pIdx],
        servicios: serv.map((s) => ({ area: s[0], paquete: s[1] })),
        etapa: et.k,
        etapaDesde: sumar(-diasEt),
        check: et.falta.map((_, j) => j < Math.min(hechos, et.falta.length)),
        proximoPago: pagoDias == null ? '' : sumar(pagoDias),
        renovacion: renovDias == null ? '' : sumar(renovDias),
        ultimoReporte: repDias == null ? '' : sumar(-repDias),
        notas: [],
        historial: [{ f: ahora(-diasEt), t: 'Entró a ' + et.n }]
      };
      return c;
    });
    clientes[12].notas.push({ f: ahora(-1), t: 'Pidió más videos de la cocina para el fin de semana.' });
    clientes[21].notas.push({ f: ahora(-3), t: 'Esperando fotos del equipo de guías para la propuesta.' });
    clientes[26].notas.push({ f: ahora(-5), t: 'Quiere bajar el costo por reserva antes de renovar.' });
    return { version: 1, partners: PARTNERS.slice(), clientes: clientes };
  }

  /* ---------- almacenamiento ---------- */
  function cargar() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && Array.isArray(o.clientes)) {
          if (!Array.isArray(o.partners)) o.partners = PARTNERS.slice();
          return o;
        }
      }
    } catch (e) { /* dato dañado: se usa la muestra */ }
    return muestra();
  }
  function guardar() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('No se pudo guardar en este navegador.'); }
  }

  /* ---------- reglas del negocio ---------- */
  function cliente(id) { return S.clientes.find((c) => c.id === id); }
  function etapa(c) { return ETAPAS[IDX[c.etapa]] || ETAPAS[0]; }
  function etapaNombre(k) { return ETAPAS[IDX[k]].n; }
  function falta(c) { return etapa(c).falta; }
  function hechos(c) { return falta(c).filter((_, j) => c.check[j]).length; }
  function completa(c) { return hechos(c) === falta(c).length; }
  function cobra(c) { return IDX[c.etapa] >= 2; }
  function tipoNombre(t) { return B.clientes[t] ? B.clientes[t].n : t; }
  function paq(area, nombre) { const a = B.areas[area]; return a ? (a.paquetes || []).find((p) => p.n === nombre) : undefined; }
  function esUnico(area, nombre) { const p = paq(area, nombre); return !!p && p.d.some((x) => /pago único/i.test(x)); }
  function valorMes(c) {
    return c.servicios.reduce((t, s) => {
      const p = paq(s.area, s.paquete);
      return t + (p && !esUnico(s.area, s.paquete) ? p.p : 0);
    }, 0);
  }
  function areasNombres(c) { return c.servicios.map((s) => (B.areas[s.area] ? B.areas[s.area].corto : s.area)).join(', ') || 'Sin área'; }
  function partners() {
    const set = new Set(S.partners);
    S.clientes.forEach((c) => { if (c.partner) set.add(c.partner); });
    return Array.from(set);
  }

  function alertasDe(c) {
    const out = [];
    const et = etapa(c);
    const dE = diasDesde(c.etapaDesde);
    const add = (o) => out.push(Object.assign({ cid: c.id, nombre: c.nombre }, o));
    if (dE > et.dias) {
      add({ nivel: 'alta', tipo: 'etapa', titulo: 'Lleva ' + dE + ' días en ' + et.n, detalle: 'El límite de esta etapa es ' + et.dias + ' días. Cierra lo que falta o muévelo.', btn: 'Abrir ficha' });
    }
    if (cobra(c) && valorMes(c) > 0 && c.proximoPago) {
      const d = diasHasta(c.proximoPago);
      if (d < 0) add({ nivel: 'alta', tipo: 'pago', titulo: 'Pago vencido hace ' + (-d) + ' días', detalle: cop(valorMes(c)) + ' al mes. Venció el ' + fechaTxt(c.proximoPago) + '.', btn: 'Registrar pago' });
      else if (d <= 3) add({ nivel: 'media', tipo: 'pago', titulo: d === 0 ? 'El pago vence hoy' : 'El pago vence en ' + d + ' días', detalle: cop(valorMes(c)) + ' al mes. Escríbele antes del cobro.', btn: 'Registrar pago' });
    }
    if (cobra(c) && c.renovacion) {
      const d = diasHasta(c.renovacion);
      if (d <= 7) add({ nivel: d < 0 ? 'alta' : 'media', tipo: 'renovacion', titulo: d < 0 ? 'Renovación vencida hace ' + (-d) + ' días' : (d === 0 ? 'La renovación vence hoy' : 'Renovación en ' + d + ' días'), detalle: 'Lleva los resultados del mes y la propuesta de renovación.', btn: 'Abrir ficha' });
    }
    if (c.etapa === 'activo') {
      const ref = c.ultimoReporte || c.etapaDesde;
      const h = diasDesde(ref);
      if (h > 15) add({ nivel: 'media', tipo: 'reporte', titulo: 'Sin reporte hace ' + h + ' días', detalle: 'Los clientes activos reciben reporte cada 15 días.', btn: 'Marcar reporte enviado' });
    }
    if (falta(c).length && hechos(c) === 0 && dE > 3) {
      add({ nivel: 'media', tipo: 'checklist', titulo: 'Checklist sin avance', detalle: 'Ninguna tarea de ' + et.n + ' está hecha desde hace ' + dE + ' días.', btn: 'Abrir ficha' });
    }
    return out;
  }
  function todasAlertas() {
    const L = [];
    S.clientes.forEach((c) => alertasDe(c).forEach((a) => L.push(a)));
    return L.sort((a, b) => (a.nivel === 'alta' ? 0 : 1) - (b.nivel === 'alta' ? 0 : 1));
  }
  function resumen(al) {
    const act = S.clientes.filter(cobra);
    const ingreso = act.reduce((t, c) => t + valorMes(c), 0);
    const ren = act.filter((c) => { const d = c.renovacion ? diasHasta(c.renovacion) : null; return d !== null && d >= 0 && d <= 7; }).length;
    return { activos: act.length, ingreso: ingreso, alertas: al.length, ren: ren };
  }

  /* ---------- acciones sobre datos ---------- */
  function cambiado(msg) { guardar(); render(); if (msg) toast(msg); }

  function cambiarEtapa(id, k) {
    const c = cliente(id);
    if (!c || IDX[k] === undefined) return false;
    const de = IDX[c.etapa];
    const a = IDX[k];
    if (a === de) return false;
    if (a > de && !completa(c)) {
      const n = falta(c).length - hechos(c);
      if (!confirm('A ' + c.nombre + ' le faltan ' + n + ' tarea(s) de ' + etapa(c).n + '. ¿Pasarlo igual a ' + ETAPAS[a].n + '?')) return false;
    }
    const antes = etapa(c).n;
    c.etapa = k;
    c.etapaDesde = fmtIso(hoy());
    c.check = ETAPAS[a].falta.map(() => false);
    c.historial.unshift({ f: new Date().toISOString(), t: 'Pasó de ' + antes + ' a ' + ETAPAS[a].n });
    return true;
  }
  function pasar(id) {
    const c = cliente(id);
    if (!c) return;
    const sig = ETAPAS[IDX[c.etapa] + 1];
    if (!sig) return toast('Ya está en la última etapa.');
    if (cambiarEtapa(id, sig.k)) cambiado('Cliente pasado a ' + sig.n);
  }
  function toggleCheck(id, i) {
    const c = cliente(id);
    if (!c) return;
    c.check[i] = !c.check[i];
    cambiado();
  }
  function registrarPago(id) {
    const c = cliente(id);
    if (!c) return;
    const base = c.proximoPago && diasHasta(c.proximoPago) >= 0 ? c.proximoPago : fmtIso(hoy());
    c.proximoPago = sumarA(base, 30);
    c.historial.unshift({ f: new Date().toISOString(), t: 'Pago registrado. Próximo pago: ' + fechaTxt(c.proximoPago) });
    cambiado('Pago registrado');
  }
  function marcarReporte(id) {
    const c = cliente(id);
    if (!c) return;
    c.ultimoReporte = fmtIso(hoy());
    c.historial.unshift({ f: new Date().toISOString(), t: 'Reporte enviado al cliente' });
    cambiado('Reporte marcado como enviado');
  }
  function agregarNota(id, texto) {
    const c = cliente(id);
    if (!c) return;
    c.notas.unshift({ f: new Date().toISOString(), t: texto });
    cambiado('Nota guardada');
  }
  function eliminarCliente(id) {
    const c = cliente(id);
    if (!c) return;
    if (!confirm('¿Eliminar a ' + c.nombre + ' y su historial? No se puede deshacer.')) return;
    S.clientes = S.clientes.filter((x) => x.id !== id);
    cerrarFicha();
    cambiado('Cliente eliminado');
  }

  /* ---------- navegación, vistas ---------- */
  function irA(v) {
    VISTA = v;
    cerrarFicha();
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    const al = todasAlertas();
    const cont = $('#cont-alertas');
    cont.textContent = al.length;
    cont.hidden = al.length === 0;
    $$('[data-vista]').forEach((b) => {
      if (b.dataset.vista === VISTA) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    $('#titulo').textContent = TITULOS[VISTA];
    const F = { tablero: vTablero, etapas: vEtapas, clientes: vClientes, alertas: vAlertas, partners: vPartners, datos: vDatos };
    F[VISTA]($('#vista'), al);
    if (FICHA_ID) renderFicha();
  }

  function filaAlerta(a) {
    return '<div class="al">' +
      '<span class="dot ' + (a.nivel === 'media' ? 'm' : '') + '" aria-hidden="true"></span>' +
      '<div><div class="al-t">' + esc(a.titulo) + '<span class="etq ' + a.nivel + '">' + (a.nivel === 'alta' ? 'Urgente' : 'Atender') + '</span></div>' +
      '<div class="al-c"><b>' + esc(a.nombre) + '</b> · ' + esc(a.detalle) + '</div></div>' +
      '<button type="button" class="b sm" data-act="accion" data-id="' + a.cid + '" data-tipo="' + a.tipo + '">' + esc(a.btn) + '</button>' +
      '</div>';
  }

  function cifra(c, n, s, alerta) {
    return '<div class="cifra ' + (alerta ? 'alerta' : '') + '"><div class="c">' + esc(c) + '</div><div class="n">' + n + '</div><div class="s">' + esc(s) + '</div></div>';
  }

  function vTablero(el, al) {
    const r = resumen(al);
    const embudo = ETAPAS.map((e) => {
      const L = S.clientes.filter((c) => c.etapa === e.k);
      return '<div class="emb"><span class="ok">' + esc(e.n) + '</span><b>' + L.length + '</b><small>' + cop(L.reduce((t, c) => t + valorMes(c), 0)) + ' al mes</small></div>';
    }).join('');
    el.innerHTML =
      '<div class="cifras">' +
        cifra('Clientes activos', r.activos, 'Desde arranque hasta renovación', false) +
        cifra('Ingreso mensual', cop(r.ingreso), 'Solo pagos mensuales', false) +
        cifra('Alertas abiertas', r.alertas, r.alertas ? 'Revisar en Alertas' : 'Todo al día', r.alertas > 0) +
        cifra('Renovaciones en 7 días', r.ren, r.ren ? 'Preparar la propuesta' : 'Ninguna por ahora', r.ren > 0) +
      '</div>' +
      '<h2 class="h2">Hoy hay que hacer</h2>' +
      '<div class="card lista">' + (al.length ? al.slice(0, 10).map(filaAlerta).join('') : '<p class="vacio">Nada urgente. Todos los clientes van al día.</p>') + '</div>' +
      (al.length > 10 ? '<p class="nota-pie">Hay ' + (al.length - 10) + ' alertas más en la pestaña Alertas.</p>' : '') +
      '<h2 class="h2">Dónde está cada cliente</h2>' +
      '<div class="embudo">' + embudo + '</div>';
  }

  function tarjeta(c) {
    const et = etapa(c);
    const dE = diasDesde(c.etapaDesde);
    const f = falta(c).length;
    const h = hechos(c);
    const pct = f ? Math.round(h / f * 100) : 100;
    const pv = alertasDe(c).length ? '<span class="pv" title="Tiene alertas"></span>' : '';
    return '<article class="kc" draggable="true" tabindex="0" data-act="ficha" data-id="' + c.id + '">' + pv +
      '<div class="nm">' + esc(c.nombre) + '</div>' +
      '<div class="meta">' + esc(tipoNombre(c.tipo)) + ' · ' + esc(c.partner) + '</div>' +
      '<div class="meta">' + dE + ' de ' + et.dias + ' días en ' + esc(et.n.toLowerCase()) + '</div>' +
      '<div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
      '<div class="meta">Checklist ' + h + ' de ' + f + '</div>' +
      '<button type="button" class="b sm solo-movil" data-act="mover" data-id="' + c.id + '">Mover</button>' +
      '</article>';
  }

  function vEtapas(el) {
    el.innerHTML = '<p class="nota-pie">Arrastra una tarjeta a otra columna para cambiarla de etapa. En el celular usa el botón Mover.</p>' +
      '<div class="kanban">' + ETAPAS.map((e) => {
        const L = S.clientes.filter((c) => c.etapa === e.k).sort((a, b) => (a.etapaDesde < b.etapaDesde ? -1 : 1));
        return '<section class="col" data-k="' + e.k + '" aria-label="' + esc(e.n) + '">' +
          '<header><div class="caps">' + esc(e.n) + '</div><div class="col-m">' + L.length + ' cliente(s) · límite ' + e.dias + ' días</div></header>' +
          (L.map(tarjeta).join('') || '<div class="vacio">Sin clientes</div>') +
          '</section>';
      }).join('') + '</div>';
  }

  function opts(arr, val) {
    return arr.map((p) => '<option value="' + esc(p[0]) + '" ' + (p[0] === val ? 'selected' : '') + '>' + esc(p[1]) + '</option>').join('');
  }

  function vClientes(el) {
    el.innerHTML =
      '<div class="filtros">' +
        '<input class="campo" type="search" placeholder="Buscar cliente, partner o ciudad" value="' + esc(FILT.q) + '" data-filtro="q" aria-label="Buscar">' +
        '<select class="campo" data-filtro="etapa" aria-label="Etapa"><option value="">Todas las etapas</option>' + opts(ETAPAS.map((e) => [e.k, e.n]), FILT.etapa) + '</select>' +
        '<select class="campo" data-filtro="area" aria-label="Área"><option value="">Todas las áreas</option>' + opts(AREAS.map((a) => [a, B.areas[a].corto]), FILT.area) + '</select>' +
        '<select class="campo" data-filtro="partner" aria-label="Partner"><option value="">Todos los partners</option>' + opts(partners().map((p) => [p, p]), FILT.partner) + '</select>' +
        '<select class="campo" data-filtro="tipo" aria-label="Tipo"><option value="">Todos los tipos</option>' + opts(TIPOS.map((t) => [t, B.clientes[t].n]), FILT.tipo) + '</select>' +
        '<label class="chk"><input type="checkbox" data-filtro="soloAlertas" ' + (FILT.soloAlertas ? 'checked' : '') + '> Solo con alertas</label>' +
      '</div>' +
      '<div id="tabla-box"></div>';
    tablaBox();
  }

  function filtrar() {
    return S.clientes.filter((c) => {
      if (FILT.q && !(c.nombre + ' ' + c.partner + ' ' + c.ciudad).toLowerCase().includes(FILT.q.toLowerCase())) return false;
      if (FILT.etapa && c.etapa !== FILT.etapa) return false;
      if (FILT.area && !c.servicios.some((s) => s.area === FILT.area)) return false;
      if (FILT.partner && c.partner !== FILT.partner) return false;
      if (FILT.tipo && c.tipo !== FILT.tipo) return false;
      if (FILT.soloAlertas && !alertasDe(c).length) return false;
      return true;
    });
  }

  function tablaBox() {
    const box = $('#tabla-box');
    if (!box) return;
    const L = filtrar();
    box.innerHTML = '<p class="nota-pie">' + L.length + ' de ' + S.clientes.length + ' clientes</p>' +
      (L.length
        ? '<table class="tabla"><thead><tr><th>Cliente</th><th>Tipo</th><th>Áreas</th><th>Partner</th><th>Etapa</th><th>Valor / mes</th><th>Alertas</th></tr></thead><tbody>' +
          L.map(filaCliente).join('') + '</tbody></table>'
        : '<p class="vacio">Ningún cliente con esos filtros.</p>');
  }

  function filaCliente(c) {
    const n = alertasDe(c).length;
    const v = valorMes(c);
    return '<tr class="fila" tabindex="0" data-act="ficha" data-id="' + c.id + '">' +
      '<td class="f-nombre" data-l="Cliente"><b class="nm2">' + esc(c.nombre) + '</b><br><small>' + esc(c.ciudad) + '</small></td>' +
      '<td data-l="Tipo">' + esc(tipoNombre(c.tipo)) + '</td>' +
      '<td data-l="Áreas">' + esc(areasNombres(c)) + '</td>' +
      '<td data-l="Partner">' + esc(c.partner) + '</td>' +
      '<td data-l="Etapa"><span>' + esc(etapa(c).n) + ' <small>· ' + diasDesde(c.etapaDesde) + ' d</small></span></td>' +
      '<td data-l="Valor / mes" class="num">' + (v ? cop(v) : 'Pago único') + '</td>' +
      '<td data-l="Alertas">' + (n ? '<span class="etq alta">' + n + '</span>' : '<span class="ok">Al día</span>') + '</td>' +
      '</tr>';
  }

  function vAlertas(el, al) {
    el.innerHTML = '<p class="nota-pie">Se generan solas a partir de las etapas, los pagos, los reportes, las renovaciones y el checklist.</p>' +
      (al.length ? '<div class="card lista">' + al.map(filaAlerta).join('') + '</div>' : '<p class="vacio">No hay alertas. Todo va al día.</p>');
  }

  function vPartners(el) {
    el.innerHTML = '<div class="pgrid">' + partners().map((p) => {
      const L = S.clientes.filter((c) => c.partner === p);
      const ing = L.reduce((t, c) => t + valorMes(c), 0);
      const al = L.reduce((t, c) => t + alertasDe(c).length, 0);
      return '<article class="card pcard"><div class="caps">Partner</div><h3>' + esc(p) + '</h3>' +
        '<div class="pst"><div><b>' + L.length + '</b><small>clientes</small></div>' +
        '<div><b>' + cop(ing) + '</b><small>al mes</small></div>' +
        '<div class="' + (al ? 'alerta' : '') + '"><b>' + al + '</b><small>alertas</small></div></div>' +
        '<p class="meta">' + (L.length ? L.map((c) => esc(c.nombre)).join(' · ') : 'Sin clientes asignados') + '</p>' +
        '<button type="button" class="b sm" data-act="ver-partner" data-id="' + esc(p) + '">Ver sus clientes</button></article>';
    }).join('') + '</div>';
  }

  function vDatos(el) {
    el.innerHTML =
      '<div class="card datos"><h2 class="h2">Copia de seguridad</h2>' +
        '<p>Los datos se guardan en este navegador. Descarga una copia cada semana y guárdala en tu Drive.</p>' +
        '<div class="acciones"><button type="button" class="b v" data-act="exportar">Exportar copia (JSON)</button>' +
        '<label class="b">Importar copia<input id="inp-import" type="file" accept="application/json,.json" hidden></label></div>' +
      '</div>' +
      '<div class="card datos"><h2 class="h2">Muestra</h2>' +
        '<p>Vuelve a cargar los 32 clientes de ejemplo. Se pierden los cambios que hayas hecho.</p>' +
        '<button type="button" class="b" data-act="restaurar">Restaurar muestra</button>' +
      '</div>';
  }

  /* ---------- ficha del cliente ---------- */
  function promptDe(c, texto) {
    return texto.split('[CLIENTE]').join(c.nombre)
      .split('[TIPO]').join(tipoNombre(c.tipo).toLowerCase())
      .split('[CIUDAD]').join(c.ciudad);
  }
  function opcionesOrden(c) {
    const out = [];
    c.servicios.forEach((s) => {
      const area = B.areas[s.area];
      if (!area) return;
      (area.boosters || []).forEach((b, idx) => out.push({ area: s.area, idx: idx, b: b }));
    });
    return out;
  }
  function ordenElegida(c) {
    const L = opcionesOrden(c);
    if (!L.length) return null;
    const pref = ELEGIDO[c.id];
    let sel = pref ? L.find((x) => x.area === pref.a && x.idx === pref.i) : null;
    if (!sel) sel = L[IDX[c.etapa] % L.length];
    return { sel: sel, lista: L };
  }
  function serviciosInputs(sel) {
    return AREAS.map((a) => {
      const s = sel.find((x) => x.area === a);
      const ps = B.areas[a].paquetes;
      return '<div class="srv"><label><input type="checkbox" name="area-' + a + '" ' + (s ? 'checked' : '') + '> ' + esc(B.areas[a].corto) + '</label>' +
        '<select class="campo" name="paq-' + a + '" aria-label="Paquete de ' + esc(B.areas[a].corto) + '">' +
        ps.map((p) => '<option value="' + esc(p.n) + '" ' + (s && s.paquete === p.n ? 'selected' : '') + '>' + esc(p.n) + ' · ' + cop(p.p) + '</option>').join('') +
        '</select></div>';
    }).join('');
  }
  function servicesFromForm(d) {
    return AREAS.filter((a) => d.get('area-' + a)).map((a) => {
      const p = d.get('paq-' + a);
      return { area: a, paquete: paq(a, p) ? p : B.areas[a].paquetes[0].n };
    });
  }
  function selectPartner(actual) {
    return partners().map((p) => '<option value="' + esc(p) + '" ' + (p === actual ? 'selected' : '') + '>' + esc(p) + '</option>').join('');
  }
  function selectTipo(actual) {
    return TIPOS.map((t) => '<option value="' + t + '" ' + (t === actual ? 'selected' : '') + '>' + esc(B.clientes[t].n) + '</option>').join('');
  }

  function abrirFicha(id) {
    FICHA_ID = id;
    renderFicha();
    $('#ficha').hidden = false;
    $('#velo').hidden = false;
    $('#ficha').scrollTop = 0;
  }
  function cerrarFicha() {
    FICHA_ID = null;
    $('#ficha').hidden = true;
    $('#velo').hidden = true;
  }

  function renderFicha() {
    const c = cliente(FICHA_ID);
    if (!c) { cerrarFicha(); return; }
    const et = etapa(c);
    const i = IDX[c.etapa];
    const f = falta(c);
    const h = hechos(c);
    const dE = diasDesde(c.etapaDesde);
    const sig = ETAPAS[i + 1];
    const faltan = f.filter((_, j) => !c.check[j]);
    const al = alertasDe(c);
    const paso = faltan.length ? 'Siguiente paso: ' + faltan[0] + '.' : (sig ? 'Listo para pasar a ' + sig.n + '.' : 'Última etapa del proceso.');
    const orden = ordenElegida(c);
    let bloqueOrden = '<p class="meta">Este cliente no tiene áreas contratadas, así que no hay orden para Claude.</p>';
    if (orden) {
      const opts2 = orden.lista.map((x) => '<option value="' + x.area + '|' + x.idx + '" ' + (x === orden.sel ? 'selected' : '') + '>' + esc(B.areas[x.area].corto) + ' · ' + esc(x.b.t) + '</option>').join('');
      bloqueOrden = '<div class="orden"><div class="caps">Orden para Claude</div>' +
        '<label>Orden sugerida para esta etapa (puedes cambiarla)<select class="campo" data-booster="' + c.id + '">' + opts2 + '</select></label>' +
        '<p class="meta"><b>' + esc(orden.sel.b.t) + ':</b> ' + esc(orden.sel.b.d) + '<br>Herramienta: ' + esc(orden.sel.b.s) + '</p>' +
        '<pre class="prompt">' + esc(promptDe(c, orden.sel.b.p)) + '</pre>' +
        '<button type="button" class="b v" data-act="copiar-orden" data-id="' + c.id + '">Copiar orden para Claude</button>' +
        '<p class="meta">Antes de pegarla, reemplaza lo que va entre corchetes, por ejemplo [OBJETIVO] o [PRESUPUESTO].</p></div>';
    }
    const btnPasar = sig
      ? '<button type="button" class="b ' + (completa(c) ? 'v' : '') + '" data-act="pasar" data-id="' + c.id + '">' +
        (completa(c) ? 'Pasar a ' + esc(sig.n) : 'Pasar a ' + esc(sig.n) + ' (faltan ' + faltan.length + ')') + '</button>'
      : '';

    $('#ficha').innerHTML =
      '<div class="f-top"><div><div class="caps">Ficha del cliente</div><h2 class="f-tit">' + esc(c.nombre) + '</h2>' +
        '<div class="meta">' + esc(tipoNombre(c.tipo)) + ' · ' + esc(c.ciudad) + ' · ' + esc(c.partner) + '</div></div>' +
        '<button type="button" class="x" data-act="cerrar-ficha" aria-label="Cerrar ficha">×</button></div>' +
      (al.length ? '<div class="f-alertas">' + al.map((a) => '<div>' + esc(a.titulo) + '</div>').join('') + '</div>' : '') +
      '<div class="pasos">' + ETAPAS.map((e, j) => '<span class="paso ' + (j < i ? 'hecho' : '') + ' ' + (j === i ? 'ahora' : '') + '">' + esc(e.n) + '</span>').join('') + '</div>' +
      '<p class="meta" style="margin-top:12px">En <b>' + esc(et.n) + '</b> desde hace ' + dE + ' de ' + et.dias + ' días.</p>' +

      '<h3 class="sec">Checklist de ' + esc(et.n) + ' <small>' + h + ' de ' + f.length + '</small></h3>' +
      '<ul class="checks">' + f.map((t, j) => '<li><label><input type="checkbox" data-act="check" data-id="' + c.id + '" data-i="' + j + '" ' + (c.check[j] ? 'checked' : '') + '> <span>' + esc(t) + '</span></label></li>').join('') + '</ul>' +

      '<h3 class="sec">Qué falta</h3>' +
      (faltan.length ? '<ul class="falta">' + faltan.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '<p class="meta">Nada pendiente en esta etapa.</p>') +

      '<h3 class="sec">Cómo avanzar</h3>' +
      '<p class="paso-txt">' + esc(paso) + '</p>' +
      '<div class="f-btns">' + btnPasar + '<button type="button" class="b" data-act="propuesta" data-id="' + c.id + '">Abrir propuesta</button></div>' +
      bloqueOrden +

      '<h3 class="sec">Datos</h3>' +
      '<form class="form" data-form="datos" data-id="' + c.id + '">' +
        '<label>Nombre<input class="campo" name="nombre" value="' + esc(c.nombre) + '" required></label>' +
        '<div class="dos"><label>Tipo<select class="campo" name="tipo">' + selectTipo(c.tipo) + '</select></label>' +
        '<label>Ciudad<input class="campo" name="ciudad" value="' + esc(c.ciudad) + '"></label></div>' +
        '<label>Partner a cargo<select class="campo" name="partner">' + selectPartner(c.partner) + '</select></label>' +
        '<fieldset class="areas"><legend class="caps">Áreas y paquete</legend>' + serviciosInputs(c.servicios) + '</fieldset>' +
        '<div class="dos"><label>Próximo pago<input class="campo" type="date" name="proximoPago" value="' + esc(c.proximoPago) + '"></label>' +
        '<label>Renovación<input class="campo" type="date" name="renovacion" value="' + esc(c.renovacion) + '"></label></div>' +
        '<div><button type="submit" class="b v">Guardar datos</button></div>' +
      '</form>' +

      '<h3 class="sec">Notas</h3>' +
      '<form class="form" data-form="nota" data-id="' + c.id + '">' +
        '<textarea class="campo" name="t" rows="2" placeholder="Escribe una nota corta" required></textarea>' +
        '<div><button type="submit" class="b sm">Agregar nota</button></div>' +
      '</form>' +
      '<ul class="hist" style="margin-top:12px">' + (c.notas.map((n) => '<li><small>' + horaTxt(n.f) + '</small>' + esc(n.t) + '</li>').join('') || '<li class="meta">Sin notas</li>') + '</ul>' +

      '<h3 class="sec">Historial</h3>' +
      '<ul class="hist">' + c.historial.slice(0, 30).map((x) => '<li><small>' + horaTxt(x.f) + '</small>' + esc(x.t) + '</li>').join('') + '</ul>' +

      '<div class="f-btns">' +
        (cobra(c) && valorMes(c) > 0 ? '<button type="button" class="b sm" data-act="pago" data-id="' + c.id + '">Registrar pago</button>' : '') +
        (c.etapa === 'activo' ? '<button type="button" class="b sm" data-act="reporte" data-id="' + c.id + '">Marcar reporte enviado</button>' : '') +
        '<button type="button" class="b sm" data-act="eliminar" data-id="' + c.id + '">Eliminar cliente</button>' +
      '</div>';
  }

  /* ---------- modales ---------- */
  function abrirModal(titulo, cuerpo) {
    const m = $('#modal');
    m.innerHTML = '<div class="modal-caja" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '">' +
      '<div class="modal-top"><div class="caps">' + esc(titulo) + '</div>' +
      '<button type="button" class="x" data-act="modal-cerrar" aria-label="Cerrar">×</button></div>' + cuerpo + '</div>';
    m.hidden = false;
    const primero = m.querySelector('input,select,textarea');
    if (primero) primero.focus();
  }
  function cerrarModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

  function abrirNuevo() {
    abrirModal('Nuevo cliente',
      '<form class="form" data-form="nuevo">' +
        '<label>Nombre del negocio<input class="campo" name="nombre" required></label>' +
        '<div class="dos"><label>Tipo<select class="campo" name="tipo">' + selectTipo('hotel') + '</select></label>' +
        '<label>Ciudad<input class="campo" name="ciudad" value="' + esc(B.clientes.hotel.ciudad) + '"></label></div>' +
        '<label>Partner a cargo<select class="campo" name="partner">' + selectPartner(partners()[0]) + '</select></label>' +
        '<fieldset class="areas"><legend class="caps">Áreas y paquete</legend>' + serviciosInputs([]) + '</fieldset>' +
        '<p class="meta">Entra en Prospecto con la fecha de hoy.</p>' +
        '<div><button type="submit" class="b v">Crear cliente</button></div>' +
      '</form>');
  }

  function abrirInvitar() {
    abrirModal('Invitar partner',
      '<form class="form" data-form="invitar">' +
        '<p class="meta">Genera un link personalizado para que el partner vea la propuesta de trabajo con su nombre.</p>' +
        '<label>Nombre del partner<input class="campo" name="para" required placeholder="Ej: Martín"></label>' +
        '<label>Área<select class="campo" name="area">' + AREAS.map((a) => '<option value="' + a + '">' + esc(B.areas[a].nombre) + '</option>').join('') + '</select></label>' +
        '<label>Quién firma (de)<input class="campo" name="de" list="lista-partners" required placeholder="Tu nombre o el de tu equipo"></label>' +
        '<datalist id="lista-partners">' + partners().map((p) => '<option value="' + esc(p) + '"></option>').join('') + '</datalist>' +
        '<div><button type="submit" class="b v">Generar link</button></div>' +
      '</form><div id="link-box"></div>');
  }

  function abrirMover(id) {
    const c = cliente(id);
    if (!c) return;
    abrirModal('Mover a otra etapa',
      '<p class="meta">' + esc(c.nombre) + ' está en ' + esc(etapa(c).n) + '.</p>' +
      '<div class="mover">' + ETAPAS.map((e) => '<button type="button" class="b" data-act="mover-a" data-id="' + id + '" data-k="' + e.k + '" ' + (e.k === c.etapa ? 'disabled' : '') + '>' + esc(e.n) + '</button>').join('') + '</div>');
  }

  function abrirPropuesta(c) {
    const a = c.servicios[0] ? c.servicios[0].area : '';
    const url = '../propuesta/index.html?a=' + encodeURIComponent(a) + '&c=' + encodeURIComponent(c.tipo) +
      '&cl=' + encodeURIComponent(c.nombre) + '&de=' + encodeURIComponent(c.partner);
    window.open(url, '_blank', 'noopener');
  }

  /* ---------- copiar, exportar, importar ---------- */
  function copiarViejo(txt, ok) {
    const t = document.createElement('textarea');
    t.value = txt;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    try { document.execCommand('copy'); ok(); }
    catch (e) { toast('No se pudo copiar. Selecciónalo a mano.'); }
    t.remove();
  }
  function copiar(txt, msg) {
    const ok = () => toast(msg || 'Copiado');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, () => copiarViejo(txt, ok));
    else copiarViejo(txt, ok);
  }

  function exportar() {
    const blob = new Blob([JSON.stringify({ app: 'bg_sistema', version: 1, fecha: new Date().toISOString(), datos: S }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sistema-begrow-' + fmtIso(hoy()) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('Copia descargada');
  }
  function importar(file) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(r.result);
        const d = o.datos || o;
        if (!d || !Array.isArray(d.clientes)) throw new Error('formato');
        if (!confirm('¿Reemplazar los datos actuales por ' + d.clientes.length + ' clientes de la copia?')) return;
        S = { version: 1, partners: Array.isArray(d.partners) ? d.partners : PARTNERS.slice(), clientes: d.clientes };
        cerrarFicha();
        cambiado('Copia importada');
      } catch (e) { toast('Ese archivo no es una copia de este sistema.'); }
    };
    r.readAsText(file);
  }

  /* ---------- aviso ---------- */
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('ver');
    clearTimeout(TT);
    TT = setTimeout(() => t.classList.remove('ver'), 2600);
  }

  /* ---------- eventos ---------- */
  function accion(k, el) {
    const id = el.dataset.id;
    switch (k) {
      case 'nuevo-cliente': abrirNuevo(); break;
      case 'invitar': abrirInvitar(); break;
      case 'ficha': abrirFicha(id); break;
      case 'cerrar-ficha': cerrarFicha(); break;
      case 'modal-cerrar': cerrarModal(); break;
      case 'accion': {
        const tp = el.dataset.tipo;
        if (tp === 'pago') registrarPago(id);
        else if (tp === 'reporte') marcarReporte(id);
        else abrirFicha(id);
        break;
      }
      case 'check': toggleCheck(id, Number(el.dataset.i)); break;
      case 'pasar': pasar(id); break;
      case 'pago': registrarPago(id); break;
      case 'reporte': marcarReporte(id); break;
      case 'eliminar': eliminarCliente(id); break;
      case 'mover': abrirMover(id); break;
      case 'mover-a':
        if (cambiarEtapa(id, el.dataset.k)) { cerrarModal(); cambiado('Cliente movido a ' + etapaNombre(el.dataset.k)); }
        break;
      case 'propuesta': { const c = cliente(id); if (c) abrirPropuesta(c); break; }
      case 'copiar-orden': {
        const c = cliente(id);
        const o = c && ordenElegida(c);
        if (o) copiar(promptDe(c, o.sel.b.p), 'Orden copiada. Pégala en Claude.');
        break;
      }
      case 'copiar-link': copiar(($('#' + el.dataset.target) || {}).value || '', 'Link copiado'); break;
      case 'ver-partner':
        FILT.partner = el.dataset.id;
        irA('clientes');
        break;
      case 'exportar': exportar(); break;
      case 'restaurar':
        if (confirm('¿Restaurar la muestra? Se perderán tus cambios.')) {
          S = muestra();
          cerrarFicha();
          cambiado('Muestra restaurada');
        }
        break;
      default: break;
    }
  }

  function onSubmit(e) {
    const f = e.target;
    const tipo = f.dataset && f.dataset.form;
    if (!tipo) return;
    e.preventDefault();
    const d = new FormData(f);
    const id = f.dataset.id;

    if (tipo === 'nuevo') {
      const nombre = String(d.get('nombre') || '').trim();
      if (!nombre) { toast('Escribe el nombre del negocio.'); return; }
      const servicios = servicesFromForm(d);
      if (!servicios.length) { toast('Marca al menos un área.'); return; }
      const t = String(d.get('tipo') || 'hotel');
      const c = {
        id: 'c' + Date.now().toString(36),
        nombre: nombre, tipo: t,
        ciudad: String(d.get('ciudad') || '').trim() || B.clientes[t].ciudad,
        partner: String(d.get('partner') || ''),
        servicios: servicios,
        etapa: 'prospecto', etapaDesde: fmtIso(hoy()),
        check: ETAPAS[0].falta.map(() => false),
        proximoPago: '', renovacion: '', ultimoReporte: '',
        notas: [],
        historial: [{ f: new Date().toISOString(), t: 'Cliente creado en Prospecto' }]
      };
      S.clientes.push(c);
      cerrarModal();
      guardar();
      render();
      abrirFicha(c.id);
      toast('Cliente creado');
      return;
    }

    if (tipo === 'invitar') {
      const para = String(d.get('para') || '').trim();
      const area = String(d.get('area') || AREAS[0]);
      const de = String(d.get('de') || '').trim();
      if (!para || !de) { toast('Completa el nombre y quién firma.'); return; }
      const url = new URL('../index.html', location.href);
      url.search = '?para=' + encodeURIComponent(para) + '&area=' + encodeURIComponent(area) + '&de=' + encodeURIComponent(de);
      $('#link-box').innerHTML = '<div class="link-box">' +
        '<label>Link para enviar<input class="campo" id="link-inv" readonly value="' + esc(url.href) + '"></label>' +
        '<div><button type="button" class="b v" data-act="copiar-link" data-target="link-inv">Copiar link</button></div>' +
        '<p class="meta">Es un link local hasta que publiques la página. Cuando la publiques, cambia la dirección.</p></div>';
      return;
    }

    if (tipo === 'datos') {
      const c = cliente(id);
      if (!c) return;
      const nombre = String(d.get('nombre') || '').trim();
      if (!nombre) { toast('El nombre no puede quedar vacío.'); return; }
      const servicios = servicesFromForm(d);
      if (!servicios.length) { toast('Deja al menos un área.'); return; }
      c.nombre = nombre;
      c.tipo = String(d.get('tipo') || c.tipo);
      c.ciudad = String(d.get('ciudad') || '').trim() || c.ciudad;
      c.partner = String(d.get('partner') || c.partner);
      c.servicios = servicios;
      c.proximoPago = String(d.get('proximoPago') || '');
      c.renovacion = String(d.get('renovacion') || '');
      cambiado('Datos guardados');
      return;
    }

    if (tipo === 'nota') {
      const texto = String(d.get('t') || '').trim();
      if (texto) agregarNota(id, texto);
    }
  }

  function onChange(e) {
    const t = e.target;
    if (t.dataset && t.dataset.filtro) {
      const k = t.dataset.filtro;
      FILT[k] = t.type === 'checkbox' ? t.checked : t.value;
      tablaBox();
      return;
    }
    if (t.id === 'inp-import') {
      if (t.files && t.files[0]) importar(t.files[0]);
      t.value = '';
      return;
    }
    if (t.dataset && t.dataset.booster) {
      const p = t.value.split('|');
      ELEGIDO[t.dataset.booster] = { a: p[0], i: Number(p[1]) };
      renderFicha();
      return;
    }
    if (t.name === 'tipo' && t.form && t.form.dataset.form === 'nuevo' && B.clientes[t.value]) {
      t.form.elements.ciudad.value = B.clientes[t.value].ciudad;
    }
  }

  function bind() {
    document.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-vista]');
      if (nav) { irA(nav.dataset.vista); return; }
      const el = e.target.closest('[data-act]');
      if (el) accion(el.dataset.act, el);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#modal').hidden) cerrarModal();
        else if (FICHA_ID) cerrarFicha();
        return;
      }
      if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-act],article[data-act]')) e.target.click();
    });
    document.addEventListener('submit', onSubmit);
    document.addEventListener('change', onChange);
    document.addEventListener('input', (e) => {
      if (e.target.dataset && e.target.dataset.filtro === 'q') { FILT.q = e.target.value; tablaBox(); }
    });
    $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') cerrarModal(); });

    // arrastrar tarjetas entre etapas (escritorio)
    document.addEventListener('dragstart', (e) => {
      const k = e.target.closest && e.target.closest('.kc');
      if (!k) return;
      e.dataTransfer.setData('text/plain', k.dataset.id);
      e.dataTransfer.effectAllowed = 'move';
      k.classList.add('arrastrando');
    });
    document.addEventListener('dragend', () => {
      $$('.arrastrando').forEach((x) => x.classList.remove('arrastrando'));
      $$('.col.over').forEach((x) => x.classList.remove('over'));
    });
    document.addEventListener('dragover', (e) => {
      const col = e.target.closest && e.target.closest('.col');
      if (!col) return;
      e.preventDefault();
      col.classList.add('over');
    });
    document.addEventListener('dragleave', (e) => {
      const col = e.target.closest && e.target.closest('.col');
      if (col && !col.contains(e.relatedTarget)) col.classList.remove('over');
    });
    document.addEventListener('drop', (e) => {
      const col = e.target.closest && e.target.closest('.col');
      if (!col) return;
      e.preventDefault();
      col.classList.remove('over');
      const id = e.dataTransfer.getData('text/plain');
      if (cambiarEtapa(id, col.dataset.k)) cambiado('Cliente movido a ' + etapaNombre(col.dataset.k));
      else render();
    });
  }

  /* ---------- arranque ---------- */
  S = cargar();
  guardar();
  bind();
  render();
})();
