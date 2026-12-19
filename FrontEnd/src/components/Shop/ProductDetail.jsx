import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore, { stockEfectivo } from '../../store/useStore'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { formatearARS, stockLabel } from '../../utils/pedido.js'
import { IconArrowUpRight, IconMinus, IconPlus } from '../Shell/Icons.jsx'

const nombreVariante = (v) => v.nombre || v.color || ''

export default function ProductDetail({ producto }) {
  const navigate = useNavigate()
  const { setSheet } = useShopUI()
  const variantes = Array.isArray(producto?.variantes) ? producto.variantes : []
  const [seleccion, setSeleccion] = useState('')
  const [qty, setQty] = useState(1)
  const [imagen, setImagen] = useState('')
  const addCarrito = useStore((s) => s.addCarrito)
  const pedirSoloEsto = useStore((s) => s.pedirSoloEsto)

  useEffect(() => {
    const conStock = variantes.find((v) => (Number(v.stock) || 0) > 0)
    setSeleccion(nombreVariante(conStock || variantes[0] || ''))
    setImagen(producto?.images?.[0]?.url || '')
    setQty(1)
  }, [producto._id])

  if (!producto) return null

  const vObj = variantes.find((v) => nombreVariante(v) === seleccion)
  const limite = variantes.length
    ? (vObj ? Number(vObj.stock) || 0 : stockEfectivo(producto))
    : producto.stock
  const sinStock = limite === undefined || limite === null || Number(limite) <= 0

  const elegirVariante = (v) => {
    if ((Number(v.stock) || 0) <= 0) return
    setSeleccion(nombreVariante(v))
    setQty(1)
    if (v.imageUrl) setImagen(v.imageUrl)
  }

  const sumar = () => {
    if (sinStock) return
    for (let i = 0; i < qty; i++) addCarrito({ ...producto, variante: seleccion })
    setSheet('order')
  }

  const pedirSolo = () => {
    if (sinStock) return
    if (pedirSoloEsto(producto, seleccion, qty)) setSheet('order')
  }

  return (
    <div className="py-6">
      <button onClick={() => navigate('/')} className="mb-5 text-xs font-semibold text-zinc-500 transition hover:text-rose">← Volver al catálogo</button>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-[24px] border border-linea-calida bg-white p-6">
            <img src={imagen || vObj?.imageUrl} alt={producto.nombre} className="h-full w-full object-contain mix-blend-multiply" />
          </div>
          {producto.images?.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {producto.images.map((img) => (
                <button key={img.url} onClick={() => setImagen(img.url)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-white p-1.5 ${imagen === img.url ? 'border-rose' : 'border-linea'}`}>
                  <img src={img.url} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-champagne">{producto.categoria || 'Colección'}{producto.subcategoria ? ` · ${producto.subcategoria}` : ''}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-carbon sm:text-4xl">{producto.nombre}</h1>
          <p className="mt-4 font-display text-2xl font-bold text-carbon">{formatearARS(producto.precio)}</p>
          <p className={`mt-1 text-xs font-medium ${sinStock ? 'text-zinc-400' : Number(limite) <= 3 ? 'text-rose' : 'text-zinc-500'}`}>{stockLabel(limite)}</p>

          {producto.descripcion && <p className="mt-5 text-sm leading-relaxed text-zinc-500">{producto.descripcion}</p>}

          {variantes.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">Variante</p>
              <div className="flex flex-wrap gap-2">
                {variantes.map((v) => {
                  const agotada = (Number(v.stock) || 0) <= 0
                  const nombre = nombreVariante(v)
                  return (
                    <button
                      key={nombre || v._id}
                      disabled={agotada}
                      onClick={() => elegirVariante(v)}
                      title={stockLabel(v.stock)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${agotada ? 'cursor-not-allowed border-linea text-zinc-300 line-through' : seleccion === nombre ? 'border-rose bg-blush text-rose' : 'border-linea bg-white text-carbon hover:border-champagne'}`}
                    >
                      {nombre}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Cantidad</span>
            <div className="flex items-center rounded-xl border border-linea bg-white">
              <button aria-label="Restar" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))} className="p-2.5 text-carbon disabled:opacity-30"><IconMinus size={16} /></button>
              <span className="min-w-8 text-center text-sm font-bold">{qty}</span>
              <button aria-label="Sumar" disabled={qty >= Number(limite)} onClick={() => setQty(Math.min(qty + 1, Number(limite)))} className="p-2.5 text-carbon disabled:opacity-30"><IconPlus size={16} /></button>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <button disabled={sinStock} onClick={sumar} className="flex w-full items-center justify-center gap-2 rounded-xl bg-carbon py-4 text-sm font-bold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40">
              <IconPlus size={17} /> Sumar al pedido
            </button>
            <button disabled={sinStock} onClick={pedirSolo} className="flex w-full items-center justify-center gap-2 rounded-xl border border-whatsapp/50 bg-[#f0fdf4] py-4 text-sm font-bold text-[#12833f] transition hover:bg-[#dcfce7] disabled:cursor-not-allowed disabled:opacity-40">
              Pedir solo esto por WhatsApp <IconArrowUpRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
