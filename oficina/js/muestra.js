/* Oficina BeGrow · datos de muestra por oficio (se guardan en este navegador).
   Las marcas de muestra son de demostración; no hay datos personales ni cifras reales. */
window.MUESTRA = (function () {
  'use strict';
  const OF = window.OFICINA, U = OF.util, BG = window.BG;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const IMG = {
    cafe: ['img/creativos/cafe-01.jpg', 'img/creativos/cafe-02.jpg', 'img/creativos/cafe-03.jpg', 'img/creativos/cafe-04.jpg', 'img/creativos/cafe-05.jpg', 'img/creativos/cafe-06.jpg'],
    hist: ['img/creativos/menu-historia-01.png', 'img/creativos/menu-historia-02.png', 'img/creativos/menu-historia-03.png', 'img/creativos/menu-historia-04.png', 'img/creativos/menu-historia-05.png', 'img/creativos/menu-historia-06.png'],
    aparta: ['img/creativos/aparta-01.jpg', 'img/creativos/aparta-02.jpg', 'img/creativos/aparta-03.jpg', 'img/creativos/aparta-04.jpg'],
    lujo: ['img/creativos/lujo-01.jpg', 'img/creativos/lujo-02.jpg', 'img/creativos/lujo-03.jpg', 'img/creativos/lujo-04.jpg', 'img/creativos/lujo-05.jpg', 'img/creativos/lujo-06.jpg']
  };

  // Perfil de rendimiento de un creativo de muestra
  const PERF = {
    bueno: { gasto: 55000, cpm: 11500, ctr: 0.026, conv: 0.085, freq: 1.5 },
    medio: { gasto: 50000, cpm: 12500, ctr: 0.014, conv: 0.07, freq: 2.5 },
    subiendo: { gasto: 50000, cpm: 12000, ctr: 0.016, conv: 0.07, freq: 2.9 },
    malo: { gasto: 45000, cpm: 13000, ctr: 0.0075, conv: 0.025, freq: 3.6 }
  };

  const CLIENTES = [
    { id: 'cafe', nombre: 'Café de especialidad', tipo: 'restaurante', estado: 'activo', presupuesto: 1800000, cpaObj: 12000, colores: ['#3B2A22', '#EA5228', '#F2EBDD'], fuente: 'Lora + Inter Tight', notas: 'Demo: café con menú en historias.' },
    { id: 'aparta', nombre: 'Aparta-hotel', tipo: 'hotel', estado: 'activo', presupuesto: 3000000, cpaObj: 15000, colores: ['#14324A', '#4FB0C6', '#F4F1EA'], fuente: 'Montserrat + Lora', notas: 'Demo: reservas directas por temporada.' },
    { id: 'lujo', nombre: 'Experiencias de lujo', tipo: 'turismo', estado: 'renovacion', presupuesto: 4500000, cpaObj: 150000, colores: ['#0F1B2D', '#B89B6A', '#F2EBDD'], fuente: 'Bodoni Moda', notas: 'Demo: traslados, cenas y yates.' }
  ];

  const PIEZAS_TRAFICO = [
    ['cafe', 'cafe', 0, '¿Tu café está vivo?', 'bueno', 'Meta'],
    ['cafe', 'cafe', 1, 'Cosas que no sabías del café', 'bueno', 'Meta'],
    ['cafe', 'cafe', 2, 'Huevos revueltos: por qué quedan secos', 'medio', 'Meta'],
    ['cafe', 'cafe', 3, 'Mitos del café: ¿mito o verdad?', 'malo', 'Meta'],
    ['cafe', 'cafe', 4, 'Waffle que se pone blando', 'subiendo', 'Meta'],
    ['cafe', 'cafe', 5, 'Afogato de pistacho', 'medio', 'Meta'],
    ['cafe', 'hist', 0, 'Llegó la carta', 'bueno', 'Instagram'],
    ['cafe', 'hist', 1, 'Malteada de Oreo', 'medio', 'Instagram'],
    ['cafe', 'hist', 2, 'Shakshuka del domingo', 'malo', 'Instagram'],
    ['cafe', 'hist', 3, 'Domingo de brunch', 'bueno', 'Instagram'],
    ['cafe', 'hist', 4, 'Hamburguesa de la casa', 'subiendo', 'Instagram'],
    ['cafe', 'hist', 5, 'Latte del día', 'malo', 'Instagram'],
    ['aparta', 'aparta', 0, 'Reserva directa · temporada alta', 'bueno', 'Meta'],
    ['aparta', 'aparta', 1, 'Fin de semana en la ciudad', 'medio', 'Meta'],
    ['aparta', 'aparta', 2, 'Estancia larga con descuento', 'malo', 'Meta'],
    ['aparta', 'aparta', 3, 'Terraza con vista', 'subiendo', 'Google'],
    ['lujo', 'lujo', 0, 'Traslado de llegada', 'bueno', 'Meta'],
    ['lujo', 'lujo', 1, 'Cena en la arena', 'bueno', 'Meta'],
    ['lujo', 'lujo', 2, 'Mesa para dos', 'medio', 'Meta'],
    ['lujo', 'lujo', 3, 'La experiencia completa', 'medio', 'Meta'],
    ['lujo', 'lujo', 4, 'Yate al atardecer', 'malo', 'Meta'],
    ['lujo', 'lujo', 5, 'Yate privado · perfil', 'subiendo', 'Meta']
  ];

  function serie(perfil, inicioDias, rnd, hoy) {
    const p = PERF[perfil], out = [];
    for (let k = inicioDias; k >= 0; k--) {
      const f = U.add(hoy, -k);
      const tend = perfil === 'subiendo' && k <= 7 ? 0.62 : 1;
      const g = Math.round(p.gasto * (0.8 + rnd() * 0.4));
      const cpm = p.cpm * (0.9 + rnd() * 0.2);
      const i = Math.round(g / cpm * 1000);
      const c = Math.round(i * p.ctr * (0.85 + rnd() * 0.3));
      const r = Math.round(c * p.conv * (0.8 + rnd() * 0.4) * tend);
      const al = Math.round(i / (p.freq * (0.95 + rnd() * 0.1)));
      out.push({ f, g, i, c, r, al });
    }
    return out;
  }

  // Próxima quincena (15 o 30) desde hoy
  function proximaQuincena(hoy) {
    const p = hoy.split('-').map(Number);
    if (p[2] < 15) return p[0] + '-' + String(p[1]).padStart(2, '0') + '-15';
    if (p[2] < 30) {
      const ult = new Date(p[0], p[1], 0).getDate();
      return p[0] + '-' + String(p[1]).padStart(2, '0') + '-' + Math.min(30, ult);
    }
    return U.add(hoy, 15);
  }

  // Piezas kanban de muestra: [titulo, columna, imagen, dias atrás del último movimiento, cliente]
  const KANBAN = {
    diseno: [
      ['Carrusel del menú de la semana', 'pedido', null, 0, 'cafe'],
      ['Brand book en una tarde', 'pedido', null, 1, 'lujo'],
      ['Portada de reel · domingo', 'en_diseno', 'hist', 2, 'cafe'],
      ['Piezas 1:1 y 4:5 de la reserva', 'en_diseno', 'aparta', 1, 'aparta'],
      ['Fotos de producto con IA', 'revision', 'lujo', 4, 'lujo'],
      ['Menú visual de desayunos', 'revision', 'cafe', 1, 'cafe'],
      ['Piezas de temporada', 'cambios', 'aparta', 2, 'aparta'],
      ['Banner de la semana santa', 'aprobada', 'lujo', 3, 'lujo'],
      ['Historias de la carta nueva', 'entregada', 'hist', 6, 'cafe'],
      ['Plantillas editables', 'entregada', 'aparta', 9, 'aparta']
    ],
    video: [
      ['Material de cocina · 40 min', 'material', null, 1, 'cafe'],
      ['Tour de habitaciones', 'material', 'aparta', 0, 'aparta'],
      ['Reel de 55 s del menú', 'cortes', 'cafe', 2, 'cafe'],
      ['Recap del traslado', 'cortes', 'lujo', 1, 'lujo'],
      ['Reel de la terraza', 'version', 'aparta', 3, 'aparta'],
      ['Yate al atardecer · 30 s', 'version', 'lujo', 2, 'lujo'],
      ['Reel de receta · versión 2', 'cambios', 'cafe', 1, 'cafe'],
      ['Video de la cena en la arena', 'aprobado', 'lujo', 2, 'lujo'],
      ['Reel de fin de semana', 'entregado', 'aparta', 7, 'aparta'],
      ['Historia de brunch', 'entregado', 'cafe', 5, 'cafe']
    ],
    contenido: [
      ['Por qué el café se enfría rápido', 'idea', null, 0, 'cafe'],
      ['Guion: el domingo en la mesa', 'guion', null, 4, 'cafe'],
      ['Tour de la terraza', 'grabado', 'aparta', 1, 'aparta'],
      ['Experiencia de la cena', 'programado', 'lujo', 1, 'lujo'],
      ['Mitos del café', 'programado', 'cafe', 2, 'cafe'],
      ['Carta nueva', 'publicado', 'hist', 3, 'cafe'],
      ['Reserva de temporada', 'publicado', 'aparta', 6, 'aparta'],
      ['Yate privado', 'publicado', 'lujo', 9, 'lujo'],
      ['Waffle de domingo', 'publicado', 'cafe', 12, 'cafe'],
      ['Historia del equipo', 'publicado', 'hist', 15, 'cafe']
    ],
    automatizacion: [
      ['Landing de reservas', 'levantamiento', null, 1, 'aparta'],
      ['Cotizador a WhatsApp', 'construccion', null, 2, 'lujo'],
      ['Carta digital del café', 'construccion', 'hist', 1, 'cafe'],
      ['Catálogo con tarifas', 'pruebas', null, 2, 'aparta'],
      ['Agenda de experiencias', 'pruebas', 'lujo', 3, 'lujo'],
      ['Página de ventas del tour', 'publicado', 'lujo', 8, 'lujo'],
      ['Página de la carta', 'publicado', 'cafe', 12, 'cafe'],
      ['Reservas en vivo', 'publicado', 'aparta', 14, 'aparta']
    ],
    programacion: [
      ['Bot de reservas por WhatsApp', 'en_curso', null, 1, 'aparta'],
      ['Cotizador de tours a WhatsApp', 'pedido', null, 0, 'lujo'],
      ['Carta digital con pedidos', 'en_curso', 'hist', 2, 'cafe'],
      ['Panel de reservas', 'pruebas', null, 2, 'aparta'],
      ['Calendario de experiencias', 'pruebas', 'lujo', 3, 'lujo'],
      ['Página de la carta', 'revision', 'cafe', 4, 'cafe'],
      ['Motor de reservas en vivo', 'publicado', 'aparta', 9, 'aparta'],
      ['Página de ventas del tour', 'publicado', 'lujo', 12, 'lujo'],
      ['Pedidos por WhatsApp', 'publicado', 'cafe', 15, 'cafe']
    ],
    ventas: [
      ['Lead · pregunta por fechas', 'nuevo', null, 0, 'aparta'],
      ['Lead · pregunta por la cena', 'nuevo', null, 0, 'lujo'],
      ['Conversación · mesa de 6', 'conversando', null, 1, 'cafe'],
      ['Conversación · traslado', 'conversando', null, 2, 'lujo'],
      ['Propuesta · estancia de 4 noches', 'propuesta', null, 2, 'aparta'],
      ['Propuesta · experiencia completa', 'propuesta', null, 3, 'lujo'],
      ['Reserva pagada · temporada', 'pagado', null, 4, 'aparta'],
      ['Pedido pagado · desayuno', 'pagado', null, 5, 'cafe'],
      ['No respondió', 'perdido', null, 9, 'cafe']
    ]
  };
  const VALOR_VENTAS = [0, 0, 0, 0, 480000, 1200000, 780000, 150000, 0];

  const TAREAS = {
    trafico: ['Revisar los avisos de la API', 'Preparar el reporte quincenal de Café de especialidad', 'Responder a Aparta-hotel sobre el creativo de temporada', 'Subir 3 creativos nuevos del material'],
    diseno: ['Enviar las dos piezas que esperan respuesta', 'Pedir el logo en alta para la portada', 'Revisar el brand book de Experiencias de lujo'],
    video: ['Confirmar fecha de entrega del reel', 'Pedir el audio limpio del tour', 'Subir las versiones a la carpeta del cliente'],
    contenido: ['Grabar el guion de la semana', 'Responder comentarios de hoy', 'Programar las publicaciones de la próxima semana'],
    automatizacion: ['Probar el cotizador en celular', 'Revisar el enlace de la página de ventas', 'Confirmar accesos del cliente'],
    programacion: ['Probar el bot en el celular', 'Revisar la llave de la API en variables de entorno', 'Pedir acceso al panel del cliente'],
    ventas: ['Responder los contactos nuevos', 'Mandar el seguimiento de día 3', 'Enviar la propuesta a la estancia de 4 noches']
  };

  function generar(areaId) {
    const area = OF.areas[areaId];
    const hoy = U.hoy();
    const rnd = mulberry32(areaId.length * 977 + 13);
    const st = { v: 1, creado: hoy, clientes: [], piezas: [], calendario: [], flujos: [], tareas: [] };

    // Clientes: los tres de demostración, con paquete del oficio
    st.clientes = CLIENTES.map((c, i) => Object.assign({}, c, {
      paquete: area.paquetes[i] ? area.paquetes[i].n : '',
      cpaObj: areaId === 'trafico' ? c.cpaObj : 0
    }));

    if (areaId === 'trafico') {
      const cont = { cafe: 0, aparta: 0, lujo: 0 };
      PIEZAS_TRAFICO.forEach((row, i) => {
        const [cli, grupo, idx, titulo, perfil, plat] = row;
        const lista = grupo === 'cafe' ? IMG.cafe : grupo === 'hist' ? IMG.hist : grupo === 'aparta' ? IMG.aparta : IMG.lujo;
        const inicio = 58 - i * 2 - (perfil === 'subiendo' ? 0 : 0);
        st.piezas.push({
          id: 'pz' + (i + 1), titulo, cliente: cli, img: lista[idx], plataforma: plat,
          mov: hoy, perfil, dias: serie(perfil, Math.max(20, Math.min(59, 60 - i * 2)), rnd, hoy)
        });
        cont[cli]++;
      });
      // Calendario de montaje: próximas piezas, revisiones y reportes de quincena
      st.piezas.slice(0, 8).forEach((p, k) => st.calendario.push({ id: 'c' + k, fecha: U.add(hoy, k % 5 + 1), cliente: p.cliente, pieza: p.id, tipo: 'montar', texto: 'Montar ' + p.titulo }));
      st.piezas.filter(p => p.perfil === 'malo' || p.perfil === 'subiendo').forEach((p, k) => st.calendario.push({ id: 'r' + k, fecha: U.add(hoy, k - 2), cliente: p.cliente, pieza: p.id, tipo: 'revisar', texto: 'Revisar ' + p.titulo }));
      st.clientes.forEach((c, k) => st.calendario.push({ id: 'q' + k, fecha: proximaQuincena(hoy), cliente: c.id, pieza: null, tipo: 'reporte', texto: 'Reporte quincenal · ' + c.nombre }));
    } else {
      const filas = KANBAN[areaId] || [];
      filas.forEach((f, i) => {
        const [titulo, estado, grupo, diasAtras, cli] = f;
        const img = grupo ? (IMG[grupo] ? IMG[grupo][i % IMG[grupo].length] : null) : null;
        const p = { id: 'pz' + (i + 1), titulo, cliente: cli, estado, img, mov: U.add(hoy, -diasAtras), fecha: U.add(hoy, (i % 6) - 1) };
        if (areaId === 'contenido') {
          p.alcance = estado === 'publicado' ? 2000 + Math.round(rnd() * 9000) : 0;
          p.guardados = estado === 'publicado' ? Math.round(p.alcance * (0.03 + rnd() * 0.05)) : 0;
          p.compartidos = estado === 'publicado' ? Math.round(p.alcance * (0.01 + rnd() * 0.02)) : 0;
        }
        if (areaId === 'automatizacion') {
          p.visitas = estado === 'publicado' ? 120 + Math.round(rnd() * 600) : 0;
          p.cotizaciones = estado === 'publicado' ? Math.round(p.visitas * (0.05 + rnd() * 0.06)) : 0;
        }
        if (areaId === 'ventas') p.valor = VALOR_VENTAS[i] || 0;
        st.piezas.push(p);
      });
      // Calendario: entregas o publicaciones de los próximos días
      const tipos = Object.keys(area.calTipos || {});
      if (tipos.length) {
        st.piezas.slice(0, 9).forEach((p, k) => st.calendario.push({
          id: 'c' + k, fecha: U.add(hoy, (k % 9) - 3), cliente: p.cliente, pieza: p.id,
          tipo: tipos[k % tipos.length], texto: p.titulo
        }));
      }
    }

    // Flujos de plantilla, dos con historial de ejemplo
    (area.plantillas || []).forEach((pl, i) => st.flujos.push({
      id: 'f' + (i + 1), nombre: pl.nombre, desc: pl.desc, activo: pl.activo,
      disparador: Object.assign({}, pl.disparador), condicion: Object.assign({}, pl.condicion), acciones: pl.acciones.map(a => Object.assign({}, a)),
      historial: i < 2 ? [{ f: hoy, t: 'Simulado: se ejecutó en la muestra' }] : []
    }));

    st.tareas = (TAREAS[areaId] || []).map((t, i) => ({ id: 't' + (i + 1), t, hecha: i === 0 }));
    return st;
  }

  return { generar, IMG, PERF };
})();
