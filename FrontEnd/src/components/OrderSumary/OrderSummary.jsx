import { useMemo, useState } from 'react'
import OrderItem from '../OrderSumary/OrderItems/OrderItem'
import style from '../OrderSumary/OrderSumary.module.css'
import { getCarritoId } from '../../store/useStore'

const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '5493537571489').replace(/\D/g, '')

const OrderSummary = ({
  items,
  onIncrease,
  onDecrease,
  onRemove,
  onContinue,
  onCreateWhatsAppOrder,
  loading = false,
  error = null,
}) => {
  const [cliente, setCliente] = useState({ nombre: '', telefono: '', direccion: '' })
  const [entrega, setEntrega] = useState('retiro')

  const total = useMemo(
    () => items.reduce((acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0), 0),
    [items],
  )

  const hayAgotados = items.some((item) => {
    const limite = item.limiteStock ?? item.stock
    return limite !== undefined && limite !== null && Number(limite) <= 0
  })

  const handleWhatsApp = async () => {
    if (!items.length || loading) return
    const result = await onCreateWhatsAppOrder?.({
      cliente,
      entrega,
      pago: 'A coordinar por WhatsApp',
    })

    if (!result?.ok) return

    const text = result.whatsappMessage || ''
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  return (
    <div className={style.conteiner_Orden}>
      <h2>Tu pedido por WhatsApp</h2>
      <p className={style.subtitle}>
        Revisá tu selección. Al tocar <strong>Pedir por WhatsApp</strong> reservamos el stock por un tiempo limitado y se abre el chat con el detalle.
      </p>

      <div className={style.conteiner_Orden_item}>
        {items.length === 0 ? (
          <div className={style.emptyState}>No tenés productos seleccionados.</div>
        ) : (
          items.map((item) => (
            <OrderItem
              key={getCarritoId(item)}
              item={item}
              onIncrease={onIncrease}
              onDecrease={onDecrease}
              onRemove={onRemove}
            />
          ))
        )}

        <ul className={style.tabla_orden_final}>
          <li>TOTAL</li>
          <li>${total}</li>
        </ul>
      </div>

      {items.length > 0 && (
        <div className={style.formBlock}>
          <h3 className={style.formTitle}>Datos para el mensaje (opcional)</h3>
          <div className={style.formGrid}>
            <input
              className={style.input}
              placeholder="Tu nombre"
              value={cliente.nombre}
              onChange={(e) => setCliente((c) => ({ ...c, nombre: e.target.value }))}
            />
            <input
              className={style.input}
              placeholder="Tu teléfono"
              value={cliente.telefono}
              onChange={(e) => setCliente((c) => ({ ...c, telefono: e.target.value }))}
            />
          </div>
          <div className={style.formGrid}>
            <select className={style.input} value={entrega} onChange={(e) => setEntrega(e.target.value)}>
              <option value="retiro">Retiro</option>
              <option value="envio">Envío</option>
              <option value="a coordinar">A coordinar</option>
            </select>
            <input
              className={style.input}
              placeholder="Dirección (si aplica)"
              value={cliente.direccion}
              onChange={(e) => setCliente((c) => ({ ...c, direccion: e.target.value }))}
            />
          </div>
          <p className={style.helperText}>
            La reserva es temporal. Si no se confirma, el stock se libera automáticamente.
          </p>
        </div>
      )}

      {error && <div className={style.errorBox}>{error}</div>}

      <div className={style.button_order}>
        <button onClick={handleWhatsApp} disabled={!items.length || loading || hayAgotados}>
          {loading ? 'Reservando pedido...' : 'Pedir por WhatsApp'}
        </button>
        <button onClick={onContinue}>SEGUIR COMPRANDO</button>
      </div>
    </div>
  )
}

export default OrderSummary
