import AnnouncementBar from './AnnouncementBar.jsx'
import Header from './Header.jsx'
import BottomNav from './BottomNav.jsx'
import SearchSheet from './SearchSheet.jsx'
import FilterSheet from './FilterSheet.jsx'
import OrderSheet from './OrderSheet.jsx'

export default function ShopShell({ children }) {
  return (
    <div className="min-h-screen bg-marfil pb-[76px] font-body text-carbon">
      <Header />
      <AnnouncementBar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6">{children}</main>
      <BottomNav />
      <SearchSheet />
      <FilterSheet />
      <OrderSheet />
    </div>
  )
}
