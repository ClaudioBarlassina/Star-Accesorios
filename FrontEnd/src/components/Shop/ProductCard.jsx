import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useStore, { getCarritoId, stockEfectivo } from '../../store/useStore'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { formatearARS, stockLabel } from '../../utils/pedido.js'
import { IconArrowUpRight, IconMinus, IconPlus } from '../Shell/Icons.jsx'

const nombreVariante = (v) => v.nombre || v.color || ''

const urlConLienzo = (url, ancho, alto) => {
  if (typeof url !== 'string') return url
  const transform = `c_pad,w_${ancho},h_${alto},b_white,f_auto`
  if (url.includes('/image/upload/f_auto/')) {
    return url.replace('/image/upload/f_auto/', `/image/upload/${transform}/`)
  }
  if (url.includes('/image/upload/')) {
    return url.replace('/image/upload/', `/image/upload/${transform}/`)
  }
  return url
}

export default function ProductCard({ producto, deshabilitado = false }) {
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
    if (deshabilitado || (Number(v.stock) || 0) <= 0) return
    setSeleccion(nombreVariante(v))
    setQty(1)
  }

  const sumar = () => {
    if (deshabilitado || sinStock) return
    addCarrito({ ...producto, variante: seleccion, images: producto.images })
  }

  const pedirSolo = () => {
    if (deshabilitado || sinStock) return
    if (pedirSoloEsto(producto, seleccion, qty)) setSheet('order')
  }

  const imagen = producto.images?.[0]?.url || variantes.find((v) => nombreVariante(v) === seleccion)?.imageUrl
  const imagenMovil = urlConLienzo(imagen, 480, 360)
  const imagenMovil2x = urlConLienzo(imagen, 960, 720)
  const imagenDesktop = urlConLienzo(imagen, 600, 600)
  const imagenDesktop2x = urlConLienzo(imagen, 1200, 1200)
  const detalleUrl = `/product/${producto._id}`

  const chipsVariantes = (max) => {
    const ordenadas = seleccion
      ? [...variantes].sort((a, b) => Number(nombreVariante(b) === seleccion) - Number(nombreVariante(a) === seleccion))
      : variantes
    const cortar = ordenadas.length > max
    const visibles = cortar ? ordenadas.slice(0, max - 1) : ordenadas
    const restantes = ordenadas.length - visibles.length

    return (
      <div className="flex flex-wrap gap-1.5">
        {visibles.map((v) => {
          const agotada = (Number(v.stock) || 0) <= 0
          const nombre = nombreVariante(v)
          return (
            <button
              key={nombre || v._id}
              disabled={agotada || deshabilitado}
              onClick={() => elegirVariante(v)}
              title={deshabilitado ? 'Actualizando catálogo…' : stockLabel(v.stock)}
              className={`max-w-[60px] truncate rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition sm:max-w-[110px] ${agotada ? 'cursor-not-allowed border-linea bg-zinc-50 text-zinc-300 line-through' : seleccion === nombre ? 'border-rose bg-blush text-rose' : 'border-linea bg-white text-zinc-600 hover:border-champagne'}`}
            >
              {nombre}
            </button>
          )
        })}
        {restantes > 0 && (
          <span className="max-w-[60px] truncate rounded-full border border-linea bg-zinc-50 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-500 sm:max-w-[110px]" title={`${restantes} variantes más`}>
            +{restantes}
          </span>
        )}
      </div>
    )
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-linea-calida bg-white transition hover:border-champagne hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)]">
      <Link
        to={detalleUrl}
        aria-label={`Ver detalle de ${producto.nombre}`}
        className="relative block aspect-[4/3] bg-white p-3 sm:aspect-square"
      >
        <picture className="block h-full w-full">
          <source media="(min-width: 640px)" srcSet={imagen ? `${imagenDesktop} 1x, ${imagenDesktop2x} 2x` : undefined} />
          <img
            src={imagenMovil}
            srcSet={imagen ? `${imagenMovil} 1x, ${imagenMovil2x} 2x` : undefined}
            alt={producto.nombre}
            className="h-full w-full object-contain mix-blend-multiply"
            loading="lazy"
          />
        </picture>
        {sinStock && (
          <span className="absolute left-3 top-3 rounded-full bg-carbon/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">Agotado</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 pt-0">
        <Link to={detalleUrl} className="line-clamp-2 min-h-[32px] text-[13px] font-semibold leading-tight text-carbon transition hover:text-rose">
          {producto.nombre}
        </Link>
        <Link to={detalleUrl} className="mt-0.5 hidden self-start text-[10px] font-semibold text-rose transition hover:text-champagne sm:block">
          Ver detalle →
        </Link>

        {variantes.length > 0 ? (
          <>
            <div className="mt-1 h-[20px] overflow-hidden sm:hidden">{chipsVariantes(2)}</div>
            <div className="mt-1 hidden h-[44px] overflow-hidden sm:block">{chipsVariantes(8)}</div>
          </>
        ) : (
          <div className="mt-1 h-[20px] sm:h-[44px]" aria-hidden="true" />
        )}

        <p className={`mt-1 h-[14px] text-[10px] font-medium leading-[14px] ${sinStock ? 'text-zinc-400' : Number(limite) <= 3 ? 'text-rose' : 'text-zinc-500'}`}>
          {stockLabel(limite)}
        </p>

        <p className="mt-0.5 font-display text-lg font-bold leading-7 text-carbon">{formatearARS(producto.precio)}</p>

        <div className="mt-auto pt-3">
          {enPedido ? (
            <div className="flex h-10 items-center justify-between rounded-xl border border-whatsapp/40 bg-[#f0fdf4] px-2">
              <button aria-label="Restar" disabled={deshabilitado} onClick={() => cantidadEnPedido <= 1 ? quitar(idLinea) : cambiarCantidad(idLinea, -1)} className="rounded-lg p-1.5 text-carbon hover:bg-white disabled:opacity-30"><IconMinus size={15} /></button>
              <span className="text-xs font-bold text-carbon">{cantidadEnPedido} en pedido</span>
              <button aria-label="Sumar" disabled={deshabilitado || cantidadEnPedido >= Number(limite)} onClick={() => cambiarCantidad(idLinea, 1)} className="rounded-lg p-1.5 text-carbon hover:bg-white disabled:opacity-30"><IconPlus size={15} /></button>
            </div>
          ) : (
            <button onClick={sumar} disabled={deshabilitado || sinStock} title={deshabilitado ? 'Actualizando catálogo…' : undefined} className="flex h-10 w-full items-center justify-center gap-1 rounded-xl bg-carbon px-3 text-xs font-bold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40">
              <IconPlus size={15} /> Sumar al pedido
            </button>
          )}

          <div className="mt-2 flex h-8 items-center justify-between">
            {sinStock ? (
              <span className="text-[10px] text-zinc-400">Sin stock disponible</span>
            ) : (
              <div className="flex h-8 items-center gap-1 rounded-lg border border-linea bg-white px-1.5">
                <button aria-label="Restar" disabled={deshabilitado} onClick={() => setQty(Math.max(1, qty - 1))} className="p-1 text-carbon disabled:opacity-30"><IconMinus size={13} /></button>
                <span className="min-w-4 text-center text-[11px] font-bold">{qty}</span>
                <button aria-label="Sumar" disabled={deshabilitado || qty >= Number(limite)} onClick={() => setQty(Math.min(qty + 1, Number(limite)))} className="p-1 text-carbon disabled:opacity-30"><IconPlus size={13} /></button>
              </div>
            )}
            <button onClick={pedirSolo} disabled={deshabilitado || sinStock} className="flex items-center gap-1 text-[10px] font-bold text-rose transition hover:text-champagne disabled:opacity-40" title={deshabilitado ? 'Actualizando catálogo…' : 'Reservar este producto por WhatsApp'}>
              Pedir solo esto <IconArrowUpRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
