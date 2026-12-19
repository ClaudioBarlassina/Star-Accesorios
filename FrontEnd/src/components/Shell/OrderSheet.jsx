import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore, { getCarritoId } from '../../store/useStore'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { abrirWhatsApp, construirPreview, formatearARS, totalPedido } from '../../utils/pedido.js'
import BottomSheet from './BottomSheet.jsx'
import { IconArrowUpRight, IconMinus, IconPlus, IconSparkle } from './Icons.jsx'

 const PAGOS = ['Transferencia', 'Efectivo', 'A coordinar']

const Toggle = ({ opciones, value, onChange }) => (
  <div className="flex gap-1 rounded-xl border border-linea bg-white p-1">
    {opciones.map((op) => (
      <button
        key={op}
        onClick={() => onChange(op)}
        className={`flex-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition sm:text-xs ${value === op ? 'bg-carbon text-white shadow-sm' : 'text-zinc-500 hover:bg-blush'}`}
      >
        {op}
      </button>
    ))}
  </div>
)

const Cantidad = ({ item, onChange, onRemove }) => {
  const id = getCarritoId(item)
  const max = item.limiteStock === undefined || item.limiteStock === null ? Infinity : Number(item.limiteStock)
  return (
    <div className="mt-2 flex items-center gap-3">
      <div className="flex items-center rounded-lg border border-linea bg-white">
        <button aria-label="Restar" onClick={() => item.cantidad <= 1 ? onRemove(id) : onChange(id, -1)} className="px-2.5 py-1.5 text-carbon disabled:opacity-30"><IconMinus size={14} /></button>
        <span className="min-w-6 text-center text-xs font-bold text-carbon">{item.cantidad}</span>
        <button aria-label="Sumar" disabled={item.cantidad >= max} onClick={() => onChange(id, 1)} className="px-2.5 py-1.5 text-carbon disabled:opacity-30"><IconPlus size={14} /></button>
      </div>
      <span className="text-[11px] text-zinc-500">Subtotal <strong className="text-carbon">{formatearARS(item.precio * item.cantidad)}</strong></span>
      <button onClick={() => onRemove(id)} className="ml-auto text-[11px] text-zinc-400 underline underline-offset-2 hover:text-rose">Quitar</button>
    </div>
  )
}

export default function OrderSheet() {
  const navigate = useNavigate()
  const { sheet, setSheet } = useShopUI()
  const carrito = useStore((s) => s.Carrito)
  const directo = useStore((s) => s.pedidoDirecto)
  const loading = useStore((s) => s.loadingPedido)
  const errorPedido = useStore((s) => s.errorPedido)
  const crearPedidoWhatsApp = useStore((s) => s.crearPedidoWhatsApp)
  const cambiarCantidad = useStore((s) => s.cambiarCantidadPedido)
  const quitar = useStore((s) => s.quitarDelPedido)

  const items = (directo?.length ? directo : carrito) || []
  const [nombre, setNombre] = useState('')
  const [entrega, setEntrega] = useState('Retiro en punto')
  const [localidad, setLocalidad] = useState('')
  const [pago, setPago] = useState('A coordinar')
  const [enviado, setEnviado] = useState(null)

  const total = useMemo(() => totalPedido(items), [items])
  const preview = useMemo(
    () => construirPreview({ items, nombre, entrega, localidad, pago, codigo: enviado?.codigo || '#PED-XXX' }),
    [items, nombre, entrega, localidad, pago, enviado],
  )

  const enviar = async () => {
    if (!items.length || !nombre.trim() || loading) return
    const resultado = await crearPedidoWhatsApp({
      cliente: { nombre: nombre.trim(), localidad: localidad.trim() },
      entrega,
      pago,
    })
    if (!resultado.ok) {
      setEnviado({ error: resultado.error })
      return
    }
    const mensaje = resultado.whatsappMessage || preview
    const codigo = resultado.pedido?.codigo || resultado.data?.codigo
    setEnviado({ codigo, mensaje })
    abrirWhatsApp(mensaje)
  }

  const cerrar = () => {
    setSheet(null)
    setEnviado(null)
  }

  const footer = items.length ? (
    enviado?.mensaje ? (
      <div className="space-y-2 text-center">
        <p className="text-sm font-semibold text-carbon">¡Reserva {enviado.codigo} creada!</p>
        <p className="text-xs text-zinc-500">Abrimos WhatsApp con el mensaje listo. Si no se abrió, tocá el botón de abajo.</p>
        <button onClick={() => abrirWhatsApp(enviado.mensaje)} className="w-full rounded-xl bg-whatsapp py-3.5 text-sm font-bold text-white transition hover:bg-whatsapp-dark">Reenviar por WhatsApp ↗</button>
        <button onClick={cerrar} className="text-xs font-semibold text-zinc-500 underline underline-offset-2">Seguir comprando</button>
      </div>
    ) : (
      <div>
        {(enviado?.error || errorPedido) && <p className="mb-2 text-center text-xs font-medium text-red-600">{enviado?.error || errorPedido}</p>}
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-sm text-zinc-500">Total estimado</span>
          <span className="font-display text-2xl font-bold text-carbon">{formatearARS(total)}</span>
        </div>
        <button
          onClick={enviar}
          disabled={loading || !nombre.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp py-3.5 text-sm font-bold text-white transition hover:bg-whatsapp-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Reservando...' : 'Reservar y enviar por WhatsApp'} {!loading && <IconArrowUpRight size={17} />}
        </button>
        <p className="mt-2 text-center text-[10px] text-zinc-400">Tu nombre y las opciones viajan en el mensaje y en el panel de administración.</p>
      </div>
    )
  ) : null

  return (
    <BottomSheet
      open={sheet === 'order'}
      onClose={cerrar}
      title="Tu pedido"
      subtitle="Revisalo y envialo por WhatsApp"
      footer={footer}
    >
      <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1.5 text-[11px] font-semibold text-rose">
        <IconSparkle size={14} /> Reserva temporal activa por 2 hs
      </div>

      {items.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-semibold text-carbon">Tu pedido está vacío</p>
          <p className="mt-1 text-xs text-zinc-500">Sumá productos desde el catálogo para reservarlos.</p>
          <button onClick={() => { cerrar(); navigate('/') }} className="mt-4 rounded-xl bg-carbon px-5 py-2.5 text-sm font-semibold text-white">Ver catálogo</button>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {items.map((item) => (
              <div key={getCarritoId(item)} className="rounded-xl border border-linea bg-white p-3">
                <div className="flex items-center gap-3">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white p-1">
                    <img src={item.images?.[0]?.url} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-carbon">{item.nombre}</p>
                    <p className="text-[11px] text-zinc-500">{item.variante ? `${item.variante} · ` : ''}{formatearARS(item.precio)} c/u</p>
                  </div>
                </div>
                <Cantidad item={item} onChange={cambiarCantidad} onRemove={quitar} />
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-zinc-400">Tu nombre</label>
              <input
                value={nombre}
                onChange={(e) => { setNombre(e.target.value); setEnviado(null) }}
                placeholder="Ej. Camila"
                className="w-full rounded-xl border border-linea bg-white px-4 py-3 text-sm text-carbon outline-none transition focus:border-champagne"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-zinc-400">Entrega</label>
              <Toggle opciones={['Retiro en punto', 'Envío a domicilio']} value={entrega} onChange={(v) => { setEntrega(v); setEnviado(null) }} />
              {entrega === 'Envío a domicilio' && (
                <input
                  value={localidad}
                  onChange={(e) => { setLocalidad(e.target.value); setEnviado(null) }}
                  placeholder="Localidad (ej. Nueva Córdoba)"
                  className="mt-2 w-full rounded-xl border border-linea bg-white px-4 py-3 text-sm text-carbon outline-none transition focus:border-champagne"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-zinc-400">Pago</label>
              <Toggle opciones={PAGOS} value={pago} onChange={(v) => { setPago(v); setEnviado(null) }} />
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Vista previa del mensaje</h3>
              <span className="font-mono text-[11px] font-semibold text-rose">{enviado?.codigo || '#PED-XXX'}</span>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-linea bg-white p-4 font-body text-[11px] leading-relaxed text-zinc-600">{preview}</pre>
          </div>
        </>
      )}
    </BottomSheet>
  )
}
