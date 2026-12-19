import { useEffect, useMemo, useState } from 'react'
import { getProducts } from '../api/products.api'
import useStore, { stockEfectivo } from '../store/useStore'
import { useShopUI } from '../context/ShopUIContext.jsx'
import ShopShell from '../components/Shell/ShopShell.jsx'
import CategoryRail from '../components/Shop/CategoryRail.jsx'
import ProductCard from '../components/Shop/ProductCard.jsx'
import Carousel from '../components/CarouselBigSwiper/Carousel.jsx'

const POR_PAGINA = 12

const textoProducto = (p) =>
  [p.nombre, p.categoria, p.subcategoria, ...(p.variantes || []).map((v) => v.nombre || v.color || '')]
    .filter(Boolean).join(' ').toLowerCase()

const coincideMaterial = (p, material) => {
  if (!material) return true
  const texto = textoProducto(p)
  if (material.startsWith('Acero Quirúrgico')) return /quir[uú]rg|plata|platead/.test(texto)
  if (material === 'Acero Dorado') return /dorad|gold/.test(texto)
  if (material === 'Acero Plateado') return /plata|platead|silver/.test(texto)
  if (material === 'Plateado') return /plata|platead|silver/.test(texto)
  return true
}

function Hero() {
  const { resetFilters } = useShopUI()
  return (
    <section className="relative mt-4 overflow-hidden rounded-[20px] bg-blush sm:mt-6 sm:rounded-[24px]">
      <Carousel height="clamp(240px, 48vh, 430px)" showNavigation={false} showPagination={false} />
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-carbon/75 via-carbon/25 to-transparent px-5 pb-5 pt-16 text-center text-white sm:px-10 sm:pb-7">
        <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.28em] text-white/80 sm:text-[11px]">Nueva colección</p>
        <h1 className="font-display text-2xl leading-tight sm:text-4xl">Acero quirúrgico · Brillo que dura</h1>
        <button
          onClick={() => { resetFilters(); document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }) }}
          className="mt-3 rounded-full border border-white/80 bg-white px-5 py-2 text-[11px] font-bold text-carbon transition hover:bg-carbon hover:text-white sm:px-6 sm:text-xs"
        >
          Descubrir la colección
        </button>
      </div>
    </section>
  )
}

export default function Home() {
  const { search, filters } = useShopUI()
  const productosVersion = useStore((s) => s.productosVersion)
  const sincronizarStock = useStore((s) => s.sincronizarStock)
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [visibles, setVisibles] = useState(POR_PAGINA)

  useEffect(() => {
    let activo = true
    setCargando(true)
    getProducts({ limit: 100000 })
      .then((res) => {
        if (!activo) return
        const lista = res.data?.products || res.data || []
        setProductos(lista)
        sincronizarStock(lista)
        setError('')
      })
      .catch(() => activo && setError('No pudimos cargar el catálogo. Intentá nuevamente en unos minutos.'))
      .finally(() => activo && setCargando(false))
    return () => { activo = false }
  }, [productosVersion, sincronizarStock])

  useEffect(() => { setVisibles(POR_PAGINA) }, [search, filters])

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase()
    return productos.filter((p) => {
      if (q && !textoProducto(p).includes(q)) return false
      if (filters.category && p.categoria !== filters.category) return false
      if (filters.subcategory && p.subcategoria !== filters.subcategory) return false
      if (!coincideMaterial(p, filters.material)) return false
      if (filters.maxPrice && (Number(p.precio) || 0) > Number(filters.maxPrice)) return false
      if (filters.onlyStock && (Number(stockEfectivo(p)) || 0) <= 0) return false
      return true
    })
  }, [productos, search, filters])

  return (
    <ShopShell>
      <Hero />
      <CategoryRail />

      <section id="catalogo" className="mt-10 scroll-mt-36">
        <div className="mb-5 flex items-end justify-between border-b border-linea pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-champagne">La selección</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-carbon sm:text-3xl">Productos</h2>
          </div>
          <span className="text-[11px] text-zinc-500">{filtrados.length} {filtrados.length === 1 ? 'pieza' : 'piezas'}</span>
        </div>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {cargando && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-white" />)}</div>}

        {!cargando && !error && (
          <>
            {filtrados.length === 0 ? (
              <div className="rounded-2xl border border-linea bg-white py-16 text-center">
                <p className="font-display text-xl text-carbon">No hay piezas con esos filtros</p>
                <p className="mt-1 text-xs text-zinc-500">Probá con otra categoría o quitá algún filtro.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {filtrados.slice(0, visibles).map((p) => <ProductCard key={p._id} producto={p} />)}
                </div>
                {visibles < filtrados.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={() => setVisibles((v) => v + POR_PAGINA)}
                      className="rounded-full border border-carbon px-8 py-3 text-xs font-bold uppercase tracking-wider text-carbon transition hover:bg-carbon hover:text-white"
                    >
                      Ver más
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      <footer className="mt-16 border-t border-linea py-8 text-center">
        <p className="font-display text-xl text-carbon">Star <span className="text-champagne">✦</span></p>
        <p className="mt-1 text-[11px] text-zinc-500">Bijouterie en acero quirúrgico · Pedidos por WhatsApp</p>
      </footer>
    </ShopShell>
  )
}
