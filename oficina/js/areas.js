/* Oficina BeGrow · configuración por oficio, utilidades y "Hoy" de cada área.
   Lee los textos y boosters de ../datos.js (window.BG). No modifica datos. */
window.OFICINA = (function () {
  'use strict';
  const BG = window.BG;
  const U = {};
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  U.fl = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  U.hoy = () => U.fl(new Date());
  U.add = (iso, n) => { const p = iso.split('-').map(Number); return U.fl(new Date(p[0], p[1] - 1, p[2] + n)); };
  U.diasEntre = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  U.corta = iso => { const p = iso.split('-').map(Number); return p[2] + ' ' + MESES[p[1] - 1]; };
  U.larga = iso => { const p = iso.split('-').map(Number); return p[2] + ' de ' + MESES_L[p[1] - 1] + ' de ' + p[0]; };
  U.mesTxt = iso => { const p = iso.split('-').map(Number); return MESES_L[p[1] - 1] + ' ' + p[0]; };
  U.money = n => '$' + Math.round(n || 0).toLocaleString('es-CO');
  U.num = n => Math.round(n || 0).toLocaleString('es-CO');
  U.dec = (x, d = 1) => (x || 0).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
  U.pct = (x, d = 1) => (x * 100).toLocaleString('es-CO', { maximumFractionDigits: d }) + ' %';
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.enRango = (dias, a, b) => (dias || []).filter(d => d.f >= a && d.f <= b);
  U.cli = (clientes, id) => (clientes || []).find(c => c.id === id) || { id: '', nombre: 'Sin cliente', cpaObj: 0, estado: '' };
  U.metricas = dias => {
    let g = 0, i = 0, c = 0, r = 0, al = 0;
    (dias || []).forEach(d => { g += d.g; i += d.i; c += d.c; r += d.r; al += d.al; });
    return { g, i, c, r, al, ctr: i ? c / i : 0, cpa: r ? g / r : 0, freq: al ? i / al : 0, cpc: c ? g / c : 0 };
  };

  // Semáforo de un creativo, mirando los últimos 14 días
  U.SEM = {
    ganando: { t: 'Ganando', c: 'ok' },
    estable: { t: 'Estable', c: 'medio' },
    cambiar: { t: 'Cambiar', c: 'mal' },
    nuevo: { t: 'Sin datos', c: 'nd' }
  };
  U.semaforo = (p, cl) => {
    if (!p.dias || !p.dias.length) return 'nuevo';
    const hoy = U.hoy();
    const m = U.metricas(U.enRango(p.dias, U.add(hoy, -13), hoy));
    const obj = (cl && cl.cpaObj) || 0;
    if (m.r && obj && m.cpa <= 0.85 * obj && m.freq < 3) return 'ganando';
    if (m.freq >= 3.2 || (m.r && obj && m.cpa > 1.2 * obj) || (m.ctr && m.ctr < 0.009) || (!m.r && m.g > 150000)) return 'cambiar';
    return 'estable';
  };

  // Avisos que mandaría la API de Meta (en la muestra se calculan con los datos de ejemplo)
  function avisosTrafico(st) {
    const hoy = U.hoy(), out = [];
    st.piezas.forEach(p => {
      const cl = U.cli(st.clientes, p.cliente);
      const sm = U.semaforo(p, cl);
      if (sm === 'nuevo') return;
      const m14 = U.metricas(U.enRango(p.dias, U.add(hoy, -13), hoy));
      const m7 = U.metricas(U.enRango(p.dias, U.add(hoy, -6), hoy));
      const prev = U.metricas(U.enRango(p.dias, U.add(hoy, -13), U.add(hoy, -7)));
      const base = { img: p.img, pieza: p.id, cliente: cl.nombre };
      if (sm === 'ganando') out.push(Object.assign({}, base, { tono: 'ok', t: 'Ganando: escalar presupuesto', txt: p.titulo + ' · CPA ' + U.money(m14.cpa) + ' contra objetivo de ' + U.money(cl.cpaObj) + '.' }));
      if (sm === 'cambiar' && m14.freq >= 3.2) out.push(Object.assign({}, base, { tono: 'alerta', t: 'Frecuencia ' + U.dec(m14.freq) + ': cambiar creativo', txt: p.titulo + '. La misma gente lo ve muchas veces.' }));
      if (prev.r && m7.r && prev.cpa) {
        const ch = m7.cpa / prev.cpa - 1;
        if (ch >= 0.2) out.push(Object.assign({}, base, { tono: 'alerta', t: 'CPA subió ' + Math.round(ch * 100) + ' %: revisar', txt: p.titulo + '. Antes ' + U.money(prev.cpa) + ', esta semana ' + U.money(m7.cpa) + '.' }));
      }
      if (sm === 'estable' && m14.freq >= 2.8) out.push(Object.assign({}, base, { tono: 'aviso', t: 'Frecuencia alta: preparar reemplazo', txt: p.titulo + ' empieza a cansar. Ten listo el siguiente.' }));
    });
    const orden = { alerta: 0, aviso: 1, ok: 2 };
    return out.sort((a, b) => orden[a.tono] - orden[b.tono]).slice(0, 8);
  }

  // Helpers de conteo para las demás oficinas
  const cuenta = (st, est) => st.piezas.filter(p => p.estado === est).length;
  const avisosRevision = (st, est, dias, txt, tono) => st.piezas
    .filter(p => p.estado === est && U.diasEntre(p.mov, U.hoy()) >= dias)
    .map(p => ({ img: p.img, pieza: p.id, cliente: (U.cli(st.clientes, p.cliente)).nombre, tono, t: p.titulo + ': ' + txt, txt: 'Sin movimiento hace ' + U.diasEntre(p.mov, U.hoy()) + ' días.' }));
  const tareasPend = st => st.tareas.filter(t => !t.hecha).length;

  const TRAFICO_HOY = (st) => {
    const hoy = U.hoy(), h7 = U.add(hoy, -6);
    let gastoHoy = 0, resHoy = 0, ganando = 0;
    st.piezas.forEach(p => {
      (p.dias || []).forEach(d => { if (d.f === hoy) { gastoHoy += d.g; resHoy += d.r; } });
      if (U.semaforo(p, U.cli(st.clientes, p.cliente)) === 'ganando') ganando++;
    });
    const todos = U.metricas([].concat(...st.piezas.map(p => U.enRango(p.dias, h7, hoy))));
    const tabla = st.clientes.map(c => {
      const m = U.metricas([].concat(...st.piezas.filter(p => p.cliente === c.id).map(p => U.enRango(p.dias, h7, hoy))));
      return { nombre: c.nombre, gasto: m.g, res: m.r, cpa: m.cpa, obj: c.cpaObj, ok: m.r && c.cpaObj ? m.cpa <= c.cpaObj : null };
    });
    return {
      kpis: [
        { t: 'Gasto de hoy', v: U.money(gastoHoy), s: 'en todas las cuentas' },
        { t: 'Resultados de hoy', v: U.num(resHoy), s: 'compras y contactos' },
        { t: 'Costo por resultado', v: U.money(todos.cpa), s: 'últimos 7 días' },
        { t: 'Creativos ganando', v: ganando, s: 'de ' + st.piezas.length + ' en la oficina' }
      ],
      avisos: avisosTrafico(st),
      tabla,
      tareas: true
    };
  };

  const DISENO_HOY = st => ({
    kpis: [
      { t: 'En cola', v: cuenta(st, 'pedido') + cuenta(st, 'en_diseno'), s: 'pedidos y piezas en diseño' },
      { t: 'Esperan al cliente', v: cuenta(st, 'revision'), s: 'en revisión' },
      { t: 'Con cambios', v: cuenta(st, 'cambios'), s: 'piden ajustes' },
      { t: 'Entregadas', v: cuenta(st, 'entregada'), s: 'listas en la carpeta' }
    ],
    avisos: avisosRevision(st, 'revision', 2, 'sin respuesta del cliente', 'alerta').concat(avisosRevision(st, 'en_diseno', 3, 'lleva mucho tiempo en diseño', 'aviso')),
    tareas: true
  });

  const VIDEO_HOY = st => {
    const hoy = U.hoy(), en7 = U.add(hoy, 7);
    const entregas = st.calendario.filter(e => e.fecha >= hoy && e.fecha <= en7).length;
    return {
      kpis: [
        { t: 'Por cortar', v: cuenta(st, 'material') + cuenta(st, 'cortes'), s: 'material recibido o en corte' },
        { t: 'Para revisar', v: cuenta(st, 'version'), s: 'versiones listas para el cliente' },
        { t: 'Entregas 7 días', v: entregas, s: 'en el calendario' },
        { t: 'Aprobados', v: cuenta(st, 'aprobado') + cuenta(st, 'entregado'), s: 'listos para publicar' }
      ],
      avisos: avisosRevision(st, 'version', 2, 'sin respuesta a la versión', 'alerta').concat(avisosRevision(st, 'cambios', 1, 'tiene cambios pendientes', 'aviso')),
      tareas: true
    };
  };

  const CONTENIDO_HOY = st => {
    const hoy = U.hoy();
    const pubHoy = st.calendario.filter(e => e.fecha === hoy).length;
    const pub = st.piezas.filter(p => p.estado === 'publicado');
    const alc7 = pub.reduce((s, p) => s + (p.alcance || 0), 0);
    return {
      kpis: [
        { t: 'Publicar hoy', v: pubHoy, s: 'según el calendario' },
        { t: 'Por grabar', v: cuenta(st, 'idea') + cuenta(st, 'guion'), s: 'ideas y guiones' },
        { t: 'Programadas', v: cuenta(st, 'programado'), s: 'listas en Metricool' },
        { t: 'Alcance publicado', v: U.num(alc7), s: 'suma de publicaciones' }
      ],
      avisos: avisosRevision(st, 'guion', 3, 'guion sin grabar', 'aviso'),
      tareas: true
    };
  };

  const AUTO_HOY = st => ({
    kpis: [
      { t: 'Proyectos activos', v: cuenta(st, 'levantamiento') + cuenta(st, 'construccion') + cuenta(st, 'pruebas'), s: 'en marcha' },
      { t: 'En pruebas', v: cuenta(st, 'pruebas'), s: 'revisar antes de publicar' },
      { t: 'Publicados', v: cuenta(st, 'publicado'), s: 'páginas en vivo' },
      { t: 'Tareas', v: tareasPend(st), s: 'pendientes hoy' }
    ],
    avisos: avisosRevision(st, 'pruebas', 2, 'lleva 2 días en pruebas', 'aviso'),
    tareas: true
  });

  const PROG_HOY = st => {
    const abiertos = st.piezas.filter(p => p.estado !== 'publicado').length;
    return {
      kpis: [
        { t: 'Tickets abiertos', v: abiertos, s: 'pendientes de entregar' },
        { t: 'En pruebas', v: cuenta(st, 'pruebas'), s: 'revisar antes de publicar' },
        { t: 'Publicados', v: cuenta(st, 'publicado'), s: 'entregas en vivo' },
        { t: 'Tareas', v: tareasPend(st), s: 'pendientes hoy' }
      ],
      avisos: avisosRevision(st, 'revision', 2, 'sin respuesta del cliente', 'alerta').concat(avisosRevision(st, 'en_curso', 3, 'lleva mucho tiempo en construcción', 'aviso')),
      tareas: true
    };
  };

  const VENTAS_HOY = st => {
    const nuevos = st.piezas.filter(p => p.estado === 'nuevo');
    const cerrado = st.piezas.filter(p => p.estado === 'pagado').reduce((s, p) => s + (p.valor || 0), 0);
    return {
      kpis: [
        { t: 'Sin responder', v: nuevos.length, s: 'contactos nuevos' },
        { t: 'Propuestas abiertas', v: cuenta(st, 'propuesta'), s: 'esperando respuesta' },
        { t: 'Cerrados', v: cuenta(st, 'pagado'), s: 'pagados' },
        { t: 'Valor cerrado', v: U.money(cerrado), s: 'en la oficina' }
      ],
      avisos: nuevos.slice(0, 4).map(p => ({ cliente: (U.cli(st.clientes, p.cliente)).nombre, tono: 'alerta', t: 'Responder ya: ' + p.titulo, txt: 'Responder en menos de 5 minutos mejora el cierre.' })),
      tareas: true
    };
  };

  // Comisión por paquete de ventas (de datos.js: "+ 5 %", "+ 7 %", "+ 8 %")
  const COMISION = { Respuesta: 0.05, Cierre: 0.07, Equipo: 0.08 };

  const FLUJO = {
    disp: {
      quincena: 'Cada 15 y 30 del mes',
      mensual: 'Cada día 1 del mes',
      semanal: 'Cada lunes a las 8 a. m.',
      diario: 'Todos los días a las 8 a. m.',
      cpa_sube: 'El costo por resultado sube más de X %',
      frecuencia: 'La frecuencia pasa de X',
      nuevo_lead: 'Llega un contacto nuevo',
      revision_dias: 'Una pieza lleva más de X días sin respuesta',
      entrega_lista: 'Una entrega queda lista',
      nuevo_pedido: 'Llega un pedido o brief nuevo',
      publicado: 'Una pieza se marca como publicada'
    },
    cond: {
      ninguna: 'Siempre',
      activo: 'Solo si el cliente está activo',
      gasto_mayor: 'Solo si el gasto pasa de X pesos',
      sin_respuesta: 'Solo si el cliente no ha respondido'
    },
    acc: {
      reporte_wa: 'Generar reporte y enviarlo por WhatsApp',
      avisar: 'Avisarme en la oficina',
      pausar: 'Proponer pausar el anuncio (espera mi OK)',
      orden_claude: 'Preparar la orden para Claude Code',
      recordatorio: 'Recordatorio al cliente por WhatsApp',
      mover: 'Mover la pieza a otra columna',
      marcar: 'Marcar como entregada'
    }
  };

  const PLANTILLAS = {
    trafico: [
      { nombre: 'Reporte diario', desc: 'Cada mañana: gasto y resultados de ayer de cada cliente, en PDF.', activo: true, disparador: { k: 'diario' }, condicion: { k: 'activo' }, acciones: [{ k: 'reporte_wa' }] },
      { nombre: 'Reporte quincenal (15 y 30)', desc: 'Cada 15 y 30 manda el reporte en PDF del cliente por WhatsApp.', activo: true, disparador: { k: 'quincena' }, condicion: { k: 'activo' }, acciones: [{ k: 'reporte_wa' }] },
      { nombre: 'Reporte mensual', desc: 'El día 1 arma el reporte del mes anterior en PDF para el cliente.', activo: true, disparador: { k: 'mensual' }, condicion: { k: 'activo' }, acciones: [{ k: 'reporte_wa' }] },
      { nombre: 'Alerta de CPA', desc: 'Si el costo por resultado sube mucho, te avisa en la oficina.', activo: true, disparador: { k: 'cpa_sube', v: '20' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }] },
      { nombre: 'Rotar creativo cansado', desc: 'Si el anuncio ya se repite mucho, prepara el reemplazo con Claude.', activo: false, disparador: { k: 'frecuencia', v: '3.2' }, condicion: { k: 'gasto_mayor', v: '100000' }, acciones: [{ k: 'avisar' }, { k: 'orden_claude' }] },
    ],
    diseno: [
      { nombre: 'Revisión lenta del cliente', desc: 'Si una pieza lleva 2 días esperando, recuerda al cliente.', activo: true, disparador: { k: 'revision_dias', v: '2' }, condicion: { k: 'sin_respuesta' }, acciones: [{ k: 'recordatorio' }, { k: 'avisar' }] },
      { nombre: 'Entrega lista', desc: 'Cuando una pieza queda aprobada, la marca como entregada.', activo: true, disparador: { k: 'entrega_lista' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'marcar' }] },
      { nombre: 'Brief nuevo a Claude', desc: 'Cada pedido nuevo abre la orden de diseño.', activo: false, disparador: { k: 'nuevo_pedido' }, condicion: { k: 'activo' }, acciones: [{ k: 'orden_claude' }] }
    ],
    video: [
      { nombre: 'Versión sin respuesta', desc: 'Si la versión lleva 2 días sin respuesta, recuerda al cliente.', activo: true, disparador: { k: 'revision_dias', v: '2' }, condicion: { k: 'sin_respuesta' }, acciones: [{ k: 'recordatorio' }] },
      { nombre: 'Entrega lista', desc: 'Cuando el cliente aprueba, marca la entrega.', activo: true, disparador: { k: 'entrega_lista' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'marcar' }, { k: 'avisar' }] },
      { nombre: 'Material nuevo a cortes', desc: 'Material recibido abre la orden de cortes.', activo: false, disparador: { k: 'nuevo_pedido' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'orden_claude' }] }
    ],
    contenido: [
      { nombre: 'Recordatorio de publicación', desc: 'El día anterior a publicar, avisa para revisar el texto.', activo: true, disparador: { k: 'diario' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }] },
      { nombre: 'Reporte mensual de métricas', desc: 'El día 1 arma el resumen del mes para el cliente.', activo: true, disparador: { k: 'mensual' }, condicion: { k: 'activo' }, acciones: [{ k: 'reporte_wa' }] },
      { nombre: 'Guion sin grabar', desc: 'Si un guion lleva 3 días sin grabarse, avisa.', activo: false, disparador: { k: 'revision_dias', v: '3' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }] }
    ],
    automatizacion: [
      { nombre: 'Página publicada', desc: 'Cuando una página sale en vivo, avisa y crea la tarea de revisión.', activo: true, disparador: { k: 'publicado' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }, { k: 'orden_claude' }] },
      { nombre: 'Revisión de pruebas', desc: 'Si un proyecto lleva 2 días en pruebas, avisa.', activo: true, disparador: { k: 'revision_dias', v: '2' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }] }
    ],
    programacion: [
      { nombre: 'Reporte semanal de entregas', desc: 'Cada lunes resume qué se entregó y cuántas fichas se ganaron.', activo: true, disparador: { k: 'semanal' }, condicion: { k: 'activo' }, acciones: [{ k: 'reporte_wa' }] },
      { nombre: 'Ticket sin respuesta', desc: 'Si el cliente no responde en 2 días, le recuerda la prueba pendiente.', activo: true, disparador: { k: 'revision_dias', v: '2' }, condicion: { k: 'sin_respuesta' }, acciones: [{ k: 'recordatorio' }, { k: 'avisar' }] },
      { nombre: 'Publicado: avisar y cerrar', desc: 'Cuando una entrega sale en vivo, avisa y la marca como publicada.', activo: true, disparador: { k: 'publicado' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'avisar' }, { k: 'marcar' }] },
      { nombre: 'Orden de arreglo a Claude Code', desc: 'Cada ticket nuevo prepara la orden para Claude Code.', activo: false, disparador: { k: 'nuevo_pedido' }, condicion: { k: 'ninguna' }, acciones: [{ k: 'orden_claude' }] }
    ],
    ventas: [
      { nombre: 'Lead nuevo: respuesta rápida', desc: 'Cada contacto nuevo recibe primer mensaje y aviso.', activo: true, disparador: { k: 'nuevo_lead' }, condicion: { k: 'activo' }, acciones: [{ k: 'avisar' }, { k: 'recordatorio' }] },
      { nombre: 'Seguimiento día 1, 3 y 7', desc: 'Si no responde, manda los seguimientos a tiempo.', activo: true, disparador: { k: 'revision_dias', v: '1' }, condicion: { k: 'sin_respuesta' }, acciones: [{ k: 'recordatorio' }] },
      { nombre: 'Reporte semanal de cierres', desc: 'Cada lunes resume cuántos se cerraron y cuánta comisión.', activo: false, disparador: { k: 'semanal' }, condicion: { k: 'activo' }, acciones: [{ k: 'reporte_wa' }] }
    ]
  };

  const CONEXIONES = {
    trafico: [
      { n: 'Meta Ads', d: 'Gasto, resultados y frecuencia de cada anuncio.' },
      { n: 'Google Ads', d: 'Búsquedas y campañas de Google.' },
      { n: 'WhatsApp', d: 'Envío de reportes y avisos al cliente.' },
      { n: 'Google Drive', d: 'Carpeta del cliente con sus piezas.' }
    ],
    diseno: [
      { n: 'Canva', d: 'Plantillas y diseños del cliente.' },
      { n: 'Figma', d: 'Piezas y componentes de la marca.' },
      { n: 'WhatsApp', d: 'Pedidos y aprobaciones del cliente.' },
      { n: 'Google Drive', d: 'Carpeta de archivos finales.' }
    ],
    video: [
      { n: 'Google Drive', d: 'Material que manda el cliente.' },
      { n: 'WhatsApp', d: 'Versiones y aprobaciones.' },
      { n: 'Metricool', d: 'Programación de reels.' }
    ],
    contenido: [
      { n: 'Metricool', d: 'Calendario y programación de publicaciones.' },
      { n: 'Instagram', d: 'Alcance, guardados y compartidos.' },
      { n: 'TikTok', d: 'Vistas y comentarios.' },
      { n: 'Notion', d: 'Guiones y calendario del mes.' }
    ],
    automatizacion: [
      { n: 'GitHub Pages', d: 'Páginas publicadas del cliente.' },
      { n: 'Supabase', d: 'Base de datos de reservas y pedidos.' },
      { n: 'WhatsApp', d: 'Cotizador y mensajes automáticos.' }
    ],
    programacion: [
      { n: 'GitHub', d: 'Repositorios y ramas de cada proyecto.' },
      { n: 'Netlify', d: 'Páginas publicadas del cliente.' },
      { n: 'Supabase', d: 'Base de datos y accesos del cliente.' },
      { n: 'WhatsApp', d: 'Bot y avisos a los clientes.' }
    ],
    ventas: [
      { n: 'WhatsApp Business', d: 'Conversaciones con los contactos.' },
      { n: 'LucidBot / ManyChat', d: 'Bot de respuesta automática.' },
      { n: 'Google Sheets', d: 'Ventas pagadas del cliente.' }
    ]
  };

  const AREAS = {
    trafico: {
      id: 'trafico', rol: 'Trafficker', sello: 'trafico',
      vistas: [['hoy', 'Hoy'], ['creativos', 'Creativos'], ['calendario', 'Calendario'], ['reportes', 'Reportes'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: TRAFICO_HOY,
      piezas: { tipo: 'galeria', titulo: 'Creativos', sub: 'Cada anuncio con su semáforo: qué está ganando, qué se queda y qué hay que cambiar.', nuevo: 'Subir creativo' },
      calTitulo: 'Calendario de montaje', calSub: 'Cuándo se monta cada pieza. Arrastra una pieza a otro día para moverla.',
      calTipos: { montar: 'Montar', revisar: 'Revisar', reporte: 'Reporte' }
    },
    diseno: {
      id: 'diseno', rol: 'Diseñadora', sello: 'diseno',
      vistas: [['hoy', 'Hoy'], ['piezas', 'Solicitudes'], ['calendario', 'Entregas'], ['brandkits', 'Brand kits'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: DISENO_HOY,
      columnas: [['pedido', 'Pedido'], ['en_diseno', 'En diseño'], ['revision', 'Revisión del cliente'], ['cambios', 'Con cambios'], ['aprobada', 'Aprobada'], ['entregada', 'Entregada']],
      piezas: { tipo: 'kanban', titulo: 'Solicitudes', sub: 'Cada pieza de un cliente, de la solicitud hasta la entrega. Mueve la tarjeta a su columna.', nuevo: 'Nueva solicitud' },
      calTitulo: 'Calendario de entregas', calSub: 'Cuándo se entrega cada pieza. Arrastra para cambiar la fecha.',
      calTipos: { entrega: 'Entrega', revisar: 'Revisión', reunion: 'Reunión' }
    },
    video: {
      id: 'video', rol: 'Editor', sello: 'video',
      vistas: [['hoy', 'Hoy'], ['piezas', 'Trabajos'], ['calendario', 'Entregas'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: VIDEO_HOY,
      columnas: [['material', 'Material recibido'], ['cortes', 'En cortes'], ['version', 'Versión para revisar'], ['cambios', 'Con cambios'], ['aprobado', 'Aprobado'], ['entregado', 'Entregado']],
      piezas: { tipo: 'kanban', titulo: 'Trabajos', sub: 'Del material recibido a la entrega. Cada video en su columna.', nuevo: 'Nuevo trabajo' },
      calTitulo: 'Calendario de entregas', calSub: 'Cuándo sale cada reel o video.',
      calTipos: { entrega: 'Entrega', revisar: 'Revisión', grabar: 'Grabación' }
    },
    contenido: {
      id: 'contenido', rol: 'Community / Creador', sello: 'contenido',
      vistas: [['hoy', 'Hoy'], ['calendario', 'Calendario'], ['piezas', 'Piezas'], ['metricas', 'Métricas'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: CONTENIDO_HOY,
      columnas: [['idea', 'Idea'], ['guion', 'Guion'], ['grabado', 'Grabado'], ['programado', 'Programado'], ['publicado', 'Publicado']],
      piezas: { tipo: 'kanban', titulo: 'Piezas', sub: 'Cada publicación desde la idea hasta que sale.', nuevo: 'Nueva pieza' },
      calTitulo: 'Calendario editorial', calSub: 'Qué se publica cada día. Arrastra para cambiar el día.',
      calTipos: { publicar: 'Publicar', grabar: 'Grabar', historia: 'Historia' },
      listas: {
        metricas: { titulo: 'Métricas de publicaciones', sub: 'Lo que más alcanza y lo que más guardan.', filtro: p => p.estado === 'publicado',
          cols: [['Publicación', p => p.titulo], ['Fecha', p => U.corta(p.fecha)], ['Alcance', p => U.num(p.alcance)], ['Guardados', p => U.num(p.guardados)], ['Compartidos', p => U.num(p.compartidos)]],
          total: ['alcance', 'guardados', 'compartidos'] }
      }
    },
    automatizacion: {
      id: 'automatizacion', rol: 'Automatizador', sello: 'automatizacion',
      vistas: [['hoy', 'Hoy'], ['piezas', 'Proyectos'], ['tareas', 'Tareas'], ['paginas', 'Páginas'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: AUTO_HOY,
      columnas: [['levantamiento', 'Levantamiento'], ['construccion', 'En construcción'], ['pruebas', 'En pruebas'], ['publicado', 'Publicado']],
      piezas: { tipo: 'kanban', titulo: 'Proyectos', sub: 'Cada sistema, landing o cotizador del cliente, por etapa.', nuevo: 'Nuevo proyecto' },
      listas: {
        paginas: { titulo: 'Páginas publicadas', sub: 'Lo que ya está en vivo y cuánto se usa.', filtro: p => p.estado === 'publicado',
          cols: [['Página', (p, cl) => p.titulo], ['Cliente', (p, cl) => U.cli(cl, p.cliente).nombre], ['Visitas 7 días', p => U.num(p.visitas)], ['Cotizaciones', p => U.num(p.cotizaciones)]],
          total: ['visitas', 'cotizaciones'] }
      }
    },
    programacion: {
      id: 'programacion', rol: 'Programador', sello: 'programacion',
      vistas: [['hoy', 'Hoy'], ['tickets', 'Tickets'], ['recompensas', 'Recompensas'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: PROG_HOY,
      columnas: [['pedido', 'Solicitud'], ['en_curso', 'En construcción'], ['pruebas', 'En pruebas'], ['revision', 'Revisión del cliente'], ['publicado', 'Publicado']],
      piezas: { tipo: 'kanban', titulo: 'Tickets', sub: 'Cada entrega del cliente, de la solicitud hasta publicada. Mueve la tarjeta a su columna.', nuevo: 'Nuevo ticket' }
    },
    ventas: {
      id: 'ventas', rol: 'Closer / Setter', sello: 'ventas',
      vistas: [['hoy', 'Hoy'], ['piezas', 'Embudo'], ['tareas', 'Seguimientos'], ['comisiones', 'Comisiones'], ['flujos', 'Flujos'], ['clientes', 'Clientes'], ['conexiones', 'Conexiones']],
      hoy: VENTAS_HOY,
      columnas: [['nuevo', 'Nuevo contacto'], ['conversando', 'Conversando'], ['propuesta', 'Propuesta enviada'], ['pagado', 'Pagado'], ['perdido', 'Perdido']],
      piezas: { tipo: 'kanban', titulo: 'Embudo', sub: 'Cada conversación en su etapa. Mueve la tarjeta cuando avance.', nuevo: 'Nuevo contacto' },
      listas: {
        comisiones: { titulo: 'Comisiones', sub: 'Solo sobre ventas pagadas. Se cruza con el Sheet del cliente.', filtro: p => p.estado === 'pagado',
          cols: [['Venta', (p, cl) => p.titulo], ['Cliente', (p, cl) => U.cli(cl, p.cliente).nombre], ['Valor', (p, cl) => U.money(p.valor)], ['Comisión', (p, cl) => U.money((p.valor || 0) * (COMISION[(U.cli(cl, p.cliente).paquete || '')] || 0))]],
          total: ['valor', 'comision'] }
      }
    }
  };

  // Textos y datos de cada oficio sacados de datos.js
  Object.keys(AREAS).forEach(k => {
    const a = AREAS[k];
    const b = BG.areas[k];
    a.nombre = b.nombre;
    a.corto = b.corto;
    a.rolDato = b.rol;
    a.promesa = b.promesa;
    a.paquetes = b.paquetes;
    a.boosters = b.boosters;
    a.conexiones = CONEXIONES[k];
    a.plantillas = PLANTILLAS[k];
    a.tareas = [];
    a.modulos = a.vistas;
  });

  U.TONO = { ok: 'ok', medio: 'medio', mal: 'mal', alerta: 'mal', aviso: 'medio' };

  return { util: U, areas: AREAS, flujo: FLUJO, comision: COMISION, orden: ['trafico', 'diseno', 'video', 'contenido', 'automatizacion', 'programacion', 'ventas'] };
})();
