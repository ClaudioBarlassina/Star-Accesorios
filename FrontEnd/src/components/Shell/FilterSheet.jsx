import { CATEGORIAS, SUBCATEGORIAS, getSubcategoriasDe } from '../../config/categories.js'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { formatearARS } from '../../utils/pedido.js'
import BottomSheet from './BottomSheet.jsx'

const MATERIALES = ['Acero Quirúrgico 316L', 'Dorado', 'Plateado']
const MAX_PRECIO = 200000

const Chip = ({ activo, children, ...props }) => (
  <button
    {...props}
    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${activo ? 'border-carbon bg-carbon text-white' : 'border-linea bg-white text-zinc-600 hover:border-champagne hover:bg-blush'}`}
  >
    {children}
  </button>
)

export default function FilterSheet() {
  const { sheet, setSheet, filters, setFilters, resetFilters } = useShopUI()
  const subcategorias = filters.category ? getSubcategoriasDe(filters.category) : SUBCATEGORIAS

  return (
    <BottomSheet
      open={sheet === 'filters'}
      onClose={() => setSheet(null)}
      title="Filtros"
      subtitle="Ajustá el catálogo a lo que buscás"
      footer={
        <div className="flex gap-3">
          <button onClick={resetFilters} className="flex-1 rounded-xl border border-linea bg-white py-3 text-sm font-semibold text-carbon transition hover:bg-blush">Limpiar</button>
          <button onClick={() => setSheet(null)} className="flex-[2] rounded-xl bg-carbon py-3 text-sm font-semibold text-white transition hover:bg-zinc-700">Ver resultados</button>
        </div>
      }
    >
      <section>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">Categoría</h3>
        <div className="flex flex-wrap gap-2">
          <Chip activo={!filters.category} onClick={() => setFilters({ category: '', subcategory: '' })}>Todas</Chip>
          {CATEGORIAS.map((c) => (
            <Chip key={c} activo={filters.category === c} onClick={() => setFilters({ category: c, subcategory: '' })}>{c}</Chip>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">Tipo</h3>
        <div className="flex flex-wrap gap-2">
          <Chip activo={!filters.subcategory} onClick={() => setFilters({ subcategory: '' })}>Todos</Chip>
          {subcategorias.map((s) => (
            <Chip key={s} activo={filters.subcategory === s} onClick={() => setFilters({ subcategory: s })}>{s}</Chip>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">Material</h3>
        <div className="flex flex-wrap gap-2">
          <Chip activo={!filters.material} onClick={() => setFilters({ material: '' })}>Todos</Chip>
          {MATERIALES.map((m) => (
            <Chip key={m} activo={filters.material === m} onClick={() => setFilters({ material: m })}>{m}</Chip>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Precio máximo</h3>
          <span className="text-sm font-semibold text-carbon">{filters.maxPrice ? formatearARS(filters.maxPrice) : 'Sin límite'}</span>
        </div>
        <input
          type="range"
          min="0"
          max={MAX_PRECIO}
          step="1000"
          value={filters.maxPrice || MAX_PRECIO}
          onChange={(e) => setFilters({ maxPrice: Number(e.target.value) === MAX_PRECIO ? '' : Number(e.target.value) })}
          className="w-full accent-rose"
        />
        <div className="flex justify-between text-[10px] text-zinc-400"><span>$0</span><span>{formatearARS(MAX_PRECIO)}</span></div>
      </section>

      <section className="mt-6 flex items-center justify-between rounded-xl border border-linea bg-white px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-carbon">Solo en stock</p>
          <p className="text-xs text-zinc-500">Ocultá productos agotados</p>
        </div>
        <button
          role="switch"
          aria-checked={filters.onlyStock}
          onClick={() => setFilters({ onlyStock: !filters.onlyStock })}
          className={`relative h-6 w-11 rounded-full transition ${filters.onlyStock ? 'bg-whatsapp' : 'bg-zinc-300'}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${filters.onlyStock ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </section>
    </BottomSheet>
  )
}
