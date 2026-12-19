import { useNavigate } from 'react-router-dom'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { IconSearch, IconUser } from './Icons.jsx'

export default function Header() {
  const navigate = useNavigate()
  const { setSheet } = useShopUI()

  return (
    <header className="sticky top-0 z-30 border-b border-linea bg-marfil/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16">
        <button onClick={() => navigate('/')} className="flex items-center gap-2" aria-label="Star Accesorios - Inicio">
          <span className="text-lg text-champagne">✦</span>
          <span className="font-display text-[26px] font-bold leading-none tracking-tight text-carbon sm:text-[30px]">Star</span>
        </button>

        <p className="hidden font-body text-[10px] uppercase tracking-[0.28em] text-zinc-400 sm:block">Acero quirúrgico · Bijouterie</p>

        <div className="flex items-center gap-1">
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
            className="rounded-full border border-linea bg-white p-2.5 text-carbon transition hover:border-champagne hover:bg-blush active:scale-95"
          >
            <IconUser size={20} />
          </button>
        </div>
      </div>
    </header>
  )
}
