/* BeGrow Partners · datos comunes (carta, áreas, propuestas y sistema)
   Precios: tarifas SUGERIDAS para Colombia 2026 en COP, ajustables aquí. */
window.BG = {
  marca: 'BeGrow Team',
  lema: 'Estrategia · Creatividad · Pauta · Automatización',
  ciudades: 'Cartagena — Washington D.C.',
  whatsapp: '', // número de BeGrow para recibir respuestas (vacío = pedirlo al partner)
  trm: 4000,    // COP por dólar para mostrar el valor aproximado en USD

  // Las bases que se instalan en la semana de prueba (de la presentación)
  bases: [
    { n: 'I',   t: 'La cuenta',          d: 'Una semana de Claude Pro por cuenta de BeGrow. Usted no paga nada para empezar.' },
    { n: 'II',  t: 'La aplicación',      d: 'Claude de escritorio instalado y listo: ahí vive todo el trabajo.' },
    { n: 'III', t: 'Claude Code',        d: 'El motor. Desde la terminal se dan las órdenes y los agentes ejecutan.' },
    { n: 'IV',  t: 'La carpeta',         d: 'Una carpeta por cliente. Todo lo de ese negocio queda en un solo lugar.' },
    { n: 'V',   t: 'La memoria',         d: 'Las reglas de su área y de cada cliente, escritas una vez. Claude no olvida.' },
    { n: 'VI',  t: 'La extensión',       d: 'Claude entra a Chrome y trabaja en Meta Ads, Canva o el CRM por usted.' },
    { n: 'VII', t: 'El pack de la casa', d: '32 herramientas de BeGrow: ganchos, anuncios, landings, objeciones, reportes.' }
  ],

  areas: {
    trafico: {
      nombre: 'Prompting en Tráfico Pago', corto: 'Tráfico Pago', rol: 'Trafficker', letra: 'T',
      promesa: 'Maneja la cuenta publicitaria de un cliente con la velocidad de un equipo completo.',
      herramientas: ['Meta Ads', 'Google Ads', 'Google Sheets', 'Píxel y API de conversiones'],
      boosters: [
        { t: 'Auditar la cuenta', s: 'juez-anuncios', d: 'Revisa gasto, CPA y frecuencia y dice qué apagar, mantener o escalar.',
          p: 'Entra a Meta Ads de [CLIENTE] con la extensión de Chrome. Revisa los últimos 14 días: gasto, costo por resultado, CTR, frecuencia. Cruza con las ventas reales que te paso. Dame una tabla: anuncio | apagar / mantener / escalar | por qué. No cambies nada sin mi OK.' },
        { t: 'Diez anuncios del material', s: 'todo-es-un-anuncio', d: 'Convierte fotos, clips y chats del cliente en anuncios listos.',
          p: 'Usa la skill todo-es-un-anuncio con la carpeta de material de [CLIENTE] ([TIPO]). Saca 10 anuncios para Meta con gancho, cuerpo y CTA, cada uno con su pieza sugerida y público.' },
        { t: 'Cinco ganchos', s: 'generador-ganchos', d: 'Primeros 3 segundos que frenan el scroll.',
          p: 'Usa generador-ganchos: 5 ganchos para un anuncio de [CLIENTE] ([TIPO]) cuyo objetivo es [OBJETIVO]. Recomienda uno y di por qué.' },
        { t: 'Estructura de campaña', s: 'reglas de la casa', d: 'Campañas, conjuntos, públicos y presupuesto por etapa.',
          p: 'Diseña la estructura de campañas para [CLIENTE] ([TIPO]) con presupuesto de [PRESUPUESTO] al mes: etapa de prueba 15 días, públicos, conjuntos, anuncios por conjunto y regla para escalar. Entrégala en tabla.' },
        { t: 'Reporte quincenal', s: 'reglas de la casa', d: 'Informe limpio para mandarle al cliente por WhatsApp.',
          p: 'Arma el reporte quincenal de [CLIENTE]: inversión, resultados, costo por resultado, lo que funcionó, lo que se apagó y el plan de las próximas 2 semanas. Formato corto para WhatsApp, con TOTAL.' },
        { t: 'Espiar la competencia', s: 'yt-viral + biblioteca de anuncios', d: 'Qué anuncian los competidores y hace cuánto.',
          p: 'Abre la Biblioteca de anuncios de Meta y busca 5 competidores de [CLIENTE] en [CIUDAD]. Dime qué ofrecen, qué formato usan y cuáles llevan más tiempo activos (los que más tiempo llevan suelen ser los que venden).' }
      ],
      paquetes: [
        { n: 'Arranque',    p: 900000,  d: ['1 plataforma (Meta)', 'Hasta 2 campañas', 'Reporte quincenal', 'Pauta hasta $3 M'] },
        { n: 'Crecimiento', p: 1800000, d: ['Meta + Google', 'Hasta 5 campañas', '10 anuncios nuevos al mes', 'Reporte semanal'] },
        { n: 'Escala',      p: 3200000, d: ['Todas las plataformas', 'Campañas ilimitadas', 'Juez diario de anuncios', 'Llamada mensual de estrategia'] }
      ],
      nota: 'La pauta la paga el cliente directo a la plataforma; aquí se cobra la gestión.',
      pasos: ['Diagnóstico de la cuenta', 'Estructura y anuncios nuevos', '15 días de aprendizaje', 'Escalar lo que vende']
    },
    diseno: {
      nombre: 'Prompting en Diseño', corto: 'Diseño', rol: 'Diseñadora', letra: 'D',
      promesa: 'Entrega en un día lo que antes tomaba una semana, con la marca del cliente intacta.',
      herramientas: ['Canva', 'Figma', 'Nano Banana', 'Higgsfield'],
      boosters: [
        { t: 'Brand book en una tarde', s: 'landing-builder (identidad)', d: 'Colores, tipografías, tono y usos del logo.',
          p: 'Arma el brand book de [CLIENTE] ([TIPO]) con su logo y su volante: paleta con códigos, 2 tipografías, tono de voz, usos correctos e incorrectos del logo. Entrégalo como página HTML.' },
        { t: 'Carrusel completo', s: 'carrusel-studio', d: '8 a 12 láminas con texto y diseño listos.',
          p: 'Usa carrusel-studio para [CLIENTE]: carrusel de 10 láminas sobre [TEMA], con su paleta y tipografías. Exporta PNG y caption.' },
        { t: 'Portadas y miniaturas', s: 'miniaturas-portadas', d: '3 a 5 variantes A/B con texto dentro de la imagen.',
          p: 'Usa miniaturas-portadas: 4 variantes de portada para el reel de [CLIENTE] sobre [TEMA]. Formato 9:16, texto en español.' },
        { t: 'Foto de producto con IA', s: 'banana', d: 'Fotos realistas del producto o servicio sin sesión.',
          p: 'Usa banana para crear 3 fotos realistas e imperfectas de [PRODUCTO] de [CLIENTE] en su contexto real. Muéstrame el prompt antes de generar.' },
        { t: 'Piezas para pauta', s: 'todo-es-un-anuncio', d: 'Formatos 1:1, 4:5 y 9:16 de una sola idea.',
          p: 'Toma la pieza aprobada de [CLIENTE] y sácala en 1:1, 4:5 y 9:16 sin que ningún texto se salga de la zona segura.' },
        { t: 'Revisión de marca', s: 'reglas de la casa', d: 'Revisa que todo respete colores, logo y tono.',
          p: 'Revisa las piezas de la carpeta de [CLIENTE] contra su brand book y dime cuáles rompen la marca y cómo arreglarlas.' }
      ],
      paquetes: [
        { n: 'Esencial',  p: 700000,  d: ['12 piezas al mes', '1 carrusel', 'Formatos para pauta', '2 rondas de cambios'] },
        { n: 'Marca',     p: 1300000, d: ['24 piezas al mes', '4 carruseles', 'Portadas de reels', 'Fotos de producto con IA'] },
        { n: 'Identidad', p: 2500000, d: ['Brand book completo', 'Logo y variantes', 'Plantillas editables', 'Pago único'] }
      ],
      nota: 'Identidad es pago único; Esencial y Marca son mensuales.',
      pasos: ['Brand book', 'Plantillas', 'Producción del mes', 'Revisión y entrega']
    },
    video: {
      nombre: 'Prompting en Edición de Video', corto: 'Edición de Video', rol: 'Editor', letra: 'E',
      promesa: 'De una grabación larga salen los reels del mes, con subtítulos, ritmo y marca.',
      herramientas: ['CapCut', 'Premiere', 'DaVinci', 'ffmpeg + Whisper'],
      boosters: [
        { t: 'Sesión a reel', s: 'sesion-a-reel', d: 'Un video largo se vuelve un reel de 50 a 60 s.',
          p: 'Usa sesion-a-reel con el video largo de [CLIENTE]: saca un reel vertical de 55 s con los mejores momentos, subtítulos palabra por palabra y su marca.' },
        { t: 'Shorts escondidos', s: 'yt-shorts', d: 'Encuentra los momentos que funcionan solos.',
          p: 'Usa yt-shorts con la transcripción del video de [CLIENTE] y dame 6 momentos que se entienden solos, con inicio y fin exactos.' },
        { t: 'Quitar silencios', s: 'yt-edit', d: 'Lista de cortes: aire muerto, muletillas y repeticiones.',
          p: 'Usa yt-edit con la transcripción de [CLIENTE] y dame la lista de cortes con tiempos para dejarlo ágil.' },
        { t: 'Texto animado', s: 'tipografia-cinetica', d: 'Reel de texto palabra por palabra sincronizado con la voz.',
          p: 'Usa tipografia-cinetica para un reel de [CLIENTE] sobre [TEMA], con su color de acento.' },
        { t: 'Motion explicativo', s: 'hyperframes + motion-doctrine', d: 'Video animado que explica el servicio.',
          p: 'Con hyperframes haz un motion de 30 s que explique cómo funciona el servicio de [CLIENTE]. Primero preview en 480 y espera mi OK.' },
        { t: 'Variantes para pauta', s: 'reciclar-contenido', d: 'Una pieza aprobada, varias versiones para probar.',
          p: 'Del reel aprobado de [CLIENTE] saca 5 variantes con ganchos distintos, mismo b-roll y misma música, para probar en pauta.' }
      ],
      paquetes: [
        { n: 'Ritmo',   p: 800000,  d: ['8 reels al mes', 'Subtítulos y marca', '1 ronda de cambios', 'Entrega en 4K'] },
        { n: 'Cadena',  p: 1500000, d: ['16 reels al mes', 'Variantes para pauta', 'Portadas', '2 rondas de cambios'] },
        { n: 'Fábrica', p: 2600000, d: ['30 reels + clipping', 'Motion explicativo', 'Calendario de publicación', 'Entrega en 48 h'] }
      ],
      nota: 'El cliente graba o entrega material; la edición la hace el partner con su Claude.',
      pasos: ['Material y estilo de referencia', 'Primer reel aprobado', 'Producción en serie', 'Variantes y calendario']
    },
    contenido: {
      nombre: 'Prompting en Contenido y Comunidad', corto: 'Contenido', rol: 'Community / Creador', letra: 'C',
      promesa: 'Un mes de contenido pensado, escrito y programado en una sola sentada.',
      herramientas: ['Metricool', 'Instagram', 'TikTok', 'Notion'],
      boosters: [
        { t: 'Calendario del mes', s: 'yt-plan', d: 'Qué publicar, cuándo y en qué orden.',
          p: 'Usa yt-plan para armar el calendario de 30 días de [CLIENTE] ([TIPO]): tema, formato, gancho y hora de cada publicación.' },
        { t: 'Una pieza, diez', s: 'reciclar-contenido', d: 'Un video se vuelve reels, carrusel, correo y estados.',
          p: 'Usa reciclar-contenido con la transcripción de [CLIENTE] y sácame 8 piezas nativas por canal.' },
        { t: 'Guiones con gancho', s: 'yt-script', d: 'Guion completo con el gancho probado.',
          p: 'Usa yt-script para 3 guiones de reel de [CLIENTE] sobre [TEMA], de 30 a 45 s, en el tono de la marca.' },
        { t: 'Lo que está pegando', s: 'yt-viral', d: 'Los videos que más rinden en el nicho, con su fórmula.',
          p: 'Usa yt-viral para encontrar qué está funcionando en el nicho de [TIPO] y dame las 5 fórmulas que más se repiten.' },
        { t: 'Responder comentarios', s: 'yt-comment', d: 'Respuestas en la voz de la marca.',
          p: 'Usa yt-comment con los comentarios de [CLIENTE] y redacta respuestas cortas, humanas, en su voz.' },
        { t: 'Captions y hashtags', s: 'yt-seo', d: 'Texto que hace que la gente lo encuentre.',
          p: 'Escribe caption y palabras clave para las publicaciones de esta semana de [CLIENTE] en [CIUDAD].' }
      ],
      paquetes: [
        { n: 'Presencia',  p: 900000,  d: ['12 publicaciones', 'Calendario mensual', 'Captions', 'Programación en Metricool'] },
        { n: 'Comunidad',  p: 1600000, d: ['20 publicaciones', 'Historias diarias', 'Respuesta a comentarios', 'Informe mensual'] },
        { n: 'Autoridad',  p: 2800000, d: ['30 publicaciones', 'Guiones para grabar', 'Estrategia de lanzamiento', 'Reunión quincenal'] }
      ],
      nota: 'Si el cliente quiere el video editado, se suma un partner de Edición.',
      pasos: ['Voz y pilares de la marca', 'Calendario', 'Producción y programación', 'Medir y ajustar']
    },
    automatizacion: {
      nombre: 'Prompting en Sistemas y Automatización', corto: 'Sistemas', rol: 'Automatizador', letra: 'A',
      promesa: 'Página, cotizador y sistema interno del cliente, hechos y publicados en días.',
      herramientas: ['GitHub Pages', 'Supabase', 'WhatsApp', 'Claude Code'],
      boosters: [
        { t: 'Landing en un día', s: 'landing-builder', d: 'Página de ventas mobile-first con su marca.',
          p: 'Usa landing-builder para [CLIENTE] ([TIPO]) en [CIUDAD]: hero, servicios, cotizador que arma el mensaje de WhatsApp, dudas y cierre. Con portada para el link.' },
        { t: 'Propuesta el mismo día', s: 'propuesta-mismo-dia', d: 'De las notas de la llamada a una propuesta con marca.',
          p: 'Usa propuesta-mismo-dia con mis notas de la llamada con [CLIENTE] y arma la propuesta.' },
        { t: 'Facturas a tabla', s: 'facturas-a-tabla', d: 'Fotos de facturas a una tabla de insumos y precios.',
          p: 'Usa facturas-a-tabla con las fotos de facturas de [CLIENTE] y dame la tabla con producto, cantidad, unidad y precio.' },
        { t: 'Sistema interno', s: 'reglas de la casa', d: 'Panel del negocio: inventario, reservas o pedidos.',
          p: 'Haz el sistema interno de [CLIENTE] ([TIPO]): una pantalla para [PROCESO], que guarde en Supabase y se pueda usar desde el celular. Primero muéstrame el plan.' },
        { t: 'Revisión de seguridad', s: 'security-audit', d: 'Revisa llaves, accesos y datos antes de publicar.',
          p: 'Usa security-audit sobre la carpeta de [CLIENTE] antes de publicar y dime qué arreglar.' },
        { t: 'Agente de equipo', s: 'equipo-agentes', d: 'Varios agentes trabajando en paralelo para un entregable.',
          p: 'Usa equipo-agentes para dividir el entregable de [CLIENTE] en tareas paralelas (máximo 3 agentes) y coordinarlas.' }
      ],
      paquetes: [
        { n: 'Landing',  p: 1500000, d: ['Página de ventas', 'Cotizador a WhatsApp', 'Portada del link', 'Pago único'] },
        { n: 'Sistema',  p: 3500000, d: ['Landing + sistema interno', 'Base de datos', 'Uso en celular', 'Pago único'] },
        { n: 'Agentes',  p: 1200000, d: ['Mantenimiento mensual', 'Agente de cambios', 'Automatizaciones nuevas', 'Soporte'] }
      ],
      nota: 'Landing y Sistema son pago único; Agentes es mensual.',
      pasos: ['Levantamiento del proceso', 'Landing', 'Sistema interno', 'Agentes y soporte']
    },
    programacion: {
      nombre: 'Prompting en Programación', corto: 'Programación', rol: 'Programador', letra: 'P',
      promesa: 'Bot, página o integración del cliente, con código revisado y publicado en días, no en meses.',
      herramientas: ['Claude Code', 'GitHub', 'Supabase', 'Netlify'],
      boosters: [
        { t: 'Bot de WhatsApp', s: 'reglas de la casa', d: 'Saludo, preguntas frecuentes, captura de datos y paso a humano.',
          p: 'Con Claude Code, arma un bot de WhatsApp para [CLIENTE] ([TIPO]): saludo, 5 preguntas frecuentes, captura de datos en Supabase y paso a humano. Primero muéstrame el plan y no publiques nada.' },
        { t: 'Página en un día', s: 'landing-builder', d: 'Página de ventas mobile-first con su marca y su portada para el link.',
          p: 'Usa landing-builder para [CLIENTE] ([TIPO]) en [CIUDAD]: hero, servicios, cotizador a WhatsApp, dudas y cierre. Con portada para el link. Publica solo después de probarla en local.' },
        { t: 'Integrar una API', s: 'reglas de la casa', d: 'Conecta el sistema del cliente con su API, sin dejar llaves en el código.',
          p: 'Conecta [CLIENTE] con su API de [SISTEMA]. El token va en una variable de entorno, nunca en el código. Corre una prueba con datos de muestra antes de tocar datos reales.' },
        { t: 'Arreglar un bug', s: 'reglas de la casa', d: 'Reproduce el error, lo corrige y deja una prueba que lo cuide.',
          p: 'Reproduce el error de [CLIENTE] que te describo, arréglalo, agrega una prueba que lo detecte y dime en tres líneas qué cambió.' },
        { t: 'Revisión de seguridad', s: 'security-audit', d: 'Revisa llaves, accesos y datos antes de publicar.',
          p: 'Usa security-audit sobre el proyecto de [CLIENTE] antes de publicar y dime qué arreglar, en orden de prioridad.' },
        { t: 'Equipo de agentes', s: 'equipo-agentes', d: 'Varios agentes trabajando en paralelo en el mismo entregable.',
          p: 'Usa equipo-agentes para dividir el entregable de [CLIENTE] en tareas paralelas (máximo 3 agentes) y coordinarlas.' }
      ],
      paquetes: [
        { n: 'Bot',           p: 1400000, d: ['Bot de WhatsApp', 'Flujo y preguntas frecuentes', 'Base de datos', 'Pago único'] },
        { n: 'Web app',       p: 3000000, d: ['Página y panel del cliente', 'Base de datos en Supabase', 'Publicada en Netlify', 'Pago único'] },
        { n: 'Mantenimiento', p: 900000,  d: ['Cambios y soporte del mes', 'Integraciones nuevas', 'Revisión de seguridad', 'Pago mensual'] }
      ],
      nota: 'Bot y Web app son pago único; Mantenimiento es mensual.',
      pasos: ['Levantamiento del proceso', 'Plan y diseño', 'Construcción y pruebas', 'Publicación y soporte']
    },
    ventas: {
      nombre: 'Prompting en Ventas por WhatsApp', corto: 'Ventas', rol: 'Closer / Setter', letra: 'V',
      promesa: 'Ningún cliente potencial se queda sin respuesta y cada objeción tiene su frase.',
      herramientas: ['WhatsApp Business', 'Lucidbot / ManyChat', 'Google Sheets', 'CRM'],
      boosters: [
        { t: 'Banco de objeciones', s: 'objeciones-ventas', d: '"Está caro", "lo pienso", "después te escribo".',
          p: 'Usa objeciones-ventas para [CLIENTE] ([TIPO]) y dame las respuestas listas para copiar a las 8 objeciones más comunes.' },
        { t: 'Guion de primer contacto', s: 'reglas de la casa', d: 'El primer mensaje que abre la conversación.',
          p: 'Escribe 3 versiones del primer mensaje de WhatsApp de [CLIENTE] para alguien que dejó sus datos en un anuncio. Cortas, humanas, sin listas.' },
        { t: 'Seguimiento a fríos', s: 'reglas de la casa', d: 'Mensajes para quien dejó de responder.',
          p: 'Con la lista de contactos sin respuesta de [CLIENTE], escribe una secuencia de 3 seguimientos (día 1, 3 y 7). No envíes nada: solo el texto.' },
        { t: 'Flujo del bot', s: 'reglas de la casa', d: 'Preguntas y respuestas automáticas del bot.',
          p: 'Diseña el flujo del bot de WhatsApp de [CLIENTE]: saludo, 5 preguntas frecuentes, captura de datos y paso a humano.' },
        { t: 'Leer las ventas', s: 'reglas de la casa', d: 'Cruza chats con pagos y dice qué anuncio vende.',
          p: 'Cruza el Google Sheet de ventas de [CLIENTE] con los anuncios y dime qué anuncio trae clientes que pagan.' },
        { t: 'Propuesta de cierre', s: 'propuesta-mismo-dia', d: 'Propuesta formal para el cliente indeciso.',
          p: 'Con la conversación de este cliente de [CLIENTE] arma una propuesta corta que responda sus dudas y cierre.' }
      ],
      paquetes: [
        { n: 'Respuesta', p: 600000,  d: ['Fijo mensual', '+ 5 % de lo cerrado', 'Banco de objeciones', 'Seguimiento a fríos'] },
        { n: 'Cierre',    p: 1100000, d: ['Fijo mensual', '+ 7 % de lo cerrado', 'Flujo del bot', 'Informe semanal'] },
        { n: 'Equipo',    p: 2000000, d: ['Fijo mensual', '+ 8 % de lo cerrado', 'Bot + humano', 'Entrenamiento al equipo'] }
      ],
      nota: 'La comisión se cobra solo sobre ventas pagadas, cruzadas con el Sheet del cliente.',
      pasos: ['Auditoría de chats', 'Guiones y objeciones', 'Bot + seguimiento', 'Medir cierres']
    }
  },

  clientes: {
    hotel: { n: 'Hotel', pl: 'hoteles', ciudad: 'Cartagena',
      foto: 'hotel', dolor: ['Depende de Booking y paga comisión en cada reserva', 'Los mensajes de WhatsApp llegan de noche y nadie responde', 'Temporada baja sin plan'],
      meta: 'Más reservas directas, menos comisión.' },
    restaurante: { n: 'Restaurante', pl: 'restaurantes', ciudad: 'Cartagena',
      foto: 'restaurante', dolor: ['Mesas vacías de lunes a miércoles', 'Fotos del menú que no venden', 'Domicilios que se van a la competencia'],
      meta: 'Llenar la semana, no solo el fin de semana.' },
    clinica: { n: 'Clínica estética', pl: 'clínicas', ciudad: 'Bogotá',
      foto: 'clinica', dolor: ['Muchas preguntas de precio y pocas citas', 'Pacientes que no vuelven', 'Anuncios que traen curiosos'],
      meta: 'Citas pagadas, no solo mensajes.' },
    inmobiliaria: { n: 'Inmobiliaria', pl: 'inmobiliarias', ciudad: 'Medellín',
      foto: 'inmobiliaria', dolor: ['Leads que nunca contestan', 'Cada propiedad se publica a mano', 'Visitas que no cierran'],
      meta: 'Visitas calificadas y cierres más rápidos.' },
    ecommerce: { n: 'Tienda online', pl: 'tiendas online', ciudad: 'Colombia',
      foto: 'ecommerce', dolor: ['Carritos abandonados', 'Costo por compra que sube cada mes', 'Pocas fotos de producto'],
      meta: 'Bajar el costo por compra y subir la recompra.' },
    gimnasio: { n: 'Gimnasio', pl: 'gimnasios', ciudad: 'Barranquilla',
      foto: 'gimnasio', dolor: ['Enero lleno, marzo vacío', 'Planes que no se renuevan', 'Contenido que nadie comparte'],
      meta: 'Membresías que se renuevan solas.' },
    marca: { n: 'Marca personal', pl: 'marcas personales', ciudad: 'Online',
      foto: 'marca', dolor: ['Publica sin estrategia', 'Seguidores que no compran', 'No tiene tiempo para editar'],
      meta: 'Autoridad que se convierte en ventas.' },
    turismo: { n: 'Tours y experiencias', pl: 'operadores turísticos', ciudad: 'Cartagena',
      foto: 'turismo', dolor: ['Ventas por intermediarios', 'Fotos de stock que no convencen', 'Reservas que se caen'],
      meta: 'Reservas directas y pagadas por adelantado.' }
  },

  // Una línea por área y tipo de cliente: lo que se le promete en la propuesta
  ejemplo: {
    trafico: { hotel: 'Campañas de reserva directa por temporada, con remarketing a quien vio fechas y no pagó.', restaurante: 'Anuncios por día de la semana y radio de 3 km para llenar las mesas flojas.', clinica: 'Anuncios que filtran por valoración pagada, no por curiosidad.', inmobiliaria: 'Formularios instantáneos con preguntas que separan al comprador del curioso.', ecommerce: 'Catálogo dinámico y recuperación de carritos con costo por compra medido.', gimnasio: 'Campaña de reto de 30 días con cierre a membresía.', marca: 'Pauta a los videos que ya funcionan para convertir vistas en clientes.', turismo: 'Anuncios en inglés y español con pago anticipado en el enlace.' },
    diseno: { hotel: 'Fotos de habitaciones con IA para fechas especiales y piezas por temporada.', restaurante: 'Menú visual que da hambre y piezas por plato estrella.', clinica: 'Antes y después con permiso, en una línea gráfica seria y limpia.', inmobiliaria: 'Fichas de propiedad listas en minutos con la marca.', ecommerce: 'Fotos de producto sin sesión y banners por campaña.', gimnasio: 'Retos visuales y piezas de comunidad.', marca: 'Identidad propia y plantillas que la marca puede reusar.', turismo: 'Piezas que muestran la experiencia, no la foto de stock.' },
    video: { hotel: 'Recorridos de 20 s por habitación y reels de experiencia.', restaurante: 'Reels de preparación del plato en 15 s.', clinica: 'Videos educativos cortos del especialista.', inmobiliaria: 'Recorrido de cada propiedad con datos en pantalla.', ecommerce: 'Unboxing y prueba de producto en serie.', gimnasio: 'Transformaciones y rutinas de 30 s.', marca: 'Una grabación larga, 15 reels al mes.', turismo: 'Recap del tour del día, listo esa misma noche.' },
    contenido: { hotel: 'Calendario por temporadas y eventos de la ciudad.', restaurante: 'Contenido por día de la semana y del chef.', clinica: 'Pilares de educación, confianza y resultados.', inmobiliaria: 'Contenido de zona, precios y consejos de compra.', ecommerce: 'Lanzamientos, reseñas y uso del producto.', gimnasio: 'Comunidad, retos y testimonios.', marca: 'Guiones con gancho y una voz reconocible.', turismo: 'Historias del día y reseñas de viajeros.' },
    automatizacion: { hotel: 'Motor de reservas directo y respuesta automática de disponibilidad.', restaurante: 'Pedidos del día, inventario y menú que se actualiza solo.', clinica: 'Agenda, recordatorios y ficha del paciente.', inmobiliaria: 'Catálogo de propiedades y seguimiento de leads.', ecommerce: 'Tienda, inventario y aviso de pedido por WhatsApp.', gimnasio: 'Control de membresías y aviso antes de vencer.', marca: 'Landing, registro y lista de espera.', turismo: 'Reservas con pago y confirmación automática.' },
    programacion: { hotel: 'Motor de reservas con fechas en vivo y pago por WhatsApp, probado antes de publicar.', restaurante: 'Pedidos en línea con el menú que se actualiza solo y aviso a cocina.', clinica: 'Agenda con recordatorios automáticos y ficha del paciente en el celular.', inmobiliaria: 'Catálogo de propiedades con buscador y aviso a cada lead nuevo.', ecommerce: 'Tienda con inventario conectado, pago y aviso de pedido por WhatsApp.', gimnasio: 'Control de membresías, renovación y aviso antes de vencer.', marca: 'Página de registro con lista de espera y panel para ver los inscritos.', turismo: 'Reservas con pago en línea y confirmación automática por WhatsApp.' },
    ventas: { hotel: 'Respuesta en menos de 5 minutos a toda consulta de fechas.', restaurante: 'Reservas de grupos y eventos cerradas por WhatsApp.', clinica: 'De la pregunta de precio a la cita pagada.', inmobiliaria: 'Calificación del lead y agenda de visitas.', ecommerce: 'Recuperación de carritos por WhatsApp.', gimnasio: 'Seguimiento a quien no renovó.', marca: 'Cierre de mentorías y cursos por chat.', turismo: 'Cierre de tours con anticipo en el chat.' }
  },

  // Etapas del sistema de agencia (lo que falta en cada una)
  etapas: [
    { k: 'prospecto',  n: 'Prospecto',   dias: 7,  falta: ['Primera llamada', 'Notas de la llamada', 'Tipo de cliente y área definidos'] },
    { k: 'propuesta',  n: 'Propuesta',   dias: 5,  falta: ['Propuesta enviada', 'Seguimiento a las 48 h', 'Respuesta del cliente'] },
    { k: 'arranque',   n: 'Arranque',    dias: 7,  falta: ['Pago recibido', 'Accesos (Meta, Drive, web)', 'Logo y brand book', 'Carpeta del cliente creada'] },
    { k: 'produccion', n: 'Producción',  dias: 10, falta: ['Primer entregable', 'Aprobación del cliente', 'Calendario del mes'] },
    { k: 'activo',     n: 'Activo',      dias: 15, falta: ['Reporte quincenal', 'Ajustes aplicados', 'Siguiente mes planeado'] },
    { k: 'renovacion', n: 'Renovación',  dias: 7,  falta: ['Resultados del mes', 'Propuesta de renovación', 'Pago del mes siguiente'] }
  ]
};
