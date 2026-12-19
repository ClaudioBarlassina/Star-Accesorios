import { createContext, useContext, useMemo, useState } from 'react'

export const FILTROS_INICIALES = {
  category: '',
  subcategory: '',
  material: '',
  maxPrice: '',
  onlyStock: false,
}

const ShopUIContext = createContext(null)

export function ShopUIProvider({ children }) {
  const [search, setSearch] = useState('')
  const [filters, setFiltersState] = useState(FILTROS_INICIALES)
  const [sheet, setSheet] = useState(null)

  const value = useMemo(
    () => ({
      search,
      setSearch,
      filters,
      setFilters: (patch) => setFiltersState((prev) => ({ ...prev, ...patch })),
      resetFilters: () => {
        setFiltersState(FILTROS_INICIALES)
        setSearch('')
      },
      sheet,
      setSheet,
    }),
    [search, filters, sheet],
  )

  return <ShopUIContext.Provider value={value}>{children}</ShopUIContext.Provider>
}

export const useShopUI = () => useContext(ShopUIContext)
