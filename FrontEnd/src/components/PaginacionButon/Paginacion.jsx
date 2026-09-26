import styles from './Paginacion.module.css'

const VECINOS = 1
const SIN_ELLIPSIS = 7

function construirPaginas(totalPaginas, pagina) {
  const total = Number(totalPaginas) || 0
  if (total <= 1) return []

  if (total <= SIN_ELLIPSIS) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const actual = Math.min(Math.max(Number(pagina) || 1, 1), total)
  const visibles = new Set([1, total])

  for (let i = 1; i <= VECINOS; i++) {
    if (actual - i > 1) visibles.add(actual - i)
    if (actual + i < total) visibles.add(actual + i)
  }

  const ordenadas = [...visibles].sort((a, b) => a - b)
  const items = []

  ordenadas.forEach((paginaActual, i) => {
    if (i > 0 && paginaActual - ordenadas[i - 1] > 1) items.push('…')
    items.push(paginaActual)
  })

  return items
}

export default function Paginacion({ totalPaginas, pagina, handler }) {
  const items = construirPaginas(totalPaginas, pagina)
  if (items.length === 0) return null

  return (
    <nav className={styles.pagination} aria-label="Paginación de productos">
      {items.map((item, index) =>
        typeof item === 'number' ? (
          <button
            key={item}
            onClick={() => handler(item)}
            aria-current={item === pagina ? 'page' : undefined}
            className={`${styles.buttons}${item === pagina ? ` ${styles.active}` : ''}`}
          >
            {item}
          </button>
        ) : (
          <span key={`gap-${index}`} className={styles.gap} aria-hidden="true">
            {item}
          </span>
        )
      )}
    </nav>
  )
}
