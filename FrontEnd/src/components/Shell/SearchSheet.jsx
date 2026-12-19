import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProducts } from '../../api/products.api'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { formatearARS } from '../../utils/pedido.js'
import BottomSheet from './BottomSheet.jsx'
import { IconSearch } from './Icons.jsx'

export default function SearchSheet() {
  const navigate = useNavigate()
  const { sheet, setSheet, search, setSearch } = useShopUI()
  const [productos, setProductos] = useState([])

  useEffect(() => {
    if (sheet !== 'search' || productos.length) return
    getProducts({ limit: 100000 })
      .then((res) => setProductos(res.data?.products || res.data || []))
      .catch(() => setProductos([]))
  }, [sheet, productos.length])

  const resultados = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return productos
      .filter((p) => [p.nombre, p.categoria, p.subcategoria].filter(Boolean).join(' ').toLowerCase().includes(q))
      .slice(0, 8)
  }, [productos, search])

  const abrir = (id) => {
    setSheet(null)
    navigate(`/product/${id}`)
  }

  return (
    <BottomSheet
      open={sheet === 'search'}
      onClose={() => setSheet(null)}
      title="Buscar"
      subtitle="Encontralo por nombre, categoría o material"
    >
      <div className="flex items-center gap-2 rounded-xl border border-linea bg-white px-3 py-2.5 focus-within:border-champagne">
        <IconSearch size={18} className="shrink-0 text-zinc-400" />
        <input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ej. aros, anillo, cadena..."
          className="w-full bg-transparent text-sm text-carbon outline-none placeholder:text-zinc-400"
        />
      </div>

      {search.trim() && (
        <p className="mt-4 text-[11px] uppercase tracking-widest text-zinc-400">{resultados.length} resultados</p>
      )}

      <div className="mt-2 space-y-2">
        {resultados.map((p) => (
          <button key={p._id} onClick={() => abrir(p._id)} className="flex w-full items-center gap-3 rounded-xl border border-linea bg-white p-2 text-left transition hover:border-champagne">
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white p-1">
              <img src={p.images?.[0]?.url} alt="" className="h-full w-full object-contain mix-blend-multiply" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-carbon">{p.nombre}</span>
              <span className="block text-xs text-zinc-500">{formatearARS(p.precio)}</span>
            </span>
            <span className="text-champagne">›</span>
          </button>
        ))}
        {search.trim() && resultados.length === 0 && (
          <p className="py-8 text-center text-sm text-zinc-500">No encontramos productos con “{search}”.</p>
        )}
        {!search.trim() && (
          <div className="flex flex-wrap gap-2 pt-2">
            {['Aros', 'Anillos', 'Pulseras', 'Colgantes', 'Cosméticos'].map((tag) => (
              <button key={tag} onClick={() => setSearch(tag)} className="rounded-full border border-linea-calida bg-white px-3 py-1.5 text-xs font-medium text-carbon transition hover:border-rose hover:bg-blush">{tag}</button>
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
