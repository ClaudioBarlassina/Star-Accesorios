import { useShopUI } from '../../context/ShopUIContext.jsx'
import { IconBracelet, IconCosmetic, IconEarring, IconHair, IconPendant, IconRing, IconSparkle } from '../Shell/Icons.jsx'

const CATEGORIAS = [
  { label: 'Anillos', icon: IconRing, sub: 'Anillos' },
  { label: 'Aros', icon: IconEarring, sub: 'Aros' },
  { label: 'Pulseras', icon: IconBracelet, sub: 'Pulseras' },
  { label: 'Colgantes', icon: IconPendant, sub: 'Colgantes' },
  { label: 'Brazaletes', icon: IconBracelet, sub: 'Brazalete' },
  { label: 'Cabello', icon: IconHair, sub: 'Cabello' },
  { label: 'Cosmética', icon: IconCosmetic, category: 'Cosmeticos' },
  { label: 'Novedades', icon: IconSparkle, reset: true },
]

export default function CategoryRail() {
  const { filters, setFilters, resetFilters } = useShopUI()

  const elegir = (cat) => {
    if (cat.reset) {
      resetFilters()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    resetFilters()
    setFilters({ subcategory: cat.sub || '', category: cat.category || '' })
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const activo = (cat) => (cat.sub ? filters.subcategory === cat.sub : cat.category ? filters.category === cat.category : false)

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold text-carbon">Explorá</h2>
        <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-400">Deslizá para ver más</span>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CATEGORIAS.map((cat) => {
          const Icon = cat.icon
          return (
            <button
              key={cat.label}
              onClick={() => elegir(cat)}
              className={`flex w-[76px] shrink-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition ${activo(cat) ? 'border-rose bg-blush text-rose' : 'border-linea bg-white text-carbon hover:border-champagne'}`}
            >
              <Icon size={26} />
              <span className="text-[11px] font-semibold leading-tight">{cat.label}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
