/* Sala de métricas · Bahía 79. Datos reales leídos de Meta Ads, Google Ads y la hoja de reservas.
   Para actualizar: cambiar las cifras de este archivo. No se conecta en vivo todavía. */
window.SALA = {
  cliente: 'Bahía 79', ciudad: 'Cartagena', periodo: 'Del 8 al 24 de diciembre de 2026', corte: '24 dic 2026',
  meta: {
    estado: 'rojo', estadoTxt: 'Frenada por pago',
    nota: 'Meta no pudo cobrar el último pago. Hoy no se muestra ningún anuncio.',
    cifras: [['Vendido por anuncios', 11394600, '$'], ['Gastado', 776626, '$'], ['Retorno', 14.7, 'x']],
    pie: '26 reservas en total · $18.957.600 vendidos',
    barras: [
      { n: 'Hospédate $150.000', v: 7751600, d: '12 reservas · gastó $346.812' },
      { n: 'Novia Juan', v: 3643000, d: '2 reservas · gastó $208.299' },
      { n: 'desde 150.000', v: 0, d: '0 reservas · gastó $78.851' },
      { n: 'Perfil de Instagram', v: 0, d: '429 visitas · gastó $142.664' },
      { n: 'Sin anuncio', v: 7563000, d: '12 reservas · sin pauta directa' }
    ], barrasTit: 'Vendido por anuncio'
  },
  google: {
    estado: 'ambar', estadoTxt: 'Pide forma de pago',
    nota: 'Google pide agregar una forma de pago alternativa. La medición de reservas no es confiable todavía.',
    cifras: [['Gastado', 826092, '$'], ['Clics', 1076, ''], ['Costo por clic', 768, '$']],
    pie: '41.598 impresiones · reservas reales sin medir',
    barras: [
      { n: 'Búsqueda 2025', v: 410986, d: '233 clics · $1.764 por clic' },
      { n: 'Marca Bahía 79', v: 309673, d: '153 clics · $2.024 por clic' },
      { n: 'Máximo rendimiento', v: 105433, d: '690 clics · $153 por clic' }
    ], barrasTit: 'Gastado por campaña'
  },
  plan: [
    'Pagar el saldo de Meta para reactivar los anuncios.',
    'Más presupuesto a «Hospédate desde $150.000», el que más vende.',
    'Cambiar la pieza de «desde 150.000»: dos reportes sin vender.',
    'Arreglar la medición de Google para contar reservas reales.'
  ]
};
