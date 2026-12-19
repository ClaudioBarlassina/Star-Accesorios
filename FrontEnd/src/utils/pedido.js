const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

export const formatearARS = (valor) => `$${numero.format(Number(valor) || 0)}`

export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '5493537571489').replace(/\D/g, '')

export const abrirWhatsApp = (mensaje) => {
  if (!mensaje) return
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

export const totalItems = (items = []) =>
  items.reduce((acc, item) => acc + Number(item.cantidad || 0), 0)

export const totalPedido = (items = []) =>
  items.reduce((acc, item) => acc + (Number(item.precio) || 0) * (Number(item.cantidad) || 0), 0)

// Mismo formato que construirMensajeWhatsApp del backend; el código real lo asigna el servidor.
export const construirPreview = ({ items = [], nombre = '', entrega = '', localidad = '', pago = '', codigo = '#PED-XXX' }) => {
  const lineas = []
  const nombreLimpio = String(nombre || '').trim()
  lineas.push(nombreLimpio
    ? `Hola! Soy ${nombreLimpio}. Quiero confirmar mi pedido ${codigo}`
    : `Hola! Quiero confirmar mi pedido ${codigo}`)
  lineas.push('')
  lineas.push('Detalle:')
  for (const item of items) {
    const variante = item.variante ? ` (${item.variante})` : ''
    lineas.push(`- ${item.cantidad} x ${item.nombre}${variante} - ${formatearARS(item.precio)}`)
  }
  lineas.push('')
  lineas.push(`Total: ${formatearARS(totalPedido(items))}`)
  if (nombreLimpio) lineas.push(`Cliente: ${nombreLimpio}`)
  const entregaDetalle = [entrega, localidad].filter(Boolean).join(' · ')
  if (entregaDetalle) lineas.push(`Entrega: ${entregaDetalle}`)
  if (pago) lineas.push(`Pago: ${pago}`)
  lineas.push('')
  lineas.push('Quedo atento/a a la confirmacion. Gracias!')
  return lineas.join('\n')
}

export const stockLabel = (stock) => {
  if (stock === undefined || stock === null) return ''
  const n = Number(stock) || 0
  if (n <= 0) return 'Agotado'
  if (n === 1) return 'Última unidad'
  if (n <= 3) return `Últimas ${n}`
  return `${n} disponibles`
}
