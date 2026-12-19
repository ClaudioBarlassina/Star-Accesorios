import { useNavigate } from 'react-router-dom'
import useStore from '../../store/useStore'
import { totalItems } from '../../utils/pedido.js'
import { useShopUI } from '../../context/ShopUIContext.jsx'
import { IconBag, IconFilter, IconGrid, IconSearch } from './Icons.jsx'

const Item = ({ label, icon, active, badge, onClick }) => (
  <button
    onClick={onClick}
    className={`bottom-nav-item relative flex h-[60px] flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-wide transition duration-200 active:scale-90 ${active ? 'bottom-nav-active text-rose' : 'text-zinc-500'}`}
  >
    <span className="relative">
      {icon}
      {badge > 0 && (
        <span className="absolute -right-2.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-whatsapp px-1 text-[9px] font-bold leading-none text-white ring-2 ring-marfil">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </span>
    {label}
  </button>
)

export default function BottomNav() {
  const navigate = useNavigate()
  const { sheet, setSheet, resetFilters } = useShopUI()
  const carrito = useStore((s) => s.Carrito)
  const directo = useStore((s) => s.pedidoDirecto)
  const items = directo?.length ? directo : carrito
  const unidades = totalItems(items)

  const irAlCatalogo = () => {
    resetFilters()
    setSheet(null)
    navigate('/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-linea bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center px-2 sm:px-4">
        <Item label="Catálogo" icon={<IconGrid size={21} />} active={sheet === null} onClick={irAlCatalogo} />
        <Item label="Buscar" icon={<IconSearch size={21} />} active={sheet === 'search'} onClick={() => setSheet('search')} />
        <Item label="Filtros" icon={<IconFilter size={21} />} active={sheet === 'filters'} onClick={() => setSheet('filters')} />
        <Item label="Mi Pedido" icon={<IconBag size={21} />} active={sheet === 'order'} badge={unidades} onClick={() => setSheet('order')} />
      </div>
    </nav>
  )
}
