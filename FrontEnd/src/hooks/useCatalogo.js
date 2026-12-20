import { useCallback, useEffect, useRef, useState } from 'react'
import { getProducts } from '../api/products.api'

const CACHE_KEY = 'star:catalogo:v1'
let promesaEnCurso = null

const leerCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const datos = JSON.parse(raw)
    return Array.isArray(datos?.productos) ? datos : null
  } catch {
    return null
  }
}

const guardarCache = (productos) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ fecha: Date.now(), productos }))
  } catch {
    // Almacenamiento lleno o sesión privada: el catálogo sigue funcionando sin cache.
  }
}

const pedirCatalogo = () => {
  if (!promesaEnCurso) {
    promesaEnCurso = getProducts({ limit: 100000 })
      .then((res) => {
        const lista = res.data?.products || res.data || []
        if (Array.isArray(lista)) guardarCache(lista)
        return Array.isArray(lista) ? lista : []
      })
      .finally(() => { promesaEnCurso = null })
  }
  return promesaEnCurso
}

export function useCatalogo({ version = 0, enabled = true } = {}) {
  const cacheRef = useRef(null)
  if (cacheRef.current === null) cacheRef.current = leerCache() || false

  const [productos, setProductos] = useState(() => (cacheRef.current ? cacheRef.current.productos : []))
  const [cargando, setCargando] = useState(() => !cacheRef.current)
  const [actualizando, setActualizando] = useState(() => Boolean(cacheRef.current))
  const [frescos, setFrescos] = useState(false)
  const [error, setError] = useState('')
  const primeraCarga = useRef(true)

  const recargar = useCallback(() => {
    setActualizando(true)
    setFrescos(false)
    return pedirCatalogo()
      .then((lista) => {
        setProductos(lista)
        setFrescos(true)
        setError('')
        setCargando(false)
        return lista
      })
      .catch(() => {
        setError('No pudimos cargar el catálogo. Intentá nuevamente en unos minutos.')
      })
      .finally(() => setActualizando(false))
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    let activo = true

    if (primeraCarga.current) primeraCarga.current = false
    else {
      setActualizando(true)
      setFrescos(false)
    }

    pedirCatalogo()
      .then((lista) => {
        if (!activo) return
        setProductos(lista)
        setFrescos(true)
        setError('')
      })
      .catch(() => {
        if (activo) setError('No pudimos cargar el catálogo. Intentá nuevamente en unos minutos.')
      })
      .finally(() => {
        if (!activo) return
        setCargando(false)
        setActualizando(false)
      })

    return () => { activo = false }
  }, [version, enabled])

  return { productos, cargando, actualizando, frescos, error, recargar }
}
