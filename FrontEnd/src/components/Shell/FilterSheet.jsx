import { useShopUI } from '../../context/ShopUIContext.jsx'
import { formatearARS } from '../../utils/pedido.js'
import BottomSheet from './BottomSheet.jsx'
import { IconSearch, IconX } from './Icons.jsx'

const MATERIALES = ['Acero Quirúrgico', 'Acero Dorado', 'Acero Plateado']
const MIN_PRECIO = 1000
const MAX_PRECIO = 12000
const CHIPS_RAPIDOS = ['Todos', 'Colgantes', 'Aros', 'Pulseras', 'Anillos', 'Brazalete', 'Cabello']

const Chip = ({ activo, children, ...props }) => (
  <button
    {...props}
    className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${activo ? 'border-carbon bg-carbon text-white' : 'border-linea bg-white text-zinc-600 hover:border-champagne hover:bg-blush'}`}
  >
    {children}
  </button>
)

export default function FilterSheet() {
  const { sheet, setSheet, filters, setFilters, search, setSearch } = useShopUI()

  return (
    <BottomSheet
      open={sheet === 'filters'}
      onClose={() => setSheet(null)}
      title="Filtros & Búsqueda"
      titleClassName="text-sm font-bold uppercase tracking-wide text-carbon"
      footer={
        <button
          onClick={() => setSheet(null)}
          className="w-full rounded-lg bg-whatsapp py-3 text-sm font-bold text-white transition hover:bg-whatsapp-dark"
        >
          Aplicar filtros
        </button>
      }
    >
      <div className="mb-4 flex items-center rounded-lg border border-linea bg-white px-3 py-2.5 focus-within:border-champagne">
        <IconSearch size={17} className="mr-2 shrink-0 text-zinc-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar aros, collares..."
          className="min-w-0 flex-1 bg-transparent text-sm text-carbon outline-none placeholder:text-zinc-400"
        />
        {search && (
          <button onClick={() => setSearch('')} aria-label="Borrar búsqueda" className="ml-2 text-zinc-400">
            <IconX size={15} />
          </button>
        )}
      </div>

      <section className="mb-5">
        <div className="flex flex-wrap gap-1.5">
          {CHIPS_RAPIDOS.map((nombre) => (
            <Chip
              key={nombre}
              activo={nombre === 'Todos' ? !filters.subcategory : filters.subcategory === nombre}
              onClick={() => setFilters({ subcategory: nombre === 'Todos' ? '' : nombre })}
            >
              {nombre}
            </Chip>
          ))}
        </div>
      </section>

      <section className="mb-5 border-t border-linea pt-4">
        <h3 className="mb-2 text-xs font-bold text-carbon">Material</h3>
        <div className="space-y-2">
          {MATERIALES.map((material) => (
            <label key={material} className="flex cursor-pointer items-center gap-2 text-xs text-carbon">
              <input
                type="radio"
                name="material"
                checked={filters.material === material}
                onChange={() => setFilters({ material })}
                className="h-3.5 w-3.5 accent-champagne"
              />
              {material}
            </label>
          ))}
        </div>
      </section>

      <section className="mb-5 border-t border-linea pt-4">
        <h3 className="mb-2 text-xs font-bold text-carbon">Rango de Precio</h3>
        <p className="mb-2 text-[11px] text-zinc-600">
          {formatearARS(MIN_PRECIO)} - {filters.maxPrice ? formatearARS(filters.maxPrice) : formatearARS(MAX_PRECIO)}
        </p>
        <input
          type="range"
          min={MIN_PRECIO}
          max={MAX_PRECIO}
          step="1000"
          value={filters.maxPrice || MAX_PRECIO}
          onChange={(e) => setFilters({ maxPrice: Number(e.target.value) === MAX_PRECIO ? '' : Number(e.target.value) })}
          className="w-full accent-champagne"
        />
      </section>

      <section className="flex items-center justify-between border-t border-linea pt-4">
        <div>
          <p className="text-xs font-bold text-carbon">Disponibilidad</p>
          <p className="mt-1 text-[11px] text-zinc-600">Solo en stock (Entrega inmediata)</p>
        </div>
        <button
          role="switch"
          aria-checked={filters.onlyStock}
          onClick={() => setFilters({ onlyStock: !filters.onlyStock })}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${filters.onlyStock ? 'bg-whatsapp' : 'bg-zinc-300'}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${filters.onlyStock ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </section>
    </BottomSheet>
  )
}
