import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AlertCircle, Check, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

type ToastVariant = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  title: string
  description?: string
  variant: ToastVariant
}

interface ToastApi {
  toast: (input: { title: string; description?: string; variant?: ToastVariant }) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const ICONS: Record<ToastVariant, typeof Check> = {
  success: Check,
  error: AlertCircle,
  info: Info,
}

const ACCENTS: Record<ToastVariant, string> = {
  success: '#5e8e71',
  error: '#d8412b',
  info: '#c8a96a',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback<ToastApi['toast']>(
    ({ title, description, variant = 'success' }) => {
      counter.current += 1
      const id = counter.current
      setItems((current) => [...current.slice(-2), { id, title, description, variant }])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  const api = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[120] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px]"
        aria-live="polite"
        aria-atomic="false"
      >
        {items.map((item) => {
          const Icon = ICONS[item.variant]
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                'pointer-events-auto flex animate-toast-in items-start gap-3 border border-hair-strong bg-[#15150f]/95 px-4 py-3 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur',
              )}
              style={{ borderLeftColor: ACCENTS[item.variant], borderLeftWidth: 2 }}
            >
              <Icon size={15} strokeWidth={1.75} className="mt-0.5 shrink-0" style={{ color: ACCENTS[item.variant] }} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium leading-snug text-paper">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-muted-foreground/60 transition-colors hover:bg-white/5 hover:text-paper"
                aria-label="Dismiss notification"
              >
                <X size={12} strokeWidth={1.8} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
