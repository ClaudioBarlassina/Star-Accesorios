import { useEffect } from 'react'
import { IconX } from './Icons.jsx'

export default function BottomSheet({ open, onClose, title, subtitle, titleClassName = '', children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = anterior
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button className="bottom-sheet-backdrop absolute inset-0 bg-carbon/40 backdrop-blur-[2px]" aria-label="Cerrar" onClick={onClose} />
      <div className="bottom-sheet-enter relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-marfil shadow-[0_-8px_40px_rgba(24,24,27,0.12)] sm:max-w-lg sm:rounded-[24px]">
        <div className="shrink-0 border-b border-linea bg-marfil px-5 pb-3 pt-3">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-linea sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className={titleClassName || 'font-display text-xl font-bold text-carbon'}>{title}</h2>
              {subtitle && <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>}
            </div>
            <button onClick={onClose} aria-label="Cerrar" className="rounded-full border border-linea bg-white p-2 text-carbon transition hover:bg-blush">
              <IconX size={16} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer && <div className="shrink-0 border-t border-linea bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  )
}
