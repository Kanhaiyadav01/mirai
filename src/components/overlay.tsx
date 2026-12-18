import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

function useOverlayBehaviour(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => {
      const target = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')
      ;(target ?? panelRef.current)?.focus()
    }, 40)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      window.clearTimeout(timer)
    }
  }, [open, onClose])

  return panelRef
}

interface OverlayProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  labelledBy?: string
  className?: string
}

/** Centred dialog — becomes a bottom sheet on phones. */
export function Modal({ open, onClose, children, labelledBy, className }: OverlayProps) {
  const panelRef = useOverlayBehaviour(open, onClose)
  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade-in bg-black/72 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          'relative max-h-[92dvh] w-full animate-sheet-up overflow-y-auto border border-hair-strong bg-[#101010] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] outline-none',
          'rounded-t-xl sm:max-w-[720px] sm:rounded-sm',
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/5 hover:text-paper sm:right-5 sm:top-5"
        >
          <X size={15} strokeWidth={1.5} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  )
}

/** Right-hand drawer for reading one application. */
export function Drawer({ open, onClose, children, labelledBy, className }: OverlayProps) {
  const panelRef = useOverlayBehaviour(open, onClose)
  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div
        className="absolute inset-0 animate-fade-in bg-black/68 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          'relative flex h-full w-full animate-slide-in flex-col overflow-y-auto border-l border-hair-strong bg-[#0f0f0d] shadow-[-40px_0_120px_-40px_rgba(0,0,0,0.9)] outline-none',
          'sm:max-w-[460px]',
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/5 hover:text-paper"
        >
          <X size={15} strokeWidth={1.5} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  )
}
