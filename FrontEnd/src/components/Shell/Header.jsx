import { useNavigate } from 'react-router-dom'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { IconSearch, IconUser } from './Icons.jsx'

export default function Header() {
  const navigate = useNavigate()
  const { setSheet } = useShopUI()

  return (
    <header className="sticky top-0 z-30 border-b border-linea bg-marfil/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-14 max-w-7xl items-center justify-end px-4 sm:h-16">
        <button
          onClick={() => navigate('/')}
          className="absolute left-1/2 flex -translate-x-1/2 items-baseline text-carbon"
          aria-label="Star Accesorios - Inicio"
        >
          <span className="font-display text-[27px] font-bold leading-none tracking-tight sm:text-[30px]">Star</span>
          <span className="-mt-1 ml-1 text-[13px] font-normal text-champagne">✦</span>
        </button>

        <div className="flex items-center gap-0.5">
          <button
            onClick={() => setSheet('search')}
            aria-label="Buscar productos"
            className="rounded-full p-2.5 text-carbon transition hover:bg-blush active:scale-95"
          >
            <IconSearch size={20} />
          </button>
          <button
            onClick={() => navigate('/admin')}
            aria-label="Acceso administración"
            className="rounded-full p-2.5 text-carbon transition hover:bg-blush active:scale-95"
          >
            <IconUser size={20} />
          </button>
        </div>
      </div>
    </header>
  )
}
