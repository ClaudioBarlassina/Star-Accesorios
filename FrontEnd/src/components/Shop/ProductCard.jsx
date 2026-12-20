import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useStore, { getCarritoId, stockEfectivo } from '../../store/useStore'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { formatearARS, stockLabel } from '../../utils/pedido.js'
import { IconArrowUpRight, IconMinus, IconPlus } from '../Shell/Icons.jsx'

const nombreVariante = (v) => v.nombre || v.color || ''

export default function ProductCard({ producto }) {
  const variantes = Array.isArray(producto?.variantes) ? producto.variantes : []
  const [seleccion, setSeleccion] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    const primera = variantes.find((v) => (Number(v.stock) || 0) > 0)
    setSeleccion(nombreVariante(primera || variantes[0] || ''))
    setQty(1)
  }, [producto._id])

  const carrito = useStore((s) => s.Carrito)
  const directo = useStore((s) => s.pedidoDirecto)
  const addCarrito = useStore((s) => s.addCarrito)
  const cambiarCantidad = useStore((s) => s.cambiarCantidadPedido)
  const quitar = useStore((s) => s.quitarDelPedido)
  const pedirSoloEsto = useStore((s) => s.pedirSoloEsto)
  const { setSheet } = useShopUI()

  const limite = useMemo(() => {
    if (!variantes.length) return producto?.stock
    const v = variantes.find((x) => nombreVariante(x) === seleccion)
    return v ? Number(v.stock) || 0 : stockEfectivo(producto)
  }, [variantes, seleccion, producto])

  const sinStock = limite !== undefined && limite !== null && Number(limite) <= 0
  const idLinea = getCarritoId({ ...producto, variante: seleccion })
  const items = directo?.length ? directo : carrito
  const enPedido = items.find((item) => getCarritoId(item) === idLinea)
  const cantidadEnPedido = enPedido?.cantidad || 0

  const elegirVariante = (v) => {
    if ((Number(v.stock) || 0) <= 0) return
    setSeleccion(nombreVariante(v))
    setQty(1)
  }

  const sumar = () => {
    if (sinStock) return
    addCarrito({ ...producto, variante: seleccion, images: producto.images })
  }

  const pedirSolo = () => {
    if (sinStock) return
    if (pedirSoloEsto(producto, seleccion, qty)) setSheet('order')
  }

  const imagen = producto.images?.[0]?.url || variantes.find((v) => nombreVariante(v) === seleccion)?.imageUrl
  const detalleUrl = `/product/${producto._id}`

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-linea-calida bg-white transition hover:border-champagne hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)]">
      <Link
        to={detalleUrl}
        aria-label={`Ver detalle de ${producto.nombre}`}
        className="relative block overflow-hidden"
      >
        <div className="aspect-[3/4] w-full overflow-hidden bg-white p-3 sm:aspect-square">
          <img src={imagen} alt={producto.nombre} className="h-full w-full object-contain mix-blend-multiply" loading="lazy" />
        </div>
        {sinStock && (
          <span className="absolute left-3 top-3 rounded-full bg-carbon/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">Agotado</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 pt-0">
        <Link to={detalleUrl} className="line-clamp-2 min-h-[36px] text-[13px] font-semibold leading-tight text-carbon transition hover:text-rose">
          {producto.nombre}
        </Link>
        <Link to={detalleUrl} className="mt-1 self-start text-[10px] font-semibold text-rose transition hover:text-champagne">
          Ver detalle →
        </Link>

        {variantes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {variantes.map((v) => {
              const agotada = (Number(v.stock) || 0) <= 0
              const nombre = nombreVariante(v)
              return (
                <button
                  key={nombre || v._id}
                  disabled={agotada}
                  onClick={() => elegirVariante(v)}
                  title={stockLabel(v.stock)}
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${agotada ? 'cursor-not-allowed border-linea bg-zinc-50 text-zinc-300 line-through' : seleccion === nombre ? 'border-rose bg-blush text-rose' : 'border-linea bg-white text-zinc-600 hover:border-champagne'}`}
                >
                  {nombre}
                </button>
              )
            })}
          </div>
        )}

        <p className={`mt-2 text-[10px] font-medium ${sinStock ? 'text-zinc-400' : Number(limite) <= 3 ? 'text-rose' : 'text-zinc-500'}`}>
          {stockLabel(limite)}
        </p>

        <div className="mt-auto pt-3">
          <p className="mb-2 font-display text-lg font-bold leading-none text-carbon">{formatearARS(producto.precio)}</p>
          {enPedido ? (
            <div className="flex items-center justify-between rounded-xl border border-whatsapp/40 bg-[#f0fdf4] px-2 py-1.5">
              <button aria-label="Restar" onClick={() => cantidadEnPedido <= 1 ? quitar(idLinea) : cambiarCantidad(idLinea, -1)} className="rounded-lg p-1.5 text-carbon hover:bg-white"><IconMinus size={15} /></button>
              <span className="text-xs font-bold text-carbon">{cantidadEnPedido} en pedido</span>
              <button aria-label="Sumar" disabled={cantidadEnPedido >= Number(limite)} onClick={() => cambiarCantidad(idLinea, 1)} className="rounded-lg p-1.5 text-carbon hover:bg-white disabled:opacity-30"><IconPlus size={15} /></button>
            </div>
          ) : (
            <button onClick={sumar} disabled={sinStock} className="flex w-full items-center justify-center gap-1 rounded-xl bg-carbon px-3 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40">
              <IconPlus size={15} /> Sumar al pedido
            </button>
          )}

          <div className="mt-2 flex items-center justify-between">
            {sinStock ? (
              <span className="text-[10px] text-zinc-400">Sin stock disponible</span>
            ) : (
              <div className="flex items-center gap-1 rounded-lg border border-linea bg-white px-1.5 py-1">
                <button aria-label="Restar" onClick={() => setQty(Math.max(1, qty - 1))} className="p-1 text-carbon"><IconMinus size={13} /></button>
                <span className="min-w-4 text-center text-[11px] font-bold">{qty}</span>
                <button aria-label="Sumar" disabled={qty >= Number(limite)} onClick={() => setQty(Math.min(qty + 1, Number(limite)))} className="p-1 text-carbon disabled:opacity-30"><IconPlus size={13} /></button>
              </div>
            )}
            <button onClick={pedirSolo} disabled={sinStock} className="flex items-center gap-1 text-[10px] font-bold text-rose transition hover:text-champagne disabled:opacity-40" title="Reservar este producto por WhatsApp">
              Pedir solo esto <IconArrowUpRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
